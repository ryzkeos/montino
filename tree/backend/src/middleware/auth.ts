import type { Statement } from "better-sqlite3";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { db } from "../db/connection.js";
import { SESSION_COOKIE } from "../config/env.js";
import type { SessionUser, UserRole } from "../types/index.js";
import { forbidden, unauthorized } from "../utils/errors.js";
import { hash_token } from "../utils/security.js";

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

let find_session_user: Statement<unknown[], SessionUser> | null = null;

function ensure_session_query(): Statement<unknown[], SessionUser> {
  if (!find_session_user) {
    find_session_user = db.prepare(
      `SELECT u.id, u.name, u.email, u.role
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = 1`
    ) as Statement<unknown[], SessionUser>;
  }
  return find_session_user;
}

export const load_session: RequestHandler = (req: Request, _res: Response, next: NextFunction) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (typeof token === "string" && token) {
    const user = ensure_session_query().get(hash_token(token), new Date().toISOString()) as SessionUser | undefined;
    if (user) req.user = user;
  }
  next();
};

export const require_auth: RequestHandler = (req, _res, next) => {
  if (!req.user) throw unauthorized();
  next();
};

export const require_role =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw unauthorized();
    if (!roles.includes(req.user.role)) throw forbidden();
    next();
  };

export const can_edit = require_role("admin", "writer");
export const admin_only = require_role("admin");
