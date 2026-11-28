import type { ReactNode } from 'react';
import './row.css';

type Justify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

interface RowProps {
  justify?: Justify;
  wrap?: boolean;
  as?: 'div' | 'ul' | 'ol';
  className?: string;
  label?: string;
  children: ReactNode;
}

export function Row({ justify = 'start', wrap = false, as = 'div', className, label, children }: RowProps) {
  const Tag = as;
  const classes = ['row', `row_${justify}`];
  if (wrap) classes.push('row_wrap');
  if (as !== 'div') classes.push('plain_list');
  if (className) classes.push(className);
  return (
    <Tag className={classes.join(' ')} aria-label={label}>
      {children}
    </Tag>
  );
}
