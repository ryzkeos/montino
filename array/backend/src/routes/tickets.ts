import { Router } from 'express';
import { z } from 'zod';
import { require_auth, require_role } from '../middleware/auth.js';
import { AppError } from '../shared/app_error.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_id, parse_input, parse_page } from '../shared/validate.js';
import {
  find_active_ticket_by_query,
  issue_ticket,
  list_tickets,
  pay_ticket,
  quote_ticket,
  require_ticket,
  void_ticket,
} from '../services/ticket_service.js';
import { get_row } from '../db/connection.js';
import type { UserRow } from '../types/index.js';

export const tickets_router = Router();
tickets_router.use(require_auth);

const plate_rule = z
  .string({ message: 'Enter The Plate Number' })
  .transform((value) => value.toUpperCase().replace(/[\s-]+/g, ''))
  .pipe(z.string().min(2, 'Enter The Plate Number').max(10, 'Use 10 Characters Or Fewer').regex(/^[A-Z0-9]+$/, 'Use Letters And Numbers Only'));

const issue_schema = z.object({
  plate_number: plate_rule,
  vehicle_type_id: z.number({ message: 'Choose A Vehicle Type' }).int().positive('Choose A Vehicle Type').optional(),
  slot_id: z.number({ message: 'Choose A Slot' }).int().positive('Choose A Slot').optional(),
  notes: z.string().trim().max(200, 'Use 200 Characters Or Fewer').default(''),
}).refine((value) => value.vehicle_type_id !== undefined || value.slot_id !== undefined, {
  message: 'Choose A Vehicle Type',
  path: ['vehicle_type_id'],
});

const quote_schema = z.object({
  is_lost_ticket: z.boolean().default(false),
  discount_type: z.enum(['none', 'pwd', 'senior']).default('none'),
});

const pay_schema = quote_schema.extend({
  discount_id_number: z.string().trim().max(40).default(''),
  method: z.enum(['cash', 'gcash', 'card'], { message: 'Choose A Payment Method' }),
  amount_tendered: z.number({ message: 'Enter The Cash Received' }).int().min(0).max(100000000).default(0),
  reference_number: z.string().trim().max(60).default(''),
});

const void_schema = z.object({ reason: z.string().trim().min(5, 'Enter At Least 5 Characters').max(200) });

tickets_router.get(
  '/',
  async_handler((req, res) => {
    const { page, page_size, offset } = parse_page(req.query);
    const status = String(req.query.status ?? 'all');
    if (!['all', 'active', 'completed', 'void'].includes(status)) throw new AppError(400, 'Invalid Status', 'invalid_status');
    const search = String(req.query.search ?? '').trim().slice(0, 40);
    const { items, total } = list_tickets({ status, search, limit: page_size, offset });
    res.json({ items, total, page, page_size });
  }),
);

tickets_router.get(
  '/lookup',
  async_handler((req, res) => {
    const query = String(req.query.q ?? '').trim();
    if (query.length < 2) throw new AppError(400, 'Enter A Ticket Number Or Plate Number', 'validation_failed', { q: 'Enter A Ticket Number Or Plate Number' });
    const ticket = find_active_ticket_by_query(query);
    if (!ticket) throw new AppError(404, 'No Active Ticket Matches This Search', 'ticket_not_found');
    res.json({ ticket });
  }),
);

tickets_router.post(
  '/',
  async_handler((req, res) => {
    const input = parse_input(issue_schema, req.body);
    const ticket = issue_ticket(input, (req.user as UserRow).id);
    res.status(201).json({ ticket });
  }),
);

tickets_router.get(
  '/:id',
  async_handler((req, res) => {
    res.json({ ticket: require_ticket(parse_id(req.params.id)) });
  }),
);

tickets_router.post(
  '/:id/quote',
  async_handler((req, res) => {
    const input = parse_input(quote_schema, req.body);
    const ticket = require_ticket(parse_id(req.params.id));
    if (ticket.status !== 'active') throw new AppError(409, 'This Ticket Is Already Closed', 'ticket_closed');
    res.json({ quote: quote_ticket(ticket, input.is_lost_ticket, input.discount_type) });
  }),
);

tickets_router.post(
  '/:id/pay',
  async_handler((req, res) => {
    const input = parse_input(pay_schema, req.body);
    const ticket_id = parse_id(req.params.id);
    const result = pay_ticket(ticket_id, input, (req.user as UserRow).id);
    const payment = get_row<{ id: number }>('SELECT id FROM payments WHERE id = ?', result.payment_id);
    res.status(201).json({ payment_id: payment?.id ?? result.payment_id });
  }),
);

tickets_router.post(
  '/:id/void',
  require_role('admin'),
  async_handler((req, res) => {
    const input = parse_input(void_schema, req.body);
    res.json({ ticket: void_ticket(parse_id(req.params.id), input.reason, (req.user as UserRow).id) });
  }),
);
