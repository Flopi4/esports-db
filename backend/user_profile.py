"""Профіль користувача: особиста статистика з OpenDota та улюблені команди.

Статистику в базі не зберігаємо, лише тримаємо в пам'яті CACHE_TIME секунд,
щоб оновлення сторінки не витрачало ліміт OpenDota (60 запитів на хвилину).
"""
import json
import logging
import threading
import time
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

import auth
import db
import positions

log = logging.getLogger("uvicorn.error")

API = "https://api.opendota.com/api"
IMAGES = "https://cdn.cloudflare.steamstatic.com"
STEAM_ID_BASE = 76561197960265728   # Steam ID = це число + ID гравця в Dota 2
CACHE_TIME = 600
HEROES_CACHE_TIME = 86400
REFRESH_EVERY = 600
TOP_HEROES = 10
HISTORIES_KEPT = 10                 # історії скількох користувачів тримати в пам'яті

# significant=0: рахувати всі режими, інакше OpenDota пропускає Turbo
PATHS = {
    "player": "",
    "wl": "/wl?significant=0",
    "recent": "/recentMatches",
    "heroes": "/heroes?significant=0",
    "totals": "/totals?significant=0",
}
HISTORY = "/matches?significant=0&" + "&".join(f"project={field}" for field in (
    "hero_id", "start_time", "duration", "game_mode", "kills", "deaths", "assists", "gold_per_min", "xp_per_min",
    "last_hits", "hero_damage", "lane_role"))
GAME_MODES = {
    1: "All Pick", 2: "Captains Mode", 3: "Random Draft", 4: "Single Draft", 5: "All Random",
    12: "Least Played", 16: "Captains Draft", 18: "Ability Draft", 19: "Event", 20: "Deathmatch",
    21: "1v1 Mid", 22: "Ranked All Pick", 23: "Turbo",
}
# Режими зі звичайними лініями 5 на 5. У Turbo та подіях інший фарм, у середнє за позиціями вони не входять
POSITION_MODES = {1, 2, 3, 4, 5, 12, 16, 22}
RANKS = ["Herald", "Guardian", "Crusader", "Archon", "Legend", "Ancient", "Divine", "Immortal"]
AVERAGES = ["kills", "deaths", "assists", "gold_per_min", "xp_per_min", "last_hits", "hero_damage", "duration"]

router = APIRouter(prefix="/api/me", tags=["Профіль"])

_cache: dict[int, tuple[float, dict]] = {}
_heroes: tuple[float, dict] = (0, {})
_refreshed: dict[int, float] = {}
_locks: dict[int, threading.Lock] = defaultdict(threading.Lock)  # окремий замок на гравця
_histories: dict[int, tuple[float, list[dict]]] = {}
_history_locks: dict[int, threading.Lock] = defaultdict(threading.Lock)


def _request(path: str, method: str = "GET"):
    request = urllib.request.Request(
        API + path, method=method, headers={"User-Agent": "Mozilla/5.0 (compatible; stats-sync)"}
    )
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)


def _hero_list() -> dict[int, dict]:
    global _heroes
    loaded_at, heroes = _heroes
    if time.time() - loaded_at > HEROES_CACHE_TIME:
        heroes = {
            h["id"]: {"key": h["name"].removeprefix("npc_dota_hero_"), "name": h["localized_name"],
                      "img": IMAGES + h["img"].rstrip("?")}
            for h in _request("/heroStats")
        }
        _heroes = (time.time(), heroes)
    return heroes


def _rank(tier: int | None, leaderboard: int | None) -> str | None:
    """Ранг: десятки це медаль, одиниці кількість зірок. 54 -> Legend 4."""
    if not tier or not 1 <= tier // 10 <= len(RANKS):
        return None
    name = RANKS[tier // 10 - 1]
    if tier // 10 == len(RANKS):
        return f"{name} #{leaderboard}" if leaderboard else name
    return f"{name} {tier % 10}"


def _match(m: dict, heroes: dict[int, dict]) -> dict:
    radiant = m["player_slot"] < 128
    return {
        "match_id": m["match_id"],
        "hero": heroes.get(m["hero_id"], {"name": "Невідомий герой", "img": None}),
        "won": None if m["radiant_win"] is None else m["radiant_win"] == radiant,
        "mode": GAME_MODES.get(m["game_mode"], "Інший режим"),
        "started_at": m["start_time"],
        **{key: m.get(key) for key in ("duration", "kills", "deaths", "assists", "gold_per_min", "xp_per_min",
                                      "last_hits", "hero_damage")},
        "position": positions.estimate(m.get("lane_role"), m.get("last_hits"), m["duration"])
        if m["game_mode"] in POSITION_MODES else None,
    }


def _averages(matches: list[dict]) -> dict:
    """Середнє за матч. Чого OpenDota не знає для окремих матчів, те не рахуємо."""
    found = {}
    for key in AVERAGES:
        values = [m[key] for m in matches if m[key] is not None]
        if values:
            found[key] = round(sum(values) / len(values), 1)
    return found


def _top_heroes(matches: list[dict], count: int = 3) -> list[dict]:
    """Найчастіші герої в цих матчах."""
    by_hero = defaultdict(list)
    for m in matches:
        if m["hero"].get("key"):
            by_hero[m["hero"]["key"]].append(m)
    top = sorted(by_hero.values(), key=len, reverse=True)[:count]
    return [{**games[0]["hero"], "games": len(games), "wins": sum(m["won"] is True for m in games),
             "losses": sum(m["won"] is False for m in games)} for games in top]


def _load(account_id: int) -> dict:
    with ThreadPoolExecutor(max_workers=len(PATHS)) as pool:
        jobs = {key: pool.submit(_request, f"/players/{account_id}{path}") for key, path in PATHS.items()}
        heroes = _hero_list()
        data = {key: job.result() for key, job in jobs.items()}

    player = data["player"]
    profile = player.get("profile") or {}
    totals = {t["field"]: t["sum"] / t["n"] for t in data["totals"] if t["n"]}
    tier = player.get("rank_tier")
    played = sorted((h for h in data["heroes"] if h["games"]), key=lambda h: (-h["games"], -h["win"]))
    return {
        "name": profile.get("personaname"),
        "avatar_url": profile.get("avatarfull"),
        "rank": _rank(tier, player.get("leaderboard_rank")),
        "wins": data["wl"]["win"],
        "losses": data["wl"]["lose"],
        # hero_id 0: гру скасовано ще до вибору героя
        "matches": [_match(m, heroes) for m in data["recent"] if m["hero_id"]],
        "heroes": [
            {
                **heroes.get(int(h["hero_id"]), {"name": "Невідомий герой", "img": None}),
                "games": h["games"], "wins": h["win"], "last_played": h["last_played"],
            }
            for h in played[:TOP_HEROES]
        ],
        "heroes_played": len(played),
        "averages": {key: round(totals[key], 1) for key in AVERAGES if key in totals},
    }


def player_stats(account_id: int) -> dict:
    """Статистика з пам'яті або з OpenDota. Якщо OpenDota не відповідає, віддаємо попередню."""
    with _locks[account_id]:
        loaded_at, stats = _cache.get(account_id, (0, None))
        if stats is None or time.time() - loaded_at > CACHE_TIME:
            try:
                stats = _load(account_id)
                loaded_at = time.time()
                _cache[account_id] = (loaded_at, stats)
            except (OSError, ValueError, KeyError, TypeError) as error:
                log.warning("Профіль %d: OpenDota не відповіла (%r)", account_id, error)
                if stats is None:
                    raise HTTPException(status_code=502, detail="OpenDota зараз не відповідає")
        return {**stats, "loaded_at": int(loaded_at)}


def match_history(account_id: int) -> list[dict]:
    """Усі матчі гравця від нових до старих: з пам'яті або з OpenDota."""
    with _history_locks[account_id]:
        loaded_at, matches = _histories.get(account_id, (0, None))
        if matches is None or time.time() - loaded_at > CACHE_TIME:
            try:
                heroes = _hero_list()
                matches = [_match(m, heroes) for m in _request(f"/players/{account_id}{HISTORY}") if m["hero_id"]]
                matches.sort(key=lambda m: m["started_at"], reverse=True)
                _histories.pop(account_id, None)  # щойно завантажена стає останньою в черзі
                _histories[account_id] = (time.time(), matches)
                for old in list(_histories)[:-HISTORIES_KEPT]:
                    _histories.pop(old, None)
            except (OSError, ValueError, KeyError, TypeError) as error:
                log.warning("Матчі %d: OpenDota не відповіла (%r)", account_id, error)
                if matches is None:
                    raise HTTPException(status_code=502, detail="OpenDota зараз не відповідає")
        return matches


def _account_id(user: dict) -> int:
    return user["steam_id"] - STEAM_ID_BASE


# ---------------------------------------------------------------- адреси

@router.get("", summary="Хто увійшов (null, якщо ніхто)")
def me(user: dict | None = Depends(auth.current_user)):
    if user is None:
        return None
    return {
        "account_id": _account_id(user), "name": user["name"], "avatar_url": user["avatar_url"],
        "favorites": db.favorite_names(user["steam_id"]),
        "favorite_players": db.favorite_player_names(user["steam_id"]),
    }


@router.get("/stats", summary="Моя статистика з OpenDota")
def my_stats(user: dict = Depends(auth.require_user)):
    stats = player_stats(_account_id(user))
    if stats["name"] and (stats["name"], stats["avatar_url"]) != (user["name"], user["avatar_url"]):
        db.update_user(user["steam_id"], stats["name"], stats["avatar_url"])
    return stats


@router.get("/matches", summary="Мої матчі з фільтрами")
def my_matches(
    hero: str | None = Query(None, max_length=50, description="Ключ героя, наприклад axe"),
    mode: str | None = Query(None, max_length=30, description="Назва режиму, наприклад Turbo"),
    turbo: bool = Query(True, description="false: без матчів Turbo"),
    position: int | None = Query(None, ge=1, le=5, description="Позиція від 1 до 5"),
    result: Literal["win", "loss"] | None = None,
    since: int | None = Query(None, description="Не раніше, секунди від 1970 року"),
    until: int | None = Query(None, description="Раніше ніж, секунди від 1970 року"),
    offset: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    user: dict = Depends(auth.require_user),
):
    history = match_history(_account_id(user))
    found = [
        m for m in history
        if (hero is None or m["hero"].get("key") == hero)
        and (mode is None or m["mode"] == mode)
        and (turbo or m["mode"] != "Turbo")
        and (position is None or m["position"] == position)
        and (result is None or m["won"] is (result == "win"))
        and (since is None or m["started_at"] >= since)
        and (until is None or m["started_at"] < until)
    ]
    heroes = Counter((m["hero"]["name"], m["hero"]["key"], m["hero"]["img"]) for m in history if m["hero"].get("key"))
    played = Counter(m["position"] for m in history)
    return {
        "total": len(found),
        "wins": sum(m["won"] is True for m in found),
        "losses": sum(m["won"] is False for m in found),
        "averages": {key: round(sum(m[key] or 0 for m in found) / len(found), 1) for key in ("kills", "deaths", "assists")}
        if found else None,
        "matches": found[offset:offset + limit],
        # Для списків у фільтрах: лише те, що гравець справді грав
        "heroes": [{"key": key, "name": name, "img": img, "games": games}
                   for (name, key, img), games in sorted(heroes.items())],
        "modes": [{"name": name, "games": games} for name, games in Counter(m["mode"] for m in history).most_common()],
        "positions": [{"key": key, "name": name, "games": played[key]} for key, name in positions.NAMES.items()],
    }


@router.get("/positions", summary="Моя середня статистика за позиціями")
def my_positions(user: dict = Depends(auth.require_user)):
    history = match_history(_account_id(user))
    played = {number: [m for m in history if m["position"] == number] for number in positions.NAMES}
    return {
        "total": len(history),
        "known": sum(map(len, played.values())),
        "positions": [
            {
                "name": name, "games": len(played[number]),
                "wins": sum(m["won"] is True for m in played[number]),
                "losses": sum(m["won"] is False for m in played[number]),
                "averages": _averages(played[number]),
                "heroes": _top_heroes(played[number]),
            }
            for number, name in positions.NAMES.items()
        ],
    }


@router.post("/refresh", summary="Попросити OpenDota перечитати мої матчі", dependencies=[Depends(auth.same_site)])
def refresh(user: dict = Depends(auth.require_user)):
    account_id = _account_id(user)
    with _locks[account_id]:
        wait = _refreshed.get(account_id, 0) + REFRESH_EVERY - time.time()
        if wait > 0:
            raise HTTPException(status_code=429, detail=f"Спробуйте за {int(wait // 60) + 1} хв")
        _refreshed[account_id] = time.time()
    try:
        _request(f"/players/{account_id}/refresh", method="POST")
    except (OSError, ValueError) as error:
        log.warning("Профіль %d: не вдалося оновити (%r)", account_id, error)
        _refreshed.pop(account_id, None)
        raise HTTPException(status_code=502, detail="OpenDota зараз не відповідає")
    with _history_locks[account_id]:
        if account_id in _histories:
            _histories[account_id] = (0, _histories[account_id][1])
    with _locks[account_id]:
        if account_id in _cache:
            _cache[account_id] = (0, _cache[account_id][1])  # застаріла, але лишається запасною
    return {"status": "ok"}


@router.get("/favorites", summary="Улюблені команди, їхні останні матчі та улюблені гравці")
def favorites(user: dict = Depends(auth.require_user)):
    return db.favorites(user["steam_id"])


@router.put("/favorites/{team:path}", summary="Додати улюблену команду", dependencies=[Depends(auth.same_site)])
def add_favorite(team: str, user: dict = Depends(auth.require_user)):
    if not db.add_favorite(user["steam_id"], team):
        raise HTTPException(status_code=404, detail="Такої команди немає або список улюблених заповнено")
    return {"status": "ok"}


@router.delete("/favorites/{team:path}", summary="Прибрати улюблену команду", dependencies=[Depends(auth.same_site)])
def remove_favorite(team: str, user: dict = Depends(auth.require_user)):
    db.remove_favorite(user["steam_id"], team)
    return {"status": "ok"}


def _pro_account(player: str) -> int:
    data = db.get_player(player)
    if data is None or data["account_id"] is None:
        raise HTTPException(status_code=404, detail="Такого гравця немає")
    return data["account_id"]


@router.put("/favorite-players/{player:path}", summary="Додати улюбленого гравця",
            dependencies=[Depends(auth.same_site)])
def add_favorite_player(player: str, user: dict = Depends(auth.require_user)):
    if not db.add_favorite_player(user["steam_id"], _pro_account(player)):
        raise HTTPException(status_code=409, detail="Список улюблених заповнено")
    return {"status": "ok"}


@router.delete("/favorite-players/{player:path}", summary="Прибрати улюбленого гравця",
               dependencies=[Depends(auth.same_site)])
def remove_favorite_player(player: str, user: dict = Depends(auth.require_user)):
    db.remove_favorite_player(user["steam_id"], _pro_account(player))
    return {"status": "ok"}
