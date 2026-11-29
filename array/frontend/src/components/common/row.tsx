import { createElement, type ReactNode } from 'react';
import { class_names } from '../../shared/utils/class_names';

export type RowJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

interface RowProps {
  justify: RowJustify;
  wrap?: boolean;
  fill?: boolean;
  cards?: boolean;
  as?: 'div' | 'ul';
  className?: string;
  label?: string;
  children?: ReactNode;
}

export function Row({ justify, wrap = false, fill = false, cards = false, as = 'div', className, label, children }: RowProps) {
  const classes = class_names('row', `row_${justify}`, wrap && 'row_wrap', fill && 'row_fill', cards && 'row_cards', className);
  return createElement(as, { className: classes, 'aria-label': label }, children);
}
