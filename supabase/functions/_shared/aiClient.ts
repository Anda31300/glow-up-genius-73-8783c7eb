import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sanitizePromptForGeneration } from "./promptGenerator.ts";
import { createTimeoutSignal, DEFAULT_FETCH_TIMEOUT_MS } from "./securityGuards.ts";
import { captureException, captureMessage } from "./sentryHelper.ts";
import {
  EvaluationScores,
  validateEvaluationScores,
  convertLegacyToEvaluationScores,
  RefinementGoal
} from "./types/gemini.ts";
import type { ComparativeScore, ComparativeScoringContext } from './types/api.ts';
// 🎯 v14 SSOT: Universal Matrix is the single source of truth for all strength values
import { getModelStrength } from "./universalMatrix.ts";
// P1: Re-export comparative types so enhance-image can import from one place
export type { ComparativeScore, ComparativeScoringContext } from './types/api.ts';

// Note: corsHeaders moved to corsHeaders.ts - use getCorsHeaders() instead

// ========================================
// 🔐 SECURITY: Explicit Timeout Configuration
// ========================================
// All external API calls must have explicit timeouts to prevent
// indefinite hangs that can exhaust serverless function resources.
// Default: 90 seconds (generous for AI image generation)
// ========================================
const API_TIMEOUT_MS = DEFAULT_FETCH_TIMEOUT_MS; // 90000ms

// ========================================
// 🔑 GEMINI API KEY: Dual-name fallback (GEMINI_API_KEY → GOOGLE_API_KEY)
// ========================================
// Supabase secrets may store the key under either name. Resolve once per process,
// log the source on the first call (one-shot) so the dashboard shows which env
// var was actually found without spamming every request.
// ========================================
let _geminiKeySourceLogged = false;
function getGeminiKey(): string | undefined {
  const fromGemini = Deno.env.get('GEMINI_API_KEY');
  const fromGoogle = Deno.env.get('GOOGLE_API_KEY');
  const key = fromGemini ?? fromGoogle;
  if (!_geminiKeySourceLogged) {
    const source = fromGemini ? 'GEMINI_API_KEY' : (fromGoogle ? 'GOOGLE_API_KEY' : 'NONE');
    console.log(`[aiClient] 🔑 Gemini key source resolved: ${source}${key ? ` (length=${key.length})` : ' — NO KEY FOUND, requests will fail'}`);
    _geminiKeySourceLogged = true;
  }
  return key;
}

// Configuration constante
const GEMINI_FLASH_MODEL = 'gemini-3-flash-preview'; // Gemini 3 Flash — thinkingLevel: minimal for cost control

// ========================================
// 🧠 THOUGHT SIGNATURES: Gemini 3 reasoning coherence
// ========================================
// Gemini 3 may include a thought_signature in the API response envelope.
// We capture it from every call so callers can pass it forward in multi-turn flows.
// ========================================

let _lastThoughtSignature: string | null = null;

/** Get the thought signature from the last Gemini API call (if any). */
export function getLastThoughtSignature(): string | null {
  return _lastThoughtSignature;
}

/**
 * Extract thought signature from Gemini API response for reasoning coherence.
 * Checks top-level thought_signature, fallback to thought, then candidate-level.
 */
export function extractThoughtSignature(responseData: Record<string, unknown>): string | null {
  // Top-level envelope
  if (responseData.thought_signature && typeof responseData.thought_signature === 'string') {
    return responseData.thought_signature as string;
  }
  if (responseData.thought && typeof responseData.thought === 'string') {
    return responseData.thought as string;
  }
  // Candidate-level
  const candidates = responseData.candidates as Array<Record<string, unknown>> | undefined;
  if (candidates?.[0]?.thought_signature && typeof candidates[0].thought_signature === 'string') {
    return candidates[0].thought_signature as string;
  }
  // Gemini 3: thoughtSignature lives inside parts[0] alongside text/functionCall
  const content = candidates?.[0]?.content as Record<string, unknown> | undefined;
  const parts = content?.parts as Array<Record<string, unknown>> | undefined;
  if (parts?.[0]?.thoughtSignature && typeof parts[0].thoughtSignature === 'string') {
    return parts[0].thoughtSignature as string;
  }
  return null;
}

/**
 * Include thought signature in payload for multi-turn reasoning coherence.
 */
function buildPayloadWithSignature(
  payload: Record<string, unknown>,
  sig: string | null
): Record<string, unknown> {
  if (sig) return { ...payload, thought_signature: sig };
  return payload;
}

// ========================================
// 🛡️ SENTRY: Gemini signature error detection
// ========================================

/**
 * Detect and log Gemini signature-related errors to Sentry.
 * Returns true if the error was signature-related.
 */
// ========================================
// 🔁 RETRY: Exponential backoff for transient Gemini errors
// ========================================
const GEMINI_RETRYABLE_STATUS = [429, 500, 502, 503];
const GEMINI_MAX_RETRIES = 3;

// H-04: Circuit breaker — skip calls after consecutive failures
// Generic circuit breaker factory for multiple services
interface CircuitBreakerState { failures: number; openUntil: number; THRESHOLD: number; COOLDOWN_MS: number; }

function createCircuitBreaker(threshold: number, cooldownMs: number): CircuitBreakerState {
  return { failures: 0, openUntil: 0, THRESHOLD: threshold, COOLDOWN_MS: cooldownMs };
}

function isCircuitOpenFor(cb: CircuitBreakerState): boolean {
  if (cb.failures >= cb.THRESHOLD) {
    if (Date.now() < cb.openUntil) return true;
    cb.failures = cb.THRESHOLD - 1; // Half-open: allow one attempt
  }
  return false;
}

function recordFailureFor(cb: CircuitBreakerState, label: string): void {
  cb.failures++;
  if (cb.failures >= cb.THRESHOLD) {
    cb.openUntil = Date.now() + cb.COOLDOWN_MS;
    console.warn(`[CircuitBreaker:${label}] OPEN — blocked for ${cb.COOLDOWN_MS / 1000}s after ${cb.failures} consecutive failures`);
  }
}

function recordSuccessFor(cb: CircuitBreakerState): void {
  cb.failures = 0;
}

// Per-service circuit breakers
const _circuitBreaker = createCircuitBreaker(3, 60000);        // Gemini: 3 failures → 60s cooldown

// Legacy API (Gemini-specific) — keeps existing call sites working
function isCircuitOpen(): boolean { return isCircuitOpenFor(_circuitBreaker); }
function recordCircuitFailure(): void { recordFailureFor(_circuitBreaker, 'Gemini'); }
function recordCircuitSuccess(): void { recordSuccessFor(_circuitBreaker); }

async function fetchWithGeminiRetry(
  url: string,
  options: RequestInit,
  functionName: string
): Promise<Response> {
  // H-04: Circuit breaker check
  if (isCircuitOpen()) {
    throw new Error(`[CircuitBreaker] Gemini circuit OPEN — skipping call for ${functionName}. Use fallback recipes.`);
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= GEMINI_MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      if (!response.ok) {
        const errorText = await response.text();
        handleGeminiSignatureError(response.status, errorText, functionName);

        // 🚨 FAIL FAST on monthly quota exhaustion: retrying a "spending cap" error
        // is pointless and burns ~13s per request. Detected via RESOURCE_EXHAUSTED
        // status or "spending cap" / "quota" keywords in the body (Google AI Studio
        // billing limit, NOT short-term rate limit).
        const isQuotaExhausted =
          response.status === 429 &&
          (errorText.includes('RESOURCE_EXHAUSTED') ||
            errorText.includes('spending cap') ||
            errorText.includes('quota'));
        if (isQuotaExhausted) {
          console.error(`[${functionName}] 💸 QUOTA EXHAUSTED — fail-fast (no retry). Visit https://ai.studio/spend to manage billing.`);
          throw new Error(`Gemini quota exhausted (HTTP 429 RESOURCE_EXHAUSTED): monthly spending cap reached. Visit https://ai.studio/spend to raise the cap or enable billing. Original: ${errorText.substring(0, 200)}`);
        }

        if (GEMINI_RETRYABLE_STATUS.includes(response.status) && attempt < GEMINI_MAX_RETRIES) {
          const delayMs = Math.pow(3, attempt) * 1000; // 1s, 3s, 9s
          console.warn(`[${functionName}] 🔁 Retry ${attempt + 1}/${GEMINI_MAX_RETRIES} after HTTP ${response.status}, waiting ${delayMs}ms`);
          await new Promise(r => setTimeout(r, delayMs));
          continue;
        }

        throw new Error(`Gemini API Error ${response.status}: ${errorText}`);
      }

      if (attempt > 0) {
        console.log(`[${functionName}] ✅ Succeeded on retry ${attempt}`);
      }
      recordCircuitSuccess();
      return response;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      // Don't retry on abort (timeout) or non-transient errors
      const isAbort = lastError.name === 'AbortError' || lastError.message.includes('aborted');
      const isNonRetryable = lastError.message.includes('Gemini API Error 4') && !lastError.message.includes('429');

      if ((isAbort || isNonRetryable) || attempt >= GEMINI_MAX_RETRIES) {
        break;
      }

      const delayMs = Math.pow(3, attempt) * 1000;
      console.warn(`[${functionName}] 🔁 Retry ${attempt + 1}/${GEMINI_MAX_RETRIES} after error: ${lastError.message.substring(0, 100)}, waiting ${delayMs}ms`);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }

  recordCircuitFailure();
  throw lastError || new Error(`${functionName}: exhausted all retries`);
}

function handleGeminiSignatureError(
  status: number,
  errorText: string,
  functionName: string
): boolean {
  const isSignatureError =
    errorText.includes('thought_signature') ||
    errorText.includes('thought signature') ||
    errorText.includes('THOUGHT_SIGNATURE') ||
    errorText.includes('reasoning_signature') ||
    (status === 400 && errorText.includes('signature'));

  if (isSignatureError) {
    console.error(`[${functionName}] SIGNATURE ERROR DETECTED:`, errorText.substring(0, 500));

    captureException(
      new Error(`Gemini Signature Error in ${functionName}: ${errorText.substring(0, 200)}`),
      {
        function: functionName,
        category: 'gemini_signature_error',
        errorCode: String(status),
        errorBody: errorText.substring(0, 1000),
        model: GEMINI_FLASH_MODEL,
      }
    );

    captureMessage(
      `[SIGNATURE ERROR] ${functionName} - Gemini ${GEMINI_FLASH_MODEL} returned signature validation error (HTTP ${status})`,
      'error'
    );

    return true;
  }
  return false;
}

// ========================================
// 🎯 v3.0.2 FIX: ASPECT RATIO DETECTION
// Anti-déformation: Match original image ratio
// ========================================

/**
 * Standard aspect ratios supported by Replicate/Nano Banana
 * Maps ratio value to API string format
 */
const STANDARD_ASPECT_RATIOS: { ratio: number; label: string }[] = [
  { ratio: 1.0, label: "1:1" },        // Square
  { ratio: 9/16, label: "9:16" },      // Portrait (phone)
  { ratio: 2/3, label: "2:3" },        // Portrait (classic)
  { ratio: 3/4, label: "3:4" },        // Portrait (4:3 vertical)
  { ratio: 4/5, label: "4:5" },        // Portrait (Instagram)
  { ratio: 16/9, label: "16:9" },      // Landscape (widescreen)
  { ratio: 3/2, label: "3:2" },        // Landscape (classic)
  { ratio: 4/3, label: "4:3" },        // Landscape (standard)
  { ratio: 5/4, label: "5:4" },        // Landscape (photo)
  { ratio: 21/9, label: "21:9" },      // Ultra-wide
];

/**
 * Detect image dimensions from base64 data URL
 * Supports PNG, JPEG, GIF headers
 * @exported v12.2 for Master Canvas dimension calculations
 */
export function detectImageDimensions(base64DataUrl: string): { width: number; height: number } | null {
  try {
    // Remove data URL prefix
    const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
    const binaryString = atob(base64Clean);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // PNG: dimensions at bytes 16-23
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
      const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
      const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
      return { width, height };
    }

    // JPEG: Find SOF0/SOF2 marker for dimensions
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
      let offset = 2;
      while (offset < bytes.length - 10) {
        if (bytes[offset] !== 0xFF) { offset++; continue; }
        const marker = bytes[offset + 1];
        // SOF0 (0xC0) or SOF2 (0xC2) contain dimensions
        if (marker === 0xC0 || marker === 0xC2) {
          const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
          const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
          return { width, height };
        }
        // Skip to next marker
        const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
        offset += 2 + length;
      }
    }

    // GIF: dimensions at bytes 6-9
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
      const width = bytes[6] | (bytes[7] << 8);
      const height = bytes[8] | (bytes[9] << 8);
      return { width, height };
    }

    return null;
  } catch (err) {
    console.warn('[aiClient] Failed to detect image dimensions:', err);
    return null;
  }
}

/**
 * Get the closest standard aspect ratio for Replicate API
 * @param imageBase64 - Base64 data URL of the image
 * @returns Standard aspect ratio string (e.g., "9:16", "1:1", "16:9")
 */
export function detectAspectRatio(imageBase64: string): string {
  const dimensions = detectImageDimensions(imageBase64);

  if (!dimensions || dimensions.width === 0 || dimensions.height === 0) {
    console.log('[aiClient] 📐 Could not detect dimensions, defaulting to 1:1');
    return "1:1";
  }

  const { width, height } = dimensions;
  const ratio = width / height;

  // Find closest standard ratio
  let closestRatio = STANDARD_ASPECT_RATIOS[0];
  let minDiff = Math.abs(ratio - closestRatio.ratio);

  for (const standard of STANDARD_ASPECT_RATIOS) {
    const diff = Math.abs(ratio - standard.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closestRatio = standard;
    }
  }

  console.log(`[aiClient] 📐 Detected: ${width}x${height} (ratio=${ratio.toFixed(3)}) → ${closestRatio.label}`);
  return closestRatio.label;
}

/**
 * Appel générique pour le texte (Scoring, Prompting)
 */
export async function callGeminiText(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error('Gemini API key not configured (checked GEMINI_API_KEY then GOOGLE_API_KEY)');
  console.log(`[aiClient] API key detected (length: ${apiKey.length}, model: ${GEMINI_FLASH_MODEL})`);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 1.0, // Gemini 3 default (lower values cause looping)
      maxOutputTokens: 65536,
      thinkingConfig: { thinkingLevel: 'low' },
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    // 🎯 v14.2: Use fetchWithGeminiRetry for resilient scoring
    const response = await fetchWithGeminiRetry(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 'callGeminiText');

    const data = await response.json();
    _lastThoughtSignature = extractThoughtSignature(data);

    // Parsing robuste
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.warn("Gemini response empty or blocked:", JSON.stringify(data));
      // Fallback si bloqué
      if (data.promptFeedback?.blockReason) {
        throw new Error(`Gemini blocked content: ${data.promptFeedback.blockReason}`);
      }
      return "{}"; // Retour vide par sécurité
    }

    return text;
  } catch (error) {
    console.error("callGeminiText failed:", error);
    throw error;
  }
}

/**
 * Appel Vision pour l'analyse d'image
 * @param systemInstruction - Instruction système optionnelle
 * @param userPrompt - Prompt utilisateur avec instructions d'analyse
 * @param imageBase64 - Image en Base64
 * @param options - Options de génération (température, etc.)
 */

/**
 * ========================================
 * GEMINI FLASH IMAGE SCORING (ULTRA-FAST)
 * ========================================
 *
 * ✅ Score an image using Gemini 3 Flash (ultra-fast vision model)
 * ✅ Returns 4-factor scores in <2 seconds (NO cold start vs Replicate 40-60s)
 * ✅ Replaces Llama 3.2 Vision for scoring (Plan A implementation)
 *
 * @param imageBase64 - Image to score (base64 or data URL)
 * @param category - Category for context (e.g., "Selfie/Portrait")
 * @param subCategory - SubCategory for focus (e.g., "Background")
 * @param context - Optional context string (e.g., strategy description)
 * @returns 4-factor scores object with isEstimated=false (real AI scores)
 */
export async function scoreImageWithGemini(
  imageBase64: string,
  category: string,
  subCategory: string,
  context?: string
): Promise<{
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  final_score: number;
  isEstimated: false;
}> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error('Gemini API key not configured (checked GEMINI_API_KEY then GOOGLE_API_KEY)');

  // Clean base64
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  const systemInstruction = `You are an expert image quality assessor. Analyze images and provide scores on a 0-10 scale (use 0.5 increments).

CRITICAL: Return ONLY a JSON object with these exact fields:
{
  "theme_relevance": <score>,
  "technical_quality": <score>,
  "aesthetic_appeal": <score>,
  "identity_preservation": <score>
}

NO explanations, NO markdown, ONLY the JSON object.`;

  const userPrompt = `Analyze this ${category} image (focus: ${subCategory}) and rate it on 4 dimensions:

1. **theme_relevance** (0-10): How well does it match the "${subCategory}" focus?
   - Does it align with the category "${category}"?
   - Are the improvements visible and relevant?

2. **technical_quality** (0-10): Sharpness, exposure, lighting, noise level
   - Is the image sharp and well-exposed?
   - Are there technical defects (noise, blur, artifacts)?

3. **aesthetic_appeal** (0-10): Visual appeal, composition, color harmony
   - Is the image visually appealing?
   - Is the composition balanced?
   - Are colors harmonious?

4. **identity_preservation** (0-10): Subject recognizability (CRITICAL for portraits/pets)
   - Is the subject still recognizable?
   - Are facial features/characteristics preserved?
   - No deformation or distortion?

${context ? `Context: ${context}` : ''}

Return scores as JSON object ONLY (no text before or after).`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [
        { text: userPrompt },
        {
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        }
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.3,  // Gemini 3: keep above 0.2 to avoid looping
      maxOutputTokens: 1024,  // Gemini 3: thinking tokens counted in budget, need headroom
      thinkingConfig: { thinkingLevel: 'minimal' },
    }
  };

  // 🔁 v14: Retry exponential backoff on transient errors
  const response = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'scoreImageWithGemini');

  const data = await response.json();
  _lastThoughtSignature = extractThoughtSignature(data);
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  // Extract JSON (handle markdown wrapping)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error('[scoreImageWithGemini] No JSON in response:', text);
    throw new Error('No JSON in Gemini response');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  // Clamp and validate (same logic as Llama)
  const clamp = (val: unknown): number => {
    const num = parseFloat(String(val));
    if (!Number.isFinite(num)) return 5.0;
    return Math.max(1, Math.min(10, Math.round(num * 2) / 2));  // v16.1: min 1.0, 0.5 increments
  };

  const scores = {
    theme_relevance: clamp(parsed.theme_relevance),
    technical_quality: clamp(parsed.technical_quality),
    aesthetic_appeal: clamp(parsed.aesthetic_appeal),
    identity_preservation: clamp(parsed.identity_preservation)
  };

  // Calculate final score (unweighted average - weights applied elsewhere)
  const final_score = (
    scores.theme_relevance +
    scores.technical_quality +
    scores.aesthetic_appeal +
    scores.identity_preservation
  ) / 4;

  return {
    ...scores,
    final_score: Math.round(final_score * 2) / 2,
    isEstimated: false  // Real AI score from Gemini
  };
}

// ============================================================================
// 🔬 QUANTUM SCORING v2.0 - 16 ATOMIC CRITERIA SYSTEM
// ============================================================================

/**
 * 🔬 QUANTUM SCORING - Score image with 16 atomic criteria
 *
 * This is the advanced scoring function that returns detailed scores
 * across 4 categories, each with 4 sub-criteria and reasoning.
 *
 * Categories:
 * - IDENTITY: osteological, skin_texture, skin_tone, feature_fidelity
 * - THEME: lighting_match, background_logic, outfit_coherence, mood_alignment
 * - AESTHETICS: color_harmony, depth_bokeh, composition, visual_pop
 * - TECHNICAL: sharpness, denoise_quality, exposure, resolution
 *
 * @param imageBase64 - Image to score (base64 or data URL)
 * @param category - Category for context (e.g., "Selfie/Portrait")
 * @param subCategory - SubCategory for focus (e.g., "Face")
 * @param derivative - Use context (e.g., "LinkedIn", "Dating Apps")
 * @param context - Optional additional context string
 * @returns Full EvaluationScores with 16 sub-scores and reasoning
 */
export async function scoreImageWithQuantumScoring(
  imageBase64: string,
  category: string,
  subCategory: string,
  derivative?: string,
  context?: string,
  contextualWeights?: { identity: number; theme: number; aesthetics: number; technical: number },
  isEnhanced?: boolean,
  intensity?: 'subtle' | 'balanced' | 'intense'
): Promise<EvaluationScores> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error('Gemini API key not configured (checked GEMINI_API_KEY then GOOGLE_API_KEY)');

  // Clean base64
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  // 🎯 v18.1 JUDGE ALIGNMENT: Derive contextual weights from category (same logic as analyze-image)
  const isPortraitContext = /portrait|person|selfie|headshot|model|couple|group/i.test(`${category} ${subCategory}`);
  const weights = contextualWeights ?? {
    identity: isPortraitContext ? 0.40 : 0.25,
    theme: isPortraitContext ? 0.15 : 0.20,
    aesthetics: 0.25,
    technical: isPortraitContext ? 0.20 : 0.30,
  };
  const wId  = Math.round(weights.identity   * 100);
  const wTh  = Math.round(weights.theme      * 100);
  const wAe  = Math.round(weights.aesthetics * 100);
  const wTe  = Math.round(weights.technical  * 100);

  console.log(`[QuantumScoring] 🔬 Analyzing ${category}/${subCategory} for ${derivative || 'general use'} | weights: Id=${wId}% Th=${wTh}% Ae=${wAe}% Te=${wTe}%`);

  // 🧠 QUANTUM SCORING SYSTEM INSTRUCTION
  const systemInstruction = `You are an elite image quality assessor using the QUANTUM SCORING SYSTEM.

You analyze images across 16 ATOMIC CRITERIA grouped into 4 categories.
Each category gets a global score (0-10) AND 4 sub-scores.
You MUST provide reasoning for each category explaining WHY you gave that score.

Evaluate the absolute visible quality of this image with professional impartiality.
Score only what is observable in the provided image.
Do not compare to any unseen original, source image, or prior version.
Be calibrated, evidence-based, and willing to use the full range without clustering around 7.
Use the full 1–10 range based only on visible quality:
- 1–3: Poor — severe visible defects such as heavy blur, clipping, broken anatomy, heavy AI artifacts, or unusable visual quality
- 4–5: Below average — noticeable issues such as soft focus, harsh or flat lighting, distracting noise, awkward composition, fake-looking textures, or obvious overprocessing
- 6.0: Acceptable — usable and publishable casually; no catastrophic flaws but limited polish or technical refinement
- 7.0: ${isEnhanced ? 'Good enhanced output — clear polish and coherence visible, above ordinary phone-photo quality, but with remaining visible limitations' : 'Good / polished — visually appealing, coherent, clean, above casual snapshot level, solid execution across most visible criteria'}
- 7.5: ${isEnhanced ? 'Strong enhanced output — visibly cleaner, more flattering, and more appealing; suitable for social sharing; clearly above typical consumer selfie quality' : 'Strong result — high visual appeal, clean execution, natural-looking and clearly above casual quality'}
- 8.0: ${isEnhanced ? 'Excellent quality — should be awarded when visible execution is clean across all major criteria: identity remains coherent, skin looks natural and non-waxy, lighting/framing are improved, theme is fulfilled, and no visible artifacts are present' : 'Already excellent quality — requires genuinely strong natural photography; rare for typical consumer photos or unenhanced selfies'}
- 8.5: ${isEnhanced ? 'Premium AI-enhanced output — outstanding visible execution: polished lighting, coherent depth, natural identity, strong aesthetic impact, clean technical finish, and very few visible weaknesses' : 'Standout / premium-grade — high production value, very few visible weaknesses, outstanding visual result'}
- 9.0–9.5: Exceptional — outstanding across nearly all visible criteria, rare and reserved for truly premium results
- 10: Near-perfect — extremely rare; award only when the image is essentially flawless across all visible criteria
Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.
Do not cluster around 7.0. Score freely based on visible evidence.

SCORING WEIGHTS FOR THIS IMAGE:
- Identity: ${wId}% of final grade${isPortraitContext ? ' — PRIORITY: do NOT penalize natural background blur, it is expected for portraits.' : ''}
- Theme: ${wTh}%
- Aesthetics: ${wAe}%
- Technical: ${wTe}%
The final_score MUST be: (identity.score × ${wId/100}) + (theme.score × ${wTh/100}) + (aesthetics.score × ${wAe/100}) + (technical.score × ${wTe/100})

CRITICAL: Return ONLY a valid JSON object. NO markdown, NO explanations outside JSON.

JSON SCHEMA (STRICT):
{
  "identity": {
    "score": <0-10>,
    "reasoning": "<1-2 sentences explaining identity quality and coherence>",
    "subScores": {
      "osteological": <0-10 bone structure preservation>,
      "skin_texture": <0-10 pores and texture detail>,
      "skin_tone": <0-10 melanin/color accuracy>,
      "feature_fidelity": <0-10 eyes/nose/mouth shape>
    }
  },
  "theme": {
    "score": <0-10>,
    "reasoning": "<1-2 sentences explaining theme coherence>",
    "subScores": {
      "lighting_match": <0-10 light direction/temp match>,
      "background_logic": <0-10 BG fits context>,
      "outfit_coherence": <0-10 clothing fits vibe>,
      "mood_alignment": <0-10 overall mood match>
    }
  },
  "aesthetics": {
    "score": <0-10>,
    "reasoning": "<1-2 sentences explaining visual appeal>",
    "subScores": {
      "color_harmony": <0-10 palette balance>,
      "depth_bokeh": <0-10 depth/separation>,
      "composition": <0-10 framing/balance>,
      "visual_pop": <0-10 wow factor>
    }
  },
  "technical": {
    "score": <0-10>,
    "reasoning": "<1-2 sentences explaining technical quality>",
    "subScores": {
      "sharpness": <0-10 edge definition>,
      "denoise_quality": <0-10 noise vs plasticity>,
      "exposure": <0-10 dynamic range>,
      "resolution": <0-10 detail preservation>
    }
  },
  "final_score": <weighted average 0-10>
}`;

  // Context-aware user prompt
  const derivativeContext = derivative
    ? `\nUSE CONTEXT: "${derivative}" - Judge theme coherence against this specific use case.`
    : '';

  const userPrompt = `QUANTUM SCORING ANALYSIS

Analyze this ${category} image (focus: ${subCategory}).${derivativeContext}

SCORING CRITERIA:

📍 IDENTITY (Weight: ${wId}%${isPortraitContext ? ' — highest priority, do NOT penalize natural bokeh/blur' : ''})
${isEnhanced ? `⚠️ PROCESSED IMAGE — identity = visible facial integrity, natural proportions, coherent identity cues, and no visible distortion. Do not infer identity versus any unseen original. Intentional retouching (skin smoothing, color grading, lighting) is NOT a flaw.
- Osteological: Does the face have natural, consistent proportions without visible deformations? (8+ = clearly realistic, well-proportioned face; no visible AI deformation)
- Skin Texture: Is retouching natural-looking and consistent? (do NOT penalize smoothing — it is intentional) (8+ = natural-looking smoothing with micro-texture cues visible, no waxy or plastic appearance, no smearing — do not require visible pores or grain for 8+ on AI-enhanced output)
- Skin Tone: Is skin tone consistent with the subject? (do NOT penalize intentional color grading) (8+ = consistent flattering tone throughout, no color cast, any grading looks intentional and skin-naturalistic)
- Feature Fidelity: Are eyes/nose/mouth recognizably the same person's features? (8+ = eyes, nose, mouth clearly recognizable with natural proportions, no morphological drift, asymmetry, or shape artifacts)` : `- Osteological: Bone structure, skull shape, facial proportions preserved?
- Skin Texture: Natural pores, micro-details, not plastic/smoothed?
- Skin Tone: Melanin accurate, no color shift, natural look?
- Feature Fidelity: Eyes, nose, mouth exact shape preserved?`}

🎨 THEME (Weight: ${wTh}%)
- Lighting Match: Does light direction/temperature fit ${derivative || 'general use'}?${isEnhanced ? ' (8+ = coherent light direction and temperature across face, background, and clothing; flattering on subject; no mixed-source artifacts or inconsistent shadow logic)' : ''}
- Background Logic: ${isEnhanced
  ? `Score the visual quality and coherence of the background as it appears in this image. A background that looks premium, coherent, and consistent with the subject is rewarded. Do not penalize creative or artistically altered backgrounds when they look visually coherent and intentional. Still penalize distracting, fake, incoherent, or low-quality backgrounds. (8+ = background looks premium, contextually clean, and visually coherent with subject; no AI bleed-through, distracting elements, or incoherent setting)`
  : `Does background make sense for ${derivative || 'the context'}?`}
- Outfit Coherence: Does clothing style fit the intended vibe?${isEnhanced ? ' (8+ = clothing looks clean and contextually appropriate; no AI fabric distortion, wardrobe-setting mismatch, or costume-like unnaturalness)' : ''}
- Mood Alignment: Overall emotional feel matches intended use?${isEnhanced ? ' (8+ = clear consistent emotional tone that suits the context; atmosphere feels intentional and harmonious; expression and background mood reinforce each other)' : ''}

✨ AESTHETICS (Weight: ${wAe}%)
- Color Harmony: Are colors balanced and pleasing?${isEnhanced ? ' (8+ = balanced coherent palette; no oversaturation, color cast, or dissonant tones; skin and environment colors feel naturally unified)' : ''}
- Depth/Bokeh: ${isEnhanced
  ? `Score the quality and naturalness of subject-background separation and depth rendering as visible in this image. Well-executed depth separation — whether optical or digitally enhanced — is rewarded when it looks coherent, natural, and premium. Still penalize artificial halos, cutout edges, fake blur, or depth errors. (8+ = natural-looking depth falloff with clean edges; no halo artifacts, cutout effect, or fake-looking blur; separation looks optically plausible)`
  : `Is subject-background separation good?`}
- Composition: Is framing balanced, rule of thirds?${isEnhanced ? ' (8+ = subject well-positioned, strong visual structure, clean framing, no awkward cropping or dead space that weakens the image)' : ''}
- Visual Pop: ${isEnhanced
  ? `Score the visual impact, vibrancy, and compelling quality of the image as it appears. Bold, attractive color, contrast, and atmospheric qualities are rewarded when they look coherent, realistic, and tasteful. Still penalize oversaturation, artificial glow, harsh contrast, or cheap-looking overprocessing. (8+ = subject commands immediate attention; premium contrast and vibrancy; compelling without oversaturation or cheap-looking glow/HDR artifacts)`
  : `Does it grab attention, scroll-stopping?`}

🔧 TECHNICAL (Weight: ${wTe}%)
- Sharpness: Are edges crisp, focus accurate?${isEnhanced ? ' (8+ = crisp detail on face and key features, clean edges, accurate focus maintained, no visible softness or motion blur on the subject)' : ''}
- Denoise Quality: Clean but NOT plastic/artificial?${isEnhanced ? ' (8+ = noise removed cleanly, micro-texture cues remain visible, no waxy or plastic skin, no smearing of fine detail — do not require optical photographic grain for 8+)' : ''}
- Exposure: Highlights/shadows balanced, good dynamic range?${isEnhanced ? ' (8+ = well-balanced highlights and shadows, rich dynamic range, no blown highlights or crushed shadows, face well-exposed with preserved skin detail)' : ''}
- Resolution: Fine details preserved at pixel level?${isEnhanced ? ' (8+ = fine details intact throughout, no compression artifacts, no upscale softness, pixel-level sharpness maintained in face and key features)' : ''}

${isEnhanced ? `📸 IMAGE CONTEXT: This image may be an original photo or a processed/retouched image. Score only the visible quality of the provided image. Do not infer or judge any change versus an unseen source image. Do not reward or punish the image because it appears processed — judge execution quality only. Processing such as skin smoothing, color grading, lighting enhancement, or sharpening is not penalized when executed cleanly and naturally.` : ''}
${isEnhanced && intensity ? `🎯 MODE FULFILLMENT CONTEXT: The user requested ${intensity.toUpperCase()} enhancement.
${intensity === 'intense'
  ? `The user requested INTENSE enhancement — this image is expected to show strong visual impact, bold creative processing, and high production value. Reward strong, coherent visual execution — bold lighting, color, depth, and atmospheric quality — when it looks genuine, premium, and realistic. Do not penalize strong processing or high stylistic ambition by itself. Do penalize visible facial distortion or unnatural facial structure, plastic or waxy skin, heavy AI artifacts, incoherent lighting, or cheap-looking overprocessing. High visual polish in an intense image can reach 8.0–8.5 or higher when execution is genuinely excellent. A truly outstanding intense result with premium coherence and no visible artifacts can reach 8.5–9.0 or higher, including 9.0+ when exceptional and artifact-free. Score the actual visible quality regardless of the intensity requested.`
  : intensity === 'subtle'
  ? `The user requested SUBTLE enhancement — this image is expected to look natural, discreet, and minimal in visible intervention. Reward clean, natural-looking execution with limited visible processing. A subtle but premium result can reach 7.5–8.0 or higher when it is genuinely clean, natural, flawless, and coherent throughout. Penalize obvious retouching artifacts, dramatic background changes, strong color grading, visible AI processing, or any overprocessing that makes the image look artificial or excessive.`
  : `The user requested BALANCED enhancement — this image is expected to show visible, polished, natural-looking quality without feeling excessive. Reward clean, well-executed visual quality with coherent lighting, color, and detail. Penalize flat or underpowered-looking execution as well as excessive processing, artificial backgrounds, or heavy overprocessing that makes the image look unnatural. A balanced result with strong coherent execution across lighting, color, identity, and detail can reach 8.0–8.5 or higher when it looks genuinely polished, coherent, and artifact-free.`}` : ''}
${context ? `Additional context: ${context}` : ''}

${isEnhanced ? `📊 SUBCRITERIA CALIBRATION: Each individual subcriterion is scored on its own visible evidence, independently of other criteria. A criterion that is genuinely excellent for that specific visual aspect earns 8.0–9.0 for that criterion regardless of other criterion scores. Do not default every subcriterion toward 7.0–7.5 as a safe baseline. A portrait with crisp, well-focused sharpness earns 8.0+ on sharpness even if color_harmony is weaker. A portrait with outstanding visual impact earns 8.0+ on visual_pop even if skin_texture is average. 8.5+ requires clearly outstanding execution visible in the image. 9.0+ is very rare and reserved for near-flawless execution of that specific visual aspect. Always penalize visible artifacts, identity drift, waxy skin, overprocessing, bad lighting, and incoherent elements — even when other criteria are strong.` : ''}
FINAL SCORE FORMULA: (identity.score × ${wId/100}) + (theme.score × ${wTh/100}) + (aesthetics.score × ${wAe/100}) + (technical.score × ${wTe/100})
${isEnhanced
  ? `CALIBRATION REMINDER: This is scoring of a finished AI-enhanced GlowRate output, not a raw input photo and not a studio-photography contest. Score the visible final result as a consumer-facing enhanced image.
6.5 = acceptable but still ordinary enhanced result. 7.0 = good enhanced output with clear polish but remaining visible limitations. 7.5 = strong enhanced output, visibly cleaner and more appealing, suitable for sharing. 8.0 = excellent GlowRate result: polished, coherent, flattering, technically clean, and clearly above ordinary phone-photo quality. 8.5 = standout premium enhanced output with strong visual appeal and very few visible weaknesses. 9.0+ = exceptional, rare, highly polished result.
Do not give high scores without visible evidence in the sub-scores. Do not guarantee a gain. But do not cap strong enhanced consumer outputs below 8.0 merely because they are not studio photographs. Do not cluster clean, polished AI-enhanced outputs at 7.0–7.5 by default — reserve 7.0–7.5 for outputs with visible remaining limitations. Do not withhold 8.0+ merely because the image is AI-enhanced or digitally processed. Judge only the visible final result quality. Penalize only visible artifacts, waxy/plastic skin, identity drift, incoherent background, or unnatural lighting. Keep the score below 8.0 if any major flaw is visible: identity drift, distorted facial structure, waxy or plastic skin, smeared texture, fake or incoherent background, inconsistent lighting direction, visible AI artifacts, or focus-mode failure.`
  : `CALIBRATION REMINDER: This is absolute single-image scoring of a RAW CONSUMER PHOTO — score only what is observable.
5.0 = ordinary consumer selfie, typical phone camera quality. 5.5 = below-average or weak: soft focus, poor or flat lighting, bad crop, distracting background, limited usability. 6.0 = decent phone photo, usable but clearly improvable. 6.5 = solid casual photo with some notable qualities but still typical consumer level. 7.0 = already a good photo, clearly above typical consumer selfie — rare for unenhanced images. 7.5+ = strong natural photography with limited headroom for improvement.
Score below 6.0 for clearly weak, blurry, dark, or technically poor consumer photos. Do not cluster raw consumer photos around 6.5. Score based only on what is observable in this single photo.`}
Score accurately and impartially.
Return ONLY the JSON object.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [
        { text: userPrompt },
        {
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        }
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.3,  // Gemini 3: keep above 0.2 to avoid looping
      maxOutputTokens: 4096,  // Gemini 3: thinking tokens counted in budget, 16 quantum scores need room
      thinkingConfig: { thinkingLevel: 'low' },
    }
  };

  // 🔁 v14: Retry exponential backoff on transient errors
  const response = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'scoreImageWithQuantumScoring');

  const data = await response.json();
  _lastThoughtSignature = extractThoughtSignature(data);
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  // Extract JSON (handle markdown wrapping)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error('[QuantumScoring] ❌ No JSON in response:', text);
    // Fallback to legacy scoring
    console.log('[QuantumScoring] ⚠️ Falling back to legacy scoring...');
    const legacy = await scoreImageWithGemini(imageBase64, category, subCategory, context);
    return convertLegacyToEvaluationScores(legacy);
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);

    // Validate and normalize using our type validator
    const validated = validateEvaluationScores(parsed);

    // Derive category scores from subcriteria — bypasses Gemini's category-level conservatism.
    // Subcriteria can reach 8.0+ with anchored prompts; this propagates those values up.
    const avg05 = (a: number, b: number, c: number, d: number): number =>
      Math.round(((a + b + c + d) / 4) * 2) / 2;
    validated.identity.score   = avg05(validated.identity.subScores.osteological,   validated.identity.subScores.skin_texture,     validated.identity.subScores.skin_tone,        validated.identity.subScores.feature_fidelity);
    validated.theme.score      = avg05(validated.theme.subScores.lighting_match,     validated.theme.subScores.background_logic,    validated.theme.subScores.outfit_coherence,    validated.theme.subScores.mood_alignment);
    validated.aesthetics.score = avg05(validated.aesthetics.subScores.color_harmony, validated.aesthetics.subScores.depth_bokeh,    validated.aesthetics.subScores.composition,    validated.aesthetics.subScores.visual_pop);
    validated.technical.score  = avg05(validated.technical.subScores.sharpness,      validated.technical.subScores.denoise_quality, validated.technical.subScores.exposure,        validated.technical.subScores.resolution);

    // 🎯 v18.1 JUDGE ALIGNMENT: Override final_score with deterministic weighted formula
    // Prevents Gemini from computing a free average that drifts from the initial analyzer's logic
    validated.final_score = Math.round((
      validated.identity.score   * weights.identity  +
      validated.theme.score      * weights.theme     +
      validated.aesthetics.score * weights.aesthetics +
      validated.technical.score  * weights.technical
    ) * 10) / 10;

    console.log(`[QuantumScoring] ✅ Analysis complete (weights: Id=${wId}% Th=${wTh}% Ae=${wAe}% Te=${wTe}%):`);
    console.log(`  - Identity: ${validated.identity.score}/10 (${validated.identity.reasoning.substring(0, 50)}...)`);
    console.log(`  - Theme: ${validated.theme.score}/10`);
    console.log(`  - Aesthetics: ${validated.aesthetics.score}/10`);
    console.log(`  - Technical: ${validated.technical.score}/10`);
    console.log(`  - Final (deterministic): ${validated.final_score}/10`);

    return validated;
  } catch (parseError) {
    console.error('[QuantumScoring] ❌ JSON parse error:', parseError);
    // Fallback to legacy
    const legacy = await scoreImageWithGemini(imageBase64, category, subCategory, context);
    return convertLegacyToEvaluationScores(legacy);
  }
}

/**
 * 🔄 Score image with automatic fallback
 * Tries Quantum Scoring first, falls back to legacy if needed
 */
export async function scoreImageSmart(
  imageBase64: string,
  category: string,
  subCategory: string,
  derivative?: string,
  context?: string,
  contextualWeights?: { identity: number; theme: number; aesthetics: number; technical: number },
  isEnhanced?: boolean,
  // V29 QUANTUM LOCK FOCUS: optional refinement context (diagnostic log only — does NOT bias scoring;
  // targeted deltas are computed post-scoring in enhance-image from the returned sub_scores).
  refinementGoal?: string,
  secondaryRefinementGoals?: Array<{ goal: string; score: number; diagnosis: string }>,
  intensity?: 'subtle' | 'balanced' | 'intense'
): Promise<{ scores: EvaluationScores; isQuantum: boolean }> {
  if (refinementGoal) {
    const targets = [refinementGoal, ...((secondaryRefinementGoals ?? []).map(sg => sg.goal))].join(', ');
    console.log(`[V29 REFINEMENT] 📊 scoreImageSmart invoked with refinement context — targets: ${targets}`);
  }
  const attemptQuantum = () => scoreImageWithQuantumScoring(
    imageBase64, category, subCategory, derivative, context, contextualWeights, isEnhanced, intensity
  );
  try {
    const scores = await attemptQuantum();
    return { scores, isQuantum: true };
  } catch (firstError) {
    const err = firstError instanceof Error ? firstError : new Error(String(firstError));
    const isTransient = err.name === 'AbortError' || err.message.includes('timeout') ||
      err.message.includes('503') || err.message.includes('429');
    if (isTransient) {
      console.warn('[scoreImageSmart] ⚠️ Transient error, retrying once:', err.message);
      try {
        const scores = await attemptQuantum();
        return { scores, isQuantum: true };
      } catch (retryError) {
        console.warn('[scoreImageSmart] ⚠️ Retry failed, falling back to legacy:', retryError);
      }
    } else {
      console.warn('[scoreImageSmart] ⚠️ Non-transient error, falling back to legacy:', err.message);
    }
    const legacy = await scoreImageWithGemini(imageBase64, category, subCategory, context);
    return { scores: convertLegacyToEvaluationScores(legacy), isQuantum: false };
  }
}

// ═══════════════════════════════════════════════════════════════════
// 🎯 PAIRED GLOWRATE EVALUATOR — Hero Showcase (v30.0)
// ═══════════════════════════════════════════════════════════════════

/**
 * Score a before/after Hero Showcase pair in one Gemini call.
 * GlowRate PRODUCT SCALE — not absolute studio-photography scale.
 * BEFORE = raw consumer input quality. AFTER = GlowRate enhancement quality.
 * New export — does NOT replace scoreImageWithQuantumScoring() for production.
 */
export async function scorePairedHeroImages(
  apiKey: string,
  beforeBase64: string,
  afterBase64: string,
  derivative?: string,
  intensity?: 'subtle' | 'balanced' | 'intense'
): Promise<{ before: EvaluationScores; after: EvaluationScores }> {
  const cleanBefore = beforeBase64.replace(/^data:image\/\w+;base64,/, '');
  const cleanAfter  = afterBase64.replace(/^data:image\/\w+;base64,/, '');
  const beforeMime  = beforeBase64.match(/^data:(image\/\w+);base64,/)?.[1] ?? 'image/jpeg';
  const afterMime   = afterBase64.match(/^data:(image\/\w+);base64,/)?.[1]  ?? 'image/jpeg';

  const weights = { identity: 0.40, theme: 0.15, aesthetics: 0.25, technical: 0.20 };

  const derivativeCtx = derivative ? `\nENHANCEMENT CONTEXT: "${derivative}"` : '';
  const intensityCtx  = intensity  ? `\nINTENSITY: ${intensity.toUpperCase()}`  : '';

  const systemInstruction = `You are an elite quality assessor for GlowRate, an AI-powered portrait enhancement app.

You evaluate PAIRED images: IMAGE 1 (original/before) and IMAGE 2 (enhanced/after output).

## YOUR TASK
Score each image independently across 16 atomic criteria in 4 categories.
Use the GlowRate product scale — not an absolute studio-photography scale.

## TWO SEPARATE SCALES

### IMAGE 1 — BEFORE scale (raw consumer input quality):
- 4.0–5.0 = weak raw photo, major room for improvement
- 5.0–6.0 = ordinary consumer selfie, visible limitations
- 6.0–7.0 = decent consumer photo, some good qualities but improvable
- 7.0–8.0 = already good raw photo, limited improvement headroom
- 8.0+ = rare, already excellent before any enhancement

### IMAGE 2 — AFTER scale (GlowRate enhancement quality):
This image was processed by an AI portrait enhancement system.
Judge it as a CONSUMER SOCIAL / PROFILE PHOTO RESULT — not as studio photography.
- 6.0 = mediocre enhancement, artifacts or weak improvement visible
- 7.0 = decent enhanced result, visibly improved from baseline
- 7.5 = strong enhanced result, polished and social-media suitable
- 8.0 = excellent GlowRate output: premium consumer result, post-worthy / profile-worthy, identity-safe, clearly better than baseline, clean execution
- 8.5 = outstanding social/profile output: highly polished, strong visual impact, very few flaws
- 9.0+ = rare near-flawless enhancement — reserve for truly exceptional results only

## SUBCRITERIA SCORING — IMAGE 2
Score each subcriterion of IMAGE 2 on its own visible evidence:
- sharpness 8+ = crisp detail on face and key features, clean edges, accurate focus maintained
- denoise_quality 8+ = noise removed cleanly with natural micro-texture preserved, no plastic skin
- exposure 8+ = well-balanced highlights and shadows, face well-exposed with preserved skin detail
- resolution 8+ = fine details intact, no compression artifacts, pixel-level sharpness on face
- osteological 8+ = clearly realistic, well-proportioned face; no visible AI deformation
- skin_texture 8+ = natural smoothing with micro-texture cues preserved, no waxy or plastic skin
- skin_tone 8+ = consistent flattering tone throughout, no color cast
- feature_fidelity 8+ = eyes, nose, mouth clearly recognizable, no morphological drift
- color_harmony 8+ = balanced coherent palette; no oversaturation, skin and environment colors unified
- depth_bokeh 8+ = natural-looking depth falloff with clean edges, no halo or cutout artifacts
- composition 8+ = subject well-positioned, strong visual structure, clean framing
- visual_pop 8+ = subject commands attention, premium contrast and vibrancy, no cheap glow/HDR artifacts
- lighting_match 8+ = coherent light direction and temperature; flattering; no mixed-source artifacts
- background_logic 8+ = background looks premium, contextually clean, visually coherent with subject
- outfit_coherence 8+ = clothing looks clean and contextually appropriate; no AI fabric distortion
- mood_alignment 8+ = clear consistent emotional tone; expression and background mood reinforce each other

## SUBCRITERIA CALIBRATION — IMAGE 2
Calibrate subcriteria for IMAGE 2 relative to its purpose as a GlowRate consumer enhancement output.
A subcriterion that is genuinely excellent for a consumer social/profile output earns 8.0–9.0 for that criterion.
Use the comparison with IMAGE 1 to understand the improvement context, but score IMAGE 2 criteria independently.
A well-executed AI enhancement with clean skin, good sharpness, and coherent lighting can score 8.0+ on those criteria.

## IDENTITY — IMAGE 2
Do NOT penalize intentional retouching (skin smoothing, color grading, lighting) in IMAGE 2 as identity loss.
Penalize only: visible face morphology drift, changed facial features, plastic/waxy skin, unnatural proportions.

CRITICAL: Return ONLY valid JSON. NO markdown. NO explanation outside JSON.

JSON SCHEMA (STRICT — return BOTH images):
{
  "before": {
    "identity":   { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "osteological": <0-10>, "skin_texture": <0-10>, "skin_tone": <0-10>, "feature_fidelity": <0-10> } },
    "theme":      { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "lighting_match": <0-10>, "background_logic": <0-10>, "outfit_coherence": <0-10>, "mood_alignment": <0-10> } },
    "aesthetics": { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "color_harmony": <0-10>, "depth_bokeh": <0-10>, "composition": <0-10>, "visual_pop": <0-10> } },
    "technical":  { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "sharpness": <0-10>, "denoise_quality": <0-10>, "exposure": <0-10>, "resolution": <0-10> } },
    "final_score": <0-10>
  },
  "after": {
    "identity":   { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "osteological": <0-10>, "skin_texture": <0-10>, "skin_tone": <0-10>, "feature_fidelity": <0-10> } },
    "theme":      { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "lighting_match": <0-10>, "background_logic": <0-10>, "outfit_coherence": <0-10>, "mood_alignment": <0-10> } },
    "aesthetics": { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "color_harmony": <0-10>, "depth_bokeh": <0-10>, "composition": <0-10>, "visual_pop": <0-10> } },
    "technical":  { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "sharpness": <0-10>, "denoise_quality": <0-10>, "exposure": <0-10>, "resolution": <0-10> } },
    "final_score": <0-10>
  }
}`;

  const userPrompt = `GLOWRATE PAIRED EVALUATION${derivativeCtx}${intensityCtx}

IMAGE 1 = BEFORE (original/raw consumer photo — score on BEFORE scale)
IMAGE 2 = AFTER (GlowRate-enhanced output — score on AFTER/GlowRate product scale)

Score each image across all 16 subcriteria independently using the two separate scales.
Use IMAGE 1 as context to understand what was improved, but score each image's subcriteria on visible evidence.
AFTER score of 8.0 = excellent GlowRate consumer enhancement: post-worthy, identity-safe, clearly better.
AFTER score of 9.0+ = near-flawless consumer enhancement — very rare.
BEFORE score of 8.0 = already excellent original photo before any enhancement.

Return ONLY the JSON object with both "before" and "after" keys.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [
        { text: userPrompt },
        { inline_data: { mime_type: beforeMime, data: cleanBefore } },
        { inline_data: { mime_type: afterMime,  data: cleanAfter  } },
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 8192,
      thinkingConfig: { thinkingLevel: 'low' },
    }
  };

  const response = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'scorePairedHeroImages');

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`[PairedScoring] No JSON in response: ${text.substring(0, 200)}`);
  }

  const parsed = JSON.parse(jsonMatch[0]);
  if (!parsed.before || !parsed.after) {
    throw new Error(`[PairedScoring] Response missing before/after keys: ${JSON.stringify(Object.keys(parsed))}`);
  }

  const validatedBefore = validateEvaluationScores(parsed.before);
  const validatedAfter  = validateEvaluationScores(parsed.after);

  const avg05 = (a: number, b: number, c: number, d: number): number =>
    Math.round(((a + b + c + d) / 4) * 2) / 2;

  for (const v of [validatedBefore, validatedAfter]) {
    v.identity.score   = avg05(v.identity.subScores.osteological,   v.identity.subScores.skin_texture,     v.identity.subScores.skin_tone,        v.identity.subScores.feature_fidelity);
    v.theme.score      = avg05(v.theme.subScores.lighting_match,     v.theme.subScores.background_logic,    v.theme.subScores.outfit_coherence,    v.theme.subScores.mood_alignment);
    v.aesthetics.score = avg05(v.aesthetics.subScores.color_harmony, v.aesthetics.subScores.depth_bokeh,    v.aesthetics.subScores.composition,    v.aesthetics.subScores.visual_pop);
    v.technical.score  = avg05(v.technical.subScores.sharpness,      v.technical.subScores.denoise_quality, v.technical.subScores.exposure,        v.technical.subScores.resolution);

    v.final_score = Math.round((
      v.identity.score   * weights.identity   +
      v.theme.score      * weights.theme      +
      v.aesthetics.score * weights.aesthetics +
      v.technical.score  * weights.technical
    ) * 10) / 10;
  }

  console.log(`[PairedScoring] ✅ BEFORE=${validatedBefore.final_score} AFTER=${validatedAfter.final_score} gain=${Math.round((validatedAfter.final_score - validatedBefore.final_score) * 10) / 10}`);

  return { before: validatedBefore, after: validatedAfter };
}

/**
 * 🎯 HYBRID HERO SCORING — strict single-image before + paired after
 *
 * Problem: paired evaluator inflates BEFORE because identity subcriteria (40% weight)
 * score 7.5–8.5 for any real face — a raw selfie IS a real face with intact natural features.
 *
 * Solution: two separate Gemini calls with distinct scales and contexts:
 * - Call 1: BEFORE — single image only, strict raw photo quality scale, no paired context
 * - Call 2: AFTER  — both images for comparison context, GlowRate product scale (after only)
 */
export async function scoreHybridBeforeAfterImages(
  apiKey: string,
  beforeBase64: string,
  afterBase64: string,
  derivative?: string,
  intensity?: 'subtle' | 'balanced' | 'intense'
): Promise<{ before: EvaluationScores; after: EvaluationScores }> {
  const cleanBefore = beforeBase64.replace(/^data:image\/\w+;base64,/, '');
  const beforeMime  = beforeBase64.match(/^data:(image\/\w+);base64,/)?.[1] ?? 'image/jpeg';
  const cleanAfter  = afterBase64.replace(/^data:image\/\w+;base64,/, '');
  const afterMime   = afterBase64.match(/^data:(image\/\w+);base64,/)?.[1]  ?? 'image/jpeg';

  const weights = { identity: 0.40, theme: 0.15, aesthetics: 0.25, technical: 0.20 };
  const derivativeCtx = derivative ? `\nUSE CONTEXT: "${derivative}"` : '';
  const intensityCtx  = intensity  ? `\nINTENSITY: ${intensity.toUpperCase()}` : '';

  const avg05 = (a: number, b: number, c: number, d: number): number =>
    Math.round(((a + b + c + d) / 4) * 2) / 2;

  const applyDeterministicScores = (v: EvaluationScores): void => {
    v.identity.score   = avg05(v.identity.subScores.osteological,   v.identity.subScores.skin_texture,     v.identity.subScores.skin_tone,        v.identity.subScores.feature_fidelity);
    v.theme.score      = avg05(v.theme.subScores.lighting_match,     v.theme.subScores.background_logic,    v.theme.subScores.outfit_coherence,    v.theme.subScores.mood_alignment);
    v.aesthetics.score = avg05(v.aesthetics.subScores.color_harmony, v.aesthetics.subScores.depth_bokeh,    v.aesthetics.subScores.composition,    v.aesthetics.subScores.visual_pop);
    v.technical.score  = avg05(v.technical.subScores.sharpness,      v.technical.subScores.denoise_quality, v.technical.subScores.exposure,        v.technical.subScores.resolution);
    v.final_score = Math.round((
      v.identity.score   * weights.identity   +
      v.theme.score      * weights.theme      +
      v.aesthetics.score * weights.aesthetics +
      v.technical.score  * weights.technical
    ) * 10) / 10;
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  // ─── CALL 1: STRICT SINGLE-IMAGE BEFORE SCORER ─────────────────────────────
  const beforeSystemInstruction = `You are an elite image quality assessor evaluating a RAW CONSUMER PHOTO before any AI enhancement.

Judge this image as a standalone photo on its own visible quality — NOT relative to any enhanced version.
Score only what is observable in this single image. Use the BEFORE RAW PHOTO SCALE:

- 0.0–3.0: Severely compromised — unusable: heavy motion blur, extreme underexposure/overexposure, broken framing, severe focus failure
- 3.0–4.5: Weak — significant visible flaws: soft focus, harsh or flat lighting, strong noise, awkward composition, obvious artifacts
- 4.5–5.5: Below average consumer selfie — visible limitations, limited usability for social/profile purposes
- 5.5–6.5: Ordinary consumer selfie — usable, clear room for improvement, typical phone camera quality
- 6.5–7.5: Decent consumer photo — solid technical quality, some good qualities but still improvable
- 7.5–8.5: Already good raw photo — strong natural qualities, limited headroom for improvement
- 8.5–10.0: Rare, already excellent before any enhancement

Be calibrated and willing to score below 5 for weak consumer photos.
Use the full range. Do NOT cluster around 6 or 7. Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.

SCORING WEIGHTS: Identity: 40% | Theme: 15% | Aesthetics: 25% | Technical: 20%
final_score MUST equal: (identity.score × 0.40) + (theme.score × 0.15) + (aesthetics.score × 0.25) + (technical.score × 0.20)

CRITICAL: Return ONLY valid JSON. NO markdown. NO explanation outside JSON.

JSON SCHEMA (STRICT):
{
  "identity":   { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "osteological": <0-10>, "skin_texture": <0-10>, "skin_tone": <0-10>, "feature_fidelity": <0-10> } },
  "theme":      { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "lighting_match": <0-10>, "background_logic": <0-10>, "outfit_coherence": <0-10>, "mood_alignment": <0-10> } },
  "aesthetics": { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "color_harmony": <0-10>, "depth_bokeh": <0-10>, "composition": <0-10>, "visual_pop": <0-10> } },
  "technical":  { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "sharpness": <0-10>, "denoise_quality": <0-10>, "exposure": <0-10>, "resolution": <0-10> } },
  "final_score": <weighted average 0-10>
}`;

  const beforeUserPrompt = `BEFORE RAW PHOTO SCORING${derivativeCtx}${intensityCtx}

Score this single raw consumer photo as a standalone image.
Do NOT assume or reference any enhanced version. Score only what is visible.
Score 5.0–6.5 for an ordinary consumer selfie. Score 3.5–5.0 for weak photos. Score below 3.5 for severely unusable photos.

Return ONLY the JSON object.`;

  const beforePayload = {
    contents: [{ parts: [
      { text: beforeUserPrompt },
      { inline_data: { mime_type: beforeMime, data: cleanBefore } },
    ]}],
    systemInstruction: { parts: [{ text: beforeSystemInstruction }] },
    generationConfig: { temperature: 0.3, maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: 'low' } },
  };

  const beforeResponse = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(beforePayload),
  }, 'scoreHybridBeforeAfterImages:before');

  const beforeData = await beforeResponse.json();
  const beforeText = beforeData.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const beforeMatch = beforeText.match(/\{[\s\S]*\}/);
  if (!beforeMatch) throw new Error(`[HybridScoring] No JSON in before response: ${beforeText.substring(0, 200)}`);

  const validatedBefore = validateEvaluationScores(JSON.parse(beforeMatch[0]));
  applyDeterministicScores(validatedBefore);

  // ─── CALL 2: PAIRED AFTER SCORER (both images for context, after output only) ──
  const afterSystemInstruction = `You are an elite quality assessor for GlowRate, an AI-powered portrait enhancement app.

You are shown IMAGE 1 (original/before) and IMAGE 2 (GlowRate-enhanced output).
Your task: score IMAGE 2 as the final consumer enhancement product.

Use IMAGE 1 as context to understand what was improved — but score IMAGE 2 on its OWN visible quality.

## IMAGE 2 — AFTER SCALE (GlowRate enhancement quality, absolute consumer output):
- 0–4: Failed/unusable — severe AI artifacts, identity destroyed, broken anatomy, unusable output
- 4–5: Very weak — heavy artifacts, plasticity, significant flaw introduced or left unfixed
- 5–6: Weak or mediocre — visible flaws, limited usability, below-average consumer result
- 6–7: Okay/decent — usable for casual sharing, visible improvement but limited polish
- 7–7.5: Good result — clearly improved, social-media suitable
- 7.5–8.0: Strong result — polished, clean, post-worthy
- 8.0–8.5: Excellent output — premium consumer result, profile-worthy, identity-safe, clean execution
- 8.5–9.0: Outstanding output — highly polished, strong visual impact, very few visible flaws
- 9.0+: Rare near-flawless — reserve for truly exceptional results only

## SUBCRITERIA SCORING — IMAGE 2
Score each subcriterion on its own visible evidence:
- sharpness 8+ = crisp detail on face and key features, clean edges, accurate focus maintained
- denoise_quality 8+ = noise removed cleanly with natural micro-texture preserved, no plastic skin
- exposure 8+ = well-balanced highlights and shadows, face well-exposed with preserved skin detail
- resolution 8+ = fine details intact, no compression artifacts, pixel-level sharpness on face
- osteological 8+ = clearly realistic, well-proportioned face; no visible AI deformation
- skin_texture 8+ = natural smoothing with micro-texture cues preserved, no waxy or plastic skin
- skin_tone 8+ = consistent flattering tone throughout, no color cast
- feature_fidelity 8+ = eyes, nose, mouth clearly recognizable, no morphological drift
- color_harmony 8+ = balanced coherent palette; no oversaturation, skin and environment colors unified
- depth_bokeh 8+ = natural-looking depth falloff with clean edges, no halo or cutout artifacts
- composition 8+ = subject well-positioned, strong visual structure, clean framing
- visual_pop 8+ = subject commands attention, premium contrast and vibrancy, no cheap glow/HDR artifacts
- lighting_match 8+ = coherent light direction and temperature; flattering; no mixed-source artifacts
- background_logic 8+ = background looks premium, contextually clean, visually coherent with subject
- outfit_coherence 8+ = clothing looks clean and contextually appropriate; no AI fabric distortion
- mood_alignment 8+ = clear consistent emotional tone; expression and background mood reinforce each other

A bad or mediocre result can score below 6 on any criterion. No artificial floor.
A well-executed AI enhancement with clean skin, good sharpness, and coherent lighting can score 8.0+ on those criteria.
Do NOT penalize intentional retouching (smoothing, color grading, lighting) as identity loss.
Penalize only: face morphology drift, changed features, plastic/waxy skin, unnatural proportions.

SCORING WEIGHTS: Identity: 40% | Theme: 15% | Aesthetics: 25% | Technical: 20%
final_score MUST equal: (identity.score × 0.40) + (theme.score × 0.15) + (aesthetics.score × 0.25) + (technical.score × 0.20)

CRITICAL: Return ONLY valid JSON for IMAGE 2. NO markdown. NO explanation outside JSON.

JSON SCHEMA (STRICT — IMAGE 2 ONLY):
{
  "identity":   { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "osteological": <0-10>, "skin_texture": <0-10>, "skin_tone": <0-10>, "feature_fidelity": <0-10> } },
  "theme":      { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "lighting_match": <0-10>, "background_logic": <0-10>, "outfit_coherence": <0-10>, "mood_alignment": <0-10> } },
  "aesthetics": { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "color_harmony": <0-10>, "depth_bokeh": <0-10>, "composition": <0-10>, "visual_pop": <0-10> } },
  "technical":  { "score": <0-10>, "reasoning": "<1-2 sentences>", "subScores": { "sharpness": <0-10>, "denoise_quality": <0-10>, "exposure": <0-10>, "resolution": <0-10> } },
  "final_score": <weighted average 0-10>
}`;

  const afterUserPrompt = `GLOWRATE AFTER SCORING${derivativeCtx}${intensityCtx}

IMAGE 1 = BEFORE (original — use for context only, do NOT score it)
IMAGE 2 = AFTER (GlowRate-enhanced output — score this image on the AFTER SCALE)

A bad or mediocre result can score below 6. A good result is 7+. Excellent is 8+. 9+ is rare.

Return ONLY the JSON object for IMAGE 2.`;

  const afterPayload = {
    contents: [{ parts: [
      { text: afterUserPrompt },
      { inline_data: { mime_type: beforeMime, data: cleanBefore } },
      { inline_data: { mime_type: afterMime,  data: cleanAfter  } },
    ]}],
    systemInstruction: { parts: [{ text: afterSystemInstruction }] },
    generationConfig: { temperature: 0.3, maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: 'low' } },
  };

  const afterResponse = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(afterPayload),
  }, 'scoreHybridBeforeAfterImages:after');

  const afterData = await afterResponse.json();
  const afterText = afterData.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
  const afterMatch = afterText.match(/\{[\s\S]*\}/);
  if (!afterMatch) throw new Error(`[HybridScoring] No JSON in after response: ${afterText.substring(0, 200)}`);

  const validatedAfter = validateEvaluationScores(JSON.parse(afterMatch[0]));
  applyDeterministicScores(validatedAfter);

  console.log(`[HybridScoring] ✅ BEFORE=${validatedBefore.final_score} AFTER=${validatedAfter.final_score} gain=${Math.round((validatedAfter.final_score - validatedBefore.final_score) * 10) / 10}`);

  return { before: validatedBefore, after: validatedAfter };
}

/**
 * ✅ GEMINI 2.0 FLASH - COMPLETE IMAGE ANALYSIS
 *
 * Full analysis for initial image scoring including:
 * - 4-factor scores (theme, technical, aesthetic, preservation)
 * - Metadata (explanation, advice, suggested mode, confidence, reasoning)
 * - 4 recipe strategies with descriptions and technical focuses
 *
 * Replaces callReplicateVision() in analyze-image function.
 *
 * Performance: <2s (vs 40-120s with Llama cold start)
 */
export async function callGeminiVisionForAnalysis(
  imageBase64: string,
  category: string,
  subCategory: string,
  mode: string,
  userLanguage: string = 'fr',
  derivatives?: string[], // 🎯 BUG FIX #4: Add derivatives for contextual strategies
  customSystemPrompt?: string, // 🧠 GOLDEN MASTER: Custom system prompt with 5 Universal Laws
  removalPoints?: Array<{ x: number; y: number; id: string }>, // 🎯 v9.6 MAGIC ERASER: Points marked for surgical removal
  derivativeWeights?: Record<string, number> // 🔀 v19.1: Multi-derivative blend weights
): Promise<string> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error('Gemini API key not configured (checked GEMINI_API_KEY then GOOGLE_API_KEY)');
  }

  // ========================================
  // 🧠 GOLDEN MASTER v2.1.0 - PROOF OF PASSAGE
  // ========================================
  console.log('🧠 [aiClient] callGeminiVisionForAnalysis CALLED');
  console.log('🧠 [aiClient] Received System Prompt length:', customSystemPrompt?.length || 0);

  if (customSystemPrompt && customSystemPrompt.includes('5 UNIVERSAL LAWS')) {
    console.log('✅ [aiClient] GOLDEN MASTER PROMPT DETECTED (5 Universal Laws)');
    console.log('✅ [aiClient] LAW 1 (SPACE):', customSystemPrompt.includes('LAW OF SPACE') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 2 (MATTER):', customSystemPrompt.includes('LAW OF MATTER') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 3 (INTENSITY):', customSystemPrompt.includes('LAW OF INTENSITY') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 4 (GROUP):', customSystemPrompt.includes('LAW OF GROUP') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 5 (TRUTH):', customSystemPrompt.includes('LAW OF TRUTH') ? 'PRESENT' : 'MISSING');
  } else if (customSystemPrompt) {
    console.warn('⚠️ [aiClient] Custom prompt received but NOT Golden Master format');
    console.warn('⚠️ [aiClient] Prompt preview:', customSystemPrompt.substring(0, 200) + '...');
  } else {
    console.error('❌ [aiClient] WARNING: Running with DEFAULT prompt (Not Golden Master)');
    console.error('❌ [aiClient] This means analyze-image did NOT pass the Golden Master Prompt');
  }

  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  // 🧠 v8.0.13: CRITICAL FIX - exampleOutput MUST include coherentPrompt to match Golden Master format
  // Without coherentPrompt in examples, Gemini might omit it from actual recipes!
  const isFrench = userLanguage === 'fr';
  const exampleOutput = isFrench ? `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "detected_skin_tone": "medium",
  "lighting_conditions": "warm natural window light with golden hour warmth",
  "detected_framing": "MEDIUM_SHOT",
  "detected_gender": "female",
  "gender_confidence": 0.95,
  "detected_age_group": "adult",
  "person_count": 1,
  "explanation": "Portrait de qualité professionnelle avec un éclairage naturel chaud de type golden hour. La composition est équilibrée.",
  "advice_quick": "1. Adoucir légèrement les ombres\\n2. Renforcer la netteté du regard\\n3. Équilibrer les tons chauds",
  "recipes": [
    {
      "index": 0,
      "coherentPrompt": "Subject has warm natural lighting from window on right, creating slight harsh shadow under nose. Soften this shadow with simulated fill light from left at 45°. The skin shows healthy texture with visible pores on cheeks - preserve this authenticity. Correct slight warm cast to neutral 5500K while keeping the golden hour warmth in highlights. Subject's brown eyes need subtle catchlight enhancement.",
      "name": "Portrait Lumière Naturelle",
      "description": "Cette recette adoucit l'ombre sous le nez tout en préservant la texture naturelle de votre peau et la chaleur dorée de l'éclairage naturel de fenêtre.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "coherentPrompt": "Image lacks punch - flat midtones and muted colors. Apply CLAHE micro-contrast to bring out cheekbone definition and jawline. Boost CIE Lab saturation +15% focusing on lip color and eye whites. Subject has distinctive high cheekbones - use rim lighting simulation to accentuate. Preserve exact facial proportions and natural melanin distribution.",
      "name": "Éclat Studio Pro",
      "description": "Renforce le contraste sur vos pommettes distinctives et ravive les couleurs tout en préservant votre teint naturel pour un impact professionnel.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "coherentPrompt": "Background is cluttered with distracting bookshelf. Apply progressive depth blur simulating f/2.8 at 85mm portrait lens. Create smooth bokeh transition starting 30cm behind subject. Keep face razor-sharp with optical clarity. Background colors should harmonize with subject's outfit (blue tones). Maintain exact facial identity and pose.",
      "name": "Douceur Cinématique",
      "description": "Floute l'arrière-plan encombré avec un bokeh crémeux de portrait professionnel tout en gardant votre visage parfaitement net.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "coherentPrompt": "Image shows slight softness, possibly from camera shake or focus miss. Apply deconvolution sharpening to recover iris detail and individual eyelashes. High-pass filter at 1.0px for skin texture without over-sharpening. Correct the subtle blue color cast in shadows to neutral. Subject's freckles are a distinctive feature - preserve and slightly enhance their visibility.",
      "name": "Clarté Optimale",
      "description": "Récupère la netteté perdue dans les yeux et les cils tout en mettant en valeur vos taches de rousseur distinctives.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "staging_suggestions": { "add": [], "remove": [] },
  "technical_diagnosis": { "exposure": "correct", "white_balance": "neutral", "noise_level": "low", "sharpness": "sharp", "corrections_needed": [] },
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Image de bonne qualité technique nécessitant des ajustements légers pour atteindre un rendu professionnel optimal.",
  "visualQualityScore": 7.5
}` : `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "detected_skin_tone": "medium",
  "lighting_conditions": "warm natural window light with golden hour warmth",
  "detected_framing": "MEDIUM_SHOT",
  "detected_gender": "female",
  "gender_confidence": 0.95,
  "detected_age_group": "adult",
  "person_count": 1,
  "explanation": "Professional quality portrait with warm golden hour natural lighting. The composition is balanced.",
  "advice_quick": "1. Soften shadows slightly\\n2. Enhance eye sharpness\\n3. Balance warm tones",
  "recipes": [
    {
      "index": 0,
      "coherentPrompt": "Subject has warm natural lighting from window on right, creating slight harsh shadow under nose. Soften this shadow with simulated fill light from left at 45°. The skin shows healthy texture with visible pores on cheeks - preserve this authenticity. Correct slight warm cast to neutral 5500K while keeping the golden hour warmth in highlights. Subject's brown eyes need subtle catchlight enhancement.",
      "name": "Natural Light Portrait",
      "description": "Softens the shadow under the nose while preserving your natural skin texture and the golden warmth from window lighting.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "coherentPrompt": "Image lacks punch - flat midtones and muted colors. Apply CLAHE micro-contrast to bring out cheekbone definition and jawline. Boost CIE Lab saturation +15% focusing on lip color and eye whites. Subject has distinctive high cheekbones - use rim lighting simulation to accentuate. Preserve exact facial proportions and natural melanin distribution.",
      "name": "Studio Pro Glow",
      "description": "Enhances contrast on your distinctive cheekbones and revives colors while preserving your natural skin tone for professional impact.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "coherentPrompt": "Background is cluttered with distracting bookshelf. Apply progressive depth blur simulating f/2.8 at 85mm portrait lens. Create smooth bokeh transition starting 30cm behind subject. Keep face razor-sharp with optical clarity. Background colors should harmonize with subject's outfit (blue tones). Maintain exact facial identity and pose.",
      "name": "Cinematic Softness",
      "description": "Blurs the cluttered background with creamy professional portrait bokeh while keeping your face perfectly sharp.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "coherentPrompt": "Image shows slight softness, possibly from camera shake or focus miss. Apply deconvolution sharpening to recover iris detail and individual eyelashes. High-pass filter at 1.0px for skin texture without over-sharpening. Correct the subtle blue color cast in shadows to neutral. Subject's freckles are a distinctive feature - preserve and slightly enhance their visibility.",
      "name": "Optimal Clarity",
      "description": "Recovers lost sharpness in eyes and eyelashes while highlighting your distinctive freckles.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "staging_suggestions": { "add": [], "remove": [] },
  "technical_diagnosis": { "exposure": "correct", "white_balance": "neutral", "noise_level": "low", "sharpness": "sharp", "corrections_needed": [] },
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Good technical quality image requiring light adjustments to achieve optimal professional rendering.",
  "visualQualityScore": 7.5
}`;

  const modeGuidance = mode === 'subtle' || mode === 'subtil'
    ? 'SUBTLE mode: Gentle refinements (2 focuses)'
    : mode === 'intense' || mode === 'fort'
    ? 'INTENSE mode: Dramatic transformation (3+ focuses)'
    : 'BALANCED mode: Harmonious improvements (2-3 focuses)';

  // 🧠 GOLDEN MASTER: Use custom system prompt if provided, otherwise fallback to default
  const systemInstruction = customSystemPrompt || `You are an expert image quality assessor and enhancement strategist. Analyze images and provide:
1. Scores on 4 dimensions (0-10 scale, 0.5 increments)
2. Brief explanation and quick advice
3. 4 creative recipe strategies with unique names and descriptions

OUTPUT LANGUAGE: ${isFrench ? 'French (fr)' : 'English (en)'}
CRITICAL: ALL text fields MUST be in ${isFrench ? 'FRENCH' : 'ENGLISH'}.

Return ONLY valid JSON matching the example structure. NO markdown, NO explanations.`;

  // 🎯 BUG FIX #4 + v19.1: Build contextual examples based on subCategory and derivatives
  const isMultiDerivative = derivatives && derivatives.length >= 2 && derivativeWeights;
  const derivativeContext = derivatives && derivatives.length > 0 ? derivatives[0] : null;

  const subCategoryFocus = (() => {
    const sub = subCategory.toLowerCase();
    if (sub.includes('hair') || sub.includes('coiff')) {
      return isFrench ? 'cheveux (texture, volume, brillance)' : 'hair (texture, volume, shine)';
    } else if (sub.includes('face') || sub.includes('visage')) {
      return isFrench ? 'visage (peau, traits faciaux, regard)' : 'face (skin, facial features, gaze)';
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      return isFrench ? 'maquillage (couleurs makeup, définition yeux/lèvres)' : 'makeup (makeup colors, eye/lip definition)';
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      return isFrench ? 'vêtements (texture tissu, couleurs, style)' : 'clothing (fabric texture, colors, style)';
    } else if (sub.includes('background') || sub.includes('arrière') || sub.includes('environment')) {
      return isFrench ? 'arrière-plan (transformation environnement, profondeur, ambiance)' : 'background (environment transformation, depth, ambiance)';
    } else if (sub.includes('whole') || sub.includes('toute') || sub.includes('complete')) {
      return isFrench ? 'image complète (équilibre tous aspects)' : 'whole image (balance all aspects)';
    } else {
      return subCategory;
    }
  })();

  // v19.1 + v28.1c: Multi-derivative compact notation with STRICT proportionality enforcement
  const derivativeGuidance = (() => {
    if (isMultiDerivative) {
      const sorted = derivatives!.slice(0, 3)
        .map(d => ({ name: d, weight: derivativeWeights![d] || Math.round(100 / derivatives!.length) }))
        .sort((a, b) => b.weight - a.weight);
      const blend = sorted.map(d => `${d.name} (${d.weight}%)`).join(' + ');
      const primary = sorted[0];
      const secondaries = sorted.slice(1);
      const secondaryWarning = secondaries
        .filter(d => d.weight < 30)
        .map(d => `"${d.name}" at ${d.weight}% = BARELY VISIBLE, a subtle accent AT MOST — do NOT let it define the image`)
        .join('. ');
      return isFrench
        ? `\n🔀 **CONTEXTE HYBRIDE — PROPORTIONS STRICTES : ${blend}**\n⚠️ RÈGLE ABSOLUE : "${primary.name}" à ${primary.weight}% DÉFINIT l'esthétique globale. Les recettes doivent être à ${primary.weight}% "${primary.name}" visuellement.\n${secondaryWarning ? `⛔ ${secondaryWarning}.` : ''}\nLes dérivés secondaires apportent une SUBTILE influence (couleur, ambiance) DANS LE CADRE de "${primary.name}". Ils ne doivent JAMAIS dominer visuellement.`
        : `\n🔀 **HYBRID CONTEXT — STRICT PROPORTIONS: ${blend}**\n⚠️ ABSOLUTE RULE: "${primary.name}" at ${primary.weight}% DEFINES the overall aesthetic. Recipes must be ${primary.weight}% "${primary.name}" visually.\n${secondaryWarning ? `⛔ ${secondaryWarning}.` : ''}\nSecondary derivatives add SUBTLE influence (color shift, mood hint) WITHIN "${primary.name}"'s framework. They must NEVER dominate visually.`;
    }
    if (derivativeContext) {
      return isFrench
        ? `\n🎯 **CONTEXTE D'UTILISATION : ${derivativeContext}**\nL'utilisateur veut optimiser cette image pour "${derivativeContext}".\nTes 4 recettes DOIVENT être adaptées à ce contexte spécifique.\nAjuste tes recettes en conséquence pour maximiser l'impact pour "${derivativeContext}".`
        : `\n🎯 **USE CONTEXT: ${derivativeContext}**\nUser wants to optimize this image for "${derivativeContext}".\nYour 4 recipes MUST be adapted to this specific context.\nAdjust your recipes accordingly to maximize impact for "${derivativeContext}".`;
    }
    return '';
  })();

  // 🧠 v10.6 MIRROR SYNC: Force Gemini to analyze using EXACT 16-POINT GRID that matches Quantum Scoring
  // This creates "MIROIR" synchronization: Analysis = Scoring criteria
  const brainWakeUp = `
═══════════════════════════════════════════════════════════════════════════════
🧠 STEP 1: 16-POINT DIAGNOSTIC SCAN (MIRROR GRID - DO THIS FIRST)
═══════════════════════════════════════════════════════════════════════════════
ROLE: Lead Retoucher & Optical Engineer.
TASK: Analyze source image using EXACT 16-point grid. Identify weaknesses for targeted fixes.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 IDENTITY (Biometric Integrity) - Score each 0-10:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Osteological: Is bone structure clear or distorted? (jaw, cheekbones, skull shape)
• Skin Texture: Is grain natural or waxy/plastic/noisy? (pores, micro-detail)
• Skin Tone: Is melanin accurate? Any unnatural tint? (green/magenta cast)
• Feature Fidelity: Are eyes/nose/mouth proportions preserved? (no morphing)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎭 THEME (Contextual Logic) - Score each 0-10:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Lighting Match: Does subject lighting match background? (direction, intensity)
• Background Logic: Is setting coherent? (indoor/outdoor consistency)
• Outfit Coherence: Does clothing match context? (formal/casual alignment)
• Mood Alignment: Is emotion appropriate for ${derivativeContext || 'intended use'}?

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎨 AESTHETICS (Visual Appeal) - Score each 0-10:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Color Harmony: Are colors balanced? (complementary, analogous, or clashing)
• Depth/Bokeh: Is depth of field realistic? (f-stop simulation, subject isolation)
• Composition: Is framing professional? (rule of thirds, headroom, lead room)
• Visual Pop: Does image stand out? (micro-contrast, punch, vibrance)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔧 TECHNICAL (Signal Quality) - Score each 0-10:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Sharpness: Is focus perfect? (motion blur, soft focus, camera shake)
• Denoise Quality: Is there artifacting? (banding, noise, compression)
• Exposure: Is dynamic range optimized? (clipped highlights, crushed shadows)
• Resolution: Are fine details preserved? (upscale artifacts, JPEG blocking)

🎯 IDENTIFY THE 2-3 LOWEST SCORING CRITERIA. These are your FIX TARGETS.

═══════════════════════════════════════════════════════════════════════════════
🎨 STEP 2: WRITE coherentPrompt (STRUCTURED FORMAT - ANTI-POLLUTION)
═══════════════════════════════════════════════════════════════════════════════

⚠️ CRITICAL FORMAT: coherentPrompt must use this EXACT structure:

DIAGNOSIS: [Fix1], [Fix2], [Fix3]. VISUAL: [Image description with physics terms].

━━━ BREAKDOWN ━━━
• DIAGNOSIS: (MAX 3 items) - Concise fix targets from your 16-point scan
  Examples: "Fix Sharpness", "Correct Exposure", "Restore Skin Texture"

• VISUAL: - Directive description for the image generator
  Must include: lighting direction, color temperature, subject features to preserve
  Use physics terms: 5500K, f/2.8, Kelvin, ISO, fill ratio, rim light

━━━ EXAMPLES ━━━
❌ BAD: "Improve lighting, enhance colors, sharpen" (vague, no structure)
❌ BAD: "DIAGNOSIS: The skin texture shows waxy appearance due to..." (too verbose)

✅ GOOD: "DIAGNOSIS: Fix Skin Texture, Correct Exposure. VISUAL: Portrait with harsh overhead 6500K lighting creating eye socket shadows. Apply 45° fill from left. Subject has high cheekbones and brown eyes - preserve exact bone geometry. Lift shadows +0.5EV while keeping skin pores visible."

✅ GOOD: "DIAGNOSIS: Fix Sharpness, Align Lighting. VISUAL: Subject lit by warm 3200K window light from right, background is cooler 5500K. Add subtle rim light separation. Deconvolution sharpen at 1.0px to recover iris detail. Lock facial proportions."

⚠️ KEEP DIAGNOSIS SHORT: Max 3 fixes, max 5 words each. Nano Banana reads this!

═══════════════════════════════════════════════════════════════════════════════
`;

  // 🎯 v9.7 SEMANTIC ERASER: Context-aware removal with intent detection
  const removalInstructions = (removalPoints && removalPoints.length > 0) ? `

═══════════════════════════════════════════════════════════════════════════════
🎯 SEMANTIC ERASER v9.7 (INTELLIGENT CONTEXT-AWARE REMOVAL)
═══════════════════════════════════════════════════════════════════════════════

The user has marked ${removalPoints.length} point(s) on the image:
${JSON.stringify(removalPoints.map(p => ({ x: p.x.toFixed(3), y: p.y.toFixed(3) })))}

Coordinates are NORMALIZED (0,0 = top-left corner, 1,1 = bottom-right corner).

🧠 INTENT DETECTION FOR REMOVAL POINTS:
Look closely at what is under each crosshair (x,y) and CATEGORIZE:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 IF SPOT/STAIN/BLEMISH:
   If the point is on a stain, dirt, or blemish on clothing/surface → CLEAN IT.
   Write: "CLEAN stain on [Clothing Item/Surface]. Keep the item intact."
   Example: "CLEAN coffee stain on white shirt. Preserve shirt fabric texture."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 IF ACCESSORY (Hat, Glasses, Jewelry, Bag):
   Write: "REMOVE [Item Name]. REVEAL [Underlying layer/Skin/Background]."
   Example: "REMOVE sunglasses. REVEAL eyes and eye area naturally."
   Example: "REMOVE hat. REVEAL hair underneath naturally."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 IF CLOTHING (Jacket, Shirt, Coat, Sweater, Dress, Pants) → DEEP REMOVAL:
   ⚠️ Do NOT just say "REMOVE". You must use EXPLICIT STRIP command:
   Write: "STRIP ITEM: [Clothing Name]. REVEAL [Underlying Layer/Skin/Body]. DELETE [Clothing Name] completely from torso/legs."
   Example: "STRIP ITEM: Jacket. REVEAL shirt underneath or bare skin. DELETE jacket completely from shoulders and arms."
   Example: "STRIP ITEM: Sweater. REVEAL t-shirt or skin beneath. DELETE sweater completely from torso."
   Example: "STRIP ITEM: Coat. REVEAL underlying layers. DELETE coat completely from body."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 IF PERSON:
   If the point is on a person → REMOVE PERSON.
   Write: "REMOVE person at [location description]. Fill with background continuation."
   Example: "REMOVE person standing left of subject. Inpaint with matching wall texture."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📌 IF OBJECT/CLUTTER:
   If the point is on an environmental object (sign, trash, cable) → REMOVE OBJECT.
   Write: "REMOVE [Object Name] at [Location]. Extend [surrounding element] seamlessly."
   Example: "REMOVE trash bin in background. Extend grass pattern naturally."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ CRITICAL: All 4 recipes MUST include the appropriate removal instruction in their coherentPrompt!
⚠️ USE THE CORRECT VERB: CLEAN for stains, REMOVE for items/people, REVEAL for what's underneath.
═══════════════════════════════════════════════════════════════════════════════
` : '';

  // 🧠 GOLDEN MASTER: If custom system prompt provided, use enriched brain-wake-up prompt
  const userPrompt = customSystemPrompt
    ? `${brainWakeUp}${removalInstructions}
Now analyze this ${category}/${subCategory} image.${derivativeContext ? ` Use context: "${derivativeContext}".` : ''}

Apply your deep analysis to generate 4 unique recipes. Each coherentPrompt must be the BRIDGE
between what you SEE in this image and what the Image Generator should CREATE.
${removalPoints && removalPoints.length > 0 ? '\n⚠️ REMEMBER: Include SURGICAL REMOVAL instructions in EVERY coherentPrompt!' : ''}

Return ONLY the JSON object. No explanations before or after.`
    : `Analyze this ${category}/${subCategory} image and provide:

**SCORES (0-10, use 0.5 increments):**
1. theme_relevance: Match with "${subCategory}" focus
2. technical_quality: Lighting, exposure, sharpness, noise
3. aesthetic_appeal: Visual appeal, composition, color harmony
4. identity_preservation: Subject recognizability (CRITICAL for portraits/pets)

**METADATA:**
- perceptual_similarity: Estimated similarity to ideal (0.0-1.0)
- explanation: Brief analysis in ${isFrench ? 'French' : 'English'} (2-3 sentences)
- advice_quick: 3 quick tips in ${isFrench ? 'French' : 'English'}, numbered with \\n separators
- suggestedMode: "subtle", "balanced", or "intense"
- confidence: 0.0-1.0
- reasoning: Why this mode in ${isFrench ? 'French' : 'English'} (1 sentence)
- visualQualityScore: Overall quality 0-10

**RECIPES (4 unique enhancement strategies):**
${modeGuidance}

🎯 **CRITICAL FOCUS (SUBCATEGORY): "${subCategory}"**
User specifically wants to focus enhancements on: ${subCategoryFocus}
Your 4 recipes MUST ALL concentrate primarily on "${subCategory}".
At least 3 of 4 recipes MUST have this focus as technical_focus[0] (PRIMARY).${derivativeGuidance}

Available technical focuses: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing

🚨 **CRITICAL: Each recipe MUST have ALL these fields (coherentPrompt is MANDATORY):**
- index: 0-3
- coherentPrompt: 🔴 MANDATORY - English technical instructions (50-150 chars). Contains physics-based vocabulary from Golden Master. This is THE instruction sent to image generator. If omitted, recipe is USELESS.
- name: Creative, SPECIFIC name in ${isFrench ? 'French' : 'English'} that reflects "${subCategory}" focus (NOT generic like "Recipe 1" or "Natural Light Portrait")
- description: SPECIFIC to THIS image AND "${subCategory}" focus AND ${derivativeContext || 'usage'}, 15-30 words, explain WHY relevant for THIS photo in ${isFrench ? 'French' : 'English'}
- technical_focus: Array of 2-3 focuses, with "${subCategory}"-related focus as [0]

⚠️ IF YOU OMIT coherentPrompt FROM ANY RECIPE, THE ENTIRE ANALYSIS WILL FAIL!

Context: ${category}/${subCategory}${derivativeContext ? ` for ${derivativeContext}` : ''}. Language: ${userLanguage}.

**EXAMPLE OUTPUT (GENERIC - ADAPT TO YOUR IMAGE!):**
${exampleOutput}

**YOUR TASK: Analyze THIS image and return JSON following the EXACT structure above.**
**CRITICAL: Output ONLY the JSON object. NO markdown blocks, NO explanations before/after.**
**CRITICAL: Recipe names and descriptions MUST be SPECIFIC to "${subCategory}"${derivativeContext ? ` and "${derivativeContext}"` : ''}, NOT generic!**`;

  console.log(`[callGeminiVisionForAnalysis] [STEP 0/6] entry category=${category}/${subCategory} mode=${mode} lang=${userLanguage} image.b64.bytes=${imageBase64.length} prev_thought_sig=${_lastThoughtSignature ? `yes(len=${_lastThoughtSignature.length})` : 'no'}`);
  console.log('[callGeminiVisionForAnalysis] Starting complete analysis with Gemini 3 Flash...');

  // 🧠 v8.0.13 BRAIN WAKE UP: Log which mode we're using
  if (customSystemPrompt) {
    console.log('🧠 [BRAIN WAKE UP] Using Golden Master + enriched userPrompt with DEEP ANALYSIS instructions');
    console.log('🧠 [BRAIN WAKE UP] userPrompt length:', userPrompt.length, 'chars (should be ~2000+ with brain wake up)');
  } else {
    console.log('⚠️ [FALLBACK] Using default systemInstruction (no Golden Master)');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const basePayload: Record<string, unknown> = {
    contents: [{
      parts: [
        { text: userPrompt },
        { inline_data: { mime_type: "image/jpeg", data: cleanBase64 } }
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.3,  // Gemini 3: keep above 0.2 to avoid looping
      maxOutputTokens: 8192,  // Gemini 3: thinking tokens counted in budget, need room for 4 recipes + thinking
      thinkingConfig: { thinkingLevel: 'minimal' },  // Vision already has detailed 16-point prompt, minimal thinking suffices
    }
  };

  // 🧠 THOUGHT SIGNATURE WRITE: Echo back the previous turn signature so Gemini 3
  // maintains reasoning coherence (multi-turn / tool-use). No-op if no prior signature.
  const payload = buildPayloadWithSignature(basePayload, _lastThoughtSignature);
  const bodyString = JSON.stringify(payload);
  console.log(`[callGeminiVisionForAnalysis] [STEP 1/6] payload.built bytes=${bodyString.length} thought_sig.echoed=${_lastThoughtSignature ? 'yes' : 'no'} thinkingLevel=minimal maxOutputTokens=8192`);

  console.log(`[callGeminiVisionForAnalysis] [STEP 2/6] fetch.start model=${GEMINI_FLASH_MODEL} ts=${new Date().toISOString()}`);
  const fetchStart = Date.now();

  // 🔁 v14: Retry exponential backoff on transient errors
  const response = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: bodyString,
  }, 'callGeminiVisionForAnalysis');

  const fetchDurationMs = Date.now() - fetchStart;
  console.log(`[callGeminiVisionForAnalysis] [STEP 3/6] fetch.end http=${response.status} duration_ms=${fetchDurationMs}`);

  console.log('[callGeminiVisionForAnalysis] [STEP 4/6] parse.start (response.json)');
  const data = await response.json();
  _lastThoughtSignature = extractThoughtSignature(data);
  console.log(`[callGeminiVisionForAnalysis] [STEP 5/6] parse.end thought_sig.captured=${_lastThoughtSignature ? `yes(len=${_lastThoughtSignature.length})` : 'no'}`);

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  console.log(`[callGeminiVisionForAnalysis] [STEP 6/6] response.text length=${text.length} preview="${text.substring(0, 80).replace(/\n/g, ' ')}…"`);

  // Return raw text (will be parsed by analyze-image using existing extractJSON logic)
  return text;
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🍌 v9.2.2: NANO BANANA OPTIMIZER
 * ═══════════════════════════════════════════════════════════════════════════
 * Compresses and optimizes prompts for Nano Banana image generation.
 *
 * WHAT IT DOES:
 * 1. Translates technical Lightroom jargon → Visual descriptions Nano Banana understands
 * 2. Consolidates 8+ LOCKS into 3 MEGA-LOCKS (Identity / Scene / Color)
 * 3. Deduplicates redundant instructions
 * 4. EXCEPTION: V4 PURIST prompts with "D65" or "TECHNICAL REFERENCE" keep technical terms
 *
 * TARGET: ~900 words → ~200 words (75% reduction)
 * ═══════════════════════════════════════════════════════════════════════════
 */
function optimizeForNanoBanana(prompt: string): string {
  const originalLength = prompt.length;

  // ═══════════════════════════════════════════════════════════════════════════
  // 🛡️ V4 PURIST EXCEPTION: Keep ALL technical terms - NO translation allowed
  // This mode is "Puriste" - it needs precise calibration vocabulary
  // ═══════════════════════════════════════════════════════════════════════════
  // v9.2.3: FIXED - Removed overly broad markers that matched V1 prompts
  const v4PuristMarkers = [
    // Primary V4 markers (SPECIFIC to V4 only)
    'D65',                       // White balance reference (V4 specific)
    'V4 THE PURIST',             // Explicit mode name
    'V4 CORRECTOR',              // V4 signature
    'V4 RESTORER',               // V4 signature
    'TECHNICAL REFERENCE',       // Technical mode flag
    'CALIBRATED NEUTRAL',        // Calibration mode (more specific)
    // Technical terms ONLY in V4 context
    'Neutral Grey Card',         // Calibration target (more specific)
    'Color Checker',             // Calibration tool reference
    'Reference Target',          // Calibration vocabulary
    // REMOVED: 'PHYSICS:', 'White Balance', 'Frequency Separation', 'Neutral Grey/Gray'
    // These were too broad and matched V1/V2/V3 prompts!
  ];

  const isV4Purist = v4PuristMarkers.some(marker => prompt.includes(marker));

  if (isV4Purist) {
    const detectedMarker = v4PuristMarkers.find(m => prompt.includes(m));
    console.log(`[NANO-OPTIMIZER] 🔬 V4 PURIST detected (marker: "${detectedMarker}") - SKIPPING all translations`);

    // MINIMAL cleanup ONLY - preserve ALL technical vocabulary
    let optimized = prompt
      // Remove ONLY decorative elements (emojis, special chars)
      .replace(/[•→═▸●🌡️🎯❄️🔥🌅🌧️☀️⚠️🛡️📐🔬🎨💼👤🏖️💍🎉👥🐾🍔🌃🏠🌿📸🎮⚡🌙🔒]/g, '')
      // Remove version tags
      .replace(/v\d+\.\d+(\.\d+)?[a-z]?/gi, '')
      // Clean multiple spaces
      .replace(/\s{2,}/g, ' ')
      .trim();

    console.log(`[NANO-OPTIMIZER] V4 PURIST PRESERVED: ${originalLength} → ${optimized.length} chars`);
    console.log(`[NANO-OPTIMIZER] 🔒 SKIPPED: Dictionary translation, Lock consolidation, Deduplication`);
    return optimized;  // ← EARLY RETURN: Skip ALL other processing
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📚 TECHNICAL → VISUAL DICTIONARY
  // Nano Banana doesn't understand Lightroom terms - translate to visual concepts
  // ═══════════════════════════════════════════════════════════════════════════
  const technicalToVisual: Record<string, string> = {
    // Zone System (Ansel Adams) → Visual descriptions
    'Zone 0': 'pure black',
    'Zone I': 'deep shadows',
    'Zone II': 'dark shadows',
    'Zone III': 'shadow detail',
    'Zone IV': 'dark midtones',
    'Zone V': 'neutral gray',
    'Zone VI': 'light midtones',
    'Zone VII': 'bright areas',
    'Zone VIII': 'highlights',
    'Zone IX': 'bright highlights',
    'Zone X': 'pure white',
    'Zone 0-4': 'shadow regions',
    'Zone 5-6': 'midtone regions',
    'Zone 7-10': 'highlight regions',

    // Lightroom/Technical terms → Visual
    'Micro-contrast': 'fine detail enhancement',
    'micro-contrast': 'fine detail enhancement',
    'High-Pass filter': 'edge sharpening',
    'high-pass': 'edge sharpening',
    'Dodge & Burn': 'selective brightening and darkening',
    'dodge and burn': 'selective brightening and darkening',
    'Frequency Separation': 'skin texture preservation',
    'frequency separation': 'skin texture preservation',
    'Subsurface scattering': 'natural skin glow',
    'subsurface scattering': 'natural skin glow',
    'Split Toning': 'color grading',
    'split toning': 'color grading',
    'Luminosity mask': 'brightness-based selection',
    'luminosity mask': 'brightness-based selection',
    'EV lift': 'exposure increase',
    'ev lift': 'exposure increase',
    '+EV': 'brighter',
    '-EV': 'darker',
    'Kelvin': 'color temperature',
    'kelvin': 'color temperature',
    '2800K': 'warm candlelight',
    '3800K': 'warm indoor light',
    '5500K': 'daylight balanced',
    '6500K': 'cool overcast',
    '8000K': 'cold blue light',
    'D65 reference': 'neutral daylight',
    'Chromatic adaptation': 'color balance',
    'chromatic adaptation': 'color balance',
    'Tint correction': 'green/magenta balance',
    'tint correction': 'green/magenta balance',
    'Black Point': 'shadow depth',
    'black point': 'shadow depth',
    'White Point': 'highlight brightness',
    'white point': 'highlight brightness'
  };

  let optimized = prompt;

  // Apply technical → visual translations
  // v9.2.4: STRICT WORD BOUNDARIES to avoid "Zone I" matching within "Zone II"
  // Sort by length (longest first) to prevent partial matches
  const sortedEntries = Object.entries(technicalToVisual).sort((a, b) => b[0].length - a[0].length);

  for (const [technical, visual] of sortedEntries) {
    // Escape special regex characters and add word boundaries
    const escaped = technical.replace(/[+]/g, '\\+').replace(/[-]/g, '\\-');
    // Use word boundary \b to prevent partial matches
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    optimized = optimized.replace(regex, visual);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔒 LOCK CONSOLIDATION: 8 locks → 3 MEGA-LOCKS
  // ═══════════════════════════════════════════════════════════════════════════
  const lockPatterns = {
    // IDENTITY LOCK (face, body, biometrics)
    identity: [
      /BIOMETRIC[_\s]?LOCK[^.]*\./gi,
      /IDENTITY[_\s]?LOCK[^.]*\./gi,
      /FACIAL[_\s]?LOCK[^.]*\./gi,
      /MORPHOLOGY[_\s]?LOCK[^.]*\./gi,
      /ANTI[_\s]?MORPHING[^.]*\./gi,
      /preserve.*facial.*structure[^.]*\./gi,
      /no.*facial.*changes[^.]*\./gi
    ],
    // SCENE LOCK (composition, framing, background)
    scene: [
      /SCENE[_\s]?LOCK[^.]*\./gi,
      /COMPOSITION[_\s]?LOCK[^.]*\./gi,
      /FRAMING[_\s]?LOCK[^.]*\./gi,
      /BACKGROUND[_\s]?LOCK[^.]*\./gi,
      /preserve.*composition[^.]*\./gi,
      /no.*cropping[^.]*\./gi
    ],
    // COLOR LOCK (thermal, tones, grading)
    color: [
      /FROST[_\s]?LOCK[^.]*\./gi,
      /THERMAL[_\s]?LOCK[^.]*\./gi,
      /COLOR[_\s]?LOCK[^.]*\./gi,
      /WARMTH[_\s]?LOCK[^.]*\./gi,
      /preserve.*color.*integrity[^.]*\./gi,
      /no.*warmth[^.]*\./gi
    ]
  };

  // Remove individual locks (will be replaced by mega-locks)
  let hasIdentityLock = false;
  let hasSceneLock = false;
  let hasColorLock = false;

  for (const pattern of lockPatterns.identity) {
    if (pattern.test(optimized)) hasIdentityLock = true;
    optimized = optimized.replace(pattern, '');
  }
  for (const pattern of lockPatterns.scene) {
    if (pattern.test(optimized)) hasSceneLock = true;
    optimized = optimized.replace(pattern, '');
  }
  for (const pattern of lockPatterns.color) {
    if (pattern.test(optimized)) hasColorLock = true;
    optimized = optimized.replace(pattern, '');
  }

  // Build consolidated MEGA-LOCKS section
  const megaLocks: string[] = [];
  if (hasIdentityLock) {
    megaLocks.push('IDENTITY LOCK: Preserve exact facial structure, features, and proportions');
  }
  if (hasSceneLock) {
    megaLocks.push('SCENE LOCK: Maintain composition, framing, and background elements');
  }
  if (hasColorLock) {
    megaLocks.push('COLOR LOCK: Respect thermal profile and color grading intent');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🧹 DEDUPLICATION + CLEANUP
  // ═══════════════════════════════════════════════════════════════════════════

  // Remove decorative elements
  optimized = optimized
    .replace(/[═▸→●•🌡️🎯❄️🔥🌅🌧️☀️⚠️🛡️📐🔬🎨💼👤🏖️💍🎉👥🐾🍔🌃🏠🌿📸🎮⚡🌙🔒]/g, '')
    .replace(/v\d+\.\d+(\.\d+)?[a-z]?/gi, '')  // Version numbers
    .replace(/\[.*?\]/g, '')  // [brackets]
    .replace(/SPECTRUM ENGINE/gi, '')
    .replace(/DIGITAL DARKROOM/gi, '')
    .replace(/KELVIN-SPECTRUM/gi, '')
    .replace(/Fine Art:/gi, '')
    .replace(/Philosophy:/gi, '')
    .replace(/Technique:/gi, '');

  // Split into lines and deduplicate similar content
  const lines = optimized.split(/[.\n]/).map(l => l.trim()).filter(l => l.length > 5);
  const uniqueLines: string[] = [];
  const seenConcepts = new Set<string>();

  for (const line of lines) {
    // Create a simplified key for comparison (lowercase, no numbers)
    const key = line.toLowerCase().replace(/\d+/g, '').replace(/\s+/g, ' ').substring(0, 30);
    if (!seenConcepts.has(key)) {
      seenConcepts.add(key);
      uniqueLines.push(line);
    }
  }

  // Reconstruct optimized prompt
  optimized = uniqueLines.join('. ');

  // Add mega-locks at the end if any exist
  if (megaLocks.length > 0) {
    optimized += '\n\n' + megaLocks.join('. ') + '.';
  }

  // Final cleanup
  optimized = optimized
    // v9.2.2b: Clean empty parentheses left after version removal
    .replace(/\(\s*-\s*\)/g, '')                    // ( - ) → empty
    .replace(/\([^)]*\s+-\s*\)/g, (match) => {      // (TEXT - ) → (TEXT) or empty
      const content = match.replace(/\s*-\s*\)$/, ')').replace(/^\(|\)$/g, '').trim();
      return content ? `(${content})` : '';
    })
    .replace(/\(\s*\)/g, '')                        // () → empty
    // v9.2.2b: Clean orphan colons after lock names
    .replace(/LOCK\s*:\s*(?=[A-Z])/g, 'LOCK: ')     // Normalize LOCK: spacing
    .replace(/:\s*:/g, ':')                          // :: → :
    // v9.2.2b: Clean orphan dashes
    .replace(/\s+-\s+(?=[A-Z])/g, ' ')              // " - " before capital → " "
    // Original cleanup
    .replace(/\s{2,}/g, ' ')
    .replace(/\.\s*\./g, '.')
    .replace(/,\s*,/g, ',')
    .trim();

  const finalLength = optimized.length;
  const reduction = Math.round((1 - finalLength / originalLength) * 100);

  console.log(`[NANO-OPTIMIZER] 🍌 Optimized: ${originalLength} → ${finalLength} chars (${reduction}% reduction)`);
  console.log(`[NANO-OPTIMIZER] 🔒 MEGA-LOCKS: Identity=${hasIdentityLock}, Scene=${hasSceneLock}, Color=${hasColorLock}`);

  return optimized;
}

/**
 * 🔬 SAFETY GUARDRAILS via Gemini Vision
 * Compare original vs variant to detect over-processing artifacts
 *
 * Replaces Sharp-based computeImageStatistics() which doesn't work in Deno/Edge Functions
 *
 * @param originalBase64 - Original image base64 (with or without data URL prefix)
 * @param variantBase64 - Enhanced variant base64 (with or without data URL prefix)
 * @returns Safety analysis result with acceptance decision
 */
export async function detectOverProcessingWithGemini(
  originalBase64: string,
  variantBase64: string
): Promise<{
  accepted: boolean;
  safetyLevel: 'GREEN' | 'YELLOW' | 'RED';
  severity: number;
  flags: {
    overSaturation: boolean;
    overSharpening: boolean;
    luminanceClipping: boolean;
    unnaturalContrast: boolean;
    artifactIntroduction: boolean;
    syntheticAppearance: boolean;  // v15.1 BU1: Detects "too AI" look
  };
  recommendation: string;
}> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    console.warn('[SafetyGuardrails] ⚠️ No Gemini API key (checked GEMINI_API_KEY then GOOGLE_API_KEY) - skipping safety check');
    return {
      accepted: true,
      safetyLevel: 'GREEN',
      severity: 0,
      flags: {
        overSaturation: false,
        overSharpening: false,
        luminanceClipping: false,
        unnaturalContrast: false,
        artifactIntroduction: false,
        syntheticAppearance: false
      },
      recommendation: '⚠️ Safety check skipped (no API key)'
    };
  }

  // Clean base64 strings (remove data URL prefix if present)
  const cleanOriginal = originalBase64.replace(/^data:image\/\w+;base64,/, '');
  const cleanVariant = variantBase64.replace(/^data:image\/\w+;base64,/, '');

  // v15.1 BU1: Rebalanced from "LENIENT" to "BALANCED" + added syntheticAppearance flag
  const systemPrompt = `You are a BALANCED image quality analyst. Your job is to detect over-processing artifacts and synthetic/AI-generated appearance.

## CONTEXT

This is an AI image enhancement system. The enhanced image is SUPPOSED to look different from the original.
- Color improvements are INTENTIONAL, not artifacts
- Lighting improvements are INTENTIONAL, not artifacts
- Sharpness improvements are INTENTIONAL, not artifacts

However, the result must look like a REAL PHOTOGRAPH, not AI-generated. The goal is professional photo editing, not digital art.

## DETECTION CRITERIA

1. **OVER-SATURATION** (overSaturation):
   - Colors are NEON/FLUORESCENT (not just vibrant)
   - Skin looks ORANGE or MAGENTA (not just warm)
   - ❌ Do NOT flag: Vibrant colors, warm tones, moderate saturation boost

2. **OVER-SHARPENING** (overSharpening):
   - White halos around edges
   - Skin looks like sandpaper/crunchy texture
   - ❌ Do NOT flag: Improved clarity, sharper details

3. **LUMINANCE CLIPPING** (luminanceClipping):
   - Large areas of PURE BLACK with zero detail (>15% of image)
   - Large areas of PURE WHITE with zero detail (>15% of image)
   - ❌ Do NOT flag: Deep shadows, bright highlights, contrast enhancement

4. **UNNATURAL CONTRAST** (unnaturalContrast):
   - Image looks like BAD HDR (cartoon-like, posterized)
   - Midtones are completely destroyed
   - ❌ Do NOT flag: Punchy contrast, cinematic look, professional grading

5. **ARTIFACT INTRODUCTION** (artifactIntroduction):
   - VISIBLE banding/posterization in smooth gradients
   - OBVIOUS AI hallucinations (extra fingers, distorted faces, wrong anatomy)
   - JPEG compression artifacts that weren't in original
   - ❌ Do NOT flag: Style changes, color grading, intentional effects

6. **SYNTHETIC APPEARANCE** (syntheticAppearance):
   - Skin looks PLASTIC, waxy, or unnaturally smooth (lost pores/texture)
   - Overall "uncanny valley" effect — image looks AI-generated, not photographed
   - Lighting is too PERFECT or UNIFORM (lost natural imperfections)
   - Hair/fabric textures look digitally painted rather than captured
   - ❌ Do NOT flag: Professional retouching that preserves skin texture, enhanced lighting that still looks natural

## SEVERITY SCORING

- GREEN (0-20): Image looks like a professional photo edit. Natural appearance preserved.
- YELLOW (21-50): 1-2 issues detected. Image is usable but has noticeable synthetic qualities.
- RED (51-100): Multiple issues that make the image look obviously AI-processed or damaged.

## OUTPUT FORMAT (JSON ONLY)

{
  "severity": <number 0-100>,
  "safetyLevel": "GREEN" | "YELLOW" | "RED",
  "flags": {
    "overSaturation": <boolean>,
    "overSharpening": <boolean>,
    "luminanceClipping": <boolean>,
    "unnaturalContrast": <boolean>,
    "artifactIntroduction": <boolean>,
    "syntheticAppearance": <boolean>
  },
  "recommendation": "<brief explanation>"
}`;

  const userPrompt = `Compare these two images:

**IMAGE 1 (ORIGINAL)**: The source photo before enhancement
**IMAGE 2 (ENHANCED)**: The variant after AI enhancement

Analyze IMAGE 2 for over-processing artifacts compared to IMAGE 1.
Return JSON with severity score and flags.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{
        parts: [
          { text: userPrompt },
          { inline_data: { mime_type: "image/jpeg", data: cleanOriginal } },
          { inline_data: { mime_type: "image/jpeg", data: cleanVariant } }
        ]
      }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.3,  // Gemini 3: keep above 0.2 to avoid looping
        maxOutputTokens: 1024,
        thinkingConfig: { thinkingLevel: 'minimal' },
      }
    };

    console.log('[SafetyGuardrails] 🔬 Calling Gemini Vision for over-processing detection...');

    // 🎯 v14.2: Use fetchWithGeminiRetry for resilient safety checks
    const response = await fetchWithGeminiRetry(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 'detectOverProcessingWithGemini');

    const data = await response.json();
    _lastThoughtSignature = extractThoughtSignature(data);
    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Extract JSON from response (handle markdown code blocks)
    let jsonText = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    // Parse JSON
    const result = JSON.parse(jsonText);

    // Validate and normalize response
    const severity = Math.min(100, Math.max(0, Number(result.severity) || 0));
    const safetyLevel = result.safetyLevel === 'RED' ? 'RED' :
                        result.safetyLevel === 'YELLOW' ? 'YELLOW' : 'GREEN';
    const accepted = safetyLevel !== 'RED';

    const flags = {
      overSaturation: Boolean(result.flags?.overSaturation),
      overSharpening: Boolean(result.flags?.overSharpening),
      luminanceClipping: Boolean(result.flags?.luminanceClipping),
      unnaturalContrast: Boolean(result.flags?.unnaturalContrast),
      artifactIntroduction: Boolean(result.flags?.artifactIntroduction),
      syntheticAppearance: Boolean(result.flags?.syntheticAppearance)  // v15.1 BU1
    };

    const recommendation = result.recommendation ||
                          (accepted ? '✅ Enhancement is natural and safe' : '🚨 Over-processing detected');

    console.log(`[SafetyGuardrails] 📊 Result: ${safetyLevel} (severity: ${severity}/100)`);
    console.log(`[SafetyGuardrails] 🚩 Flags:`, flags);
    console.log(`[SafetyGuardrails] 💡 Recommendation: ${recommendation}`);

    return {
      accepted,
      safetyLevel,
      severity,
      flags,
      recommendation
    };

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('[SafetyGuardrails] ❌ Analysis failed:', errMsg);

    // Fallback: accept the variant (Option A - user's choice)
    return {
      accepted: true,
      safetyLevel: 'GREEN',
      severity: 0,
      flags: {
        overSaturation: false,
        overSharpening: false,
        luminanceClipping: false,
        unnaturalContrast: false,
        artifactIntroduction: false,
        syntheticAppearance: false
      },
      recommendation: `⚠️ Safety check failed (${errMsg}) - accepting variant by default`
    };
  }
}


// ═══════════════════════════════════════════════════════════════════════════
// P1 COMPARATIVE SCORING — prototype v1 (refinement: parent → refined)
// Returns null on any failure — generation continues unblocked.
// Does NOT modify final_score, improvement_delta, or Expert's Choice.
// ═══════════════════════════════════════════════════════════════════════════
export async function scoreComparativeWithGemini(
  beforeBase64: string,
  afterBase64: string,
  context: ComparativeScoringContext
): Promise<ComparativeScore | null> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    console.warn('[P1-Comparative] No Gemini API key — skipping');
    return null;
  }

  const cleanBefore = beforeBase64.replace(/^data:image\/\w+;base64,/, '');
  const cleanAfter = afterBase64.replace(/^data:image\/\w+;base64,/, '');
  if (!cleanBefore || !cleanAfter) {
    console.warn('[P1-Comparative] Missing image data — skipping');
    return null;
  }

  const beforeMime = beforeBase64.match(/^data:(image\/\w+);base64,/)?.[1] ?? 'image/jpeg';
  const afterMime = afterBase64.match(/^data:(image\/\w+);base64,/)?.[1] ?? 'image/png';

  // P1 v2 — Initial generation branch: "The real you, but better"
  // Separate prompt: no target_improvement asked, returns null for that field.
  if (context.isInitialGeneration) {
    const modeLine = context.mode ? `Enhancement mode: ${context.mode}` : '';
    const initialSystemPrompt = `You are a STRICT comparative image quality evaluator for a professional AI photo enhancement system.

## PRODUCT PROMISE
"The real you, but better."

## ROLE
Compare IMAGE 1 (ORIGINAL PHOTO) and IMAGE 2 (GENERATED VARIANT).
Evaluate whether the AI-generated result is GENUINELY a better version of the original photo — not merely different.

## CRITICAL RULES
1. Do NOT reward style change alone. A dramatic restyle is NOT an improvement — it scores 0 or negative.
2. Do NOT reward making the subject look like a different person. Identity drift PENALIZES comparative_delta.
3. Do NOT reward plastic skin, fantasy lighting, fake beauty standards, or synthetic appearance.
4. A generated image that is merely different is NOT necessarily better.
5. If the result overprocesses or loses natural realism, penalize even if technically sharper.
6. NEVER score IMAGE 2 in isolation. Always compare to IMAGE 1.
7. target_improvement is always null for initial generation — do not invent a target criterion.

## EVALUATION CRITERIA
comparative_delta: NET overall improvement (identity preserved + quality improved + natural realism + mode fulfilled)
target_improvement: Always null — no targeted criterion for initial generation.
identity_preservation_delta: Did the subject remain recognizably the same person with natural features?
technical_delta: Did exposure, sharpness, noise reduction, and resolution improve?
aesthetic_delta: Did color harmony, composition, depth, and visual presence improve?
artifact_risk: Any AI artifacts — halos, plastic skin, smearing, cloning, texture hallucination?
mode_fulfillment: Did the result match the intended enhancement mode?

## SCALES — USE EXACTLY THESE VALUES
All *_delta fields: +3 = dramatically better | +2 = clearly better | +1 = slightly better | 0 = no meaningful change | -1 = slightly worse | -2 = clearly worse | -3 = dramatically worse
artifact_risk 0–10: 0 = no visible AI artifacts | 10 = severe image-breaking artifacts
mode_fulfillment 0–10: 0 = completely ignores the mode | 10 = perfectly fulfills the mode
confidence: "high" = clear and unambiguous | "medium" = subtle or uncertain | "low" = near-identical or very different styles

## OUTPUT — JSON ONLY, no markdown wrapper
{
  "comparative_delta": <number -3 to +3>,
  "target_improvement": null,
  "identity_preservation_delta": <number -3 to +3>,
  "technical_delta": <number -3 to +3>,
  "aesthetic_delta": <number -3 to +3>,
  "artifact_risk": <number 0-10>,
  "mode_fulfillment": <number 0-10>,
  "confidence": "high" | "medium" | "low",
  "score_source": "comparative_gemini",
  "compared_against": "original",
  "summary": "<1 sentence: is this genuinely the real you but better, or just different?>"
}`;

    const initialUserPrompt = `IMAGE 1 (BEFORE): ORIGINAL PHOTO (the user's original image)
IMAGE 2 (AFTER): GENERATED VARIANT (the AI-enhanced result)
${modeLine ? '\nContext:\n' + modeLine + '\n' : ''}
Compare IMAGE 2 to IMAGE 1. Evaluate:
1. comparative_delta — NET overall improvement. Is IMAGE 2 genuinely the real person, but better?
2. target_improvement — Set to null. There is no targeted criterion for initial generation.
3. identity_preservation_delta — Did the subject remain the same recognizable person with natural features?
4. technical_delta — Sharpness, exposure, noise, resolution improvement vs IMAGE 1.
5. aesthetic_delta — Color harmony, composition, depth, visual presence improvement vs IMAGE 1.
6. artifact_risk — AI artifacts in IMAGE 2 (halos, plastic skin, smearing, texture hallucination)?
7. mode_fulfillment — Does IMAGE 2 fulfill the ${context.mode ?? 'requested'} enhancement mode?

Return JSON only.`;

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{
          parts: [
            { text: initialUserPrompt },
            { inline_data: { mime_type: beforeMime, data: cleanBefore } },
            { inline_data: { mime_type: afterMime, data: cleanAfter } },
          ]
        }],
        systemInstruction: { parts: [{ text: initialSystemPrompt }] },
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 512,
          thinkingConfig: { thinkingLevel: 'minimal' },
        }
      };

      console.log('[P1v2-Comparative] 🔬 Calling Gemini initial generation comparative scoring...');
      const response = await fetchWithGeminiRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 'scoreComparativeWithGemini');

      const data = await response.json();
      const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

      let jsonText = responseText;
      const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) jsonText = jsonMatch[1].trim();

      const result = JSON.parse(jsonText);

      const clampDeltaInit = (v: unknown): number => {
        const n = Number(v);
        return isNaN(n) ? 0 : Math.min(3, Math.max(-3, n));
      };
      const clamp010Init = (v: unknown): number => {
        const n = Number(v);
        return isNaN(n) ? 5 : Math.min(10, Math.max(0, n));
      };
      const confidenceInit: 'high' | 'medium' | 'low' =
        result.confidence === 'high' ? 'high' : result.confidence === 'medium' ? 'medium' : 'low';

      const comparative: ComparativeScore = {
        comparative_delta: clampDeltaInit(result.comparative_delta),
        target_improvement: null,
        identity_preservation_delta: clampDeltaInit(result.identity_preservation_delta),
        technical_delta: clampDeltaInit(result.technical_delta),
        aesthetic_delta: clampDeltaInit(result.aesthetic_delta),
        artifact_risk: clamp010Init(result.artifact_risk),
        mode_fulfillment: clamp010Init(result.mode_fulfillment),
        confidence: confidenceInit,
        score_source: 'comparative_gemini',
        compared_against: 'original',
        summary: typeof result.summary === 'string' ? result.summary.substring(0, 200) : '',
      };

      console.log(`[P1v2-Comparative] ✅ delta=${comparative.comparative_delta} identity=${comparative.identity_preservation_delta} artifact_risk=${comparative.artifact_risk} conf=${confidenceInit}`);
      return comparative;
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[P1v2-Comparative] Gemini call failed: ${errMsg}`);
      return null;
    }
  }
  // End P1 v2 initial generation branch — refinement logic continues below

  const beforeLabel = context.comparedAgainst === 'parent_variant'
    ? 'PARENT VARIANT (the variant before refinement)'
    : "ORIGINAL PHOTO (the user's original image)";
  const afterLabel = context.comparedAgainst === 'parent_variant'
    ? 'REFINED VARIANT (the result after refinement)'
    : 'GENERATED VARIANT (the AI-enhanced result)';

  const targetLine = context.targetCriterionLabel
    ? `Targeted weakness: ${context.targetCriterionLabel}${context.refinementGoal ? ` (${context.refinementGoal})` : ''}`
    : context.refinementGoal ? `Targeted criterion: ${context.refinementGoal}` : '';
  const parentScoreLine = typeof context.parentSubScoreForTarget === 'number'
    ? `Parent score for targeted criterion: ${context.parentSubScoreForTarget.toFixed(1)}/10`
    : '';
  const secondaryLine = context.secondaryRefinementGoals?.length
    ? `Secondary targets: ${context.secondaryRefinementGoals.join(', ')}`
    : '';
  const modeLine = context.mode ? `Enhancement mode: ${context.mode}` : '';
  const contextBlock = [targetLine, parentScoreLine, secondaryLine, modeLine].filter(Boolean).join('\n');

  const systemPrompt = `You are a STRICT comparative image quality evaluator for a professional AI photo enhancement system.

## ROLE
Compare IMAGE 1 (BEFORE) and IMAGE 2 (AFTER) and evaluate whether the AFTER image is a genuine improvement.

## CRITICAL RULES

1. NEVER score the AFTER image in isolation. Always compare against the BEFORE image.
2. Do NOT reward style change alone. Style changes that do not fix the targeted weakness are neutral (0).
3. comparative_delta is the NET improvement. If the target criterion improves but identity drifts, artifacts appear, or other qualities regress — reduce comparative_delta or make it negative.
4. If the BEFORE image was already strong, the AFTER must be meaningfully better for a positive delta.
5. Do not inflate. Be calibrated and honest.

## SCALES — USE EXACTLY THESE VALUES

All *_delta fields (comparative_delta, target_improvement, identity_preservation_delta, technical_delta, aesthetic_delta):
+3 = dramatically better
+2 = clearly better
+1 = slightly but visibly better
 0 = no meaningful improvement
-1 = slightly worse
-2 = clearly worse
-3 = dramatically worse

artifact_risk 0–10: 0 = no visible AI artifacts, 10 = severe image-breaking artifacts
mode_fulfillment 0–10: 0 = completely ignores the mode, 10 = perfectly fulfills the mode
confidence: "high" = clear and unambiguous | "medium" = subtle or uncertain | "low" = near-identical or very different styles

## OUTPUT — JSON ONLY, no markdown wrapper

{
  "comparative_delta": <number -3 to +3>,
  "target_improvement": <number -3 to +3>,
  "identity_preservation_delta": <number -3 to +3>,
  "technical_delta": <number -3 to +3>,
  "aesthetic_delta": <number -3 to +3>,
  "artifact_risk": <number 0-10>,
  "mode_fulfillment": <number 0-10>,
  "confidence": "high" | "medium" | "low",
  "score_source": "comparative_gemini",
  "compared_against": "${context.comparedAgainst}",
  "summary": "<1 sentence: what changed and net verdict>"
}`;

  const userPrompt = `IMAGE 1 (BEFORE): ${beforeLabel}
IMAGE 2 (AFTER): ${afterLabel}
${contextBlock ? '\nContext:\n' + contextBlock + '\n' : ''}
Compare IMAGE 2 to IMAGE 1. Evaluate:
1. comparative_delta — NET overall improvement. Account for ALL regressions, not just the target criterion.
2. target_improvement — ONLY the targeted criterion (${context.targetCriterionLabel || context.refinementGoal || 'general quality'}). Separate from overall delta.
3. identity_preservation_delta — Did the subject's face/identity stay faithful to IMAGE 1?
4. technical_delta — Sharpness, noise, exposure, resolution vs IMAGE 1.
5. aesthetic_delta — Color harmony, composition, depth vs IMAGE 1.
6. artifact_risk — Any AI artifacts in IMAGE 2 (halos, smearing, cloning, plastic skin)?
7. mode_fulfillment — Does IMAGE 2 fulfill the ${context.mode ?? 'requested'} enhancement mode?

Return JSON only.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{
        parts: [
          { text: userPrompt },
          { inline_data: { mime_type: beforeMime, data: cleanBefore } },
          { inline_data: { mime_type: afterMime, data: cleanAfter } },
        ]
      }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 512,
        thinkingConfig: { thinkingLevel: 'minimal' },
      }
    };

    console.log('[P1-Comparative] 🔬 Calling Gemini comparative scoring...');
    const response = await fetchWithGeminiRetry(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 'scoreComparativeWithGemini');

    const data = await response.json();
    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    let jsonText = responseText;
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonText = jsonMatch[1].trim();

    const result = JSON.parse(jsonText);

    const clampDelta = (v: unknown): number => {
      const n = Number(v);
      return isNaN(n) ? 0 : Math.min(3, Math.max(-3, n));
    };
    const clamp010 = (v: unknown): number => {
      const n = Number(v);
      return isNaN(n) ? 5 : Math.min(10, Math.max(0, n));
    };
    const confidence: 'high' | 'medium' | 'low' =
      result.confidence === 'high' ? 'high' : result.confidence === 'medium' ? 'medium' : 'low';

    const comparative: ComparativeScore = {
      comparative_delta: clampDelta(result.comparative_delta),
      target_improvement: clampDelta(result.target_improvement),
      identity_preservation_delta: clampDelta(result.identity_preservation_delta),
      technical_delta: clampDelta(result.technical_delta),
      aesthetic_delta: clampDelta(result.aesthetic_delta),
      artifact_risk: clamp010(result.artifact_risk),
      mode_fulfillment: clamp010(result.mode_fulfillment),
      confidence,
      score_source: 'comparative_gemini',
      compared_against: context.comparedAgainst,
      summary: typeof result.summary === 'string' ? result.summary.substring(0, 200) : '',
    };

    console.log(`[P1-Comparative] ✅ delta=${comparative.comparative_delta} target=${comparative.target_improvement} artifact_risk=${comparative.artifact_risk} conf=${confidence}`);
    return comparative;
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.warn('[P1-Comparative] ❌ Failed — returning null:', errMsg);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🛠️ MASTER CANVAS UTILITIES — Helper functions for prepareMasterCanvas
// Restored after Replicate removal (were co-located with deleted Replicate fns)
// ═══════════════════════════════════════════════════════════════════════════

function base64ToBytes(base64DataUrl: string): Uint8Array {
  const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
  const binaryString = atob(base64Clean);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64DataUrl(bytes: Uint8Array, mimeType: string = 'image/png'): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

export interface MasterCanvasResult {
  image: string;
  width: number;
  height: number;
}

interface MasterCanvasInstructions {
  subjectDescriptor: string;
  extensionType: string;
  preservationRules: string;
  forbiddenActions: string;
  sacredAnchors?: string;
  textureDirective?: string;
}

function getMasterCanvasInstructions(category: string): MasterCanvasInstructions {
  const catLower = (category || '').toLowerCase();
  if (catLower.includes('selfie') || catLower.includes('portrait') || catLower.includes('headshot') || catLower.includes('beauty')) {
    return {
      subjectDescriptor: 'person (face, body, skin, clothing)',
      extensionType: 'SAME ENVIRONMENT TYPE as original',
      preservationRules: 'Restore epidermal translucency and subsurface scattering (SSS). Preserve vellus hair and unique skin topology. NO smoothing. NO plastic skin.',
      forbiddenActions: 'Do NOT alter facial features, smooth skin, modify clothing, or change pose.',
      sacredAnchors: 'SUBJECT INTEGRITY: The visible subject is part of a unified body. Extensions MUST connect anatomically. No floating parts.',
      textureDirective: 'OPTICAL RESTORATION: Use deconvolution to recover skin micro-texture from original pixels.'
    };
  }
  if (catLower.includes('couple') || catLower.includes('group') || catLower.includes('family')) {
    return {
      subjectDescriptor: 'group of people (all faces, bodies, relative positions)',
      extensionType: 'SAME ENVIRONMENT TYPE as original',
      preservationRules: 'All faces pixel-perfect, relative distances between people, all clothing',
      forbiddenActions: 'Do NOT move any person, change any face, or alter group composition',
      sacredAnchors: 'SUBJECT INTEGRITY: Each person is a unified body. ANTI-FUSION: Members cannot merge or overlap. POSITION LOCK: Physical contact points are IMMUTABLE.'
    };
  }
  if (catLower.includes('fashion') || catLower.includes('outfit') || catLower.includes('clothing')) {
    return {
      subjectDescriptor: 'clothing and outfit (fabric texture, seams, colors, patterns)',
      extensionType: 'surface underneath for flat lay, or studio backdrop for worn clothing',
      preservationRules: 'Fabric weave texture, stitching details, exact color hues, pattern alignment',
      forbiddenActions: 'Do NOT alter fabric texture, change colors, modify garment shape, or add wrinkles'
    };
  }
  if (catLower.includes('food') || catLower.includes('beverage') || catLower.includes('dish')) {
    return {
      subjectDescriptor: 'dish and beverage (food items, garnishes, steam, liquid surface)',
      extensionType: 'table surface, tablecloth, plate edges, surrounding props and cutlery',
      preservationRules: 'Maillard reaction accuracy and liquid surface tension. NO plastic look.',
      forbiddenActions: 'Do NOT modify food appearance, remove garnishes, alter plating composition, or change food colors.',
      textureDirective: 'OPTICAL RESTORATION: Preserve ingredient freshness indicators - water droplets, steam physics, sauce viscosity.'
    };
  }
  if (catLower.includes('product') || catLower.includes('packshot') || catLower.includes('object')) {
    return {
      subjectDescriptor: 'product (packaging, labels, reflections, cast shadows)',
      extensionType: 'studio surface continuation, neutral or contextual background',
      preservationRules: 'Maintain Glass IOR and Metal Fresnel reflections. Protect OCR text areas.',
      forbiddenActions: 'Do NOT alter product shape, blur labels, change reflection angles, or modify shadow direction.'
    };
  }
  if (catLower.includes('pet') || catLower.includes('animal') || catLower.includes('dog') || catLower.includes('cat') || catLower.includes('bird')) {
    return {
      subjectDescriptor: 'animal (fur/feathers texture, eyes, snout, ears, breed-specific markings)',
      extensionType: 'SAME ENVIRONMENT TYPE as original',
      preservationRules: 'Restore individual hair follicle definition using Kajiya-Kay shading. Preserve whisker roots.',
      forbiddenActions: 'Do NOT change fur pattern, alter breed appearance, modify eye color, or reposition limbs.',
      sacredAnchors: 'EAR PROTECTION: Ear tips and edges are SACRED. IRIS LOCK: Iris pigmentation is IMMUTABLE.',
      textureDirective: 'OPTICAL RESTORATION: Use Kajiya-Kay anisotropic shading for fur.'
    };
  }
  if (catLower.includes('architect') || catLower.includes('interior') || catLower.includes('building') || catLower.includes('room')) {
    return {
      subjectDescriptor: 'building or room (architectural lines, windows, doors, furniture)',
      extensionType: 'sky continuation, surrounding environment, floor or ground extension',
      preservationRules: 'Preserve vanishing points and material-correct patina. Maintain structural line integrity.',
      forbiddenActions: 'Do NOT bend straight lines, alter perspective, change window reflections, or move furniture.'
    };
  }
  if (catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('outdoor')) {
    return {
      subjectDescriptor: 'landscape or nature scene (terrain, vegetation, sky, water)',
      extensionType: 'sky continuation, horizon extension, terrain and vegetation continuation',
      preservationRules: 'Horizon line, sky gradient, vegetation patterns, water reflections',
      forbiddenActions: 'Do NOT alter the horizon level, change weather conditions, or modify main landscape features'
    };
  }
  return {
    subjectDescriptor: 'main subject in the center of the image',
    extensionType: 'surrounding background and environment',
    preservationRules: 'Central subject appearance, colors, textures, and position',
    forbiddenActions: 'Do NOT alter the central subject in any way'
  };
}

export async function prepareMasterCanvas(
  originalImageBase64: string,
  targetWidth_input: number,
  targetHeight_input: number,
  removalPoints: Array<{ x: number; y: number; radius?: number }> = [],
  renderMode: 'faithful' | 'creative' = 'faithful',
  detectedFraming: string = 'MEDIUM_SHOT',
  category: string = 'Selfie/Portrait',
  technicalDiagnosis?: { sharpness?: string },  // v13.0: For SMART_RESTORATION_LOCK activation
  environmentType?: 'indoor' | 'outdoor' | 'studio'  // v13.1: For SCENE CONTINUITY LAW
): Promise<MasterCanvasResult | null> {
  // v26.0: Old MC1 cap removed — superseded by DIMENSION GUARD at line ~3382

  console.log(`[MasterCanvas] 🎨 v13.1 MASTER CANVAS HUB - 3 IRON LAWS + SACRED ANCHORS`);
  console.log(`[MasterCanvas] 🎬 Render mode: ${renderMode.toUpperCase()}`);
  console.log(`[MasterCanvas] 📐 Target dimensions: ${targetWidth_input}x${targetHeight_input}`);
  console.log(`[MasterCanvas] 🔍 Detected framing: ${detectedFraming}`);
  console.log(`[MasterCanvas] 📦 Category: ${category}`);
  console.log(`[MasterCanvas] 🏠 Environment type: ${environmentType || 'unknown'}`);
  console.log(`[MasterCanvas] 🧹 Eraser points: ${removalPoints.length}`);
  console.log(`[MasterCanvas] 🔬 Technical diagnosis sharpness: ${technicalDiagnosis?.sharpness || 'unknown'}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 1: Detect source image dimensions
  // ═══════════════════════════════════════════════════════════════════════════
  const sourceDimensions = detectImageDimensions(originalImageBase64);
  if (!sourceDimensions) {
    console.error(`[MasterCanvas] ❌ Failed to detect source image dimensions`);
    return null;
  }
  const sourceWidth = sourceDimensions.width;
  const sourceHeight = sourceDimensions.height;
  console.log(`[MasterCanvas] 📏 Source dimensions: ${sourceWidth}x${sourceHeight}`);

  // v26.0: Allow dimension mutation for OOM guard
  let targetWidth = targetWidth_input;
  let targetHeight = targetHeight_input;

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 1b: CANVAS DIMENSION GUARD v26.0 (OOM PREVENTION)
  // ═══════════════════════════════════════════════════════════════════════════
  const MAX_CANVAS_DIMENSION = 4096;
  if (targetWidth > MAX_CANVAS_DIMENSION || targetHeight > MAX_CANVAS_DIMENSION) {
    const downscale = MAX_CANVAS_DIMENSION / Math.max(targetWidth, targetHeight);
    targetWidth = Math.round(targetWidth * downscale);
    targetHeight = Math.round(targetHeight * downscale);
    console.log(`[MasterCanvas] ⚠️ v26.0 DIMENSION GUARD: Capped to ${targetWidth}x${targetHeight} (max ${MAX_CANVAS_DIMENSION}px per side)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 2: SMART CONTAIN GEOMETRY v13.4 (BREATHING ROOM)
  // ═══════════════════════════════════════════════════════════════════════════
  // v13.4 FIX: Le sujet était trop près des bords ("étouffé")
  // SAFE_ZONE_MULTIPLIER = 0.85 → L'image occupe max 85% du canvas
  // Cela force un "padding artistique" autour du sujet pour une composition équilibrée
  // ═══════════════════════════════════════════════════════════════════════════
  const SAFE_ZONE_MULTIPLIER = 0.90;  // v16.3: Max 90% of canvas (per spec). Reduces gaps ~35% vs 0.85.

  const scaleX = targetWidth / sourceWidth;
  const scaleY = targetHeight / sourceHeight;
  const containScale = Math.min(scaleX, scaleY) * SAFE_ZONE_MULTIPLIER;  // v13.4: Apply breathing room

  const scaledWidth = Math.round(sourceWidth * containScale);
  const scaledHeight = Math.round(sourceHeight * containScale);

  // Position: CENTRÉ sur le canvas
  const offsetX = Math.round((targetWidth - scaledWidth) / 2);
  const offsetY = Math.round((targetHeight - scaledHeight) / 2);

  // Calculate gaps (pixels vides à remplir) - v13.4: Now includes breathing room padding
  const gapLeft = offsetX;
  const gapRight = targetWidth - offsetX - scaledWidth;
  const gapTop = offsetY;
  const gapBottom = targetHeight - offsetY - scaledHeight;

  console.log(`[MasterCanvas] 📐 SMART CONTAIN v16.3 (BREATHING ROOM):`);
  console.log(`[MasterCanvas]    SAFE_ZONE_MULTIPLIER: ${SAFE_ZONE_MULTIPLIER} (subject uses max 90% of canvas)`);
  console.log(`[MasterCanvas]    Scale: ${containScale.toFixed(3)} (with breathing room)`);
  console.log(`[MasterCanvas]    Scaled size: ${scaledWidth}x${scaledHeight}`);
  console.log(`[MasterCanvas]    Position: (${offsetX}, ${offsetY}) - CENTERED`);
  console.log(`[MasterCanvas]    Gaps (inc. padding): L=${gapLeft} R=${gapRight} T=${gapTop} B=${gapBottom}`);

  const hasEraserPoints = removalPoints && removalPoints.length > 0;

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.3: SHARPNESS DETECTION (for IRON LAW 3 — BIOMETRIC DEBLUR)
  // ═══════════════════════════════════════════════════════════════════════════
  const sharpnessLower = (technicalDiagnosis?.sharpness || '').toLowerCase();
  const SHARP_KEYWORDS = ['sharp', 'crisp', 'clear', 'high_sharpness', 'tack_sharp', 'in_focus'];
  const isExplicitlySharp = SHARP_KEYWORDS.some(keyword => sharpnessLower.includes(keyword));
  const BLURRY_KEYWORDS = ['soft', 'motion_blur', 'out_of_focus', 'blurry', 'unfocused', 'fuzzy'];
  const isBlurrySource = BLURRY_KEYWORDS.some(keyword => sharpnessLower.includes(keyword));

  console.log(`[MasterCanvas] 🔍 v13.3 Sharpness detection: "${sharpnessLower}" → ExplicitlySharp: ${isExplicitlySharp}, isBlurrySource: ${isBlurrySource}`);
  console.log(`[MasterCanvas] 🎭 v16.3: Using FLUX Fill Dev (mask-based) — no overlay needed`);

  // Import imagescript
  const { Image, decode } = await import("https://deno.land/x/imagescript@1.2.15/mod.ts");

  // Decode source image
  const sourceBytes = base64ToBytes(originalImageBase64);
  const sourceImage = await decode(sourceBytes) as InstanceType<typeof Image>;

  if (!sourceImage) {
    console.error(`[MasterCanvas] ❌ Failed to decode source image`);
    return null;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 3: EDGE STRETCH v12.8
  // ═══════════════════════════════════════════════════════════════════════════
  // ALGORITHME: Pour chaque gap, prendre la COLONNE/LIGNE de pixels du bord,
  // et l'ÉTIRER pour remplir le vide. Pas de miroir = pas de ghost effect.
  // RÉSULTAT: v26.0 Chromatic Liquefaction — stretched edges are blurred via
  // downscale-upscale trick to destroy semantic structures. Only color temperature
  // and luminance gradients remain. AI sees pure chromatic fog, not duplicable features.
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[MasterCanvas] 📏 EDGE STRETCH v12.8: Filling gaps with stretched edge pixels`);

  // Create master canvas
  const masterCanvas = new Image(targetWidth, targetHeight);

  // Resize source to contain dimensions
  const resizedSource = sourceImage.resize(scaledWidth, scaledHeight);

  // Place centered source first
  masterCanvas.composite(resizedSource, offsetX, offsetY);

  // v16.1 MULTI-PIXEL EDGE SAMPLING: Take 3px strip instead of 1px for richer color context
  const EDGE_SAMPLE_WIDTH = Math.min(3, Math.floor(scaledWidth / 4), Math.floor(scaledHeight / 4)) || 1;

  // ═══════════════════════════════════════════════════════════════════════════
  // v26.0 CHROMATIC LIQUEFACTION: Downscale-upscale blur on stretched zones
  // ═══════════════════════════════════════════════════════════════════════════
  // ImageScript has no blur()/convolve() — use resize down + resize up trick.
  // This destroys semantic structures (faces, edges) while preserving color temperature.
  // blurDiv proportional to gap size: larger gaps get stronger blur.
  // ═══════════════════════════════════════════════════════════════════════════
  const chromaticBlur = (img: InstanceType<typeof Image>, w: number, h: number): InstanceType<typeof Image> => {
    const maxDim = Math.max(w, h);
    if (maxDim <= 60) return img; // Small gaps don't need blur (stretch ratio already low)
    const blurDiv = Math.max(2, Math.round(Math.min(maxDim * 0.25, 40)));
    const tinyW = Math.max(2, Math.round(w / blurDiv));
    const tinyH = Math.max(2, Math.round(h / blurDiv));
    return img.resize(tinyW, tinyH).resize(w, h);
  };

  // STRETCH LEFT GAP: Take Npx column from left edge, stretch horizontally
  if (gapLeft > 0) {
    const leftEdge = resizedSource.clone().crop(1, 1, EDGE_SAMPLE_WIDTH, scaledHeight);
    const leftStretch = chromaticBlur(leftEdge.resize(gapLeft, scaledHeight), gapLeft, scaledHeight);
    masterCanvas.composite(leftStretch, offsetX - gapLeft, offsetY);
    console.log(`[MasterCanvas]    LEFT gap: ${gapLeft}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample + v26.0 chromatic blur`);
  }

  // STRETCH RIGHT GAP: Take Npx column from right edge, stretch horizontally
  if (gapRight > 0) {
    const rightEdge = resizedSource.clone().crop(scaledWidth - EDGE_SAMPLE_WIDTH + 1, 1, EDGE_SAMPLE_WIDTH, scaledHeight);
    const rightStretch = chromaticBlur(rightEdge.resize(gapRight, scaledHeight), gapRight, scaledHeight);
    masterCanvas.composite(rightStretch, offsetX + scaledWidth, offsetY);
    console.log(`[MasterCanvas]    RIGHT gap: ${gapRight}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample + v26.0 chromatic blur`);
  }

  // STRETCH TOP GAP: Take Npx row from top edge, stretch vertically
  if (gapTop > 0) {
    const topEdge = resizedSource.clone().crop(1, 1, scaledWidth, EDGE_SAMPLE_WIDTH);
    const topStretch = chromaticBlur(topEdge.resize(scaledWidth, gapTop), scaledWidth, gapTop);
    masterCanvas.composite(topStretch, offsetX, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP gap: ${gapTop}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample + v26.0 chromatic blur`);
  }

  // STRETCH BOTTOM GAP: Take Npx row from bottom edge, stretch vertically
  if (gapBottom > 0) {
    const bottomEdge = resizedSource.clone().crop(1, scaledHeight - EDGE_SAMPLE_WIDTH + 1, scaledWidth, EDGE_SAMPLE_WIDTH);
    const bottomStretch = chromaticBlur(bottomEdge.resize(scaledWidth, gapBottom), scaledWidth, gapBottom);
    masterCanvas.composite(bottomStretch, offsetX, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM gap: ${gapBottom}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample + v26.0 chromatic blur`);
  }

  // v16.2 CORNER STRETCH PADDING: Use multi-pixel patch from each corner for natural blend
  // Previous: 1px stretch → flat solid color corners → AI sees "black box" remnants
  // Fix: Sample EDGE_SAMPLE_WIDTH×EDGE_SAMPLE_WIDTH patch from each corner, stretch to fill
  const CORNER_SAMPLE = Math.max(EDGE_SAMPLE_WIDTH, 2); // Minimum 2px for gradient
  // Top-left corner
  if (gapLeft > 0 && gapTop > 0) {
    const cornerPatch = resizedSource.clone().crop(1, 1, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = chromaticBlur(cornerPatch.resize(gapLeft, gapTop), gapLeft, gapTop);
    masterCanvas.composite(cornerStretch, offsetX - gapLeft, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP-LEFT corner: ${gapLeft}x${gapTop}px filled with ${CORNER_SAMPLE}px patch + v26.0 blur`);
  }
  // Top-right corner
  if (gapRight > 0 && gapTop > 0) {
    const safeX = Math.max(1, scaledWidth - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(safeX, 1, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = chromaticBlur(cornerPatch.resize(gapRight, gapTop), gapRight, gapTop);
    masterCanvas.composite(cornerStretch, offsetX + scaledWidth, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP-RIGHT corner: ${gapRight}x${gapTop}px filled with ${CORNER_SAMPLE}px patch + v26.0 blur`);
  }
  // Bottom-left corner
  if (gapLeft > 0 && gapBottom > 0) {
    const safeY = Math.max(1, scaledHeight - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(1, safeY, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = chromaticBlur(cornerPatch.resize(gapLeft, gapBottom), gapLeft, gapBottom);
    masterCanvas.composite(cornerStretch, offsetX - gapLeft, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM-LEFT corner: ${gapLeft}x${gapBottom}px filled with ${CORNER_SAMPLE}px patch + v26.0 blur`);
  }
  // Bottom-right corner
  if (gapRight > 0 && gapBottom > 0) {
    const safeX = Math.max(1, scaledWidth - CORNER_SAMPLE + 1);
    const safeY = Math.max(1, scaledHeight - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(safeX, safeY, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = chromaticBlur(cornerPatch.resize(gapRight, gapBottom), gapRight, gapBottom);
    masterCanvas.composite(cornerStretch, offsetX + scaledWidth, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM-RIGHT corner: ${gapRight}x${gapBottom}px filled with ${CORNER_SAMPLE}px patch + v26.0 blur`);
  }

  console.log(`[MasterCanvas] ✅ Edge stretch + v26.0 chromatic liquefaction complete`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 3c: BACKGROUND-INWARD PATCHING v15.8 (Ghost Mask — Eraser Zones)
  // ═══════════════════════════════════════════════════════════════════════════
  // For each eraser zone, sample pixels from the OUTER BORDER of the circle
  // (healthy background) and patch them INWARD to cover the object.
  // The object is physically destroyed BEFORE Higgsfield sees it.
  // RULE: ZERO artificial colors — only existing background pixels are used.
  // ═══════════════════════════════════════════════════════════════════════════
  const patchedCanvas = masterCanvas.clone();

  if (hasEraserPoints) {
    console.log(`[MasterCanvas] 🖌️ STEP 3c: Background-Inward Patching for ${removalPoints.length} eraser zone(s)`);

    for (const point of removalPoints) {
      const patchCx = Math.round(point.x * scaledWidth + offsetX);
      const patchCy = Math.round(point.y * scaledHeight + offsetY);
      const patchR = Math.round((point.radius || 0.05) * Math.max(scaledWidth, scaledHeight));
      // Sample from 3-10% outside the circle border for clean background pixels
      const sampleGap = Math.max(3, Math.round(patchR * 0.1));

      for (let pdy = -patchR; pdy <= patchR; pdy++) {
        for (let pdx = -patchR; pdx <= patchR; pdx++) {
          if (pdx * pdx + pdy * pdy > patchR * patchR) continue;

          const px = patchCx + pdx;
          const py = patchCy + pdy;
          if (px < 0 || px >= targetWidth || py < 0 || py >= targetHeight) continue;

          // Sample from border in the same radial direction (inward patching)
          const angle = Math.atan2(pdy, pdx);
          const sampleDist = patchR + sampleGap;
          const sx = Math.max(0, Math.min(targetWidth - 1, Math.round(patchCx + sampleDist * Math.cos(angle))));
          const sy = Math.max(0, Math.min(targetHeight - 1, Math.round(patchCy + sampleDist * Math.sin(angle))));

          const borderColor = patchedCanvas.getPixelAt(sx + 1, sy + 1);
          patchedCanvas.setPixelAt(px + 1, py + 1, borderColor);
        }
      }

      console.log(`[MasterCanvas]    Eraser zone (${patchCx},${patchCy}) r=${patchR}px: object destroyed with background pixels`);
    }
  } else {
    console.log(`[MasterCanvas] ⏭️ STEP 3c: No eraser points — patching skipped`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 3b: BINARY MASK GENERATION (FALLBACK-ONLY — for Flux Fill Dev)
  // ═══════════════════════════════════════════════════════════════════════════
  // Generated but used ONLY if Higgsfield fails and we fall back to Flux.
  // BLACK (0x000000FF) = preserve, WHITE (0xFFFFFFFF) = regenerate
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[MasterCanvas] 🎭 STEP 3b: Generating binary mask (fallback-only)`);

  const maskCanvas = new Image(targetWidth, targetHeight);

  // Fill entire mask with WHITE (areas to regenerate)
  for (let y = 1; y <= targetHeight; y++) {
    for (let x = 1; x <= targetWidth; x++) {
      maskCanvas.setPixelAt(x, y, 0xFFFFFFFF);
    }
  }

  // Mark source area as BLACK (areas to preserve)
  const srcStartX = offsetX + 1; // imagescript is 1-indexed
  const srcStartY = offsetY + 1;
  const srcEndX = Math.min(offsetX + scaledWidth, targetWidth);
  const srcEndY = Math.min(offsetY + scaledHeight, targetHeight);
  for (let y = srcStartY; y <= srcEndY; y++) {
    for (let x = srcStartX; x <= srcEndX; x++) {
      maskCanvas.setPixelAt(x, y, 0x000000FF);
    }
  }

  console.log(`[MasterCanvas] 🎭 Mask: ${targetWidth}x${targetHeight}, preserve zone: (${srcStartX},${srcStartY})→(${srcEndX},${srcEndY})`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 4: ERASER COORDINATES (PROMPT + MASK)
  // ═══════════════════════════════════════════════════════════════════════════
  // v16.3: Eraser zones are now ALSO painted WHITE on the mask so FLUX Fill
  // regenerates those areas too (not just prompted, but spatially targeted).
  // ═══════════════════════════════════════════════════════════════════════════
  let eraserPromptSection = '';

  if (hasEraserPoints) {
    console.log(`[MasterCanvas] 🧹 ERASER: ${removalPoints.length} points (mask + prompt)`);

    // Paint eraser zones as WHITE on mask (regenerate these areas)
    for (const point of removalPoints) {
      const canvasXCenter = Math.round(point.x * scaledWidth + offsetX);
      const canvasYCenter = Math.round(point.y * scaledHeight + offsetY);
      const radius = Math.round((point.radius || 0.05) * Math.max(scaledWidth, scaledHeight));
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy <= radius * radius) {
            const px = canvasXCenter + dx + 1; // 1-indexed
            const py = canvasYCenter + dy + 1;
            if (px >= 1 && px <= targetWidth && py >= 1 && py <= targetHeight) {
              maskCanvas.setPixelAt(px, py, 0xFFFFFFFF); // White = regenerate
            }
          }
        }
      }
      console.log(`[MasterCanvas]    Eraser zone at (${canvasXCenter},${canvasYCenter}) radius=${radius}px painted on mask`);
    }

    const translatedDescriptions = removalPoints.map((point, idx) => {
      const canvasX = point.x * scaledWidth + offsetX;
      const canvasY = point.y * scaledHeight + offsetY;
      const normalizedX = canvasX / targetWidth;
      const normalizedY = canvasY / targetHeight;
      return `Zone ${idx + 1}: ${(normalizedX * 100).toFixed(0)}% from left, ${(normalizedY * 100).toFixed(0)}% from top`;
    }).join('. ');

    eraserPromptSection = `

═══ SURGICAL REMOVAL (MAGIC ERASER — PRIORITY HIGHEST) ═══
TARGETS: ${removalPoints.length} object(s) marked for deletion.
COORDINATES: ${translatedDescriptions}.
ACTION: DELETE_TARGET + SEAMLESS_FILL.
TECHNIQUE: Inpaint the marked coordinates by sampling surrounding textures and lighting.
Match ISO noise profile exactly. Clone color temperature from adjacent pixels.
FILL STRATEGY: Use ENVIRONMENT ONLY (walls, floor, furniture, scenery, objects, sky, architecture) — NEVER generate persons or faces.
ANTI-PERSON GUARD (ERASURE ZONE): The space left by the removed subject MUST be filled with background environment ONLY. Generating any human face, body, person, or living being to replace or fill the removed area is ABSOLUTELY FORBIDDEN. Use ONLY inanimate environment: surfaces, textures, objects, architecture.
The filled area must be INDISTINGUISHABLE from surrounding environmental content.
EDGE BLEND: Zero visible seams at removal boundary. Transition must be imperceptible.
PRESERVE: Everything OUTSIDE target zones remains PIXEL-PERFECT unchanged.
═══ END SURGICAL REMOVAL ═══`;
  }

  // Encode patched canvas (Higgsfield primary) + original canvas + mask (Flux fallback)
  const patchedCanvasBytes = await patchedCanvas.encode();
  const patchedCanvasBase64 = bytesToBase64DataUrl(patchedCanvasBytes, 'image/png');
  const preparedCanvasBytes = await masterCanvas.encode();
  const preparedCanvasBase64 = bytesToBase64DataUrl(preparedCanvasBytes, 'image/png');
  const preparedMaskBytes = await maskCanvas.encode();
  const preparedMaskBase64 = bytesToBase64DataUrl(preparedMaskBytes, 'image/png');
  console.log(`[MasterCanvas] 📦 Patched: ${patchedCanvasBase64.length} chars, Canvas: ${preparedCanvasBase64.length} chars, Mask: ${preparedMaskBase64.length} chars`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 5: PROMPT v16.3 (FLUX Fill Dev — 3 IRON LAWS + SACRED ANCHORS)
  // ═══════════════════════════════════════════════════════════════════════════
  const instructions = getMasterCanvasInstructions(category);
  console.log(`[MasterCanvas] 📋 Category "${category}" → Subject: ${instructions.subjectDescriptor}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.1: 3 IRON LAWS SYSTEM
  // ═══════════════════════════════════════════════════════════════════════════

  // Resolve environment type for SCENE CONTINUITY LAW
  const envTypeLabel = environmentType === 'indoor' ? 'INTERIOR SPACE (room, office, studio, home)'
                     : environmentType === 'outdoor' ? 'EXTERIOR SPACE (garden, street, park, nature)'
                     : environmentType === 'studio' ? 'PROFESSIONAL BACKDROP (bokeh, gradient, solid color)'
                     : 'SAME ENVIRONMENT as visible in original image';

  // LOI 1: SCENE CONTINUITY (from Reponses_plan.md)
  const LAW_1_SCENE_CONTINUITY = `
═══ LOI 1: CONTINUITÉ DE SCÈNE (Strict Mode) ═══
EXTEND CURRENT SCENE: Use the EXACT same environment type: ${envTypeLabel}.
Clone and extend existing textures, colors, and materials.
Hallucinating a different location is STRICTLY FORBIDDEN.
If original is indoor → extension MUST be indoor.
If original is outdoor → extension MUST be outdoor.
If original is studio backdrop → extension MUST continue the same backdrop style.
`;

  // LOI 2: ANATOMICAL CONNECTION (from Reponses_plan.md)
  const LAW_2_ANATOMICAL_CONNECTION = `
═══ LOI 2: CONNEXION ANATOMIQUE (Structural Anchor) ═══
SUBJECT INTEGRITY: The visible subject is part of a unified body.
If the original image is a close-up, the generated extension MUST connect anatomically:
- Neck → Torso
- Torso → Limbs
- Head → Neck
NO FLOATING PARTS AUTHORIZED. Every body part must be attached.
`;

  // LOI 3: BIOMETRIC DEBLUR (from Reponses_plan.md) - Conditional
  const LAW_3_BIOMETRIC_DEBLUR = isBlurrySource
    ? `
═══ LOI 3: BIOMETRIC DEBLUR (Identity Shield v2) ═══
Source is BLURRY. The generated outpainting areas must match the RESTORED sharpness level.
Apply ZERO CREATIVE FREEDOM for morphology to preserve identity.
Match the generated pixels' grain and sharpness to a restored version of the original.
${instructions.textureDirective || ''}
REVEAL the true sharp version of THIS subject - do NOT generate a similar but different one.
`
    : `
═══ LOI 3: PRESERVATION MODE ═══
Source is SHARP. Maintain existing detail quality while extending the canvas.
Apply ZERO morphological changes. Fine sublimation ONLY.
`;

  console.log(`[MasterCanvas] 🔬 LOI 3 BIOMETRIC DEBLUR: ${isBlurrySource ? 'ACTIVATED (source is blurry)' : 'PRESERVATION MODE (source is sharp)'}`);

  // SACRED ANCHORS (category-specific)
  const sacredAnchorsBlock = instructions.sacredAnchors
    ? `
═══ SACRED ANCHORS (Category: ${category}) ═══
${instructions.sacredAnchors}
`
    : '';

  // v16.1: Compute category-aware transition zone width for prompt
  const catLowerForFeather = (category || '').toLowerCase();
  const transitionZonePx =
    (catLowerForFeather.includes('pet') || catLowerForFeather.includes('animal')) ? 45 :
    (catLowerForFeather.includes('nature') || catLowerForFeather.includes('landscape')) ? 40 :
    (catLowerForFeather.includes('couple') || catLowerForFeather.includes('group') || catLowerForFeather.includes('food') || catLowerForFeather.includes('fashion')) ? 35 :
    30;

  // v13.1: LOI 3 (DEBLUR) EN PREMIER - Priorité temporelle N°1
  const MASTER_CANVAS_PROMPT = `${LAW_3_BIOMETRIC_DEBLUR}
${LAW_1_SCENE_CONTINUITY}
${LAW_2_ANATOMICAL_CONNECTION}
${sacredAnchorsBlock}
═══ MASK-BASED SPATIAL CONTROL v16.3 (FLUX Fill Dev) ═══
ZONE SUJET (Black mask): Original pixels are PRESERVED pixel-perfect by the mask. Do NOT regenerate them.
ZONE EXTENSION (White mask): Generate realistic scene continuation to fill the masked areas.
ALL generative power must be directed at the WHITE (masked) areas ONLY.

CRITICAL ANTI-REDRAW INSTRUCTION:
Do NOT redraw the subject. Do NOT apply generative AI to the original pixels.
The subject must look PHOTOGRAPHICALLY RESTORED, not AI-generated.
${isBlurrySource ? `DEBLUR CONTEXT: Source is blurry — generated areas should match a SHARP, restored version of the scene.` : `PRESERVE CONTEXT: Original is sharp — generated areas must match the existing micro-detail quality.`}

TRANSITION ZONE: Smooth ${transitionZonePx}px alpha gradient between original subject and generated background. Color temperature and luminance must match across this boundary.

═══ OUTPAINTING TASK ═══
SUBJECT TO PRESERVE: The ${instructions.subjectDescriptor} must remain UNTOUCHED and pixel-perfect.
EXTENSION GOAL: Extend the ${envTypeLabel} to fill the masked areas on the edges.

CRITICAL PRESERVATION RULES:
- ${instructions.preservationRules}
- The subject position and scale must remain EXACTLY as in the original.

FORBIDDEN ACTIONS:
- ${instructions.forbiddenActions}
- Do NOT crop, resize, or reposition the subject.
- Do NOT change the environment type (indoor→outdoor is FORBIDDEN).${hasEraserPoints ? `
- v19.1 ANTI-PERSON ABSOLUTE GUARD: Do NOT add ANY people, persons, faces, humans or living beings ANYWHERE — neither in EXTENSION areas nor in ERASURE zones. ALL generated content (border extensions AND erased regions) must be ENVIRONMENT ONLY: scenery, architecture, objects, surfaces, furniture. A subject was surgically removed — do NOT regenerate, replace, or hallucinate any human in any part of the canvas.` : ''}
- ANTI-DARK-FRAME: Do NOT create dark borders, dark frames, vignettes, or darkening gradients at any edge or at the transition between original and generated content. All generated edges must be seamlessly bright and naturally continuous with adjacent pixels.

TECHNICAL INSTRUCTIONS:
- The edges contain pure chromatic blurred data from the source background. Do NOT interpret these areas as structural detail — they are for COLOR and LIGHT reference only. Synthesize NEW scene details within this chromatic fog.
- Match perspective, lighting direction, and color temperature from the original image.
- Create seamless transitions - no visible seam between original and generated content.
- Use Luminance-Based Edge Occlusion for natural edge integration.
- FORBIDDEN: rim lighting, edge glow, backlit halo, glowing edges.

═══ SCENE CLONING v16.2 (LOI DE FER — LUMINANCE MATCHING) ═══
SCENE CLONING: Do NOT hallucinate new objects or a new environment.
Sample color temperature and luminance from original pixels. Seamless atmospheric continuity is mandatory.
Match the background luminance and ISO noise profile to the subject's 14-bit depth.
The extension must be a SEAMLESS CLONE of the original's atmospheric profile.
- Match exact film grain pattern and ISO noise level
- Clone color temperature (warm/cool) from original
- Preserve luminance distribution and dynamic range across the boundary
- Match shadow density and highlight rolloff at the transition zone
- The generated areas must be INDISTINGUISHABLE from the original's photographic properties.${eraserPromptSection}`;

  console.log(`[MasterCanvas] 📝 Flux fallback prompt: ${MASTER_CANVAS_PROMPT.length} chars`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 5b: HIGGSFIELD RECONSTRUCTION PROMPT v15.8 (Ghost Mask — Semantic)
  // ═══════════════════════════════════════════════════════════════════════════
  // No mask reference. Tells Higgsfield to reconstruct smudge/stretched areas.
  // ═══════════════════════════════════════════════════════════════════════════
  const eraserCoords = hasEraserPoints
    ? `\nSMUDGED ZONES FOR CLEANUP: ${removalPoints.map((pt, idx) => {
        const nx = ((pt.x * scaledWidth + offsetX) / targetWidth * 100).toFixed(0);
        const ny = ((pt.y * scaledHeight + offsetY) / targetHeight * 100).toFixed(0);
        return `Zone ${idx + 1}: ${nx}% from left, ${ny}% from top`;
      }).join('. ')}.`
    : '';

  const HIGGSFIELD_PROMPT = `RECONSTRUCTION TASK:
The image contains blurred 'smudge' areas${hasEraserPoints ? ` at specific interior coordinates` : ''} and blurred chromatic fog on the perimeter. These perimeter zones are pure COLOR references — do NOT interpret them as structural content. Generate NEW scene details within these zones.${eraserCoords}
Your task is to reconstruct them into a SHARP, seamless environment matching the surrounding textures.
${LAW_1_SCENE_CONTINUITY}
${LAW_2_ANATOMICAL_CONNECTION}
${LAW_3_BIOMETRIC_DEBLUR}
${sacredAnchorsBlock}
SUBJECT TO PRESERVE: The ${instructions.subjectDescriptor} in the center must remain UNTOUCHED.
ZERO creative freedom on the central subject. NEVER generate persons.
Match original ISO noise, luminance profile, and color temperature.
TRANSITION: Ensure seamless ${transitionZonePx}px blending between reconstructed areas and original content.
ANTI-DARK-FRAME: Do NOT create dark borders, vignettes, or darkening gradients at any edge.
SCENE CLONING: Sample color temperature and luminance from original pixels. Seamless atmospheric continuity is mandatory.`;

  console.log(`[MasterCanvas] 📝 Higgsfield prompt: ${HIGGSFIELD_PROMPT.length} chars`);

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 6: GEMINI DIRECT GENERATION (v35.4 — Replicate removed)
  // ═══════════════════════════════════════════════════════════════════════════
  let finalImageBase64: string | null = null;
  let usedHiggsfield = false;

  const mcAspectRatio = `${targetWidth / gcd(targetWidth, targetHeight)}:${targetHeight / gcd(targetWidth, targetHeight)}`;
  // 🛡️ P0 MC HOTFIX M2 (2026-07-03): no mode/strength on the pre-pass. mode:'intense'
  // injected anti-subtle AVOID negatives + a "strongest magnitude / maximum tier"
  // intensity contract AFTER the HIGGSFIELD preservation prompt (recency authority),
  // contradicting "remain UNTOUCHED / INDISTINGUISHABLE". The pre-pass is a
  // preservation reconstruction — HIGGSFIELD laws + A1 realism arbitration govern it.
  // Variant-pass intensity is untouched (mcOptions is pre-pass only).
  const mcOptions = {
    model: 'nano-banana-pro' as const,
    category: category,
    aspectRatio: mcAspectRatio,
    renderMode: renderMode,
    detailLevel: 'high' as const,
    // 🛡️ P0 MC HOTFIX M1 (2026-07-03): preservation anchors via the existing AVOID
    // channel — blocks creative drift on the reconstruction pass without weakening
    // the sharp extension mandate (LAW_3 / DEBLUR CONTEXT remain in the prompt).
    personaNegativeAnchors: [
      'dramatic relighting',
      'studio lighting',
      'cinematic color grade',
      'beauty retouching',
      'skin smoothing',
      'altered facial features',
      'changed lighting direction',
      'added artificial glow',
    ],
  };

  try {
    console.log(`[MasterCanvas] 🟢 STEP 6: Gemini Direct generation`);
    const mcResult = await callGeminiImageGeneration(HIGGSFIELD_PROMPT, patchedCanvasBase64, mcOptions);
    if (mcResult) {
      finalImageBase64 = mcResult;
      usedHiggsfield = true;
      console.log(`[MasterCanvas] ✅ STEP 6: Gemini Direct SUCCESS`);
    } else {
      console.warn(`[MasterCanvas] ⚠️ Gemini returned null — Master Canvas unavailable`);
      return null;
    }
  } catch (genError) {
    console.error(`[MasterCanvas] ❌ Gemini error:`, genError instanceof Error ? genError.message : 'Unknown');
    return null;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // STEP 7: SOVEREIGN OVERLAY v15.8 (Higgsfield path ONLY)
  // ═══════════════════════════════════════════════════════════════════════════
  // Higgsfield has no mask → may have altered center pixels.
  // Paste the CLEAN original (resizedSource) back on center with 40px feathering.
  // Eraser zones within source area are EXCLUDED from overlay so Higgsfield's
  // reconstruction shows through (the object was destroyed, we want the new bg).
  // Flux Fill Dev preserves center via mask — overlay NOT needed.
  // ═══════════════════════════════════════════════════════════════════════════
  if (usedHiggsfield) {
    console.log(`[MasterCanvas] 🛡️ STEP 7: Sovereign Overlay (40px feathering)`);
    const FEATHER_PX = 40;

    const overlaySourceBytes = base64ToBytes(finalImageBase64);
    const overlayImage = await decode(overlaySourceBytes) as InstanceType<typeof Image>;

    // Pre-compute eraser exclusion zones (canvas coordinates)
    const eraserExclusions = (removalPoints || []).map(pt => ({
      cx: Math.round(pt.x * scaledWidth + offsetX),
      cy: Math.round(pt.y * scaledHeight + offsetY),
      r: Math.round((pt.radius || 0.05) * Math.max(scaledWidth, scaledHeight))
    }));

    for (let oy = 0; oy < scaledHeight; oy++) {
      for (let ox = 0; ox < scaledWidth; ox++) {
        const canvasX = offsetX + ox;
        const canvasY = offsetY + oy;

        // Skip eraser exclusion zones — let Higgsfield's reconstruction show
        let inExclusion = false;
        for (const zone of eraserExclusions) {
          const edx = canvasX - zone.cx;
          const edy = canvasY - zone.cy;
          if (edx * edx + edy * edy <= zone.r * zone.r) {
            inExclusion = true;
            break;
          }
        }
        if (inExclusion) continue;

        // Feathering alpha based on distance to nearest edge of source area
        const distToEdge = Math.min(ox, oy, scaledWidth - 1 - ox, scaledHeight - 1 - oy);
        const alpha = Math.min(1.0, distToEdge / FEATHER_PX);

        const srcPxX = ox + 1; // imagescript 1-indexed
        const srcPxY = oy + 1;
        const destPxX = canvasX + 1;
        const destPxY = canvasY + 1;

        if (destPxX < 1 || destPxX > targetWidth || destPxY < 1 || destPxY > targetHeight) continue;

        if (alpha >= 0.999) {
          // Full opacity — original pixel replaces Higgsfield pixel
          const origPixel = resizedSource.getPixelAt(srcPxX, srcPxY);
          overlayImage.setPixelAt(destPxX, destPxY, origPixel);
        } else if (alpha > 0.001) {
          // Blend original with Higgsfield result
          const origPixel = resizedSource.getPixelAt(srcPxX, srcPxY);
          const hfPixel = overlayImage.getPixelAt(destPxX, destPxY);

          const oR = (origPixel >>> 24) & 0xFF;
          const oG = (origPixel >>> 16) & 0xFF;
          const oB = (origPixel >>> 8) & 0xFF;
          const hR = (hfPixel >>> 24) & 0xFF;
          const hG = (hfPixel >>> 16) & 0xFF;
          const hB = (hfPixel >>> 8) & 0xFF;

          const bR = Math.round(oR * alpha + hR * (1 - alpha));
          const bG = Math.round(oG * alpha + hG * (1 - alpha));
          const bB = Math.round(oB * alpha + hB * (1 - alpha));

          overlayImage.setPixelAt(destPxX, destPxY, ((bR << 24) | (bG << 16) | (bB << 8) | 0xFF) >>> 0);
        }
        // alpha ~0: Higgsfield pixel stays (outermost edge of source area)
      }
    }

    const overlaidBytes = await overlayImage.encode();
    finalImageBase64 = bytesToBase64DataUrl(overlaidBytes, 'image/png');
    console.log(`[MasterCanvas] ✅ STEP 7 COMPLETE: Overlay applied (${eraserExclusions.length} eraser exclusions)`);
  } else {
    console.log(`[MasterCanvas] ⏭️ STEP 7 SKIPPED: Flux Fill Dev preserves center via mask`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RETURN
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[MasterCanvas] ✅ MASTER CANVAS v15.8 COMPLETE (Ghost Mask — ${usedHiggsfield ? 'Higgsfield $0' : 'Flux Fill Dev fallback'})`);
  console.log(`[MasterCanvas] 📊 Output size: ${finalImageBase64.length} chars`);

  return {
    image: finalImageBase64,
    width: targetWidth,
    height: targetHeight
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 🟢 GEMINI NATIVE IMAGE GENERATION (Nano Banana Direct — Google API)
// v16: Fallback when Web-Bridge fails. Calls Google's Gemini API directly.
// Nano Banana IS Gemini Flash Image (same model, direct API access, $0).
// Supported models:
//   - gemini-2.5-flash-image           → Nano Banana Standard (speed-optimized)
//   - gemini-3.1-flash-image-preview   → Nano Banana 2 (premium tier — replaced
//     gemini-3-pro-image-preview 2026-06-12: ~95% of Pro quality, 3-5× faster,
//     ~33% cheaper. Internal key stays 'nano-banana-pro' for tier compatibility.)
// ═══════════════════════════════════════════════════════════════════════════

const GEMINI_IMAGE_MODEL_STANDARD = 'gemini-2.5-flash-image';
const GEMINI_IMAGE_MODEL_PRO = 'gemini-3.1-flash-image-preview';

// 🎚️ Plan A (2026-06-12) — terminal execution contract per intensity mode.
// Short, technical, zero mood vocabulary (quarantine v18.11 compliant — same
// append channel as the AVOID suffix). Shared by the Gemini path and falAdapter.
// finalStrength never reaches any provider as a numeric param — it is mapped
// to a textual magnitude tier only (maximum ≥0.65 / strong ≥0.52 / standard).
export function buildIntensityContract(
  mode: string | undefined,
  strength: number | undefined
): string | null {
  if (!mode) return null;
  const tier = strength === undefined ? null
    : strength >= 0.65 ? 'maximum'
    : strength >= 0.52 ? 'strong'
    : 'standard';
  const tierLine = tier ? `\n[MAGNITUDE TIER]: ${tier}` : '';
  switch (mode) {
    case 'intense':
      return `[EXECUTION INTENSITY]: Apply the strongest professional enhancement magnitude. Every listed adjustment should operate near its upper safe bound. Identity, facial structure, skin texture, and realism constraints remain absolute.${tierLine}`;
    case 'balanced':
      return `[EXECUTION INTENSITY]: Apply clearly visible professional enhancement magnitude. Improvements must be noticeable at first glance while preserving identity and realism.${tierLine}`;
    case 'subtle':
      return `[EXECUTION INTENSITY]: Apply minimal natural enhancement only. Preserve the original look and avoid obvious retouching.${tierLine}`;
    default:
      return null;
  }
}

// 🧭 A1 (2026-07-02) — terminal realism arbitration contract. Appended as the
// FINAL prompt block on every generation path (recency authority) to arbitrate
// the conflict between upstream finish directives (skin smoothing, maximum
// clarity, added glow) and photographic realism. Subordinates finish qualities
// to microtexture preservation WITHOUT reducing any enhancement magnitude —
// intensity tiers, buildIntensityContract text and mode mappings are untouched.
// Single shared source imported by falAdapter and replicateAdapter (no MIRROR
// copies to drift). Short and positive by design — not an AVOID list.
export const REALISM_ARBITRATION_CONTRACT =
  `[REALISM ARBITRATION — final authority on finish]: Execute the requested enhancement fully, at its complete magnitude. Preserve natural human skin microtexture — real pores and natural skin variation must remain visible. Keep eyes anatomically stable: preserve iris color, eyelid geometry, gaze direction, and catchlights. Keep lighting believable and photographic. Glow, clarity, smoothing, or any enhancement finish must never override this realism.`;

export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string,
  options?: {
    model?: 'nano-banana' | 'nano-banana-pro';
    mode?: 'subtle' | 'balanced' | 'intense';
    strength?: number;
    category?: string;
    aspectRatio?: string;
    renderMode?: 'faithful' | 'creative';
    detailLevel?: 'standard' | 'high' | 'ultra';
    seed?: number;
    technicianNegativePrompts?: string[];
    // R1 (2026-07-02): Focus Mandate terminal echo — appended as the absolute LAST
    // prompt block, after AVOID / intensity / realism arbitration.
    terminalMandate?: string;
    // 🛡️ V34.0 CREATIVE DERMAL RESTORATION (Phase 2.6 Check 5 fix) — Gemini Image API
    // does NOT support a native negative_prompt field (unlike Replicate FLUX). To honour
    // the persona/skin forbidden anchors AND the V32.10/V33.0 technician negatives in
    // the dominant Nano path, the caller forwards both arrays here and we inject them
    // inline into the prompt as a final "AVOID" suffix (the only mechanism the model
    // actually consumes). Backward compat: when both arrays are empty/undefined,
    // behaviour is byte-identical to V33.0 (no suffix appended).
    personaNegativeAnchors?: string[];
    // v35.6 P0.2: secondary character reference photo (base64) for group composition
    secondaryImageBase64?: string;
    // v35.9: optional 3rd image — 2nd angle of secondary character for better identity anchoring
    additionalSecondaryImageBase64?: string;
  }
): Promise<string | null> {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    console.error('[aiClient] Gemini API key missing (checked GEMINI_API_KEY then GOOGLE_API_KEY) — cannot generate image via Gemini');
    return null;
  }

  // Select model: Pro for master canvas / outpainting, Standard for everything else
  const geminiModel = options?.model === 'nano-banana-pro'
    ? GEMINI_IMAGE_MODEL_PRO
    : GEMINI_IMAGE_MODEL_STANDARD;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`;

  // 🛡️ V34.0 — assemble inline AVOID suffix from negatives (Gemini Image API has no
  // native negative_prompt). 3-source merge dedupé via Set: technician + persona/V34 skin.
  // Sources :
  //   1. options.technicianNegativePrompts (faithful technician negatives — was already
  //      forwarded but never reached the model in the Nano path)
  //   2. options.personaNegativeAnchors (V33.0 persona forbidden + V34.0 creativeSkin)
  let geminiFinalPrompt = prompt;
  const geminiNegSet = new Set<string>();
  const pushGeminiNeg = (s: string | null | undefined) => {
    if (!s) return;
    const lc = s.trim().toLowerCase();
    if (lc) geminiNegSet.add(lc);
  };
  if (options?.technicianNegativePrompts) {
    for (const t of options.technicianNegativePrompts) pushGeminiNeg(t);
  }
  if (options?.personaNegativeAnchors) {
    for (const a of options.personaNegativeAnchors) pushGeminiNeg(a);
  }
  // 🎚️ Plan A (2026-06-12) — mode-specific negatives restored (lost in v35.4).
  // MIRROR of falAdapter.ts Plan A block — keep in sync.
  // Pre-v35.4 the Replicate path pushed these into negative_prompt; same terms,
  // same AVOID channel as technician/persona (prod-validated mechanism).
  if (options?.mode === 'intense') {
    ['subtle', 'minimal', 'imperceptible', 'weak changes', 'timid retouching', 'barely changed', 'underpowered enhancement'].forEach(pushGeminiNeg);
  } else if (options?.mode === 'subtle') {
    ['dramatic', 'obvious', 'artificial', 'over-processed', 'extreme changes', 'heavy retouching'].forEach(pushGeminiNeg);
  }
  if (geminiNegSet.size > 0) {
    const avoidList = Array.from(geminiNegSet).join(', ');
    geminiFinalPrompt = `${prompt}\n\n[AVOID — must NOT appear in the generated image]: ${avoidList}.`;
    console.log(`[aiClient] 🟢 🛡️ V34.0 Gemini AVOID suffix injected (${geminiNegSet.size} terms: ${options?.technicianNegativePrompts?.length ?? 0} technician + ${options?.personaNegativeAnchors?.length ?? 0} persona/skin${options?.mode === 'intense' || options?.mode === 'subtle' ? ` + mode:${options.mode}` : ''}, deduped)`);
  }

  // 🎚️ Plan A — terminal execution contract (Fusion Bridge style: short, technical,
  // zero mood vocab — quarantine v18.11 compliant). finalStrength is dead as a
  // Gemini provider param; it lives on here as a textual magnitude tier only.
  const intensityContract = buildIntensityContract(options?.mode, options?.strength);
  if (intensityContract) {
    geminiFinalPrompt = `${geminiFinalPrompt}\n\n${intensityContract}`;
    console.log(`[aiClient] 🎚️ Plan A intensity contract appended (mode: ${options?.mode}, strength: ${options?.strength?.toFixed(2) ?? 'n/a'})`);
  }

  // 🧭 A1 — terminal realism arbitration (immediately before the terminal mandate)
  geminiFinalPrompt = `${geminiFinalPrompt}\n\n${REALISM_ARBITRATION_CONTRACT}`;
  console.log('[aiClient] 🧭 realism_arbitration_appended=true provider=gemini');

  // ⚡ R1 — Focus Mandate terminal echo: the technician×focus×intensity mandate
  // regains the absolute final position (blueprint: "last instruction, max weight").
  if (options?.terminalMandate) {
    geminiFinalPrompt = `${geminiFinalPrompt}\n\n${options.terminalMandate}`;
    const tmTech = /\[([A-Z]+)\]/.exec(options.terminalMandate)?.[1] ?? 'unknown';
    console.log(`[aiClient] ⚡ terminal_mandate_appended=true provider=gemini techId=${tmTech} intensity=${options?.mode ?? 'n/a'}`);
  }

  // Build content parts: text prompt + optional source image (for image-to-image editing)
  const parts: Array<Record<string, unknown>> = [];
  parts.push({ text: geminiFinalPrompt });

  if (imageBase64) {
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    // Extract actual mime type from data URI prefix (never hardcode — pass 2 source may be JPEG)
    const mimeMatch = imageBase64.match(/^data:([^;]+);base64,/);
    const sourceMime = mimeMatch ? mimeMatch[1] : 'image/png';
    parts.push({
      inline_data: {
        mime_type: sourceMime,
        data: cleanBase64
      }
    });
  }

  // v35.6 P0.2: secondary reference photo for group composition (injected after primary)
  if (options?.secondaryImageBase64) {
    const cleanSecondary = options.secondaryImageBase64.includes(',') ? options.secondaryImageBase64.split(',')[1] : options.secondaryImageBase64;
    // Detect mime type from data URI prefix or default to jpeg
    const secondaryMime = options.secondaryImageBase64.startsWith('data:image/png') ? 'image/png'
      : options.secondaryImageBase64.startsWith('data:image/webp') ? 'image/webp'
      : options.secondaryImageBase64.startsWith('data:image/gif') ? 'image/gif'
      : 'image/jpeg';
    parts.push({
      inline_data: {
        mime_type: secondaryMime,
        data: cleanSecondary
      }
    });
    console.log(`[aiClient] 👥 v35.7 Secondary reference image injected as inline_data[2] (${secondaryMime}) for group composition`);
  }

  // v35.9: 3rd image — 2nd angle of secondary for stronger identity anchoring
  if (options?.additionalSecondaryImageBase64) {
    const cleanAlt = options.additionalSecondaryImageBase64.includes(',') ? options.additionalSecondaryImageBase64.split(',')[1] : options.additionalSecondaryImageBase64;
    const altMime = options.additionalSecondaryImageBase64.startsWith('data:image/png') ? 'image/png'
      : options.additionalSecondaryImageBase64.startsWith('data:image/webp') ? 'image/webp'
      : 'image/jpeg';
    parts.push({ inline_data: { mime_type: altMime, data: cleanAlt } });
    console.log(`[aiClient] 👥 v35.9 Alt reference image injected as inline_data[3] (${altMime})`);
  }

  // Map aspect ratio (already in Gemini-compatible format: "1:1", "16:9", etc.)
  const aspectRatio = options?.aspectRatio || '1:1';

  const payload = {
    contents: [{ parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio: aspectRatio,
      }
    }
  };

  // v35.3 — retry on empty-parts response (Gemini soft-refusal: HTTP 200 but parts=[])
  const MAX_IMG_GEN_RETRIES = 2;
  for (let imgRetry = 0; imgRetry <= MAX_IMG_GEN_RETRIES; imgRetry++) {
    try {
      if (imgRetry === 0) {
        console.log(`[aiClient] 🟢 Calling Gemini Image Generation (${geminiModel})`);
        console.log(`[aiClient]    Prompt length: ${prompt.length}, hasImage: ${!!imageBase64}, aspectRatio: ${aspectRatio}`);
      } else {
        console.warn(`[aiClient] 🔁 Gemini image gen retry ${imgRetry}/${MAX_IMG_GEN_RETRIES}...`);
      }

      const response = await fetchWithGeminiRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }, 'callGeminiImageGeneration');

      const data = await response.json();
      _lastThoughtSignature = extractThoughtSignature(data);

      // Extract image from response candidates
      const candidates = data.candidates;
      if (!candidates || candidates.length === 0) {
        console.error('[aiClient] Gemini image generation: no candidates returned');
        if (data.promptFeedback?.blockReason) {
          console.error(`[aiClient] Content blocked: ${data.promptFeedback.blockReason}`);
          captureMessage(`Gemini image blocked: ${data.promptFeedback.blockReason}`, 'warning');
        }
        return null; // hard block — no retry
      }

      const finishReason = candidates[0]?.finishReason ?? 'unknown';
      const responseParts = candidates[0]?.content?.parts || [];
      console.log(`[aiClient] Response parts structure: ${responseParts.map((p: Record<string, unknown>) => Object.keys(p).join(',')).join(' | ')} | finishReason: ${finishReason}`);

      // Find the image part in response (supports both camelCase and snake_case from Gemini API)
      for (const part of responseParts) {
        const imgData = (part as Record<string, unknown>).inlineData as Record<string, unknown> | undefined
                     || (part as Record<string, unknown>).inline_data as Record<string, unknown> | undefined;
        if (imgData?.data) {
          const mimeType = ((imgData.mimeType || imgData.mime_type) as string) || 'image/png';
          const base64Data = imgData.data as string;
          console.log(`[aiClient] 🟢 Gemini image generation SUCCESS (${mimeType}, ${base64Data.length} chars base64)`);
          return `data:${mimeType};base64,${base64Data}`;
        }
      }

      // No image in response
      const textParts = responseParts
        .filter((p: Record<string, unknown>) => p.text)
        .map((p: Record<string, unknown>) => p.text)
        .join(' ');
      console.error(`[aiClient] Gemini returned text but no image (finishReason=${finishReason}): ${textParts.substring(0, 200)}`);

      // Fast-fail on definitive safety blocks — retrying is pointless, same prompt = same refusal.
      // IMAGE_SAFETY / SAFETY / PROHIBITED_CONTENT are hard blocks, not transient errors.
      const SAFETY_FAST_FAIL = ['IMAGE_SAFETY', 'SAFETY', 'PROHIBITED_CONTENT'];
      if (SAFETY_FAST_FAIL.includes(finishReason)) {
        console.warn(`[aiClient] ⚡ Fast-fail on ${finishReason} — skipping retries, caller should use fallback`);
        captureMessage(`Gemini image blocked by ${finishReason} — fast-fail to fallback`, 'warning');
        return null;
      }

      if (imgRetry < MAX_IMG_GEN_RETRIES) {
        const delayMs = (imgRetry + 1) * 2000; // 2s, 4s
        console.warn(`[aiClient] 🔁 Empty parts (${finishReason}) — waiting ${delayMs}ms before retry ${imgRetry + 1}/${MAX_IMG_GEN_RETRIES}`);
        await new Promise(r => setTimeout(r, delayMs));
        continue;
      }

      captureMessage(`Gemini image gen returned text only after ${MAX_IMG_GEN_RETRIES} retries (${finishReason}): ${textParts.substring(0, 100)}`, 'warning');
      return null;

    } catch (err) {
      if (imgRetry < MAX_IMG_GEN_RETRIES) {
        console.warn(`[aiClient] 🔁 Gemini image gen error on attempt ${imgRetry + 1}, retrying:`, err instanceof Error ? err.message : String(err));
        await new Promise(r => setTimeout(r, 2000));
        continue;
      }
      console.error('[aiClient] Gemini image generation failed:', err);
      captureException(err instanceof Error ? err : new Error(String(err)));
      return null;
    }
  }
  return null;
}

// Helper: Calculate GCD for aspect ratio simplification (used by Master Canvas)
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}