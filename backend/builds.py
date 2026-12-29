"""Збірки предметів героя за журналами покупок із турнірних матчів.

Для кожної карти відомо, що й коли купив гравець. З цього рахуємо, з чого починають, що беруть на ранній
стадії та які великі предмети купують першими, другими й так далі, окремо для кожної позиції.
"""
from collections import Counter, defaultdict
from statistics import median

import positions

PERIOD = 90 * 86400
GAMES = 300             # стільки останніх карт героя беремо за PERIOD
MIN_GAMES = 15          # позиції з меншою кількістю карт окремо не показуємо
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

QUERY = """
SELECT pm.match_id, pm.account_id, np.name, m.start_time, m.duration, (pm.player_slot < 128) = m.radiant_win AS win,
    pm.lane_role, pm.last_hits, pm.kills, pm.deaths, pm.assists, pm.purchase_log, l.name AS league
FROM player_matches pm JOIN matches m USING (match_id)
LEFT JOIN notable_players np USING (account_id) LEFT JOIN leagues l USING (leagueid)
WHERE pm.hero_id = {hero} AND pm.purchase_log IS NOT NULL AND m.start_time > {since}
ORDER BY pm.match_id DESC LIMIT {limit}
"""


def query(hero_id: int, now: float) -> str:
    return " ".join(QUERY.format(hero=int(hero_id), since=int(now - PERIOD), limit=GAMES).split())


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
    slots = []
    for n in range(SLOTS):
        reached = [g for g in games if len(g["core"]) > n]
        top = _popular([(*g["core"][n], g["win"]) for g in reached], len(reached), 5)
        if len(reached) >= MIN_GAMES and top:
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
                   for g in games if g["name"]][:RECENT],
    }


def build(rows: list[dict], items: dict[str, dict], nicknames: dict[int, str]) -> dict:
    """Збірки для всіх позицій разом (0) і для кожної, де карт достатньо."""
    by_position = defaultdict(list)
    for row in rows:
        if not row["purchase_log"] or row["duration"] < positions.MIN_DURATION:
            continue
        game = {**_purchases(row["purchase_log"], items), "win": bool(row["win"]), "duration": row["duration"],
                "start_time": row["start_time"], "league": row["league"], "kda": [row["kills"], row["deaths"], row["assists"]],
                "name": nicknames.get(row["account_id"]) or row["name"]}
        by_position[0].append(game)
        if position := positions.estimate(row["lane_role"], row["last_hits"], row["duration"]):
            by_position[position].append(game)
    groups = [{"position": p, "title": positions.NAMES.get(p, "Усі позиції"), **_summary(games)}
              for p, games in sorted(by_position.items()) if len(games) >= MIN_GAMES]
    used = {i["key"] for g in groups for part in (g["start"], g["early"], *(s["items"] for s in g["slots"]),
                                                  *(r["items"] for r in g["recent"])) for i in part}
    return {"groups": groups, "items": {key: {k: items[key][k] for k in ("key", "name", "img", "cost")} for key in sorted(used)}}
