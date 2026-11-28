import type { ButtonHTMLAttributes, ReactNode } from "react";
import { format_text } from "../../shared/utils/format_text";
import { Icon } from "./icon";
import { ResponsiveLabel } from "./responsive_label";

type Variant = "primary" | "secondary" | "text" | "danger";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: Variant;
  icon?: string;
  loading?: boolean;
  short_label?: string;
  grow?: boolean;
  icon_only_on_mobile?: boolean;
  children: ReactNode;
}

export const Button = ({ variant = "secondary", icon, loading = false, short_label, grow = false, icon_only_on_mobile = false, children, disabled, className, type = "button", ...rest }: ButtonProps) => {
  const label = typeof children === "string" ? format_text(children) : children;
  const classes = ["button", `button_${variant}`, grow ? "button_grow" : "", icon_only_on_mobile ? "button_icon_mobile" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <button {...rest} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} aria-label={icon_only_on_mobile && typeof children === "string" ? label as string : undefined}>
      {loading ? <span className="button_spinner" aria-hidden="true" /> : icon ? <Icon name={icon} size={18} /> : null}
      {short_label && typeof children === "string" ? <ResponsiveLabel long={children} short={short_label} /> : <span className="button_label">{label}</span>}
    </button>
  );
};
