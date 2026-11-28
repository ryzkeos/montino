import { format_number } from '../../shared/utils/formatters';
import { Button } from './button';
import { Row } from './row';

interface PagerProps {
  page: number;
  page_size: number;
  total: number;
  on_change: (page: number) => void;
}

export function Pager({ page, page_size, total, on_change }: PagerProps) {
  const last_page = Math.max(1, Math.ceil(total / page_size));
  const first = total === 0 ? 0 : (page - 1) * page_size + 1;
  const last = Math.min(total, page * page_size);
  return (
    <div className="pager">
      <span className="pager_text number_text">{`${format_number(first)}-${format_number(last)} of ${format_number(total)}`}</span>
      <Row justify="between" className="pager_buttons">
        <Button icon="chevron_left" short_label="Prev" disabled={page <= 1} onClick={() => on_change(page - 1)}>Previous</Button>
        <Button icon="chevron_right" short_label="Next" disabled={page >= last_page} onClick={() => on_change(page + 1)}>Next</Button>
      </Row>
    </div>
  );
}
