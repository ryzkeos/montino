import { all_rows } from '../db/connection.js';

export interface AreaItem {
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

export interface SlotItem {
  id: number;
  slot_index: number;
  slot_label: string;
  status: string;
  ticket_number: string | null;
  plate_number: string | null;
}

export function list_areas(): AreaItem[] {
  const rows = all_rows<Omit<AreaItem, 'is_active' | 'available'> & { is_active: number }>(
    `SELECT a.id, a.code, a.name, a.vehicle_type_id, vt.name AS vehicle_type_name, a.is_active,
            COUNT(s.id) AS capacity,
            COALESCE(SUM(s.status = 'occupied'), 0) AS occupied,
            COALESCE(SUM(s.status = 'blocked'), 0) AS blocked
     FROM parking_areas a
     JOIN vehicle_types vt ON vt.id = a.vehicle_type_id
     LEFT JOIN parking_slots s ON s.area_id = a.id
     GROUP BY a.id
     ORDER BY a.id`,
  );
  return rows.map((row) => ({
    ...row,
    is_active: row.is_active === 1,
    available: row.is_active === 1 ? row.capacity - row.occupied - row.blocked : 0,
  }));
}

export function list_area_slots(area_id: number): SlotItem[] {
  const rows = all_rows<{ id: number; slot_index: number; status: string; code: string; ticket_number: string | null; plate_number: string | null }>(
    `SELECT s.id, s.slot_index, s.status, a.code, t.ticket_number, t.plate_number
     FROM parking_slots s
     JOIN parking_areas a ON a.id = s.area_id
     LEFT JOIN tickets t ON t.slot_id = s.id AND t.status = 'active'
     WHERE s.area_id = ?
     ORDER BY s.slot_index`,
    area_id,
  );
  return rows.map((row) => ({
    id: row.id,
    slot_index: row.slot_index,
    slot_label: `${row.code}-${String(row.slot_index + 1).padStart(2, '0')}`,
    status: row.status,
    ticket_number: row.ticket_number,
    plate_number: row.plate_number,
  }));
}
