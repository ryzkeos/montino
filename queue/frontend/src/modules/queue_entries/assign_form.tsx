import { useRef, useState, type FormEvent } from 'react';
import { DateField } from '../../components/common/date_field';
import { TimeField } from '../../components/common/time_field';
import { FormCell, FormGrid } from '../../components/common/form_grid';
import { SegmentedControl } from '../../components/common/segmented_control';
import { SelectField } from '../../components/common/select_field';
import { TextField } from '../../components/common/text_field';
import { use_toast } from '../../components/common/toast';
import { KIND_OPTIONS } from '../../shared/constants/option_labels';
import { use_movie_options } from '../../shared/hooks/use_options';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../../shared/utils/form_helpers';

interface AssignFormProps {
  form_id: string;
  default_kind: string;
  on_submit: (body: Record<string, unknown>) => Promise<void>;
  on_busy_change?: (busy: boolean) => void;
}

export function AssignForm({ form_id, default_kind, on_submit, on_busy_change }: AssignFormProps) {
  const { notify } = use_toast();
  const movies = use_movie_options(true);
  const [kind, set_kind] = useState(default_kind);
  const [movie_id, set_movie_id] = useState('');
  const [role_name, set_role_name] = useState('');
  const [booking_date, set_booking_date] = useState('');
  const [start_time, set_start_time] = useState('');
  const [end_time, set_end_time] = useState('');
  const [place, set_place] = useState('');
  const [address, set_address] = useState('');
  const [notes, set_notes] = useState('');
  const [errors, set_errors] = useState<FormErrors>({});
  const busy = useRef(false);
  const selected_movie = movies.movies.find((movie) => String(movie.id) === movie_id);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const found = collect_errors({
      movie_id: movie_id ? undefined : 'Pick a movie',
      role_name: kind === 'actor' ? required_error(role_name, 'Role') : undefined,
      booking_date: required_error(booking_date, 'Date'),
      start_time: required_error(start_time, 'Start time'),
      end_time: required_error(end_time, 'End time') ?? (end_time <= start_time ? 'Pick a time after the start time' : undefined),
      place: required_error(place, 'Place'),
    });
    set_errors(found);
    if (Object.keys(found).length > 0) return;

    busy.current = true;
    on_busy_change?.(true);
    try {
      await on_submit({
        kind,
        movie_id: Number(movie_id),
        role_name: kind === 'actor' ? role_name : undefined,
        booking_date,
        start_time,
        end_time,
        place,
        address,
        notes,
      });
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
          <SegmentedControl label="Queue" options={KIND_OPTIONS} value={kind} on_change={set_kind} />
        </FormCell>
        <FormCell full>
          <SelectField label="Movie" options={movies.options} value={movie_id} on_change={set_movie_id} error={errors.movie_id} />
        </FormCell>
        {kind === 'actor' ? (
          <FormCell full>
            <TextField label="Role" name="role_name" value={role_name} on_change={set_role_name} error={errors.role_name} max_length={80} />
          </FormCell>
        ) : null}
        <FormCell full>
          <DateField label="Date" min={selected_movie?.start_date} max={selected_movie?.end_date} value={booking_date} on_change={set_booking_date} error={errors.booking_date} />
        </FormCell>
        <FormCell>
          <TimeField label="Start Time" value={start_time} on_change={set_start_time} error={errors.start_time} />
        </FormCell>
        <FormCell>
          <TimeField label="End Time" value={end_time} on_change={set_end_time} error={errors.end_time} />
        </FormCell>
        <FormCell>
          <TextField label="Place" name="place" value={place} on_change={set_place} error={errors.place} max_length={120} />
        </FormCell>
        <FormCell>
          <TextField label="Address" name="address" value={address} on_change={set_address} error={errors.address} max_length={200} />
        </FormCell>
        <FormCell full>
          <TextField label="Notes" name="notes" multiline rows={3} value={notes} on_change={set_notes} error={errors.notes} max_length={300} />
        </FormCell>
      </FormGrid>
    </form>
  );
}
