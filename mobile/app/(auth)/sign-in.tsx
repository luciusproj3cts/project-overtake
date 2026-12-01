import { useLinkingURL } from 'expo-linking';
import { useState } from 'react';

import { Button } from '../../src/components/ui/Button';
import { TextField } from '../../src/components/ui/TextField';
import { AuthForm, FormDivider, FormLink, FormMessage } from '../../src/features/auth/AuthForm';
import { mapAuthError } from '../../src/features/auth/authErrors';
import { parseAuthLink } from '../../src/features/auth/authLinks';
import { signInWithEmail } from '../../src/features/auth/authService';
import { GoogleSignInButton } from '../../src/features/auth/GoogleSignInButton';
import { validateEmail } from '../../src/features/auth/validation';

export default function SignInScreen() {
  // Opened from an expired confirmation link: explain instead of failing silently.
  const link = parseAuthLink(useLinkingURL());
  const linkError = link?.kind === 'error' ? mapAuthError({ code: link.code ?? undefined }) : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const emailProblem = validateEmail(email);
    setEmailError(emailProblem);
    setFormError(null);
    if (emailProblem) {
      return;
    }
    if (!password) {
      setFormError('Enter your password');
      return;
    }
    setBusy(true);
    const result = await signInWithEmail(email, password);
    setBusy(false);
    if (!result.ok) {
      setFormError(result.message);
    }
    // On success the startup gate moves on to profile setup or the app.
  }

  return (
    <AuthForm title="Sign in">
      {linkError ? <FormMessage tone="error">{linkError}</FormMessage> : null}
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={emailError ?? undefined}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
      />
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <Button label="Sign in" loading={busy} onPress={() => void submit()} />
      <FormDivider />
      <GoogleSignInButton />
      <FormLink href="/sign-up">Create an account</FormLink>
      <FormLink href="/forgot-password">Forgot password?</FormLink>
    </AuthForm>
  );
}
