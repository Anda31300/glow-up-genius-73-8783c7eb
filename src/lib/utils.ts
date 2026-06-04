import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DEFAULT_WEIGHTS } from "@/lib/scoringConstants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Sanitize AI-generated text by removing problematic Unicode characters
 * that appear as squares on some devices (especially mobile/Android).
 */
export function sanitizeAiText(text: string | undefined | null): string {
  if (!text) return "";
  
  let cleaned = text;
  
  // Remove soft hyphens (U+00AD) and other invisible formatting
  cleaned = cleaned.replace(/\u00AD/g, ""); // Soft hyphen
  cleaned = cleaned.replace(/[\u200B-\u200D]/g, ""); // Zero-width spaces
  cleaned = cleaned.replace(/\uFEFF/g, ""); // Zero-width no-break space
  
  // Replace non-breaking spaces with regular spaces
  cleaned = cleaned.replace(/\u00A0/g, " ");
  
  // Remove ASCII control characters except newline
  cleaned = cleaned.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, "");
  
  // Fix malformed escape sequences from AI (e.g., \bn → \n)
  cleaned = cleaned.replace(/\\bn/g, "\n");
  cleaned = cleaned.replace(/\\br/g, "\r");
  cleaned = cleaned.replace(/\\bt/g, "\t");
  
  // Decode escaped newlines \\n → \n
  cleaned = cleaned.replace(/\\n/g, "\n");
  
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/```[a-z]*\n?/gi, "");
  
  // Normalize to NFC (canonical composition)
  cleaned = cleaned.normalize("NFC");
  
  // P1.4: Strip AI markdown formatting — bold, italic, bullet dashes, em/en dashes
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1');   // **bold**
  cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');        // *italic*
  cleaned = cleaned.replace(/^[\-\*•]\s+/gm, '');       // bullet dashes
  cleaned = cleaned.replace(/—|–/g, '-');               // em/en dashes

  // Trim whitespace
  cleaned = cleaned.trim();

  return cleaned;
}

/**
 * Format AI-generated summary text into a numbered list with explanation
 * Expected format: "1. Item\n2. Item\n3. Item\n\nExplanation paragraph"
 * Returns object with points array and explanation string
 */
export function formatSummary(summary: string | undefined | null): {
  points: string[];
  explanation: string;
} {
  if (!summary) return { points: [], explanation: '' };
  
  // Clean the text first
  const cleaned = sanitizeAiText(summary);
  
  // Split by double newline to separate list from explanation
  const parts = cleaned.split(/\n\n+/);
  
  // Extract numbered points from the first part
  const numberedRegex = /\d+\.\s*([^\n]+)/g;
  const matches = [...(parts[0] || '').matchAll(numberedRegex)];
  
  const points = matches
    .map(match => match[1].trim())
    .filter(item => item.length > 0)
    .slice(0, 3); // Max 3 items
  
  // Extract explanation paragraph (everything after the list)
  const explanation = parts.slice(1).join('\n\n').trim();
  
  return { points, explanation };
}

/**
 * AnalyticalBlock: Rich analytical data for each variant combination
 */
export interface AnalyticalBlock {
  combinationIndex: number;
  primaryFocus: string;
  label: string;
  // Decision logic
  category: string;
  subCategory: string;
  derivative?: string;
  intensityMode: string;
  weightDistribution: {
    preservation: number;
    aesthetic: number;
    technical: number;
    theme: number;
  };
  // Scores context
  currentScores: {
    theme: number;
    technical: number;
    aesthetic: number;
    preservation: number;
    final: number;
  };
  // Refinement rationale
  targetedImprovements: {
    aspect: string;
    label?: string;  // 🎯 Optional label for human-readable display
    reasoning: string;
    expectedChange: string;
  }[];
  // Summary
  overallRationale: string;
}

/**
 * Generate analytical blocks from advice combinations
 */
export function generateAnalyticalBlocks(
  adviceCombinations: Record<string, unknown>[],
  contextualWeights: { preservation: number; aesthetic: number; technical: number; theme: number },
  category: string,
  subCategory: string,
  derivative: string | undefined,
  intensityMode: string,
  currentScores: { theme: number; technical: number; aesthetic: number; preservation: number }
): AnalyticalBlock[] {
  // 🛡️ NULL-SAFETY: Return empty array if no combinations
  if (!adviceCombinations || !Array.isArray(adviceCombinations)) {
    return [];
  }

  return adviceCombinations.map((combo, idx) => {
    // 🛡️ NULL-SAFETY: Safe access to combo properties
    const label = combo?.label || `Stratégie ${idx + 1}`;
    const aspect = combo?.aspect || 'général';
    const description = combo?.description || '';
    const estimatedImpact = combo?.estimatedImpact || '+0.5';

    return {
      combinationIndex: idx,
      primaryFocus: aspect,
      label: label,
      // Decision logic
      category,
      subCategory,
      derivative,
      intensityMode,
      weightDistribution: contextualWeights || DEFAULT_WEIGHTS,
      // Scores context
      currentScores: currentScores || { theme: 0, technical: 0, aesthetic: 0, preservation: 0 },
      // Refinement rationale
      targetedImprovements: [{
        aspect: aspect,
        label: label,
        reasoning: description,
        expectedChange: estimatedImpact
      }],
      // Summary
      overallRationale: `Cette combinaison cible ${label} pour améliorer ${estimatedImpact.split(', ').map((s: string) => s.trim()).join(' et ')}.`
    };
  });
}

/**
 * CoherenceCheck: Validation for text ↔ score ↔ metadata coherence
 */
export interface CoherenceCheck {
  isCoherent: boolean;
  warnings: string[];
  metadata: {
    lpips?: number;
    deltaScore: number;
    expectedImpact: string;
  };
}

/**
 * Validate coherence between strategy predictions and actual results
 */
export function validateCoherence(
  strategy: Record<string, unknown>,
  actualScore: number,
  previousScore: number,
  lpips?: number
): CoherenceCheck {
  const warnings: string[] = [];
  const deltaScore = actualScore - previousScore;
  const expectedImpact = (strategy.estimatedImpact as string) || '+0.5';
  
  // Parse expected impact (e.g., "+0.8 aesthetic, +0.3 technical")
  const expectedGain = parseFloat(expectedImpact.match(/\+(\d+\.\d+)/)?.[1] || '0');
  
  // Check if actual gain matches expected
  if (Math.abs(deltaScore - expectedGain) > 0.5) {
    warnings.push(`Score gain (${deltaScore.toFixed(1)}) differs from expected (${expectedGain.toFixed(1)})`);
  }
  
  // Check LPIPS coherence
  if (lpips !== undefined) {
    if (lpips < 0.05 && deltaScore > 0.3) {
      warnings.push(`High score gain (+${deltaScore.toFixed(1)}) but low LPIPS (${lpips.toFixed(2)}) - image might be too similar`);
    }
  }
  
  return {
    isCoherent: warnings.length === 0,
    warnings,
    metadata: { lpips, deltaScore, expectedImpact }
  };
}

// ============= ITERATIVE STABILITY SYSTEM =============

export interface ModeCalibration {
  lpipsTarget: number;
  deltaScoreTolerance: number;
  preservationWeight: number;
  intensityFactor: number;
}

const MODE_CALIBRATIONS: Record<string, ModeCalibration> = {
  subtle: {
    lpipsTarget: 0.08,
    deltaScoreTolerance: 0.01,
    preservationWeight: 0.20,
    intensityFactor: 0.8
  },
  balanced: {
    lpipsTarget: 0.10,
    deltaScoreTolerance: 0.02,
    preservationWeight: 0.10,
    intensityFactor: 1.0
  },
  intense: {
    lpipsTarget: 0.14,
    deltaScoreTolerance: 0.03,
    preservationWeight: 0.05,
    intensityFactor: 1.3
  }
};

export function getModeCalibration(mode: string): ModeCalibration {
  return MODE_CALIBRATIONS[mode] || MODE_CALIBRATIONS.balanced;
}

export function detectCalibrationDrift(
  mode: string,
  actualLPIPS: number,
  actualDeltaScore: number,
  expectedLPIPS: number,
  expectedDeltaScore: number
): { needsRecalibration: boolean; reason: string; adjustments: { intensityCorrection: number; preservationCorrection: number } | null } {
  const calibration = getModeCalibration(mode);
  
  const lpipsDrift = Math.abs(actualLPIPS - expectedLPIPS);
  const scoreDrift = Math.abs(actualDeltaScore - expectedDeltaScore);
  
  if (lpipsDrift > calibration.lpipsTarget * 1.2 || scoreDrift > calibration.deltaScoreTolerance * 2) {
    return {
      needsRecalibration: true,
      reason: `LPIPS drift: ${lpipsDrift.toFixed(3)}, Score drift: ${scoreDrift.toFixed(3)}`,
      adjustments: {
        intensityCorrection: 1 - (lpipsDrift * 0.5),
        preservationCorrection: scoreDrift * 0.1
      }
    };
  }
  
  return { needsRecalibration: false, reason: 'Within tolerance', adjustments: null };
}

export interface StabilityLogEntry {
  iterationId: number;
  baseId: string;
  lpips: number | null;
  deltaScore: number;
  intensity: number;
  preservation: number;
  seed: number | null;
  mode: string;
  decision: 'accepted' | 'rejected' | 'conservative_retry';
  outputScore: number;
  timestamp: string;
}

export function logStabilityEvent(entry: StabilityLogEntry) {
  try {
    const existingLogs = JSON.parse(localStorage.getItem('stability_logs') || '[]');
    existingLogs.push(entry);

    // Keep last 100 entries
    if (existingLogs.length > 100) {
      existingLogs.shift();
    }

    localStorage.setItem('stability_logs', JSON.stringify(existingLogs));
    if (import.meta.env.DEV) console.log('[Stability Log]', entry);
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.warn('[Stability Log] LocalStorage quota exceeded, clearing old entries');
      try {
        localStorage.removeItem('stability_logs');
        localStorage.setItem('stability_logs', JSON.stringify([entry]));
      } catch {
        console.error('[Stability Log] Failed to write to localStorage after clearing');
      }
    } else {
      console.error('[Stability Log] Unexpected error:', error);
    }
  }
}

export function getStabilityLogs(): StabilityLogEntry[] {
  try {
    return JSON.parse(localStorage.getItem('stability_logs') || '[]');
  } catch (error) {
    console.error('[Stability Log] Failed to read from localStorage:', error);
    return [];
  }
}

export function calculateRegressionRate(): number {
  const logs = getStabilityLogs();
  const rejected = logs.filter(l => l.decision === 'rejected').length;
  return logs.length > 0 ? (rejected / logs.length) * 100 : 0;
}
