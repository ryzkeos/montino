import { Router } from "express";
import { z } from "zod";
import { db } from "../db/connection.js";
import { admin_only } from "../middleware/auth.js";
import { USER_ROLES } from "../types/index.js";
import { AppError, not_found } from "../utils/errors.js";
import { to_user_view, USER_COLUMNS, type UserRow } from "../utils/user_view.js";
import { id_param, parse_body } from "../utils/validation.js";

export const user_router = Router();
user_router.use(admin_only);

const update_schema = z.object({
  role: z.enum(USER_ROLES, { message: "Pick a valid role." }),
  is_active: z.boolean({ error: "Status is required." }),
});

user_router.get("/", (_req, res) => {
  const rows = db.prepare(`SELECT ${USER_COLUMNS} FROM users ORDER BY created_at DESC, id DESC`).all() as UserRow[];
  res.json({ users: rows.map(to_user_view) });
});

user_router.put("/:id", (req, res) => {
  const id = id_param(req.params.id);
  const body = parse_body(update_schema, req.body);
  const target = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
  if (!target) throw not_found("User");
  if (id === req.user!.id) throw new AppError(400, "self_change", "You cannot change your own role or status.");
  db.prepare("UPDATE users SET role = ?, is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(
    body.role, body.is_active ? 1 : 0, id
  );
  if (!body.is_active) db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
  res.json({ user: to_user_view(db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`).get(id) as UserRow) });
});
