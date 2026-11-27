import { Router } from 'express';
import { all_rows, get_row } from '../db/connection.js';
import { require_auth } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { add_days_text, local_day_start_utc } from '../shared/time.js';
import { parse_id, parse_page } from '../shared/validate.js';
import { get_settings } from '../services/settings_service.js';
import { require_ticket } from '../services/ticket_service.js';
import type { UserRow } from '../types/index.js';

export const payments_router = Router();
payments_router.use(require_auth);

const PAYMENT_SELECT = `
  SELECT p.*, t.ticket_number, t.plate_number, t.entry_at, t.exit_at, vt.name AS vehicle_type_name,
         u.full_name AS cashier_name
  FROM payments p
  JOIN tickets t ON t.id = p.ticket_id
  JOIN vehicle_types vt ON vt.id = t.vehicle_type_id
  JOIN users u ON u.id = p.cashier_id
`;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

payments_router.get(
  '/',
  async_handler((req, res) => {
    const user = req.user as UserRow;
    const { page, page_size, offset } = parse_page(req.query);
    const settings = get_settings();
    const where: string[] = [];
    const params: (string | number)[] = [];

    const from = String(req.query.from ?? '');
    const to = String(req.query.to ?? '');
    if (from) {
      if (!DATE_PATTERN.test(from)) throw new AppError(400, 'Use A Valid Start Date', 'validation_failed');
      where.push('p.paid_at >= ?');
      params.push(local_day_start_utc(from, settings.timezone));
    }
    if (to) {
      if (!DATE_PATTERN.test(to)) throw new AppError(400, 'Use A Valid End Date', 'validation_failed');
      where.push('p.paid_at < ?');
      params.push(local_day_start_utc(add_days_text(to, 1), settings.timezone));
    }
    const vehicle_type_id = Number(req.query.vehicle_type_id);
    if (Number.isInteger(vehicle_type_id) && vehicle_type_id > 0) {
      where.push('t.vehicle_type_id = ?');
      params.push(vehicle_type_id);
    }
    const method = String(req.query.method ?? '');
    if (['cash', 'gcash', 'card'].includes(method)) {
      where.push('p.method = ?');
      params.push(method);
    }
    const cashier_id = user.role === 'admin' ? Number(req.query.cashier_id) : user.id;
    if (Number.isInteger(cashier_id) && cashier_id > 0) {
      where.push('p.cashier_id = ?');
      params.push(cashier_id);
    }
    const search = String(req.query.search ?? '').trim().toUpperCase().slice(0, 40);
    if (search) {
      where.push('(UPPER(p.receipt_number) LIKE ? OR UPPER(t.ticket_number) LIKE ? OR t.plate_number LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search.replace(/[\s-]+/g, '')}%`);
    }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const summary = get_row<{ count: number; total_amount: number; discount_total: number; lost_total: number }>(
      `SELECT COUNT(*) AS count, COALESCE(SUM(p.total_amount), 0) AS total_amount,
              COALESCE(SUM(p.discount_amount), 0) AS discount_total, COALESCE(SUM(p.lost_ticket_fee), 0) AS lost_total
       FROM payments p JOIN tickets t ON t.id = p.ticket_id ${clause}`,
      ...params,
    );
    const items = all_rows(`${PAYMENT_SELECT} ${clause} ORDER BY p.paid_at DESC, p.id DESC LIMIT ? OFFSET ?`, ...params, page_size, offset);
    res.json({ items, total: summary?.count ?? 0, page, page_size, summary });
  }),
);

payments_router.get(
  '/:id',
  async_handler((req, res) => {
    const user = req.user as UserRow;
    const payment = get_row<{ ticket_id: number; cashier_id: number }>(`${PAYMENT_SELECT} WHERE p.id = ?`, parse_id(req.params.id));
    if (!payment) throw new AppError(404, 'Receipt Not Found', 'not_found');
    if (user.role !== 'admin' && payment.cashier_id !== user.id) {
      throw new AppError(403, 'You Do Not Have Access To This Receipt', 'forbidden');
    }
    const settings = get_settings();
    res.json({
      payment,
      ticket: require_ticket(payment.ticket_id),
      business: {
        business_name: settings.business_name,
        branch_name: settings.branch_name,
        address: settings.address,
        tin: settings.tin,
        currency_code: settings.currency_code,
        timezone: settings.timezone,
      },
    });
  }),
);
