import { useState } from 'react';
import { AsyncView } from '../components/common/async_view';
import { Button } from '../components/common/button';
import { ConfirmDialog } from '../components/common/confirm_dialog';
import { FormModal } from '../components/common/form_modal';
import { PageHead } from '../components/common/page_head';
import { ResponsiveLabel } from '../components/common/responsive_label';
import { Row } from '../components/common/row';
import { ListSkeleton } from '../components/common/skeleton';
import { use_toast } from '../components/common/toast';
import { AssignForm } from '../modules/queue_entries/assign_form';
import { EnqueueForm } from '../modules/queue_entries/enqueue_form';
import { QueueLane } from '../modules/queue_entries/queue_lane';
import { ApiError } from '../services/api_service';
import { queue_service } from '../services/data_services';
import { use_async } from '../shared/hooks/use_async';
import { use_auth } from '../state/auth_context';
import type { PersonKind, QueueEntry } from '../types';
import './queue_page.css';

const ENQUEUE_FORM_ID = 'queue_page_enqueue_form';
const ASSIGN_FORM_ID = 'queue_page_assign_form';

export function QueuePage() {
  const { user } = use_auth();
  const { notify } = use_toast();
  const is_handler = user?.role === 'handler';
  const own_person_id = user?.person?.id;
  const state = use_async((signal) => queue_service.list(signal), []);
  const [modal, set_modal] = useState<'enqueue' | 'assign' | null>(null);
  const [busy, set_busy] = useState(false);
  const [leave_target, set_leave_target] = useState<QueueEntry | null>(null);
  const [leaving, set_leaving] = useState(false);

  const entries = [...(state.data?.actor ?? []), ...(state.data?.director ?? [])];
  const own_entry = entries.find((entry) => entry.person.id === own_person_id);
  const can_leave = (entry: QueueEntry) => is_handler || entry.person.id === own_person_id;

  const enqueue = async (body: Record<string, unknown>) => {
    await queue_service.enqueue(body);
    notify('Added to Queue');
    set_modal(null);
    state.reload();
  };

  const assign = async (body: Record<string, unknown>) => {
    const result = await queue_service.assign(body as Record<string, unknown> & { kind: PersonKind });
    notify(`${result.booking.person.full_name} Assigned`);
    set_modal(null);
    state.reload();
  };

  const leave = async () => {
    if (!leave_target) return;
    set_leaving(true);
    try {
      await queue_service.leave(leave_target.id);
      notify('Removed From Queue');
      set_leave_target(null);
      state.reload();
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'Remove failed. Try again.', 'error');
      set_leave_target(null);
    } finally {
      set_leaving(false);
    }
  };

  const actions = is_handler ? (
    <>
      <Button variant="primary" icon="user_plus" onClick={() => set_modal('assign')}>
        <ResponsiveLabel long="Assign Next" short="Assign" />
      </Button>
      <Button icon="plus" onClick={() => set_modal('enqueue')}>
        <ResponsiveLabel long="Add to Queue" short="Add" />
      </Button>
    </>
  ) : own_entry ? (
    <Button variant="danger" icon="close" onClick={() => set_leave_target(own_entry)}>
      Leave Queue
    </Button>
  ) : (
    <Button variant="primary" icon="plus" onClick={() => set_modal('enqueue')}>
      Join Queue
    </Button>
  );

  return (
    <div className="page_stack">
      <PageHead title="Queue" subtitle="Assign Next books the person at the front of the line" actions={actions} />
      <AsyncView
        state={state}
        skeleton={
          <Row wrap fill equal justify="between" className="queue_lanes">
            <ListSkeleton rows={4} />
            <ListSkeleton rows={4} />
          </Row>
        }
        is_empty={() => false}
        empty={null}
      >
        {(data) => (
          <Row wrap fill equal justify="between" className="queue_lanes">
            <QueueLane
              title="Actor Queue"
              entries={data.actor}
              empty_body={is_handler ? 'Add an actor to start the line.' : 'Join to be the first in line.'}
              can_leave={can_leave}
              on_leave={set_leave_target}
            />
            <QueueLane
              title="Director Queue"
              entries={data.director}
              empty_body={is_handler ? 'Add a director to start the line.' : 'Join to be the first in line.'}
              can_leave={can_leave}
              on_leave={set_leave_target}
            />
          </Row>
        )}
      </AsyncView>
      {modal === 'enqueue' ? (
        <FormModal title={is_handler ? 'Add to Queue' : 'Join Queue'} form_id={ENQUEUE_FORM_ID} submit_label={is_handler ? 'Add to Queue' : 'Join Queue'} busy={busy} on_close={() => set_modal(null)}>
          <EnqueueForm form_id={ENQUEUE_FORM_ID} show_person={Boolean(is_handler)} on_submit={enqueue} on_busy_change={set_busy} />
        </FormModal>
      ) : null}
      {modal === 'assign' ? (
        <FormModal title="Assign Next" form_id={ASSIGN_FORM_ID} submit_label="Assign Next" busy={busy} on_close={() => set_modal(null)}>
          <AssignForm form_id={ASSIGN_FORM_ID} default_kind="actor" on_submit={assign} on_busy_change={set_busy} />
        </FormModal>
      ) : null}
      {leave_target ? (
        <ConfirmDialog
          title={leave_target.person.id === own_person_id ? 'Leave Queue' : 'Remove From Queue'}
          message={
            leave_target.person.id === own_person_id
              ? 'Leave the queue? You lose your place in line.'
              : `Remove ${leave_target.person.full_name} from the queue?`
          }
          confirm_label={leave_target.person.id === own_person_id ? 'Leave Queue' : 'Remove'}
          loading={leaving}
          on_confirm={leave}
          on_cancel={() => set_leave_target(null)}
        />
      ) : null}
    </div>
  );
}
