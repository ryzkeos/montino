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
