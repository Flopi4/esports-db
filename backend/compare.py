"""Порівняння двох гравців: місце серед своєї позиції, карти одне проти одного та спільні герої.

Карти всіх гравців провідних команд приходять одним запитом у фоні. Тому сторінка відкривається одразу,
а про кожного відомо, скількох гравців своєї позиції він випереджає.
"""
import time
import urllib.parse
from collections import Counter

from fastapi import APIRouter, HTTPException, Query

import db
import positions
import sync_opendota
import wiki
from players import UNKNOWN_HERO
from user_profile import _request

EVERY = 3 * 3600        # так само часто оновлюється статистика на сторінці гравця
KEEP = 7 * 86400        # відвідувач бачить порівняння одразу, навіть якщо OpenDota довго не відповідає
MIN_MAPS = 50           # з меншої кількості карт середні ще випадкові: місця інших за ними не рахуємо
LAST_MAPS = 10
TOP_HEROES = 11
COMMON_HEROES = 8
RIVALS = 6

# Показник -> звідки він в OpenDota. Золото й шкода залежать від тривалості карти, тому вони за хвилину
VALUES = {
    "kills": "pm.kills",
    "deaths": "pm.deaths",
    "assists": "pm.assists",
    "gold": "pm.gold_per_min",
    "damage": "pm.hero_damage * 60.0 / NULLIF(m.duration, 0)",
    "buildings": "pm.tower_damage",
    "fights": "pm.teamfight_participation",     # частка вбивств команди, які гравець зробив сам або допоміг зробити
    "wards": "pm.obs_placed",
    "stacks": "pm.camps_stacked",
    "healing": "pm.hero_healing",
    "control": "pm.stuns",
}

router = APIRouter(prefix="/api/compare", tags=["Гравці"])


# ---------------------------------------------------------------- завантаження

def query(accounts: list[int]) -> str:
    fields = ", ".join(["m.match_id", "pm.hero_id", "pm.player_slot < 128", "m.radiant_win", *VALUES.values()])
    return (f"SELECT pm.account_id, json_agg(json_build_array({fields}) ORDER BY m.start_time DESC) AS maps "
            "FROM player_matches pm JOIN matches m USING (match_id) "
            f"WHERE m.start_time >= {sync_opendota.SINCE} AND pm.account_id IN ({', '.join(map(str, accounts))}) "
            "GROUP BY pm.account_id")


def build(rows: list[dict], known: set[int]) -> dict[str, dict]:
    """Карти кожного гравця, найновіші першими, та його середні показники. Беремо лише карти з нашої бази,
    як і на сторінці гравця: тренувальні лобі й любительські ліги до порівняння не потрапляють."""
    players = {}
    for row in rows:
        maps = [m for m in row["maps"] if m[0] in known and m[1] and m[3] is not None]
        if not maps:
            continue
        averages = {}
        for name, column in zip(VALUES, list(zip(*maps))[4:]):
            values = [value for value in column if value is not None]
            averages[name] = round(sum(values) / len(values), 3) if values else None
        players[str(row["account_id"])] = {
            "averages": averages,
            "maps": [[map_id, hero, radiant, radiant == radiant_win] for map_id, hero, radiant, radiant_win, *_ in maps],
        }
    return players


def _load() -> dict:
    accounts = [p["account_id"] for p in db.list_players() if p["account_id"]]
    rows = _request(f"/explorer?sql={urllib.parse.quote(query(accounts))}")["rows"]
    players = build(rows, db.known_maps())
    if not players:
        raise ValueError("немає карт гравців")      # порожнім не замінюємо те, що вже збережено
    return {"players": players, "loaded_at": int(time.time())}


def refresh() -> None:
    wiki.refresh("compare", _load, EVERY, KEEP)


# ---------------------------------------------------------------- порівняння

def meetings(first: dict, second: dict) -> tuple[list[dict], list[dict]]:
    """Карти, де грали обидва, найновіші першими: одне проти одного та в одній команді."""
    other = {map_id: (hero, radiant) for map_id, hero, radiant, _ in second["maps"]}
    against, together = [], []
    for map_id, hero, radiant, won in first["maps"]:
        if map_id in other:
            other_hero, other_radiant = other[map_id]
            (together if radiant == other_radiant else against).append(
                {"map_id": map_id, "a": hero, "b": other_hero, "won": won})
    return against, together


def _score(maps: list[dict]) -> dict:
    return {"maps": len(maps), "wins": sum(m["won"] for m in maps)}


def places(own: dict, others: list[dict]) -> dict[str, dict]:
    """Місце гравця за кожним показником і скількох інших він випереджає, у відсотках."""
    others = [o["averages"] for o in others if len(o["maps"]) >= MIN_MAPS]
    found = {}
    for name in VALUES:
        value = own["averages"][name]
        rest = [o[name] for o in others if o[name] is not None]
        if value is None:
            found[name] = {"value": None, "place": None, "of": len(rest), "ahead": 0}
            continue
        better = sum(other < value if name == "deaths" else other > value for other in rest)
        found[name] = {"value": value, "place": better + 1, "of": len(rest) + 1,
                       "ahead": round(100 * (len(rest) - better) / len(rest)) if rest else 100}
    return found


def _by_hero(own: dict) -> tuple[Counter, Counter]:
    """Скільки карт і скільки перемог на кожному герої."""
    return Counter(hero for _, hero, _, _ in own["maps"]), Counter(hero for _, hero, _, won in own["maps"] if won)


def common_heroes(first: dict, second: dict) -> list[dict]:
    """Герої, на яких грали обидва. Спершу ті, де карт досить у кожного."""
    (games1, wins1), (games2, wins2) = _by_hero(first), _by_hero(second)
    heroes = sorted(games1.keys() & games2.keys(),
                    key=lambda h: (-min(games1[h], games2[h]), -games1[h] - games2[h], h))
    return [{"hero": h, "a": {"games": games1[h], "wins": wins1[h]}, "b": {"games": games2[h], "wins": wins2[h]}}
            for h in heroes[:COMMON_HEROES]]


def _find(players: list[dict], name: str | None) -> dict | None:
    if not name:
        return None
    for player in players:
        if player["nickname"].lower() == name.strip().lower():
            return player
    raise HTTPException(status_code=404, detail=f"Гравця '{name}' немає у складах провідних команд")


@router.get("", summary="Порівняння двох гравців")
def compare(
    a: str | None = Query(None, max_length=100, description="Нік. Без нього береться керрі найсильнішої команди"),
    b: str | None = Query(None, max_length=100, description="Нік. Без нього береться найчастіший суперник першого"),
):
    everyone = [p for p in db.list_players() if p["account_id"]]
    if not everyone:
        raise HTTPException(status_code=404, detail="Статистики гравців немає")
    carry = next((p for p in everyone if p["role"] == positions.NAMES[1]), everyone[0])
    first, second = _find(everyone, a) or _find(everyone, b) or carry, _find(everyone, b)
    chosen = second is not None and second is not first

    saved = wiki._cached("compare", _load, KEEP)
    stats = lambda player: saved["players"].get(str(player["account_id"]))
    missing = [p["nickname"] for p in (first, second) if p and not stats(p)]
    if missing:     # щойно з'явився у складі або ще не грав
        return {"missing": missing}

    def same_position(player: dict) -> list[dict]:
        return [p for p in everyone if p["role"] == player["role"] and p is not player and stats(p)]

    def rivals(player: dict) -> list[dict]:
        """Суперники на тій самій позиції, найчастіші першими."""
        found = [{**p, **_score(meetings(stats(player), stats(p))[0])} for p in same_position(player)]
        return sorted(found, key=lambda p: -p["maps"])

    if not chosen:
        name = next((p["nickname"] for p in rivals(first)), None)
        second = next((p for p in everyone if p is not first and (p["nickname"] == name or name is None)), first)

    heroes = {h["id"]: {key: h[key] for key in ("key", "name", "img")} for h in wiki.heroes()}
    hero = lambda hero_id: heroes.get(hero_id, UNKNOWN_HERO)

    def side(player: dict, other: dict) -> dict:
        own = stats(player)
        games, wins = _by_hero(own)
        return {
            **{key: player[key] for key in ("nickname", "role", "team", "logo_url", "avatar_url")},
            "games": len(own["maps"]), "wins": sum(wins.values()),
            "form": ["W" if won else "L" for *_, won in own["maps"][:LAST_MAPS]],
            "heroes": [{**hero(h), "games": count, "wins": wins[h]} for h, count in
                       sorted(games.items(), key=lambda item: (-item[1], -wins[item[0]], item[0]))[:TOP_HEROES]],
            "values": places(own, [stats(p) for p in same_position(player)]),
            "rivals": [{key: p[key] for key in ("nickname", "avatar_url", "maps", "wins")}
                       for p in rivals(player) if p["maps"] and p["nickname"] != other["nickname"]][:RIVALS],
        }

    against, together = meetings(stats(first), stats(second))
    details = db.map_details([m["map_id"] for m in against])
    series = {}     # карти одного матчу разом, від найдавнішого
    for m in reversed(against):
        if info := details.get(m["map_id"]):
            match = series.setdefault(info["match_id"], {
                "date": str(info["played_on"]), "tournament": info["tournament"], "maps": []})
            match["maps"].append({**m, "a": hero(m["a"]), "b": hero(m["b"])})
    return {
        "a": side(first, second), "b": side(second, first), "chosen": chosen,
        "against": {**_score(against), "series": list(series.values())}, "together": _score(together),
        "heroes": [{**hero(h["hero"]), "a": h["a"], "b": h["b"]} for h in common_heroes(stats(first), stats(second))],
        "since": sync_opendota.SINCE, "loaded_at": saved["loaded_at"],
    }
