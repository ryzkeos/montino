export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function days_in_month(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parse_date_value(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > days_in_month(year, month)) return null;
  return { year, month, day };
}

export function to_date_value(parts: DateParts): string {
  return `${String(parts.year).padStart(4, '0')}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function add_days(parts: DateParts, amount: number): DateParts {
  const moved = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + amount));
  return { year: moved.getUTCFullYear(), month: moved.getUTCMonth() + 1, day: moved.getUTCDate() };
}

export function add_months(parts: DateParts, amount: number): DateParts {
  const index = parts.year * 12 + (parts.month - 1) + amount;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return { year, month, day: Math.min(parts.day, days_in_month(year, month)) };
}

export function weekday_of(parts: DateParts): number {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

export function same_date(left: DateParts | null, right: DateParts | null): boolean {
  return Boolean(left && right && left.year === right.year && left.month === right.month && left.day === right.day);
}

export function format_date_value(value: string): string {
  const parts = parse_date_value(value);
  if (!parts) return '';
  return `${MONTH_SHORT[parts.month - 1]} ${parts.day}, ${parts.year}`;
}

export function format_date_long(parts: DateParts): string {
  return `${WEEKDAY_NAMES[weekday_of(parts)]}, ${MONTH_NAMES[parts.month - 1]} ${parts.day}, ${parts.year}`;
}

export interface TimeParts {
  hour: number;
  minute: number;
}

export function parse_time_value(value: string): TimeParts | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function to_time_value(parts: TimeParts): string {
  return `${pad(parts.hour)}:${pad(parts.minute)}`;
}

export function to_hour12(hour24: number): number {
  return hour24 % 12 === 0 ? 12 : hour24 % 12;
}

export function to_hour24(hour12: number, is_pm: boolean): number {
  return (hour12 % 12) + (is_pm ? 12 : 0);
}

export function format_time_value(value: string): string {
  const parts = parse_time_value(value);
  if (!parts) return '';
  return `${to_hour12(parts.hour)}:${pad(parts.minute)} ${parts.hour >= 12 ? 'PM' : 'AM'}`;
}

export function split_date_time(value: string): { date: string; time: string } {
  const [date = '', time = ''] = value.split('T');
  return { date: parse_date_value(date) ? date : '', time: parse_time_value(time.slice(0, 5)) ? time.slice(0, 5) : '' };
}

export function join_date_time(date: string, time: string): string {
  return date && time ? `${date}T${time}` : '';
}
