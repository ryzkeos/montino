import { TAG_KIND } from "../../config/constants";
import { humanize } from "../../shared/utils/format_text";
import { Icon } from "./Icon";

const KIND_ICON = { neutral: "info", info: "info", warning: "alert", success: "check" } as const;

export const Tag = ({ value, compact = false }: { value: string; compact?: boolean }) => {
  const kind = TAG_KIND[value] ?? "neutral";
  return (
    <span className={`tag tag_${kind}${compact ? " tag_compact" : ""}`} title={humanize(value)}>
      <Icon name={KIND_ICON[kind]} size={14} />
      <span className="tag_text">{humanize(value)}</span>
    </span>
  );
};
