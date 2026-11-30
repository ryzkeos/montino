import { useEffect, useState } from 'react';
import { Button } from '../components/common/button';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { Pager } from '../components/common/pager';
import { SelectField } from '../components/common/select_field';
import { TableSkeleton } from '../components/common/skeleton';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { use_parking_dialogs } from '../components/parking/use_parking_dialogs';
import { VoidModal } from '../components/parking/void_modal';
import { PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../config/app_config';
import { tickets_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { use_debounced_value } from '../shared/hooks/use_debounced_value';
import { format_text } from '../shared/utils/format_text';
import { format_datetime, format_duration, minutes_since } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { Ticket } from '../types/api';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Parked Now' },
  { value: 'completed', label: 'Completed' },
  { value: 'void', label: 'Voided' },
  { value: 'all', label: 'All Tickets' },
];

function parked_minutes(ticket: Ticket): number {
  if (ticket.exit_at) return Math.max(0, Math.ceil((new Date(ticket.exit_at).getTime() - new Date(ticket.entry_at).getTime()) / 60000));
  return minutes_since(ticket.entry_at);
}

export function VehiclesPage() {
  const { user } = use_auth();
  const [status, set_status] = useState('active');
  const [search, set_search] = useState('');
  const [page, set_page] = useState(1);
  const [void_target, set_void_target] = useState<Ticket | null>(null);
  const debounced = use_debounced_value(search, SEARCH_DEBOUNCE_MS);

  useEffect(() => set_page(1), [debounced, status]);

  const state = use_async_data(
    (signal) => tickets_api.list({ status, search: debounced.trim(), page, page_size: PAGE_SIZE }, signal),
    [status, debounced, page],
  );

  const { open_entry, open_exit, dialogs } = use_parking_dialogs(state.reload);

  const columns: Column<Ticket>[] = [
    { key: 'ticket_number', header: 'Ticket Number', render: (row) => row.ticket_number, mono: true },
    { key: 'plate_number', header: 'Plate Number', render: (row) => row.plate_number, mono: true },
    { key: 'vehicle_type', header: 'Vehicle Type', render: (row) => format_text(row.vehicle_type_name) },
    { key: 'area', header: 'Area', render: (row) => format_text(row.area_name), align: 'left' },
    { key: 'slot', header: 'Slot', render: (row) => row.slot_label, mono: true },
    { key: 'entry_at', header: 'Time In', render: (row) => format_datetime(row.entry_at) },
    { key: 'duration', header: 'Parked For', render: (row) => format_duration(parked_minutes(row)) },
    { key: 'attendant', header: 'Attendant', render: (row) => row.entry_attendant_name, align: 'left' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Tag tone={row.status === 'active' ? 'info' : row.status === 'completed' ? 'success' : 'error'}>{row.status === 'active' ? 'Parked' : row.status === 'completed' ? 'Completed' : 'Voided'}</Tag>,
      tooltip: (row) => format_text(row.void_reason ?? row.status),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.status === 'active' ? (
          <Row justify="center">
            <IconButton inline icon="exit" label={`Process Exit For ${row.plate_number}`} onClick={() => open_exit(row.ticket_number)} />
            {user?.role === 'admin' ? <IconButton inline danger icon="ban" label={`Void ${row.ticket_number}`} onClick={() => set_void_target(row)} /> : null}
          </Row>
        ) : (
          <Row justify="center" />
        ),
    },
  ];

  return (
    <>
      <PageHead title="Vehicles" subtitle="Tickets And Parked Vehicles" actions={<Button variant="primary" icon="entry" short_label="Entry" onClick={() => open_entry({ kind: 'auto' })}>New Entry</Button>} />
      <div className="toolbar">
        <TextField label="Search Ticket Or Plate" type="search" value={search} autoComplete="off" onChange={set_search} trailing={<IconButton inline icon="search" label="Search" tabIndex={-1} />} />
        <div className="toolbar_select">
          <SelectField label="Show" value={status} options={STATUS_OPTIONS.map((o) => ({ ...o, label: format_text(o.label) }))} onChange={set_status} />
        </div>
      </div>
      <DataState
        state={state}
        skeleton={<TableSkeleton />}
        is_empty={(data) => data.items.length === 0}
        empty_title={debounced ? 'No Matching Tickets' : 'No Tickets Found'}
        empty_body={debounced ? 'Try a different ticket number or plate number.' : 'Tickets show here after vehicles enter.'}
        empty_icon="car"
      >
        {(data) => (
          <>
            <DataTable label="Tickets" columns={columns} rows={data.items} row_key={(row) => row.id} min_width="70rem" />
            <Pager page={data.page} page_size={data.page_size} total={data.total} on_change={set_page} />
          </>
        )}
      </DataState>
      {dialogs}
      <VoidModal ticket={void_target} on_close={() => set_void_target(null)} on_done={() => { set_void_target(null); state.reload(); }} />
    </>
  );
}
