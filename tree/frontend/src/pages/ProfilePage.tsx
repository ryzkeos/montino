import { useState } from "react";
import { PasswordField } from "../components/auth/PasswordField";
import { PasswordHelp } from "../components/auth/PasswordHelp";
import { Banner } from "../components/common/Banner";
import { Button } from "../components/common/Button";
import { PageHead } from "../components/common/PageHead";
import { SectionHead } from "../components/common/SectionHead";
import { Tag } from "../components/common/Tag";
import { TextField } from "../components/common/TextField";
import { auth_service } from "../services/auth_service";
import { use_submit } from "../shared/hooks/use_submit";
import { format_date } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";
import { use_toast } from "../state/toast_context";

export const ProfilePage = () => {
  const { user, set_user } = use_auth();
  const toast = use_toast();
  const profile = use_submit();
  const password = use_submit();
  const [name, set_name] = useState(user?.name ?? "");
  const [passwords, set_passwords] = useState({ current: "", next: "", confirm: "" });
  const [confirm_error, set_confirm_error] = useState("");
  const [help, set_help] = useState(false);

  if (!user) return null;

  const save_profile = async () => {
    const ok = await profile.submit(async () => {
      const result = await auth_service.update_profile(name);
      set_user(result.user);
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
      <div className="profile_grid">
        <section className="card" aria-label="Account Details">
          <SectionHead title="Account" note={<Tag value={user.role} />} />
          <form noValidate onSubmit={(event) => { event.preventDefault(); void save_profile(); }}>
            <TextField label="Name" value={name} on_change={set_name} error={profile.errors.name} max_length={80} />
            <TextField label="Email" type="email" value={user.email} on_change={() => undefined} disabled />
            <p className="profile_joined">Joined {format_date(user.created_at)}</p>
            {profile.message ? <Banner kind="error">{profile.message}</Banner> : null}
            <div className="form_actions"><Button variant="primary" type="submit" loading={profile.loading}>Save Changes</Button></div>
          </form>
        </section>
        <section className="card" aria-label="Change Password">
          <SectionHead title="Change Password" />
          <form noValidate onSubmit={(event) => { event.preventDefault(); void save_password(); }}>
            <PasswordField label="Current Password" value={passwords.current} on_change={(value) => set_passwords({ ...passwords, current: value })} error={password.errors.current_password} auto_complete="current-password" />
            <PasswordField label="New Password" value={passwords.next} on_change={(value) => set_passwords({ ...passwords, next: value })} error={password.errors.new_password} on_help={() => set_help(true)} auto_complete="new-password" />
            <PasswordField label="Confirm Password" value={passwords.confirm} on_change={(value) => set_passwords({ ...passwords, confirm: value })} error={confirm_error} on_help={() => set_help(true)} auto_complete="new-password" />
            {password.message ? <Banner kind="error">{password.message}</Banner> : null}
            <div className="form_actions"><Button variant="primary" type="submit" loading={password.loading}>Change Password</Button></div>
          </form>
        </section>
      </div>
      <PasswordHelp open={help} on_close={() => set_help(false)} />
    </>
  );
};
