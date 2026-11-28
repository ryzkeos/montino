export const USER_ROLES = ['handler', 'director', 'actor'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PERSON_KINDS = ['actor', 'director'] as const;
export type PersonKind = (typeof PERSON_KINDS)[number];

export const PERSON_STATUSES = ['active', 'inactive'] as const;
export type PersonStatus = (typeof PERSON_STATUSES)[number];

export const MOVIE_STATUSES = [
  'planning',
  'pre_production',
  'shooting',
  'post_production',
  'wrapped',
  'cancelled',
] as const;
export type MovieStatus = (typeof MOVIE_STATUSES)[number];
export const CLOSED_MOVIE_STATUSES: readonly string[] = ['wrapped', 'cancelled'];

export const BOOKING_STATUSES = ['scheduled', 'confirmed', 'completed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
