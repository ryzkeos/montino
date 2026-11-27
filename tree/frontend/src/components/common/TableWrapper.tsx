import type { ReactNode } from "react";

interface TableWrapperProps {
  label: string;
  min_width?: string;
  children: ReactNode;
}

export const TableWrapper = ({ label, min_width = "40rem", children }: TableWrapperProps) => (
  <div className="table_wrapper" role="region" aria-label={label} tabIndex={0}>
    <table className="table_wrapper_table" style={{ minWidth: min_width }}>{children}</table>
  </div>
);
