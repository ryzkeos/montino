import path from 'node:path';

try {
  process.loadEnvFile();
} catch {
  // no .env file, defaults are used
}

function read_number(value: string | undefined, fallback: number): number {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const ENV = {
  PORT: read_number(process.env.PORT, 4000),
  HOST: process.env.HOST ?? '0.0.0.0',
  DATABASE_PATH: path.resolve(process.env.DATABASE_PATH ?? './data/montino_queue.db'),
  SESSION_DAYS: read_number(process.env.SESSION_DAYS, 7),
  HANDLER_NAME: process.env.HANDLER_NAME?.trim() || 'John Ruenz',
  HANDLER_USERNAME: (process.env.HANDLER_USERNAME?.trim() || 'admin').toLowerCase(),
  HANDLER_EMAIL: (process.env.HANDLER_EMAIL?.trim() || 'admin@local.com').toLowerCase(),
  HANDLER_PASSWORD: process.env.HANDLER_PASSWORD || 'admin777',
};

export const SESSION_COOKIE_NAME = 'montino_session';
