import { all_rows, get_row, run_sql, with_transaction } from '../db/connection.js';
import { AppError } from '../shared/app_error.js';
import { local_date_key } from '../shared/time.js';
import type { DiscountType, PaymentMethod, Quote, VehicleTypeRow } from '../types/index.js';
import { log_activity } from './activity_log.js';
import { build_quote } from './fee_calculator.js';
import { get_settings } from './settings_service.js';
import { allocate_slot } from './slot_allocator.js';

const TICKET_SELECT = `
  SELECT t.id, t.ticket_number, t.plate_number, t.vehicle_type_id, t.area_id, t.slot_id, t.entry_at, t.exit_at,
         t.status, t.notes, t.void_reason, t.voided_at,
         vt.name AS vehicle_type_name, vt.code AS vehicle_type_code,
         a.name AS area_name, a.code AS area_code, s.slot_index,
         ua.full_name AS entry_attendant_name
  FROM tickets t
  JOIN vehicle_types vt ON vt.id = t.vehicle_type_id
  JOIN parking_areas a ON a.id = t.area_id
  JOIN parking_slots s ON s.id = t.slot_id
  JOIN users ua ON ua.id = t.entry_attendant_id
`;

export interface TicketDetail {
  id: number;
  ticket_number: string;
  plate_number: string;
  vehicle_type_id: number;
  vehicle_type_name: string;
  vehicle_type_code: string;
  area_id: number;
  area_name: string;
  area_code: string;
  slot_id: number;
  slot_index: number;
  slot_label: string;
  entry_at: string;
  exit_at: string | null;
  status: string;
  notes: string;
  void_reason: string | null;
  voided_at: string | null;
  entry_attendant_name: string;
}

function with_slot_label<T extends { area_code: string; slot_index: number }>(row: T): T & { slot_label: string } {
  return { ...row, slot_label: `${row.area_code}-${String(row.slot_index + 1).padStart(2, '0')}` };
}

export function find_ticket(id: number): TicketDetail | undefined {
  const row = get_row<Omit<TicketDetail, 'slot_label'>>(`${TICKET_SELECT} WHERE t.id = ?`, id);
  return row ? with_slot_label(row) : undefined;
}

export function require_ticket(id: number): TicketDetail {
  const ticket = find_ticket(id);
  if (!ticket) throw new AppError(404, 'Ticket Not Found', 'ticket_not_found');
  return ticket;
}

export function find_active_ticket_by_query(query: string): TicketDetail | undefined {
  const normalized = query.trim().toUpperCase().replace(/[\s-]+/g, '');
  const row = get_row<Omit<TicketDetail, 'slot_label'>>(
    `${TICKET_SELECT} WHERE t.status = 'active' AND (UPPER(t.ticket_number) = ? OR t.plate_number = ?)`,
    query.trim().toUpperCase(),
    normalized,
  );
  return row ? with_slot_label(row) : undefined;
}

export function list_tickets(filters: {
  status: string;
  search: string;
  limit: number;
  offset: number;
}): { items: TicketDetail[]; total: number } {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filters.status !== 'all') {
    where.push('t.status = ?');
    params.push(filters.status);
  }
  if (filters.search) {
    where.push('(UPPER(t.ticket_number) LIKE ? OR t.plate_number LIKE ?)');
    const like = `%${filters.search.toUpperCase().replace(/[\s-]+/g, '')}%`;
    params.push(`%${filters.search.toUpperCase()}%`, like);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = get_row<{ count: number }>(`SELECT COUNT(*) AS count FROM tickets t ${clause}`, ...params)?.count ?? 0;
  const rows = all_rows<Omit<TicketDetail, 'slot_label'>>(
    `${TICKET_SELECT} ${clause} ORDER BY t.entry_at DESC, t.id DESC LIMIT ? OFFSET ?`,
    ...params,
    filters.limit,
    filters.offset,
  );
  return { items: rows.map(with_slot_label), total };
}

function next_sequence(name: string): number {
  const existing = get_row<{ last_seq: number }>('SELECT last_seq FROM counters WHERE name = ?', name);
  const next = (existing?.last_seq ?? 0) + 1;
  run_sql(
    'INSERT INTO counters (name, last_seq) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET last_seq = excluded.last_seq',
    name,
    next,
  );
  return next;
}

export function issue_ticket(
  input: { plate_number: string; vehicle_type_id?: number; slot_id?: number; notes: string },
  attendant_id: number,
): TicketDetail {
  return with_transaction(() => {
    let chosen_slot: { id: number; area_id: number; slot_index: number; vehicle_type_id: number } | undefined;
    if (input.slot_id !== undefined) {
      chosen_slot = get_row<{ id: number; area_id: number; slot_index: number; status: string; is_active: number; vehicle_type_id: number }>(
        `SELECT s.id, s.area_id, s.slot_index, s.status, a.is_active, a.vehicle_type_id
         FROM parking_slots s JOIN parking_areas a ON a.id = s.area_id WHERE s.id = ?`,
        input.slot_id,
      );
      if (!chosen_slot) throw new AppError(404, 'Slot Not Found', 'slot_not_found');
      if (!(chosen_slot as { is_active?: number }).is_active) throw new AppError(409, 'This Area Is Closed', 'area_closed');
      if ((chosen_slot as { status?: string }).status !== 'available') throw new AppError(409, 'This Slot Is No Longer Free', 'slot_taken');
      if (input.vehicle_type_id !== undefined && input.vehicle_type_id !== chosen_slot.vehicle_type_id) {
        throw new AppError(400, 'This Slot Is For A Different Vehicle Type', 'vehicle_type_invalid');
      }
    }
    const vehicle_type_id = chosen_slot ? chosen_slot.vehicle_type_id : input.vehicle_type_id;
    const vehicle_type = get_row<VehicleTypeRow>(
      'SELECT * FROM vehicle_types WHERE id = ? AND is_active = 1',
      vehicle_type_id ?? 0,
    );
    if (!vehicle_type) throw new AppError(400, 'Choose An Active Vehicle Type', 'vehicle_type_invalid', { vehicle_type_id: 'Choose An Active Vehicle Type' });

    const duplicate = get_row<{ ticket_number: string }>(
      "SELECT ticket_number FROM tickets WHERE plate_number = ? AND status = 'active'",
      input.plate_number,
    );
    if (duplicate) {
      throw new AppError(409, `This Plate Is Already Parked Under Ticket ${duplicate.ticket_number}`, 'plate_active', {
        plate_number: 'This Plate Already Has An Active Ticket',
      });
    }

    const allocation = chosen_slot
      ? { area_id: chosen_slot.area_id, slot_id: chosen_slot.id, slot_index: chosen_slot.slot_index }
      : allocate_slot(vehicle_type.id);
    if (!allocation) throw new AppError(409, `No Free Slots For ${vehicle_type.name}`, 'parking_full');

    const settings = get_settings();
    const now = new Date();
    const date_key = local_date_key(now, settings.timezone);
    const sequence = next_sequence(`ticket:${date_key}`);
    const ticket_number = `${settings.ticket_prefix}-${date_key}-${String(sequence).padStart(4, '0')}`;
    const now_text = now.toISOString();

    const inserted = run_sql(
      `INSERT INTO tickets (ticket_number, plate_number, vehicle_type_id, area_id, slot_id, entry_at, entry_attendant_id, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ticket_number,
      input.plate_number,
      vehicle_type.id,
      allocation.area_id,
      allocation.slot_id,
      now_text,
      attendant_id,
      input.notes,
      now_text,
    );
    run_sql("UPDATE parking_slots SET status = 'occupied' WHERE id = ?", allocation.slot_id);
    log_activity(attendant_id, 'ticket_issued', 'ticket', inserted.id, `${ticket_number} ${input.plate_number}`);
    return require_ticket(inserted.id);
  });
}

export function quote_ticket(ticket: TicketDetail, is_lost_ticket: boolean, discount_type: DiscountType, at = new Date()): Quote {
  const rate = get_row<VehicleTypeRow>('SELECT * FROM vehicle_types WHERE id = ?', ticket.vehicle_type_id);
  if (!rate) throw new AppError(500, 'Rate Not Found', 'rate_missing');
  return build_quote({
    entry_at: ticket.entry_at,
    exit_at: at.toISOString(),
    rate,
    settings: get_settings(),
    is_lost_ticket,
    discount_type,
  });
}

export interface PayInput {
  is_lost_ticket: boolean;
  discount_type: DiscountType;
  discount_id_number: string;
  method: PaymentMethod;
  amount_tendered: number;
  reference_number: string;
}

export function pay_ticket(ticket_id: number, input: PayInput, cashier_id: number): { payment_id: number } {
  return with_transaction(() => {
    const ticket = require_ticket(ticket_id);
    if (ticket.status !== 'active') throw new AppError(409, 'This Ticket Is Already Closed', 'ticket_closed');
    if (input.discount_type !== 'none' && input.discount_id_number.length < 3) {
      throw new AppError(400, 'Enter The Discount Id Number', 'validation_failed', { discount_id_number: 'Enter The Discount Id Number' });
    }
    const now = new Date();
    const quote = quote_ticket(ticket, input.is_lost_ticket, input.discount_type, now);
    let tendered = input.amount_tendered;
    let change = 0;
    if (quote.total_amount === 0) {
      tendered = 0;
    } else if (input.method === 'cash') {
      if (tendered < quote.total_amount) {
        throw new AppError(400, 'Cash Received Is Lower Than The Total Due', 'validation_failed', { amount_tendered: 'Cash Received Is Lower Than The Total Due' });
      }
      change = tendered - quote.total_amount;
    } else {
      if (input.reference_number.length < 4) {
        throw new AppError(400, 'Enter The Payment Reference Number', 'validation_failed', { reference_number: 'Enter The Payment Reference Number' });
      }
      tendered = quote.total_amount;
    }

    const settings = get_settings();
    const date_key = local_date_key(now, settings.timezone);
    const receipt_number = `OR-${date_key}-${String(next_sequence(`receipt:${date_key}`)).padStart(6, '0')}`;
    const now_text = now.toISOString();

    const inserted = run_sql(
      `INSERT INTO payments (receipt_number, ticket_id, cashier_id, paid_at, duration_minutes, parking_fee, discount_type,
         discount_id_number, discount_amount, is_lost_ticket, lost_ticket_fee, total_amount, vatable_amount, vat_amount,
         method, reference_number, amount_tendered, change_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      receipt_number,
      ticket.id,
      cashier_id,
      now_text,
      quote.duration_minutes,
      quote.parking_fee,
      quote.discount_type,
      quote.discount_type === 'none' ? '' : input.discount_id_number,
      quote.discount_amount,
      quote.is_lost_ticket ? 1 : 0,
      quote.lost_ticket_fee,
      quote.total_amount,
      quote.vatable_amount,
      quote.vat_amount,
      input.method,
      input.method === 'cash' ? '' : input.reference_number,
      tendered,
      change,
    );
    run_sql("UPDATE tickets SET status = 'completed', exit_at = ? WHERE id = ?", now_text, ticket.id);
    run_sql("UPDATE parking_slots SET status = 'available' WHERE id = ?", ticket.slot_id);
    log_activity(cashier_id, 'payment_completed', 'payment', inserted.id, `${receipt_number} ${ticket.ticket_number} total ${quote.total_amount}`);
    return { payment_id: inserted.id };
  });
}

export function void_ticket(ticket_id: number, reason: string, admin_id: number): TicketDetail {
  return with_transaction(() => {
    const ticket = require_ticket(ticket_id);
    if (ticket.status !== 'active') throw new AppError(409, 'Only Active Tickets Can Be Voided', 'ticket_closed');
    const now_text = new Date().toISOString();
    run_sql(
      "UPDATE tickets SET status = 'void', exit_at = ?, void_reason = ?, voided_by = ?, voided_at = ? WHERE id = ?",
      now_text,
      reason,
      admin_id,
      now_text,
      ticket.id,
    );
    run_sql("UPDATE parking_slots SET status = 'available' WHERE id = ?", ticket.slot_id);
    log_activity(admin_id, 'ticket_voided', 'ticket', ticket.id, `${ticket.ticket_number}: ${reason}`);
    return require_ticket(ticket.id);
  });
}
