/**
 * v15.4 V3.7: useCredits — migrated to React Query for caching & stale-while-revalidate.
 * Realtime Supabase subscription invalidates the query cache on profile changes.
 */
import { useEffect, useState, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';

export type SubscriptionStatus =
  | 'freemium'
  | 'trialing'
  | 'essential' | 'pro' | 'elite'
  | 'basic' | 'standard' | 'ultra';  // legacy plan names — kept for backward compat

interface CreditsData {
  credits: number;
  isAdmin: boolean;
  isPremium: boolean;
  isTrial: boolean;
  subscriptionStatus: SubscriptionStatus;
  creditsPeriodStartAt: string | null;
  creditsIncludedPerMonth: number;
}

/** Fetch credits + role from Supabase */
async function fetchCreditsData(userId: string): Promise<CreditsData> {
  const [profileResult, rolesResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('credits, subscription_status, credits_period_start_at, credits_included_per_month')
      .eq('id', userId)
      .single(),
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle(),
  ]);

  const credits = profileResult.data?.credits ?? 0;
  const rawStatus = (profileResult.data?.subscription_status || 'freemium').toLowerCase() as SubscriptionStatus;
  const isAdmin = !!rolesResult.data;
  const creditsPeriodStartAt = profileResult.data?.credits_period_start_at ?? null;
  const creditsIncludedPerMonth = profileResult.data?.credits_included_per_month ?? 0;

  const subscriptionStatus = isAdmin ? 'elite' : rawStatus;
  const isTrial = rawStatus === 'trialing';
  const isPremium = isAdmin || ['essential', 'pro', 'elite', 'trialing', 'standard'].includes(subscriptionStatus);

  return { credits, isAdmin, isPremium, isTrial, subscriptionStatus, creditsPeriodStartAt, creditsIncludedPerMonth };
}

export const useCredits = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // v15.4: React Query handles caching, loading, error states
  const { data, isLoading } = useQuery({
    queryKey: ['credits', user?.id],
    queryFn: () => fetchCreditsData(user!.id),
    enabled: !!user,
    staleTime: 30_000,      // 30s — avoid refetching on tab focus
    gcTime: 5 * 60_000,     // 5min garbage collection
  });

  // Optimistic credit state — layered on top of React Query cache
  const [optimisticOffset, setOptimisticOffset] = useState(0);

  // Reset offset when query data changes (realtime or refetch)
  useEffect(() => {
    setOptimisticOffset(0);
  }, [data?.credits]);

  // Realtime subscription → invalidate query cache
  // V15.15: unique channel name per mount to avoid "cannot add postgres_changes after subscribe()"
  useEffect(() => {
    if (!user) return;

    const channelName = `credits-${user.id}-${Math.random().toString(36).slice(2, 8)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        () => {
          // Invalidate cache on any profile change → refetch
          queryClient.invalidateQueries({ queryKey: ['credits', user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  // 2.16: Optimistic credit deduction — instantly update UI
  const optimisticDeduct = useCallback((amount: number) => {
    setOptimisticOffset(prev => prev - amount);
  }, []);

  const revertDeduct = useCallback((amount: number) => {
    setOptimisticOffset(prev => prev + amount);
  }, []);

  const refresh = useCallback(() => {
    if (user) {
      queryClient.invalidateQueries({ queryKey: ['credits', user.id] });
    }
  }, [user, queryClient]);

  const effectiveCredits = data ? data.credits + optimisticOffset : null;

  return {
    credits: effectiveCredits,
    isAdmin: data?.isAdmin ?? false,
    isPremium: data?.isPremium ?? false,
    isTrial: data?.isTrial ?? false,
    subscriptionStatus: data?.subscriptionStatus ?? 'freemium' as SubscriptionStatus,
    creditsPeriodStartAt: data?.creditsPeriodStartAt ?? null,
    creditsIncludedPerMonth: data?.creditsIncludedPerMonth ?? 0,
    loading: isLoading,
    refresh,
    optimisticDeduct,
    revertDeduct,
  };
};
