import type { z } from 'zod';
import { db } from '../../infrastructure/database/database_connection.js';
import { conflict, not_found, validation_error } from '../../core/errors/app_error.js';
import type { MovieStatus } from '../../shared/constants/domain_constants.js';
import type { movie_create_schema, movie_update_schema, movies_query_schema } from './movies_schema.js';

export interface MovieRow {
  id: number;
  title: string;
  genre: string | null;
  synopsis: string | null;
  main_location: string | null;
  status: MovieStatus;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}

const UPDATABLE_COLUMNS = [
  'title',
  'genre',
  'synopsis',
  'main_location',
  'status',
  'start_date',
  'end_date',
] as const;

const SELECT_WITH_COUNT = `
  SELECT m.*, (SELECT COUNT(*) FROM bookings b WHERE b.movie_id = m.id AND b.status != 'cancelled') AS booking_count
  FROM movies m`;

export function get_movie_row(id: number): MovieRow {
  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(id) as MovieRow | undefined;
  if (!row) throw not_found('This movie was not found.');
  return row;
}

function get_movie_view(id: number) {
  return db.prepare(`${SELECT_WITH_COUNT} WHERE m.id = ?`).get(id);
}

export function list_movies(query: z.infer<typeof movies_query_schema>) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (query.status) {
    where.push('m.status = ?');
    params.push(query.status);
  }
  if (query.q) {
    where.push("m.title LIKE ? ESCAPE '\\'");
    params.push(`%${query.q.replace(/[%_]/g, (char) => `\\${char}`)}%`);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (
    db.prepare(`SELECT COUNT(*) AS total FROM movies m ${clause}`).get(...params) as { total: number }
  ).total;
  const items = db
    .prepare(`${SELECT_WITH_COUNT} ${clause} ORDER BY m.start_date DESC, m.id DESC LIMIT ? OFFSET ?`)
    .all(...params, query.page_size, (query.page - 1) * query.page_size);
  return { items, total, page: query.page, page_size: query.page_size };
}

function assert_title_free(title: string, own_id?: number): void {
  const row = db.prepare('SELECT id FROM movies WHERE lower(title) = ?').get(title.toLowerCase()) as
    | { id: number }
    | undefined;
  if (row && row.id !== own_id) {
    throw conflict('A movie with this title already exists.', { title: 'This title already exists' });
  }
}

function assert_date_order(start_date: string, end_date: string): void {
  if (end_date < start_date) {
    throw validation_error('The end date is before the start date.', {
      end_date: 'Pick a date on or after the start date',
    });
  }
}

export function create_movie(input: z.infer<typeof movie_create_schema>) {
  assert_date_order(input.start_date, input.end_date);
  assert_title_free(input.title);
  const result = db
    .prepare(
      `INSERT INTO movies (title, genre, synopsis, main_location, status, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.title,
      input.genre ?? null,
      input.synopsis ?? null,
      input.main_location ?? null,
      input.status,
      input.start_date,
      input.end_date,
    );
  return get_movie_view(Number(result.lastInsertRowid));
}

export function update_movie(id: number, input: z.infer<typeof movie_update_schema>) {
  const existing = get_movie_row(id);
  const start_date = input.start_date ?? existing.start_date;
  const end_date = input.end_date ?? existing.end_date;
  assert_date_order(start_date, end_date);
  if (input.title !== undefined) assert_title_free(input.title, id);

  if (input.start_date !== undefined || input.end_date !== undefined) {
    const outside = db
      .prepare(
        `SELECT COUNT(*) AS total FROM bookings
         WHERE movie_id = ? AND status != 'cancelled' AND (booking_date < ? OR booking_date > ?)`,
      )
      .get(id, start_date, end_date) as { total: number };
    if (outside.total > 0) {
      throw conflict('Some bookings fall outside these dates. Move or cancel them first.', {
        start_date: 'Bookings fall outside these dates',
      });
    }
  }

  const sets: string[] = [];
  const params: (string | null)[] = [];
  for (const column of UPDATABLE_COLUMNS) {
    const value = input[column];
    if (value === undefined) continue;
    sets.push(`${column} = ?`);
    params.push(value as string | null);
  }
  if (sets.length) {
    sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
    db.prepare(`UPDATE movies SET ${sets.join(', ')} WHERE id = ?`).run(...params, id);
  }
  return get_movie_view(id);
}

export function delete_movie(id: number): void {
  get_movie_row(id);
  const has_bookings = db.prepare('SELECT 1 FROM bookings WHERE movie_id = ? LIMIT 1').get(id);
  if (has_bookings) throw conflict('This movie has bookings. Set the status to cancelled instead.');
  db.prepare('DELETE FROM movies WHERE id = ?').run(id);
}
