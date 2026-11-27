import { useState, type FormEvent } from 'react';
import { areas_api, tickets_api, vehicle_types_api } from '../../services/api';
import { use_async_data } from '../../shared/hooks/use_async_data';
import { use_form_state } from '../../shared/hooks/use_form_state';
import { format_text } from '../../shared/utils/format_text';
import { format_number } from '../../shared/utils/formatters';
import type { Ticket } from '../../types/api';
import { Banner } from '../common/banner';
import { Button } from '../common/button';
import { ErrorState } from '../common/error_state';
import { Modal } from '../common/modal';
import { SelectField } from '../common/select_field';
import { Skeleton } from '../common/skeleton';
import { Tag } from '../common/tag';
import { TextField } from '../common/text_field';

export type EntryTarget =
  | { kind: 'slot'; slot_id: number; slot_label: string; area_name: string; vehicle_type_name: string }
  | { kind: 'auto' };

interface EntryModalProps {
  target: EntryTarget;
  on_close: () => void;
  on_issued: (ticket: Ticket) => void;
}

interface PickerProps {
  value: string;
  error?: string;
  on_change: (value: string) => void;
}

function VehicleTypePicker({ value, error, on_change }: PickerProps) {
  const state = use_async_data(
    async (signal) => {
      const [types, areas] = await Promise.all([vehicle_types_api.list(signal), areas_api.list(signal)]);
      return { types: types.items.filter((item) => item.is_active), areas: areas.items };
    },
    [],
  );
  if (state.status === 'error') return <ErrorState message={state.error?.message ?? 'Something Went Wrong. Try Again'} on_retry={state.reload} />;
  if (!state.data) return <Skeleton height="3rem" />;
  const { types, areas } = state.data;
  return (
    <SelectField
      label="Vehicle Type"
      value={value}
      error={error}
      onChange={on_change}
      options={types.map((type) => {
        const free = areas.filter((area) => area.vehicle_type_id === type.id && area.is_active).reduce((sum, area) => sum + area.available, 0);
        return {
          value: String(type.id),
          label: `${format_text(type.name)} (${free > 0 ? `${format_number(free)} ${format_text('Free')}` : format_text('Full')})`,
          disabled: free === 0,
          title: free === 0 ? format_text('No Free Slots') : undefined,
        };
      })}
    />
  );
}

export function EntryModal({ target, on_close, on_issued }: EntryModalProps) {
  const form = use_form_state({ vehicle_type_id: '', plate_number: '', notes: '' });
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const errors: Record<string, string> = {};
    if (target.kind === 'auto' && form.values.vehicle_type_id === '') errors.vehicle_type_id = 'Choose A Vehicle Type';
    if (form.values.plate_number.trim() === '') errors.plate_number = 'Enter The Plate Number';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      const result = await tickets_api.issue({
        plate_number: form.values.plate_number,
        notes: form.values.notes,
        ...(target.kind === 'slot' ? { slot_id: target.slot_id } : { vehicle_type_id: Number(form.values.vehicle_type_id) }),
      });
      on_issued(result.ticket);
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  return (
    <Modal
      open
      title="Vehicle Entry"
      onClose={on_close}
      footer={
        <>
          <Button onClick={on_close}>Cancel</Button>
          <Button type="submit" form="entry_form" variant="primary" icon="entry" loading={busy}>Issue Ticket</Button>
        </>
      }
    >
      <form id="entry_form" className="dialog_stack" onSubmit={submit} noValidate>
        {target.kind === 'slot' ? (
          <div className="slot_summary">
            <span className="slot_badge mono_text">{target.slot_label}</span>
            <div className="slot_summary_text">
              <p className="slot_summary_title">{format_text(target.area_name)}</p>
              <Tag tone="info">{target.vehicle_type_name}</Tag>
            </div>
          </div>
        ) : (
          <VehicleTypePicker value={form.values.vehicle_type_id} error={form.errors.vehicle_type_id} on_change={(value) => form.set_value('vehicle_type_id', value)} />
        )}
        {failure ? <Banner tone="error">{failure}</Banner> : null}
        <div>
          <TextField
            label="Plate Number"
            value={form.values.plate_number}
            error={form.errors.plate_number}
            maxLength={12}
            autoComplete="off"
            autoFocus
            onChange={(value) => form.set_value('plate_number', value.toUpperCase())}
          />
          <TextField label="Notes (Optional)" value={form.values.notes} error={form.errors.notes} maxLength={200} onChange={(value) => form.set_value('notes', value)} />
        </div>
      </form>
    </Modal>
  );
}
