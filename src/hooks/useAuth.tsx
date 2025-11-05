import { useState, useEffect } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        console.log('[useAuth] onAuthStateChange:', event, 'hasSession:', !!session);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        setInitialized(true);
        console.log('[useAuth] getSession resolved. hasSession:', !!session);
      })
      .catch((e) => {
        console.error('[useAuth] getSession error:', e);
        setLoading(false);
        setInitialized(true);
      });

    return () => {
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
        console.log('[useAuth] Refreshing session preemptively...');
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
