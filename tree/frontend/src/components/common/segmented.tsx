import { format_text } from "../../shared/utils/format_text";
import { Icon } from "./icon";
import { ResponsiveLabel } from "./responsive_label";
import { Row } from "./row";

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  on_change: (value: T) => void;
  options: { value: T; label: string; short: string; icon: string }[];
}

export const Segmented = <T extends string>({ label, value, on_change, options }: SegmentedProps<T>) => (
  <Row justify="around" className="segmented" label={format_text(label)}>
    {options.map((option) => (
      <button key={option.value} type="button" className="segmented_item" aria-pressed={value === option.value} onClick={() => on_change(option.value)}>
        <Icon name={option.icon} size={16} />
        <ResponsiveLabel long={option.label} short={option.short} />
      </button>
    ))}
  </Row>
);
