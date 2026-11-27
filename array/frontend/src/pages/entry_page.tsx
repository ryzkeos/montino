import { useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { DataState } from '../components/common/data_state';
import { Modal } from '../components/common/modal';
import { PageHead } from '../components/common/page_head';
import { SectionHead } from '../components/common/section_head';
import { Skeleton } from '../components/common/skeleton';
import { SelectField } from '../components/common/select_field';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { TicketSheet } from '../components/parking/ticket_sheet';
import { areas_api, tickets_api, vehicle_types_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { format_number } from '../shared/utils/formatters';
import { use_ui } from '../state/ui_context';
import type { Ticket } from '../types/api';

const EMPTY_FORM = { vehicle_type_id: '', plate_number: '', notes: '' };

export function EntryPage() {
  const { toast } = use_ui();
  const state = use_async_data(
    async (signal) => {
      const [types, areas] = await Promise.all([vehicle_types_api.list(signal), areas_api.list(signal)]);
      return { types: types.items.filter((item) => item.is_active), areas: areas.items };
    },
    [],
  );
  const form = use_form_state(EMPTY_FORM);
  const [busy, set_busy] = useState(false);
  const [issued, set_issued] = useState<Ticket | null>(null);
  const [failure, set_failure] = useState<string | null>(null);

  const free_for_type = (type_id: number): number =>
    (state.data?.areas ?? []).filter((area) => area.vehicle_type_id === type_id && area.is_active).reduce((sum, area) => sum + area.available, 0);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const errors: Record<string, string> = {};
    if (form.values.vehicle_type_id === '') errors.vehicle_type_id = 'Choose A Vehicle Type';
    if (form.values.plate_number.trim() === '') errors.plate_number = 'Enter The Plate Number';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      const result = await tickets_api.issue({
        plate_number: form.values.plate_number,
        vehicle_type_id: Number(form.values.vehicle_type_id),
        notes: form.values.notes,
      });
      set_issued(result.ticket);
      toast.success('Ticket Issued');
      state.reload();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
      else toast.error('Check The Highlighted Fields');
    } finally {
      set_busy(false);
    }
  };

  const finish = () => {
    set_issued(null);
    form.reset(EMPTY_FORM);
  };

  return (
    <>
      <PageHead title="Vehicle Entry" subtitle="Issue A Ticket At The Entrance" />
      <DataState
        state={state}
        skeleton={<Skeleton height="22rem" />}
        is_empty={(data) => data.types.length === 0}
        empty_title="No Active Vehicle Types"
        empty_body="An admin must add a vehicle type and rates before tickets can be issued."
        empty_icon="tag"
      >
        {(data) => (
          <div className="split_layout">
            <form className="card" onSubmit={submit} noValidate>
              {failure ? <Banner tone="error">{failure}</Banner> : null}
              {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
              <SelectField
                label="Vehicle Type"
                value={form.values.vehicle_type_id}
                error={form.errors.vehicle_type_id}
                onChange={(value) => form.set_value('vehicle_type_id', value)}
                options={data.types.map((type) => {
                  const free = free_for_type(type.id);
                  return {
                    value: String(type.id),
                    label: `${format_text(type.name)} (${free > 0 ? `${format_number(free)} ${format_text('Free')}` : format_text('Full')})`,
                    disabled: free === 0,
                    title: free === 0 ? format_text('No Free Slots') : undefined,
                  };
                })}
              />
              <TextField
                label="Plate Number"
                value={form.values.plate_number}
                error={form.errors.plate_number}
                maxLength={12}
                autoComplete="off"
                onChange={(value) => form.set_value('plate_number', value.toUpperCase())}
              />
              <TextField label="Notes (Optional)" value={form.values.notes} error={form.errors.notes} maxLength={200} onChange={(value) => form.set_value('notes', value)} />
              <div className="form_actions">
                <Button type="submit" variant="primary" icon="entry" loading={busy}>Issue Ticket</Button>
              </div>
            </form>
            <div>
              <SectionHead title="Availability" />
              <ul className="plain_list card_stack">
                {data.areas.map((area) => (
                  <li key={area.id} className="card area_head">
                    <span className="area_title">{format_text(area.name)}</span>
                    <Tag tone="info">{area.vehicle_type_name}</Tag>
                    <Tag tone={!area.is_active ? 'warning' : area.available === 0 ? 'error' : 'success'}>
                      {!area.is_active ? 'Closed' : area.available === 0 ? 'Full' : `${format_number(area.available)} Free`}
                    </Tag>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </DataState>
      <Modal
        open={issued !== null}
        title="Ticket Issued"
        onClose={finish}
        dismissible={false}
        footer={
          <>
            <Button icon="printer" onClick={() => window.print()}>Print</Button>
            <Button variant="primary" onClick={finish}>New Entry</Button>
          </>
        }
      >
        {issued ? <TicketSheet ticket={issued} /> : null}
      </Modal>
    </>
  );
}
