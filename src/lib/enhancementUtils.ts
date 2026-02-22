import type { VariantScoreData } from "@/types/enhancement";

/**
 * Safely extract numeric score from variant data
 */
export function getVariantScore(variantData: VariantScoreData | null | undefined): number {
  if (!variantData) return 0;
  const score = variantData.final_score ?? variantData.score ?? 0;
  return typeof score === 'number' ? score : 0;
}

/**
 * Resize an image blob to base64 for faster uploads and AI processing
 */
export async function blobToResizedBase64(blob: Blob, maxDim = 1280, quality = 0.92): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = (e) => reject(e);
    image.src = URL.createObjectURL(blob);
  });

  const { width, height } = img;
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  URL.revokeObjectURL(img.src);
  return dataUrl.split(',')[1]; // return pure base64
}

/**
 * Convert a URL to base64 with optional resizing
 */
export async function toBase64FromUrl(url: string, maxDim = 1280, quality = 0.9): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return await blobToResizedBase64(blob, maxDim, quality);
}

/**
 * Determine optimal enhancement mode based on original score
 */
export function determineAutoMode(
  score: number,
  language: string
): { mode: 'intense' | 'balanced' | 'subtle'; reasoning: string } {
  if (score < 6.5) {
    return {
      mode: 'intense',
      reasoning: language === 'fr'
        ? 'Score faible détecté - Transformations audacieuses recommandées pour amélioration significative'
        : 'Low score detected - Bold transformations recommended for significant improvement'
    };
  } else if (score < 7.5) {
    return {
      mode: 'balanced',
      reasoning: language === 'fr'
        ? 'Score moyen détecté - Améliorations équilibrées pour optimisation harmonieuse'
        : 'Average score detected - Balanced improvements for harmonious optimization'
    };
  } else {
    return {
      mode: 'subtle',
      reasoning: language === 'fr'
        ? 'Score élevé détecté - Raffinements subtils suffisent pour excellence'
        : 'High score detected - Subtle refinements sufficient for excellence'
    };
  }
}

/**
 * Analyze user tendency for reinforcement learning
 */
export function analyzeUserTendency(
  userChoices: Array<{ renderMode: 'faithful' | 'creative' }>,
  currentRenderMode: 'faithful' | 'creative'
): 'creative' | 'faithful' {
  if (userChoices.length === 0) return currentRenderMode;

  const creativeCount = userChoices.filter(c => c.renderMode === 'creative').length;
  const faithfulCount = userChoices.filter(c => c.renderMode === 'faithful').length;

  if (creativeCount === faithfulCount) return currentRenderMode;
  return creativeCount > faithfulCount ? 'creative' : 'faithful';
}

/**
 * Convert any image source (data URI, HTTP URL, raw base64) to pure base64 string
 */
export async function imageSourceToBase64(source: string): Promise<string> {
  if (source.startsWith('data:')) {
    return source.split(',')[1];
  } else if (source.startsWith('http')) {
    return await toBase64FromUrl(source);
  }
  return source;
}
