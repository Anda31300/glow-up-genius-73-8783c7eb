import { useState } from "react";
import { AdaptiveGoal, IterationLog } from "@/lib/adaptivePrompts";

// ========================================
// HOOK: Iteration states for EnhancementFlow
// ========================================

export function useEnhancementIteration(originalScore: number) {
  const [iterationCount, setIterationCount] = useState(0);
  const [iterationScores, setIterationScores] = useState<number[]>([originalScore]);
  const [iterationLogs, setIterationLogs] = useState<IterationLog[]>([]);
  const [plateauCount, setPlateauCount] = useState(0);
  const [preservationReducedOnce, setPreservationReducedOnce] = useState(false);
  const [isBreakthroughMode, setIsBreakthroughMode] = useState(false);
  const [highChangeBase, setHighChangeBase] = useState(false);
  const [baselineScore, setBaselineScore] = useState(originalScore);
  const [currentIterationFocus, setCurrentIterationFocus] = useState<AdaptiveGoal[] | null>(null);
  const [enhancementDone, setEnhancementDone] = useState(false);

  const detectPlateau = (scores: number[]): boolean => {
    if (scores.length < 4) return false;
    const last3 = scores.slice(-3);
    const differences = last3.slice(1).map((score, i) => Math.abs(score - last3[i]));
    const allStagnant = differences.every(diff => diff < 0.15);
    if (allStagnant) {
      if (import.meta.env.DEV) console.log(`[detectPlateau] Plateau detected - last scores:`, last3);
    }
    return allStagnant;
  };

  const getMaxIterations = (_mode: string): number => {
    return 1; // Single Shot: 1 variante ciblée sur le pire facteur
  };

  return {
    iterationCount, setIterationCount,
    iterationScores, setIterationScores,
    iterationLogs, setIterationLogs,
    plateauCount, setPlateauCount,
    preservationReducedOnce, setPreservationReducedOnce,
    isBreakthroughMode, setIsBreakthroughMode,
    highChangeBase, setHighChangeBase,
    baselineScore, setBaselineScore,
    currentIterationFocus, setCurrentIterationFocus,
    enhancementDone, setEnhancementDone,
    detectPlateau,
    getMaxIterations,
  };
}
