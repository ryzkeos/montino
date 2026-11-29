export type UserRole = 'handler' | 'director' | 'actor';
export type PersonKind = 'actor' | 'director';
export type PersonStatus = 'active' | 'inactive';
export type MovieStatus =
  | 'planning'
  | 'pre_production'
  | 'shooting'
  | 'post_production'
  | 'wrapped'
  | 'cancelled';
export type BookingStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled';

export interface Person {
  id: number;
  kind: PersonKind;
  first_name: string;
  last_name: string;
  full_name: string;
  stage_name: string | null;
  city: string | null;
  genres: string | null;
  languages: string | null;
  experience_years: number;
  bio: string | null;
  status: PersonStatus;
  avatar_url?: string | null;
  email?: string | null;
  phone?: string | null;
  daily_rate_minor?: number | null;
}

export interface Movie {
  id: number;
  title: string;
  genre: string | null;
  synopsis: string | null;
  main_location: string | null;
  status: MovieStatus;
  start_date: string;
  end_date: string;
  booking_count?: number;
}

export interface Booking {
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
  person: { id: number; full_name: string; kind: PersonKind };
  movie: { id: number; title: string };
}

export interface QueueEntry {
  id: number;
  position: number;
  is_front: boolean;
  is_rear: boolean;
  kind: PersonKind;
  available_from: string;
  available_to: string;
  notes: string | null;
  queued_at: string;
  person: {
    id: number;
    full_name: string;
    stage_name: string | null;
    city: string | null;
    genres: string | null;
    avatar_url?: string | null;
  };
  movie: { id: number; title: string } | null;
}

export interface QueueLanes {
  actor: QueueEntry[];
  director: QueueEntry[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  display_name?: string | null;
  avatar_url?: string | null;
  person: Person | null;
}

export interface HandlerStats {
  actors: number;
  directors: number;
  active_movies: number;
  bookings_today: number;
  bookings_upcoming: number;
  queue_actors: number;
  queue_directors: number;
}

export interface MemberStats {
  bookings_upcoming: number;
  bookings_to_confirm: number;
  in_queue: number;
}

export type DashboardData =
  | { scope: 'handler'; today: string; upcoming: Booking[]; stats: HandlerStats }
  | { scope: 'member'; today: string; upcoming: Booking[]; stats: MemberStats };

export interface SelectOption {
  value: string;
  label: string;
}
