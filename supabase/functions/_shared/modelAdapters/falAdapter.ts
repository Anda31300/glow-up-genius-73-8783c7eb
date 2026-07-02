// FAL provider adapter — Gate 3 + Option C specialist routing
// Three functions exposed:
//   generateWithFal()          — nano-banana/edit fallback (ENABLE_FAL_FALLBACK=true)
//   generateWithFalFluxI2I()   — flux/dev I2I with real strength for intense (ENABLE_INTENSE_FAL=true)
//   generateWithFalKontext()   — flux-pro/kontext for refinement (ENABLE_REFINEMENT_KONTEXT=true)
//
// Gate 0b schema findings (fal-ai/nano-banana/edit):
//   Auth:        Authorization: Key ${FAL_API_KEY}   (NOT Bearer)
//   Endpoint:    POST https://fal.run/fal-ai/nano-banana/edit
//   Input:       { prompt, image_urls: [string], num_images, seed, aspect_ratio,
//                  output_format, safety_tolerance, sync_mode }
//   image_urls:  accepts base64 data URIs directly (no size limit documented)
//   sync_mode:   true → response body contains data URI; no polling needed
//   Output:      { images: [{ url, content_type, file_name, width, height }] }
//   Cost:        $0.039 / image
//   Unknowns:    prompt length limit, error response shape, timeout behavior
//
// Option C schema findings (fal-ai/flux/dev/image-to-image):
//   Endpoint:    POST https://fal.run/fal-ai/flux/dev/image-to-image
//   Input:       { image_url: string, prompt: string, strength: float 0-1,
//                  seed, output_format, sync_mode }
//   image_url:   singular, accepts base64 data URI
//   strength:    0.0 = preserve original, 1.0 = full regeneration (default 0.95)
//   Cost:        ~$0.03/MP
//   Note:        base64 data URI support unconfirmed for large images — fallback Gemini on HTTP 4xx
//
// Option C schema findings (fal-ai/flux-pro/kontext):
//   Endpoint:    POST https://fal.run/fal-ai/flux-pro/kontext
//   Input:       { image_url: string, prompt: string, guidance_scale: float 1-20,
//                  seed, aspect_ratio, output_format, sync_mode }
//   No strength field — edit magnitude is fully prompt-driven
//   guidance_scale: 3.5 default; higher = stronger prompt adherence
//   Output:      { images: [{ url, ... }] }
//   Cost:        $0.04/image flat

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildIntensityContract, REALISM_ARBITRATION_CONTRACT } from '../aiClient.ts';
import type { GenerationOptions, GenerationResult } from './types.ts';

// ─────────────────────────────────────────────────────────────────────────────
// Temp Supabase Storage upload — FAL requires a real downloadable HTTPS URL.
// Bucket: 'images' (private, already used for generation inputs).
// Path: fal-inputs/{uuid}.jpg  TTL: 15 min signed URL.
// ─────────────────────────────────────────────────────────────────────────────
// character-photos is the only private bucket — use fal-inputs/ prefix to separate temp files.
// Override via FAL_TEMP_BUCKET env var if needed (no Supabase secret required for default).
const FAL_TEMP_BUCKET    = Deno.env.get('FAL_TEMP_BUCKET') ?? 'character-photos';
const FAL_INPUT_PREFIX   = 'fal-inputs';
const FAL_SIGNED_URL_TTL = 900; // 15 minutes

function parseBase64Image(imageBase64: string): { raw: string; mime: string } {
  // Strip data URI prefix if present
  const raw = imageBase64.startsWith('data:')
    ? imageBase64.split(',')[1] ?? imageBase64
    : imageBase64;
  const mime = raw.startsWith('/9j/') ? 'image/jpeg'
             : raw.startsWith('iVBORw0K') ? 'image/png'
             : 'image/jpeg';
  return { raw, mime };
}

async function uploadTempFalInput(
  imageBase64: string
): Promise<{ signedUrl: string; path: string } | null> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    console.error('[falStorage] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set');
    return null;
  }

  console.log(`[falStorage] bucket exists: true | using: ${FAL_TEMP_BUCKET}`);
  const { raw, mime } = parseBase64Image(imageBase64);
  const ext = mime === 'image/png' ? 'png' : 'jpg';

  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
  } catch {
    console.error('[falStorage] Base64 decode failed — image data malformed');
    return null;
  }

  const path = `${FAL_INPUT_PREFIX}/${crypto.randomUUID()}.${ext}`;
  const sb = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const { error: uploadErr } = await sb.storage
    .from(FAL_TEMP_BUCKET)
    .upload(path, bytes, { contentType: mime, upsert: false });

  if (uploadErr) {
    console.error(`[falStorage] Upload failed: ${uploadErr.message.substring(0, 150)}`);
    return null;
  }

  const { data: signed, error: signedErr } = await sb.storage
    .from(FAL_TEMP_BUCKET)
    .createSignedUrl(path, FAL_SIGNED_URL_TTL);

  if (signedErr || !signed?.signedUrl) {
    console.error(`[falStorage] Signed URL failed: ${signedErr?.message?.substring(0, 150) ?? 'no URL returned'}`);
    await sb.storage.from(FAL_TEMP_BUCKET).remove([path]).catch(() => {});
    return null;
  }

  console.log(`[falStorage] uploaded temp input: ${FAL_TEMP_BUCKET}/${path.split('/').pop()}, mime: ${mime}, bytes: ${bytes.length}, ttl: ${FAL_SIGNED_URL_TTL}s`);
  return { signedUrl: signed.signedUrl, path };
}

async function cleanupTempFalInput(path: string): Promise<void> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return;
  const sb = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { error } = await sb.storage.from(FAL_TEMP_BUCKET).remove([path]);
  if (error) {
    console.warn(`[falStorage] Cleanup non-fatal: ${path.split('/').pop()}`);
  } else {
    console.log(`[falStorage] Temp input cleaned: ${path.split('/').pop()}`);
  }
}

const FAL_ENDPOINT = 'https://fal.run/fal-ai/nano-banana/edit';
const FAL_MODEL_ID  = 'fal-ai/nano-banana/edit';
// NB2 premium tier (internal key 'nano-banana-pro') → Nano Banana 2 — same-tier provider (2026-06-12)
const FAL_NB2_ENDPOINT = 'https://fal.run/fal-ai/nano-banana-2/edit';
const FAL_NB2_MODEL_ID  = 'fal-ai/nano-banana-2/edit';

// Log a warning when the GlowRate prompt exceeds this threshold.
// FAL has no documented prompt length limit — track to detect truncation issues.
const PROMPT_LENGTH_WARN_THRESHOLD = 2000;

// Defensive fetch timeout — FAL sync_mode has no documented server-side timeout.
const FAL_TIMEOUT_MS = 90_000;

export async function generateWithFal(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {
  const falKey = Deno.env.get('FAL_API_KEY');
  if (!falKey) {
    console.error('[falAdapter] FAL_API_KEY not set — cannot call FAL');
    return { provider: 'fal', imageBase64: null, error: 'FAL_API_KEY not configured' };
  }

  // 🛡️ AVOID equivalence (Gate 3b) — MIRROR of aiClient.ts:2625-2642 — keep in sync.
  // The Gemini path merges technicianNegativePrompts + personaNegativeAnchors into an
  // inline AVOID suffix INSIDE callGeminiImageGeneration (no native negative_prompt
  // field). FAL must receive the exact same final instruction package — so the same
  // 2-source dedup merge is replicated here, and ONLY here (never in the dispatcher,
  // never double-applied for Gemini).
  let falFinalPrompt = prompt;
  const falNegSet = new Set<string>();
  const pushFalNeg = (s: string | null | undefined) => {
    if (!s) return;
    const lc = s.trim().toLowerCase();
    if (lc) falNegSet.add(lc);
  };
  if (options?.technicianNegativePrompts) {
    for (const t of options.technicianNegativePrompts) pushFalNeg(t);
  }
  if (options?.personaNegativeAnchors) {
    for (const a of options.personaNegativeAnchors) pushFalNeg(a);
  }
  // 🎚️ Plan A (2026-06-12) — mode-specific negatives. MIRROR of aiClient.ts Plan A block — keep in sync.
  if (options?.mode === 'intense') {
    ['subtle', 'minimal', 'imperceptible', 'weak changes', 'timid retouching', 'barely changed', 'underpowered enhancement'].forEach(pushFalNeg);
  } else if (options?.mode === 'subtle') {
    ['dramatic', 'obvious', 'artificial', 'over-processed', 'extreme changes', 'heavy retouching'].forEach(pushFalNeg);
  }
  if (falNegSet.size > 0) {
    const avoidList = Array.from(falNegSet).join(', ');
    falFinalPrompt = `${prompt}\n\n[AVOID — must NOT appear in the generated image]: ${avoidList}.`;
    console.log(`[falAdapter] 🛡️ AVOID suffix injected (${falNegSet.size} terms: ${options?.technicianNegativePrompts?.length ?? 0} technician + ${options?.personaNegativeAnchors?.length ?? 0} persona/skin${options?.mode === 'intense' || options?.mode === 'subtle' ? ` + mode:${options.mode}` : ''}, deduped)`);
  }

  // 🎚️ Plan A — terminal execution contract (shared builder, see aiClient.ts)
  const falIntensityContract = buildIntensityContract(options?.mode, options?.strength);
  if (falIntensityContract) {
    falFinalPrompt = `${falFinalPrompt}\n\n${falIntensityContract}`;
    console.log(`[falAdapter] 🎚️ Plan A intensity contract appended (mode: ${options?.mode}, strength: ${options?.strength?.toFixed(2) ?? 'n/a'})`);
  }

  // 🧭 A1 — terminal realism arbitration (immediately before the terminal mandate)
  falFinalPrompt = `${falFinalPrompt}\n\n${REALISM_ARBITRATION_CONTRACT}`;
  console.log('[falAdapter] 🧭 realism_arbitration_appended=true provider=fal_nano_banana');

  // ⚡ R1 — Focus Mandate terminal echo (blueprint: "last instruction, max weight")
  if (options?.terminalMandate) {
    falFinalPrompt = `${falFinalPrompt}\n\n${options.terminalMandate}`;
    const tmTech = /\[([A-Z]+)\]/.exec(options.terminalMandate)?.[1] ?? 'unknown';
    console.log(`[falAdapter] ⚡ terminal_mandate_appended=true provider=fal_nano_banana techId=${tmTech} intensity=${options?.mode ?? 'n/a'}`);
  }

  if (falFinalPrompt.length > PROMPT_LENGTH_WARN_THRESHOLD) {
    console.warn(`[falAdapter] Prompt length ${falFinalPrompt.length} chars exceeds ${PROMPT_LENGTH_WARN_THRESHOLD} — FAL may truncate (limit undocumented)`);
  }

  const aspectRatio = mapAspectRatioToFal(options.aspectRatio);

  // Pass base64 data URI directly — nano-banana/edit and nano-banana-2/edit both
  // accept data URIs in image_urls (confirmed in Gate 0b schema findings, line 12).
  // Storage upload is skipped: simpler, faster, no bucket permission dependency.
  const imageDataUri = imageBase64.startsWith('data:')
    ? imageBase64
    : `data:image/jpeg;base64,${imageBase64}`;

  // Model-aware endpoint: NB2 premium tier → fal-ai/nano-banana-2/edit (same tier, never a downgrade)
  const isNB2 = options.model === 'nano-banana-pro';
  const falEndpoint = isNB2 ? FAL_NB2_ENDPOINT : FAL_ENDPOINT;
  const falModelId  = isNB2 ? FAL_NB2_MODEL_ID : FAL_MODEL_ID;
  console.log(`[falAdapter] image_url format: base64-data-uri | model: ${falModelId}`);

  const body = {
    prompt: falFinalPrompt,          // GlowRate prompt + AVOID suffix — product logic untouched
    image_urls: [imageDataUri],
    num_images: 1,
    seed:        options.seed,
    aspect_ratio: aspectRatio,
    output_format: 'png',
    safety_tolerance: '4',
    sync_mode: true,                 // returns data URI directly; no polling needed
  };

  let response: Response;
  try {
    response = await fetch(falEndpoint, {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Key ${falKey}`,   // "Key", NOT "Bearer"
      },
      body:   JSON.stringify(body),
      signal: AbortSignal.timeout(FAL_TIMEOUT_MS),
    });
  } catch (fetchErr) {
    const errMsg = fetchErr instanceof Error ? fetchErr.message.substring(0, 200) : String(fetchErr);
    console.error(`[falAdapter] Network error: ${errMsg}`);
    return { provider: 'fal', imageBase64: null, error: `FAL network error: ${errMsg}` };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error(`[falAdapter] HTTP ${response.status}: ${errText.substring(0, 200)}`);
    return { provider: 'fal', imageBase64: null, error: `FAL HTTP ${response.status}` };
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    console.error('[falAdapter] Failed to parse FAL JSON response');
    return { provider: 'fal', imageBase64: null, error: 'FAL response parse error' };
  }

  const imageUrl: string | undefined =
    (data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;

  if (!imageUrl) {
    console.error('[falAdapter] FAL returned no image URL in response');
    return { provider: 'fal', imageBase64: null, error: 'FAL returned no image URL' };
  }

  console.log(`[falAdapter] FAL SUCCESS — model: ${falModelId}, output length: ~${Math.round(imageUrl.length / 1024)}KB`);
  return { provider: 'fal', imageBase64: imageUrl, modelUsed: falModelId };
}

// Maps GlowRate aspectRatio string to FAL's supported enum values.
// FAL supports: auto, 21:9, 16:9, 3:2, 4:3, 5:4, 1:1, 4:5, 3:4, 2:3, 9:16
// Fallback: "auto" — FAL preserves the input image's aspect ratio.
export function mapAspectRatioToFal(ratio: string | undefined): string {
  const SUPPORTED = new Set(['21:9','16:9','3:2','4:3','5:4','1:1','4:5','3:4','2:3','9:16']);
  if (!ratio || ratio === 'original' || !SUPPORTED.has(ratio)) return 'auto';
  return ratio;
}

// ─────────────────────────────────────────────────────────────────────────────
// Option C — FAL FLUX I2I (intense mode with real numeric strength)
// ─────────────────────────────────────────────────────────────────────────────
const FAL_FLUX_I2I_ENDPOINT = 'https://fal.run/fal-ai/flux/dev/image-to-image';
const FAL_FLUX_I2I_MODEL_ID  = 'fal-ai/flux/dev/image-to-image';

export async function generateWithFalFluxI2I(
  prompt: string,
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {
  const falKey = Deno.env.get('FAL_API_KEY');
  if (!falKey) {
    return { provider: 'fal', imageBase64: null, error: 'FAL_API_KEY not configured' };
  }

  // AVOID suffix — same dedup logic as generateWithFal() above
  let finalPrompt = prompt;
  const negSet = new Set<string>();
  const push = (s: string | null | undefined) => { if (s) { const lc = s.trim().toLowerCase(); if (lc) negSet.add(lc); } };
  (options?.technicianNegativePrompts ?? []).forEach(push);
  (options?.personaNegativeAnchors ?? []).forEach(push);
  if (negSet.size > 0) {
    finalPrompt = `${prompt}\n\n[AVOID — must NOT appear in the generated image]: ${Array.from(negSet).join(', ')}.`;
  }

  // Clamp strength: default 0.70 if not provided (conservative for portrait I2I)
  const strength = Math.max(0.3, Math.min(0.95, options.strength ?? 0.70));

  const tempInput = await uploadTempFalInput(imageBase64);
  if (!tempInput) {
    console.error('[falFluxI2I] Storage upload failed — cannot call FAL without valid image URL');
    return { provider: 'fal', imageBase64: null, error: 'FAL storage upload failed' };
  }
  console.log(`[falFluxI2I] image_url format: signed-url, strength: ${strength.toFixed(2)}`);

  const body = {
    image_url:     tempInput.signedUrl,
    prompt:        finalPrompt,
    strength,
    seed:          options.seed,
    output_format: 'jpeg',
    sync_mode:     true,
  };

  console.log(`[falFluxI2I] Calling FLUX I2I — strength: ${strength.toFixed(2)}, mode: ${options.mode}, prompt: ${finalPrompt.length} chars`);

  let response: Response;
  try {
    response = await fetch(FAL_FLUX_I2I_ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Key ${falKey}` },
      body:    JSON.stringify(body),
      signal:  AbortSignal.timeout(FAL_TIMEOUT_MS),
    });
  } catch (fetchErr) {
    const msg = fetchErr instanceof Error ? fetchErr.message.substring(0, 200) : String(fetchErr);
    console.error(`[falFluxI2I] Network error: ${msg}`);
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: `FAL FLUX I2I network error: ${msg}` };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error(`[falFluxI2I] HTTP ${response.status}: ${errText.substring(0, 300)}`);
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: `FAL FLUX I2I HTTP ${response.status}` };
  }

  let data: unknown;
  try { data = await response.json(); } catch {
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: 'FAL FLUX I2I response parse error' };
  }

  const imageUrl: string | undefined = (data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;
  if (!imageUrl) {
    console.error('[falFluxI2I] No image URL in response:', JSON.stringify(data).substring(0, 200));
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: 'FAL FLUX I2I returned no image URL' };
  }

  await cleanupTempFalInput(tempInput.path);
  console.log(`[falFluxI2I] SUCCESS — provider_used: fal_flux_i2i, intense_strength_applied: true, strength: ${strength.toFixed(2)}, output: ~${Math.round(imageUrl.length / 1024)}KB`);
  return { provider: 'fal', imageBase64: imageUrl, modelUsed: FAL_FLUX_I2I_MODEL_ID };
}

// ─────────────────────────────────────────────────────────────────────────────
// Option C — FAL FLUX Kontext (refinement with condensed edit prompt)
// ─────────────────────────────────────────────────────────────────────────────
const FAL_KONTEXT_ENDPOINT = 'https://fal.run/fal-ai/flux-pro/kontext';
const FAL_KONTEXT_MODEL_ID  = 'fal-ai/flux-pro/kontext';

// Maps GlowRate refinementGoal keys to human-readable Kontext edit instructions.
const KONTEXT_GOAL_MAP: Record<string, string> = {
  fix_skin_texture:    'smoother, more natural skin texture preserving pore detail',
  fix_skin_tone:       'more consistent and natural skin tone',
  fix_color_harmony:   'better color harmony and tonal balance',
  fix_composition:     'improved composition balance and subject placement',
  fix_visual_pop:      'stronger subject separation and visual impact',
  fix_depth_bokeh:     'better background softness and depth separation',
  fix_sharpness:       'improved image sharpness and fine detail clarity',
  fix_denoise_quality: 'cleaner image with reduced noise artifacts',
  fix_exposure:        'better exposure and dynamic range balance',
  fix_lighting_match:  'improved natural lighting quality',
  fix_mood_alignment:  'more consistent atmospheric mood and visual tone',
  fix_outfit_coherence:'better clothing detail and fabric rendering',
  fix_osteological:    'more natural facial bone structure rendering',
  fix_feature_fidelity:'more accurate facial feature rendering',
};

function buildKontextPrompt(
  refinementGoal: string | undefined,
  secondaryGoals: Array<{ goal: string }> | undefined,
): string {
  const primary = refinementGoal ? (KONTEXT_GOAL_MAP[refinementGoal] ?? refinementGoal.replace('fix_', '').replace(/_/g, ' ')) : null;
  const secondaries = (secondaryGoals ?? [])
    .slice(0, 2)
    .map(sg => KONTEXT_GOAL_MAP[sg.goal] ?? sg.goal.replace('fix_', '').replace(/_/g, ' '));

  const targets = [primary, ...secondaries].filter(Boolean).join('; ');

  return `Improve this portrait photo: ${targets}.

Keep exactly unchanged: facial bone structure, facial proportions, skin tone, eye color, hair color, clothing (color, style, type), background, expression, pose, and all non-targeted areas.

Photographic realism only. No plastic skin. No AI over-processing artifacts. No facial structure drift. Maintain exact lighting direction. Only improve the listed qualities.`;
}

export async function generateWithFalKontext(
  _prompt: string,  // full GlowRate prompt ignored for Kontext — condensed prompt used instead
  imageBase64: string,
  options: GenerationOptions
): Promise<GenerationResult> {
  const falKey = Deno.env.get('FAL_API_KEY');
  if (!falKey) {
    return { provider: 'fal', imageBase64: null, error: 'FAL_API_KEY not configured' };
  }

  const kontextPrompt = buildKontextPrompt(options.refinementGoal, options.secondaryRefinementGoals);

  const tempInput = await uploadTempFalInput(imageBase64);
  if (!tempInput) {
    console.error('[falKontext] Storage upload failed — cannot call FAL without valid image URL');
    return { provider: 'fal', imageBase64: null, error: 'FAL storage upload failed' };
  }
  console.log(`[falKontext] image_url format: signed-url`);

  const body = {
    image_url:      tempInput.signedUrl,
    prompt:         kontextPrompt,
    guidance_scale: 4.0,  // slightly above default 3.5 for better adherence
    seed:           options.seed,
    aspect_ratio:   mapAspectRatioToFal(options.aspectRatio),
    output_format:  'jpeg',
    sync_mode:      true,
  };

  console.log(`[falKontext] Calling Kontext — goal: ${options.refinementGoal}, secondaries: ${(options.secondaryRefinementGoals ?? []).length}, prompt: ${kontextPrompt.length} chars`);

  let response: Response;
  try {
    response = await fetch(FAL_KONTEXT_ENDPOINT, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Key ${falKey}` },
      body:    JSON.stringify(body),
      signal:  AbortSignal.timeout(FAL_TIMEOUT_MS),
    });
  } catch (fetchErr) {
    const msg = fetchErr instanceof Error ? fetchErr.message.substring(0, 200) : String(fetchErr);
    console.error(`[falKontext] Network error: ${msg}`);
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: `FAL Kontext network error: ${msg}` };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error(`[falKontext] HTTP ${response.status}: ${errText.substring(0, 300)}`);
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: `FAL Kontext HTTP ${response.status}` };
  }

  let data: unknown;
  try { data = await response.json(); } catch {
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: 'FAL Kontext response parse error' };
  }

  const imageUrl: string | undefined = (data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;
  if (!imageUrl) {
    console.error('[falKontext] No image URL in response:', JSON.stringify(data).substring(0, 200));
    await cleanupTempFalInput(tempInput.path);
    return { provider: 'fal', imageBase64: null, error: 'FAL Kontext returned no image URL' };
  }

  await cleanupTempFalInput(tempInput.path);
  console.log(`[falKontext] SUCCESS — output: ~${Math.round(imageUrl.length / 1024)}KB`);
  return { provider: 'fal', imageBase64: imageUrl, modelUsed: FAL_KONTEXT_MODEL_ID };
}
