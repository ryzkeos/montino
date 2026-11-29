import { useRef, useState, type FormEvent } from 'react';
import { FormCell, FormGrid } from '../../components/common/form_grid';
import { SegmentedControl } from '../../components/common/segmented_control';
import { SelectField } from '../../components/common/select_field';
import { TextField } from '../../components/common/text_field';
import { use_toast } from '../../components/common/toast';
import { KIND_OPTIONS, PERSON_STATUS_OPTIONS } from '../../shared/constants/option_labels';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../../shared/utils/form_helpers';
import { input_to_minor, minor_to_input } from '../../shared/utils/formatters';
import type { Person, PersonKind } from '../../types';

interface PersonFormProps {
  form_id: string;
  initial: Person | null;
  can_set_status: boolean;
  default_kind?: PersonKind;
  hide_email?: boolean;
  on_submit: (body: Record<string, unknown>) => Promise<void>;
  on_busy_change?: (busy: boolean) => void;
}

export function PersonForm({ form_id, initial, can_set_status, default_kind = 'actor', hide_email = false, on_submit, on_busy_change }: PersonFormProps) {
  const { notify } = use_toast();
  const [kind, set_kind] = useState<string>(initial?.kind ?? default_kind);
  const [first_name, set_first_name] = useState(initial?.first_name ?? '');
  const [last_name, set_last_name] = useState(initial?.last_name ?? '');
  const [stage_name, set_stage_name] = useState(initial?.stage_name ?? '');
  const [email, set_email] = useState(initial?.email ?? '');
  const [phone, set_phone] = useState(initial?.phone ?? '');
  const [city, set_city] = useState(initial?.city ?? '');
  const [genres, set_genres] = useState(initial?.genres ?? '');
  const [languages, set_languages] = useState(initial?.languages ?? '');
  const [experience, set_experience] = useState(String(initial?.experience_years ?? 0));
  const [daily_rate, set_daily_rate] = useState(minor_to_input(initial?.daily_rate_minor));
  const [bio, set_bio] = useState(initial?.bio ?? '');
  const [status, set_status] = useState<string>(initial?.status ?? 'active');
  const [errors, set_errors] = useState<FormErrors>({});
  const busy = useRef(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const years = Number(experience);
    const rate = input_to_minor(daily_rate);
    const found = collect_errors({
      first_name: required_error(first_name, 'First name'),
      last_name: required_error(last_name, 'Last name'),
      experience_years:
        experience.trim() === '' || !Number.isInteger(years) || years < 0 || years > 80 ? 'Use a whole number from 0 to 80' : undefined,
      daily_rate: rate === undefined ? 'Use a valid amount' : undefined,
    });
    set_errors(found);
    if (Object.keys(found).length > 0) return;

    const body: Record<string, unknown> = {
      first_name,
      last_name,
      stage_name,
      ...(hide_email ? {} : { email }),
      phone,
      city,
      genres,
      languages,
      experience_years: years,
      daily_rate_minor: rate,
      bio,
    };
    if (!initial) body.kind = kind;
    if (can_set_status) body.status = status;

    busy.current = true;
    on_busy_change?.(true);
    try {
      await on_submit(body);
    } catch (error) {
      handle_form_error(error, set_errors, notify, { daily_rate_minor: 'daily_rate' });
    } finally {
      busy.current = false;
      on_busy_change?.(false);
    }
  };

  return (
    <form id={form_id} onSubmit={submit} noValidate>
      <FormGrid>
        <FormCell full>
          <SegmentedControl label="Type" options={KIND_OPTIONS} value={kind} on_change={set_kind} disabled={Boolean(initial)} error={errors.kind} />
        </FormCell>
        <FormCell>
          <TextField label="First Name" name="first_name" value={first_name} on_change={set_first_name} error={errors.first_name} max_length={60} />
        </FormCell>
        <FormCell>
          <TextField label="Last Name" name="last_name" value={last_name} on_change={set_last_name} error={errors.last_name} max_length={60} />
        </FormCell>
        <FormCell full>
          <TextField label="Stage Name" name="stage_name" value={stage_name} on_change={set_stage_name} error={errors.stage_name} max_length={60} />
        </FormCell>
        {hide_email ? null : (
          <FormCell>
            <TextField label="Email" name="email" type="email" value={email} on_change={set_email} error={errors.email} max_length={120} />
          </FormCell>
        )}
        <FormCell>
          <TextField label="Phone" name="phone" type="tel" value={phone} on_change={set_phone} error={errors.phone} max_length={20} />
        </FormCell>
        <FormCell full={!hide_email}>
          <TextField label="City" name="city" value={city} on_change={set_city} error={errors.city} max_length={80} />
        </FormCell>
        <FormCell>
          <TextField label="Genres" name="genres" value={genres} on_change={set_genres} error={errors.genres} max_length={120} />
        </FormCell>
        <FormCell>
          <TextField label="Languages" name="languages" value={languages} on_change={set_languages} error={errors.languages} max_length={120} />
        </FormCell>
        <FormCell>
          <TextField label="Years of Experience" name="experience_years" type="number" min="0" max="80" step="1" value={experience} on_change={set_experience} error={errors.experience_years} />
        </FormCell>
        <FormCell>
          <TextField label="Daily Rate (PHP)" name="daily_rate" type="number" min="0" step="0.01" value={daily_rate} on_change={set_daily_rate} error={errors.daily_rate} />
        </FormCell>
        {can_set_status ? (
          <FormCell full>
            <SelectField label="Status" options={PERSON_STATUS_OPTIONS} value={status} on_change={set_status} allow_empty={false} error={errors.status} />
          </FormCell>
        ) : null}
        <FormCell full>
          <TextField label="Bio" name="bio" multiline rows={4} value={bio} on_change={set_bio} error={errors.bio} max_length={500} />
        </FormCell>
      </FormGrid>
    </form>
  );
}
