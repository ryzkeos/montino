import { all_rows, get_row, run_sql, with_transaction } from './connection.js';
import { create_schema } from './schema.js';
import { seed_admin } from './seed_admin.js';
import { seed_defaults } from './seed.js';
import { build_quote } from '../services/fee_calculator.js';
import { hash_password } from '../services/password.js';
import { get_settings } from '../services/settings_service.js';
import { local_date_key, local_day_start_utc } from '../shared/time.js';

interface TypeRow {
  id: number;
  code: string;
  initial_hours: number;
  initial_fee: number;
  succeeding_fee: number;
  daily_max: number;
}

interface AreaRow {
  id: number;
  vehicle_type_id: number;
}

interface SlotRef {
  id: number;
  area_id: number;
}

type Kind = 'completed' | 'active' | 'void';
type Discount = 'none' | 'pwd' | 'senior';
type Method = 'cash' | 'gcash' | 'card';

interface Plan {
  kind: Kind;
  type: TypeRow;
  plate: string;
  entry_at: Date;
  exit_at: Date | null;
  attendant_id: number;
  cashier_id: number;
  slot: SlotRef | null;
  ticket_number: string;
  ticket_id: number;
}

const DAYS_BACK = 13;
const MINUTE = 60000;
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'attendant_123';
const LETTERS = 'ABCDEFGHJKLMNPRSTUVXYZ';

function make_random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = make_random(20261128);
const between = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1));
const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)] as T;

function weighted<T>(entries: Array<[T, number]>): T {
  const total = entries.reduce((sum, entry) => sum + entry[1], 0);
  let roll = random() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return (entries[entries.length - 1] as [T, number])[0];
}

const used_plates = new Set<string>();

function letters(count: number): string {
  return Array.from({ length: count }, () => LETTERS[Math.floor(random() * LETTERS.length)]).join('');
}

function digits(count: number): string {
  return String(between(0, 10 ** count - 1)).padStart(count, '0');
}

function make_plate(code: string): string {
  for (;;) {
    const plate = code === 'motorcycle' ? `${digits(3)} ${letters(3)}` : code === 'tricycle' ? `${letters(2)} ${digits(4)}` : `${letters(3)} ${digits(4)}`;
    if (!used_plates.has(plate)) {
      used_plates.add(plate);
      return plate;
    }
  }
}

function local_date_text(date: Date, time_zone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: time_zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function stay_minutes(): number {
  const band = weighted<[number, number]>([
    [[20, 90], 30],
    [[90, 240], 40],
    [[240, 480], 22],
    [[480, 840], 6],
    [[1500, 1800], 2],
  ]);
  return between(band[0], band[1]);
}

export function seed_info(): void {
  create_schema();
  seed_defaults({ create_admin: false });
  seed_admin();

  if (get_row('SELECT id FROM tickets LIMIT 1')) {
    console.log('demo data skipped, tickets already exist');
    return;
  }

  const settings = get_settings();
  const zone = settings.timezone;
  const now = new Date();
  const now_text = now.toISOString();

  const types = all_rows<TypeRow>('SELECT id, code, initial_hours, initial_fee, succeeding_fee, daily_max FROM vehicle_types ORDER BY id');
  const areas = all_rows<AreaRow>('SELECT id, vehicle_type_id FROM parking_areas ORDER BY id');
  const slots = all_rows<SlotRef>('SELECT id, area_id FROM parking_slots ORDER BY area_id, slot_index');
  const admin = get_row<{ id: number }>("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  if (!admin || types.length === 0 || areas.length === 0) throw new Error('run the backend once so the defaults exist');

  run_sql(
    "UPDATE settings SET branch_name = 'Manila Bay', address = 'Aseana Avenue, Parañaque City', tin = '000-123-456-000', updated_at = ? WHERE id = 1 AND address = ''",
    now_text,
  );

  const type_for = (code: string): TypeRow => types.find((type) => type.code === code) ?? (types[0] as TypeRow);
  const slots_of_type = (type: TypeRow): SlotRef[] => {
    const area_ids = new Set(areas.filter((area) => area.vehicle_type_id === type.id).map((area) => area.id));
    return slots.filter((slot) => area_ids.has(slot.area_id));
  };
  const pick_vehicle = (): TypeRow =>
    type_for(weighted<string>([['car', 55], ['motorcycle', 25], ['van', 12], ['tricycle', 8]]));

  with_transaction(() => {
    const staff = [
      { full_name: 'Maria Santos', username: 'maria.santos', active: 1, login_hours_ago: 2 },
      { full_name: 'Joel Reyes', username: 'joel.reyes', active: 1, login_hours_ago: 26 },
      { full_name: 'Ana Cruz', username: 'ana.cruz', active: 1, login_hours_ago: 50 },
      { full_name: 'Ramon Dizon', username: 'ramon.dizon', active: 0, login_hours_ago: 400 },
    ];
    const password_hash = hash_password(DEMO_PASSWORD);
    const attendant_ids: number[] = [];
    for (const person of staff) {
      const existing = get_row<{ id: number }>('SELECT id FROM users WHERE username = ?', person.username);
      let id = existing?.id ?? 0;
      if (!existing) {
        const created_at = new Date(now.getTime() - 30 * 24 * 60 * MINUTE).toISOString();
        id = run_sql(
          `INSERT INTO users (full_name, username, password_hash, role, is_active, last_login_at, created_at, updated_at, email)
           VALUES (?, ?, ?, 'attendant', ?, ?, ?, ?, ?)`,
          person.full_name,
          person.username,
          password_hash,
          person.active,
          new Date(now.getTime() - person.login_hours_ago * 60 * MINUTE).toISOString(),
          created_at,
          created_at,
          `${person.username}@ayalaparking.local`,
        ).id;
      }
      if (person.active === 1) attendant_ids.push(id);
    }

    const plans: Plan[] = [];
    const add_plan = (kind: Kind, entry_at: Date, exit_at: Date | null): void => {
      const type = pick_vehicle();
      plans.push({
        kind,
        type,
        plate: make_plate(type.code),
        entry_at,
        exit_at,
        attendant_id: pick(attendant_ids),
        cashier_id: pick(attendant_ids),
        slot: null,
        ticket_number: '',
        ticket_id: 0,
      });
    };

    for (let offset = DAYS_BACK; offset >= 1; offset -= 1) {
      const date_text = local_date_text(new Date(now.getTime() - offset * 24 * 60 * MINUTE), zone);
      const day_start = new Date(local_day_start_utc(date_text, zone)).getTime();
      const count = between(6, 10);
      for (let index = 0; index < count; index += 1) {
        const entry = new Date(day_start + between(8 * 60, 21 * 60) * MINUTE);
        add_plan('completed', entry, new Date(entry.getTime() + stay_minutes() * MINUTE));
      }
    }
    for (let index = 0; index < 6; index += 1) {
      const entry = new Date(now.getTime() - between(300, 540) * MINUTE);
      add_plan('completed', entry, new Date(entry.getTime() + between(30, 240) * MINUTE));
    }
    for (let index = 0; index < 18; index += 1) {
      add_plan('active', new Date(now.getTime() - between(10, 240) * MINUTE), null);
    }
    for (const days_ago of [5, 3, 0]) {
      const entry = new Date(now.getTime() - (days_ago === 0 ? 150 : days_ago * 24 * 60) * MINUTE);
      add_plan('void', entry, new Date(entry.getTime() + between(5, 15) * MINUTE));
    }

    plans.sort((a, b) => a.entry_at.getTime() - b.entry_at.getTime());

    const taken = new Set<number>();
    const ticket_counters = new Map<string, number>();
    for (const plan of plans) {
      const pool = slots_of_type(plan.type);
      if (plan.kind === 'active') {
        const free = pool.find((slot) => !taken.has(slot.id));
        if (!free) throw new Error('not enough slots for the demo data');
        taken.add(free.id);
        plan.slot = free;
      } else {
        plan.slot = pick(pool);
      }
      const key = local_date_key(plan.entry_at, zone);
      const next = (ticket_counters.get(`ticket:${key}`) ?? 0) + 1;
      ticket_counters.set(`ticket:${key}`, next);
      plan.ticket_number = `${settings.ticket_prefix}-${key}-${String(next).padStart(4, '0')}`;
    }

    for (const plan of plans) {
      const slot = plan.slot as SlotRef;
      const voided = plan.kind === 'void';
      const done = plan.kind !== 'active';
      plan.ticket_id = run_sql(
        `INSERT INTO tickets (ticket_number, plate_number, vehicle_type_id, area_id, slot_id, entry_at, entry_attendant_id,
           status, exit_at, notes, void_reason, voided_by, voided_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        plan.ticket_number,
        plan.plate,
        plan.type.id,
        slot.area_id,
        slot.id,
        plan.entry_at.toISOString(),
        plan.attendant_id,
        plan.kind,
        done && plan.exit_at ? plan.exit_at.toISOString() : null,
        '',
        voided ? pick(['Wrong plate entered', 'Customer left before parking', 'Duplicate ticket']) : null,
        voided ? admin.id : null,
        voided && plan.exit_at ? plan.exit_at.toISOString() : null,
        plan.entry_at.toISOString(),
      ).id;
      if (plan.kind === 'active') run_sql("UPDATE parking_slots SET status = 'occupied' WHERE id = ?", slot.id);
      run_sql(
        'INSERT INTO activity_logs (user_id, action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        plan.attendant_id,
        'ticket_issued',
        'ticket',
        plan.ticket_id,
        `${plan.ticket_number} ${plan.plate}`,
        plan.entry_at.toISOString(),
      );
      if (voided && plan.exit_at) {
        run_sql(
          'INSERT INTO activity_logs (user_id, action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          admin.id,
          'ticket_voided',
          'ticket',
          plan.ticket_id,
          `${plan.ticket_number}: demo void`,
          plan.exit_at.toISOString(),
        );
      }
    }

    const receipt_counters = new Map<string, number>();
    const paid = plans.filter((plan) => plan.kind === 'completed' && plan.exit_at).sort((a, b) => (a.exit_at as Date).getTime() - (b.exit_at as Date).getTime());
    for (const plan of paid) {
      const exit_at = plan.exit_at as Date;
      const discount: Discount = weighted<Discount>([['none', 85], ['senior', 9], ['pwd', 6]]);
      const lost = discount === 'none' && random() < 0.04;
      const quote = build_quote({
        entry_at: plan.entry_at.toISOString(),
        exit_at: exit_at.toISOString(),
        rate: plan.type,
        settings,
        is_lost_ticket: lost,
        discount_type: discount,
      });
      const method = weighted<Method>([['cash', 55], ['gcash', 30], ['card', 15]]);
      let tendered = quote.total_amount;
      let change = 0;
      let reference = '';
      if (quote.total_amount === 0) {
        tendered = 0;
      } else if (method === 'cash') {
        const options = [quote.total_amount, Math.ceil(quote.total_amount / 10000) * 10000, 50000, 100000].filter((value) => value >= quote.total_amount);
        tendered = pick(options);
        change = tendered - quote.total_amount;
      } else {
        reference = method === 'gcash' ? `GC${digits(11)}` : `AP${digits(6)}`;
      }
      const key = local_date_key(exit_at, zone);
      const next = (receipt_counters.get(`receipt:${key}`) ?? 0) + 1;
      receipt_counters.set(`receipt:${key}`, next);
      const receipt_number = `OR-${key}-${String(next).padStart(6, '0')}`;
      const inserted = run_sql(
        `INSERT INTO payments (receipt_number, ticket_id, cashier_id, paid_at, duration_minutes, parking_fee, discount_type,
           discount_id_number, discount_amount, is_lost_ticket, lost_ticket_fee, total_amount, vatable_amount, vat_amount,
           method, reference_number, amount_tendered, change_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        receipt_number,
        plan.ticket_id,
        plan.cashier_id,
        exit_at.toISOString(),
        quote.duration_minutes,
        quote.parking_fee,
        quote.discount_type,
        quote.discount_type === 'none' ? '' : `${quote.discount_type === 'pwd' ? 'PWD' : 'SC'}-${digits(6)}`,
        quote.discount_amount,
        quote.is_lost_ticket ? 1 : 0,
        quote.lost_ticket_fee,
        quote.total_amount,
        quote.vatable_amount,
        quote.vat_amount,
        method,
        reference,
        tendered,
        change,
      );
      run_sql(
        'INSERT INTO activity_logs (user_id, action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        plan.cashier_id,
        'payment_completed',
        'payment',
        inserted.id,
        `${receipt_number} ${plan.ticket_number} total ${quote.total_amount}`,
        exit_at.toISOString(),
      );
    }

    for (const [name, last_seq] of [...ticket_counters, ...receipt_counters]) {
      run_sql(
        'INSERT INTO counters (name, last_seq) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET last_seq = MAX(last_seq, excluded.last_seq)',
        name,
        last_seq,
      );
    }
  });

  const total = (sql: string): number => get_row<{ total: number }>(sql)?.total ?? 0;
  console.log(
    `demo data added at ${now_text}: ${total("SELECT COUNT(*) AS total FROM tickets WHERE status = 'completed'")} paid tickets, ` +
      `${total("SELECT COUNT(*) AS total FROM tickets WHERE status = 'active'")} parked now, ` +
      `${total("SELECT COUNT(*) AS total FROM tickets WHERE status = 'void'")} voided.`,
  );
  console.log(`attendant logins: maria.santos, joel.reyes, ana.cruz with password ${DEMO_PASSWORD}`);
  console.log('admin login: admin@local.com with password admin777 unless the seed env values changed it');
}
