import { useId, useRef, useState } from "react";
import { format_text } from "../../shared/utils/format_text";
import { format_time_12, parse_time, to_12_hour, to_24_hour, to_time_value } from "../../shared/utils/date_utils";
import { Button } from "./button";
import { Icon } from "./icon";
import { Popover } from "./popover";
import { Row } from "./row";

interface TimeFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTES = Array.from({ length: 12 }, (_, index) => index * 5);

interface TimePanelProps {
  value: string;
  on_change: (value: string) => void;
  on_done: () => void;
}

const TimePanel = ({ value, on_change, on_done }: TimePanelProps) => {
  const columns = useRef<HTMLDivElement>(null);
  const parts = parse_time(value);
  const selected = parts ? { ...to_12_hour(parts.hour), minute: parts.minute } : null;
  const current = selected ?? { hour12: 12, pm: false, minute: 0 };

  const commit = (hour12: number, minute: number, pm: boolean) => on_change(to_time_value(to_24_hour(hour12, pm), minute));

  const on_key_down = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const list = target.closest<HTMLElement>('[role="listbox"]');
    if (!list || !columns.current) return;
    const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
    const index = options.indexOf(target);
    const lists = Array.from(columns.current.querySelectorAll<HTMLElement>('[role="listbox"]'));
    const column = lists.indexOf(list);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      options[Math.min(index + 1, options.length - 1)]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      options[Math.max(index - 1, 0)]?.focus();
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const next = lists[column + (event.key === "ArrowRight" ? 1 : -1)];
      (next?.querySelector<HTMLElement>('[tabindex="0"]') ?? next?.querySelector<HTMLElement>('[role="option"]'))?.focus();
    }
  };

  const option = (key: string, text: string, is_selected: boolean, is_first: boolean, on_pick: () => void, autofocus = false) => (
    <button
      key={key}
      type="button"
      role="option"
      className="time_option"
      aria-selected={is_selected}
      tabIndex={is_selected || (!selected && is_first) ? 0 : -1}
      data-autofocus={autofocus || undefined}
      onClick={on_pick}
    >
      {text}
    </button>
  );

  return (
    <div className="time_panel">
      <div ref={columns} className="time_columns" onKeyDown={on_key_down}>
        <div className="time_column" role="listbox" aria-label="Hour">
          {HOURS.map((hour, index) => option(`h${hour}`, String(hour), selected?.hour12 === hour, index === 0, () => commit(hour, current.minute, current.pm), selected ? selected.hour12 === hour : index === 0))}
        </div>
        <div className="time_column" role="listbox" aria-label="Minute">
          {MINUTES.map((minute, index) => option(`m${minute}`, String(minute).padStart(2, "0"), selected?.minute === minute, index === 0, () => commit(current.hour12, minute, current.pm)))}
        </div>
        <div className="time_column" role="listbox" aria-label="AM or PM">
          {option("am", "AM", selected ? !selected.pm : false, true, () => commit(current.hour12, current.minute, false))}
          {option("pm", "PM", selected ? selected.pm : false, false, () => commit(current.hour12, current.minute, true))}
        </div>
      </div>
      <Row justify="between">
        <Button variant="text" onClick={() => on_change("")}>Clear</Button>
        <Button variant="primary" onClick={on_done}>Done</Button>
      </Row>
    </div>
  );
};

export const TimeField = ({ label, value, on_change, error, disabled }: TimeFieldProps) => {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, set_open] = useState(false);
  const has_value = parse_time(value) !== null;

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
          {has_value ? format_time_12(value) : ""}
        </button>
        <span id={`${id}_label`} className={`text_field_label${has_value || open ? " text_field_label_floated" : ""}`}>{format_text(label)}</span>
        <span className="text_field_icon"><Icon name="clock" /></span>
      </div>
      <p id={`${id}_error`} className="text_field_error" role={error ? "alert" : undefined}>{error ? format_text(error) : ""}</p>
      <Popover open={open} anchor={trigger} on_close={() => set_open(false)} label={`Choose ${label}`}>
        <TimePanel value={value} on_change={on_change} on_done={() => set_open(false)} />
      </Popover>
    </div>
  );
};
