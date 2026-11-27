import { Router, type Response } from "express";
import { z } from "zod";
import { db } from "../db/connection.js";
import { env, SESSION_COOKIE } from "../config/env.js";
import { require_auth } from "../middleware/auth.js";
import { AppError, conflict, unauthorized } from "../utils/errors.js";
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
const profile_schema = z.object({ name: required_text("Name", 80) });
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

const public_user = (id: number) =>
  db.prepare("SELECT id, name, email, role, created_at FROM users WHERE id = ?").get(id);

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
  db.prepare("UPDATE users SET name = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(
    body.name, req.user!.id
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
