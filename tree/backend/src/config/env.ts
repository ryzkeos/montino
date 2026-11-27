import path from "node:path";

const read_number = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  PORT: read_number(process.env.PORT, 4000),
  HOST: process.env.HOST ?? "0.0.0.0",
  DB_PATH: process.env.DB_PATH ?? path.resolve(process.cwd(), "data", "tree.sqlite"),
  SESSION_DAYS: read_number(process.env.SESSION_DAYS, 7),
  ADMIN_NAME: process.env.ADMIN_NAME ?? "Admin",
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL ?? "admin@storyroot.local").toLowerCase(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? "",
};

export const SESSION_COOKIE = "storyroot_session";
export const MIN_TREE_NODES = 7;
