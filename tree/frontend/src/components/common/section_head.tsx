import type { ReactNode } from "react";
import { format_text } from "../../shared/utils/format_text";

interface SectionHeadProps {
  title: string;
  note?: ReactNode;
}

export const SectionHead = ({ title, note }: SectionHeadProps) => (
  <div className="section_head">
    <h2 className="section_head_title">{format_text(title)}</h2>
    {note ? <div className="section_head_note">{note}</div> : null}
  </div>
);
