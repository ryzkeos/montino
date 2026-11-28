export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export interface TimeParts {
  hour: number;
  minute: number;
}

const pad = (value: number, size = 2): string => String(value).padStart(size, "0");

export const parse_date = (value: string): DateParts | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return { year, month, day };
};

export const to_iso_date = (year: number, month: number, day: number): string => `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

const iso_from_date = (date: Date): string => to_iso_date(date.getFullYear(), date.getMonth() + 1, date.getDate());

export const today_iso = (): string => iso_from_date(new Date());

export const days_in_month = (year: number, month: number): number => new Date(year, month, 0).getDate();

export const add_days_iso = (iso: string, amount: number): string => {
  const parts = parse_date(iso) ?? parse_date(today_iso()) as DateParts;
  return iso_from_date(new Date(parts.year, parts.month - 1, parts.day + amount));
};

export const add_months_iso = (iso: string, amount: number): string => {
  const parts = parse_date(iso) ?? parse_date(today_iso()) as DateParts;
  const target = new Date(parts.year, parts.month - 1 + amount, 1);
  const day = Math.min(parts.day, days_in_month(target.getFullYear(), target.getMonth() + 1));
  return to_iso_date(target.getFullYear(), target.getMonth() + 1, day);
};

export const set_month_year_iso = (iso: string, month: number, year: number): string => {
  const parts = parse_date(iso) ?? parse_date(today_iso()) as DateParts;
  return to_iso_date(year, month, Math.min(parts.day, days_in_month(year, month)));
};

export const month_grid = (year: number, month: number): string[] => {
  const first = new Date(year, month - 1, 1);
  const start = new Date(year, month - 1, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, index) => iso_from_date(new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)));
};

const FULL_DATE = new Intl.DateTimeFormat("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export const full_date_label = (iso: string): string => {
  const parts = parse_date(iso);
  return parts ? FULL_DATE.format(new Date(parts.year, parts.month - 1, parts.day)) : "";
};

export const month_label = (year: number, month: number): string =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));

export const month_options = (): { value: string; label: string }[] =>
  Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1),
    label: new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(2000, index, 1)),
  }));

export const year_options = (around: number): { value: string; label: string }[] => {
  const current = new Date().getFullYear();
  const first = Math.min(current - 100, around);
  const last = Math.max(current + 30, around);
  return Array.from({ length: last - first + 1 }, (_, index) => ({ value: String(first + index), label: String(first + index) }));
};

export const parse_time = (value: string): TimeParts | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour <= 23 && minute <= 59 ? { hour, minute } : null;
};

export const to_time_value = (hour: number, minute: number): string => `${pad(hour)}:${pad(minute)}`;

export const to_12_hour = (hour: number): { hour12: number; pm: boolean } => ({ hour12: hour % 12 === 0 ? 12 : hour % 12, pm: hour >= 12 });

export const to_24_hour = (hour12: number, pm: boolean): number => (hour12 % 12) + (pm ? 12 : 0);

export const format_time_12 = (value: string): string => {
  const parts = parse_time(value);
  if (!parts) return "";
  const { hour12, pm } = to_12_hour(parts.hour);
  return `${hour12}:${pad(parts.minute)} ${pm ? "PM" : "AM"}`;
};
