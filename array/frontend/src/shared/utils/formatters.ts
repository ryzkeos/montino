import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '../../config/app_config';

export const MISSING_TEXT = 'N/A';

let active_timezone = DEFAULT_TIMEZONE;
let active_currency = DEFAULT_CURRENCY;

export function set_format_context(timezone: string, currency: string): void {
  active_timezone = timezone;
  active_currency = currency;
}

export function format_money(minor: number | null | undefined, currency?: string): string {
  if (minor === null || minor === undefined || Number.isNaN(minor)) return MISSING_TEXT;
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: currency ?? active_currency }).format(minor / 100);
}

export function format_datetime(iso: string | null | undefined): string {
  if (!iso) return MISSING_TEXT;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return MISSING_TEXT;
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: active_timezone }).format(date);
}

export function format_number(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return MISSING_TEXT;
  return new Intl.NumberFormat('en-PH').format(value);
}

export function format_percent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return MISSING_TEXT;
  return `${new Intl.NumberFormat('en-PH', { maximumFractionDigits: 2 }).format(value)}%`;
}

export function format_duration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return MISSING_TEXT;
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} d`);
  if (hours) parts.push(`${hours} h`);
  if (mins || parts.length === 0) parts.push(`${mins} min`);
  return parts.join(' ');
}

export function minutes_since(iso: string): number {
  return Math.max(0, Math.ceil((Date.now() - new Date(iso).getTime()) / 60000));
}

export function text_or_missing(value: string | null | undefined): string {
  return value && value.trim() !== '' ? value : MISSING_TEXT;
}

export function pesos_to_centavos(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, '');
  if (cleaned === '' || !/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export function centavos_to_pesos_text(minor: number): string {
  return (minor / 100).toFixed(2);
}

export function initials_of(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || 'U';
}

export function today_input_value(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: active_timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
