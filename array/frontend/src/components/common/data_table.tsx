import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { TableWrapper } from './table_wrapper';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  render: (row: T) => ReactNode;
  tooltip?: (row: T) => string;
  mono?: boolean;
  width?: string;
}

interface DataTableProps<T> {
  label: string;
  columns: Column<T>[];
  rows: T[];
  row_key: (row: T) => string | number;
  min_width?: string;
}

export function DataTable<T>({ label, columns, rows, row_key, min_width }: DataTableProps<T>) {
  return (
    <TableWrapper label={label}>
      <table className="data_table" style={min_width ? { minWidth: min_width } : undefined}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={column.key} scope="col" data-align={column.align ?? (index === 0 ? 'left' : 'center')}>
                {format_text(column.header)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row_key(row)}>
              {columns.map((column, index) => {
                const content = column.render(row);
                const tooltip = column.tooltip ? column.tooltip(row) : typeof content === 'string' || typeof content === 'number' ? String(content) : undefined;
                return (
                  <td
                    key={column.key}
                    data-align={column.align ?? (index === 0 ? 'left' : 'center')}
                    title={tooltip}
                    className={column.mono ? 'mono_text' : undefined}
                    style={column.width ? { maxWidth: column.width, minWidth: column.width } : undefined}
                  >
                    {content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </TableWrapper>
  );
}
