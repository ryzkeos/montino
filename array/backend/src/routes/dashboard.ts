import { Router } from 'express';
import { get_row } from '../db/connection.js';
import { require_auth } from '../middleware/auth.js';
import { async_handler } from '../shared/async_handler.js';
import { add_days_text, local_day_start_utc, today_text } from '../shared/time.js';
import { list_area_slots, list_areas } from '../services/area_service.js';
import { get_settings } from '../services/settings_service.js';
import type { UserRow } from '../types/index.js';

export const dashboard_router = Router();
dashboard_router.use(require_auth);

dashboard_router.get(
  '/',
  async_handler((req, res) => {
    const user = req.user as UserRow;
    const settings = get_settings();
    const today = today_text(settings.timezone);
    const start = local_day_start_utc(today, settings.timezone);
    const end = local_day_start_utc(add_days_text(today, 1), settings.timezone);
    const areas = list_areas().map((area) => ({ ...area, slots: list_area_slots(area.id) }));

    const entries_today = get_row<{ count: number }>('SELECT COUNT(*) AS count FROM tickets WHERE entry_at >= ? AND entry_at < ?', start, end)?.count ?? 0;
    const own_filter = user.role === 'admin' ? '' : ' AND cashier_id = ?';
    const own_params = user.role === 'admin' ? [] : [user.id];
    const revenue = get_row<{ count: number; total: number }>(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS total FROM payments WHERE paid_at >= ? AND paid_at < ?${own_filter}`,
      start, end, ...own_params,
    );

    const totals = areas.filter((area) => area.is_active).reduce(
      (sum, area) => ({
        capacity: sum.capacity + area.capacity - area.blocked,
        occupied: sum.occupied + area.occupied,
        available: sum.available + area.available,
      }),
      { capacity: 0, occupied: 0, available: 0 },
    );

    res.json({
      stats: {
        active_vehicles: totals.occupied,
        available_slots: totals.available,
        total_slots: totals.capacity,
        entries_today,
        exits_today: revenue?.count ?? 0,
        revenue_today: revenue?.total ?? 0,
        revenue_scope: user.role === 'admin' ? 'all' : 'own',
      },
      areas,
      currency_code: settings.currency_code,
    });
  }),
);
