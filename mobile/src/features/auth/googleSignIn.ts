import {
  GoogleSignin,
  isCancelledResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import { env } from '../../lib/env';
import { supabase } from '../../lib/supabase';
import { mapAuthError } from './authErrors';
import type { AuthResult } from './authService';

/** `cancelled` means the user backed out: the screen shows nothing. */
export type GoogleSignInResult = AuthResult | { ok: false; cancelled: true };

const CANCELLED = { ok: false, cancelled: true } as const;

// Android status codes the library passes through (Google Play services CommonStatusCodes).
const NETWORK_ERROR = '7';
const DEVELOPER_ERROR = '10'; // app ID / SHA-1 / client ID don't match the Google Cloud setup

const CODE_MESSAGES: Record<string, string> = {
  [statusCodes.PLAY_SERVICES_NOT_AVAILABLE]: 'Google sign-in is not available on this phone',
  [NETWORK_ERROR]: 'No internet connection. Try again',
  [DEVELOPER_ERROR]: "Google sign-in isn't working right now. Sign in with email instead",
};

/**
 * Picks a Google account on the phone, then signs in to Supabase with Google's ID token.
 * Never throws. All Google-specific code stays in this file, so the library can be swapped
 * (e.g. for Android Credential Manager) without touching the screens.
 */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  try {
    // The Web client ID makes Google issue an ID token that Supabase accepts.
    GoogleSignin.configure({ webClientId: env.googleWebClientId });
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (isCancelledResponse(response)) {
      return CANCELLED;
    }
    const idToken = response.data.idToken;
    // OVERTAKE keeps its own (Supabase) sign-in; dropping Google's makes the account picker
    // appear next time instead of silently reusing the last account.
    await forgetGoogleAccount();
    if (!idToken) {
      return { ok: false, message: mapAuthError({}) };
    }
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken });
    return error ? { ok: false, message: mapAuthError(error) } : { ok: true };
  } catch (e) {
    return fromError(e);
  }
}

async function forgetGoogleAccount() {
  try {
    await GoogleSignin.signOut();
  } catch {
    // Only affects whether the picker shows next time.
  }
}

function fromError(e: unknown): GoogleSignInResult {
  if (isErrorWithCode(e)) {
    if (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS) {
      return CANCELLED;
    }
    const message = CODE_MESSAGES[e.code];
    if (message) {
      return { ok: false, message };
    }
  }
  return { ok: false, message: mapAuthError((e ?? {}) as { name?: string; code?: string }) };
}
