-- Нормалізована схема EsportsDB.
-- Написана на стандартному SQL. Місця, які доведеться змінити для MySQL, позначені "MySQL:".

-- Версія схеми: вставляється останньою після успішного наповнення
CREATE TABLE schema_version (
    version INTEGER NOT NULL
);

CREATE TABLE teams (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,   -- MySQL: INT AUTO_INCREMENT PRIMARY KEY
    name    VARCHAR(100) NOT NULL UNIQUE,
    region  VARCHAR(50),                         -- NULL, якщо про команду немає даних
    status  VARCHAR(200)
);

CREATE TABLE players (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname  VARCHAR(50) NOT NULL UNIQUE,
    role      VARCHAR(20) NOT NULL,
    team_id   INTEGER NOT NULL REFERENCES teams(id)
);
CREATE INDEX idx_players_team ON players(team_id);

-- Один матч зберігається один раз (раніше кожен матч дублювався у списку кожної команди)
CREATE TABLE matches (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    played_on   DATE NOT NULL,                   -- формат YYYY-MM-DD
    tournament  VARCHAR(100) NOT NULL,           -- поки текстом: назви серій не збігаються з таблицею tournaments
    team1_id    INTEGER NOT NULL REFERENCES teams(id),
    team2_id    INTEGER NOT NULL REFERENCES teams(id),
    score1      INTEGER NOT NULL,
    score2      INTEGER NOT NULL,
    CHECK (team1_id <> team2_id)
);
CREATE INDEX idx_matches_team1 ON matches(team1_id);
CREATE INDEX idx_matches_team2 ON matches(team2_id);
CREATE INDEX idx_matches_date  ON matches(played_on);

-- Той самий матч "очима" кожної з двох команд. На цьому view тримаються
-- і список матчів, і вінрейти: достатньо одного WHERE team_id = ... або GROUP BY team_id.
CREATE VIEW team_results AS
SELECT id AS match_id, played_on, tournament,
       team1_id AS team_id, team2_id AS opponent_id,
       score1 AS score_for, score2 AS score_against
FROM matches
UNION ALL
SELECT id, played_on, tournament,
       team2_id, team1_id,
       score2, score1
FROM matches;

CREATE TABLE tournaments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(100) NOT NULL UNIQUE,
    discipline  VARCHAR(30) NOT NULL,
    location    VARCHAR(100) NOT NULL,
    prize       VARCHAR(30) NOT NULL              -- текстом, бо є значення на кшталт "$3,000,000+"
);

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
