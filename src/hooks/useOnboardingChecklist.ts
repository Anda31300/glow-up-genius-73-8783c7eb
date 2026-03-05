import { useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "glowrate-onboarding-checklist";

export interface OnboardingStep {
  id: string;
  done: boolean;
}

const DEFAULT_STEPS: OnboardingStep[] = [
  { id: "first_enhancement", done: false },
  { id: "try_two_modes", done: false },
  { id: "save_favorite", done: false },
  { id: "try_creative", done: false },
  { id: "invite_friend", done: false },
];

function loadChecklist(): OnboardingStep[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return DEFAULT_STEPS.map(s => ({ ...s }));
}

function saveChecklist(steps: OnboardingStep[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(steps));
  } catch { /* ignore */ }
}

/**
 * useOnboardingChecklist - v16.3
 * Manages a 5-step progressive checklist stored in localStorage.
 */
export function useOnboardingChecklist() {
  const [steps, setSteps] = useState<OnboardingStep[]>(loadChecklist);

  useEffect(() => {
    saveChecklist(steps);
  }, [steps]);

  const completeStep = useCallback((stepId: string) => {
    setSteps(prev => {
      const already = prev.find(s => s.id === stepId);
      if (already?.done) return prev;
      return prev.map(s => s.id === stepId ? { ...s, done: true } : s);
    });
  }, []);

  const completedCount = steps.filter(s => s.done).length;
  const totalCount = steps.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;
  const isComplete = completedCount === totalCount;

  return { steps, completeStep, completedCount, totalCount, progress, isComplete };
}
