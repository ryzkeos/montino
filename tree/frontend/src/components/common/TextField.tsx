import { useId, type ReactNode } from "react";
import { format_text } from "../../shared/utils/format_text";

interface TextFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  type?: "text" | "email" | "password" | "number" | "search";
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
            onChange={(event) => on_change(event.target.value)}
          />
        )}
        <label htmlFor={id} className="text_field_label">{format_text(label)}</label>
        {trailing ? <span className="text_field_actions">{trailing}</span> : null}
      </div>
      <p id={error_id} className="text_field_error" role={error ? "alert" : undefined}>{error ? format_text(error) : ""}</p>
    </div>
  );
};
