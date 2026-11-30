import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { PROFILE_CACHE_KEY } from '../profileCache';
import { MyProfileProvider, useMyProfile } from '../useMyProfile';

// --- Fakes for the phone storage, the session and the Supabase query --------------------------
const mockItems = new Map<string, string>();
jest.mock('../../../lib/deviceStorage', () => ({
  deviceStorage: {
    getItem: (key: string) => mockItems.get(key) ?? null,
    setItem: (key: string, value: string) => void mockItems.set(key, value),
    removeItem: (key: string) => void mockItems.delete(key),
  },
}));

const mockSession = { session: null as { user: { id: string } } | null, loading: false };
jest.mock('../../auth/useSession', () => ({ useSession: () => mockSession }));

const mockMaybeSingle = jest.fn();
jest.mock('../../../lib/supabase', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mockMaybeSingle }) }) }),
  },
}));

const row = { id: 'user-1', username: 'driver', display_name: 'Driver', avatar_path: null };
const profile = { id: 'user-1', username: 'driver', displayName: 'Driver', avatarPath: null };
const wrapper = ({ children }: { children: ReactNode }) => (
  <MyProfileProvider>{children}</MyProfileProvider>
);

beforeEach(() => {
  mockItems.clear();
  mockMaybeSingle.mockReset();
  mockSession.session = { user: { id: 'user-1' } };
  mockSession.loading = false;
});

describe('useMyProfile', () => {
  it('fetches the profile and saves it on the phone', async () => {
    mockMaybeSingle.mockResolvedValue({ data: row, error: null });

    const { result } = await renderHook(() => useMyProfile(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile).toEqual(profile);
    expect(JSON.parse(mockItems.get(PROFILE_CACHE_KEY)!)).toEqual(profile);
  });

  it('offline: returns the saved profile straight away and keeps it when the fetch fails', async () => {
    mockItems.set(PROFILE_CACHE_KEY, JSON.stringify(profile));
    mockMaybeSingle.mockResolvedValue({ data: null, error: { message: 'Network request failed' } });

    const { result } = await renderHook(() => useMyProfile(), { wrapper });

    expect(result.current.profile).toEqual(profile);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile).toEqual(profile);
    expect(result.current.error?.message).toBe('Network request failed');
    expect(mockItems.has(PROFILE_CACHE_KEY)).toBe(true);
  });

  it('keeps the saved profile while the sign-in is still being read at startup', async () => {
    mockItems.set(PROFILE_CACHE_KEY, JSON.stringify(profile));
    mockSession.session = null;
    mockSession.loading = true;

    await renderHook(() => useMyProfile(), { wrapper });

    expect(mockItems.has(PROFILE_CACHE_KEY)).toBe(true);
    expect(mockMaybeSingle).not.toHaveBeenCalled();
  });

  it('clears the saved profile once the user is signed out', async () => {
    mockItems.set(PROFILE_CACHE_KEY, JSON.stringify(profile));
    mockSession.session = null;

    const { result } = await renderHook(() => useMyProfile(), { wrapper });

    await waitFor(() => expect(mockItems.has(PROFILE_CACHE_KEY)).toBe(false));
    expect(result.current.profile).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('reports no profile (onboarding) when the user has not created one yet', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    const { result } = await renderHook(() => useMyProfile(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
