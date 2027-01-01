"""Шар роботи з базою даних: MySQL або SQLite.

Яку базу використовувати, визначає змінна MYSQL_DATABASE (див. .env.example):
  * вказана    -> MySQL
  * не вказана -> локальний файл esportsdb.sqlite

Усі SQL-запити зібрані в цьому файлі. Вони написані з іменованими параметрами (:name),
а обгортка Database сама підлаштовує їх під конкретний драйвер.
"""
import functools
import os
import re
import sqlite3
import ssl
import time
from collections import defaultdict
from datetime import date
from pathlib import Path

BASE_DIR = Path(__file__).parent

try:
    from dotenv import load_dotenv
    load_dotenv(BASE_DIR / ".env")
except ImportError:
    pass  # python-dotenv не встановлено: використовуємо змінні середовища як є

import seed

DB_PATH = BASE_DIR / "esportsdb.sqlite"
USE_MYSQL = bool(os.getenv("MYSQL_DATABASE"))
# opendota: реальні матчі (sync_opendota.py), demo: вигадані дані з data/*.json
DATA_SOURCE = os.getenv("DATA_SOURCE") or ("opendota" if USE_MYSQL else "demo")
SCHEMA_PATH = BASE_DIR / ("schema_mysql.sql" if USE_MYSQL else "schema.sql")

USERS_SCHEMA_PATH = BASE_DIR / "schema_users.sql"

# Збільшуй це число, коли змінюєш схему
SCHEMA_VERSION = 5
# Зміни, які можна внести без втрати даних: версія -> команди, що оновлюють попередню
MIGRATIONS = {
    5: [
        "ALTER TABLE players ADD COLUMN account_id BIGINT",
        "ALTER TABLE players ADD COLUMN avatar_url VARCHAR(300)",
        "DELETE FROM sync_state WHERE name = 'last_roster_sync'",  # склади завантажаться заново, вже з ID
    ],
}

# Порядок видалення таблиць (спершу ті, що посилаються на інші)
_DROP_ORDER = ["sync_state", "bracket_matches", "prize_places", "match_maps", "matches", "tournaments",
               "players", "teams", "schema_version"]

_NAMED_PARAM = re.compile(r":(\w+)")

REMEMBER_FOR = 300      # секунд. Матчі змінює лише оновлення з OpenDota, після нього пам'ять очищується одразу
_remembered: dict[tuple, tuple[float, object]] = {}


def remembered(function):
    """Тримає відповідь у пам'яті: ці списки однакові для всіх відвідувачів, а до хмарної бази щоразу йти довго."""
    @functools.wraps(function)
    def wrapper(*args):
        key = (function.__name__, *args)
        saved = _remembered.get(key)
        if saved is None or time.time() - saved[0] > REMEMBER_FOR:
            saved = _remembered[key] = (time.time(), function(*args))
        return saved[1]
    return wrapper


def forget() -> None:
    """Очищує пам'ять, коли дані в базі змінилися."""
    _remembered.clear()


class Database:
    """Єдиний інтерфейс над SQLite і MySQL: іменовані параметри, рядки у вигляді dict."""

    def __init__(self, conn, mysql: bool):
        self.conn = conn
        self.mysql = mysql

    def execute(self, sql: str, params: dict | None = None):
        if self.mysql:
            cursor = self.conn.cursor()
            # PyMySQL очікує %(name)s замість :name
            cursor.execute(_NAMED_PARAM.sub(r"%(\1)s", sql), params)
            return cursor
        return self.conn.execute(sql, params or {})

    def executemany(self, sql: str, rows: list[dict]) -> None:
        for row in rows:
            self.execute(sql, row)

    def insert(self, sql: str, params: dict) -> int:
        """Виконує INSERT і повертає id нового рядка."""
        return self.execute(sql, params).lastrowid

    def fetchall(self, sql: str, params: dict | None = None) -> list[dict]:
        return [dict(row) for row in self.execute(sql, params).fetchall()]

    def fetchone(self, sql: str, params: dict | None = None) -> dict | None:
        row = self.execute(sql, params).fetchone()
        return dict(row) if row is not None else None

    def run_script(self, text: str) -> None:
        """Виконує файл зі схемою (кілька команд поспіль)."""
        if not self.mysql:
            self.conn.executescript(text)
            return
        without_comments = "\n".join(
            line for line in text.splitlines() if not line.strip().startswith("--")
        )
        cursor = self.conn.cursor()
        for statement in without_comments.split(";"):
            if statement.strip():
                cursor.execute(statement)

    def drop_match_tables(self) -> None:
        """Видаляє лише таблиці DOTABASE (інші таблиці в тій самій базі не чіпає)."""
        self.execute("DROP VIEW IF EXISTS team_results")
        for table in _DROP_ORDER:
            self.execute(f"DROP TABLE IF EXISTS {table}")

    def commit(self) -> None:
        self.conn.commit()

    def close(self) -> None:
        self.conn.close()


def connect() -> Database:
    if USE_MYSQL:
        try:
            import pymysql
        except ImportError as error:
            raise RuntimeError("Не встановлено pymysql. Виконайте: pip install -r requirements.txt") from error

        settings = {
            "host": os.getenv("MYSQL_HOST", "127.0.0.1"),
            "port": int(os.getenv("MYSQL_PORT", "3306")),
            "user": os.getenv("MYSQL_USER", "root"),
            "password": os.getenv("MYSQL_PASSWORD", ""),
            "database": os.environ["MYSQL_DATABASE"],
        }
        # Хмарна база: шифроване з'єднання з перевіркою сертифіката сервера
        tls = ssl.create_default_context() if os.getenv("MYSQL_SSL") == "1" else None
        try:
            conn = pymysql.connect(
                **settings, ssl=tls, charset="utf8mb4", cursorclass=pymysql.cursors.DictCursor,
                connect_timeout=10, read_timeout=60, write_timeout=60,  # без них завислий зв'язок чекав би вічно
            )
        except pymysql.err.OperationalError as error:
            raise RuntimeError(
                f"Не вдалося підключитися до MySQL ({settings['host']}:{settings['port']}, "
                f"база '{settings['database']}', користувач '{settings['user']}'). "
                f"Перевірте, що сервер запущений і дані в .env правильні. Деталі: {error}"
            ) from error
        return Database(conn, mysql=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return Database(conn, mysql=False)


def rebuild_db() -> dict | None:
    """Створює схему з нуля. Демо-дані заливає одразу (і повертає звіт), а для OpenDota
    лишає таблиці порожніми: їх наповнює sync_opendota.py.
    Версію схеми записуємо останньою: якщо наповнення впаде посередині, наступний запуск почне заново."""
    conn = connect()
    try:
        conn.drop_match_tables()  # таблиці користувачів лишаються
        conn.run_script(SCHEMA_PATH.read_text(encoding="utf-8"))
        report = seed.populate(conn) if DATA_SOURCE == "demo" else None
        conn.execute("INSERT INTO schema_version (version) VALUES (:v)", {"v": SCHEMA_VERSION})
        conn.commit()
        return report
    finally:
        conn.close()


def _schema_version() -> int | None:
    conn = connect()
    try:
        row = conn.fetchone("SELECT MAX(version) AS v FROM schema_version")
        return row["v"] if row else None
    except Exception:
        return None  # таблиці ще немає
    finally:
        conn.close()


def init_db(force: bool = False) -> None:
    _init_matches(force)
    conn = connect()
    try:
        conn.run_script(USERS_SCHEMA_PATH.read_text(encoding="utf-8"))
        conn.commit()
    finally:
        conn.close()


def _migrate(version: int) -> None:
    conn = connect()
    try:
        for sql in MIGRATIONS[version]:
            conn.execute(sql)
        conn.execute("UPDATE schema_version SET version = :v", {"v": version})
        conn.commit()
    finally:
        conn.close()


def _init_matches(force: bool) -> None:
    version = None if force else _schema_version()
    while version is not None and version + 1 in MIGRATIONS:
        _migrate(version + 1)
        version += 1
    if version == SCHEMA_VERSION:
        return
    if USE_MYSQL and version is not None:
        # Не видаляємо таблиці в MySQL мовчки: завантажувати матчі заново довго
        raise RuntimeError(
            f"Схема в MySQL має версію {version}, а код очікує {SCHEMA_VERSION}. "
            "Щоб перестворити таблиці матчів (користувачі залишаться), виконайте: python db.py"
        )
    rebuild_db()


# ---------------------------------------------------------------- команди та гравці

# Серію не дограно: вона ще триває, або в OpenDota бракує її карт. Такий матч видно в списках, але це
# ні перемога, ні нічия. У демо-даних best_of порожній, там усі матчі зіграно до кінця
_UNFINISHED = ("(COALESCE(m.best_of, 0) > m.score1 + m.score2 "
               "AND m.best_of >= 2 * m.score1 AND m.best_of >= 2 * m.score2)")
_FINISHED = f"CASE WHEN {_UNFINISHED} THEN 0 ELSE 1 END AS finished"
# Чим матч закінчився для команди: W перемога, L поразка, D нічия, NULL не дограно
_OUTCOME = f"""CASE WHEN {_UNFINISHED} THEN NULL WHEN r.score_for > r.score_against THEN 'W'
                    WHEN r.score_for < r.score_against THEN 'L' ELSE 'D' END AS outcome"""

_STATS_SQL = f"""
SELECT COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN outcome = 'W' THEN 1 ELSE 0 END), 0) AS wins,
       COALESCE(SUM(CASE WHEN outcome = 'L' THEN 1 ELSE 0 END), 0) AS losses,
       COALESCE(SUM(CASE WHEN outcome = 'D' THEN 1 ELSE 0 END), 0) AS draws
FROM (SELECT {_OUTCOME} FROM team_results r JOIN matches m ON m.id = r.match_id WHERE r.team_id = :team_id) x
"""

# Перша карта серії: за нею відкривається сторінка матчу. На відміну від id матчу, вона однакова в усіх базах
_FIRST_MAP = "(SELECT MIN(mm.map_id) FROM match_maps mm WHERE mm.match_id = m.id) AS map_id"

_MATCHES_SQL = f"""
SELECT r.played_on, r.tournament, m.tournament_id, m.best_of, {_FIRST_MAP},
       t.name AS opponent, t.logo_url AS opponent_logo, r.score_for, r.score_against, {_OUTCOME}
FROM team_results r
JOIN matches m ON m.id = r.match_id
JOIN teams t ON t.id = r.opponent_id
WHERE r.team_id = :team_id
ORDER BY r.played_on DESC, r.started_at DESC, r.match_id DESC
"""


def _stats(conn: Database, team_id: int) -> dict:
    row = conn.fetchone(_STATS_SQL, {"team_id": team_id})
    return {key: int(value) for key, value in row.items()}  # MySQL повертає SUM як Decimal


def _matches(conn: Database, team_id: int) -> list[dict]:
    return [
        {
            "date": str(r["played_on"]),  # MySQL повертає date-об'єкт, SQLite рядок: зводимо до РРРР-ММ-ДД
            "tournament": r["tournament"],
            "has_page": r["tournament_id"] is not None,  # у демо-даних матчі не прив'язані до турнірів
            "best_of": r["best_of"],
            "map_id": r["map_id"],
            "opponent": r["opponent"],
            "opponent_logo": r["opponent_logo"],
            "score_for": r["score_for"],
            "score_against": r["score_against"],
            "result": f'{r["score_for"]}:{r["score_against"]}',
            "outcome": r["outcome"],
        }
        for r in conn.fetchall(_MATCHES_SQL, {"team_id": team_id})
    ]


def _roster(conn: Database, team_id: int) -> list[dict]:
    return conn.fetchall(
        "SELECT nickname, role, avatar_url FROM players WHERE team_id = :id ORDER BY id", {"id": team_id}
    )


def _matches_list(conn: Database, where: str, params: dict, limit: int, offset: int = 0) -> list[dict]:
    """Матчі з назвами обох команд, найновіші першими."""
    rows = conn.fetchall(
        f"""
        SELECT m.played_on, m.tournament, m.tournament_id, a.name AS team1, b.name AS team2,
               a.logo_url AS logo1, b.logo_url AS logo2, m.score1, m.score2, m.best_of, {_FINISHED}, {_FIRST_MAP}
        FROM matches m
        JOIN teams a ON a.id = m.team1_id
        JOIN teams b ON b.id = m.team2_id
        {where}
        ORDER BY m.played_on DESC, m.started_at DESC, m.id DESC
        LIMIT :limit OFFSET :offset
        """,
        {**params, "limit": limit, "offset": offset},
    )
    return [
        {"date": str(r.pop("played_on")), "has_page": r.pop("tournament_id") is not None,
         **r, "finished": bool(r["finished"])} for r in rows
    ]


@remembered
def recent_matches(limit: int = 6) -> list[dict]:
    """Останні матчі, у яких грала хоча б одна провідна команда."""
    conn = connect()
    try:
        return _matches_list(conn, "WHERE a.featured = 1 OR b.featured = 1", {}, limit)
    finally:
        conn.close()


def find_matches(
    team: str | None = None, opponent: str | None = None, tournament: str | None = None,
    date_from: date | None = None, date_to: date | None = None, best_of: int | None = None,
    result: str | None = None, featured: bool = False, limit: int = 50, offset: int = 0,
) -> dict:
    """Матчі за умовами. opponent і result рахуються відносно team. LookupError, якщо команди немає."""
    where, params = ["1 = 1"], {}
    conn = connect()
    try:
        for key, name in (("team", team), ("opponent", opponent)):
            if name:
                row = conn.fetchone("SELECT id FROM teams WHERE name = :name", {"name": name})
                if row is None:
                    raise LookupError(name)
                params[key] = row["id"]
                where.append(f"(m.team1_id = :{key} OR m.team2_id = :{key})")
        for condition, key, value in (
            ("m.tournament = :tournament", "tournament", tournament),
            ("m.played_on >= :date_from", "date_from", date_from and date_from.isoformat()),
            ("m.played_on <= :date_to", "date_to", date_to and date_to.isoformat()),
            ("m.best_of = :best_of", "best_of", best_of),
        ):
            if value:
                where.append(condition)
                params[key] = value
        if featured:
            where.append("(a.featured = 1 OR b.featured = 1)")

        outcomes = {
            "win": "((m.team1_id = :team AND m.score1 > m.score2) OR (m.team2_id = :team AND m.score2 > m.score1))",
            "loss": "((m.team1_id = :team AND m.score1 < m.score2) OR (m.team2_id = :team AND m.score2 < m.score1))",
            "draw": "(m.score1 = m.score2)",
        }
        outcomes = {key: f"({condition} AND NOT {_UNFINISHED})" for key, condition in outcomes.items()}
        if result:
            where.append(outcomes[result])
        counts = "COUNT(*) AS total"
        if team:
            for column, key in (("wins", "win"), ("draws", "draw"), ("losses", "loss")):
                counts += f", COALESCE(SUM(CASE WHEN {outcomes[key]} THEN 1 ELSE 0 END), 0) AS {column}"

        condition = "WHERE " + " AND ".join(where)
        summary = conn.fetchone(
            f"SELECT {counts} FROM matches m JOIN teams a ON a.id = m.team1_id "
            f"JOIN teams b ON b.id = m.team2_id {condition}", params
        )
        return {
            **{key: int(value) for key, value in summary.items()},
            "matches": _matches_list(conn, condition, params, limit, offset),
        }
    finally:
        conn.close()


@remembered
def status() -> dict:
    """Звідки дані, коли їх востаннє оновлено (Unix-час) і скільки всього в базі."""
    conn = connect()
    try:
        row = conn.fetchone("SELECT value FROM sync_state WHERE name = 'last_sync'")
        counts = {
            table: conn.fetchone(f"SELECT COUNT(*) AS n FROM {table}")["n"]
            for table in ("matches", "teams", "tournaments", "players")
        }
        return {"source": DATA_SOURCE, "last_sync": int(row["value"]) if row else None, "counts": counts}
    finally:
        conn.close()


@remembered
def list_entities() -> list[str]:
    """Назви всіх команд, потім нікнейми всіх гравців (для пошуку)."""
    conn = connect()
    try:
        teams = [r["name"] for r in conn.fetchall("SELECT name FROM teams ORDER BY featured DESC, id")]
        players = [r["nickname"] for r in conn.fetchall("SELECT nickname FROM players ORDER BY id")]
        return teams + players
    finally:
        conn.close()


def entity_matches(name: str) -> dict | None:
    """Матчі команди або гравця (у гравця це матчі його команди) + статистика, склад і рейтинг."""
    conn = connect()
    try:
        team = conn.fetchone("SELECT id FROM teams WHERE name = :n", {"n": name})
        info = {"name": name, "kind": "team", "team": name, "role": None}

        if team is None:
            player = conn.fetchone(
                "SELECT p.nickname, p.role, t.id AS team_id, t.name AS team "
                "FROM players p JOIN teams t ON t.id = p.team_id WHERE p.nickname = :n",
                {"n": name},
            )
            if player is None:
                return None
            team_id = player["team_id"]
            info = {"name": name, "kind": "player", "team": player["team"], "role": player["role"]}
        else:
            team_id = team["id"]

        details = conn.fetchone(
            "SELECT region, logo_url, rating, featured FROM teams WHERE id = :id", {"id": team_id}
        )
        rank = None
        if details.pop("featured") and details["rating"] is not None:
            higher = conn.fetchone(
                "SELECT COUNT(*) AS n FROM teams WHERE featured = 1 AND rating > "
                "(SELECT rating FROM teams WHERE id = :id)", {"id": team_id}
            )
            rank = higher["n"] + 1
        return {
            **info, **details, "rank": rank, **_stats(conn, team_id),
            "roster": _roster(conn, team_id), "matches": _matches(conn, team_id),
        }
    finally:
        conn.close()


@remembered
def list_teams() -> list[dict]:
    """Провідні команди: рейтинг, перемоги й поразки, form: останні п'ять результатів, найновіший перший."""
    conn = connect()
    try:
        teams = conn.fetchall(
            "SELECT id, name, region, status, logo_url, rating FROM teams "
            "WHERE featured = 1 ORDER BY COALESCE(rating, 0) DESC, id"
        )
        # Матчі всіх команд одним запитом: з окремими на кожну їх було б сорок
        outcomes = defaultdict(list)
        for r in conn.fetchall(
            f"SELECT r.team_id, {_OUTCOME} FROM team_results r JOIN matches m ON m.id = r.match_id "
            "JOIN teams t ON t.id = r.team_id WHERE t.featured = 1 "
            "ORDER BY r.played_on DESC, r.started_at DESC, r.match_id DESC"
        ):
            outcomes[r["team_id"]].append(r["outcome"])
    finally:
        conn.close()

    found = []
    for t in teams:
        played = outcomes[t.pop("id")]
        found.append({
            **t, "total": len(played),
            "wins": played.count("W"), "losses": played.count("L"), "draws": played.count("D"),
            "form": [outcome for outcome in played if outcome][:5],
        })
    return found


def get_team(name: str) -> dict | None:
    conn = connect()
    try:
        team = conn.fetchone("SELECT id, name, region, status FROM teams WHERE name = :n", {"n": name})
        if team is None:
            return None
        return {
            "name": team["name"], "region": team["region"], "status": team["status"],
            **_stats(conn, team["id"]), "roster": _roster(conn, team["id"]),
        }
    finally:
        conn.close()


@remembered
def list_players() -> list[dict]:
    conn = connect()
    try:
        return conn.fetchall(
            "SELECT p.nickname, p.role, p.account_id, p.avatar_url, t.name AS team, t.logo_url, t.rating "
            "FROM players p JOIN teams t ON t.id = p.team_id "
            "ORDER BY COALESCE(t.rating, 0) DESC, p.id"
        )
    finally:
        conn.close()


def get_player(name: str) -> dict | None:
    conn = connect()
    try:
        player = conn.fetchone(
            "SELECT p.nickname, p.role, p.account_id, p.avatar_url, p.team_id, "
            "t.name AS team, t.logo_url, t.rating "
            "FROM players p JOIN teams t ON t.id = p.team_id WHERE p.nickname = :name",
            {"name": name},
        )
        if player is None:
            return None
        roster = _roster(conn, player.pop("team_id"))
        return {**player, "roster": roster}
    finally:
        conn.close()


def known_maps() -> set[int]:
    """ID усіх карт, які є в базі."""
    conn = connect()
    try:
        return {r["map_id"] for r in conn.fetchall("SELECT map_id FROM match_maps")}
    finally:
        conn.close()


def map_details(map_ids: list[int]) -> dict[int, dict]:
    """Турнір, команди та переможець для карт, які є в базі."""
    if not map_ids:
        return {}
    conn = connect()
    try:
        rows = conn.fetchall(
            "SELECT mm.map_id, mm.match_id, mm.winner_team_id, m.played_on, m.tournament, m.tournament_id, m.team1_id, "
            "a.name AS team1, b.name AS team2, a.logo_url AS logo1, b.logo_url AS logo2 "
            "FROM match_maps mm JOIN matches m ON m.id = mm.match_id "
            "JOIN teams a ON a.id = m.team1_id JOIN teams b ON b.id = m.team2_id "
            f"WHERE mm.map_id IN ({', '.join(str(int(i)) for i in map_ids)})"
        )
        return {r["map_id"]: r for r in rows}
    finally:
        conn.close()


def get_series(map_id: int) -> dict | None:
    """Матч, до якого належить карта, з усіма картами серії. winner: 1 або 2, номер команди."""
    conn = connect()
    try:
        match = conn.fetchone(
            "SELECT m.id, m.played_on, m.started_at, m.tournament, m.tournament_id, m.best_of, m.score1, m.score2, "
            f"{_FINISHED}, m.team1_id, a.name AS team1, b.name AS team2, a.logo_url AS logo1, b.logo_url AS logo2 "
            "FROM match_maps mm JOIN matches m ON m.id = mm.match_id "
            "JOIN teams a ON a.id = m.team1_id JOIN teams b ON b.id = m.team2_id WHERE mm.map_id = :id",
            {"id": map_id},
        )
        if match is None:
            return None
        team1 = match.pop("team1_id")
        maps = conn.fetchall(
            "SELECT map_id, winner_team_id, started_at, duration FROM match_maps "
            "WHERE match_id = :id ORDER BY started_at, map_id", {"id": match.pop("id")}
        )
        return {
            "date": str(match.pop("played_on")), "has_page": match.pop("tournament_id") is not None,
            **match, "finished": bool(match["finished"]),
            "maps": [{"winner": 1 if m.pop("winner_team_id") == team1 else 2, **m} for m in maps],
        }
    finally:
        conn.close()


def player_nicknames(account_ids: list[int]) -> dict[int, str]:
    """Ніки гравців, які є в базі, за їхніми ID в OpenDota."""
    if not account_ids:
        return {}
    conn = connect()
    try:
        rows = conn.fetchall(
            "SELECT account_id, nickname FROM players "
            f"WHERE account_id IN ({', '.join(str(int(i)) for i in account_ids)})"
        )
        return {r["account_id"]: r["nickname"] for r in rows}
    finally:
        conn.close()


def load_map(map_id: int) -> dict | None:
    """Збережені деталі карти (JSON) і час, коли їх завантажено."""
    conn = connect()
    try:
        return conn.fetchone("SELECT loaded_at, data FROM map_details WHERE map_id = :id", {"id": map_id})
    finally:
        conn.close()


def save_map(map_id: int, data: str) -> None:
    _run("REPLACE INTO map_details (map_id, loaded_at, data) VALUES (:id, :now, :data)",
         {"id": map_id, "now": int(time.time()), "data": data})


def load_game_data(name: str) -> dict | None:
    """Збережені дані довідника (JSON) і час, коли їх завантажено."""
    conn = connect()
    try:
        return conn.fetchone("SELECT loaded_at, data FROM game_data WHERE name = :name", {"name": name})
    finally:
        conn.close()


def save_game_data(name: str, data: str) -> None:
    _run("REPLACE INTO game_data (name, loaded_at, data) VALUES (:name, :now, :data)",
         {"name": name, "now": int(time.time()), "data": data})


def ranking(min_matches: int = 3) -> list[dict]:
    """Рейтинг команд за вінрейтом. Усе рахує сама база (GROUP BY по view team_results)."""
    conn = connect()
    try:
        rows = conn.fetchall(
            f"""
            SELECT name,
                   COUNT(outcome) AS played,
                   SUM(CASE WHEN outcome = 'W' THEN 1 ELSE 0 END) AS wins,
                   SUM(CASE WHEN outcome = 'L' THEN 1 ELSE 0 END) AS losses,
                   ROUND(100.0 * SUM(CASE WHEN outcome = 'W' THEN 1 ELSE 0 END) / COUNT(outcome), 1) AS winrate
            FROM (SELECT t.id, t.name, {_OUTCOME}
                  FROM team_results r
                  JOIN matches m ON m.id = r.match_id
                  JOIN teams t ON t.id = r.team_id
                  WHERE t.featured = 1) x
            GROUP BY id, name
            HAVING COUNT(outcome) >= :min_matches
            ORDER BY winrate DESC, played DESC, name
            """,
            {"min_matches": min_matches},
        )
        return [
            {
                "name": r["name"], "played": int(r["played"]), "wins": int(r["wins"]),
                "losses": int(r["losses"]), "winrate": float(r["winrate"]),
            }
            for r in rows
        ]
    finally:
        conn.close()


def _search_rank(query: str, name: str, tag: str | None = None) -> int | None:
    """Наскільки добре назва відповідає запиту: 0 найкраще, None не підходить."""
    name, tag = " ".join(name.lower().split()), (tag or "").lower()  # у назвах трапляються подвійні пробіли
    if query in (name, tag):
        return 0
    if name.startswith(query) or tag.startswith(query):
        return 1
    if any(word.startswith(query) for word in re.split(r"[\W_]+", name)) or f" {query}" in name:
        return 2
    # Збіг усередині слова має сенс лише для довшого запиту: "na" не має знаходити "Zero Tenacity"
    return 3 if len(query) >= 3 and query in name else None


@remembered
def _search_rows(kind: str | None) -> tuple[list[dict], list[dict], list[dict]]:
    """Усі команди, гравці й турніри, серед яких шукаємо."""
    conn = connect()
    try:
        teams = conn.fetchall(
            "SELECT t.name, t.tag, t.logo_url, t.featured, COUNT(r.match_id) AS matches "
            "FROM teams t LEFT JOIN team_results r ON r.team_id = t.id "
            "GROUP BY t.id, t.name, t.tag, t.logo_url, t.featured"
        ) if kind in (None, "team") else []
        players = conn.fetchall(
            "SELECT p.nickname AS name, t.name AS team, COALESCE(p.avatar_url, t.logo_url) AS logo_url "
            "FROM players p JOIN teams t ON t.id = p.team_id"
        ) if kind in (None, "player") else []
        tournaments = [] if kind in ("team", "player") else conn.fetchall(
            "SELECT tournament AS name, 'Dota 2' AS discipline, MAX(played_on) AS last_day "
            "FROM matches GROUP BY tournament" if kind == "tournament" else
            "SELECT t.name, t.discipline, MAX(m.played_on) AS last_day FROM tournaments t "
            "LEFT JOIN matches m ON m.tournament_id = t.id GROUP BY t.id, t.name, t.discipline"
        )
        return teams, players, tournaments
    finally:
        conn.close()


def search(query: str, limit: int = 8, kind: str | None = None, extra: list[dict] | None = None) -> list[dict]:
    """Пошук команд, гравців і турнірів, а також extra (героїв і предметів) без урахування регістру.
    Спершу точніші збіги, серед однакових провідні команди та ті, що мають більше матчів.
    kind="team", "player" або "tournament" шукає лише їх: гравців тоді ще й за командою, а турніри ті, чиї матчі є в базі."""
    q = " ".join(query.lower().split())
    if not q:
        return []

    teams, players, tournaments = _search_rows(kind)
    found = []  # (ранг, провідні першими, більше матчів першими, результат)

    def add(kind: str, row: dict, rank: int | None, note: str, featured: bool, matches: int) -> None:
        if rank is not None:
            item = {"kind": kind, "name": row["name"], "note": note, "logo_url": row.get("logo_url")}
            found.append((rank, not featured, -matches, item))

    for t in teams:
        add("team", t, _search_rank(q, t["name"], t["tag"]), f'матчів: {t["matches"]}', bool(t["featured"]), t["matches"])
    for p in players:
        rank = _search_rank(q, p["name"])
        if rank is None and kind == "player" and _search_rank(q, p["team"]) is not None:
            rank = 4    # шукали команду: показуємо її склад
        add("player", p, rank, p["team"], True, 0)
    for t in tournaments:
        # новіші турніри першими: замість кількості матчів порівнюємо номер дня
        day = date.fromisoformat(str(t["last_day"])).toordinal() if t["last_day"] else 0
        add("tournament", t, _search_rank(q, t["name"]), t["discipline"], False, day)

    for e in extra or []:
        ranks = [rank for tag in (None, *e["tags"]) if (rank := _search_rank(q, e["name"], tag)) is not None]
        if ranks:
            found.append((min(ranks), False, 0, {k: v for k, v in e.items() if k != "tags"}))

    found.sort(key=lambda entry: (*entry[:3], entry[3]["name"]))  # назва: сталий порядок рівних
    return [entry[3] for entry in found[:limit]]


# ---------------------------------------------------------------- турніри

@remembered
def list_tournaments(limit: int = 24) -> list[dict]:
    """Демо: усі турніри. OpenDota: останні турніри, де провідні команди зіграли хоча б 5 матчів."""
    conn = connect()
    try:
        if DATA_SOURCE == "demo":
            return conn.fetchall("SELECT name, discipline, location, prize FROM tournaments ORDER BY id")
        rows = conn.fetchall(
            """
            SELECT t.name, t.discipline, t.location, t.prize,
                   COUNT(*) AS matches, MIN(m.played_on) AS first_day, MAX(m.played_on) AS last_day
            FROM tournaments t
            JOIN matches m ON m.tournament_id = t.id
            JOIN teams a ON a.id = m.team1_id
            JOIN teams b ON b.id = m.team2_id
            GROUP BY t.id, t.name, t.discipline, t.location, t.prize
            HAVING SUM(CASE WHEN a.featured = 1 OR b.featured = 1 THEN 1 ELSE 0 END) >= 5
            ORDER BY last_day DESC, matches DESC
            LIMIT :limit
            """,
            {"limit": limit},
        )
        return [{**r, "first_day": str(r["first_day"]), "last_day": str(r["last_day"])} for r in rows]
    finally:
        conn.close()


def _bracket(conn: Database, tournament_id: int) -> dict:
    """Сітка плей-оф: {"semi1": {...}, "semi2": {...}, "final": {...}} або порожній dict."""
    return {
        r["stage"]: {"t1": r["team1"], "s1": r["score1"], "t2": r["team2"], "s2": r["score2"]}
        for r in conn.fetchall(
            "SELECT stage, team1, score1, team2, score2 FROM bracket_matches WHERE tournament_id = :id",
            {"id": tournament_id},
        )
    }


def team_brackets(name: str) -> list[dict] | None:
    """Сітки турнірів Dota 2, у яких грала команда. Інші дисципліни пропускаємо:
    організація (наприклад, NAVI) може мати там зовсім інший склад."""
    conn = connect()
    try:
        if conn.fetchone("SELECT id FROM teams WHERE name = :n", {"n": name}) is None:
            return None
        rows = conn.fetchall(
            "SELECT DISTINCT t.id, t.name FROM tournaments t "
            "JOIN bracket_matches b ON b.tournament_id = t.id "
            "WHERE t.discipline = 'Dota 2' AND (b.team1 = :n OR b.team2 = :n) ORDER BY t.id",
            {"n": name},
        )
        return [{"tournament": r["name"], "bracket": _bracket(conn, r["id"])} for r in rows]
    finally:
        conn.close()


def get_tournament(name: str) -> dict | None:
    conn = connect()
    try:
        t = conn.fetchone(
            "SELECT id, name, discipline, location, prize FROM tournaments WHERE name = :n", {"n": name}
        )
        if t is None:
            return None

        distribution = [
            {"place": r["place"], "cash": r["cash"], "team": r["team_name"]}
            for r in conn.fetchall(
                "SELECT place, cash, team_name FROM prize_places "
                "WHERE tournament_id = :id ORDER BY sort_order",
                {"id": t["id"]},
            )
        ]

        bracket = _bracket(conn, t["id"])

        return {
            "name": t["name"], "discipline": t["discipline"], "location": t["location"],
            "prize": t["prize"], "distribution": distribution, "bracket": bracket or None,
            "matches": _matches_list(conn, "WHERE m.tournament_id = :id", {"id": t["id"]}, 1000),
        }
    finally:
        conn.close()


# ---------------------------------------------------------------- користувачі

MAX_FAVORITES = 30


def _run(sql: str, params: dict) -> None:
    conn = connect()
    try:
        conn.execute(sql, params)
        conn.commit()
    finally:
        conn.close()


def create_session(steam_id: int, token_hash: str, lifetime: int) -> None:
    """Записує вхід: створює користувача, якщо він тут уперше, і нову сесію."""
    now = int(time.time())
    conn = connect()
    try:
        params = {"id": steam_id, "now": now}
        if conn.fetchone("SELECT steam_id FROM users WHERE steam_id = :id", {"id": steam_id}):
            conn.execute("UPDATE users SET last_login = :now WHERE steam_id = :id", params)
        else:
            conn.execute("INSERT INTO users (steam_id, created_at, last_login) VALUES (:id, :now, :now)", params)
        conn.execute("DELETE FROM sessions WHERE expires_at < :now", {"now": now})
        conn.execute(
            "INSERT INTO sessions (token_hash, steam_id, expires_at) VALUES (:hash, :id, :expires)",
            {"hash": token_hash, "id": steam_id, "expires": now + lifetime},
        )
        conn.commit()
    finally:
        conn.close()


def session_user(token_hash: str) -> dict | None:
    conn = connect()
    try:
        return conn.fetchone(
            "SELECT u.steam_id, u.name, u.avatar_url FROM sessions s JOIN users u ON u.steam_id = s.steam_id "
            "WHERE s.token_hash = :hash AND s.expires_at > :now",
            {"hash": token_hash, "now": int(time.time())},
        )
    finally:
        conn.close()


def delete_session(token_hash: str) -> None:
    _run("DELETE FROM sessions WHERE token_hash = :hash", {"hash": token_hash})


def update_user(steam_id: int, name: str, avatar_url: str | None) -> None:
    _run(
        "UPDATE users SET name = :name, avatar_url = :avatar WHERE steam_id = :id",
        {"id": steam_id, "name": name[:100], "avatar": avatar_url},
    )


def favorite_names(steam_id: int) -> list[str]:
    conn = connect()
    try:
        rows = conn.fetchall(
            "SELECT team_name FROM favorite_teams WHERE steam_id = :id ORDER BY team_name", {"id": steam_id}
        )
        return [r["team_name"] for r in rows]
    finally:
        conn.close()


def favorites(steam_id: int, matches: int = 10) -> dict:
    """Улюблені команди та останні матчі, де грала хоча б одна з них."""
    conn = connect()
    try:
        teams = conn.fetchall(
            "SELECT t.name, t.logo_url, t.rating FROM favorite_teams f JOIN teams t ON t.name = f.team_name "
            "WHERE f.steam_id = :id ORDER BY COALESCE(t.rating, 0) DESC, t.name",
            {"id": steam_id},
        )
        players = conn.fetchall(
            "SELECT p.nickname, p.role, p.avatar_url, t.name AS team FROM favorite_players f "
            "JOIN players p ON p.account_id = f.account_id JOIN teams t ON t.id = p.team_id "
            "WHERE f.steam_id = :id ORDER BY p.nickname",
            {"id": steam_id},
        )
        mine = "(SELECT team_name FROM favorite_teams WHERE steam_id = :id)"
        return {
            "matches": _matches_list(conn, f"WHERE a.name IN {mine} OR b.name IN {mine}", {"id": steam_id}, matches),
            "players": players,
            "teams": teams,
        }
    finally:
        conn.close()


def add_favorite(steam_id: int, team: str) -> bool:
    conn = connect()
    try:
        params = {"id": steam_id, "team": team}
        if conn.fetchone("SELECT id FROM teams WHERE name = :team", {"team": team}) is None:
            return False
        names = conn.fetchall("SELECT team_name FROM favorite_teams WHERE steam_id = :id", {"id": steam_id})
        if any(r["team_name"] == team for r in names):
            return True
        if len(names) >= MAX_FAVORITES:
            return False
        conn.execute("INSERT INTO favorite_teams (steam_id, team_name) VALUES (:id, :team)", params)
        conn.commit()
        return True
    finally:
        conn.close()


def remove_favorite(steam_id: int, team: str) -> None:
    _run("DELETE FROM favorite_teams WHERE steam_id = :id AND team_name = :team", {"id": steam_id, "team": team})


def favorite_player_names(steam_id: int) -> list[str]:
    conn = connect()
    try:
        rows = conn.fetchall(
            "SELECT p.nickname FROM favorite_players f JOIN players p ON p.account_id = f.account_id "
            "WHERE f.steam_id = :id ORDER BY p.nickname", {"id": steam_id}
        )
        return [r["nickname"] for r in rows]
    finally:
        conn.close()


def add_favorite_player(steam_id: int, account_id: int) -> bool:
    conn = connect()
    try:
        params = {"id": steam_id, "account": account_id}
        rows = conn.fetchall("SELECT account_id FROM favorite_players WHERE steam_id = :id", {"id": steam_id})
        if any(r["account_id"] == account_id for r in rows):
            return True
        if len(rows) >= MAX_FAVORITES:
            return False
        conn.execute("INSERT INTO favorite_players (steam_id, account_id) VALUES (:id, :account)", params)
        conn.commit()
        return True
    finally:
        conn.close()


def remove_favorite_player(steam_id: int, account_id: int) -> None:
    _run(
        "DELETE FROM favorite_players WHERE steam_id = :id AND account_id = :account",
        {"id": steam_id, "account": account_id},
    )


# ---------------------------------------------------------------- повідомлення з форми контактів

def add_message(name: str, email: str, subject: str, text: str) -> None:
    _run(
        "INSERT INTO messages (created_at, name, email, subject, text) VALUES (:now, :name, :email, :subject, :text)",
        {"now": int(time.time()), "name": name, "email": email, "subject": subject, "text": text},
    )


def messages_since(moment: int) -> int:
    conn = connect()
    try:
        return conn.fetchone("SELECT COUNT(*) AS n FROM messages WHERE created_at > :moment", {"moment": moment})["n"]
    finally:
        conn.close()


def list_messages(limit: int = 50) -> list[dict]:
    conn = connect()
    try:
        return conn.fetchall("SELECT * FROM messages ORDER BY id DESC LIMIT :limit", {"limit": limit})
    finally:
        conn.close()


if __name__ == "__main__":
    # python db.py  ->  перестворити таблиці матчів з нуля (користувачі залишаться) і показати звіт
    print("База:", "MySQL" if USE_MYSQL else "SQLite")
    if input("Таблиці з командами, матчами й турнірами буде видалено і створено заново (користувачі залишаться). Продовжити? (так/ні): ").strip().lower() != "так":
        raise SystemExit("Скасовано.")
    report = rebuild_db()
    if report is None:
        raise SystemExit("Таблиці порожні. Завантажте матчі: py.exe sync_opendota.py")
    print(f'Рядків у вихідних даних: {report["source_rows"]}')
    print(f'Унікальних матчів:       {report["unique_matches"]}')
    print(f'Дублікатів злито:        {report["duplicates_merged"]}')
    print(f'Команд без опису:        {", ".join(report["unlisted_teams"]) or "—"}')
    print(f'Суперечливих рахунків:   {len(report["conflicts"])}')
    for line in report["conflicts"]:
        print("   !", line)
