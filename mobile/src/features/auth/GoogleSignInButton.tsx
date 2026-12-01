import { useState } from 'react';

import googleG from '../../../assets/images/google-g.png';
import { Button } from '../../components/ui/Button';
import { FormMessage } from './AuthForm';
import { signInWithGoogle } from './googleSignIn';

/**
 * "Continue with Google" for the sign-in and create-account screens. Shows its own error message;
 * on success the startup gate moves on (profile setup for a new account, the app otherwise).
 * The G is Google's official, unmodified tile (assets/images/LICENSES.md).
 */
export function GoogleSignInButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePress() {
    setBusy(true);
    setError(null);
    const result = await signInWithGoogle();
    setBusy(false);
    // Backing out of the account picker is not an error: show nothing.
    if (!result.ok && 'message' in result) {
      setError(result.message);
    }
  }

  return (
    <>
      <Button
        label="Continue with Google"
        variant="secondary"
        icon={googleG}
        loading={busy}
        onPress={() => void handlePress()}
      />
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
    </>
  );
}
