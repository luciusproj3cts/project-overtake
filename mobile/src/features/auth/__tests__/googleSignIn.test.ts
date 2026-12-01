import { signInWithGoogle } from '../googleSignIn';

const mockGoogle = {
  configure: jest.fn(),
  hasPlayServices: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
};
const mockAuth = { signInWithIdToken: jest.fn() };

// Stand-in for the native Google library (same codes as its Android module).
jest.mock('@react-native-google-signin/google-signin', () => ({
  get GoogleSignin() {
    return mockGoogle;
  },
  statusCodes: {
    SIGN_IN_CANCELLED: '12501',
    IN_PROGRESS: 'ASYNC_OP_IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
    SIGN_IN_REQUIRED: '4',
  },
  isCancelledResponse: (response: { type: string }) => response.type === 'cancelled',
  isErrorWithCode: (error: unknown) =>
    typeof error === 'object' && error !== null && 'code' in error,
}));
jest.mock('../../../lib/supabase', () => ({
  supabase: {
    get auth() {
      return mockAuth;
    },
  },
}));
jest.mock('../../../lib/env', () => ({ env: { googleWebClientId: 'web-client-id' } }));

function codeError(code: string) {
  return Object.assign(new Error(`native error ${code}`), { code });
}

const success = { type: 'success', data: { idToken: 'tok', user: { email: 'd@example.com' } } };

beforeEach(() => {
  jest.clearAllMocks();
  mockGoogle.hasPlayServices.mockResolvedValue(true);
  mockGoogle.signIn.mockResolvedValue(success);
  mockGoogle.signOut.mockResolvedValue(null);
  mockAuth.signInWithIdToken.mockResolvedValue({ data: {}, error: null });
});

describe('signInWithGoogle', () => {
  it('signs in to Supabase with the Google ID token', async () => {
    expect(await signInWithGoogle()).toEqual({ ok: true });

    expect(mockGoogle.configure).toHaveBeenCalledWith({ webClientId: 'web-client-id' });
    expect(mockAuth.signInWithIdToken).toHaveBeenCalledWith({ provider: 'google', token: 'tok' });
  });

  it('forgets the chosen Google account, so the account picker shows next time', async () => {
    await signInWithGoogle();

    expect(mockGoogle.signOut).toHaveBeenCalledTimes(1);
  });

  it('still signs in when forgetting the Google account fails', async () => {
    mockGoogle.signOut.mockRejectedValue(new Error('offline'));

    expect(await signInWithGoogle()).toEqual({ ok: true });
  });

  it('returns "cancelled" without contacting Supabase when the user backs out', async () => {
    mockGoogle.signIn.mockResolvedValue({ type: 'cancelled', data: null });

    expect(await signInWithGoogle()).toEqual({ ok: false, cancelled: true });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('treats a cancel reported as an error the same way', async () => {
    mockGoogle.signIn.mockRejectedValue(codeError('12501'));

    expect(await signInWithGoogle()).toEqual({ ok: false, cancelled: true });
  });

  it('stays quiet when a sign-in is already open', async () => {
    mockGoogle.signIn.mockRejectedValue(codeError('ASYNC_OP_IN_PROGRESS'));

    expect(await signInWithGoogle()).toEqual({ ok: false, cancelled: true });
  });

  it('explains when the phone has no Google Play services', async () => {
    mockGoogle.hasPlayServices.mockRejectedValue(codeError('PLAY_SERVICES_NOT_AVAILABLE'));

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: 'Google sign-in is not available on this phone',
    });
    expect(mockGoogle.signIn).not.toHaveBeenCalled();
  });

  it('reports a missing internet connection', async () => {
    mockGoogle.signIn.mockRejectedValue(codeError('7'));

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: 'No internet connection. Try again',
    });
  });

  it('points to email sign-in when Google rejects the app setup', async () => {
    mockGoogle.signIn.mockRejectedValue(codeError('10'));

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: "Google sign-in isn't working right now. Sign in with email instead",
    });
  });

  it('fails safely when Google returns no ID token', async () => {
    mockGoogle.signIn.mockResolvedValue({ type: 'success', data: { idToken: null } });

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: 'Something went wrong. Try again',
    });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('maps a Supabase rejection to a friendly message', async () => {
    mockAuth.signInWithIdToken.mockResolvedValue({
      data: {},
      error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch' },
    });

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: 'No internet connection. Try again',
    });
  });

  it('never throws', async () => {
    mockAuth.signInWithIdToken.mockRejectedValue(new Error('boom'));

    expect(await signInWithGoogle()).toEqual({
      ok: false,
      message: 'Something went wrong. Try again',
    });
  });
});
