import { useEffect, useState } from 'react';
import { Button } from '../components/common/button';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { DateField } from '../components/common/date_field';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { Pager } from '../components/common/pager';
import { SelectField } from '../components/common/select_field';
import { TableSkeleton, CardsSkeleton } from '../components/common/skeleton';
import { StatCard } from '../components/common/stat_card';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { ReceiptModal } from '../components/parking/receipt_modal';
import { PAGE_SIZE } from '../config/app_config';
import { payments_api, users_api, vehicle_types_api, type PaymentFilters } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { format_text } from '../shared/utils/format_text';
import { format_datetime, format_duration, format_money, format_number } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { Payment } from '../types/api';

type Filters = Omit<PaymentFilters, 'page' | 'page_size'>;
const EMPTY_FILTERS: Filters = { from: '', to: '', vehicle_type_id: '', cashier_id: '', method: '', search: '' };

const METHOD_LABEL = { cash: 'Cash', gcash: 'GCash', card: 'Card' } as const;

export function TransactionsPage() {
  const { user } = use_auth();
  const is_admin = user?.role === 'admin';
  const [draft, set_draft] = useState<Filters>(EMPTY_FILTERS);
  const [applied, set_applied] = useState<Filters>(EMPTY_FILTERS);
  const [page, set_page] = useState(1);
  const [panel_open, set_panel_open] = useState(false);
  const [receipt_id, set_receipt_id] = useState<number | null>(null);
  const [error_from_dates, set_error_from_dates] = useState('');

  const lookups = use_async_data(
    async (signal) => {
      const [types, cashiers] = await Promise.all([vehicle_types_api.list(signal), is_admin ? users_api.attendants(signal) : Promise.resolve({ items: [] })]);
      return { types: types.items, cashiers: cashiers.items };
    },
    [is_admin],
  );

  const state = use_async_data((signal) => payments_api.list({ ...applied, page, page_size: PAGE_SIZE }, signal), [applied, page]);

  useEffect(() => set_page(1), [applied]);

  const set_field = (key: keyof Filters, value: string) => {
    set_draft((current) => ({ ...current, [key]: value }));
    set_error_from_dates('');
  };

  const apply = () => {
    if (draft.from && draft.to && draft.from > draft.to) {
      set_error_from_dates('Start Date Must Be Before The End Date');
      return;
    }
    set_applied(draft);
  };

  const clear = () => {
    set_draft(EMPTY_FILTERS);
    set_applied(EMPTY_FILTERS);
    set_error_from_dates('');
  };

  const columns: Column<Payment>[] = [
    { key: 'receipt_number', header: 'Receipt Number', render: (row) => row.receipt_number, mono: true },
    { key: 'ticket_number', header: 'Ticket Number', render: (row) => row.ticket_number, mono: true },
    { key: 'plate_number', header: 'Plate Number', render: (row) => row.plate_number, mono: true },
    { key: 'vehicle_type', header: 'Vehicle Type', render: (row) => format_text(row.vehicle_type_name) },
    { key: 'paid_at', header: 'Paid At', render: (row) => format_datetime(row.paid_at) },
    { key: 'duration', header: 'Parked For', render: (row) => format_duration(row.duration_minutes) },
    { key: 'parking_fee', header: 'Parking Fee', render: (row) => format_money(row.parking_fee), align: 'right', mono: true },
    { key: 'discount', header: 'Discount', render: (row) => (row.discount_amount > 0 ? `-${format_money(row.discount_amount)}` : format_money(0)), align: 'right', mono: true },
    { key: 'lost', header: 'Lost Ticket Fee', render: (row) => format_money(row.lost_ticket_fee), align: 'right', mono: true },
    { key: 'total', header: 'Total', render: (row) => format_money(row.total_amount), align: 'right', mono: true },
    { key: 'method', header: 'Method', render: (row) => <Tag>{METHOD_LABEL[row.method]}</Tag>, tooltip: (row) => METHOD_LABEL[row.method] },
    { key: 'cashier', header: 'Cashier', render: (row) => row.cashier_name, align: 'left' },
    { key: 'actions', header: 'Actions', render: (row) => <Row justify="center"><IconButton inline icon="receipt" label={`View Receipt ${row.receipt_number}`} onClick={() => set_receipt_id(row.id)} /></Row> },
  ];

  const method_options = [
    { value: '', label: 'All Methods' },
    { value: 'cash', label: 'Cash' },
    { value: 'gcash', label: 'GCash' },
    { value: 'card', label: 'Card' },
  ];

  return (
    <>
      <PageHead
        title="Transactions"
        subtitle={is_admin ? 'All Payments' : 'Your Payments'}
        actions={<IconButton icon="filter" label="Filters" bordered aria-expanded={panel_open} aria-controls="transaction_filters" onClick={() => set_panel_open((current) => !current)} />}
      />
      {panel_open ? (
        <div id="transaction_filters" className="filter_panel">
          <DateField label="From" value={draft.from} onChange={(value) => set_field('from', value)} error={error_from_dates} />
          <DateField label="To" value={draft.to} onChange={(value) => set_field('to', value)} />
          <SelectField label="Vehicle Type" value={draft.vehicle_type_id} allow_empty options={(lookups.data?.types ?? []).map((type) => ({ value: String(type.id), label: format_text(type.name) }))} onChange={(value) => set_field('vehicle_type_id', value)} />
          {is_admin ? (
            <SelectField label="Cashier" value={draft.cashier_id} allow_empty options={(lookups.data?.cashiers ?? []).map((item) => ({ value: String(item.id), label: item.full_name }))} onChange={(value) => set_field('cashier_id', value)} />
          ) : null}
          <SelectField label="Payment Method" value={draft.method} allow_empty options={method_options.filter((o) => o.value !== '').map((o) => ({ ...o, label: o.value === 'gcash' ? 'GCash' : format_text(o.label) }))} onChange={(value) => set_field('method', value)} />
          <TextField label="Receipt, Ticket Or Plate" value={draft.search} autoComplete="off" onChange={(value) => set_field('search', value)} on_enter={apply} />
          <Row justify="between" className="filter_actions">
            <Button onClick={clear}>Clear</Button>
            <Button variant="primary" onClick={apply}>Apply</Button>
          </Row>
        </div>
      ) : null}
      <DataState
        state={state}
        skeleton={
          <>
            <CardsSkeleton count={4} height="3.5rem" />
            <div style={{ height: 'var(--space_4)' }} />
            <TableSkeleton />
          </>
        }
        is_empty={(data) => data.items.length === 0}
        empty_title="No Transactions Found"
        empty_body="Payments show here after vehicles exit. Try changing the filters."
        empty_icon="receipt"
      >
        {(data) => (
          <>
            <Row justify="around" wrap cards className="stat_block">
              <StatCard icon="receipt" label="Transactions" value={format_number(data.summary.count)} />
              <StatCard icon="tag" label="Total Collected" value={format_money(data.summary.total_amount)} />
              <StatCard icon="users" label="Discounts Given" value={format_money(data.summary.discount_total)} />
              <StatCard icon="key" label="Lost Ticket Fees" value={format_money(data.summary.lost_total)} />
            </Row>
            <DataTable label="Transactions" columns={columns} rows={data.items} row_key={(row) => row.id} min_width="88rem" />
            <Pager page={data.page} page_size={data.page_size} total={data.total} on_change={set_page} />
          </>
        )}
      </DataState>
      <ReceiptModal payment_id={receipt_id} on_close={() => set_receipt_id(null)} />
    </>
  );
}
