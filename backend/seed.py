"""Наповнення нормалізованої бази з data/*.json.

Вихідні дані зберігали матчі "очима" кожної команди, тому один матч лежав у двох списках
(і не завжди в обох). Тут ми:
  * зводимо такі пари в один матч,
  * записи гравців відносимо до команди гравця,
  * перекладаємо дати з ДД.ММ.РРРР у РРРР-ММ-ДД,
  * збираємо звіт про дублікати та суперечливі рахунки.
"""
import json
from datetime import datetime
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"


def _load(name: str):
    return json.loads((DATA_DIR / name).read_text(encoding="utf-8"))


def build_dataset() -> dict:
    teams_meta = _load("teams.json")
    players_meta = _load("players.json")
    raw_matches = _load("matches.json")
    tournaments = _load("tournaments.json")

    player_team = {p["nickname"]: p["team"] for p in players_meta}

    # --- команди: спершу ті, що мають опис, потім усі, що трапляються в даних ---
    teams: dict[str, dict] = {t["name"]: dict(t) for t in teams_meta}

    def ensure_team(name: str) -> None:
        teams.setdefault(name, {"name": name, "region": None, "status": None})

    for team_name in player_team.values():
        ensure_team(team_name)

    # ключ у matches.json: або нікнейм гравця, або команда
    def owner_team(key: str) -> str:
        return player_team.get(key, key)

    for key, rows in raw_matches.items():
        ensure_team(owner_team(key))
        for row in rows:
            ensure_team(row["opponent"])

    # --- матчі: команди першими (вони задають орієнтацію), потім гравці ---
    keys_in_order = sorted(raw_matches, key=lambda k: k in player_team)  # стабільне: команди, потім гравці

    matches: dict[tuple, dict] = {}
    report = {"source_rows": 0, "duplicates_merged": 0, "conflicts": [], "self_matches": 0,
              "unlisted_teams": sorted(set(teams) - {t["name"] for t in teams_meta})}

    for key in keys_in_order:
        team = owner_team(key)
        for row in raw_matches[key]:
            report["source_rows"] += 1
            opponent = row["opponent"]
            if team == opponent:
                report["self_matches"] += 1
                continue

            played_on = datetime.strptime(row["date"], "%d.%m.%Y").date().isoformat()
            score_team, score_opp = (int(x) for x in row["result"].split(":"))
            match_key = (played_on, row["tournament"], frozenset((team, opponent)))

            if match_key in matches:
                existing = matches[match_key]
                if existing["team1"] == team:
                    existing_pair = (existing["score1"], existing["score2"])
                else:
                    existing_pair = (existing["score2"], existing["score1"])
                if existing_pair != (score_team, score_opp):
                    report["conflicts"].append(
                        f'{played_on} {row["tournament"]}: {team} vs {opponent} — '
                        f'{existing_pair[0]}:{existing_pair[1]} проти {score_team}:{score_opp} (залишено перший)'
                    )
                report["duplicates_merged"] += 1
                continue

            matches[match_key] = {
                "played_on": played_on, "tournament": row["tournament"],
                "team1": team, "score1": score_team,
                "team2": opponent, "score2": score_opp,
            }

    report["unique_matches"] = len(matches)

    return {
        "teams": list(teams.values()),
        "players": players_meta,
        "matches": list(matches.values()),
        "tournaments": tournaments,
        "report": report,
    }


def populate(db) -> dict:
    """Заповнює порожню базу (схема вже створена). `db` це обгортка Database з db.py. Повертає звіт."""
    data = build_dataset()

    db.executemany(
        "INSERT INTO teams (name, region, status) VALUES (:name, :region, :status)",
        data["teams"],
    )
    team_id = {r["name"]: r["id"] for r in db.fetchall("SELECT id, name FROM teams")}

    db.executemany(
        "INSERT INTO players (nickname, role, team_id) VALUES (:nickname, :role, :team_id)",
        [
            {"nickname": p["nickname"], "role": p["role"], "team_id": team_id[p["team"]]}
            for p in data["players"]
        ],
    )

    db.executemany(
        "INSERT INTO matches (played_on, tournament, team1_id, team2_id, score1, score2) "
        "VALUES (:played_on, :tournament, :team1_id, :team2_id, :score1, :score2)",
        [
            {
                "played_on": m["played_on"], "tournament": m["tournament"],
                "team1_id": team_id[m["team1"]], "team2_id": team_id[m["team2"]],
                "score1": m["score1"], "score2": m["score2"],
            }
            for m in data["matches"]
        ],
    )

    for name, t in data["tournaments"].items():
        tournament_id = db.insert(
            "INSERT INTO tournaments (name, discipline, location, prize) "
            "VALUES (:name, :discipline, :location, :prize)",
            {"name": name, "discipline": t["discipline"], "location": t["location"], "prize": t["prize"]},
        )

        db.executemany(
            "INSERT INTO prize_places (tournament_id, sort_order, place, cash, team_name) "
            "VALUES (:tournament_id, :sort_order, :place, :cash, :team_name)",
            [
                {"tournament_id": tournament_id, "sort_order": i, "place": d["place"],
                 "cash": d["cash"], "team_name": d["team"]}
                for i, d in enumerate(t["distribution"], 1)
            ],
        )

        db.executemany(
            "INSERT INTO bracket_matches (tournament_id, stage, team1, score1, team2, score2) "
            "VALUES (:tournament_id, :stage, :team1, :score1, :team2, :score2)",
            [
                {"tournament_id": tournament_id, "stage": stage, "team1": m["t1"], "score1": int(m["s1"]),
                 "team2": m["t2"], "score2": int(m["s2"])}
                for stage, m in (t["bracket"] or {}).items()
            ],
        )

    db.commit()
    return data["report"]
