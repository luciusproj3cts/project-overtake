import { AuthApiError, AuthRetryableFetchError, type Session } from '@supabase/supabase-js';

import { pickInitialSession } from '../session';

const live = { access_token: 'live', refresh_token: 'r1', user: { id: 'user-1' } } as Session;
const stored = {
  access_token: 'expired',
  refresh_token: 'r1',
  expires_at: 1,
  user: { id: 'user-1' },
};

describe('pickInitialSession', () => {
  it('uses the session Supabase returns', () => {
    expect(pickInitialSession({ session: live, error: null }, null)).toBe(live);
  });

  it('is signed out when there is no session and no error', () => {
    expect(pickInitialSession({ session: null, error: null }, JSON.stringify(stored))).toBeNull();
  });

  it('keeps the saved session when the refresh failed only because the phone is offline', () => {
    const offline = new AuthRetryableFetchError('Network request failed', 0);

    const session = pickInitialSession({ session: null, error: offline }, JSON.stringify(stored));

    expect(session?.user.id).toBe('user-1');
    expect(session?.refresh_token).toBe('r1');
  });

  it('is signed out when the server rejected the saved sign-in', () => {
    const revoked = new AuthApiError('Invalid Refresh Token', 400, 'refresh_token_not_found');

    expect(
      pickInitialSession({ session: null, error: revoked }, JSON.stringify(stored)),
    ).toBeNull();
  });

  it('is signed out when offline with nothing (or something unreadable) saved', () => {
    const offline = new AuthRetryableFetchError('Network request failed', 0);

    expect(pickInitialSession({ session: null, error: offline }, null)).toBeNull();
    expect(pickInitialSession({ session: null, error: offline }, '{not json')).toBeNull();
    expect(pickInitialSession({ session: null, error: offline }, '{"user":null}')).toBeNull();
  });
});
