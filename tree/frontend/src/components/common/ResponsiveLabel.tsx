import { format_text } from "../../shared/utils/format_text";

interface ResponsiveLabelProps {
  long: string;
  short: string;
}

export const ResponsiveLabel = ({ long, short }: ResponsiveLabelProps) => (
  <>
    <span className="responsive_label_long">{format_text(long)}</span>
    <span className="responsive_label_short" aria-hidden="true">{format_text(short)}</span>
  </>
);
