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
import { Row } from '../components/common/row';
import { SearchBar } from '../components/common/search_bar';
import { ListSkeleton } from '../components/common/skeleton';
import { StatusTag } from '../components/common/status_tag';
import { TableWrapper } from '../components/common/table_wrapper';
import { use_toast } from '../components/common/toast';
import { MovieForm } from '../modules/movies/movie_form';
import { DEBOUNCE_MS, PAGE_SIZE } from '../config/api_config';
import { movies_service } from '../services/data_services';
import { ApiError } from '../services/api_service';
import { MOVIE_STATUS_OPTIONS, MOVIE_STATUS_TONES, label_of } from '../shared/constants/option_labels';
import { use_async } from '../shared/hooks/use_async';
import { use_debounce } from '../shared/hooks/use_debounce';
import { format_text } from '../shared/utils/format_text';
import { format_date, format_number, show } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { Movie } from '../types';

const FILTERS_ID = 'movies_filters';
const FORM_ID = 'movies_page_form';

export function MoviesPage() {
  const { user } = use_auth();
  const { notify } = use_toast();
  const is_handler = user?.role === 'handler';
  const [search, set_search] = useState('');
  const query_text = use_debounce(search.trim(), DEBOUNCE_MS);
  const [filters_open, set_filters_open] = useState(false);
  const [draft_status, set_draft_status] = useState('');
  const [status, set_status] = useState('');
  const [page, set_page] = useState(1);
  const [form_target, set_form_target] = useState<Movie | 'new' | null>(null);
  const [busy, set_busy] = useState(false);
  const [delete_target, set_delete_target] = useState<Movie | null>(null);
  const [deleting, set_deleting] = useState(false);

  useEffect(() => {
    set_page(1);
  }, [query_text, status]);

  const state = use_async(
    (signal) =>
      movies_service.list({ q: query_text || undefined, status: status || undefined, page, page_size: PAGE_SIZE }, signal),
    [query_text, status, page],
  );

  const save = async (body: Record<string, unknown>) => {
    if (form_target && form_target !== 'new') {
      await movies_service.update(form_target.id, body);
      notify('Changes Saved');
    } else {
      await movies_service.create(body);
      notify('Movie Added');
    }
    set_form_target(null);
    state.reload();
  };

  const remove = async () => {
    if (!delete_target) return;
    set_deleting(true);
    try {
      await movies_service.remove(delete_target.id);
      notify('Movie Deleted');
      set_delete_target(null);
      state.reload();
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Delete failed. Try again.', 'error');
      set_delete_target(null);
    } finally {
      set_deleting(false);
    }
  };

  return (
    <div className="page_stack">
      <PageHead
        title="Movies"
        subtitle="Projects that need actors and directors"
        actions={
          is_handler ? (
            <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
              <ResponsiveLabel long="Add Movie" short="Add" />
            </Button>
          ) : null
        }
      />
      <SearchBar
        label="Search Movies"
        value={search}
        on_change={set_search}
        filters_open={filters_open}
        on_toggle_filters={() => set_filters_open((current) => !current)}
        filters_id={FILTERS_ID}
      />
      <FilterPanel
        id={FILTERS_ID}
        open={filters_open}
        on_apply={() => set_status(draft_status)}
        on_clear={() => {
          set_draft_status('');
          set_status('');
        }}
      >
        <FilterSelect icon="film" label="Status" all_label="All Statuses" value={draft_status} options={MOVIE_STATUS_OPTIONS} on_change={set_draft_status} />
      </FilterPanel>
      <AsyncView
        state={state}
        skeleton={<ListSkeleton rows={8} />}
        is_empty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            icon="film"
            title="No Movies Found"
            body={is_handler ? 'Add a movie to start planning the schedule.' : 'Try a different search.'}
            action={
              is_handler ? (
                <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
                  Add Movie
                </Button>
              ) : null
            }
          />
        }
      >
        {(data) => (
          <div className="page_stack">
            <TableWrapper label="Movies">
              <table className="data_table">
                <thead>
                  <tr>
                    <th data-align="left">{format_text('Title')}</th>
                    <th data-align="left">{format_text('Genre')}</th>
                    <th data-align="center">{format_text('Status')}</th>
                    <th data-align="center">{format_text('Start')}</th>
                    <th data-align="center">{format_text('End')}</th>
                    <th data-align="left">{format_text('Location')}</th>
                    <th data-align="center">{format_text('Bookings')}</th>
                    {is_handler ? <th data-align="center">{format_text('Actions')}</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((movie) => (
                    <tr key={movie.id}>
                      <td data-align="left" className="data_table_primary" title={movie.title}>
                        {movie.title}
                      </td>
                      <td data-align="left" title={show(movie.genre)}>
                        {show(movie.genre)}
                      </td>
                      <td data-align="center">
                        <StatusTag label={label_of(MOVIE_STATUS_OPTIONS, movie.status)} tone={MOVIE_STATUS_TONES[movie.status] ?? 'neutral'} />
                      </td>
                      <td data-align="center">{format_date(movie.start_date)}</td>
                      <td data-align="center">{format_date(movie.end_date)}</td>
                      <td data-align="left" title={show(movie.main_location)}>
                        {show(movie.main_location)}
                      </td>
                      <td data-align="center">{format_number(movie.booking_count ?? 0)}</td>
                      {is_handler ? (
                        <td data-align="center">
                          <Row justify="between">
                            <IconButton icon="edit" label={`Edit ${movie.title}`} onClick={() => set_form_target(movie)} />
                            <IconButton icon="trash" tone="danger" label={`Delete ${movie.title}`} onClick={() => set_delete_target(movie)} />
                          </Row>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrapper>
            <Pager page={data.page} page_size={data.page_size} total={data.total} on_change={set_page} />
          </div>
        )}
      </AsyncView>
      {form_target ? (
        <FormModal
          title={form_target === 'new' ? 'Add Movie' : 'Edit Movie'}
          form_id={FORM_ID}
          submit_label={form_target === 'new' ? 'Add Movie' : 'Save Changes'}
          busy={busy}
          on_close={() => set_form_target(null)}
        >
          <MovieForm form_id={FORM_ID} initial={form_target === 'new' ? null : form_target} on_submit={save} on_busy_change={set_busy} />
        </FormModal>
      ) : null}
      {delete_target ? (
        <ConfirmDialog
          title="Delete Movie"
          message={`Delete ${delete_target.title}? This cannot be undone.`}
          confirm_label="Delete Movie"
          loading={deleting}
          on_confirm={remove}
          on_cancel={() => set_delete_target(null)}
        />
      ) : null}
    </div>
  );
}
