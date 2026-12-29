"""Сторінка матчу: серія з бази та деталі кожної карти з OpenDota.

Зіграна карта вже не зміниться, тому її деталі зберігаємо в базі й більше не запитуємо. Виняток:
графік і події з'являються, лише коли OpenDota обробить запис гри, тож до того часу карту перечитуємо.
"""
import json
import logging
import re
import threading
import time
from collections import deque

from fastapi import APIRouter, HTTPException

import db
from user_profile import IMAGES, _hero_list, _request

log = logging.getLogger("uvicorn.error")

FORMAT = 1                  # збільшити, якщо зміниться вигляд збережених даних: карти завантажаться заново
RETRY_NEW = 30 * 60         # як часто перечитувати карту, яку OpenDota ще не обробила
RETRY_OLD = 7 * 86400       # старі необроблені карти вже навряд чи зміняться
NEW_MAP = 3 * 86400
LIMITS = ((60, 25), (86400, 1500))  # не більше запитів за хвилину й за добу: ліміт OpenDota спільний на весь сайт
ITEMS_CACHE_TIME = 86400

PLAYER_FIELDS = ["hero_id", "account_id", "level", "kills", "deaths", "assists", "net_worth", "last_hits", "denies",
                 "gold_per_min", "xp_per_min", "hero_damage", "tower_damage", "hero_healing"]
UNKNOWN_HERO = {"name": "Невідомий герой", "img": None}
BUILDING = re.compile(r"npc_dota_(goodguys|badguys)_(tower\d|melee_rax|range_rax|fort)(?:_(top|mid|bot))?")

router = APIRouter(prefix="/api/maps", tags=["Матчі"])
_locks = [threading.Lock() for _ in range(32)]
_items: tuple[float, dict] = (0, {})
_items_lock = threading.Lock()
_requests: deque[float] = deque()
_requests_lock = threading.Lock()


def _take_request() -> bool:
    """Чи можна зараз зробити ще один запит до OpenDota."""
    now = time.time()
    with _requests_lock:
        while _requests and _requests[0] < now - LIMITS[-1][0]:
            _requests.popleft()
        if any(sum(moment > now - period for moment in _requests) >= limit for period, limit in LIMITS):
            return False
        _requests.append(now)
        return True


def _item_list() -> dict[int, dict]:
    global _items
    with _items_lock:
        loaded_at, items = _items
        if time.time() - loaded_at > ITEMS_CACHE_TIME:
            try:
                items = {
                    item["id"]: {"name": item.get("dname") or key.replace("_", " "),
                                 "img": IMAGES + item["img"].split("?")[0]}
                    for key, item in _request("/constants/items").items() if item.get("id") and item.get("img")
                }
                _items = (time.time(), items)
            except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
                log.warning("Список предметів: OpenDota не відповіла (%r)", error)
        return items


def _events(m: dict) -> list[dict]:
    """Вежі, Рошан, перша кров і бійки. radiant: чия це заслуга."""
    slots = {p["player_slot"]: p for p in m["players"]}
    events = []
    for o in m.get("objectives") or []:
        kind = o.get("type")
        event = {"time": o.get("time") or 0}
        if kind == "building_kill":
            building = BUILDING.fullmatch(str(o.get("key")))
            if not building:
                continue
            side, name, lane = building.groups()
            event |= {"kind": name, "lane": lane, "radiant": side == "badguys"}
        elif kind in ("CHAT_MESSAGE_ROSHAN_KILL", "CHAT_MESSAGE_MINIBOSS_KILL") and o.get("team") in (2, 3):
            event |= {"kind": "roshan" if "ROSHAN" in kind else "tormentor", "radiant": o["team"] == 2}
        elif kind == "CHAT_MESSAGE_FIRSTBLOOD" and o.get("player_slot") in slots:
            event |= {"kind": "first_blood", "radiant": o["player_slot"] < 128,
                      "hero_id": slots[o["player_slot"]]["hero_id"]}
        else:
            continue
        events.append(event)

    for fight in m.get("teamfights") or []:
        sides = {True: [], False: []}
        for player, info in zip(m["players"], fight.get("players") or []):
            sides[player["player_slot"] < 128].append(info)
        deaths = {side: sum(p.get("deaths") or 0 for p in players) for side, players in sides.items()}
        gold = {side: sum(p.get("gold_delta") or 0 for p in players) for side, players in sides.items()}
        swing = gold[True] - gold[False]
        if sum(deaths.values()):
            events.append({
                "time": fight.get("start") or 0, "kind": "fight", "radiant": swing >= 0, "gold": abs(swing),
                "radiant_kills": deaths[False], "dire_kills": deaths[True],
            })
    return sorted(events, key=lambda e: e["time"])


def _load(map_id: int) -> dict:
    """Лише те, що показує сторінка: повна відповідь OpenDota важить сотні кілобайтів."""
    m = _request(f"/matches/{map_id}")
    return {
        "format": FORMAT,
        "parsed": m.get("version") is not None,
        "duration": m["duration"],
        "radiant_win": m["radiant_win"],
        "radiant_kills": m.get("radiant_score") or 0,
        "dire_kills": m.get("dire_score") or 0,
        "players": [
            {
                "name": p.get("name") or p.get("personaname"), "radiant": p["player_slot"] < 128,
                "items": [p[f"item_{i}"] for i in range(6) if p.get(f"item_{i}")],
                "neutral": p.get("item_neutral") or None,
                **{key: p.get(key) for key in PLAYER_FIELDS},
            }
            for p in m["players"]
        ],
        "draft": [
            {"hero_id": d["hero_id"], "pick": d["is_pick"], "radiant": d["team"] == 0}
            for d in sorted(m.get("picks_bans") or [], key=lambda d: d.get("order") or 0)
        ],
        "gold": m.get("radiant_gold_adv") or [],
        "xp": m.get("radiant_xp_adv") or [],
        "events": _events(m),
    }


def _is_fresh(data: dict, loaded_at: int, started_at: int) -> bool:
    if data["parsed"]:
        return True
    now = time.time()
    return now - loaded_at < (RETRY_NEW if now - started_at < NEW_MAP else RETRY_OLD)


def _details(map_id: int, started_at: int) -> dict:
    """Деталі з бази або з OpenDota. Якщо вона не відповідає, віддаємо збережені раніше."""
    with _locks[map_id % len(_locks)]:
        saved = db.load_map(map_id)
        data = json.loads(saved["data"]) if saved else None
        if data and data["format"] == FORMAT and _is_fresh(data, saved["loaded_at"], started_at):
            return data
        old = data if data and data["format"] == FORMAT else None
        if not _take_request():
            if old:
                return old
            raise HTTPException(status_code=503, detail="Забагато запитів до OpenDota, спробуйте за хвилину")
        try:
            data = _load(map_id)
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
            log.warning("Карта %d: OpenDota не відповіла (%r)", map_id, error)
            if old:
                return old
            raise HTTPException(status_code=502, detail="OpenDota зараз не відповідає") from None
        db.save_map(map_id, json.dumps(data, ensure_ascii=False, separators=(",", ":")))
        return data


def _series(map_id: int) -> dict:
    data = db.get_series(map_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Такого матчу немає")
    return data


@router.get("/{map_id}", summary="Матч, до якого належить карта: команди, рахунок, усі карти")
def series(map_id: int):
    return _series(map_id)


@router.get("/{map_id}/details", summary="Деталі карти: гравці, предмети, драфт, перевага, події")
def details(map_id: int):
    match = _series(map_id)
    current = next(m for m in match["maps"] if m["map_id"] == map_id)
    data = _details(map_id, current["started_at"])

    try:
        heroes = _hero_list()
    except (OSError, ValueError, KeyError, TypeError) as error:
        log.warning("Список героїв: OpenDota не відповіла (%r)", error)
        heroes = {}
    items = _item_list()
    nicknames = db.player_nicknames([p["account_id"] for p in data["players"] if p["account_id"]])

    def hero(row: dict) -> dict:
        return heroes.get(row.get("hero_id"), UNKNOWN_HERO)

    def item(item_id: int | None) -> dict | None:
        return items.get(item_id, {"name": "Невідомий предмет", "img": None}) if item_id else None

    # Перемогла команда 1 і перемогли Radiant: отже, команда 1 грала за Radiant
    team1_radiant = data["radiant_win"] == (current["winner"] == 1)
    sign = 1 if team1_radiant else -1

    def team(radiant: bool) -> int:
        return 1 if radiant == team1_radiant else 2

    events = []
    for e in data["events"]:
        event = {key: value for key, value in e.items() if key not in ("radiant", "hero_id", "radiant_kills", "dire_kills")}
        event["team"] = team(e["radiant"])
        if "hero_id" in e:
            event["hero"] = hero(e)
        if e["kind"] == "fight":
            kills = [e["radiant_kills"], e["dire_kills"]]
            event["kills"] = kills if team1_radiant else kills[::-1]
        events.append(event)

    kills = [data["radiant_kills"], data["dire_kills"]]
    return {
        "map_id": map_id, "parsed": data["parsed"], "duration": data["duration"], "winner": current["winner"],
        "radiant": 1 if team1_radiant else 2,
        "kills": kills if team1_radiant else kills[::-1],
        "players": [
            {
                **{key: value for key, value in p.items() if key not in ("radiant", "account_id", "hero_id")},
                "team": team(p["radiant"]), "hero": hero(p),
                "nickname": nicknames.get(p["account_id"]),  # є в нашій базі, отже, має свою сторінку
                "items": [item(i) for i in p["items"]], "neutral": item(p["neutral"]),
            }
            for p in data["players"]
        ],
        "draft": [{"hero": hero(d), "pick": d["pick"], "team": team(d["radiant"])} for d in data["draft"]],
        # Перевага команди 1 по хвилинах, від'ємна: попереду команда 2
        "gold": [sign * value for value in data["gold"]],
        "xp": [sign * value for value in data["xp"]],
        "events": events,
    }
