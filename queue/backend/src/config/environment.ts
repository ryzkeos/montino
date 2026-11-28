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
  HANDLER_USERNAME: process.env.HANDLER_USERNAME ?? 'handler',
  HANDLER_EMAIL: process.env.HANDLER_EMAIL ?? 'handler@montino.local',
  HANDLER_PASSWORD: process.env.HANDLER_PASSWORD ?? 'change_me_123',
};

export const SESSION_COOKIE_NAME = 'montino_session';
