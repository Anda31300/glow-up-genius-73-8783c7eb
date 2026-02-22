import { useState } from "react";
import { ScoreHistory } from "@/lib/adaptivePrompts";

// ========================================
// TYPES
// ========================================

interface UseEnhancementScoringParams {
  originalScore: number;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
}

// ========================================
// HOOK: Scoring states for EnhancementFlow
// ========================================

export function useEnhancementScoring({
  originalScore,
  originalTheme,
  originalTechnical,
  originalAesthetic,
  originalPreservation,
}: UseEnhancementScoringParams) {
  const [currentScore, setCurrentScore] = useState(originalScore);
  const [currentTheme, setCurrentTheme] = useState(originalTheme);
  const [currentTechnical, setCurrentTechnical] = useState(originalTechnical);
  const [currentAesthetic, setCurrentAesthetic] = useState(originalAesthetic);
  const [currentPreservation, setCurrentPreservation] = useState(originalPreservation);
  const [previousTheme, setPreviousTheme] = useState<number | null>(null);
  const [previousTechnical, setPreviousTechnical] = useState<number | null>(null);
  const [previousAesthetic, setPreviousAesthetic] = useState<number | null>(null);
  const [previousPreservation, setPreviousPreservation] = useState<number | null>(null);
  const [variantScores, setVariantScores] = useState<Map<number, Record<string, unknown>>>(new Map());
  const [scoreHistory, setScoreHistory] = useState<ScoreHistory[]>([
    {
      iteration: 0,
      theme: originalTheme || originalScore,
      technical: originalTechnical || originalScore,
      aesthetic: originalAesthetic || originalScore,
      preservation: originalPreservation || originalScore,
      final: originalScore
    }
  ]);

  return {
    currentScore, setCurrentScore,
    currentTheme, setCurrentTheme,
    currentTechnical, setCurrentTechnical,
    currentAesthetic, setCurrentAesthetic,
    currentPreservation, setCurrentPreservation,
    previousTheme, setPreviousTheme,
    previousTechnical, setPreviousTechnical,
    previousAesthetic, setPreviousAesthetic,
    previousPreservation, setPreviousPreservation,
    variantScores, setVariantScores,
    scoreHistory, setScoreHistory,
  };
}
