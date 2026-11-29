import { api_request } from './api_service';
import type {
  AuthUser,
  Booking,
  DashboardData,
  Movie,
  Paged,
  Person,
  PersonKind,
  QueueEntry,
  QueueLanes,
} from '../types';

type Body = Record<string, unknown>;
type Query = Record<string, string | number | undefined>;

export const auth_service = {
  me: (signal?: AbortSignal) => api_request<{ user: AuthUser }>('/auth/me', { signal }),
  login: (body: Body) => api_request<{ user: AuthUser }>('/auth/login', { method: 'POST', body }),
  signup: (body: Body) => api_request<{ user: AuthUser }>('/auth/signup', { method: 'POST', body }),
  logout: () => api_request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  update_account: (body: Body) => api_request<{ user: AuthUser }>('/auth/account', { method: 'PATCH', body }),
  change_password: (body: Body) => api_request<{ ok: boolean }>('/auth/password', { method: 'POST', body }),
  set_avatar: (image: string) => api_request<{ user: AuthUser }>('/auth/avatar', { method: 'PUT', body: { image } }),
  remove_avatar: () => api_request<{ user: AuthUser }>('/auth/avatar', { method: 'DELETE' }),
};

export const people_service = {
  list: (query: Query, signal?: AbortSignal) => api_request<Paged<Person>>('/people', { query, signal }),
  create: (body: Body) => api_request<{ person: Person }>('/people', { method: 'POST', body }),
  update: (id: number, body: Body) =>
    api_request<{ person: Person }>(`/people/${id}`, { method: 'PATCH', body }),
  remove: (id: number) => api_request<{ ok: boolean }>(`/people/${id}`, { method: 'DELETE' }),
};

export const movies_service = {
  list: (query: Query, signal?: AbortSignal) => api_request<Paged<Movie>>('/movies', { query, signal }),
  create: (body: Body) => api_request<{ movie: Movie }>('/movies', { method: 'POST', body }),
  update: (id: number, body: Body) =>
    api_request<{ movie: Movie }>(`/movies/${id}`, { method: 'PATCH', body }),
  remove: (id: number) => api_request<{ ok: boolean }>(`/movies/${id}`, { method: 'DELETE' }),
};

export const bookings_service = {
  list: (query: Query, signal?: AbortSignal) => api_request<Paged<Booking>>('/bookings', { query, signal }),
  create: (body: Body) => api_request<{ booking: Booking }>('/bookings', { method: 'POST', body }),
  update: (id: number, body: Body) =>
    api_request<{ booking: Booking }>(`/bookings/${id}`, { method: 'PATCH', body }),
  remove: (id: number) => api_request<{ ok: boolean }>(`/bookings/${id}`, { method: 'DELETE' }),
};

export const queue_service = {
  list: (signal?: AbortSignal) => api_request<QueueLanes>('/queue', { signal }),
  enqueue: (body: Body) => api_request<{ entry: QueueEntry }>('/queue/enqueue', { method: 'POST', body }),
  leave: (id: number) => api_request<{ ok: boolean }>(`/queue/${id}`, { method: 'DELETE' }),
  assign: (body: Body & { kind: PersonKind }) =>
    api_request<{ booking: Booking; queue: QueueLanes }>('/queue/assign', { method: 'POST', body }),
};

export const dashboard_service = {
  get: (today: string, signal?: AbortSignal) =>
    api_request<DashboardData>('/dashboard', { query: { today }, signal }),
};
