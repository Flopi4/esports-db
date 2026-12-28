from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

import db


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.init_db()  # створить базу при першому запуску або перестворить, якщо змінилась схема
    yield


app = FastAPI(
    title="DOTABASE API",
    description="API для сайту DOTABASE: команди, гравці, матчі, рейтинг, турніри, пошук.",
    version="0.2.0",
    lifespan=lifespan,
)

# Дозволяємо фронтенду з Live Server (VS Code) звертатися до API.
# Коли сайт буде в хмарі, сюди додамо його справжню адресу.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health", summary="Перевірка, що API працює")
def health():
    return {"status": "ok"}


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

@app.get("/api/entities", summary="Назви всіх команд і гравців")
def entities():
    return db.list_entities()


@app.get("/api/entities/{name}/matches", summary="Матчі команди або гравця + статистика")
def entity_matches(name: str):
    data = db.entity_matches(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"'{name}' не знайдено")
    return data


@app.get("/api/search", summary="Пошук команди або гравця за частиною назви")
def search(q: str = Query(..., min_length=1, max_length=50)):
    return {"query": q, "results": db.search(q)}


# ---------------------------------------------------------------- турніри

@app.get("/api/tournaments", summary="Список турнірів")
def tournaments():
    return db.list_tournaments()


@app.get("/api/tournaments/{name}", summary="Деталі турніру: призові та сітка")
def tournament(name: str):
    data = db.get_tournament(name)
    if data is None:
        raise HTTPException(status_code=404, detail=f"Турнір '{name}' не знайдено")
    return data
