import { format_text } from '../../shared/utils/format_text';
import { Button } from './button';
import { Row } from './row';
import './pager.css';

interface PagerProps {
  page: number;
  page_size: number;
  total: number;
  on_change: (page: number) => void;
}

export function Pager({ page, page_size, total, on_change }: PagerProps) {
  const pages = Math.max(1, Math.ceil(total / page_size));
  if (total <= page_size) return null;
  const from = (page - 1) * page_size + 1;
  const to = Math.min(total, page * page_size);
  return (
    <nav className="pager" aria-label="Pages">
      <p className="pager_summary">{format_text(`${from} to ${to} of ${total}`)}</p>
      <Row justify="between">
        <Button icon="chevron_left" disabled={page <= 1} onClick={() => on_change(page - 1)}>
          Previous
        </Button>
        <span className="pager_page">{format_text(`Page ${page} of ${pages}`)}</span>
        <Button icon="chevron_right" disabled={page >= pages} onClick={() => on_change(page + 1)}>
          Next
        </Button>
      </Row>
    </nav>
  );
}
