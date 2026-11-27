import { useId } from "react";
import { format_text, humanize } from "../../shared/utils/format_text";
import { Icon } from "./Icon";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  options: SelectOption[];
  error?: string;
  disabled?: boolean;
  raw_labels?: boolean;
}

export const SelectField = ({ label, value, on_change, options, error, disabled, raw_labels = false }: SelectFieldProps) => {
  const id = useId();
  const error_id = `${id}_error`;
  return (
    <div className="select_field">
      <div className="select_field_control">
        <select
          id={id}
          className="select_field_input"
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error_id}
          onChange={(event) => on_change(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{raw_labels ? option.label : humanize(option.label)}</option>
          ))}
        </select>
        <label htmlFor={id} className="select_field_label">{format_text(label)}</label>
        <span className="select_field_icon"><Icon name="chevron_down" /></span>
      </div>
      <p id={error_id} className="select_field_error" role={error ? "alert" : undefined}>{error ? format_text(error) : ""}</p>
    </div>
  );
};

export const to_options = (values: string[]): SelectOption[] => values.map((value) => ({ value, label: value }));
