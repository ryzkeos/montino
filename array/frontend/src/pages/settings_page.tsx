import { useEffect, useState, type FormEvent } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { TextField } from '../components/common/text_field';
import { settings_api } from '../services/api';
import { use_form_state } from '../shared/hooks/use_form_state';
import { centavos_to_pesos_text, pesos_to_centavos } from '../shared/utils/formatters';
import { use_settings } from '../state/settings_context';
import { use_ui } from '../state/ui_context';

function to_form(settings: ReturnType<typeof use_settings>['settings']) {
  return {
    business_name: settings.business_name,
    branch_name: settings.branch_name,
    address: settings.address,
    tin: settings.tin,
    ticket_prefix: settings.ticket_prefix,
    currency_code: settings.currency_code,
    timezone: settings.timezone,
    grace_minutes: String(settings.grace_minutes),
    lost_ticket_fee: centavos_to_pesos_text(settings.lost_ticket_fee),
    vat_percent: String(settings.vat_percent),
    discount_percent: String(settings.discount_percent),
  };
}

export function SettingsPage() {
  const { settings, reload_settings } = use_settings();
  const { toast } = use_ui();
  const form = use_form_state(to_form(settings));
  const [busy, set_busy] = useState(false);
  const [failure, set_failure] = useState<string | null>(null);
  const { reset } = form;

  useEffect(() => reset(to_form(settings)), [settings, reset]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const v = form.values;
    const errors: Record<string, string> = {};
    const grace = Number(v.grace_minutes);
    const lost = pesos_to_centavos(v.lost_ticket_fee);
    const vat = Number(v.vat_percent);
    const discount = Number(v.discount_percent);
    if (v.business_name.trim().length < 2) errors.business_name = 'Enter The Business Name';
    if (v.branch_name.trim().length < 2) errors.branch_name = 'Enter The Branch Name';
    if (v.ticket_prefix.trim().length < 2) errors.ticket_prefix = 'Use 2 To 5 Characters';
    if (v.currency_code.trim().length !== 3) errors.currency_code = 'Use A 3 Letter Code';
    if (v.timezone.trim() === '') errors.timezone = 'Enter A Time Zone Like Asia/Manila';
    if (!Number.isInteger(grace) || grace < 0) errors.grace_minutes = 'Use A Whole Number';
    if (lost === null) errors.lost_ticket_fee = 'Enter A Valid Amount';
    if (Number.isNaN(vat) || vat < 0 || vat > 100) errors.vat_percent = 'Use A Number From 0 To 100';
    if (Number.isNaN(discount) || discount < 0 || discount > 100) errors.discount_percent = 'Use A Number From 0 To 100';
    form.set_errors(errors);
    set_failure(null);
    if (Object.keys(errors).length > 0) return;
    set_busy(true);
    try {
      await settings_api.update({
        business_name: v.business_name.trim(),
        branch_name: v.branch_name.trim(),
        address: v.address.trim(),
        tin: v.tin.trim(),
        ticket_prefix: v.ticket_prefix.trim(),
        currency_code: v.currency_code.trim(),
        timezone: v.timezone.trim(),
        grace_minutes: grace,
        lost_ticket_fee: lost ?? 0,
        vat_percent: vat,
        discount_percent: discount,
      });
      toast.success('Settings Saved');
      reload_settings();
    } catch (error) {
      const message = form.apply_error(error);
      if (message) set_failure(message);
    } finally {
      set_busy(false);
    }
  };

  return (
    <>
      <PageHead title="Settings" subtitle="Business Details, Fees And Taxes" />
      <form className="card" onSubmit={submit} noValidate>
        {failure ? <Banner tone="error">{failure}</Banner> : null}
        {failure ? <div style={{ height: 'var(--space_3)' }} /> : null}
        <div className="form_grid">
          <TextField label="Business Name" value={form.values.business_name} error={form.errors.business_name} maxLength={80} onChange={(value) => form.set_value('business_name', value)} />
          <TextField label="Branch Name" value={form.values.branch_name} error={form.errors.branch_name} maxLength={80} onChange={(value) => form.set_value('branch_name', value)} />
          <div className="form_full"><TextField label="Address" value={form.values.address} error={form.errors.address} maxLength={160} onChange={(value) => form.set_value('address', value)} /></div>
          <TextField label="TIN" value={form.values.tin} error={form.errors.tin} maxLength={30} onChange={(value) => form.set_value('tin', value)} />
          <TextField label="Ticket Prefix" value={form.values.ticket_prefix} error={form.errors.ticket_prefix} maxLength={5} onChange={(value) => form.set_value('ticket_prefix', value.toUpperCase())} />
          <TextField label="Currency Code" value={form.values.currency_code} error={form.errors.currency_code} maxLength={3} onChange={(value) => form.set_value('currency_code', value.toUpperCase())} />
          <TextField label="Time Zone" value={form.values.timezone} error={form.errors.timezone} onChange={(value) => form.set_value('timezone', value)} />
          <TextField label="Grace Period (Minutes)" value={form.values.grace_minutes} error={form.errors.grace_minutes} inputMode="numeric" onChange={(value) => form.set_value('grace_minutes', value)} />
          <TextField label="Lost Ticket Fee (PHP)" value={form.values.lost_ticket_fee} error={form.errors.lost_ticket_fee} inputMode="decimal" onChange={(value) => form.set_value('lost_ticket_fee', value)} />
          <TextField label="VAT Percent" value={form.values.vat_percent} error={form.errors.vat_percent} inputMode="decimal" onChange={(value) => form.set_value('vat_percent', value)} />
          <TextField label="PWD And Senior Discount Percent" value={form.values.discount_percent} error={form.errors.discount_percent} inputMode="decimal" onChange={(value) => form.set_value('discount_percent', value)} />
        </div>
        <Row justify="between" className="form_actions">
          <Button type="submit" variant="primary" icon="check" loading={busy}>Save Changes</Button>
        </Row>
      </form>
    </>
  );
}
