import { parse_date, parse_time, today_iso } from "../../shared/utils/date_utils";
import { DateField } from "./date_field";
import { Row } from "./row";
import { TimeField } from "./time_field";

interface DateTimeFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export const DateTimeField = ({ label, value, on_change, error, disabled }: DateTimeFieldProps) => {
  const [date_part = "", time_part = ""] = value.split("T");
  const date = parse_date(date_part) ? date_part : "";
  const time = parse_time(time_part) ? time_part : "";

  return (
    <Row justify="between" className="datetime_row">
      <DateField
        label={`${label} Date`}
        value={date}
        error={error}
        disabled={disabled}
        on_change={(next) => on_change(next ? `${next}T${time || "00:00"}` : "")}
      />
      <TimeField
        label={`${label} Time`}
        value={time}
        disabled={disabled}
        on_change={(next) => on_change(next ? `${date || today_iso()}T${next}` : date ? `${date}T00:00` : "")}
      />
    </Row>
  );
};
