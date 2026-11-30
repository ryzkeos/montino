import type { ReactNode } from 'react';
import { Button } from './button';
import { Row } from './row';
import './filter_panel.css';

interface FilterPanelProps {
  id: string;
  open: boolean;
  on_apply: () => void;
  on_clear: () => void;
  children: ReactNode;
}

export function FilterPanel({ id, open, on_apply, on_clear, children }: FilterPanelProps) {
  if (!open) return null;
  return (
    <div className="filter_panel" id={id}>
      <div className="filter_panel_controls">{children}</div>
      <Row justify="between">
        <Button onClick={on_clear}>Clear</Button>
        <Button variant="primary" onClick={on_apply}>
          Apply
        </Button>
      </Row>
    </div>
  );
}
