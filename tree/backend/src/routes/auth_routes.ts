import { Router, type Response } from "express";
import { z } from "zod";
import { db } from "../db/connection.js";
import { env, SESSION_COOKIE } from "../config/env.js";
import { require_auth } from "../middleware/auth.js";
import { AppError, conflict, unauthorized } from "../utils/errors.js";
import { to_user_view, USER_COLUMNS, type UserRow } from "../utils/user_view.js";
import { hash_password, hash_token, new_session_token, verify_password } from "../utils/security.js";
import { parse_body, password_rule, required_text } from "../utils/validation.js";

export const auth_router = Router();

const email_rule = z
  .string({ error: "Email is required." })
  .trim()
  .toLowerCase()
  .email("Enter a valid email.")
  .max(160, "Email must be 160 characters or less.");

const signup_schema = z.object({
  name: required_text("Name", 80),
  email: email_rule,
  password: password_rule,
});
const login_schema = z.object({ email: email_rule, password: z.string().min(1, "Password is required.") });
const profile_schema = z.object({
  name: required_text("Name", 80),
  email: email_rule,
  current_password: z.string().optional(),
});
const password_schema = z.object({
  current_password: z.string().min(1, "Current password is required."),
  new_password: password_rule,
});

const attempts = new Map<string, { count: number; reset_at: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const check_attempts = (key: string): void => {
  const entry = attempts.get(key);
  if (entry && entry.reset_at > Date.now() && entry.count >= MAX_ATTEMPTS) {
    throw new AppError(429, "too_many_attempts", "Too many failed logins. Wait 15 minutes and try again.");
  }
};
const record_failure = (key: string): void => {
  const entry = attempts.get(key);
  if (!entry || entry.reset_at <= Date.now()) attempts.set(key, { count: 1, reset_at: Date.now() + WINDOW_MS });
  else entry.count += 1;
};

const start_session = (res: Response, secure: boolean, user_id: number): void => {
  const token = new_session_token();
  const expires = new Date(Date.now() + env.SESSION_DAYS * 86400000);
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(new Date().toISOString());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hash_token(token), user_id, expires.toISOString()
  );
  res.cookie(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure, expires, path: "/" });
};

const public_user = (id: number) => {
  const row = db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`).get(id) as UserRow;
  return to_user_view(row);
};

const MAX_AVATAR_BYTES = 150_000;
const avatar_schema = z.object({ image: z.string({ error: "Choose an image." }).max(250_000, "Image is too large.") });

const detect_mime = (bytes: Buffer): string | null => {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length > 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
};

auth_router.post("/signup", (req, res) => {
  const body = parse_body(signup_schema, req.body);
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(body.email);
  if (exists) throw conflict("This email is already registered.", { email: "This email is already registered." });
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'viewer')")
    .run(body.name, body.email, hash_password(body.password));
  const id = Number(result.lastInsertRowid);
  start_session(res, req.secure, id);
  res.status(201).json({ user: public_user(id) });
});

auth_router.post("/login", (req, res) => {
  const body = parse_body(login_schema, req.body);
  const key = `${req.ip}|${body.email}`;
  check_attempts(key);
  const row = db
    .prepare("SELECT id, password_hash, is_active FROM users WHERE email = ?")
    .get(body.email) as { id: number; password_hash: string; is_active: number } | undefined;
  const valid = row ? verify_password(body.password, row.password_hash) : false;
  if (!row || !valid) {
    record_failure(key);
    throw new AppError(401, "invalid_credentials", "Email or password is wrong. Check both and try again.");
  }
  if (!row.is_active) throw new AppError(403, "account_disabled", "This account is disabled. Ask an admin to enable it.");
  attempts.delete(key);
  start_session(res, req.secure, row.id);
  res.json({ user: public_user(row.id) });
});

auth_router.post("/logout", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string" && token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hash_token(token));
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

auth_router.get("/me", (req, res) => {
  if (!req.user) throw unauthorized();
  res.json({ user: public_user(req.user.id) });
});

auth_router.put("/me", require_auth, (req, res) => {
  const body = parse_body(profile_schema, req.body);
  const current = db.prepare("SELECT email, password_hash FROM users WHERE id = ?").get(req.user!.id) as { email: string; password_hash: string };
  const email_changed = body.email !== current.email;
  if (email_changed) {
    if (!body.current_password) {
      throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", { current_password: "Enter your password to change your email." });
    }
    if (!verify_password(body.current_password, current.password_hash)) {
      throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", { current_password: "Current password is wrong." });
    }
    if (db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").get(body.email, req.user!.id)) {
      throw conflict("This email is already registered.", { email: "This email is already registered." });
    }
  }
  db.prepare("UPDATE users SET name = ?, email = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(
    body.name, body.email, req.user!.id
  );
  res.json({ user: public_user(req.user!.id) });
});

auth_router.put("/password", require_auth, (req, res) => {
  const body = parse_body(password_schema, req.body);
  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(req.user!.id) as { password_hash: string };
  if (!verify_password(body.current_password, row.password_hash)) {
    throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", {
      current_password: "Current password is wrong.",
    });
  }
  db.prepare("UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(
    hash_password(body.new_password), req.user!.id
  );
  const token = req.cookies?.[SESSION_COOKIE];
  db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").run(
    req.user!.id, typeof token === "string" ? hash_token(token) : ""
  );
  res.json({ ok: true });
});

auth_router.put("/avatar", require_auth, (req, res) => {
  const body = parse_body(avatar_schema, req.body);
  const match = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+=*)$/.exec(body.image);
  const fail = (message: string) => new AppError(400, "validation_error", message, { image: message });
  if (!match) throw fail("Use a JPG, PNG, or WebP image.");
  const bytes = Buffer.from(match[1], "base64");
  if (bytes.length > MAX_AVATAR_BYTES) throw fail("Image is too large. Use one under 150 KB.");
  const mime = detect_mime(bytes);
  if (!mime) throw fail("This file is not a valid image.");
  db.prepare(
    "UPDATE users SET avatar = ?, avatar_mime = ?, avatar_updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?"
  ).run(bytes, mime, req.user!.id);
  res.json({ user: public_user(req.user!.id) });
});

auth_router.delete("/avatar", require_auth, (req, res) => {
  db.prepare("UPDATE users SET avatar = NULL, avatar_mime = NULL, avatar_updated_at = NULL WHERE id = ?").run(req.user!.id);
  res.json({ user: public_user(req.user!.id) });
});

auth_router.get("/avatar/:id", require_auth, (req, res) => {
  const id = Number(req.params.id);
  const row = Number.isInteger(id)
    ? (db.prepare("SELECT avatar, avatar_mime FROM users WHERE id = ?").get(id) as { avatar: Buffer | null; avatar_mime: string | null } | undefined)
    : undefined;
  if (!row?.avatar || !row.avatar_mime) throw new AppError(404, "not_found", "No photo for this user.");
  res.set({ "Content-Type": row.avatar_mime, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" });
  res.send(row.avatar);
});
