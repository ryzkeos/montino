import { Router } from 'express';
import { z } from 'zod';
import { run_sql } from '../db/connection.js';
import { require_auth, require_role } from '../middleware/auth.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_input } from '../shared/validate.js';
import { log_activity } from '../services/activity_log.js';
import { get_settings } from '../services/settings_service.js';

export const settings_router = Router();
settings_router.use(require_auth);

const timezone_rule = z.string().trim().refine((value) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}, 'Use A Valid Time Zone Like Asia/Manila');

const update_schema = z.object({
  business_name: z.string().trim().min(2, 'Enter The Business Name').max(80),
  branch_name: z.string().trim().min(2, 'Enter The Branch Name').max(80),
  address: z.string().trim().max(160).default(''),
  tin: z.string().trim().max(30).default(''),
  ticket_prefix: z.string().trim().toUpperCase().min(2, 'Use 2 To 5 Characters').max(5, 'Use 2 To 5 Characters').regex(/^[A-Z0-9]+$/, 'Use Letters And Numbers'),
  currency_code: z.string().trim().toUpperCase().length(3, 'Use A 3 Letter Code'),
  timezone: timezone_rule,
  grace_minutes: z.number({ message: 'Enter A Number' }).int('Use A Whole Number').min(0).max(240),
  lost_ticket_fee: z.number({ message: 'Enter A Number' }).int('Use Whole Centavos').min(0).max(100000000),
  vat_percent: z.number({ message: 'Enter A Number' }).min(0).max(100),
  discount_percent: z.number({ message: 'Enter A Number' }).min(0).max(100),
});

settings_router.get(
  '/',
  async_handler((_req, res) => {
    res.json({ settings: get_settings() });
  }),
);

settings_router.put(
  '/',
  require_role('admin'),
  async_handler((req, res) => {
    const input = parse_input(update_schema, req.body);
    run_sql(
      `UPDATE settings SET business_name = ?, branch_name = ?, address = ?, tin = ?, ticket_prefix = ?, currency_code = ?, timezone = ?,
         grace_minutes = ?, lost_ticket_fee = ?, vat_percent = ?, discount_percent = ?, updated_at = ? WHERE id = 1`,
      input.business_name, input.branch_name, input.address, input.tin, input.ticket_prefix, input.currency_code, input.timezone,
      input.grace_minutes, input.lost_ticket_fee, input.vat_percent, input.discount_percent, new Date().toISOString(),
    );
    log_activity(req.user!.id, 'settings_updated', 'settings', 1);
    res.json({ settings: get_settings() });
  }),
);
