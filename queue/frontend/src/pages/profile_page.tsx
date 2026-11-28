import { useState } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SectionHead } from '../components/common/section_head';
import { use_toast } from '../components/common/toast';
import { PersonForm } from '../modules/people/person_form';
import { people_service } from '../services/data_services';
import { label_of, KIND_OPTIONS } from '../shared/constants/option_labels';
import { format_text } from '../shared/utils/format_text';
import { use_auth } from '../state/auth_context';
import './profile_page.css';

const FORM_ID = 'profile_page_form';

export function ProfilePage() {
  const { user, refresh_user } = use_auth();
  const { notify } = use_toast();
  const [busy, set_busy] = useState(false);
  if (!user) return null;
  const person = user.person;
  const role_label = user.role === 'handler' ? 'Handler' : label_of(KIND_OPTIONS, user.role);

  const save = async (body: Record<string, unknown>) => {
    if (!person) return;
    await people_service.update(person.id, body);
    await refresh_user();
    notify('Profile Saved');
  };

  return (
    <div className="page_stack profile_page">
      <PageHead title="Profile" subtitle={role_label} />
      <section className="profile_card" aria-labelledby="profile_account_heading">
        <div id="profile_account_heading">
          <SectionHead title="Account" />
        </div>
        <dl className="profile_details">
          <div className="profile_detail">
            <dt>{format_text('Username')}</dt>
            <dd title={user.username}>{user.username}</dd>
          </div>
          <div className="profile_detail">
            <dt>{format_text('Email')}</dt>
            <dd title={user.email}>{user.email}</dd>
          </div>
          <div className="profile_detail">
            <dt>{format_text('Role')}</dt>
            <dd>{format_text(role_label)}</dd>
          </div>
        </dl>
      </section>
      {person ? (
        <section className="profile_card" aria-labelledby="profile_details_heading">
          <div id="profile_details_heading">
            <SectionHead title="Your Details" />
          </div>
          <PersonForm form_id={FORM_ID} initial={person} can_set_status={false} on_submit={save} on_busy_change={set_busy} />
          <Row justify="between">
            <Button type="submit" form={FORM_ID} variant="primary" loading={busy}>
              Save Changes
            </Button>
          </Row>
        </section>
      ) : (
        <Banner tone="info">The handler account has no actor or director profile.</Banner>
      )}
    </div>
  );
}
