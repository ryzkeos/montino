import { useState, type FormEvent } from 'react';
import { tickets_api } from '../../services/api';
import { use_async_data } from '../../shared/hooks/use_async_data';
import { use_form_state } from '../../shared/hooks/use_form_state';
import { format_text } from '../../shared/utils/format_text';
import { format_datetime, format_duration, format_money, minutes_since, pesos_to_centavos } from '../../shared/utils/formatters';
import { use_ui } from '../../state/ui_context';
import type { DiscountType, PaymentMethod, Ticket } from '../../types/api';
import { Banner } from '../common/banner';
import { Button } from '../common/button';
import { CheckField } from '../common/check_field';
import { IconButton } from '../common/icon_button';
import { SectionHead } from '../common/section_head';
import { SelectField } from '../common/select_field';
import { Skeleton } from '../common/skeleton';
import { TextField } from '../common/text_field';
import { DetailItem } from './detail_item';
import { FeeBreakdown } from './fee_breakdown';


interface ExitPanelProps {
  ticket: Ticket;
  on_paid: (payment_id: number) => void;
}

const DISCOUNT_OPTIONS = [
  { value: 'none', label: 'No Discount' },
  { value: 'pwd', label: 'PWD' },
  { value: 'senior', label: 'Senior Citizen' },
];

const METHOD_OPTIONS = [
  { value: 'cash', label: 'Cash' },
  { value: 'gcash', label: 'GCash' },
  { value: 'card', label: 'Card' },
];

export function ExitPanel({ ticket, on_paid }: ExitPanelProps) {
  const { toast } = use_ui();
  const [is_lost, set_is_lost] = useState(false);
  const form = use_form_state({ discount_type: 'none', discount_id_number: '', method: 'cash', cash_text: '', reference_number: '' });
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const discount_type = form.values.discount_type as DiscountType;

  const quote_state = use_async_data(
    (signal) => tickets_api.quote(ticket.id, { is_lost_ticket: is_lost, discount_type }, signal).then((result) => result.quote),
    [ticket.id, is_lost, discount_type],
  );
  const quote = quote_state.data;
  const total = quote?.total_amount ?? 0;
  const method = form.values.method as PaymentMethod;
  const tendered = pesos_to_centavos(form.values.cash_text);
  const change = tendered !== null && tendered >= total ? tendered - total : 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !quote) return;
    const errors: Record<string, string> = {};
    if (discount_type !== 'none' && form.values.discount_id_number.trim().length < 3) errors.discount_id_number = 'Enter The Discount Id Number';
    if (total > 0 && method === 'cash') {
      if (tendered === null) errors.cash_text = 'Enter The Cash Received';
      else if (tendered < total) errors.cash_text = 'Cash Received Is Lower Than The Total Due';
    }
    if (total > 0 && method !== 'cash' && form.values.reference_number.trim().length < 4) errors.reference_number = 'Enter The Payment Reference Number';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      const result = await tickets_api.pay(ticket.id, {
        is_lost_ticket: is_lost,
        discount_type,
        discount_id_number: form.values.discount_id_number.trim(),
        method: total === 0 ? 'cash' : method,
        amount_tendered: total === 0 ? 0 : tendered ?? 0,
        reference_number: form.values.reference_number.trim(),
      });
      toast.success('Payment Completed');
      on_paid(result.payment_id);
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
      quote_state.reload();
    } finally {
      set_busy(false);
    }
  };

  return (
    <form className="card_stack" onSubmit={submit} noValidate>
      <section className="card">
        <dl className="detail_list">
          <DetailItem label="Ticket Number" mono>{ticket.ticket_number}</DetailItem>
          <DetailItem label="Plate Number" mono>{ticket.plate_number}</DetailItem>
          <DetailItem label="Vehicle Type">{format_text(ticket.vehicle_type_name)}</DetailItem>
          <DetailItem label="Slot" mono>{ticket.slot_label}</DetailItem>
          <DetailItem label="Time In">{format_datetime(ticket.entry_at)}</DetailItem>
          <DetailItem label="Parked For">{format_duration(minutes_since(ticket.entry_at))}</DetailItem>
        </dl>
      </section>

      <section className="card">
        <CheckField label="Lost Ticket" checked={is_lost} onChange={set_is_lost} />
        <div className="form_grid" style={{ marginTop: 'var(--space_2)' }}>
          <SelectField label="Discount" value={form.values.discount_type} options={DISCOUNT_OPTIONS.map((o) => ({ ...o, label: format_text(o.label) }))} onChange={(value) => form.set_value('discount_type', value)} />
          {discount_type !== 'none' ? (
            <TextField label="Discount Id Number" value={form.values.discount_id_number} error={form.errors.discount_id_number} maxLength={40} onChange={(value) => form.set_value('discount_id_number', value)} />
          ) : null}
        </div>
      </section>

      <section className="card">
        <SectionHead title="Amount Due" note={<IconButton inline icon="refresh" label="Refresh Amount" disabled={quote_state.refreshing} onClick={quote_state.reload} />} />
        {quote_state.status === 'error' ? (
          <Banner tone="error">{quote_state.error?.message ?? 'Could Not Compute The Fee'}</Banner>
        ) : quote ? (
          <FeeBreakdown quote={quote} />
        ) : (
          <Skeleton height="10rem" />
        )}
      </section>

      <section className="card">
        {failure ? <Banner tone="error">{failure}</Banner> : null}
        {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
        {quote && total === 0 ? (
          <Banner tone="success">No Payment Is Needed For This Exit.</Banner>
        ) : (
          <div className="form_grid">
            <SelectField label="Payment Method" value={form.values.method} options={METHOD_OPTIONS.map((o) => ({ ...o, label: o.value === 'gcash' ? 'GCash' : format_text(o.label) }))} onChange={(value) => form.set_value('method', value)} />
            {method === 'cash' ? (
              <TextField label="Cash Received" value={form.values.cash_text} error={form.errors.cash_text} inputMode="decimal" autoComplete="off" onChange={(value) => form.set_value('cash_text', value)} />
            ) : (
              <TextField label="Reference Number" value={form.values.reference_number} error={form.errors.reference_number} maxLength={60} autoComplete="off" onChange={(value) => form.set_value('reference_number', value)} />
            )}
          </div>
        )}
        {quote && total > 0 && method === 'cash' ? (
          <p className="number_text" style={{ marginBottom: 'var(--space_3)' }}>{`${format_text('Change')}: ${format_money(change)}`}</p>
        ) : null}
        <div className="form_actions">
          <Button type="submit" variant="primary" icon="check" loading={busy} disabled={!quote} disabled_reason="Wait For The Amount To Load">
            {total === 0 && quote ? 'Complete Exit' : 'Complete Payment'}
          </Button>
        </div>
      </section>
    </form>
  );
}
