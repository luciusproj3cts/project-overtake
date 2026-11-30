import { isAuthRetryableFetchError, type AuthError, type Session } from '@supabase/supabase-js';

/**
 * Decides the session to start with (Review Focus 4: reopening offline must not sign you out).
 *
 * When the saved access token has expired and the phone is offline, Supabase's `getSession()`
 * reports no session (with a retryable network error) even though the sign-in is still saved.
 * In that case only, the saved session is used, so the app opens normally; Supabase refreshes it
 * once the connection returns. A rejected sign-in (non-network error) means signed out.
 */
export function pickInitialSession(
  result: { session: Session | null; error: AuthError | null },
  storedRaw: string | null,
): Session | null {
  if (result.session) {
    return result.session;
  }
  if (!result.error || !isAuthRetryableFetchError(result.error)) {
    return null;
  }
  return parseStoredSession(storedRaw);
}

function parseStoredSession(raw: string | null): Session | null {
  if (!raw) {
    return null;
  }
  try {
    const value = JSON.parse(raw);
    if (typeof value?.refresh_token === 'string' && typeof value?.user?.id === 'string') {
      return value as Session;
    }
  } catch {
    // Unreadable saved data: treat as signed out.
  }
  return null;
}
