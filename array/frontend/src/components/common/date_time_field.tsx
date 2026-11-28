import { useEffect, useState } from 'react';
import { join_date_time, split_date_time } from '../../shared/utils/date_values';
import { DateField } from './date_field';
import { Row } from './row';
import { TimeField } from './time_field';

interface DateTimeFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function DateTimeField({ label, value, onChange, error, disabled }: DateTimeFieldProps) {
  const [parts, set_parts] = useState(() => split_date_time(value));

  useEffect(() => {
    if (value !== '' || (parts.date === '' && parts.time === '')) set_parts(split_date_time(value));
  }, [value]);

  const update = (next: { date: string; time: string }) => {
    set_parts(next);
    onChange(join_date_time(next.date, next.time));
  };

  return (
    <Row justify="between">
      <DateField label={`${label} Date`} value={parts.date} error={error} disabled={disabled} onChange={(date) => update({ date, time: date && !parts.time ? '00:00' : parts.time })} />
      <TimeField label={`${label} Time`} value={parts.time} disabled={disabled} onChange={(time) => update({ ...parts, time })} />
    </Row>
  );
}
