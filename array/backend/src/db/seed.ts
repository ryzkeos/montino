import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { get_row, run_sql, with_transaction } from './connection.js';
import { hash_password } from '../services/password.js';

const DEFAULT_VEHICLE_TYPES = [
  { code: 'car', name: 'Car', initial_hours: 3, initial_fee: 6000, succeeding_fee: 2000, daily_max: 50000 },
  { code: 'motorcycle', name: 'Motorcycle', initial_hours: 3, initial_fee: 3000, succeeding_fee: 1000, daily_max: 25000 },
  { code: 'tricycle', name: 'Tricycle', initial_hours: 3, initial_fee: 4000, succeeding_fee: 1500, daily_max: 30000 },
  { code: 'van', name: 'Van', initial_hours: 3, initial_fee: 8000, succeeding_fee: 3000, daily_max: 70000 },
];

const DEFAULT_AREAS = [
  { code: 'CA', name: 'Car Zone A', vehicle: 'car', capacity: 40 },
  { code: 'CB', name: 'Car Zone B', vehicle: 'car', capacity: 30 },
  { code: 'MC', name: 'Motorcycle Zone', vehicle: 'motorcycle', capacity: 30 },
  { code: 'TR', name: 'Tricycle Zone', vehicle: 'tricycle', capacity: 12 },
  { code: 'VN', name: 'Van Zone', vehicle: 'van', capacity: 10 },
];

export function seed_defaults(options: { create_admin?: boolean } = {}): void {
  const now = new Date().toISOString();
  with_transaction(() => {
    if (!get_row('SELECT id FROM settings WHERE id = 1')) {
      run_sql(
        `INSERT INTO settings (id, business_name, branch_name, address, tin, ticket_prefix, currency_code, timezone,
           grace_minutes, lost_ticket_fee, vat_percent, discount_percent, updated_at)
         VALUES (1, 'Ayala Malls', 'Main Branch', '', '', 'AYL', 'PHP', 'Asia/Manila', 15, 20000, 12, 20, ?)`,
        now,
      );
    }

    if (!get_row('SELECT id FROM vehicle_types LIMIT 1')) {
      for (const type of DEFAULT_VEHICLE_TYPES) {
        run_sql(
          `INSERT INTO vehicle_types (code, name, initial_hours, initial_fee, succeeding_fee, daily_max, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          type.code, type.name, type.initial_hours, type.initial_fee, type.succeeding_fee, type.daily_max, now, now,
        );
      }
    }

    if (!get_row('SELECT id FROM parking_areas LIMIT 1')) {
      for (const area of DEFAULT_AREAS) {
        const type = get_row<{ id: number }>('SELECT id FROM vehicle_types WHERE code = ?', area.vehicle);
        if (!type) continue;
        const created = run_sql(
          'INSERT INTO parking_areas (code, name, vehicle_type_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          area.code, area.name, type.id, now, now,
        );
        for (let index = 0; index < area.capacity; index += 1) {
          run_sql('INSERT INTO parking_slots (area_id, slot_index) VALUES (?, ?)', created.id, index);
        }
      }
    }

    if (options.create_admin !== false && !get_row('SELECT id FROM users LIMIT 1')) {
      const generated = env.seed_admin_password === '';
      const password = generated ? crypto.randomBytes(9).toString('base64url') : env.seed_admin_password;
      run_sql(
        `INSERT INTO users (full_name, username, password_hash, role, created_at, updated_at)
         VALUES ('System Admin', ?, ?, 'admin', ?, ?)`,
        env.seed_admin_username, hash_password(password), now, now,
      );
      if (generated) {
        console.log(`first admin created. username: ${env.seed_admin_username} password: ${password}`);
        console.log('this password is shown once. change it after login.');
      } else {
        console.log(`first admin created. username: ${env.seed_admin_username}`);
      }
    }
  });
}
