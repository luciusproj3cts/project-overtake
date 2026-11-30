import { createIsolatedClient, supabase } from '../../lib/supabase';
import { mapAuthError } from './authErrors';

export type AuthResult = { ok: true } | { ok: false; message: string };
export type SignUpResult =
  { ok: true; needsConfirmation: boolean } | { ok: false; message: string };
export type LinkTokens = { accessToken: string; refreshToken: string };

/** Where Supabase's email links send the user (allowed in supabase/config.jsonc). */
export const APP_LINKS = {
  signIn: 'overtake://sign-in',
  resetPassword: 'overtake://reset-password',
} as const;

type MaybeError = { code?: string; message?: string; name?: string } | null | undefined;

function failure(error: MaybeError): { ok: false; message: string } {
  return { ok: false, message: mapAuthError(error ?? {}) };
}

// Every function below returns a result instead of throwing, so screens only ever show a message.

export async function signUpWithEmail(email: string, password: string): Promise<SignUpResult> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: APP_LINKS.signIn },
    });
    if (error) {
      return failure(error);
    }
    return { ok: true, needsConfirmation: !data.session };
  } catch (e) {
    return failure(e as MaybeError);
  }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? failure(error) : { ok: true };
  } catch (e) {
    return failure(e as MaybeError);
  }
}

/** Sends the confirmation email again (Supabase allows one per minute). */
export async function resendConfirmation(email: string): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: APP_LINKS.signIn },
    });
    return error ? failure(error) : { ok: true };
  } catch (e) {
    return failure(e as MaybeError);
  }
}

/** Emails a link that opens the app's "set new password" screen. */
export async function sendPasswordReset(email: string): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: APP_LINKS.resetPassword,
    });
    return error ? failure(error) : { ok: true };
  } catch (e) {
    return failure(e as MaybeError);
  }
}

/** Signs in with the tokens from an account-confirmation link. */
export async function completeSignInFromLink(tokens: LinkTokens): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.setSession({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
    return error ? failure(error) : { ok: true };
  } catch (e) {
    return failure(e as MaybeError);
  }
}

/**
 * Sets a new password using the tokens from a reset link, then signs in with it. The reset session
 * lives only in a temporary client, so the app's sign-in changes once, at the very end.
 */
export async function setNewPasswordFromLink(
  tokens: LinkTokens,
  newPassword: string,
): Promise<AuthResult> {
  const resetClient = createIsolatedClient();
  try {
    const { data, error } = await resetClient.auth.setSession({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
    if (error) {
      return failure(error);
    }
    const email = data.user?.email;
    const update = await resetClient.auth.updateUser({ password: newPassword });
    if (update.error) {
      return failure(update.error);
    }
    if (!email) {
      return failure(null);
    }
    const signIn = await supabase.auth.signInWithPassword({ email, password: newPassword });
    return signIn.error ? failure(signIn.error) : { ok: true };
  } catch (e) {
    return failure(e as MaybeError);
  } finally {
    try {
      await resetClient.auth.signOut({ scope: 'local' });
    } catch {
      // The temporary session is discarded either way.
    }
  }
}

/** Signs out of this phone only. Works offline: Supabase removes the saved sign-in first. */
export async function signOut(): Promise<void> {
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Nothing useful to tell the user; the gate reacts to the session change.
  }
}
