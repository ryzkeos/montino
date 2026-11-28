import { db } from './connection.js';

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  business_name TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  tin TEXT NOT NULL DEFAULT '',
  ticket_prefix TEXT NOT NULL,
  currency_code TEXT NOT NULL DEFAULT 'PHP',
  timezone TEXT NOT NULL DEFAULT 'Asia/Manila',
  grace_minutes INTEGER NOT NULL DEFAULT 15 CHECK (grace_minutes >= 0),
  lost_ticket_fee INTEGER NOT NULL DEFAULT 0 CHECK (lost_ticket_fee >= 0),
  vat_percent REAL NOT NULL DEFAULT 12 CHECK (vat_percent >= 0 AND vat_percent <= 100),
  discount_percent REAL NOT NULL DEFAULT 20 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'attendant')),
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicle_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  initial_hours INTEGER NOT NULL CHECK (initial_hours >= 1),
  initial_fee INTEGER NOT NULL CHECK (initial_fee >= 0),
  succeeding_fee INTEGER NOT NULL CHECK (succeeding_fee >= 0),
  daily_max INTEGER NOT NULL DEFAULT 0 CHECK (daily_max >= 0),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS parking_areas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  vehicle_type_id INTEGER NOT NULL REFERENCES vehicle_types(id),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS parking_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  area_id INTEGER NOT NULL REFERENCES parking_areas(id),
  slot_index INTEGER NOT NULL CHECK (slot_index >= 0),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'blocked')),
  UNIQUE (area_id, slot_index)
);

CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_number TEXT NOT NULL UNIQUE,
  plate_number TEXT NOT NULL,
  vehicle_type_id INTEGER NOT NULL REFERENCES vehicle_types(id),
  area_id INTEGER NOT NULL REFERENCES parking_areas(id),
  slot_id INTEGER NOT NULL REFERENCES parking_slots(id),
  entry_at TEXT NOT NULL,
  entry_attendant_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'void')),
  exit_at TEXT,
  notes TEXT NOT NULL DEFAULT '',
  void_reason TEXT,
  voided_by INTEGER REFERENCES users(id),
  voided_at TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_active_plate ON tickets(plate_number) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_plate ON tickets(plate_number);
CREATE INDEX IF NOT EXISTS idx_tickets_entry_at ON tickets(entry_at);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  receipt_number TEXT NOT NULL UNIQUE,
  ticket_id INTEGER NOT NULL UNIQUE REFERENCES tickets(id),
  cashier_id INTEGER NOT NULL REFERENCES users(id),
  paid_at TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  parking_fee INTEGER NOT NULL,
  discount_type TEXT NOT NULL DEFAULT 'none' CHECK (discount_type IN ('none', 'pwd', 'senior')),
  discount_id_number TEXT NOT NULL DEFAULT '',
  discount_amount INTEGER NOT NULL DEFAULT 0,
  is_lost_ticket INTEGER NOT NULL DEFAULT 0,
  lost_ticket_fee INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL,
  vatable_amount INTEGER NOT NULL,
  vat_amount INTEGER NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('cash', 'gcash', 'card')),
  reference_number TEXT NOT NULL DEFAULT '',
  amount_tendered INTEGER NOT NULL,
  change_amount INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_payments_paid_at ON payments(paid_at);
CREATE INDEX IF NOT EXISTS idx_payments_cashier ON payments(cashier_id);

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  last_seq INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id INTEGER,
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at);
`;

function migrate_schema(): void {
  const columns = db.prepare('PRAGMA table_info(users)').all() as unknown as Array<{ name: string }>;
  const has = (name: string) => columns.some((column) => column.name === name);
  if (!has('email')) db.exec('ALTER TABLE users ADD COLUMN email TEXT');
  if (!has('avatar')) {
    db.exec('ALTER TABLE users ADD COLUMN avatar BLOB');
    db.exec('ALTER TABLE users ADD COLUMN avatar_mime TEXT');
    db.exec('ALTER TABLE users ADD COLUMN avatar_updated_at TEXT');
  }
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(LOWER(email)) WHERE email IS NOT NULL AND email <> ''");
}

export function create_schema(): void {
  db.exec(SCHEMA_SQL);
  migrate_schema();
}
