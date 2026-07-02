// Gemini provider adapter — Gate 1 skeleton
// Wraps callGeminiImageGeneration from aiClient.ts.
// Do NOT route production through this until Gate 2 approved.

import { callGeminiImageGeneration } from '../aiClient.ts';
import type { GenerationOptions, GenerationResult } from './types.ts';

// Gemini model name mapping — mirrors the logic already in enhance-image/index.ts.
// Listed here for documentation only; the actual model selection happens inside
// callGeminiImageGeneration via the `model` option.
const MODEL_DISPLAY: Record<string, string> = {
  'nano-banana':     'gemini-2.5-flash-image',
  'nano-banana-pro': 'gemini-3.1-flash-image-preview', // Nano Banana 2 (2026-06-12 — Pro model removed)
};

// Thin wrapper around the existing callGeminiImageGeneration.
// Does NOT modify the prompt. Does NOT modify options.
// Returns GenerationResult with provider: 'gemini'.
//
// Gate 2: enhance-image/index.ts line 2773 will call generateImageWithFallback()
// which delegates to this function first.
export async function generateWithGemini(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {
  const modelKey = options.model ?? 'nano-banana';

  const result = await callGeminiImageGeneration(prompt, imageBase64, {
    model:                     options.model,
    mode:                      options.mode,
    strength:                  options.strength,
    aspectRatio:               options.aspectRatio,
    renderMode:                options.renderMode,
    detailLevel:               options.detailLevel,
    seed:                      options.seed,
    technicianNegativePrompts: options.technicianNegativePrompts,
    personaNegativeAnchors:    options.personaNegativeAnchors,
    terminalMandate:           options.terminalMandate,
    secondaryImageBase64:      options.secondaryImageBase64,
    additionalSecondaryImageBase64: options.additionalSecondaryImageBase64,
  });

  return {
    provider:   'gemini',
    imageBase64: result,
    modelUsed:  MODEL_DISPLAY[modelKey] ?? modelKey,
  };
}
