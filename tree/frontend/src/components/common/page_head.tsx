import type { ReactNode } from "react";
import { Marquee } from "./marquee";
import { format_text } from "../../shared/utils/format_text";

interface PageHeadProps {
  title: string;
  subtitle?: string;
  tag?: ReactNode;
  actions?: ReactNode;
  raw_title?: boolean;
}

export const PageHead = ({ title, subtitle, tag, actions, raw_title = false }: PageHeadProps) => (
  <div className="page_head">
    <div className="page_head_text">
      <div className="page_head_title_row">
        <h1 className="page_head_title"><Marquee text={raw_title ? title : format_text(title)} /></h1>
        {tag}
      </div>
      {subtitle ? <p className="page_head_subtitle">{subtitle}</p> : null}
    </div>
    {actions ? <div className="page_head_actions">{actions}</div> : null}
  </div>
);
