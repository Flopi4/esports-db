"""Мета: кого команди найчастіше беруть на кожній позиції та кого банять у турнірних матчах.

Рахуємо саме частоту, а не вінрейт. За місяць на героя припадає кілька десятків карт, тому різниця у вінрейті
майже випадкова: якщо поділити карти навпіл, вінрейти половин не збігаються, а частота вибору збігається.
"""
import re
from collections import Counter, defaultdict

import positions

PERIOD = 30 * 86400
LONG_PERIOD = 90 * 86400    # між сезонами турнірів мало
MIN_MAPS = 200              # з меншої кількості карт частки ще мінливі, наприклад у перші дні нового патча
HEROES = 5
BANS = 6

# Один рядок із трьома списками: скільки карт зіграно, кого на них брали, кого банили
QUERY = """
WITH games AS (
    SELECT m.match_id, m.start_time, m.duration, m.radiant_win, mp.patch, m.start_time > {recent} AS recent
    FROM matches m JOIN leagues l USING (leagueid) LEFT JOIN match_patch mp USING (match_id)
    WHERE m.start_time > {since} AND l.tier IN ('premium', 'professional'))
SELECT
    (SELECT json_agg(t) FROM (
        SELECT patch, recent, count(*) AS maps, min(start_time) AS since,
            count(*) FILTER (WHERE EXISTS (SELECT 1 FROM picks_bans pb WHERE pb.match_id = games.match_id)) AS drafts
        FROM games GROUP BY 1, 2) t) AS maps,
    (SELECT json_agg(t) FROM (
        SELECT patch, recent, hero_id, lane_role AS lane, last_hits * 60 >= {core} * duration AS core,
            count(*) AS games, count(*) FILTER (WHERE (player_slot < 128) = radiant_win) AS wins
        FROM games JOIN player_matches USING (match_id) WHERE duration >= {shortest} GROUP BY 1, 2, 3, 4, 5) t) AS picks,
    (SELECT json_agg(t) FROM (
        SELECT patch, recent, hero_id, count(*) AS bans
        FROM games JOIN picks_bans USING (match_id) WHERE NOT is_pick GROUP BY 1, 2, 3) t) AS bans
"""


def query(now: float) -> str:
    return " ".join(QUERY.format(recent=int(now - PERIOD), since=int(now - LONG_PERIOD),
                                 core=positions.CORE_LAST_HITS, shortest=positions.MIN_DURATION).split())


def _newest(patches: set[str | None]) -> str | None:
    """7.10 новіший за 7.9, тому порівнюємо числа, а не текст."""
    return max((p for p in patches if p), key=lambda p: [int(n) for n in re.findall(r"\d+", p)], default=None)


def build(data: dict, heroes: list[dict]) -> dict:
    """Беремо останній місяць поточного патча. Поки карт у ньому замало, то весь місяць, а якщо й цього мало, три."""
    known = {h["id"]: {key: h[key] for key in ("key", "name", "img")} for h in heroes}
    groups = data["maps"] or []
    current = _newest({g["patch"] for g in groups if g["recent"]})
    for fits in (lambda r: r["recent"] and r["patch"] == current, lambda r: r["recent"], lambda r: True):
        chosen = [g for g in groups if fits(g)]
        if sum(g["maps"] for g in chosen) >= MIN_MAPS:
            break

    picked, bans = defaultdict(Counter), Counter()
    wins = Counter()
    for row in data["picks"] or []:
        position = positions.BY_LANE.get((row["lane"], row["core"]))
        if position and fits(row) and row["hero_id"] in known:
            picked[position][row["hero_id"]] += row["games"]
            wins[position, row["hero_id"]] += row["wins"]
    for row in data["bans"] or []:
        if fits(row) and row["hero_id"] in known:
            bans[row["hero_id"]] += row["bans"]

    patches = {g["patch"] for g in chosen}
    return {
        "patch": patches.pop() if len(patches) == 1 else None,
        "since": min((g["since"] for g in chosen), default=None),
        "maps": sum(g["maps"] for g in chosen),
        "drafts": sum(g["drafts"] for g in chosen),     # бани відомі не для кожної карти
        "positions": [{"position": position, "name": name, "heroes": [
            {**known[hero], "games": games, "wins": wins[position, hero]}
            for hero, games in picked[position].most_common(HEROES)]} for position, name in positions.NAMES.items()],
        "bans": [{**known[hero], "bans": count} for hero, count in bans.most_common(BANS)],
    }
