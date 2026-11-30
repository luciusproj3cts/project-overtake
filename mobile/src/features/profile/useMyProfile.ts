import {
  createContext,
  createElement,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react';

import { deviceStorage } from '../../lib/deviceStorage';
import { supabase } from '../../lib/supabase';
import { useSession } from '../auth/useSession';
import {
  clearCachedProfile,
  type Profile,
  type ProfileRow,
  readCachedProfile,
  toProfile,
  writeCachedProfile,
} from './profileCache';

export type { Profile } from './profileCache';

type MyProfile = {
  profile: Profile | null;
  loading: boolean;
  error: Error | null;
  /** Fetch again (e.g. after creating the profile, or "Try again" when offline). */
  refresh(): Promise<void>;
};

/** Fetched state, tagged with the user it belongs to. */
type Loaded = { userId: string; profile: Profile | null; loading: boolean; error: Error | null };

const MyProfileContext = createContext<MyProfile | null>(null);

/** Fetches the user's profile. On failure (e.g. offline) falls back to the profile saved on the phone. */
async function loadProfile(userId: string): Promise<Loaded> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_path')
    .eq('id', userId)
    .maybeSingle<ProfileRow>();
  if (error) {
    return {
      userId,
      profile: readCachedProfile(deviceStorage, userId),
      loading: false,
      error: new Error(error.message),
    };
  }
  return { userId, profile: data ? toProfile(data) : null, loading: false, error: null };
}

/** Keeps the phone's copy in step with a successful fetch. */
function saveToPhone(result: Loaded): void {
  if (result.error) {
    return;
  }
  if (result.profile) {
    writeCachedProfile(deviceStorage, result.profile);
  } else {
    clearCachedProfile(deviceStorage);
  }
}

/**
 * Loads the signed-in user's profile and keeps the last one on the phone (`overtake.myProfile`),
 * so a reopen without signal still shows the app (Review Focus 4).
 */
export function MyProfileProvider({ children }: { children: ReactNode }) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!userId) {
      if (!sessionLoading) {
        // Only a confirmed sign-out clears the cache, never the moment before the session is read.
        clearCachedProfile(deviceStorage);
      }
      return;
    }
    let active = true; // Ignore the result if the user changes or signs out meanwhile.
    void loadProfile(userId).then((result) => {
      if (active) {
        saveToPhone(result);
        setLoaded(result);
      }
    });
    return () => {
      active = false;
    };
  }, [userId, sessionLoading]);

  const refresh = useCallback(async () => {
    if (!userId) {
      return;
    }
    setLoaded((previous) =>
      previous?.userId === userId ? { ...previous, loading: true, error: null } : previous,
    );
    const result = await loadProfile(userId);
    // Only keep the result if the same user is still signed in.
    const { data } = await supabase.auth.getSession();
    if (result.error || data.session?.user.id === userId) {
      saveToPhone(result);
      setLoaded(result);
    }
  }, [userId]);

  // Before the first fetch for this user finishes, show the cached profile (no loading flash).
  const current = userId !== null && loaded?.userId === userId ? loaded : null;
  const value: MyProfile = {
    profile: current ? current.profile : userId ? readCachedProfile(deviceStorage, userId) : null,
    loading: userId !== null && (current === null || current.loading),
    error: current?.error ?? null,
    refresh,
  };

  return createElement(MyProfileContext, { value }, children);
}

export function useMyProfile(): MyProfile {
  const value = use(MyProfileContext);
  if (!value) {
    throw new Error('useMyProfile must be used inside <MyProfileProvider>');
  }
  return value;
}
