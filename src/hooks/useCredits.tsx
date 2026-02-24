import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export type SubscriptionStatus = 'freemium' | 'basic' | 'standard' | 'pro';

export const useCredits = () => {
  const { user } = useAuth();
  const [credits, setCredits] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPremium, setIsPremium] = useState(false); // Prepared for future premium subscription system
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>('freemium');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setCredits(null);
      setIsAdmin(false);
      setIsPremium(false);
      setSubscriptionStatus('freemium');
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
            setCredits((payload.new as { credits: number }).credits);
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
        .select('credits, subscription_status')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setCredits(profileData.credits);
        // Set subscription status from profile (default to 'freemium' if null)
        const status = (profileData.subscription_status || 'freemium').toLowerCase() as SubscriptionStatus;
        setSubscriptionStatus(status);
      }

      const { data: rolesData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      setIsAdmin(!!rolesData);

      // Admins get Pro-level access
      if (rolesData) {
        setSubscriptionStatus('pro');
        setIsPremium(true);
      } else {
        // Premium = Standard or Pro subscription
        setIsPremium(['standard', 'pro'].includes(subscriptionStatus));
      }
    } catch (error) {
      console.error('Error loading credits:', error);
    } finally {
      setLoading(false);
    }
  };

  // 2.16: Optimistic credit deduction — instantly update UI, revert on error
  const optimisticDeduct = (amount: number) => {
    setCredits(prev => (prev !== null ? prev - amount : prev));
  };

  const revertDeduct = (amount: number) => {
    setCredits(prev => (prev !== null ? prev + amount : prev));
  };

  return { credits, isAdmin, isPremium, subscriptionStatus, loading, refresh: loadCredits, optimisticDeduct, revertDeduct };
};
