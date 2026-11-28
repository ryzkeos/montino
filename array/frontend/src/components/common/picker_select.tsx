import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';

interface PickerSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

export function PickerSelect({ label, value, options, onChange }: PickerSelectProps) {
  return (
    <span className="picker_select_wrap">
      <select className="picker_select" value={value} aria-label={format_text(label)} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <span className="picker_select_icon"><Icon name="chevron_down" size={16} /></span>
    </span>
  );
}
