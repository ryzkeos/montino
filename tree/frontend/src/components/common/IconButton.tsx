import type { ButtonHTMLAttributes } from "react";
import { format_text } from "../../shared/utils/format_text";
import { Icon } from "./Icon";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "title"> {
  icon: string;
  label: string;
  danger?: boolean;
  tooltip?: string;
}

export const IconButton = ({ icon, label, danger = false, tooltip, className, type = "button", ...rest }: IconButtonProps) => {
  const text = format_text(label);
  return (
    <button {...rest} type={type} className={["icon_button", danger ? "icon_button_danger" : "", className ?? ""].filter(Boolean).join(" ")} aria-label={text} title={format_text(tooltip ?? label)}>
      <Icon name={icon} size={18} />
    </button>
  );
};
