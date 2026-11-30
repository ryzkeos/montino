import type { z } from 'zod';
import { db } from '../../infrastructure/database/database_connection.js';
import type { AuthUser } from '../../core/middleware/authentication_middleware.js';
import { conflict, forbidden, not_found, validation_error } from '../../core/errors/app_error.js';
import { Queue } from '../../shared/data_structures/queue.js';
import type { PersonKind } from '../../shared/constants/domain_constants.js';
import { avatar_url_for_person } from '../../shared/utils/avatar_utils.js';
import { get_person_row } from '../people/people_service.js';
import { get_movie_row } from '../movies/movies_service.js';
import { get_booking_view, insert_booking, validate_booking } from '../bookings/bookings_service.js';
import type { assign_schema, enqueue_schema } from './queue_schema.js';

interface QueueRow {
  id: number;
  person_id: number;
  kind: PersonKind;
  movie_id: number | null;
  available_from: string;
  available_to: string;
  notes: string | null;
  status: string;
  queued_at: string;
  first_name: string;
  last_name: string;
  stage_name: string | null;
  city: string | null;
  genres: string | null;
  movie_title: string | null;
}

const QUEUE_SELECT = `
  SELECT q.*, p.first_name, p.last_name, p.stage_name, p.city, p.genres, m.title AS movie_title
  FROM queue_entries q
  JOIN people p ON p.id = q.person_id
  LEFT JOIN movies m ON m.id = q.movie_id`;

function load_waiting(kind: PersonKind): Queue<QueueRow> {
  const rows = db
    .prepare(`${QUEUE_SELECT} WHERE q.status = 'waiting' AND q.kind = ? ORDER BY q.id ASC`)
    .all(kind) as QueueRow[];
  const line = new Queue<QueueRow>();
  for (const row of rows) line.enqueue(row);
  return line;
}

function entry_view(row: QueueRow, position: number, total: number) {
  return {
    id: row.id,
    position,
    is_front: position === 1,
    is_rear: position === total,
    kind: row.kind,
    available_from: row.available_from,
    available_to: row.available_to,
    notes: row.notes,
    queued_at: row.queued_at,
    person: {
      id: row.person_id,
      full_name: `${row.first_name} ${row.last_name}`,
      stage_name: row.stage_name,
      city: row.city,
      genres: row.genres,
      avatar_url: avatar_url_for_person(row.person_id),
    },
    movie: row.movie_id ? { id: row.movie_id, title: row.movie_title ?? '' } : null,
  };
}

export function list_queue(kind?: PersonKind) {
  const kinds: PersonKind[] = kind ? [kind] : ['actor', 'director'];
  const lanes: Record<string, ReturnType<typeof entry_view>[]> = { actor: [], director: [] };
  for (const current of kinds) {
    const items = load_waiting(current).to_array();
    lanes[current] = items.map((row, index) => entry_view(row, index + 1, items.length));
  }
  return { actor: lanes.actor, director: lanes.director };
}

function get_entry_row(id: number): QueueRow {
  const row = db.prepare(`${QUEUE_SELECT} WHERE q.id = ?`).get(id) as QueueRow | undefined;
  if (!row) throw not_found('This queue entry was not found.');
  return row;
}

function view_of(id: number) {
  const row = get_entry_row(id);
  const items = load_waiting(row.kind).to_array();
  const index = items.findIndex((item) => item.id === id);
  return entry_view(row, index === -1 ? 0 : index + 1, items.length);
}

export function enqueue(input: z.infer<typeof enqueue_schema>, user: AuthUser) {
  let person_id = input.person_id;
  if (user.role !== 'handler') {
    if (!user.person_id) throw forbidden();
    person_id = user.person_id;
  }
  if (!person_id) throw validation_error('Pick a person.', { person_id: 'Pick a person' });

  const person = get_person_row(person_id);
  if (person.status !== 'active') {
    throw conflict('This person is inactive and cannot join the queue.', { person_id: 'This person is inactive' });
  }
  if (input.available_to < input.available_from) {
    throw validation_error('The end date is before the start date.', {
      available_to: 'Pick a date on or after the first day',
    });
  }
  if (input.movie_id) {
    const movie = get_movie_row(input.movie_id);
    if (['wrapped', 'cancelled'].includes(movie.status)) {
      throw conflict('This movie is closed.', { movie_id: 'This movie is closed' });
    }
  }
  const waiting = db
    .prepare("SELECT 1 FROM queue_entries WHERE person_id = ? AND status = 'waiting'")
    .get(person_id);
  if (waiting) {
    throw conflict('This person is already in the queue. Leave the queue first to change the dates.', {
      person_id: 'Already in the queue',
    });
  }
  const result = db
    .prepare(
      `INSERT INTO queue_entries (person_id, kind, movie_id, available_from, available_to, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(person_id, person.kind, input.movie_id ?? null, input.available_from, input.available_to, input.notes ?? null);
  return view_of(Number(result.lastInsertRowid));
}

export function leave_queue(id: number, user: AuthUser): void {
  const row = get_entry_row(id);
  if (user.role !== 'handler' && row.person_id !== user.person_id) throw forbidden();
  if (row.status !== 'waiting') throw conflict('This entry is no longer waiting.');
  db.prepare("UPDATE queue_entries SET status = 'removed' WHERE id = ?").run(id);
}

export function assign_next(input: z.infer<typeof assign_schema>, user: AuthUser) {
  const movie = get_movie_row(input.movie_id);
  if (['wrapped', 'cancelled'].includes(movie.status)) {
    throw conflict('This movie is closed and cannot take new bookings.', { movie_id: 'This movie is closed' });
  }
  if (input.booking_date < movie.start_date || input.booking_date > movie.end_date) {
    throw validation_error('The date is outside the movie schedule.', {
      booking_date: `Pick a date from ${movie.start_date} to ${movie.end_date}`,
    });
  }

  const line = load_waiting(input.kind);
  if (line.is_empty()) throw not_found(`The ${input.kind} queue is empty.`);

  const can_take = (entry: QueueRow): boolean => {
    if (entry.available_from > input.booking_date || entry.available_to < input.booking_date) return false;
    if (entry.movie_id !== null && entry.movie_id !== input.movie_id) return false;
    try {
      validate_booking(
        {
          person_id: entry.person_id,
          movie_id: input.movie_id,
          role_name: input.role_name,
          booking_date: input.booking_date,
          start_time: input.start_time,
          end_time: input.end_time,
          place: input.place,
          address: input.address,
          status: 'scheduled',
          notes: input.notes,
        },
        { check_entities: true },
      );
      return true;
    } catch (error) {
      if (error instanceof Error && 'status' in error && (error as { code?: string }).code === 'validation_error') {
        throw error;
      }
      return false;
    }
  };

  const chosen = line.dequeue_first_match(can_take);
  if (!chosen) {
    throw not_found(`No ${input.kind} in the queue is free for this date and time.`);
  }

  const run = db.transaction(() => {
    const booking_id = insert_booking(
      {
        person_id: chosen.person_id,
        movie_id: input.movie_id,
        role_name: input.role_name,
        booking_date: input.booking_date,
        start_time: input.start_time,
        end_time: input.end_time,
        place: input.place,
        address: input.address,
        status: 'scheduled',
        notes: input.notes,
      },
      user.id,
    );
    db.prepare("UPDATE queue_entries SET status = 'assigned', booking_id = ? WHERE id = ?").run(
      booking_id,
      chosen.id,
    );
    return booking_id;
  });
  const booking_id = run();
  return { booking: get_booking_view(booking_id), queue: list_queue(input.kind) };
}
