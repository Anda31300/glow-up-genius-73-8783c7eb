import { useState, useEffect } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // FIXED: Get session FIRST, then set up listener to avoid race condition
    const initAuth = async () => {
      try {
        // Step 1: Get current session synchronously
        const { data: { session } } = await supabase.auth.getSession();

        if (isMounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
          setInitialized(true);
          if (import.meta.env.DEV) console.log('[useAuth] Initial session loaded. hasSession:', !!session);
        }
      } catch (e) {
        console.error('[useAuth] getSession error:', e);
        if (isMounted) {
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    // Step 2: Set up listener for subsequent changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (isMounted) {
          setSession(session);
          setUser(session?.user ?? null);
          if (import.meta.env.DEV) console.log('[useAuth] onAuthStateChange:', event, 'hasSession:', !!session);
        }
      }
    );

    // Initialize auth state
    initAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 🆕 PHASE 3.2: Preemptive JWT refresh 5 minutes before expiration
  useEffect(() => {
    // Wait for initialization to complete before setting up refresh timer
    if (!session || !session.expires_at || !initialized) return;

    const expiresAt = session.expires_at;
    const timeUntilExpiry = (expiresAt * 1000) - Date.now();
    const refreshAt = timeUntilExpiry - (5 * 60 * 1000); // 5 min avant

    if (refreshAt > 0) {
      const refreshTimer = setTimeout(async () => {
        if (import.meta.env.DEV) console.log('[useAuth] Refreshing session preemptively...');
        try {
          await supabase.auth.refreshSession();
        } catch (err) {
          console.error('[useAuth] Preemptive refresh failed:', err);
        }
      }, refreshAt);

      return () => clearTimeout(refreshTimer);
    }
  }, [session, initialized]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setLoading(false);
  };

  return { user, session, loading, initialized, signOut };
};
