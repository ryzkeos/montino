import type { ReactNode } from "react";
import { format_text } from "../../shared/utils/format_text";
import { Icon } from "./icon";

interface EmptyStateProps {
  title: string;
  body?: string;
  icon?: string;
  action?: ReactNode;
}

export const EmptyState = ({ title, body, icon = "empty", action }: EmptyStateProps) => (
  <div className="empty_state">
    <span className="empty_state_badge"><Icon name={icon} size={32} /></span>
    <h2 className="empty_state_title">{format_text(title)}</h2>
    {body ? <p className="empty_state_body">{format_text(body)}</p> : null}
    {action}
  </div>
);
