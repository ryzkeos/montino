import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Row } from './row';

interface PageHeadProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHead({ title, subtitle, actions }: PageHeadProps) {
  return (
    <div className="page_head">
      <div className="page_head_text">
        <h1 className="page_head_title">{format_text(title)}</h1>
        {subtitle ? <p className="page_head_subtitle">{format_text(subtitle)}</p> : null}
      </div>
      {actions ? <Row justify="end" className="page_head_actions">{actions}</Row> : null}
    </div>
  );
}
