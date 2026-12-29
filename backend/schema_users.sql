-- Користувачі сайту. Файл спільний для MySQL і SQLite: частини у /*! ... */ виконує лише MySQL.
-- Ці таблиці створюються при запуску, якщо їх ще немає, і не видаляються разом із матчами (python db.py).
-- Увага: у файлі не має бути крапки з комою всередині коментарів, бо скрипт ділить текст за цим символом.

-- Паролів немає: особу підтверджує Steam, зберігаємо лише його публічний ID, нік та аватар
CREATE TABLE IF NOT EXISTS users (
    steam_id    BIGINT NOT NULL PRIMARY KEY,
    name        VARCHAR(100),
    avatar_url  VARCHAR(300),
    created_at  BIGINT NOT NULL,                 -- Unix-час
    last_login  BIGINT NOT NULL
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Зберігаємо хеш, а не сам ключ сесії: витік бази не дасть увійти чужим акаунтом
CREATE TABLE IF NOT EXISTS sessions (
    token_hash  CHAR(64) NOT NULL PRIMARY KEY,
    steam_id    BIGINT NOT NULL,
    expires_at  BIGINT NOT NULL,
    FOREIGN KEY (steam_id) REFERENCES users (steam_id) ON DELETE CASCADE
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Команда за назвою, а не за id: після перестворення таблиць матчів id інші
CREATE TABLE IF NOT EXISTS favorite_teams (
    steam_id    BIGINT NOT NULL,
    team_name   VARCHAR(100) /*! CHARACTER SET utf8mb4 COLLATE utf8mb4_bin */ NOT NULL,
    PRIMARY KEY (steam_id, team_name),
    FOREIGN KEY (steam_id) REFERENCES users (steam_id) ON DELETE CASCADE
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Гравець за ID в OpenDota: нік він може змінити
CREATE TABLE IF NOT EXISTS favorite_players (
    steam_id    BIGINT NOT NULL,
    account_id  BIGINT NOT NULL,
    PRIMARY KEY (steam_id, account_id),
    FOREIGN KEY (steam_id) REFERENCES users (steam_id) ON DELETE CASCADE
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Деталі зіграних карт з OpenDota у вигляді JSON, щоб не завантажувати їх щоразу.
-- Таблиця тут, а не поруч із матчами, бо перестворення матчів не має її стирати
CREATE TABLE IF NOT EXISTS map_details (
    map_id      BIGINT NOT NULL PRIMARY KEY,
    loaded_at   BIGINT NOT NULL,
    data        MEDIUMTEXT NOT NULL
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Довідник героїв і предметів (раз на добу) та остання вдала статистика профілів у вигляді JSON
CREATE TABLE IF NOT EXISTS game_data (
    name        VARCHAR(50) NOT NULL PRIMARY KEY,
    loaded_at   BIGINT NOT NULL,
    data        MEDIUMTEXT NOT NULL
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;

-- Повідомлення з форми контактів
CREATE TABLE IF NOT EXISTS messages (
    id          INTEGER NOT NULL /*! AUTO_INCREMENT */ PRIMARY KEY,
    created_at  BIGINT NOT NULL,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(200) NOT NULL,
    subject     VARCHAR(20) NOT NULL,
    text        TEXT NOT NULL
) /*! ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 */;
