import type { SelectOption } from '../../types';

export const KIND_OPTIONS: SelectOption[] = [
  { value: 'actor', label: 'Actor' },
  { value: 'director', label: 'Director' },
];

export const PERSON_STATUS_OPTIONS: SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export const MOVIE_STATUS_OPTIONS: SelectOption[] = [
  { value: 'planning', label: 'Planning' },
  { value: 'pre_production', label: 'Pre-Production' },
  { value: 'shooting', label: 'Shooting' },
  { value: 'post_production', label: 'Post-Production' },
  { value: 'wrapped', label: 'Wrapped' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const BOOKING_STATUS_OPTIONS: SelectOption[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';

export const PERSON_STATUS_TONES: Record<string, StatusTone> = {
  active: 'success',
  inactive: 'neutral',
};

export const MOVIE_STATUS_TONES: Record<string, StatusTone> = {
  planning: 'neutral',
  pre_production: 'info',
  shooting: 'warning',
  post_production: 'info',
  wrapped: 'success',
  cancelled: 'error',
};

export const BOOKING_STATUS_TONES: Record<string, StatusTone> = {
  scheduled: 'info',
  confirmed: 'success',
  completed: 'neutral',
  cancelled: 'error',
};

export function label_of(options: SelectOption[], value: string | null | undefined): string {
  return options.find((option) => option.value === value)?.label ?? '';
}
