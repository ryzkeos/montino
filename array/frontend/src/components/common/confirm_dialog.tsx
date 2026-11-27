import { format_text } from '../../shared/utils/format_text';
import { Button } from './button';
import { Modal } from './modal';

export interface ConfirmOptions {
  title: string;
  body: string;
  confirm_label: string;
  danger?: boolean;
}

interface ConfirmDialogProps {
  options: ConfirmOptions | null;
  on_answer: (answer: boolean) => void;
}

export function ConfirmDialog({ options, on_answer }: ConfirmDialogProps) {
  return (
    <Modal
      open={options !== null}
      title={options?.title ?? ''}
      onClose={() => on_answer(false)}
      footer={
        <>
          <Button onClick={() => on_answer(false)}>Cancel</Button>
          <Button variant={options?.danger ? 'danger' : 'primary'} onClick={() => on_answer(true)}>{options?.confirm_label ?? 'Confirm'}</Button>
        </>
      }
    >
      <p>{format_text(options?.body ?? '')}</p>
    </Modal>
  );
}
