import { useState, type ReactNode } from 'react';
import { use_ui } from '../../state/ui_context';
import type { Ticket } from '../../types/api';
import { EntryModal, type EntryTarget } from './entry_modal';
import { ExitModal } from './exit_modal';
import { ReceiptModal } from './receipt_modal';
import { TicketModal } from './ticket_modal';

interface ParkingDialogs {
  open_entry: (target: EntryTarget) => void;
  open_exit: (ticket_number: string) => void;
  dialogs: ReactNode;
}

export function use_parking_dialogs(on_change: () => void): ParkingDialogs {
  const { toast } = use_ui();
  const [entry_target, set_entry_target] = useState<EntryTarget | null>(null);
  const [exit_ticket, set_exit_ticket] = useState<string | null>(null);
  const [issued, set_issued] = useState<Ticket | null>(null);
  const [receipt_id, set_receipt_id] = useState<number | null>(null);

  const dialogs = (
    <>
      {entry_target ? (
        <EntryModal
          key={entry_target.kind === 'slot' ? entry_target.slot_id : 'auto'}
          target={entry_target}
          on_close={() => set_entry_target(null)}
          on_issued={(ticket) => {
            set_entry_target(null);
            set_issued(ticket);
            toast.success('Ticket Issued');
            on_change();
          }}
        />
      ) : null}
      {exit_ticket ? (
        <ExitModal
          key={exit_ticket}
          ticket_number={exit_ticket}
          on_close={() => set_exit_ticket(null)}
          on_paid={(payment_id) => {
            set_exit_ticket(null);
            set_receipt_id(payment_id);
            toast.success('Payment Completed');
            on_change();
          }}
        />
      ) : null}
      {issued ? <TicketModal ticket={issued} on_close={() => set_issued(null)} /> : null}
      <ReceiptModal payment_id={receipt_id} on_close={() => set_receipt_id(null)} />
    </>
  );

  return { open_entry: set_entry_target, open_exit: set_exit_ticket, dialogs };
}
