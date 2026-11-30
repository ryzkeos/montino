import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { CheckField } from '../components/common/check_field';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { IconButton } from '../components/common/icon_button';
import { Modal } from '../components/common/modal';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SelectField } from '../components/common/select_field';
import { Skeleton, TableSkeleton } from '../components/common/skeleton';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { SlotGrid, SlotLegend } from '../components/parking/slot_grid';
import { areas_api, vehicle_types_api } from '../services/api';
import { ApiError } from '../services/api_client';
import { use_async_data } from '../shared/hooks/use_async_data';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { format_number } from '../shared/utils/formatters';
import { use_ui } from '../state/ui_context';
import type { Area, Slot } from '../types/api';

const EMPTY_FORM = { code: '', name: '', vehicle_type_id: '', capacity: '10', is_active: true };

type Mode = { kind: 'create' } | { kind: 'edit'; area: Area } | null;

export function AreasPage() {
  const { toast, confirm } = use_ui();
  const state = use_async_data(
    async (signal) => {
      const [areas, types] = await Promise.all([areas_api.list(signal), vehicle_types_api.list(signal)]);
      return { areas: areas.items, types: types.items };
    },
    [],
  );
  const [mode, set_mode] = useState<Mode>(null);
  const [slots_area, set_slots_area] = useState<Area | null>(null);
  const [slots, set_slots] = useState<Slot[] | null>(null);
  const [slots_error, set_slots_error] = useState<string | null>(null);
  const form = use_form_state(EMPTY_FORM);
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const { reset } = form;

  useEffect(() => {
    set_failure(null);
    if (mode?.kind === 'edit') reset({ code: mode.area.code, name: mode.area.name, vehicle_type_id: String(mode.area.vehicle_type_id), capacity: String(mode.area.capacity), is_active: mode.area.is_active });
    else reset(EMPTY_FORM);
  }, [mode, reset]);

  const load_slots = useCallback(async (area: Area) => {
    set_slots(null);
    set_slots_error(null);
    try {
      set_slots((await areas_api.slots(area.id)).items);
    } catch (error) {
      set_slots_error(error instanceof ApiError ? error.message : 'Something Went Wrong. Try Again');
    }
  }, []);

  useEffect(() => {
    if (slots_area) void load_slots(slots_area);
  }, [slots_area, load_slots]);

  const close = () => set_mode(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !mode) return;
    const errors: Record<string, string> = {};
    const capacity = Number(form.values.capacity);
    if (mode.kind === 'create' && form.values.code.trim().length < 2) errors.code = 'Use 2 To 4 Characters';
    if (form.values.name.trim().length < 2) errors.name = 'Enter The Name';
    if (mode.kind === 'create' && form.values.vehicle_type_id === '') errors.vehicle_type_id = 'Choose A Vehicle Type';
    if (!Number.isInteger(capacity) || capacity < 1) errors.capacity = 'Use A Whole Number';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      if (mode.kind === 'create') {
        await areas_api.create({ code: form.values.code.trim(), name: form.values.name.trim(), vehicle_type_id: Number(form.values.vehicle_type_id), capacity });
        toast.success('Area Added');
      } else {
        await areas_api.update(mode.area.id, { name: form.values.name.trim(), capacity, is_active: form.values.is_active });
        toast.success('Area Updated');
      }
      close();
      state.reload();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  const toggle_slot = async (slot: Slot) => {
    if (!slots_area) return;
    const blocking = slot.status === 'available';
    const approved = await confirm({
      title: blocking ? 'Block Slot' : 'Unblock Slot',
      body: blocking ? `Block slot ${slot.slot_label}? No vehicle can be assigned to it.` : `Unblock slot ${slot.slot_label}? It can receive vehicles again.`,
      confirm_label: blocking ? 'Block Slot' : 'Unblock Slot',
      danger: blocking,
    });
    if (!approved) return;
    try {
      set_slots((await areas_api.set_slot(slots_area.id, slot.id, blocking ? 'blocked' : 'available')).items);
      state.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Something Went Wrong. Try Again');
    }
  };

  const columns: Column<Area>[] = [
    { key: 'name', header: 'Area', render: (row) => format_text(row.name) },
    { key: 'code', header: 'Code', render: (row) => row.code, mono: true },
    { key: 'vehicle_type', header: 'Vehicle Type', render: (row) => format_text(row.vehicle_type_name) },
    { key: 'capacity', header: 'Slots', render: (row) => format_number(row.capacity), mono: true },
    { key: 'occupied', header: 'Occupied', render: (row) => format_number(row.occupied), mono: true },
    { key: 'blocked', header: 'Blocked', render: (row) => format_number(row.blocked), mono: true },
    { key: 'available', header: 'Free', render: (row) => format_number(row.available), mono: true },
    { key: 'status', header: 'Status', render: (row) => <Tag tone={row.is_active ? 'success' : 'warning'}>{row.is_active ? 'Open' : 'Closed'}</Tag>, tooltip: (row) => (row.is_active ? 'Open' : 'Closed') },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Row justify="center">
          <IconButton inline icon="grid" label={`Manage Slots For ${row.name}`} onClick={() => set_slots_area(row)} />
          <IconButton inline icon="edit" label={`Edit ${row.name}`} onClick={() => set_mode({ kind: 'edit', area: row })} />
        </Row>
      ),
    },
  ];

  return (
    <>
      <PageHead title="Areas" subtitle="Parking Areas And Slots" actions={<Button variant="primary" icon="plus" short_label="Add" onClick={() => set_mode({ kind: 'create' })}>Add Area</Button>} />
      <DataState state={state} skeleton={<TableSkeleton rows={5} />} is_empty={(data) => data.areas.length === 0} empty_title="No Areas Yet" empty_body="Add an area for each vehicle type." empty_icon="grid">
        {(data) => <DataTable label="Parking Areas" columns={columns} rows={data.areas} row_key={(row) => row.id} min_width="60rem" />}
      </DataState>

      <Modal
        open={mode !== null}
        title={mode?.kind === 'edit' ? 'Edit Area' : 'Add Area'}
        onClose={close}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" form="area_form" variant="primary" loading={busy}>Save</Button>
          </>
        }
      >
        <form id="area_form" onSubmit={submit} noValidate>
          {failure ? <Banner tone="error">{failure}</Banner> : null}
          {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          <div className="form_grid">
            <TextField label="Name" value={form.values.name} error={form.errors.name} maxLength={40} onChange={(value) => form.set_value('name', value)} />
            <TextField label="Code" value={form.values.code} error={form.errors.code} maxLength={4} disabled={mode?.kind === 'edit'} onChange={(value) => form.set_value('code', value.toUpperCase())} />
            <SelectField
              label="Vehicle Type"
              value={form.values.vehicle_type_id}
              error={form.errors.vehicle_type_id}
              disabled={mode?.kind === 'edit'}
              options={(state.data?.types ?? []).filter((type) => type.is_active || String(type.id) === form.values.vehicle_type_id).map((type) => ({ value: String(type.id), label: format_text(type.name) }))}
              onChange={(value) => form.set_value('vehicle_type_id', value)}
            />
            <TextField label="Total Slots" value={form.values.capacity} error={form.errors.capacity} inputMode="numeric" onChange={(value) => form.set_value('capacity', value)} />
          </div>
          {mode?.kind === 'edit' ? <CheckField label="Area Is Open" checked={form.values.is_active} onChange={(checked) => form.set_value('is_active', checked)} /> : null}
        </form>
      </Modal>

      <Modal open={slots_area !== null} title={slots_area ? `${slots_area.name} Slots` : 'Slots'} size="wide" onClose={() => set_slots_area(null)} footer={<Button onClick={() => set_slots_area(null)}>Close</Button>}>
        {slots_error ? (
          <Banner tone="error">{slots_error}</Banner>
        ) : slots ? (
          <div className="card_stack">
            <SlotLegend />
            <SlotGrid slots={slots} on_select={toggle_slot} />
          </div>
        ) : (
          <Skeleton height="10rem" />
        )}
      </Modal>
    </>
  );
}
