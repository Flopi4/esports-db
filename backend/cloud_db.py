"""Перенесення матчів у хмарну базу TiDB Cloud і перевірка, що сайт із нею працює.

Запуск:  py.exe cloud_db.py
або      py.exe cloud_db.py HOST USERNAME  (тоді питає лише пароль)

Перший раз питає адресу, користувача і пароль бази й зберігає їх у .env.cloud (у git не потрапляє).
Далі:
  1. створює базу і таблиці, якщо їх ще немає,
  2. копіює матчі, команди й турніри з локальної бази, якщо хмарна порожня,
  3. виконує всі запити сайту в хмарі та порівнює відповіді з локальними.
Локальна база лише читається. Користувачі, сесії та повідомлення не копіюються.
"""
import getpass
import json
import os
import re
import sys
import time
from pathlib import Path

import pymysql
from dotenv import dotenv_values

import db

ENV_PATH = Path(__file__).parent / ".env.cloud"
KEYS = ["MYSQL_HOST", "MYSQL_PORT", "MYSQL_USER", "MYSQL_PASSWORD", "MYSQL_DATABASE", "MYSQL_SSL"]
NAME = "dotabase"
# Порядок важливий: спершу таблиці, на які посилаються інші
TABLES = ["teams", "players", "tournaments", "matches", "match_maps", "prize_places", "bracket_matches", "sync_state"]
TEST_USER = 1  # такого Steam ID не існує


def read_password() -> str:
    """Питає пароль, доки не отримає хоч щось. Сам пароль не показує, лише кількість символів."""
    print("Встав пароль бази правою кнопкою миші й натисни Enter (на екрані нічого не з'явиться).")
    while True:
        text = getpass.getpass("PASSWORD: ")
        # Термінал може додати до вставленого службові символи, а Ctrl+V прийти як один такий символ
        text = re.sub(r"\x1b\[\d+~", "", text)
        password = "".join(c for c in text if c.isprintable()).strip()
        if password:
            print(f"Отримано символів: {len(password)} (пароль від TiDB має 16).")
            return password
        print("Нічого не вставилося. Спробуй правою кнопкою миші або Shift+Insert.")


def ask() -> dict[str, str]:
    if len(sys.argv) == 3:
        return dict(zip(KEYS, [sys.argv[1], "4000", sys.argv[2], read_password(), NAME, "1"]))
    print("Дані є на сторінці бази в TiDB Cloud, кнопка Connect. Пароль на екрані не з'являється.")
    print("HOST це адреса бази, а не сайту. Вона закінчується на tidbcloud.com")
    while not (host := input("HOST: ").strip()).endswith("tidbcloud.com") or "/" in host:
        print("  Не схоже на адресу бази. Скопіюйте рядок HOST із вікна Connect.")
    port = input("PORT (Enter = 4000): ").strip() or "4000"
    user = input("USERNAME: ").strip()
    password = read_password()
    return dict(zip(KEYS, [host, port, user, password, NAME, "1"]))


def save(settings: dict[str, str]) -> None:
    quote = lambda value: "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"
    ENV_PATH.write_text(
        "# Доступ до хмарної бази. Цей файл не потрапляє в git.\n"
        + "".join(f"{key}={quote(settings[key])}\n" for key in KEYS),
        encoding="utf-8",
    )


def create_database(settings: dict[str, str]) -> None:
    conn = pymysql.connect(
        host=settings["MYSQL_HOST"], port=int(settings["MYSQL_PORT"]), user=settings["MYSQL_USER"],
        password=settings["MYSQL_PASSWORD"], charset="utf8mb4", ssl=db.ssl.create_default_context(),
    )
    try:
        with conn.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {NAME} CHARACTER SET utf8mb4")
            cursor.execute("SELECT VERSION()")
            print("Підключено:", cursor.fetchone()[0])
    finally:
        conn.close()


def use(settings: dict[str, str | None]) -> None:
    """Перемикає db на іншу базу: db.connect() читає ці змінні під час кожного підключення."""
    for key in KEYS:
        if settings.get(key) is None:
            os.environ.pop(key, None)
        else:
            os.environ[key] = settings[key]
    db.forget()  # збережені в пам'яті відповіді належать попередній базі


def use_saved() -> None:
    """Перемикає на базу живого сайту, доступ до якої зберіг цей скрипт. Потрібно для backup.py і messages.py cloud."""
    if not ENV_PATH.exists():
        sys.exit("Немає доступу до хмарної бази. Спершу виконайте: py.exe cloud_db.py")
    db.USE_MYSQL = True     # хмарна база завжди MySQL, навіть якщо локально SQLite
    use(dict(dotenv_values(ENV_PATH)))


def copy(local: dict, cloud: dict) -> None:
    use(local)
    source = db.connect()
    use(cloud)
    target = db.connect()
    try:
        # Одна транзакція: якщо зв'язок обірветься, хмарна база лишиться порожньою і можна почати знову
        for table in TABLES:
            rows = source.fetchall(f"SELECT * FROM {table}")
            if rows:
                columns = list(rows[0])
                sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({', '.join(['%s'] * len(columns))})"
                with target.conn.cursor() as cursor:
                    for start in range(0, len(rows), 1000):
                        cursor.executemany(sql, [tuple(r.values()) for r in rows[start:start + 1000]])
            print(f"  {table}: {len(rows)}")
        target.commit()
    finally:
        source.close()
        target.close()


def queries() -> dict:
    """Усі запити, якими користуються сторінки."""
    team = db.list_teams()[0]["name"]
    player = db.list_players()[0]
    tournament = db.list_tournaments()[0]["name"]
    return {
        "стан": lambda: db.status()["counts"],
        "команди": db.list_teams,
        "рейтинг": lambda: db.ranking(3),
        "команда": lambda: db.get_team(team),
        "сітки команди": lambda: db.team_brackets(team),
        "гравці": db.list_players,
        "гравець": lambda: db.get_player(player["nickname"]),
        "матчі за умовами": lambda: db.find_matches(team=team, result="win", best_of=3, featured=True),
        "матч": lambda: db.get_series(db.recent_matches(1)[0]["map_id"]),
        "останні матчі": lambda: db.recent_matches(20),
        "назви": db.list_entities,
        "матчі команди": lambda: db.entity_matches(team),
        "матчі гравця": lambda: db.entity_matches(next(v for v in player.values() if isinstance(v, str))),
        "пошук": lambda: db.search("na"),
        "пошук українською": lambda: db.search("команда"),
        "турніри": db.list_tournaments,
        "турнір": lambda: db.get_tournament(tournament),
    }


def _sorted(value):
    """Той самий вміст незалежно від порядку рядків: базам дозволено по-різному впорядковувати рівні."""
    if isinstance(value, dict):
        return {key: _sorted(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return sorted((_sorted(item) for item in value), key=lambda item: json.dumps(item, sort_keys=True, default=str))
    return value


def check_reads(local: dict, cloud: dict, compare: bool) -> int:
    use(local)
    checks = queries()
    failed = 0
    for name, query in checks.items():
        use(local)
        expected = query() if compare else None
        use(cloud)
        started = time.perf_counter()
        try:
            got = query()
        except Exception as error:
            failed += 1
            print(f"  ПОМИЛКА {name}: {error}")
            continue
        spent = f"{time.perf_counter() - started:.1f} с"
        if not compare or got == expected:
            print(f"  OK {name} ({spent})")
        elif _sorted(got) == _sorted(expected):
            print(f"  OK {name} ({spent}), але інший порядок рівних рядків")
        else:
            failed += 1
            print(f"  ВІДРІЗНЯЄТЬСЯ {name} ({spent})")
    return failed


def check_writes() -> int:
    """Записи сайту: вхід, улюблені, повідомлення, нова карта. Усе тестове прибираємо за собою."""
    import sync_opendota

    failed = 0

    def expect(name: str, ok: bool) -> None:
        nonlocal failed
        failed += not ok
        print(f"  {'OK' if ok else 'ПОМИЛКА'} {name}")

    team = db.list_teams()[0]["name"]
    token = "0" * 64
    try:
        db.create_session(TEST_USER, token, 60)
        expect("вхід і сесія", (db.session_user(token) or {}).get("steam_id") == TEST_USER)
        expect("улюблена команда", db.add_favorite(TEST_USER, team) and db.favorite_names(TEST_USER) == [team])
        expect("матчі улюблених", len(db.favorites(TEST_USER)["teams"]) == 1)
    finally:
        db._run("DELETE FROM users WHERE steam_id = :id", {"id": TEST_USER})
    expect("видалення користувача прибирає його дані",
           db.session_user(token) is None and db.favorite_names(TEST_USER) == [])

    conn = db.connect()
    try:
        # Без commit: нічого з цього в базі не залишиться
        maps = [
            {"match_id": 1 + n, "series_id": 1, "series_type": 1, "radiant_team_id": 1, "dire_team_id": 2,
             "radiant_name": "Тест 1", "dire_name": "Тест 2", "radiant_win": n != 1, "leagueid": 1,
             "league_name": "Тестовий турнір", "start_time": 1767225600 + n, "duration": 60}
            for n in range(3)
        ]
        added = sync_opendota.Writer(conn).save_maps(maps)
        row = conn.fetchone("SELECT score1, score2 FROM matches WHERE series_key = 1 ORDER BY id DESC LIMIT 1")
        expect("нові карти й рахунок серії", added == 3 and row == {"score1": 2, "score2": 1})
        conn.execute("INSERT INTO messages (created_at, name, email, subject, text) VALUES (0, 'я', 'a@b.c', 'other', '😀')")
        expect("повідомлення з емодзі", conn.fetchone("SELECT text FROM messages WHERE created_at = 0") == {"text": "😀"})
    finally:
        conn.close()
    return failed


def main() -> None:
    if not db.USE_MYSQL:
        sys.exit("Спершу налаштуйте локальну базу: py.exe setup_mysql.py")
    local = {key: os.getenv(key) for key in KEYS}
    known = ENV_PATH.exists()
    cloud = dict(dotenv_values(ENV_PATH)) if known else ask()
    if (cloud["MYSQL_HOST"], cloud["MYSQL_PORT"]) == (local["MYSQL_HOST"], local["MYSQL_PORT"]):
        sys.exit("Це адреса локальної бази, а потрібна хмарна.")

    try:
        while True:
            try:
                create_database(cloud)
                break
            except pymysql.err.OperationalError as error:
                if known or error.args[0] != 1045:
                    raise
                print("Пароль не підійшов. Скопіюй його ще раз або створи новий кнопкою Reset Password. Вийти: Ctrl+C.")
                cloud["MYSQL_PASSWORD"] = read_password()
    except (pymysql.err.MySQLError, OSError) as error:
        hint = "Перевірте HOST, USERNAME (разом із префіксом) і PASSWORD."
        if known:
            hint += f" Щоб ввести їх заново, видаліть файл {ENV_PATH.name}."
        sys.exit(f"Не вдалося підключитися: {error}\n{hint}")
    save(cloud)

    use(cloud)
    print("Таблиці...")
    db.init_db()
    empty = db.status()["counts"]["matches"] == 0
    if empty:
        print("Копіюю з локальної бази...")
        copy(local, cloud)
    else:
        print("Матчі в хмарі вже є, копіювання пропущено, відповіді з локальними не порівнюю.")

    print("Читання:")
    failed = check_reads(local, cloud, compare=empty)
    print("Запис:")
    use(cloud)
    failed += check_writes()
    print("УСЕ ПРАЦЮЄ" if not failed else f"Є ПРОБЛЕМИ: {failed}. Надішліть цей текст Claude, пароля в ньому немає.")


if __name__ == "__main__":
    main()
