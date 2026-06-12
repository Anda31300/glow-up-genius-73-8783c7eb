// Replicate provider adapter — Gate 1 SKELETON ONLY
// Gate 4 required before any live Replicate call.
// ENABLE_REPLICATE_FALLBACK must be "true" in Supabase secrets before this activates.
//
// Gate 0b schema findings (black-forest-labs/flux-kontext-pro):
//   Auth:        Authorization: Bearer ${REPLICATE_API_TOKEN}
//   Endpoint:    POST https://api.replicate.com/v1/predictions
//   Sync header: Prefer: wait  (waits up to 60s; returns prediction in `starting` if exceeded)
//   Input:       { version, input: { image, prompt, ... } }
//   image field: HTTP URL only for images > 256KB (base64 data URL only works ≤ 256KB)
//   Output:      async status polling → GET /v1/predictions/{id} → output[0] = hosted URL
//   Rate limits: 600 create/min, 3000 GET/min
//   Unknowns:    prompt length limit, cost per image, exact error shape
//
// CRITICAL CONSTRAINT (Gate 4):
//   The `workingImage` in enhance-image is a base64 string.
//   Portrait photos are typically 300KB–5MB as base64 — ABOVE the 256KB data URL limit.
//   The adapter MUST upload the image to a hosted URL before calling Replicate.
//   Preferred strategy: upload to Supabase Storage (already authenticated), get public URL.
//   This adds one async upload step before the Replicate prediction call.
//   Gate 4 must implement this upload step explicitly.

import type { GenerationOptions, GenerationResult } from './types.ts';

const REPLICATE_PREDICTIONS_URL = 'https://api.replicate.com/v1/predictions';

// Model version — to be confirmed at Gate 4 (version IDs change with model updates)
const REPLICATE_MODEL_VERSION = 'black-forest-labs/flux-kontext-pro:0f1178f5a27e9aa2d2d39c8a43c110f7fa7cbf64062ff04a04cd40899e546065';

// Prefer: wait timeout is 60s on Replicate's side.
// If prediction enters `starting` state, we poll up to MAX_POLL_ATTEMPTS.
const PREFER_WAIT_TIMEOUT_S = 55;
const MAX_POLL_ATTEMPTS       = 6;
const POLL_INTERVAL_MS        = 5_000;

// Gate 4: implement this function.
// Gate 1: returns disabled stub immediately.
//
// 🛡️ GATE 4 MANDATORY — AVOID equivalence (same as falAdapter.ts Gate 3b):
// MIRROR of aiClient.ts:2625-2642 — keep in sync.
// technicianNegativePrompts + personaNegativeAnchors are NOT inside variantPrompt;
// the Gemini path merges them as an inline "[AVOID — must NOT appear...]" suffix
// inside callGeminiImageGeneration. Replicate MUST replicate the same 2-source
// dedup merge before sending the prompt (FLUX has a native negative_prompt field —
// if used instead of the suffix, it must receive the SAME deduped list, no less).
export async function generateWithReplicate(
  prompt: string,
  imageBase64: string,
  _options: GenerationOptions
): Promise<GenerationResult> {
  // Gate 1: unreachable in production (generationProvider.ts checks flag).
  const replicateToken = Deno.env.get('REPLICATE_API_TOKEN');
  if (!replicateToken) {
    console.error('[replicateAdapter] REPLICATE_API_TOKEN not set');
    return { provider: 'replicate', imageBase64: null, error: 'REPLICATE_API_TOKEN not configured' };
  }

  // Silence unused variable warning in Gate 1 skeleton
  void imageBase64;

  // TODO Gate 4 — implement:
  //
  // STEP 1: Upload imageBase64 to Supabase Storage to get a hosted URL.
  //   Large portrait photos exceed the 256KB limit for Replicate data URLs.
  //   const imageUrl = await uploadToSupabaseForReplicate(imageBase64, supabase);
  //
  // STEP 2: Create prediction with Prefer: wait for sync response.
  //   const body = {
  //     version: REPLICATE_MODEL_VERSION,
  //     input: {
  //       image:  imageUrl,    // hosted URL — NOT base64 for large images
  //       prompt,              // GlowRate prompt — passed AS-IS, never modified
  //     },
  //   };
  //   const response = await fetch(REPLICATE_PREDICTIONS_URL, {
  //     method:  'POST',
  //     headers: {
  //       'Content-Type':  'application/json',
  //       'Authorization': `Bearer ${replicateToken}`,
  //       'Prefer':        `wait=${PREFER_WAIT_TIMEOUT_S}`,
  //     },
  //     body: JSON.stringify(body),
  //   });
  //
  // STEP 3: Handle sync response or poll if status === 'starting'.
  //   const prediction = await response.json();
  //   if (prediction.status === 'succeeded') {
  //     const outputUrl: string = prediction.output?.[0];
  //     // Download outputUrl → convert to base64 data URI for scoring
  //     const imageBytes = ...;
  //     return { provider: 'replicate', imageBase64: `data:image/png;base64,${btoa(...)}`, modelUsed: REPLICATE_MODEL_VERSION };
  //   }
  //   if (prediction.status === 'starting' || prediction.status === 'processing') {
  //     return await pollReplicatePrediction(prediction.id, replicateToken);
  //   }
  //   return { provider: 'replicate', imageBase64: null, error: `Unexpected status: ${prediction.status}` };

  console.warn('[replicateAdapter] Gate 1 stub — Replicate not yet enabled (Gate 4 required)');
  return { provider: 'replicate', imageBase64: null, error: 'Replicate adapter not yet enabled (Gate 4)' };
}

// Polls a Replicate prediction until succeeded/failed or MAX_POLL_ATTEMPTS reached.
// Gate 4: implement this.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function pollReplicatePrediction(
  _predictionId: string,
  _token: string
): Promise<GenerationResult> {
  // TODO Gate 4 — implement polling loop
  return { provider: 'replicate', imageBase64: null, error: 'Polling not yet implemented (Gate 4)' };
}
