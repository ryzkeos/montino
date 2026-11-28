import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';

interface SectionHeadProps {
  title: string;
  note?: ReactNode;
}

export function SectionHead({ title, note }: SectionHeadProps) {
  return (
    <div className="section_head">
      <h2>{format_text(title)}</h2>
      {note ? <span className="section_head_note">{note}</span> : null}
    </div>
  );
}
