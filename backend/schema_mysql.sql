-- Схема DOTABASE для MySQL 8 (InnoDB, utf8mb4 для української та емодзі).
-- Увага: у файлі не має бути крапки з комою всередині коментарів, бо скрипт ділить текст за цим символом.

CREATE TABLE schema_version (
    version INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    region VARCHAR(50) NULL,
    status VARCHAR(200) NULL,
    opendota_id INT NULL,
    tag VARCHAR(50) NULL,
    logo_url VARCHAR(500) NULL,
    rating DOUBLE NULL,
    featured TINYINT NOT NULL DEFAULT 1,
    UNIQUE KEY uq_teams_name (name),
    UNIQUE KEY uq_teams_opendota (opendota_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nickname VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    role VARCHAR(20) NULL,
    team_id INT NOT NULL,
    account_id BIGINT NULL,
    avatar_url VARCHAR(300) NULL,
    UNIQUE KEY uq_players_nickname (nickname),
    CONSTRAINT fk_players_team FOREIGN KEY (team_id) REFERENCES teams (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tournaments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    discipline VARCHAR(30) NOT NULL,
    location VARCHAR(100) NULL,
    prize VARCHAR(30) NULL,
    opendota_id INT NULL,
    UNIQUE KEY uq_tournaments_name (name),
    UNIQUE KEY uq_tournaments_opendota (opendota_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Один матч (серія) зберігається один раз
CREATE TABLE matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    played_on DATE NOT NULL,
    tournament VARCHAR(200) NOT NULL,
    tournament_id INT NULL,
    started_at BIGINT NULL,
    best_of INT NULL,
    series_key BIGINT NULL,
    team1_id INT NOT NULL,
    team2_id INT NOT NULL,
    score1 INT NOT NULL,
    score2 INT NOT NULL,
    KEY idx_matches_date (played_on),
    KEY idx_matches_series (series_key),
    CONSTRAINT fk_matches_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments (id),
    CONSTRAINT fk_matches_team1 FOREIGN KEY (team1_id) REFERENCES teams (id),
    CONSTRAINT fk_matches_team2 FOREIGN KEY (team2_id) REFERENCES teams (id),
    CONSTRAINT chk_matches_teams CHECK (team1_id <> team2_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Окремі карти серії. Рахунок у matches це кількість виграних карт
CREATE TABLE match_maps (
    map_id BIGINT PRIMARY KEY,
    match_id INT NOT NULL,
    winner_team_id INT NOT NULL,
    started_at BIGINT NOT NULL,
    duration INT NULL,
    CONSTRAINT fk_maps_match FOREIGN KEY (match_id) REFERENCES matches (id),
    CONSTRAINT fk_maps_winner FOREIGN KEY (winner_team_id) REFERENCES teams (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Службові значення, наприклад час останнього оновлення
CREATE TABLE sync_state (
    name VARCHAR(50) PRIMARY KEY,
    value VARCHAR(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Той самий матч очима кожної з двох команд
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

CREATE TABLE prize_places (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tournament_id INT NOT NULL,
    sort_order INT NOT NULL,
    place VARCHAR(20) NOT NULL,
    cash VARCHAR(20) NOT NULL,
    team_name VARCHAR(100) NOT NULL,
    UNIQUE KEY uq_prize_order (tournament_id, sort_order),
    CONSTRAINT fk_prize_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bracket_matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tournament_id INT NOT NULL,
    stage VARCHAR(10) NOT NULL,
    team1 VARCHAR(100) NOT NULL,
    score1 INT NOT NULL,
    team2 VARCHAR(100) NOT NULL,
    score2 INT NOT NULL,
    UNIQUE KEY uq_bracket_stage (tournament_id, stage),
    CONSTRAINT fk_bracket_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments (id),
    CONSTRAINT chk_bracket_stage CHECK (stage IN ('semi1', 'semi2', 'final'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
