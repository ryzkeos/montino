import { useId } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  title?: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  allow_empty?: boolean;
}

export function SelectField({ label, value, options, onChange, error, disabled, allow_empty }: SelectFieldProps) {
  const id = useId();
  const error_id = `${id}_error`;
  return (
    <div className="field" data-kind="select" data-floated={value !== ''} data-invalid={Boolean(error)}>
      <div className="field_control">
        <select
          id={id}
          className="field_input"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error_id}
          onChange={(event) => onChange(event.target.value)}
        >
          {allow_empty || value === '' ? <option value="" /> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled} title={option.title}>
              {option.label}
            </option>
          ))}
        </select>
        <label className="field_label" htmlFor={id}>{format_text(label)}</label>
        <span className="field_decor"><Icon name="chevron_down" size={18} /></span>
      </div>
      <div id={error_id} className="field_error">{error ? format_text(error) : ''}</div>
    </div>
  );
}
