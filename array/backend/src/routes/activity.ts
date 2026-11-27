import { Router } from 'express';
import { all_rows, get_row } from '../db/connection.js';
import { require_auth, require_role } from '../middleware/auth.js';
import { async_handler } from '../shared/async_handler.js';
import { parse_page } from '../shared/validate.js';

export const activity_router = Router();
activity_router.use(require_auth, require_role('admin'));

activity_router.get(
  '/',
  async_handler((req, res) => {
    const { page, page_size, offset } = parse_page(req.query);
    const total = get_row<{ count: number }>('SELECT COUNT(*) AS count FROM activity_logs')?.count ?? 0;
    const items = all_rows(
      `SELECT l.id, l.action, l.entity, l.entity_id, l.detail, l.created_at, u.full_name AS user_name
       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id
       ORDER BY l.id DESC LIMIT ? OFFSET ?`,
      page_size, offset,
    );
    res.json({ items, total, page, page_size });
  }),
);
