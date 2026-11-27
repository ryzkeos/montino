import { all_rows } from '../db/connection.js';
import type { SlotRow } from '../types/index.js';

interface AreaRef {
  id: number;
}

export interface Allocation {
  area_id: number;
  slot_id: number;
  slot_index: number;
}

export function allocate_slot(vehicle_type_id: number): Allocation | null {
  const areas = all_rows<AreaRef>(
    'SELECT id FROM parking_areas WHERE vehicle_type_id = ? AND is_active = 1 ORDER BY id',
    vehicle_type_id,
  );
  for (const area of areas) {
    const slots: SlotRow[] = all_rows<SlotRow>(
      'SELECT id, area_id, slot_index, status FROM parking_slots WHERE area_id = ? ORDER BY slot_index',
      area.id,
    );
    for (let index = 0; index < slots.length; index += 1) {
      if (slots[index].status === 'available') {
        return { area_id: area.id, slot_id: slots[index].id, slot_index: slots[index].slot_index };
      }
    }
  }
  return null;
}
