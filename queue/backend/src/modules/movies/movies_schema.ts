import { z } from 'zod';
import { MOVIE_STATUSES } from '../../shared/constants/domain_constants.js';
import {
  date_string,
  optional_text,
  pagination_schema,
  required_text,
} from '../../shared/validators/common_schema.js';

export const movie_create_schema = z.object({
  title: required_text('Title', 120),
  genre: optional_text(60),
  synopsis: optional_text(500),
  main_location: optional_text(120),
  status: z.enum(MOVIE_STATUSES).default('planning'),
  start_date: date_string,
  end_date: date_string,
});

export const movie_update_schema = movie_create_schema.partial();

export const movies_query_schema = pagination_schema.extend({
  status: z.enum(MOVIE_STATUSES).optional(),
  q: z.string().trim().max(80).optional(),
});
