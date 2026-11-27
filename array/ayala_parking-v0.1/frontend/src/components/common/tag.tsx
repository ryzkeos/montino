import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';

interface TagProps {
  tone?: 'neutral' | 'success' | 'warning' | 'error' | 'info';
  children: ReactNode;
}

export function Tag({ tone = 'neutral', children }: TagProps) {
  return <span className="tag" data-tone={tone}>{typeof children === 'string' ? format_text(children) : children}</span>;
}
