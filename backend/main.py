import logging
import threading
import time
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

import auth
import db
import maps
import messages
import players as players_api
import user_profile
import sync_opendota
import wiki

log = logging.getLogger("uvicorn.error")
SYNC_EVERY = 15 * 60  # секунд між оновленнями з OpenDota


def _sync_loop(stop: threading.Event) -> None:
    """Фонове оновлення. Помилка (наприклад, немає інтернету) не зупиняє сайт: пробуємо наступного разу."""
    pause = 5
    while not stop.wait(pause):
        try:
            wait_left = (db.status()["last_sync"] or 0) + SYNC_EVERY - time.time()
            if wait_left <= 0:
                added = sync_opendota.sync(log=lambda text: None)
                log.info("OpenDota: оновлено, нових карт %d", added)
                wait_left = SYNC_EVERY
            pause = wait_left
        except Exception as error:
            log.warning("OpenDota: оновити не вдалося (%s), наступна спроба за 5 хвилин", error)
            pause = 300


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.init_db()  # створить таблиці при першому запуску
    stop = threading.Event()
    if db.DATA_SOURCE == "opendota":
        threading.Thread(target=_sync_loop, args=(stop,), daemon=True).start()
    yield
    stop.set()


app = FastAPI(
    title="DOTABASE API",
    description="API для сайту DOTABASE: команди, гравці, матчі, рейтинг, турніри, пошук, профіль.",
    version="0.6.0",
    lifespan=lifespan,
)

# Дозволяємо фронтенду з Live Server (VS Code) звертатися до API.
# allow_credentials: браузер надсилає cookie сесії, тому адреси лише свої, без "*".
app.add_middleware(
    CORSMiddleware,
    allow_origins=auth.SITE_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)
app.include_router(auth.router)
app.include_router(user_profile.router)
app.include_router(messages.router)
app.include_router(players_api.router)
app.include_router(maps.router)
app.include_router(wiki.router)


@app.get("/api/health", summary="Перевірка, що API працює")
def health():
    return {"status": "ok"}


@app.get("/api/status", summary="Джерело даних, час оновлення, кількість записів")
def status():
    return db.status()


# ---------------------------------------------------------------- команди

@app.get("/api/teams", summary="Список команд")
def teams():
    return db.list_teams()


# Важливо: цей маршрут стоїть ДО /api/teams/{name}, інакше "ranking" сприймається як назва команди
@app.get("/api/teams/ranking", summary="Рейтинг команд за вінрейтом")
def ranking(min_matches: int = Query(3, ge=1, le=100, description="Мінімум зіграних матчів")):
    return db.ranking(min_matches)


@app.get("/api/teams/{name}", summary="Команда: опис, статистика, склад")
def team(name: str):
    data = db.get_team(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Команду '{name}' не знайдено")
    return data


@app.get("/api/teams/{name}/brackets", summary="Сітки плей-оф турнірів Dota 2, де грала команда")
def team_brackets(name: str):
    data = db.team_brackets(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Команду '{name}' не знайдено")
    return data


# ---------------------------------------------------------------- гравці

@app.get("/api/players", summary="Список гравців")
def players():
    return db.list_players()


# ---------------------------------------------------------------- матчі та пошук

@app.get("/api/matches", summary="Матчі за умовами, найновіші першими")
def find_matches(
    team: str | None = Query(None, max_length=200),
    opponent: str | None = Query(None, max_length=200, description="Лише разом із team"),
    tournament: str | None = Query(None, max_length=200),
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    best_of: int | None = Query(None, ge=1, le=5),
    result: Literal["win", "loss", "draw"] | None = Query(None, description="Для team, лише разом із нею"),
    featured: bool = Query(False, description="Лише матчі за участю провідних команд"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0, le=1_000_000),
):
    if (opponent or result) and not team:
        raise HTTPException(status_code=422, detail="opponent і result потребують team")
    try:
        return db.find_matches(team, opponent, tournament, date_from, date_to, best_of, result, featured, limit, offset)
    except LookupError as error:
        raise HTTPException(status_code=404, detail=f"Команду '{error}' не знайдено") from None


@app.get("/api/matches/recent", summary="Останні матчі провідних команд")
def recent_matches(limit: int = Query(6, ge=1, le=50)):
    return db.recent_matches(limit)


@app.get("/api/entities", summary="Назви всіх команд і гравців")
def entities():
    return db.list_entities()


@app.get("/api/entities/{name}/matches", summary="Команда або гравець: статистика, склад, матчі")
def entity_matches(name: str):
    data = db.entity_matches(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"'{name}' не знайдено")
    return data


@app.get("/api/search", summary="Пошук команд, гравців, турнірів, героїв і предметів")
def search(
    q: str = Query(..., min_length=1, max_length=50),
    kind: Literal["team", "tournament"] | None = Query(None, description="Шукати лише команди або турніри"),
):
    return {"query": q, "results": db.search(q, kind=kind, extra=None if kind else wiki.search_entries())}


# ---------------------------------------------------------------- турніри

@app.get("/api/tournaments", summary="Список турнірів")
def tournaments():
    return db.list_tournaments()


@app.get("/api/tournaments/{name}", summary="Турнір: матчі, призові та сітка")
def tournament(name: str):
    data = db.get_tournament(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Турнір '{name}' не знайдено")
    return data


# ---------------------------------------------------------------- сторінки сайту (лише в хмарі)

SITE_DIR = Path(__file__).resolve().parent.parent
# Список складено один раз під час запуску: віддаємо тільки ці файли, а не всю папку проєкту,
# бо поруч лежить backend/ з паролем бази
PAGES = {page.name: page for page in SITE_DIR.glob("*.html")}

if auth.SITE_URL:
    for folder in ("css", "js", "img"):
        app.mount(f"/{folder}", StaticFiles(directory=SITE_DIR / folder), name=folder)

    @app.get("/{page}", include_in_schema=False)
    @app.get("/", include_in_schema=False)
    def site_page(page: str = "index.html"):
        if page not in PAGES:
            raise HTTPException(status_code=404, detail="Сторінку не знайдено")
        return FileResponse(PAGES[page])
