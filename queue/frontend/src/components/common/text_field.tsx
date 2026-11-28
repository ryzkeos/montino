import { useId, type ChangeEvent, type MouseEvent, type ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';
import './text_field.css';

interface TextFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'date' | 'time' | 'number' | 'search' | 'tel';
  name?: string;
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  autocomplete?: string;
  min?: string;
  max?: string;
  step?: string;
  max_length?: number;
  trailing?: ReactNode;
  trailing_count?: number;
  on_blur?: () => void;
}

export function TextField({
  label,
  value,
  on_change,
  type = 'text',
  name,
  error,
  disabled,
  multiline = false,
  rows = 4,
  autocomplete,
  min,
  max,
  step,
  max_length,
  trailing,
  trailing_count = 0,
  on_blur,
}: TextFieldProps) {
  const id = useId();
  const error_id = `${id}_error`;
  const is_picker = type === 'date' || type === 'time';
  const shared = {
    id,
    name,
    value,
    disabled,
    autoComplete: autocomplete,
    maxLength: max_length,
    placeholder: ' ',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? error_id : undefined,
    onBlur: on_blur,
    className: `text_field_input${multiline ? ' text_field_textarea' : ''}`,
  };

  const open_picker = (event: MouseEvent<HTMLInputElement>) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      return;
    }
  };

  return (
    <div
      className="text_field"
      data-invalid={error ? '' : undefined}
      data-multiline={multiline ? '' : undefined}
      data-float={is_picker ? 'always' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      <div className="text_field_control" style={{ ['--trailing_count' as string]: trailing_count }}>
        {multiline ? (
          <textarea
            {...shared}
            rows={rows}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => on_change(event.target.value)}
          />
        ) : (
          <input
            {...shared}
            type={type}
            min={min}
            max={max}
            step={step}
            onClick={is_picker ? open_picker : undefined}
            onChange={(event: ChangeEvent<HTMLInputElement>) => on_change(event.target.value)}
          />
        )}
        <label className="text_field_label" htmlFor={id}>
          {format_text(label)}
        </label>
        {is_picker ? (
          <span className="text_field_picker_icon">
            <Icon name={type === 'date' ? 'calendar' : 'clock'} />
          </span>
        ) : null}
        {trailing ? <div className="text_field_trailing">{trailing}</div> : null}
      </div>
      <p className="text_field_error" id={error_id}>
        {error ? format_text(error) : ''}
      </p>
    </div>
  );
}
