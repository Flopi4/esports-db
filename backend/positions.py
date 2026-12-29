"""Позиції гравців (1 керрі, 2 мід, 3 хардлейн, 4 софт-сапорт, 5 фул-сапорт) за їхніми останніми картами.

OpenDota називає лише «core» і «support», тому позицію рахуємо самі. У кожній карті двоє з найменшим
фармом у команді це сапорти, решта троє кори; далі вирішує лінія: керрі та фул-сапорт починають
на легкій, хардлейнер і софт-сапорт на складній. Позиція гравця та, яку він займав найчастіше.
"""
from collections import Counter, defaultdict
from itertools import permutations

PERIOD = 90 * 86400
NAMES = {1: "Керрі", 2: "Мід", 3: "Хардлейн", 4: "Софт-сапорт", 5: "Фул-сапорт"}
CORE_LAST_HITS = 4      # добитих кріпів за хвилину
MIN_DURATION = 600      # коротші ігри хтось покинув, фарм у них нічого не каже
SAFE, MID, OFF = 1, 2, 3    # lane_role в OpenDota

QUERY = """
SELECT pm.match_id, pm.player_slot < 128 AS radiant, pm.account_id, pm.lane_role, pm.last_hits, pm.gold_per_min
FROM player_matches pm
WHERE pm.lane_role IS NOT NULL AND pm.match_id IN (
    SELECT p.match_id FROM player_matches p JOIN matches m ON m.match_id = p.match_id
    WHERE m.start_time > {since} AND p.account_id IN ({accounts}))
"""


def query(accounts: list[int], since: int) -> str:
    return " ".join(QUERY.format(since=int(since), accounts=",".join(str(int(a)) for a in accounts)).split())


def lineup_positions(players: list[dict]) -> dict[int, int]:
    """account_id -> позиція в одній карті. Порожньо, якщо розстановка незвична."""
    if len(players) != 5:
        return {}
    by_farm = sorted(players, key=lambda p: (p["last_hits"] or 0, p["gold_per_min"] or 0), reverse=True)
    cores, supports = by_farm[:3], by_farm[3:]
    core_lanes = {p["lane_role"]: p["account_id"] for p in cores}
    if set(core_lanes) != {SAFE, MID, OFF}:
        return {}
    found = {core_lanes[SAFE]: 1, core_lanes[MID]: 2, core_lanes[OFF]: 3}
    support_lanes = {p["lane_role"]: p["account_id"] for p in supports}
    if set(support_lanes) == {SAFE, OFF}:
        found |= {support_lanes[OFF]: 4, support_lanes[SAFE]: 5}
    return found


def estimate(lane: int | None, last_hits: int | None, duration: int) -> int | None:
    """Позиція гравця, коли фарм решти команди невідомий (звичайні ігри).
    Межу перевірено на картах профі: кори добивають понад 4 кріпи за хвилину, сапорти менше, збіг 98-99%."""
    if lane not in (SAFE, MID, OFF) or last_hits is None or duration < MIN_DURATION:
        return None
    core = last_hits * 60 / duration >= CORE_LAST_HITS
    if lane == MID:
        return 2 if core else None  # сапорт, що допомагав на міді: 4 чи 5, невідомо
    return {(SAFE, True): 1, (OFF, True): 3, (OFF, False): 4, (SAFE, False): 5}[lane, core]


def replace_inactive(rosters: dict[int, list[dict]], rows: list[dict]) -> None:
    """OpenDota інколи лишає у складі того, хто давно не грає. Якщо в гравця немає жодної карти за PERIOD,
    ставимо замість нього того, хто зіграв з рештою складу більшість карт."""
    active = {row["account_id"] for row in rows}
    taken = {p["account_id"] for players in rosters.values() for p in players}
    sides = defaultdict(set)
    for row in rows:
        sides[row["match_id"], row["radiant"]].add(row["account_id"])
    for players in rosters.values():
        core = {p["account_id"] for p in players if p["account_id"] in active}
        if len(core) < 3 or len(core) == len(players):
            continue
        # Карти складу: ті, де грали щонайменше троє з нього
        games = [side for side in sides.values() if len(side & core) >= 3]
        others = Counter(a for side in games for a in side if a and a not in taken)
        newcomers = [a for a, count in others.most_common() if count > len(games) / 2]
        for i, player in enumerate(players):
            if player["account_id"] not in active and newcomers:
                players[i] = {"account_id": newcomers.pop(0), "name": None}
                taken.add(players[i]["account_id"])


def count_positions(rows: list[dict]) -> dict[int, Counter]:
    """account_id -> скільки карт зіграно на кожній позиції."""
    sides = defaultdict(list)
    for row in rows:
        sides[row["match_id"], row["radiant"]].append(row)
    played: dict[int, Counter] = defaultdict(Counter)
    for players in sides.values():
        for account, position in lineup_positions(players).items():
            if account:
                played[account][position] += 1
    return played


def assign(roster: list[int], played: dict[int, Counter]) -> dict[int, int]:
    """Розподіляє позиції в команді без повторів так, щоб збіг з іграми був найбільший."""
    known = [a for a in roster if played.get(a)]
    if not known:
        return {}
    if len(known) > 5:
        return {a: played[a].most_common(1)[0][0] for a in known}

    def share(account: int, position: int) -> float:
        return played[account][position] / played[account].total()

    best = max(permutations(range(1, 6), len(known)),
               key=lambda order: sum(share(a, p) for a, p in zip(known, order)))
    # Позицію, на якій гравець узагалі не грав, не вигадуємо
    return {a: p for a, p in zip(known, best) if played[a][p]}
