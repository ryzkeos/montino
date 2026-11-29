import { hash_password } from '../../shared/utils/password_utils.js';
import { db } from './database_connection.js';
import { seed_admin } from './seed_admin.js';

const DEMO_PASSWORD = 'demo1234';

type Kind = 'actor' | 'director';

interface PersonSpec {
  key: string;
  kind: Kind;
  first_name: string;
  last_name: string;
  stage_name?: string;
  city: string;
  genres: string;
  languages?: string;
  experience_years: number;
  daily_rate: number;
  status?: 'active' | 'inactive';
  bio?: string;
  login?: string;
}

const PEOPLE: PersonSpec[] = [
  { key: 'marco', kind: 'actor', first_name: 'Marco', last_name: 'Villanueva', stage_name: 'Marco V', city: 'Manila', genres: 'Drama, Action', experience_years: 9, daily_rate: 4500, bio: 'Lead actor in action dramas.', login: 'marco_v' },
  { key: 'lea', kind: 'actor', first_name: 'Lea', last_name: 'Santos', city: 'Quezon City', genres: 'Romance, Comedy', experience_years: 6, daily_rate: 3500, login: 'lea_s' },
  { key: 'diego', kind: 'actor', first_name: 'Diego', last_name: 'Reyes', city: 'Makati', genres: 'Drama', experience_years: 2, daily_rate: 1500 },
  { key: 'ana', kind: 'actor', first_name: 'Ana', last_name: 'Dizon', city: 'Pasig', genres: 'Thriller', experience_years: 7, daily_rate: 3000 },
  { key: 'carla', kind: 'actor', first_name: 'Carla', last_name: 'Mendoza', city: 'Cebu City', genres: 'Drama, Romance', languages: 'Cebuano, Filipino, English', experience_years: 4, daily_rate: 2200 },
  { key: 'rico', kind: 'actor', first_name: 'Rico', last_name: 'Navarro', city: 'Baguio', genres: 'Action', experience_years: 11, daily_rate: 4000 },
  { key: 'bea', kind: 'actor', first_name: 'Bea', last_name: 'Tolentino', city: 'Manila', genres: 'Comedy', experience_years: 3, daily_rate: 1800 },
  { key: 'paolo', kind: 'actor', first_name: 'Paolo', last_name: 'Cruz', city: 'Manila', genres: 'Drama', experience_years: 5, daily_rate: 2500, status: 'inactive' },
  { key: 'jun', kind: 'director', first_name: 'Jun', last_name: 'Aquino', city: 'Quezon City', genres: 'Drama', experience_years: 12, daily_rate: 9000, bio: 'Veteran director of character dramas.', login: 'jun_a' },
  { key: 'mika', kind: 'director', first_name: 'Mika', last_name: 'Bautista', city: 'Manila', genres: 'Thriller, Horror', experience_years: 8, daily_rate: 7000 },
  { key: 'elena', kind: 'director', first_name: 'Elena', last_name: 'Cruz', city: 'Pasig', genres: 'Romance, Comedy', experience_years: 5, daily_rate: 5000 },
  { key: 'sandro', kind: 'director', first_name: 'Sandro', last_name: 'Lim', city: 'Cebu City', genres: 'Action', experience_years: 3, daily_rate: 3500 },
];

function add_days(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function hours_ago(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export async function seed_info(): Promise<void> {
  const admin = await seed_admin();
  const handler = db.prepare('SELECT id FROM users WHERE id = ?').get(admin.id) as { id: number };

  if (db.prepare('SELECT 1 FROM movies LIMIT 1').get() || db.prepare('SELECT 1 FROM people LIMIT 1').get()) {
    console.log('demo data already exists, nothing added. run npm run seed:reset first to start clean.');
    return;
  }

  const demo_hash = await hash_password(DEMO_PASSWORD);

  const insert_person = db.prepare(
    `INSERT INTO people (kind, first_name, last_name, stage_name, email, phone, city, genres, languages,
      experience_years, daily_rate_minor, bio, status)
     VALUES (@kind, @first_name, @last_name, @stage_name, @email, @phone, @city, @genres, @languages,
      @experience_years, @daily_rate_minor, @bio, @status)`,
  );
  const insert_user = db.prepare(
    `INSERT INTO users (username, email, password_hash, role, person_id, display_name)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const insert_movie = db.prepare(
    `INSERT INTO movies (title, genre, synopsis, main_location, status, start_date, end_date)
     VALUES (@title, @genre, @synopsis, @main_location, @status, @start_date, @end_date)`,
  );
  const insert_booking = db.prepare(
    `INSERT INTO bookings (person_id, movie_id, role_name, booking_date, start_time, end_time, place, address, status, notes, created_by)
     VALUES (@person_id, @movie_id, @role_name, @booking_date, @start_time, @end_time, @place, @address, @status, @notes, @created_by)`,
  );
  const insert_queue = db.prepare(
    `INSERT INTO queue_entries (person_id, kind, movie_id, available_from, available_to, notes, status, booking_id, queued_at)
     VALUES (@person_id, @kind, @movie_id, @available_from, @available_to, @notes, @status, @booking_id, @queued_at)`,
  );

  const logins: { username: string; role: Kind; name: string }[] = [];

  db.transaction(() => {
    const person_ids = new Map<string, number>();
    for (const spec of PEOPLE) {
      const email = `${spec.first_name}.${spec.last_name}@example.com`.toLowerCase();
      const result = insert_person.run({
        kind: spec.kind,
        first_name: spec.first_name,
        last_name: spec.last_name,
        stage_name: spec.stage_name ?? null,
        email,
        phone: '0917 555 0101',
        city: spec.city,
        genres: spec.genres,
        languages: spec.languages ?? 'Filipino, English',
        experience_years: spec.experience_years,
        daily_rate_minor: spec.daily_rate * 100,
        bio: spec.bio ?? null,
        status: spec.status ?? 'active',
      });
      const person_id = Number(result.lastInsertRowid);
      person_ids.set(spec.key, person_id);
      if (spec.login) {
        insert_user.run(spec.login, email, demo_hash, spec.kind, person_id, null);
        logins.push({ username: spec.login, role: spec.kind, name: `${spec.first_name} ${spec.last_name}` });
      }
    }
    const person = (key: string): number => person_ids.get(key) as number;

    const make_movie = (title: string, genre: string, status: string, start: number, end: number, main_location: string, synopsis: string): number =>
      Number(
        insert_movie.run({ title, genre, synopsis, main_location, status, start_date: add_days(start), end_date: add_days(end) }).lastInsertRowid,
      );
    const harbor = make_movie('Harbor Lights', 'Drama', 'shooting', -3, 20, 'Manila Bay', 'A fisherman and a returning daughter fight to save the old harbor.');
    const quiet = make_movie('The Quiet Hour', 'Thriller', 'pre_production', 10, 40, 'Tagaytay', 'A hotel night clerk notices that one guest never leaves.');
    make_movie('Summer Rain', 'Romance', 'planning', 60, 90, 'Baguio', 'Two strangers share one umbrella and one summer.');
    const ferry = make_movie('The Last Ferry', 'Drama', 'wrapped', -60, -30, 'Batangas', 'The final crossing of a ferry that is about to retire.');
    const market = make_movie('Night Market', 'Comedy', 'cancelled', -25, -10, 'Divisoria', 'A vendor mix up turns into a citywide chase.');

    const book = (
      person_key: string,
      movie_id: number,
      role_name: string,
      offset: number,
      start: string,
      end: string,
      place: string,
      status: string,
    ): number =>
      Number(
        insert_booking.run({
          person_id: person(person_key),
          movie_id,
          role_name,
          booking_date: add_days(offset),
          start_time: start,
          end_time: end,
          place,
          address: null,
          status,
          notes: null,
          created_by: handler.id,
        }).lastInsertRowid,
      );

    const jun_harbor = book('jun', harbor, 'Director', 0, '08:00', '18:00', 'Pier 4 Set', 'confirmed');
    book('marco', harbor, 'Captain Rene', 0, '09:00', '15:00', 'Pier 4 Set', 'confirmed');
    book('lea', harbor, 'Mara', 1, '10:00', '16:00', 'Dockside Cafe', 'scheduled');
    book('marco', harbor, 'Captain Rene', 2, '07:00', '13:00', 'Fish Market', 'scheduled');
    book('mika', quiet, 'Director', 12, '09:00', '17:00', 'Old Hotel Lobby', 'scheduled');
    book('jun', ferry, 'Director', -45, '08:00', '17:00', 'Batangas Port', 'completed');
    book('marco', ferry, 'The Captain', -45, '09:00', '16:00', 'Ferry Deck', 'completed');
    book('ana', ferry, 'Nurse Gina', -44, '10:00', '15:00', 'Waiting Hall', 'completed');
    book('lea', market, 'Vendor Mila', -15, '13:00', '19:00', 'Divisoria Street', 'cancelled');

    const queue = (
      person_key: string,
      kind: Kind,
      movie_id: number | null,
      from: number,
      to: number,
      notes: string | null,
      queued_hours_ago: number,
      status = 'waiting',
      booking_id: number | null = null,
    ) =>
      insert_queue.run({
        person_id: person(person_key),
        kind,
        movie_id,
        available_from: add_days(from),
        available_to: add_days(to),
        notes,
        status,
        booking_id,
        queued_at: hours_ago(queued_hours_ago),
      });

    queue('jun', 'director', null, -10, 5, 'joined before Harbor Lights', 120, 'assigned', jun_harbor);
    queue('bea', 'actor', null, 3, 20, 'changed plans', 100, 'removed');

    queue('diego', 'actor', null, 4, 30, 'open to any role', 48);
    queue('ana', 'actor', quiet, 10, 40, 'prefers night scenes', 36);
    queue('lea', 'actor', null, 5, 25, null, 24);
    queue('carla', 'actor', null, 2, 14, 'can travel to Batangas', 12);
    queue('rico', 'actor', null, 20, 60, 'free only late next month', 6);

    queue('mika', 'director', null, 3, 50, null, 30);
    queue('elena', 'director', null, 1, 30, 'romance and comedy only', 18);
    queue('sandro', 'director', null, 15, 60, null, 8);
  })();

  const count = (table: string): number => (db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get() as { total: number }).total;
  console.log(`demo data added: ${count('people')} people, ${count('movies')} movies, ${count('bookings')} bookings, ${count('queue_entries')} queue entries`);
  console.log('');
  console.log('logins');
  console.log(`  handler  ${admin.email} / ${admin.password}  (${admin.name})`);
  for (const login of logins) console.log(`  ${login.role.padEnd(8)} ${login.username} / ${DEMO_PASSWORD}  (${login.name})`);
  console.log('');
  console.log('try this in the demo');
  console.log('  actor queue: Diego, Ana, Lea, Carla, Rico wait in that order. Rico is free only late next month.');
  console.log('  assign an actor to Harbor Lights three days from today: Diego, Ana and Lea are skipped, Carla is booked, and the skipped keep their places.');
  console.log('  assign the next director to The Quiet Hour twelve days from today from 10:00 to 14:00: Mika is skipped because she is already booked 09:00 to 17:00, and Elena is booked.');
}
