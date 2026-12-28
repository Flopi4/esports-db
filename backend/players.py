"""Сторінка професійного гравця: дані з бази та особиста статистика з OpenDota.

Рахуємо лише офіційні карти, тобто ті, що є в нашій базі: так до кожної відомі турнір і суперник,
а тренувальні лобі, які OpenDota позначає так само, до статистики не потрапляють.
"""
import logging
import threading
import time
from collections import Counter, defaultdict

from fastapi import APIRouter, HTTPException

import db
import sync_opendota
from user_profile import AVERAGES, TOP_HEROES, _hero_list, _request

log = logging.getLogger("uvicorn.error")

CACHE_TIME = 3 * 3600   # профгравці грають не щогодини, а денний ліміт OpenDota спільний на весь сайт
LAST_MAPS = 20
FIELDS = ["hero_id", "start_time", *AVERAGES]
UNKNOWN_HERO = {"name": "Невідомий герой", "img": None}

router = APIRouter(prefix="/api/players", tags=["Гравці"])
_cache: dict[int, tuple[float, dict]] = {}
_locks: dict[int, threading.Lock] = defaultdict(threading.Lock)


def _load(account_id: int) -> dict:
    days = int((time.time() - sync_opendota.SINCE) / 86400) + 2
    projects = "".join(f"&project={field}" for field in FIELDS)
    maps = _request(f"/players/{account_id}/matches?lobby_type=1&significant=0&date={days}{projects}")
    heroes = _hero_list()
    known = db.map_details([m["match_id"] for m in maps])

    official = []
    for m in sorted(maps, key=lambda m: -m["start_time"]):
        if m["match_id"] not in known or m["radiant_win"] is None or not m["hero_id"]:
            continue
        won = m["radiant_win"] == (m["player_slot"] < 128)
        info = known[m["match_id"]]
        # Склади змінюються, тому команду гравця визначаємо за результатом саме цієї карти
        own, other = ("1", "2") if won == (info["winner_team_id"] == info["team1_id"]) else ("2", "1")
        official.append({
            "map_id": m["match_id"], "hero_id": m["hero_id"], "won": won, "started_at": m["start_time"],
            "hero": heroes.get(m["hero_id"], UNKNOWN_HERO),
            "tournament": info["tournament"], "has_page": info["tournament_id"] is not None,
            "team": info["team" + own], "opponent": info["team" + other], "opponent_logo": info["logo" + other],
            **{key: m.get(key) for key in AVERAGES},
        })

    games = Counter(m["hero_id"] for m in official)
    wins = Counter(m["hero_id"] for m in official if m["won"])
    averages = {}
    for key in AVERAGES:
        values = [m[key] for m in official if m[key] is not None]
        if values:
            averages[key] = round(sum(values) / len(values), 1)
    return {
        "wins": sum(wins.values()),
        "losses": len(official) - sum(wins.values()),
        "matches": official[:LAST_MAPS],
        "heroes": [
            {**heroes.get(hero, UNKNOWN_HERO), "games": count, "wins": wins[hero]}
            for hero, count in sorted(games.items(), key=lambda item: (-item[1], -wins[item[0]], item[0]))[:TOP_HEROES]
        ],
        "heroes_played": len(games),
        "averages": averages,
        "since": sync_opendota.SINCE,
    }


def player_stats(account_id: int) -> dict:
    """Статистика з пам'яті або з OpenDota. Якщо OpenDota не відповідає, віддаємо попередню."""
    with _locks[account_id]:
        loaded_at, stats = _cache.get(account_id, (0, None))
        if time.time() - loaded_at > CACHE_TIME:
            try:
                stats = _load(account_id)
                loaded_at = time.time()
                _cache[account_id] = (loaded_at, stats)
            except (OSError, ValueError, KeyError, TypeError) as error:
                log.warning("Гравець %d: OpenDota не відповіла (%r)", account_id, error)
                if stats is None:
                    raise HTTPException(status_code=502, detail="OpenDota зараз не відповідає")
        return {**stats, "loaded_at": int(loaded_at)}


def _player(name: str) -> dict:
    data = db.get_player(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Гравця '{name}' не знайдено")
    return data


@router.get("/{name}", summary="Гравець: команда, роль, партнери")
def player(name: str):
    return _player(name)


@router.get("/{name}/stats", summary="Статистика гравця в офіційних картах (null, якщо її немає)")
def stats(name: str):
    account_id = _player(name)["account_id"]
    return player_stats(account_id) if account_id else None
