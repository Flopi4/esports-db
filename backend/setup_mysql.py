"""Перше налаштування MySQL для DOTABASE.

Запуск:  py.exe setup_mysql.py

Питає пароль адміністратора MySQL (root), він ніде не зберігається. Далі:
  1. створює базу і окремого користувача з доступом лише до цієї бази,
  2. генерує йому випадковий пароль і записує налаштування у .env,
  3. створює порожні таблиці, якщо їх ще немає (матчі завантажує sync_opendota.py).
Повторний запуск безпечний: дані лишаються, змінюється тільки пароль користувача сайту.
"""
import getpass
import os
import secrets
import sys
from pathlib import Path

import pymysql

ENV_PATH = Path(__file__).parent / ".env"
HOST = "127.0.0.1"
PORT = int(os.getenv("MYSQL_PORT", "3306"))
NAME = "dotabase"  # і назва бази, і ім'я користувача


def create_user_and_database(root_password: str, app_password: str) -> None:
    conn = pymysql.connect(host=HOST, port=PORT, user="root", password=root_password, charset="utf8mb4")
    try:
        with conn.cursor() as cursor:
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS {NAME} CHARACTER SET utf8mb4")
            cursor.execute(f"CREATE USER IF NOT EXISTS '{NAME}'@'localhost' IDENTIFIED BY %s", (app_password,))
            cursor.execute(f"ALTER USER '{NAME}'@'localhost' IDENTIFIED BY %s", (app_password,))
            cursor.execute(f"GRANT ALL PRIVILEGES ON {NAME}.* TO '{NAME}'@'localhost'")
    finally:
        conn.close()


def write_env(app_password: str) -> None:
    ENV_PATH.write_text(
        "# Цей файл не потрапляє в git.\n"
        f"MYSQL_HOST={HOST}\n"
        f"MYSQL_PORT={PORT}\n"
        f"MYSQL_USER={NAME}\n"
        f"MYSQL_PASSWORD='{app_password}'\n"
        f"MYSQL_DATABASE={NAME}\n",
        encoding="utf-8",
    )


def main() -> None:
    print("Введи пароль root від MySQL і натисни Enter (символи на екрані не з'являються).")
    root_password = getpass.getpass("Пароль root: ")
    # Префікс гарантує всі типи символів на випадок суворої політики паролів MySQL
    app_password = "Db1-" + secrets.token_urlsafe(24)

    try:
        create_user_and_database(root_password, app_password)
    except (pymysql.err.OperationalError, UnicodeEncodeError) as error:
        if isinstance(error, UnicodeEncodeError) or error.args[0] == 1045:
            sys.exit("ПОМИЛКА: пароль root не підійшов. Нічого не змінено, можна спробувати ще раз.")
        sys.exit(f"ПОМИЛКА MySQL: {error}")

    write_env(app_password)

    from dotenv import load_dotenv
    load_dotenv(ENV_PATH, override=True)
    import db  # лише тепер: db читає налаштування під час імпорту

    db.init_db()
    print(f"ГОТОВО: база '{NAME}' підключена, команд у базі: {len(db.list_teams())}.")
    if not db.list_teams():
        print("Щоб завантажити матчі, запусти: py.exe sync_opendota.py")


if __name__ == "__main__":
    main()
