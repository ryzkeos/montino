import { ENV } from '../../config/environment.js';
import { hash_password } from '../../shared/utils/password_utils.js';
import { db } from './database_connection.js';

export interface SeededAdmin {
  created: boolean;
  id: number;
  name: string;
  username: string;
  email: string;
  password: string;
}

export async function seed_admin(): Promise<SeededAdmin> {
  const { HANDLER_NAME: name, HANDLER_USERNAME: username, HANDLER_EMAIL: email, HANDLER_PASSWORD: password } = ENV;
  const password_hash = await hash_password(password);
  const existing = db.prepare('SELECT id, role FROM users WHERE email = ? OR username = ?').get(email, username) as
    | { id: number; role: string }
    | undefined;

  if (existing && existing.role !== 'handler') {
    throw new Error(`"${username}" or "${email}" already belongs to an ${existing.role} account. change HANDLER_USERNAME or HANDLER_EMAIL in .env`);
  }

  const run = db.transaction((): { created: boolean; id: number } => {
    if (existing) {
      db.prepare('UPDATE users SET username = ?, email = ?, display_name = ?, password_hash = ? WHERE id = ?').run(
        username,
        email,
        name,
        password_hash,
        existing.id,
      );
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id);
      return { created: false, id: existing.id };
    }
    const result = db
      .prepare("INSERT INTO users (username, email, password_hash, role, person_id, display_name) VALUES (?, ?, ?, 'handler', NULL, ?)")
      .run(username, email, password_hash, name);
    return { created: true, id: Number(result.lastInsertRowid) };
  });

  return { ...run(), name, username, email, password };
}
