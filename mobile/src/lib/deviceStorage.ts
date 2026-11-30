import 'expo-sqlite/localStorage/install';

/**
 * Small synchronous key-value store on the phone (expo-sqlite's `localStorage`). Holds the saved
 * sign-in and the cached profile. Data stays in OVERTAKE's private app storage and is excluded
 * from Android backups (`android.allowBackup: false`).
 */
export const deviceStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> =
  globalThis.localStorage;
