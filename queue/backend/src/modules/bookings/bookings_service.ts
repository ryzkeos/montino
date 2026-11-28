import type { z } from 'zod';
import { db } from '../../infrastructure/database/database_connection.js';
import type { AuthUser } from '../../core/middleware/authentication_middleware.js';
import { conflict, forbidden, not_found, validation_error } from '../../core/errors/app_error.js';
import { CLOSED_MOVIE_STATUSES, type BookingStatus } from '../../shared/constants/domain_constants.js';
import { time_to_minutes } from '../../shared/utils/date_utils.js';
import type { PersonRow } from '../people/people_service.js';
import type { MovieRow } from '../movies/movies_service.js';
import type {
  booking_create_schema,
  booking_update_schema,
  bookings_query_schema,
} from './bookings_schema.js';

export interface BookingRow {
  id: number;
  person_id: number;
  movie_id: number;
  role_name: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  place: string;
  address: string | null;
  status: BookingStatus;
  notes: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface BookingFields {
  person_id: number;
  movie_id: number;
  role_name?: string | null;
  booking_date: string;
  start_time: string;
  end_time: string;
  place: string;
  address?: string | null;
  status: BookingStatus;
  notes?: string | null;
}

const UPDATABLE_COLUMNS = [
  'person_id',
  'movie_id',
  'role_name',
  'booking_date',
  'start_time',
  'end_time',
  'place',
  'address',
  'status',
  'notes',
] as const;

const VIEW_SELECT = `
  SELECT b.*, p.first_name, p.last_name, p.kind AS person_kind, m.title AS movie_title
  FROM bookings b
  JOIN people p ON p.id = b.person_id
  JOIN movies m ON m.id = b.movie_id`;

interface ViewRow extends BookingRow {
  first_name: string;
  last_name: string;
  person_kind: string;
  movie_title: string;
}

export function booking_view(row: ViewRow) {
  const { first_name, last_name, person_kind, movie_title, created_by: _created_by, ...booking } = row;
  return {
    ...booking,
    person: { id: row.person_id, full_name: `${first_name} ${last_name}`, kind: person_kind },
    movie: { id: row.movie_id, title: movie_title },
  };
}

export function get_booking_row(id: number): BookingRow {
  const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRow | undefined;
  if (!row) throw not_found('This booking was not found.');
  return row;
}

export function get_booking_view(id: number) {
  const row = db.prepare(`${VIEW_SELECT} WHERE b.id = ?`).get(id) as ViewRow | undefined;
  if (!row) throw not_found('This booking was not found.');
  return booking_view(row);
}

export function validate_booking(
  data: BookingFields,
  options: { check_entities: boolean; ignore_id?: number },
): string {
  const person = db.prepare('SELECT * FROM people WHERE id = ?').get(data.person_id) as PersonRow | undefined;
  if (!person) throw validation_error('This person was not found.', { person_id: 'Pick a person' });
  const movie = db.prepare('SELECT * FROM movies WHERE id = ?').get(data.movie_id) as MovieRow | undefined;
  if (!movie) throw validation_error('This movie was not found.', { movie_id: 'Pick a movie' });

  if (options.check_entities) {
    if (person.status !== 'active') {
      throw conflict('This person is inactive and cannot be booked.', { person_id: 'This person is inactive' });
    }
    if (CLOSED_MOVIE_STATUSES.includes(movie.status)) {
      throw conflict('This movie is closed and cannot take new bookings.', {
        movie_id: 'This movie is closed',
      });
    }
  }

  if (data.booking_date < movie.start_date || data.booking_date > movie.end_date) {
    throw validation_error('The date is outside the movie schedule.', {
      booking_date: `Pick a date from ${movie.start_date} to ${movie.end_date}`,
    });
  }

  if (time_to_minutes(data.end_time) <= time_to_minutes(data.start_time)) {
    throw validation_error('The end time must be after the start time.', {
      end_time: 'Pick a time after the start time',
    });
  }

  const role_name = data.role_name?.trim() || (person.kind === 'director' ? 'Director' : '');
  if (!role_name) throw validation_error('Role is required for an actor.', { role_name: 'Role is required' });

  if (data.status !== 'cancelled') {
    const clash = db
      .prepare(
        `SELECT b.start_time, b.end_time, m.title FROM bookings b JOIN movies m ON m.id = b.movie_id
         WHERE b.person_id = ? AND b.booking_date = ? AND b.status != 'cancelled' AND b.id != ?
           AND b.start_time < ? AND ? < b.end_time LIMIT 1`,
      )
      .get(data.person_id, data.booking_date, options.ignore_id ?? 0, data.end_time, data.start_time) as
      | { start_time: string; end_time: string; title: string }
      | undefined;
    if (clash) {
      throw conflict(
        `This person is already booked on ${clash.title} from ${clash.start_time} to ${clash.end_time}.`,
        { start_time: 'Overlaps another booking' },
        'booking_conflict',
      );
    }
  }
  return role_name;
}

export function insert_booking(data: BookingFields, user_id: number): number {
  const role_name = validate_booking(data, { check_entities: true });
  const result = db
    .prepare(
      `INSERT INTO bookings (person_id, movie_id, role_name, booking_date, start_time, end_time, place,
        address, status, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.person_id,
      data.movie_id,
      role_name,
      data.booking_date,
      data.start_time,
      data.end_time,
      data.place,
      data.address ?? null,
      data.status,
      data.notes ?? null,
      user_id,
    );
  return Number(result.lastInsertRowid);
}

export function create_booking(input: z.infer<typeof booking_create_schema>, user: AuthUser) {
  return get_booking_view(insert_booking(input, user.id));
}

export function list_bookings(query: z.infer<typeof bookings_query_schema>, viewer: AuthUser) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  let person_id = query.person_id;
  if (viewer.role !== 'handler') {
    if (!viewer.person_id) return { items: [], total: 0, page: query.page, page_size: query.page_size };
    person_id = viewer.person_id;
  }
  const filters: [string, string | number | undefined][] = [
    ['b.person_id = ?', person_id],
    ['b.movie_id = ?', query.movie_id],
    ['b.status = ?', query.status],
    ['b.booking_date >= ?', query.from],
    ['b.booking_date <= ?', query.to],
  ];
  for (const [clause, value] of filters) {
    if (value === undefined) continue;
    where.push(clause);
    params.push(value);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (
    db.prepare(`SELECT COUNT(*) AS total FROM bookings b ${clause}`).get(...params) as { total: number }
  ).total;
  const direction = query.order === 'desc' ? 'DESC' : 'ASC';
  const rows = db
    .prepare(
      `${VIEW_SELECT} ${clause} ORDER BY b.booking_date ${direction}, b.start_time ${direction}, b.id ${direction} LIMIT ? OFFSET ?`,
    )
    .all(...params, query.page_size, (query.page - 1) * query.page_size) as ViewRow[];
  return { items: rows.map(booking_view), total, page: query.page, page_size: query.page_size };
}

export function read_booking(id: number, viewer: AuthUser) {
  const row = get_booking_row(id);
  if (viewer.role !== 'handler' && row.person_id !== viewer.person_id) throw forbidden();
  return get_booking_view(id);
}

export function update_booking(id: number, input: z.infer<typeof booking_update_schema>, viewer: AuthUser) {
  const existing = get_booking_row(id);

  if (viewer.role !== 'handler') {
    const keys = Object.keys(input).filter((key) => (input as Record<string, unknown>)[key] !== undefined);
    const only_confirm =
      keys.length === 1 && keys[0] === 'status' && input.status === 'confirmed' && existing.status === 'scheduled';
    if (existing.person_id !== viewer.person_id || !only_confirm) {
      throw forbidden('You can only confirm your own scheduled bookings.');
    }
    db.prepare(
      "UPDATE bookings SET status = 'confirmed', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
    ).run(id);
    return get_booking_view(id);
  }

  const merged: BookingFields = {
    person_id: input.person_id ?? existing.person_id,
    movie_id: input.movie_id ?? existing.movie_id,
    role_name: input.role_name === undefined ? existing.role_name : input.role_name,
    booking_date: input.booking_date ?? existing.booking_date,
    start_time: input.start_time ?? existing.start_time,
    end_time: input.end_time ?? existing.end_time,
    place: input.place ?? existing.place,
    address: input.address === undefined ? existing.address : input.address,
    status: input.status ?? existing.status,
    notes: input.notes === undefined ? existing.notes : input.notes,
  };
  const entities_changed = merged.person_id !== existing.person_id || merged.movie_id !== existing.movie_id;
  const role_name = validate_booking(merged, { check_entities: entities_changed, ignore_id: id });

  const sets: string[] = [];
  const params: (string | number | null)[] = [];
  for (const column of UPDATABLE_COLUMNS) {
    if (input[column] === undefined) continue;
    sets.push(`${column} = ?`);
    params.push(column === 'role_name' ? role_name : (input[column] as string | number | null));
  }
  if (sets.length) {
    sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
    db.prepare(`UPDATE bookings SET ${sets.join(', ')} WHERE id = ?`).run(...params, id);
  }
  return get_booking_view(id);
}

export function delete_booking(id: number): void {
  get_booking_row(id);
  db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
}
