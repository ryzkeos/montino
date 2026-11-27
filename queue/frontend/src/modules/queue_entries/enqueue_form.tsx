import { useRef, useState, type FormEvent } from 'react';
import { FormCell, FormGrid } from '../../components/common/form_grid';
import { SelectField } from '../../components/common/select_field';
import { TextField } from '../../components/common/text_field';
import { use_toast } from '../../components/common/toast';
import { use_movie_options, use_people_options } from '../../shared/hooks/use_options';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../../shared/utils/form_helpers';
import { local_today } from '../../shared/utils/formatters';

interface EnqueueFormProps {
  form_id: string;
  show_person: boolean;
  on_submit: (body: Record<string, unknown>) => Promise<void>;
  on_busy_change?: (busy: boolean) => void;
}

export function EnqueueForm({ form_id, show_person, on_submit, on_busy_change }: EnqueueFormProps) {
  const { notify } = use_toast();
  const people = use_people_options();
  const movies = use_movie_options(true);
  const [person_id, set_person_id] = useState('');
  const [movie_id, set_movie_id] = useState('');
  const [available_from, set_available_from] = useState('');
  const [available_to, set_available_to] = useState('');
  const [notes, set_notes] = useState('');
  const [errors, set_errors] = useState<FormErrors>({});
  const busy = useRef(false);
  const today = local_today();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const found = collect_errors({
      person_id: show_person && !person_id ? 'Pick a person' : undefined,
      available_from: required_error(available_from, 'First day'),
      available_to:
        required_error(available_to, 'Last day') ?? (available_to < available_from ? 'Pick a date on or after the first day' : undefined),
    });
    set_errors(found);
    if (Object.keys(found).length > 0) return;

    busy.current = true;
    on_busy_change?.(true);
    try {
      const body: Record<string, unknown> = { available_from, available_to, notes, movie_id: movie_id ? Number(movie_id) : null };
      if (show_person) body.person_id = Number(person_id);
      await on_submit(body);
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
        {show_person ? (
          <FormCell full>
            <SelectField label="Person" options={people.options} value={person_id} on_change={set_person_id} error={errors.person_id} />
          </FormCell>
        ) : null}
        <FormCell>
          <TextField label="First Free Day" name="available_from" type="date" min={today} value={available_from} on_change={set_available_from} error={errors.available_from} />
        </FormCell>
        <FormCell>
          <TextField label="Last Free Day" name="available_to" type="date" min={available_from || today} value={available_to} on_change={set_available_to} error={errors.available_to} />
        </FormCell>
        <FormCell full>
          <SelectField label="Movie (Optional)" options={movies.options} value={movie_id} on_change={set_movie_id} error={errors.movie_id} />
        </FormCell>
        <FormCell full>
          <TextField label="Notes" name="notes" multiline rows={3} value={notes} on_change={set_notes} error={errors.notes} max_length={300} />
        </FormCell>
      </FormGrid>
    </form>
  );
}
