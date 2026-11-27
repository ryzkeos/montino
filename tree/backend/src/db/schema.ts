import { db } from "./connection.js";

export const create_schema = (): void => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin','writer','viewer')),
      is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE IF NOT EXISTS films (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      genre TEXT NOT NULL DEFAULT '',
      logline TEXT NOT NULL DEFAULT '',
      synopsis TEXT NOT NULL DEFAULT '',
      director_name TEXT NOT NULL DEFAULT '',
      language TEXT NOT NULL DEFAULT '',
      runtime_minutes INTEGER,
      release_date TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pre_production','shooting','post_production','released')),
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'interior' CHECK (kind IN ('interior','exterior','mixed')),
      address TEXT NOT NULL DEFAULT '',
      time_period TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    );

    CREATE TABLE IF NOT EXISTS scenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE CASCADE,
      setting_id INTEGER NOT NULL REFERENCES settings(id) ON DELETE CASCADE,
      scene_number INTEGER NOT NULL CHECK (scene_number > 0),
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      time_of_day TEXT NOT NULL DEFAULT 'day' CHECK (time_of_day IN ('dawn','day','dusk','night')),
      duration_minutes INTEGER,
      shoot_date TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','shot','edited')),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      UNIQUE (film_id, scene_number)
    );

    CREATE TABLE IF NOT EXISTS characters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      film_id INTEGER NOT NULL REFERENCES films(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      role_type TEXT NOT NULL DEFAULT 'supporting' CHECK (role_type IN ('lead','supporting','minor','extra')),
      actor_name TEXT NOT NULL DEFAULT '',
      age INTEGER,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      UNIQUE (film_id, name)
    );

    CREATE TABLE IF NOT EXISTS scene_characters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scene_id INTEGER NOT NULL REFERENCES scenes(id) ON DELETE CASCADE,
      character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
      role_in_scene TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      UNIQUE (scene_id, character_id)
    );

    CREATE INDEX IF NOT EXISTS idx_settings_film ON settings(film_id);
    CREATE INDEX IF NOT EXISTS idx_scenes_setting ON scenes(setting_id);
    CREATE INDEX IF NOT EXISTS idx_scenes_film ON scenes(film_id);
    CREATE INDEX IF NOT EXISTS idx_characters_film ON characters(film_id);
    CREATE INDEX IF NOT EXISTS idx_scene_characters_scene ON scene_characters(scene_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);

  const columns = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "avatar")) {
    db.exec("ALTER TABLE users ADD COLUMN avatar BLOB");
    db.exec("ALTER TABLE users ADD COLUMN avatar_mime TEXT");
    db.exec("ALTER TABLE users ADD COLUMN avatar_updated_at TEXT");
  }
};
