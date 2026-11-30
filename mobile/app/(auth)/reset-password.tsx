import { useLinkingURL } from 'expo-linking';
import { useState } from 'react';

import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthForm, FormLink, FormMessage } from '../../src/features/auth/AuthForm';
import { mapAuthError } from '../../src/features/auth/authErrors';
import { parseAuthLink } from '../../src/features/auth/authLinks';
import { setNewPasswordFromLink } from '../../src/features/auth/authService';
import { validatePassword } from '../../src/features/auth/validation';

/** Opened from the password-reset email (overtake://reset-password#...). */
export default function ResetPasswordScreen() {
  const link = parseAuthLink(useLinkingURL());
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (link?.kind !== 'session' || link.type !== 'recovery') {
    const message =
      link?.kind === 'error'
        ? mapAuthError({ code: link.code ?? undefined })
        : 'Open the reset link from your email on this phone.';
    return (
      <AuthForm title="New password">
        <FormMessage tone="error">{message}</FormMessage>
        <FormLink href="/forgot-password">Send a new reset link</FormLink>
        <FormLink href="/sign-in">Back to sign in</FormLink>
      </AuthForm>
    );
  }
  const tokens = link;

  async function submit() {
    const problem = validatePassword(password);
    setPasswordError(problem);
    setFormError(null);
    if (problem) {
      return;
    }
    setBusy(true);
    const result = await setNewPasswordFromLink(tokens, password);
    setBusy(false);
    if (!result.ok) {
      setFormError(result.message);
    }
    // On success the user is signed in and the startup gate opens the app.
  }

  return (
    <AuthForm title="New password">
      <TextField
        label="New password"
        value={password}
        onChangeText={setPassword}
        error={passwordError ?? undefined}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <Button label="Save new password" loading={busy} onPress={() => void submit()} />
    </AuthForm>
  );
}
