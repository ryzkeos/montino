import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Icon, type IconName } from './icon';

interface EmptyStateProps {
  title: string;
  body?: string;
  icon?: IconName;
  action?: ReactNode;
}

export function EmptyState({ title, body, icon = 'inbox', action }: EmptyStateProps) {
  return (
    <div className="state_frame">
      <span className="state_badge"><Icon name={icon} size={28} /></span>
      <p className="state_title">{format_text(title)}</p>
      {body ? <p className="state_body">{format_text(body)}</p> : null}
      {action}
    </div>
  );
}
