/**
 * 🔬 QUALITY-ADAPTIVE WEIGHT SYSTEM (Phase 2.2 - Simplified)
 * Adjusts contextual weights based on detected image quality
 *
 * Note: This is a HEURISTIC approximation (not full BRISQUE)
 * For production, consider implementing full BRISQUE microservice
 *
 * Scientific basis:
 * - BRISQUE: Blind/Referenceless Image Spatial Quality Evaluator
 * - NIQE: Natural Image Quality Evaluator
 * - Approximation using contrast, sharpness, noise metrics
 *
 * Sources:
 * - MATLAB BRISQUE: https://www.mathworks.com/help/images/ref/brisque.html
 * - NIQE Paper: http://live.ece.utexas.edu/research/Quality/nrqa.htm
 */

import { ContextualWeights } from "./contextualWeights.ts";
import { ImageStatistics } from "./safetyGuardrails.ts";

export interface QualityMetrics {
  heuristicScore: number;  // 0-100 (lower is better, like BRISQUE)
  level: 'excellent' | 'good' | 'poor' | 'very_poor';
  compositeScore: number;  // 0-1 (normalized)
}

/**
 * 🔬 Estimate image quality using heuristics
 * Approximates BRISQUE behavior without ML model
 *
 * Based on:
 * - Contrast (std deviation): Low contrast = poor quality
 * - Sharpness (edge strength): Blurry = poor quality
 * - Noise (high-freq variance): Noisy = poor quality
 */
export async function estimateQualityHeuristic(imageBuffer: Uint8Array): Promise<QualityMetrics> {
  // Dynamic import of sharp
  const sharp = (await import('https://esm.sh/sharp@0.33.1')).default;
  const image = sharp(imageBuffer);

  // 1. Analyze contrast (std deviation)
  const { channels } = await image.stats();
  const contrastStd = channels[0].stdev;

  // 2. Analyze sharpness (Laplacian variance)
  const edges = await image
    .convolve({
      width: 3,
      height: 3,
      kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1]  // Laplacian
    })
    .stats();
  const sharpness = edges.channels[0].mean;

  // 3. Analyze noise (high-frequency content)
  const { data } = await image.raw().toBuffer({ resolveWithObject: true });
  let noise = 0;
  for (let i = 1; i < data.length; i++) {
    noise += Math.abs(data[i] - data[i - 1]);
  }
  const noiseLevel = noise / data.length;

  // 4. Heuristic composite (0-100, lower is better like BRISQUE)
  // Good images: high contrast, high sharpness, low noise
  // Poor images: low contrast, low sharpness, high noise

  const contrastScore = 100 - Math.min(contrastStd / 80 * 100, 100);  // Normalize
  const sharpnessScore = 100 - Math.min(sharpness / 50 * 100, 100);
  const noiseScore = Math.min(noiseLevel / 30 * 100, 100);

  const heuristicScore =
    (contrastScore * 0.3) +   // 30% weight on contrast
    (sharpnessScore * 0.4) +  // 40% weight on sharpness
    (noiseScore * 0.3);       // 30% weight on noise

  // 5. Determine quality level
  const compositeScore = 1.0 - (heuristicScore / 100);  // Invert: 1.0 = excellent, 0 = very poor

  let level: 'excellent' | 'good' | 'poor' | 'very_poor';
  if (compositeScore >= 0.75) level = 'excellent';       // >75th percentile
  else if (compositeScore >= 0.50) level = 'good';       // 50-75th
  else if (compositeScore >= 0.30) level = 'poor';       // 30-50th
  else level = 'very_poor';                              // <30th

  console.log(`[QualityAdaptation] 📊 Heuristic=${heuristicScore.toFixed(1)}, Composite=${(compositeScore*100).toFixed(0)}% → ${level.toUpperCase()}`);
  console.log(`[QualityAdaptation] 📈 Contrast=${contrastStd.toFixed(1)}, Sharpness=${sharpness.toFixed(1)}, Noise=${noiseLevel.toFixed(1)}`);

  return {
    heuristicScore,
    level,
    compositeScore
  };
}

/**
 * 🔬 Get weight adjustments based on quality level
 *
 * Strategy:
 * - Excellent: Reduce technical (minimal corrections), boost preservation
 * - Good: Standard weights (no adjustment)
 * - Poor: Boost technical significantly, reduce preservation
 * - Very Poor: Maximum technical boost, minimal preservation
 */
export function getQualityWeightAdjustment(qualityLevel: 'excellent' | 'good' | 'poor' | 'very_poor'): {
  technicalBoost: number;
  preservationPenalty: number;
  aestheticFreedom: number;
} {
  switch (qualityLevel) {
    case 'excellent':
      // Photo already excellent → minimal technical work, preserve quality
      return {
        technicalBoost: 0.80,        // -20% (fewer corrections needed)
        preservationPenalty: 1.15,   // +15% (keep excellence)
        aestheticFreedom: 1.05       // +5% (subtle improvements)
      };

    case 'good':
      // Photo correct → standard weights
      return {
        technicalBoost: 1.00,
        preservationPenalty: 1.00,
        aestheticFreedom: 1.00
      };

    case 'poor':
      // Photo mediocre → BOOST technical
      return {
        technicalBoost: 1.60,        // +60% (major corrections)
        preservationPenalty: 0.75,   // -25% (OK to transform)
        aestheticFreedom: 1.25       // +25% (creative freedom)
      };

    case 'very_poor':
      // Photo very bad → MAXIMUM technical
      return {
        technicalBoost: 2.20,        // +120% (reconstruction)
        preservationPenalty: 0.55,   // -45% (transformation needed)
        aestheticFreedom: 1.45       // +45% (prioritize result)
      };
  }
}

/**
 * 🔬 Apply quality-based adaptation to contextual weights
 *
 * Usage example:
 * ```typescript
 * const metrics = await estimateQualityHeuristic(imageBuffer);
 * const adaptedWeights = applyQualityAdaptation(baseWeights, metrics);
 * ```
 */
export function applyQualityAdaptation(
  baseWeights: ContextualWeights,
  metrics: QualityMetrics
): ContextualWeights {
  const adjustment = getQualityWeightAdjustment(metrics.level);

  // Apply adjustments
  let adjusted = {
    preservation: baseWeights.preservation * adjustment.preservationPenalty,
    aesthetic: baseWeights.aesthetic * adjustment.aestheticFreedom,
    technical: baseWeights.technical * adjustment.technicalBoost,
    theme: baseWeights.theme  // Theme stays stable
  };

  // Re-normalize to sum = 1.0
  const sum = adjusted.preservation + adjusted.aesthetic + adjusted.technical + adjusted.theme;
  const normalized = {
    preservation: adjusted.preservation / sum,
    aesthetic: adjusted.aesthetic / sum,
    technical: adjusted.technical / sum,
    theme: adjusted.theme / sum
  };

  console.log(`[QualityAdaptation] ✅ Adjusted for ${metrics.level.toUpperCase()}: P:${(normalized.preservation*100).toFixed(0)}% A:${(normalized.aesthetic*100).toFixed(0)}% T:${(normalized.technical*100).toFixed(0)}% (tech boost: ${adjustment.technicalBoost}×)`);

  return normalized;
}
