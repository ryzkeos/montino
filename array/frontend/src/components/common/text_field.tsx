import { useId, useState, type ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { IconButton } from './icon_button';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'password' | 'search' | 'email';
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
  const [revealed, set_revealed] = useState(false);
  const is_password = type === 'password';
  const actual_type = is_password && revealed ? 'text' : type;
  const has_trailing = is_password || Boolean(trailing);

  return (
    <div className="field" data-kind="text" data-floated={value !== ''} data-invalid={Boolean(error)} data-has_trailing={has_trailing}>
      <div className="field_control">
        <input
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
          onKeyDown={(event) => {
            if (event.key === 'Enter' && on_enter) {
              event.preventDefault();
              on_enter();
            }
          }}
        />
        <label className="field_label" htmlFor={id}>{format_text(label)}</label>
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
