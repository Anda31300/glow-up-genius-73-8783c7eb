import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

// localStorage key prefix — scoped per user to prevent cross-account state leakage
const LS_KEY_PREFIX = "glowrate-onboarding-display-v2";
function getLsKey(userId: string): string {
  return `${LS_KEY_PREFIX}-${userId}`;
}
const SCHEMA_VERSION = 1;

export type OnboardingStepId =
  | "first_enhancement"
  | "pro_retouch_tried"
  | "saved_after_pro_retouch"
  | "magic_transform_tried"
  | "saved_after_magic_transform";

export interface OnboardingStep {
  id: OnboardingStepId;
  done: boolean;
}

interface DbOnboardingData {
  v: number;
  steps: Record<OnboardingStepId, boolean>;
  credits_awarded: boolean;
  completed_at: string | null;
}

export const ORDERED_STEP_IDS: OnboardingStepId[] = [
  "first_enhancement",
  "pro_retouch_tried",
  "saved_after_pro_retouch",
  "magic_transform_tried",
  "saved_after_magic_transform",
];

const DEFAULT_DATA: DbOnboardingData = {
  v: SCHEMA_VERSION,
  steps: {
    first_enhancement: false,
    pro_retouch_tried: false,
    saved_after_pro_retouch: false,
    magic_transform_tried: false,
    saved_after_magic_transform: false,
  },
  credits_awarded: false,
  completed_at: null,
};

function parseDbData(raw: unknown): DbOnboardingData {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_DATA };
  const data = raw as DbOnboardingData;
  if (data.v !== SCHEMA_VERSION) return { ...DEFAULT_DATA };
  return data;
}

function dataToSteps(data: DbOnboardingData): OnboardingStep[] {
  return ORDERED_STEP_IDS.map(id => ({ id, done: data.steps[id] ?? false }));
}

function loadDisplayCache(userId: string): DbOnboardingData {
  try {
    const raw = localStorage.getItem(getLsKey(userId));
    if (raw) return parseDbData(JSON.parse(raw));
  } catch { /* ignore */ }
  return { ...DEFAULT_DATA };
}

function saveDisplayCache(userId: string, data: DbOnboardingData) {
  try {
    localStorage.setItem(getLsKey(userId), JSON.stringify(data));
  } catch { /* ignore */ }
}

/**
 * useOnboardingChecklist — V40.0
 * DB-backed (profiles.onboarding_steps) with localStorage as optimistic display cache.
 * Source of truth: Supabase. localStorage = display only while fetch is in flight.
 */
export function useOnboardingChecklist() {
  const { user } = useAuth();
  const [data, setData] = useState<DbOnboardingData>({ ...DEFAULT_DATA });
  const [loading, setLoading] = useState(false);

  // Fetch DB state on mount / user change
  useEffect(() => {
    if (!user) return;

    // Optimistic display from user-scoped cache while DB fetch is in flight
    setData(loadDisplayCache(user.id));

    setLoading(true);
    supabase
      .from("profiles")
      .select("onboarding_steps")
      .eq("id", user.id)
      .single()
      .then(({ data: profile, error }) => {
        if (error || !profile) return;
        const parsed = parseDbData(profile.onboarding_steps);
        setData(parsed);
        saveDisplayCache(user.id, parsed);
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  const completeStep = useCallback(async (stepId: OnboardingStepId) => {
    if (!user) return;

    // Skip if already done (avoids RPC call)
    if (data.steps[stepId]) return;

    // Optimistic update
    const optimistic: DbOnboardingData = {
      ...data,
      steps: { ...data.steps, [stepId]: true },
    };
    setData(optimistic);
    saveDisplayCache(user.id, optimistic);

    try {
      const { data: result, error } = await supabase.rpc(
        "complete_onboarding_step",
        { p_user_id: user.id, p_step_id: stepId }
      );

      if (error) throw error;

      const fresh = parseDbData(result);
      setData(fresh);
      saveDisplayCache(user.id, fresh);

      // Auto-check award when all steps done
      const allDone = ORDERED_STEP_IDS.every(id => fresh.steps[id]);
      if (allDone && !fresh.credits_awarded) {
        const { data: awardResult } = await supabase.rpc(
          "award_onboarding_credits",
          { p_user_id: user.id }
        );
        if (awardResult?.awarded) {
          const awarded: DbOnboardingData = {
            ...fresh,
            credits_awarded: true,
            completed_at: new Date().toISOString(),
          };
          setData(awarded);
          saveDisplayCache(user.id, awarded);
        }
      }
    } catch {
      // Rollback optimistic update on error
      setData(prev => ({
        ...prev,
        steps: { ...prev.steps, [stepId]: false },
      }));
    }
  }, [user, data]);

  const steps = dataToSteps(data);
  const completedCount = steps.filter(s => s.done).length;
  const totalCount = steps.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const isComplete = data.credits_awarded;

  return {
    steps,
    completeStep,
    completedCount,
    totalCount,
    progress,
    isComplete,
    creditsAwarded: data.credits_awarded,
    completedAt: data.completed_at,
    loading,
  };
}
