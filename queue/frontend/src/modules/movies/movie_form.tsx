import { useRef, useState, type FormEvent } from 'react';
import { DateField } from '../../components/common/date_field';
import { FormCell, FormGrid } from '../../components/common/form_grid';
import { SelectField } from '../../components/common/select_field';
import { TextField } from '../../components/common/text_field';
import { use_toast } from '../../components/common/toast';
import { MOVIE_STATUS_OPTIONS } from '../../shared/constants/option_labels';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../../shared/utils/form_helpers';
import type { Movie } from '../../types';

interface MovieFormProps {
  form_id: string;
  initial: Movie | null;
  on_submit: (body: Record<string, unknown>) => Promise<void>;
  on_busy_change?: (busy: boolean) => void;
}

export function MovieForm({ form_id, initial, on_submit, on_busy_change }: MovieFormProps) {
  const { notify } = use_toast();
  const [title, set_title] = useState(initial?.title ?? '');
  const [genre, set_genre] = useState(initial?.genre ?? '');
  const [location, set_location] = useState(initial?.main_location ?? '');
  const [status, set_status] = useState<string>(initial?.status ?? 'planning');
  const [start_date, set_start_date] = useState(initial?.start_date ?? '');
  const [end_date, set_end_date] = useState(initial?.end_date ?? '');
  const [synopsis, set_synopsis] = useState(initial?.synopsis ?? '');
  const [errors, set_errors] = useState<FormErrors>({});
  const busy = useRef(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const found = collect_errors({
      title: required_error(title, 'Title'),
      start_date: required_error(start_date, 'Start date'),
      end_date: required_error(end_date, 'End date') ?? (end_date < start_date ? 'Pick a date on or after the start date' : undefined),
    });
    set_errors(found);
    if (Object.keys(found).length > 0) return;

    busy.current = true;
    on_busy_change?.(true);
    try {
      await on_submit({ title, genre, main_location: location, status, start_date, end_date, synopsis });
    } catch (error) {
      handle_form_error(error, set_errors, notify);
    } finally {
      busy.current = false;
      on_busy_change?.(false);
    }
  };

  return (
    <form id={form_id} onSubmit={submit} noValidate>
      <FormGrid>
        <FormCell full>
          <TextField label="Title" name="title" value={title} on_change={set_title} error={errors.title} max_length={120} />
        </FormCell>
        <FormCell>
          <TextField label="Genre" name="genre" value={genre} on_change={set_genre} error={errors.genre} max_length={60} />
        </FormCell>
        <FormCell>
          <SelectField label="Status" options={MOVIE_STATUS_OPTIONS} value={status} on_change={set_status} allow_empty={false} error={errors.status} />
        </FormCell>
        <FormCell full>
          <TextField label="Main Location" name="main_location" value={location} on_change={set_location} error={errors.main_location} max_length={120} />
        </FormCell>
        <FormCell>
          <DateField label="Start Date" value={start_date} on_change={set_start_date} error={errors.start_date} />
        </FormCell>
        <FormCell>
          <DateField label="End Date" min={start_date || undefined} value={end_date} on_change={set_end_date} error={errors.end_date} />
        </FormCell>
        <FormCell full>
          <TextField label="Synopsis" name="synopsis" multiline rows={4} value={synopsis} on_change={set_synopsis} error={errors.synopsis} max_length={500} />
        </FormCell>
      </FormGrid>
    </form>
  );
}
