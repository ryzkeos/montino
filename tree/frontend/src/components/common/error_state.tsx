import { format_text } from "../../shared/utils/format_text";
import { Button } from "./button";
import { Icon } from "./icon";

interface ErrorStateProps {
  message: string;
  on_retry?: () => void;
}

export const ErrorState = ({ message, on_retry }: ErrorStateProps) => (
  <div className="error_state" role="alert">
    <span className="error_state_badge"><Icon name="alert" size={32} /></span>
    <h2 className="error_state_title">Could Not Load Data</h2>
    <p className="error_state_body">{format_text(message)}</p>
    {on_retry ? <Button icon="retry" onClick={on_retry}>Retry</Button> : null}
  </div>
);
