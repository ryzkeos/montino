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
import { Avatar } from '../components/common/avatar';
import { Row } from '../components/common/row';
import { SearchBar } from '../components/common/search_bar';
import { ListSkeleton } from '../components/common/skeleton';
import { StatusTag } from '../components/common/status_tag';
import { TableWrapper } from '../components/common/table_wrapper';
import { use_toast } from '../components/common/toast';
import { PersonForm } from '../modules/people/person_form';
import { DEBOUNCE_MS, PAGE_SIZE } from '../config/api_config';
import { people_service } from '../services/data_services';
import { ApiError } from '../services/api_service';
import {
  KIND_OPTIONS,
  PERSON_STATUS_OPTIONS,
  PERSON_STATUS_TONES,
  label_of,
} from '../shared/constants/option_labels';
import { use_async } from '../shared/hooks/use_async';
import { use_debounce } from '../shared/hooks/use_debounce';
import { format_text } from '../shared/utils/format_text';
import { format_money_minor, format_number, show } from '../shared/utils/formatters';
import { use_auth } from '../state/auth_context';
import type { Person } from '../types';
import './people_page.css';

const FILTERS_ID = 'people_filters';
const FORM_ID = 'people_page_form';

interface PeopleFilters {
  kind: string;
  status: string;
}

const NO_FILTERS: PeopleFilters = { kind: '', status: '' };

export function PeoplePage() {
  const { user } = use_auth();
  const { notify } = use_toast();
  const is_handler = user?.role === 'handler';
  const [search, set_search] = useState('');
  const query_text = use_debounce(search.trim(), DEBOUNCE_MS);
  const [filters_open, set_filters_open] = useState(false);
  const [draft, set_draft] = useState<PeopleFilters>(NO_FILTERS);
  const [applied, set_applied] = useState<PeopleFilters>(NO_FILTERS);
  const [page, set_page] = useState(1);
  const [form_target, set_form_target] = useState<Person | 'new' | null>(null);
  const [busy, set_busy] = useState(false);
  const [delete_target, set_delete_target] = useState<Person | null>(null);
  const [deleting, set_deleting] = useState(false);

  useEffect(() => {
    set_page(1);
  }, [query_text, applied]);

  const state = use_async(
    (signal) =>
      people_service.list(
        {
          q: query_text || undefined,
          kind: applied.kind || undefined,
          status: applied.status || undefined,
          page,
          page_size: PAGE_SIZE,
        },
        signal,
      ),
    [query_text, applied, page],
  );

  const save = async (body: Record<string, unknown>) => {
    if (form_target && form_target !== 'new') {
      await people_service.update(form_target.id, body);
      notify('Changes Saved');
    } else {
      await people_service.create(body);
      notify('Person Added');
    }
    set_form_target(null);
    state.reload();
  };

  const remove = async () => {
    if (!delete_target) return;
    set_deleting(true);
    try {
      await people_service.remove(delete_target.id);
      notify('Person Deleted');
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
        title="People"
        subtitle="Actors and directors"
        actions={
          is_handler ? (
            <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
              <ResponsiveLabel long="Add Person" short="Add" />
            </Button>
          ) : null
        }
      />
      <SearchBar
        label="Search People"
        value={search}
        on_change={set_search}
        filters_open={filters_open}
        on_toggle_filters={() => set_filters_open((current) => !current)}
        filters_id={FILTERS_ID}
      />
      <FilterPanel
        id={FILTERS_ID}
        open={filters_open}
        on_apply={() => set_applied(draft)}
        on_clear={() => {
          set_draft(NO_FILTERS);
          set_applied(NO_FILTERS);
        }}
      >
        <FilterSelect icon="users" label="Type" all_label="All Types" value={draft.kind} options={KIND_OPTIONS} on_change={(kind) => set_draft({ ...draft, kind })} />
        {is_handler ? (
          <FilterSelect icon="check_circle" label="Status" all_label="All Statuses" value={draft.status} options={PERSON_STATUS_OPTIONS} on_change={(status) => set_draft({ ...draft, status })} />
        ) : null}
      </FilterPanel>
      <AsyncView
        state={state}
        skeleton={<ListSkeleton rows={8} />}
        is_empty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            icon="users"
            title="No People Found"
            body={is_handler ? 'Add an actor or director to get started.' : 'Try a different search.'}
            action={
              is_handler ? (
                <Button variant="primary" icon="plus" onClick={() => set_form_target('new')}>
                  Add Person
                </Button>
              ) : null
            }
          />
        }
      >
        {(data) => (
          <div className="page_stack">
            <TableWrapper label="People">
              <table className="data_table">
                <thead>
                  <tr>
                    <th data-align="left">{format_text('Name')}</th>
                    <th data-align="left">{format_text('Stage Name')}</th>
                    <th data-align="center">{format_text('Type')}</th>
                    <th data-align="left">{format_text('City')}</th>
                    <th data-align="left">{format_text('Genres')}</th>
                    <th data-align="center">{format_text('Years')}</th>
                    {is_handler ? <th data-align="center">{format_text('Daily Rate')}</th> : null}
                    {is_handler ? <th data-align="left">{format_text('Email')}</th> : null}
                    {is_handler ? <th data-align="center">{format_text('Phone')}</th> : null}
                    {is_handler ? <th data-align="center">{format_text('Status')}</th> : null}
                    {is_handler ? <th data-align="center">{format_text('Actions')}</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((person) => (
                    <tr key={person.id}>
                      <td data-align="left" className="data_table_primary" title={person.full_name}>
                        <span className="people_name">
                          <Avatar name={person.full_name} src={person.avatar_url} />
                          <span className="people_name_text">{person.full_name}</span>
                        </span>
                      </td>
                      <td data-align="left" title={show(person.stage_name)}>
                        {show(person.stage_name)}
                      </td>
                      <td data-align="center">{format_text(label_of(KIND_OPTIONS, person.kind))}</td>
                      <td data-align="left" title={show(person.city)}>
                        {show(person.city)}
                      </td>
                      <td data-align="left" title={show(person.genres)}>
                        {show(person.genres)}
                      </td>
                      <td data-align="center">{format_number(person.experience_years)}</td>
                      {is_handler ? <td data-align="center">{format_money_minor(person.daily_rate_minor)}</td> : null}
                      {is_handler ? (
                        <td data-align="left" title={show(person.email)}>
                          {show(person.email)}
                        </td>
                      ) : null}
                      {is_handler ? <td data-align="center">{show(person.phone)}</td> : null}
                      {is_handler ? (
                        <td data-align="center">
                          <StatusTag label={label_of(PERSON_STATUS_OPTIONS, person.status)} tone={PERSON_STATUS_TONES[person.status] ?? 'neutral'} />
                        </td>
                      ) : null}
                      {is_handler ? (
                        <td data-align="center">
                          <Row justify="between">
                            <IconButton icon="edit" label={`Edit ${person.full_name}`} onClick={() => set_form_target(person)} />
                            <IconButton icon="trash" tone="danger" label={`Delete ${person.full_name}`} onClick={() => set_delete_target(person)} />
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
          title={form_target === 'new' ? 'Add Person' : 'Edit Person'}
          form_id={FORM_ID}
          submit_label={form_target === 'new' ? 'Add Person' : 'Save Changes'}
          busy={busy}
          on_close={() => set_form_target(null)}
        >
          <PersonForm
            form_id={FORM_ID}
            initial={form_target === 'new' ? null : form_target}
            can_set_status
            on_submit={save}
            on_busy_change={set_busy}
          />
        </FormModal>
      ) : null}
      {delete_target ? (
        <ConfirmDialog
          title="Delete Person"
          message={`Delete ${delete_target.full_name}? This cannot be undone.`}
          confirm_label="Delete Person"
          loading={deleting}
          on_confirm={remove}
          on_cancel={() => set_delete_target(null)}
        />
      ) : null}
    </div>
  );
}
