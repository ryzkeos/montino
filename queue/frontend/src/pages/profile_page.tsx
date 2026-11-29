import { useState } from 'react';
import { Banner } from '../components/common/banner';
import { Button } from '../components/common/button';
import { PageHead } from '../components/common/page_head';
import { Row } from '../components/common/row';
import { SectionHead } from '../components/common/section_head';
import { use_toast } from '../components/common/toast';
import { AccountForm } from '../modules/profile/account_form';
import { PasswordForm } from '../modules/profile/password_form';
import { ProfileHero } from '../modules/profile/profile_hero';
import { PersonForm } from '../modules/people/person_form';
import { people_service } from '../services/data_services';
import { KIND_OPTIONS, label_of } from '../shared/constants/option_labels';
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
    notify('Details Saved');
  };

  return (
    <div className="page_stack">
      <PageHead title="Profile" subtitle="Your photo, account, and details" />
      <ProfileHero user={user} role_label={role_label} />
      <Row wrap fill equal justify="between" className="profile_cards">
        <AccountForm user={user} />
        <PasswordForm />
      </Row>
      {person ? (
        <section className="profile_card" aria-labelledby="profile_details_heading">
          <div id="profile_details_heading">
            <SectionHead title="Your Details" />
          </div>
          <PersonForm form_id={FORM_ID} initial={person} can_set_status={false} hide_email on_submit={save} on_busy_change={set_busy} />
          <Row justify="between">
            <Button type="submit" form={FORM_ID} variant="primary" icon="check" loading={busy}>
              Save Details
            </Button>
          </Row>
        </section>
      ) : (
        <Banner tone="info">The handler account has no actor or director profile.</Banner>
      )}
    </div>
  );
}
