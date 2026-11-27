import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE_NAME } from '../config/env.js';
import { AppError } from '../shared/app_error.js';
import { find_session_user } from '../services/session_service.js';
import type { Role, UserRow } from '../types/index.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: UserRow;
    session_token?: string;
  }
}

export function require_auth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof token !== 'string' || token === '') return next(new AppError(401, 'Log In To Continue', 'unauthenticated'));
  const user = find_session_user(token);
  if (!user || !user.is_active) return next(new AppError(401, 'Your Session Has Ended. Log In Again', 'unauthenticated'));
  req.user = user;
  req.session_token = token;
  next();
}

export function require_role(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'You Do Not Have Access To This Action', 'forbidden'));
    }
    next();
  };
}
