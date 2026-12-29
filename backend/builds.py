"""Збірки предметів героя за журналами покупок із турнірних матчів.

Для кожної карти відомо, що й коли купив гравець. З цього рахуємо, з чого починають, що беруть на ранній
стадії та які великі предмети купують першими, другими й так далі, окремо для кожної позиції.
"""
from collections import Counter, defaultdict
from statistics import median

import positions

PERIOD = 90 * 86400
LONG_PERIOD = 365 * 86400   # для позицій, на яких за PERIOD карт замало
GAMES = 300             # стільки останніх карт героя беремо
POSITION_GAMES = 100    # і стільки для кожної позиції
MIN_GAMES = 15          # з меншої кількості карт статистику не рахуємо
MIN_SLOT_GAMES = 8
MIN_SHARE = 0.03        # рідкісніші предмети це випадковість
START_SHARE = 0.1       # те саме для стартових, їх беруть майже однаково
SLOTS = 5               # перший великий предмет, другий, ... п'ятий
RECENT = 8
CORE_COST = 1400
UPGRADED_COST = 2300    # дешевші складники (Yasha, Dragon Lance) зникають, щойно зібрано предмет із них
BOOTS = {"boots", "power_treads", "phase_boots", "arcane_boots", "tranquil_boots"}
CORE_WITHOUT_RECIPE = {"blink", "aghanims_shard"}
EARLY_WITHOUT_RECIPE = {"bottle", "infused_raindrop", "boots"}
FREE = ("ward_", "tpscroll", "courier")

# Останні карти героя загалом і окремо для кожної пари «лінія + фарм», щоб вистачило й на рідкісні позиції
QUERY = """
WITH games AS (
    SELECT pm.match_id, pm.player_slot, m.start_time, m.duration, m.leagueid, m.radiant_win,
        row_number() OVER (ORDER BY pm.match_id DESC) AS recent,
        row_number() OVER (PARTITION BY pm.lane_role, pm.last_hits * 60 >= {core} * m.duration
                           ORDER BY pm.match_id DESC) AS similar_games
    FROM player_matches pm JOIN matches m USING (match_id)
    WHERE pm.hero_id = {hero} AND pm.purchase_log IS NOT NULL AND m.duration >= {shortest} AND m.start_time > {since})
SELECT pm.match_id, pm.account_id, np.name, g.start_time, g.duration, (g.player_slot < 128) = g.radiant_win AS win,
    pm.lane_role, pm.last_hits, pm.kills, pm.deaths, pm.assists, pm.purchase_log, l.name AS league, g.recent
FROM games g JOIN player_matches pm USING (match_id, player_slot)
LEFT JOIN notable_players np USING (account_id) LEFT JOIN leagues l USING (leagueid)
WHERE g.recent <= {limit} OR g.similar_games <= {position_limit}
ORDER BY g.recent
"""


def query(hero_id: int, now: float) -> str:
    return " ".join(QUERY.format(
        hero=int(hero_id), since=int(now - LONG_PERIOD), core=positions.CORE_LAST_HITS, shortest=positions.MIN_DURATION,
        limit=GAMES, position_limit=POSITION_GAMES).split())


def _purchases(log: list[dict], items: dict[str, dict]) -> dict:
    """Одна карта: стартові предмети з кількістю, ранні та великі з часом першої покупки."""
    start, first = Counter(), {}
    for entry in sorted(log, key=lambda e: e["time"]):
        key, time_ = entry["key"], entry["time"]
        if key not in items or key.startswith(FREE):
            continue
        if time_ <= 0:
            start[key] += 1
        else:
            first.setdefault(key, time_)
    early, core = {}, {}
    for key, time_ in first.items():
        item = items[key]
        if key not in BOOTS and item["cost"] >= CORE_COST and (item["recipes"] or key in CORE_WITHOUT_RECIPE):
            core[key] = time_
        elif key in BOOTS | EARLY_WITHOUT_RECIPE or (item["recipes"] and item["section"] and item["cost"] < CORE_COST):
            early[key] = time_
    used = {part for key in core for recipe in items[key]["recipes"] for part in recipe
            if part in core and core[part] <= core[key]}
    core = {key: time_ for key, time_ in core.items()
            if not (key in used and items[key]["cost"] < UPGRADED_COST and key not in CORE_WITHOUT_RECIPE)}
    if early.keys() & (BOOTS - {"boots"}):
        early.pop("boots", None)
    return {"start": start, "early": early, "core": sorted(core.items(), key=lambda c: c[1])}


def _popular(bought: list[tuple[str, int, bool]], games: int, limit: int) -> list[dict]:
    """Предмети за частотою: у скількох картах куплено, скільки з них виграно, звичайний час покупки."""
    found = defaultdict(list)
    for key, time_, win in bought:
        found[key].append((time_, win))
    rows = [{"key": key, "games": len(rows), "wins": sum(win for _, win in rows),
             "time": round(median(time_ for time_, _ in rows))}
            for key, rows in found.items() if len(rows) >= max(2, games * MIN_SHARE)]
    return sorted(rows, key=lambda r: -r["games"])[:limit]


def _summary(games: list[dict]) -> dict:
    few = len(games) < MIN_GAMES
    slots = []
    for n in range(SLOTS):
        reached = [g for g in games if len(g["core"]) > n]
        top = _popular([(*g["core"][n], g["win"]) for g in reached], len(reached), 5)
        if len(reached) >= MIN_SLOT_GAMES and top:
            slots.append({"games": len(reached), "items": top})
    start = defaultdict(list)
    for g in games:
        for key, count in g["start"].items():
            start[key].append(count)
    return {
        "games": len(games), "wins": sum(g["win"] for g in games),
        "start": [{"key": key, "games": len(counts), "count": round(median(counts))}
                  for key, counts in sorted(start.items(), key=lambda s: -len(s[1]))
                  if len(counts) >= max(2, len(games) * START_SHARE)][:8],
        "early": _popular([(key, time_, g["win"]) for g in games for key, time_ in g["early"].items()], len(games), 6),
        "slots": slots,
        "recent": [{"player": g["name"], **{k: g[k] for k in ("win", "duration", "start_time", "league", "kda")},
                    "items": [{"key": key, "time": time_} for key, time_ in
                              sorted([e for e in g["early"].items() if e[0] in BOOTS] + g["core"], key=lambda i: i[1])]}
                   for g in games if g["name"] or few][:RECENT],
    }


def _group(position: int, title: str, games: list[dict], now: float) -> dict:
    """Беремо останні 90 днів, а коли карт за них замало, то весь рік."""
    recent = [g for g in games if g["start_time"] > now - PERIOD]
    days, games = (90, recent) if len(recent) >= MIN_GAMES else (365, games)
    return {"position": position, "title": title, "days": days, "enough": len(games) >= MIN_GAMES, **_summary(games)}


def build(rows: list[dict], items: dict[str, dict], nicknames: dict[int, str], now: float) -> dict:
    """Збірки для всіх позицій разом (0) і для кожної з п'яти."""
    by_position = {p: [] for p in range(6)}
    for row in rows:
        if not row["purchase_log"]:
            continue
        game = {**_purchases(row["purchase_log"], items), "win": bool(row["win"]), "duration": row["duration"],
                "start_time": row["start_time"], "league": row["league"], "kda": [row["kills"], row["deaths"], row["assists"]],
                "name": nicknames.get(row["account_id"]) or row["name"], "recent": row["recent"] <= GAMES}
        if game["recent"]:
            by_position[0].append(game)
        if position := positions.estimate(row["lane_role"], row["last_hits"], row["duration"]):
            by_position[position].append(game)
    if not by_position[0]:
        return {"groups": [], "items": {}}
    groups = [_group(p, positions.NAMES.get(p, "Усі позиції"), games, now) for p, games in by_position.items()]
    # Частка позиції лише серед останніх карт: рідкісні позиції ми добирали окремо
    played = {p: sum(g["recent"] for g in games) for p, games in by_position.items() if p}
    total = sum(played.values())
    for group in groups:
        if group["position"]:
            group["share"] = round(100 * played[group["position"]] / total, 1) if total else 0
    used = {i["key"] for g in groups for part in (g["start"], g["early"], *(s["items"] for s in g["slots"]),
                                                  *(r["items"] for r in g["recent"])) for i in part}
    return {"groups": groups, "items": {key: {k: items[key][k] for k in ("key", "name", "img", "cost")} for key in sorted(used)}}
