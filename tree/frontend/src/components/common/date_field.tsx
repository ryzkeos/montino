import { useEffect, useId, useRef, useState } from "react";
import { format_text } from "../../shared/utils/format_text";
import { format_date } from "../../shared/utils/formatters";
import {
  add_days_iso, add_months_iso, full_date_label, month_grid, month_label, month_options, parse_date, set_month_year_iso, today_iso, year_options,
} from "../../shared/utils/date_utils";
import { Button } from "./button";
import { Icon } from "./icon";
import { IconButton } from "./icon_button";
import { Popover } from "./popover";
import { Row } from "./row";
import { Select } from "./select";

interface DateFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

interface DatePanelProps {
  value: string;
  on_pick: (value: string) => void;
  on_clear: () => void;
}

const DatePanel = ({ value, on_pick, on_clear }: DatePanelProps) => {
  const [focus_iso, set_focus_iso] = useState(parse_date(value) ? value : today_iso());
  const grid = useRef<HTMLDivElement>(null);
  const should_focus = useRef(false);
  const view = parse_date(focus_iso) ?? { year: new Date().getFullYear(), month: new Date().getMonth() + 1, day: 1 };
  const days = month_grid(view.year, view.month);
  const today = today_iso();

  useEffect(() => {
    if (!should_focus.current) return;
    should_focus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${focus_iso}"]`)?.focus();
  }, [focus_iso]);

  const move = (next: string) => {
    should_focus.current = true;
    set_focus_iso(next);
  };

  const on_key_down = (event: React.KeyboardEvent) => {
    const steps: Record<string, () => string> = {
      ArrowLeft: () => add_days_iso(focus_iso, -1),
      ArrowRight: () => add_days_iso(focus_iso, 1),
      ArrowUp: () => add_days_iso(focus_iso, -7),
      ArrowDown: () => add_days_iso(focus_iso, 7),
      PageUp: () => add_months_iso(focus_iso, -1),
      PageDown: () => add_months_iso(focus_iso, 1),
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    move(step());
  };

  return (
    <div className="date_panel">
      <div className="date_panel_head">
        <IconButton icon="chevron_left" label="Previous Month" onClick={() => set_focus_iso(add_months_iso(focus_iso, -1))} />
        <Select label="Month" value={String(view.month)} options={month_options()} on_change={(month) => set_focus_iso(set_month_year_iso(focus_iso, Number(month), view.year))} />
        <Select label="Year" value={String(view.year)} options={year_options(view.year)} on_change={(year) => set_focus_iso(set_month_year_iso(focus_iso, view.month, Number(year)))} />
        <IconButton icon="chevron_right" label="Next Month" onClick={() => set_focus_iso(add_months_iso(focus_iso, 1))} />
      </div>
      <div className="date_weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day} className="date_weekday">{day}</span>
        ))}
      </div>
      <div ref={grid} className="date_grid" role="group" aria-label={month_label(view.year, view.month)} onKeyDown={on_key_down}>
        {days.map((iso) => {
          const parts = parse_date(iso);
          const is_current = iso === focus_iso;
          return (
            <button
              key={iso}
              type="button"
              className="date_day"
              data-date={iso}
              data-outside={parts?.month !== view.month || undefined}
              data-today={iso === today || undefined}
              data-autofocus={is_current || undefined}
              tabIndex={is_current ? 0 : -1}
              aria-label={full_date_label(iso)}
              aria-pressed={iso === value}
              onClick={() => on_pick(iso)}
            >
              {parts?.day}
            </button>
          );
        })}
      </div>
      <Row justify="between">
        <Button variant="text" onClick={() => on_pick(today)}>Today</Button>
        <Button variant="text" onClick={on_clear}>Clear</Button>
      </Row>
    </div>
  );
};

export const DateField = ({ label, value, on_change, error, disabled }: DateFieldProps) => {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, set_open] = useState(false);
  const has_value = parse_date(value) !== null;

  return (
    <div className="text_field">
      <div className="text_field_control">
        <button
          ref={trigger}
          id={id}
          type="button"
          className="text_field_input picker_trigger"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={`${id}_label ${id}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}_error`}
          disabled={disabled}
          onClick={() => set_open(!open)}
        >
          {has_value ? format_date(value) : ""}
        </button>
        <span id={`${id}_label`} className={`text_field_label${has_value || open ? " text_field_label_floated" : ""}`}>{format_text(label)}</span>
        <span className="text_field_icon"><Icon name="calendar" /></span>
      </div>
      <p id={`${id}_error`} className="text_field_error" role={error ? "alert" : undefined}>{error ? format_text(error) : ""}</p>
      <Popover open={open} anchor={trigger} on_close={() => set_open(false)} label={`Choose ${label}`}>
        <DatePanel
          value={value}
          on_pick={(iso) => {
            on_change(iso);
            set_open(false);
          }}
          on_clear={() => {
            on_change("");
            set_open(false);
          }}
        />
      </Popover>
    </div>
  );
};
