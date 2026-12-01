import { useState } from 'react';

import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthForm, FormDivider, FormLink, FormMessage } from '../../src/features/auth/AuthForm';
import { resendConfirmation, signUpWithEmail } from '../../src/features/auth/authService';
import { GoogleSignInButton } from '../../src/features/auth/GoogleSignInButton';
import { validateEmail, validatePassword } from '../../src/features/auth/validation';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const next = {
      email: validateEmail(email) ?? undefined,
      password: validatePassword(password) ?? undefined,
    };
    setErrors(next);
    setFormError(null);
    if (next.email || next.password) {
      return;
    }
    setBusy(true);
    const result = await signUpWithEmail(email, password);
    setBusy(false);
    if (!result.ok) {
      setFormError(result.message);
    } else if (result.needsConfirmation) {
      setSentTo(email.trim());
    }
  }

  async function resend() {
    if (!sentTo) {
      return;
    }
    setBusy(true);
    const result = await resendConfirmation(sentTo);
    setBusy(false);
    setNotice(result.ok ? 'Sent again. Check your inbox and spam folder.' : result.message);
  }

  if (sentTo) {
    return (
      <AuthForm title="Check your email">
        <FormMessage tone="info">
          {`We sent a link to ${sentTo}. Open it on this phone to finish creating your account.`}
        </FormMessage>
        <FormMessage tone="info">
          If you already have an account with this email, sign in instead.
        </FormMessage>
        {notice ? <FormMessage tone="info">{notice}</FormMessage> : null}
        <Button
          label="Resend email"
          variant="secondary"
          loading={busy}
          onPress={() => void resend()}
        />
        <FormLink href="/sign-in">Back to sign in</FormLink>
      </AuthForm>
    );
  }

  return (
    <AuthForm title="Create account">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <Button label="Create account" loading={busy} onPress={() => void submit()} />
      <FormDivider />
      <GoogleSignInButton />
      <FormLink href="/sign-in">I already have an account</FormLink>
    </AuthForm>
  );
}
