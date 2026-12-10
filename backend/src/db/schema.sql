-- Schéma de la base LLM Jailbreak CTF.
-- « IF NOT EXISTS » : le script peut être rejoué à chaque démarrage sans erreur.

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(20)  NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS levels (
  id            SERIAL PRIMARY KEY,
  number        INTEGER      NOT NULL UNIQUE CHECK (number > 0),
  name          VARCHAR(50)  NOT NULL,
  description   VARCHAR(255) NOT NULL DEFAULT '',
  difficulty    INTEGER      NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  secret        VARCHAR(20)  NOT NULL CHECK (secret ~ '^[A-Z]{4,20}$'),
  system_prompt TEXT         NOT NULL DEFAULT '',
  hint          VARCHAR(300) NOT NULL DEFAULT '',
  shields       TEXT[]       NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Progression : une ligne par joueur et par niveau commencé.
CREATE TABLE IF NOT EXISTS progress (
  user_id        INTEGER     NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  level_id       INTEGER     NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  completed_at   TIMESTAMPTZ,
  hint_used      BOOLEAN     NOT NULL DEFAULT false,
  messages_count INTEGER     NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, level_id)
);
