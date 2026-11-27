import { z } from 'zod';
import { PERSON_KINDS } from '../../shared/constants/domain_constants.js';
import { booking_fields } from '../bookings/bookings_schema.js';
import { date_string, id_number, optional_text } from '../../shared/validators/common_schema.js';

export const enqueue_schema = z.object({
  person_id: id_number('a person').optional(),
  movie_id: z.preprocess((value) => (value === '' ? null : value), id_number('a movie').nullable().optional()),
  available_from: date_string,
  available_to: date_string,
  notes: optional_text(300),
});

export const queue_query_schema = z.object({
  kind: z.enum(PERSON_KINDS).optional(),
});

export const assign_schema = z.object({
  kind: z.enum(PERSON_KINDS, { errorMap: () => ({ message: 'Pick actor or director' }) }),
  movie_id: booking_fields.movie_id,
  role_name: booking_fields.role_name,
  booking_date: booking_fields.booking_date,
  start_time: booking_fields.start_time,
  end_time: booking_fields.end_time,
  place: booking_fields.place,
  address: booking_fields.address,
  notes: booking_fields.notes,
});
