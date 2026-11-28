import type { ReactNode } from 'react';
import { Button } from './button';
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
      <div className="filter_panel_actions">
        <Button onClick={on_clear}>Clear</Button>
        <Button variant="primary" onClick={on_apply}>
          Apply
        </Button>
      </div>
    </div>
  );
}
