/**
 * v16.1: Zod validation schemas for API boundaries
 * Ensures type safety at the edge function entry points.
 *
 * V32.10 (Plan A v3 Minimal) :
 *   - Added sourceMode + characterId fields with strict enum validation
 *   - IDOR guard: sourceMode='character' requires characterId
 *   - Dual-acceptance: legacy 'synergy' value tolerated 30j (deprecation log)
 */

// Use a simple validation approach compatible with Deno without npm imports
// since Zod may not be available in the Deno edge function runtime.

import {
  SOURCE_MODES,
  LEGACY_SYNERGY_ALIAS,
  validateSourceModeRequest,
  type SourceMode,
} from "./sourceModeGating.ts";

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
  sourceMode?: SourceMode;
  characterId?: string;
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
  // V32.10 (Plan A v3) — sourceMode + characterId propagated from FE for persona extraction gating.
  sourceMode?: SourceMode;
  characterId?: string;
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

  // V32.10 sourceMode validation + IDOR guard + dual-acceptance synergy → character_training
  const rawSourceMode = body.sourceMode;
  if (rawSourceMode !== undefined && rawSourceMode !== null) {
    if (typeof rawSourceMode !== 'string') {
      errors.push('sourceMode: must be a string');
    } else {
      const isLegacy = rawSourceMode === LEGACY_SYNERGY_ALIAS;
      const isValid = (SOURCE_MODES as readonly string[]).includes(rawSourceMode);
      if (!isLegacy && !isValid) {
        errors.push(
          `sourceMode: must be one of ${SOURCE_MODES.join('|')} (legacy '${LEGACY_SYNERGY_ALIAS}' tolerated 30j), got "${rawSourceMode}"`,
        );
      } else if (isLegacy) {
        // Dual-acceptance transition window — log deprecation, treat as character_training
        console.warn(
          `[apiSchemas] [DEPRECATION] sourceMode='synergy' received — migrate to 'character_training' (V32.10 rename). Treating as character_training for now.`,
        );
      } else {
        // Valid SourceMode — apply IDOR guard
        const normalized = rawSourceMode as SourceMode;
        const characterId = typeof body.characterId === 'string' ? body.characterId : null;
        const guardResult = validateSourceModeRequest({ sourceMode: normalized, characterId });
        if (!guardResult.valid) {
          errors.push(`sourceMode: ${guardResult.error}`);
        }
      }
    }
  }

  // characterId type guard (when provided)
  if (body.characterId !== undefined && body.characterId !== null && typeof body.characterId !== 'string') {
    errors.push('characterId: must be a string when provided');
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
