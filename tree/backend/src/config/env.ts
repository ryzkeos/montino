import path from "node:path";

const read_number = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  PORT: read_number(process.env.PORT, 4005),
  HOST: process.env.HOST ?? "0.0.0.0",
  DB_PATH: process.env.DB_PATH ?? path.resolve(process.cwd(), "data", "tree.sqlite"),
  SESSION_DAYS: read_number(process.env.SESSION_DAYS, 7),
  SEED_ADMIN_NAME: process.env.SEED_ADMIN_NAME?.trim() || "John Ruenz",
  SEED_ADMIN_EMAIL: (process.env.SEED_ADMIN_EMAIL?.trim() || "admin@local.com").toLowerCase(),
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD || "admin777",
};

export const SESSION_COOKIE = "film_directory_session";
