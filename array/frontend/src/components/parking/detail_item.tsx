import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';

interface DetailItemProps {
  label: string;
  children: ReactNode;
  mono?: boolean;
}

export function DetailItem({ label, children, mono }: DetailItemProps) {
  return (
    <div className="detail_item">
      <dt>{format_text(label)}</dt>
      <dd className={mono ? 'mono_text' : undefined}>{children}</dd>
    </div>
  );
}
