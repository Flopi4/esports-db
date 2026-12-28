-- Нормалізована схема DOTABASE.
-- Написана на стандартному SQL. Місця, які доведеться змінити для MySQL, позначені "MySQL:".

-- Версія схеми: вставляється останньою після успішного наповнення
CREATE TABLE schema_version (
    version INTEGER NOT NULL
);

CREATE TABLE teams (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,   -- MySQL: INT AUTO_INCREMENT PRIMARY KEY
    name    VARCHAR(100) NOT NULL UNIQUE,
    region  VARCHAR(50),                         -- NULL, якщо про команду немає даних
    status  VARCHAR(200),
    -- Далі поля з OpenDota (у демо-даних порожні)
    opendota_id  INTEGER UNIQUE,
    tag          VARCHAR(50),
    logo_url     VARCHAR(500),
    rating       REAL,
    featured     INTEGER NOT NULL DEFAULT 1      -- 1 = показувати на сторінці команд і в рейтингу
);

CREATE TABLE players (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname  VARCHAR(50) NOT NULL UNIQUE,
    role      VARCHAR(20),                       -- NULL, якщо роль невідома
    team_id   INTEGER NOT NULL REFERENCES teams(id),
    account_id  BIGINT,                          -- ID в OpenDota, у демо-даних немає
    avatar_url  VARCHAR(300)
);
CREATE INDEX idx_players_team ON players(team_id);

CREATE TABLE tournaments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(200) NOT NULL UNIQUE,
    discipline  VARCHAR(30) NOT NULL,
    location    VARCHAR(100),                     -- OpenDota не має ні місця, ні призових
    prize       VARCHAR(30),                      -- текстом, бо є значення на кшталт "$3,000,000+"
    opendota_id INTEGER UNIQUE
);

-- Один матч (серія) зберігається один раз
CREATE TABLE matches (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    played_on   DATE NOT NULL,                   -- формат YYYY-MM-DD
    tournament  VARCHAR(200) NOT NULL,           -- назва турніру для показу
    tournament_id INTEGER REFERENCES tournaments(id), -- NULL у демо-даних: там назви не збігаються
    started_at  INTEGER,                         -- початок першої карти, Unix-час
    best_of     INTEGER,                         -- 1, 2, 3 або 5 карт, NULL якщо невідомо
    series_key  INTEGER,                         -- series_id з OpenDota або -match_id для окремої карти
    team1_id    INTEGER NOT NULL REFERENCES teams(id),
    team2_id    INTEGER NOT NULL REFERENCES teams(id),
    score1      INTEGER NOT NULL,
    score2      INTEGER NOT NULL,
    CHECK (team1_id <> team2_id)
);
CREATE INDEX idx_matches_team1 ON matches(team1_id);
CREATE INDEX idx_matches_team2 ON matches(team2_id);
CREATE INDEX idx_matches_date  ON matches(played_on);
CREATE INDEX idx_matches_series ON matches(series_key);

-- Окремі карти серії. Рахунок у matches це кількість виграних карт
CREATE TABLE match_maps (
    map_id          INTEGER PRIMARY KEY,         -- match_id з OpenDota
    match_id        INTEGER NOT NULL REFERENCES matches(id),
    winner_team_id  INTEGER NOT NULL REFERENCES teams(id),
    started_at      INTEGER NOT NULL,
    duration        INTEGER                      -- секунди
);
CREATE INDEX idx_maps_match ON match_maps(match_id);

-- Службові значення, наприклад час останнього оновлення
CREATE TABLE sync_state (
    name   VARCHAR(50) PRIMARY KEY,
    value  VARCHAR(200) NOT NULL
);

-- Той самий матч "очима" кожної з двох команд. На цьому view тримаються
-- і список матчів, і вінрейти: достатньо одного WHERE team_id = ... або GROUP BY team_id.
CREATE VIEW team_results AS
SELECT id AS match_id, played_on, started_at, tournament,
       team1_id AS team_id, team2_id AS opponent_id,
       score1 AS score_for, score2 AS score_against
FROM matches
UNION ALL
SELECT id, played_on, started_at, tournament,
       team2_id, team1_id,
       score2, score1
FROM matches;

-- Команди тут текстом: у призових є CS2-команди та плейсхолдери ("Очікується"), яких немає в teams
CREATE TABLE prize_places (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id  INTEGER NOT NULL REFERENCES tournaments(id),
    sort_order     INTEGER NOT NULL,
    place          VARCHAR(20) NOT NULL,
    cash           VARCHAR(20) NOT NULL,
    team_name      VARCHAR(100) NOT NULL,
    UNIQUE (tournament_id, sort_order)
);

CREATE TABLE bracket_matches (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    tournament_id  INTEGER NOT NULL REFERENCES tournaments(id),
    stage          VARCHAR(10) NOT NULL CHECK (stage IN ('semi1', 'semi2', 'final')),
    team1          VARCHAR(100) NOT NULL,
    score1         INTEGER NOT NULL,
    team2          VARCHAR(100) NOT NULL,
    score2         INTEGER NOT NULL,
    UNIQUE (tournament_id, stage)
);
