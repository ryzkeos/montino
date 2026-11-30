import { z } from 'zod';
import { required_text } from '../../shared/validators/common_schema.js';

export const signup_schema = z.object({
  username: z
    .string({ required_error: 'Username is required' })
    .trim()
    .toLowerCase()
    .min(3, 'Use at least 3 characters')
    .max(30, 'Use 30 characters or fewer')
    .regex(/^[a-z0-9_]+$/, 'Use letters, numbers, and underscores only'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Use a valid email')
    .max(120, 'Use 120 characters or fewer'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Use at least 8 characters')
    .max(72, 'Use 72 characters or fewer')
    .regex(/[A-Za-z]/, 'Add at least one letter')
    .regex(/\d/, 'Add at least one number'),
  first_name: required_text('First name', 60),
  last_name: required_text('Last name', 60),
  kind: z.enum(['actor', 'director'], {
    errorMap: () => ({ message: 'Pick actor or director' }),
  }),
});

export const login_schema = z.object({
  username: z.string({ required_error: 'Username is required' }).trim().toLowerCase().min(1, 'Username is required'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

const password_rules = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Add at least one letter')
  .regex(/\d/, 'Add at least one number');

export const account_schema = z.object({
  username: signup_schema.shape.username,
  email: signup_schema.shape.email,
});

export const password_change_schema = z.object({
  current_password: z.string({ required_error: 'Current password is required' }).min(1, 'Current password is required'),
  new_password: password_rules,
});

export const avatar_schema = z.object({
  image: z.string({ required_error: 'Pick a photo' }).min(1, 'Pick a photo').max(700_000, 'This photo is too large'),
});
