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
// 🎯 v14 SSOT: Universal Matrix is the single source of truth for all strength values
import { getModelStrength } from "./universalMatrix.ts";

// Note: corsHeaders moved to corsHeaders.ts - use getCorsHeaders() instead

// ========================================
// 🔐 SECURITY: Explicit Timeout Configuration
// ========================================
// All external API calls must have explicit timeouts to prevent
// indefinite hangs that can exhaust serverless function resources.
// Default: 90 seconds (generous for AI image generation)
// ========================================
const API_TIMEOUT_MS = DEFAULT_FETCH_TIMEOUT_MS; // 90000ms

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
const _replicateCircuit = createCircuitBreaker(4, 90000);      // Replicate: 4 failures → 90s cooldown
const _higgsfieldCircuit = createCircuitBreaker(3, 60000);     // Higgsfield: 3 failures → 60s cooldown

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
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured');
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
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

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
  isEnhanced?: boolean
): Promise<EvaluationScores> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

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

Evaluate with professional impartiality. Goal: Does the enhancement provide a measurable objective gain over the original while preserving identity?
- 1-3: Poor quality, major issues visible
- 4-5: Below average, noticeable problems
- 6-7: Good quality, acceptable for publishing
- 7.5: Professional result — clear measurable improvement
- 8-9: Excellent, portfolio-grade enhancement
- 9+: Flawless restoration with measurable gain on all dimensions
Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.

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
    "reasoning": "<1-2 sentences explaining identity preservation>",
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
${isEnhanced ? `⚠️ ENHANCED IMAGE — identity = RECOGNIZABILITY ONLY. Intentional retouching (skin smoothing, color grading, lighting) is NOT a flaw.
- Osteological: Same face shape/proportions as original subject? (8+ = clearly same person)
- Skin Texture: Is retouching natural-looking and consistent? (do NOT penalize smoothing — it is intentional)
- Skin Tone: Is skin tone consistent with the subject? (do NOT penalize intentional color grading)
- Feature Fidelity: Are eyes/nose/mouth recognizably the same person's features?` : `- Osteological: Bone structure, skull shape, facial proportions preserved?
- Skin Texture: Natural pores, micro-details, not plastic/smoothed?
- Skin Tone: Melanin accurate, no color shift, natural look?
- Feature Fidelity: Eyes, nose, mouth exact shape preserved?`}

🎨 THEME (Weight: ${wTh}%)
- Lighting Match: Does light direction/temperature fit ${derivative || 'general use'}?
- Background Logic: Does background make sense for ${derivative || 'the context'}?
- Outfit Coherence: Does clothing style fit the intended vibe?
- Mood Alignment: Overall emotional feel matches intended use?

✨ AESTHETICS (Weight: ${wAe}%)
- Color Harmony: Are colors balanced and pleasing?
- Depth/Bokeh: Is subject-background separation good?
- Composition: Is framing balanced, rule of thirds?
- Visual Pop: Does it grab attention, scroll-stopping?

🔧 TECHNICAL (Weight: ${wTe}%)
- Sharpness: Are edges crisp, focus accurate?
- Denoise Quality: Clean but NOT plastic/artificial?
- Exposure: Highlights/shadows balanced, good dynamic range?
- Resolution: Fine details preserved at pixel level?

${isEnhanced ? `📸 ENHANCED IMAGE CONTEXT: This is a professionally retouched/enhanced version of an original photo. The goal was to IMPROVE it. Score whether it achieves a measurable gain over a typical unretouched photo. Improvements like skin smoothing, color grading, lighting enhancement, sharpening are EXPECTED and should NOT lower the score.` : ''}
${context ? `Additional context: ${context}` : ''}

FINAL SCORE FORMULA: (identity.score × ${wId/100}) + (theme.score × ${wTh/100}) + (aesthetics.score × ${wAe/100}) + (technical.score × ${wTe/100})
CALIBRATION REMINDER: 7.5 = Professional result (clear measurable gain over original). 9+ = Flawless restoration. Evaluate whether the enhancement meaningfully improved without degrading identity. Score accurately and impartially.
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
      thinkingConfig: { thinkingLevel: 'minimal' },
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
  isEnhanced?: boolean
): Promise<{ scores: EvaluationScores; isQuantum: boolean }> {
  const attemptQuantum = () => scoreImageWithQuantumScoring(
    imageBase64, category, subCategory, derivative, context, contextualWeights, isEnhanced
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
  removalPoints?: Array<{ x: number; y: number; id: string }> // 🎯 v9.6 MAGIC ERASER: Points marked for surgical removal
): Promise<string> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    throw new Error('GOOGLE_API_KEY not configured');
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

  // 🎯 BUG FIX #4: Build contextual examples based on subCategory and derivatives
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

  const derivativeGuidance = derivativeContext ? (isFrench
    ? `\n🎯 **CONTEXTE D'UTILISATION : ${derivativeContext}**\nL'utilisateur veut optimiser cette image pour "${derivativeContext}".\nTes 4 recettes DOIVENT être adaptées à ce contexte spécifique.\nExemples d'adaptation :\n- "LinkedIn/Professional" → Mise en valeur professionnelle, crédibilité, sérieux\n- "Dating Apps" → Attractivité, chaleur, accessibilité\n- "Instagram/Social" → Esthétique tendance, impact visuel\n- "Vacation/Travel" → Ambiance décontractée, souvenirs chaleureux\nAjuste tes recettes en conséquence pour maximiser l'impact pour "${derivativeContext}".`
    : `\n🎯 **USE CONTEXT: ${derivativeContext}**\nUser wants to optimize this image for "${derivativeContext}".\nYour 4 recipes MUST be adapted to this specific context.\nAdaptation examples:\n- "LinkedIn/Professional" → Professional value, credibility, seriousness\n- "Dating Apps" → Attractiveness, warmth, accessibility\n- "Instagram/Social" → Trendy aesthetics, visual impact\n- "Vacation/Travel" → Relaxed ambiance, warm memories\nAdjust your recipes accordingly to maximize impact for "${derivativeContext}".`
  ) : '';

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

  console.log('[callGeminiVisionForAnalysis] Starting complete analysis with Gemini 3 Flash...');

  // 🧠 v8.0.13 BRAIN WAKE UP: Log which mode we're using
  if (customSystemPrompt) {
    console.log('🧠 [BRAIN WAKE UP] Using Golden Master + enriched userPrompt with DEEP ANALYSIS instructions');
    console.log('🧠 [BRAIN WAKE UP] userPrompt length:', userPrompt.length, 'chars (should be ~2000+ with brain wake up)');
  } else {
    console.log('⚠️ [FALLBACK] Using default systemInstruction (no Golden Master)');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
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

  // 🔁 v14: Retry exponential backoff on transient errors
  const response = await fetchWithGeminiRetry(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 'callGeminiVisionForAnalysis');

  const data = await response.json();
  _lastThoughtSignature = extractThoughtSignature(data);
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  console.log('[callGeminiVisionForAnalysis] Response received, length:', text.length);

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
 * ========================================
 * REPLICATE NANOBANANA - GÉNÉRATION D'IMAGES
 * ========================================
 *
 * ✅ Utilise le modèle Replicate "google/nano-banana"
 * ✅ Support text-to-image ET image-to-image (refinement/img2img)
 * ✅ API simple et fiable avec polling automatique
 * ✅ Retourne l'image en base64
 *
 * @param prompt - Prompt de génération (envoyé tel quel)
 * @param imageBase64 - Image source pour le mode raffinement/img2img (optionnel)
 * @param options - Options de génération (mode: subtle/balanced/intense)
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callNanoBananaImageGeneration(
  prompt: string,
  imageBase64?: string,
  options?: {
    mode?: 'subtle' | 'balanced' | 'intense';
    strengthMultiplier?: number;
    strength?: number;  // 🔬 v9.6.2: Direct strength from BLUR BOOST
    category?: string;
    zoomNegativePrompts?: string[];
    aspectRatio?: string;  // 🎯 v9.6.3: User-selected aspect ratio (priority over auto-detection)
    renderMode?: 'faithful' | 'creative';  // 🛡️ v10.2: For optimizer bypass
    detailLevel?: 'standard' | 'high' | 'ultra';  // 🎯 Phase 3: Resolution control
    seed?: number;  // 🌱 A2 Seed Bridge: Deterministic seed for Sandbox Replay
    technicianNegativePrompts?: string[];  // v18.10: Filtered technician-specific exclusions (Faithful mode)
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  // v16.1: Circuit breaker check for Replicate
  if (isCircuitOpenFor(_replicateCircuit)) {
    console.warn(`[aiClient] Replicate circuit OPEN — skipping Nano Banana call`);
    return null;
  }

  // Configuration retry pour rate limiting
  const MAX_RETRIES = 3;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] Calling Replicate Nanobanana (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // Construction du payload selon la vraie API Nano Banana
      let finalPrompt = prompt;

      // 🎯 v2.5.3 CRITICAL FIX: Normalize mode to prevent BALANCED fallback bug
      // BUG FIX: If mode was 'Intense' (capitalized) or any unexpected value, it fell into BALANCED else branch
      const strengthMultiplier = options?.strengthMultiplier || 1.0;

      // 🛡️ NORMALIZE MODE: Lowercase + map French variations + validate
      const rawMode = (options?.mode || 'balanced').toLowerCase().trim();
      const validModes = ['intense', 'subtle', 'balanced', 'fort', 'subtil'];

      // Log warning if unexpected mode received (helps debug frontend issues)
      if (!validModes.includes(rawMode)) {
        console.warn(`[aiClient] ⚠️ UNEXPECTED MODE "${options?.mode}" received → defaulting to BALANCED`);
        console.warn(`[aiClient] ⚠️ Valid modes are: ${validModes.join(', ')}`);
      }

      // Map French variations to English equivalents
      const explicitMode =
        rawMode === 'fort' ? 'intense' :
        rawMode === 'subtil' ? 'subtle' :
        validModes.includes(rawMode) ? rawMode : 'balanced';

      // 🛡️ v3.0.2 FIX: Check if prompt ALREADY has mode instructions from Gemini/coherentPrompt
      // If yes, DON'T add redundant/contradictory suffixes
      const promptLower = prompt.toLowerCase();
      const hasExistingModeInstructions =
        promptLower.includes('intense') ||
        promptLower.includes('transformation') ||
        promptLower.includes('dramatic') ||
        promptLower.includes('subtle') ||
        promptLower.includes('balanced') ||
        promptLower.includes('enhancement mode') ||
        promptLower.includes('coherent') ||
        prompt.length > 500; // Long prompts from Gemini already have instructions

      if (hasExistingModeInstructions) {
        // DON'T add any suffix - prompt already has instructions
        console.log(`[aiClient] 📋 SKIP MODE SUFFIX: Prompt already has instructions (length=${prompt.length}, mode=${explicitMode})`);
        // finalPrompt stays as original prompt
      } else {
        // Only add suffix for short/simple prompts without mode instructions
        console.log(`[aiClient] 📋 ADD MODE SUFFIX: Short prompt without instructions (length=${prompt.length}, mode=${explicitMode})`);

        // 🚨 v3.0.2 FIX: EXPLICIT mode matching - NO catch-all else clause
        // ONLY add suffix that EXACTLY matches the requested mode
        if (explicitMode === 'intense') {
          finalPrompt = `${prompt}\n\nINTENSE TRANSFORMATION: Make dramatic, bold, clearly visible changes. Transform 70-90% of elements.`;
          console.log(`[aiClient] ✅ Added INTENSE suffix`);
        } else if (explicitMode === 'subtle') {
          finalPrompt = `${prompt}\n\nSUBTLE REFINEMENT: Apply precise micro-adjustments. LOCK 85-90% of original structure while optimizing lighting and color.`;
          console.log(`[aiClient] ✅ Added SUBTLE suffix`);
        } else if (explicitMode === 'balanced') {
          // ONLY add balanced suffix if mode is EXPLICITLY 'balanced'
          finalPrompt = `${prompt}\n\nBALANCED ENHANCEMENT: Make moderate, visible changes. 40-60% transformation.`;
          console.log(`[aiClient] ✅ Added BALANCED suffix`);
        } else {
          // Unknown mode - DO NOT add any suffix, log warning
          console.warn(`[aiClient] ⚠️ UNKNOWN MODE "${explicitMode}" - no suffix added`);
        }
      }

      console.log(`[aiClient] Mode: ${explicitMode.toUpperCase()}, Strength: ${strengthMultiplier}x`);

      // 🧹 v3.0.2 FIX: SANITIZE PROMPT HERE - The "Douanier Final"
      // This is the LAST checkpoint before sending to Replicate
      // Removes ALL emojis, markdown, and meta-comments from the COMPLETE prompt
      // 🛡️ v10.2 FIX: Use actual renderMode from options, not inferred from intensity
      const renderModeForSanitizer: 'faithful' | 'creative' = options?.renderMode ||
        (explicitMode === 'subtle' ? 'faithful' : 'creative');
      const sanitizedPrompt = sanitizePromptForGeneration(finalPrompt, renderModeForSanitizer, options?.detailLevel, options?.category); // v16.2: Landscape Shield
      console.log(`[aiClient] SANITIZER: ${finalPrompt.length} → ${sanitizedPrompt.length} chars (${Math.round((1 - sanitizedPrompt.length / finalPrompt.length) * 100)}% reduction)`);

      // 🍌 v9.2.2: NANO BANANA OPTIMIZER - Compress & translate for image model
      // 🛡️ v10.2 CRITICAL FIX: BYPASS optimizer for FAITHFUL mode
      // Faithful prompts need surgical precision - optimizer destroys technical directives
      const isFaithfulMode = options?.renderMode === 'faithful';

      console.log(`[aiClient] ════════════════════════════════════════`);
      console.log(`[aiClient] 🔍 PRE-OPTIMIZATION (${sanitizedPrompt.length} chars, renderMode=${options?.renderMode || 'unknown'}):`);
      console.log(`[aiClient] ${sanitizedPrompt.substring(0, 300)}${sanitizedPrompt.length > 300 ? '...' : ''}`);
      console.log(`[aiClient] ════════════════════════════════════════`);

      // 🛡️ v10.2: FAITHFUL = sanitize only, CREATIVE = optimize aggressively
      const cleanPrompt = isFaithfulMode
        ? sanitizedPrompt  // Faithful: Keep full technical prompt, no optimization
        : optimizeForNanoBanana(sanitizedPrompt);  // Creative: Compress for image model

      console.log(`[aiClient] ════════════════════════════════════════`);
      console.log(`[aiClient] 🍌 POST-PROCESSING (${cleanPrompt.length} chars, optimizer=${isFaithfulMode ? 'BYPASSED' : 'ACTIVE'}):`);
      console.log(`[aiClient] ${cleanPrompt.substring(0, 300)}${cleanPrompt.length > 300 ? '...' : ''}`);
      console.log(`[aiClient] ════════════════════════════════════════`);

      if (isFaithfulMode) {
        console.log(`[aiClient] 🛡️ v10.2 FAITHFUL BYPASS: Optimizer SKIPPED - Technical directives preserved`);
      }

      // 🔍 v9.2.3 DEBUG: Check if technical jargon was translated
      console.log(`[FINAL CHECK] Has "Zone I"? ${cleanPrompt.includes('Zone I')}`);
      console.log(`[FINAL CHECK] Has "Zone 0-4"? ${cleanPrompt.includes('Zone 0-4')}`);
      console.log(`[FINAL CHECK] Has "High-Pass"? ${cleanPrompt.includes('High-Pass') || cleanPrompt.includes('High-pass')}`);
      console.log(`[FINAL CHECK] Has "Micro-contrast"? ${cleanPrompt.includes('Micro-contrast') || cleanPrompt.includes('micro-contrast')}`);
      if (cleanPrompt.includes('Zone I') || cleanPrompt.includes('High-Pass') || cleanPrompt.includes('High-pass')) {
        console.warn(`[FINAL CHECK] ⚠️ TECHNICAL JARGON STILL PRESENT - Optimizer may have failed!`);
      }

      // 🎯 v9.2.2: Final log showing EXACTLY what is sent to Replicate
      console.log(`[aiClient] 🚀 SENDING PROMPT TO REPLICATE (mode=${explicitMode}, ${cleanPrompt.length} chars):`);
      console.log(`[aiClient] ────────────────────────────────────────`);
      console.log(`[aiClient] ${cleanPrompt.substring(0, 500)}${cleanPrompt.length > 500 ? '...[truncated]' : ''}`);
      console.log(`[aiClient] ────────────────────────────────────────`);

      // 🎯 v9.6.3 FIX: User ratio > Auto-detection (OUTPAINTING FIX)
      // If user selected a ratio, use it. Otherwise, detect from original image.
      const detectedAspectRatio = imageBase64 ? detectAspectRatio(imageBase64) : "1:1";
      const finalRatio = options?.aspectRatio && options.aspectRatio !== 'original'
        ? options.aspectRatio
        : detectedAspectRatio;

      console.log(`[aiClient] 📐 Aspect Ratio: user=${options?.aspectRatio || 'none'}, detected=${detectedAspectRatio}, final=${finalRatio}`);

      // 🎯 v14 SSOT: Strength from universalMatrix.ts (single source of truth)
      const effectiveRenderMode = options?.renderMode || 'faithful';
      const defaultStrength = getModelStrength('banana', effectiveRenderMode, explicitMode as 'subtle' | 'balanced' | 'intense');
      const finalStrength = options?.strength ?? defaultStrength;
      if (options?.strength === undefined) {
        console.warn(`[aiClient] 🍌 ⚠️ No strength provided, using universalMatrix: ${defaultStrength}`);
      }
      console.log(`[aiClient] 🔬 Strength: provided=${options?.strength ?? 'none'}, matrix=${defaultStrength}, final=${finalStrength}`);

      // 🌱 A2 Seed Bridge: Deterministic seed for Sandbox Replay
      const generationSeed = options?.seed ?? Math.floor(Math.random() * 2147483647);

      const input: Record<string, unknown> = {
        prompt: cleanPrompt,
        aspect_ratio: finalRatio,
        output_format: "png",
        prompt_strength: finalStrength,  // 🔬 v9.6.4: BLUR BOOST strength applied
        seed: generationSeed  // 🌱 A2: Reproducible generation
      };
      console.log(`[aiClient] 🌱 Seed: ${generationSeed}`);

      // 🚨 CRITICAL: Negative prompt for ETHICAL protection and QUALITY control
      // ALWAYS include anti-darkening and skin tone protection
      let negativePromptParts = [
        // Anti-darkening (CRITICAL for all images)
        "dark filter", "darkened image", "dimmed photo", "muddy shadows",
        "over-darkened", "heavy vignette", "excessive shadow", "black crush",
        "underexposed look", "moody dark filter", "cinematic dark grade",
        // Skin tone protection (for portraits)
        "lightened skin", "whitewashed", "darkened skin", "changed ethnicity",
        "altered complexion", "skin tone modification", "colorism", "ethnic feature changes",
        // Quality issues (NOTE: "noise" deliberately removed - we WANT natural grain for raw photo authenticity)
        "blurry", "low quality", "pixelated", "distorted", "artifacts",
        // 🎯 ANTI-CGI / ORGANIC REALISM (prevents AI-filter look)
        "CGI render", "3D render look", "computer generated appearance",
        "plastic skin", "wax figure look", "doll-like appearance",
        "AI filter aesthetic", "instagram filter look", "beauty app processed",
        "over-smoothed skin", "destroyed skin texture", "airbrushed face",
        "synthetic lighting", "fake bokeh", "artificial depth blur",
        "HDR tonemapping artifacts", "excessive clarity filter",
        "frequency separation artifacts", "skin blur layer",
        "unnatural specular highlights", "fake subsurface scattering",
        "orange skin tone shift", "oversaturated colors", "vibrance filter abuse"
      ];

      // Add mode-specific negative prompts (explicitMode is already normalized above)
      if (explicitMode === 'intense') {
        // INTENSE mode: avoid subtlety
        negativePromptParts.push("subtle", "minimal", "imperceptible", "weak changes");
      } else if (explicitMode === 'subtle') {
        // SUBTLE mode: avoid overdoing
        negativePromptParts.push("dramatic", "obvious", "artificial", "over-processed", "extreme changes");
      }

      // 👥 COUPLE/GROUP ANATOMICAL SAFETY (prevents body fusion horrors)
      const category = options?.category?.toLowerCase() || '';
      if (category.includes('couple') || category.includes('group') || category.includes('groupe')) {
        negativePromptParts.push(
          "fused bodies", "fused hands", "extra limbs", "extra hands",
          "missing limbs", "mutated hands", "extra people", "floating limbs",
          "distorted faces in background", "clones", "twins", "merged bodies",
          "conjoined limbs", "body horror", "anatomical errors"
        );
        console.log(`[aiClient] 👥 Anatomical safety negative prompts added for ${category} category`);
      }

      // 🛡️ v3.0.5 BIOMETRIC IDENTITY SHIELD - Anti-Morphing Protection (ALL Human Categories)
      const isHumanCategory =
        category.includes('selfie') ||
        category.includes('portrait') ||
        category.includes('couple') ||
        category.includes('group') ||
        category.includes('groupe');

      if (isHumanCategory) {
        negativePromptParts.push(
          // Anti-Morphing (CRITICAL - prevents facial structure alteration)
          "phenotype alteration", "cranial distortion", "facial feature refinement",
          "nose job", "rhinoplasty look", "cosmetic surgery appearance",
          "eye surgery look", "blepharoplasty", "canthal tilt change",
          "jaw reshaping", "chin implant look", "cheekbone enhancement",
          "facial slimming", "face elongation", "skull shape change",
          // Anti-Beautification (preserves natural features)
          "airbrushed skin", "porcelain doll face", "uncanny valley",
          "wax figure", "mannequin face", "smoothed out features",
          "removed moles", "removed freckles", "removed birthmarks",
          // Eye biometrics protection
          "changed eye spacing", "altered eye shape", "modified eye angle",
          "different eye color", "enlarged eyes", "anime eyes",
          // Ethnic feature protection
          "westernized features", "ethnic feature alteration", "race change"
        );
        console.log(`[aiClient] 🛡️ Biometric Identity Shield (Anti-Morphing) added for ${category} category`);

        // v16.0 TRICHOLOGICAL LOCK: Anti-hair-hallucination negative prompts
        negativePromptParts.push(
          "hair added where none exists", "hair growth on bald head", "wig appearance",
          "unnatural hair addition", "hairline extension", "hair on shaved scalp"
        );
        console.log(`[aiClient] v16.0 TRICHOLOGICAL LOCK: Anti-hair negative prompts added (6 terms)`);

        // v15.9 BIOMETRIC GOD: Anti-styling-parasite negative prompts
        negativePromptParts.push(
          // Anti-skin-smoothing (counters "flawless/porcelain/glass-skin" parasites)
          "smoothed skin texture", "removed pores", "plastic complexion",
          "dermabrasion effect", "beauty filter", "skin smoothing filter",
          "erased skin texture", "poreless skin", "perfect complexion",
          // Anti-bone-reshaping (counters "sculpted/contoured" parasites)
          "reshaped jawline", "refined bone structure", "narrowed nose bridge",
          "face slimming filter", "chin reshaping", "forehead reshaping",
          // Anti-age-alteration (counters parasites that de-age)
          "baby face effect", "age regression", "juvenilized features"
        );
        console.log(`[aiClient] v15.9 BIOMETRIC GOD: Anti-parasite negative prompts added (18 terms)`);

        // 🎬 v6.6.1 ANTI-HALLUCINATION SHIELD (fixes Light Behavior vocabulary bugs)
        // Prevents AI from interpreting poetic vocabulary as visual elements
        negativePromptParts.push(
          // Anti-Light Hallucination ("glow" → divine orb, "soft" → white shirt)
          "halo", "sunburst", "divine light", "glowing edges", "light orb",
          "ethereal glow", "heavenly light", "angelic halo", "lens flare",
          // Anti-Clothing Hallucination (AI was adding white shirts)
          "clothes change", "white shirt", "different outfit", "outfit upgrade",
          "changed clothing", "new clothes", "wardrobe change", "fabric change",
          // Anti-Filter/Skin Hallucination ("cool" → gray skin)
          "filter look", "gray skin", "grey skin", "sickly skin", "pale grey face",
          "desaturated skin", "Instagram filter", "TikTok filter", "social media filter"
        );
        console.log(`[aiClient] 🎬 v6.6.1 Anti-Hallucination Shield added (prevents light/clothing/skin hallucinations)`);
      }

      // 🐾 PETS/ANIMALS - Anti-Cartoon Protection (LAW 4b)
      if (category.includes('pet') || category.includes('animal')) {
        negativePromptParts.push(
          // Anti-Cartoon (CRITICAL - prevents Pixar/Disney style)
          "cartoon", "3D render", "Pixar style", "Disney style", "animated",
          "CGI animal", "stuffed toy look", "plush toy", "mascot style",
          "anthropomorphic", "humanized animal", "cartoon eyes",
          // Anatomical safety
          "extra legs", "extra tails", "twisted paws", "fused ears",
          "deformed snout", "mutated whiskers", "wrong number of toes",
          "extra eyes", "misplaced ears", "floating body parts"
        );
        console.log(`[aiClient] 🐾 Anti-Cartoon protection added for ${category} category`);
      }

      // 📦 PRODUCTS - OCR Guard & Commercial Integrity (LAW 4c)
      if (category.includes('product')) {
        negativePromptParts.push(
          // OCR Guard (Text/Logo Protection)
          "warped logo", "misspelled text", "illegible label", "distorted typography",
          "blurry text", "stretched logo", "inverted text", "corrupted brand name",
          "unreadable packaging", "text artifacts", "logo mutation",
          // Commercial integrity
          "wrong product shape", "deformed packaging", "melted product",
          "impossible product geometry", "floating product elements"
        );
        console.log(`[aiClient] 📦 OCR Guard protection added for ${category} category`);
      }

      // 🍽️ FOOD/BEVERAGE - Gastrophysics Integrity (LAW 4d)
      if (category.includes('food') || category.includes('beverage') || category.includes('boisson')) {
        negativePromptParts.push(
          // Anti-plastic food
          "plastic food", "artificial looking food", "wax food", "fake food",
          "food prop", "inedible appearance", "synthetic ingredients",
          // Ingredient protection
          "wrong ingredients", "changed dish type", "mutated food",
          "impossible food geometry", "floating food elements",
          // Human contamination (Food should NOT have human skin vocabulary)
          "pores on food", "skin texture on food", "human skin appearance"
        );
        console.log(`[aiClient] 🍽️ Gastrophysics protection added for ${category} category`);
      }

      // 👗 FASHION/OUTFIT - Editorial Textile Integrity (LAW 4e)
      if (category.includes('fashion') || category.includes('outfit') || category.includes('tenue') || category.includes('mode')) {
        negativePromptParts.push(
          // Anti-CGI garment
          "plastic fabric", "CGI garment", "impossible drape", "floating fabric",
          "physics-defying cloth", "synthetic cloth appearance", "rendered clothing",
          // Textile integrity
          "stretched pattern", "warped print", "impossible seams",
          "gravity-defying fabric", "cloth clipping through body",
          "impossible fold patterns", "metallic fabric look"
        );
        console.log(`[aiClient] 👗 Editorial Textile protection added for ${category} category`);
      }

      // 📸 ZOOM GUARD NEGATIVE PROMPTS (prevents hallucination when zooming)
      const zoomNegativePrompts = options?.zoomNegativePrompts || [];
      if (zoomNegativePrompts.length > 0) {
        negativePromptParts.push(...zoomNegativePrompts);
        console.log(`[aiClient] 📸 Zoom Guard added ${zoomNegativePrompts.length} anti-hallucination negative prompts`);
      }

      // v18.10: Inject technician-specific negative prompts (pre-filtered for derivative conflicts)
      // These come LAST so they layer on top of global/category negatives without overriding them.
      if (options?.technicianNegativePrompts && options.technicianNegativePrompts.length > 0) {
        negativePromptParts.push(...options.technicianNegativePrompts);
        console.log(`[aiClient] 🔧 Technician negatives injected: ${options.technicianNegativePrompts.length} terms`);
      }

      input.negative_prompt = negativePromptParts.join(", ");
      console.log(`[aiClient] 🚨 Negative prompt applied (${negativePromptParts.length} restrictions)`);

      // Mode Img2Img: Ajouter l'image source si fournie
      if (imageBase64) {
        // Nettoyage du Base64 pour le convertir en data URL
        const cleanBase64 = imageBase64.includes('base64,')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;

        // v15.1 MC1: Canvas dimension guard — hard reject oversized images
        const MAX_REPLICATE_DIM = 4096;
        const MAX_PAYLOAD_BYTES = 10 * 1024 * 1024;
        const payloadSizeEstimate = cleanBase64.length * 0.75;
        if (payloadSizeEstimate > MAX_PAYLOAD_BYTES) {
          throw new Error(`Image payload ~${Math.round(payloadSizeEstimate / 1024 / 1024)}MB exceeds ${MAX_PAYLOAD_BYTES / 1024 / 1024}MB limit`);
        }
        const imgDims = detectImageDimensions(cleanBase64);
        if (imgDims && (imgDims.width > MAX_REPLICATE_DIM || imgDims.height > MAX_REPLICATE_DIM)) {
          throw new Error(`Image ${imgDims.width}x${imgDims.height} exceeds ${MAX_REPLICATE_DIM}px dimension limit`);
        }

        // Nano Banana attend un ARRAY d'images dans "image_input"
        input.image_input = [cleanBase64];

        console.log(`[aiClient] 🔍 DIAGNOSTIC - Nano Banana payload:`, {
          promptLength: finalPrompt.length,
          explicitMode: explicitMode.toUpperCase(),
          strengthMultiplier: strengthMultiplier,
          hasNegativePrompt: !!input.negative_prompt,
          imageDimensions: imgDims ? `${imgDims.width}x${imgDims.height}` : 'unknown',
          payloadSizeMB: Math.round(payloadSizeEstimate / 1024 / 1024 * 10) / 10,
          promptPreview: finalPrompt.substring(0, 300) + '...'
        });
      }

      // 1. Lancer la prédiction avec le bon endpoint et version hash
      const NANOBANANA_VERSION = "7ea0000951d8ec4b579c6f7e12533077a32bc60be3a8a70d171cd57eb2341ed4";

      // 🔐 SECURITY: Explicit timeout (90s) to prevent indefinite hangs
      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Demande à Replicate d'attendre jusqu'à 60s avant de répondre
        },
        body: JSON.stringify({
          version: NANOBANANA_VERSION,
          input: input
        }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      // 🎯 DIAGNOSTIC LOG CRITIQUE
      console.log(`[aiClient] 📋 FULL DIAGNOSTIC - Nano Banana Request:`, {
        endpoint: "https://api.replicate.com/v1/predictions",
        version: NANOBANANA_VERSION,
        payload: {
          input: {
            promptLength: String(input.prompt).length,
            promptStart: String(input.prompt).substring(0, 200),
            hasImageInput: !!input.image_input,
            hasNegativePrompt: !!input.negative_prompt,
            aspectRatio: input.aspect_ratio,
            outputFormat: input.output_format
          }
        },
        options: {
          mode: options?.mode,
          strengthMultiplier: options?.strengthMultiplier
        }
      });

      // v15.4 2.11: Differentiated Replicate error handling
      if (!createResponse.ok) {
        const status = createResponse.status;

        // AUTH ERRORS (401/403) → Fail Fast, no retry (credentials won't change)
        if (status === 401 || status === 403) {
          const errorText = await createResponse.text();
          console.error(`[aiClient] FAIL FAST: Replicate auth error ${status}:`, errorText);
          throw new Error(`Replicate auth error ${status} — check REPLICATE_API_TOKEN`);
        }

        // RATE LIMIT (429) → Retry with server-specified delay
        if (status === 429) {
          let retryAfter = 10;
          try { retryAfter = (await createResponse.json()).retry_after || 10; } catch { /* use default */ }
          console.warn(`[aiClient] Rate limited (429). Waiting ${retryAfter}s before retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) {
            await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
            retryCount++;
            continue;
          }
          throw new Error(`Replicate rate limit exceeded after ${MAX_RETRIES} retries`);
        }

        // SERVER ERRORS (500/502/503) → Retry with exponential backoff
        if (status >= 500) {
          const backoffMs = Math.min(Math.pow(2, retryCount) * 1000, 15000);
          console.warn(`[aiClient] Replicate server error ${status}. Backoff ${backoffMs}ms, retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) {
            await new Promise(resolve => setTimeout(resolve, backoffMs));
            retryCount++;
            continue;
          }
          throw new Error(`Replicate server error ${status} after ${MAX_RETRIES} retries`);
        }

        // CLIENT ERRORS (4xx other than 401/403/429) → Fail Fast
        const errorText = await createResponse.text();
        console.error(`[aiClient] Replicate client error ${status}:`, errorText);
        throw new Error(`Replicate client error ${status}: ${errorText.substring(0, 200)}`);
      }

      // Parser la réponse initiale comme TEXTE pour éviter références circulaires
      const initialResponseText = await createResponse.text();

      // Log pour debug
      console.log(`[aiClient] Initial response preview (first 500 chars):`, initialResponseText.substring(0, 500));

      // Helper: extraire URL depuis le texte JSON brut
      const extractUrlFromJsonText = (jsonText: string): { status: string; url: string | null; id?: string } => {
        // Extraire le status (essayer plusieurs formats)
        let status = "unknown";
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        if (statusMatch) {
          status = statusMatch[1];
        } else {
          // Format sans guillemets: "status":starting
          const statusMatch2 = jsonText.match(/"status"\s*:\s*(\w+)/);
          if (statusMatch2) status = statusMatch2[1];
        }

        // Extraire l'ID
        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Extraire l'URL de l'output - chercher n'importe quelle URL https:// dans tout le JSON
        // Format 1: "output":["https://..."]
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 2: "output":"https://..."
        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 3: chercher toute URL dans "urls" ou autre propriété
        outputMatch = jsonText.match(/"urls?"\s*:\s*\[?\s*"(https?:\/\/replicate\.delivery\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 4: dernière chance - chercher n'importe quelle URL replicate.delivery
        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        return { status, url: null, id };
      };

      // Extraire infos de la réponse initiale
      const initialData = extractUrlFromJsonText(initialResponseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] Extracted from initial response: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        console.error(`[aiClient] ❌ Failed to extract prediction ID from response`);
        throw new Error("No prediction ID in response");
      }

      // Si l'URL est déjà disponible (Prefer: wait a fonctionné), pas besoin de poll
      if (imageUrl) {
        console.log(`[aiClient] ✅ Image URL available immediately (Prefer: wait worked)`);
        console.log(`[aiClient] Image URL obtained: ${imageUrl.substring(0, 80)}...`);

        // Télécharger et convertir en base64
        // 🔐 SECURITY: Shorter timeout for image download (30s)
        const imageResponse = await fetch(imageUrl, {
          signal: createTimeoutSignal(30000)
        });
        if (!imageResponse.ok) {
          throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
        }

        const imageBlob = await imageResponse.arrayBuffer();
        const bytes = new Uint8Array(imageBlob);

        // Conversion base64 par chunks pour éviter stack overflow
        let binary = '';
        const chunkSize = 8192;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
          binary += String.fromCharCode(...chunk);
        }
        const imageBase64Generated = btoa(binary);

        console.log(`[aiClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);
        return `data:image/png;base64,${imageBase64Generated}`;
      }

      // 2. Sinon, polling manuel
      const maxAttempts = 60;
      const pollInterval = 2000;
      let attempts = 0;

      while (!imageUrl && currentStatus !== "succeeded" && currentStatus !== "failed" && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        // 🔐 SECURITY: Timeout for poll request (15s)
        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: {
            "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
            "Content-Type": "application/json"
          },
          signal: createTimeoutSignal(15000)
        });

        if (!pollResponse.ok) {
          console.error(`[aiClient] Polling failed: ${pollResponse.status}`);
          break;
        }

        // Parser comme TEXTE pour éviter les références circulaires
        const responseText = await pollResponse.text();

        // Log un extrait pour debug (premier attempt seulement)
        if (attempts === 1) {
          const preview = responseText.substring(0, 500);
          console.log(`[aiClient] Response preview (first 500 chars):`, preview);
        }

        const extracted = extractUrlFromJsonText(responseText);

        currentStatus = extracted.status;
        imageUrl = extracted.url;

        if (imageUrl) {
          console.log(`[aiClient] ✅ Image URL captured at attempt ${attempts}`);
        }

        console.log(`[aiClient] Polling attempt ${attempts}: status=${currentStatus}, hasURL=${!!imageUrl}`);
      }

      // 3. Vérifier le résultat final
      console.log(`[aiClient] 🔍 Final status: "${currentStatus}", hasURL: ${!!imageUrl}`);

      if (!imageUrl) {
        console.error(`[aiClient] ❌ No image URL found after ${attempts} polling attempts`);
        throw new Error("No image URL in prediction output");
      }

      console.log(`[aiClient] ✅ Image URL obtained: ${imageUrl.substring(0, 80)}...`);

      // 5. Télécharger l'image et la convertir en base64
      // 🔐 SECURITY: Timeout for image download (30s)
      const imageResponse = await fetch(imageUrl, {
        signal: createTimeoutSignal(30000)
      });
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Conversion base64 par chunks pour éviter stack overflow
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Generated = btoa(binary);

      console.log(`[aiClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);

      // Retourner le format Data URL attendu par le frontend
      recordSuccessFor(_replicateCircuit);
      return `data:image/png;base64,${imageBase64Generated}`;

    } catch (error: unknown) {
      console.error("[aiClient] Image generation failed:", error);

      // v18.5 Axe X: Exponential backoff on ALL transient errors (rate limit, timeout, 503/502)
      const errMsg = error instanceof Error ? error.message : String(error);
      const errName = error instanceof Error ? error.name : '';
      const isTransient = errName === 'AbortError' ||
        errMsg.includes('Rate limit') ||
        errMsg.includes('timeout') ||
        errMsg.includes('503') ||
        errMsg.includes('502');

      if (isTransient && retryCount < MAX_RETRIES) {
        const delayMs = Math.pow(2, retryCount) * 1000;
        console.warn(`[aiClient] ⚠️ Nano Banana transient, retry ${retryCount + 1}/${MAX_RETRIES} in ${delayMs}ms: ${errMsg.substring(0, 80)}`);
        await new Promise(r => setTimeout(r, delayMs));
        retryCount++;
        continue;
      }

      // v16.1: Record Replicate circuit failure
      recordFailureFor(_replicateCircuit, 'Replicate');
      // Sinon, on retourne null pour permettre au backend de gérer le fallback
      return null;
    }
  }

  // Si on arrive ici, tous les retries ont échoué
  console.error("[aiClient] All retries exhausted");
  return null;
}

// ========================================
// 🔬 SAFETY GUARDRAILS v2.0 - Gemini Vision
// Replaces Sharp-based detection (incompatible with Deno)
// ========================================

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
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    console.warn('[SafetyGuardrails] ⚠️ No GOOGLE_API_KEY - skipping safety check');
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

/**
 * ========================================
 * 🔬 REAL-ESRGAN UPSCALE (REPLICATE)
 * ========================================
 *
 * Phase 3 M6: AI-powered image upscaling via Real-ESRGAN
 * Model: nightmareai/real-esrgan (Replicate)
 * Used for Ultra Detail Pipeline: Generation → ESRGAN → Polish Pass
 *
 * @param imageUrl - URL or data URI of the image to upscale
 * @param options - scale (2 or 4), faceEnhance (GFPGAN face restoration)
 * @returns URL of the upscaled image, or null on failure
 */
export async function callRealEsrganUpscale(
  imageUrl: string,
  options?: { scale?: 2 | 4; faceEnhance?: boolean }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  const scale = options?.scale ?? 2;
  const faceEnhance = options?.faceEnhance ?? true;
  const MAX_RETRIES = 2;
  let retryCount = 0;

  // v15.9 GFPGAN monitoring — track faceEnhance usage for identity_preservation impact analysis
  if (faceEnhance) {
    console.log(`[aiClient] ⚠️ GFPGAN ACTIVE — face_enhance=true. Monitor identity_preservation scores for regression. GFPGAN helps deblur but may alter facial geometry.`);
  }

  while (retryCount <= MAX_RETRIES) {
    console.log(`[aiClient] 🔬 Real-ESRGAN Upscale: scale=${scale}x, faceEnhance=${faceEnhance} (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

    try {
      const createResponse = await fetch("https://api.replicate.com/v1/models/nightmareai/real-esrgan/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait"
        },
        body: JSON.stringify({
          input: {
            image: imageUrl,
            scale,
            face_enhance: faceEnhance
          }
        }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      if (!createResponse.ok) {
        const status = createResponse.status;
        const errText = await createResponse.text().catch(() => 'unknown');

        // AUTH errors: fail fast, no retry
        if (status === 401 || status === 403) {
          console.error(`[aiClient] 🔬 Real-ESRGAN AUTH error: ${status} - ${errText}`);
          return null;
        }

        // TIMEOUT/GATEWAY errors: retry with backoff
        if (status === 408 || status === 429 || status === 504 || status >= 500) {
          retryCount++;
          if (retryCount > MAX_RETRIES) {
            console.error(`[aiClient] 🔬 Real-ESRGAN EXHAUSTED retries: ${status} - ${errText}`);
            return null;
          }
          const delay = Math.min(Math.pow(2, retryCount) * 1000, 10000);
          console.warn(`[aiClient] 🔬 Real-ESRGAN ${status} — retrying in ${delay}ms (${retryCount}/${MAX_RETRIES})`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }

        // Other client errors: fail fast
        console.error(`[aiClient] 🔬 Real-ESRGAN error: ${status} - ${errText}`);
        return null;
      }

      const prediction = await createResponse.json();

      if (prediction.status === 'succeeded' && prediction.output) {
        const outputUrl = typeof prediction.output === 'string' ? prediction.output : prediction.output;
        console.log(`[aiClient] 🔬 Real-ESRGAN SUCCESS: ${scale}x upscale complete`);
        return outputUrl;
      }

      if (prediction.status === 'failed') {
        console.error(`[aiClient] 🔬 Real-ESRGAN FAILED:`, prediction.error);
        return null;
      }

      console.warn(`[aiClient] 🔬 Real-ESRGAN unexpected status: ${prediction.status}`);
      return null;

    } catch (err) {
      retryCount++;
      if (retryCount > MAX_RETRIES) {
        console.error(`[aiClient] 🔬 Real-ESRGAN network error after ${MAX_RETRIES + 1} attempts:`, err);
        return null;
      }
      const delay = Math.min(Math.pow(2, retryCount) * 1000, 10000);
      console.warn(`[aiClient] 🔬 Real-ESRGAN network error — retrying in ${delay}ms (${retryCount}/${MAX_RETRIES})`);
      await new Promise(r => setTimeout(r, delay));
    }
  }

  return null;
}

/**
 * ========================================
 * 🍌🍌 NANO BANANA PRO (REPLICATE)
 * ========================================
 *
 * Premium image generation via Replicate Nano Banana Pro
 * Model: google/nano-banana-pro
 * Only available for Standard and Pro subscriptions
 *
 * Nearly identical to callNanoBananaImageGeneration() but uses Pro version
 * with higher resolution (up to 4K) and better quality
 *
 * @param prompt - Generation prompt (sent as-is)
 * @param imageBase64 - Source image for img2img mode (optional)
 * @param options - Generation options (mode, strengthMultiplier, category)
 * @returns Data URL of generated image (data:image/png;base64,...) or null
 */
export async function callNanoBananaProGeneration(
  prompt: string,
  imageBase64?: string,
  options?: {
    mode?: 'subtle' | 'balanced' | 'intense';
    strengthMultiplier?: number;
    strength?: number;  // 🔬 v9.6.2: Direct strength from BLUR BOOST
    category?: string;
    zoomNegativePrompts?: string[];
    aspectRatio?: string;  // 🎯 v9.6.3: User-selected aspect ratio (priority over auto-detection)
    renderMode?: 'faithful' | 'creative';  // 🛡️ v10.2: For sanitizer mode
    detailLevel?: 'standard' | 'high' | 'ultra';  // 🎯 Phase 3: Resolution control
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  // Nano Banana PRO version (vs standard: 7ea0000951d8ec4b579c6f7e12533077a32bc60be3a8a70d171cd57eb2341ed4)
  const NANOBANANA_PRO_VERSION = "53655acdc1e9ed435c1d4aa35806ccbd1d8f7dd6749f2b9cc340f216a7a0494e";

  const MAX_RETRIES = 3;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] 🍌🍌 Calling Nano Banana PRO (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 SAME LOGIC AS callNanoBananaImageGeneration
      // ═══════════════════════════════════════════════════════════════

      let finalPrompt = prompt;
      const strengthMultiplier = options?.strengthMultiplier || 1.0;

      // 🛡️ NORMALIZE MODE
      const rawMode = (options?.mode || 'balanced').toLowerCase().trim();
      const validModes = ['intense', 'subtle', 'balanced', 'fort', 'subtil'];

      const explicitMode =
        rawMode === 'fort' ? 'intense' :
        rawMode === 'subtil' ? 'subtle' :
        validModes.includes(rawMode) ? rawMode : 'balanced';

      // 🛡️ Add mode suffix if needed
      const promptLower = prompt.toLowerCase();
      const hasExistingModeInstructions =
        promptLower.includes('intense') ||
        promptLower.includes('transformation') ||
        promptLower.includes('subtle') ||
        promptLower.includes('balanced') ||
        prompt.length > 500;

      if (!hasExistingModeInstructions) {
        if (explicitMode === 'intense') {
          finalPrompt = `${prompt}\n\nINTENSE TRANSFORMATION: Make dramatic, bold, clearly visible changes. Transform 70-90% of elements.`;
        } else if (explicitMode === 'subtle') {
          finalPrompt = `${prompt}\n\nSUBTLE REFINEMENT: Apply precise micro-adjustments. LOCK 85-90% of original structure while optimizing lighting and color.`;
        } else if (explicitMode === 'balanced') {
          finalPrompt = `${prompt}\n\nBALANCED ENHANCEMENT: Make moderate, visible changes. 40-60% transformation.`;
        }
      }

      // 🧹 SANITIZE PROMPT
      // 🛡️ v10.2 FIX: Use actual renderMode from options, not inferred from intensity
      const renderModeForSanitizer: 'faithful' | 'creative' = options?.renderMode ||
        (explicitMode === 'subtle' ? 'faithful' : 'creative');
      const cleanPrompt = sanitizePromptForGeneration(finalPrompt, renderModeForSanitizer, options?.detailLevel, options?.category); // v16.2: Landscape Shield

      console.log(`[aiClient] 🍌🍌 Mode: ${explicitMode.toUpperCase()}, Prompt: ${cleanPrompt.length} chars`);

      // 🎯 v9.6.3 FIX: User ratio > Auto-detection (OUTPAINTING FIX)
      // If user selected a ratio, use it. Otherwise, detect from original image.
      const detectedAspectRatio = imageBase64 ? detectAspectRatio(imageBase64) : "1:1";
      const finalRatio = options?.aspectRatio && options.aspectRatio !== 'original'
        ? options.aspectRatio
        : detectedAspectRatio;

      console.log(`[aiClient] 📐 Aspect Ratio: user=${options?.aspectRatio || 'none'}, detected=${detectedAspectRatio}, final=${finalRatio}`);

      // 🎯 v14 SSOT: Strength from universalMatrix.ts (single source of truth)
      // Nano Banana Pro uses same matrix as Nano Banana (model='banana')
      const effectiveRenderMode = options?.renderMode || 'faithful';
      const defaultStrength = getModelStrength('banana', effectiveRenderMode, explicitMode as 'subtle' | 'balanced' | 'intense');
      const finalStrength = options?.strength ?? defaultStrength;
      console.log(`[aiClient] 🔬 Strength: provided=${options?.strength ?? 'none'}, matrix=${defaultStrength}, final=${finalStrength}`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 BUILD INPUT (same format as Nano Banana standard)
      // ═══════════════════════════════════════════════════════════════

      const input: Record<string, unknown> = {
        prompt: cleanPrompt,
        aspect_ratio: finalRatio,
        output_format: "png",
        resolution: (options?.detailLevel === 'high' || options?.detailLevel === 'ultra') ? '4K' : '2K',
        safety_filter_level: "block_only_high",
        prompt_strength: finalStrength  // 🔬 v9.6.4: BLUR BOOST strength applied
      };

      // Add image for img2img mode
      if (imageBase64) {
        const cleanBase64 = imageBase64.includes('base64,')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;

        // v15.1 MC1: Canvas dimension guard — hard reject
        const MAX_REPLICATE_DIM = 4096;
        const MAX_PAYLOAD_BYTES = 10 * 1024 * 1024;
        const payloadSizeEstimate = cleanBase64.length * 0.75;
        if (payloadSizeEstimate > MAX_PAYLOAD_BYTES) {
          throw new Error(`Image payload ~${Math.round(payloadSizeEstimate / 1024 / 1024)}MB exceeds ${MAX_PAYLOAD_BYTES / 1024 / 1024}MB limit`);
        }
        const imgDims = detectImageDimensions(cleanBase64);
        if (imgDims && (imgDims.width > MAX_REPLICATE_DIM || imgDims.height > MAX_REPLICATE_DIM)) {
          throw new Error(`Image ${imgDims.width}x${imgDims.height} exceeds ${MAX_REPLICATE_DIM}px dimension limit`);
        }

        input.image_input = [cleanBase64];
        console.log(`[aiClient] 🍌🍌 img2img mode with source image${imgDims ? ` (${imgDims.width}x${imgDims.height})` : ''}`);
      }

      console.log(`[aiClient] 🍌🍌 Sending to Replicate Nano Banana PRO...`);
      console.log(`[aiClient] 🍌🍌 Aspect ratio: ${detectedAspectRatio}`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 CALL REPLICATE API (identical to standard)
      // ═══════════════════════════════════════════════════════════════

      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait"
        },
        body: JSON.stringify({
          version: NANOBANANA_PRO_VERSION,
          input: input
        }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      // v15.4 2.11: Differentiated Replicate error handling (Nano Banana Pro)
      if (!createResponse.ok) {
        const status = createResponse.status;
        if (status === 401 || status === 403) {
          console.error(`[aiClient] 🍌🍌 FAIL FAST: Auth error ${status}`);
          throw new Error(`Replicate auth error ${status} — check REPLICATE_API_TOKEN`);
        }
        if (status === 429) {
          let retryAfter = 10;
          try { retryAfter = (await createResponse.json()).retry_after || 10; } catch { /* default */ }
          console.warn(`[aiClient] 🍌🍌 Rate limited (429). Waiting ${retryAfter}s, retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) { await new Promise(r => setTimeout(r, retryAfter * 1000)); retryCount++; continue; }
          throw new Error(`Replicate rate limit exceeded after ${MAX_RETRIES} retries`);
        }
        if (status >= 500) {
          const backoffMs = Math.min(Math.pow(2, retryCount) * 1000, 15000);
          console.warn(`[aiClient] 🍌🍌 Server error ${status}. Backoff ${backoffMs}ms, retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) { await new Promise(r => setTimeout(r, backoffMs)); retryCount++; continue; }
          throw new Error(`Replicate server error ${status} after ${MAX_RETRIES} retries`);
        }
        const errorText = await createResponse.text();
        console.error(`[aiClient] 🍌🍌 Client error ${status}:`, errorText);
        throw new Error(`Replicate client error ${status}: ${errorText.substring(0, 200)}`);
      }

      // Parse response (same helper as standard)
      const initialResponseText = await createResponse.text();
      console.log(`[aiClient] 🍌🍌 Response preview:`, initialResponseText.substring(0, 300));

      const extractUrlFromJsonText = (jsonText: string): { status: string; url: string | null; id?: string } => {
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        const status = statusMatch ? statusMatch[1] : "unknown";

        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        return { status, url: null, id };
      };

      const initialData = extractUrlFromJsonText(initialResponseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] 🍌🍌 id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) throw new Error("No prediction ID in response");

      // Polling if needed
      if (!imageUrl) {
        const maxAttempts = 60;
        let attempts = 0;

        while (!imageUrl && currentStatus !== "succeeded" && currentStatus !== "failed" && attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          attempts++;

          const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
            headers: {
              "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
              "Content-Type": "application/json"
            },
            signal: createTimeoutSignal(15000)
          });

          if (!pollResponse.ok) break;

          const responseText = await pollResponse.text();
          const extracted = extractUrlFromJsonText(responseText);
          currentStatus = extracted.status;
          imageUrl = extracted.url;

          console.log(`[aiClient] 🍌🍌 Poll ${attempts}: status=${currentStatus}, hasURL=${!!imageUrl}`);
        }
      }

      if (!imageUrl) throw new Error("No image URL in prediction output");

      console.log(`[aiClient] 🍌🍌 ✅ Image URL: ${imageUrl.substring(0, 80)}...`);

      // Download and convert to base64
      const imageResponse = await fetch(imageUrl, { signal: createTimeoutSignal(30000) });
      if (!imageResponse.ok) throw new Error(`Failed to fetch image: ${imageResponse.status}`);

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }

      console.log(`[aiClient] 🍌🍌 ✅ Image converted to base64`);
      return `data:image/png;base64,${btoa(binary)}`;

    } catch (error: unknown) {
      console.error(`[aiClient] 🍌🍌 Attempt ${retryCount + 1} failed:`, error instanceof Error ? error.message : String(error));
      retryCount++;
      if (retryCount > MAX_RETRIES) {
        console.error("[aiClient] 🍌🍌 Nano Banana PRO failed after all retries");
        return null;
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  return null;
}

/**
 * 🌲🌲 FLUX 2 MAX - Next-Gen Image Generation
 *
 * High-quality image generation using Black Forest Labs FLUX.2 [max] model.
 * This replaces the standard Nano Banana model for superior quality.
 *
 * Model: black-forest-labs/flux-2-max
 * Features: Superior restoration, better identity preservation, higher fidelity
 *
 * @param prompt - The generation prompt (pre-sanitized by buildFaithfulPrompt or buildCreativeEngine)
 * @param imageBase64 - Source image for img2img mode
 * @param options - Generation options (mode, strength, aspectRatio, renderMode)
 * @returns Data URL of generated image (data:image/jpg;base64,...) or null
 */
export async function callFlux2MaxGeneration(
  prompt: string,
  imageBase64?: string,
  options?: {
    mode?: 'subtle' | 'balanced' | 'intense';
    strengthMultiplier?: number;
    strength?: number;
    category?: string;
    aspectRatio?: string;
    renderMode?: 'faithful' | 'creative';
    detailLevel?: 'standard' | 'high' | 'ultra';  // 🎯 Phase 3: Resolution control
    seed?: number;  // 🌱 A2 Seed Bridge: Deterministic seed for Sandbox Replay
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  // v16.1: Circuit breaker check for Replicate (shared with Nano)
  if (isCircuitOpenFor(_replicateCircuit)) {
    console.warn(`[aiClient] 🌲🌲 Replicate circuit OPEN — skipping FLUX 2 MAX call`);
    return null;
  }

  const MAX_RETRIES = 3;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] 🌲🌲 Calling FLUX 2 MAX (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 PROMPT PROCESSING (Same logic as other generators)
      // ═══════════════════════════════════════════════════════════════

      let finalPrompt = prompt;

      // 🛡️ NORMALIZE MODE
      const rawMode = (options?.mode || 'balanced').toLowerCase().trim();
      const validModes = ['intense', 'subtle', 'balanced', 'fort', 'subtil'];

      const explicitMode =
        rawMode === 'fort' ? 'intense' :
        rawMode === 'subtil' ? 'subtle' :
        validModes.includes(rawMode) ? rawMode : 'balanced';

      // 🛡️ Add mode suffix if needed (short prompts only)
      const promptLower = prompt.toLowerCase();
      const hasExistingModeInstructions =
        promptLower.includes('intense') ||
        promptLower.includes('transformation') ||
        promptLower.includes('subtle') ||
        promptLower.includes('balanced') ||
        prompt.length > 500;

      if (!hasExistingModeInstructions) {
        if (explicitMode === 'intense') {
          finalPrompt = `${prompt}\n\nINTENSE TRANSFORMATION: Make dramatic, bold, clearly visible changes. Transform 70-90% of elements.`;
        } else if (explicitMode === 'subtle') {
          finalPrompt = `${prompt}\n\nSUBTLE REFINEMENT: Apply precise micro-adjustments. LOCK 85-90% of original structure while optimizing lighting and color.`;
        } else if (explicitMode === 'balanced') {
          finalPrompt = `${prompt}\n\nBALANCED ENHANCEMENT: Make moderate, visible changes. 40-60% transformation.`;
        }
      }

      // 🧹 SANITIZE PROMPT
      const renderModeForSanitizer: 'faithful' | 'creative' = options?.renderMode ||
        (explicitMode === 'subtle' ? 'faithful' : 'creative');
      const sanitizedPrompt = sanitizePromptForGeneration(finalPrompt, renderModeForSanitizer, options?.detailLevel, options?.category); // v16.2: Landscape Shield

      // 🛡️ v10.2: FAITHFUL = sanitize only, CREATIVE = optimize
      const isFaithfulMode = options?.renderMode === 'faithful';
      const cleanPrompt = isFaithfulMode
        ? sanitizedPrompt
        : optimizeForNanoBanana(sanitizedPrompt);

      console.log(`[aiClient] 🌲🌲 Mode: ${explicitMode.toUpperCase()}, Prompt: ${cleanPrompt.length} chars, Optimizer: ${isFaithfulMode ? 'BYPASSED' : 'ACTIVE'}`);

      // 🎯 Aspect Ratio
      const detectedAspectRatio = imageBase64 ? detectAspectRatio(imageBase64) : "1:1";
      const finalRatio = options?.aspectRatio && options.aspectRatio !== 'original'
        ? options.aspectRatio
        : detectedAspectRatio;

      console.log(`[aiClient] 🌲🌲 Aspect Ratio: user=${options?.aspectRatio || 'none'}, detected=${detectedAspectRatio}, final=${finalRatio}`);

      // 🎯 v14 SSOT: Strength from universalMatrix.ts (single source of truth)
      const effectiveRenderMode = options?.renderMode || 'faithful';
      const defaultStrength = getModelStrength('banana-pro', effectiveRenderMode, explicitMode as 'subtle' | 'balanced' | 'intense');
      const finalStrength = options?.strength ?? defaultStrength;
      if (options?.strength === undefined) {
        console.warn(`[aiClient] 🌲🌲 ⚠️ No strength provided, using universalMatrix: ${defaultStrength}`);
      }
      console.log(`[aiClient] 🌲🌲 Strength: provided=${options?.strength ?? 'none'}, matrix=${defaultStrength}, final=${finalStrength}`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 BUILD INPUT (FLUX 2 MAX specific format)
      // ═══════════════════════════════════════════════════════════════

      // 🌱 A2 Seed Bridge: Deterministic seed for Sandbox Replay
      const generationSeed = options?.seed ?? Math.floor(Math.random() * 2147483647);

      const input: Record<string, unknown> = {
        prompt: cleanPrompt,
        aspect_ratio: finalRatio,
        output_format: "jpg",
        output_quality: 90,
        safety_tolerance: 2,
        prompt_strength: finalStrength,
        seed: generationSeed  // 🌱 A2: Reproducible generation
      };
      console.log(`[aiClient] 🌲🌲 🌱 Seed: ${generationSeed}`);

      // 🎯 Phase 3 M7: FLUX 4K — megapixels parameter for resolution control
      if (options?.detailLevel === 'high' || options?.detailLevel === 'ultra') {
        input.megapixels = '4';  // Default is "1", "4" = 4 megapixels
        console.log(`[aiClient] 🌲🌲 FLUX 4K: megapixels=4 (detailLevel=${options.detailLevel})`);
      }

      // Add image for img2img mode (FLUX uses input_images array)
      if (imageBase64) {
        const cleanBase64 = imageBase64.includes('base64,')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;

        // v15.1 MC1: Canvas dimension guard — hard reject
        const MAX_REPLICATE_DIM = 4096;
        const MAX_PAYLOAD_BYTES = 10 * 1024 * 1024;
        const payloadSizeEstimate = cleanBase64.length * 0.75;
        if (payloadSizeEstimate > MAX_PAYLOAD_BYTES) {
          throw new Error(`Image payload ~${Math.round(payloadSizeEstimate / 1024 / 1024)}MB exceeds ${MAX_PAYLOAD_BYTES / 1024 / 1024}MB limit`);
        }
        const imgDims = detectImageDimensions(cleanBase64);
        if (imgDims && (imgDims.width > MAX_REPLICATE_DIM || imgDims.height > MAX_REPLICATE_DIM)) {
          throw new Error(`Image ${imgDims.width}x${imgDims.height} exceeds ${MAX_REPLICATE_DIM}px dimension limit`);
        }

        input.input_images = [cleanBase64];
        console.log(`[aiClient] 🌲🌲 img2img mode with source image${imgDims ? ` (${imgDims.width}x${imgDims.height})` : ''}`);
      }

      console.log(`[aiClient] 🌲🌲 Sending to FLUX 2 MAX...`);

      // ═══════════════════════════════════════════════════════════════
      // 🎯 CALL REPLICATE API
      // ═══════════════════════════════════════════════════════════════

      const createResponse = await fetch("https://api.replicate.com/v1/models/black-forest-labs/flux-2-max/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait"
        },
        body: JSON.stringify({ input }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      // v15.4 2.11: Differentiated Replicate error handling (FLUX 2 MAX)
      if (!createResponse.ok) {
        const status = createResponse.status;
        if (status === 401 || status === 403) {
          console.error(`[aiClient] 🌲🌲 FAIL FAST: Auth error ${status}`);
          throw new Error(`Replicate auth error ${status} — check REPLICATE_API_TOKEN`);
        }
        if (status === 429) {
          let retryAfter = 10;
          try { retryAfter = (await createResponse.json()).retry_after || 10; } catch { /* default */ }
          console.warn(`[aiClient] 🌲🌲 Rate limited (429). Waiting ${retryAfter}s, retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) { await new Promise(r => setTimeout(r, retryAfter * 1000)); retryCount++; continue; }
          throw new Error(`Replicate rate limit exceeded after ${MAX_RETRIES} retries`);
        }
        if (status >= 500) {
          const backoffMs = Math.min(Math.pow(2, retryCount) * 1000, 15000);
          console.warn(`[aiClient] 🌲🌲 Server error ${status}. Backoff ${backoffMs}ms, retry ${retryCount + 1}/${MAX_RETRIES}`);
          if (retryCount < MAX_RETRIES) { await new Promise(r => setTimeout(r, backoffMs)); retryCount++; continue; }
          throw new Error(`Replicate server error ${status} after ${MAX_RETRIES} retries`);
        }
        const errorText = await createResponse.text();
        console.error(`[aiClient] 🌲🌲 Client error ${status}:`, errorText);
        throw new Error(`Replicate client error ${status}: ${errorText.substring(0, 200)}`);
      }

      // ═══════════════════════════════════════════════════════════════
      // 🔧 v9.6.14 HEAVY DUTY POLLING - Robust for slow models like FLUX
      // ═══════════════════════════════════════════════════════════════
      const initialResponseText = await createResponse.text();
      console.log(`[aiClient] 🌲🌲 Response preview:`, initialResponseText.substring(0, 400));

      // 🎯 UNIVERSAL OUTPUT PARSER - Handles string, array, object formats
      const extractFromResponse = (jsonText: string): {
        status: string;
        url: string | null;
        id?: string;
        error?: string;
      } => {
        try {
          const data = JSON.parse(jsonText);

          const status = data.status || "unknown";
          const id = data.id;
          const error = data.error; // Replicate error message

          // 🔧 UNIVERSAL OUTPUT PARSING
          let imageUrl: string | null = null;
          const output = data.output;

          if (output) {
            // Case 1: Array of URLs (most common)
            if (Array.isArray(output) && output.length > 0) {
              imageUrl = typeof output[0] === 'string' ? output[0] : null;
            }
            // Case 2: Direct string URL
            else if (typeof output === 'string') {
              imageUrl = output;
            }
            // Case 3: Object with url property
            else if (typeof output === 'object' && output !== null && 'url' in output) {
              imageUrl = (output as { url: string }).url;
            }
          }

          // Validate URL format
          if (imageUrl && !imageUrl.startsWith('http')) {
            console.warn(`[aiClient] 🌲🌲 Invalid URL format: ${imageUrl}`);
            imageUrl = null;
          }

          return { status, url: imageUrl, id, error };
        } catch (parseErr) {
          // Fallback to regex parsing if JSON fails
          console.warn(`[aiClient] 🌲🌲 JSON parse failed, using regex fallback`);

          const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
          const status = statusMatch ? statusMatch[1] : "unknown";

          const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
          const id = idMatch ? idMatch[1] : undefined;

          const errorMatch = jsonText.match(/"error"\s*:\s*"([^"]+)"/);
          const error = errorMatch ? errorMatch[1] : undefined;

          // Try multiple URL patterns
          let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
          if (outputMatch) return { status, url: outputMatch[1], id, error };

          outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
          if (outputMatch) return { status, url: outputMatch[1], id, error };

          outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
          if (outputMatch) return { status, url: outputMatch[1], id, error };

          return { status, url: null, id, error };
        }
      };

      const initialData = extractFromResponse(initialResponseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;
      let lastError = initialData.error;

      console.log(`[aiClient] 🌲🌲 id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}${lastError ? `, error=${lastError}` : ''}`);

      if (!predictionId) throw new Error("No prediction ID in response");

      // ═══════════════════════════════════════════════════════════════
      // 🔧 HEAVY DUTY POLLING - 2s interval, 60 attempts (2 min max)
      // ═══════════════════════════════════════════════════════════════
      if (!imageUrl && currentStatus !== "succeeded") {
        const POLL_INTERVAL_MS = 2000;  // 2 seconds between polls
        const MAX_POLL_ATTEMPTS = 60;   // 2 minutes max wait (Cold Boot tolerance)
        let attempts = 0;

        console.log(`[aiClient] 🌲🌲 Starting HEAVY DUTY polling (max ${MAX_POLL_ATTEMPTS} attempts, ${POLL_INTERVAL_MS}ms interval)...`);

        while (attempts < MAX_POLL_ATTEMPTS) {
          // Check terminal states
          if (currentStatus === "succeeded" && imageUrl) break;
          if (currentStatus === "failed") {
            console.error(`[aiClient] 🌲🌲 ❌ FLUX generation FAILED: ${lastError || 'Unknown error'}`);
            throw new Error(`FLUX generation failed: ${lastError || 'Model returned failed status'}`);
          }
          if (currentStatus === "canceled") {
            console.error(`[aiClient] 🌲🌲 ❌ FLUX generation CANCELED`);
            throw new Error("FLUX generation was canceled");
          }

          await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
          attempts++;

          try {
            const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
              headers: {
                "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
                "Content-Type": "application/json"
              },
              signal: createTimeoutSignal(15000)
            });

            if (!pollResponse.ok) {
              console.warn(`[aiClient] 🌲🌲 Poll ${attempts} HTTP error: ${pollResponse.status}`);
              continue; // Don't break, keep trying
            }

            const responseText = await pollResponse.text();
            const extracted = extractFromResponse(responseText);
            currentStatus = extracted.status;
            imageUrl = extracted.url;
            lastError = extracted.error;

            // Log progress every 5 attempts or on status change
            if (attempts % 5 === 0 || imageUrl || currentStatus === "succeeded") {
              console.log(`[aiClient] 🌲🌲 Poll ${attempts}/${MAX_POLL_ATTEMPTS}: status=${currentStatus}, hasURL=${!!imageUrl}`);
            }
          } catch (pollErr) {
            console.warn(`[aiClient] 🌲🌲 Poll ${attempts} error:`, pollErr instanceof Error ? pollErr.message : 'Unknown');
            // Continue polling despite individual errors
          }
        }

        // Final check after polling loop
        if (currentStatus === "failed") {
          throw new Error(`FLUX generation failed after polling: ${lastError || 'Unknown error'}`);
        }
      }

      // Validate final output
      if (!imageUrl || !imageUrl.startsWith('http')) {
        console.error(`[aiClient] 🌲🌲 ❌ No valid image URL after ${currentStatus === 'succeeded' ? 'success' : 'timeout'}. Status: ${currentStatus}`);
        throw new Error(`Invalid FLUX output: status=${currentStatus}, hasURL=${!!imageUrl}`);
      }

      console.log(`[aiClient] 🌲🌲 ✅ Image URL: ${imageUrl.substring(0, 80)}...`);

      // Download and convert to base64
      const imageResponse = await fetch(imageUrl, { signal: createTimeoutSignal(30000) });
      if (!imageResponse.ok) throw new Error(`Failed to fetch image: ${imageResponse.status}`);

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }

      console.log(`[aiClient] 🌲🌲 ✅ FLUX 2 MAX generation complete`);
      recordSuccessFor(_replicateCircuit);
      return `data:image/jpeg;base64,${btoa(binary)}`;

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[aiClient] 🌲🌲 Attempt ${retryCount + 1} failed:`, errorMessage);
      retryCount++;
      if (retryCount > MAX_RETRIES) {
        console.error("[aiClient] 🌲🌲 FLUX 2 MAX failed after all retries");
        recordFailureFor(_replicateCircuit, 'Replicate-FLUX');
        return null;
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  recordFailureFor(_replicateCircuit, 'Replicate-FLUX');
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 🎨 v12.1 MASTER CANVAS - Pre-processing Outpainting with Biometric Completion
// ═══════════════════════════════════════════════════════════════════════════════
// ECONOMY STRUCTURE PASS: Uses NANO model (low cost) for geometry-only generation.
// The expensive model (Flux/Pro) is reserved for final variant sublimation.
//
// ARCHITECTURE:
// 1. Passe 1 (Nano - this function): Geometry, composition, anatomy reconstruction
// 2. Passe 2 (Flux/Pro - variants): HD texture, lighting, fine details
//
// COMPOSITE OVERLAY SAFETY:
// After AI generation, the original image is pasted back at center position.
// This ensures the subject remains PIXEL PERFECT while only the borders change.
// The variants (Passe 2) will smooth the seam with softer strength (0.4-0.6).
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Helper: Parse ratio string to numeric value
 */
function parseRatioToNumeric(ratio: string): number {
  if (!ratio || ratio === 'original') return 1;
  const parts = ratio.split(':').map(Number);
  if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1]) || parts[1] === 0) return 1;
  return parts[0] / parts[1];
}

/**
 * Helper: Convert base64 to Uint8Array
 */
function base64ToBytes(base64DataUrl: string): Uint8Array {
  const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
  const binaryString = atob(base64Clean);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Helper: Convert Uint8Array to base64 data URL
 */
function bytesToBase64DataUrl(bytes: Uint8Array, mimeType: string = 'image/png'): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

/**
 * v12.2 MASTER CANVAS - Pre-processing Outpainting avec Magic Eraser intégré
 *
 * ARCHITECTURE:
 * - CONTAIN fit: L'image source est redimensionnée pour tenir dans le canvas cible
 * - CENTRAGE: L'image source est centrée dans le canvas
 * - ERASER TRANSLATION: Les coordonnées eraser sont recalculées pour le nouveau canvas
 * - OVERLAY CONDITIONNEL: Overlay appliqué SEULEMENT si pas d'eraser (sinon l'objet revient)
 *
 * @param originalImageBase64 - Source image as base64 data URL
 * @param targetWidth - Target canvas width in pixels
 * @param targetHeight - Target canvas height in pixels
 * @param removalPoints - Magic Eraser points (normalized 0-1 coordinates)
 * @returns Object { image, width, height } or null on failure
 */
export interface MasterCanvasResult {
  image: string;
  width: number;
  height: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎨 MASTER CANVAS v12.9.9 - CONTEXTUAL INSTRUCTIONS BY CATEGORY
// ═══════════════════════════════════════════════════════════════════════════
// Chaque catégorie a des besoins SPÉCIFIQUES pour l'outpainting.
// Cette fonction retourne des instructions adaptées pour guider Nano Banana.
// ═══════════════════════════════════════════════════════════════════════════

interface MasterCanvasInstructions {
  subjectDescriptor: string;
  extensionType: string;
  preservationRules: string;
  forbiddenActions: string;
  sacredAnchors?: string;  // v13.1: Category-specific sacred elements (ears, eyes, etc.)
  textureDirective?: string;  // v13.1: Texture restoration instruction (Kajiya-Kay fur, etc.)
}

function getMasterCanvasInstructions(category: string): MasterCanvasInstructions {
  const catLower = (category || '').toLowerCase();

  // ═══════════════════════════════════════════════════════════════════════════
  // HUMAINS - Portraits, Selfies (v13.4: OPTICAL RESTORATION VOCABULARY)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('selfie') || catLower.includes('portrait') || catLower.includes('headshot') || catLower.includes('beauty')) {
    return {
      subjectDescriptor: 'person (face, body, skin, clothing)',
      extensionType: 'SAME ENVIRONMENT TYPE as original (use environment_type parameter)',
      // v13.4: Scientific optical vocabulary
      preservationRules: 'Restore epidermal translucency and subsurface scattering (SSS). Preserve vellus hair and unique skin topology. NO smoothing. NO plastic skin.',
      forbiddenActions: 'Do NOT alter facial features, smooth skin, modify clothing, or change pose. Do NOT apply AI beautification.',
      sacredAnchors: 'SUBJECT INTEGRITY: The visible subject is part of a unified body. If original is a close-up, extension MUST connect anatomically (Neck→Torso, Torso→Limbs). No floating parts. Do NOT round the face. Do NOT baby-face.',
      textureDirective: 'OPTICAL RESTORATION: Use deconvolution to recover skin micro-texture from original pixels. Preserve pore structure and fine lines.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // GROUPES - Couples, Familles (v13.1: ANATOMICAL CONNECTION + POSITION LOCK)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('couple') || catLower.includes('group') || catLower.includes('family')) {
    return {
      subjectDescriptor: 'group of people (all faces, bodies, relative positions)',
      extensionType: 'SAME ENVIRONMENT TYPE as original (use environment_type parameter)',  // v13.1
      preservationRules: 'All faces pixel-perfect, relative distances between people, all clothing',
      forbiddenActions: 'Do NOT move any person, change any face, or alter group composition',
      // v13.1: ANATOMICAL CONNECTION + ANTI-FUSION
      sacredAnchors: 'SUBJECT INTEGRITY: Each person is a unified body. Extensions MUST connect anatomically. ANTI-FUSION: Members cannot merge or overlap. POSITION LOCK: Physical contact points are IMMUTABLE.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // MODE - Fashion, Vêtements
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('fashion') || catLower.includes('outfit') || catLower.includes('clothing')) {
    return {
      subjectDescriptor: 'clothing and outfit (fabric texture, seams, colors, patterns)',
      extensionType: 'surface underneath for flat lay, or studio backdrop for worn clothing',
      preservationRules: 'Fabric weave texture, stitching details, exact color hues, pattern alignment, garment silhouette',
      forbiddenActions: 'Do NOT alter fabric texture, change colors, modify garment shape, or add wrinkles'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // NOURRITURE - Food, Boissons (v13.4: OPTICAL RESTORATION VOCABULARY)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('food') || catLower.includes('beverage') || catLower.includes('dish') || catLower.includes('cuisine')) {
    return {
      subjectDescriptor: 'dish and beverage (food items, garnishes, steam, liquid surface)',
      extensionType: 'table surface, tablecloth, plate edges, surrounding props and cutlery',
      // v13.4: Scientific optical vocabulary
      preservationRules: 'Enhance Maillard reaction accuracy and liquid surface tension. Restore micro-textures of fresh ingredients. NO plastic look.',
      forbiddenActions: 'Do NOT modify food appearance, remove garnishes, alter plating composition, or change food colors. NO artificial sheen.',
      textureDirective: 'OPTICAL RESTORATION: Preserve ingredient freshness indicators - water droplets, steam physics, sauce viscosity.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PRODUITS - E-commerce, Packshots (v13.4: OPTICAL RESTORATION VOCABULARY)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('product') || catLower.includes('packshot') || catLower.includes('ecommerce') || catLower.includes('object')) {
    return {
      subjectDescriptor: 'product (packaging, labels, reflections, cast shadows)',
      extensionType: 'studio surface continuation, neutral or contextual background',
      // v13.4: Scientific optical vocabulary
      preservationRules: 'Maintain Glass IOR (1.52) and Metal Fresnel reflections. Protect OCR text areas with 100% legibility lock.',
      forbiddenActions: 'Do NOT alter product shape, blur labels, change reflection angles, or modify shadow direction. Text must remain machine-readable.',
      textureDirective: 'OPTICAL RESTORATION: Preserve material-accurate specular highlights and caustics. No fake reflections.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ANIMAUX - Pets, Wildlife (v13.4: OPTICAL RESTORATION VOCABULARY)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('pet') || catLower.includes('animal') || catLower.includes('dog') || catLower.includes('cat') || catLower.includes('bird') || catLower.includes('horse')) {
    return {
      subjectDescriptor: 'animal (fur/feathers texture, eyes, snout, ears, breed-specific markings)',
      extensionType: 'SAME ENVIRONMENT TYPE as original (use environment_type parameter)',
      // v13.4: Scientific optical vocabulary
      preservationRules: 'Restore individual hair follicle definition using Kajiya-Kay shading. Preserve whisker roots and tapetum lucidum eye shine.',
      forbiddenActions: 'Do NOT change fur pattern, alter breed appearance, modify eye color, or reposition limbs. NO plastic fur.',
      sacredAnchors: 'EAR PROTECTION: Ear tips and edges are SACRED - do NOT crop, do NOT reshape. IRIS LOCK: Iris pigmentation and pupil shape are IMMUTABLE - do NOT change eye color or reflection style.',
      textureDirective: 'OPTICAL RESTORATION: Use Kajiya-Kay anisotropic shading for fur. Restore individual hair strand definition. Preserve tapetum lucidum reflections in eyes.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ARCHITECTURE - Immobilier, Intérieurs (v13.4: OPTICAL RESTORATION VOCABULARY)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('architect') || catLower.includes('real estate') || catLower.includes('interior') || catLower.includes('building') || catLower.includes('room') || catLower.includes('immobilier') || catLower.includes('maison') || catLower.includes('house')) {
    return {
      subjectDescriptor: 'building or room (architectural lines, windows, doors, furniture)',
      extensionType: 'sky continuation, surrounding environment, floor or ground extension',
      // v13.4: Scientific optical vocabulary
      preservationRules: 'Preserve vanishing points and material-correct patina. Maintain structural line integrity without warping.',
      forbiddenActions: 'Do NOT bend straight lines, alter perspective, change window reflections, or move furniture. NO lens distortion.',
      textureDirective: 'OPTICAL RESTORATION: Preserve material-specific surface properties - wood grain, concrete texture, glass IOR. No geometric warping.'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // NATURE - Paysages, Outdoor (v12.9.13: NEW)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('nature') || catLower.includes('landscape') || catLower.includes('paysage') || catLower.includes('outdoor') || catLower.includes('travel') || catLower.includes('voyage')) {
    return {
      subjectDescriptor: 'landscape or nature scene (terrain, vegetation, sky, water)',
      extensionType: 'sky continuation, horizon extension, terrain and vegetation continuation',
      preservationRules: 'Horizon line, sky gradient, vegetation patterns, water reflections, main focal points',
      forbiddenActions: 'Do NOT alter the horizon level, change weather conditions, or modify main landscape features'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ART - Créatif, Abstrait (v12.9.13: NEW)
  // ═══════════════════════════════════════════════════════════════════════════
  if (catLower.includes('art') || catLower.includes('creative') || catLower.includes('abstract') || catLower.includes('design')) {
    return {
      subjectDescriptor: 'artwork or creative composition (style, colors, patterns, textures)',
      extensionType: 'style-consistent extension respecting artistic language',
      preservationRules: 'Artistic style, color palette, visual rhythm, compositional balance',
      forbiddenActions: 'Do NOT change the artistic style, alter color palette, or modify the central composition'
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // FALLBACK - Catégorie inconnue
  // ═══════════════════════════════════════════════════════════════════════════
  console.log(`[MasterCanvas] ⚠️ Unknown category "${category}" - using generic instructions`);
  return {
    subjectDescriptor: 'main subject in the center of the image',
    extensionType: 'surrounding background and environment',
    preservationRules: 'Central subject appearance, colors, textures, and position',
    forbiddenActions: 'Do NOT alter the central subject in any way'
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// v16.3 FLUX FILL DEV: Purpose-built outpainting via mask-based inpainting
// Used ONLY by prepareMasterCanvas. Nano Banana handles all other generation.
// ═══════════════════════════════════════════════════════════════════════════
async function callFluxFillDevOutpainting(
  canvasBase64: string,
  maskBase64: string,
  prompt: string,
  options?: { steps?: number; guidance?: number }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  if (isCircuitOpenFor(_replicateCircuit)) {
    console.warn(`[FluxFill] Replicate circuit OPEN — skipping`);
    return null;
  }

  console.log(`[FluxFill] 🎨 Calling FLUX Fill Dev for mask-based outpainting`);
  console.log(`[FluxFill] Canvas: ${canvasBase64.length} chars, Mask: ${maskBase64.length} chars`);
  console.log(`[FluxFill] Prompt: ${prompt.length} chars, Steps: ${options?.steps ?? 28}, Guidance: ${options?.guidance ?? 30}`);

  const input: Record<string, unknown> = {
    image: canvasBase64,
    mask: maskBase64,
    prompt: prompt,
    steps: options?.steps ?? 28,
    guidance: options?.guidance ?? 30,
    output_format: "png",
    num_outputs: 1,
    megapixels: "1",
  };

  try {
    const createResponse = await fetch(
      "https://api.replicate.com/v1/models/black-forest-labs/flux-fill-dev/predictions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait"
        },
        body: JSON.stringify({ input }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      }
    );

    if (!createResponse.ok) {
      const status = createResponse.status;
      if (status === 401 || status === 403) {
        const errorText = await createResponse.text();
        console.error(`[FluxFill] FAIL FAST: Auth error ${status}:`, errorText);
        throw new Error(`FluxFill auth error ${status} — check REPLICATE_API_TOKEN`);
      }
      if (status === 429) {
        console.warn(`[FluxFill] Rate limited (429)`);
        throw new Error(`FluxFill rate limit exceeded`);
      }
      if (status >= 500) {
        throw new Error(`FluxFill server error ${status}`);
      }
      const errorText = await createResponse.text();
      throw new Error(`FluxFill error ${status}: ${errorText.substring(0, 200)}`);
    }

    const responseText = await createResponse.text();
    console.log(`[FluxFill] Response preview: ${responseText.substring(0, 300)}`);

    // Extract image URL from response (same regex patterns as Nano Banana)
    let imageUrl: string | null = null;
    let predictionId: string | undefined;

    const idMatch = responseText.match(/"id"\s*:\s*"([^"]+)"/);
    if (idMatch) predictionId = idMatch[1];

    // Format 1: "output":["https://..."]
    let outputMatch = responseText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
    if (outputMatch) imageUrl = outputMatch[1];
    // Format 2: "output":"https://..."
    if (!imageUrl) {
      outputMatch = responseText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
      if (outputMatch) imageUrl = outputMatch[1];
    }
    // Format 3: replicate.delivery URL anywhere
    if (!imageUrl) {
      outputMatch = responseText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
      if (outputMatch) imageUrl = outputMatch[1];
    }

    console.log(`[FluxFill] Extracted: id=${predictionId}, hasURL=${!!imageUrl}`);

    // Polling if needed (Prefer: wait may not have completed)
    if (!imageUrl && predictionId) {
      const maxAttempts = 60;
      const pollInterval = 2000;
      let attempts = 0;

      while (!imageUrl && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        const pollResponse = await fetch(
          `https://api.replicate.com/v1/predictions/${predictionId}`,
          {
            headers: {
              "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
              "Content-Type": "application/json"
            },
            signal: createTimeoutSignal(15000)
          }
        );
        if (!pollResponse.ok) break;

        const pollText = await pollResponse.text();

        // Check for failure
        if (pollText.includes('"status":"failed"') || pollText.includes('"status": "failed"')) {
          console.error(`[FluxFill] Prediction FAILED`);
          break;
        }

        const pollMatch = pollText.match(/"output"\s*:\s*\[?\s*"(https?:\/\/[^"]+)"/);
        if (pollMatch) imageUrl = pollMatch[1];

        if (!imageUrl) {
          const deliveryMatch = pollText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
          if (deliveryMatch) imageUrl = deliveryMatch[1];
        }

        console.log(`[FluxFill] Polling attempt ${attempts}: hasURL=${!!imageUrl}`);
      }
    }

    if (!imageUrl) {
      console.error(`[FluxFill] No image URL in response`);
      return null;
    }

    console.log(`[FluxFill] Image URL: ${imageUrl.substring(0, 80)}...`);

    // Download and convert to base64
    const imageResponse = await fetch(imageUrl, { signal: createTimeoutSignal(30000) });
    if (!imageResponse.ok) throw new Error(`Failed to fetch FluxFill result: ${imageResponse.status}`);

    const imageBlob = await imageResponse.arrayBuffer();
    const bytes = new Uint8Array(imageBlob);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
      binary += String.fromCharCode(...chunk);
    }
    const base64Result = btoa(binary);

    console.log(`[FluxFill] ✅ Success (${base64Result.length} chars)`);
    recordSuccessFor(_replicateCircuit);
    return `data:image/png;base64,${base64Result}`;

  } catch (error) {
    console.error(`[FluxFill] ❌ FAILED:`, error instanceof Error ? error.message : 'Unknown');
    recordFailureFor(_replicateCircuit, 'FluxFill');
    return null;
  }
}

export async function prepareMasterCanvas(
  originalImageBase64: string,
  targetWidth: number,
  targetHeight: number,
  removalPoints: Array<{ x: number; y: number; radius?: number }> = [],
  renderMode: 'faithful' | 'creative' = 'faithful',
  detectedFraming: string = 'MEDIUM_SHOT',
  category: string = 'Selfie/Portrait',
  technicalDiagnosis?: { sharpness?: string },  // v13.0: For SMART_RESTORATION_LOCK activation
  environmentType?: 'indoor' | 'outdoor' | 'studio'  // v13.1: For SCENE CONTINUITY LAW
): Promise<MasterCanvasResult | null> {
  // v14.5 MC1: Cap canvas dimensions to 4096px to prevent memory overflow
  const MAX_CANVAS_DIM = 4096;
  if (targetWidth > MAX_CANVAS_DIM || targetHeight > MAX_CANVAS_DIM) {
    const capScale = MAX_CANVAS_DIM / Math.max(targetWidth, targetHeight);
    targetWidth = Math.round(targetWidth * capScale);
    targetHeight = Math.round(targetHeight * capScale);
    console.warn(`[MasterCanvas] ⚠️ MC1: Dimensions capped to ${targetWidth}x${targetHeight} (max ${MAX_CANVAS_DIM}px)`);
  }

  console.log(`[MasterCanvas] 🎨 v13.1 MASTER CANVAS HUB - 3 IRON LAWS + SACRED ANCHORS`);
  console.log(`[MasterCanvas] 🎬 Render mode: ${renderMode.toUpperCase()}`);
  console.log(`[MasterCanvas] 📐 Target dimensions: ${targetWidth}x${targetHeight}`);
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
  const isBlurrySource = !isExplicitlySharp;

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
  // RÉSULTAT: Des lignes de couleurs étirées (abstrait), colorimétrie préservée,
  // AUCUNE forme reconnaissable (pas de nez, pas d'yeux dupliqués).
  // L'IA reconstruira un fond réaliste à partir de ces indices de couleur.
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

  // STRETCH LEFT GAP: Take Npx column from left edge, stretch horizontally
  if (gapLeft > 0) {
    const leftEdge = resizedSource.clone().crop(1, 1, EDGE_SAMPLE_WIDTH, scaledHeight);
    const leftStretch = leftEdge.resize(gapLeft, scaledHeight);
    masterCanvas.composite(leftStretch, offsetX - gapLeft, offsetY);
    console.log(`[MasterCanvas]    LEFT gap: ${gapLeft}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample`);
  }

  // STRETCH RIGHT GAP: Take Npx column from right edge, stretch horizontally
  if (gapRight > 0) {
    const rightEdge = resizedSource.clone().crop(scaledWidth - EDGE_SAMPLE_WIDTH + 1, 1, EDGE_SAMPLE_WIDTH, scaledHeight);
    const rightStretch = rightEdge.resize(gapRight, scaledHeight);
    masterCanvas.composite(rightStretch, offsetX + scaledWidth, offsetY);
    console.log(`[MasterCanvas]    RIGHT gap: ${gapRight}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample`);
  }

  // STRETCH TOP GAP: Take Npx row from top edge, stretch vertically
  if (gapTop > 0) {
    const topEdge = resizedSource.clone().crop(1, 1, scaledWidth, EDGE_SAMPLE_WIDTH);
    const topStretch = topEdge.resize(scaledWidth, gapTop);
    masterCanvas.composite(topStretch, offsetX, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP gap: ${gapTop}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample`);
  }

  // STRETCH BOTTOM GAP: Take Npx row from bottom edge, stretch vertically
  if (gapBottom > 0) {
    const bottomEdge = resizedSource.clone().crop(1, scaledHeight - EDGE_SAMPLE_WIDTH + 1, scaledWidth, EDGE_SAMPLE_WIDTH);
    const bottomStretch = bottomEdge.resize(scaledWidth, gapBottom);
    masterCanvas.composite(bottomStretch, offsetX, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM gap: ${gapBottom}px filled with ${EDGE_SAMPLE_WIDTH}px edge sample`);
  }

  // v16.2 CORNER STRETCH PADDING: Use multi-pixel patch from each corner for natural blend
  // Previous: 1px stretch → flat solid color corners → AI sees "black box" remnants
  // Fix: Sample EDGE_SAMPLE_WIDTH×EDGE_SAMPLE_WIDTH patch from each corner, stretch to fill
  const CORNER_SAMPLE = Math.max(EDGE_SAMPLE_WIDTH, 2); // Minimum 2px for gradient
  // Top-left corner
  if (gapLeft > 0 && gapTop > 0) {
    const cornerPatch = resizedSource.clone().crop(1, 1, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = cornerPatch.resize(gapLeft, gapTop);
    masterCanvas.composite(cornerStretch, offsetX - gapLeft, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP-LEFT corner: ${gapLeft}x${gapTop}px filled with ${CORNER_SAMPLE}px stretch patch`);
  }
  // Top-right corner
  if (gapRight > 0 && gapTop > 0) {
    const safeX = Math.max(1, scaledWidth - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(safeX, 1, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = cornerPatch.resize(gapRight, gapTop);
    masterCanvas.composite(cornerStretch, offsetX + scaledWidth, offsetY - gapTop);
    console.log(`[MasterCanvas]    TOP-RIGHT corner: ${gapRight}x${gapTop}px filled with ${CORNER_SAMPLE}px stretch patch`);
  }
  // Bottom-left corner
  if (gapLeft > 0 && gapBottom > 0) {
    const safeY = Math.max(1, scaledHeight - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(1, safeY, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = cornerPatch.resize(gapLeft, gapBottom);
    masterCanvas.composite(cornerStretch, offsetX - gapLeft, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM-LEFT corner: ${gapLeft}x${gapBottom}px filled with ${CORNER_SAMPLE}px stretch patch`);
  }
  // Bottom-right corner
  if (gapRight > 0 && gapBottom > 0) {
    const safeX = Math.max(1, scaledWidth - CORNER_SAMPLE + 1);
    const safeY = Math.max(1, scaledHeight - CORNER_SAMPLE + 1);
    const cornerPatch = resizedSource.clone().crop(safeX, safeY, CORNER_SAMPLE, CORNER_SAMPLE);
    const cornerStretch = cornerPatch.resize(gapRight, gapBottom);
    masterCanvas.composite(cornerStretch, offsetX + scaledWidth, offsetY + scaledHeight);
    console.log(`[MasterCanvas]    BOTTOM-RIGHT corner: ${gapRight}x${gapBottom}px filled with ${CORNER_SAMPLE}px stretch patch`);
  }

  console.log(`[MasterCanvas] ✅ Edge stretch complete - canvas filled with color hints`);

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
- The edges contain color hint bands from edge stretch — use as chromatic reference for outpainting.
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
The image contains blurred 'smudge' areas${hasEraserPoints ? ` at specific interior coordinates` : ''} and stretched pixels on the perimeter. These zones are background extensions.${eraserCoords}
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
  // STEP 6: DUAL-PATH GENERATION v15.8 (Higgsfield PRIMARY → Flux FALLBACK)
  // ═══════════════════════════════════════════════════════════════════════════
  // Ghost Mask: Higgsfield reconstructs smudge/stretch areas ($0).
  // If Higgsfield fails → automatic fallback to Flux Fill Dev (mask-based, paid).
  // ═══════════════════════════════════════════════════════════════════════════
  let finalImageBase64: string | null = null;
  let usedHiggsfield = false;

  // --- PRIMARY PATH: Web-Bridge ($0) → PlatformBearer ($0) → Gemini (paid) ---
  // v16.6: 3-tier fallback for $0 generation priority
  console.log(`[MasterCanvas] 🔵 STEP 6a: Trying Web-Bridge (nano_banana_2 — Ghost Mask)`);
  console.log(`[MasterCanvas]    Patched canvas: ${patchedCanvasBase64.length} chars`);
  console.log(`[MasterCanvas]    Eraser zones patched: ${hasEraserPoints ? removalPoints.length : 0}`);

  try {
    const mcAspectRatio = `${targetWidth / gcd(targetWidth, targetHeight)}:${targetHeight / gcd(targetWidth, targetHeight)}`;
    const mcOptions = {
      model: 'nano-banana-pro' as const,
      mode: 'intense' as const,
      strength: 0.85,
      category: category,
      aspectRatio: mcAspectRatio,
      renderMode: renderMode,
      detailLevel: 'high' as const,
    };

    // Helper: convert URL result to base64
    const fetchResultAsBase64 = async (result: string): Promise<string> => {
      if (result.startsWith('data:')) return result;
      const mcImgResp = await fetch(result, { signal: createTimeoutSignal(30000) });
      if (!mcImgResp.ok) throw new Error(`Failed to fetch result: ${mcImgResp.status}`);
      const mcImgBlob = await mcImgResp.arrayBuffer();
      const mcImgBytes = new Uint8Array(mcImgBlob);
      let mcBinary = '';
      const mcChunkSize = 8192;
      for (let ci = 0; ci < mcImgBytes.length; ci += mcChunkSize) {
        const chunk = mcImgBytes.subarray(ci, Math.min(ci + mcChunkSize, mcImgBytes.length));
        mcBinary += String.fromCharCode(...chunk);
      }
      return `data:image/png;base64,${btoa(mcBinary)}`;
    };

    // Try Web-Bridge first
    let mcResult = await callHiggsfieldWebBridge(HIGGSFIELD_PROMPT, patchedCanvasBase64, mcOptions);

    if (mcResult) {
      finalImageBase64 = await fetchResultAsBase64(mcResult);
      usedHiggsfield = true;
      console.log(`[MasterCanvas] ✅ STEP 6a: Web-Bridge generation SUCCESS ($0)`);
    } else {
      // Fallback 1: Platform Bearer
      console.warn(`[MasterCanvas] ⚠️ Web-Bridge failed — trying Platform Bearer...`);
      mcResult = await callHiggsfieldPlatformBearer(HIGGSFIELD_PROMPT, patchedCanvasBase64, mcOptions);
      if (mcResult) {
        finalImageBase64 = await fetchResultAsBase64(mcResult);
        usedHiggsfield = true;
        console.log(`[MasterCanvas] ✅ STEP 6a: Platform Bearer generation SUCCESS ($0)`);
      } else {
        // Fallback 2: Gemini Direct (paid)
        console.warn(`[MasterCanvas] ⚠️ Platform Bearer failed — trying Gemini fallback (paid)...`);
        mcResult = await callGeminiImageGeneration(HIGGSFIELD_PROMPT, patchedCanvasBase64, mcOptions);
        if (mcResult) {
          finalImageBase64 = mcResult;
          usedHiggsfield = true;
          console.log(`[MasterCanvas] ✅ STEP 6a: Gemini fallback SUCCESS (paid)`);
        } else {
          console.warn(`[MasterCanvas] ⚠️ All 3 paths failed (WebBridge + PlatformBearer + Gemini) — Flux fallback next`);
        }
      }
    }
  } catch (bridgeError) {
    console.error(`[MasterCanvas] ⚠️ WebBridge/PlatformBearer/Gemini error:`, bridgeError instanceof Error ? bridgeError.message : 'Unknown');
    captureMessage(`Master Canvas all $0 paths failed, reverting to paid Flux path`, 'warning');
  }

  // --- FALLBACK PATH: Flux Fill Dev (paid, mask-based) ---
  if (!finalImageBase64) {
    console.log(`[MasterCanvas] 🔄 STEP 6b: Higgsfield failed, activating paid Flux fallback`);
    try {
      finalImageBase64 = await callFluxFillDevOutpainting(
        preparedCanvasBase64,
        preparedMaskBase64,
        MASTER_CANVAS_PROMPT,
        { steps: 28, guidance: 30 }
      );
      if (finalImageBase64) {
        console.log(`[MasterCanvas] ✅ STEP 6b: Flux Fill Dev fallback SUCCESS`);
      } else {
        console.error(`[MasterCanvas] ❌ Both Higgsfield AND Flux Fill Dev returned null`);
        return null;
      }
    } catch (fluxError) {
      console.error(`[MasterCanvas] ❌ Flux Fill Dev fallback FAILED:`, fluxError instanceof Error ? fluxError.message : 'Unknown');
      return null;
    }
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
// 🔵 HIGGSFIELD WEB-BRIDGE — $0 Generation via Web Session Clone (V16.5)
// Base URL for WebBridge — configurable via HIGGSFIELD_PROXY_URL for CF Worker proxy
function getWebBridgeBaseUrl(): string {
  return Deno.env.get('HIGGSFIELD_PROXY_URL') || 'https://fnf.higgsfield.ai';
}

// Clones the browser flow: Clerk cookie → fresh JWT → fnf.higgsfield.ai (or proxy)
// Submit: POST /jobs/v2/{model} | Poll: GET /jobs/{job_id}
// Required secrets: HIGGSFIELD_CLERK_CLIENT, HIGGSFIELD_SESSION_ID,
//                   HIGGSFIELD_DATADOME_ID
// ═══════════════════════════════════════════════════════════════════════════

// Cache the JWT to avoid refreshing on every call (valid ~60s)
let _cachedClerkJwt: string | null = null;
let _cachedClerkJwtExpiry = 0;

/**
 * Refresh the Clerk session token to get a fresh JWT Bearer.
 * Uses the __client cookie (long-lived) to call the Clerk FAPI.
 */
async function getFreshClerkToken(): Promise<string | null> {
  // Return cached token if still valid (with 10s safety margin)
  const now = Math.floor(Date.now() / 1000);
  if (_cachedClerkJwt && _cachedClerkJwtExpiry > now + 10) {
    return _cachedClerkJwt;
  }

  const clerkClient = Deno.env.get('HIGGSFIELD_CLERK_CLIENT');
  const sessionId = Deno.env.get('HIGGSFIELD_SESSION_ID');

  if (!clerkClient || !sessionId) {
    console.error('[WebBridge] Missing HIGGSFIELD_CLERK_CLIENT or HIGGSFIELD_SESSION_ID');
    return null;
  }

  try {
    const response = await fetch(
      `https://clerk.higgsfield.ai/v1/client/sessions/${sessionId}/tokens`,
      {
        method: 'POST',
        headers: {
          'Cookie': `__client=${clerkClient}`,
          'Origin': 'https://higgsfield.ai',
          'Content-Type': 'application/json',
        },
        signal: createTimeoutSignal(15000),
      }
    );

    if (!response.ok) {
      console.error(`[WebBridge] Clerk token refresh failed: ${response.status}`);
      captureMessage(`Clerk token refresh failed: ${response.status}`, 'error');
      return null;
    }

    const data = await response.json();
    const jwt = data.jwt;
    if (!jwt || typeof jwt !== 'string') {
      console.error('[WebBridge] Clerk response missing jwt field');
      return null;
    }

    // Decode expiry from JWT payload (base64url-encoded middle segment)
    try {
      const payloadB64 = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(payloadB64));
      _cachedClerkJwtExpiry = payload.exp || 0;
    } catch {
      _cachedClerkJwtExpiry = now + 50; // Fallback: assume 50s validity
    }

    _cachedClerkJwt = jwt;
    console.log(`[WebBridge] ✅ Clerk JWT refreshed (expires in ${_cachedClerkJwtExpiry - now}s)`);
    return jwt;
  } catch (err) {
    console.error('[WebBridge] Clerk token refresh error:', err);
    captureException(err instanceof Error ? err : new Error(String(err)));
    return null;
  }
}

/** Browser-like headers required by fnf.higgsfield.ai (Cloudflare + DataDome) */
function getWebBridgeHeaders(jwt: string): Record<string, string> {
  const datadomeId = Deno.env.get('HIGGSFIELD_DATADOME_ID') || '';
  return {
    'Authorization': `Bearer ${jwt}`,
    'Content-Type': 'application/json',
    'Origin': 'https://higgsfield.ai',
    'Referer': 'https://higgsfield.ai/',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36 Edg/146.0.0.0',
    'sec-ch-ua': '"Chromium";v="146", "Not-A.Brand";v="24", "Microsoft Edge";v="146"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'sec-fetch-dest': 'empty',
    'sec-fetch-mode': 'cors',
    'sec-fetch-site': 'same-site',
    'x-datadome-clientid': datadomeId,
    'Accept': '*/*',
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// 🌐 BROWSERLESS PROXY — DataDome bypass via real Chrome + residential proxy
// Free tier: 1000 units/month. Each generation ≈ 2-5 units.
// Flow: Supabase → Browserless /function → Chrome navigates higgsfield.ai
//       (DataDome solved) → API calls from browser context → result
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Run the full Higgsfield generation flow through Browserless.io
 * A Puppeteer function runs on Browserless: navigates higgsfield.ai (bypasses
 * DataDome), then makes API calls from the browser context (same IP, same
 * cookies, real TLS fingerprint).
 */
async function callHiggsfieldViaBrowserless(
  jwt: string,
  targetModel: string,
  payload: Record<string, unknown>,
  imageBase64?: string,
  clerkClient?: string,
  sessionId?: string,
): Promise<string | null> {
  const token = Deno.env.get('BROWSERLESS_TOKEN');
  if (!token) {
    console.log('[Browserless] No BROWSERLESS_TOKEN — skipping');
    return null;
  }

  console.log(`[Browserless] 🌐 Launching Chrome proxy for model=${targetModel}...`);

  // Build the Puppeteer function code — runs entirely on Browserless servers
  // All dynamic data is embedded as JSON constants in the script
  const fnCode = `
export default async function({ page }) {
  let currentJwt = ${JSON.stringify(jwt)};
  const MODEL = ${JSON.stringify(targetModel)};
  const PAYLOAD = ${JSON.stringify(payload)};
  const IMAGE_B64 = ${JSON.stringify(imageBase64 || '')};
  const CLERK_CLIENT = ${JSON.stringify(clerkClient || '')};
  const SESSION_ID = ${JSON.stringify(sessionId || '')};
  const API = 'https://fnf.higgsfield.ai';

  // --- Helper: standard headers for all API calls (Sec-Fetch-* + Referer) ---
  function apiHeaders(jwt) {
    return {
      'Authorization': 'Bearer ' + jwt,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Referer': 'https://higgsfield.ai/',
      'Sec-Fetch-Site': 'same-site',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Dest': 'empty',
    };
  }

  // --- Helper: refresh JWT via Clerk in-browser or fallback to server-side ---
  async function refreshJwt() {
    // Try Clerk browser-side first (best: auto-manages session)
    try {
      if (typeof window !== 'undefined' && window.Clerk && window.Clerk.session) {
        const t = await window.Clerk.session.getToken();
        if (t) return t;
      }
    } catch {}
    // Fallback: server-side Clerk refresh
    if (!CLERK_CLIENT || !SESSION_ID) return currentJwt;
    try {
      const r = await fetch(
        'https://clerk.higgsfield.ai/v1/client/sessions/' + SESSION_ID + '/tokens',
        {
          method: 'POST',
          headers: {
            'Cookie': '__client=' + CLERK_CLIENT,
            'Origin': 'https://higgsfield.ai',
            'Content-Type': 'application/json',
          },
        }
      );
      if (!r.ok) return currentJwt;
      const d = await r.json();
      return d.jwt || currentJwt;
    } catch { return currentJwt; }
  }

  // --- Step 0: STEALTH — hide Puppeteer fingerprints BEFORE any navigation ---
  // DataDome checks navigator.webdriver, Chrome runtime, languages, permissions
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    window.chrome = { runtime: {}, loadTimes: function(){return {}}, csi: function(){return {}} };
    Object.defineProperty(navigator, 'languages', { get: () => ['fr-FR', 'fr', 'en-US', 'en'] });
    Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
    const origQuery = window.navigator.permissions.query.bind(window.navigator.permissions);
    window.navigator.permissions.query = (p) =>
      p.name === 'notifications'
        ? Promise.resolve({ state: Notification.permission })
        : origQuery(p);
  });

  // --- Step 1: Navigate to FRONTEND to validate DataDome in real HTML context ---
  // DataDome needs a proper HTML document to inject its JS challenge (ddcheck)
  // Cookie is set on .higgsfield.ai (root domain) → sent to fnf.higgsfield.ai automatically
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36');
  try {
    await page.goto('https://higgsfield.ai/image/' + MODEL, { waitUntil: 'networkidle2', timeout: 30000 });
  } catch (navErr) {
    // DataDome challenge page or slow load — cookie still gets set
  }
  // Let DataDome background scripts finish (CPU fingerprint, canvas, WebGL probes)
  await new Promise(r => setTimeout(r, 2500));

  // Diagnostic: check DataDome cookie status
  const pageUrl = await page.url();
  const pageCookies = await page.cookies();
  const ddCookies = pageCookies.filter(c => c.name.toLowerCase().includes('datadome'));

  // --- Step 2: Image upload if img2img ---
  let mediaId = null;
  if (IMAGE_B64 && IMAGE_B64.length > 100) {
    try {
      const uploadResult = await page.evaluate(async (jwt, imgB64, api) => {
        try {
          // 2a: Register media (cross-origin same-site: higgsfield.ai → fnf.higgsfield.ai)
          const hdrs = {
            'Authorization': 'Bearer ' + jwt, 'Content-Type': 'application/json',
            'Accept': 'application/json', 'Referer': 'https://higgsfield.ai/',
            'Sec-Fetch-Site': 'same-site', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Dest': 'empty',
          };
          const refResp = await fetch(api + '/reference-media', {
            method: 'POST', credentials: 'include', headers: hdrs,
          });
          if (!refResp.ok) return { error: 'ref_media_' + refResp.status };
          const refData = await refResp.json();
          const mId = refData.id;
          const uploadUrl = refData.upload_url;
          const contentType = refData.content_type || 'image/jpeg';
          if (!mId || !uploadUrl) return { error: 'no_upload_url' };

          // 2b: PUT binary to presigned S3 URL
          const cleanB64 = imgB64.includes(',') ? imgB64.split(',')[1] : imgB64;
          const binaryStr = atob(cleanB64);
          const bytes = new Uint8Array(binaryStr.length);
          for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
          const putResp = await fetch(uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': contentType },
            body: bytes,
          });
          if (!putResp.ok) return { error: 's3_put_' + putResp.status };

          // 2c: Confirm upload (same-site)
          const confirmResp = await fetch(api + '/media/' + mId + '/upload', {
            method: 'POST', credentials: 'include', headers: hdrs,
            body: JSON.stringify({ filename: 'img_' + mId + '.jpg', force_nsfw_check: true, force_ip_check: false }),
          });
          if (!confirmResp.ok) return { error: 'confirm_' + confirmResp.status };
          return { mediaId: mId };
        } catch (e) { return { error: 'upload_err', message: String(e) }; }
      }, currentJwt, IMAGE_B64, API);

      if (uploadResult && uploadResult.mediaId) {
        mediaId = uploadResult.mediaId;
        PAYLOAD.params.medias = [{ role: 'image', data: { id: mediaId } }];
      } else {
        console.log('[Browserless] Image upload issue:', JSON.stringify(uploadResult));
      }
    } catch (upErr) {
      // Continue with text-only if upload fails
    }
  }

  // --- Step 3: Submit job (same-site: higgsfield.ai → fnf.higgsfield.ai) ---
  const submitResult = await page.evaluate(async (jwt, model, payload, api, diag) => {
    try {
      diag.origin = window.location.origin;
      diag.url = window.location.href;

      const resp = await fetch(api + '/jobs/v2/' + model, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Authorization': 'Bearer ' + jwt,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Referer': 'https://higgsfield.ai/',
          'Sec-Fetch-Site': 'same-site',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Dest': 'empty',
        },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) {
        const t = await resp.text();
        return { error: true, status: resp.status, body: t.substring(0, 500), diag };
      }
      const data = await resp.json();
      return { jobId: data.job_sets?.[0]?.jobs?.[0]?.id, raw: JSON.stringify(data).substring(0, 300), diag };
    } catch (e) { return { error: true, message: String(e), diag }; }
  }, currentJwt, MODEL, PAYLOAD, API, { probe: 'pending', pageUrl: pageUrl, ddCookies: ddCookies.length });

  if (!submitResult || submitResult.error || !submitResult.jobId) {
    return { error: 'submit_failed', details: submitResult };
  }

  const jobId = submitResult.jobId;

  // --- Step 4: Poll for result (max ~40s within 60s session, every 2s) ---
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 2000));

    // Refresh JWT every ~30s to stay ahead of 60s expiry
    if (i > 0 && i % 15 === 0) {
      currentJwt = await refreshJwt();
    }

    const pollResult = await page.evaluate(async (jwt, jId, api) => {
      try {
        const resp = await fetch(api + '/jobs/' + jId, {
          credentials: 'include',
          headers: {
            'Authorization': 'Bearer ' + jwt,
            'Accept': 'application/json',
            'Referer': 'https://higgsfield.ai/',
            'Sec-Fetch-Site': 'same-site',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Dest': 'empty',
          },
        });
        if (!resp.ok) return { pollError: true, status: resp.status };
        return await resp.json();
      } catch (e) { return { pollError: true, message: String(e) }; }
    }, currentJwt, jobId, API);

    if (!pollResult || pollResult.pollError) continue;

    const st = pollResult.status;
    if (st === 'completed') {
      const imageUrl = pollResult.results?.raw?.url;
      if (imageUrl) return { imageUrl, jobId };
      return { error: 'completed_no_url', results: JSON.stringify(pollResult.results).substring(0, 300) };
    }
    if (st === 'failed' || st === 'error' || st === 'nsfw' || st === 'canceled') {
      return { error: 'job_' + st, jobId };
    }
  }

  return { error: 'poll_timeout', jobId };
}
`;

  try {
    // POST to Browserless /function endpoint with residential proxy
    const browserlessUrl = `https://production-sfo.browserless.io/function?token=${encodeURIComponent(token)}&proxy=residential&timeout=60000`;

    const response = await fetch(browserlessUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/javascript' },
      body: fnCode,
      signal: createTimeoutSignal(65000), // 60s Browserless + 5s network margin
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[Browserless] HTTP ${response.status}: ${errText.substring(0, 300)}`);
      return null;
    }

    const result = await response.json();
    console.log(`[Browserless] Result: ${JSON.stringify(result).substring(0, 300)}`);

    if (result.error) {
      console.error(`[Browserless] ❌ ${result.error}: ${JSON.stringify(result.details || result.message || '').substring(0, 200)}`);
      captureMessage(`Browserless error: ${result.error}`, 'warning');
      return null;
    }

    if (result.imageUrl) {
      console.log(`[Browserless] ✅ Generation SUCCESS: ${result.imageUrl.substring(0, 100)}`);
      return result.imageUrl;
    }

    console.error(`[Browserless] ❌ No image URL in result`);
    return null;
  } catch (err) {
    console.error(`[Browserless] ❌ Error:`, err);
    captureException(err instanceof Error ? err : new Error(String(err)));
    return null;
  }
}

/**
 * Higgsfield Web-Bridge: $0 image generation via cloned browser session.
 * Flow: Clerk refresh → submit to fnf.higgsfield.ai → poll → return image URL.
 */
export async function callHiggsfieldWebBridge(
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
  }
): Promise<string | null> {
  // Step 1: Get fresh JWT
  const jwt = await getFreshClerkToken();
  if (!jwt) {
    console.error('[WebBridge] Cannot proceed without JWT');
    return null;
  }

  // Map model names to Higgsfield web model IDs
  const modelMap: Record<string, string> = {
    'nano-banana': 'nano_banana_flash',
    'nano-banana-pro': 'nano_banana_2',
  };
  const targetModel = modelMap[options?.model || 'nano-banana'] || 'nano_banana_flash';

  // Map aspect ratio to dimensions
  const ar = options?.aspectRatio || '1:1';
  const dimensionMap: Record<string, { w: number; h: number }> = {
    '1:1': { w: 1024, h: 1024 },
    '3:4': { w: 1792, h: 2400 },
    '4:3': { w: 2400, h: 1792 },
    '9:16': { w: 1080, h: 1920 },
    '16:9': { w: 1920, h: 1080 },
    '2:3': { w: 1024, h: 1536 },
    '3:2': { w: 1536, h: 1024 },
  };
  const dims = dimensionMap[ar] || { w: 1024, h: 1024 };

  // Build payload (matches exact web UI structure)
  const payload: Record<string, unknown> = {
    params: {
      prompt: prompt,
      aspect_ratio: ar,
      batch_size: 1,
      height: dims.h,
      width: dims.w,
      resolution: '1k',
      medias: [] as unknown[],
    },
    use_unlim: true,
  };

  // ── Browserless proxy (DataDome bypass via real Chrome) ──
  // Priority path: if BROWSERLESS_TOKEN is set, route through Browserless
  const _blToken = Deno.env.get('BROWSERLESS_TOKEN') || '';
  console.log(`[WebBridge] 🔍 BROWSERLESS_TOKEN: present=${!!_blToken}, len=${_blToken.length}`);
  if (_blToken) {
    console.log('[WebBridge] 🌐 BROWSERLESS_TOKEN detected — routing through Browserless proxy');
    const clerkClient = Deno.env.get('HIGGSFIELD_CLERK_CLIENT') || '';
    const clerkSessionId = Deno.env.get('HIGGSFIELD_SESSION_ID') || '';
    const browserlessResult = await callHiggsfieldViaBrowserless(
      jwt, targetModel, payload, imageBase64, clerkClient, clerkSessionId
    );
    if (browserlessResult) return browserlessResult;
    console.warn('[WebBridge] ⚠️ Browserless failed — falling back to direct WebBridge...');
  }

  // Image upload for img2img: reference-media → S3 PUT → confirm upload
  if (imageBase64) {
    try {
      console.log(`[WebBridge] 📤 Uploading source image for img2img...`);
      const uploadHeaders = getWebBridgeHeaders(jwt);

      // Step 1a: Register media — get presigned S3 URL + media ID
      const refResponse = await fetch(`${getWebBridgeBaseUrl()}/reference-media`, {
        method: 'POST',
        headers: uploadHeaders,
        signal: createTimeoutSignal(30000),
      });

      if (!refResponse.ok) {
        console.error(`[WebBridge] reference-media failed: ${refResponse.status}`);
        // Fall through to text-only generation
      } else {
        const refData = await refResponse.json();
        const mediaId = refData.id;
        const uploadUrl = refData.upload_url;
        const contentType = refData.content_type || 'image/jpeg';

        if (mediaId && uploadUrl) {
          // Step 1b: PUT image binary to presigned S3 URL
          const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
          const binaryStr = atob(cleanBase64);
          const bytes = new Uint8Array(binaryStr.length);
          for (let bi = 0; bi < binaryStr.length; bi++) {
            bytes[bi] = binaryStr.charCodeAt(bi);
          }

          const putResponse = await fetch(uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': contentType },
            body: bytes,
            signal: createTimeoutSignal(60000),
          });

          if (!putResponse.ok) {
            console.error(`[WebBridge] S3 PUT failed: ${putResponse.status}`);
          } else {
            // Step 1c: Confirm upload
            const confirmResponse = await fetch(`${getWebBridgeBaseUrl()}/media/${mediaId}/upload`, {
              method: 'POST',
              headers: uploadHeaders,
              body: JSON.stringify({
                filename: `img_${mediaId}.jpg`,
                force_nsfw_check: true,
                force_ip_check: false,
              }),
              signal: createTimeoutSignal(15000),
            });

            if (confirmResponse.ok) {
              // Inject media into payload
              (payload.params as Record<string, unknown>).medias = [
                { role: 'image', data: { id: mediaId } }
              ];
              console.log(`[WebBridge] ✅ Image uploaded: ${mediaId}`);
            } else {
              console.error(`[WebBridge] Upload confirm failed: ${confirmResponse.status}`);
            }
          }
        }
      }
    } catch (uploadErr) {
      console.error('[WebBridge] Image upload error (continuing text-only):', uploadErr);
    }
  }

  const headers = getWebBridgeHeaders(jwt);

  try {
    // Step 2: Submit job
    console.log(`[WebBridge] 🔵 Submitting job to fnf.higgsfield.ai/jobs/v2/${targetModel}`);
    console.log(`[WebBridge]    Prompt: ${prompt.substring(0, 80)}... | AR: ${ar} | Dims: ${dims.w}x${dims.h}`);

    const submitResponse = await fetch(`${getWebBridgeBaseUrl()}/jobs/v2/${targetModel}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: createTimeoutSignal(API_TIMEOUT_MS),
    });

    if (submitResponse.status === 401 || submitResponse.status === 403) {
      console.error(`[WebBridge] Auth/bot block: ${submitResponse.status}`);
      _cachedClerkJwt = null; // Invalidate cached JWT
      captureMessage(`WebBridge auth error ${submitResponse.status}`, 'error');
      return null;
    }

    if (!submitResponse.ok) {
      const errText = await submitResponse.text();
      console.error(`[WebBridge] Submit failed ${submitResponse.status}: ${errText.substring(0, 200)}`);
      return null;
    }

    const submitData = await submitResponse.json();
    const jobId = submitData.job_sets?.[0]?.jobs?.[0]?.id;
    if (!jobId) {
      console.error('[WebBridge] No job ID in response:', JSON.stringify(submitData).substring(0, 300));
      return null;
    }

    console.log(`[WebBridge] ✅ Job submitted: ${jobId} — polling...`);

    // Step 3: Poll for result
    const MAX_POLL = 90; // 90 * 2s = 180s max
    const POLL_INTERVAL_MS = 2000;

    for (let poll = 0; poll < MAX_POLL; poll++) {
      await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));

      // Refresh JWT if needed (token lives only 60s)
      const pollJwt = await getFreshClerkToken();
      if (!pollJwt) {
        console.error('[WebBridge] JWT refresh failed during polling');
        return null;
      }
      const pollHeaders = getWebBridgeHeaders(pollJwt);
      // Remove Content-Type for GET request
      delete pollHeaders['Content-Type'];

      const pollResponse = await fetch(`${getWebBridgeBaseUrl()}/jobs/${jobId}`, {
        method: 'GET',
        headers: pollHeaders,
        signal: createTimeoutSignal(30000),
      });

      if (!pollResponse.ok) {
        console.warn(`[WebBridge] Poll error ${pollResponse.status} for job ${jobId}`);
        if (pollResponse.status === 403) {
          // Bot detection triggered during polling — fail gracefully
          captureMessage('WebBridge DataDome block during polling', 'warning');
          return null;
        }
        continue;
      }

      const pollData = await pollResponse.json();
      const status = pollData.status;

      if (status === 'completed') {
        const imageUrl = pollData.results?.raw?.url;
        if (imageUrl && typeof imageUrl === 'string') {
          console.log(`[WebBridge] 🔵 Generation SUCCESS (poll #${poll + 1}): ${imageUrl.substring(0, 80)}...`);
          return imageUrl;
        }
        console.error('[WebBridge] Completed but no image URL:', JSON.stringify(pollData.results).substring(0, 200));
        return null;
      }

      if (status === 'failed' || status === 'error' || status === 'nsfw' || status === 'canceled') {
        console.error(`[WebBridge] Job ${jobId} ended with status: ${status}`);
        captureMessage(`WebBridge job ${status}`, 'warning');
        return null;
      }

      // Still processing
      if (poll % 10 === 0 && poll > 0) {
        console.log(`[WebBridge] 🔵 Still processing... (poll #${poll + 1}, status: ${status})`);
      }
    }

    console.error(`[WebBridge] Job ${jobId} TIMEOUT after ${MAX_POLL * POLL_INTERVAL_MS / 1000}s`);
    captureMessage(`WebBridge timeout for job ${jobId}`, 'warning');
    return null;

  } catch (err) {
    console.error('[WebBridge] Error:', err);
    captureException(err instanceof Error ? err : new Error(String(err)));
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🟢 GEMINI NATIVE IMAGE GENERATION (Nano Banana Direct — Google API)
// v16: Fallback when Web-Bridge fails. Calls Google's Gemini API directly.
// Nano Banana IS Gemini Flash Image (same model, direct API access, $0).
// Supported models:
//   - gemini-2.5-flash-image       → Nano Banana Standard (speed-optimized)
//   - gemini-3-pro-image-preview   → Nano Banana Pro (professional quality)
// ═══════════════════════════════════════════════════════════════════════════

const GEMINI_IMAGE_MODEL_STANDARD = 'gemini-2.5-flash-image';
const GEMINI_IMAGE_MODEL_PRO = 'gemini-3-pro-image-preview';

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
  }
): Promise<string | null> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    console.error('[aiClient] GOOGLE_API_KEY is missing — cannot generate image via Gemini');
    return null;
  }

  // Select model: Pro for master canvas / outpainting, Standard for everything else
  const geminiModel = options?.model === 'nano-banana-pro'
    ? GEMINI_IMAGE_MODEL_PRO
    : GEMINI_IMAGE_MODEL_STANDARD;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`;

  // Build content parts: text prompt + optional source image (for image-to-image editing)
  const parts: Array<Record<string, unknown>> = [];
  parts.push({ text: prompt });

  if (imageBase64) {
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    parts.push({
      inline_data: {
        mime_type: 'image/png',
        data: cleanBase64
      }
    });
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

  try {
    console.log(`[aiClient] 🟢 Calling Gemini Image Generation (${geminiModel})`);
    console.log(`[aiClient]    Prompt length: ${prompt.length}, hasImage: ${!!imageBase64}, aspectRatio: ${aspectRatio}`);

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
      return null;
    }

    const responseParts = candidates[0]?.content?.parts || [];
    console.log(`[aiClient] Response parts structure: ${responseParts.map((p: Record<string, unknown>) => Object.keys(p).join(',')).join(' | ')}`);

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

    // No image in response — log text parts for debugging
    const textParts = responseParts
      .filter((p: Record<string, unknown>) => p.text)
      .map((p: Record<string, unknown>) => p.text)
      .join(' ');
    console.error(`[aiClient] Gemini returned text but no image: ${textParts.substring(0, 300)}`);
    captureMessage(`Gemini image gen returned text only: ${textParts.substring(0, 100)}`, 'warning');
    return null;

  } catch (err) {
    console.error('[aiClient] Gemini image generation failed:', err);
    captureException(err instanceof Error ? err : new Error(String(err)));
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🟣 HIGGSFIELD PLATFORM — $0 Generation via auto-discovery on official API
// v16.6b: Smart discovery — tries Key auth (official) + multiple model names
// + multiple endpoints. Caches the winning combination for subsequent calls.
// platform.higgsfield.ai has NO DataDome/Cloudflare → works from Supabase.
// ═══════════════════════════════════════════════════════════════════════════

/** Cache for the winning platform API configuration (survives across calls within same invocation) */
let _platformWinningConfig: {
  authHeader: string;
  extraHeaders?: Record<string, string>;
  submitUrl: string;
  payloadBuilder: 'v2sdk' | 'webui' | 'platform' | 'generations';
  pollPattern: 'jobs' | 'requests' | 'generations';
} | null = null;

export async function callHiggsfieldPlatformBearer(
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
  }
): Promise<string | null> {
  // ── Collect available auth credentials ──
  const apiKey = Deno.env.get('HIGGSFIELD_API_KEY');
  const jwt = await getFreshClerkToken();

  if (!apiKey && !jwt) {
    console.error('[Platform] No auth available (need HIGGSFIELD_API_KEY or Clerk session)');
    return null;
  }

  // ── Model name variants (web UI vs platform API may differ) ──
  const isPro = options?.model === 'nano-banana-pro';
  const modelVariants = isPro
    ? ['nano_banana_2', 'nano-banana-pro-edit', 'nano-banana-pro']
    : ['nano_banana_flash', 'nano-banana-2-edit', 'nano-banana'];
  const primaryModel = modelVariants[0];

  // ── Aspect ratio → dimensions ──
  const ar = options?.aspectRatio || '1:1';
  const dimensionMap: Record<string, { w: number; h: number }> = {
    '1:1': { w: 1024, h: 1024 },
    '3:4': { w: 1792, h: 2400 },
    '4:3': { w: 2400, h: 1792 },
    '9:16': { w: 1080, h: 1920 },
    '16:9': { w: 1920, h: 1080 },
    '2:3': { w: 1024, h: 1536 },
    '3:2': { w: 1536, h: 1024 },
  };
  const dims = dimensionMap[ar] || { w: 1024, h: 1024 };

  // ── Build payloads for ALL API styles ──

  // V2 SDK style: { input: { prompt, aspect_ratio } } — official JS/Python SDK format
  const v2Input: Record<string, unknown> = {
    prompt,
    aspect_ratio: ar,
  };

  // Web UI style (used by fnf.higgsfield.ai): { params: {...}, use_unlim: true }
  const webuiPayload: Record<string, unknown> = {
    params: {
      prompt,
      aspect_ratio: ar,
      batch_size: 1,
      height: dims.h,
      width: dims.w,
      resolution: '1k',
      medias: [] as unknown[],
    },
    use_unlim: true,
  };

  // Platform V1 style: { params: { prompt, aspect_ratio } }
  const platformParams: Record<string, unknown> = {
    prompt,
    aspect_ratio: ar,
  };

  // api.higgsfield.ai style: { task, model, prompt, width, height }
  const generationsPayload: Record<string, unknown> = {
    task: 'text-to-image',
    model: primaryModel,
    prompt,
    width: dims.w,
    height: dims.h,
  };

  // ── Image upload ──
  let uploadedImageUrl: string | null = null;
  if (imageBase64) {
    const authForUpload = apiKey ? `Key ${apiKey.replace(/[\r\n\s]+/g, '').trim()}` : `Bearer ${jwt}`;
    try {
      console.log(`[Platform] 📤 Uploading source image...`);
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const binaryStr = atob(cleanBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let bi = 0; bi < binaryStr.length; bi++) {
        bytes[bi] = binaryStr.charCodeAt(bi);
      }

      const uploadResp = await fetch('https://platform.higgsfield.ai/files/generate-upload-url', {
        method: 'POST',
        headers: { 'Authorization': authForUpload, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content_type: 'image/png' }),
        signal: createTimeoutSignal(30000),
      });

      if (uploadResp.ok) {
        const uploadData = await uploadResp.json();
        const publicUrl = uploadData.public_url;
        const presignedUrl = uploadData.upload_url;
        if (presignedUrl) {
          const putResp = await fetch(presignedUrl, {
            method: 'PUT',
            headers: { 'Content-Type': 'image/png' },
            body: bytes,
            signal: createTimeoutSignal(60000),
          });
          if (putResp.ok && publicUrl) {
            uploadedImageUrl = publicUrl as string;
            // Inject into all payload styles
            v2Input.input_images = [{ type: 'image_url', image_url: publicUrl }];
            platformParams.input_images = [{ type: 'image_url', image_url: publicUrl }];
            (webuiPayload.params as Record<string, unknown>).input_images = [{ type: 'image_url', image_url: publicUrl }];
            generationsPayload.input_image = publicUrl;
            console.log(`[Platform] ✅ Image uploaded: ${(publicUrl as string).substring(0, 80)}...`);
          } else {
            console.warn(`[Platform] S3 PUT failed: ${putResp.status} — text-only`);
          }
        }
      } else {
        console.warn(`[Platform] File upload ${uploadResp.status} — text-only`);
      }
    } catch (uploadErr) {
      console.warn('[Platform] Image upload error (text-only):', uploadErr);
    }
  }

  // ── Parse API key into key:secret components ──
  const sanitizedKey = apiKey ? apiKey.replace(/[\r\n\s]+/g, '').trim() : '';
  const keyParts = sanitizedKey.split(':');
  const hfApiKey = keyParts[0] || '';
  const hfApiSecret = keyParts[1] || '';

  // ── Attempt definitions ──
  interface Attempt {
    name: string;
    authHeader: string;
    extraHeaders?: Record<string, string>;
    url: string;
    body: string;
    payloadStyle: 'v2sdk' | 'webui' | 'platform' | 'generations';
  }

  // Payload builder for cached config reuse
  const buildBody = (style: string): string => {
    switch (style) {
      case 'v2sdk': return JSON.stringify({ input: v2Input });
      case 'webui': return JSON.stringify(webuiPayload);
      case 'generations': return JSON.stringify(generationsPayload);
      default: return JSON.stringify({ params: platformParams });
    }
  };

  const buildAttempts = (): Attempt[] => {
    // If we have a cached winning config, try it first
    if (_platformWinningConfig) {
      const cached: Attempt = {
        name: `CACHED(${_platformWinningConfig.payloadBuilder})`,
        authHeader: _platformWinningConfig.authHeader,
        extraHeaders: _platformWinningConfig.extraHeaders,
        url: _platformWinningConfig.submitUrl.replace('{model}', primaryModel),
        body: buildBody(_platformWinningConfig.payloadBuilder),
        payloadStyle: _platformWinningConfig.payloadBuilder,
      };
      return [cached];
    }

    const attempts: Attempt[] = [];
    const BASE = 'https://platform.higgsfield.ai';
    const API_BASE = 'https://api.higgsfield.ai';

    // ── V2 SDK format (HIGHEST PRIORITY — official SDK pattern) ──
    // SDK uses: POST /{model-path} with { input: {...} }
    // Auth: Authorization: Key KEY:SECRET + User-Agent: higgsfield-server-js/2.0
    const v2Headers = { 'User-Agent': 'higgsfield-server-js/2.0' };

    if (sanitizedKey) {
      // V2 model paths (based on SDK pattern: provider/model/variant/task)
      const v2ModelPaths = isPro
        ? [
            'higgsfield/nano-banana-2/edit/image-to-image',
            'nano-banana-2/edit/image-to-image',
            'nano_banana_2/image-to-image',
            'nano_banana_2/text-to-image',
            'nano-banana-pro-edit/image-to-image',
          ]
        : [
            'higgsfield/nano-banana/flash/text-to-image',
            'nano-banana-flash/text-to-image',
            'nano_banana_flash/text-to-image',
            'nano-banana-2-edit/image-to-image',
            'nano_banana_flash/image-to-image',
          ];

      for (const modelPath of v2ModelPaths) {
        attempts.push({
          name: `V2+Key:/${modelPath}`,
          authHeader: `Key ${sanitizedKey}`,
          extraHeaders: v2Headers,
          url: `${BASE}/${modelPath}`,
          body: JSON.stringify({ input: v2Input }),
          payloadStyle: 'v2sdk',
        });
      }

      // ── V1 with separate hf-api-key/hf-secret headers ──
      if (hfApiSecret) {
        for (const model of modelVariants) {
          attempts.push({
            name: `V1-hf+/v1/text2image/${model}`,
            authHeader: `Key ${sanitizedKey}`,
            extraHeaders: { 'hf-api-key': hfApiKey, 'hf-secret': hfApiSecret, ...v2Headers },
            url: `${BASE}/v1/text2image/${model}`,
            body: JSON.stringify({ params: platformParams }),
            payloadStyle: 'platform',
          });
        }
      }

      // ── api.higgsfield.ai /v1/generations (Apidog-documented) ──
      attempts.push({
        name: `Bearer+api.hf/v1/generations`,
        authHeader: `Bearer ${sanitizedKey}`,
        url: `${API_BASE}/v1/generations`,
        body: JSON.stringify(generationsPayload),
        payloadStyle: 'generations',
      });
      attempts.push({
        name: `Key+api.hf/v1/generations`,
        authHeader: `Key ${sanitizedKey}`,
        url: `${API_BASE}/v1/generations`,
        body: JSON.stringify(generationsPayload),
        payloadStyle: 'generations',
      });

      // ── V1 classic endpoints (already tried, kept for completeness) ──
      for (const model of modelVariants) {
        attempts.push({
          name: `Key+/v1/text2image/${model}`,
          authHeader: `Key ${sanitizedKey}`,
          extraHeaders: v2Headers,
          url: `${BASE}/v1/text2image/${model}`,
          body: JSON.stringify({ input: v2Input }),
          payloadStyle: 'v2sdk',
        });
      }
    }

    // ── Bearer JWT attempts (lower priority) ──
    if (jwt) {
      for (const model of modelVariants.slice(0, 2)) {
        attempts.push({
          name: `Bearer+/${model}/text-to-image`,
          authHeader: `Bearer ${jwt}`,
          extraHeaders: v2Headers,
          url: `${BASE}/${model}/text-to-image`,
          body: JSON.stringify({ input: v2Input }),
          payloadStyle: 'v2sdk',
        });
      }
    }

    return attempts;
  };

  const attempts = buildAttempts();
  console.log(`[Platform] 🟣 Starting discovery: ${attempts.length} attempt(s) | Model: ${primaryModel} | AR: ${ar}`);
  console.log(`[Platform]    Prompt: ${prompt.substring(0, 80)}...`);

  // ── Phase 0: API Probe — discover available models (only on first call) ──
  if (!_platformWinningConfig && sanitizedKey) {
    const probeAuth = `Key ${sanitizedKey}`;
    const probeEndpoints = [
      'https://platform.higgsfield.ai/v1/models',
      'https://platform.higgsfield.ai/models',
      'https://api.higgsfield.ai/v1/models',
    ];
    for (const probeUrl of probeEndpoints) {
      try {
        const probeResp = await fetch(probeUrl, {
          method: 'GET',
          headers: { 'Authorization': probeAuth, 'User-Agent': 'higgsfield-server-js/2.0' },
          signal: createTimeoutSignal(10000),
        });
        console.log(`[Platform] 🔍 Probe ${probeUrl}: ${probeResp.status}`);
        if (probeResp.ok) {
          const probeData = await probeResp.text();
          console.log(`[Platform] 🔍 Probe response: ${probeData.substring(0, 500)}`);
        }
      } catch {
        // Probe is best-effort
      }
    }
  }

  // ── Phase 1: Discovery loop — try each attempt until one returns 2xx ──
  for (const attempt of attempts) {
    try {
      console.log(`[Platform] → Trying ${attempt.name}...`);
      const headers: Record<string, string> = {
        'Authorization': attempt.authHeader,
        'Content-Type': 'application/json',
        ...(attempt.extraHeaders || {}),
      };
      const submitResponse = await fetch(attempt.url, {
        method: 'POST',
        headers,
        body: attempt.body,
        signal: createTimeoutSignal(API_TIMEOUT_MS),
      });

      const status = submitResponse.status;
      console.log(`[Platform]   ← ${attempt.name}: ${status}`);

      // Skip non-successful responses
      if (status === 404 || status === 405) continue;  // Wrong endpoint/model
      if (status === 401 || status === 403) continue;   // Wrong auth method
      if (status === 422) {
        // Payload validation error — log details, might help find correct format
        const errText = await submitResponse.text();
        console.warn(`[Platform]   422 payload error: ${errText.substring(0, 200)}`);
        continue;
      }
      if (!submitResponse.ok) {
        const errText = await submitResponse.text();
        console.warn(`[Platform]   ${status}: ${errText.substring(0, 150)}`);
        continue;
      }

      // ═══ SUCCESS — we found a working combination! ═══
      const submitData = await submitResponse.json();
      console.log(`[Platform] ✅ ${attempt.name} ACCEPTED! Response keys: ${Object.keys(submitData).join(', ')}`);

      // Cache the winning config (replace model name back to template for reuse)
      let urlTemplate = attempt.url;
      for (const mv of modelVariants) {
        urlTemplate = urlTemplate.replace(mv, '{model}');
      }
      const pollP = attempt.url.includes('/jobs/') ? 'jobs'
        : attempt.url.includes('api.higgsfield.ai') ? 'generations'
        : 'requests';
      _platformWinningConfig = {
        authHeader: attempt.authHeader,
        extraHeaders: attempt.extraHeaders,
        submitUrl: urlTemplate,
        payloadBuilder: attempt.payloadStyle,
        pollPattern: pollP as 'jobs' | 'requests' | 'generations',
      };
      console.log(`[Platform] 💾 Cached winning config: ${attempt.name}`);

      // ── Extract job ID (multiple response formats) ──
      const jobId = submitData.job_sets?.[0]?.jobs?.[0]?.id
        || submitData.request_id
        || submitData.id;

      if (!jobId) {
        // Check for immediate result
        const immediateUrl = submitData.images?.[0]?.url
          || (Array.isArray(submitData.output) ? submitData.output[0] : submitData.output);
        if (immediateUrl && typeof immediateUrl === 'string') {
          console.log(`[Platform] 🟣 Immediate result: ${immediateUrl.substring(0, 80)}...`);
          return immediateUrl;
        }
        console.error('[Platform] No job ID in response:', JSON.stringify(submitData).substring(0, 300));
        return null;
      }

      console.log(`[Platform] ✅ Job ${jobId} — polling...`);

      // ── Poll for result ──
      const MAX_POLL = 90;
      const POLL_INTERVAL_MS = 2000;
      const pollPattern = _platformWinningConfig.pollPattern;

      for (let poll = 0; poll < MAX_POLL; poll++) {
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));

        // Build poll auth (refresh JWT if Bearer, reuse Key)
        let pollAuth = attempt.authHeader;
        if (attempt.authHeader.startsWith('Bearer')) {
          const freshJwt = await getFreshClerkToken();
          if (!freshJwt) { console.error('[Platform] JWT refresh failed during poll'); return null; }
          pollAuth = `Bearer ${freshJwt}`;
        }

        // Try appropriate poll endpoint
        const pollUrl = pollPattern === 'jobs'
          ? `https://platform.higgsfield.ai/jobs/${jobId}`
          : pollPattern === 'generations'
          ? `https://api.higgsfield.ai/v1/generations/${jobId}`
          : `https://platform.higgsfield.ai/requests/${jobId}/status`;

        const pollResponse = await fetch(pollUrl, {
          method: 'GET',
          headers: { 'Authorization': pollAuth },
          signal: createTimeoutSignal(30000),
        });

        if (!pollResponse.ok) {
          // If primary poll fails with 404, try the other pattern
          if (pollResponse.status === 404) {
            const altUrl = pollPattern === 'jobs'
              ? `https://platform.higgsfield.ai/requests/${jobId}/status`
              : pollPattern === 'generations'
              ? `https://platform.higgsfield.ai/requests/${jobId}/status`
              : `https://platform.higgsfield.ai/jobs/${jobId}`;
            const altResp = await fetch(altUrl, {
              method: 'GET',
              headers: { 'Authorization': pollAuth },
              signal: createTimeoutSignal(30000),
            });
            if (altResp.ok) {
              // Switch poll pattern for next iteration
              _platformWinningConfig.pollPattern = pollPattern === 'jobs' ? 'requests' : 'jobs';
              const altData = await altResp.json();
              const altStatus = altData.status;
              if (altStatus === 'completed' || altStatus === 'succeeded') {
                const imgUrl = altData.results?.raw?.url || altData.images?.[0]?.url
                  || (Array.isArray(altData.output) ? altData.output[0] : altData.output) || altData.result;
                if (imgUrl && typeof imgUrl === 'string') {
                  console.log(`[Platform] 🟣 Generation SUCCESS (poll #${poll + 1}): ${imgUrl.substring(0, 80)}...`);
                  return imgUrl;
                }
              }
              if (altStatus === 'failed' || altStatus === 'error' || altStatus === 'nsfw' || altStatus === 'canceled') {
                console.error(`[Platform] Job ${jobId} → ${altStatus}`);
                return null;
              }
              continue;
            }
          }
          console.warn(`[Platform] Poll ${pollResponse.status} for job ${jobId}`);
          continue;
        }

        const pollData = await pollResponse.json();
        const pollStatus = pollData.status;

        if (pollStatus === 'completed' || pollStatus === 'succeeded') {
          const imageUrl = pollData.results?.raw?.url || pollData.images?.[0]?.url
            || (Array.isArray(pollData.output) ? pollData.output[0] : pollData.output) || pollData.result;
          if (imageUrl && typeof imageUrl === 'string') {
            console.log(`[Platform] 🟣 Generation SUCCESS (poll #${poll + 1}): ${imageUrl.substring(0, 80)}...`);
            return imageUrl;
          }
          console.error('[Platform] Completed but no URL:', JSON.stringify(pollData).substring(0, 300));
          return null;
        }

        if (pollStatus === 'failed' || pollStatus === 'error' || pollStatus === 'nsfw' || pollStatus === 'canceled') {
          console.error(`[Platform] Job ${jobId} → ${pollStatus}`);
          captureMessage(`Platform job ${pollStatus}`, 'warning');
          return null;
        }

        if (poll % 15 === 0 && poll > 0) {
          console.log(`[Platform] Still processing... (poll #${poll + 1})`);
        }
      }

      console.error(`[Platform] Job ${jobId} TIMEOUT after ${MAX_POLL * POLL_INTERVAL_MS / 1000}s`);
      return null;

    } catch (err) {
      console.warn(`[Platform] ${attempt.name} error:`, err instanceof Error ? err.message : String(err));
      continue; // Try next attempt
    }
  }

  // All attempts exhausted
  console.error(`[Platform] 🛑 All ${attempts.length} discovery attempts failed`);
  // Invalidate cache in case it was stale
  _platformWinningConfig = null;
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🟡 HIGGSFIELD AI — $0 Generation (Legacy — kept for future API access)
// v20: Original Higgsfield routing. Currently returns 404 for nano-banana.
// Preserved for when Higgsfield API access is resolved.
// Active routing now uses callGeminiImageGeneration above.
// ═══════════════════════════════════════════════════════════════════════════

export async function callHiggsfieldGeneration(
  prompt: string,
  imageBase64?: string,
  options?: {
    model?: 'nano-banana';
    mode?: 'subtle' | 'balanced' | 'intense';
    strength?: number;
    category?: string;
    aspectRatio?: string;
    renderMode?: 'faithful' | 'creative';
    detailLevel?: 'standard' | 'high' | 'ultra';
    seed?: number;
    technicianNegativePrompts?: string[];
  }
): Promise<string | null> {
  const HIGGSFIELD_API_KEY = Deno.env.get("HIGGSFIELD_API_KEY");
  if (!HIGGSFIELD_API_KEY) {
    console.error("[aiClient] HIGGSFIELD_API_KEY is missing — cannot route to Higgsfield");
    return null;
  }

  // Sanitize key & build auth header: "Key {token}" (per official SDK — NOT Bearer)
  // Accepts both hex token (HF_KEY) and ID:SECRET (HF_API_KEY:HF_API_SECRET) formats
  const sanitizedKey = HIGGSFIELD_API_KEY.replace(/[\r\n\s]+/g, '').trim();
  if (!sanitizedKey) {
    console.error("[aiClient] HIGGSFIELD_API_KEY is empty after sanitization");
    return null;
  }
  const higgsfieldAuthHeader = `Key ${sanitizedKey}`;

  // Circuit breaker check
  if (isCircuitOpenFor(_higgsfieldCircuit)) {
    console.warn(`[aiClient] Higgsfield circuit OPEN — returning null for fallback`);
    return null;
  }

  const higgsfieldModel = options?.model || 'nano-banana';
  const MAX_RETRIES = 2;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] 🟢 Calling Higgsfield ${higgsfieldModel} (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // Upload image to Higgsfield file service if base64 provided
      let imageUrl: string | null = null;
      if (imageBase64) {
        try {
          const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
          const binaryStr = atob(cleanBase64);
          const bytes = new Uint8Array(binaryStr.length);
          for (let b = 0; b < binaryStr.length; b++) {
            bytes[b] = binaryStr.charCodeAt(b);
          }

          // Step 1: Get pre-signed upload URL from Higgsfield
          const uploadUrlResponse = await fetch("https://platform.higgsfield.ai/files/generate-upload-url", {
            method: "POST",
            headers: {
              "Authorization": higgsfieldAuthHeader,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ content_type: "image/png" }),
            signal: createTimeoutSignal(30000)
          });

          if (!uploadUrlResponse.ok) {
            console.error(`[aiClient] Higgsfield file upload URL failed: ${uploadUrlResponse.status}`);
            return null;
          }

          const uploadData = await uploadUrlResponse.json();
          const publicUrl = uploadData.public_url;
          const presignedUrl = uploadData.upload_url;

          // Step 2: Upload image data to pre-signed S3 URL
          const putResponse = await fetch(presignedUrl, {
            method: "PUT",
            headers: { "Content-Type": "image/png" },
            body: bytes,
            signal: createTimeoutSignal(30000)
          });

          if (putResponse.ok) {
            imageUrl = publicUrl;
            console.log(`[aiClient] 🟢 Higgsfield image uploaded: ${publicUrl.substring(0, 80)}...`);
          } else {
            console.error(`[aiClient] Higgsfield image PUT failed: ${putResponse.status}`);
            return null;
          }
        } catch (uploadErr) {
          console.error(`[aiClient] Higgsfield image upload error:`, uploadErr);
          return null;
        }
      }

      // Build payload: { params: { prompt, input_images, aspect_ratio } }
      // Validated format via API 422 responses — exact field names confirmed
      const params: Record<string, unknown> = {
        prompt: prompt,
        aspect_ratio: options?.aspectRatio || '1:1',
      };

      // Attach source image as input_images array of {type, image_url} objects
      if (imageUrl) {
        params.input_images = [{ type: 'image_url', image_url: imageUrl }];
      }

      console.log(`[aiClient] 🟢 Higgsfield payload:`, {
        endpoint: `/v1/text2image/${higgsfieldModel}`,
        promptLength: prompt.length,
        aspectRatio: params.aspect_ratio,
        hasImage: !!imageUrl,
      });

      // Submit job: POST /v1/text2image/{model} with { params: {...} }
      const submitResponse = await fetch(`https://platform.higgsfield.ai/v1/text2image/${higgsfieldModel}`, {
        method: "POST",
        headers: {
          "Authorization": higgsfieldAuthHeader,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ params }),
        signal: createTimeoutSignal(API_TIMEOUT_MS)
      });

      if (!submitResponse.ok) {
        const status = submitResponse.status;
        const errorText = await submitResponse.text();

        // Auth errors — fail fast
        if (status === 401 || status === 403) {
          console.error(`[aiClient] Higgsfield auth error ${status}:`, errorText);
          captureException(new Error(`Higgsfield auth error ${status}`));
          return null;
        }

        // Server errors — retry with backoff
        if (status >= 500) {
          recordFailureFor(_higgsfieldCircuit, 'Higgsfield');
          const backoffMs = Math.min(Math.pow(2, retryCount) * 1000, 10000);
          console.warn(`[aiClient] Higgsfield server error ${status}. Backoff ${backoffMs}ms, retry ${retryCount + 1}/${MAX_RETRIES}`);
          captureMessage(`Higgsfield server error ${status} — retrying`, 'warning');
          if (retryCount < MAX_RETRIES) {
            await new Promise(resolve => setTimeout(resolve, backoffMs));
            retryCount++;
            continue;
          }
          return null;
        }

        // Other client errors
        console.error(`[aiClient] Higgsfield client error ${status}:`, errorText);
        captureMessage(`Higgsfield client error ${status}: ${errorText.substring(0, 200)}`, 'error');
        return null;
      }

      const responseData = await submitResponse.json();
      console.log(`[aiClient] 🟢 Higgsfield response status:`, responseData.status || 'unknown');

      // If response is synchronous (completed immediately)
      // Per docs: completed response has images: [{url: "..."}]
      const immediateUrl = responseData.images?.[0]?.url
        || (Array.isArray(responseData.output) ? responseData.output[0] : responseData.output);
      if (immediateUrl && typeof immediateUrl === 'string') {
        recordSuccessFor(_higgsfieldCircuit);
        console.log(`[aiClient] 🟢 Higgsfield generation SUCCESS (immediate)`);
        return immediateUrl;
      }

      // If async — poll for result (per SDK: response contains request_id + status_url)
      const requestId = responseData.request_id || responseData.id;
      if (!requestId) {
        console.error(`[aiClient] Higgsfield returned no request_id:`, JSON.stringify(responseData).substring(0, 500));
        return null;
      }

      // Use status_url from response if available, otherwise build from SDK pattern
      const statusUrl = responseData.status_url || `https://platform.higgsfield.ai/requests/${requestId}/status`;
      console.log(`[aiClient] 🟢 Higgsfield job submitted: ${requestId} — polling ${statusUrl}...`);

      // Poll for completion (max 60 attempts, 2s intervals = 120s max)
      const MAX_POLL = 60;
      const POLL_INTERVAL_MS = 2000;

      for (let poll = 0; poll < MAX_POLL; poll++) {
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));

        // Per SDK: GET status_url or /requests/{request_id}/status
        const pollResponse = await fetch(statusUrl, {
          headers: {
            "Authorization": higgsfieldAuthHeader
          },
          signal: createTimeoutSignal(30000)
        });

        if (!pollResponse.ok) {
          console.warn(`[aiClient] Higgsfield poll error ${pollResponse.status} for request ${requestId}`);
          continue;
        }

        const pollData = await pollResponse.json();
        const pollStatus = pollData.status || 'unknown';

        if (pollStatus === 'succeeded' || pollStatus === 'completed') {
          // Per docs: completed has images: [{url: "..."}]
          const outputUrl = pollData.images?.[0]?.url
            || (Array.isArray(pollData.output) ? pollData.output[0] : pollData.output)
            || pollData.result;
          if (outputUrl && typeof outputUrl === 'string') {
            recordSuccessFor(_higgsfieldCircuit);
            console.log(`[aiClient] 🟢 Higgsfield generation SUCCESS (poll #${poll + 1})`);
            return outputUrl;
          }
        }

        if (pollStatus === 'failed' || pollStatus === 'error' || pollStatus === 'canceled' || pollStatus === 'nsfw') {
          const errorMsg = pollData.error || pollData.message || 'Unknown error';
          console.error(`[aiClient] Higgsfield request ${requestId} FAILED:`, errorMsg);
          recordFailureFor(_higgsfieldCircuit, 'Higgsfield');
          captureMessage(`Higgsfield job failed: ${errorMsg}`, 'warning');
          return null;
        }

        // Still processing — continue polling
        if (poll % 10 === 0 && poll > 0) {
          console.log(`[aiClient] 🟢 Higgsfield still processing... (poll #${poll + 1})`);
        }
      }

      // Timeout after all polls
      console.error(`[aiClient] Higgsfield request ${requestId} TIMEOUT after ${MAX_POLL * POLL_INTERVAL_MS / 1000}s`);
      recordFailureFor(_higgsfieldCircuit, 'Higgsfield');
      captureMessage(`Higgsfield timeout for request ${requestId}`, 'warning');
      return null;

    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      console.error(`[aiClient] Higgsfield error (attempt ${retryCount + 1}):`, isTimeout ? 'TIMEOUT' : err);
      recordFailureFor(_higgsfieldCircuit, 'Higgsfield');

      if (retryCount < MAX_RETRIES) {
        const backoffMs = Math.min(Math.pow(2, retryCount) * 1000, 10000);
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        retryCount++;
        continue;
      }

      captureException(err instanceof Error ? err : new Error(String(err)));
      return null;
    }
  }

  return null;
}

// Helper: Calculate GCD for aspect ratio simplification
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// Attach gcd to Math for use in prompt
declare global {
  interface Math {
    gcd(a: number, b: number): number;
  }
}
Math.gcd = gcd;

