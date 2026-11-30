import { useState } from 'react';

import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthForm, FormLink, FormMessage } from '../../src/features/auth/AuthForm';
import { sendPasswordReset } from '../../src/features/auth/authService';
import { validateEmail } from '../../src/features/auth/validation';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const problem = validateEmail(email);
    setEmailError(problem);
    setFormError(null);
    if (problem) {
      return;
    }
    setBusy(true);
    const result = await sendPasswordReset(email);
    setBusy(false);
    if (result.ok) {
      setSent(true);
    } else {
      setFormError(result.message);
    }
  }

  return (
    <AuthForm title="Forgot password">
      {sent ? (
        // Same message whether or not the email has an account, so the form can't reveal accounts.
        <FormMessage tone="info">
          If an account exists for this email, we sent a reset link. Open it on this phone to choose
          a new password.
        </FormMessage>
      ) : (
        <>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={emailError ?? undefined}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
          <Button label="Send reset link" loading={busy} onPress={() => void submit()} />
        </>
      )}
      <FormLink href="/sign-in">Back to sign in</FormLink>
    </AuthForm>
  );
}
