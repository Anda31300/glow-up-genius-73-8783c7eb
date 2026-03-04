/**
 * v16.1: Zod validation schemas for API boundaries
 * Ensures type safety at the edge function entry points.
 */

// Use a simple validation approach compatible with Deno without npm imports
// since Zod may not be available in the Deno edge function runtime.

export interface EnhanceImageRequest {
  image: string;
  category: string;
  subCategory?: string;
  mode: 'subtle' | 'balanced' | 'intense';
  userLanguage: string;
  derivatives: string[];
  bananaModel: 'banana' | 'banana-pro';
  renderMode: 'faithful' | 'creative';
  historyId?: string;
  precomputedStrategies?: unknown[];
  analysisData?: Record<string, unknown>;
  removalPoints?: Array<{ x: number; y: number; id: string }>;
  targetAspectRatio?: string;
  resumeFromVariant?: number;
  detailLevel?: 'standard' | 'high' | 'ultra';
}

export interface AnalyzeImageRequest {
  imageBase64: string;
  category: string;
  subCategory: string;
  derivatives?: string[];
  language?: string;
  variantIndex?: number;
  iterationCount?: number;
  scoringMode?: string;
  enhancementMode?: string;
  renderMode?: 'faithful' | 'creative';
  targetAspectRatio?: string;
  removalPoints?: Array<{ x: number; y: number; id: string }>;
}

/**
 * Validate enhance-image request body at API boundary.
 * Returns sanitized data or throws with descriptive error.
 */
export function validateEnhanceRequest(body: Record<string, unknown>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  const image = body.image || body.imageBase64;
  if (!image || typeof image !== 'string') {
    errors.push('image: required string field');
  } else if (typeof image === 'string' && image.length < 100) {
    errors.push('image: too short to be a valid base64 image');
  }

  const category = body.category;
  if (category && typeof category !== 'string') {
    errors.push('category: must be a string');
  }

  const mode = body.mode || body.enhancementMode;
  if (mode && !['subtle', 'balanced', 'intense'].includes(String(mode))) {
    errors.push(`mode: must be subtle|balanced|intense, got "${mode}"`);
  }

  const renderMode = body.renderMode;
  if (renderMode && !['faithful', 'creative'].includes(String(renderMode))) {
    errors.push(`renderMode: must be faithful|creative, got "${renderMode}"`);
  }

  const derivatives = body.derivatives;
  if (derivatives && !Array.isArray(derivatives)) {
    errors.push('derivatives: must be an array');
  }

  const removalPoints = body.removalPoints;
  if (removalPoints && !Array.isArray(removalPoints)) {
    errors.push('removalPoints: must be an array');
  } else if (Array.isArray(removalPoints)) {
    for (let i = 0; i < Math.min(removalPoints.length, 5); i++) {
      const p = removalPoints[i] as Record<string, unknown>;
      if (typeof p?.x !== 'number' || typeof p?.y !== 'number') {
        errors.push(`removalPoints[${i}]: must have numeric x and y`);
        break;
      }
    }
  }

  const detailLevel = body.detailLevel;
  if (detailLevel && !['standard', 'high', 'ultra'].includes(String(detailLevel))) {
    errors.push(`detailLevel: must be standard|high|ultra, got "${detailLevel}"`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate analyze-image request body at API boundary.
 */
export function validateAnalyzeRequest(body: Record<string, unknown>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!body.imageBase64 || typeof body.imageBase64 !== 'string') {
    errors.push('imageBase64: required string field');
  }

  if (!body.category || typeof body.category !== 'string') {
    errors.push('category: required string field');
  }

  if (!body.subCategory || typeof body.subCategory !== 'string') {
    errors.push('subCategory: required string field');
  }

  const renderMode = body.renderMode;
  if (renderMode && !['faithful', 'creative'].includes(String(renderMode))) {
    errors.push(`renderMode: must be faithful|creative, got "${renderMode}"`);
  }

  return { valid: errors.length === 0, errors };
}
