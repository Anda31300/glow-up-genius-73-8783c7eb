// Provider dispatcher — Gate 1 SKELETON ONLY
// Do NOT import this from enhance-image/index.ts until Gate 2 approved.
// Gate 2: replace callGeminiImageGeneration at enhance-image line 2773 with
//   generateImageWithFallback(variantPrompt, workingImage, options)
//
// Provider order: gemini → fal (if ENABLE_FAL_FALLBACK=true) → replicate (if ENABLE_REPLICATE_FALLBACK=true)
// Fallback triggers ONLY on quota/provider errors — not on auth, credits, or prompt-build failures.

import { generateWithGemini } from './geminiAdapter.ts';
import { generateWithFal, generateWithFalFluxI2I, generateWithFalKontext } from './falAdapter.ts';
import { generateWithReplicate } from './replicateAdapter.ts';
import { isFallbackEligible } from './types.ts';
import type { GenerationOptions, GenerationResult } from './types.ts';

// ── Provider flags (all default false — opt-in only) ─────────────────────────
function isFalEnabled(): boolean {
  return Deno.env.get('ENABLE_FAL_FALLBACK') === 'true';
}
function isReplicateEnabled(): boolean {
  return Deno.env.get('ENABLE_REPLICATE_FALLBACK') === 'true';
}
// Option C specialist routing flags
function isFalIntenseEnabled(): boolean {
  return Deno.env.get('ENABLE_INTENSE_FAL') === 'true';
}
function isFalKontextEnabled(): boolean {
  return Deno.env.get('ENABLE_REFINEMENT_KONTEXT') === 'true';
}

// Main dispatcher — called instead of callGeminiImageGeneration at Gate 2.
// Receives the already-built GlowRate variantPrompt and workingImage.
// Does NOT build prompts. Does NOT modify the prompt at any point.
//
// Routing logic:
//   1. Option C specialist paths (ENABLE_INTENSE_FAL / ENABLE_REFINEMENT_KONTEXT):
//      - intense   → FAL FLUX I2I (real strength param), fallback Gemini
//      - refinement → FAL Kontext (condensed prompt), fallback Gemini
//   2. Standard path (balanced/subtle/non-refinement): Gemini first
//   3. On Gemini quota failure: FAL nano-banana fallback (ENABLE_FAL_FALLBACK)
//   4. On FAL failure: Replicate fallback (ENABLE_REPLICATE_FALLBACK)
//
// NB2 (nano-banana-pro): Gemini only — no silent downgrade to lower providers.
export async function generateImageWithFallback(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {

  // ── Option C: Specialist path — refinement via FAL Kontext ────────────────
  if (options.isRefinement && isFalKontextEnabled() && options.model !== 'nano-banana-pro') {
    console.log('[Provider] Option C — Refinement → FAL Kontext');
    try {
      const kontextResult = await generateWithFalKontext(prompt, imageBase64, options);
      if (kontextResult.imageBase64) {
        console.log('[Provider] FAL Kontext SUCCESS (refinement specialist)');
        return kontextResult;
      }
      console.warn('[Provider] FAL Kontext returned null — falling through to Gemini');
    } catch (kontextErr) {
      const msg = kontextErr instanceof Error ? kontextErr.message.substring(0, 200) : String(kontextErr);
      console.warn(`[Provider] FAL Kontext error: ${msg} — falling through to Gemini`);
    }
  }

  // ── Option C: Specialist path — intense mode via FAL FLUX I2I ─────────────
  if (options.mode === 'intense' && isFalIntenseEnabled() && options.model !== 'nano-banana-pro') {
    console.log(`[Provider] Option C — Intense → FAL FLUX I2I (strength: ${(options.strength ?? 0).toFixed(2)})`);
    try {
      const fluxResult = await generateWithFalFluxI2I(prompt, imageBase64, options);
      if (fluxResult.imageBase64) {
        console.log('[Provider] FAL FLUX I2I SUCCESS (intense specialist)');
        return fluxResult;
      }
      console.warn('[Provider] FAL FLUX I2I returned null — falling through to Gemini');
    } catch (fluxErr) {
      const msg = fluxErr instanceof Error ? fluxErr.message.substring(0, 200) : String(fluxErr);
      console.warn(`[Provider] FAL FLUX I2I error: ${msg} — falling through to Gemini`);
    }
  }

  // ── 1. Try Gemini (always first for standard paths) ───────────────────────
  let geminiResult: GenerationResult | null = null;
  try {
    geminiResult = await generateWithGemini(prompt, imageBase64, options);
    if (geminiResult.imageBase64) {
      console.log('[Provider] Gemini SUCCESS');
      return geminiResult;
    }
    // Gemini returned null without throwing — treat as soft quota/refusal
    console.warn('[Provider] Gemini returned null — attempting fallback');
  } catch (err) {
    if (!isFallbackEligible(err)) {
      // Not a quota/provider error — re-throw unchanged (auth, credits, safety, etc.)
      throw err;
    }
    const errMsg = err instanceof Error ? err.message.substring(0, 200) : String(err);
    console.warn(`[Provider] Gemini quota/provider failure: ${errMsg} — attempting fallback`);
  }

  // ── NB2 NO-DOWNGRADE POLICY (2026-06-12) ─────────────────────────────────
  // A user who paid the Nano Banana 2 price must never silently receive
  // standard-tier fallback output. FAL's fal-ai/nano-banana/edit and the
  // Replicate stub are standard-tier — no verified NB2-equivalent endpoint
  // exists yet. Premium requests therefore fail cleanly on Gemini failure
  // (the caller's existing error path + refund policy applies).
  if (options.model === 'nano-banana-pro') {
    console.warn('[Provider] ⛔ Fallback SKIPPED for nano-banana-pro — no NB2-equivalent provider verified (no silent downgrade of premium output)');
    return {
      provider:       'gemini',
      imageBase64:    null,
      error:          'Premium generation failed — no equivalent fallback available',
      fallbackReason: 'all_failed',
    };
  }

  // ── 2. Try FAL if enabled ─────────────────────────────────────────────────
  if (isFalEnabled()) {
    try {
      const falResult = await generateWithFal(prompt, imageBase64, options);
      if (falResult.imageBase64) {
        console.log('[Provider] FAL SUCCESS (fallback)');
        return { ...falResult, fallbackReason: 'quota_exhausted' };
      }
      console.warn('[Provider] FAL returned null');
    } catch (falErr) {
      const errMsg = falErr instanceof Error ? falErr.message.substring(0, 200) : String(falErr);
      console.warn(`[Provider] FAL error: ${errMsg}`);
    }
  }

  // ── 3. Try Replicate if enabled ───────────────────────────────────────────
  if (isReplicateEnabled()) {
    try {
      const repResult = await generateWithReplicate(prompt, imageBase64, options);
      if (repResult.imageBase64) {
        console.log('[Provider] Replicate SUCCESS (fallback)');
        return { ...repResult, fallbackReason: 'quota_exhausted' };
      }
      console.warn('[Provider] Replicate returned null');
    } catch (repErr) {
      const errMsg = repErr instanceof Error ? repErr.message.substring(0, 200) : String(repErr);
      console.warn(`[Provider] Replicate error: ${errMsg}`);
    }
  }

  // ── 4. All providers failed ───────────────────────────────────────────────
  console.error('[Provider] All providers failed — returning null');
  return {
    provider:       'gemini',
    imageBase64:    null,
    error:          'All providers failed',
    fallbackReason: 'all_failed',
  };
}
