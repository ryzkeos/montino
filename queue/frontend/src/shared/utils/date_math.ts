export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const long_date_formatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function parse_iso_date(value: string | null | undefined): DateParts | null {
  const match = value ? ISO_PATTERN.exec(value) : null;
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const check = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const valid =
    check.getUTCFullYear() === parts.year && check.getUTCMonth() === parts.month - 1 && check.getUTCDate() === parts.day;
  return valid ? parts : null;
}

export function to_iso_date(parts: DateParts): string {
  const month = String(parts.month).padStart(2, '0');
  const day = String(parts.day).padStart(2, '0');
  return `${String(parts.year).padStart(4, '0')}-${month}-${day}`;
}

export function days_in_month(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function shift_days(iso: string, days: number): string {
  const parts = parse_iso_date(iso);
  if (!parts) return iso;
  const next = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return to_iso_date({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() });
}

export function set_month_year(iso: string, month: number, year: number): string {
  const parts = parse_iso_date(iso);
  if (!parts) return iso;
  const day = Math.min(parts.day, days_in_month(year, month));
  return to_iso_date({ year, month, day });
}

export function shift_months(iso: string, months: number): string {
  const parts = parse_iso_date(iso);
  if (!parts) return iso;
  const index = parts.year * 12 + (parts.month - 1) + months;
  return set_month_year(iso, (index % 12) + 1, Math.floor(index / 12));
}

export function weekday_index(iso: string): number {
  const parts = parse_iso_date(iso);
  if (!parts) return 0;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

export interface MonthCell {
  iso: string;
  in_month: boolean;
}

export function month_cells(year: number, month: number): MonthCell[] {
  const first = to_iso_date({ year, month, day: 1 });
  const start = shift_days(first, -weekday_index(first));
  return Array.from({ length: 42 }, (_, index) => {
    const iso = shift_days(start, index);
    return { iso, in_month: parse_iso_date(iso)?.month === month };
  });
}

export function format_long_date(iso: string): string {
  const parts = parse_iso_date(iso);
  if (!parts) return iso;
  return long_date_formatter.format(new Date(Date.UTC(parts.year, parts.month - 1, parts.day)));
}

export function clamp_date(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}
