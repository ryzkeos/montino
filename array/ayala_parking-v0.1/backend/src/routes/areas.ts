import { Router } from 'express';
import { z } from 'zod';
import { get_row, run_sql, with_transaction } from '../db/connection.js';
import { require_auth, require_role } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_id, parse_input } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import { list_areas, list_area_slots } from '../services/area_service.js';

export const areas_router = Router();
areas_router.use(require_auth);

const create_schema = z.object({
  code: z.string().trim().toUpperCase().min(2, 'Use 2 To 4 Characters').max(4, 'Use 2 To 4 Characters').regex(/^[A-Z0-9]+$/, 'Use Letters And Numbers'),
  name: z.string().trim().min(2, 'Enter The Name').max(40),
  vehicle_type_id: z.number({ message: 'Choose A Vehicle Type' }).int().positive('Choose A Vehicle Type'),
  capacity: z.number({ message: 'Enter A Number' }).int('Use A Whole Number').min(1, 'Use At Least 1 Slot').max(500, 'Use 500 Slots Or Fewer'),
});

const update_schema = z.object({
  name: z.string().trim().min(2, 'Enter The Name').max(40),
  capacity: z.number({ message: 'Enter A Number' }).int('Use A Whole Number').min(1, 'Use At Least 1 Slot').max(500, 'Use 500 Slots Or Fewer'),
  is_active: z.boolean(),
});

const slot_schema = z.object({ status: z.enum(['available', 'blocked'], { message: 'Choose A Status' }) });

areas_router.get(
  '/',
  async_handler((_req, res) => {
    res.json({ items: list_areas() });
  }),
);

areas_router.get(
  '/:id/slots',
  async_handler((req, res) => {
    const id = parse_id(req.params.id);
    if (!get_row('SELECT id FROM parking_areas WHERE id = ?', id)) throw new AppError(404, 'Area Not Found', 'not_found');
    res.json({ items: list_area_slots(id) });
  }),
);

areas_router.post(
  '/',
  require_role('admin'),
  async_handler((req, res) => {
    const input = parse_input(create_schema, req.body);
    if (!get_row('SELECT id FROM vehicle_types WHERE id = ?', input.vehicle_type_id)) {
      throw new AppError(400, 'Choose A Vehicle Type', 'validation_failed', { vehicle_type_id: 'Choose A Vehicle Type' });
    }
    if (get_row('SELECT id FROM parking_areas WHERE code = ?', input.code)) {
      throw new AppError(409, 'This Code Is Already Used', 'validation_failed', { code: 'This Code Is Already Used' });
    }
    if (get_row('SELECT id FROM parking_areas WHERE LOWER(name) = LOWER(?)', input.name)) {
      throw new AppError(409, 'This Name Is Already Used', 'validation_failed', { name: 'This Name Is Already Used' });
    }
    const area_id = with_transaction(() => {
      const now = new Date().toISOString();
      const created = run_sql(
        'INSERT INTO parking_areas (code, name, vehicle_type_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        input.code, input.name, input.vehicle_type_id, now, now,
      );
      for (let index = 0; index < input.capacity; index += 1) {
        run_sql('INSERT INTO parking_slots (area_id, slot_index) VALUES (?, ?)', created.id, index);
      }
      log_activity(req.user!.id, 'area_created', 'area', created.id, `${input.name} ${input.capacity} slots`);
      return created.id;
    });
    res.status(201).json({ item: list_areas().find((area) => area.id === area_id) });
  }),
);

areas_router.patch(
  '/:id',
  require_role('admin'),
  async_handler((req, res) => {
    const id = parse_id(req.params.id);
    const input = parse_input(update_schema, req.body);
    if (!get_row('SELECT id FROM parking_areas WHERE id = ?', id)) throw new AppError(404, 'Area Not Found', 'not_found');
    if (get_row('SELECT id FROM parking_areas WHERE LOWER(name) = LOWER(?) AND id <> ?', input.name, id)) {
      throw new AppError(409, 'This Name Is Already Used', 'validation_failed', { name: 'This Name Is Already Used' });
    }
    with_transaction(() => {
      const current = get_row<{ count: number }>('SELECT COUNT(*) AS count FROM parking_slots WHERE area_id = ?', id)?.count ?? 0;
      if (input.capacity < current) {
        throw new AppError(400, 'Capacity Can Only Grow. Block Slots To Reduce Space', 'validation_failed', {
          capacity: 'Capacity Can Only Grow. Block Slots To Reduce Space',
        });
      }
      if (!input.is_active) {
        const busy = get_row<{ count: number }>("SELECT COUNT(*) AS count FROM parking_slots WHERE area_id = ? AND status = 'occupied'", id)?.count ?? 0;
        if (busy > 0) throw new AppError(409, 'Clear Parked Vehicles Before Closing This Area', 'area_busy');
      }
      for (let index = current; index < input.capacity; index += 1) {
        run_sql('INSERT INTO parking_slots (area_id, slot_index) VALUES (?, ?)', id, index);
      }
      run_sql('UPDATE parking_areas SET name = ?, is_active = ?, updated_at = ? WHERE id = ?', input.name, input.is_active ? 1 : 0, new Date().toISOString(), id);
      log_activity(req.user!.id, 'area_updated', 'area', id, `${input.name} ${input.capacity} slots`);
    });
    res.json({ item: list_areas().find((area) => area.id === id) });
  }),
);

areas_router.patch(
  '/:id/slots/:slot_id',
  require_role('admin'),
  async_handler((req, res) => {
    const area_id = parse_id(req.params.id);
    const slot_id = parse_id(req.params.slot_id);
    const input = parse_input(slot_schema, req.body);
    const slot = get_row<{ id: number; status: string; slot_index: number }>('SELECT id, status, slot_index FROM parking_slots WHERE id = ? AND area_id = ?', slot_id, area_id);
    if (!slot) throw new AppError(404, 'Slot Not Found', 'not_found');
    if (slot.status === 'occupied') throw new AppError(409, 'This Slot Has A Parked Vehicle', 'slot_busy');
    run_sql('UPDATE parking_slots SET status = ? WHERE id = ?', input.status, slot_id);
    log_activity(req.user!.id, 'slot_updated', 'slot', slot_id, `area ${area_id} slot ${slot.slot_index + 1} ${input.status}`);
    res.json({ items: list_area_slots(area_id) });
  }),
);

