import { useRef, useState, type ChangeEvent } from 'react';
import { Avatar } from '../../components/common/avatar';
import { Button } from '../../components/common/button';
import { ConfirmDialog } from '../../components/common/confirm_dialog';
import { Marquee } from '../../components/common/marquee';
import { Row } from '../../components/common/row';
import { use_toast } from '../../components/common/toast';
import { ApiError } from '../../services/api_service';
import { auth_service } from '../../services/data_services';
import { format_text } from '../../shared/utils/format_text';
import { use_auth } from '../../state/auth_context';
import type { AuthUser } from '../../types';
import { AvatarEditor } from './avatar_editor';
import './profile_hero.css';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface ProfileHeroProps {
  user: AuthUser;
  role_label: string;
}

export function ProfileHero({ user, role_label }: ProfileHeroProps) {
  const { refresh_user } = use_auth();
  const { notify } = use_toast();
  const input_ref = useRef<HTMLInputElement>(null);
  const [picked, set_picked] = useState<File | null>(null);
  const [confirm_remove, set_confirm_remove] = useState(false);
  const [removing, set_removing] = useState(false);
  const name = user.person?.full_name ?? user.display_name ?? user.username;
  const has_photo = Boolean(user.avatar_url);

  const on_pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      notify('Pick a JPEG, PNG, WebP, or GIF photo.', 'error');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      notify('This photo is larger than 10 MB. Pick a smaller one.', 'error');
      return;
    }
    set_picked(file);
  };

  const save = async (image: string) => {
    await auth_service.set_avatar(image);
    await refresh_user();
    notify('Photo Saved');
    set_picked(null);
  };

  const remove = async () => {
    set_removing(true);
    try {
      await auth_service.remove_avatar();
      await refresh_user();
      notify('Photo Removed');
      set_confirm_remove(false);
    } catch (error) {
      notify(error instanceof ApiError ? error.message : 'The photo was not removed. Try again.', 'error');
      set_confirm_remove(false);
    } finally {
      set_removing(false);
    }
  };

  return (
    <section className="profile_hero" aria-label="Photo and name">
      <div className="profile_hero_photo">
        <Avatar name={name} src={user.avatar_url} size="large" />
      </div>
      <div className="profile_hero_body">
        <div className="profile_hero_text">
          <h2 className="profile_hero_name">
            <Marquee>{name}</Marquee>
          </h2>
          <p className="profile_hero_meta">
            <Marquee>{`${format_text(role_label)} · @${user.username} · ${user.email}`}</Marquee>
          </p>
        </div>
        <Row justify="between" fill>
          <Button variant="primary" icon={has_photo ? 'camera' : 'upload'} onClick={() => input_ref.current?.click()}>
            {has_photo ? 'Change Photo' : 'Upload Photo'}
          </Button>
          {has_photo ? (
            <Button variant="danger" icon="trash" onClick={() => set_confirm_remove(true)}>
              Remove Photo
            </Button>
          ) : null}
        </Row>
        <input ref={input_ref} type="file" accept={ACCEPTED_TYPES.join(',')} onChange={on_pick} aria-label="Photo file" />
      </div>
      {picked ? <AvatarEditor file={picked} on_close={() => set_picked(null)} on_save={save} /> : null}
      {confirm_remove ? (
        <ConfirmDialog
          title="Remove Photo"
          message="Remove your photo? Your initials show instead."
          confirm_label="Remove Photo"
          loading={removing}
          on_confirm={remove}
          on_cancel={() => set_confirm_remove(false)}
        />
      ) : null}
    </section>
  );
}
