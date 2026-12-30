SET NAMES utf8mb4;
SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

DROP TABLE IF EXISTS participation_rejections;
DROP TABLE IF EXISTS participation_propositions;
DROP TABLE IF EXISTS participations;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS providers;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
     id       INT AUTO_INCREMENT PRIMARY KEY,
     login    VARCHAR(50)  NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email    VARCHAR(255) NOT NULL UNIQUE,
    role     ENUM('organizer', 'provider', 'user') NOT NULL,
    status   ENUM('registered', 'pending') NOT NULL DEFAULT 'registered'
    );

CREATE TABLE IF NOT EXISTS providers (
     user_id      INT PRIMARY KEY,
     name         VARCHAR(100) NOT NULL,
    image        VARCHAR(255) NULL,
    presentation TEXT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

CREATE TABLE IF NOT EXISTS locations (
     id   INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(100) NOT NULL
    );

CREATE TABLE IF NOT EXISTS participations (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      provider_id INT NOT NULL,
      location_id INT NULL,
      start_at    DATETIME NULL,
      end_at      DATETIME NULL,
      FOREIGN KEY (provider_id) REFERENCES providers(user_id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
    CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at)
    );

CREATE TABLE IF NOT EXISTS participation_propositions (
                                                          id            INT AUTO_INCREMENT PRIMARY KEY,
                                                          login         VARCHAR(50)  NOT NULL,
    provider_name VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL,
    description   TEXT NOT NULL,
    status        ENUM('pending', 'rejected') NOT NULL DEFAULT 'pending'
    );

CREATE TABLE IF NOT EXISTS participation_rejections (
                                                        participation_proposition_id INT PRIMARY KEY,
                                                        message     TEXT NOT NULL,
                                                        rejected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                                        FOREIGN KEY (participation_proposition_id) REFERENCES participation_propositions(id) ON DELETE CASCADE
    );

INSERT INTO users (id, login, password, email, role, status) VALUES
                                                                 (1,  'orga',          '$2b$10$w0kozvATCF8Czhs8TEvuUeEtGehgc4Q6F6Ew/sufstqsglc7AT.Za', 'organisateur@mail.com', 'organizer', 'registered'),
                                                                 (2,  'orgaadmin',     '$2b$10$FoFeen4XcbL/8RSM/0H83.0L1taJQ93.IXoRhIIhgpR5xzIWv2mYu', 'orgaadmin@mail.com',    'organizer', 'registered'),
                                                                 (3,  'presta',        '$2b$10$w0kozvATCF8Czhs8TEvuUeEtGehgc4Q6F6Ew/sufstqsglc7AT.Za', 'presta@mail.com',       'provider',  'registered'),
                                                                 (4,  'webdev',        '$2b$10$sup8MjNNqn2XuIrjfGO9Ne1GQUxzqfATtubuoiDQLgT8sp5Mbr8Pq', 'webdev@mail.com',       'provider',  'registered'),
                                                                 (5,  'pixelbar',      '$2b$10$9S6XtISdsL.LG5DvLt4EM.Da6NGB/yMXSUwct0UQWSEZf1wyrhQje', 'contact@pixelbar.fr',   'provider',  'registered'),
                                                                 (6,  'retrozone',     '$2b$10$dPfAncribmB38PpqNpt0NOl8gZlA4c9.7XtUOxwFd1mr./5I9C2aK', 'hello@retrozone.fr',    'provider',  'registered'),
                                                                 (7,  'auraclub',      '$2b$10$RxrxO6b.0KLYKr5j2rD9DOM0cVIOO5KkHadBxHvw2M0OBV4xHgxfa', 'team@auraclub.fr',      'provider',  'registered'),
                                                                 (8,  'nouveaustudio', '$2b$10$J7ag2E6WSwqirKMv9KSSc.RGv6MonhdYPnH0DkYEE6lLI0g/a7iBO', 'nouveau@studio.fr',     'provider',  'pending'),
                                                                 (9,  'user',          '$2b$10$.hIbnu6adrD7VbaJ9TP7aeFXMovrlgEfTYKom93jbGyo60PYhOnUe', 'user@mail.com',         'user',      'registered'),
                                                                 (10, 'lea',           '$2b$10$hibmj/B/5N1sgyMxJkL7lecK.qqsUiyQ0wEzhLWIt6z9khICGGAXO', 'lea@mail.com',          'user',      'registered');

INSERT INTO providers (user_id, name, image, presentation) VALUES
                                                               (3, 'Duo Games Lab', 'Testjeuduo.jpeg',  '<p>Studio indépendant qui conçoit des <strong>jeux coopératifs à deux</strong>. Venez tester nos prototypes avant tout le monde !</p>'),
                                                               (4, 'WebDev Arena',  'informatique.jpg', '<p>Association d''étudiants passionnés de développement web. Ateliers d''initiation et démos de jeux faits en JavaScript.</p>'),
                                                               (5, 'Pixel Bar',     'test.png',         '<p>Le bar du festival : boissons, snacks et <em>goodies</em> pixel art. Réservez votre table pour les finales !</p>'),
                                                               (6, 'Retro Zone',    'film.jpeg',        '<p>Bornes d''arcade et consoles des années 80 et 90 en libre accès. Tournois de jeux rétro toute la journée.</p>'),
                                                               (7, 'Aura Club',     'BattleAura.png',   '<p>Organisateurs de la <strong>Battle d''aura</strong> et de la cérémonie des Game Awards du festival.</p>');

INSERT INTO locations (id, name) VALUES
                                     (1, 'Scène principale'),
                                     (2, 'Stand A'),
                                     (3, 'Stand B'),
                                     (4, 'Zone détente');

INSERT INTO participations (id, provider_id, location_id, start_at, end_at) VALUES
                                                                                (1, 3, 2, NULL, NULL),
                                                                                (2, 4, 3, NULL, NULL),
                                                                                (3, 5, 4, NULL, NULL),
                                                                                (4, 7, 1, '2026-12-12 12:00:00', '2026-12-12 18:00:00');

INSERT INTO participation_propositions (id, login, provider_name, email, description, status) VALUES
                                                                                                  (1, 'boardgamers',  'Board Gamers',  'contact@boardgamers.fr', 'Association de jeux de société. On voudrait un espace avec des tables pour des parties d''initiation.', 'pending'),
                                                                                                  (2, 'vrexperience', 'VR Experience', 'info@vrexp.fr',          'Démonstrations de réalité virtuelle. Besoin de 6 prises électriques et d''un espace de 20 m².',      'pending'),
                                                                                                  (3, 'foodtruck',    'Burger Quest',  'burger@quest.fr',        'Food truck burgers et frites, sur le parking.',                                                    'rejected');

INSERT INTO participation_rejections (participation_proposition_id, message, rejected_at) VALUES
    (3, 'La restauration est déjà assurée par le Pixel Bar.', '2026-12-05 10:30:00');