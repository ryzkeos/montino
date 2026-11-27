import { run_sql } from '../db/connection.js';

export function log_activity(
  user_id: number | null,
  action: string,
  entity: string,
  entity_id: number | null,
  detail = '',
): void {
  run_sql(
    'INSERT INTO activity_logs (user_id, action, entity, entity_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    user_id,
    action,
    entity,
    entity_id,
    detail,
    new Date().toISOString(),
  );
}
