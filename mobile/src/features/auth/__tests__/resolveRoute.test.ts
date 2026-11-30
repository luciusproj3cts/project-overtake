import type { Session } from '@supabase/supabase-js';

import type { Profile } from '../../profile/profileCache';
import { resolveRoute } from '../resolveRoute';

const S = { user: { id: 'user-1' } } as Session;
const P: Profile = { id: 'user-1', username: 'driver', displayName: 'Driver', avatarPath: null };

const ready = {
  fontsLoaded: true,
  sessionLoading: false,
  session: S,
  profileLoading: false,
  profile: P,
  profileError: null,
};

describe('resolveRoute', () => {
  it('waits for fonts', () => {
    expect(resolveRoute({ ...ready, fontsLoaded: false })).toBe('loading');
  });

  it('waits while the saved session is being read', () => {
    expect(resolveRoute({ ...ready, sessionLoading: true, session: null })).toBe('loading');
  });

  it('sends signed-out users to sign in', () => {
    expect(resolveRoute({ ...ready, session: null, profile: null })).toBe('auth');
  });

  it('sends signed-in users without a profile to onboarding', () => {
    expect(resolveRoute({ ...ready, profile: null })).toBe('onboarding');
  });

  it('opens the app for signed-in users with a profile', () => {
    expect(resolveRoute(ready)).toBe('app');
  });

  it('opens the app with a cached profile while it is still loading (offline reopen)', () => {
    expect(resolveRoute({ ...ready, profileLoading: true })).toBe('app');
  });

  it('opens the app with a cached profile when the refresh failed (offline)', () => {
    expect(resolveRoute({ ...ready, profileError: new Error('Network request failed') })).toBe(
      'app',
    );
  });

  it('waits while the profile loads and nothing is cached', () => {
    expect(resolveRoute({ ...ready, profileLoading: true, profile: null })).toBe('loading');
  });

  it('reports offline instead of onboarding when the profile could not be checked', () => {
    expect(
      resolveRoute({ ...ready, profile: null, profileError: new Error('Network request failed') }),
    ).toBe('offline');
  });
});
