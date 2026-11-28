import type { ReactNode } from "react";

export type RowJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

interface RowProps {
  justify: RowJustify;
  wrap?: boolean;
  as?: "div" | "ul" | "nav";
  label?: string;
  className?: string;
  children: ReactNode;
}

export const Row = ({ justify, wrap = false, as = "div", label, className, children }: RowProps) => {
  const Tag = as;
  const classes = ["row", `row_${justify}`, wrap ? "row_wrap" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <Tag className={classes} aria-label={label}>
      {children}
    </Tag>
  );
};
