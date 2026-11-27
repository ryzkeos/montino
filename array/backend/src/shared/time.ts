export function now_iso(): string {
  return new Date().toISOString();
}

function zone_parts(date: Date, time_zone: string): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: time_zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const values: Record<string, number> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') values[part.type] = Number(part.value);
  }
  return { year: values.year, month: values.month, day: values.day, hour: values.hour, minute: values.minute, second: values.second };
}

function zone_offset_ms(date: Date, time_zone: string): number {
  const p = zone_parts(date, time_zone);
  const as_utc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return as_utc - Math.floor(date.getTime() / 1000) * 1000;
}

export function local_date_key(date: Date, time_zone: string): string {
  const p = zone_parts(date, time_zone);
  return `${p.year}${String(p.month).padStart(2, '0')}${String(p.day).padStart(2, '0')}`;
}

export function local_day_start_utc(date_text: string, time_zone: string): string {
  const [year, month, day] = date_text.split('-').map(Number);
  const guess = new Date(Date.UTC(year, month - 1, day));
  const offset = zone_offset_ms(guess, time_zone);
  return new Date(guess.getTime() - offset).toISOString();
}

export function today_text(time_zone: string): string {
  const key = local_date_key(new Date(), time_zone);
  return `${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6, 8)}`;
}

export function add_days_text(date_text: string, days: number): string {
  const [year, month, day] = date_text.split('-').map(Number);
  const moved = new Date(Date.UTC(year, month - 1, day + days));
  return moved.toISOString().slice(0, 10);
}
