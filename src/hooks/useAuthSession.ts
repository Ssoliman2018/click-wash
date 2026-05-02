import { useEffect } from 'react';

import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/auth.store';

/**
 * Hydrates auth from Supabase on mount and keeps Zustand in sync with auth events.
 */
export function useAuthSession() {
  useEffect(() => {
    let cancelled = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) {
        useAuthStore.getState().setSession(session);
      }
    });

    void supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (cancelled) return;
      if (error) {
        console.warn('[auth] getSession', error.message);
      }
      useAuthStore.getState().setSession(session ?? null);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const session = useAuthStore((s) => s.session);
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);

  return {
    session,
    user,
    isLoading,
    isAuthenticated,
    setSession,
    clearSession,
  };
}
