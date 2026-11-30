import type { z } from 'zod';
import { db } from '../../infrastructure/database/database_connection.js';
import type { AuthUser } from '../../core/middleware/authentication_middleware.js';
import { conflict, forbidden, not_found } from '../../core/errors/app_error.js';
import type { PersonKind, PersonStatus } from '../../shared/constants/domain_constants.js';
import { avatar_url_for_person } from '../../shared/utils/avatar_utils.js';
import type { people_query_schema, person_create_schema, person_update_schema } from './people_schema.js';

export interface PersonRow {
  id: number;
  kind: PersonKind;
  first_name: string;
  last_name: string;
  stage_name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  genres: string | null;
  languages: string | null;
  experience_years: number;
  daily_rate_minor: number | null;
  bio: string | null;
  status: PersonStatus;
  created_at: string;
  updated_at: string;
}

const UPDATABLE_COLUMNS = [
  'first_name',
  'last_name',
  'stage_name',
  'email',
  'phone',
  'city',
  'genres',
  'languages',
  'experience_years',
  'daily_rate_minor',
  'bio',
  'status',
] as const;

export function person_view(row: PersonRow, viewer: AuthUser) {
  const base = {
    id: row.id,
    kind: row.kind,
    first_name: row.first_name,
    last_name: row.last_name,
    full_name: `${row.first_name} ${row.last_name}`,
    stage_name: row.stage_name,
    city: row.city,
    genres: row.genres,
    languages: row.languages,
    experience_years: row.experience_years,
    bio: row.bio,
    status: row.status,
    avatar_url: avatar_url_for_person(row.id),
  };
  if (viewer.role === 'handler' || viewer.person_id === row.id) {
    return {
      ...base,
      email: row.email,
      phone: row.phone,
      daily_rate_minor: row.daily_rate_minor,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
  return base;
}

export function get_person_row(id: number): PersonRow {
  const row = db.prepare('SELECT * FROM people WHERE id = ?').get(id) as PersonRow | undefined;
  if (!row) throw not_found('This person was not found.');
  return row;
}

export function list_people(query: z.infer<typeof people_query_schema>, viewer: AuthUser) {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (query.kind) {
    where.push('kind = ?');
    params.push(query.kind);
  }
  const status = viewer.role === 'handler' ? query.status : 'active';
  if (status) {
    where.push('status = ?');
    params.push(status);
  }
  if (query.q) {
    const like = `%${query.q.replace(/[%_]/g, (char) => `\\${char}`)}%`;
    where.push(
      "(first_name LIKE ? ESCAPE '\\' OR last_name LIKE ? ESCAPE '\\' OR IFNULL(stage_name, '') LIKE ? ESCAPE '\\')",
    );
    params.push(like, like, like);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (
    db.prepare(`SELECT COUNT(*) AS total FROM people ${clause}`).get(...params) as { total: number }
  ).total;
  const rows = db
    .prepare(
      `SELECT * FROM people ${clause} ORDER BY last_name COLLATE NOCASE, first_name COLLATE NOCASE LIMIT ? OFFSET ?`,
    )
    .all(...params, query.page_size, (query.page - 1) * query.page_size) as PersonRow[];
  return {
    items: rows.map((row) => person_view(row, viewer)),
    total,
    page: query.page,
    page_size: query.page_size,
  };
}

function assert_email_free(email: string | null | undefined, own_id?: number): void {
  if (!email) return;
  const row = db
    .prepare('SELECT id FROM people WHERE lower(email) = ?')
    .get(email.toLowerCase()) as { id: number } | undefined;
  if (row && row.id !== own_id) {
    throw conflict('This email is already used.', { email: 'This email is already used' });
  }
}

export function create_person(input: z.infer<typeof person_create_schema>, viewer: AuthUser) {
  assert_email_free(input.email);
  const result = db
    .prepare(
      `INSERT INTO people (kind, first_name, last_name, stage_name, email, phone, city, genres, languages,
        experience_years, daily_rate_minor, bio, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.kind,
      input.first_name,
      input.last_name,
      input.stage_name ?? null,
      input.email ?? null,
      input.phone ?? null,
      input.city ?? null,
      input.genres ?? null,
      input.languages ?? null,
      input.experience_years,
      input.daily_rate_minor ?? null,
      input.bio ?? null,
      input.status,
    );
  return person_view(get_person_row(Number(result.lastInsertRowid)), viewer);
}

export function update_person(id: number, input: z.infer<typeof person_update_schema>, viewer: AuthUser) {
  const existing = get_person_row(id);
  const is_owner = viewer.person_id === id;
  if (viewer.role !== 'handler' && !is_owner) throw forbidden();
  if (viewer.role !== 'handler' && input.status !== undefined) {
    throw forbidden('Only the handler can change the status.');
  }
  if (input.email !== undefined) assert_email_free(input.email, id);

  const sets: string[] = [];
  const params: (string | number | null)[] = [];
  for (const column of UPDATABLE_COLUMNS) {
    const value = input[column];
    if (value === undefined) continue;
    sets.push(`${column} = ?`);
    params.push(value as string | number | null);
  }
  if (sets.length) {
    sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')");
    const save = db.transaction(() => {
      db.prepare(`UPDATE people SET ${sets.join(', ')} WHERE id = ?`).run(...params, id);
      if (input.status === 'inactive') {
        db.prepare("UPDATE queue_entries SET status = 'removed' WHERE person_id = ? AND status = 'waiting'").run(id);
      }
    });
    save();
  }
  return person_view(get_person_row(existing.id), viewer);
}

export function delete_person(id: number): void {
  get_person_row(id);
  const has_bookings = db.prepare('SELECT 1 FROM bookings WHERE person_id = ? LIMIT 1').get(id);
  if (has_bookings) {
    throw conflict('This person has bookings. Set the status to inactive instead.');
  }
  const has_login = db.prepare('SELECT 1 FROM users WHERE person_id = ? LIMIT 1').get(id);
  if (has_login) {
    throw conflict('This person has a login. Set the status to inactive instead.');
  }
  db.prepare('DELETE FROM people WHERE id = ?').run(id);
}
