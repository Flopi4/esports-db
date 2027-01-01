"""Довідник: герої та предмети Dota 2.

Описи українською віддає офіційний сайт гри, числа й статистику OpenDota, а перелік товарів крамниці
лежить у файлах самої гри (репозиторій d2vpkr). Усе це змінюється лише з патчами, тому раз на добу
завантажене зберігаємо в базі. Якщо джерело не відповідає, сторінки показують збережене раніше.
"""
import html
import json
import logging
import re
import threading
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from typing import Callable

from fastapi import APIRouter, HTTPException

import builds
import db
import meta
from user_profile import IMAGES, _request

log = logging.getLogger("uvicorn.error")

VERSION = 2             # збільшити, якщо зміниться вигляд збережених даних
CACHE_TIME = 86400
META_KEEP = 7 * 86400   # мету відвідувач бачить одразу, навіть якщо їй кілька днів
META_EVERY = 6 * 3600   # а фонове оновлення стежить, щоб вона була свіжа
RETRY_AFTER = 600       # джерело не відповіло, показуємо збережене: наступна спроба не раніше
FAILED_FOR = 60         # те саме, коли збереженого немає: пошук і сторінки не чекають щоразу
DOTA = "https://www.dota2.com/datafeed/"
GAME_FILES = "https://raw.githubusercontent.com/dotabuff/d2vpkr/master/dota/scripts/"
SHOPS = f"{GAME_FILES}shops.txt"
NEUTRALS = f"{GAME_FILES}npc/neutral_items.txt"
ABILITY_IMAGES = f"{IMAGES}/apps/dota2/images/dota_react/abilities/"
INNATE_ICON = f"{IMAGES}/apps/dota2/images/dota_react/icons/innate_icon.png"
SOURCE_ERRORS = (OSError, ValueError, KeyError, TypeError, AttributeError, IndexError)

ATTRIBUTES = {"str": "Сила", "agi": "Спритність", "int": "Інтелект", "all": "Універсальні"}
ROLES = {
    "Carry": "Керрі", "Support": "Підтримка", "Nuker": "Шкода чарами", "Disabler": "Контроль",
    "Jungler": "Лісник", "Durable": "Живучість", "Escape": "Втеча", "Pusher": "Штурм", "Initiator": "Ініціатор",
}
SHOP_SECTIONS = {
    "consumables": "Витратні", "attributes": "Атрибути", "weapons_armor": "Спорядження", "misc": "Різне",
    "basics": "Аксесуари", "support": "Підтримка", "defense": "Захист", "weapons": "Зброя",
    "artifacts": "Артефакти", "secretshop": "Таємна крамниця",
}
# Кому дістається зачарування нейтрального предмета: спільні будь-кому, решта за основним атрибутом героя
ENHANCEMENT_FOR = {
    "global": "Будь-який герой", "strength": "Сила", "agility": "Спритність", "intelligence": "Інтелект",
    "universal": "Універсальні",
}
# OpenDota рахує час купівлі предметів від 1400 золота й лише до 30-ї хвилини
TIMED_COST = 1400
TIMINGS = (450, 600, 720, 900, 1200, 1500, 1800)
MATCHUP_GAMES = (50, 20)    # стільки карт проти героя досить, щоб вінрейт щось казав (друге для рідкісних героїв)
DAMAGE = {1: "фізична", 2: "магічна", 4: "абсолютна"}
DISPEL = {1: "лише сильне", 2: "так", 3: "ні"}
IMMUNITY = {3: "так", 4: "ні", 5: "ні"}
BEHAVIOR = ((2, "пасивна"), (512, "перемикається"), (128, "потребує зосередження"), (4096, "автозастосування"),
            (8, "на ціль"), (16, "на місце"), (4, "без цілі"))
BONUSES = {
    "str": "до сили", "agi": "до спритності", "int": "до інтелекту", "all": "до всіх атрибутів",
    "primary_attribute": "до основного атрибута", "selected_attrib": "до вибраного атрибута",
    "damage": "до шкоди", "attack": "до швидкості атаки", "armor": "до броні", "health": "до здоров'я",
    "mana": "до мани", "hp_regen": "до відновлення здоров'я", "mana_regen": "до відновлення мани",
    "move_speed": "до швидкості руху", "spell_resist": "до опору магії", "evasion": "до ухилення",
    "cast_range": "до дальності чаклування", "attack_range": "до дальності атаки",
    "attack_range_all": "до дальності атаки", "attack_range_melee": "до дальності атаки (ближній бій)",
    "lifesteal": "до вампіризму", "spell_lifesteal": "до вампіризму чарами", "spell_amp": "до шкоди чарами",
    "restoration_amp": "до посилення відновлення", "healing_amp": "до посилення лікування",
    "cooldown_reduction": "до скорочення перезарядки", "manacost_reduction": "до економії мани",
    "aoe_bonus": "до радіуса дії", "debuff_amp": "до тривалості негативних ефектів",
    "status_resist": "до опору ефектам", "projectile_speed": "до швидкості снаряда",
    "max_mana_percentage": "до максимуму мани",
}

router = APIRouter(prefix="/api", tags=["Довідник"])
_memory: dict[str, tuple[float, dict | list]] = {}   # назва -> (коли перевіряти знову, дані)
# Замок окремий на кожну назву: збірки героя під час завантаження самі беруть список предметів,
# і зі спільним замком потік чекав би на самого себе вічно
_locks: dict[str, threading.Lock] = defaultdict(threading.Lock)


# ---------------------------------------------------------------- завантаження

def _cached(name: str, load: Callable[[], dict | list], keep: int = CACHE_TIME) -> dict | list:
    """Дані з пам'яті, з бази або з джерела. HTTPException 502, якщо їх немає ніде.
    keep: скільки секунд вони вважаються свіжими."""
    def remembered() -> dict | list | None:
        check_at, data = _memory.get(name, (0, None))
        if time.time() >= check_at:
            return None
        if data is None:
            raise HTTPException(status_code=502, detail="Джерело даних зараз не відповідає")
        return data

    if (data := remembered()) is not None:
        return data
    with _locks[name]:
        if (data := remembered()) is not None:  # поки чекали, їх завантажив інший запит
            return data
        saved = db.load_game_data(f"{name}:{VERSION}")
        if saved and time.time() - saved["loaded_at"] < keep:
            data, check_at = json.loads(saved["data"]), saved["loaded_at"] + keep
        else:
            try:
                return _save(name, load(), keep)
            except SOURCE_ERRORS as error:
                log.warning("Довідник, %s: джерело не відповіло (%r)", name, error)
                if saved is None:
                    _memory[name] = (time.time() + FAILED_FOR, None)
                    raise HTTPException(status_code=502, detail="Джерело даних зараз не відповідає") from None
                data, check_at = json.loads(saved["data"]), time.time() + RETRY_AFTER
        _memory[name] = (check_at, data)
        return data


def _save(name: str, data: dict | list, keep: int) -> dict | list:
    db.save_game_data(f"{name}:{VERSION}", json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    _memory[name] = (time.time() + keep, data)
    return data


def refresh(name: str, load: Callable[[], dict | list], every: int, keep: int) -> None:
    """Для даних, на які відвідувач не має чекати: фонове оновлення бере їх завчасно."""
    check_at, data = _memory.get(name, (0, None))
    if data is not None and time.time() < check_at - keep + every:
        return
    saved = db.load_game_data(f"{name}:{VERSION}")
    if saved and time.time() - saved["loaded_at"] < every:      # сайт щойно запустився, а дані ще свіжі
        _memory[name] = (saved["loaded_at"] + keep, json.loads(saved["data"]))
        return
    try:
        _save(name, load(), keep)
    except (HTTPException, *SOURCE_ERRORS) as error:
        log.warning("Фонове оновлення, %s: джерело не відповіло (%r)", name, error)


def _download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; stats-sync)"})
    with urllib.request.urlopen(request, timeout=20) as response:
        return response.read()


def _dota(path: str) -> dict:
    return json.loads(_download(f"{DOTA}{path}"))["result"]["data"]


# ---------------------------------------------------------------- тексти

def _number(value: float) -> str:
    return f"{round(value, 2):.2f}".rstrip("0").rstrip(".")


def _numbers(values: list[float]) -> str:
    """Значення за рівнями: "25 / 30 / 35", а якщо вони однакові, то одне."""
    texts = [_number(v) for v in values]
    return texts[0] if len(set(texts)) == 1 else " / ".join(texts)


def _total(value: dict, change: list[float]) -> list[float]:
    """Значення після покращення. Дані містять лише різницю, а перезарядку покращення завжди зменшує."""
    base = value["values_float"] or [0]
    sign = -1 if "cooldown" in value["name"].lower() and any(base) else 1
    size = max(len(base), len(change))
    return [base[min(n, len(base) - 1)] + sign * change[min(n, len(change) - 1)] for n in range(size)]


def _fill(text: str, ability: dict, upgrade: str = "", others: list[dict] = ()) -> str:
    """Підставляє числа замість %назва%. upgrade: "scepter" або "shard", якщо це опис покращення.
    others: решта здібностей героя, бо опис інколи посилається на їхні числа."""
    values = {v["name"].lower(): v for v in ability["special_values"]}

    def value(match: re.Match) -> str:
        if match.group(0) == "%%":
            return "%"
        name = match.group(1).lower()
        if name in values:
            own = values[name]
            change = own.get(f"values_{upgrade}") if upgrade else None
            if change or own["values_float"]:
                return _numbers(_total(own, change) if change else own["values_float"])
        own = values.get(name.removeprefix("bonus_"))  # %bonus_X%: лише різниця
        if own:
            change = own.get(f"values_{upgrade}") if upgrade else None
            change = change or own.get("values_scepter") or own.get("values_shard")
            if change:
                return _numbers(change)
        found = [v["values_float"] for a in others for v in a["special_values"]
                 if v["name"].lower() == name and any(v["values_float"])]
        return _numbers(found[0]) if len(found) == 1 else "…"

    return re.sub(r"%%|%(\w+)%", value, text)


def _plain(text: str) -> str:
    """HTML з офіційного сайту -> звичайний текст з переносами рядків."""
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    return re.sub(r"\n\s*\n\s*(\n\s*)*", "\n\n", re.sub(r"[ \t]+", " ", text)).strip()


_OTHER_NAME = re.compile(r"\s*(?:Англійською|Назва українською):\s*(<b>.*?</b>|[^\n<]+)\s*", re.S)


def _description(text: str, ability: dict, others: list[dict] = ()) -> tuple[str | None, list[dict]]:
    """(назва іншою мовою, частини опису із заголовками)."""
    other = _OTHER_NAME.search(text)
    if other:
        text = text[:other.start()] + "\n" + text[other.end():]
    parts = re.split(r"<h1>(.*?)</h1>", _fill(text, ability, others=others), flags=re.S)
    blocks = [{"title": None, "text": _plain(parts[0])}]
    blocks += [{"title": _plain(title), "text": _plain(body)} for title, body in zip(parts[1::2], parts[2::2])]
    return other and _plain(other.group(1)), [b for b in blocks if b["title"] or b["text"]]


def _facts(ability: dict) -> dict:
    """Перезарядка, мана та інше, що однаково показуємо для здібностей і предметів."""
    def levels(key: str) -> str | None:
        values = ability.get(key) or []
        return _numbers(values) if any(values) else None

    behavior = int(ability["behavior"])
    return {
        "cooldown": levels("cooldowns"), "mana": levels("mana_costs"), "range": levels("cast_ranges"),
        "damage": levels("damages"), "damage_type": DAMAGE.get(ability["damage"]),
        "dispellable": DISPEL.get(ability["dispellable"]), "pierces": IMMUNITY.get(ability["immunity"]),
        "use": ", ".join(name for flag, name in BEHAVIOR if behavior & flag) or None,
    }


def _notes(ability: dict) -> list[str]:
    return [text for text in (_plain(_fill(note, ability)) for note in ability["notes_loc"]) if text]


# ---------------------------------------------------------------- герої

def _load_heroes() -> list[dict]:
    heroes = []
    for h in _request("/heroStats"):
        heroes.append({
            "id": h["id"], "key": h["name"].removeprefix("npc_dota_hero_"), "name": h["localized_name"],
            "img": IMAGES + h["img"].split("?")[0], "attribute": h["primary_attr"],
            "melee": h["attack_type"] == "Melee", "roles": [ROLES[r] for r in h["roles"] if r in ROLES],
            "aliases": h.get("aliases") or [],
            "pro": {key: h.get(f"pro_{key}") or 0 for key in ("pick", "win", "ban")},
            "public": {key: h.get(f"pub_{key}") or 0 for key in ("pick", "win")},
        })
    if not heroes:
        raise ValueError("порожній список героїв")
    return sorted(heroes, key=lambda h: h["name"])


def heroes() -> list[dict]:
    return _cached("heroes", _load_heroes)


def _ability(a: dict, others: list[dict]) -> dict:
    name_en, text = _description(a["desc_loc"], a, others)
    upgrades = {
        key: _plain(_fill(a[f"{key}_loc"], a, key, others)) or None for key in ("scepter", "shard")
    }
    facts = _facts(a)
    shown = [title for key, title in (
        ("range", "дальність чаклування"), ("damage", "шкода"), ("cooldown", "зарядка")) if facts[key]]
    values = []
    for v in a["special_values"]:
        title = _plain(v["heading_loc"]).rstrip(":")
        if title.lower() in shown:
            continue
        if title and "$" not in title and any(v["values_float"]):
            values.append({"title": title.capitalize(),
                           "value": _numbers(v["values_float"]) + ("%" if v["is_percentage"] else "")})
    granted = "scepter" if a["ability_is_granted_by_scepter"] else "shard" if a["ability_is_granted_by_shard"] else None
    return {
        "name": a["name_loc"], "name_en": name_en,
        "img": INNATE_ICON if a["ability_is_innate"] else f"{ABILITY_IMAGES}{a['name']}.png",
        "innate": a["ability_is_innate"], "ultimate": a["type"] == 1, "granted": granted,
        "text": text, "lore": _plain(a["lore_loc"]) or None, "notes": _notes(a),
        "values": values, **upgrades, **facts,
    }


def _talent(talent: dict, abilities: list[dict]) -> str:
    own = {v["name"].lower(): v["values_float"] for v in talent["special_values"]}
    bonuses = [(v["name"].lower(), b["value"]) for a in abilities for v in a["special_values"]
               for b in v["bonuses"] if b["name"] == talent["name"]]

    def value(match: re.Match) -> str:
        sign, name = match.group(1), match.group(2).lower()
        found = own.get(name) or [v for key, v in bonuses if key == name.removeprefix("bonus_")]
        if not found and len({v for _, v in bonuses}) == 1:
            found = [bonuses[0][1]]
        if not found:
            return sign + "…"
        return sign + _number(abs(found[0]) if sign else found[0])  # знак уже є в тексті

    return _plain(re.sub(r"([+-]?)\{s:(\w+)\}", value, talent["name_loc"]).replace("%%", "%"))


def _load_hero(hero_id: int) -> dict:
    h = _dota(f"herodata?language=ukrainian&hero_id={hero_id}")["heroes"][0]
    talents = [_talent(t, h["abilities"]) for t in h["talents"]]
    return {
        "summary": _plain(h["hype_loc"]), "lore": _plain(h["bio_loc"]), "complexity": h["complexity"],
        "stats": {
            key: h[key] for key in (
                "str_base", "str_gain", "agi_base", "agi_gain", "int_base", "int_gain", "damage_min", "damage_max",
                "attack_rate", "attack_range", "movement_speed", "magic_resistance", "sight_range_day",
                "sight_range_night", "max_health", "max_mana")
        } | {key: round(h[key], 1) for key in ("armor", "health_regen", "mana_regen")},
        "abilities": [ability for ability in (_ability(a, h["abilities"]) for a in h["abilities"]) if ability["text"]],
        # Пари з рівнів 10, 15, 20, 25. У грі перший талант пари праворуч
        "talents": [{"level": 10 + 5 * i, "left": talents[2 * i + 1], "right": talents[2 * i]}
                    for i in range(len(talents) // 2)],
    }


# ---------------------------------------------------------------- предмети

def _load_items() -> dict:
    """Усі предмети за ключем. Рецепти окремо не показуємо, вони входять до складу предмета."""
    listed = _dota("itemlist?language=ukrainian")["itemabilities"]
    constants = _request("/constants/items")
    sections: dict[str, str] = {}
    shop = _download(SHOPS).decode("utf-8", "replace")
    for name, body in re.findall(r'"(\w+)"\s*\{([^{}]*)\}', shop):
        if name in SHOP_SECTIONS:
            for key in re.findall(r'"item"\s+"item_(\w+)"', body):
                sections.setdefault(key, name)
    if len(sections) < 50:
        raise ValueError("не вдалося прочитати список крамниці")

    keys = {i["id"]: i["name"].removeprefix("item_") for i in listed}
    recipes = {keys[i["id"]].removeprefix("recipe_"): [[keys[part] for part in r["items"] if part in keys]
                                                       for r in i["recipes"]]
               for i in listed if i["name"].startswith("item_recipe_")}
    items = {}
    for i in listed:
        key = keys[i["id"]]
        if key.startswith("recipe_"):
            continue
        known = constants.get(key) or {}
        items[key] = {
            "id": i["id"], "key": key, "name": i["name_english_loc"] or i["name_loc"],
            "img": IMAGES + known["img"].split("?")[0] if known.get("img") else None,
            "cost": known.get("cost") or 0, "section": sections.get(key),
            "tier": i["neutral_item_tier"] + 1 if i["neutral_item_tier"] >= 0 else None,
            "recipes": [parts for parts in recipes.get(key, []) if parts],
        }
    return items


def items() -> dict[str, dict]:
    return _cached("items", _load_items)


def items_by_id() -> dict[int, dict]:
    """Для сторінки матчу: без списку предметів вона все одно має відкриватися."""
    try:
        return {i["id"]: {"key": i["key"], "name": i["name"], "img": i["img"]} for i in items().values()}
    except HTTPException:
        return {}


def _bonus(v: dict, level: int | None = None) -> dict | None:
    """Рядок бонусу. level: взяти значення лише цього рівня (у зачарувань), інакше всі через риску."""
    values = v["values_float"]
    if level and values:
        values = [values[min(level, len(values)) - 1]]
    title = _plain(v["heading_loc"])
    if not title or not any(values):
        return None
    # Заголовок буває "+$armor", "%+$health", "-швидкості атаки" або звичайним текстом
    before, sign, after, title = re.fullmatch(r"(%?)\s*([+-]?)\s*(%?)\s*(.*)", title, re.S).groups()
    if sign:
        values = [abs(value) for value in values]
    percent = "%" if v["is_percentage"] or before or after else ""
    if title.startswith("$"):
        title = BONUSES.get(title[1:], title[1:])
    title = title.rstrip(":").lower().replace("додаткового ззх", "золота за хвилину")
    return {"value": sign + _numbers(values) + percent, "title": title}


def _load_item(item_id: int, name: str) -> dict:
    i = _dota(f"itemdata?language=ukrainian&item_id={item_id}")["items"][0]
    name_uk, text = _description(i["desc_loc"], i)
    if name_uk is None and i["name_loc"] != name:
        name_uk = i["name_loc"]
    facts = _facts(i)
    return {
        "name_uk": name_uk if name_uk != name else None, "text": text, "lore": _plain(i["lore_loc"]) or None, "notes": _notes(i),
        "bonuses": [b for b in map(_bonus, i["special_values"]) if b],
        "cooldown": facts["cooldown"], "mana": facts["mana"], "range": facts["range"],
    }


def _parse_game_file(text: str) -> dict:
    """Файли гри записано як "ключ" "значення" або "ключ" { ... }."""
    root: dict = {}
    stack, key = [root], None
    for word, brace in re.findall(r'"([^"]*)"|([{}])', re.sub(r"//[^\n]*", "", text)):
        if brace == "{":
            stack[-1][key] = child = {}
            stack.append(child)
            key = None
        elif brace == "}":
            stack.pop()
        elif key is None:
            key = word
        else:
            stack[-1][key], key = word, None
    return root


def _load_neutrals() -> list[dict]:
    """Ступені нейтральних предметів: з якої хвилини, скільки коштують і які зачарування кому доступні."""
    tiers = _parse_game_file(_download(NEUTRALS).decode("utf-8", "replace"))["neutral_items"]["neutral_tiers"]
    known = items()
    keys = {key.removeprefix("item_") for tier in tiers.values() for group in tier["enhancements"].values() for key in group}
    with ThreadPoolExecutor(8) as pool:
        details = dict(zip(keys, pool.map(
            lambda key: _dota(f"itemdata?language=ukrainian&item_id={known[key]['id']}")["items"][0], keys)))

    def enhancement(key: str, level: int) -> dict:
        return {
            "name": known[key]["name"], "name_uk": details[key]["name_loc"], "img": known[key]["img"],
            "bonuses": [b for b in (_bonus(v, level) for v in details[key]["special_values"]) if b],
        }

    return [{
        "tier": int(number), "start": tier["start_time"], "cost": int(tier["craft_cost"]),
        "enhancements": [
            {"title": title, "items": [enhancement(key.removeprefix("item_"), int(level))
                                       for key, level in tier["enhancements"].get(group, {}).items()]}
            for group, title in ENHANCEMENT_FOR.items()
        ],
    } for number, tier in tiers.items()]


def _load_purchases(key: str) -> dict:
    """Коли й хто купує предмет. Рядки OpenDota: герой, проміжок часу, скільки разів куплено і скільки з них виграно."""
    by_time = {time_: [0, 0] for time_ in TIMINGS}
    by_hero: dict[int, list[int]] = {}
    for row in _request(f"/scenarios/itemTimings?item={key}"):
        for total in (by_time.setdefault(row["time"], [0, 0]), by_hero.setdefault(row["hero_id"], [0, 0])):
            total[0] += int(row["games"])
            total[1] += int(row["wins"])
    return {
        "times": [{"until": time_, "games": games, "wins": wins} for time_, (games, wins) in sorted(by_time.items())],
        "heroes": [{"id": hero_id, "games": games, "wins": wins}
                   for hero_id, (games, wins) in sorted(by_hero.items(), key=lambda h: -h[1][0])],
    }


def _load_ranks() -> dict:
    """Вибори й перемоги героїв за рангами, від Herald до Divine разом з Immortal."""
    return {str(h["id"]): [[(h.get(f"{rank}_pick") or 0) + (h.get("8_pick") or 0 if rank == 7 else 0),
                            (h.get(f"{rank}_win") or 0) + (h.get("8_win") or 0 if rank == 7 else 0)] for rank in range(1, 8)]
            for h in _request("/heroStats")}


def _load_matchups(hero_id: int) -> list[dict]:
    """Проти кого грав герой у турнірних матчах за останній рік."""
    return [{"id": row["hero_id"], "games": row["games_played"], "wins": row["wins"]}
            for row in _request(f"/heroes/{hero_id}/matchups")]


def _load_builds(hero_id: int) -> dict:
    now = time.time()
    sql = urllib.parse.quote(builds.query(hero_id, now))
    rows = _request(f"/explorer?sql={sql}")["rows"]
    nicknames = db.player_nicknames(sorted({r["account_id"] for r in rows if r["account_id"]}))
    return builds.build(rows, items(), nicknames, now)


def _load_meta() -> dict:
    sql = urllib.parse.quote(meta.query(time.time()))
    found = meta.build(_request(f"/explorer?sql={sql}")["rows"][0], heroes())
    if not found["maps"]:
        raise ValueError("немає турнірних карт")    # порожнім не замінюємо те, що вже збережено
    return found


def refresh_meta() -> None:
    refresh("meta", _load_meta, META_EVERY, META_KEEP)


# ---------------------------------------------------------------- пошук і адреси

def search_entries() -> list[dict]:
    """Герої та предмети для загального пошуку. Довідник недоступний: шукаємо без нього."""
    try:
        hero_list, item_list = heroes(), items()
    except HTTPException:
        return []
    entries = [{"kind": "hero", "key": h["key"], "name": h["name"], "logo_url": h["img"], "note": "Герой",
                "tags": h["aliases"]} for h in hero_list]
    for i in item_list.values():
        if i["section"] or i["tier"]:
            words = re.findall(r"[A-Za-z]+", i["name"])
            initials = "".join(w[0] for w in words).lower()  # bkb знаходить Black King Bar
            entries.append({"kind": "item", "key": i["key"], "name": i["name"], "logo_url": i["img"],
                            "note": "Предмет", "tags": [initials] if len(words) > 1 else []})
    return entries


@router.get("/meta", summary="Мета турнірів: кого беруть на кожній позиції та кого банять")
def tournament_meta():
    return _cached("meta", _load_meta, META_KEEP)


@router.get("/heroes", summary="Усі герої зі статистикою")
def hero_list():
    data = heroes()
    return {
        "attributes": ATTRIBUTES, "roles": list(ROLES.values()),
        "pro_games": round(sum(h["pro"]["pick"] for h in data) / 10),
        "heroes": [{key: value for key, value in h.items() if key != "aliases"} for h in data],
    }


@router.get("/heroes/{key}", summary="Герой: здібності, таланти, характеристики, статистика")
def hero(key: str):
    data = heroes()
    base = next((h for h in data if h["key"] == key), None)
    if base is None:
        raise HTTPException(status_code=404, detail="Такого героя немає")
    details = _cached(f"hero-{base['id']}", lambda: _load_hero(base["id"]))
    return {**base, "attribute_name": ATTRIBUTES.get(base["attribute"]),
            "pro_games": round(sum(h["pro"]["pick"] for h in data) / 10), **details}


def _optional(name: str, load: Callable[[], dict | list]) -> dict | list | None:
    """Те саме, що _cached, але без джерела сторінка лишиться без одного розділу, а не без усіх."""
    try:
        return _cached(name, load)
    except HTTPException:
        return None


@router.get("/heroes/{key}/play", summary="Герой у матчах: вінрейт за рангами, суперники, збірки предметів")
def hero_play(key: str):
    known = {h["id"]: h for h in heroes()}
    base = next((h for h in known.values() if h["key"] == key), None)
    if base is None:
        raise HTTPException(status_code=404, detail="Такого героя немає")
    hero_id = base["id"]
    with ThreadPoolExecutor(3) as pool:
        ranks, matchups, build = pool.map(lambda job: _optional(*job), (
            ("ranks", _load_ranks),
            (f"matchups-{hero_id}", lambda: _load_matchups(hero_id)),
            (f"position-builds-{hero_id}", lambda: _load_builds(hero_id)),
        ))
    against, enough = [], 0
    for enough in MATCHUP_GAMES:
        against = [{**{k: known[m["id"]][k] for k in ("key", "name", "img")}, "games": m["games"], "wins": m["wins"]}
                   for m in matchups or [] if m["id"] in known and m["games"] >= enough]
        if len(against) >= 12:
            break
    against.sort(key=lambda m: -m["wins"] / m["games"])
    half = min(6, len(against) // 2)
    return {"ranks": (ranks or {}).get(str(hero_id)), "min_games": enough,
            "strong": against[:half], "weak": against[::-1][:half], "builds": build}


def _recipe_cost(item: dict, parts: list[dict]) -> int:
    return max(0, item["cost"] - sum(p["cost"] for p in parts))


def _short(item: dict) -> dict:
    return {key: item[key] for key in ("key", "name", "img", "cost")}


@router.get("/items", summary="Предмети крамниці за розділами та нейтральні за рівнями")
def item_list():
    data = sorted(items().values(), key=lambda i: (i["cost"], i["name"]))
    groups = [{"title": title, "neutral": False, "items": [_short(i) for i in data if i["section"] == section]}
              for section, title in SHOP_SECTIONS.items()]
    tiers = sorted({i["tier"] for i in data if i["tier"]})
    groups += [{"title": f"Нейтральні, ступінь {tier}", "neutral": True,
                "items": [_short(i) for i in data if i["tier"] == tier]} for tier in tiers]
    return [g for g in groups if g["items"]]


@router.get("/neutrals", summary="Нейтральні предмети: час ступенів і зачарування за атрибутом героя")
def neutral_tiers():
    return _cached("neutrals", _load_neutrals)


@router.get("/items/{key}/purchases", summary="Коли й хто купує предмет (до 30-ї хвилини)")
def item_purchases(key: str):
    base = items().get(key)
    if base is None:
        raise HTTPException(status_code=404, detail="Такого предмета немає")
    if base["cost"] < TIMED_COST or not base["section"]:
        return {"games": 0, "times": [], "heroes": []}
    data = _cached(f"buyers-{base['id']}", lambda: _load_purchases(key))
    known = {h["id"]: h for h in heroes()}
    return {
        "games": sum(t["games"] for t in data["times"]), "times": data["times"],
        "heroes": [{**{k: known[h["id"]][k] for k in ("key", "name", "img")}, "games": h["games"], "wins": h["wins"]}
                   for h in data["heroes"] if h["id"] in known],
    }


@router.get("/items/{key}", summary="Предмет: опис, бонуси, склад")
def item(key: str):
    data = items()
    base = data.get(key)
    if base is None:
        raise HTTPException(status_code=404, detail="Такого предмета немає")
    details = _cached(f"item-{base['id']}", lambda: _load_item(base["id"], base["name"]))
    recipes = []
    for parts in base["recipes"]:
        known = [data[part] for part in parts if part in data]
        recipes.append({"parts": [_short(p) for p in known], "recipe_cost": _recipe_cost(base, known)})
    return {
        **_short(base), "tier": base["tier"], "section": SHOP_SECTIONS.get(base["section"]),
        "current": bool(base["section"] or base["tier"]), "recipes": recipes,
        "builds_into": [_short(i) for i in sorted(data.values(), key=lambda i: (i["cost"], i["name"]))
                        if i["section"] and any(key in parts for parts in i["recipes"])],
        **details,
    }
