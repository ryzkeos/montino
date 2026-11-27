import { useId, type ReactNode } from "react";
import { format_text } from "../../shared/utils/format_text";
import { Icon } from "./Icon";

interface TextFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  type?: "text" | "email" | "password" | "number" | "date" | "time" | "search";
  name?: string;
  multiline?: boolean;
  rows?: number;
  max_length?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  auto_complete?: string;
  trailing?: ReactNode;
  autofocus?: boolean;
}

export const TextField = ({
  label, value, on_change, error, type = "text", name, multiline = false, rows = 4, max_length, min, max,
  disabled, auto_complete, trailing, autofocus,
}: TextFieldProps) => {
  const id = useId();
  const error_id = `${id}_error`;
  const is_picker = type === "date" || type === "time";
  const common = {
    id,
    name,
    value,
    disabled,
    autoFocus: autofocus,
    placeholder: " ",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error_id,
    className: "text_field_input",
  };
  const open_picker = (event: React.MouseEvent<HTMLInputElement>) => {
    if (!is_picker) return;
    try {
      event.currentTarget.showPicker?.();
    } catch {
      return;
    }
  };

  return (
    <div className="text_field">
      <div className="text_field_control" style={trailing ? ({ "--text_field_pad_end": "5.5rem" } as React.CSSProperties) : undefined}>
        {multiline ? (
          <textarea {...common} rows={rows} maxLength={max_length} onChange={(event) => on_change(event.target.value)} />
        ) : (
          <input
            {...common}
            type={type}
            maxLength={max_length}
            min={min}
            max={max}
            autoComplete={auto_complete}
            data-picker={is_picker || undefined}
            onClick={open_picker}
            onChange={(event) => on_change(event.target.value)}
          />
        )}
        <label htmlFor={id} className={`text_field_label${is_picker ? " text_field_label_floated" : ""}`}>{format_text(label)}</label>
        {is_picker ? <span className="text_field_icon"><Icon name={type === "date" ? "calendar" : "clock"} /></span> : null}
        {trailing ? <span className="text_field_actions">{trailing}</span> : null}
      </div>
      <p id={error_id} className="text_field_error" role={error ? "alert" : undefined}>{error ? format_text(error) : ""}</p>
    </div>
  );
};
