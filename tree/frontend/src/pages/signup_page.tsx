import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/auth/auth_card";
import { PasswordField } from "../components/auth/password_field";
import { PasswordHelp } from "../components/auth/password_help";
import { Banner } from "../components/common/banner";
import { Button } from "../components/common/button";
import { Row } from "../components/common/row";
import { TextField } from "../components/common/text_field";
import { use_submit } from "../shared/hooks/use_submit";
import { use_auth } from "../state/auth_context";

export const SignupPage = () => {
  const { signup } = use_auth();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({ name: "", email: "", password: "", confirm: "" });
  const [local, set_local] = useState<Record<string, string>>({});
  const [help, set_help] = useState(false);
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const on_submit = async () => {
    const found: Record<string, string> = {};
    if (!values.name.trim()) found.name = "Name is required.";
    if (!values.email.trim()) found.email = "Email is required.";
    if (!values.password) found.password = "Password is required.";
    if (values.confirm !== values.password) found.confirm = "Passwords do not match.";
    set_local(found);
    if (Object.keys(found).length > 0) return;
    await submit(() => signup(values.name.trim(), values.email.trim(), values.password));
  };

  return (
    <AuthCard title="Create Account" subtitle="New accounts start as viewers. An admin can raise your role." footer={<>Have an account? <Link to="/login">Log In</Link></>}>
      <form noValidate onSubmit={(event) => { event.preventDefault(); void on_submit(); }} className="auth_form">
        <TextField label="Name" value={values.name} on_change={set("name")} error={local.name ?? errors.name} auto_complete="name" max_length={80} autofocus />
        <TextField label="Email" type="email" value={values.email} on_change={set("email")} error={local.email ?? errors.email} auto_complete="email" />
        <PasswordField label="Password" value={values.password} on_change={set("password")} error={local.password ?? errors.password} on_help={() => set_help(true)} auto_complete="new-password" />
        <PasswordField label="Confirm Password" value={values.confirm} on_change={set("confirm")} error={local.confirm} on_help={() => set_help(true)} auto_complete="new-password" />
        {message ? <Banner kind="error">{message}</Banner> : null}
        <Row justify="between"><Button variant="primary" type="submit" loading={loading}>Sign Up</Button></Row>
      </form>
      <PasswordHelp open={help} on_close={() => set_help(false)} />
    </AuthCard>
  );
};
