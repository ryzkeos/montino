import type { SelectOption } from '../../types';
import { format_text } from '../../shared/utils/format_text';
import { Icon, type IconName } from './icon';
import './filter_select.css';

interface FilterSelectProps {
  icon: IconName;
  label: string;
  all_label: string;
  value: string;
  on_change: (value: string) => void;
  options: SelectOption[];
}

export function FilterSelect({ icon, label, all_label, value, on_change, options }: FilterSelectProps) {
  const current = options.find((option) => option.value === value)?.label ?? all_label;
  return (
    <div className="filter_select">
      <Icon name={icon} />
      <span className="filter_select_value">{format_text(current)}</span>
      <Icon name="chevron_down" />
      <select
        className="filter_select_input"
        aria-label={format_text(label)}
        value={value}
        onChange={(event) => on_change(event.target.value)}
      >
        <option value="">{format_text(all_label)}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
