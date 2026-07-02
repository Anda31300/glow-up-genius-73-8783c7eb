// Replicate provider adapter — Gate 4 LIVE (google/nano-banana, intense specialist)
//
// PROVENANCE: ported 1:1 from the pre-v35.4 callNanoBananaImageGeneration in
// aiClient.ts (commit 90c7dbca~1) — the path that powered intense mode in
// production for months. Same model version, same polling.
//
// ⚠️ PROMPT REALITY ALIGNMENT (2026-07-02) — the pinned version schema
// (7ea00009…, verified against Replicate's published version schema) accepts
// ONLY: prompt, image_input, aspect_ratio, output_format. It does NOT accept
// negative_prompt, prompt_strength, or seed — Replicate silently ignored those
// extra fields in the historical payload (requests succeeded, fields inert).
// The pre-v35.4 "numeric intensity differentiator" was therefore a placebo.
// This adapter no longer sends unsupported fields; realism protection is
// embedded in the prompt via the shared REALISM_ARBITRATION_CONTRACT instead.
//
// PROVEN FACTS from the historical implementation (still true):
//   - image_input accepts a base64 DATA URI directly (array form) — no hosted
//     URL needed. Guard: 10MB payload max.
//   - prompt: full GlowRate prompt (~9000 chars) accepted in production.
//   - Prefer: wait → image often returned synchronously; polling as fallback.

import type { GenerationOptions, GenerationResult } from './types.ts';
import { REALISM_ARBITRATION_CONTRACT } from '../aiClient.ts';

const REPLICATE_PREDICTIONS_URL = 'https://api.replicate.com/v1/predictions';

// google/nano-banana — same version hash as pre-v35.4 production
const NANOBANANA_VERSION = '7ea0000951d8ec4b579c6f7e12533077a32bc60be3a8a70d171cd57eb2341ed4';
const REPLICATE_MODEL_ID = 'google/nano-banana (replicate)';

const CREATE_TIMEOUT_MS   = 90_000;
const POLL_TIMEOUT_MS     = 15_000;
const DOWNLOAD_TIMEOUT_MS = 30_000;
const MAX_POLL_ATTEMPTS   = 60;
const POLL_INTERVAL_MS    = 2_000;
const MAX_PAYLOAD_BYTES   = 10 * 1024 * 1024;

// ── Realism contract (Prompt Reality Alignment, 2026-07-02) ─────────────────
// google/nano-banana has no negative_prompt channel — the historical 60+ term
// negative list was silently dropped by Replicate. Realism protection is a
// short POSITIVE contract embedded in the prompt (the only channel the model
// reads). A1 (2026-07-02): unified on the shared REALISM_ARBITRATION_CONTRACT
// from aiClient.ts — same terminal block on every provider, no MIRROR drift.

// Extracts status + output URL from a Replicate prediction JSON string.
// Text-regex parsing (not JSON.parse) — historical approach that avoids
// circular-reference issues in Replicate's response envelope.
function extractUrlFromJsonText(jsonText: string): { status: string; url: string | null; id?: string } {
  let status = 'unknown';
  const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
  if (statusMatch) status = statusMatch[1];

  const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
  const id = idMatch ? idMatch[1] : undefined;

  let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
  if (outputMatch) return { status, url: outputMatch[1], id };

  outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
  if (outputMatch) return { status, url: outputMatch[1], id };

  outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
  if (outputMatch) return { status, url: outputMatch[1], id };

  return { status, url: null, id };
}

async function downloadAsDataUri(url: string): Promise<string> {
  const resp = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
  if (!resp.ok) throw new Error(`Failed to fetch generated image: ${resp.status}`);
  const bytes = new Uint8Array(await resp.arrayBuffer());
  // Chunked conversion — avoids stack overflow on large images
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunkSize, bytes.length)));
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

export async function generateWithReplicate(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {
  const replicateToken = Deno.env.get('REPLICATE_API_TOKEN');
  if (!replicateToken) {
    console.error('[replicateAdapter] REPLICATE_API_TOKEN not set');
    return { provider: 'replicate', imageBase64: null, error: 'REPLICATE_API_TOKEN not configured' };
  }

  // NB2 premium tier → google/nano-banana-2 (same tier — never a downgrade, 2026-06-12)
  if (options.model === 'nano-banana-pro') {
    return await generateWithReplicateNB2(prompt, imageBase64, options, replicateToken);
  }

  // Data URI — historical proven format (image_input array, ≤10MB)
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64
    : `data:image/jpeg;base64,${imageBase64}`;
  const payloadSizeEstimate = cleanBase64.length * 0.75;
  if (payloadSizeEstimate > MAX_PAYLOAD_BYTES) {
    return { provider: 'replicate', imageBase64: null, error: `Image payload ~${Math.round(payloadSizeEstimate / 1024 / 1024)}MB exceeds 10MB limit` };
  }

  // ⚠️ Prompt Reality Alignment (2026-07-02): the pinned version schema accepts
  // ONLY prompt, image_input, aspect_ratio, output_format. negative_prompt,
  // prompt_strength and seed were silently dropped by Replicate — no longer sent.
  // strengthRequested is computed for honest logging ONLY (mode mappings and
  // upstream intensity values untouched).
  const strengthRequested = Math.max(0.1, Math.min(0.95, options.strength ?? 0.62));
  const aspectRatio = options.aspectRatio && options.aspectRatio !== 'original'
    ? options.aspectRatio
    : 'match_input_image';

  // 🧭 A1 — terminal realism arbitration, embedded in the prompt (the only
  // channel this model consumes). Immediately before the terminal mandate.
  let finalPrompt = `${prompt}\n\n${REALISM_ARBITRATION_CONTRACT}`;

  // ⚡ R1 — Focus Mandate terminal echo (blueprint: "last instruction, max weight")
  if (options.terminalMandate) {
    finalPrompt = `${finalPrompt}\n\n${options.terminalMandate}`;
    const tmTech = /\[([A-Z]+)\]/.exec(options.terminalMandate)?.[1] ?? 'unknown';
    console.log(`[replicateAdapter] ⚡ terminal_mandate_appended=true provider=replicate_nano_banana techId=${tmTech} intensity=${options.mode ?? 'n/a'}`);
  }

  const input: Record<string, unknown> = {
    prompt:        finalPrompt,
    image_input:   [cleanBase64],
    aspect_ratio:  aspectRatio,
    output_format: 'png',
  };

  console.log(`[replicateAdapter] Calling nano-banana — prompt_strength_requested: ${strengthRequested.toFixed(2)}, prompt_strength_supported=false, negative_prompt_supported=false, seed_supported=false, realism_arbitration_appended=true provider=replicate_nano_banana, mode: ${options.mode}, prompt: ${finalPrompt.length} chars, payload: ~${Math.round(payloadSizeEstimate / 1024)}KB`);

  let createResponse: Response;
  try {
    createResponse = await fetch(REPLICATE_PREDICTIONS_URL, {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${replicateToken}`,
        'Content-Type':  'application/json',
        'Prefer':        'wait',
      },
      body:   JSON.stringify({ version: NANOBANANA_VERSION, input }),
      signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
    });
  } catch (fetchErr) {
    const msg = fetchErr instanceof Error ? fetchErr.message.substring(0, 200) : String(fetchErr);
    console.error(`[replicateAdapter] Network error: ${msg}`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate network error: ${msg}` };
  }

  if (!createResponse.ok) {
    const errText = await createResponse.text().catch(() => '');
    console.error(`[replicateAdapter] HTTP ${createResponse.status}: ${errText.substring(0, 300)}`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate HTTP ${createResponse.status}` };
  }

  const initialText = await createResponse.text();
  const initial = extractUrlFromJsonText(initialText);
  let { status: currentStatus, url: imageUrl } = initial;
  const predictionId = initial.id;

  console.log(`[replicateAdapter] Prediction: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

  // Polling fallback when Prefer: wait didn't complete
  let attempts = 0;
  while (!imageUrl && currentStatus !== 'succeeded' && currentStatus !== 'failed' && currentStatus !== 'canceled' && attempts < MAX_POLL_ATTEMPTS) {
    if (!predictionId) break;
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    attempts++;
    let pollResponse: Response;
    try {
      pollResponse = await fetch(`${REPLICATE_PREDICTIONS_URL}/${predictionId}`, {
        headers: { 'Authorization': `Bearer ${replicateToken}` },
        signal:  AbortSignal.timeout(POLL_TIMEOUT_MS),
      });
    } catch {
      console.warn(`[replicateAdapter] Poll ${attempts} network error — retrying`);
      continue;
    }
    if (!pollResponse.ok) {
      console.error(`[replicateAdapter] Polling failed: ${pollResponse.status}`);
      break;
    }
    const extracted = extractUrlFromJsonText(await pollResponse.text());
    currentStatus = extracted.status;
    imageUrl = extracted.url;
    if (attempts % 5 === 0 || imageUrl) {
      console.log(`[replicateAdapter] Poll ${attempts}: status=${currentStatus}, hasURL=${!!imageUrl}`);
    }
  }

  if (!imageUrl) {
    console.error(`[replicateAdapter] No image URL — final status: ${currentStatus} after ${attempts} polls`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate no output (status: ${currentStatus})` };
  }

  try {
    const dataUri = await downloadAsDataUri(imageUrl);
    console.log(`[replicateAdapter] SUCCESS — provider_used: replicate_nano_banana, prompt_strength_requested: ${strengthRequested.toFixed(2)}, prompt_strength_supported=false, realism_contract_embedded_in_prompt=true, output: ~${Math.round(dataUri.length / 1024)}KB`);
    return { provider: 'replicate', imageBase64: dataUri, modelUsed: REPLICATE_MODEL_ID };
  } catch (dlErr) {
    const msg = dlErr instanceof Error ? dlErr.message.substring(0, 200) : String(dlErr);
    console.error(`[replicateAdapter] Download failed: ${msg}`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate output download failed: ${msg}` };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// NB2 — google/nano-banana-2 (premium same-tier, 2026-06-12)
// Official model endpoint (no version hash). Confirmed schema: prompt,
// image_input[], aspect_ratio, resolution, output_format — NO prompt_strength,
// NO negative_prompt, NO seed → negatives folded into an AVOID prompt suffix
// (same mechanism as the Gemini path).
// ─────────────────────────────────────────────────────────────────────────────
const REPLICATE_NB2_URL      = 'https://api.replicate.com/v1/models/google/nano-banana-2/predictions';
const REPLICATE_NB2_MODEL_ID = 'google/nano-banana-2 (replicate)';

async function generateWithReplicateNB2(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions,
  replicateToken: string
): Promise<GenerationResult> {
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64
    : `data:image/jpeg;base64,${imageBase64}`;
  const payloadSizeEstimate = cleanBase64.length * 0.75;
  if (payloadSizeEstimate > MAX_PAYLOAD_BYTES) {
    return { provider: 'replicate', imageBase64: null, error: `Image payload ~${Math.round(payloadSizeEstimate / 1024 / 1024)}MB exceeds 10MB limit` };
  }

  // AVOID suffix — no native negative_prompt field on nano-banana-2
  let finalPrompt = prompt;
  const negSet = new Set<string>();
  const push = (s: string | null | undefined) => { if (s) { const lc = s.trim().toLowerCase(); if (lc) negSet.add(lc); } };
  (options.technicianNegativePrompts ?? []).forEach(push);
  (options.personaNegativeAnchors ?? []).forEach(push);
  if (negSet.size > 0) {
    finalPrompt = `${prompt}\n\n[AVOID — must NOT appear in the generated image]: ${Array.from(negSet).join(', ')}.`;
  }

  const input: Record<string, unknown> = {
    prompt:        finalPrompt,
    image_input:   [cleanBase64],
    aspect_ratio:  options.aspectRatio && options.aspectRatio !== 'original' ? options.aspectRatio : 'match_input_image',
    resolution:    '1K',
    output_format: 'png',
  };

  console.log(`[replicateAdapter:NB2] Calling nano-banana-2 — prompt: ${finalPrompt.length} chars, payload: ~${Math.round(payloadSizeEstimate / 1024)}KB`);

  let createResponse: Response;
  try {
    createResponse = await fetch(REPLICATE_NB2_URL, {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${replicateToken}`,
        'Content-Type':  'application/json',
        'Prefer':        'wait',
      },
      body:   JSON.stringify({ input }),
      signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
    });
  } catch (fetchErr) {
    const msg = fetchErr instanceof Error ? fetchErr.message.substring(0, 200) : String(fetchErr);
    console.error(`[replicateAdapter:NB2] Network error: ${msg}`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate NB2 network error: ${msg}` };
  }

  if (!createResponse.ok) {
    const errText = await createResponse.text().catch(() => '');
    console.error(`[replicateAdapter:NB2] HTTP ${createResponse.status}: ${errText.substring(0, 300)}`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate NB2 HTTP ${createResponse.status}` };
  }

  const initial = extractUrlFromJsonText(await createResponse.text());
  let { status: currentStatus, url: imageUrl } = initial;
  const predictionId = initial.id;

  let attempts = 0;
  while (!imageUrl && currentStatus !== 'succeeded' && currentStatus !== 'failed' && currentStatus !== 'canceled' && attempts < MAX_POLL_ATTEMPTS) {
    if (!predictionId) break;
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    attempts++;
    let pollResponse: Response;
    try {
      pollResponse = await fetch(`${REPLICATE_PREDICTIONS_URL}/${predictionId}`, {
        headers: { 'Authorization': `Bearer ${replicateToken}` },
        signal:  AbortSignal.timeout(POLL_TIMEOUT_MS),
      });
    } catch { continue; }
    if (!pollResponse.ok) break;
    const extracted = extractUrlFromJsonText(await pollResponse.text());
    currentStatus = extracted.status;
    imageUrl = extracted.url;
  }

  if (!imageUrl) {
    console.error(`[replicateAdapter:NB2] No output — final status: ${currentStatus} after ${attempts} polls`);
    return { provider: 'replicate', imageBase64: null, error: `Replicate NB2 no output (status: ${currentStatus})` };
  }

  try {
    const dataUri = await downloadAsDataUri(imageUrl);
    console.log(`[replicateAdapter:NB2] SUCCESS — provider_used: replicate_nano_banana_2, output: ~${Math.round(dataUri.length / 1024)}KB`);
    return { provider: 'replicate', imageBase64: dataUri, modelUsed: REPLICATE_NB2_MODEL_ID };
  } catch (dlErr) {
    const msg = dlErr instanceof Error ? dlErr.message.substring(0, 200) : String(dlErr);
    return { provider: 'replicate', imageBase64: null, error: `Replicate NB2 download failed: ${msg}` };
  }
}
