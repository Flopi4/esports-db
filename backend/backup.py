"""Резервна копія того, чого немає більше ніде: користувачі, улюблені команди й гравці, повідомлення.

Зберегти копію бази живого сайту:   py.exe backup.py
Відновити з найновішої копії:       py.exe backup.py restore
Відновити з вибраної копії:         py.exe backup.py restore 2027-01-15_18-30-00.json

Матчі не зберігаємо, бо їх можна знову завантажити з OpenDota. Сесії теж: після відновлення досить ще раз увійти.
Відновлення нічого не видаляє й не змінює, лише додає рядки, яких у базі бракує.
"""
import json
import sys
import time
from pathlib import Path

import cloud_db
import db

# Поза папкою проєкту: там пошти людей, а Live Server відкриває всю папку проєкту для тієї самої Wi-Fi мережі
FOLDER = Path(__file__).resolve().parents[2] / "dotabase_backup"
# Таблиця -> стовпці, за якими впізнаємо рядок. Порядок важливий: улюблені посилаються на користувачів
TABLES = {
    "users": ("steam_id",),
    "favorite_teams": ("steam_id", "team_name"),
    "favorite_players": ("steam_id", "account_id"),
    "messages": ("created_at", "email", "text"),
}
TITLES = {"users": "користувачів", "favorite_teams": "улюблених команд", "favorite_players": "улюблених гравців",
          "messages": "повідомлень"}


def show(rows: dict[str, list[dict]]) -> None:
    for table, title in TITLES.items():
        print(f"  {title}: {len(rows[table])}")


def save() -> None:
    conn = db.connect()
    try:
        rows = {table: conn.fetchall(f"SELECT * FROM {table}") for table in TABLES}
    finally:
        conn.close()
    FOLDER.mkdir(exist_ok=True)
    path = FOLDER / time.strftime("%Y-%m-%d_%H-%M-%S.json")
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Копію збережено: {path}")
    show(rows)


def restore(path: Path) -> None:
    saved = json.loads(path.read_text(encoding="utf-8"))
    conn = db.connect()
    try:
        missing = {}
        for table, key in TABLES.items():
            known = {tuple(r.values()) for r in conn.fetchall(f"SELECT {', '.join(key)} FROM {table}")}
            missing[table] = [r for r in saved[table] if tuple(r[column] for column in key) not in known]
        print(f"Копія {path.name}. У базі сайту бракує:")
        show(missing)
        if not any(missing.values()):
            print("Відновлювати нічого.")
            return
        if input("Додати їх у базу сайту? (так/ні): ").strip().lower() != "так":
            print("Скасовано, база не змінилася.")
            return
        for table, rows in missing.items():
            for row in rows:
                row.pop("id", None)     # номер повідомлення міг дістатися іншому, база дасть новий
                conn.execute(f"INSERT INTO {table} ({', '.join(row)}) VALUES (:{', :'.join(row)})", row)
        conn.commit()
        print("Відновлено.")
    finally:
        conn.close()


def main() -> None:
    command, *names = sys.argv[1:] or ["save"]
    if command not in ("save", "restore") or len(names) > 1:
        sys.exit(__doc__)
    if command == "restore":
        path = FOLDER / names[0] if names else max(FOLDER.glob("*.json"), default=None)
        if path is None or not path.is_file():
            sys.exit(f"Копії не знайдено в папці {FOLDER}")
    cloud_db.use_saved()
    try:
        save() if command == "save" else restore(path)
    except RuntimeError as error:   # немає зв'язку з базою
        sys.exit(str(error))


if __name__ == "__main__":
    main()
