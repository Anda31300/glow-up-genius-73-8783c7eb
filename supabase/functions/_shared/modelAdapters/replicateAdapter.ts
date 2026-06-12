// Replicate provider adapter — Gate 4 LIVE (google/nano-banana, intense specialist)
//
// PROVENANCE: ported 1:1 from the pre-v35.4 callNanoBananaImageGeneration in
// aiClient.ts (commit 90c7dbca~1) — the path that powered intense mode in
// production for months. Same model version, same payload shape, same polling.
//
// PROVEN FACTS from the historical implementation:
//   - image_input accepts a base64 DATA URI directly (array form) — no hosted
//     URL needed. Guard: 10MB payload max.
//   - prompt: full GlowRate prompt (~9000 chars) accepted in production.
//   - prompt_strength: REAL numeric intensity param (0-1) — the original
//     intense-vs-balanced differentiator lost in v35.4.
//   - negative_prompt: native field (full anti-morphing/anti-CGI list below).
//   - Prefer: wait → image often returned synchronously; polling as fallback.

import type { GenerationOptions, GenerationResult } from './types.ts';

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

// ── Historical base negative prompt (pre-v35.4 parity) ───────────────────────
// Copied from aiClient.ts 90c7dbca~1 lines 1782-1801 + human-category shields.
const BASE_NEGATIVE_PROMPTS = [
  // Anti-darkening
  'dark filter', 'darkened image', 'dimmed photo', 'muddy shadows',
  'over-darkened', 'heavy vignette', 'excessive shadow', 'black crush',
  'underexposed look', 'moody dark filter', 'cinematic dark grade',
  // Skin tone protection
  'lightened skin', 'whitewashed', 'darkened skin', 'changed ethnicity',
  'altered complexion', 'skin tone modification', 'colorism', 'ethnic feature changes',
  // Quality
  'blurry', 'low quality', 'pixelated', 'distorted', 'artifacts',
  // Anti-CGI / organic realism
  'CGI render', '3D render look', 'computer generated appearance',
  'plastic skin', 'wax figure look', 'doll-like appearance',
  'AI filter aesthetic', 'instagram filter look', 'beauty app processed',
  'over-smoothed skin', 'destroyed skin texture', 'airbrushed face',
  'synthetic lighting', 'fake bokeh', 'artificial depth blur',
  'HDR tonemapping artifacts', 'excessive clarity filter',
  'frequency separation artifacts', 'skin blur layer',
  'unnatural specular highlights', 'fake subsurface scattering',
  'orange skin tone shift', 'oversaturated colors', 'vibrance filter abuse',
  // Biometric identity shield (anti-morphing — human portraits)
  'phenotype alteration', 'cranial distortion', 'facial feature refinement',
  'nose job', 'rhinoplasty look', 'cosmetic surgery appearance',
  'jaw reshaping', 'chin implant look', 'cheekbone enhancement',
  'facial slimming', 'face elongation', 'skull shape change',
  'porcelain doll face', 'uncanny valley', 'mannequin face',
  'removed moles', 'removed freckles', 'removed birthmarks',
  'changed eye spacing', 'altered eye shape', 'different eye color',
  'westernized features', 'ethnic feature alteration', 'race change',
  // Anti-hair-hallucination
  'hair added where none exists', 'wig appearance', 'hairline extension',
  // Anti-light/clothing hallucination
  'halo', 'divine light', 'light orb', 'lens flare',
  'clothes change', 'white shirt', 'different outfit', 'wardrobe change',
  'gray skin', 'grey skin', 'desaturated skin',
];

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

  // negative_prompt: historical base list + mode-specific + AVOID merge
  // (technicianNegativePrompts + personaNegativeAnchors — same 2-source dedup
  // as falAdapter / aiClient Gemini suffix, but via Replicate's NATIVE field)
  const negSet = new Set<string>(BASE_NEGATIVE_PROMPTS.map(s => s.toLowerCase()));
  const negList = [...BASE_NEGATIVE_PROMPTS];
  const pushNeg = (s: string | null | undefined) => {
    if (!s) return;
    const lc = s.trim().toLowerCase();
    if (lc && !negSet.has(lc)) { negSet.add(lc); negList.push(s.trim()); }
  };
  if (options.mode === 'intense') {
    ['subtle', 'minimal', 'imperceptible', 'weak changes'].forEach(pushNeg);
  } else if (options.mode === 'subtle') {
    ['dramatic', 'obvious', 'artificial', 'over-processed', 'extreme changes'].forEach(pushNeg);
  }
  (options.technicianNegativePrompts ?? []).forEach(pushNeg);
  (options.personaNegativeAnchors ?? []).forEach(pushNeg);

  // prompt_strength — THE real numeric intensity param (pre-v35.4 parity)
  const strength = Math.max(0.1, Math.min(0.95, options.strength ?? 0.62));
  const seed = options.seed ?? Math.floor(Math.random() * 2147483647);
  const aspectRatio = options.aspectRatio && options.aspectRatio !== 'original'
    ? options.aspectRatio
    : 'match_input_image';

  const input: Record<string, unknown> = {
    prompt,
    image_input:     [cleanBase64],
    aspect_ratio:    aspectRatio,
    output_format:   'png',
    prompt_strength: strength,
    seed,
    negative_prompt: negList.join(', '),
  };

  console.log(`[replicateAdapter] Calling nano-banana — prompt_strength: ${strength.toFixed(2)}, mode: ${options.mode}, prompt: ${prompt.length} chars, negatives: ${negList.length}, payload: ~${Math.round(payloadSizeEstimate / 1024)}KB`);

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
    console.log(`[replicateAdapter] SUCCESS — provider_used: replicate_nano_banana, intense_strength_applied: true, prompt_strength: ${strength.toFixed(2)}, output: ~${Math.round(dataUri.length / 1024)}KB`);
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
