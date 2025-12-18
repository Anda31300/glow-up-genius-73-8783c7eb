/**
 * 🔬 SAFETY GUARDRAILS v2.0 - Over-Processing Detection via Gemini Vision
 *
 * CHANGELOG:
 * - v1.0: Sharp-based pixel analysis (DEPRECATED - incompatible with Deno/Edge Functions)
 * - v2.0: Gemini Vision-based analysis (current implementation)
 *
 * Why the change?
 * Sharp library requires native bindings (libvips) which don't work in Supabase Edge Functions (Deno runtime).
 * Error: "Could not load the sharp module using the runtime"
 *
 * Solution: Use Gemini Vision to compare original vs enhanced images and detect over-processing.
 * This is more intelligent than pixel statistics as it can understand CONTEXT.
 *
 * Scientific basis:
 * - Over-saturation: +30% safe, +50% critical (Adobe/ASMP guidelines)
 * - Over-sharpening: Halo detection via visual analysis
 * - Luminance clipping: Lost shadow/highlight detail
 * - Unnatural contrast: HDR-like artifacts
 * - Artifact introduction: Processing artifacts, noise, AI hallucinations
 */

import { detectOverProcessingWithGemini } from "./aiClient.ts";

// Re-export types for backward compatibility
export interface DegradationFlags {
  overSaturation: boolean;
  overSharpening: boolean;
  luminanceClipping: boolean;
  unnaturalContrast: boolean;
  artifactIntroduction: boolean;
}

export enum SafetyLevel {
  GREEN = 'GREEN',    // 0-30: Safe enhancement
  YELLOW = 'YELLOW',  // 31-60: Borderline (caution)
  RED = 'RED'         // 61-100: Dangerous (reject)
}

// Legacy interface for backward compatibility with enhance-image
export interface ImageStatistics {
  meanLuminance: number;
  contrastStd: number;
  edgeStrength: number;
  colorSaturation: number;
  noiseLevel: number;
}

/**
 * 🔬 Apply safety guardrails via Gemini Vision
 *
 * This replaces the Sharp-based implementation that didn't work in Deno.
 * Now uses Gemini Vision to intelligently compare images.
 *
 * @param variantBase64 - Enhanced variant image (base64 or data URL)
 * @param originalBase64 - Original source image (base64 or data URL)
 * @returns Safety analysis result with accept/reject decision
 */
export async function applySafetyGuardrails(
  variantBase64: string,
  originalBase64: string
): Promise<{
  accepted: boolean;
  safetyLevel: SafetyLevel;
  severity: number;
  flags: DegradationFlags;
  recommendation: string;
}> {
  console.log('[SafetyGuardrails] 🔬 v2.0 - Using Gemini Vision for over-processing detection');

  // Call the new Gemini-based detection
  const result = await detectOverProcessingWithGemini(originalBase64, variantBase64);

  // Convert string safety level to enum
  const safetyLevelEnum = result.safetyLevel === 'RED' ? SafetyLevel.RED :
                          result.safetyLevel === 'YELLOW' ? SafetyLevel.YELLOW :
                          SafetyLevel.GREEN;

  return {
    accepted: result.accepted,
    safetyLevel: safetyLevelEnum,
    severity: result.severity,
    flags: result.flags,
    recommendation: result.recommendation
  };
}

/**
 * 🔬 Calculate safety score penalty for YELLOW variants
 * Returns multiplier (0.8-1.0) to apply to final score
 *
 * Unchanged from v1.0 - this logic doesn't depend on Sharp
 */
export function getSafetyPenaltyMultiplier(safetyLevel: SafetyLevel, severity: number): number {
  if (safetyLevel === SafetyLevel.GREEN) {
    return 1.00;  // No penalty
  }

  if (safetyLevel === SafetyLevel.YELLOW) {
    // Linear penalty from 1.0 (severity=30) to 0.85 (severity=60)
    const normalized = (severity - 30) / 30;  // 0-1 range
    return 1.00 - (normalized * 0.15);  // 1.0 → 0.85
  }

  // RED: should be rejected, but if somehow accepted, heavy penalty
  return 0.70;  // -30%
}

// ========================================
// DEPRECATED FUNCTIONS (kept for reference)
// These used Sharp which doesn't work in Deno
// ========================================

/**
 * @deprecated Use applySafetyGuardrails() instead
 * Sharp doesn't work in Supabase Edge Functions
 */
export async function computeImageStatistics(_imageBuffer: Uint8Array): Promise<ImageStatistics> {
  console.warn('[SafetyGuardrails] ⚠️ computeImageStatistics is DEPRECATED - Sharp not available in Deno');
  // Return dummy values - function is deprecated
  return {
    meanLuminance: 128,
    contrastStd: 50,
    edgeStrength: 30,
    colorSaturation: 0.5,
    noiseLevel: 10
  };
}

/**
 * @deprecated Use applySafetyGuardrails() instead
 * This was the Sharp-based comparison function
 */
export function detectOverProcessing(
  _originalStats: ImageStatistics,
  _enhancedStats: ImageStatistics
): {
  degraded: boolean;
  flags: DegradationFlags;
  severity: number;
  safetyLevel: SafetyLevel;
} {
  console.warn('[SafetyGuardrails] ⚠️ detectOverProcessing is DEPRECATED - use applySafetyGuardrails() with Gemini');
  // Return safe values - function is deprecated
  return {
    degraded: false,
    flags: {
      overSaturation: false,
      overSharpening: false,
      luminanceClipping: false,
      unnaturalContrast: false,
      artifactIntroduction: false
    },
    severity: 0,
    safetyLevel: SafetyLevel.GREEN
  };
}
