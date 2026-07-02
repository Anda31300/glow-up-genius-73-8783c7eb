// Provider dispatcher — LIVE
//
// Provider order (2026-06-12):
//   refinement → FAL Kontext (ENABLE_REFINEMENT_KONTEXT) → Gemini → STOP
//   NB2 (nano-banana-pro) → Replicate google/nano-banana-2 → FAL fal-ai/nano-banana-2/edit → Gemini (last resort)
//   intense    → Replicate nano-banana (ENABLE_INTENSE_REPLICATE) → FAL (ENABLE_INTENSE_FAL) → Gemini
//   subtle/balanced → Gemini (validated baseline)
// Quota fallbacks (ENABLE_FAL_FALLBACK / ENABLE_REPLICATE_FALLBACK) remain after Gemini.
// Fallback triggers ONLY on quota/provider errors — not on auth, credits, or prompt-build failures.

import { generateWithGemini } from './geminiAdapter.ts';
import { generateWithFal, generateWithFalKontext } from './falAdapter.ts';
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
// Routing flags
// Intense chain: Replicate (prompt_strength) → FAL nano-banana (proven) → Gemini.
// Subtle/balanced stay on Gemini (current validated baseline).
function isReplicateIntenseEnabled(): boolean {
  return Deno.env.get('ENABLE_INTENSE_REPLICATE') === 'true';
}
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
//   1. refinement → FAL Kontext (condensed prompt), fallback below
//   2. NB2 → Replicate google/nano-banana-2 → FAL fal-ai/nano-banana-2/edit → Gemini (last resort)
//   3. intense → Replicate nano-banana (full prompt + prompt_strength), fallback Gemini
//   4. Gemini (subtle/balanced primary, intense fallback)
//   5. Quota fallbacks: FAL nano-banana (ENABLE_FAL_FALLBACK) → Replicate (ENABLE_REPLICATE_FALLBACK)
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

  // ── NB2 PRIMARY PATH: Replicate google/nano-banana-2 → FAL (all modes) ──────
  // Replicate is PRIMARY for NB2 — proven in production (2026-06-12 matrix run:
  // requests reached google/nano-banana-2 and generated correctly). FAL is kept
  // as secondary: its NB2 requests were not registering on FAL's side (rejected
  // before the app layer — root cause TBD), so it must never gate the premium
  // tier. Both adapters detect model==='nano-banana-pro' and route to the
  // correct NB2 endpoints automatically. Gemini is the LAST resort only.
  if (options.model === 'nano-banana-pro' && !options.isRefinement) {
    console.log('[Provider] NB2 → Replicate google/nano-banana-2 (primary, all modes)');
    try {
      const nb2RepResult = await generateWithReplicate(prompt, imageBase64, options);
      if (nb2RepResult.imageBase64) {
        console.log('[Provider] NB2 Replicate SUCCESS | provider_used: replicate_nano_banana_2');
        return nb2RepResult;
      }
      console.warn('[Provider] NB2 Replicate null — falling through to FAL');
    } catch (nb2RepErr) {
      const msg = nb2RepErr instanceof Error ? nb2RepErr.message.substring(0, 200) : String(nb2RepErr);
      console.warn(`[Provider] NB2 Replicate error: ${msg} — falling through to FAL`);
    }
    console.log('[Provider] NB2 → FAL fal-ai/nano-banana-2/edit (fallback)');
    try {
      const nb2FalResult = await generateWithFal(prompt, imageBase64, options);
      if (nb2FalResult.imageBase64) {
        console.log('[Provider] NB2 FAL SUCCESS | provider_used: fal_nano_banana_2');
        return nb2FalResult;
      }
      console.warn('[Provider] NB2 FAL null — falling through to Gemini (LAST RESORT)');
    } catch (nb2FalErr) {
      const msg = nb2FalErr instanceof Error ? nb2FalErr.message.substring(0, 200) : String(nb2FalErr);
      console.warn(`[Provider] NB2 FAL error: ${msg} — falling through to Gemini (LAST RESORT)`);
    }
    console.warn('[Provider] ⚠️ NB2 → Gemini last resort — both same-tier providers (Replicate, FAL) failed');
  }

  // ── INTENSE SPECIALIST: Replicate nano-banana (pre-v35.4 parity) ────────────
  // Full GlowRate prompt (proven ~9000 chars in prod) + prompt_strength numeric
  // param — the original intense differentiator Gemini cannot provide.
  // Subtle/balanced stay on Gemini (validated baseline). NB2 excluded.
  if (options.mode === 'intense' && isReplicateIntenseEnabled() && options.model !== 'nano-banana-pro') {
    console.log(`[Provider] Option C — Intense → Replicate nano-banana (prompt_strength_requested: ${(options.strength ?? 0).toFixed(2)}, prompt_strength_supported=false — intensity via prompt)`);
    try {
      const repResult = await generateWithReplicate(prompt, imageBase64, options);
      if (repResult.imageBase64) {
        console.log('[Provider] Replicate nano-banana SUCCESS (intense specialist) | provider_used: replicate_nano_banana, intense_strength_applied: via_prompt, prompt_strength_supported=false, realism_contract_embedded_in_prompt=true');
        return repResult;
      }
      console.warn('[Provider] Replicate returned null — falling through | intense_strength_applied: false, fallback_reason: replicate_null_result');
    } catch (repErr) {
      const msg = repErr instanceof Error ? repErr.message.substring(0, 200) : String(repErr);
      console.warn(`[Provider] Replicate error: ${msg} — falling through | intense_strength_applied: false, fallback_reason: replicate_error`);
    }
  }

  // ── INTENSE FALLBACK #2: FAL nano-banana/edit (proven 2026-06-12) ───────────
  // Fires when Replicate is disabled OR failed. Same model as Gemini but spreads
  // load across providers; intensity via prompt vocabulary (no strength field).
  if (options.mode === 'intense' && isFalIntenseEnabled() && options.model !== 'nano-banana-pro') {
    console.log('[Provider] Intense → FAL nano-banana/edit (prompt-driven intensity)');
    try {
      const nbResult = await generateWithFal(prompt, imageBase64, options);
      if (nbResult.imageBase64) {
        console.log('[Provider] FAL nano-banana SUCCESS (intense) | provider_used: fal_nano_banana, intense_strength_applied: via_prompt');
        return nbResult;
      }
      console.warn('[Provider] FAL nano-banana returned null — falling through to Gemini | provider_used: gemini_fallback, fallback_reason: fal_null_result');
    } catch (nbErr) {
      const msg = nbErr instanceof Error ? nbErr.message.substring(0, 200) : String(nbErr);
      console.warn(`[Provider] FAL nano-banana error: ${msg} — falling through to Gemini | provider_used: gemini_fallback, fallback_reason: fal_error`);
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

  // ── NB2 SAME-TIER FALLBACK (2026-06-12 — no-downgrade policy SATISFIED) ───
  // The premium tier now runs Nano Banana 2 (gemini-3.1-flash-image-preview).
  // Both fallback adapters are model-aware and route 'nano-banana-pro' to the
  // SAME-TIER endpoints: FAL fal-ai/nano-banana-2/edit and Replicate
  // google/nano-banana-2. A premium user never receives standard-tier output —
  // the hard-stop is no longer needed; the quota chain below applies.

  // ── Refinement stop: never fall through to generic FAL/Replicate ─────────
  // A failed Kontext + failed Gemini refinement must stop cleanly.
  // Generic providers (nano-banana/edit, Replicate) cannot guarantee:
  // refinement target preservation · identity lock · non-targeted stability.
  if (options.isRefinement) {
    console.warn('[Provider] ⛔ Refinement: stopping after Gemini failure — no generic fallback for targeted refine');
    return {
      provider:       'gemini',
      imageBase64:    null,
      error:          'Refinement failed — targeted fallback exhausted',
      fallbackReason: 'all_failed',
    };
  }

  // ── 2. Try FAL if enabled (non-refinement only) ───────────────────────────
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
