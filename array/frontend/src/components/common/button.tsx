import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { class_names } from '../../shared/utils/class_names';
import { Icon, type IconName } from './icon';
import { ResponsiveLabel } from './responsive_label';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: 'primary' | 'secondary' | 'text' | 'danger';
  loading?: boolean;
  icon?: IconName;
  full?: boolean;
  short_label?: string;
  disabled_reason?: string;
  children: ReactNode;
}

export function Button({ variant = 'secondary', loading, icon, full, short_label, disabled_reason, children, className, disabled, title, type = 'button', ...rest }: ButtonProps) {
  const label = typeof children === 'string' ? format_text(children) : children;
  const is_disabled = Boolean(disabled || loading);
  return (
    <button
      {...rest}
      type={type}
      className={class_names('button', `button_${variant}`, full && 'button_full', className)}
      disabled={is_disabled}
      aria-busy={loading || undefined}
      aria-label={short_label && typeof label === 'string' ? label : rest['aria-label']}
      title={is_disabled && disabled_reason ? format_text(disabled_reason) : title}
    >
      {loading ? <span className="spinner" aria-hidden="true" /> : icon ? <Icon name={icon} size={18} /> : null}
      {short_label && typeof label === 'string' ? <ResponsiveLabel long={label} short={format_text(short_label)} /> : label}
    </button>
  );
}
