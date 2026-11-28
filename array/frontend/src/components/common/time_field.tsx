import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { format_time_value, parse_time_value, to_hour12, to_hour24, to_time_value } from '../../shared/utils/date_values';
import { format_text } from '../../shared/utils/format_text';
import { Button } from './button';
import { Icon } from './icon';
import { Popover } from './popover';
import { Row } from './row';

interface TimeFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

interface TimePickerProps {
  value: string;
  on_done: (value: string) => void;
  on_clear: () => void;
}

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTES = Array.from({ length: 12 }, (_, index) => index * 5);

function default_parts() {
  const now = new Date();
  return { hour: now.getHours(), minute: Math.floor(now.getMinutes() / 5) * 5 };
}

function TimePicker({ value, on_done, on_clear }: TimePickerProps) {
  const initial = parse_time_value(value) ?? default_parts();
  const [hour12, set_hour12] = useState(to_hour12(initial.hour));
  const [minute, set_minute] = useState(initial.minute);
  const [is_pm, set_is_pm] = useState(initial.hour >= 12);
  const on_column_key = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button'));
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (index === -1) return;
    event.preventDefault();
    items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  };

  return (
    <div className="picker">
      <div className="picker_columns">
        <div className="picker_column" role="group" aria-label={format_text('Hour')} onKeyDown={on_column_key}>
          {HOURS.map((item) => (
            <button key={item} type="button" className="picker_option" data-group="hour" data-autofocus={item === hour12 ? '' : undefined} aria-pressed={item === hour12} onClick={() => set_hour12(item)}>
              {item}
            </button>
          ))}
        </div>
        <div className="picker_column" role="group" aria-label={format_text('Minute')} onKeyDown={on_column_key}>
          {MINUTES.map((item) => (
            <button key={item} type="button" className="picker_option" data-group="minute" aria-pressed={item === minute} onClick={() => set_minute(item)}>
              {String(item).padStart(2, '0')}
            </button>
          ))}
        </div>
        <div className="picker_column" role="group" aria-label={format_text('AM Or PM')} onKeyDown={on_column_key}>
          {['AM', 'PM'].map((item) => (
            <button key={item} type="button" className="picker_option" data-group="period" aria-pressed={(item === 'PM') === is_pm} onClick={() => set_is_pm(item === 'PM')}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <Row justify="between" className="picker_foot">
        <Button onClick={on_clear}>Clear</Button>
        <Button variant="primary" onClick={() => on_done(to_time_value({ hour: to_hour24(hour12, is_pm), minute }))}>Done</Button>
      </Row>
    </div>
  );
}

export function TimeField({ label, value, onChange, error, disabled }: TimeFieldProps) {
  const id = useId();
  const trigger_ref = useRef<HTMLButtonElement>(null);
  const [open, set_open] = useState(false);
  const display = format_time_value(value);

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
        <span className="field_decor"><Icon name="clock" size={18} /></span>
        <Popover open={open} anchor_ref={trigger_ref} on_close={close} label={label}>
          <TimePicker
            value={value}
            on_done={(next) => {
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
