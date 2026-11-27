import type { Ticket } from '../../types/api';
import { Button } from '../common/button';
import { Modal } from '../common/modal';
import { TicketSheet } from './ticket_sheet';

interface TicketModalProps {
  ticket: Ticket;
  on_close: () => void;
}

export function TicketModal({ ticket, on_close }: TicketModalProps) {
  return (
    <Modal
      open
      title="Ticket Issued"
      onClose={on_close}
      footer={
        <>
          <Button icon="printer" onClick={() => window.print()}>Print</Button>
          <Button variant="primary" icon="check" onClick={on_close}>Done</Button>
        </>
      }
    >
      <TicketSheet ticket={ticket} />
    </Modal>
  );
}
