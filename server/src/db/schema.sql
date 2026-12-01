-- ═══════════════════════════════════════════════════════════════════════
-- KismatLab — Neon PostgreSQL schema (idempotent)
-- ═══════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS cube;
CREATE EXTENSION IF NOT EXISTS earthdistance;

CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  password_hash     TEXT,
  profile_completed BOOLEAN NOT NULL DEFAULT TRUE,
  age               INTEGER NOT NULL CHECK (age BETWEEN 18 AND 99),
  gender            TEXT NOT NULL CHECK (gender IN ('male', 'female', 'non_binary')),
  preferred_gender  TEXT NOT NULL CHECK (preferred_gender IN ('male', 'female', 'everyone')),
  city              TEXT NOT NULL,
  latitude          DOUBLE PRECISION NOT NULL,
  longitude         DOUBLE PRECISION NOT NULL,
  match_radius_km   INTEGER NOT NULL DEFAULT 35 CHECK (match_radius_km BETWEEN 30 AND 40),
  taste_vector      INTEGER[] NOT NULL CHECK (array_length(taste_vector, 1) = 15),
  occupation        TEXT,
  bio               TEXT,
  is_demo           BOOLEAN NOT NULL DEFAULT FALSE,
  is_seed           BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMP NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX IF NOT EXISTS users_geo_idx ON users USING gist (ll_to_earth(latitude, longitude));

CREATE TABLE IF NOT EXISTS sessions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS matches (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_b_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  compatibility_score INTEGER NOT NULL,
  distance_km         DOUBLE PRECISION NOT NULL,
  dots_unlocked       BOOLEAN NOT NULL DEFAULT FALSE,
  intuition_score     INTEGER,
  status              TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active')),
  created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_a_id, user_b_id)
);

CREATE TABLE IF NOT EXISTS partner_restaurants (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL UNIQUE,
  area           TEXT NOT NULL,
  latitude       DOUBLE PRECISION NOT NULL,
  longitude      DOUBLE PRECISION NOT NULL,
  cuisine_tag    TEXT NOT NULL,
  budget_tier    INTEGER NOT NULL CHECK (budget_tier BETWEEN 1 AND 3),
  discount_offer TEXT NOT NULL,
  promo_prefix   TEXT NOT NULL,
  description    TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id     UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'date_invite', 'trip_plan')),
  content      TEXT NOT NULL,
  metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS messages_match_idx ON messages (match_id, created_at);

CREATE TABLE IF NOT EXISTS date_bookings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id       UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  restaurant_id  UUID NOT NULL REFERENCES partner_restaurants(id) ON DELETE CASCADE,
  scheduled_time TEXT NOT NULL,
  voucher_code   TEXT UNIQUE,
  status         TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'confirmed')),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);
