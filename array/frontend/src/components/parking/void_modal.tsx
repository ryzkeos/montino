import { useEffect, useState, type FormEvent } from 'react';
import { tickets_api } from '../../services/api';
import { use_form_state } from '../../shared/hooks/use_form_state';
import { use_ui } from '../../state/ui_context';
import type { Ticket } from '../../types/api';
import { Banner } from '../common/banner';
import { Button } from '../common/button';
import { Modal } from '../common/modal';
import { TextField } from '../common/text_field';

interface VoidModalProps {
  ticket: Ticket | null;
  on_close: () => void;
  on_done: () => void;
}

export function VoidModal({ ticket, on_close, on_done }: VoidModalProps) {
  const { toast } = use_ui();
  const form = use_form_state({ reason: '' });
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const { reset } = form;

  useEffect(() => {
    reset({ reason: '' });
    set_failure(null);
  }, [ticket, reset]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ticket || busy) return;
    if (form.values.reason.trim().length < 5) {
      form.set_errors({ reason: 'Enter At Least 5 Characters' });
      return;
    }
    set_busy(true);
    set_failure(null);
    try {
      await tickets_api.void(ticket.id, form.values.reason.trim());
      toast.success('Ticket Voided');
      on_done();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  return (
    <Modal
      open={ticket !== null}
      title="Void Ticket"
      onClose={on_close}
      footer={
        <>
          <Button onClick={on_close}>Cancel</Button>
          <Button type="submit" form="void_form" variant="danger" loading={busy}>Void Ticket</Button>
        </>
      }
    >
      <form id="void_form" onSubmit={submit} noValidate>
        {failure ? <Banner tone="error">{failure}</Banner> : null}
        {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
        <p style={{ marginBottom: 'var(--space_4)' }}>{ticket ? `${ticket.ticket_number} / ${ticket.plate_number}` : ''}</p>
        <TextField label="Reason" value={form.values.reason} error={form.errors.reason} maxLength={200} onChange={(value) => form.set_value('reason', value)} />
      </form>
    </Modal>
  );
}
