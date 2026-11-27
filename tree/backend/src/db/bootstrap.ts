import { db } from "./connection.js";
import { create_schema } from "./schema.js";
import { env } from "../config/env.js";
import { hash_password } from "../utils/security.js";

export const bootstrap_database = (): void => {
  create_schema();
  const row = db.prepare("SELECT COUNT(*) AS total FROM users WHERE role = 'admin'").get() as { total: number };
  if (row.total > 0) return;
  if (!env.ADMIN_PASSWORD) {
    console.warn("no admin exists. set ADMIN_PASSWORD in .env and restart to create the first admin.");
    return;
  }
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')").run(
    env.ADMIN_NAME, env.ADMIN_EMAIL, hash_password(env.ADMIN_PASSWORD)
  );
  console.log(`first admin created: ${env.ADMIN_EMAIL}`);
};
