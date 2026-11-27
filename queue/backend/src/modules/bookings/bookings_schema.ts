import { z } from 'zod';
import { BOOKING_STATUSES } from '../../shared/constants/domain_constants.js';
import {
  date_string,
  id_number,
  optional_text,
  pagination_schema,
  required_text,
  time_string,
} from '../../shared/validators/common_schema.js';

export const booking_fields = {
  person_id: id_number('a person'),
  movie_id: id_number('a movie'),
  role_name: optional_text(80),
  booking_date: date_string,
  start_time: time_string,
  end_time: time_string,
  place: required_text('Place', 120),
  address: optional_text(200),
  notes: optional_text(300),
};

export const booking_create_schema = z.object({
  ...booking_fields,
  status: z.enum(BOOKING_STATUSES).default('scheduled'),
});

export const booking_update_schema = booking_create_schema.partial();

const optional_id = z.coerce.number().int().positive().optional();

export const bookings_query_schema = pagination_schema.extend({
  person_id: optional_id,
  movie_id: optional_id,
  status: z.enum(BOOKING_STATUSES).optional(),
  from: date_string.optional(),
  to: date_string.optional(),
  order: z.enum(['asc', 'desc']).default('asc'),
});
