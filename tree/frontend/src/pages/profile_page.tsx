import { useRef, useState } from "react";
import { PasswordField } from "../components/auth/password_field";
import { PasswordHelp } from "../components/auth/password_help";
import { Avatar } from "../components/common/avatar";
import { Banner } from "../components/common/banner";
import { Button } from "../components/common/button";
import { PageHead } from "../components/common/page_head";
import { Marquee } from "../components/common/marquee";
import { Row } from "../components/common/row";
import { SectionHead } from "../components/common/section_head";
import { Tag } from "../components/common/tag";
import { TextField } from "../components/common/text_field";
import { auth_service } from "../services/auth_service";
import { use_submit } from "../shared/hooks/use_submit";
import { process_avatar } from "../shared/utils/process_image";
import { format_date } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";
import { use_toast } from "../state/toast_context";

export const ProfilePage = () => {
  const { user, set_user } = use_auth();
  const toast = use_toast();
  const profile = use_submit();
  const password = use_submit();
  const [name, set_name] = useState(user?.name ?? "");
  const [email, set_email] = useState(user?.email ?? "");
  const [email_password, set_email_password] = useState("");
  const [passwords, set_passwords] = useState({ current: "", next: "", confirm: "" });
  const [confirm_error, set_confirm_error] = useState("");
  const [help, set_help] = useState(false);
  const photo = use_submit();
  const [removing, set_removing] = useState(false);
  const file_input = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const choose_photo = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const ok = await photo.submit(async () => {
      const image = await process_avatar(file);
      const result = await auth_service.upload_avatar(image);
      set_user(result.user);
    });
    if (ok) toast.push("Photo updated.", "success");
  };

  const remove_photo = async () => {
    set_removing(true);
    try {
      const result = await auth_service.remove_avatar();
      set_user(result.user);
      toast.push("Photo removed.", "success");
    } catch {
      toast.push("Could not remove the photo. Try again.", "error");
    } finally {
      set_removing(false);
    }
  };

  const save_profile = async () => {
    const ok = await profile.submit(async () => {
      const result = await auth_service.update_profile(name, email, email_password);
      set_user(result.user);
      set_email(result.user.email);
      set_email_password("");
    });
    if (ok) toast.push("Profile updated.", "success");
  };

  const save_password = async () => {
    if (passwords.next !== passwords.confirm) {
      set_confirm_error("Passwords do not match.");
      return;
    }
    set_confirm_error("");
    const ok = await password.submit(async () => {
      await auth_service.change_password(passwords.current, passwords.next);
    });
    if (ok) {
      set_passwords({ current: "", next: "", confirm: "" });
      toast.push("Password changed.", "success");
    }
  };

  return (
    <>
      <PageHead title="Profile" subtitle="Manage your account." />
      <Row justify="center" wrap className="profile_grid">
        <section className="card" aria-label="Account Details">
          <div className="profile_identity">
            <Avatar name={user.name} src={user.avatar_url} size="lg" />
            <h2 className="profile_identity_name"><Marquee text={user.name} /></h2>
            <div className="profile_identity_meta">
              <Tag value={user.role} />
              <span>Joined {format_date(user.created_at)}</span>
            </div>
          </div>
          <input ref={file_input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Photo File" onChange={(event) => void choose_photo(event)} />
          <Row justify="between">
            <Button icon="plus" loading={photo.loading} onClick={() => file_input.current?.click()}>{user.avatar_url ? "Change Photo" : "Upload Photo"}</Button>
            {user.avatar_url ? <Button icon="trash" loading={removing} onClick={() => void remove_photo()}>Remove Photo</Button> : null}
          </Row>
          <p className="photo_hint">JPG, PNG, or WebP up to 5 MB. It is cropped to a square.</p>
          {photo.message ? <Banner kind="error">{photo.message}</Banner> : null}
          {photo.errors.image ? <Banner kind="error">{photo.errors.image}</Banner> : null}
          <form noValidate onSubmit={(event) => { event.preventDefault(); void save_profile(); }}>
            <TextField label="Name" value={name} on_change={set_name} error={profile.errors.name} max_length={80} />
            <TextField label="Email" type="email" value={email} on_change={set_email} error={profile.errors.email} auto_complete="email" />
            {email.trim().toLowerCase() !== user.email ? (
              <PasswordField label="Password to Confirm" value={email_password} on_change={set_email_password} error={profile.errors.current_password} auto_complete="current-password" />
            ) : null}
            {profile.message ? <Banner kind="error">{profile.message}</Banner> : null}
            <Row justify="between" className="form_actions"><Button variant="primary" type="submit" loading={profile.loading}>Save Changes</Button></Row>
          </form>
        </section>
        <section className="card" aria-label="Change Password">
          <SectionHead title="Change Password" />
          <form noValidate onSubmit={(event) => { event.preventDefault(); void save_password(); }}>
            <PasswordField label="Current Password" value={passwords.current} on_change={(value) => set_passwords({ ...passwords, current: value })} error={password.errors.current_password} auto_complete="current-password" />
            <PasswordField label="New Password" value={passwords.next} on_change={(value) => set_passwords({ ...passwords, next: value })} error={password.errors.new_password} on_help={() => set_help(true)} auto_complete="new-password" />
            <PasswordField label="Confirm Password" value={passwords.confirm} on_change={(value) => set_passwords({ ...passwords, confirm: value })} error={confirm_error} on_help={() => set_help(true)} auto_complete="new-password" />
            {password.message ? <Banner kind="error">{password.message}</Banner> : null}
            <Row justify="between" className="form_actions"><Button variant="primary" type="submit" loading={password.loading}>Change Password</Button></Row>
          </form>
        </section>
      </Row>
      <PasswordHelp open={help} on_close={() => set_help(false)} />
    </>
  );
};
