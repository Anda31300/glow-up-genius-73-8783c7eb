import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export const useCredits = () => {
  const { user } = useAuth();
  const [credits, setCredits] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPremium, setIsPremium] = useState(false); // Prepared for future premium subscription system
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setCredits(null);
      setIsAdmin(false);
      setIsPremium(false);
      setLoading(false);
      return;
    }

    loadCredits();

    // Realtime subscription
    const channel = supabase
      .channel('credits-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`
        },
        (payload) => {
          if (payload.new && 'credits' in payload.new) {
            setCredits((payload.new as any).credits);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const loadCredits = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setCredits(profileData.credits);
      }

      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      setIsAdmin(!!rolesData);

      // TODO: Future premium subscription check
      // When premium system is implemented, check here:
      // const { data: subscriptionData } = await supabase
      //   .from('subscriptions')
      //   .select('status')
      //   .eq('user_id', user.id)
      //   .eq('status', 'active')
      //   .maybeSingle();
      // setIsPremium(!!subscriptionData);

      // For now, admins also get premium features
      setIsPremium(!!rolesData); // Admins have premium access
    } catch (error) {
      console.error('Error loading credits:', error);
    } finally {
      setLoading(false);
    }
  };

  return { credits, isAdmin, isPremium, loading, refresh: loadCredits };
};
