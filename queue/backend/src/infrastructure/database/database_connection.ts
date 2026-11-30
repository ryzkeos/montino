import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { ENV } from '../../config/environment.js';
import { SCHEMA_SQL } from './schema.js';

fs.mkdirSync(path.dirname(ENV.DATABASE_PATH), { recursive: true });

export const db = new Database(ENV.DATABASE_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(SCHEMA_SQL);

const user_columns = (db.prepare('PRAGMA table_info(users)').all() as { name: string }[]).map((column) => column.name);
for (const [name, type] of [
  ['display_name', 'TEXT'],
  ['avatar_data', 'BLOB'],
  ['avatar_mime', 'TEXT'],
  ['avatar_updated_at', 'TEXT'],
] as const) {
  if (!user_columns.includes(name)) db.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
}
