import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  MONTH_NAMES,
  WEEKDAY_SHORT,
  add_days,
  add_months,
  days_in_month,
  format_date_long,
  format_date_value,
  parse_date_value,
  same_date,
  to_date_value,
  weekday_of,
  type DateParts,
} from '../../shared/utils/date_values';
import { format_text } from '../../shared/utils/format_text';
import { today_input_value } from '../../shared/utils/formatters';
import { Button } from './button';
import { Icon } from './icon';
import { IconButton } from './icon_button';
import { PickerSelect } from './picker_select';
import { Popover } from './popover';
import { Row } from './row';

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

interface DatePickerProps {
  value: DateParts | null;
  on_pick: (value: string) => void;
  on_clear: () => void;
}

const YEAR_SPAN = 10;

function DatePicker({ value, on_pick, on_clear }: DatePickerProps) {
  const today = useMemo(() => parse_date_value(today_input_value()) as DateParts, []);
  const [focus_date, set_focus_date] = useState<DateParts>(value ?? today);
  const grid_ref = useRef<HTMLDivElement>(null);
  const keyboard_ref = useRef(false);

  useEffect(() => {
    if (!keyboard_ref.current) return;
    keyboard_ref.current = false;
    grid_ref.current?.querySelector<HTMLElement>(`[data-day="${focus_date.day}"]`)?.focus();
  }, [focus_date]);

  const first_weekday = weekday_of({ ...focus_date, day: 1 });
  const total_days = days_in_month(focus_date.year, focus_date.month);
  const years = useMemo(() => {
    const base = today.year;
    const start = Math.min(base - YEAR_SPAN, focus_date.year);
    const end = Math.max(base + YEAR_SPAN, focus_date.year);
    return Array.from({ length: end - start + 1 }, (_, index) => ({ value: String(start + index), label: String(start + index) }));
  }, [today.year, focus_date.year]);

  const move = (next: DateParts, from_keyboard: boolean) => {
    keyboard_ref.current = from_keyboard;
    set_focus_date(next);
  };

  const set_month_or_year = (month: number, year: number) => {
    move({ year, month, day: Math.min(focus_date.day, days_in_month(year, month)) }, false);
  };

  const on_grid_key = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, () => DateParts> = {
      ArrowLeft: () => add_days(focus_date, -1),
      ArrowRight: () => add_days(focus_date, 1),
      ArrowUp: () => add_days(focus_date, -7),
      ArrowDown: () => add_days(focus_date, 7),
      PageUp: () => add_months(focus_date, -1),
      PageDown: () => add_months(focus_date, 1),
    };
    const step = steps[event.key];
    if (step) {
      event.preventDefault();
      move(step(), true);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      on_pick(to_date_value(focus_date));
    }
  };

  return (
    <div className="picker">
      <div className="picker_head">
        <IconButton inline icon="chevron_left" label="Previous Month" onClick={() => move(add_months(focus_date, -1), false)} />
        <PickerSelect label="Month" value={String(focus_date.month)} options={MONTH_NAMES.map((name, index) => ({ value: String(index + 1), label: name }))} onChange={(next) => set_month_or_year(Number(next), focus_date.year)} />
        <PickerSelect label="Year" value={String(focus_date.year)} options={years} onChange={(next) => set_month_or_year(focus_date.month, Number(next))} />
        <IconButton inline icon="chevron_right" label="Next Month" onClick={() => move(add_months(focus_date, 1), false)} />
      </div>
      <div className="picker_grid" role="group" aria-label={`${MONTH_NAMES[focus_date.month - 1]} ${focus_date.year}`} ref={grid_ref} onKeyDown={on_grid_key}>
        {WEEKDAY_SHORT.map((name) => (
          <span key={name} className="picker_weekday" aria-hidden="true">{name}</span>
        ))}
        {Array.from({ length: first_weekday }, (_, index) => (
          <span key={`blank_${index}`} aria-hidden="true" />
        ))}
        {Array.from({ length: total_days }, (_, index) => {
          const day = index + 1;
          const parts = { year: focus_date.year, month: focus_date.month, day };
          const selected = same_date(parts, value);
          return (
            <button
              key={day}
              type="button"
              className="picker_day"
              data-day={day}
              data-autofocus={day === focus_date.day ? '' : undefined}
              tabIndex={day === focus_date.day ? 0 : -1}
              aria-label={format_date_long(parts)}
              aria-pressed={selected}
              aria-current={same_date(parts, today) ? 'date' : undefined}
              onClick={() => on_pick(to_date_value(parts))}
            >
              {day}
            </button>
          );
        })}
      </div>
      <Row justify="between" className="picker_foot">
        <Button onClick={() => on_pick(to_date_value(today))}>Today</Button>
        <Button onClick={on_clear}>Clear</Button>
      </Row>
    </div>
  );
}

export function DateField({ label, value, onChange, error, disabled }: DateFieldProps) {
  const id = useId();
  const trigger_ref = useRef<HTMLButtonElement>(null);
  const [open, set_open] = useState(false);
  const display = format_date_value(value);

  const close = (restore_focus: boolean) => {
    set_open(false);
    if (restore_focus) trigger_ref.current?.focus();
  };

  return (
    <div className="field" data-kind="picker" data-floated={display !== ''} data-invalid={Boolean(error)}>
      <div className="field_control">
        <button
          ref={trigger_ref}
          id={id}
          type="button"
          className="field_input field_trigger"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={`${id}_label ${id}_value`}
          aria-describedby={`${id}_error`}
          aria-invalid={Boolean(error)}
          onClick={() => set_open((current) => !current)}
        >
          <span id={`${id}_value`} className="field_trigger_value">{display}</span>
        </button>
        <label id={`${id}_label`} className="field_label" htmlFor={id}>{format_text(label)}</label>
        <span className="field_decor"><Icon name="calendar" size={18} /></span>
        <Popover open={open} anchor_ref={trigger_ref} on_close={close} label={label}>
          <DatePicker
            value={parse_date_value(value)}
            on_pick={(next) => {
              onChange(next);
              close(true);
            }}
            on_clear={() => {
              onChange('');
              close(true);
            }}
          />
        </Popover>
      </div>
      <div id={`${id}_error`} className="field_error">{error ? format_text(error) : ''}</div>
    </div>
  );
}
