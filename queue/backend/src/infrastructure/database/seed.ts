import { db } from './database_connection.js';

function add_days(base: Date, days: number): string {
  const copy = new Date(base);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy.toISOString().slice(0, 10);
}

const already_seeded = db.prepare('SELECT 1 FROM movies LIMIT 1').get();
if (already_seeded) {
  console.log('demo data already exists, nothing to do');
  process.exit(0);
}

const today = new Date();
const insert_person = db.prepare(
  `INSERT INTO people (kind, first_name, last_name, stage_name, email, phone, city, genres, languages,
    experience_years, daily_rate_minor, bio, status)
   VALUES (@kind, @first_name, @last_name, @stage_name, @email, @phone, @city, @genres, @languages,
    @experience_years, @daily_rate_minor, @bio, @status)`,
);
const insert_movie = db.prepare(
  `INSERT INTO movies (title, genre, synopsis, main_location, status, start_date, end_date)
   VALUES (@title, @genre, @synopsis, @main_location, @status, @start_date, @end_date)`,
);
const insert_booking = db.prepare(
  `INSERT INTO bookings (person_id, movie_id, role_name, booking_date, start_time, end_time, place, address, status, notes)
   VALUES (@person_id, @movie_id, @role_name, @booking_date, @start_time, @end_time, @place, @address, @status, @notes)`,
);
const insert_queue = db.prepare(
  `INSERT INTO queue_entries (person_id, kind, movie_id, available_from, available_to, notes)
   VALUES (?, ?, ?, ?, ?, ?)`,
);

const person = (
  kind: 'actor' | 'director',
  first_name: string,
  last_name: string,
  extra: Record<string, string | number | null> = {},
) =>
  Number(
    insert_person.run({
      kind,
      first_name,
      last_name,
      stage_name: null,
      email: `${first_name}.${last_name}@example.com`.toLowerCase(),
      phone: '0917 555 0101',
      city: 'Manila',
      genres: 'Drama',
      languages: 'Filipino, English',
      experience_years: 5,
      daily_rate_minor: 250000,
      bio: null,
      status: 'active',
      ...extra,
    }).lastInsertRowid,
  );

db.transaction(() => {
  const marco = person('actor', 'Marco', 'Villanueva', { stage_name: 'Marco V', genres: 'Drama, Action' });
  const lea = person('actor', 'Lea', 'Santos', { city: 'Quezon City', genres: 'Romance, Comedy' });
  const diego = person('actor', 'Diego', 'Reyes', { experience_years: 2, daily_rate_minor: 150000 });
  const ana = person('actor', 'Ana', 'Dizon', { city: 'Pasig', genres: 'Thriller', daily_rate_minor: 300000 });
  person('actor', 'Paolo', 'Cruz', { status: 'inactive' });
  const jun = person('director', 'Jun', 'Aquino', { experience_years: 12, daily_rate_minor: 900000, genres: 'Drama' });
  const mika = person('director', 'Mika', 'Bautista', { experience_years: 8, daily_rate_minor: 700000, genres: 'Thriller, Horror' });

  const make_movie = (title: string, genre: string, status: string, start: number, end: number, location: string) =>
    Number(
      insert_movie.run({
        title,
        genre,
        synopsis: null,
        main_location: location,
        status,
        start_date: add_days(today, start),
        end_date: add_days(today, end),
      }).lastInsertRowid,
    );
  const harbor = make_movie('Harbor Lights', 'Drama', 'shooting', -3, 20, 'Manila Bay');
  const quiet = make_movie('The Quiet Hour', 'Thriller', 'pre_production', 10, 40, 'Tagaytay');
  make_movie('Summer Rain', 'Romance', 'planning', 60, 90, 'Baguio');

  const book = (person_id: number, movie_id: number, role_name: string, offset: number, start: string, end: string, place: string, status: string) =>
    insert_booking.run({
      person_id,
      movie_id,
      role_name,
      booking_date: add_days(today, offset),
      start_time: start,
      end_time: end,
      place,
      address: null,
      status,
      notes: null,
    });
  book(jun, harbor, 'Director', 0, '08:00', '18:00', 'Pier 4 Set', 'confirmed');
  book(marco, harbor, 'Captain Rene', 0, '09:00', '15:00', 'Pier 4 Set', 'confirmed');
  book(lea, harbor, 'Mara', 1, '10:00', '16:00', 'Dockside Cafe', 'scheduled');
  book(marco, harbor, 'Captain Rene', 2, '07:00', '13:00', 'Fish Market', 'scheduled');
  book(mika, quiet, 'Director', 12, '09:00', '17:00', 'Old Hotel Lobby', 'scheduled');

  insert_queue.run(diego, 'actor', null, add_days(today, 4), add_days(today, 30), 'open to any role');
  insert_queue.run(ana, 'actor', quiet, add_days(today, 10), add_days(today, 40), 'prefers night scenes');
  insert_queue.run(lea, 'actor', null, add_days(today, 5), add_days(today, 25), null);
  insert_queue.run(mika, 'director', null, add_days(today, 3), add_days(today, 50), null);
})();

console.log('demo data added');
