import { get_row } from '../db/connection.js';
import type { SettingsRow } from '../types/index.js';

export function get_settings(): SettingsRow {
  const row = get_row<SettingsRow>('SELECT * FROM settings WHERE id = 1');
  if (!row) throw new Error('settings_missing');
  return row;
}
