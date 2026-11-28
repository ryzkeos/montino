import { createElement, type ReactNode } from 'react';
import { class_names } from '../../shared/utils/class_names';

export type RowJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

interface RowProps {
  justify: RowJustify;
  wrap?: boolean;
  as?: 'div' | 'ul';
  className?: string;
  label?: string;
  children?: ReactNode;
}

export function Row({ justify, wrap = false, as = 'div', className, label, children }: RowProps) {
  return createElement(as, { className: class_names('row', `row_${justify}`, wrap && 'row_wrap', className), 'aria-label': label }, children);
}
