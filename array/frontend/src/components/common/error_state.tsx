import { format_text } from '../../shared/utils/format_text';
import { Button } from './button';
import { Icon } from './icon';

interface ErrorStateProps {
  message: string;
  on_retry?: () => void;
}

export function ErrorState({ message, on_retry }: ErrorStateProps) {
  return (
    <div className="state_frame" role="alert">
      <span className="state_badge" data-tone="error"><Icon name="alert" size={28} /></span>
      <p className="state_title">{format_text('Could Not Load This Page')}</p>
      <p className="state_body">{format_text(message)}</p>
      {on_retry ? <Button variant="primary" icon="refresh" onClick={on_retry}>Retry</Button> : null}
    </div>
  );
}
