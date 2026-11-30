import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { deviceStorage } from './deviceStorage';
import { env } from './env';

/** Where the saved sign-in lives in `deviceStorage` (read directly when offline, see session.ts). */
export const AUTH_STORAGE_KEY = 'overtake.auth';

/**
 * The app's Supabase client. Uses the publishable key only: every table is protected by row
 * level security, so this key is safe inside the app. The secret key never appears in app code.
 */
export const supabase = createClient(env.supabaseUrl, env.supabasePublishableKey, {
  auth: {
    storage: deviceStorage,
    storageKey: AUTH_STORAGE_KEY,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/**
 * A short-lived client that never saves its session. Used for the password-reset link so the reset
 * session never becomes the app's sign-in (the startup gate would switch screens mid-reset).
 */
export function createIsolatedClient() {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      storageKey: 'overtake.isolated',
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

// Refresh the sign-in only while the app is on screen: saves battery and network in the background.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
