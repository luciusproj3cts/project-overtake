import { useState } from 'react';

import { Button } from '../../components/ui/Button';
import { signOut } from './authService';

/** Signs out of this phone; the startup gate then shows the sign-in screen. */
export function SignOutButton() {
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
  }

  return (
    <Button
      label="Sign out"
      variant="secondary"
      loading={busy}
      onPress={() => void handleSignOut()}
    />
  );
}
