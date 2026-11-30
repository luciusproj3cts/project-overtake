/** The signed-in user's own profile, as the app uses it. */
export type Profile = {
  id: string;
  username: string;
  displayName: string;
  avatarPath: string | null;
};

/** A `profiles` row as returned by Supabase. */
export type ProfileRow = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
};

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Where the last fetched profile is kept so the app can open offline. */
export const PROFILE_CACHE_KEY = 'overtake.myProfile';

export function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarPath: row.avatar_path,
  };
}

/** The cached profile, but only if it belongs to `userId` (never another user's). */
export function readCachedProfile(storage: KeyValueStorage, userId: string): Profile | null {
  const raw = storage.getItem(PROFILE_CACHE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const value = JSON.parse(raw) as Partial<Profile>;
    if (value.id === userId && typeof value.username === 'string') {
      return value as Profile;
    }
  } catch {
    // Unreadable cache: ignore it; it is rewritten on the next successful fetch.
  }
  return null;
}

export function writeCachedProfile(storage: KeyValueStorage, profile: Profile): void {
  storage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
}

export function clearCachedProfile(storage: KeyValueStorage): void {
  storage.removeItem(PROFILE_CACHE_KEY);
}
