export type Role = 'admin' | 'attendant';
export type DiscountType = 'none' | 'pwd' | 'senior';
export type PaymentMethod = 'cash' | 'gcash' | 'card';
export type SlotStatus = 'available' | 'occupied' | 'blocked';
export type TicketStatus = 'active' | 'completed' | 'void';

export interface User {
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

export interface VehicleType {
  id: number;
  code: string;
  name: string;
  initial_hours: number;
  initial_fee: number;
  succeeding_fee: number;
  daily_max: number;
  is_active: boolean;
}

export interface Slot {
  id: number;
  slot_index: number;
  slot_label: string;
  status: SlotStatus;
  ticket_number: string | null;
  plate_number: string | null;
}

export interface Area {
  id: number;
  code: string;
  name: string;
  vehicle_type_id: number;
  vehicle_type_name: string;
  is_active: boolean;
  capacity: number;
  occupied: number;
  blocked: number;
  available: number;
}

export interface AreaWithSlots extends Area {
  slots: Slot[];
}

export interface Ticket {
  id: number;
  ticket_number: string;
  plate_number: string;
  vehicle_type_id: number;
  vehicle_type_name: string;
  area_id: number;
  area_name: string;
  area_code: string;
  slot_id: number;
  slot_label: string;
  entry_at: string;
  exit_at: string | null;
  status: TicketStatus;
  notes: string;
  void_reason: string | null;
  entry_attendant_name: string;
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

export interface Payment {
  id: number;
  receipt_number: string;
  ticket_id: number;
  ticket_number: string;
  plate_number: string;
  vehicle_type_name: string;
  cashier_name: string;
  paid_at: string;
  entry_at: string;
  exit_at: string | null;
  duration_minutes: number;
  parking_fee: number;
  discount_type: DiscountType;
  discount_id_number: string;
  discount_amount: number;
  is_lost_ticket: number;
  lost_ticket_fee: number;
  total_amount: number;
  vatable_amount: number;
  vat_amount: number;
  method: PaymentMethod;
  reference_number: string;
  amount_tendered: number;
  change_amount: number;
}

export interface Business {
  business_name: string;
  branch_name: string;
  address: string;
  tin: string;
  currency_code: string;
  timezone: string;
}

export interface Settings extends Business {
  ticket_prefix: string;
  grace_minutes: number;
  lost_ticket_fee: number;
  vat_percent: number;
  discount_percent: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface PaymentSummary {
  count: number;
  total_amount: number;
  discount_total: number;
  lost_total: number;
}

export interface DashboardData {
  stats: {
    active_vehicles: number;
    available_slots: number;
    total_slots: number;
    entries_today: number;
    exits_today: number;
    revenue_today: number;
    revenue_scope: 'all' | 'own';
  };
  areas: AreaWithSlots[];
  currency_code: string;
}

export interface ActivityItem {
  id: number;
  action: string;
  entity: string;
  entity_id: number | null;
  detail: string;
  created_at: string;
  user_name: string | null;
}
