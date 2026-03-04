import { useState, useCallback } from "react";

/**
 * v16.1: Auto-Pilot v2 state management hook
 * Extracted from EnhancementFlow to reduce God Component complexity.
 */

export interface AutoPilotSavings {
  generated: number;
  skipped: number;
  total: number;
  creditsRefunded: number;
  triggerScore: number;
  canGenerateRemaining: boolean;
  remainingCost: number;
}

export function useAutoPilot() {
  const [autoPilotSavings, setAutoPilotSavings] = useState<AutoPilotSavings | null>(null);
  const [continuationParams, setContinuationParams] = useState<Record<string, unknown> | null>(null);
  const [isGeneratingRemaining, setIsGeneratingRemaining] = useState(false);

  const canGenerateRemaining = useCallback(
    () => !!continuationParams && !isGeneratingRemaining,
    [continuationParams, isGeneratingRemaining]
  );

  const startGeneratingRemaining = useCallback(() => {
    setIsGeneratingRemaining(true);
  }, []);

  const stopGeneratingRemaining = useCallback(() => {
    setIsGeneratingRemaining(false);
  }, []);

  return {
    autoPilotSavings,
    setAutoPilotSavings,
    continuationParams,
    setContinuationParams,
    isGeneratingRemaining,
    setIsGeneratingRemaining,
    canGenerateRemaining,
    startGeneratingRemaining,
    stopGeneratingRemaining,
  };
}
