import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthCard } from "../components/auth/auth_card";
import { PasswordField } from "../components/auth/password_field";
import { Banner } from "../components/common/banner";
import { Button } from "../components/common/button";
import { Row } from "../components/common/row";
import { TextField } from "../components/common/text_field";
import { APP_NAME } from "../config/constants";
import { use_submit } from "../shared/hooks/use_submit";
import { use_auth } from "../state/auth_context";

export const LoginPage = () => {
  const { login } = use_auth();
  const { loading, errors, message, submit } = use_submit();
  const [email, set_email] = useState("");
  const [password, set_password] = useState("");
  const [local, set_local] = useState<Record<string, string>>({});

  const on_submit = async () => {
    const found: Record<string, string> = {};
    if (!email.trim()) found.email = "Email is required.";
    if (!password) found.password = "Password is required.";
    set_local(found);
    if (Object.keys(found).length > 0) return;
    await submit(() => login(email.trim(), password));
  };

  return (
    <AuthCard title={APP_NAME} subtitle="Log in to manage your film story trees." footer={<>No account? <Link to="/signup">Create One</Link></>}>
      <form noValidate onSubmit={(event) => { event.preventDefault(); void on_submit(); }} className="auth_form">
        <TextField label="Email" type="email" value={email} on_change={set_email} error={local.email ?? errors.email} auto_complete="email" autofocus />
        <PasswordField label="Password" value={password} on_change={set_password} error={local.password ?? errors.password} auto_complete="current-password" />
        {message ? <Banner kind="error">{message}</Banner> : null}
        <Row justify="between"><Button variant="primary" type="submit" loading={loading}>Log In</Button></Row>
      </form>
    </AuthCard>
  );
};
