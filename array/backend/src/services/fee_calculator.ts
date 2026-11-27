import type { DiscountType, Quote, RateRule, SettingsRow } from '../types/index.js';

function fee_for_hours(hours: number, rate: RateRule): number {
  const base = hours <= rate.initial_hours ? rate.initial_fee : rate.initial_fee + (hours - rate.initial_hours) * rate.succeeding_fee;
  return rate.daily_max > 0 ? Math.min(base, rate.daily_max) : base;
}

export function compute_parking_fee(duration_minutes: number, rate: RateRule): number {
  if (duration_minutes <= 0) return 0;
  if (rate.daily_max <= 0) return fee_for_hours(Math.ceil(duration_minutes / 60), rate);
  const full_days = Math.floor(duration_minutes / 1440);
  const remainder = duration_minutes - full_days * 1440;
  const remainder_fee = remainder === 0 ? 0 : fee_for_hours(Math.ceil(remainder / 60), rate);
  return full_days * rate.daily_max + remainder_fee;
}

interface QuoteInput {
  entry_at: string;
  exit_at: string;
  rate: RateRule;
  settings: SettingsRow;
  is_lost_ticket: boolean;
  discount_type: DiscountType;
}

export function build_quote(input: QuoteInput): Quote {
  const { entry_at, exit_at, rate, settings, is_lost_ticket, discount_type } = input;
  const elapsed_ms = Math.max(0, new Date(exit_at).getTime() - new Date(entry_at).getTime());
  const duration_minutes = Math.ceil(elapsed_ms / 60000);
  const grace_applied = duration_minutes <= settings.grace_minutes;
  const parking_fee = grace_applied ? 0 : compute_parking_fee(duration_minutes, rate);
  const discount_percent = discount_type === 'none' ? 0 : settings.discount_percent;
  const discount_amount = Math.round((parking_fee * discount_percent) / 100);
  const lost_ticket_fee = is_lost_ticket ? settings.lost_ticket_fee : 0;
  const total_amount = parking_fee - discount_amount + lost_ticket_fee;
  const vat_amount = Math.round((total_amount * settings.vat_percent) / (100 + settings.vat_percent));
  return {
    entry_at,
    exit_at,
    duration_minutes,
    parking_fee,
    discount_type,
    discount_percent,
    discount_amount,
    is_lost_ticket,
    lost_ticket_fee,
    total_amount,
    vatable_amount: total_amount - vat_amount,
    vat_percent: settings.vat_percent,
    vat_amount,
    grace_applied,
  };
}
