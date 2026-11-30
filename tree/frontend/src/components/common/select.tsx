import { Icon } from "./icon";

export interface SelectChoice {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  value: string;
  options: SelectChoice[];
  on_change: (value: string) => void;
  disabled?: boolean;
}

export const Select = ({ label, value, options, on_change, disabled }: SelectProps) => (
  <span className="select">
    <select className="select_input" aria-label={label} value={value} disabled={disabled} onChange={(event) => on_change(event.target.value)}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
    <span className="select_icon"><Icon name="chevron_down" size={16} /></span>
  </span>
);
