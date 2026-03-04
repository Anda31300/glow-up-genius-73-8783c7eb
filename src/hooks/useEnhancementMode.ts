import { useState } from "react";
import type { EnhancementStrategy } from "@/types/enhancement";

/**
 * v16.1: Enhancement mode & strategy state management hook
 * Extracted from EnhancementFlow to reduce God Component complexity.
 */

export type IntensityMode = 'intense' | 'balanced' | 'subtle';

export function useEnhancementMode(initialMode?: string | null) {
  const [enhancementMode, setEnhancementMode] = useState<IntensityMode | null>(() => {
    if (!initialMode || initialMode === 'auto') return null;
    return initialMode as IntensityMode;
  });

  const [currentStrategies, setCurrentStrategies] = useState<EnhancementStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<EnhancementStrategy | null>(null);
  const [reinforcementInfo, setReinforcementInfo] = useState<Record<string, unknown> | null>(null);
  const [contextWeights, setContextWeights] = useState<Record<string, number> | null>(null);

  return {
    enhancementMode,
    setEnhancementMode,
    currentStrategies,
    setCurrentStrategies,
    selectedStrategy,
    setSelectedStrategy,
    reinforcementInfo,
    setReinforcementInfo,
    contextWeights,
    setContextWeights,
  };
}
