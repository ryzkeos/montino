export type Role = 'admin' | 'attendant';
export type DiscountType = 'none' | 'pwd' | 'senior';
export type PaymentMethod = 'cash' | 'gcash' | 'card';
export type SlotStatus = 'available' | 'occupied' | 'blocked';
export type TicketStatus = 'active' | 'completed' | 'void';

export interface SettingsRow {
  id: number;
  business_name: string;
  branch_name: string;
  address: string;
  tin: string;
  ticket_prefix: string;
  currency_code: string;
  timezone: string;
  grace_minutes: number;
  lost_ticket_fee: number;
  vat_percent: number;
  discount_percent: number;
  updated_at: string;
}

export interface UserRow {
  id: number;
  full_name: string;
  username: string;
  email: string | null;
  password_hash: string;
  role: Role;
  is_active: number;
  avatar_updated_at: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublicUser {
  id: number;
  full_name: string;
  username: string;
  email: string;
  avatar_url: string | null;
  role: Role;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface VehicleTypeRow {
  id: number;
  code: string;
  name: string;
  initial_hours: number;
  initial_fee: number;
  succeeding_fee: number;
  daily_max: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface RateRule {
  initial_hours: number;
  initial_fee: number;
  succeeding_fee: number;
  daily_max: number;
}

export interface SlotRow {
  id: number;
  area_id: number;
  slot_index: number;
  status: SlotStatus;
}

export interface Quote {
  entry_at: string;
  exit_at: string;
  duration_minutes: number;
  parking_fee: number;
  discount_type: DiscountType;
  discount_percent: number;
  discount_amount: number;
  is_lost_ticket: boolean;
  lost_ticket_fee: number;
  total_amount: number;
  vatable_amount: number;
  vat_percent: number;
  vat_amount: number;
  grace_applied: boolean;
}
