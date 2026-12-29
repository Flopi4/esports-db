"""Завантаження реальних матчів професійної Dota 2 з OpenDota (https://www.opendota.com).

Запуск:  py.exe sync_opendota.py

Перший запуск завантажує всі матчі з SINCE (кілька хвилин), наступні лише нові.
OpenDota рахує кожну карту окремо, тут карти збираються в серії (матчі) за series_id.
Спершу все завантажується в пам'ять і лише потім одним блоком пишеться в базу,
тому обрив інтернету посередині нічого не псує.
"""
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

import db
import positions

API = "https://api.opendota.com/api"
SINCE = int(datetime(2026, 1, 1, tzinfo=timezone.utc).timestamp())
OVERLAP = 24 * 3600            # карти з'являються в OpenDota із затримкою, тому перечитуємо останню добу
ROSTER_EVERY = 24 * 3600       # команди і склади оновлюємо раз на добу
FEATURED_COUNT = 20            # скільки провідних команд показує сайт
FEATURED_ACTIVE = 90 * 86400   # лише ті, що грали останні 90 днів

BEST_OF = {0: 1, 1: 3, 2: 5, 3: 2}                  # series_type -> кількість карт
ROSTER_STATE = "last_roster_sync_2"                 # змінити номер, щоб склади оновилися одразу після зміни коду


def fetch(path: str):
    """GET із паузою, щоб не перевищити безкоштовний ліміт (60 запитів на хвилину)."""
    request = urllib.request.Request(API + path, headers={"User-Agent": "Mozilla/5.0 (compatible; stats-sync)"})
    for attempt in range(4):
        time.sleep(1.1)
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code != 429 and error.code < 500 or attempt == 3:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == 3:
                raise
        time.sleep(15 * (attempt + 1))


def fetch_maps(since: int, log) -> list[dict]:
    """Усі професійні карти від `since` до зараз, від старих до нових."""
    maps: dict[int, dict] = {}
    path = "/proMatches"
    while True:
        page = fetch(path)
        if not page:
            break
        maps.update((m["match_id"], m) for m in page)
        oldest = min(m["start_time"] for m in page)
        log(f"  карт: {len(maps)}, дійшли до {_day(oldest)}")
        if oldest < since:
            break
        path = f"/proMatches?less_than_match_id={min(m['match_id'] for m in page)}"
    return sorted((m for m in maps.values() if m["start_time"] >= since), key=lambda m: m["start_time"])


def fetch_teams_and_rosters(log) -> tuple[list[dict], list[dict], dict[int, list[dict]]]:
    """Усі відомі OpenDota команди (для логотипів), провідні команди та їхні склади."""
    now = time.time()
    teams = fetch("/teams")
    active = [t for t in teams if t["name"] and (t["last_match_time"] or 0) > now - FEATURED_ACTIVE]
    featured = sorted(active, key=lambda t: -t["rating"])[:FEATURED_COUNT]
    pros = {p["account_id"]: p for p in fetch("/proPlayers")}

    members = {
        team["team_id"]: [
            {"account_id": p["account_id"], "name": p["name"]}
            for p in fetch(f"/teams/{team['team_id']}/players")
            if p["is_current_team_member"] and (p["name"] or "").strip()
        ]
        for team in featured
    }
    # OpenDota не завжди позначає поточний склад. Якщо в ньому не п'ятеро, беремо тих, хто грав останню карту
    complete = {p["account_id"] for players in members.values() if len(players) == 5 for p in players}
    for team_id, players in members.items():
        if len(players) != 5:
            lineup = fetch_last_lineup(team_id)
            substitutes = [p for p in lineup if p["account_id"] in complete]
            if len(substitutes) <= 2:  # більше: це не заміни, а той самий склад під новою назвою
                lineup = [p for p in lineup if p not in substitutes]
            if len(lineup) > len(players) or len(players) > 5 and lineup:
                members[team_id] = lineup

    rows = fetch_lanes({p["account_id"] for players in members.values() for p in players}, log)
    positions.replace_inactive(members, rows)
    played = positions.count_positions(rows)

    # Гравець належить команді, за яку грав останньою
    rosters, taken = {}, set()
    for team in sorted(featured, key=lambda t: -t["last_match_time"]):
        team_id = team["team_id"]
        rosters[team_id] = []
        for p in members[team_id]:
            pro = pros.get(p["account_id"], {})
            nickname = (pro.get("name") or p["name"] or "").strip()
            if nickname and p["account_id"] not in taken:
                taken.add(p["account_id"])
                rosters[team_id].append({
                    "nickname": nickname, "position": None, "account_id": p["account_id"],
                    "avatar": pro.get("avatarfull"),
                })
        found = positions.assign([p["account_id"] for p in rosters[team_id]], played)
        for p in rosters[team_id]:
            p["position"] = found.get(p["account_id"])
        rosters[team_id].sort(key=lambda p: p["position"] or 9)
    log(f"  команд: {len(featured)}, гравців: {sum(map(len, rosters.values()))}")
    return teams, featured, rosters


def fetch_lanes(accounts: set[int], log) -> list[dict]:
    """Лінії та фарм в останніх картах цих гравців: з них рахуємо позиції.
    Без цих даних склади однаково оновлюються, а позиції лишаються попередні."""
    if not accounts:
        return []
    sql = positions.query(sorted(accounts), time.time() - positions.PERIOD)
    try:
        return fetch("/explorer?sql=" + urllib.parse.quote(sql))["rows"]
    except (OSError, ValueError, KeyError) as error:
        log(f"  позиції гравців не оновлено: {error!r}")
        return []


def fetch_last_lineup(team_id: int) -> list[dict]:
    """Хто грав за команду в її останній карті."""
    maps = fetch(f"/teams/{team_id}/matches")
    if not maps:
        return []
    last = max(maps, key=lambda m: m["start_time"])
    return [
        {"account_id": p["account_id"], "name": p.get("name") or p.get("personaname")}
        for p in fetch(f"/matches/{last['match_id']}")["players"]
        if p.get("account_id") and (p["player_slot"] < 128) == last["radiant"]
    ]


def _day(timestamp: int) -> str:
    return datetime.fromtimestamp(timestamp, timezone.utc).date().isoformat()


class Writer:
    """Записує завантажене в базу, зіставляючи ID OpenDota з нашими."""

    def __init__(self, conn: db.Database):
        self.conn = conn
        self.teams = self._ids("teams")
        self.tournaments = self._ids("tournaments")
        self.names = {t: {r["name"] for r in conn.fetchall(f"SELECT name FROM {t}")} for t in ("teams", "tournaments")}
        self.known_maps = {r["map_id"] for r in conn.fetchall("SELECT map_id FROM match_maps")}
        self.series = {
            (r["series_key"], frozenset((r["team1_id"], r["team2_id"]))): r["id"]
            for r in conn.fetchall("SELECT id, series_key, team1_id, team2_id FROM matches")
        }

    def _ids(self, table: str) -> dict[int, int]:
        rows = self.conn.fetchall(f"SELECT id, opendota_id FROM {table} WHERE opendota_id IS NOT NULL")
        return {r["opendota_id"]: r["id"] for r in rows}

    def _free_name(self, table: str, name: str, opendota_id: int, limit: int) -> str:
        """Різні команди можуть мати однакову назву: до другої додаємо її ID."""
        name = name.strip()[:limit] or f"#{opendota_id}"
        if name in self.names[table]:
            suffix = f" #{opendota_id}"
            name = name[:limit - len(suffix)] + suffix
        self.names[table].add(name)
        return name

    def team(self, opendota_id: int, name: str) -> int:
        if opendota_id not in self.teams:
            self.teams[opendota_id] = self.conn.insert(
                "INSERT INTO teams (name, opendota_id, featured) VALUES (:name, :od, 0)",
                {"name": self._free_name("teams", name, opendota_id, 100), "od": opendota_id},
            )
        return self.teams[opendota_id]

    def tournament(self, league_id: int, name: str) -> int:
        if league_id not in self.tournaments:
            self.tournaments[league_id] = self.conn.insert(
                "INSERT INTO tournaments (name, discipline, opendota_id) VALUES (:name, 'Dota 2', :od)",
                {"name": self._free_name("tournaments", name, league_id, 200), "od": league_id},
            )
        return self.tournaments[league_id]

    def save_team_info(self, teams: list[dict]) -> None:
        """Тег, логотип і рейтинг для команд, які вже є в базі."""
        for t in teams:
            if t["team_id"] not in self.teams:
                continue
            logo = (t["logo_url"] or "").replace("http://", "https://", 1)
            self.conn.execute(
                "UPDATE teams SET tag = :tag, logo_url = :logo, rating = :rating WHERE id = :id",
                {"tag": (t["tag"] or "").strip()[:50] or None, "logo": logo or None, "rating": t["rating"],
                 "id": self.teams[t["team_id"]]},
            )

    def save_featured(self, featured: list[dict], rosters: dict[int, list[dict]]) -> None:
        previous = {r["account_id"]: r["role"] for r in self.conn.fetchall("SELECT account_id, role FROM players")
                    if r["role"] in positions.NAMES.values()}
        self.conn.execute("UPDATE teams SET featured = 0")
        self.conn.execute("DELETE FROM players")
        nicknames = set()
        for t in featured:
            team_id = self.team(t["team_id"], t["name"])
            self.conn.execute("UPDATE teams SET featured = 1 WHERE id = :id", {"id": team_id})
            for p in rosters[t["team_id"]]:
                nickname = p["nickname"][:50]
                if nickname in nicknames:
                    nickname = f"{nickname[:20]} ({t['name'].strip()[:25]})"
                if nickname in nicknames:
                    continue
                nicknames.add(nickname)
                self.conn.execute(
                    "INSERT INTO players (nickname, role, team_id, account_id, avatar_url) "
                    "VALUES (:n, :r, :t, :account, :avatar)",
                    {"n": nickname, "r": positions.NAMES.get(p["position"]) or previous.get(p["account_id"]), "t": team_id, "account": p["account_id"],
                     "avatar": p["avatar"]},
                )

    def save_maps(self, maps: list[dict]) -> int:
        """Додає нові карти і перераховує рахунок зачеплених серій. Повертає кількість нових карт."""
        added, touched = 0, set()
        for m in maps:
            radiant, dire = m["radiant_team_id"], m["dire_team_id"]
            if (m["match_id"] in self.known_maps or not radiant or not dire or radiant == dire
                    or not m["radiant_name"] or not m["dire_name"] or m["radiant_win"] is None):
                continue
            team1, team2 = self.team(radiant, m["radiant_name"]), self.team(dire, m["dire_name"])
            series_key = m["series_id"] or -m["match_id"]
            key = (series_key, frozenset((team1, team2)))
            if key not in self.series:
                league = (m["league_name"] or "").strip() or "Без назви"
                self.series[key] = self.conn.insert(
                    "INSERT INTO matches (played_on, tournament, tournament_id, started_at, best_of, series_key, "
                    "team1_id, team2_id, score1, score2) "
                    "VALUES (:day, :league, :league_id, :start, :best_of, :series_key, :t1, :t2, 0, 0)",
                    {
                        "day": _day(m["start_time"]), "league": league[:200],
                        "league_id": self.tournament(m["leagueid"], league), "start": m["start_time"],
                        "best_of": BEST_OF.get(m["series_type"]) if m["series_id"] else 1,
                        "series_key": series_key, "t1": team1, "t2": team2,
                    },
                )
            match_id = self.series[key]
            self.conn.execute(
                "INSERT INTO match_maps (map_id, match_id, winner_team_id, started_at, duration) "
                "VALUES (:map, :match, :winner, :start, :duration)",
                {"map": m["match_id"], "match": match_id, "winner": team1 if m["radiant_win"] else team2,
                 "start": m["start_time"], "duration": m["duration"]},
            )
            self.known_maps.add(m["match_id"])
            touched.add(match_id)
            added += 1

        for match_id in touched:
            self.conn.execute(
                "UPDATE matches SET "
                "score1 = (SELECT COUNT(*) FROM match_maps WHERE match_id = :id AND winner_team_id = team1_id), "
                "score2 = (SELECT COUNT(*) FROM match_maps WHERE match_id = :id AND winner_team_id = team2_id) "
                "WHERE id = :id",
                {"id": match_id},
            )
        return added

    def set_state(self, name: str, value: int) -> None:
        self.conn.execute("DELETE FROM sync_state WHERE name = :n", {"n": name})
        self.conn.execute("INSERT INTO sync_state (name, value) VALUES (:n, :v)", {"n": name, "v": str(value)})


def _state() -> dict[str, int]:
    conn = db.connect()
    try:
        return {r["name"]: int(r["value"]) for r in conn.fetchall("SELECT name, value FROM sync_state")}
    finally:
        conn.close()


def sync(log=print) -> int:
    """Один цикл оновлення. Повертає кількість нових карт."""
    if db.DATA_SOURCE != "opendota":
        raise RuntimeError("Увімкнено демо-дані (DATA_SOURCE=demo), оновлювати нічого.")
    started = int(time.time())
    state = _state()

    teams_and_rosters = None
    if started - state.get(ROSTER_STATE, 0) >= ROSTER_EVERY:
        log("Команди і склади...")
        teams_and_rosters = fetch_teams_and_rosters(log)

    log("Матчі...")
    since = max(SINCE, state["last_sync"] - OVERLAP) if "last_sync" in state else SINCE
    maps = fetch_maps(since, log)

    conn = db.connect()
    try:
        writer = Writer(conn)
        if teams_and_rosters:
            teams, featured, rosters = teams_and_rosters
            writer.save_featured(featured, rosters)
            writer.set_state(ROSTER_STATE, started)
        added = writer.save_maps(maps)
        if teams_and_rosters:
            writer.save_team_info(teams)  # після матчів, щоб охопити й щойно додані команди
        writer.set_state("last_sync", started)
        conn.commit()
    finally:
        conn.close()  # без commit зміни відкочуються
    log(f"Готово: нових карт {added}.")
    return added


if __name__ == "__main__":
    db.init_db()
    sync()
