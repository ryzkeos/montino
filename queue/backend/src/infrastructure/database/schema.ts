export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS people (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('actor', 'director')),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  stage_name TEXT,
  email TEXT,
  phone TEXT,
  city TEXT,
  genres TEXT,
  languages TEXT,
  experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  daily_rate_minor INTEGER CHECK (daily_rate_minor IS NULL OR daily_rate_minor >= 0),
  bio TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_people_email ON people (lower(email)) WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_people_kind_status ON people (kind, status);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('handler', 'director', 'actor')),
  person_id INTEGER UNIQUE REFERENCES people (id) ON DELETE RESTRICT,
  display_name TEXT,
  avatar_data BLOB,
  avatar_mime TEXT,
  avatar_updated_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  genre TEXT,
  synopsis TEXT,
  main_location TEXT,
  status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'pre_production', 'shooting', 'post_production', 'wrapped', 'cancelled')),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (end_date >= start_date)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_movies_title ON movies (lower(title));

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  person_id INTEGER NOT NULL REFERENCES people (id) ON DELETE RESTRICT,
  movie_id INTEGER NOT NULL REFERENCES movies (id) ON DELETE RESTRICT,
  role_name TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  place TEXT NOT NULL,
  address TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled')),
  notes TEXT,
  created_by INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (end_time > start_time)
);
CREATE INDEX IF NOT EXISTS idx_bookings_person_date ON bookings (person_id, booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_movie ON bookings (movie_id);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings (booking_date);

CREATE TABLE IF NOT EXISTS queue_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  person_id INTEGER NOT NULL REFERENCES people (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('actor', 'director')),
  movie_id INTEGER REFERENCES movies (id) ON DELETE SET NULL,
  available_from TEXT NOT NULL,
  available_to TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'assigned', 'removed')),
  booking_id INTEGER REFERENCES bookings (id) ON DELETE SET NULL,
  queued_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (available_to >= available_from)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_queue_waiting_person ON queue_entries (person_id) WHERE status = 'waiting';
CREATE INDEX IF NOT EXISTS idx_queue_kind_status ON queue_entries (kind, status, id);
`;
