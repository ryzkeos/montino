import { useEffect, useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { CheckField } from '../components/common/check_field';
import { DataTable, type Column } from '../components/common/data_table';
import { DataState } from '../components/common/data_state';
import { IconButton } from '../components/common/icon_button';
import { Modal } from '../components/common/modal';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { TableSkeleton } from '../components/common/skeleton';
import { Tag } from '../components/common/tag';
import { TextField } from '../components/common/text_field';
import { vehicle_types_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { use_form_state } from '../shared/hooks/use_form_state';
import { format_text } from '../shared/utils/format_text';
import { centavos_to_pesos_text, format_money, pesos_to_centavos } from '../shared/utils/formatters';
import { use_ui } from '../state/ui_context';
import type { VehicleType } from '../types/api';

const EMPTY_FORM = { code: '', name: '', initial_hours: '3', initial_fee: '', succeeding_fee: '', daily_max: '0.00', is_active: true };

type Mode = { kind: 'create' } | { kind: 'edit'; item: VehicleType } | null;

export function RatesPage() {
  const { toast } = use_ui();
  const state = use_async_data((signal) => vehicle_types_api.list(signal), []);
  const [mode, set_mode] = useState<Mode>(null);
  const form = use_form_state(EMPTY_FORM);
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const { reset } = form;

  useEffect(() => {
    set_failure(null);
    if (mode?.kind === 'edit') {
      const item = mode.item;
      reset({
        code: item.code,
        name: item.name,
        initial_hours: String(item.initial_hours),
        initial_fee: centavos_to_pesos_text(item.initial_fee),
        succeeding_fee: centavos_to_pesos_text(item.succeeding_fee),
        daily_max: centavos_to_pesos_text(item.daily_max),
        is_active: item.is_active,
      });
    } else {
      reset(EMPTY_FORM);
    }
  }, [mode, reset]);

  const close = () => set_mode(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !mode) return;
    const errors: Record<string, string> = {};
    const initial_fee = pesos_to_centavos(form.values.initial_fee);
    const succeeding_fee = pesos_to_centavos(form.values.succeeding_fee);
    const daily_max = pesos_to_centavos(form.values.daily_max);
    const hours = Number(form.values.initial_hours);
    if (form.values.code.trim().length < 2) errors.code = 'Use At Least 2 Characters';
    if (form.values.name.trim().length < 2) errors.name = 'Enter The Name';
    if (!Number.isInteger(hours) || hours < 1) errors.initial_hours = 'Use A Whole Number';
    if (initial_fee === null) errors.initial_fee = 'Enter A Valid Amount';
    if (succeeding_fee === null) errors.succeeding_fee = 'Enter A Valid Amount';
    if (daily_max === null) errors.daily_max = 'Enter A Valid Amount';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    const body = {
      code: form.values.code.trim(),
      name: form.values.name.trim(),
      initial_hours: hours,
      initial_fee: initial_fee ?? 0,
      succeeding_fee: succeeding_fee ?? 0,
      daily_max: daily_max ?? 0,
      is_active: form.values.is_active,
    };
    set_busy(true);
    try {
      if (mode.kind === 'create') await vehicle_types_api.create(body);
      else await vehicle_types_api.update(mode.item.id, body);
      toast.success(mode.kind === 'create' ? 'Vehicle Type Added' : 'Vehicle Type Updated');
      close();
      state.reload();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  const columns: Column<VehicleType>[] = [
    { key: 'name', header: 'Vehicle Type', render: (row) => format_text(row.name) },
    { key: 'code', header: 'Code', render: (row) => row.code, mono: true },
    { key: 'initial_hours', header: 'Initial Hours', render: (row) => `${row.initial_hours} h`, mono: true },
    { key: 'initial_fee', header: 'Initial Fee', render: (row) => format_money(row.initial_fee), align: 'right', mono: true },
    { key: 'succeeding_fee', header: 'Fee Per Next Hour', render: (row) => format_money(row.succeeding_fee), align: 'right', mono: true },
    { key: 'daily_max', header: 'Daily Maximum', render: (row) => (row.daily_max > 0 ? format_money(row.daily_max) : 'No Cap'), align: 'right', mono: true },
    { key: 'status', header: 'Status', render: (row) => <Tag tone={row.is_active ? 'success' : 'error'}>{row.is_active ? 'Active' : 'Inactive'}</Tag>, tooltip: (row) => (row.is_active ? 'Active' : 'Inactive') },
    { key: 'actions', header: 'Actions', render: (row) => <Row justify="center"><IconButton inline icon="edit" label={`Edit ${row.name}`} onClick={() => set_mode({ kind: 'edit', item: row })} /></Row> },
  ];

  return (
    <>
      <PageHead title="Rates" subtitle="Vehicle Types And Parking Fees" actions={<Button variant="primary" icon="plus" short_label="Add" onClick={() => set_mode({ kind: 'create' })}>Add Vehicle Type</Button>} />
      <DataState state={state} skeleton={<TableSkeleton rows={4} />} is_empty={(data) => data.items.length === 0} empty_title="No Vehicle Types Yet" empty_body="Add a vehicle type to set its parking rates." empty_icon="tag">
        {(data) => <DataTable label="Vehicle Types" columns={columns} rows={data.items} row_key={(row) => row.id} min_width="58rem" />}
      </DataState>
      <Modal
        open={mode !== null}
        title={mode?.kind === 'edit' ? 'Edit Vehicle Type' : 'Add Vehicle Type'}
        onClose={close}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" form="rate_form" variant="primary" loading={busy}>Save</Button>
          </>
        }
      >
        <form id="rate_form" onSubmit={submit} noValidate>
          {failure ? <Banner tone="error">{failure}</Banner> : null}
          {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
          <div className="form_grid">
            <TextField label="Name" value={form.values.name} error={form.errors.name} maxLength={40} onChange={(value) => form.set_value('name', value)} />
            <TextField label="Code" value={form.values.code} error={form.errors.code} maxLength={20} onChange={(value) => form.set_value('code', value.toLowerCase())} />
            <TextField label="Initial Hours" value={form.values.initial_hours} error={form.errors.initial_hours} inputMode="numeric" onChange={(value) => form.set_value('initial_hours', value)} />
            <TextField label="Initial Fee (PHP)" value={form.values.initial_fee} error={form.errors.initial_fee} inputMode="decimal" onChange={(value) => form.set_value('initial_fee', value)} />
            <TextField label="Fee Per Next Hour (PHP)" value={form.values.succeeding_fee} error={form.errors.succeeding_fee} inputMode="decimal" onChange={(value) => form.set_value('succeeding_fee', value)} />
            <TextField label="Daily Maximum (0 For No Cap)" value={form.values.daily_max} error={form.errors.daily_max} inputMode="decimal" onChange={(value) => form.set_value('daily_max', value)} />
          </div>
          <CheckField label="Active" checked={form.values.is_active} onChange={(checked) => form.set_value('is_active', checked)} />
        </form>
      </Modal>
    </>
  );
}
