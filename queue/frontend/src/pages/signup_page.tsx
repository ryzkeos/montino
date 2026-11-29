import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard } from '../components/auth/auth_card';
import { PasswordField } from '../components/auth/password_field';
import { Button } from '../components/common/button';
import { Row } from '../components/common/row';
import { SegmentedControl } from '../components/common/segmented_control';
import { TextField } from '../components/common/text_field';
import { use_toast } from '../components/common/toast';
import { APP_NAME } from '../config/api_config';
import { KIND_OPTIONS } from '../shared/constants/option_labels';
import { use_auth } from '../state/auth_context';
import { collect_errors, handle_form_error, required_error, type FormErrors } from '../shared/utils/form_helpers';
import './signup_page.css';

export function SignupPage() {
  const { signup } = use_auth();
  const { notify } = use_toast();
  const [kind, set_kind] = useState('actor');
  const [first_name, set_first_name] = useState('');
  const [last_name, set_last_name] = useState('');
  const [username, set_username] = useState('');
  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [confirm, set_confirm] = useState('');
  const [errors, set_errors] = useState<FormErrors>({});
  const [submitting, set_submitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const found = collect_errors({
      first_name: required_error(first_name, 'First name'),
      last_name: required_error(last_name, 'Last name'),
      username: required_error(username, 'Username'),
      email: required_error(email, 'Email'),
      password: required_error(password, 'Password'),
      confirm: password !== confirm ? 'Passwords do not match' : undefined,
    });
    set_errors(found);
    if (Object.keys(found).length > 0) return;
    set_submitting(true);
    try {
      await signup({ kind, first_name, last_name, username, email, password });
    } catch (error) {
      handle_form_error(error, set_errors, notify);
      set_submitting(false);
    }
  };

  return (
    <AuthCard
      title="Create Account"
      subtitle={`Join ${APP_NAME} as an actor or director`}
      footer={
        <p>
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      }
    >
      <form className="signup_form" onSubmit={submit} noValidate>
        <SegmentedControl label="I am an" options={KIND_OPTIONS} value={kind} on_change={set_kind} />
        <div className="signup_row">
          <TextField label="First Name" name="first_name" value={first_name} on_change={set_first_name} error={errors.first_name} autocomplete="given-name" />
          <TextField label="Last Name" name="last_name" value={last_name} on_change={set_last_name} error={errors.last_name} autocomplete="family-name" />
        </div>
        <TextField label="Username" name="username" value={username} on_change={set_username} error={errors.username} autocomplete="username" />
        <TextField label="Email" name="email" type="email" value={email} on_change={set_email} error={errors.email} autocomplete="email" />
        <PasswordField label="Password" name="password" value={password} on_change={set_password} error={errors.password} autocomplete="new-password" />
        <PasswordField label="Confirm Password" name="confirm" value={confirm} on_change={set_confirm} error={errors.confirm} autocomplete="new-password" />
        <Row justify="between">
          <Button type="submit" variant="primary" loading={submitting}>
            Create Account
          </Button>
        </Row>
      </form>
    </AuthCard>
  );
}
