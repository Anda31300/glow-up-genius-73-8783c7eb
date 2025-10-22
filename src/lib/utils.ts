import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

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
  adviceCombinations: any[],
  contextualWeights: { preservation: number; aesthetic: number; technical: number; theme: number },
  category: string,
  subCategory: string,
  derivative: string | undefined,
  intensityMode: string,
  currentScores: any
): AnalyticalBlock[] {
  return adviceCombinations.map((combo, idx) => ({
    combinationIndex: idx,
    primaryFocus: combo.aspect,
    label: combo.label,
    // Decision logic
    category,
    subCategory,
    derivative,
    intensityMode,
    weightDistribution: contextualWeights,
    // Scores context
    currentScores,
    // Refinement rationale
    targetedImprovements: [{
      aspect: combo.aspect,
      reasoning: combo.description,
      expectedChange: combo.estimatedImpact
    }],
    // Summary
    overallRationale: `Cette combinaison cible ${combo.label} pour améliorer ${combo.estimatedImpact.split(', ').map((s: string) => s.trim()).join(' et ')}.`
  }));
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
  strategy: any,
  actualScore: number,
  previousScore: number,
  lpips?: number
): CoherenceCheck {
  const warnings: string[] = [];
  const deltaScore = actualScore - previousScore;
  const expectedImpact = strategy.estimatedImpact || '+0.5';
  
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
