import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  MONTH_NAMES,
  WEEKDAY_LABELS,
  clamp_date,
  format_long_date,
  month_cells,
  parse_iso_date,
  set_month_year,
  shift_days,
  shift_months,
} from '../../shared/utils/date_math';
import { format_text } from '../../shared/utils/format_text';
import { format_field_date, local_today } from '../../shared/utils/formatters';
import { Button } from './button';
import { Icon } from './icon';
import { IconButton } from './icon_button';
import { Popover } from './popover';
import { Row } from './row';
import './text_field.css';
import './picker_field.css';
import './date_field.css';

interface DateFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
}

export function DateField({ label, value, on_change, error, disabled, min, max }: DateFieldProps) {
  const id = useId();
  const [trigger, set_trigger] = useState<HTMLButtonElement | null>(null);
  const [open, set_open] = useState(false);
  const [focus_date, set_focus_date] = useState('');
  const grid_ref = useRef<HTMLDivElement>(null);
  const today = local_today();
  const close = useCallback(() => set_open(false), []);

  const view = parse_iso_date(focus_date) ?? parse_iso_date(today) ?? { year: 2026, month: 1, day: 1 };
  const this_year = parse_iso_date(today)?.year ?? view.year;
  const min_year = min ? (parse_iso_date(min)?.year ?? this_year - 10) : Math.min(this_year - 10, view.year);
  const max_year = max ? (parse_iso_date(max)?.year ?? this_year + 15) : Math.max(this_year + 15, view.year);
  const years = Array.from({ length: Math.max(1, max_year - min_year + 1) }, (_, index) => min_year + index);
  const out_of_range = (iso: string) => Boolean((min && iso < min) || (max && iso > max));

  const toggle = () => {
    if (disabled) return;
    if (!open) set_focus_date(clamp_date(value || today, min, max));
    set_open((current) => !current);
  };

  const choose = (iso: string) => {
    on_change(iso);
    set_open(false);
  };

  const move_focus = (iso: string) => {
    if (out_of_range(iso)) return;
    set_focus_date(iso);
    requestAnimationFrame(() => {
      grid_ref.current?.querySelector<HTMLElement>(`[data-date="${iso}"]`)?.focus();
    });
  };

  const on_grid_key = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, string> = {
      ArrowLeft: shift_days(focus_date, -1),
      ArrowRight: shift_days(focus_date, 1),
      ArrowUp: shift_days(focus_date, -7),
      ArrowDown: shift_days(focus_date, 7),
      PageUp: shift_months(focus_date, -1),
      PageDown: shift_months(focus_date, 1),
    };
    const next = steps[event.key];
    if (next) {
      event.preventDefault();
      move_focus(next);
    } else if (event.key === 'Enter' && !out_of_range(focus_date)) {
      event.preventDefault();
      choose(focus_date);
    }
  };

  const cells = month_cells(view.year, view.month);

  return (
    <div
      className="text_field"
      data-invalid={error ? '' : undefined}
      data-float={value || open ? 'always' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      <div className="text_field_control">
        <button
          ref={set_trigger}
          type="button"
          className="text_field_input picker_field_trigger"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={`${id}_label ${id}_value`}
          aria-describedby={error ? `${id}_error` : undefined}
          aria-invalid={error ? true : undefined}
          disabled={disabled}
          onClick={toggle}
        >
          <span className="picker_field_value" id={`${id}_value`}>
            {format_field_date(value)}
          </span>
        </button>
        <span className="text_field_label" id={`${id}_label`}>
          {format_text(label)}
        </span>
        <span className="text_field_picker_icon">
          <Icon name="calendar" />
        </span>
      </div>
      <p className="text_field_error" id={`${id}_error`}>
        {error ? format_text(error) : ''}
      </p>
      <Popover anchor={trigger} open={open} on_close={close} label={`Pick ${label}`}>
        <div className="date_field_head">
          <IconButton icon="chevron_left" label="Previous Month" onClick={() => move_focus_month(-1)} />
          <div className="date_field_selects">
            <div className="date_field_select">
              <select
                aria-label="Month"
                value={view.month}
                onChange={(event) => set_focus_date(clamp_date(set_month_year(focus_date, Number(event.target.value), view.year), min, max))}
              >
                {MONTH_NAMES.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
              <Icon name="chevron_down" />
            </div>
            <div className="date_field_select">
              <select
                aria-label="Year"
                value={view.year}
                onChange={(event) => set_focus_date(clamp_date(set_month_year(focus_date, view.month, Number(event.target.value)), min, max))}
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <Icon name="chevron_down" />
            </div>
          </div>
          <IconButton icon="chevron_right" label="Next Month" onClick={() => move_focus_month(1)} />
        </div>
        <div className="date_field_weekdays" aria-hidden="true">
          {WEEKDAY_LABELS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="date_field_grid" ref={grid_ref} onKeyDown={on_grid_key}>
          {cells.map((cell) => {
            const parts = parse_iso_date(cell.iso);
            const is_focus = cell.iso === focus_date;
            return (
              <button
                key={cell.iso}
                type="button"
                className="date_field_day"
                data-date={cell.iso}
                data-outside={cell.in_month ? undefined : ''}
                data-today={cell.iso === today ? '' : undefined}
                data-autofocus={is_focus ? '' : undefined}
                tabIndex={is_focus ? 0 : -1}
                aria-label={format_long_date(cell.iso)}
                aria-pressed={cell.iso === value}
                disabled={out_of_range(cell.iso)}
                onClick={() => choose(cell.iso)}
              >
                {parts?.day}
              </button>
            );
          })}
        </div>
        <div className="date_field_footer">
          <Row justify="between">
            <Button variant="text" onClick={() => choose('')}>
              Clear
            </Button>
            <Button variant="text" disabled={out_of_range(today)} onClick={() => choose(today)}>
              Today
            </Button>
          </Row>
        </div>
      </Popover>
    </div>
  );

  function move_focus_month(step: number) {
    set_focus_date(clamp_date(shift_months(focus_date, step), min, max));
  }
}
