import type {
  ActivityItem, Area, DashboardData, DiscountType, Paged, Payment, PaymentMethod, PaymentSummary, Quote, Settings,
  Slot, Ticket, User, VehicleType, Business,
} from '../types/api';
import { request } from './api_client';

type Signal = AbortSignal | undefined;

export const auth_api = {
  login: (username: string, password: string) =>
    request<{ user: User }>('/auth/login', { method: 'POST', body: { username, password }, skip_unauthorized: true }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST', skip_unauthorized: true }),
  me: (signal?: Signal) => request<{ user: User }>('/auth/me', { signal, skip_unauthorized: true }),
  update_profile: (body: { full_name: string; username: string; email: string }) =>
    request<{ user: User }>('/auth/profile', { method: 'PATCH', body }),
  upload_avatar: (image: string) => request<{ user: User }>('/auth/avatar', { method: 'PUT', body: { image } }),
  remove_avatar: () => request<{ user: User }>('/auth/avatar', { method: 'DELETE' }),
  change_password: (current_password: string, new_password: string) =>
    request<{ ok: boolean }>('/auth/change_password', { method: 'POST', body: { current_password, new_password } }),
};

export interface UserInput {
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
}

export const users_api = {
  list: (signal?: Signal) => request<{ items: User[] }>('/users', { signal }),
  attendants: (signal?: Signal) => request<{ items: Array<{ id: number; full_name: string }> }>('/users/attendants', { signal }),
  create: (body: { full_name: string; username: string; email: string; password: string; role: string }) =>
    request<{ user: User }>('/users', { method: 'POST', body }),
  update: (id: number, body: UserInput) => request<{ user: User }>(`/users/${id}`, { method: 'PATCH', body }),
  reset_password: (id: number, new_password: string) =>
    request<{ ok: boolean }>(`/users/${id}/reset_password`, { method: 'POST', body: { new_password } }),
};

export interface VehicleTypeInput {
  code: string;
  name: string;
  initial_hours: number;
  initial_fee: number;
  succeeding_fee: number;
  daily_max: number;
  is_active: boolean;
}

export const vehicle_types_api = {
  list: (signal?: Signal) => request<{ items: VehicleType[] }>('/vehicle_types', { signal }),
  create: (body: VehicleTypeInput) => request<{ item: VehicleType }>('/vehicle_types', { method: 'POST', body }),
  update: (id: number, body: VehicleTypeInput) => request<{ item: VehicleType }>(`/vehicle_types/${id}`, { method: 'PATCH', body }),
};

export const areas_api = {
  list: (signal?: Signal) => request<{ items: Area[] }>('/areas', { signal }),
  slots: (id: number, signal?: Signal) => request<{ items: Slot[] }>(`/areas/${id}/slots`, { signal }),
  create: (body: { code: string; name: string; vehicle_type_id: number; capacity: number }) =>
    request<{ item: Area }>('/areas', { method: 'POST', body }),
  update: (id: number, body: { name: string; capacity: number; is_active: boolean }) =>
    request<{ item: Area }>(`/areas/${id}`, { method: 'PATCH', body }),
  set_slot: (area_id: number, slot_id: number, status: 'available' | 'blocked') =>
    request<{ items: Slot[] }>(`/areas/${area_id}/slots/${slot_id}`, { method: 'PATCH', body: { status } }),
};

export interface ExitOptions {
  is_lost_ticket: boolean;
  discount_type: DiscountType;
}

export interface PayBody extends ExitOptions {
  discount_id_number: string;
  method: PaymentMethod;
  amount_tendered: number;
  reference_number: string;
}

export const tickets_api = {
  list: (params: { status: string; search: string; page: number; page_size: number }, signal?: Signal) =>
    request<Paged<Ticket>>('/tickets', { params, signal }),
  lookup: (q: string, signal?: Signal) => request<{ ticket: Ticket }>('/tickets/lookup', { params: { q }, signal }),
  issue: (body: { plate_number: string; vehicle_type_id?: number; slot_id?: number; notes: string }) =>
    request<{ ticket: Ticket }>('/tickets', { method: 'POST', body }),
  quote: (id: number, body: ExitOptions, signal?: Signal) =>
    request<{ quote: Quote }>(`/tickets/${id}/quote`, { method: 'POST', body, signal }),
  pay: (id: number, body: PayBody) => request<{ payment_id: number }>(`/tickets/${id}/pay`, { method: 'POST', body }),
  void: (id: number, reason: string) => request<{ ticket: Ticket }>(`/tickets/${id}/void`, { method: 'POST', body: { reason } }),
};

export interface PaymentFilters {
  from: string;
  to: string;
  vehicle_type_id: string;
  cashier_id: string;
  method: string;
  search: string;
  page: number;
  page_size: number;
}

export const payments_api = {
  list: (params: PaymentFilters, signal?: Signal) =>
    request<Paged<Payment> & { summary: PaymentSummary }>('/payments', { params: { ...params }, signal }),
  get: (id: number, signal?: Signal) =>
    request<{ payment: Payment; ticket: Ticket; business: Business }>(`/payments/${id}`, { signal }),
};

export const dashboard_api = {
  get: (signal?: Signal) => request<DashboardData>('/dashboard', { signal }),
};

export const settings_api = {
  get: (signal?: Signal) => request<{ settings: Settings }>('/settings', { signal }),
  update: (body: Settings) => request<{ settings: Settings }>('/settings', { method: 'PUT', body }),
};

export const activity_api = {
  list: (page: number, page_size: number, signal?: Signal) =>
    request<Paged<ActivityItem>>('/activity', { params: { page, page_size }, signal }),
};
