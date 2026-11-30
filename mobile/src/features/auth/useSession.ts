import type { Session } from '@supabase/supabase-js';
import { createContext, createElement, type ReactNode, use, useEffect, useState } from 'react';

import { deviceStorage } from '../../lib/deviceStorage';
import { AUTH_STORAGE_KEY, supabase } from '../../lib/supabase';
import { pickInitialSession } from './session';

type SessionState = { session: Session | null; loading: boolean };

const SessionContext = createContext<SessionState | null>(null);

/** Tracks who is signed in for the whole app (one Supabase subscription). */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ session: null, loading: true });

  useEffect(() => {
    let active = true;
    let eventSeen = false;

    // Later sign-in / refresh / sign-out events replace the session. INITIAL_SESSION is skipped
    // because the offline-aware startup read below handles it.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || !active) {
        return;
      }
      eventSeen = true;
      setState({ session, loading: false });
    });

    supabase.auth.getSession().then(({ data: result, error }) => {
      if (!active || eventSeen) {
        return;
      }
      const stored = deviceStorage.getItem(AUTH_STORAGE_KEY);
      setState({
        session: pickInitialSession({ session: result.session, error }, stored),
        loading: false,
      });
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return createElement(SessionContext, { value: state }, children);
}

/** The signed-in session (null when signed out) and whether it is still being read at startup. */
export function useSession(): SessionState {
  const value = use(SessionContext);
  if (!value) {
    throw new Error('useSession must be used inside <SessionProvider>');
  }
  return value;
}
