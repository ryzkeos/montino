import { db } from '../../infrastructure/database/database_connection.js';
import type { AuthUser } from '../../core/middleware/authentication_middleware.js';
import { list_bookings } from '../bookings/bookings_service.js';

function count(sql: string, ...params: (string | number)[]): number {
  return (db.prepare(sql).get(...params) as { total: number }).total;
}

export function get_dashboard(user: AuthUser, today: string) {
  const upcoming = list_bookings(
    { page: 1, page_size: 8, from: today, order: 'asc' },
    user,
  );
  const base = { today, upcoming: upcoming.items };

  if (user.role === 'handler') {
    return {
      ...base,
      scope: 'handler' as const,
      stats: {
        actors: count("SELECT COUNT(*) AS total FROM people WHERE kind = 'actor' AND status = 'active'"),
        directors: count("SELECT COUNT(*) AS total FROM people WHERE kind = 'director' AND status = 'active'"),
        active_movies: count(
          "SELECT COUNT(*) AS total FROM movies WHERE status NOT IN ('wrapped', 'cancelled')",
        ),
        bookings_today: count(
          "SELECT COUNT(*) AS total FROM bookings WHERE booking_date = ? AND status != 'cancelled'",
          today,
        ),
        bookings_upcoming: count(
          "SELECT COUNT(*) AS total FROM bookings WHERE booking_date >= ? AND status != 'cancelled'",
          today,
        ),
        queue_actors: count("SELECT COUNT(*) AS total FROM queue_entries WHERE status = 'waiting' AND kind = 'actor'"),
        queue_directors: count(
          "SELECT COUNT(*) AS total FROM queue_entries WHERE status = 'waiting' AND kind = 'director'",
        ),
      },
    };
  }

  const own_id = user.person_id ?? 0;
  return {
    ...base,
    scope: 'member' as const,
    stats: {
      bookings_upcoming: count(
        "SELECT COUNT(*) AS total FROM bookings WHERE person_id = ? AND booking_date >= ? AND status != 'cancelled'",
        own_id,
        today,
      ),
      bookings_to_confirm: count(
        "SELECT COUNT(*) AS total FROM bookings WHERE person_id = ? AND booking_date >= ? AND status = 'scheduled'",
        own_id,
        today,
      ),
      in_queue: count(
        "SELECT COUNT(*) AS total FROM queue_entries WHERE person_id = ? AND status = 'waiting'",
        own_id,
      ),
    },
  };
}
