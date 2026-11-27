import type { ButtonHTMLAttributes } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { class_names } from '../../shared/utils/class_names';
import { Icon, type IconName } from './icon';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: IconName;
  label: string;
  bordered?: boolean;
  danger?: boolean;
  inline?: boolean;
  disabled_reason?: string;
}

export function IconButton({ icon, label, bordered, danger, inline, disabled_reason, className, disabled, type = 'button', ...rest }: IconButtonProps) {
  const text = format_text(label);
  return (
    <button
      {...rest}
      type={type}
      className={class_names('icon_button', bordered && 'icon_button_bordered', danger && 'icon_button_danger', inline && 'icon_button_inline', className)}
      aria-label={text}
      title={disabled && disabled_reason ? format_text(disabled_reason) : text}
      disabled={disabled}
    >
      <Icon name={icon} size={inline ? 18 : 20} />
    </button>
  );
}
