import { useId, useRef, useState, type ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';
import { IconButton } from './icon_button';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'password' | 'search' | 'date' | 'email';
  error?: string;
  name?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'search';
  maxLength?: number;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  trailing?: ReactNode;
  on_enter?: () => void;
}

export function TextField({ label, value, onChange, type = 'text', error, name, autoComplete, inputMode, maxLength, disabled, required, autoFocus, trailing, on_enter }: TextFieldProps) {
  const id = useId();
  const error_id = `${id}_error`;
  const input_ref = useRef<HTMLInputElement>(null);
  const [revealed, set_revealed] = useState(false);
  const is_password = type === 'password';
  const is_date = type === 'date';
  const actual_type = is_password && revealed ? 'text' : type;
  const has_trailing = is_password || Boolean(trailing);

  const open_picker = () => {
    if (!is_date) return;
    try {
      input_ref.current?.showPicker();
    } catch {
      input_ref.current?.focus();
    }
  };

  return (
    <div className="field" data-kind="text" data-floated={value !== '' || is_date} data-invalid={Boolean(error)} data-has_trailing={has_trailing || is_date}>
      <div className="field_control">
        <input
          ref={input_ref}
          id={id}
          className="field_input"
          type={actual_type}
          name={name}
          value={value}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          disabled={disabled}
          required={required}
          autoFocus={autoFocus}
          aria-invalid={Boolean(error)}
          aria-describedby={error_id}
          onChange={(event) => onChange(event.target.value)}
          onClick={open_picker}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && on_enter) {
              event.preventDefault();
              on_enter();
            }
          }}
        />
        <label className="field_label" htmlFor={id}>{format_text(label)}</label>
        {is_date ? (
          <span className="field_decor"><Icon name="calendar" size={18} /></span>
        ) : null}
        {is_password ? (
          <span className="field_trailing">
            <IconButton inline icon={revealed ? 'eye_off' : 'eye'} label={revealed ? 'Hide Password' : 'Show Password'} onClick={() => set_revealed((current) => !current)} />
          </span>
        ) : trailing ? (
          <span className="field_trailing">{trailing}</span>
        ) : null}
      </div>
      <div id={error_id} className="field_error">{error ? format_text(error) : ''}</div>
    </div>
  );
}
