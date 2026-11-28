import { useMemo, useRef, useState, type FormEvent } from 'react';
import { DateField } from '../../components/common/date_field';
import { TimeField } from '../../components/common/time_field';
import { FormCell, FormGrid } from '../../components/common/form_grid';
import { SelectField } from '../../components/common/select_field';
import { TextField } from '../../components/common/text_field';
import { use_toast } from '../../components/common/toast';
import { BOOKING_STATUS_OPTIONS } from '../../shared/constants/option_labels';
import { use_movie_options, use_people_options } from '../../shared/hooks/use_options';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../../shared/utils/form_helpers';
import type { Booking, SelectOption } from '../../types';

interface BookingFormProps {
  form_id: string;
  initial: Booking | null;
  on_submit: (body: Record<string, unknown>) => Promise<void>;
  on_busy_change?: (busy: boolean) => void;
}

function with_current(options: SelectOption[], value: string, label: string | undefined): SelectOption[] {
  if (!value || !label || options.some((option) => option.value === value)) return options;
  return [{ value, label }, ...options];
}

export function BookingForm({ form_id, initial, on_submit, on_busy_change }: BookingFormProps) {
  const { notify } = use_toast();
  const people = use_people_options();
  const movies = use_movie_options(!initial);
  const [person_id, set_person_id] = useState(initial ? String(initial.person_id) : '');
  const [movie_id, set_movie_id] = useState(initial ? String(initial.movie_id) : '');
  const [role_name, set_role_name] = useState(initial?.role_name ?? '');
  const [booking_date, set_booking_date] = useState(initial?.booking_date ?? '');
  const [start_time, set_start_time] = useState(initial?.start_time ?? '');
  const [end_time, set_end_time] = useState(initial?.end_time ?? '');
  const [place, set_place] = useState(initial?.place ?? '');
  const [address, set_address] = useState(initial?.address ?? '');
  const [status, set_status] = useState<string>(initial?.status ?? 'scheduled');
  const [notes, set_notes] = useState(initial?.notes ?? '');
  const [errors, set_errors] = useState<FormErrors>({});
  const busy = useRef(false);

  const person_options = useMemo(
    () => with_current(people.options, person_id, initial?.person.full_name),
    [people.options, person_id, initial],
  );
  const movie_choices = useMemo(
    () => with_current(movies.options, movie_id, initial?.movie.title),
    [movies.options, movie_id, initial],
  );
  const selected_movie = movies.movies.find((movie) => String(movie.id) === movie_id);
  const selected_person = people.people.find((person) => String(person.id) === person_id);
  const needs_role = (selected_person?.kind ?? initial?.person.kind) === 'actor';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const found = collect_errors({
      person_id: person_id ? undefined : 'Pick a person',
      movie_id: movie_id ? undefined : 'Pick a movie',
      role_name: needs_role ? required_error(role_name, 'Role') : undefined,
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
        person_id: Number(person_id),
        movie_id: Number(movie_id),
        role_name,
        booking_date,
        start_time,
        end_time,
        place,
        address,
        status,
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
        <FormCell>
          <SelectField label="Person" options={person_options} value={person_id} on_change={set_person_id} error={errors.person_id} />
        </FormCell>
        <FormCell>
          <SelectField label="Movie" options={movie_choices} value={movie_id} on_change={set_movie_id} error={errors.movie_id} />
        </FormCell>
        <FormCell full>
          <TextField label="Role" name="role_name" value={role_name} on_change={set_role_name} error={errors.role_name} max_length={80} />
        </FormCell>
        <FormCell full>
          <DateField
            label="Date"
            min={selected_movie?.start_date}
            max={selected_movie?.end_date}
            value={booking_date}
            on_change={set_booking_date}
            error={errors.booking_date}
          />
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
          <SelectField label="Status" options={BOOKING_STATUS_OPTIONS} value={status} on_change={set_status} allow_empty={false} error={errors.status} />
        </FormCell>
        <FormCell full>
          <TextField label="Notes" name="notes" multiline rows={3} value={notes} on_change={set_notes} error={errors.notes} max_length={300} />
        </FormCell>
      </FormGrid>
    </form>
  );
}
