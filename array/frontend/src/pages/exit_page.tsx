import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Banner } from '../components/common/banner';
import { EmptyState } from '../components/common/empty_state';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Skeleton } from '../components/common/skeleton';
import { TextField } from '../components/common/text_field';
import { ExitPanel } from '../components/parking/exit_panel';
import { ReceiptModal } from '../components/parking/receipt_modal';
import { tickets_api } from '../services/api';
import { ApiError } from '../services/api_client';
import type { Ticket } from '../types/api';

export function ExitPage() {
  const [params, set_params] = useSearchParams();
  const [query, set_query] = useState(params.get('ticket') ?? '');
  const [ticket, set_ticket] = useState<Ticket | null>(null);
  const [searching, set_searching] = useState(false);
  const [error, set_error] = useState<string | null>(null);
  const [field_error, set_field_error] = useState('');
  const [receipt_id, set_receipt_id] = useState<number | null>(null);

  const lookup = useCallback(async (text: string) => {
    const value = text.trim();
    set_error(null);
    set_field_error('');
    if (value.length < 2) {
      set_field_error('Enter A Ticket Number Or Plate Number');
      return;
    }
    set_searching(true);
    try {
      const result = await tickets_api.lookup(value);
      set_ticket(result.ticket);
    } catch (caught) {
      set_ticket(null);
      set_error(caught instanceof ApiError ? caught.message : 'Something Went Wrong. Try Again');
    } finally {
      set_searching(false);
    }
  }, []);

  useEffect(() => {
    const preset = params.get('ticket');
    if (preset) {
      set_query(preset);
      void lookup(preset);
      set_params({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void lookup(query);
  };

  const finish = () => {
    set_receipt_id(null);
    set_ticket(null);
    set_query('');
  };

  return (
    <>
      <PageHead title="Vehicle Exit" subtitle="Find The Ticket, Then Collect Payment" />
      <form onSubmit={submit} noValidate>
        <TextField
          label="Ticket Number Or Plate Number"
          type="search"
          value={query}
          error={field_error}
          autoComplete="off"
          onChange={(value) => set_query(value)}
          trailing={<IconButton inline icon="search" label="Find Ticket" type="submit" disabled={searching} />}
        />
      </form>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <div style={{ height: 'var(--space_4)' }} />
      {searching ? (
        <Skeleton height="18rem" />
      ) : ticket ? (
        <ExitPanel key={ticket.id} ticket={ticket} on_paid={(payment_id) => set_receipt_id(payment_id)} />
      ) : (
        <EmptyState icon="search" title="Find A Parked Vehicle" body="Enter the ticket number or the plate number to see the amount due." />
      )}
      <ReceiptModal payment_id={receipt_id} on_close={finish} />
    </>
  );
}
