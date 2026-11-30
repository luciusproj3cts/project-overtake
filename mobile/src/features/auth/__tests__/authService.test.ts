import {
  APP_LINKS,
  completeSignInFromLink,
  sendPasswordReset,
  setNewPasswordFromLink,
  signInWithEmail,
  signOut,
  signUpWithEmail,
} from '../authService';

const mockAuth = {
  signUp: jest.fn(),
  signInWithPassword: jest.fn(),
  resetPasswordForEmail: jest.fn(),
  resend: jest.fn(),
  setSession: jest.fn(),
  signOut: jest.fn(),
};
const mockIsolated = { setSession: jest.fn(), updateUser: jest.fn(), signOut: jest.fn() };

// The fakes are looked up when used (getter), because jest.mock runs before they are defined.
jest.mock('../../../lib/supabase', () => ({
  supabase: {
    get auth() {
      return mockAuth;
    },
  },
  createIsolatedClient: () => ({ auth: mockIsolated }),
}));

const ok = { data: { user: {}, session: null }, error: null };
const tokens = { accessToken: 'AT', refreshToken: 'RT' };

beforeEach(() => {
  jest.clearAllMocks();
});

describe('signUpWithEmail', () => {
  it('asks for email confirmation through a link that opens the app', async () => {
    mockAuth.signUp.mockResolvedValue(ok);

    const result = await signUpWithEmail(' Driver@Example.com ', 'abc12345');

    expect(result).toEqual({ ok: true, needsConfirmation: true });
    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'Driver@Example.com',
      password: 'abc12345',
      options: { emailRedirectTo: APP_LINKS.signIn },
    });
    expect(APP_LINKS.signIn).toBe('overtake://sign-in');
  });

  it('returns a friendly message instead of throwing', async () => {
    mockAuth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'over_email_send_rate_limit' },
    });
    expect(await signUpWithEmail('a@b.co', 'abc12345')).toEqual({
      ok: false,
      message: 'Too many attempts. Try again in a few minutes',
    });

    mockAuth.signUp.mockRejectedValue(new Error('boom'));
    expect(await signUpWithEmail('a@b.co', 'abc12345')).toEqual({
      ok: false,
      message: 'Something went wrong. Try again',
    });
  });
});

describe('signInWithEmail', () => {
  it('maps wrong credentials', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: {},
      error: { code: 'invalid_credentials' },
    });

    expect(await signInWithEmail('a@b.co', 'abc12345')).toEqual({
      ok: false,
      message: 'Wrong email or password',
    });
  });
});

describe('sendPasswordReset', () => {
  it('sends a reset link that opens the app', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });

    expect(await sendPasswordReset(' a@b.co ')).toEqual({ ok: true });
    expect(mockAuth.resetPasswordForEmail).toHaveBeenCalledWith('a@b.co', {
      redirectTo: 'overtake://reset-password',
    });
  });
});

describe('completeSignInFromLink', () => {
  it('signs in with the tokens from the confirmation link', async () => {
    mockAuth.setSession.mockResolvedValue({ data: {}, error: null });

    expect(await completeSignInFromLink(tokens)).toEqual({ ok: true });
    expect(mockAuth.setSession).toHaveBeenCalledWith({ access_token: 'AT', refresh_token: 'RT' });
  });
});

describe('setNewPasswordFromLink', () => {
  it('changes the password on a separate client, then signs in with it', async () => {
    mockIsolated.setSession.mockResolvedValue({
      data: { user: { email: 'a@b.co' } },
      error: null,
    });
    mockIsolated.updateUser.mockResolvedValue({ data: {}, error: null });
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });

    expect(await setNewPasswordFromLink(tokens, 'new12345')).toEqual({ ok: true });
    expect(mockIsolated.updateUser).toHaveBeenCalledWith({ password: 'new12345' });
    expect(mockAuth.setSession).not.toHaveBeenCalled();
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({
      email: 'a@b.co',
      password: 'new12345',
    });
    expect(mockIsolated.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('stops with a message when the new password is refused', async () => {
    mockIsolated.setSession.mockResolvedValue({
      data: { user: { email: 'a@b.co' } },
      error: null,
    });
    mockIsolated.updateUser.mockResolvedValue({ data: {}, error: { code: 'same_password' } });

    expect(await setNewPasswordFromLink(tokens, 'old12345')).toEqual({
      ok: false,
      message: 'Choose a password different from your current one',
    });
    expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('reports an expired reset link', async () => {
    mockIsolated.setSession.mockResolvedValue({ data: {}, error: { code: 'otp_expired' } });

    expect(await setNewPasswordFromLink(tokens, 'new12345')).toEqual({
      ok: false,
      message: 'That link has expired or was already used. Request a new one',
    });
  });
});

describe('signOut', () => {
  it('signs out this phone only and never throws', async () => {
    mockAuth.signOut.mockRejectedValue(new Error('offline'));

    await expect(signOut()).resolves.toBeUndefined();
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});
