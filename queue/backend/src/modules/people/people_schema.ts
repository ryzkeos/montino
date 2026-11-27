import { z } from 'zod';
import { PERSON_KINDS, PERSON_STATUSES } from '../../shared/constants/domain_constants.js';
import {
  optional_email,
  optional_phone,
  optional_text,
  pagination_schema,
  required_text,
} from '../../shared/validators/common_schema.js';

export const person_create_schema = z.object({
  kind: z.enum(PERSON_KINDS, { errorMap: () => ({ message: 'Pick actor or director' }) }),
  first_name: required_text('First name', 60),
  last_name: required_text('Last name', 60),
  stage_name: optional_text(60),
  email: optional_email,
  phone: optional_phone,
  city: optional_text(80),
  genres: optional_text(120),
  languages: optional_text(120),
  experience_years: z
    .number({ invalid_type_error: 'Use a whole number' })
    .int('Use a whole number')
    .min(0, 'Use 0 or more')
    .max(80, 'Use 80 or less')
    .default(0),
  daily_rate_minor: z.preprocess(
    (value) => (value === '' ? null : value),
    z
      .number({ invalid_type_error: 'Use a valid amount' })
      .int('Use a valid amount')
      .min(0, 'Use 0 or more')
      .max(100_000_000, 'Use a smaller amount')
      .nullable()
      .optional(),
  ),
  bio: optional_text(500),
  status: z.enum(PERSON_STATUSES).default('active'),
});

export const person_update_schema = person_create_schema.omit({ kind: true }).partial();

export const people_query_schema = pagination_schema.extend({
  kind: z.enum(PERSON_KINDS).optional(),
  status: z.enum(PERSON_STATUSES).optional(),
  q: z.string().trim().max(80).optional(),
});
