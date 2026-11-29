import { z } from 'zod';
import { AppError } from './app_error.js';

export const username_rule = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Use At Least 3 Characters')
  .max(32, 'Use 32 Characters Or Fewer')
  .regex(/^[a-z0-9_.]+$/, 'Use Letters, Numbers, Dot Or Underscore');

export const optional_email = z
  .string()
  .trim()
  .toLowerCase()
  .max(120, 'Use 120 Characters Or Fewer')
  .refine((value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value), 'Enter A Valid Email')
  .default('');

export function parse_input<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!fields[key]) fields[key] = issue.message;
  }
  throw new AppError(400, 'Some Fields Need Attention', 'validation_failed', fields);
}

export function parse_id(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, 'Invalid Id', 'invalid_id');
  return id;
}

export function parse_page(query: Record<string, unknown>): { page: number; page_size: number; offset: number } {
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const page_size = Math.min(100, Math.max(1, Math.floor(Number(query.page_size)) || 20));
  return { page, page_size, offset: (page - 1) * page_size };
}
