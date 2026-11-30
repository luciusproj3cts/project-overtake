import {
  clearCachedProfile,
  PROFILE_CACHE_KEY,
  readCachedProfile,
  toProfile,
  writeCachedProfile,
  type Profile,
} from '../profileCache';

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
    items,
  };
}

const profile: Profile = {
  id: 'user-1',
  username: 'driver',
  displayName: 'Driver One',
  avatarPath: null,
};

describe('profile cache', () => {
  it('maps a database row to a Profile', () => {
    expect(
      toProfile({
        id: 'user-1',
        username: 'driver',
        display_name: 'Driver One',
        avatar_path: null,
      }),
    ).toEqual(profile);
  });

  it('saves under overtake.myProfile and reads it back for the same user', () => {
    const storage = memoryStorage();

    writeCachedProfile(storage, profile);

    expect(storage.items.has(PROFILE_CACHE_KEY)).toBe(true);
    expect(PROFILE_CACHE_KEY).toBe('overtake.myProfile');
    expect(readCachedProfile(storage, 'user-1')).toEqual(profile);
  });

  it("never returns another user's cached profile", () => {
    const storage = memoryStorage();
    writeCachedProfile(storage, profile);

    expect(readCachedProfile(storage, 'user-2')).toBeNull();
  });

  it('ignores a missing or unreadable cache', () => {
    const storage = memoryStorage();
    expect(readCachedProfile(storage, 'user-1')).toBeNull();

    storage.setItem(PROFILE_CACHE_KEY, '{broken');
    expect(readCachedProfile(storage, 'user-1')).toBeNull();
  });

  it('can be cleared (e.g. on sign-out)', () => {
    const storage = memoryStorage();
    writeCachedProfile(storage, profile);

    clearCachedProfile(storage);

    expect(readCachedProfile(storage, 'user-1')).toBeNull();
  });
});
