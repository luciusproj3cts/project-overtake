import type { Session } from '@supabase/supabase-js';

import type { Profile } from '../profile/profileCache';

/** Which part of the app to show. 'offline' = signed in, but the profile could not be checked. */
export type AppRoute = 'loading' | 'auth' | 'onboarding' | 'app' | 'offline';

export type RouteState = {
  fontsLoaded: boolean;
  sessionLoading: boolean;
  session: Session | null;
  profileLoading: boolean;
  profile: Profile | null;
  profileError?: Error | null;
};

/**
 * The startup gate's decision. A known profile (fetched or cached) always opens the app, even
 * while refreshing or offline (Review Focus 4). Without one, a failed check is 'offline', never
 * 'onboarding', so nobody is asked to create a profile they already have.
 */
export function resolveRoute(s: RouteState): AppRoute {
  if (!s.fontsLoaded || s.sessionLoading) {
    return 'loading';
  }
  if (!s.session) {
    return 'auth';
  }
  if (s.profile) {
    return 'app';
  }
  if (s.profileLoading) {
    return 'loading';
  }
  if (s.profileError) {
    return 'offline';
  }
  return 'onboarding';
}
