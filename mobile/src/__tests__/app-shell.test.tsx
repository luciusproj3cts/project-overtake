import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { ReactNode } from 'react';

import type { Profile } from '../features/profile/profileCache';

// The gate reads the session and profile from these hooks; the tests set them directly so no
// network or phone storage is involved.
const mockAuth = {
  session: null as { user: { id: string } } | null,
  profile: null as Profile | null,
  profileError: null as Error | null,
  refresh: jest.fn(async () => {}),
};

// Screens import the auth service, which builds the Supabase client; no network in these tests.
jest.mock('../lib/supabase', () => ({ supabase: {}, createIsolatedClient: jest.fn() }));
// Google sign-in loads a native module and the app settings; not needed for routing tests.
jest.mock('../features/auth/googleSignIn', () => ({ signInWithGoogle: jest.fn() }));

jest.mock('../features/auth/useSession', () => ({
  SessionProvider: ({ children }: { children: ReactNode }) => children,
  useSession: () => ({ session: mockAuth.session, loading: false }),
}));

jest.mock('../features/profile/useMyProfile', () => ({
  MyProfileProvider: ({ children }: { children: ReactNode }) => children,
  useMyProfile: () => ({
    profile: mockAuth.profile,
    loading: false,
    error: mockAuth.profileError,
    refresh: mockAuth.refresh,
  }),
}));

const driver: Profile = {
  id: 'user-1',
  username: 'driver',
  displayName: 'Driver',
  avatarPath: null,
};

function signedIn(profile: Profile | null, profileError: Error | null = null) {
  mockAuth.session = { user: { id: 'user-1' } };
  mockAuth.profile = profile;
  mockAuth.profileError = profileError;
}

beforeEach(() => {
  mockAuth.session = null;
  mockAuth.profile = null;
  mockAuth.profileError = null;
  mockAuth.refresh.mockClear();
});

describe('app start: the gate picks the first screen', () => {
  it('signed out: opens SIGN IN', async () => {
    await renderRouter('./app');

    expect(await screen.findByRole('header', { name: 'SIGN IN' })).toBeTruthy();
    expect(screen).toHavePathname('/sign-in');
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
  });

  it('signed in without a profile: opens PROFILE SETUP', async () => {
    signedIn(null);
    await renderRouter('./app');

    expect(await screen.findByRole('header', { name: 'PROFILE SETUP' })).toBeTruthy();
    expect(screen).toHavePathname('/profile-setup');
  });

  it('signed in with a profile: opens DRIVE with the four tabs', async () => {
    signedIn(driver);
    await renderRouter('./app');

    expect(await screen.findByRole('header', { name: 'DRIVE' })).toBeTruthy();
    expect(screen).toHavePathname('/drive');
    expect(screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel)).toEqual([
      'DRIVE',
      'RANKS',
      'SOCIAL',
      'PROFILE',
    ]);
  });

  it('offline with a saved profile: still opens DRIVE', async () => {
    signedIn(driver, new Error('Network request failed'));
    await renderRouter('./app');

    expect(await screen.findByRole('header', { name: 'DRIVE' })).toBeTruthy();
  });

  it('offline on first open: explains and offers a retry instead of profile setup', async () => {
    signedIn(null, new Error('Network request failed'));
    await renderRouter('./app');

    expect(await screen.findByText(/can't reach overtake/i)).toBeTruthy();
    expect(screen.queryByRole('header', { name: 'PROFILE SETUP' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

    expect(mockAuth.refresh).toHaveBeenCalledTimes(1);
  });
});

describe('app shell (signed in)', () => {
  beforeEach(() => signedIn(driver));

  it('lists trips under START on the Drive screen', async () => {
    await renderRouter('./app');

    expect(await screen.findByText('START')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'TRIPS' })).toBeTruthy();
  });

  it.each([
    ['RANKS', '/ranks'],
    ['SOCIAL', '/social'],
    ['PROFILE', '/profile'],
  ])('switches to %s when its tab is pressed', async (label, pathname) => {
    await renderRouter('./app');
    await screen.findByRole('header', { name: 'DRIVE' });

    await fireEvent.press(screen.getByRole('tab', { name: label }));

    expect(await screen.findByRole('header', { name: label })).toBeTruthy();
    expect(screen).toHavePathname(pathname);
  });
});
