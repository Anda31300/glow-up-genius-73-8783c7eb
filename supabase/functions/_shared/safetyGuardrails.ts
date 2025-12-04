/**
 * 🔬 SAFETY GUARDRAILS - Over-Processing Detection (Phase 2.1)
 * Based on JND (Just Noticeable Difference) thresholds
 *
 * Scientific basis:
 * - Enhanced JND Model for Images with Pattern Complexity (IEEE 2017)
 * - Degradation-Aware Image Enhancement (arXiv 2024)
 * - Weber's Law: ΔI/I ≈ 1-2% for luminance
 *
 * Sources:
 * - IEEE TIP 2017: https://dl.acm.org/doi/10.1109/TIP.2017.2685682
 * - arXiv 2506.05450: https://arxiv.org/html/2506.05450v1
 */

export interface ImageStatistics {
  meanLuminance: number;        // 0-255
  contrastStd: number;          // Standard deviation
  edgeStrength: number;         // Average gradient
  colorSaturation: number;      // HSV saturation mean 0-1
  noiseLevel: number;           // High-frequency content
}

export interface DegradationFlags {
  overSaturation: boolean;      // Colors too saturated
  overSharpening: boolean;      // Excessive sharpness (halos)
  luminanceClipping: boolean;   // Over/under-exposure
  unnaturalContrast: boolean;   // Exaggerated contrast
  artifactIntroduction: boolean;// Processing artifacts
}

export enum SafetyLevel {
  GREEN = 'green',    // 0-30: Safe enhancement
  YELLOW = 'yellow',  // 31-60: Borderline (caution)
  RED = 'red'         // 61-100: Dangerous (reject)
}

/**
 * 🔬 Compute image statistics for JND comparison
 * Uses sharp library for fast image analysis
 */
export async function computeImageStatistics(imageBuffer: Uint8Array): Promise<ImageStatistics> {
  // Dynamic import of sharp (only available in edge functions)
  const sharp = (await import('https://esm.sh/sharp@0.33.1')).default;

  const image = sharp(imageBuffer);

  // 1. Luminance mean and contrast (standard deviation)
  const { channels } = await image.stats();
  const meanLuminance = channels[0].mean;
  const contrastStd = channels[0].stdev;

  // 2. Edge strength (Sobel gradient approximation)
  const edges = await image
    .convolve({
      width: 3,
      height: 3,
      kernel: [-1, 0, 1, -2, 0, 2, -1, 0, 1]  // Sobel horizontal
    })
    .stats();
  const edgeStrength = edges.channels[0].mean;

  // 3. Color saturation (approximation: (max(R,G,B) - min(R,G,B)) / max(R,G,B))
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  let totalSaturation = 0;
  const pixelCount = Math.floor(data.length / 3);

  for (let i = 0; i < data.length; i += 3) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const saturation = max === 0 ? 0 : (max - min) / max;
    totalSaturation += saturation;
  }
  const colorSaturation = totalSaturation / pixelCount;

  // 4. Noise level (high-frequency variance)
  let noise = 0;
  for (let i = 3; i < data.length; i++) {
    noise += Math.abs(data[i] - data[i - 3]);
  }
  const noiseLevel = noise / data.length;

  return {
    meanLuminance,
    contrastStd,
    edgeStrength,
    colorSaturation,
    noiseLevel
  };
}

/**
 * 🔬 Detect over-processing based on JND thresholds
 *
 * Empirical thresholds from scientific literature:
 * - Saturation: +30% safe, +50% critical (Adobe/ASMP guidelines)
 * - Sharpness: +40% safe, +70% critical (Unsharp masking best practices)
 * - Contrast: ±40% safe, ±60% critical (HDR tone mapping)
 * - Luminance: 10-245 safe range (8-bit clipping avoidance)
 * - Noise: +20% safe, +40% critical (Denoising literature)
 */
export function detectOverProcessing(
  originalStats: ImageStatistics,
  enhancedStats: ImageStatistics
): {
  degraded: boolean;
  flags: DegradationFlags;
  severity: number;
  safetyLevel: SafetyLevel;
} {
  const flags: DegradationFlags = {
    overSaturation: false,
    overSharpening: false,
    luminanceClipping: false,
    unnaturalContrast: false,
    artifactIntroduction: false
  };

  let severity = 0;  // 0-100

  // ========== 1. OVER-SATURATION DETECTION ==========
  const saturationIncrease = (enhancedStats.colorSaturation - originalStats.colorSaturation) /
                             Math.max(originalStats.colorSaturation, 0.01);  // Avoid division by zero

  if (saturationIncrease > 0.30) {
    flags.overSaturation = true;
    severity += 20;
    console.warn(`[Safety] ⚠️ Over-saturation: +${(saturationIncrease*100).toFixed(1)}%`);
  }
  if (saturationIncrease > 0.50) {
    severity += 25;  // +45 total
    console.error(`[Safety] 🚨 CRITICAL over-saturation: +${(saturationIncrease*100).toFixed(1)}%`);
  }

  // ========== 2. OVER-SHARPENING DETECTION (Halos) ==========
  const edgeIncrease = (enhancedStats.edgeStrength - originalStats.edgeStrength) /
                       Math.max(originalStats.edgeStrength, 0.01);

  if (edgeIncrease > 0.40) {
    flags.overSharpening = true;
    severity += 25;
    console.warn(`[Safety] ⚠️ Over-sharpening: +${(edgeIncrease*100).toFixed(1)}% edge strength`);
  }
  if (edgeIncrease > 0.70) {
    severity += 30;  // +55 total
    console.error(`[Safety] 🚨 CRITICAL over-sharpening (halos likely): +${(edgeIncrease*100).toFixed(1)}%`);
  }

  // ========== 3. LUMINANCE CLIPPING DETECTION ==========
  if (enhancedStats.meanLuminance < 10 || enhancedStats.meanLuminance > 245) {
    flags.luminanceClipping = true;
    severity += 30;
    console.error(`[Safety] 🚨 Luminance clipping: mean=${enhancedStats.meanLuminance.toFixed(1)}`);
  }

  // ========== 4. UNNATURAL CONTRAST DETECTION ==========
  const contrastChange = (enhancedStats.contrastStd - originalStats.contrastStd) /
                         Math.max(originalStats.contrastStd, 0.01);

  if (Math.abs(contrastChange) > 0.40) {
    flags.unnaturalContrast = true;
    severity += 15;
    console.warn(`[Safety] ⚠️ Unnatural contrast: ${contrastChange > 0 ? '+' : ''}${(contrastChange*100).toFixed(1)}%`);
  }
  if (Math.abs(contrastChange) > 0.60) {
    severity += 20;  // +35 total
    console.error(`[Safety] 🚨 CRITICAL contrast change: ${contrastChange > 0 ? '+' : ''}${(contrastChange*100).toFixed(1)}%`);
  }

  // ========== 5. ARTIFACT INTRODUCTION DETECTION ==========
  const noiseIncrease = (enhancedStats.noiseLevel - originalStats.noiseLevel) /
                        Math.max(originalStats.noiseLevel, 0.01);

  if (noiseIncrease > 0.20) {
    flags.artifactIntroduction = true;
    severity += 20;
    console.warn(`[Safety] ⚠️ Artifacts/noise introduced: +${(noiseIncrease*100).toFixed(1)}%`);
  }
  if (noiseIncrease > 0.40) {
    severity += 25;  // +45 total
    console.error(`[Safety] 🚨 CRITICAL noise increase: +${(noiseIncrease*100).toFixed(1)}%`);
  }

  // Cap severity at 100
  severity = Math.min(severity, 100);

  // Determine safety level
  let safetyLevel: SafetyLevel;
  if (severity <= 30) {
    safetyLevel = SafetyLevel.GREEN;
  } else if (severity <= 60) {
    safetyLevel = SafetyLevel.YELLOW;
  } else {
    safetyLevel = SafetyLevel.RED;
  }

  const degraded = severity > 60;

  console.log(`[Safety] 📊 Severity: ${severity}/100 → ${safetyLevel.toUpperCase()} (degraded: ${degraded})`);

  return { degraded, flags, severity, safetyLevel };
}

/**
 * 🔬 Apply safety guardrails with accept/reject decision
 *
 * Returns:
 * - accepted: boolean (true if variant should be kept)
 * - safetyLevel: GREEN/YELLOW/RED
 * - severity: 0-100 score
 * - flags: Specific degradation types detected
 * - recommendation: Human-readable message
 */
export async function applySafetyGuardrails(
  variantBuffer: Uint8Array,
  originalBuffer: Uint8Array
): Promise<{
  accepted: boolean;
  safetyLevel: SafetyLevel;
  severity: number;
  flags: DegradationFlags;
  recommendation: string;
}> {
  const originalStats = await computeImageStatistics(originalBuffer);
  const variantStats = await computeImageStatistics(variantBuffer);

  const detection = detectOverProcessing(originalStats, variantStats);

  let recommendation: string;
  let accepted: boolean;

  if (detection.safetyLevel === SafetyLevel.GREEN) {
    accepted = true;
    recommendation = "✅ Enhancement is perceptually safe and natural";
  } else if (detection.safetyLevel === SafetyLevel.YELLOW) {
    accepted = true;  // Accept with warning
    recommendation = `⚠️ Borderline enhancement (severity: ${detection.severity}/100). Flags: ${JSON.stringify(detection.flags)}`;
  } else {
    accepted = false;  // REJECT
    recommendation = `🚨 Over-processing detected (severity: ${detection.severity}/100). Variant REJECTED. Flags: ${JSON.stringify(detection.flags)}`;
  }

  return {
    accepted,
    safetyLevel: detection.safetyLevel,
    severity: detection.severity,
    flags: detection.flags,
    recommendation
  };
}

/**
 * 🔬 Calculate safety score penalty for YELLOW variants
 * Returns multiplier (0.8-1.0) to apply to final score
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
