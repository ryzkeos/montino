import { env } from "../config/env.js";
import { hash_password } from "../utils/security.js";
import { db } from "./connection.js";
import { create_schema } from "./schema.js";

export interface SeededAdmin {
  created: boolean;
  id: number;
  name: string;
  email: string;
  password: string;
}

export const seed_admin = (): SeededAdmin => {
  create_schema();
  const name = env.SEED_ADMIN_NAME;
  const email = env.SEED_ADMIN_EMAIL;
  const password = env.SEED_ADMIN_PASSWORD;

  const run = db.transaction((): { created: boolean; id: number } => {
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: number } | undefined;
    if (existing) {
      db.prepare(
        "UPDATE users SET name = ?, password_hash = ?, role = 'admin', is_active = 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
      ).run(name, hash_password(password), existing.id);
      db.prepare("DELETE FROM sessions WHERE user_id = ?").run(existing.id);
      return { created: false, id: existing.id };
    }
    const result = db
      .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')")
      .run(name, email, hash_password(password));
    return { created: true, id: Number(result.lastInsertRowid) };
  });

  const outcome = run();
  return { ...outcome, name, email, password };
};
