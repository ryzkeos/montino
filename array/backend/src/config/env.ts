import path from 'node:path';

function positive_number(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  port: positive_number(process.env.PORT, 4009),
  host: process.env.HOST ?? '0.0.0.0',
  db_path: process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'ayala_parking.sqlite'),
  session_hours: positive_number(process.env.SESSION_HOURS, 12),
  seed_admin_username: (process.env.SEED_ADMIN_USERNAME ?? 'admin').toLowerCase(),
  seed_admin_password: process.env.SEED_ADMIN_PASSWORD ?? '',
};

export const SESSION_COOKIE_NAME = 'ayala_parking_session';
