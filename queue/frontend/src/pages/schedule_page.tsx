import './schedule_page.css';
import { useEffect, useState } from 'react';
import { AsyncView } from '../components/common/async_view';
import { Button } from '../components/common/button';
import { ConfirmDialog } from '../components/common/confirm_dialog';
import { EmptyState } from '../components/common/empty_state';
import { FilterPanel } from '../components/common/filter_panel';
import { FilterSelect } from '../components/common/filter_select';
import { FormModal } from '../components/common/form_modal';
import { IconButton } from '../components/common/icon_button';
import { PageHead } from '../components/common/page_head';
import { Pager } from '../components/common/pager';
import { ResponsiveLabel } from '../components/common/responsive_label';
import { SegmentedControl } from '../components/common/segmented_control';
import { ListSkeleton } from '../components/common/skeleton';
import { use_toast } from '../components/common/toast';
import { BookingForm } from '../modules/bookings/booking_form';
import { BookingTable } from '../modules/bookings/booking_table';
import { PAGE_SIZE } from '../config/api_config';
import { bookings_service } from '../services/data_services';
import { ApiError } from '../services/api_service';
import { BOOKING_STATUS_OPTIONS } from '../shared/constants/option_labels';
import { use_async } from '../shared/hooks/use_async';
import { use_movie_options, use_people_options } from '../shared/hooks/use_options';
import { add_days_local, format_date, local_today } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { Booking, SelectOption } from '../types';

const FILTERS_ID = 'schedule_filters';
const FORM_ID = 'schedule_page_form';

const TAB_OPTIONS: SelectOption[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
];

interface ScheduleFilters {
  person_id: string;
  movie_id: string;
  status: string;
}

const NO_FILTERS: ScheduleFilters = { person_id: '', movie_id: '', status: '' };

export function SchedulePage() {
  const { user } = use_auth();
  const { notify } = use_toast();
  const is_handler = user?.role === 'handler';
  const today = local_today();
  const [tab, set_tab] = useState('upcoming');
  const [filters_open, set_filters_open] = useState(false);
  const [draft, set_draft] = useState<ScheduleFilters>(NO_FILTERS);
  const [applied, set_applied] = useState<ScheduleFilters>(NO_FILTERS);
  const [page, set_page] = useState(1);
  const [form_target, set_form_target] = useState<Booking | 'new' | null>(null);
  const [busy, set_busy] = useState(false);
  const [delete_target, set_delete_target] = useState<Booking | null>(null);
  const [deleting, set_deleting] = useState(false);
  const [confirming, set_confirming] = useState<number | null>(null);
  const people = use_people_options();
  const movies = use_movie_options(false);

  useEffect(() => {
    set_page(1);
  }, [tab, applied]);

  const state = use_async(
    (signal) =>
      bookings_service.list(
        {
          person_id: applied.person_id || undefined,
          movie_id: applied.movie_id || undefined,
          status: applied.status || undefined,
          from: tab === 'upcoming' ? today : undefined,
          to: tab === 'past' ? add_days_local(today, -1) : undefined,
          order: tab === 'past' ? 'desc' : 'asc',
          page,
          page_size: PAGE_SIZE,
        },
        signal,
      ),
    [tab, applied, page, today],
  );

  const save = async (body: Record<string, unknown>) => {
    if (form_target && form_target !== 'new') {
      await bookings_service.update(form_target.id, body);
      notify('Changes Saved');
    } else {
      await bookings_service.create(body);
      notify('Booking Added');
    }
    set_form_target(null);
    state.reload();
  };

  const remove = async () => {
    if (!delete_target) return;
    set_deleting(true);
    try {
      await bookings_service.remove(delete_target.id);
      notify('Booking Deleted');
      set_delete_target(null);
      state.reload();
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Delete failed. Try again.', 'error');
      set_delete_target(null);
    } finally {
      set_deleting(false);
    }
  };

  const confirm_booking = async (booking: Booking) => {
    set_confirming(booking.id);
    try {
      await bookings_service.update(booking.id, { status: 'confirmed' });
      notify('Booking Confirmed');
      state.reload();
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Confirm failed. Try again.', 'error');
    } finally {
      set_confirming(null);
    }
  };

  return (
    <div className="page_stack">
      <PageHead
        title="Schedule"
        subtitle={is_handler ? 'All bookings' : 'Your bookings'}
        actions={
          is_handler ? (
            <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
              <ResponsiveLabel long="Add Booking" short="Add" />
            </Button>
          ) : null
        }
      />
      <div className="schedule_toolbar">
        <SegmentedControl label="Show" options={TAB_OPTIONS} value={tab} on_change={set_tab} />
        <IconButton
          icon="filter"
          label="Filters"
          className="schedule_filter_button"
          aria-expanded={filters_open}
          aria-controls={FILTERS_ID}
          onClick={() => set_filters_open((current) => !current)}
        />
      </div>
      <FilterPanel
        id={FILTERS_ID}
        open={filters_open}
        on_apply={() => set_applied(draft)}
        on_clear={() => {
          set_draft(NO_FILTERS);
          set_applied(NO_FILTERS);
        }}
      >
        {is_handler ? (
          <FilterSelect icon="user" label="Person" all_label="All People" value={draft.person_id} options={people.options} on_change={(person_id) => set_draft({ ...draft, person_id })} />
        ) : null}
        <FilterSelect icon="film" label="Movie" all_label="All Movies" value={draft.movie_id} options={movies.options} on_change={(movie_id) => set_draft({ ...draft, movie_id })} />
        <FilterSelect icon="check_circle" label="Status" all_label="All Statuses" value={draft.status} options={BOOKING_STATUS_OPTIONS} on_change={(status) => set_draft({ ...draft, status })} />
      </FilterPanel>
      <AsyncView
        state={state}
        skeleton={<ListSkeleton rows={8} />}
        is_empty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            icon="calendar"
            title="No Bookings Found"
            body={is_handler ? 'Add a booking or assign someone from the queue.' : 'Join the queue to get booked on a movie.'}
            action={
              is_handler ? (
                <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
                  Add Booking
                </Button>
              ) : null
            }
          />
        }
      >
        {(data) => (
          <div className="page_stack">
            <BookingTable
              label="Bookings"
              rows={data.items}
              show_person={Boolean(is_handler)}
              actions={(booking) =>
                is_handler ? (
                  <>
                    <IconButton icon="edit" label={`Edit Booking on ${format_date(booking.booking_date)}`} onClick={() => set_form_target(booking)} />
                    <IconButton icon="trash" tone="danger" label={`Delete Booking on ${format_date(booking.booking_date)}`} onClick={() => set_delete_target(booking)} />
                  </>
                ) : (
                  <IconButton
                    icon="check_circle"
                    label="Confirm Booking"
                    disabled={booking.status !== 'scheduled' || confirming === booking.id}
                    disabled_reason={booking.status === 'scheduled' ? 'Confirming' : 'Only scheduled bookings can be confirmed'}
                    onClick={() => confirm_booking(booking)}
                  />
                )
              }
            />
            <Pager page={data.page} page_size={data.page_size} total={data.total} on_change={set_page} />
          </div>
        )}
      </AsyncView>
      {form_target ? (
        <FormModal
          title={form_target === 'new' ? 'Add Booking' : 'Edit Booking'}
          form_id={FORM_ID}
          submit_label={form_target === 'new' ? 'Add Booking' : 'Save Changes'}
          busy={busy}
          on_close={() => set_form_target(null)}
        >
          <BookingForm form_id={FORM_ID} initial={form_target === 'new' ? null : form_target} on_submit={save} on_busy_change={set_busy} />
        </FormModal>
      ) : null}
      {delete_target ? (
        <ConfirmDialog
          title="Delete Booking"
          message={`Delete the booking for ${delete_target.person.full_name} on ${format_date(delete_target.booking_date)}? This cannot be undone.`}
          confirm_label="Delete Booking"
          loading={deleting}
          on_confirm={remove}
          on_cancel={() => set_delete_target(null)}
        />
      ) : null}
    </div>
  );
}
