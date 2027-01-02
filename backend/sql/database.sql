SET NAMES utf8mb4;
SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

DROP TABLE IF EXISTS time_slot_reservations;
DROP TABLE IF EXISTS time_slots;
DROP TABLE IF EXISTS physical_visits;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS offering_needs;
DROP TABLE IF EXISTS needs;
DROP TABLE IF EXISTS offerings;
DROP TABLE IF EXISTS participation_rejections;
DROP TABLE IF EXISTS participation_propositions;
DROP TABLE IF EXISTS participations;
DROP TABLE IF EXISTS providers;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    login    VARCHAR(50)  NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email    VARCHAR(255) NOT NULL UNIQUE,
    role     ENUM('organizer', 'provider', 'user') NOT NULL,
    status   ENUM('registered', 'pending', 'banned') NOT NULL DEFAULT 'registered',
    status_before_ban ENUM('registered', 'pending') NULL -- statut retabli au debannissement
);

CREATE TABLE IF NOT EXISTS locations (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS providers (
    user_id      INT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    image        VARCHAR(255) NULL,
    presentation TEXT NULL,
    location_id  INT NULL UNIQUE, -- un seul presta par emplacement

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL
);

-- CREATE TABLE IF NOT EXISTS participations (
--     id          INT AUTO_INCREMENT PRIMARY KEY,
--     provider_id INT NOT NULL,
--     location_id INT NULL,
--     start_at    DATETIME NULL,
--     end_at      DATETIME NULL,
--
--     FOREIGN KEY (provider_id) REFERENCES providers(user_id) ON DELETE CASCADE,
--     FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
--     CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at)
-- );

CREATE TABLE IF NOT EXISTS participation_propositions (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    login         VARCHAR(50)  NOT NULL,
    provider_name VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL,
    description   TEXT NOT NULL,
    status        ENUM('pending', 'rejected', 'accepted') NOT NULL DEFAULT 'pending',
    message       TEXT NULL,
    decided_at    DATETIME NULL
);


CREATE TABLE IF NOT EXISTS offerings (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    provider_id INT NOT NULL,
    type        ENUM('timeSlot', 'guestBook', 'physicalVisitsCount') NOT NULL,
    name        VARCHAR(100) NOT NULL,
    image       VARCHAR(255) NULL,
    description TEXT NULL,
    is_public   BOOLEAN NOT NULL DEFAULT FALSE,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,

    FOREIGN KEY (provider_id) REFERENCES providers(user_id) ON DELETE CASCADE
);

-- besoins logistiques (needIds cote front)
CREATE TABLE IF NOT EXISTS needs (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS offering_needs (
    offering_id INT NOT NULL,
    need_id     INT NOT NULL,

    PRIMARY KEY (offering_id, need_id),
    FOREIGN KEY (offering_id) REFERENCES offerings(id) ON DELETE CASCADE,
    FOREIGN KEY (need_id) REFERENCES needs(id) ON DELETE CASCADE
);


-- toutes les dates sont en UTC  (timezone dans config/db.js)

-- services de type guestBook
CREATE TABLE IF NOT EXISTS comments (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    offering_id INT NOT NULL,
    author      VARCHAR(100) NOT NULL,
    message     TEXT NOT NULL,
    rating      TINYINT NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),

    FOREIGN KEY (offering_id) REFERENCES offerings(id) ON DELETE CASCADE,
    CHECK (rating BETWEEN 1 AND 5)
);

-- services de type physicalVisitsCount
CREATE TABLE IF NOT EXISTS physical_visits (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    offering_id INT NOT NULL,
    visited_at  DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
    number      INT NOT NULL,

    FOREIGN KEY (offering_id) REFERENCES offerings(id) ON DELETE CASCADE,
    CHECK (number > 0)
);

-- services de type timeSlot
CREATE TABLE IF NOT EXISTS time_slots (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    offering_id INT NOT NULL,
    start_at    DATETIME NOT NULL,
    end_at      DATETIME NOT NULL,
    capacity    INT NOT NULL,

    FOREIGN KEY (offering_id) REFERENCES offerings(id) ON DELETE CASCADE,
    CHECK (end_at > start_at),
    CHECK (capacity > 0)
);

-- une reservation : une ou plusieurs places, pas forcement besoin d'etre connecte
CREATE TABLE IF NOT EXISTS time_slot_reservations (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    time_slot_id INT NOT NULL,
    user_id      INT NULL,                -- rempli seulement si la personne est connectee
    name         VARCHAR(100) NOT NULL,
    email        VARCHAR(255) NOT NULL,
    nb_seats     INT NOT NULL DEFAULT 1,  -- nombre de places
    created_at   DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),

    UNIQUE (time_slot_id, user_id),
    FOREIGN KEY (time_slot_id) REFERENCES time_slots(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (nb_seats > 0)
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

INSERT INTO locations (id, name) VALUES
    (1, 'Scène principale'),
    (2, 'Stand A'),
    (3, 'Stand B'),
    (4, 'Zone détente');

INSERT INTO providers (user_id, name, image, presentation, location_id) VALUES
    (3, 'Duo Games Lab', 'Testjeuduo.jpeg',  '<p>Studio indépendant qui conçoit des <strong>jeux coopératifs à deux</strong>. Venez tester nos prototypes avant tout le monde !</p>', 2),
    (4, 'WebDev Arena',  'informatique.jpg', '<p>Association d''étudiants passionnés de développement web. Ateliers d''initiation et démos de jeux faits en JavaScript.</p>', 3),
    (5, 'Pixel Bar',     'test.png',         '<p>Le bar du festival : boissons, snacks et <em>goodies</em> pixel art. Réservez votre table pour les finales !</p>', 4),
    (6, 'Retro Zone',    'film.jpeg',        '<p>Bornes d''arcade et consoles des années 80 et 90 en libre accès. Tournois de jeux rétro toute la journée.</p>', NULL),
    (7, 'Aura Club',     'BattleAura.png',   '<p>Organisateurs de la <strong>Battle d''aura</strong> et de la cérémonie des Game Awards du festival.</p>', 1);

INSERT INTO participation_propositions (id, login, provider_name, email, description, status, message, decided_at) VALUES
    (1, 'boardgamers',  'Board Gamers',  'contact@boardgamers.fr', 'Association de jeux de société. On voudrait un espace avec des tables pour des parties d''initiation.', 'pending',  NULL, NULL),
    (2, 'vrexperience', 'VR Experience', 'info@vrexp.fr',          'Démonstrations de réalité virtuelle. Besoin de 6 prises électriques et d''un espace de 20 m².',      'pending',  NULL, NULL),
    (3, 'foodtruck',    'Burger Quest',  'burger@quest.fr',        'Food truck burgers et frites, sur le parking.',                                                    'rejected', 'La restauration est déjà assurée par le Pixel Bar.', '2026-12-05 10:30:00');

INSERT INTO offerings (id, provider_id, type, name, image, description, is_public, is_active) VALUES
    (1, 3, 'timeSlot',            'Test de jeu en Duo', 'Testjeuduo.jpeg', 'Un test de jeu en duo pour voir si on est capables de coopérer… ou si on va surtout se gêner mutuellement', TRUE, TRUE),
    (2, 7, 'timeSlot',            'Battle d''aura',     'BattleAura.png',  'Affrontez-vous dans une battle d’aura où le style, le charisme et la présence feront toute la différence. Qui dominera la scène et repartira avec le plus d’aura ?', TRUE, TRUE),
    (3, 7, 'timeSlot',            'Game award',         'GA.jpg',          'Présentez et défendez vos jeux préférés lors d’une cérémonie inspirée des Game Awards. Découvrez les nominations, débattez des meilleurs jeux et élisez les grands gagnants !', TRUE, TRUE),
    (4, 3, 'physicalVisitsCount', 'Comptage du stand',  NULL,              NULL, FALSE, TRUE),
    (5, 3, 'guestBook',           'Livre d''or',        NULL,              'Laissez-nous un mot et une note !', TRUE, TRUE),
    (6, 7, 'physicalVisitsCount', 'Affluence du stand', NULL, 'Le nombre de visiteurs passés à notre stand', TRUE, TRUE);

INSERT INTO needs (id, name) VALUES
    (1, 'Vente'),
    (2, 'petite scene'),
    (3, 'grande scene');

INSERT INTO offering_needs (offering_id, need_id) VALUES
    (1, 1),
    (2, 2),
    (3, 3);

INSERT INTO comments (id, offering_id, author, message, rating, created_at) VALUES
    (1, 5, 'Léa',   'Super concept, on a ri du début à la fin !',             5, '2026-12-12 10:40:00'),
    (2, 5, 'Karim', 'Très bon jeu, mais un peu court.',                       4, '2026-12-12 11:25:00'),
    (3, 5, 'Manon', 'Trop d''attente au stand, dommage.',                     2, '2026-12-12 13:05:00'),
    (4, 5, 'Hugo',  'On s''est disputés avec mon frère, donc jeu réussi.',    5, '2026-12-12 14:50:00'),
    (5, 5, 'Inès',  'Équipe sympa, j''attends la version finale !',           4, '2026-12-12 16:15:00');

INSERT INTO physical_visits (id, offering_id, visited_at, number) VALUES
    (1, 4, '2026-12-12 09:15:00', 2),
    (2, 4, '2026-12-12 10:05:00', 4),
    (3, 4, '2026-12-12 11:40:00', 6),
    (4, 4, '2026-12-12 13:20:00', 8),
    (5, 4, '2026-12-12 14:10:00', 5),
    (6, 4, '2026-12-12 16:30:00', 3),
    (7, 6, '2026-12-12 09:30:00', 7),
    (8, 6, '2026-12-12 13:45:00', 12);

INSERT INTO time_slots (id, offering_id, start_at, end_at, capacity) VALUES
    (1, 1, '2026-12-12 09:00:00', '2026-12-12 09:30:00', 2),
    (2, 1, '2026-12-12 09:30:00', '2026-12-12 10:00:00', 2),
    (3, 1, '2026-12-12 10:00:00', '2026-12-12 10:30:00', 2),
    (4, 2, '2026-12-12 11:00:00', '2026-12-12 13:00:00', 16),
    (5, 3, '2026-12-12 15:00:00', '2026-12-12 17:00:00', 200);

INSERT INTO time_slot_reservations (id, time_slot_id, user_id, name, email, nb_seats, created_at) VALUES
    (1, 1, 9,    'user',         'user@mail.com',  1, '2026-12-10 18:20:00'),
    (2, 1, 10,   'lea',          'lea@mail.com',   1, '2026-12-10 19:05:00'),
    (3, 4, 10,   'lea',          'lea@mail.com',   2, '2026-12-11 08:45:00'),
    (4, 4, NULL, 'Karim Benali', 'karim@mail.com', 3, '2026-12-11 09:30:00');