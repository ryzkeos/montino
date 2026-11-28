import { useState } from "react";
import { IconButton } from "../common/icon_button";
import { TextField } from "../common/text_field";

interface PasswordFieldProps {
  label: string;
  value: string;
  on_change: (value: string) => void;
  error?: string;
  on_help?: () => void;
  auto_complete?: string;
}

export const PasswordField = ({ label, value, on_change, error, on_help, auto_complete }: PasswordFieldProps) => {
  const [visible, set_visible] = useState(false);
  return (
    <TextField
      label={label}
      value={value}
      on_change={on_change}
      error={error}
      type={visible ? "text" : "password"}
      auto_complete={auto_complete}
      trailing={
        <>
          {on_help ? <IconButton icon="help" label="Password Help" onClick={on_help} /> : null}
          <IconButton icon={visible ? "eye_off" : "eye"} label={visible ? "Hide Password" : "Show Password"} aria-pressed={visible} onClick={() => set_visible(!visible)} />
        </>
      }
    />
  );
};
