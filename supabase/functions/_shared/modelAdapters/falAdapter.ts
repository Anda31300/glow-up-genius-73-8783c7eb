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

import type { GenerationOptions, GenerationResult } from './types.ts';

const FAL_ENDPOINT = 'https://fal.run/fal-ai/nano-banana/edit';
const FAL_MODEL_ID  = 'fal-ai/nano-banana/edit';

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
  if (falNegSet.size > 0) {
    const avoidList = Array.from(falNegSet).join(', ');
    falFinalPrompt = `${prompt}\n\n[AVOID — must NOT appear in the generated image]: ${avoidList}.`;
    console.log(`[falAdapter] 🛡️ AVOID suffix injected (${falNegSet.size} terms: ${options?.technicianNegativePrompts?.length ?? 0} technician + ${options?.personaNegativeAnchors?.length ?? 0} persona/skin, deduped)`);
  }

  if (falFinalPrompt.length > PROMPT_LENGTH_WARN_THRESHOLD) {
    console.warn(`[falAdapter] Prompt length ${falFinalPrompt.length} chars exceeds ${PROMPT_LENGTH_WARN_THRESHOLD} — FAL may truncate (limit undocumented)`);
  }

  const aspectRatio = mapAspectRatioToFal(options.aspectRatio);

  const body = {
    prompt: falFinalPrompt,          // GlowRate prompt + AVOID suffix — product logic untouched
    image_urls: [imageBase64],       // base64 data URI accepted by FAL (array, not singular)
    num_images: 1,
    seed:        options.seed,
    aspect_ratio: aspectRatio,
    output_format: 'png',
    safety_tolerance: '4',
    sync_mode: true,                 // returns data URI directly; no polling needed
  };

  let response: Response;
  try {
    response = await fetch(FAL_ENDPOINT, {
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

  // sync_mode=true → imageUrl is already a data URI ("data:image/png;base64,...")
  console.log(`[falAdapter] FAL SUCCESS — data URI length: ${imageUrl.length}`);
  return { provider: 'fal', imageBase64: imageUrl, modelUsed: FAL_MODEL_ID };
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

  const body = {
    image_url:     imageBase64,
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
    return { provider: 'fal', imageBase64: null, error: `FAL FLUX I2I network error: ${msg}` };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error(`[falFluxI2I] HTTP ${response.status}: ${errText.substring(0, 300)}`);
    return { provider: 'fal', imageBase64: null, error: `FAL FLUX I2I HTTP ${response.status}` };
  }

  let data: unknown;
  try { data = await response.json(); } catch {
    return { provider: 'fal', imageBase64: null, error: 'FAL FLUX I2I response parse error' };
  }

  const imageUrl: string | undefined = (data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;
  if (!imageUrl) {
    console.error('[falFluxI2I] No image URL in response:', JSON.stringify(data).substring(0, 200));
    return { provider: 'fal', imageBase64: null, error: 'FAL FLUX I2I returned no image URL' };
  }

  console.log(`[falFluxI2I] SUCCESS — strength: ${strength.toFixed(2)}, data URI length: ${imageUrl.length}`);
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

  const body = {
    image_url:      imageBase64,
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
    return { provider: 'fal', imageBase64: null, error: `FAL Kontext network error: ${msg}` };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error(`[falKontext] HTTP ${response.status}: ${errText.substring(0, 300)}`);
    return { provider: 'fal', imageBase64: null, error: `FAL Kontext HTTP ${response.status}` };
  }

  let data: unknown;
  try { data = await response.json(); } catch {
    return { provider: 'fal', imageBase64: null, error: 'FAL Kontext response parse error' };
  }

  const imageUrl: string | undefined = (data as { images?: Array<{ url?: string }> })?.images?.[0]?.url;
  if (!imageUrl) {
    console.error('[falKontext] No image URL in response:', JSON.stringify(data).substring(0, 200));
    return { provider: 'fal', imageBase64: null, error: 'FAL Kontext returned no image URL' };
  }

  console.log(`[falKontext] SUCCESS — data URI length: ${imageUrl.length}`);
  return { provider: 'fal', imageBase64: imageUrl, modelUsed: FAL_KONTEXT_MODEL_ID };
}
