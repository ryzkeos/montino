import { DateField } from './date_field';
import { Row } from './row';
import { TimeField } from './time_field';
import './date_time_field.css';

interface DateTimeFieldProps {
  date_label: string;
  time_label: string;
  value: string;
  on_change: (value: string) => void;
  date_error?: string;
  time_error?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
}

export function DateTimeField({
  date_label,
  time_label,
  value,
  on_change,
  date_error,
  time_error,
  disabled,
  min,
  max,
}: DateTimeFieldProps) {
  const [date_part = '', time_part = ''] = value.split('T');
  return (
    <Row justify="between">
      <div className="date_time_field_cell">
        <DateField
          label={date_label}
          value={date_part}
          error={date_error}
          disabled={disabled}
          min={min}
          max={max}
          on_change={(next) => on_change(next ? `${next}T${time_part || '00:00'}` : '')}
        />
      </div>
      <div className="date_time_field_cell">
        <TimeField
          label={time_label}
          value={time_part}
          error={time_error}
          disabled={disabled || !date_part}
          on_change={(next) => on_change(date_part ? `${date_part}T${next || '00:00'}` : '')}
        />
      </div>
    </Row>
  );
}
