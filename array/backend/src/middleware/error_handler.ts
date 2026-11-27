import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/app_error.js';

export function not_found_handler(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'Route Not Found', 'not_found'));
}

export function error_handler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: { code: error.code, message: error.message, fields: error.fields } });
    return;
  }
  const status = (error as { status?: number })?.status;
  if (status === 400 || status === 413) {
    res.status(status).json({ error: { code: 'bad_request', message: 'The Request Could Not Be Read' } });
    return;
  }
  console.error('unhandled_error', error instanceof Error ? error.message : 'unknown');
  res.status(500).json({ error: { code: 'server_error', message: 'Something Went Wrong On The Server. Try Again' } });
}
