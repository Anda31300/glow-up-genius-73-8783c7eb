// ═══════════════════════════════════════════════════════════════════════════════
// 🏗️ v8.0.6 GREENFIELD ARCHITECTURE - SSE FIX + RATE LIMIT BYPASS
// ═══════════════════════════════════════════════════════════════════════════════
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
// 📊 MONITORING: Sentry error tracking
import { initSentry, captureException, captureMessage, flush as sentryFlush } from "../_shared/sentryHelper.ts";
import {
  callGeminiImageGeneration,    // 🟢 v35.4: Gemini Native — only generation path (Replicate removed)
  scoreImageWithGemini,
  scoreImageSmart,
  callGeminiVisionForAnalysis,
  detectAspectRatio,  // 🎯 v9.6.3: For SCENE EXTENSION comparison
  detectImageDimensions,  // 🎨 v12.2: For Master Canvas dimension calculations
  prepareMasterCanvas,  // 🎨 v12.2: Master Canvas pre-processing for outpainting
  detectOverProcessingWithGemini,  // 🛡️ v14: Over-processing safety guard
  scoreComparativeWithGemini,      // P1: Comparative scoring prototype
  type ComparativeScore,
} from "../_shared/aiClient.ts";
import {
  buildFaithfulPrompt,
  buildCreativeEngine,
  getSignatureBlend,
  getDerivativeZonePriority,
  sanitizePromptForGeneration,
  type SignatureBlendResult
} from "../_shared/promptGenerator.ts";
import { getModelStrength, MICROPOLISH_STRENGTH, STRENGTH_FALLBACK, selectMultiGoalStrength } from "../_shared/universalMatrix.ts";
import { AUTOPILOT_THRESHOLD, EXPERT_SUMMARY_THRESHOLD, ANOMALY_FALLBACK_THRESHOLD, ANOMALY_FLOOR, ANOMALY_SIGMA_MULTIPLIER } from "../_shared/scoringConstants.ts";
// V29 QUANTUM LOCK FOCUS — target outcome status classification (mirror of src/lib/scoringConstants.ts)
import { classifyTargetOutcome, type TargetOutcomeStatus, type EvaluationScores } from "../_shared/types/gemini.ts";
import { checkRateLimit, createRateLimitResponse, DEFAULT_RATE_LIMIT, sanitizeForLog, sanitizeUserInput, validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";
// Phase 7: Nexus Oracle — Remote Overrides
import { getOverrides, mergeOverrides } from "../_shared/overrideReader.ts";
// 🧠 v18.5 Axe C: Contextual Derivatives — context-relative prompt enrichment
import { generateContextualDerivativePrompt, buildContextPreamble, type ImageContext } from "../_shared/contextualDerivatives.ts";
// v16.1: API boundary validation
import { validateEnhanceRequest } from "../_shared/apiSchemas.ts";
import { normalizeSourceMode, shouldInjectCharacterFeatures } from "../_shared/sourceModeGating.ts";
// 🛡️ V33.0 PERSONA SOVEREIGNTY — wraps engine.fullDirective post V30 fusion (Précaution P1)
//   Strip derivative directives conflicting with persona, append TAIL CAPS block
//   (V29 REINFORCEMENT END pattern reuse — E4), expose negativeAnchors for aiClient.
import { applyPersonaOverride, isPersonaOverrideEnabled, isPersonaOverrideDebug } from "../_shared/personaOverride.ts";
import type { StyleMatrix } from "../_shared/personaEngine.ts";
// 🔧 v10.15 FIX: Restore getFramingConstraint for proper subCategory → framingType translation
import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";
// 🔀 v19.0: Smart Derivative Blending — fuses multiple derivatives intelligently
import { blendDerivatives, normalizeWeights, buildDerivativeContract, buildWeightReminderEnd, type BlendedProfile } from "../_shared/derivativeBlender.ts";
import { Image, decode } from "https://deno.land/x/imagescript@1.2.15/mod.ts";
// 🔀 Provider dispatcher — Gemini first, FAL/Replicate behind env flags (Gate 2)
import { generateImageWithFallback } from "../_shared/modelAdapters/generationProvider.ts";
// P0 REFINEMENT PRECISION ANCHOR — score-anchored targets + zero-regression stability floors
import { buildRefinementPrecisionAnchor } from "../_shared/refinementPrecisionAnchor.ts";
// Phase B1: Directive Engine shadow-mode planning (flag-gated, no prompt injection)
import { buildDirectivePlan, type FocusCategoryType, type DynamicTechnicianDirectivePlan, type TechnicianType } from "../_shared/signatureBlend.ts";

// ========================================
// 🎨 WATERMARK CONFIGURATION
// ========================================
const WATERMARK_LOGO_URL = Deno.env.get('WATERMARK_LOGO_URL') || "https://edokwhbnurvgirjtzmyf.supabase.co/storage/v1/object/public/assets/logo-watermark.png";

const WATERMARK_CONFIG = {
  opacity: 0.20,
  diagonalCoverage: 0.85,
  rotation: -35
};

// ========================================
// 🔒 P0.4 — SERVER-SIDE REFINEMENT RULES
// Pricing (product decision 2026-06-12): cost = base × 2^(refineNumber-1)
//   Nano: 5→10→20→40 · Banana-pro: 10→20→40→80 · max 4 per variant
// Counter enforced atomically via consume_refinement_atomic (refinement_usage)
// ========================================
const MAX_REFINEMENTS_PER_VARIANT = 4;

// P0.4 — goal ↔ sub-score mapping for SERVER-SIDE target revalidation.
// Same 16 entries as GOAL_TO_SUBKEY in the variant scoring section (kept in sync)
// and as GOAL_TO_SUBKEY in src/lib/enhancementScoring.ts (FE/BE mirror).
const REFINE_GOAL_SUBKEY_MAP: Record<string, { cat: 'identity' | 'theme' | 'aesthetics' | 'technical'; sub: string }> = {
  fix_osteological: { cat: 'identity', sub: 'osteological' },
  fix_feature_fidelity: { cat: 'identity', sub: 'feature_fidelity' },
  fix_skin_texture: { cat: 'identity', sub: 'skin_texture' },
  fix_skin_tone: { cat: 'identity', sub: 'skin_tone' },
  fix_lighting_match: { cat: 'theme', sub: 'lighting_match' },
  fix_background_logic: { cat: 'theme', sub: 'background_logic' },
  fix_outfit_coherence: { cat: 'theme', sub: 'outfit_coherence' },
  fix_mood_alignment: { cat: 'theme', sub: 'mood_alignment' },
  fix_color_harmony: { cat: 'aesthetics', sub: 'color_harmony' },
  fix_depth_bokeh: { cat: 'aesthetics', sub: 'depth_bokeh' },
  fix_composition: { cat: 'aesthetics', sub: 'composition' },
  fix_visual_pop: { cat: 'aesthetics', sub: 'visual_pop' },
  fix_sharpness: { cat: 'technical', sub: 'sharpness' },
  fix_denoise: { cat: 'technical', sub: 'denoise_quality' },
  fix_exposure: { cat: 'technical', sub: 'exposure' },
  fix_resolution: { cat: 'technical', sub: 'resolution' },
};

// Plan B (2026-06-12): refinement targets that are non-actionable in faithful mode —
// background_logic needs a scene change (forbidden by the faithful quarantine) and
// resolution is source-bound (a refine pass cannot add resolution). Empirically 0/8
// improvements across NB/NB2 × balanced/intense A/B runs. Mirror: src/lib/enhancementScoring.ts.
const NON_ACTIONABLE_FAITHFUL_GOALS = new Set(['fix_background_logic', 'fix_resolution']);

let cachedLogo: Image | null = null;

// ========================================
// 🔧 UTILITY FUNCTIONS
// ========================================
function base64ToUint8Array(base64DataUrl: string): Uint8Array {
  const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
  const binaryString = atob(base64Clean);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64DataUrl(bytes: Uint8Array, mimeType: string = 'image/png'): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

// ========================================
// 🎨 WATERMARK FUNCTION
// ========================================
async function applyLogoWatermark(base64Image: string): Promise<string> {
  try {
    const imageBytes = base64ToUint8Array(base64Image);
    const mainImage = await decode(imageBytes) as Image;

    if (!mainImage) return base64Image;

    let logo: Image;

    if (cachedLogo) {
      logo = cachedLogo.clone();
    } else {
      try {
        const logoResponse = await fetch(WATERMARK_LOGO_URL, {
          signal: AbortSignal.timeout(10000)
        });

        if (!logoResponse.ok) throw new Error(`Logo fetch failed: ${logoResponse.status}`);

        const logoBlob = await logoResponse.arrayBuffer();
        const decodedLogo = await decode(new Uint8Array(logoBlob)) as Image;

        if (!decodedLogo) throw new Error('Logo decode failed');

        cachedLogo = decodedLogo;
        logo = decodedLogo.clone();
      } catch (logoErr) {
        console.error('[Watermark] ❌ Logo fetch/decode failed:', logoErr);
        return base64Image;
      }
    }

    const imageDiagonal = Math.sqrt(mainImage.width ** 2 + mainImage.height ** 2);
    const diagonalAngle = -Math.atan(mainImage.height / mainImage.width) * (180 / Math.PI);
    const targetWidth = Math.round(imageDiagonal * WATERMARK_CONFIG.diagonalCoverage);
    const scaleRatio = targetWidth / logo.width;

    logo = logo.resize(Math.round(logo.width * scaleRatio), Math.round(logo.height * scaleRatio));
    logo = logo.rotate(diagonalAngle) as Image;  // Cast: rotate() returns Image | Frame
    logo = logo.opacity(WATERMARK_CONFIG.opacity);

    const centerX = Math.round((mainImage.width - logo.width) / 2);
    const centerY = Math.round((mainImage.height - logo.height) / 2);

    mainImage.composite(logo, centerX, centerY);

    const watermarkedBytes = await mainImage.encode();
    return uint8ArrayToBase64DataUrl(watermarkedBytes, 'image/png');

  } catch (err: unknown) {
    console.error('[Watermark] ❌ Watermark application failed:', err);
    return base64Image;
  }
}

// ========================================
// 🔧 v18.10: CONFLICT RESOLVER — Negative Prompt Intelligence
// ========================================
// Prevents technician negatives from sabotaging the derivative's intended mood.
// RÈGLE D'OR: The Derivative defines the final atmosphere.
// If a technician's negative keyword contradicts an active mood word in the positive prompt,
// that negative is automatically revoked for this generation.
//
// Uses \b word boundaries to avoid false positives:
//   'glow' matches "glow" but NOT "glowing skin" → artifact blockers are preserved.
//
// Covers ALL derivatives (Dating, Wedding, Vacation, Social, Editorial, LinkedIn, Fitness…)
// dynamically — no hardcoded derivative names.
function resolveNegativeConflicts(positivePrompt: string, technicianNegatives: string[]): string[] {
  // Mood roots that could appear in derivative Mood Targets AND in technician negatives.
  // Conservative list: only terms where real conflicts have been identified.
  // 'soft' intentionally excluded — 'soft focus' is always an artifact, not a mood conflict.
  const CONFLICT_MOOD_ROOTS = [
    'warm', 'golden', 'glow', 'vibrant', 'luminous',
    'cinematic', 'film', 'cool', 'radiant', 'vivid',
  ];

  const promptLower = positivePrompt.toLowerCase();

  // Find which mood roots are active in the positive prompt (whole-word match)
  const activeMoodRoots = CONFLICT_MOOD_ROOTS.filter(root =>
    new RegExp(`\\b${root}\\b`).test(promptLower)
  );

  if (activeMoodRoots.length === 0) return technicianNegatives;

  // Filter: remove any technician negative whose text contains an active mood root
  // as a whole word. Keeps all technique exclusions (split toning, color grading, etc.)
  const filtered = technicianNegatives.filter(neg => {
    const negLower = neg.toLowerCase();
    return !activeMoodRoots.some(root => new RegExp(`\\b${root}\\b`).test(negLower));
  });

  const removed = technicianNegatives.length - filtered.length;
  if (removed > 0) {
    console.log(`[resolveNegativeConflicts] 🔧 ${removed} conflicting negative(s) revoked (active mood roots: ${activeMoodRoots.join(', ')})`);
  }
  return filtered;
}

// ========================================
// 🚀 MAIN HANDLER - SSE STREAMING v8.0.6
// ========================================
// Initialize Sentry once at module load
await initSentry();

serve(async (req) => {

  // 1. CORS Headers (from helper)
  const corsHeaders = getCorsHeaders(req);

  // 2. GESTION CORS (Preflight)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  // Declare variables accessible in both try and catch blocks (for error reporting)
  let category = '';
  let subCategory: string | undefined;
  let intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';
  let renderMode = 'faithful';
  let bananaModel = 'banana';

  // ── [RuntimeDiag] BLOCK 7 — DEPLOYMENT MARKER ─────────────────────────────
  const RUNTIME_DIAG_VERSION = 'P1-14b-rpc-guard-2026-06-21';
  console.log(`[RuntimeDiag] VERSION: ${RUNTIME_DIAG_VERSION}`);
  // ───────────────────────────────────────────────────────────────────────────

  try {
    // 🛡️ v14.5 DG2: Auth fast-exit — prevent expensive SSE setup for unauthenticated requests
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const body = await req.json();

    // v16.1: Validate request schema at API boundary
    const validation = validateEnhanceRequest(body);
    if (!validation.valid) {
      console.warn(`[enhance-image] v16.1 VALIDATION: ${validation.errors.join(', ')}`);
      // Non-blocking: log but don't reject (backward compatibility)
    }

    // P1-10: Hard validation at API boundary (security — rejects bad requests before any AI call)
    const rawImage = body.image || body.imageBase64 || body.imageUrl;
    if (!rawImage) {
      return new Response(JSON.stringify({ error: 'IMAGE_REQUIRED', message: 'No image provided' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    if (body.userHint !== undefined && body.userHint !== null) {
      const hint = String(body.userHint).trim();
      if (hint.length > 0 && hint.length < 2) {
        return new Response(JSON.stringify({ error: 'HINT_TOO_SHORT', message: 'User hint must be at least 2 characters' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      if (hint.length > 500) {
        return new Response(JSON.stringify({ error: 'HINT_TOO_LONG', message: 'User hint cannot exceed 500 characters' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    // Support both old and new parameter names
    const image = body.image || body.imageBase64;
    // v16.1: Sanitize user-provided strings at boundary
    category = sanitizeUserInput(body.category || 'Selfie/Portrait', 100);
    subCategory = body.subCategory ? sanitizeUserInput(body.subCategory, 100) : undefined;
    // v15.6: Strict validation — ONLY accept valid intensity values, never renderMode values
    const rawIntensity = body.mode || body.enhancementMode || 'balanced';
    intensityMode = (['subtle', 'balanced', 'intense'] as const).includes(rawIntensity) ? rawIntensity as 'subtle' | 'balanced' | 'intense' : 'balanced';
    if (rawIntensity !== intensityMode) {
      console.error(`[enhance-image] 🚨 v15.6 INTENSITY FIX: invalid value "${rawIntensity}" → fallback "balanced"`);
    }
    const userLanguage = sanitizeUserInput(body.userLanguage || body.language || 'fr', 10);
    const derivatives = Array.isArray(body.derivatives) ? body.derivatives.map((d: unknown) => typeof d === 'string' ? sanitizeUserInput(d, 200) : d) : [];
    // 🔀 v19.0: Parse derivative blend weights (optional — defaults to equal)
    const rawDerivativeWeights: Record<string, number> | undefined =
      body.derivativeWeights && typeof body.derivativeWeights === 'object' && !Array.isArray(body.derivativeWeights)
        ? body.derivativeWeights as Record<string, number>
        : undefined;
    bananaModel = body.bananaModel || 'banana';
    // 🔒 v14.8 RENDER MODE LOCK: The user's choice is FINAL — no auto-override allowed
    renderMode = body.renderMode || 'faithful';
    const finalRenderMode = renderMode; // Explicit lock: this value MUST NOT be changed
    const historyId = body.historyId;
    const precomputedStrategies = body.precomputedStrategies;
    const analysisData = body.analysisData;

    // 🛡️ B2C MINOR GATE — DÉFENSIF (2026-07-04). Ce gate lit analysisData fourni par
    // le flux frontend normal : ce n'est PAS une barrière de sécurité prouvée contre
    // un client malveillant (analysisData est falsifiable). La SOURCE DE VÉRITÉ
    // compliance est le gate server-side d'analyze-image (avant déduction de crédit
    // et avant upload/history côté frontend). Durcissement anti-bypass éventuel =
    // tâche P1 séparée : re-valider l'âge server-side ici avant génération, en
    // acceptant le coût d'un appel IA supplémentaire.
    // Placé AVANT toute déduction (refinement et initiale) → aucun refund nécessaire.
    const b2cAgeGroup = (analysisData?.detected_age_group ?? null) as string | null;
    if (b2cAgeGroup === 'child' || b2cAgeGroup === 'teen') {
      console.log(`[MinorGate] 🚫 enhance blocked ageBucket=${b2cAgeGroup} creditsDeducted=false`);
      return new Response(
        JSON.stringify({ blocked: true, code: 'MINOR_DETECTED', creditsDeducted: false, error: 'Image cannot be processed under safety rules' }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    // 🎯 v18.1: Contextual weights from initial analysis — passed to quantum scorer for judge alignment
    const bodyContextualWeights = body.contextualWeights as { identity: number; theme: number; aesthetics: number; technical: number } | undefined;
    // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
    // 🎨 v12.2: Made mutable - can be cleared after Master Canvas processes them
    // v15.4 2.7: Cap removalPoints to 50 max — prevent payload bloat
    const MAX_REMOVAL_POINTS = 50;
    let removalPoints = Array.isArray(body.removalPoints) ? body.removalPoints.slice(0, MAX_REMOVAL_POINTS) : [];
    if (body.removalPoints?.length > MAX_REMOVAL_POINTS) {
      console.warn(`[enhance-image] v15.4 GUARD: removalPoints capped ${body.removalPoints.length} → ${MAX_REMOVAL_POINTS}`);
    }
    let targetAspectRatio = body.targetAspectRatio || 'original';

    // 🎯 Phase 3: Detail Level for 4K pipeline
    const detailLevel = (body.detailLevel || 'standard') as 'standard' | 'high' | 'ultra';

    // 🎯 v10.0 SINGLE SHOT: Targeting parameters for intelligent single-variant generation
    const targetFactor = body.targetFactor || null; // 'theme' | 'technical' | 'aesthetic' | 'preservation'
    const shouldReinforceIdentity = body.shouldReinforceIdentity || false; // Trigger Identity Pass
    const originalImageUrl = body.originalImageUrl || null; // Original image URL for Identity Pass reference
    const originalImageBase64 = body.originalImageBase64 || null; // 🔐 v12.9.4: Original image base64 for Identity Pass

    // 🔬 QUANTUM SCORING v2.0: Atomic Refinement Loop parameters
    // P0.2: isRefinement is server-side derived — requires a non-empty refinementGoal
    // AND a non-empty historyId (ownership verified below, after auth block).
    // Both must be present: goal-only or historyId-only cannot unlock the refinement path.
    const isRefinement = !!(body.isRefinement === true &&
      body.refinementGoal &&
      typeof body.refinementGoal === 'string' &&
      body.refinementGoal.length > 0 &&
      body.historyId &&
      typeof body.historyId === 'string');
    // P0.4: `let` — these may be OVERRIDDEN by the server-side target revalidation
    // (recomputed from granularDiagnostic) when the client-supplied targets mismatch.
    let refinementGoal = body.refinementGoal || null; // 16 atomic goals: fix_osteological, fix_feature_fidelity, etc.
    let refinementDiagnosis = body.refinementDiagnosis || '';
    let secondaryRefinementGoals = body.secondaryRefinementGoals || null; // v25.1: Multi-criteria top 3
    // P0.4: parent variant identification — REQUIRED for refinement (counter key + score lookup)
    const parentVariantIndex: number | null =
      (typeof body.parentVariantIndex === 'number' && Number.isInteger(body.parentVariantIndex)
        && body.parentVariantIndex >= 0 && body.parentVariantIndex < 32)
        ? body.parentVariantIndex : null;
    // P1-14: user-selected variant count (1-4, default 4)
    const requestedVariants: number = (typeof body.requestedVariants === 'number' && body.requestedVariants >= 1 && body.requestedVariants <= 4)
      ? Math.floor(body.requestedVariants)
      : 4;
    // Retry: start generation from a specific technician slot (0-3) so V2 retry uses V2's technician
    const variantStartIndex: number = (
      typeof body.variantStartIndex === 'number' &&
      Number.isInteger(body.variantStartIndex) &&
      body.variantStartIndex >= 0 &&
      body.variantStartIndex <= 3
    ) ? body.variantStartIndex : 0;
    // Slot Picker: user-selected technician per slot (Faithful mode only, v28.x)
    const TECHNICIAN_TO_BLEND_MAP: Record<string, number> = { sculptor: 0, colorist: 1, optician: 2, restorer: 3, eclairagiste: 4 };
    const technicianSlots: Array<{ slotIndex: number; technician: string }> | null = (() => {
      if (renderMode !== 'faithful' || !Array.isArray(body.technicianSlots)) return null;
      const valid = (body.technicianSlots as Array<unknown>).filter((s): s is { slotIndex: number; technician: string } =>
        typeof s === 'object' && s !== null &&
        typeof (s as Record<string, unknown>).slotIndex === 'number' &&
        (s as { slotIndex: number }).slotIndex >= 0 && (s as { slotIndex: number }).slotIndex <= 3 &&
        typeof (s as Record<string, unknown>).technician === 'string' &&
        ((s as { technician: string }).technician in TECHNICIAN_TO_BLEND_MAP || (s as { technician: string }).technician === 'auto')
      ).slice(0, 4);
      return valid.length > 0 ? valid : null;
    })();
    if (technicianSlots) {
      console.log(`[enhance-image] 🎯 SLOT PICKER: ${technicianSlots.map(s => `V${s.slotIndex + 1}=${s.technician}`).join(', ')}`);
    }
    // Phase B1: feature flags for directive engine shadow mode (independent gates, default false)
    const dynamicDirectiveEnabled = Deno.env.get('ENABLE_DYNAMIC_DIRECTIVE_ENGINE') === 'true';
    const autoTechnicianEnabled = Deno.env.get('ENABLE_AUTO_TECHNICIAN') === 'true';
    const previousVariantScore: number | null = body.previousVariantScore ?? null; // Score of the variant being refined
    const granularDiagnostic = body.granularDiagnostic || null;
    // v16.5: initialWeaknesses REMOVED — 1st generation lets prompting system express freely.
    // Quantum scoring guides REFINEMENT only, not initial generation.

    // 🤖 v14.7 AUTO-PILOT v2: Continuation mode parameters
    const autoPilotContinue = body.autoPilotContinue || false;
    const continuationRecipes = body.continuationRecipes || null;
    const continuationStartFrom = body.continuationStartFrom || 0;
    const continuationVariantsCount = body.continuationVariantsCount || 0;
    // P1-14: charCount × requestedVariants × costPerVariantUnit — model-aware, variant-count-aware
    // Backend is SSOT. Client-provided creditCost is ignored (security: prevents underpayment).
    const charCount = Array.isArray(body.characterIds) ? body.characterIds.length : (body.characterId ? 1 : 1);
    const costPerVariantUnit = bananaModel === 'banana-pro' ? 10 : 5;
    const baseCreditCost = charCount * requestedVariants * costPerVariantUnit;
    const creditCost = baseCreditCost;

    // 🔄 v16.1 SSE RESILIENCE: Resume after mid-stream disconnection
    const resumeFromVariant = typeof body.resumeFromVariant === 'number' ? body.resumeFromVariant : 0;
    if (resumeFromVariant > 0) {
      console.log(`[enhance-image] 🔄 SSE RESUME: Client reconnected, skipping variants 0-${resumeFromVariant - 1}, starting from variant ${resumeFromVariant}`);
    }

    // 🎯 v9.6.3 FIX: Detect original ratio for SCENE EXTENSION comparison
    const detectedOriginalRatio = image ? detectAspectRatio(image) : '1:1';
    // v15.4 2.6: Save user intent BEFORE harmonisation (outpainting paradox fix)
    const userRequestedOriginal = targetAspectRatio === 'original';

    // ═══════════════════════════════════════════════════════════════════════════
    // v13.7 HARMONISATION DU RATIO: Transformer "original" en valeur réelle
    // ═══════════════════════════════════════════════════════════════════════════
    // PROBLÈME: Le mot "original" est interprété différemment par le pilote MC
    // et par le moteur de prompt buildFaithfulPrompt.
    // SOLUTION: Si l'utilisateur demande "original", on remplace par la valeur
    // détectée (ex: '9:16') pour que toutes les comparaisons soient cohérentes.
    // ═══════════════════════════════════════════════════════════════════════════
    if (targetAspectRatio === 'original') {
      targetAspectRatio = detectedOriginalRatio;
    }

    // 🎨 v12.1 MASTER CANVAS: Modifiable working variables
    // These will be swapped if Master Canvas preprocessing is applied
    let workingImage = image;
    let effectiveOriginalRatio = detectedOriginalRatio;

    // Phase 7: Sandbox mode & remote overrides
    const sandboxMode = body.sandboxMode || false;
    const sandboxOverrides = body.sandboxOverrides || {};

    // Phase 7: Load remote overrides from system_overrides table
    let activeOverrides = new Map<string, unknown>();
    try {
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      activeOverrides = await getOverrides(supabaseAdmin, category, subCategory, derivatives[0]);
      if (sandboxMode && Object.keys(sandboxOverrides).length > 0) {
        activeOverrides = mergeOverrides(activeOverrides, sandboxOverrides);
      }
    } catch (overrideErr) {
      console.warn('[enhance-image] Override loading failed (using defaults):', overrideErr);
    }

    // Validation
    if (!image) {
      return new Response(
        JSON.stringify({ error: 'Missing required field: image or imageBase64' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // v15.1 MC1: Validate image size AND dimensions — reject before ANY processing
    const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
    const MAX_IMAGE_DIM = 4096; // px
    const imageSizeBytes = Math.ceil((image?.length || 0) * 3 / 4);
    if (imageSizeBytes > MAX_IMAGE_BYTES) {
      const sizeMB = (imageSizeBytes / 1024 / 1024).toFixed(1);
      console.error(`[Validation] v15.1 MC1: Image too large: ${sizeMB}MB > ${MAX_IMAGE_BYTES / 1024 / 1024}MB`);
      const errorMsg = userLanguage === 'fr'
        ? `Image trop grande pour le traitement haute fidélité (${sizeMB}MB, max ${MAX_IMAGE_BYTES / 1024 / 1024}MB). Veuillez réduire la taille de l'image.`
        : `Image too large for high-fidelity processing (${sizeMB}MB, max ${MAX_IMAGE_BYTES / 1024 / 1024}MB). Please reduce the image size.`;
      return new Response(
        JSON.stringify({ error: errorMsg }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const imageDims = detectImageDimensions(image);
    if (imageDims && (imageDims.width > MAX_IMAGE_DIM || imageDims.height > MAX_IMAGE_DIM)) {
      console.error(`[Validation] v15.1 MC1: Image dimensions ${imageDims.width}x${imageDims.height} exceed ${MAX_IMAGE_DIM}px`);
      const errorMsg = userLanguage === 'fr'
        ? `Image trop grande (${imageDims.width}x${imageDims.height}px, max ${MAX_IMAGE_DIM}px). Veuillez redimensionner l'image.`
        : `Image too large (${imageDims.width}x${imageDims.height}px, max ${MAX_IMAGE_DIM}px). Please resize the image.`;
      return new Response(
        JSON.stringify({ error: errorMsg }),
        { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. SETUP STREAMING HEADERS (CRITICAL FOR SSE)
    const streamHeaders = {
      ...corsHeaders,
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    };

    // Initialize Supabase (for storage upload)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // ========================================
    // 🎨 AUTH: Extract user ID early for credit deduction
    // ========================================
    let shouldApplyWatermark = true;
    // Freemium blur is admin-toggleable separately from the watermark
    // (freemium_blur_enabled vs freemium_watermark_enabled). Both default ON.
    let shouldApplyBlur = true;
    // Tier fact (freemium vs paid/admin) — independent of the two admin toggles.
    let isFreemiumUser = true;
    let authenticatedUserId: string | null = null;
    let isAdmin = false;
    // P1-7: hoisted so rate limiter can apply tier-based limits
    let subscriptionStatus = 'freemium';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const { data: { user } } = await supabase.auth.getUser(token);

        if (user) {
          authenticatedUserId = user.id;
          const { data: profile } = await supabase
            .from('profiles')
            .select('subscription_status, is_blocked')
            .eq('id', user.id)
            .single();

          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .eq('role', 'admin')
            .maybeSingle();

          isAdmin = !!roleData;
          subscriptionStatus = (profile?.subscription_status || 'freemium').toLowerCase().trim();
          // P1-12: block enforcement
          if (profile?.is_blocked && !isAdmin) {
            console.warn(`[Auth] 🚫 Blocked user: ${user.id}`);
            return new Response(JSON.stringify({ error: 'Account suspended. Contact support@glowrate.io.' }), {
              status: 403,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }
          // v10: trialing = paid tier (no watermark, but Nano-only until J+8 payment)
          const PAID_SUBSCRIPTIONS = ['trialing', 'essential', 'pro', 'elite', 'basic', 'standard', 'ultra'];
          const isPaidSubscription = PAID_SUBSCRIPTIONS.includes(subscriptionStatus);
          isFreemiumUser = !(isAdmin || isPaidSubscription);
          shouldApplyWatermark = isFreemiumUser;
          shouldApplyBlur = isFreemiumUser;

          console.log(`[Auth] user=${user.id}, admin=${isAdmin}, sub="${subscriptionStatus}", watermark=${shouldApplyWatermark}`);
          // ── [RuntimeDiag] BLOCK 1 — ACCESS_GATE ──────────────────────────────────
          const _rtdUserId = user.id.substring(0, 6);
          console.log(`[RuntimeDiag] ACCESS_GATE: authenticated=true, user=${_rtdUserId}..., isAdmin=${isAdmin}, subscriptionStatus="${subscriptionStatus ?? 'null'}", isPaidSubscription=${isPaidSubscription}, shouldApplyWatermark=${shouldApplyWatermark}, roleFound=${!!roleData}`);
          // ─────────────────────────────────────────────────────────────────────────
        }
      } catch (err: unknown) {
        console.warn('[Auth] ⚠️ User check failed, applying watermark');
      }
    }

    // Sprint 2B: Admin-configurable freemium protection toggles — watermark and
    // blur are INDEPENDENT flags. Only runs for the freemium path (both already
    // false for paid/admin, and neither flag can ever enable them for paid/admin).
    // Fail-safe: each protection stays ON on any error, missing row, or expired override.
    if (isFreemiumUser) {
      try {
        const { data: flagRows } = await supabase
          .from('admin_feature_flags')
          .select('key, value, expires_at')
          .in('key', ['freemium_watermark_enabled', 'freemium_blur_enabled']);

        for (const flagRow of flagRows ?? []) {
          const isExpired =
            flagRow.expires_at &&
            new Date(flagRow.expires_at).getTime() < Date.now();

          if (!isExpired && flagRow.value === false) {
            if (flagRow.key === 'freemium_watermark_enabled') {
              shouldApplyWatermark = false;
              console.log('[WatermarkConfig] Admin override: freemium watermark disabled');
            } else if (flagRow.key === 'freemium_blur_enabled') {
              shouldApplyBlur = false;
              console.log('[WatermarkConfig] Admin override: freemium blur disabled');
            }
          }
        }
      } catch {
        console.warn('[WatermarkConfig] Config read failed; watermark + blur remain ON');
      }
    }

    // =========================================================
    // 🔒 P0-8 TRIALING NANO LOCK — trial users get Nano only until J+8
    // Prevents FLUX abuse during 7-day trial (has_successful_charge = false)
    // =========================================================
    if (subscriptionStatus === 'trialing' && !isAdmin) {
      if (bananaModel === 'banana-pro') {
        bananaModel = 'banana';
        console.log(`[TrialLock] 🔒 FLUX → Nano (trialing user — no charge confirmed yet)`);
      }
    }

    // =========================================================
    // 🔒 NB2 PRO GATE — Nano Banana 2 (banana-pro) requires Pro+ tier
    // Backend-enforced: payload editing cannot bypass (the frontend lock in
    // BananaModelSelector is UX only). Tier ladder per TIERED_LIMITS below:
    // essential/basic < pro/standard < elite/ultra. Trialing already
    // downgraded above (pre-existing TrialLock), so it never reaches here
    // with banana-pro. Anonymous/freemium → rejected.
    // =========================================================
    const NB2_ALLOWED_TIERS = ['pro', 'standard', 'elite', 'ultra'];
    if (bananaModel === 'banana-pro' && !isAdmin && !NB2_ALLOWED_TIERS.includes(subscriptionStatus)) {
      console.warn(`[NB2Gate] 🚫 banana-pro requested by tier="${subscriptionStatus}" — rejected (Pro+ required)`);
      return new Response(
        JSON.stringify({ ok: false, code: 'NB2_REQUIRES_PRO', message: 'Nano Banana 2 requires a Pro subscription or higher.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // =========================================================
    // 🚦 P1-7 TIERED RATE LIMITING — per-plan limits
    // freemium: 3/min | essential: 10/min | pro: 20/min | elite: unlimited (60)
    // =========================================================
    if (authenticatedUserId && !isAdmin) {
      const TIERED_LIMITS: Record<string, number> = {
        freemium: 3,
        trialing: 10,
        essential: 10, basic: 10,
        pro: 20, standard: 20,
        elite: 60, ultra: 60,
      };
      const maxRequests = TIERED_LIMITS[subscriptionStatus] ?? 3;
      const tierRateLimit = { ...DEFAULT_RATE_LIMIT, maxRequests };
      const rateLimitResult = await checkRateLimit(supabase, authenticatedUserId, tierRateLimit);
      if (!rateLimitResult.isAllowed) {
        console.warn(`[RateLimit] 🚫 User ${authenticatedUserId.substring(0, 8)}... tier="${subscriptionStatus}" blocked (${rateLimitResult.remaining}/${maxRequests} remaining, reset in ${rateLimitResult.resetInSeconds}s)`);
        return createRateLimitResponse(rateLimitResult.remaining, rateLimitResult.resetInSeconds, corsHeaders);
      }
    }

    // Plan A (2026-06-12) DELIVERY GATE: server-side parent final score.
    // Primary source: history.quantum_scores.variants[].final_score (server truth, set below).
    // Fallback: client previousVariantScore. null = gate disabled for this request.
    let refineParentFinalScore: number | null = null;

    // =========================================================
    // 🛡 P0.2: isRefinement OWNERSHIP CHECK — verify historyId belongs to user
    // Prevents `isRefinement: true` bypass by forging another user's historyId
    // Must run BEFORE daily budget guard and credit deduction
    // =========================================================
    // historyId is guaranteed non-null here (included in isRefinement derivation above)
    if (isRefinement && authenticatedUserId) {
      // P0.4: also fetch quantum_scores to validate the parent variant server-side
      const { data: histRow } = await supabase
        .from('history')
        .select('id, quantum_scores')
        .eq('id', historyId)
        .eq('user_id', authenticatedUserId)
        .maybeSingle();
      if (!histRow) {
        console.warn(`[P0.2] 🚨 isRefinement=true but historyId "${historyId}" not owned by user ${authenticatedUserId.substring(0, 8)}...`);
        return new Response(
          JSON.stringify({ error: 'Invalid refinement request', code: 'INVALID_REFINEMENT' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // =========================================================
      // 🔒 P0.4 — SERVER-SIDE REFINE VALIDATION (target + parent scores)
      // Never trust client refinementGoal blindly; never refine from
      // estimated scores; never refine an unidentified variant.
      // =========================================================
      const refineError = (status: number, code: string, message: string) => {
        console.warn(`[P0.4] 🚨 Refine rejected: ${code} — ${message}`);
        return new Response(
          JSON.stringify({ ok: false, code, message }),
          { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      };

      // 1. Parent variant must be identified
      if (parentVariantIndex === null) {
        return refineError(400, 'REFINE_PARENT_VARIANT_MISSING',
          'Refinement requires parentVariantIndex to identify the variant being refined.');
      }

      // 2. Parent sub_scores must be present (full granularDiagnostic)
      const gd = granularDiagnostic as Record<string, { score?: number; subScores?: Record<string, number> }> | null;
      const gdSubCount = gd
        ? (['identity', 'theme', 'aesthetics', 'technical'] as const)
            .reduce((n, cat) => n + Object.keys(gd[cat]?.subScores ?? {}).length, 0)
        : 0;
      if (!gd || gdSubCount < 8) {
        return refineError(400, 'REFINE_PARENT_SUBSCORES_MISSING',
          'Refinement requires the parent variant quantum sub_scores (granularDiagnostic).');
      }

      // 3. Block refine on estimated/degraded parent scores (server-side truth:
      //    history.quantum_scores.variants[].isQuantum written at variant scoring time).
      //    Caveat: a refinement run may overwrite quantum_scores — if the parent
      //    index is absent from the stored set, log and continue (granularDiagnostic
      //    completeness was already enforced above).
      const storedVariants = (histRow as { quantum_scores?: { variants?: Array<{ index?: number; isQuantum?: boolean }> } })
        ?.quantum_scores?.variants;
      const storedParent = Array.isArray(storedVariants)
        ? storedVariants.find(v => v?.index === parentVariantIndex)
        : undefined;
      if (storedParent && storedParent.isQuantum === false) {
        return refineError(409, 'REFINE_PARENT_SCORE_ESTIMATED',
          'This variant was scored in degraded mode — precision refinement is unavailable for it.');
      }
      if (!storedParent) {
        console.warn(`[P0.4] ⚠️ Parent variant ${parentVariantIndex} not found in stored quantum_scores (may have been overwritten by a previous refinement write) — relying on granularDiagnostic validation`);
      }

      // Plan A DELIVERY GATE: capture the parent final score for the post-scoring comparison.
      // Server copy wins; client previousVariantScore is the fallback (granularDiagnostic
      // completeness was already enforced above, and isQuantum===false was rejected).
      const storedParentFinal = (storedParent as { final_score?: number } | undefined)?.final_score;
      if (typeof storedParentFinal === 'number') {
        refineParentFinalScore = storedParentFinal;
      } else if (typeof previousVariantScore === 'number') {
        refineParentFinalScore = previousVariantScore;
        console.warn(`[RefineGate] ⚠️ Parent final score from client previousVariantScore=${previousVariantScore} (server copy unavailable)`);
      } else {
        console.warn(`[RefineGate] ⚠️ No parent final score available (server + client both missing) — delivery gate disabled for this request`);
      }

      // 4. Recompute the 3 weakest sub-criteria server-side from granularDiagnostic.
      //    Mirrors calculateRefinementGoal (src/lib/enhancementScoring.ts:156-166):
      //    ascending sort, weakest = primary, next two = secondaries.
      //    Creative tolerance rule mirrored: skip skin_tone/skin_texture in creative
      //    mode unless score < 4.0 (V18 renderMode-aware behavior).
      const candidates: Array<{ goal: string; score: number }> = [];
      const excludedTargets: Array<{ goal: string; score: number }> = [];
      for (const [goal, m] of Object.entries(REFINE_GOAL_SUBKEY_MAP)) {
        const score = gd[m.cat]?.subScores?.[m.sub];
        if (typeof score !== 'number') continue;
        if (renderMode === 'creative'
            && (m.sub === 'skin_tone' || m.sub === 'skin_texture')
            && score >= 4.0) continue;
        // Plan B: skip non-actionable targets in faithful mode (see NON_ACTIONABLE_FAITHFUL_GOALS)
        if (renderMode === 'faithful' && NON_ACTIONABLE_FAITHFUL_GOALS.has(goal)) {
          excludedTargets.push({ goal, score });
          continue;
        }
        candidates.push({ goal, score });
      }
      if (excludedTargets.length > 0) {
        console.log(`[P0.4 PlanB] 🚫 Non-actionable targets excluded (faithful): ${excludedTargets.map(e => `${e.goal}=${e.score.toFixed(1)}`).join(', ')}`);
      }
      if (candidates.length < 3) {
        return refineError(400, 'REFINE_PARENT_SUBSCORES_MISSING',
          'Not enough scored sub-criteria to compute refinement targets.');
      }
      candidates.sort((a, b) => a.score - b.score);
      const serverPrimary = candidates[0];
      const serverSecondaries = candidates.slice(1, 3);

      // 5. Validate / override client-supplied targets.
      //    Unknown goal key = invalid payload → reject.
      //    Known-but-different = safe mismatch (tie ordering, FE drift) → prefer server.
      if (!refinementGoal || !REFINE_GOAL_SUBKEY_MAP[refinementGoal]) {
        return refineError(400, 'REFINE_INVALID_TARGET',
          `Unknown refinement target "${refinementGoal ?? 'null'}".`);
      }
      const clientSecondaryGoals: string[] = Array.isArray(secondaryRefinementGoals)
        ? (secondaryRefinementGoals as Array<{ goal?: string }>).map(sg => sg?.goal ?? '').filter(Boolean)
        : [];
      const serverSet = new Set([serverPrimary.goal, ...serverSecondaries.map(s => s.goal)]);
      const clientSet = new Set([refinementGoal, ...clientSecondaryGoals]);
      const setsMatch = serverSet.size === clientSet.size && [...serverSet].every(g => clientSet.has(g));
      if (refinementGoal !== serverPrimary.goal || !setsMatch) {
        console.warn(`[P0.4] ⚠️ Client targets [${[...clientSet].join(', ')}] ≠ server-computed [${[...serverSet].join(', ')}] — overriding with server targets`);
        refinementGoal = serverPrimary.goal;
        refinementDiagnosis = `Server-validated target: ${serverPrimary.goal} (score ${serverPrimary.score.toFixed(1)})`;
        secondaryRefinementGoals = serverSecondaries.map(s => ({
          goal: s.goal,
          score: s.score,
          diagnosis: `Server-validated secondary target: ${s.goal} (score ${s.score.toFixed(1)})`,
        }));
      }
      console.log(`[P0.4] ✅ Refine targets validated: ${refinementGoal} + [${(secondaryRefinementGoals as Array<{goal: string}> | null)?.map(s => s.goal).join(', ') ?? ''}] (variant ${parentVariantIndex})`);
    }

    // =========================================================
    // 🛡 P0-6: DAILY BUDGET GUARD — check BEFORE credit deduction
    // Flag max_daily_spend_eur in system_flags (default: 30)
    // Protects against viral spikes before Replicate alert fires
    // =========================================================
    if (authenticatedUserId && !isRefinement) {
      const adminBudget = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      const [{ data: flagRow }, { data: counterRow }] = await Promise.all([
        adminBudget.from('system_flags').select('value').eq('key', 'max_daily_spend_eur').single(),
        adminBudget.from('daily_usage_counters').select('total_cost_eur').eq('date', new Date().toISOString().slice(0, 10)).maybeSingle(),
      ]);
      const maxDailySpend = parseFloat((flagRow as { value: string } | null)?.value ?? '30');
      const todaySpend    = parseFloat((counterRow as { total_cost_eur: string } | null)?.total_cost_eur ?? '0');
      if (todaySpend >= maxDailySpend) {
        console.warn(`[DailyBudget] 🚨 Limit reached: €${todaySpend.toFixed(2)} >= €${maxDailySpend} — blocking request`);
        return new Response(
          JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.', code: 'DAILY_LIMIT_REACHED' }),
          { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
      }
    }

    // =========================================================
    // 💳 v14.7 ATOMIC CREDIT DEDUCTION — debit before any work
    // 20 credits for 4 variants (5 per variant)
    // Admins bypass automatically via SQL function
    // =========================================================
    let operationId: string | null = null;
    // P0.4: refine billing state — refineCreditCostCharged is the amount actually
    // deducted for a refinement (used by the refund paths; null = nothing deducted)
    let refineCreditCostCharged: number | null = null;
    if (authenticatedUserId && isRefinement) {
      // =========================================================
      // 🔒 P0.4 — REFINEMENT COUNTER + PROGRESSIVE BILLING
      // Order: consume counter atomically FIRST (returns the 1-based refine
      // number → race-free price), THEN deduct credits; if deduction fails,
      // release the counter (no charge, no count). Max 4 enforced in SQL.
      // Pricing: base × 2^(n-1) — Nano 5/10/20/40, banana-pro 10/20/40/80.
      // =========================================================
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      const { data: rcData, error: rcErr } = await supabaseAdmin.rpc('consume_refinement_atomic', {
        p_user_id: authenticatedUserId,
        p_history_id: historyId,
        p_variant_index: parentVariantIndex,
        p_max_count: MAX_REFINEMENTS_PER_VARIANT,
      });
      const rcRow = rcData?.[0] || rcData;
      if (rcErr || !rcRow) {
        console.error(`[P0.4] ❌ Refinement counter RPC failed: ${rcErr?.message ?? 'no row returned'}`);
        return new Response(
          JSON.stringify({ ok: false, code: 'REFINE_COUNTER_ERROR', message: 'Refinement could not be processed. Please try again.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (!rcRow.success) {
        const isLimit = rcRow.error_code === 'LIMIT_REACHED';
        return new Response(
          JSON.stringify({
            ok: false,
            code: isLimit ? 'REFINE_LIMIT_REACHED' : 'REFINE_COUNTER_ERROR',
            message: isLimit
              ? `Refinement limit reached for this variant (${MAX_REFINEMENTS_PER_VARIANT} max).`
              : 'Refinement could not be processed. Please try again.',
          }),
          { status: isLimit ? 403 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const refineNumber = rcRow.new_count as number; // 1..4
      const refineBase = bananaModel === 'banana-pro' ? 10 : 5;
      const refineCost = refineBase * Math.pow(2, refineNumber - 1);
      operationId = `refine-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data: refDeduct } = await supabaseAdmin.rpc('deduct_credits_atomic', {
        p_user_id: authenticatedUserId,
        p_amount: refineCost,
        p_operation_id: operationId,
      });
      const refRow = refDeduct?.[0] || refDeduct;
      if (refRow && !refRow.success) {
        // Rollback the consumed counter slot — no charge, no count
        try {
          await supabaseAdmin.rpc('release_refinement_atomic', {
            p_user_id: authenticatedUserId,
            p_history_id: historyId,
            p_variant_index: parentVariantIndex,
          });
        } catch (relErr) {
          console.error('[P0.4] ❌ Counter release failed after deduction failure:', relErr);
          captureException(relErr);
        }
        console.warn(`[P0.4] ❌ Refine deduction failed: ${refRow.error_code} (balance: ${refRow.new_balance})`);
        return new Response(
          JSON.stringify({
            ok: false,
            code: 'REFINE_INSUFFICIENT_CREDITS',
            message: `Crédits insuffisants: ${refineCost} requis pour cet affinage (n°${refineNumber}).`,
            required: refineCost,
            balance: refRow.new_balance,
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      refineCreditCostCharged = refineCost;
      console.log(`[P0.4] ✅ Refine #${refineNumber}/${MAX_REFINEMENTS_PER_VARIANT} on variant ${parentVariantIndex} — ${refineCost} credits deducted (model: ${bananaModel}, op: ${operationId}, balance: ${refRow?.new_balance})`);
      // P0-6: daily spend counter (same policy as normal generation)
      const refCostEur = (refineCost * 0.008).toFixed(4);
      supabaseAdmin.rpc('increment_daily_usage', { p_cost_eur: parseFloat(refCostEur) })
        .then(() => {}).catch((e) => console.warn('[DailyBudget] Counter update failed (non-critical):', e));
    }
    if (authenticatedUserId && !isRefinement) {
      operationId = `enhance-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const supabaseAdmin = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      const { data: deductResult, error: deductError } = await supabaseAdmin.rpc('deduct_credits_atomic', {
        p_user_id: authenticatedUserId,
        p_amount: creditCost,
        p_operation_id: operationId,
      });
      if (deductError) {
        console.error(`[Credits] ❌ deduct_credits_atomic RPC error`, {
          operationId,
          userId: authenticatedUserId,
          creditCost,
          message: deductError.message,
        });
        return new Response(
          JSON.stringify({
            error: 'Credit deduction failed. Please try again.',
            code: 'CREDIT_DEDUCTION_FAILED',
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const row = deductResult?.[0] || deductResult;
      if (!row) {
        console.error(`[Credits] ❌ deduct_credits_atomic returned no result`, {
          operationId,
          userId: authenticatedUserId,
          creditCost,
        });
        return new Response(
          JSON.stringify({
            error: 'Credit deduction failed. Please try again.',
            code: 'CREDIT_DEDUCTION_EMPTY_RESULT',
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (!row.success) {
        console.warn(`[Credits] ❌ Deduction failed: ${row.error_code} (balance: ${row.new_balance})`);
        return new Response(
          JSON.stringify({
            error: row.error_code === 'INSUFFICIENT_CREDITS'
              ? `Crédits insuffisants: ${creditCost} requis.`
              : 'Credit deduction failed',
            code: 'PAYMENT_REQUIRED',
            required: creditCost,
            balance: row.new_balance,
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      console.log(`[Credits] ✅ Deducted ${creditCost} credits (op: ${operationId}, new balance: ${row?.new_balance})`);
      // P0-6: increment daily spend counter (fire-and-forget — non-blocking)
      const costEur = (creditCost * 0.008).toFixed(4);
      supabaseAdmin.rpc('increment_daily_usage', { p_cost_eur: parseFloat(costEur) }).then(({ data }) => {
        console.log(`[DailyBudget] 📊 Today: €${(data as Array<{today_total_eur: number}>)?.[0]?.today_total_eur?.toFixed(2) ?? costEur}`);
      }).catch((e) => console.warn('[DailyBudget] Counter update failed (non-critical):', e));
      // RGPD: update last_active_at for inactivity-based purge (fire-and-forget)
      supabaseAdmin.from('profiles').update({ last_active_at: new Date().toISOString() })
        .eq('id', authenticatedUserId)
        .then(() => {}).catch(() => {});
    }

    console.log(`[enhance-image] 📐 Ratio: target="${targetAspectRatio}", original="${detectedOriginalRatio}", renderMode="${renderMode}"`);

    // =========================================================
    // v14.5 D.6: Load locked weights from enhancement_series (cross-series persistence)
    // =========================================================
    let seriesLockedWeights: Record<string, number> | null = null;
    if (authenticatedUserId && analysisData?.perceptual_hash) {
      try {
        const supabaseAdmin = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
        );
        const { data: series } = await supabaseAdmin
          .from('enhancement_series')
          .select('locked_weights, locked_render_mode, locked_intensity_mode')
          .eq('user_id', authenticatedUserId)
          .eq('original_perceptual_hash', analysisData.perceptual_hash)
          .order('updated_at', { ascending: false })
          .limit(1)
          .single();

        if (series?.locked_weights) {
          seriesLockedWeights = series.locked_weights as Record<string, number>;
          console.log(`[enhance-image] 🔐 D.6: Loaded locked weights from series:`, seriesLockedWeights);
        }
      } catch {
        // No series found — normal for first enhancement
      }
    }

    // =========================================================
    // 🔐 A2 + C2 LOT 1: Character Lock — Multi-character via SSOT engine
    // =========================================================
    // Resolution order (SSOT _shared/characterLockEngine.ts):
    //   1. body.characterId → loadCharacter(supabase, user, characterId)
    //   2. else default character (is_default = true) for the user
    //   3. else legacy fallback to user_identity_profile (pre-C1 migration users)
    // AXE 5 alignment: confidence threshold > 0.3 enforced (matches analyze-image).
    // AXE 10/12: referencePhotoUrl exposed for B.2 generation + synergy 3 sources.
    let characterLockProfile: {
      detected_skin_tone?: string;
      detected_gender?: string;
      detected_age_group?: string;
      confidence_score?: number;
      total_photos_analyzed?: number;
      referencePhotoUrl?: string | null;
      // V32.8 Persona Sovereignty — JSONB profile + style matrix per-character
      markers_jsonb?: Record<string, unknown> | null;
      style_matrix?: Record<string, unknown> | null;
      characterName?: string | null;
    } | null = null;
    let characterLockActive = false;
    let activeCharacterId: string | null = null;
    // v35.5: multi-character support. characterIds[] takes priority; backward compat with scalar characterId.
    const bodyCharacterIdsRaw = (body as { characterIds?: string[] }).characterIds;
    const bodyCharacterId: string | undefined = (body as { characterId?: string }).characterId
      ?? (Array.isArray(bodyCharacterIdsRaw) && bodyCharacterIdsRaw.length > 0 ? bodyCharacterIdsRaw[0] : undefined);
    // Backend hard cap: max 3 characters, primary = [0]
    const allCharacterIds: string[] = Array.isArray(bodyCharacterIdsRaw) && bodyCharacterIdsRaw.length > 0
      ? bodyCharacterIdsRaw.slice(0, 3)
      : bodyCharacterId ? [bodyCharacterId] : [];
    const secondaryCharacterIds: string[] = allCharacterIds.slice(1);
    // v35.9: Secondary character profiles — full biometric data (markers_jsonb + reference_photos)
    const secondaryCharacterProfiles: Array<{
      id: string; name: string | null;
      detected_skin_tone: string | null; detected_gender: string | null;
      detected_age_group: string | null; reference_photo_url: string | null;
      markers_jsonb: Record<string, unknown> | null;
      reference_photos: Array<{ storage_path: string; quality_score?: number }> | null;
    }> = [];
    // V35.2 — Aesthetic style data decoupled from biometric confidence gate.
    let primaryCharacterStyleMatrix: Record<string, unknown> | null = null;
    let primaryCharacterName: string | null = null;
    // Backward compat aliases (used in existing code below)
    let activeCharacterStyleMatrix: Record<string, unknown> | null = null;
    let activeCharacterNameForStyle: string | null = null;

    // V32.10 — sourceMode strict gating (Plan A v3 Découverte forensique #1 fix)
    // Character features (CHARACTER LOCK + PERSONA IDENTITY + PERSONA STYLE MATRIX) load
    // ONLY when sourceMode === 'character'. Prevents leak in Image / Character Training modes.
    const rawSourceModeForGate = (body as { sourceMode?: string }).sourceMode;
    const resolvedSourceMode = normalizeSourceMode(rawSourceModeForGate);
    const characterFeaturesEnabled = shouldInjectCharacterFeatures(resolvedSourceMode);

    if (authenticatedUserId && characterFeaturesEnabled) {
      try {
        const supabaseAdmin = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
        );
        const { loadCharacter, CONFIDENCE_ACTIVATION_THRESHOLD } = await import('../_shared/characterLockEngine.ts');
        const characterRow = await loadCharacter(supabaseAdmin, authenticatedUserId, bodyCharacterId);

        if (characterRow) {
          activeCharacterId = characterRow.id;
          // V35.2: style_matrix loaded for all characters regardless of confidence threshold.
          // biometricLockActive (below) still requires confidence > 0.3 for identity locks.
          if (bodyCharacterId && characterRow.style_matrix) {
            primaryCharacterStyleMatrix = characterRow.style_matrix;
            primaryCharacterName = characterRow.name ?? null;
            activeCharacterStyleMatrix = primaryCharacterStyleMatrix;  // compat alias
            activeCharacterNameForStyle = primaryCharacterName;        // compat alias
            console.log(`[enhance-image] 🎨 V35.2 Style matrix loaded for "${characterRow.name}" (characterId supplied)`);
          } else if (!bodyCharacterId) {
            console.log(`[enhance-image] 🎨 V35.2 STYLE_MATRIX skip — no characterId in request body`);
          }
          // AXE 5 P0.1: same threshold as analyze-image to avoid toxic constraints on early uploads.
          if (
            characterRow.character_lock_enabled === true &&
            characterRow.gdpr_consent_given === true &&
            characterRow.confidence_score > CONFIDENCE_ACTIVATION_THRESHOLD
          ) {
            characterLockActive = true;
            characterLockProfile = {
              detected_skin_tone: characterRow.detected_skin_tone ?? undefined,
              detected_gender: characterRow.detected_gender ?? undefined,
              detected_age_group: characterRow.detected_age_group ?? undefined,
              confidence_score: characterRow.confidence_score,
              total_photos_analyzed: characterRow.total_photos_analyzed,
              referencePhotoUrl: characterRow.reference_photo_url ?? null,
              // V32.8 Persona Sovereignty — JSONB profile + style matrix
              markers_jsonb: characterRow.markers_jsonb ?? null,
              style_matrix: characterRow.style_matrix ?? null,
              characterName: characterRow.name,
            };
            console.log(`[enhance-image] 🔐 A2 Character Lock ACTIVE for "${characterRow.name}": skin=${characterRow.detected_skin_tone}, gender=${characterRow.detected_gender}, age=${characterRow.detected_age_group}, confidence=${(characterRow.confidence_score ?? 0).toFixed(2)} (${characterRow.total_photos_analyzed} photos), refPhoto=${characterRow.reference_photo_url ? 'yes' : 'no'}`);
          }
        } else {
          // Legacy fallback (pre-C1 migration).
          const { data: clProfile } = await supabaseAdmin
            .from('user_identity_profile')
            .select('character_lock_enabled, gdpr_consent_given, detected_skin_tone, detected_gender, detected_age_group, confidence_score, total_photos_analyzed')
            .eq('user_id', authenticatedUserId)
            .single();

          // AXE 5 P0.1: enforce same > 0.3 threshold even on legacy path.
          if (clProfile?.character_lock_enabled && clProfile?.gdpr_consent_given && clProfile.confidence_score > 0.3) {
            characterLockActive = true;
            characterLockProfile = {
              detected_skin_tone: clProfile.detected_skin_tone,
              detected_gender: clProfile.detected_gender,
              detected_age_group: clProfile.detected_age_group,
              confidence_score: clProfile.confidence_score,
              total_photos_analyzed: clProfile.total_photos_analyzed,
              referencePhotoUrl: null,
            };
            console.log(`[enhance-image] 🔐 A2 Character Lock ACTIVE (legacy): confidence=${(clProfile.confidence_score ?? 0).toFixed(2)}`);
          }
        }
      } catch {
        // No profile found — Character Lock inactive
      }

      // v35.5: Batch load secondary characters (Promise.allSettled — partial failures don't block primary)
      if (secondaryCharacterIds.length > 0) {
        try {
          const { loadCharacter: loadCharacterSecondary } = await import('../_shared/characterLockEngine.ts');
          const supabaseAdminForSecondary = createClient(
            Deno.env.get('SUPABASE_URL')!,
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
          );
          const secondaryResults = await Promise.allSettled(
            secondaryCharacterIds.map(id => loadCharacterSecondary(supabaseAdminForSecondary, authenticatedUserId, id))
          );
          for (let si = 0; si < secondaryResults.length; si++) {
            const r = secondaryResults[si];
            if (r.status === 'fulfilled' && r.value) {
              const sc = r.value;
              if (sc.character_lock_enabled && sc.gdpr_consent_given) {
                secondaryCharacterProfiles.push({
                  id: sc.id, name: sc.name ?? null,
                  detected_skin_tone: sc.detected_skin_tone ?? null,
                  detected_gender: sc.detected_gender ?? null,
                  detected_age_group: sc.detected_age_group ?? null,
                  reference_photo_url: sc.reference_photo_url ?? null,
                  markers_jsonb: (sc.markers_jsonb as Record<string, unknown> | null) ?? null,
                  reference_photos: (sc.reference_photos as Array<{storage_path: string; quality_score?: number}> | null) ?? null,
                });
              }
            } else if (r.status === 'rejected') {
              console.warn(`[enhance-image] ⚠️ v35.5 Secondary character ${secondaryCharacterIds[si]} load failed (ignored)`);
            }
          }
          console.log(`[enhance-image] 👥 v35.5 Secondary characters: ${secondaryCharacterProfiles.length}/${secondaryCharacterIds.length} loaded`);
        } catch {
          // Secondary character loading failure is non-fatal
        }
      }
    }

    // =========================================================
    // 🧬 v16.2 BIOMETRIC SCOPE CONTROLLER — Centralized category gating
    // RULE: Biometric data (skin, gender, age, face locks) ONLY for human categories.
    // Non-human categories get null → zero contamination enters engines.
    // =========================================================
    const catLowerScope = (category || '').toLowerCase();
    const isHumanCategoryScope = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
      .some(h => catLowerScope.includes(h));

    const humanContext = isHumanCategoryScope ? {
      characterLockActive,
      characterLockProfile,
    } : {
      characterLockActive: false,
      characterLockProfile: null,
    };
    // V35.2 — Semantic gate aliases for clarity in variant loop below.
    // biometricLockActive: identity locks (skin tone/gender/age) — requires confidence > 0.3.
    // personaStyleActive: aesthetic style injection — requires only style_matrix to be present.
    const biometricLockActive = humanContext.characterLockActive;

    // v35.9: Build rich biometric description from markers_jsonb for composition prompt
    const buildSecondaryBiometricDescription = (
      markers: Record<string, unknown> | null,
      fallback: { gender?: string | null; age?: string | null; skin?: string | null }
    ): string => {
      const lines: string[] = [];
      if (fallback.gender) lines.push(fallback.gender);
      if (fallback.age) lines.push(fallback.age);
      if (!markers) {
        if (fallback.skin) lines.push(`skin: ${fallback.skin}`);
        return lines.join(', ');
      }
      const ph = markers.phenotypic as Record<string, unknown> | undefined;
      const ce = markers.cephalometric as Record<string, unknown> | undefined;
      const skin = ph?.skin as Record<string, unknown> | undefined;
      const eyes = ph?.eyes as Record<string, unknown> | undefined;
      const nose = ph?.nose as Record<string, unknown> | undefined;
      const lips = ph?.lips as Record<string, unknown> | undefined;
      const hair = ph?.hair as Record<string, unknown> | undefined;
      if (ph?.face_shape) lines.push(`face shape: ${ph.face_shape}`);
      if (eyes?.shape) lines.push(`eyes: ${eyes.shape}${eyes?.color_hex ? ` (${eyes.color_hex})` : ''}`);
      if (nose?.shape) lines.push(`nose: ${nose.shape}`);
      if (lips?.fullness) lines.push(`lips: ${lips.fullness}${lips?.shape ? ` ${lips.shape}` : ''}`);
      if (ph?.jawline) lines.push(`jawline: ${ph.jawline}`);
      if (ph?.cheekbones) lines.push(`cheekbones: ${ph.cheekbones}`);
      if (skin?.fitzpatrick) lines.push(`Fitzpatrick ${skin.fitzpatrick}${skin?.undertone ? `, ${skin.undertone} undertone` : ''}`);
      else if (fallback.skin) lines.push(`skin: ${fallback.skin}`);
      if (hair?.walker_class || hair?.color_hex) lines.push(`hair: ${[hair?.walker_class, hair?.color_hex].filter(Boolean).join(' ')}`);
      if (ce?.ipd_relative) lines.push(`IPD: ${ce.ipd_relative}`);
      if (ce?.bigonial_relative) lines.push(`jaw width: ${ce.bigonial_relative}`);
      if (ce?.canthal_tilt) lines.push(`canthal tilt: ${ce.canthal_tilt}`);
      return lines.join('. ');
    };

    // v35.6 Plan A' — GROUP COMPOSITION MODE: active when 2+ characters selected + creative mode
    const isMultiCharacterCompositionMode = secondaryCharacterProfiles.length > 0 && renderMode === 'creative';

    // v35.9: pre-fetch secondary reference photos — primary + optional 2nd from reference_photos[]
    type SecondaryRef = { base64: string; base64Alt?: string; profile: typeof secondaryCharacterProfiles[0] };
    const secondaryReferenceImages: SecondaryRef[] = [];

    const fetchPhotoAsDataUri = async (url: string): Promise<string | null> => {
      try {
        const resp = await fetch(url);
        const ct = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
        const buf = await resp.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let b = 0; b < bytes.byteLength; b++) bin += String.fromCharCode(bytes[b]);
        return `data:${ct};base64,${btoa(bin)}`;
      } catch { return null; }
    };

    if (isMultiCharacterCompositionMode) {
      for (const sc of secondaryCharacterProfiles) {
        if (!sc.reference_photo_url) continue;
        const primaryB64 = await fetchPhotoAsDataUri(sc.reference_photo_url);
        if (!primaryB64) {
          console.warn(`[enhance-image] ⚠️ v35.9 Primary ref fetch failed for ${sc.id}`);
          continue;
        }
        console.log(`[enhance-image] 📸 v35.9 Primary ref fetched: ${sc.name ?? sc.id}`);

        // Try to get a 2nd reference photo from reference_photos[] (different angle → better identity anchoring)
        let altB64: string | undefined;
        if (sc.reference_photos && sc.reference_photos.length > 0) {
          const sorted = [...sc.reference_photos].sort((a, b) => (b.quality_score ?? 0) - (a.quality_score ?? 0));
          for (const rp of sorted.slice(0, 3)) {
            try {
              const { data: signed } = await supabaseAdmin.storage.from('character-photos').createSignedUrl(rp.storage_path, 3600);
              if (signed?.signedUrl) {
                const b64 = await fetchPhotoAsDataUri(signed.signedUrl);
                if (b64) { altB64 = b64; break; }
              }
            } catch { /* non-fatal */ }
          }
          if (altB64) console.log(`[enhance-image] 📸 v35.9 Alt ref fetched for ${sc.name ?? sc.id}`);
        }

        secondaryReferenceImages.push({ base64: primaryB64, base64Alt: altB64, profile: sc });
      }
    }
    // Backward compat: keep scalar alias for aiClient option (used only in single-pass fallback below)
    const secondaryReferenceBase64 = secondaryReferenceImages[0]?.base64;

    // P0.7: structured log for runtime observability
    if (isMultiCharacterCompositionMode) {
      console.info('[MULTI_CHARACTER_COMPOSITION]', JSON.stringify({
        active: true,
        secondaryCount: secondaryCharacterProfiles.length,
        secondaryRefsLoaded: secondaryReferenceImages.length,
        twoPassMode: secondaryReferenceImages.length > 0,
        renderMode,
        strengthWillBeOverridden: true,
        autoRescueSkipped: true,
        identityPassSkipped: true,
      }));
    }

    if (!isHumanCategoryScope) {
      console.log(`[enhance-image] 🧬 v16.2 BIOMETRIC SCOPE: NON-HUMAN category "${category}" — Character Lock DISABLED, skinTone will be null`);
    }

    // =========================================================
    // 📊 V32.10 [GATING_AUDIT] — Structured telemetry log (T1.5)
    // Pre-condition baseline + post-fix observability for sourceMode gating.
    // Captures every request's gating decision for SQL-queryable analytics.
    // =========================================================
    console.info('[GATING_AUDIT]', JSON.stringify({
      ts: Date.now(),
      userId: authenticatedUserId ? authenticatedUserId.substring(0, 8) : null,
      sourceModeRaw: rawSourceModeForGate ?? null,
      sourceModeResolved: resolvedSourceMode,
      sourceModeProvided: !!rawSourceModeForGate,
      characterFeaturesEnabled,
      characterIdSent: !!bodyCharacterId,
      characterLockActiveResolved: characterLockActive,
      renderMode,
      category,
      isHumanCategoryScope,
      isRefinement,
    }));

    // =========================================================
    // 🛑 v14 ABORT LOGIC: Track client disconnection
    // =========================================================
    let aborted = false;
    // v14.5 A.2: Heartbeat ref for cleanup on abort
    let heartbeatIntervalRef: ReturnType<typeof setInterval> | null = null;
    req.signal.addEventListener('abort', () => {
      aborted = true;
      if (heartbeatIntervalRef) clearInterval(heartbeatIntervalRef);
      console.warn('[enhance-image] 🛑 CLIENT ABORT + heartbeat cleared');
    });

    // 4. INITIALISATION DU STREAM
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        let currentStage = 'initializing';

        // Helper pour envoyer des messages SSE (format standard)
        // 🔧 v14 BACKPRESSURE: Wait if stream buffer is saturated
        const sendEvent = async (data: Record<string, unknown>) => {
          if (aborted) return; // Don't enqueue if client disconnected
          // v15.4 2.2: Robust backpressure — exponential wait if buffer saturated
          if (controller.desiredSize !== null && controller.desiredSize <= 0) {
            console.warn('[SSE Backpressure] ⏳ Buffer saturated, waiting...');
            for (let bpWait = 100; bpWait <= 800; bpWait *= 2) {
              await new Promise(r => setTimeout(r, bpWait));
              if (aborted || (controller.desiredSize !== null && controller.desiredSize > 0)) break;
            }
            if (aborted) return;
          }
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          } catch (enqueueErr) {
            // Stream may have been closed by abort
            console.warn('[SSE] Enqueue failed (stream likely closed):', enqueueErr);
            aborted = true; // v15.4 2.2: Mark as aborted to stop further work
          }
        };

        // 💳 B2D (2026-07-04): guard applicatif anti-double-refund pour les remboursements
        // "zéro output". refund_credits_sse_failure n'est PAS idempotente en SQL (aucun
        // pre-check sur operation_id) — la protection est ce flag single-request, consulté
        // et posé par les 3 chemins zéro-output : timeout, catch du stream, fulfilled===0.
        // Le refund partiel (-partial), refinement et autopilot restent hors de ce flag.
        let zeroDeliveryRefundExecuted = false;
        // B2D: raisons d'échec par variant (messages internes, jamais exposés bruts à l'UI)
        const variantFailureReasons: string[] = [];

        // =========================================================
        // 🧪 MOCK MODE — admin only, no Replicate credits used
        // Triggered by body.mockMode === true (admin-only flag)
        // =========================================================
        if (body.mockMode === true && isAdmin) {
          console.log('[enhance-image] 🧪 MOCK MODE activated by admin');
          const MOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#1a1a2e"/><rect x="20" y="20" width="472" height="472" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="8,4"/><text x="256" y="220" text-anchor="middle" font-family="monospace" font-size="22" fill="#7c3aed">&#x1F9EA; MOCK MODE</text><text x="256" y="260" text-anchor="middle" font-family="monospace" font-size="13" fill="#666">No credits used</text><text x="256" y="290" text-anchor="middle" font-family="monospace" font-size="11" fill="#444">Admin testing only</text></svg>`;
          const MOCK_URL = `data:image/svg+xml;base64,${btoa(MOCK_SVG)}`;
          const mockQuantumBase = {
            osteological: 8.0, feature_fidelity: 8.0, skin_texture: 8.0, skin_tone: 8.0,
            mood_alignment: 8.0, outfit_coherence: 8.0, background_logic: 8.0, color_harmony: 8.0,
            visual_pop: 8.0, composition: 8.0, depth_bokeh: 8.0, lighting_match: 8.0,
            sharpness: 8.0, denoise_quality: 8.0, exposure: 8.0, resolution: 8.0,
          };
          await sendEvent({ type: 'generation_start', totalVariants: 4, message: '[MOCK] Simulating generation…' });
          const mockBaseScore = typeof (body.originalScore as number) === 'number'
            ? (body.originalScore as number) + 0.3
            : 7.5;
          for (let mi = 0; mi < 4; mi++) {
            await sendEvent({ type: 'variant_start', variantIndex: mi, name: `Mock ${mi + 1}` });
            await new Promise(r => setTimeout(r, 250));
            const ms = parseFloat(Math.min(9.9, mockBaseScore + mi * 0.2).toFixed(1));
            await sendEvent({
              type: 'variant',
              variantIndex: mi,
              url: MOCK_URL,
              scores: {
                final_score: ms,
                identity_preservation: ms,
                technical_quality: ms,
                aesthetic_appeal: ms,
                theme_relevance: ms,
                improvement_delta: parseFloat((ms - (body.originalScore as number || 0)).toFixed(1)),
                isEstimated: false,
                isQuantum: true,
                quantum: {
                  final_score: ms,
                  identity: { score: ms, subScores: { osteological: mockQuantumBase.osteological, skin_texture: mockQuantumBase.skin_texture, skin_tone: mockQuantumBase.skin_tone, feature_fidelity: mockQuantumBase.feature_fidelity } },
                  theme: { score: ms, subScores: { mood_alignment: mockQuantumBase.mood_alignment, outfit_coherence: mockQuantumBase.outfit_coherence, background_logic: mockQuantumBase.background_logic, color_harmony: mockQuantumBase.color_harmony } },
                  aesthetics: { score: ms, subScores: { visual_pop: mockQuantumBase.visual_pop, composition: mockQuantumBase.composition, depth_bokeh: mockQuantumBase.depth_bokeh, lighting_match: mockQuantumBase.lighting_match } },
                  technical: { score: ms, subScores: { sharpness: mockQuantumBase.sharpness, denoise_quality: mockQuantumBase.denoise_quality, exposure: mockQuantumBase.exposure, resolution: mockQuantumBase.resolution } },
                },
              },
              seed: 1000 + mi,
              upscaled: false,
              characterLockActive: false,
              coherentPromptPreview: '[MOCK MODE — no generation]',
              settings: { mode: renderMode || 'faithful', intensity: intensityMode || 'balanced', derivative: derivatives[0] || '', detailLevel: body.detailLevel || 'standard' },
              strategy: { name: `Mock Strategy ${mi + 1}`, description: 'Mock variant for admin UI testing', coherentPrompt: '[MOCK]', technical_focus: ['mock'] },
            });
          }
          const mockBestScore = parseFloat(Math.min(9.9, mockBaseScore + 3 * 0.2).toFixed(1));
          await sendEvent({ type: 'complete', score: mockBestScore, improvement: parseFloat((mockBestScore - mockBaseScore).toFixed(1)), best_variant_index: 3 });
          controller.close();
          return;
        }

        try {
          // 🚨 DEBUG TRACE v12.7.2 - INSIDE STREAM

          // ========================================
          // A. PREPARATION DONNEES
          // ========================================
          // 🔧 v10.15 FIX: Restore proper subCategory → framingType translation
          // BEFORE (broken): framingType = subCategory.toLowerCase() → "corps entier" ❌
          // AFTER (fixed): framingType = getFramingConstraint(subCategory).type → "full-body" ✅
          const earlyFramingConstraint = subCategory ? getFramingConstraint(subCategory) : null;
          const framingType = earlyFramingConstraint?.type || 'full-body';

          // 🔀 v19.0: Smart Derivative Blending — replaces naive join
          // Uses signature-aware dimension assignment + HSL color interpolation + semantic collision arbitrage
          const derivativeWeightsNormalized = normalizeWeights(
            (derivatives as string[]).slice(0, 3),
            rawDerivativeWeights
          );
          // 🔀 v27.2: PROPORTIONAL DERIVATIVE ROUTING
          // Fix: "cyberpunk + fête" triggered DEEP_COOL on ALL thermal/mood/zone (even at 10% cyberpunk)
          // Now: PRIMARY derivative (highest weight) drives thermal/mood/zone analysis
          // Proportional vocabulary: derivativeBlender (creative PREPEND) + V27.0 mandates (faithful étage 2.5)
          const derivative = derivatives && derivatives.length > 0
            ? (derivativeWeightsNormalized.length >= 2
               ? derivativeWeightsNormalized.reduce((a, b) => a.weight > b.weight ? a : b).derivative
               : derivatives[0])
            : '';
          // blendedProfile is computed lazily after Gemini analysis (needs imageContext)
          let blendedProfile: BlendedProfile | null = null;

          // ========================================
          // B. ANALYSE GEMINI (si pas de precomputed)
          // ========================================
          // v15.4 2.3: Static fallback recipes hoisted for reuse in both rescue AND guard
          const STATIC_FALLBACK_RECIPES: Record<string, Record<string, unknown>> = {
            'Selfie/Portrait': {
              name: 'Portrait Enhancement',
              description: 'Professional portrait enhancement with natural skin refinement',
              coherentPrompt: 'Enhance this portrait photograph with professional studio-quality lighting. Apply subtle skin smoothing while preserving natural texture and pores. Preserve original iris color and identity; restore natural catchlight only if physically consistent; no iris hue or saturation change. Correct any color cast for accurate skin tones. Maintain the original expression, identity, and composition. Professional retouching that looks natural and authentic.',
              technical_focus: ['skin_quality', 'lighting', 'sharpness'],
              strength: 0.35
            },
            'Couple/Group': {
              name: 'Group Photo Enhancement',
              description: 'Balanced enhancement for group photography',
              coherentPrompt: 'Enhance this group photograph with balanced lighting across all subjects. Improve overall sharpness and clarity while maintaining natural skin tones for each person. Correct exposure and white balance. Preserve the original composition, relative positions, and group dynamics. Ensure each person is well-lit and clearly visible with natural-looking results.',
              technical_focus: ['exposure', 'sharpness', 'color_balance'],
              strength: 0.30
            },
            'Pets/Animals': {
              name: 'Pet Photo Enhancement',
              description: 'Natural animal photography enhancement',
              coherentPrompt: 'Enhance this animal photograph with improved sharpness on fur and eye details. Improve the natural lighting to bring out texture and color vibrancy. Correct any color cast for accurate animal coloring. Preserve the natural behavior, expression, and environment. Do not add accessories, modify the pose, or anthropomorphize the subject.',
              technical_focus: ['sharpness', 'texture', 'color_accuracy'],
              strength: 0.30
            },
            'Food/Beverage': {
              name: 'Food Photography Enhancement',
              description: 'Appetizing food and beverage photo enhancement',
              coherentPrompt: 'Enhance this food photograph with warm, appetizing tones. Improve color saturation on ingredients while keeping whites clean. Sharpen texture details on surfaces and garnishes. Correct white balance for accurate plate colors. Preserve the original plating composition and styling. Professional food photography quality with natural-looking results.',
              technical_focus: ['color_saturation', 'sharpness', 'white_balance'],
              strength: 0.30
            },
            'Fashion/Outfit': {
              name: 'Fashion Photo Enhancement',
              description: 'Professional fashion and outfit photography enhancement',
              coherentPrompt: 'Enhance this fashion photograph with accurate fabric texture and color reproduction. Improve sharpness on clothing details, stitching, and accessories. Correct exposure for balanced highlights and shadows. Preserve the original outfit styling, colors, and silhouette. Maintain skin tone accuracy if the model is visible. Clean, editorial-quality result.',
              technical_focus: ['texture', 'color_accuracy', 'sharpness'],
              strength: 0.30
            },
            'Products': {
              name: 'Product Photo Enhancement',
              description: 'Clean product photography enhancement',
              coherentPrompt: 'Enhance this product photograph with clean, commercial-quality lighting. Improve sharpness on product details, edges, and surface textures. Correct color accuracy for true-to-life product representation. Remove minor imperfections while preserving authentic product appearance. Maintain the original background and composition. E-commerce ready quality.',
              technical_focus: ['sharpness', 'color_accuracy', 'lighting'],
              strength: 0.30
            },
            'Nature/Landscape': {
              name: 'Landscape Photo Enhancement',
              description: 'Natural landscape and scenery enhancement',
              coherentPrompt: 'Enhance this landscape photograph with improved dynamic range and natural color vibrancy. Sharpen foliage, rock, and water details. Correct exposure for balanced sky and foreground. Reduce atmospheric haze while keeping natural depth. Preserve the original scene composition and natural atmosphere. No artificial saturation or HDR artifacts.',
              technical_focus: ['dynamic_range', 'sharpness', 'color_vibrancy'],
              strength: 0.30
            },
            'Architecture': {
              name: 'Architecture Photo Enhancement',
              description: 'Architectural photography enhancement',
              coherentPrompt: 'Enhance this architectural photograph with corrected verticals and clean geometry. Improve sharpness on structural details, textures, and materials. Balance interior and exterior lighting. Correct any lens distortion or perspective issues. Preserve the original architectural style and spatial relationships. Professional real estate or portfolio quality.',
              technical_focus: ['geometry', 'sharpness', 'lighting'],
              strength: 0.30
            },
            'Events': {
              name: 'Event Photo Enhancement',
              description: 'Event and celebration photography enhancement',
              coherentPrompt: 'Enhance this event photograph with improved ambient lighting and natural color correction. Sharpen faces and key subjects while softening busy backgrounds. Correct mixed lighting sources for consistent white balance. Preserve the energy and atmosphere of the moment. Maintain all faces, expressions, and group composition accurately.',
              technical_focus: ['lighting', 'sharpness', 'color_balance'],
              strength: 0.30
            },
            'Sports/Fitness': {
              name: 'Sports Photo Enhancement',
              description: 'Dynamic sports and fitness photography enhancement',
              coherentPrompt: 'Enhance this sports photograph with improved action sharpness and dynamic contrast. Correct motion blur on the primary subject while maintaining background energy. Improve muscle definition and athletic detail. Correct exposure for outdoor or gym lighting. Preserve the original action, pose, and athletic intensity.',
              technical_focus: ['sharpness', 'contrast', 'exposure'],
              strength: 0.35
            },
            'Creative Art': {
              name: 'Creative Art Enhancement',
              description: 'Artistic photography and creative work enhancement',
              coherentPrompt: 'Enhance this creative photograph with improved tonal range and color depth. Sharpen artistic details and textures. Correct exposure while respecting intentional artistic choices. Preserve the original creative intent, mood, and artistic style. Improve technical quality without altering the artistic vision or composition.',
              technical_focus: ['tonal_range', 'sharpness', 'color_depth'],
              strength: 0.30
            },
            'Ads/Marketing': {
              name: 'Marketing Photo Enhancement',
              description: 'Commercial advertising photography enhancement',
              coherentPrompt: 'Enhance this marketing photograph with commercial-grade clarity and impact. Improve sharpness on the hero subject. Correct colors for brand-accurate representation. Boost visual impact while maintaining professional authenticity. Preserve any text, logos, or brand elements exactly as they are. Ad-ready quality with clean, punchy results.',
              technical_focus: ['sharpness', 'color_accuracy', 'impact'],
              strength: 0.35
            },
            'default': {
              name: 'Universal Enhancement',
              description: 'General-purpose photo enhancement',
              coherentPrompt: 'Enhance this photograph with professional quality improvements. Improve sharpness, correct exposure and white balance, and boost natural color vibrancy. Remove noise and artifacts while preserving fine details. Maintain the original composition and subject integrity. Apply subtle contrast adjustments for depth and visual impact.',
              technical_focus: ['sharpness', 'exposure', 'color_vibrancy'],
              strength: 0.30
            }
          };

          // Helper: find matching fallback key for a category
          const findFallbackKey = (cat: string): string =>
            Object.keys(STATIC_FALLBACK_RECIPES).find(k =>
              cat.toLowerCase().includes(k.toLowerCase().split('/')[0])
            ) || 'default';

          let recipes: Record<string, unknown>[] = [];
          let geminiAnalysisData = analysisData;
          let coherentPrompt = '';

          if (precomputedStrategies && precomputedStrategies.length > 0) {
            // Use precomputed strategies
            recipes = precomputedStrategies;
            coherentPrompt = precomputedStrategies[0]?.coherentPrompt || '';
          } else {
            // Call Gemini for analysis
            currentStage = 'analyzing';
            await sendEvent({ type: 'status', message: 'Analysing image...' });

            try {
              // v28.1c: Pass ALL derivatives WITH weights to Gemini — user chose these proportions, respect them
              const geminiResult = await callGeminiVisionForAnalysis(
                image, category, subCategory, intensityMode, userLanguage, derivatives,
                undefined, undefined, // customSystemPrompt, removalPoints — passed via goldenMasterPrompt
                rawDerivativeWeights  // v28.1c: NOW passed — was missing since v19.1, Gemini had no weight info
              ) as { recipes?: Record<string, unknown>[]; analysisData?: Record<string, unknown>; coherentPrompt?: string };  // Type assertion for Gemini response
              recipes = geminiResult.recipes || [];
              geminiAnalysisData = geminiResult.analysisData;
              // v20.0: Preserve quantum_scores from frontend when Gemini re-analysis replaces analysisData
              if (geminiAnalysisData && analysisData?.quantum_scores) {
                (geminiAnalysisData as Record<string, unknown>).quantum_scores = analysisData.quantum_scores;
              }
              coherentPrompt = geminiResult.coherentPrompt || '';
              console.log('[enhance-image] ✅ Gemini analysis complete, recipes:', recipes.length);

              // =========================================================
              // 📊 v14 BIOMETRIC STREAMING: Send Gemini analysis to frontend
              // Allows UI to display skin tone, framing, etc. during generation
              // =========================================================
              if (geminiAnalysisData) {
                await sendEvent({
                  type: 'analysis_data',
                  analysis: {
                    skin_tone: geminiAnalysisData.skin_tone || null,
                    detected_framing: geminiAnalysisData.detected_framing || null,
                    environment_type: geminiAnalysisData.environment_type || null,
                    person_count: geminiAnalysisData.person_count || null,
                    technical_diagnosis: geminiAnalysisData.technical_diagnosis || null,
                    lighting_type: geminiAnalysisData.lighting_type || null
                  }
                });
              }
            } catch (geminiErr: unknown) {
              const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Unknown error';
              console.error('[enhance-image] ❌ Gemini analysis failed:', geminiErr);

              // =========================================================
              // 🛟 v14 STATIC AUTO-RESCUE: Pre-built fallback recipes per category
              // Instead of closing the stream, provide safe default recipes
              // so the user ALWAYS gets a result.
              // =========================================================
              console.warn('[enhance-image] 🛟 STATIC AUTO-RESCUE: Using fallback recipes');
              await sendEvent({ type: 'status', message: 'Analysis unavailable, using expert defaults...' });

              // v15.4 2.3: Use hoisted STATIC_FALLBACK_RECIPES (defined above)
              const fallbackKey = findFallbackKey(category);
              const fallbackRecipe = STATIC_FALLBACK_RECIPES[fallbackKey];
              recipes = [fallbackRecipe];
              coherentPrompt = String(fallbackRecipe.coherentPrompt);
              console.log(`[enhance-image] 🛟 STATIC RESCUE: Using "${fallbackKey}" fallback recipe`);
            }
          }

          // ========================================
          // C. GENERATION VARIANTES (BOUCLE)
          // 🎯 v10.0 SINGLE SHOT: Generate only 1 targeted variant
          // ========================================
          // In Single Shot mode, we generate only 1 variant targeted at the weakest score factor
          const singleShotMode = targetFactor !== null;
          const iterations = singleShotMode ? 1 : Math.min(recipes.length || requestedVariants, requestedVariants);

          // =========================================================
          // 👥 CROWD CONTROL v9.6.9: SAFETY FALLBACK for GROUP photos
          // =========================================================
          // If category is GROUP but Gemini missed the count, FORCE group logic
          // This prevents single-person treatment on obvious group photos
          if (category === 'Couple/Group' && (!geminiAnalysisData?.person_count || geminiAnalysisData.person_count < 2)) {
            console.log(`⚠️ [CROWD CONTROL] GROUP CATEGORY but low person_count (${geminiAnalysisData?.person_count || 0}). FORCING count to 2 to activate Group Logic.`);
            if (geminiAnalysisData) {
              geminiAnalysisData.person_count = 2;
            }
          }

          // =========================================================
          // 🎨 v12.2 MASTER CANVAS: Conditional Outpainting + Magic Eraser
          // =========================================================

          // Helper: Parse ratio string to numeric value (e.g., "16:9" → 1.778)
          const parseRatioToNumeric = (ratioStr: string): number => {
            if (!ratioStr || ratioStr === 'original') return 0;
            const parts = ratioStr.split(':');
            if (parts.length !== 2) return 0;
            const [w, h] = parts.map(Number);
            if (isNaN(w) || isNaN(h) || h === 0) return 0;
            return w / h;
          };

          // Detect source image dimensions
          const sourceDimensions = detectImageDimensions(workingImage);
          const sourceWidth = sourceDimensions?.width || 1024;
          const sourceHeight = sourceDimensions?.height || 1024;

          // Calculate target dimensions using OPTION B (max dimension as base)
          const maxSourceDimension = Math.max(sourceWidth, sourceHeight);
          const targetRatioNumeric = parseRatioToNumeric(targetAspectRatio);
          let targetWidth = sourceWidth;
          let targetHeight = sourceHeight;

          if (!userRequestedOriginal && targetRatioNumeric > 0) { // v15.4 2.6: Use saved intent, not harmonised value
            if (targetRatioNumeric >= 1) {
              // Landscape or square: width is larger
              targetWidth = maxSourceDimension;
              targetHeight = Math.round(maxSourceDimension / targetRatioNumeric);
            } else {
              // Portrait: height is larger
              targetHeight = maxSourceDimension;
              targetWidth = Math.round(maxSourceDimension * targetRatioNumeric);
            }
          }

          // ═══════════════════════════════════════════════════════════════════════
          // DÉCISION D'ACTIVATION v12.9.10: COMPARAISON PAR DIMENSIONS RÉELLES
          // ═══════════════════════════════════════════════════════════════════════
          // PROBLÈME v12.7.1: detectAspectRatio arrondit au ratio standard le plus proche
          // Une image 1000x1050 devient "1:1" → Master Canvas SKIPPED alors qu'il faut étendre!
          // SOLUTION: Comparer les DIMENSIONS réelles (sourceW/H vs targetW/H)
          // ═══════════════════════════════════════════════════════════════════════
          const isFaithfulMode = renderMode === 'faithful';
          const isCreativeMode = renderMode === 'creative';

          // v12.9.10: Compare dimensions réelles, pas ratios arrondis
          const dimensionsDiffer = sourceWidth !== targetWidth || sourceHeight !== targetHeight;
          const userRequestedRatioChange = !userRequestedOriginal; // v15.4 2.6: Use saved intent, immune to harmonisation
          let needsAspectRatioChange = userRequestedRatioChange && dimensionsDiffer;

          // v12.9.10: LOGIQUE CORRIGÉE - Activation si dimensions différentes
          const requiresMasterCanvas = needsAspectRatioChange;
          console.log(`[MC Activation v28.x] sourceW=${sourceWidth}, sourceH=${sourceHeight}, targetW=${targetWidth}, targetH=${targetHeight}, dimensionsDiffer=${dimensionsDiffer}, detectedOriginalRatio=${detectedOriginalRatio}, targetAspectRatio=${targetAspectRatio}, requiresMasterCanvas=${requiresMasterCanvas}`);

          if (requiresMasterCanvas) {
            currentStage = 'master_canvas';
            await sendEvent({ type: 'status', message: 'Preparing Master Canvas (outpainting + eraser)...' });

            try {
              // APPEL DU PRE-PROCESSING (Coût: 1 Unité Nano)
              // v13.1 MASTER CANVAS HUB: 3 IRON LAWS + SACRED ANCHORS
              // On passe category + detectedFraming + technicalDiagnosis + environmentType pour instructions contextuelles
              const masterCanvasResult = await prepareMasterCanvas(
                workingImage,
                targetWidth,
                targetHeight,
                removalPoints,  // Points eraser (ou tableau vide)
                renderMode,     // v12.4.1: LOI 3 - Creative mode = NO overlay
                geminiAnalysisData?.detected_framing || 'MEDIUM_SHOT',  // v12.5: Intelligence anatomique
                category,  // v12.5: ALL CATEGORIES - Instructions dynamiques
                geminiAnalysisData?.technical_diagnosis,  // v13.0: For SMART_RESTORATION_LOCK activation
                geminiAnalysisData?.environment_type  // v13.1: For SCENE CONTINUITY LAW
              );

              if (masterCanvasResult) {
                // ═══════════════════════════════════════════════════════════
                // MISE À JOUR DU CONTEXTE GLOBAL v12.7.1
                // ═══════════════════════════════════════════════════════════
                workingImage = masterCanvasResult.image;
                effectiveOriginalRatio = targetAspectRatio;  // CRITICAL: Disables CANVAS EXTENSION in prompts

                // 🧹 FLAG RESET OBLIGATOIRE v12.7.1
                // Le Master Canvas a fait le travail - les variantes n'ont plus besoin d'extension
                needsAspectRatioChange = false;

                console.log(`[MasterCanvas] ✅ SWAP COMPLETE`);
                console.log(`[MasterCanvas] 📊 New dimensions: ${masterCanvasResult.width}x${masterCanvasResult.height}`);
                console.log(`[MasterCanvas] 📐 effectiveOriginalRatio = ${effectiveOriginalRatio} (matches target → no CANVAS EXTENSION)`);
                console.log(`[MasterCanvas] 🧹 FLAG RESET: needsAspectRatioChange = FALSE for variants`);

                // NETTOYAGE DES FLAGS (CRUCIAL)
                // Si on a traité l'eraser dans le Master Canvas, on vide la liste pour les variantes
                if (removalPoints && removalPoints.length > 0) {
                  console.log(`[MasterCanvas] ✨ Eraser appliqué sur Master Canvas. Liste vidée pour les variantes.`);
                  removalPoints = [];  // Vidé pour ne pas re-gommes dans les variantes
                }

                await sendEvent({ type: 'status', message: 'Master Canvas ready. Starting variant generation...' });
              } else {
                // ═══════════════════════════════════════════════════════════════════════
                // v13.7 KILL SILENT FAIL: Si Master Canvas retourne null, neutraliser l'outpainting
                // ═══════════════════════════════════════════════════════════════════════
                console.error(`[CRITICAL MC ERROR] 🚨 Master Canvas returned NULL - NEUTRALIZING OUTPAINTING`);
                console.error(`[CRITICAL MC ERROR] 🚨 Setting effectiveOriginalRatio = targetAspectRatio to prevent variant outpainting`);
                effectiveOriginalRatio = targetAspectRatio;  // v13.7: Neutralise l'outpainting des variantes
                needsAspectRatioChange = false;  // v13.7: Reset le flag pour éviter SCENE_GEOMETRY_LOCK
                console.warn(`[MasterCanvas] ⚠️ Variants will enhance ORIGINAL image WITHOUT outpainting (neutralized)`);
              }
            } catch (masterCanvasError) {
              // ═══════════════════════════════════════════════════════════════════════
              // v13.7 KILL SILENT FAIL: Si Master Canvas échoue, neutraliser l'outpainting
              // ═══════════════════════════════════════════════════════════════════════
              console.error(`[CRITICAL MC ERROR] 🚨 Master Canvas CRASHED:`, masterCanvasError instanceof Error ? masterCanvasError.message : 'Unknown');
              console.error(`[CRITICAL MC ERROR] 🚨 Setting effectiveOriginalRatio = targetAspectRatio to prevent variant outpainting`);
              effectiveOriginalRatio = targetAspectRatio;  // v13.7: Neutralise l'outpainting des variantes
              needsAspectRatioChange = false;  // v13.7: Reset le flag pour éviter SCENE_GEOMETRY_LOCK
              console.warn(`[MasterCanvas] ⚠️ Variants will enhance ORIGINAL image WITHOUT outpainting (neutralized)`);
              // v14.5 MC2: Notify frontend about canvas failure
              await sendEvent({ type: 'status', message: 'Canvas preparation failed, using original image' });
            }
          } else {
            console.log(`[MasterCanvas] ⏩ MASTER CANVAS IGNORÉ: Pas d'outpainting requis`);
            if (removalPoints.length > 0) {
              console.log(`[MasterCanvas] 🧹 Magic Eraser (${removalPoints.length} points) sera géré par le flux standard des variantes`);
            }
          }

          // =========================================================
          // 🚀 v9.6.15: PARALLEL EXECUTION with Promise.allSettled
          // =========================================================
          // Edge Function timeout is 60s. Sequential = 4x15s = TIMEOUT
          // Parallel = 1x15s max = SUCCESS
          // Heartbeat keeps SSE connection alive during async work

          // 💓 v15.0 RICH HEARTBEAT: Real stage descriptions kill the "Black Hole UX"
          let heartbeatCount = 0;
          currentStage = 'generating';
          const streamStartMs = Date.now();
          const ESTIMATED_TOTAL_MS = 45_000; // ~45s estimated for full pipeline

          // v15.0: Human-readable stage descriptions (bilingual)
          const STAGE_LABELS: Record<string, { fr: string; en: string }> = {
            initializing: { fr: 'Initialisation du moteur...', en: 'Initializing engine...' },
            analyzing: { fr: 'Analyse biométrique de la peau...', en: 'Biometric skin analysis...' },
            master_canvas: { fr: 'Calcul du Smart Padding...', en: 'Computing Smart Padding...' },
            generating: { fr: 'Génération IA en cours...', en: 'AI generation in progress...' },
            scoring: { fr: 'Évaluation Quantum Scoring...', en: 'Quantum Scoring evaluation...' },
            upscaling: { fr: 'Upscaling haute résolution...', en: 'High-resolution upscaling...' },
            identity_pass: { fr: 'Vérification identité biométrique...', en: 'Biometric identity check...' },
            watermarking: { fr: 'Application du filigrane...', en: 'Applying watermark...' },
            completing: { fr: 'Finalisation des résultats...', en: 'Finalizing results...' },
          };

          heartbeatIntervalRef = setInterval(() => {
            if (aborted) return; // Don't heartbeat if client disconnected
            heartbeatCount++;
            const elapsedMs = Date.now() - streamStartMs;
            const stageLabel = STAGE_LABELS[currentStage] || STAGE_LABELS.generating;
            void sendEvent({
              type: 'heartbeat',
              count: heartbeatCount,
              timestamp: Date.now(),
              stage: currentStage,
              stageLabel: userLanguage === 'fr' ? stageLabel.fr : stageLabel.en,
              model: bananaModel,
              elapsed_ms: elapsedMs,
              estimated_total_ms: ESTIMATED_TOTAL_MS,
              // v14.7: Resume Token — allows frontend to know which variants are already complete
              resumeToken: {
                completedVariants: variantScoresCollector.map(v => v.index),
                totalExpected: iterations,
              },
            });
          }, 5000); // Every 5 seconds

          // 🚀 PARALLEL GENERATION: Create all variant promises
          // 🤖 v14.6 C.6 AUTO-PILOT: "first-then-rest" — generate variant 0 first,
          //    if it scores >= 7.5 skip remaining (auto-pilot mode)
          currentStage = 'generating';
          // 🏆 v14.2 RANKING: Collect scores from each variant for final ranking
          const variantScoresCollector: Array<{ index: number; final_score: number; scores: Record<string, unknown> }> = [];

          const generateVariant = async (i: number) => {
            console.log(`\n[Variant ${i}] ========== STARTING ==========`);

            // Send progress event
            // 🛑 v14 ABORT CHECK: Skip if client disconnected
            if (aborted) {
              console.warn(`[Variant ${i}] 🛑 ABORTED: Client disconnected, skipping generation`);
              return;
            }

            await sendEvent({ type: 'progress', current: i + 1, total: iterations, message: `Generating variant ${i + 1}/${iterations}...`, variant: i });

            const currentRecipe = recipes[i] || {};

            // 🛑 v14.2 REJECTED RECIPE CHECK: Skip if Gemini Hard Fail flagged this recipe
            if (currentRecipe._rejected) {
              console.error(`[Variant ${i}] 🛑 REJECTED RECIPE: coherentPrompt was too short, skipping generation`);
              await sendEvent({
                type: 'variant_error',
                variantIndex: i,
                error: 'Recipe rejected: insufficient analysis data from Gemini'
              });
              return;
            }

            const rawRecipeDescription = currentRecipe.description || '';
            const rawCoherentPrompt = currentRecipe.coherentPrompt || coherentPrompt || '';

            // v9.0.5 FIX: Clean toxic cartoon/CGI/anthropomorphic words from Gemini analysis
            // These words in coherentPrompt/description cause cartoon-style rendering instead of photorealistic
            // CRITICAL: "anthropomorphic" and "humanized" force cartoon rendering on animals
            const TOXIC_CARTOON_REGEX = /\b(cartoon|pixar|disney|cgi|3d render|illustration|animated|anime|comic|claymation|stop.?motion|dreamworks|ghibli|rendered|stylized|anthropomorphic|humanized|humanoid|mascot|character design|plush|stuffed|toy.?like|furry art|chibi)\b/gi;

            // v9.0.9 FIX: ANTI-DÉLIRE filter for animals - Gemini sometimes hallucinates dangerous props
            // Alcohol, human accessories, and pose modifications are FORBIDDEN for animals
            const isAnimalCategory = category.toLowerCase().includes('animal') || category.toLowerCase().includes('pet');

            // v9.0.9: AGGRESSIVE ACCESSORY REMOVAL - Zero tolerance for anthropomorphism
            const ANIMAL_ACCESSORY_REGEX = /\b(bow tie|bowtie|tie|necktie|hat|top hat|party hat|cap|glasses|sunglasses|eyeglasses|spectacles|monocle|clothing|outfit|shirt|shoes|boots|sneakers|collar with tag|decorative collar|ribbon|bandana|scarf|jewelry|necklace|bracelet|watch|earrings|crown|tiara|costume|suit|tuxedo|dress|jacket|vest|sweater|hoodie)\b/gi;

            // v9.0.9: ALCOHOL & HUMAN BEHAVIOR REMOVAL
            const ANIMAL_BEHAVIOR_REGEX = /\b(champagne|wine|beer|alcohol|cocktail|whiskey|vodka|martini|drinking|glass of|holding glass|paw holding|holding in paw|holding a|gripping|grasping|human.?like pose|standing upright|bipedal|two legs|walking upright|sitting at table|using phone|reading|writing|typing)\b/gi;

            // v9.0.9: POSE MODIFICATION REMOVAL - Animals are PERFECT as photographed
            const ANIMAL_POSE_REGEX = /\b(adjust head angle|improve body stance|reposition|change pose|modify stance|alter position|tilt head|turn head|rotate body|adjust ears|perk ears|flatten ears)\b/gi;

            // v9.0.10: ANTI-HALO FILTER - Rim lighting causes unnatural glowing edges on fur
            // These lighting terms create "radioactive" halos around animals - MUST BE REMOVED
            const ANTI_HALO_REGEX = /\b(rim lighting|rim light|backlighting|backlit|halo|glow|glowing|dramatic lighting|edge lighting|edge light|contour lighting|contour light)\b/gi;

            let recipeDescription = rawRecipeDescription
              .replace(TOXIC_CARTOON_REGEX, '')
              .replace(/\s{2,}/g, ' ')
              .trim();

            let recipeCoherentPrompt = rawCoherentPrompt
              .replace(TOXIC_CARTOON_REGEX, '')
              .replace(/\s{2,}/g, ' ')
              .trim();

            // v9.0.11: BAGRED NUCLEAR EXTERMINATION - Ghost typo from unknown source
            recipeCoherentPrompt = recipeCoherentPrompt
              .replace(/\bbagRED\b/gi, 'background')
              .replace(/\bbag\s*RED\b/gi, 'background')
              .replace(/\bbackgr[oe]und\s*RED\b/gi, 'background');

            // v10.12: FIX "Re Recover" stutter - Gemini sometimes stutters at sentence start
            // v10.2: ENHANCED - More aggressive cleanup for "Re " residuals and CRITICAL() debug blocks
            recipeCoherentPrompt = recipeCoherentPrompt
              .replace(/^Re\s+/gim, '')                  // "Re Recover..." at line start → "Recover..."
              .replace(/\.\s*Re\s+/gi, '. ')             // "...detail. Re Recover..." → "...detail. "
              .replace(/\bRe\s+(Re\s+)+/gi, '')          // "Re Re Re..." → ""
              .replace(/\bRe\s+(Male|Female|Subject|Person|Photo|Image)\b/gi, '$1')  // "Re Male subjects" → "Male subjects"
              .replace(/CRITICAL\s*\([^)]*\)/gi, '')     // "CRITICAL (FEMALE...)" → "" (debug blocks)
              .replace(/\(FEMALE[^)]*\)/gi, '')          // "(FEMALE...)" → "" (leftover debug)
              .replace(/\(MALE[^)]*\)/gi, '')            // "(MALE...)" → "" (leftover debug)
              .replace(/\s{2,}/g, ' ')
              .trim();

            // ═══════════════════════════════════════════════════════════════
            // v9.8 ANTI-SHARPENING FILTER (CREATIVE MODE ONLY)
            // v14.5 E.2: PRESERVE sharpening terms when image is actually blurry
            // ═══════════════════════════════════════════════════════════════
            const earlySharpness = geminiAnalysisData?.technical_diagnosis?.sharpness || 'sharp';
            const earlyIsBlurry = earlySharpness === 'soft' || earlySharpness === 'motion_blur' || earlySharpness === 'out_of_focus';

            if (renderMode === 'creative' && !earlyIsBlurry) {
              const beforeSharpFilter = recipeCoherentPrompt;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(/\b(deconvolution|sharpening|unsharp\s*mask|laplacian|high-pass|high\s*pass|grain|sharpen)\b/gi, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              if (beforeSharpFilter !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🧼 v9.8 ANTI-SHARPENING: Removed technical sharpening terms from Gemini analysis`);
              }
            } else if (renderMode === 'creative' && earlyIsBlurry) {
              console.log(`[Variant ${i}] 🔬 E.2: Blurry image (${earlySharpness}) → PRESERVING sharpening terms in creative mode`);
            }

            // v10.2: Apply same cleanup to recipeDescription
            recipeDescription = recipeDescription
              .replace(/^Re\s+/gim, '')
              .replace(/\.\s*Re\s+/gi, '. ')
              .replace(/\bRe\s+(Re\s+)+/gi, '')
              .replace(/\bRe\s+(Male|Female|Subject|Person|Photo|Image)\b/gi, '$1')
              .replace(/CRITICAL\s*\([^)]*\)/gi, '')
              .replace(/\(FEMALE[^)]*\)/gi, '')
              .replace(/\(MALE[^)]*\)/gi, '')
              .replace(/\s{2,}/g, ' ')
              .trim();

            // v10.12: FIX Creative Leak - Strip Creative-specific instructions when in Faithful mode
            // Issue: precomputedStrategies might have been generated in Creative mode but user switched to Faithful
            // v27.0: Split into CREATIVE_MODE_REGEX (always strip) + COSMETIC_LEAK_REGEX (conditional on focus)
            if (renderMode === 'faithful') {
              // Part A: Creative mode markers — ALWAYS stripped in faithful (mode identity protection)
              const CREATIVE_MODE_REGEX = /\b(CREATIVE\s+INTENSE|CREATIVE\s+BALANCED|CREATIVE\s+SUBTLE|MANDATORY\s+for\s+.*?Creative|cosplay-level)\b[^.]*\.?/gi;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(CREATIVE_MODE_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();
              recipeDescription = recipeDescription
                .replace(CREATIVE_MODE_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              // Part A2: Eye enhancement language — ALWAYS stripped in faithful (iris protection)
              // coherentPrompt from Gemini/precomputedStrategies can include "eye clarity", "catchlights" etc.
              // These survive CREATIVE_LEAK_REGEX and COSMETIC_LEAK_REGEX but conflict with IRIS_PROTECTION.
              const EYE_ENHANCEMENT_REGEX = /\b(?:Improve\s+eye\s+clarity(?:\s+and\s+add\s+(?:gentle\s+)?catchlights?)?|add\s+(?:gentle\s+)?catchlights?|enhance\s+eye\s+(?:clarity|definition|brightness)|brighten\s+(?:the\s+)?eyes?)\b[^.]*\.?/gi;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(EYE_ENHANCEMENT_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              // Part B: Cosmetic directives — stripped ONLY when user did NOT choose makeup/hair focus
              // v27.0: User's explicit focus choice overrides anti-leak filter (Souveraineté du Focus)
              const subLower = (subCategory || '').toLowerCase();
              const isMakeupFocus = subLower.includes('maquillage') || subLower.includes('makeup') || subLower.includes('make-up');
              const isHairFocus = subLower.includes('coiff') || subLower.includes('hair') || subLower.includes('peinado') || subLower.includes('frisur') || subLower.includes('penteado') || subLower.includes('acconciatura');
              if (!isMakeupFocus && !isHairFocus) {
                const COSMETIC_LEAK_REGEX = /\b(Add\s+elegant\s+visible\s+makeup|Add\s+manicure\s+with\s+color|bold\s+artistic\s+full-face\s+makeup)\b[^.]*\.?/gi;
                recipeCoherentPrompt = recipeCoherentPrompt
                  .replace(COSMETIC_LEAK_REGEX, '')
                  .replace(/\s{2,}/g, ' ')
                  .trim();
                recipeDescription = recipeDescription
                  .replace(COSMETIC_LEAK_REGEX, '')
                  .replace(/\s{2,}/g, ' ')
                  .trim();
                console.log(`[Variant ${i}] 🔒 FAITHFUL MODE: Creative + cosmetic instructions stripped from coherentPrompt`);
              } else {
                console.log(`[Variant ${i}] 🔒 FAITHFUL MODE: Creative markers stripped, cosmetic directives PRESERVED (focus: ${subCategory})`);
              }
            }

            // ═══════════════════════════════════════════════════════════════
            // v9.8.1 FIX Faithful Leak - Strip Faithful-specific instructions when in CREATIVE mode
            // ═══════════════════════════════════════════════════════════════
            // Issue: precomputedStrategies might contain SCENE LOCK, COLOR LOCK, etc.
            // These are Faithful directives that pollute Creative mode prompts.
            // ═══════════════════════════════════════════════════════════════
            if (renderMode === 'creative') {
              const FAITHFUL_LEAK_REGEX = /\b(SCENE[_\s]?LOCK|COLOR[_\s]?LOCK|POSE[_\s]?LOCK|CLOTHING[_\s]?LOCK|GEOMETRY[_\s]?LOCK|FINAL[_\s]?LOCK|BACKGROUND\s+PRESERVATION|SCENE\s+PRESERVATION|Maintain\s+composition|Do\s+not\s+add\s+objects|Do\s+not\s+change\s+identity|Restore\s+quality\s+only|FORBIDDEN:\s+Add\s+objects)\b[^.]*\.?/gi;

              const beforeFaithfulFilter = recipeCoherentPrompt;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(FAITHFUL_LEAK_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              recipeDescription = recipeDescription
                .replace(FAITHFUL_LEAK_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              if (beforeFaithfulFilter !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🧹 v9.8.1 FAITHFUL LEAK KILLER: Stripped SCENE_LOCK/COLOR_LOCK/etc from Creative prompt`);
              }
            }

            // v9.0.10: ZERO TOLERANCE sanitization for animal categories
            if (isAnimalCategory) {
              const beforeDesc = recipeDescription;
              const beforePrompt = recipeCoherentPrompt;

              // Apply ALL FOUR safety filters (v9.0.10: Added ANTI_HALO_REGEX)
              recipeDescription = recipeDescription
                .replace(ANIMAL_ACCESSORY_REGEX, '')
                .replace(ANIMAL_BEHAVIOR_REGEX, '')
                .replace(ANIMAL_POSE_REGEX, '')
                .replace(ANTI_HALO_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(ANIMAL_ACCESSORY_REGEX, '')
                .replace(ANIMAL_BEHAVIOR_REGEX, '')
                .replace(ANIMAL_POSE_REGEX, '')
                .replace(ANTI_HALO_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              if (beforeDesc !== recipeDescription || beforePrompt !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🚫 v9.0.10: ZERO TOLERANCE - Removed accessories/alcohol/pose/halo terms from Gemini hallucination`);
              }
            }

            if (rawCoherentPrompt !== recipeCoherentPrompt || rawRecipeDescription !== recipeDescription) {
              console.log(`[Variant ${i}] 🧹 v9.0.4: Cleaned toxic cartoon/CGI words from Gemini context`);
            }

            // =========================================================
            // v9.6: GEMINI SANITIZATION FOR FAITHFUL MODE (INTELLIGENT)
            // Strategy: PROTECT → CLEAN → RESTORE
            // Protects technical restoration terms while killing creative verbs
            // =========================================================
            if (renderMode === 'faithful') {
              const beforeSanitize = recipeCoherentPrompt;
              const isBackgroundFocus = subCategory?.toLowerCase().includes('background') || false;
              const hasMagicEraserActive = removalPoints && removalPoints.length > 0;

              // ═══════════════════════════════════════════════════════════════
              // STEP 0: PROTECT TECHNICAL TERMS (v9.6 - WHITELIST)
              // These are VALID restoration operations, NOT creative changes
              // ═══════════════════════════════════════════════════════════════
              const technicalProtections: [RegExp, string, string][] = [
                // REMOVE operations (restoration)
                [/\bRemove\s+blur\b/gi, '__KEEP_REMOVE_BLUR__', 'Remove blur'],
                [/\bRemove\s+noise\b/gi, '__KEEP_REMOVE_NOISE__', 'Remove noise'],
                [/\bRemove\s+chromatic\s+aberration\b/gi, '__KEEP_REMOVE_CHROMA__', 'Remove chromatic aberration'],
                [/\bRemove\s+artifacts?\b/gi, '__KEEP_REMOVE_ARTIFACTS__', 'Remove artifacts'],
                [/\bRemove\s+grain\b/gi, '__KEEP_REMOVE_GRAIN__', 'Remove grain'],
                [/\bRemove\s+haze\b/gi, '__KEEP_REMOVE_HAZE__', 'Remove haze'],
                [/\bRemove\s+distortion\b/gi, '__KEEP_REMOVE_DISTORTION__', 'Remove distortion'],
                [/\bRemove\s+(?:distracting\s+)?(?:background\s+)?clutter\b/gi, '__KEEP_REMOVE_CLUTTER__', 'Remove clutter'],
                [/\bRemove\s+(?:unintentional\s+)?photobombers?\b/gi, '__KEEP_REMOVE_PHOTOBOMBERS__', 'Remove photobombers'],
                [/\bRemove\s+wrinkles?\b/gi, '__KEEP_REMOVE_WRINKLES__', 'Remove wrinkles'],
                [/\bRemove\s+blemish(?:es)?\b/gi, '__KEEP_REMOVE_BLEMISHES__', 'Remove blemishes'],
                [/\bRemove\s+(?:ISO\s+)?noise\s+luminance\b/gi, '__KEEP_REMOVE_ISO_NOISE__', 'Remove ISO noise'],
                [/\bRemove\s+atmospheric\s+haze\b/gi, '__KEEP_REMOVE_ATMO_HAZE__', 'Remove atmospheric haze'],
                [/\bRemove\s+specular\s+highlights?\b/gi, '__KEEP_REMOVE_SPECULAR__', 'Remove specular highlights'],
                // RESTORE operations
                [/\bRestore\s+details?\b/gi, '__KEEP_RESTORE_DETAILS__', 'Restore details'],
                [/\bRestore\s+iris\b/gi, '__KEEP_RESTORE_IRIS__', 'Restore iris'],
                [/\bRestore\s+sharpness\b/gi, '__KEEP_RESTORE_SHARPNESS__', 'Restore sharpness'],
                [/\bRestore\s+clarity\b/gi, '__KEEP_RESTORE_CLARITY__', 'Restore clarity'],
                [/\bRestore\s+texture\b/gi, '__KEEP_RESTORE_TEXTURE__', 'Restore texture'],
                [/\bRestore\s+resolution\b/gi, '__KEEP_RESTORE_RESOLUTION__', 'Restore resolution'],
                [/\bRestore\s+(?:true\s+)?black\s+point\b/gi, '__KEEP_RESTORE_BLACK__', 'Restore black point'],
                // REDUCE operations
                [/\bReduce\s+artifacts?\b/gi, '__KEEP_REDUCE_ARTIFACTS__', 'Reduce artifacts'],
                [/\bReduce\s+noise\b/gi, '__KEEP_REDUCE_NOISE__', 'Reduce noise'],
                // ELIMINATE operations
                [/\bEliminate\s+haze\b/gi, '__KEEP_ELIMINATE_HAZE__', 'Eliminate haze'],
                // CORRECT operations
                [/\bCorrect\s+distortion\b/gi, '__KEEP_CORRECT_DISTORTION__', 'Correct distortion'],
                [/\bCorrect\s+exposure\b/gi, '__KEEP_CORRECT_EXPOSURE__', 'Correct exposure'],
                [/\bCorrect\s+(?:lens\s+)?distortion\b/gi, '__KEEP_CORRECT_LENS__', 'Correct lens distortion'],
                [/\bCorrect\s+posture\b/gi, '__KEEP_CORRECT_POSTURE__', 'Correct posture'],
                // FIX operations
                [/\bFix\s+(?:lens\s+)?distortion\b/gi, '__KEEP_FIX_DISTORTION__', 'Fix distortion'],
                [/\bFix\s+exposure\b/gi, '__KEEP_FIX_EXPOSURE__', 'Fix exposure'],
                [/\bFix\s+(?:white\s+)?balance\b/gi, '__KEEP_FIX_WB__', 'Fix white balance'],
                [/\bFix\s+(?:color\s+)?casts?\b/gi, '__KEEP_FIX_CAST__', 'Fix color cast'],
                [/\bFix\s+(?:skin\s+)?issues?\b/gi, '__KEEP_FIX_SKIN__', 'Fix skin issues'],
                // CLEAN operations
                [/\bClean\s+(?:up\s+)?wrinkles?\b/gi, '__KEEP_CLEAN_WRINKLES__', 'Clean wrinkles'],
                [/\bClean\s+(?:sharp\s+)?(?:fabric|detail)\b/gi, '__KEEP_CLEAN_FABRIC__', 'Clean sharp fabric'],
                [/\bClean\s+signal\b/gi, '__KEEP_CLEAN_SIGNAL__', 'Clean signal'],
                [/\bClean\s+whites?\b/gi, '__KEEP_CLEAN_WHITES__', 'Clean whites'],
                // ENHANCE operations
                [/\bEnhance\s+sharpness\b/gi, '__KEEP_ENHANCE_SHARPNESS__', 'Enhance sharpness'],
                [/\bEnhance\s+clarity\b/gi, '__KEEP_ENHANCE_CLARITY__', 'Enhance clarity'],
                [/\bEnhance\s+details?\b/gi, '__KEEP_ENHANCE_DETAILS__', 'Enhance details'],
                [/\bEnhance\s+(?:fabric\s+)?texture\b/gi, '__KEEP_ENHANCE_TEXTURE__', 'Enhance texture'],
                // SHARPEN operations
                [/\bSharpen\s+(?:the\s+)?(?:image|photo|subject|eyes?|features?)\b/gi, '__KEEP_SHARPEN__', 'Sharpen'],
                // Single-word technical terms
                [/\bDeblur\b/gi, '__KEEP_DEBLUR__', 'Deblur'],
                [/\bDenoise\b/gi, '__KEEP_DENOISE__', 'Denoise'],
              ];

              // PROTECT: Replace technical terms with placeholders
              for (const [regex, placeholder] of technicalProtections) {
                recipeCoherentPrompt = recipeCoherentPrompt.replace(regex, placeholder);
              }

              // ═══════════════════════════════════════════════════════════════
              // 1. TUEUR DE "DRAMATIC CHANGES" (v9.2.5 - NUCLEAR)
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/Dramatic changes are AUTHORIZED\.?/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/Dramatic changes/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/changes are AUTHORIZED/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/AUTHORIZED/gi, "LOCKED");

              // ═══════════════════════════════════════════════════════════════
              // 2. TUEUR DE TRANSFORMATIONS COMPLEXES (v9.2.5 - NUCLEAR)
              // Cible: "Analyze X to Y", "Transform the car to sunny road"
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /(Analyze|Transform|Change|Move|Relocate|Transport|Place|Set)\s+.*?\s+to\s+[^.]+\./gi,
                ""
              );
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /\bto\s+a\s+(sunny|coastal|beach|mountain|forest|urban|city|luxury|modern|rustic|tropical)[^.]*\./gi,
                ""
              );

              // ═══════════════════════════════════════════════════════════════
              // 3. TUEUR DE VERBES (Transform, Add, Create, Insert...)
              // 🎯 v9.6: Magic Eraser exception + technical terms already protected
              // ═══════════════════════════════════════════════════════════════
              if (hasMagicEraserActive) {
                // Magic Eraser active: Allow "Remove" verb for object removal
                recipeCoherentPrompt = recipeCoherentPrompt.replace(
                  /\b(Transform|Change|Alter|Modify|Replace|Improve|Upgrade|Modernize|Add|Create|Insert|Revamp|Reimagine|Redesign|Relocate|Transport|Move)\b/gi,
                  "Preserve"
                );
                console.log(`[Variant ${i}] 🎯 v9.6: MAGIC ERASER ACTIVE - "Remove" verb AUTHORIZED`);
              } else {
                // No Magic Eraser: Kill creative verbs (but protected technical terms are safe!)
                recipeCoherentPrompt = recipeCoherentPrompt.replace(
                  /\b(Transform|Change|Alter|Modify|Replace|Improve|Upgrade|Modernize|Add|Create|Insert|Revamp|Reimagine|Redesign|Relocate|Transport|Move|Remove|Erase|Delete|Restore|Eliminate)\b/gi,
                  "Preserve"
                );
              }

              // ═══════════════════════════════════════════════════════════════
              // 4. TUEUR DE PHRASES TOXIQUES
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/You may .* to .*/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/Feel free to .*/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/Consider .* to .*/gi, "");

              // ═══════════════════════════════════════════════════════════════
              // 5. TUEUR D'OBJETS (Accessoires, Vêtements non demandés)
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /\b(suit|tuxedo|gown|dress|outfit|pose|stance|pocket square|watch|jewelry|wardrobe|attire)\b/gi,
                ""
              );

              // ═══════════════════════════════════════════════════════════════
              // 6. TUEUR DE TRANSFORMATIONS HALLUCINEES (v9.2.4+)
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /\b(interior|setting|environment)\s+(to|into)\s+[^,.;!?]+/gi,
                ""
              );
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /transform\s+(the\s+)?(interior|setting|background|scene)\s+to\s+[^,.;!?]+/gi,
                ""
              );
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /change\s+(the\s+)?(interior|setting|background|scene)\s+to\s+[^,.;!?]+/gi,
                ""
              );
              // Kill specific hallucinations
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /private\s+jet|yacht|mansion|penthouse|luxury\s+villa|sunny\s+road|coastal\s+road|beach\s+road/gi,
                ""
              );

              // ═══════════════════════════════════════════════════════════════
              // 7. TUEUR DE LIEUX (v9.2.5 - SI FOCUS != BACKGROUND)
              // Si on n'est pas en focus Background, Gemini ne peut pas suggérer de lieux
              // 🎯 v9.6: EXCEPTION for Magic Eraser - background mentions are needed for inpainting
              // ═══════════════════════════════════════════════════════════════
              if (!isBackgroundFocus && !hasMagicEraserActive) {
                recipeCoherentPrompt = recipeCoherentPrompt.replace(
                  /\b(background|setting|location|scene|backdrop|environment|scenery|place)\b[^.]*(?=\.|$)/gi,
                  ""
                );
              } else if (hasMagicEraserActive) {
                console.log(`[Variant ${i}] 🎯 v9.6: MAGIC ERASER - Background inpainting terms PROTECTED`);
              }

              // ═══════════════════════════════════════════════════════════════
              // 8. NETTOYAGE FIN DE PHRASE (Points orphelins, espaces)
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/pose\s*\.\s*to\s*power\s*pose/gi, "");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/\s+\.\s+/g, ". ");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/\.\./g, ".");
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/\s{2,}/g, ' ').trim();
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/\s+\./g, '.').trim();
              recipeCoherentPrompt = recipeCoherentPrompt.replace(/^\.\s*/g, '').trim();

              // ═══════════════════════════════════════════════════════════════
              // STEP 9: RESTORE PROTECTED TECHNICAL TERMS (v9.6)
              // Replace placeholders back with original technical terms
              // ═══════════════════════════════════════════════════════════════
              for (const [, placeholder, original] of technicalProtections) {
                recipeCoherentPrompt = recipeCoherentPrompt.replace(new RegExp(placeholder, 'g'), original);
              }

              // Count protected terms that survived
              const protectedTermsRestored = technicalProtections.filter(([, , orig]) =>
                recipeCoherentPrompt.toLowerCase().includes(orig.toLowerCase())
              ).length;

              if (beforeSanitize !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🧼 v9.6: FAITHFUL SANITIZER (INTELLIGENT) - Removed ${beforeSanitize.length - recipeCoherentPrompt.length} chars | Protected ${protectedTermsRestored} technical terms`);
              }
            }

            // =========================================================
            // v15.4 2.4: COHERENT PROMPT GUARD — rescue if cleaning emptied it
            // =========================================================
            const MIN_COHERENT_PROMPT_LENGTH = 50;
            if (recipeCoherentPrompt.length < MIN_COHERENT_PROMPT_LENGTH) {
              const guardFallbackKey = findFallbackKey(category);
              const rescuePrompt = String(STATIC_FALLBACK_RECIPES[guardFallbackKey].coherentPrompt);
              console.warn(`[Variant ${i}] v15.4 GUARD: coherentPrompt too short (${recipeCoherentPrompt.length} chars < ${MIN_COHERENT_PROMPT_LENGTH}) — rescued with "${guardFallbackKey}" static fallback`);
              recipeCoherentPrompt = rescuePrompt;
            }

            // =========================================================
            // 🔐 A2 + C2 LOT 1: CHARACTER LOCK BIOMETRIC CONSTRAINTS
            // Inject identity preservation directives into coherentPrompt.
            // PRÉFIXÉ (not appended) — preserves QUARANTAINE v18.11 invariant.
            // Multi-character: humanContext.characterLockProfile sourced from `characters`
            // table via _shared/characterLockEngine.ts (or legacy fallback).
            // =========================================================
            // v16.2: Character Lock gated by humanContext (Biometric Scope Controller)
            if (humanContext.characterLockActive && humanContext.characterLockProfile) {
              const clConstraints: string[] = [];
              if (humanContext.characterLockProfile.detected_skin_tone) {
                clConstraints.push(`SKIN TONE LOCK: Preserve exact skin tone "${humanContext.characterLockProfile.detected_skin_tone}". Zero color shift allowed.`);
              }
              if (humanContext.characterLockProfile.detected_gender) {
                clConstraints.push(`GENDER PRESERVATION: Subject is ${humanContext.characterLockProfile.detected_gender}. Do not alter gender-specific features.`);
              }
              if (humanContext.characterLockProfile.detected_age_group) {
                clConstraints.push(`AGE GROUP LOCK: Subject is ${humanContext.characterLockProfile.detected_age_group}. Do not age or de-age the subject.`);
              }
              // C2 LOT 1 — AXE 12 SYNERGIE: mention reference photo presence to the model.
              // The actual photo is injected via Identity Pass fallback chain (see V28.3 pattern).
              if (humanContext.characterLockProfile.referencePhotoUrl) {
                clConstraints.push(`REFERENCE ANCHOR: A reference photo of this subject is available — use it as a long-term identity anchor in addition to the input image. Triple-source synergy active.`);
              }
              if (clConstraints.length > 0) {
                const clBlock = `\n[CHARACTER LOCK — MANDATORY IDENTITY CONSTRAINTS]\n${clConstraints.join('\n')}\n[END CHARACTER LOCK]\n`;
                recipeCoherentPrompt = clBlock + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 🔐 A2 Character Lock: ${clConstraints.length} constraints injected${humanContext.characterLockProfile.referencePhotoUrl ? ' (synergy mode)' : ''}`);
              }

              // ═════════════════════════════════════════════════════════════════
              // V32.8 PERSONA SOVEREIGNTY — Inject promoted phenotypic profile
              // (markers_jsonb) in BOTH render modes — identity is sovereign and
              // applies whether Faithful or Creative. Injected AS PREFIX (not
              // appended), respects QUARANTAINE v18.11.
              // ═════════════════════════════════════════════════════════════════
              const { buildPersonaIdentityBlock, buildPersonaBlock } = await import('../_shared/personaEngine.ts');
              const identityBlock = buildPersonaIdentityBlock(
                humanContext.characterLockProfile.markers_jsonb as never,
                humanContext.characterLockProfile.characterName ?? 'Subject',
              );
              if (identityBlock) {
                recipeCoherentPrompt = `\n[PERSONA IDENTITY — promoted phenotypic profile]\n${identityBlock}\n[END PERSONA IDENTITY]\n` + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 🧬 V32.8 Persona Identity injected (${identityBlock.length} chars)`);
              }

              // ═════════════════════════════════════════════════════════════════
              // V32.8 PERSONA SOVEREIGNTY — GATING DE FER (CREATIVE-ONLY)
              // Style Matrix block (aesthetic / art / clothes / architecture /
              // decor / makeup + positive/negative anchors) is STRICTLY gated to
              // renderMode === 'creative'. Faithful mode NEVER receives a Persona
              // style block. This is the test E4 conformance contract.
              // QUARANTAINE v18.11 + V32.8 Locker Pattern.
              // ═════════════════════════════════════════════════════════════════
              if (renderMode === 'creative') {
                const personaStyleBlock = buildPersonaBlock({
                  characterId: activeCharacterId ?? 'default',
                  characterName: humanContext.characterLockProfile.characterName ?? 'Subject',
                  styleMatrix: humanContext.characterLockProfile.style_matrix as StyleMatrix | null,
                  markers: humanContext.characterLockProfile.markers_jsonb as never,
                });
                if (personaStyleBlock) {
                  recipeCoherentPrompt = `\n${personaStyleBlock}\n[END PERSONA STYLE MATRIX]\n` + recipeCoherentPrompt;
                  console.log(`[Variant ${i}] 🎨 V32.8 Persona Style Matrix injected (CREATIVE-ONLY, ${personaStyleBlock.length} chars)`);
                }
              } else {
                // Diagnostic log to confirm hermetic seal (E4 conformance evidence in prod logs)
                console.log(`[Variant ${i}] 🔒 V32.8 QUARANTAINE: renderMode=faithful — Persona Style Matrix BLOCKED (zero leak)`);
              }
            }

            // ═════════════════════════════════════════════════════════════════
            // v35.5 SECONDARY CHARACTER BLOCKS (Group Photo — Couple/Group category)
            // Compact 1-line format: skin+gender+age+refUrl. No markers_jsonb (no positional mapping).
            // Quarantaine v18.11: style injection is primary-only — secondary = biometric constraints only.
            // ═════════════════════════════════════════════════════════════════
            if (secondaryCharacterProfiles.length > 0) {
              if (isMultiCharacterCompositionMode && secondaryReferenceImages.length === 0) {
                // Fallback: no reference photos available → single-pass with text description only
                const hasSecondaryRef = false;
                const imageStructureNote = hasSecondaryRef
                  ? `INPUT IMAGES: Image 1 = PRIMARY SOURCE (Subject 1's scene to enhance). Image 2 = APPEARANCE REFERENCE for Subject 2 only — do NOT copy its background or composition.`
                  : `INPUT IMAGES: Image 1 = PRIMARY SOURCE (Subject 1's scene to enhance).`;
                const secondaryLines = secondaryCharacterProfiles.map((sc, idx) => {
                  const desc: string[] = [];
                  if (sc.detected_gender) desc.push(sc.detected_gender);
                  if (sc.detected_age_group) desc.push(sc.detected_age_group);
                  if (sc.detected_skin_tone) desc.push(`skin tone: ${sc.detected_skin_tone}`);
                  const refNote = hasSecondaryRef ? ` Match their appearance to Image 2.` : '';
                  return `SUBJECT ${idx + 2} (ADD TO SCENE): ${desc.join(', ')}.${refNote} Compose naturally beside Subject 1, matching scene lighting and scale.`;
                });
                const secondaryBlock = `\n[GROUP COMPOSITION]\n${imageStructureNote}\nSUBJECT 1 (PRIMARY — PRESERVE IDENTITY): Already in Image 1. Keep their face, skin, and position intact — this is the priority.\n${secondaryLines.join('\n')}\nPLACEMENT: Side-by-side or natural group arrangement. Both subjects fully visible.\n[END GROUP COMPOSITION]\n`;
                recipeCoherentPrompt = secondaryBlock + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 👥 v35.7 GROUP COMPOSITION: ${secondaryCharacterProfiles.length} subject(s) to add, ref=${hasSecondaryRef}`);
              } else {
                // Faithful mode: preserve constraints only (no generative addition)
                const secondaryLines = secondaryCharacterProfiles.map((sc, idx) => {
                  const lineParts: string[] = [`SUBJECT ${idx + 2}:`];
                  if (sc.detected_skin_tone) lineParts.push(`skin="${sc.detected_skin_tone}"`);
                  if (sc.detected_gender) lineParts.push(`gender=${sc.detected_gender}`);
                  if (sc.detected_age_group) lineParts.push(`age=${sc.detected_age_group}`);
                  if (sc.reference_photo_url) lineParts.push(`(reference available — preserve identity exactly)`);
                  return lineParts.join(', ') + '.';
                });
                const secondaryBlock = `\n[GROUP SUBJECTS — IDENTITY CONSTRAINTS]\n${secondaryLines.join('\n')}\n[END GROUP SUBJECTS]\n`;
                recipeCoherentPrompt = secondaryBlock + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 👥 v35.5 Secondary character blocks: ${secondaryCharacterProfiles.length} subjects injected`);
              }
            }

            // ═════════════════════════════════════════════════════════════════
            // V35.2 PERSONA STYLE MATRIX — Style-only path (no biometric lock required)
            // Applies style_matrix even for untrained characters (confidence < 0.3).
            // Quarantaine v18.11: Creative-only. Faithful mode NEVER receives this block.
            // Guard: skipped if biometricLockActive (already handled in the block above).
            // ═════════════════════════════════════════════════════════════════
            const personaStyleActive =
              !biometricLockActive &&
              renderMode === 'creative' &&
              characterFeaturesEnabled &&
              !!activeCharacterStyleMatrix;
            if (personaStyleActive) {
              const { buildPersonaBlock: buildPersonaBlockStyleOnly } = await import('../_shared/personaEngine.ts');
              const personaStyleOnlyBlock = buildPersonaBlockStyleOnly({
                characterId: activeCharacterId ?? 'default',
                characterName: activeCharacterNameForStyle ?? 'Subject',
                styleMatrix: activeCharacterStyleMatrix as StyleMatrix | null,
                markers: null,
              });
              if (personaStyleOnlyBlock) {
                recipeCoherentPrompt = `\n${personaStyleOnlyBlock}\n[END PERSONA STYLE MATRIX]\n` + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 🎨 V35.2 Persona Style Matrix injected (style-only path, no biometric lock, ${personaStyleOnlyBlock.length} chars)`);
              }
            } else if (!biometricLockActive && renderMode === 'faithful' && !!activeCharacterStyleMatrix) {
              console.log(`[Variant ${i}] 🔒 V35.2 QUARANTAINE: renderMode=faithful — Style-only Persona Matrix BLOCKED`);
            }

            // =========================================================
            // 👥 v16.0 W2.2: FACE LOCK INJECTION from Gemini face_descriptions
            // S7: Validate face_descriptions schema before injection
            // =========================================================
            // v16.2: Face Lock gated by isHumanCategoryScope (Biometric Scope Controller)
            // v22.0: BIOMETRIC SOVEREIGNTY — Face Lock for ALL human portraits (>= 1), not just groups (> 1)
            if (isHumanCategoryScope && geminiAnalysisData?.face_descriptions?.length >= 1) {
              const validDescriptions = geminiAnalysisData.face_descriptions.filter(
                (fd: { position?: string; distinguishing_features?: string; skin_tone?: string; hair_description?: string }) => fd.position && (fd.distinguishing_features || fd.skin_tone || fd.hair_description)
              );
              if (validDescriptions.length >= 1) {
                const lockLabel = validDescriptions.length === 1 ? 'FACE IDENTITY LOCK v22.0' : 'MULTI-FACE IDENTITY LOCKS v16.0';
                const faceLocksBlock = validDescriptions
                  .map((fd: { position?: string; bone_structure?: string; skin_tone?: string; distinguishing_features?: string; hair_description?: string; approximate_age?: string }, idx: number) =>
                    `[FACE LOCK — SUBJECT ${idx + 1} (${fd.position || 'unknown'})]: ${fd.bone_structure || ''} face, ${fd.skin_tone || ''} skin, ${fd.distinguishing_features || 'no notable features'}. Hair: ${fd.hair_description || 'N/A'}. Age ~${fd.approximate_age || 'unknown'}.`
                  )
                  .join('\n');
                recipeCoherentPrompt = `\n[${lockLabel}]\n${faceLocksBlock}\n[END FACE LOCKS]\n` + recipeCoherentPrompt;
                console.log(`[Variant ${i}] 🔒 v22.0 FACE LOCKS: ${validDescriptions.length} subject(s) injected from Gemini face_descriptions`);
              }
              // S7 fallback: If validation fails, MULTI_SUBJECT_BIOMETRIC_LOCK v16.0 handles it generically
            }

            // =========================================================
            // BUILD PROMPT (Faithful or Creative)
            // =========================================================
            let variantPrompt = "";
            let signatureBlend: SignatureBlendResult | null = null; // v8.0.7: Declared outside for SSE access
            let faithfulDescription = ''; // v24.1: Derivative-aware description for SSE events

            // ═════════════════════════════════════════════════════════════════
            // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — compute creativeSkinPolicy
            // Computed once per variant (here, where humanContext + renderMode +
            // isHumanCategoryScope + persona.art are all accessible). Forwarded
            // to both buildCreativeEngine (Creative path) and getSignatureBlend
            // (Faithful path — no-op effect there but contract clarity).
            // Anti-régression : skipped on stylized art (anime / cartoon / illustration)
            // to avoid contradictory directives (preserve pores vs cel-shaded look).
            // CYBERPUNK is NOT blacklisted — can be photoreal (Blade Runner) OR
            // stylized (cyberpunk anime); only explicit non-photo art keywords trigger skip.
            // ═════════════════════════════════════════════════════════════════
            const V34_STYLIZED_ART_BLACKLIST = [
              'anime', 'manga', 'cartoon', 'illustration', 'cel-shaded', 'cel shaded',
              '2d', 'drawing', 'comic', 'pixar', 'disney', 'ghibli', 'chibi',
              'vector art', 'flat illustration',
            ];
            const v34PersonaArtPrompt = ((humanContext.characterLockProfile?.style_matrix as { art?: { prompt?: string } } | null | undefined)?.art?.prompt ?? '').toLowerCase();
            const v34IsStylizedArt = v34PersonaArtPrompt
              ? V34_STYLIZED_ART_BLACKLIST.some(t => v34PersonaArtPrompt.includes(t))
              : false;
            // Anti-Waxy Alignment (2026-07-01): broadened from Creative-only to also cover
            // Faithful mode. Confirmed safe for signatureBlend.ts's own use of this flag —
            // every one of its 5 technician consumers gates on `renderMode !== 'faithful'`
            // BEFORE ever reading `creativeSkinPolicy?.enabled`, so passing enabled=true for
            // faithful mode has zero effect there (verified by direct read, matches that
            // file's own "no-op effect there" comment). Only meaningfully affects the two
            // uses inside this file: this log, and the V34_CREATIVE_SKIN_NEGATIVES injection
            // below. No strength/intensity value touched.
            const creativeSkinPolicy: { enabled: boolean } = {
              enabled: (renderMode === 'creative' || renderMode === 'faithful') && isHumanCategoryScope && !v34IsStylizedArt,
            };
            if (creativeSkinPolicy.enabled) {
              console.log(`[Variant ${i}] 🛡️ V34.0 SKIN POLICY enabled — renderMode="${renderMode}" derivative="${derivative ?? 'default'}" persona.art="${v34PersonaArtPrompt || '(none)'}"`);
            } else if ((renderMode === 'creative' || renderMode === 'faithful') && isHumanCategoryScope && v34IsStylizedArt) {
              console.log(`[Variant ${i}] 🎨 V34.0 SKIN POLICY skipped — renderMode="${renderMode}" stylized art detected ("${v34PersonaArtPrompt}")`);
            }

            // v28.x Slot Picker: effective blend index defaults to loop position, overridden inside faithful block.
            // Declared here (outer scope) so faithfulDescription IIFE at line ~2927 can access it after the if block.
            let effectiveBlendIndex = i;
            // B4.1: SSE-safe resolved-technician carrier. Declared here (outer scope, beside
            // effectiveBlendIndex/signatureBlend) so it survives to the final SSE send below —
            // unlike _resolvedAutoTech, which is scoped inside the `if (renderMode === 'faithful')`
            // block that follows and goes out of scope well before the SSE send (root cause of the
            // B4 ReferenceError crash). Never reference _resolvedAutoTech outside this if-block.
            let resolvedTechnicianForSSE: TechnicianType | undefined;
            // R1 (2026-07-02): terminal-mandate carrier. Declared here (outer scope,
            // beside effectiveBlendIndex) so the provider dispatcher call below can
            // re-terminalize the Focus Mandate AFTER the adapters' common terminal
            // blocks (AVOID / intensity contract / realism arbitration) — restoring
            // the blueprint rule "Focus Mandate = last instruction, max weight".
            let variantTerminalMandate: string | undefined;
            if (renderMode === 'faithful') {
              // 🛡️ v10.3: Pass category for anatomical safety (human vs object terminology)
              // V29 QUANTUM LOCK FOCUS: build top-3 targets from refinementGoal + secondaryGoals when refinement.
              // Passed to getSignatureBlend → buildQuantumDirective to restrict directive to user-chosen targets
              // and suppress the anti-focus "All 4 variants target every weakness" phrase.
              const refinementTargetsForDirective: string[] | undefined = (isRefinement && refinementGoal)
                ? [
                    refinementGoal.replace('fix_', '').toUpperCase(),
                    ...(secondaryRefinementGoals ?? []).map(sg => sg.goal.replace('fix_', '').toUpperCase()),
                  ]
                : undefined;
              // V30 SEMANTIC WEIGHT PROPAGATION: forward normalized weights so secondary/tertiary accents
              // are injected proportionally into the signature blend philosophy (weight-tier + char budget).
              // Slot Picker: resolve effective blend index from user selection (v28.x)
              const _slotPickerEntry = technicianSlots ? technicianSlots.find(s => s.slotIndex === i) : null;
              effectiveBlendIndex = _slotPickerEntry ? (TECHNICIAN_TO_BLEND_MAP[_slotPickerEntry.technician] ?? i) : i;
              if (_slotPickerEntry) {
                console.log(`[Variant ${i}] 🎯 SLOT PICKER: → ${_slotPickerEntry.technician} (blendIndex=${effectiveBlendIndex})`);
              }
              // Phase B2: Focus + auto guard variables — lifted out of shadow block for B2 resolution.
              const _subLow = (subCategory || '').toLowerCase();
              const _sFocus: FocusCategoryType =
                (_subLow.includes('maquillage') || _subLow.includes('makeup') || _subLow.includes('make-up')) ? 'makeup' :
                (_subLow.includes('coiff') || _subLow.includes('hair') || _subLow.includes('peinado') || _subLow.includes('frisur') || _subLow.includes('penteado') || _subLow.includes('acconciatura')) ? 'hairstyle' :
                (_subLow.includes('background') || _subLow.includes('arrière-plan') || _subLow.includes('arriere-plan')) ? 'background' :
                (subCategory ? 'full_image' : 'none');
              const userRequestedAuto = _slotPickerEntry?.technician === 'auto';
              let _resolvedAutoTech: TechnicianType | null = null;
              let _autoTechScores: Record<string, number> | undefined;
              let _autoRunnerUp: TechnicianType | undefined;
              let _autoTieBreak: boolean | undefined;
              let _autoSkippedInsufficient = false;
              // D1 (2026-07-02): honest flag gating. The DDE plan is computed ONLY when a
              // consumer exists: ENABLE_DYNAMIC_DIRECTIVE_ENGINE=true (shadow observation)
              // OR ENABLE_AUTO_TECHNICIAN=true (selection-only consumer, Phase B2).
              // Prompt injection remains STRUCTURALLY disabled — promptInjectionPosition is
              // the literal type 'none' in signatureBlend.ts; NO flag controls injection.
              if (dynamicDirectiveEnabled || autoTechnicianEnabled) {
                const _sUserTech: 'auto' | TechnicianType = (_slotPickerEntry?.technician ?? 'sculptor') as 'auto' | TechnicianType;
                const _sPlan: DynamicTechnicianDirectivePlan = buildDirectivePlan(
                  geminiAnalysisData as Record<string, unknown> | null,
                  _sFocus,
                  _sUserTech,
                  autoTechnicianEnabled,
                );
                console.log(`[Variant ${i}] 🎯 DIRECTIVE_ENGINE_SHADOW`, {
                  selectedFocus: _sPlan.selectedFocus,
                  userSelectedTechnician: _sPlan.userSelectedTechnician,
                  resolvedTechnician: _sPlan.resolvedTechnician,
                  isAutoMode: _sPlan.isAutoMode,
                  technicianScores: _sPlan.technicianScores,
                  runnerUpTechnician: _sPlan.runnerUpTechnician,
                  tieBreakApplied: _sPlan.tieBreakApplied,
                  tieBreakMethod: _sPlan.tieBreakMethod,
                  detectedFindings: _sPlan.detectedFindings,
                  focusFilteredFindings: _sPlan.focusFilteredFindings,
                  selectedActions: _sPlan.selectedActions,
                  rejectedFindings: _sPlan.rejectedFindings,
                  conflictPreflight: _sPlan.conflictPreflight,
                  averageConfidence: _sPlan.averageConfidence,
                  averageSeverityWeight: _sPlan.averageSeverityWeight,
                  focusRelevanceBoostActive: _sPlan.focusRelevanceBoostActive,
                  biometricLockActive: _sPlan.biometricLockActive,
                  promptInjectionPosition: 'none' as const,
                  promptInjectionEnabled: false as const,
                  computeReason: dynamicDirectiveEnabled && autoTechnicianEnabled ? 'both_flags' as const
                    : dynamicDirectiveEnabled ? 'shadow_observation' as const
                    : 'auto_technician_consumer' as const,
                  actionCount: _sPlan.actionCount,
                  dynamicDirectiveEnabled,
                  autoTechnicianEnabled,
                });
                // Phase B2: capture resolution data (triple-gate: enabled + auto + isAutoMode + sufficient findings)
                if (autoTechnicianEnabled && userRequestedAuto && _sPlan.isAutoMode) {
                  if (Array.isArray(_sPlan.selectedActions) && _sPlan.selectedActions.length > 0) {
                    _resolvedAutoTech = _sPlan.resolvedTechnician;
                    resolvedTechnicianForSSE = _sPlan.resolvedTechnician; // B4.1: mirrored write to the outer-scope SSE-safe carrier
                    _autoTechScores = _sPlan.technicianScores;
                    _autoRunnerUp = _sPlan.runnerUpTechnician;
                    _autoTieBreak = _sPlan.tieBreakApplied;
                  } else {
                    _autoSkippedInsufficient = true;
                  }
                }
              } else {
                // D1: no consumer for the DDE plan — computation skipped (honest gating).
                console.log(`[Variant ${i}] 🎯 DDE_SKIPPED_NO_CONSUMER`, {
                  dynamicDirectiveEnabled,
                  autoTechnicianEnabled,
                  promptInjectionPosition: 'none' as const,
                  promptInjectionEnabled: false as const,
                });
              }
              // Phase B2: Auto disabled fallback log (auto received but ENABLE_AUTO_TECHNICIAN=false)
              if (userRequestedAuto && !autoTechnicianEnabled) {
                console.log(`[Variant ${i}] AUTO_DISABLED_FALLBACK`, {
                  variantIndex: i,
                  slotIndex: _slotPickerEntry?.slotIndex ?? i,
                  userSelectedTechnician: 'auto' as const,
                  autoTechnicianEnabled: false,
                  fallbackBlendIndex: effectiveBlendIndex,
                  selectedFocus: _sFocus,
                  promptInjectionPosition: 'none' as const,
                });
              }
              // Phase B2: Auto resolution skipped — insufficient analysis evidence (no usable findings)
              if (_autoSkippedInsufficient) {
                console.log(`[Variant ${i}] AUTO_RESOLUTION_SKIPPED_INSUFFICIENT_ANALYSIS`, {
                  variantIndex: i,
                  selectedFocus: _sFocus,
                  userSelectedTechnician: 'auto' as const,
                  fallbackBlendIndex: effectiveBlendIndex,
                  autoTechnicianEnabled: true,
                  reason: 'missing_or_empty_analysis_findings' as const,
                  promptInjectionPosition: 'none' as const,
                });
              }
              // Phase B2: Auto resolution — promote effectiveBlendIndex to resolved technician
              if (_resolvedAutoTech !== null) {
                const _prevBlend = effectiveBlendIndex;
                effectiveBlendIndex = TECHNICIAN_TO_BLEND_MAP[_resolvedAutoTech] ?? effectiveBlendIndex;
                console.log(`[Variant ${i}] 🤖 AUTO_RESOLVED`, {
                  variantIndex: i,
                  selectedFocus: _sFocus,
                  userSelectedTechnician: 'auto' as const,
                  resolvedTechnician: _resolvedAutoTech,
                  previousBlendIndex: _prevBlend,
                  finalBlendIndex: effectiveBlendIndex,
                  technicianScores: _autoTechScores,
                  runnerUpTechnician: _autoRunnerUp,
                  tieBreakApplied: _autoTieBreak,
                  ddePlanUsedFor: 'selection_only' as const,
                  promptInjectionEnabled: false as const,
                  dynamicDirectiveEnabled,
                  autoTechnicianEnabled,
                });
              }
              signatureBlend = getSignatureBlend(effectiveBlendIndex, geminiAnalysisData, derivative, intensityMode, removalPoints, category, renderMode, refinementTargetsForDirective, derivativeWeightsNormalized, creativeSkinPolicy);

              // ── [RuntimeDiag] BLOCK 3 — QUANTUM_DIRECTIVE ────────────────────────────
              {
                const _rtdQdLines = signatureBlend?.quantumDirective ? signatureBlend.quantumDirective.split('\n').filter(Boolean).length : 0;
                const _rtdTechId = (signatureBlend?.philosophy || '').split(':')[0].trim() || 'unknown';
                console.log(`[Variant ${i}] [RuntimeDiag] QD: isRefinement=${isRefinement}, refinementTargets=${refinementTargetsForDirective ? 'SET' : 'UNDEFINED'}, weaknessCount=unknown, qdLines=${_rtdQdLines}, qdChars=${signatureBlend?.quantumDirective?.length ?? 0}, techId="${_rtdTechId}"`);
              }
              // ─────────────────────────────────────────────────────────────────────────
              // [SlotPickerRuntime] combined routing verification (v28.1)
              {
                const _spPhilosophy = (signatureBlend?.philosophy || '').split(':')[0].trim() || 'UNKNOWN';
                const _spSelected = _slotPickerEntry ? _slotPickerEntry.technician : 'default';
                const _spExpected = _slotPickerEntry ? _slotPickerEntry.technician.toUpperCase() : '';
                const _spMismatch = _slotPickerEntry && !userRequestedAuto && _spPhilosophy !== _spExpected;
                console.log(`[SlotPickerRuntime] slot=${i} selected=${_spSelected} effectiveBlendIndex=${effectiveBlendIndex} techId=${_spPhilosophy}${_spMismatch ? ' ⚠️MISMATCH' : ''}`);
              }

              // 🔬 M3.3: Deblur scope lock — Full Image + Background only
              const normalizedSubCategoryForDeblurGate = (subCategory || '').toLowerCase();
              const isDeblurAllowedFocus =
                /background|arrière-plan|arriere-plan|full image|full-image|image complète|image complete/.test(normalizedSubCategoryForDeblurGate);
              variantPrompt = buildFaithfulPrompt({
                variantIndex: effectiveBlendIndex,
                signatureBlend,
                coherentPrompt: recipeCoherentPrompt,
                recipeContext: '', // v18.9: Faithful mode — creative recipe description purged. Only coherentPrompt (technical diagnosis) + signatureBlend (ZONE_SYSTEM) drive the retouch.
                intensity: intensityMode,
                skinTone: isHumanCategoryScope ? geminiAnalysisData?.detected_skin_tone : undefined, // v16.2: Biometric Scope
                category,
                subCategory,   // v8.0.19: For SCENE_LOCK - focus area
                framingType,   // v8.0.19: For SCENE_LOCK - only Full Image gets lock
                // 🎯 v9.6 PRO TOOLS: Magic Eraser & Outpainting
                removalPoints,
                targetAspectRatio,
                originalAspectRatio: effectiveOriginalRatio,  // 🎨 v12.1: Use effective ratio (may be swapped by Master Canvas)
                // 📸 v10.15 FIX: Pass detected_framing for intelligent outpainting scaling
                detected_framing: geminiAnalysisData?.detected_framing,
                // 🔬 QUANTUM SCORING v2.0: Refinement parameters for corrective passes
                isRefinement,
                refinementGoal,
                refinementDiagnosis,
                secondaryRefinementGoals, // v25.1: Multi-criteria top 3
                // 👥 v9.6.8c: Person count for group deblur with SMART FALLBACK
                // If Gemini doesn't return person_count, infer from category/subCategory
                personCount: (() => {
                  const geminiCount = geminiAnalysisData?.person_count;
                  if (geminiCount && geminiCount > 0) {
                    console.log(`[Variant ${i}] 👥 PERSON COUNT from Gemini: ${geminiCount}`);
                    return geminiCount;
                  }
                  // SMART FALLBACK: Infer from category + subCategory
                  const catLower = category.toLowerCase();
                  const subCatLower = (subCategory || '').toLowerCase();
                  // Check for group indicators in category OR subCategory
                  const isGroupIndicator = catLower.includes('group') || catLower.includes('groupe') ||
                                           subCatLower.includes('group') || subCatLower.includes('groupe') ||
                                           subCatLower.includes('composition');
                  const isCoupleIndicator = catLower.includes('couple');
                  if (isGroupIndicator) {
                    console.log(`[Variant ${i}] 👥 PERSON COUNT FALLBACK: 5 (group detected in category/subCategory)`);
                    return 5; // Assume 5 for groups
                  }
                  if (isCoupleIndicator) {
                    console.log(`[Variant ${i}] 👥 PERSON COUNT FALLBACK: 2 (couple category detected)`);
                    return 2; // Assume 2 for couples
                  }
                  console.log(`[Variant ${i}] 👥 PERSON COUNT FALLBACK: 1 (default)`);
                  return 1;
                })(),
                // 👥 v9.6.9: Blur detection based on Gemini diagnosis only
                // Don't force blur - let Gemini decide, then apply balanced restoration
                // 🔬 M3.3: Deblur scope locked to Full Image + Background (Makeup + Hair → PRESERVE MODE)
                isBlurrySource: isDeblurAllowedFocus && (
                                  geminiAnalysisData?.technical_diagnosis?.sharpness === 'soft' ||
                                  geminiAnalysisData?.technical_diagnosis?.sharpness === 'motion_blur' ||
                                  geminiAnalysisData?.technical_diagnosis?.sharpness === 'out_of_focus'
                                ),
                // 🎨 v12.9.15: Master Canvas flag for anti-frame instructions
                masterCanvasUsed: requiresMasterCanvas,
                // 🔬 v18.1→v28.0: Faithful Derivative Context Engine (étage 2.5)
                // v28.0 fix: use PRIMARY derivative (highest weight), not derivatives[0] (arbitrary list order)
                derivative: derivative || (derivatives && derivatives.length > 0 ? derivatives[0] : undefined),
                derivativeWeights: derivativeWeightsNormalized.length >= 2
                  ? Object.fromEntries(derivativeWeightsNormalized.map(dw => [dw.derivative, dw.weight]))
                  : undefined,
              });

              console.log(`[Variant ${i}] 🛡️ FAITHFUL prompt built (${variantPrompt.length} chars)`);

              // ── [RuntimeDiag] BLOCK 2 — RESTORATION_GATE ─────────────────────────────
              {
                const _rtdSharpness = geminiAnalysisData?.technical_diagnosis?.sharpness ?? 'null';
                const _rtdIsBlurry = ['soft', 'motion_blur', 'out_of_focus'].includes(_rtdSharpness);
                console.log(`[Variant ${i}] [RuntimeDiag] RESTORATION_GATE: sharpness="${_rtdSharpness}", hasGeminiAnalysis=${!!geminiAnalysisData}, isBlurrySource=${_rtdIsBlurry}, restorationMode="${_rtdIsBlurry ? 'DEBLUR' : 'PRESERVE'}", requiresMasterCanvas=${requiresMasterCanvas ?? 'unknown'}`);
              }
              // ─────────────────────────────────────────────────────────────────────────

              // P0 REFINEMENT PRECISION ANCHOR — injected after faithfulEngine, before Fusion Bridge.
              // Adds quantified score anchors that faithfulEngine never receives from granularDiagnostic:
              //   TARGETS: "depth_bokeh: 6.2/10 → achieve ≥7.2" (current score + +1.0 increment)
              //   FLOORS:  "color_harmony: 7.2/10 → hold ≥7.2" (zero regression tolerated)
              if (isRefinement && refinementGoal && granularDiagnostic) {
                const precisionAnchor = buildRefinementPrecisionAnchor(
                  refinementGoal,
                  secondaryRefinementGoals,
                  granularDiagnostic,
                );
                if (precisionAnchor) {
                  variantPrompt = `${variantPrompt}\n\n${precisionAnchor}`;
                  console.log(`[P0-Anchor][Variant ${i}] PRECISION ANCHOR injected (${precisionAnchor.length} chars)`);
                }
              }
            } else {
              // 🔀 v23.0: Compute blend BEFORE creative engine so palette is available
              if (derivativeWeightsNormalized.length >= 2 && !blendedProfile) {
                blendedProfile = blendDerivatives({
                  weights: derivativeWeightsNormalized,
                  intensityMode,
                  renderMode: renderMode as 'faithful' | 'creative',
                  category,
                  framingType: framingType as string,
                  focus: subCategory,
                  skinTone: isHumanCategoryScope ? geminiAnalysisData?.detected_skin_tone : undefined,
                });
              }

              const engine = buildCreativeEngine({
                variantIndex: i,
                intensity: intensityMode,
                derivative,
                category,
                framingType: framingType,
                lightingConditions: geminiAnalysisData?.lighting_conditions,
                skinTone: isHumanCategoryScope ? geminiAnalysisData?.detected_skin_tone : undefined, // v16.2: Biometric Scope
                recipeContext: recipeDescription,
                coherentPrompt: recipeCoherentPrompt,
                // v9.6.14: CREATIVE ERASER - Pass removal points for generative fill
                removalPoints: removalPoints,
                // 🔀 v19.0: Pass blended profile for multi-derivative palette fusion
                blendedProfile: blendedProfile,
                // 🎯 V30.0: Forward normalized weights so motor vocabs append weight-aware accents
                derivativeWeights: derivativeWeightsNormalized,
                // 🛡️ V34.0 CREATIVE DERMAL RESTORATION — gates dzp.creativeSkinGoal injection in EXPRESSION_ANCHOR
                creativeSkinPolicy,
              });

              variantPrompt = engine.fullDirective;

              // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — DERIVATIVE CONTRACT at TOP of Creative prompt
              // (highest-attention position). blendedProfile.contextualPrompt devient son développement logique.
              if (derivativeWeightsNormalized && derivativeWeightsNormalized.length >= 2 && renderMode === 'creative') {
                const contract = buildDerivativeContract(derivativeWeightsNormalized);
                if (contract) {
                  variantPrompt = `${contract}\n\n${variantPrompt}`;
                  console.log(`[Variant ${i}] 🎯 V30 DERIVATIVE CONTRACT prepended to Creative prompt (${contract.length} chars)`);
                }
              }

              // 🔀 v23.0: PREPEND proportional blend (high-attention position) — Creative only
              // V30: now AFTER the DERIVATIVE CONTRACT — contextualPrompt is the logical development
              if (blendedProfile?.contextualPrompt && renderMode === 'creative') {
                variantPrompt = variantPrompt.includes('DERIVATIVE BLEND CONTRACT')
                  ? variantPrompt.replace(/\n\n/, `\n\n🧠 PROPORTIONAL BLEND (${blendedProfile.summary}):\n${blendedProfile.contextualPrompt}\n\n`)
                  : `🧠 PROPORTIONAL BLEND (${blendedProfile.summary}):\n${blendedProfile.contextualPrompt}\n\n${variantPrompt}`;
                console.log(`[Variant ${i}] 🔀 v23.0 Proportional blend PREPENDED: ${blendedProfile.summary}`);
              }

              // 🎯 V30.0 WEIGHT REMINDER END (dual injection) — Creative path
              if (derivativeWeightsNormalized && derivativeWeightsNormalized.length >= 2 && renderMode === 'creative') {
                const reminder = buildWeightReminderEnd(derivativeWeightsNormalized);
                if (reminder) {
                  variantPrompt = `${variantPrompt}\n\n${reminder}`;
                  console.log(`[Variant ${i}] 🎯 V30 WEIGHT REMINDER END appended (${reminder.length} chars)`);
                }
              }

              console.log(`[Variant ${i}] 🎨 CREATIVE prompt built (${variantPrompt.length} chars)`);
            }

            // =========================================================
            // 🧠 v18.5 Axe C / v18.11 FAITHFUL QUARANTINE
            // FAITHFUL: Fusion Bridge only — no DA Mood Targets, no context preamble.
            //   RÈGLE D'OR: last words of faithful prompt = precision locks, not mood descriptions.
            //   The engine (BIOMETRIC_LOCK + ZONE_SYSTEM + SKIN_PROTECTION) is self-sufficient.
            //   Only the TECHNICIAN FUSION hint is injected: short, technical, derivative-aware.
            // CREATIVE: Full contextual deployment — preamble + mood targets + fusion (unchanged).
            // =========================================================
            if (derivative && geminiAnalysisData) {
              try {
                const envType = String(geminiAnalysisData.environment_type || '');
                const lightingConditions = String((geminiAnalysisData as Record<string, unknown>).lighting_conditions || '');

                // v18.5 Axe A3: Infer weather/time_of_day/scene_type from available Gemini data
                const weatherInference = (): string => {
                  if (lightingConditions === 'backlit') return 'sunny';
                  if (lightingConditions === 'harsh_shadows') return 'sunny';
                  if (lightingConditions === 'well_lit' && envType.includes('outdoor')) return 'sunny';
                  if (lightingConditions === 'low_light') return 'overcast';
                  const lightingStr = String(geminiAnalysisData.lighting_type || '');
                  if (lightingStr.includes('golden_hour') || lightingStr.includes('golden')) return 'golden_hour';
                  if (lightingStr.includes('overcast') || lightingStr.includes('cloudy')) return 'overcast';
                  return 'unknown';
                };
                const timeOfDayInference = (): string => {
                  const lightingStr = String(geminiAnalysisData.lighting_type || '');
                  if (lightingConditions === 'backlit' || lightingStr.includes('golden')) return 'golden_hour';
                  if (lightingConditions === 'low_light') return 'evening';
                  if (lightingConditions === 'well_lit') return 'day';
                  return 'unknown';
                };

                const imageCtx: ImageContext = {
                  background: envType || 'indoor',
                  environment: envType || 'professional',
                  lighting: String(geminiAnalysisData.lighting_type || 'natural'),
                  setting: envType.toLowerCase().includes('outdoor') ? 'outdoor' : 'indoor',
                  weather: weatherInference(),
                  time_of_day: timeOfDayInference(),
                  scene_type: envType === 'outdoor' ? 'exterior' : envType === 'studio' ? 'studio' : envType === 'indoor' ? 'interior' : 'unknown',
                };

                if (renderMode === 'faithful' && signatureBlend) {
                  // v27.x: Magic Eraser must remain local; technician reinforcement still applies outside removal zones.
                  // No mood injection exists in this faithful bridge block, so the old removalPoints guard was overbroad.
                  // v18.11 FAITHFUL QUARANTINE: engine is self-sufficient — inject ONLY the Fusion Bridge.
                  // Short, technical, derivative-aware. No mood descriptions. No DA vocab.
                  const techId = (signatureBlend.philosophy || '').split(':')[0].trim(); // SCULPTOR | COLORIST | OPTICIAN | RESTORER
                  const techKeyMap: Record<string, 'v1' | 'v2' | 'v3' | 'v4' | 'v5'> = { SCULPTOR: 'v1', COLORIST: 'v2', OPTICIAN: 'v3', RESTORER: 'v4', LUMINIST: 'v5' };
                  const fusionTechKey = techKeyMap[techId] || 'v1';
                  if (!techKeyMap[techId]) {
                    console.warn(`[Variant ${i}] ⚠️ M2: Fusion Bridge fallback — techId="${techId}" not in techKeyMap → using 'v1'. Check philosophy parse: "${(signatureBlend.philosophy || '').substring(0, 40)}..."`);
                  }

                  // 🔀 v27.0: Proportional Fusion Bridge — weighted CCT + blended goalTag
                  let cctValue: number;
                  let goalTag: string;
                  let derLabel: string;

                  if (derivativeWeightsNormalized.length >= 2) {
                    // Multi-derivative: weighted CCT average + blended goalTags
                    let weightedCCT = 0;
                    const goalParts: string[] = [];
                    const labelParts: string[] = [];
                    for (const dw of derivativeWeightsNormalized) {
                      const dzp = getDerivativeZonePriority(dw.derivative);
                      const derCCT = 5500 + (dzp.warmthShift || 0);
                      weightedCCT += derCCT * (dw.weight / 100);
                      const goal = dzp.faithfulGoals?.[fusionTechKey] || dzp.faithfulGoal || '';
                      if (goal) {
                        goalParts.push(`[${Math.round(dw.weight)}%] ${goal}`);
                      }
                      labelParts.push(`${dw.derivative}(${Math.round(dw.weight)}%)`);
                    }
                    cctValue = Math.round(weightedCCT);
                    goalTag = goalParts.length > 0 ? ` Target: ${goalParts.join(' + ')}.` : '';
                    derLabel = labelParts.join(' + ');
                    console.log(`[Variant ${i}] 🔗 v27.0 Faithful Fusion Bridge BLEND — ${techId} × ${derLabel} @ ${cctValue}K`);
                  } else {
                    // Single derivative: original v18.1 behavior
                    const der = derivative;
                    const dzpFusion = getDerivativeZonePriority(der);
                    cctValue = 5500 + (dzpFusion.warmthShift || 0);
                    const goal = dzpFusion.faithfulGoals?.[fusionTechKey] || dzpFusion.faithfulGoal || '';
                    goalTag = goal ? ` Target: ${goal}.` : '';
                    derLabel = der;
                    console.log(`[Variant ${i}] 🔗 v18.1 Faithful Fusion Bridge — ${techId} × ${der} @ ${cctValue}K`);
                  }

                  // v27.1: Focus-aware Fusion Bridge — per-technician × per-focus × per-intensity
                  // When user chooses a specific focus (Makeup/Hair), EVERY technician must execute
                  // that focus through their own school, at the chosen intensity level.
                  // This is the LAST line of the prompt (max positional weight).
                  const fusionSubLower = (subCategory || '').toLowerCase();
                  const fusionIsMakeupFocus = fusionSubLower.includes('maquillage') || fusionSubLower.includes('makeup') || fusionSubLower.includes('make-up');
                  const fusionIsHairFocus = fusionSubLower.includes('coiff') || fusionSubLower.includes('hair') || fusionSubLower.includes('peinado') || fusionSubLower.includes('frisur');
                  // Accent-stripped version for accent-safe detection (covers 'arrière', 'complète', etc.)
                  const fusionSubNormalized = fusionSubLower.normalize('NFD').replace(/[̀-ͯ]/g, '');
                  const fusionIsBackgroundFocus =
                    fusionSubNormalized.includes('arriere') ||    // FR: 'arrière-plan'
                    fusionSubNormalized.includes('background') || // EN (if not normalized by frontend)
                    fusionSubNormalized.includes('fondo') ||      // ES
                    fusionSubNormalized.includes('hintergrund') || // DE
                    fusionSubNormalized.includes('fundo') ||      // PT
                    fusionSubNormalized.includes('sfondo');       // IT
                  const fusionIsFullImageFocus =
                    fusionSubNormalized.includes('full') ||       // EN: 'full image'
                    fusionSubNormalized.includes('complet') ||    // FR: 'photo complete', 'image complete' + ES/PT/IT: 'completa'
                    fusionSubNormalized.includes('vollbild') ||   // DE
                    fusionSubNormalized.includes('entier') ||     // FR: 'image entiere'
                    fusionSubNormalized.includes('global');       // generic holistic label

                  // ── FOCUS MANDATE SYSTEM ──────────────────────────────────────────
                  // Each technician interprets the user's focus through their specialty.
                  // Intensity-aware: intense = dramatic visible change, balanced = visible natural, subtle = imperceptible
                  let focusMandate = '';
                  if (fusionIsMakeupFocus) {
                    const makeupByIntensity: Record<string, Record<string, string>> = {
                      intense: {
                        SCULPTOR: 'MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — sculpt cosmetic depth through luminosity where facial structure appears flat or undefined. Accentuate cheekbone light, jaw shadow, nose bridge clarity — only where definition is visually lacking. Coverage calibrated to the existing skin base. Skin tone stays unchanged. Facial structure remains identical.',
                        COLORIST: 'MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — skin tone stays unchanged and facial identity remains natural. Treat this as real cosmetic product application: add visible lipstick or tinted lip color, clearly visible cheek blush, and noticeable eyeshadow color on the eyelid surface where the face supports it — eyelid/eyeshadow area only. Iris color, iris hue, iris saturation, pupil and sclera UNCHANGED. No contact lens effect. Colors stay undertone-compatible and subject-appropriate. Cosmetic color payoff must be unmistakably visible.',
                        OPTICIAN: 'MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — define makeup edges with sharp natural clarity where they appear soft or undefined. Crisp eyeliner, clean lash definition, shaped brow arch, precise lip line. Definition applied only where cosmetic edges genuinely benefit. Naturally soft facial zones stay intact.',
                        RESTORER: 'MANDATORY MAKEUP: SKIN CANVAS RESTORER — refine the cosmetic base where foundation appears uneven, heavy, or artificial. Cosmetic texture reads as real product blended into real skin. Smooth pigment integration, natural surface polish, pore-preserving finish. Skin identity and original tone stay intact.',
                        LUMINIST: 'MANDATORY MAKEUP: EXPOSURE RECOVERY ARTIST — correct eyelid and cosmetic zone exposure only where genuinely underexposed or overlit by backlight. Restore visibility of existing makeup where shadow has obscured it. Eyelid and eyeshadow surface only — never alter iris color, iris hue, iris saturation, pupil or sclera. No contact lens effect. No artificial iris glow. Skin tone and cosmetic product color unchanged.',
                      },
                      balanced: {
                        SCULPTOR: 'MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — apply moderate cosmetic luminosity where facial zones benefit from gentle lift. Soft cheekbone highlight, light nose shadow, subtle jawline clarity. Visible but natural. Facial structure remains identical, skin tone stays unchanged. Already-balanced zones preserved.',
                        COLORIST: 'MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — skin tone stays unchanged and facial identity remains natural. Apply real cosmetic color with natural but noticeable payoff: soft lip color, gentle visible blush, and soft cosmetic eyelid tone where suitable — eyelid/eyeshadow surface only. Iris color, iris hue, iris saturation, pupil and sclera UNCHANGED. No contact lens effect. Colors stay undertone-compatible and subject-appropriate. Makeup reads as visible cosmetic enhancement.',
                        OPTICIAN: 'MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — clean and define makeup edges to a polished natural state. Defined eyeliner, groomed mascara, shaped brows. Edge clarity applied where blur is visible. Naturally soft facial features stay intact.',
                        RESTORER: 'MANDATORY MAKEUP: SKIN CANVAS RESTORER — improve the cosmetic base to a natural, even finish where texture appears uneven. Seamless foundation blend, balanced coverage. Cosmetic texture reads as genuine skin enhancement. Natural pore texture and skin identity stay intact.',
                        LUMINIST: 'MANDATORY MAKEUP: EXPOSURE RECOVERY ARTIST — gently correct cosmetic zone luminance where backlight or shadow has reduced makeup visibility. Restore what was there — do not add new cosmetic product. Eyelid surface only. Iris color, iris hue, iris saturation, pupil and sclera UNCHANGED. No contact lens effect. Natural cosmetic visibility recovered.',
                      },
                      subtle: {
                        SCULPTOR: 'MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — apply the lightest cosmetic luminosity where a hint of highlight or shadow would improve natural presence. Imperceptible placement, invisible to the untrained eye. All existing facial zones and natural appearance stay intact.',
                        COLORIST: 'MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — refine cosmetic color at the most imperceptible level. Slight lip warmth, minimal blush presence where clearly absent. Color stays subject-appropriate and entirely natural. Enhancement reads as the subject at their most radiant.',
                        OPTICIAN: 'MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — add the lightest definition where makeup edges appear softened or ungroomed. Minimal lash presence, light brow grooming only. All natural softness and facial character stay intact.',
                        RESTORER: 'MANDATORY MAKEUP: SKIN CANVAS RESTORER — preserve and refine existing cosmetic texture at the subtlest level. Smooth only where the skin base appears uneven. Any refinement is imperceptible. Cosmetic surface stays fully natural, only slightly more polished.',
                        LUMINIST: 'MANDATORY MAKEUP: EXPOSURE RECOVERY ARTIST — minimal cosmetic zone luminance correction only where shadow is clearly present. Imperceptible adjustment. Iris color, iris hue, iris saturation, pupil and sclera UNCHANGED. No contact lens effect. All natural appearance preserved.',
                      },
                    };
                    const intensityMap = makeupByIntensity[intensityMode] || makeupByIntensity.balanced;
                    focusMandate = intensityMap[techId] || intensityMap.COLORIST;
                  } else if (fusionIsHairFocus) {
                    const hairByIntensity: Record<string, Record<string, string>> = {
                      intense: {
                        SCULPTOR: 'MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — build visible dimensional hair volume where flatness or lack of structure is clearly evident. Lift silhouette through layered light and shadow depth. Original haircut shape, hair length, and hairline stay fixed. Hair reads as natural scalp-rooted volume, genuinely improved.',
                        COLORIST: 'MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — maximize tonal richness and natural shine where hair appears dull or flat. Deepen highlight-lowlight variation and amplify natural luminosity. Hair color remains exactly the same. Hair reads as the same color, visibly richer and more alive.',
                        OPTICIAN: 'MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — clarify hair-to-background edge definition and strand separation where softness or blur is evident. Clean hair outline, natural strand visibility, controlled flyaway edges. Hair boundary stays natural and organic. Original haircut, color, and texture character preserved.',
                        RESTORER: 'MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — repair hair texture where frizz, dryness, breakage, or flatness are clearly visible. Tame flyaways, restore natural smoothness, reduce damaged strand appearance. Very visible improvement on degraded zones only. Original haircut structure, hairline position, and hair identity stay intact throughout.',
                        LUMINIST: 'MANDATORY HAIRSTYLE: BACKLIGHT HAIR RECOVERY ARTIST — recover hair detail and strand definition where backlight or strong top-light has caused blown highlights or lost shadow texture. Compress overexposed rim zones only where genuinely blown. Hair color and hue stay unchanged. No artificial rim glow, no synthetic halo, no fake backlight rim. Natural hair luminance boundary restored.',
                      },
                      balanced: {
                        SCULPTOR: 'MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — improve hair volume and dimensional light depth where natural flatness is visible. Add layered depth and soft silhouette lift. Original haircut shape, hair length, and hairline stay unchanged.',
                        COLORIST: 'MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — enhance natural hair shine and tonal depth for a healthy, luminous appearance. Balanced highlight-lowlight warmth. Hair color remains exactly the same — natural shine enhancement only.',
                        OPTICIAN: 'MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — improve visible strand definition and hair-to-background clarity to a clean, natural state. Moderate flyaway control, natural strand readability. Result reads as natural and organic. Original color, haircut, and natural texture preserved.',
                        RESTORER: 'MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — restore natural hair texture to a smooth, healthy appearance where frizz or dullness is visible. Moderate strand smoothing and flyaway taming. Original haircut, hair color, and natural character stay intact.',
                        LUMINIST: 'MANDATORY HAIRSTYLE: BACKLIGHT HAIR RECOVERY ARTIST — naturally balance hair luminance where backlight has created excessive rim or blown the hair silhouette. Moderate highlight compression where truly overexposed. Hair color and hue unchanged. No artificial rim glow, no halo artifact.',
                      },
                      subtle: {
                        SCULPTOR: 'MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — add the slightest dimensional lift where hair appears notably flat. Imperceptible volume enhancement only. Original haircut shape, hair length, and hairline stay exactly as-is.',
                        COLORIST: 'MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — add subtle luminosity where hair appears slightly dull. Hair color remains exactly the same — shine enhancement only. Hair reads as the same color, slightly more alive.',
                        OPTICIAN: 'MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — lightly clarify soft hair edges and small flyaways where blur is noticeable. Minimal definition only. Natural strand character, haircut shape, and color stay intact.',
                        RESTORER: 'MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — apply minimal texture refinement where dryness or frizz is clearly present. Light surface smoothing only. All natural hair character stays intact.',
                        LUMINIST: 'MANDATORY HAIRSTYLE: BACKLIGHT HAIR RECOVERY ARTIST — minimal hair highlight correction only where clearly blown by backlight. Imperceptible. Hair color and all natural character preserved. No artificial rim, no halo.',
                      },
                    };
                    const intensityMap = hairByIntensity[intensityMode] || hairByIntensity.balanced;
                    focusMandate = intensityMap[techId] || intensityMap.RESTORER;
                  } else if (fusionIsBackgroundFocus) {
                    const backgroundByIntensity: Record<string, Record<string, string>> = {
                      intense: {
                        SCULPTOR: 'MANDATORY BACKGROUND: LIGHT SEPARATION ARCHITECT — create strong subject-background light separation. Background falls back visually through controlled luminosity contrast while the subject stands forward naturally. Preserve scene geometry, identity, pose, and clothing.',
                        COLORIST: 'MANDATORY BACKGROUND: ENVIRONMENT HARMONIZER — strongly harmonize background color and light with the subject. Reduce chaotic hues, distracting color patches, and visual clutter. Make the environment feel intentional and premium without replacing the scene.',
                        OPTICIAN: 'MANDATORY BACKGROUND: EDGE & DEPTH SEPARATOR — build crisp subject-background readability. Clean visual edges, calmer background complexity, stronger depth, and premium subject prominence. No cutout effect, no halo, no geometry change.',
                        RESTORER: 'MANDATORY BACKGROUND: SPACE CLEANER — aggressively reduce visible background distractions, clutter, harsh patches, and messy textures. Background becomes cleaner, calmer, and more premium while preserving the original scene structure.',
                        LUMINIST: 'MANDATORY BACKGROUND: EV BACKGROUND CONTROLLER — manage background luminance where backlight, strong sun, or window light has blown the scene behind the subject. Compress overexposed background zones only where genuinely blown. Background tone believable and contained — not crushed to gray, not blown to white. No fake HDR. Subject exposure unchanged. No subject relighting leakage.',
                      },
                      balanced: {
                        SCULPTOR: 'MANDATORY BACKGROUND: LIGHT SEPARATION ARCHITECT — improve subject-background light separation naturally. Moderate luminosity contrast, calmer background presence, and clearer subject depth. Preserve identity, pose, clothing, and scene geometry.',
                        COLORIST: 'MANDATORY BACKGROUND: ENVIRONMENT HARMONIZER — harmonize background tones with the subject. Reduce color distractions, improve scene unity, and create a cleaner premium environment without changing the scene.',
                        OPTICIAN: 'MANDATORY BACKGROUND: EDGE & DEPTH SEPARATOR — improve natural subject-background readability. Cleaner edges, calmer visual complexity, and stronger depth perception. No artificial separation or halo.',
                        RESTORER: 'MANDATORY BACKGROUND: SPACE CLEANER — reduce background clutter and distracting textures. The environment appears cleaner and calmer while the subject remains unchanged.',
                        LUMINIST: 'MANDATORY BACKGROUND: EV BACKGROUND CONTROLLER — balance background luminance naturally where overexposed by backlight. Moderate highlight compression behind subject. Background reads as believable scene, not gray or artificial. No HDR. No subject relighting leakage.',
                      },
                      subtle: {
                        SCULPTOR: 'MANDATORY BACKGROUND: LIGHT SEPARATION ARCHITECT — apply minimal background light separation only. Slightly calmer background and subtly clearer subject presence. Imperceptible without close comparison.',
                        COLORIST: 'MANDATORY BACKGROUND: ENVIRONMENT HARMONIZER — apply subtle background tone cleanup. Slightly smoother subject-scene color harmony with no visible color shift.',
                        OPTICIAN: 'MANDATORY BACKGROUND: EDGE & DEPTH SEPARATOR — apply minimal background readability improvement. Slightly cleaner subject presence with no visible edge manipulation.',
                        RESTORER: 'MANDATORY BACKGROUND: SPACE CLEANER — apply tiny background cleanup only. Slightly reduced distractions while preserving all natural scene elements.',
                        LUMINIST: 'MANDATORY BACKGROUND: EV BACKGROUND CONTROLLER — minimal background highlight containment only where clearly blown by backlight. Imperceptible. Scene ambiance and original character preserved. No gray output, no HDR artifact.',
                      },
                    };
                    const intensityMap = backgroundByIntensity[intensityMode] || backgroundByIntensity.balanced;
                    focusMandate = intensityMap[techId] || intensityMap.SCULPTOR;
                  } else if (fusionIsFullImageFocus) {
                    // Boss-level 4-direction mapping: SCULPTOR=Rembrandt, COLORIST=Space Cleaner, OPTICIAN=Separation Architect, RESTORER=Natural Alchemist
                    const fullImageByIntensity: Record<string, Record<string, string>> = {
                      intense: {
                        SCULPTOR: 'MANDATORY FULL IMAGE: REMBRANDT PORTRAITIST — create dramatic premium portrait depth through light across the whole image. Strong directional key-light feeling, natural cheekbone luminosity, controlled shadow structure, deeper background falloff, and powerful subject presence. Preserve exact identity, pose, clothing, and scene geometry.',
                        COLORIST: 'MANDATORY FULL IMAGE: SPACE CLEANER — strongly harmonize the entire environment around the subject. Calm visual clutter, unify background light and color with the subject, reduce chaotic scene distractions, and make the whole image feel cleaner, more intentional, and premium. Do not replace the background or change scene geometry.',
                        OPTICIAN: 'MANDATORY FULL IMAGE: SEPARATION ARCHITECT — build strong subject-background separation across the full image. Crisp subject presence, clean visual hierarchy, calmer background complexity, stronger depth, and premium readability. No cutout effect, no artificial halo, no face or body geometry alteration.',
                        RESTORER: 'MANDATORY FULL IMAGE: NATURAL ALCHEMIST — deliver invisible high-end polish across the whole image. Healthier skin appearance, smoother tonal balance, natural texture preserved, subtle glow, clean finish, and clearly better realism without visible retouching. The result must feel untouched but obviously improved.',
                        LUMINIST: 'MANDATORY FULL IMAGE: SUBJECT-LIGHT SEPARATION MASTER — rescue entire image from backlight or difficult lighting. Face lifted where genuinely underexposed. Background highlight compression where truly blown. Subject clearly readable, background believable. No HDR tone mapping, no fake rim glow, no waxy skin artifact. Skin tone and iris color unchanged throughout. Scene realism preserved.',
                      },
                      balanced: {
                        SCULPTOR: 'MANDATORY FULL IMAGE: REMBRANDT PORTRAITIST — improve portrait depth through natural light sculpting. Soft directional light, refined cheekbone luminosity, gentle shadow structure, better subject presence, and more premium full-frame depth. Preserve identity, pose, clothing, and scene geometry.',
                        COLORIST: 'MANDATORY FULL IMAGE: SPACE CLEANER — harmonize the full environment naturally. Reduce background visual noise, balance scene color with the subject, soften distracting areas, and make the image feel cleaner and more intentional without replacing the scene.',
                        OPTICIAN: 'MANDATORY FULL IMAGE: SEPARATION ARCHITECT — improve subject-background separation naturally. Cleaner visual hierarchy, clearer subject presence, calmer background complexity, and better full-image readability. No artificial edges, no halo, no geometry change.',
                        RESTORER: 'MANDATORY FULL IMAGE: NATURAL ALCHEMIST — create natural invisible polish. Healthier overall appearance, smoother light balance, natural skin texture preserved, clean finish, and subtle realism boost without obvious retouching.',
                        LUMINIST: 'MANDATORY FULL IMAGE: SUBJECT-LIGHT SEPARATION MASTER — naturally balance full-image luminance from backlight or mixed difficult lighting. Face at readable luminance where underexposed. Background contained where blown. No fake HDR, no artificial rim, no color cast from EV correction. Scene realism maintained.',
                      },
                      subtle: {
                        SCULPTOR: 'MANDATORY FULL IMAGE: REMBRANDT PORTRAITIST — apply minimal light refinement only. Slightly better subject depth, softer light balance, and subtle facial presence improvement. Imperceptible without side-by-side comparison.',
                        COLORIST: 'MANDATORY FULL IMAGE: SPACE CLEANER — apply minimal environment cleanup only. Slightly calmer background tones, softer scene distractions, and more coherent subject-scene harmony. Preserve the original scene naturally.',
                        OPTICIAN: 'MANDATORY FULL IMAGE: SEPARATION ARCHITECT — apply minimal subject-background readability improvement. Slightly calmer background and cleaner subject presence. No visible edge manipulation, no artificial separation.',
                        RESTORER: 'MANDATORY FULL IMAGE: NATURAL ALCHEMIST — apply tiny invisible polish. Slightly cleaner overall finish, natural texture preserved, no obvious retouching, no specific zone over-targeted.',
                        LUMINIST: 'MANDATORY FULL IMAGE: SUBJECT-LIGHT SEPARATION MASTER — minimal exposure correction only where clearly problematic from backlight. Imperceptible. Face slightly more readable, background slightly more contained. No HDR, no halo, no color cast.',
                      },
                    };
                    const intensityMap = fullImageByIntensity[intensityMode] || fullImageByIntensity.balanced;
                    focusMandate = intensityMap[techId] || intensityMap.SCULPTOR;
                  }

                  // ── ZERO CONSTRAINTS ──────────────────────────────────────────────
                  // When a focus mandate exists, replace conflicting ZERO constraints
                  const sculptorZero = (fusionIsMakeupFocus || fusionIsHairFocus || fusionIsBackgroundFocus || fusionIsFullImageFocus) ? '' : ' ZERO color grading.';
                  const restorerZero = (fusionIsMakeupFocus || fusionIsHairFocus || fusionIsBackgroundFocus || fusionIsFullImageFocus) ? '' : ' ZERO stylization.';
                  // v28.x OPTICIAN WARM-DERIVATIVE: cctValue > 5500 means the derivative explicitly targets warmth.
                  // Allow intended derivative warmth while preserving iris/skin/identity safety.
                  // Cool/neutral derivatives (cctValue <= 5500) keep full ZERO warmth drift protection.
                  const opticianWarmthConstraint = cctValue > 5500
                    ? ' Preserve intended derivative warmth. No iris, skin, or synthetic color shift.'
                    : ' ZERO warmth drift.';

                  const fusionByTech: Record<string, string> = {
                    SCULPTOR: `Execute ${derLabel} retouching: ${cctValue}K, Dodge & Burn light sculpting.${goalTag}${sculptorZero}`,
                    COLORIST: fusionIsMakeupFocus
                      ? `Execute localized cosmetic color application only: visible lip color, visible cheek blush, eyelid/eyeshadow surface color where applicable — eyelid surface only.${goalTag} Iris color, iris hue, iris saturation, pupil and sclera UNCHANGED. No contact lens effect. ZERO split-toning. ZERO teal or amber grading. ZERO background color change. ZERO global CCT shift. ZERO global color wash. Cosmetic zones only: lips, cheeks, eyelids. ZERO geometry modification.`
                      : `Execute ${derLabel} retouching: ${cctValue}K, Split Toning tonal mapping.${goalTag} ZERO geometry modification.`,
                    OPTICIAN: `Execute ${derLabel} retouching: ${cctValue}K, micro-contrast optical precision.${goalTag}${opticianWarmthConstraint}`,
                    RESTORER: `Execute ${derLabel} retouching: ${cctValue}K, frequency separation correction.${goalTag}${restorerZero}`,
                    LUMINIST: `Execute ${derLabel} retouching: ${cctValue}K, subject-light separation and EV recovery.${goalTag} Face readable where underexposed, background contained where blown. No HDR. Iris color UNCHANGED.`,
                  };
                  const fusionInstruction = fusionByTech[techId] ?? `Execute ${derLabel} retouching: ${cctValue}K, ${techId.toLowerCase()} technique.${goalTag}`;

                  // Assemble: Fusion Bridge + Focus Mandate (if applicable)
                  const eraserZoneQualifier = (removalPoints && removalPoints.length > 0)
                    ? ' Enhancement applies to all areas OUTSIDE the marked removal zone.'
                    : '';
                  variantPrompt = `${variantPrompt}\n\n🔗 TECHNICIAN FUSION [${techId}]: ${fusionInstruction}${eraserZoneQualifier}`;
                  if (focusMandate) {
                    // v27.2: FOCUS MANDATE gets eraser locality qualifier (mirrors TECHNICIAN FUSION eraserZoneQualifier)
                    const focusMandateEraserQualifier = (removalPoints && removalPoints.length > 0)
                      ? ' Apply this mandate only outside the marked removal zone; keep Magic Eraser strictly local to the selected target.'
                      : '';
                    variantPrompt = `${variantPrompt}\n\n⚡ FOCUS MANDATE [${techId}]: ${focusMandate}${focusMandateEraserQualifier}`;
                    console.log(`[Variant ${i}] ⚡ v27.2 Focus Mandate: ${techId} × ${subCategory} × ${intensityMode}`);
                    // R1: capture the exact same mandate text for terminal re-echo by the
                    // provider adapters (after their common AVOID/intensity/realism blocks).
                    // The in-place append above is kept — echo, not destructive movement.
                    variantTerminalMandate = `⚡ FOCUS MANDATE [${techId}]: ${focusMandate}${focusMandateEraserQualifier}`;
                    console.log(`[Variant ${i}] ⚡ R1 terminal_mandate_populated techId=${techId} focus="${subCategory ?? 'none'}" intensity=${intensityMode}`);
                  }
                  // ── [RuntimeDiag] BLOCK 4 — FOCUS_MANDATE ──────────────────────────────
                  {
                    const _rtdFocusPreview = focusMandate ? focusMandate.slice(0, 80).replace(/\s+/g, ' ') : 'none';
                    console.log(`[Variant ${i}] [RuntimeDiag] FOCUS_MANDATE: renderMode="${renderMode}", subCategory="${subCategory ?? 'none'}", intensity="${intensityMode}", techId="${techId}", background=${fusionIsBackgroundFocus}, fullImage=${fusionIsFullImageFocus}, active=${!!focusMandate}, preview="${_rtdFocusPreview}"`);
                  }
                  // ───────────────────────────────────────────────────────────────────────
                } else {
                  // v18.11 CREATIVE: Full contextual deployment (preamble + DA mood targets)
                  const detectedGender = String(geminiAnalysisData.detected_gender || 'unknown');
                  const contextPreamble = buildContextPreamble(imageCtx, derivative.toLowerCase(), intensityMode, renderMode, detectedGender);
                  if (contextPreamble) {
                    variantPrompt = `${variantPrompt}\n\n${contextPreamble}`;
                  }

                  // 🔀 v23.0: Multi-derivative blend is now PREPENDED before creativeEngine (see above).
                  // Single-derivative: still append contextual adaptation.
                  if (derivativeWeightsNormalized.length < 2) {
                    const contextualStr = generateContextualDerivativePrompt({
                      derivative,
                      intensityMode,
                      renderMode: renderMode as 'faithful' | 'creative',
                      category,
                      imageContext: imageCtx,
                      framingType: framingType as 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none',
                      focus: subCategory,
                    });
                    if (contextualStr) {
                      variantPrompt = `${variantPrompt}\n\n🧠 CONTEXTUAL ADAPTATION (${derivative.toUpperCase()}):\n${contextualStr}`;
                      console.log(`[Variant ${i}] 🧠 Creative contextual injected: "${derivative}" (env: ${envType || 'unknown'})`);
                    }
                  }
                }
              } catch (ctxErr) {
                console.warn(`[Variant ${i}] ⚠️ Contextual derivative injection non-fatal:`, ctxErr);
              }
            }

            // =========================================================
            // 🛡️ v18.13 C5: CREATIVE ERASER ANTI-PERSON GUARD
            // =========================================================
            // When Magic Eraser is active in creative mode (standalone — no MC),
            // explicitly forbid person regeneration in fill areas.
            if (renderMode === 'creative' && removalPoints && removalPoints.length > 0) {
              variantPrompt = `${variantPrompt}\n\nANTI-PERSON GUARD: Do not regenerate human figures or faces in the removal area. Replace with background context only.`;
              console.log(`[Variant ${i}] 🛡️ v18.13 Anti-person guard injected (${removalPoints.length} eraser points)`);
            }

            // =========================================================
            // 🛡️ v27.x F6: FAITHFUL ERASER ANTI-PERSON GUARD
            // =========================================================
            // Prevents inadvertent person synthesis in fill zones during faithful inpainting.
            // Does NOT prevent explicit removal of a marked person — only guards against unintended
            // regeneration of human figures in or around the removed area.
            if (renderMode === 'faithful' && removalPoints && removalPoints.length > 0) {
              variantPrompt = `${variantPrompt}\n\nANTI-PERSON GUARD: Do not create, clone, regenerate, or synthesize human faces, eyes, bodies, limbs, or background figures in or around the removal area. If a marked person or object is removed, fill the region with consistent non-human background context only. Preserve all unmarked people exactly.`;
              console.log(`[Variant ${i}] 🛡️ v27.x Anti-person guard injected (faithful mode, ${removalPoints.length} eraser point(s))`);
            }

            // ── [RuntimeDiag] BLOCK 5 — PROMPT_PROVIDER ─────────────────────────────
            {
              const _rtdTechIdFinal = (signatureBlend?.philosophy || '').split(':')[0].trim() || 'unknown';
              console.log(`[Variant ${i}] [RuntimeDiag] PROMPT_PROVIDER: promptLength=${variantPrompt.length}, renderMode="${renderMode}", intensity="${intensityMode}", techId="${_rtdTechIdFinal}", model="${bananaModel ?? 'unknown'}"`);
            }
            // ─────────────────────────────────────────────────────────────────────────

            // v16.5: QUANTUM WEAKNESS TARGETING REMOVED from 1st generation.
            // The prompting system (Gemini recipes → Character Lock → Technicians → Derivatives)
            // is a complete organism that already knows what to improve.
            // Quantum scoring now guides REFINEMENT only (via calculateRefinementGoal).

            // =========================================================
            // SSE: VARIANT_START EVENT (Pre-announce to Frontend)
            // =========================================================
            // v8.0.7: Send metadata BEFORE generation so UI can show loading state
            // v8.0.16: Use actual strategy name from Gemini instead of hardcoded motor names
            // 🎯 v24.1→v28.2: Derivative-aware variant description for faithful mode
            // v28.2 fixes: (1) Use PRIMARY derivative by weight, not derivatives[0] (arbitrary order)
            // (2) Append condensed technical diagnosis from Gemini for transparency
            faithfulDescription = (() => {
              if (!signatureBlend) return '';
              // v28.2: Use PRIMARY derivative (highest weight) instead of derivatives[0]
              const der = derivative || derivatives?.[0] || '';
              const dzpMeta = der ? getDerivativeZonePriority(der) : null;
              // 🎯 v25.0: Per-technician goal for SSE card description
              // v28.1 bug fix: use effectiveBlendIndex (slot picker routing) not i (variant position)
              const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[effectiveBlendIndex] || 'v1';
              const goal = dzpMeta?.faithfulGoals?.[techKey] || dzpMeta?.faithfulGoal;
              // v28.2: Extract condensed technical diagnosis (first sentence of coherentPrompt)
              const techDiagnosis = recipeCoherentPrompt
                ? recipeCoherentPrompt.split(/[.!]\s/)[0].substring(0, 120).trim()
                : '';
              if (der && goal) {
                const base = `${der} — ${goal}`;
                return techDiagnosis ? `${base} | ${techDiagnosis}` : base;
              }
              if (der) return `${der} — ${signatureBlend.subtitle}`;
              return signatureBlend.subtitle;
            })();

            const variantMeta = (renderMode === 'faithful' && signatureBlend)
              ? {
                  name: signatureBlend.title,
                  description: faithfulDescription,
                  philosophy: (signatureBlend.philosophy || '').split('\n')[0] // First line only
                }
              : {
                  // Use Gemini strategy name, fallback to motor name if missing
                  name: currentRecipe.name || `Creative ${intensityMode.charAt(0).toUpperCase() + intensityMode.slice(1)}`,
                  description: recipeDescription || (intensityMode === 'intense' ? 'Maximum Transformation'
                             : intensityMode === 'balanced' ? 'Professional Enhancement'
                             : 'Minimal Enhancement'),
                  philosophy: `${derivative || 'default'} context`
                };

            await sendEvent({
              type: 'variant_start',
              index: i,
              current: i + 1,
              total: iterations,
              name: variantMeta.name,
              description: variantMeta.description,
              philosophy: variantMeta.philosophy,
              settings: {
                mode: renderMode,
                intensity: intensityMode,
                derivative: derivative || 'default'
              }
            });
            console.log(`[Variant ${i}] 📡 SSE variant_start sent: ${variantMeta.name}`);

            // Sanitize — v16.2: Pass category for Landscape Shield biometric purge
            variantPrompt = sanitizePromptForGeneration(variantPrompt, renderMode, undefined, category);

            if (variantPrompt.includes('[object Object]') || variantPrompt.includes('undefined')) {
              console.warn(`[Variant ${i}] ⚠️ Cleaning corrupted prompt`);
              variantPrompt = variantPrompt.replace(/\[object Object\]/g, '').replace(/undefined/g, '');
            }

            // =========================================================
            // APPEL REPLICATE (Nano Banana / FLUX 2 MAX)
            // =========================================================
            let generatedImageUrl: string;
            let _providerUsed: string | undefined;
            let _modelUsed: string | undefined;

            // =========================================================
            // 🎯 v9.10.2: MODEL-AWARE STRENGTH SELECTION
            // =========================================================
            // Nano Banana (banana) needs more strength, FLUX 2 MAX (banana-pro) needs less
            let modelAwareStrength = getModelStrength(
              bananaModel as 'banana' | 'banana-pro',
              renderMode as 'faithful' | 'creative',
              intensityMode as 'subtle' | 'balanced' | 'intense'
            );

            // =========================================================
            // 🔬 V31.0 QUANTUM LOCK EXECUTION — MULTI-GOAL STRENGTH SELECTION
            // =========================================================
            // Pre-V31: strength was selected from PRIMARY refinementGoal only — secondaries
            // inherited a potentially starved strength (e.g. primary=identity 0.40, secondary=aesthetics
            // needed 0.70 but got 0.40 → secondaries invisible).
            // V31: selectMultiGoalStrength computes the MAX strength required across the 3 goals,
            // model-aware (NANO vs FLUX tables). Every secondary gets its fair share of transformation
            // budget. Identity Pass (0.22) remains active post-main → Souveraineté Biométrique preserved
            // even if main pass bumps to 0.70.
            if (isRefinement && refinementGoal) {
              const multiGoalResult = selectMultiGoalStrength(
                refinementGoal,
                secondaryRefinementGoals,
                bananaModel as 'banana' | 'banana-pro'
              );
              modelAwareStrength = multiGoalResult.finalStrength;

              const targetCount = 1 + (secondaryRefinementGoals?.length ?? 0);
              console.log(`[Variant ${i}] 🔬 V31 REFINEMENT STRENGTH: ${(modelAwareStrength ?? 0).toFixed(2)} (${targetCount} target${targetCount > 1 ? 's' : ''}, MAX from "${multiGoalResult.dominantGoal}", model: ${bananaModel})`);
            }

            // 🔬 M3.3: Deblur scope lock for BLUR BOOST — Full Image + Background only
            const normalizedSubCategoryForBlurGate = (subCategory || '').toLowerCase();
            const isDeblurAllowedFocusForBlurGate =
              /background|arrière-plan|arriere-plan|full image|full-image|image complète|image complete/.test(normalizedSubCategoryForBlurGate);
            // =========================================================
            // 🔬 BLUR BOOST v5.8.0 - Automatic Quality Restoration
            // =========================================================
            // If image is blurry, give AI more latitude to reconstruct details
            // v15.1: Override clamp — prevent unsafe override values from DB/sandbox
            const clampOverride = (key: string, fallback: number, min: number, max: number): number => {
              const raw = activeOverrides.get(key) as number | undefined;
              if (raw === undefined) return fallback;
              const clamped = Math.max(min, Math.min(max, raw));
              if (clamped !== raw) console.warn(`[Variant ${i}] v15.1 CLAMP: ${key} ${raw} → ${clamped} (bounds [${min}, ${max}])`);
              return clamped;
            };
            const BLUR_BOOST_AMOUNT = clampOverride('BLUR_BOOST_AMOUNT', 0.15, 0.10, 0.95); // v16.0: capped from 0.20 → 0.15 for naturalism
            const BLUR_BOOST_MAX_CAP = clampOverride('BLUR_BOOST_MAX_CAP', bananaModel === 'banana-pro' ? 0.65 : 0.75, 0.10, 0.95); // v24.0: model-aware (NANO=0.75, FLUX=0.65)

            const sharpnessValue = geminiAnalysisData?.technical_diagnosis?.sharpness || 'sharp';
            const isBlurry = sharpnessValue === 'soft' ||
                             sharpnessValue === 'motion_blur' ||
                             sharpnessValue === 'out_of_focus';

            let finalStrength = modelAwareStrength ?? STRENGTH_FALLBACK; // v15.2→v16.1: SSOT guard against undefined
            if (isBlurry && requiresMasterCanvas) {
              // 🛡️ v14 MC DEBLUR BYPASS: Master Canvas already applied SMART_RESTORATION_LOCK
              // Don't double-deblur — keep standard strength to avoid over-processing
              console.log(`[Variant ${i}] 🛡️ v14 MC DEBLUR BYPASS: blurry="${sharpnessValue}" but MC already deblurred → strength ${finalStrength} (no boost)`);
            } else if (isBlurry && isDeblurAllowedFocusForBlurGate) {
              finalStrength = Math.min(BLUR_BOOST_MAX_CAP, modelAwareStrength + BLUR_BOOST_AMOUNT);
              console.log(`[Variant ${i}] 🔬 BLUR BOOST ACTIVATED: sharpness="${sharpnessValue}" → strength ${modelAwareStrength} → ${finalStrength} (+${BLUR_BOOST_AMOUNT})`);
            } else if (isBlurry) {
              console.log(`[Variant ${i}] 🔬 BLUR BOOST SKIPPED: focus="${subCategory}" — global deblur allowed only for Full Image / Background → strength ${finalStrength} (no boost)`);
            } else {
              console.log(`[Variant ${i}] 🔬 Image sharp: sharpness="${sharpnessValue}" → strength ${finalStrength} (no boost)`);
            }

            // =========================================================
            // 👥 GROUP STRENGTH BOOST v9.6.8 - AGGRESSIVE Multi-Face Deblur
            // =========================================================
            // PROBLEM: With 5+ faces, background faces remain blurry because:
            // 1. Small faces = fewer pixels to work with
            // 2. AI "attention budget" is split across all faces
            // 3. 0.62 is not enough latitude for aggressive reconstruction
            //
            // SOLUTION v9.6.8: AGGRESSIVE strength for groups
            // - 0.75 gives AI enough freedom to RECONSTRUCT detail for tiny faces
            // - Combined with INVERSE_PRIORITY (smallest first) and ANTI-BLUR negative prompts
            const GROUP_MIN_STRENGTH = clampOverride('GROUP_MIN_STRENGTH', bananaModel === 'banana-pro' ? 0.42 : 0.48, 0.10, 0.95); // v24.0: model-aware (NANO=0.48, FLUX=0.42)
            // v16.0: Was 0.65 — aligned with Portrait balanced (0.48) minus safety margin for multi-face
            const isGroupCategory = category.toLowerCase().includes('couple') || category.toLowerCase().includes('group');

            if (isGroupCategory && renderMode === 'faithful' && finalStrength < GROUP_MIN_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = GROUP_MIN_STRENGTH;
              console.log(`[Variant ${i}] 👥 GROUP STRENGTH BOOST v9.6.8 AGGRESSIVE: Couple/Group Faithful → strength ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (AGGRESSIVE min ${GROUP_MIN_STRENGTH} for multi-face reconstruction)`);
            }

            // =========================================================
            // 🎥 OUTPAINTING STRENGTH BOOST v10.8 - Generative Fill Power
            // =========================================================
            // Outpainting requires creative power to generate NEW pixels.
            // If strength is too low, AI creates blurred/mirrored borders instead of real content.
            // Solution: Boost to minimum 0.80 when outpainting is active.
            // Subject protection is handled by CENTER_LOCK in the prompt.
            const OUTPAINTING_MIN_STRENGTH = clampOverride('OUTPAINTING_MIN_STRENGTH', bananaModel === 'banana-pro' ? 0.70 : 0.80, 0.10, 0.95); // v24.0: model-aware (NANO=0.80, FLUX=0.70)
            const needsOutpainting = !userRequestedOriginal && targetAspectRatio !== effectiveOriginalRatio;  // v15.4 2.6: Use saved intent + v12.1 effective ratio

            if (needsOutpainting && finalStrength < OUTPAINTING_MIN_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = OUTPAINTING_MIN_STRENGTH;
              console.log(`[Variant ${i}] 🎥 OUTPAINTING BOOST ACTIVATED: strength ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (min ${OUTPAINTING_MIN_STRENGTH} required for generative fill)`);
            } else if (needsOutpainting) {
              console.log(`[Variant ${i}] 🎥 OUTPAINTING: strength ${(finalStrength ?? 0).toFixed(2)} already sufficient (min ${OUTPAINTING_MIN_STRENGTH})`);
            }

            // =========================================================
            // 🧹 v16.2 ERASER STRENGTH BOOST — Magic Eraser needs latitude
            // =========================================================
            // When removalPoints are active (no MC or MC didn't handle them),
            // boost strength by +0.12 so the model has enough creative freedom
            // to surgically remove objects and fill with realistic content.
            // Applied BEFORE compound cap to ensure it's properly bounded.
            // =========================================================
            const ERASER_BOOST = renderMode === 'faithful' ? 0.06 : 0.12;
            const hasVariantEraserActive = removalPoints && removalPoints.length > 0;

            if (hasVariantEraserActive && !requiresMasterCanvas) {
              const previousStrength = finalStrength;
              finalStrength = finalStrength + ERASER_BOOST;
              console.log(`[Variant ${i}] 🧹 v16.2 ERASER BOOST: ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (+${ERASER_BOOST} for ${removalPoints.length} removal point(s))`);
            }

            // =========================================================
            // 🎨 v12.9.15: MASTER CANVAS STRENGTH REDUCTION
            // =========================================================
            // When Master Canvas pre-processed the image, variants receive a composite
            // (original overlaid on generated background). High strength can amplify
            // the boundary between original and generated pixels, creating visible frames.
            // Solution: Reduce strength to 0.42 when Master Canvas was used.
            // EXCEPTION: Do NOT cap if DEBLUR or GROUP mode needs higher strength!
            // =========================================================
            const MASTER_CANVAS_MAX_STRENGTH = clampOverride('MASTER_CANVAS_MAX_STRENGTH', bananaModel === 'banana-pro' ? 0.35 : 0.42, 0.10, 0.95); // v24.0: model-aware (NANO=0.42, FLUX=0.35)
            // 🎨 P0 MC TIER FIX (2026-07-03): post-Master-Canvas only. In intense mode the
            // effective cap never goes below 0.52 (the 'strong' threshold of
            // buildIntensityContract) so Intense no longer collapses to the 'standard'
            // textual tier after MC. strength is text-tier only on all currently reachable
            // providers (Replicate prompt_strength_supported=false, FAL nano no strength
            // field, Gemini textual) — real edge continuity protection comes from the MC
            // pre-pass pixel blending + EDGE CONTINUITY prompt clause. Non-MC unchanged.
            const MASTER_CANVAS_STRONG_TIER_FLOOR = 0.52;
            const mcCapEffective =
              intensityMode === 'intense'
                ? Math.max(MASTER_CANVAS_MAX_STRENGTH, MASTER_CANVAS_STRONG_TIER_FLOOR)
                : MASTER_CANVAS_MAX_STRENGTH;
            const deblurNeedsHigherStrength = isBlurry && !requiresMasterCanvas; // MC already deblurred in pass 1 — cap bypass only for non-MC paths
            const groupNeedsHigherStrength = isGroupCategory && renderMode === 'faithful';

            if (requiresMasterCanvas && !needsOutpainting && !deblurNeedsHigherStrength && !groupNeedsHigherStrength && finalStrength > mcCapEffective) {
              const previousStrength = finalStrength;
              finalStrength = mcCapEffective;
              console.log(`[Variant ${i}] 🎨 MASTER CANVAS STRENGTH CAP: ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (max ${mcCapEffective} to preserve edge blending)`);
            } else if (requiresMasterCanvas && (deblurNeedsHigherStrength || groupNeedsHigherStrength)) {
              console.log(`[Variant ${i}] 🎨 MASTER CANVAS STRENGTH CAP SKIPPED: ${deblurNeedsHigherStrength ? 'DEBLUR' : 'GROUP'} mode needs strength ${(finalStrength ?? 0).toFixed(2)}`);
            }

            // =========================================================
            // v14.5 CM1: STRENGTH WARNING (outside optimal range)
            // =========================================================
            if (finalStrength < 0.20 || finalStrength > 0.85) {
              console.warn(`[Variant ${i}] ⚠️ CM1 STRENGTH WARNING: finalStrength=${(finalStrength ?? 0).toFixed(2)} outside optimal [0.20-0.85]`);
            }

            // =========================================================
            // 🔒 v14.8: SUBTLE MODE STRENGTH CAP — absolute safety ceiling
            // =========================================================
            // When user chose SUBTLE, strength must NEVER exceed 0.42
            // regardless of any boosts (blur, group, outpainting, MC).
            // The original image is the source of truth in subtle mode.
            // =========================================================
            const SUBTLE_MAX_STRENGTH = bananaModel === 'banana-pro' ? 0.35 : 0.45; // v24.0: model-aware (NANO=0.45, FLUX=0.35)
            if (intensityMode === 'subtle' && finalStrength > SUBTLE_MAX_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = SUBTLE_MAX_STRENGTH;
              console.log(`[Variant ${i}] 🔒 v14.8 SUBTLE CAP: strength ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (max ${SUBTLE_MAX_STRENGTH} for subtle mode)`);
            }

            // =========================================================
            // 🛡️ A13/BU1: COMPOUND CAP — absolute safety ceiling after ALL boosts
            // Prevents "too AI" look from stacking multiple boosts (blur + group + outpaint)
            // v22.0: Creative intense NO LONGER exempt — biometric sovereignty overrides
            // =========================================================
            const COMPOUND_MAX_STRENGTH = bananaModel === 'banana-pro' ? 0.72 : 0.85; // v24.0: model-aware (NANO=0.85, FLUX=0.72)
            const CREATIVE_INTENSE_MAX_STRENGTH = bananaModel === 'banana-pro' ? 0.65 : 0.70; // v24.0: model-aware (NANO=0.70, FLUX=0.65)
            if (renderMode === 'creative' && intensityMode === 'intense' && finalStrength > CREATIVE_INTENSE_MAX_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = CREATIVE_INTENSE_MAX_STRENGTH;
              console.log(`[Variant ${i}] 🔒 v22.0 BIOMETRIC CAP: ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (max ${CREATIVE_INTENSE_MAX_STRENGTH} — DNA > STYLE)`);
            } else if (finalStrength > COMPOUND_MAX_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = COMPOUND_MAX_STRENGTH;
              console.log(`[Variant ${i}] 🛡️ BU1 COMPOUND CAP: ${(previousStrength ?? 0).toFixed(2)} → ${(finalStrength ?? 0).toFixed(2)} (max ${COMPOUND_MAX_STRENGTH} to prevent over-processing)`);
            }

            // v14.5 CM4: Full strength trace log
            console.log(`[Variant ${i}] 📋 CM4 STRENGTH TRACE: base=${(modelAwareStrength ?? 0).toFixed(2)} → blur=${isBlurry?'+BLUR':''} → group=${isGroupCategory?'+GROUP':''} → outpaint=${needsOutpainting?'+OUTPAINT':''} → eraser=${hasVariantEraserActive?'+ERASER':''} → MC=${requiresMasterCanvas?'+MC':''} → subtle=${intensityMode==='subtle'?'+CAP':''} → bioCAP=${renderMode==='creative'&&intensityMode==='intense'?'+BIO':''}  → compound=${(finalStrength ?? 0) <= COMPOUND_MAX_STRENGTH ? '' : '+CAP'} → FINAL=${(finalStrength ?? 0).toFixed(2)}`);

            // v35.6 P0.3 — Multi-character composition requires higher strength for generative subject addition
            if (isMultiCharacterCompositionMode && finalStrength < 0.72) {
              const prevStrength = finalStrength;
              finalStrength = 0.72;
              console.log(`[Variant ${i}] 👥 v35.6 MULTICHAR STRENGTH FLOOR: ${(prevStrength ?? 0).toFixed(2)} → 0.72 (composition needs generative headroom)`);
            }

            // v35.4: Corrective passes use Gemini (Replicate removed)
            const correctiveGenerator = callGeminiImageGeneration;

            // =========================================================
            // 🎯 Phase 3 M10: ZONE-BASED PROMPT INJECTION (Outpainting)
            // =========================================================
            if (needsOutpainting) {
              const zonePrompt = `\nZONE MASKING ACTIVE (Outpainting):
- SUBJECT ZONE (center — original pixels): Strength 0.42 (Restoration). PRESERVE identity, structure, skin texture. Restoration only — do NOT alter the subject.
- EXTENSION ZONE (edges — new pixels): Strength 0.80 (Generation). GENERATE realistic content matching lighting, color temperature, and environment.
- BOUNDARY: 30px smooth gradient transition. Zero visible seam or halo.
- RULE: Do NOT redraw the subject. Only EXTEND the scene.`;
              variantPrompt = zonePrompt + '\n' + variantPrompt;
              console.log(`[Variant ${i}] 🎯 M10 ZONE MASKING injected into prompt (outpainting active)`);
            }

            // 🌱 A2 Seed Bridge: Generate deterministic seed per variant
            const variantSeed = Math.floor(Math.random() * 2147483647);

            // ═════════════════════════════════════════════════════════════════
            // 🛡️ V33.0 PERSONA SOVEREIGNTY — apply override (Creative-only, gated)
            // Wraps engine.fullDirective POST-fusion V30 (Précaution P1 :
            // multi-blend wrap, not isolated derivatives). TAIL injected as
            // last creative block, before safety/biometric locks.
            // EUREKA F1 fast-path : early-return on empty persona inside the fn.
            // QUARANTAINE v18.11 : faithful mode → no-op inside the fn.
            // ═════════════════════════════════════════════════════════════════
            let personaOverrideNegatives: string[] = [];
            let personaOverrideStripped: string[] = [];
            let personaOverrideKept: string[] = [];
            // V35.2: personaOverrideActive now uses activeCharacterStyleMatrix (decoupled from
            // biometric confidence gate). Backward compatible: when characterLockActive=true,
            // activeCharacterStyleMatrix === humanContext.characterLockProfile.style_matrix.
            const personaOverrideActive =
              isPersonaOverrideEnabled() &&
              renderMode === 'creative' &&
              characterFeaturesEnabled &&
              !!activeCharacterStyleMatrix;
            if (personaOverrideActive) {
              const overrideResult = applyPersonaOverride(
                variantPrompt,
                {
                  characterId: activeCharacterId ?? 'default',
                  characterName: activeCharacterNameForStyle ?? humanContext.characterLockProfile?.characterName ?? 'Subject',
                  styleMatrix: activeCharacterStyleMatrix as StyleMatrix | null,
                },
                {
                  renderMode: 'creative',
                  derivative: derivative ?? null,
                  masterCanvasContext: { active: !!requiresMasterCanvas },
                },
              );
              if (overrideResult.applied) {
                variantPrompt = overrideResult.overriddenPrompt;
                personaOverrideNegatives = overrideResult.negativePromptAdditions;
                personaOverrideStripped = overrideResult.stripped;
                personaOverrideKept = overrideResult.kept;
                console.log(`[Variant ${i}] 🛡️ V33.0 PERSONA OVERRIDE applied — derivative="${derivative ?? 'default'}" stripped=${overrideResult.stripped.length} kept=[${overrideResult.kept.join(',')}] negatives+${overrideResult.negativePromptAdditions.length}`);
                if (isPersonaOverrideDebug()) {
                  console.log(`[PERSONA_OVERRIDE_DEBUG] stripped terms: ${overrideResult.stripped.join(' | ')}`);
                  console.log(`[PERSONA_OVERRIDE_DEBUG] negative additions: ${overrideResult.negativePromptAdditions.join(' | ')}`);
                  console.log(`[PERSONA_OVERRIDE_DEBUG] tail length: ${overrideResult.tail.length} chars`);
                }
              }
            }

            // ═════════════════════════════════════════════════════════════════
            // 🛡️ V34.0 DERMAL RESTORATION — append anti-plastic skin negatives to
            // personaOverrideNegatives. Name kept as V34_CREATIVE_SKIN_NEGATIVES for
            // minimal diff, but as of the Anti-Waxy Alignment fix (2026-07-01) this
            // now applies to BOTH Creative and Faithful human outputs — see
            // creativeSkinPolicy.enabled above. The merge/dedupe pattern of V33.0
            // (aiClient.mergeNegativePrompts) takes care of duplicates and forwards
            // them as Replicate negative_prompt (FLUX) and inline AVOID suffix
            // (Gemini Direct, T4). Skipped on stylized art (policy.enabled=false).
            // ═════════════════════════════════════════════════════════════════
            if (creativeSkinPolicy.enabled) {
              const V34_CREATIVE_SKIN_NEGATIVES = [
                'plastic skin', 'poreless skin', 'waxy skin', 'airbrushed face',
                'doll-like skin', 'over-smoothed epidermis', 'excessive skin smoothing',
              ];
              const v34Before = personaOverrideNegatives.length;
              const v34Seen = new Set(personaOverrideNegatives.map(s => s.toLowerCase()));
              for (const neg of V34_CREATIVE_SKIN_NEGATIVES) {
                if (!v34Seen.has(neg.toLowerCase())) {
                  personaOverrideNegatives.push(neg);
                  v34Seen.add(neg.toLowerCase());
                }
              }
              const v34Added = personaOverrideNegatives.length - v34Before;
              if (v34Added > 0) {
                console.log(`[Variant ${i}] 🛡️ V34.0 anti-waxy skin negatives injected: renderMode="${renderMode}" isHumanCategoryScope=${isHumanCategoryScope} +${v34Added}/${V34_CREATIVE_SKIN_NEGATIVES.length} (deduped vs persona)`);
              }
            }

            // ═════════════════════════════════════════════════════════════════
            // 🛡️ V34.0 ANTI-OVER-SHARPENING — Phase 2 non-sacred mitigation
            // (2026-07-01). SafetyGuardrails runtime testing showed overSharpening=true
            // and syntheticAppearance=true on Faithful/Intense portraits. Root-cause
            // audit traced this to HARD_SHARPEN_MODE inside signatureBlend.ts (sacred,
            // requires Strategic Derogation — not touched here). This is a symptom-level
            // negative-prompt reinforcement only, reusing the same non-sacred gate
            // (creativeSkinPolicy.enabled) and merge/dedupe pattern as the Phase 1
            // anti-waxy negatives above. Additive only — does not touch HARD_SHARPEN_MODE,
            // the Optician mandate, or any numeric strength/intensity value.
            // ═════════════════════════════════════════════════════════════════
            if (creativeSkinPolicy.enabled) {
              const V34_OVER_SHARPENING_NEGATIVES = [
                'oversharpened skin', 'harsh facial edges', 'crunchy skin texture',
                'crispy skin texture', 'excessive micro-contrast', 'halo artifacts',
                'ringing artifacts', 'HDR skin', 'airbrushed skin', 'plastic texture',
                'harsh pore enhancement', 'over-defined facial lines',
              ];
              const v34SharpBefore = personaOverrideNegatives.length;
              const v34SharpSeen = new Set(personaOverrideNegatives.map(s => s.toLowerCase()));
              for (const neg of V34_OVER_SHARPENING_NEGATIVES) {
                if (!v34SharpSeen.has(neg.toLowerCase())) {
                  personaOverrideNegatives.push(neg);
                  v34SharpSeen.add(neg.toLowerCase());
                }
              }
              const v34SharpAdded = personaOverrideNegatives.length - v34SharpBefore;
              if (v34SharpAdded > 0) {
                console.log(`[Variant ${i}] 🛡️ V34.0 anti-over-sharpening negatives injected: renderMode="${renderMode}" isHumanCategoryScope=${isHumanCategoryScope} +${v34SharpAdded}/${V34_OVER_SHARPENING_NEGATIVES.length} (deduped vs persona)`);
              }
            }

            try {
              // v16.5: Routing Matrix — Web-Bridge→Gemini ($0) for Banana, Replicate (Quality Lock) for FLUX
              // v18.10: Technician negative prompts (Faithful mode only)
              const technicianNegatives = (renderMode === 'faithful' && signatureBlend?.negativePrompts)
                ? resolveNegativeConflicts(variantPrompt, signatureBlend.negativePrompts)
                : [];
              if (technicianNegatives.length > 0) {
                const techId = (signatureBlend?.philosophy || '').split(':')[0].trim();
                console.log(`[Variant ${i}] 🔒 Technician [${techId}] — ${technicianNegatives.length} negative prompts injected`);
              }

              // ═══════════════════════════════════════════════════════════
              // 🔀 Gate 2+: Provider dispatcher (Gemini first; FAL/Replicate behind env flags)
              // ═══════════════════════════════════════════════════════════
              console.log(`[Variant ${i}] 🔀 Routing to provider dispatcher...`);
              const genResult = await generateImageWithFallback(variantPrompt, workingImage, {
                // CRITICAL: runtime values are 'banana'/'banana-pro' — a cast is NOT a mapping.
                // Unmapped, premium users silently got the STANDARD Gemini model (bug found 2026-06-12).
                model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                mode: intensityMode,
                strength: finalStrength,
                aspectRatio: targetAspectRatio,
                renderMode,
                detailLevel,
                seed: variantSeed,
                technicianNegativePrompts: technicianNegatives,
                personaNegativeAnchors: personaOverrideNegatives,
                // R1: Focus Mandate terminal echo — appended LAST by each adapter
                terminalMandate: variantTerminalMandate,
                // Option C: specialist routing context
                isRefinement: isRefinement ?? false,
                refinementGoal: refinementGoal ?? undefined,
                secondaryRefinementGoals: secondaryRefinementGoals ?? undefined,
                // v35.8: pass 1 = person 1 only — secondary ref injected in composition passes below
              });
              if (genResult.imageBase64) {
                generatedImageUrl = genResult.imageBase64;
                _providerUsed = genResult.provider;
                _modelUsed = genResult.modelUsed;
                console.log(`[Variant ${i}] 🟢 Generation SUCCESS (provider: ${genResult.provider})`);
              } else {
                console.error(`[Variant ${i}] 🛑 All providers failed${genResult.fallbackReason ? ` — ${genResult.fallbackReason}` : ''}`);
                captureMessage(`Generation failed for variant ${i} — provider: ${genResult.provider}`, 'error');
                generatedImageUrl = '';
              }

              if (!generatedImageUrl) {
                throw new Error('No image URL returned from generation');
              }

              console.log(`[Variant ${i}] ✅ Generation SUCCESS`);

              // ═════════════════════════════════════════════════════════════════
              // v35.8 — 2-PASS COMPOSITION: add secondary characters sequentially
              // Pass 1 = perso 1 enhanced (above). Each subsequent pass adds 1 perso.
              // Uses the data URL output directly — no re-fetch needed.
              // ═════════════════════════════════════════════════════════════════
              if (isMultiCharacterCompositionMode && secondaryReferenceImages.length > 0) {
                let compositionSource = generatedImageUrl; // data URL from pass 1
                for (let pass = 0; pass < secondaryReferenceImages.length; pass++) {
                  const { base64: secondaryRef, base64Alt, profile: sc } = secondaryReferenceImages[pass];
                  const biometricDesc = buildSecondaryBiometricDescription(sc.markers_jsonb, {
                    gender: sc.detected_gender,
                    age: sc.detected_age_group,
                    skin: sc.detected_skin_tone,
                  });
                  const imgCount = base64Alt ? 3 : 2;
                  const compositionPrompt = [
                    '[COMPOSITION TASK]',
                    `You receive ${imgCount} images:`,
                    'Image 1 (SCENE — PRESERVE AS-IS): Contains the primary person. Their face, body, clothes, and position must remain UNCHANGED.',
                    `Image 2 (IDENTITY REFERENCE — PRIMARY): Shows the face and appearance of the person to add. Biometric profile: ${biometricDesc}.`,
                    ...(base64Alt ? ['Image 3 (IDENTITY REFERENCE — SECONDARY ANGLE): Same person as Image 2, different angle. Use both Image 2 and Image 3 together for accurate facial reconstruction.'] : []),
                    'Task: Generate a natural group photo where this person is standing beside the person in Image 1.',
                    'Placement: Natural side-by-side arrangement, both subjects fully visible, matching scene lighting and scale.',
                    'CRITICAL: Reconstruct the added person\'s face faithfully from the identity reference image(s). Do NOT invent a generic face — use the biometric profile and reference images to match their exact appearance.',
                    '[END COMPOSITION]',
                  ].join('\n');
                  console.log(`[Variant ${i}] 👥 v35.9 COMPOSITION PASS ${pass + 1}/${secondaryReferenceImages.length}: ${sc.name ?? sc.id} (${imgCount} imgs, markers=${!!sc.markers_jsonb})`);
                  try {
                    const passResult = await callGeminiImageGeneration(compositionPrompt, compositionSource, {
                      model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                      aspectRatio: targetAspectRatio,
                      renderMode: 'creative',
                      seed: variantSeed + pass + 1,
                      secondaryImageBase64: secondaryRef,
                      additionalSecondaryImageBase64: base64Alt,
                    });
                    if (passResult) {
                      compositionSource = passResult;
                      generatedImageUrl = passResult;
                      console.log(`[Variant ${i}] 👥 v35.8 COMPOSITION PASS ${pass + 1} SUCCESS`);
                    } else {
                      console.warn(`[Variant ${i}] 👥 v35.8 COMPOSITION PASS ${pass + 1} returned null — keeping previous result`);
                    }
                  } catch (passErr) {
                    console.warn(`[Variant ${i}] 👥 v35.8 COMPOSITION PASS ${pass + 1} error — keeping previous result:`, passErr);
                  }
                }
              }

              // v35.4: ESRGAN upscaling removed (Replicate removed)
              const preUpscaleUrl = generatedImageUrl;

            } catch (genErr: unknown) {
              const errMsg = genErr instanceof Error ? genErr.message : 'Generation failed';
              console.error(`[Variant ${i}] ❌ Generation FAILED:`, genErr);
              variantFailureReasons.push(errMsg); // B2D: collecte pour l'audit zéro-output

              // v35.4: Gemini Direct is the EXCLUSIVE engine — error surfaces to user.
              console.error(`[Variant ${i}] 🛑 [Generation Error] Gemini Direct failed — no fallback (v35.4)`);
              await sendEvent({ type: 'variant_error', variantIndex: i, error: errMsg, retryable: false, retryCount: 1 });
              return;
            }

            // =========================================================
            // P1-3 FREEMIUM GATE: Blur + Watermark (freemium users only)
            // Blur is applied FIRST so watermark sits on top of blurred image.
            // Both are server-side — CSS blur alone is bypassable via DOM inspection.
            // =========================================================
            let finalImageUrl = generatedImageUrl;

            // ── [RuntimeDiag] BLOCK 6 — POSTPROCESS_ACCESS_BLUR ─────────────────────
            console.log(`[Variant ${i}] [RuntimeDiag] POSTPROCESS_ACCESS: isFreemiumUser=${isFreemiumUser}, blurApplied=${shouldApplyBlur}, watermarkApplied=${shouldApplyWatermark}`);
            // ─────────────────────────────────────────────────────────────────────────

            if (shouldApplyBlur) {
              // Step 1: Freemium quality-gate degradation.
              // P0 hotfix: imagescript@1.2.15's Image class has no .blur()/.gaussianBlur() method
              // (verified against the pinned version's source — only fill/resize/crop/rotate/etc.
              // exist). The previous blurImage.blur(20) call threw every time, was silently
              // swallowed by the catch below, and served free users the original unblurred image
              // with only a watermark — a paywall/monetization leakage. Replaced with a
              // downscale→upscale pixelation using the library's only implemented resize mode
              // (RESIZE_NEAREST_NEIGHBOR), which degrades quality enough to protect the gate
              // without adding a new dependency.
              // resize() verified in-place + chainable: pinned source shows
              // `resize(w,h,mode) { const image = this.__resize__(w,h,mode); return this.__apply__(image); }`
              // — __apply__ mutates the instance's internal buffers and returns `this`. Matches the
              // existing trusted usage of the same chained down/up pattern at aiClient.ts:2799
              // (`img.resize(tinyW, tinyH).resize(w, h)`). The two sequential statements below both
              // mutate the same `blurImage` instance; no reassignment from a return value is needed.
              let degradationOriginalWidth: number | undefined;
              let degradationOriginalHeight: number | undefined;
              try {
                currentStage = 'blurring';
                const imageBytes = base64ToUint8Array(finalImageUrl);
                const blurImage = await decode(imageBytes) as Image;
                if (blurImage) {
                  const originalWidth = blurImage.width;
                  const originalHeight = blurImage.height;
                  degradationOriginalWidth = originalWidth;
                  degradationOriginalHeight = originalHeight;
                  const MIN_PREVIEW_DIMENSION = 24;
                  const degradedWidth = Math.max(MIN_PREVIEW_DIMENSION, Math.round(originalWidth * 0.10));
                  const degradedHeight = Math.max(MIN_PREVIEW_DIMENSION, Math.round(originalHeight * 0.10));
                  console.log(`[Variant ${i}] 🌫️ Freemium degradation attempt: ${originalWidth}x${originalHeight} → ${degradedWidth}x${degradedHeight} → ${originalWidth}x${originalHeight}`);
                  blurImage.resize(degradedWidth, degradedHeight);
                  blurImage.resize(originalWidth, originalHeight);
                  finalImageUrl = uint8ArrayToBase64DataUrl(await blurImage.encode(), 'image/png');
                  console.log(`[Variant ${i}] 🌫️ Freemium degradation applied — pixelated preview generated (quality gate applied)`);
                  console.log(`[Variant ${i}] [RuntimeDiag] FREEMIUM_DEGRADATION_APPLIED: originalDimensions=${originalWidth}x${originalHeight}, degradedDimensions=${degradedWidth}x${degradedHeight}, bakedIntoStoredImage=true`);
                }
              } catch (blurErr) {
                // Fail-CLOSED, not fail-open: a free/unpaid user must never receive a clear,
                // undegraded image just because the pixelation step threw. Rethrow a controlled
                // error instead of falling through to the watermark-only path — this ends the
                // request via the existing stream-level error/refund handling (unchanged, reused
                // as-is) rather than silently serving a full-quality preview. Paid/admin users are
                // unaffected since this whole block only runs when shouldApplyBlur is true
                // (never true for paid/admin regardless of the admin toggles).
                const errMsg = blurErr instanceof Error ? blurErr.message : String(blurErr);
                const dims = (degradationOriginalWidth !== undefined && degradationOriginalHeight !== undefined)
                  ? `${degradationOriginalWidth}x${degradationOriginalHeight}`
                  : 'unknown';
                console.error(`[Variant ${i}] ❌ FREEMIUM_DEGRADATION_FAILED: dimensions=${dims}, error=${errMsg}`);
                console.error(`[Variant ${i}] 🔒 FREEMIUM_GATE_FAIL_CLOSED: refusing to serve undegraded image to unpaid user`);
                throw new Error(`FREEMIUM_GATE_FAIL_CLOSED: quality-gate degradation failed for variant ${i} (dimensions=${dims}): ${errMsg}`);
              }

            } else {
              console.log(`[Variant ${i}] [RuntimeDiag] FREEMIUM_BLUR_SKIPPED: ${isFreemiumUser ? 'adminOverride=true' : 'adminOrPaid=true'}`);
            }

            // Step 2: Watermark on top (independent of blur — each flag gates its own step)
            if (shouldApplyWatermark) {
              try {
                currentStage = 'watermarking';
                finalImageUrl = await applyLogoWatermark(finalImageUrl);
                console.log(`[Variant ${i}] 🎨 Watermark applied`);
              } catch (wmErr) {
                console.warn(`[Variant ${i}] ⚠️ Watermark failed, using ${shouldApplyBlur ? 'blurred' : 'unwatermarked'}`);
              }
            } else {
              console.log(`[Variant ${i}] [RuntimeDiag] FREEMIUM_WATERMARK_SKIPPED: ${isFreemiumUser ? 'adminOverride=true' : 'adminOrPaid=true'}`);
            }

            // =========================================================
            // UPLOAD TO STORAGE (if historyId provided)
            // =========================================================
            let publicUrl = finalImageUrl;

            if (historyId) {
              try {
                const base64Data = finalImageUrl.split(',')[1];
                if (base64Data) {
                  const byteCharacters = atob(base64Data);
                  const byteArray = new Uint8Array(byteCharacters.length);
                  for (let j = 0; j < byteCharacters.length; j++) {
                    byteArray[j] = byteCharacters.charCodeAt(j);
                  }
                  const blob = new Blob([byteArray], { type: 'image/png' });

                  const filename = `${historyId}/variant-${i}-${Date.now()}.png`;

                  const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('generated-images')
                    .upload(filename, blob, { contentType: 'image/png', cacheControl: '3600', upsert: false });

                  if (!uploadError && uploadData) {
                    const { data: { publicUrl: storageUrl } } = supabase.storage
                      .from('generated-images')
                      .getPublicUrl(filename);
                    publicUrl = storageUrl;
                    console.log(`[Variant ${i}] 📤 Uploaded to Storage`);
                  }
                }
              } catch (uploadErr) {
                console.warn(`[Variant ${i}] ⚠️ Upload failed, using base64`);
              }
            }

            // =========================================================
            // SCORING - v10.0 AUDIT FIX: Each variant scored individually
            // =========================================================
            // 🎯 v10.0: Fallback scores are now variant-specific to avoid identical scores bug
            // 🎯 v18.9: Hoisted to outer scope — reused by SafetyGuardrails to avoid URL→Base64 400 error
            let imageBase64ForScoring = '';
            const variantFallbackOffset = i * 0.1; // Each variant gets slightly different fallback
            let scores = {
              final_score: 7.0 + variantFallbackOffset,
              identity_preservation: 8.0 - variantFallbackOffset,
              technical_quality: 7.0 + variantFallbackOffset * 0.5,
              aesthetic_appeal: 7.0 + variantFallbackOffset * 0.3,
              theme_relevance: 7.0 + variantFallbackOffset * 0.2,
              isEstimated: true, // Flag to indicate fallback scores
              improvement_delta: 0, // v25.2: Force badge visibility even on fallback
            };

            try {
              // 🎯 v18.0 QUANTUM FIX: Derive base64 for scoring (URL → inline_data conversion)
              // Always use generatedImageUrl (pre-watermark) so freemium scoring is not degraded by blur/logo.
              currentStage = 'scoring';
              // imageBase64ForScoring declared in outer scope (v18.9) — also used by SafetyGuardrails
              if (generatedImageUrl.startsWith('data:')) {
                imageBase64ForScoring = generatedImageUrl;
              } else {
                // Download Replicate URL and convert to base64 data URL
                const imgResp = await fetch(generatedImageUrl, { signal: AbortSignal.timeout(15_000) });
                const imgBuf = new Uint8Array(await imgResp.arrayBuffer());
                let bin = '';
                for (let k = 0; k < imgBuf.length; k++) bin += String.fromCharCode(imgBuf[k]);
                imageBase64ForScoring = `data:image/png;base64,${btoa(bin)}`;
              }

              // 🔬 QUANTUM SCORING: 16 criteria (identity/theme/aesthetics/technical × 4)
              // V29 QUANTUM LOCK FOCUS: refinement context forwarded (diagnostic log only — scoring stays impartial)
              const { scores: quantumScores, isQuantum } = await scoreImageSmart(
                imageBase64ForScoring,
                category,
                subCategory || 'portrait',
                derivative,
                undefined,
                bodyContextualWeights,
                true,  // isEnhanced: prevents penalizing intentional retouching (skin smoothing, grading)
                isRefinement && refinementGoal ? refinementGoal : undefined,
                isRefinement && secondaryRefinementGoals ? secondaryRefinementGoals : undefined,
                intensityMode,
              );

              // V29 QUANTUM LOCK FOCUS: compute target-aware delta fields from BEFORE (granularDiagnostic)
              // vs AFTER (quantumScores) sub-scores. Delivers the TRUTH the user demands.
              let targetedDelta: number | undefined;
              let perCriterionDeltas: Record<string, number> | undefined;
              let targetOutcomes: Array<{ goal: string; key: string; before: number; after: number; delta: number; status: TargetOutcomeStatus }> | undefined;

              if (isRefinement && refinementGoal && granularDiagnostic && isQuantum) {
                const GOAL_TO_SUBKEY: Record<string, { cat: 'identity' | 'theme' | 'aesthetics' | 'technical'; sub: string }> = {
                  fix_osteological: { cat: 'identity', sub: 'osteological' },
                  fix_feature_fidelity: { cat: 'identity', sub: 'feature_fidelity' },
                  fix_skin_texture: { cat: 'identity', sub: 'skin_texture' },
                  fix_skin_tone: { cat: 'identity', sub: 'skin_tone' },
                  fix_lighting_match: { cat: 'theme', sub: 'lighting_match' },
                  fix_background_logic: { cat: 'theme', sub: 'background_logic' },
                  fix_outfit_coherence: { cat: 'theme', sub: 'outfit_coherence' },
                  fix_mood_alignment: { cat: 'theme', sub: 'mood_alignment' },
                  fix_color_harmony: { cat: 'aesthetics', sub: 'color_harmony' },
                  fix_depth_bokeh: { cat: 'aesthetics', sub: 'depth_bokeh' },
                  fix_composition: { cat: 'aesthetics', sub: 'composition' },
                  fix_visual_pop: { cat: 'aesthetics', sub: 'visual_pop' },
                  fix_sharpness: { cat: 'technical', sub: 'sharpness' },
                  fix_denoise: { cat: 'technical', sub: 'denoise_quality' },
                  fix_exposure: { cat: 'technical', sub: 'exposure' },
                  fix_resolution: { cat: 'technical', sub: 'resolution' },
                };

                // Per-criterion deltas (all 16) for full transparency
                const pd: Record<string, number> = {};
                const cats = ['identity', 'theme', 'aesthetics', 'technical'] as const;
                const beforeGd = granularDiagnostic as Record<string, { subScores?: Record<string, number> }>;
                for (const cat of cats) {
                  const beforeSubs = beforeGd[cat]?.subScores;
                  const afterSubs = quantumScores[cat]?.subScores as Record<string, number> | undefined;
                  if (beforeSubs && afterSubs) {
                    for (const [subKey, afterVal] of Object.entries(afterSubs)) {
                      const beforeVal = beforeSubs[subKey];
                      if (typeof beforeVal === 'number' && typeof afterVal === 'number') {
                        pd[subKey] = Number((afterVal - beforeVal).toFixed(2));
                      }
                    }
                  }
                }
                perCriterionDeltas = Object.keys(pd).length > 0 ? pd : undefined;

                // Target outcomes (primary + secondaries) with ACHIEVED/IMPROVED/STABLE/REGRESSED status
                const allGoals = [refinementGoal, ...((secondaryRefinementGoals ?? []).map(sg => sg.goal))];
                const outcomes: Array<{ goal: string; key: string; before: number; after: number; delta: number; status: TargetOutcomeStatus }> = [];
                for (const g of allGoals) {
                  const mapping = GOAL_TO_SUBKEY[g];
                  if (!mapping) continue;
                  const beforeVal = beforeGd[mapping.cat]?.subScores?.[mapping.sub];
                  const afterVal = (quantumScores[mapping.cat]?.subScores as Record<string, number> | undefined)?.[mapping.sub];
                  if (typeof beforeVal === 'number' && typeof afterVal === 'number') {
                    const delta = Number((afterVal - beforeVal).toFixed(2));
                    outcomes.push({ goal: g, key: mapping.sub, before: beforeVal, after: afterVal, delta, status: classifyTargetOutcome(delta) });
                  }
                }
                targetOutcomes = outcomes.length > 0 ? outcomes : undefined;

                // Equiponderation 1/3: average of the 3 target deltas (user-chosen SSOT of success)
                if (outcomes.length > 0) {
                  targetedDelta = Number((outcomes.reduce((acc, o) => acc + o.delta, 0) / outcomes.length).toFixed(2));
                }

                console.log(`[V29 REFINEMENT] 📊 Target outcomes: ${outcomes.map(o => `${o.key}=${o.delta >= 0 ? '+' : ''}${o.delta}(${o.status})`).join(' | ')} | targeted_delta=${targetedDelta ?? 'n/a'}`);
              }

              scores = {
                final_score: quantumScores.final_score,
                identity_preservation: quantumScores.identity.score,
                technical_quality: quantumScores.technical.score,
                aesthetic_appeal: quantumScores.aesthetics.score,
                theme_relevance: quantumScores.theme.score,
                improvement_delta: quantumScores.final_score - (isRefinement && previousVariantScore !== null ? previousVariantScore : (body.originalScore ?? 0)),
                isEstimated: false,
                quantum: quantumScores,
                isQuantum,
                // V29 QUANTUM LOCK FOCUS — refinement-only fields (undefined for initial gen, preserving backward compat)
                targeted_delta: targetedDelta,
                per_criterion_deltas: perCriterionDeltas,
                target_outcomes: targetOutcomes,
              };
              console.log(`[Variant ${i}] 📊 Score: ${(scores.final_score ?? 0).toFixed(1)} (${isQuantum ? 'quantum-16' : 'legacy-4'})`);
            } catch (scoreErr) {
              console.warn(`[Variant ${i}] ⚠️ Scoring failed, using variant-specific fallback: ${(scores.final_score ?? 0).toFixed(1)}`);
            }

            // [ScoreSnapshot] Phase 1B — P0 CPU MITIGATION: temporarily disabled for generated variants.
            // REASON: computeRawImageHmac() performs O(imageSize) synchronous work before yielding.
            // Running it for every generated variant in the live enhance-image stream can trigger CPU Time exceeded.
            // IMPACT:
            //   - Current carousel scoring: UNAFFECTED (scores come from in-memory SSE payload).
            //   - BEFORE/input memory in analyze-image: UNAFFECTED.
            //   - Generated-output re-upload score inheritance: unavailable for variants generated while this flag is false.
            // FOLLOW-UP REQUIRED: Generated Output Score Inheritance mission.
            //   Do NOT re-enable this hot-path write as-is.
            //   Restore generated-output memory via a safe path:
            //   1. selected-variant-only snapshot,
            //   2. deferred/background write,
            //   3. or separate Edge Function.
            //   Then add analyze-image dual lookup: same-user + same raw_hmac + same focus_scope,
            //   checking generated-output snapshots before normal quantum-v2 BEFORE snapshots.
            const ENABLE_GENERATED_VARIANT_SNAPSHOTS = false;
            if (ENABLE_GENERATED_VARIANT_SNAPSHOTS) {
              const _q = (scores as Record<string, unknown>).quantum as EvaluationScores | undefined;
              if (_q && !scores.isEstimated && imageBase64ForScoring && authenticatedUserId) {
                try {
                  const _snapshotSecret = Deno.env.get('SCORING_HMAC_SECRET') ?? null;
                  if (_snapshotSecret) {
                    const { computeRawImageHmac, resolveFocusScope, SCORING_VERSION_QUANTUM_AFTER, HMAC_KEY_VERSION, insertScoreSnapshot } = await import('../_shared/imageFingerprint.ts');
                    const _variantHmac = await computeRawImageHmac(imageBase64ForScoring, _snapshotSecret);
                    await insertScoreSnapshot(supabase, {
                      userId: authenticatedUserId,
                      historyId: typeof historyId === 'string' ? historyId : undefined,
                      variantIndex: i,
                      rawHmac: _variantHmac,
                      hmacKeyVersion: HMAC_KEY_VERSION,
                      focusScope: resolveFocusScope(subCategory),
                      scoringVersion: SCORING_VERSION_QUANTUM_AFTER,
                      scoringMode: 'generated_variant',
                      evaluation: _q,
                    });
                    console.log(`[ScoreSnapshot] 💾 Variant ${i} snapshot stored`);
                  }
                } catch (_snapshotErr) {
                  console.warn(`[ScoreSnapshot] ⚠️ Variant ${i} snapshot failed (non-fatal):`, _snapshotErr);
                }
              }
            }

            // P1: Comparative scoring prototype v1 — refinement only, additive, non-blocking
            // Does NOT modify final_score, improvement_delta, or Expert's Choice.
            let comparativeScore: ComparativeScore | undefined;
            if (isRefinement && image && imageBase64ForScoring) {
              const COMPARATIVE_GOAL_MAP: Record<string, { cat: string; sub: string; label: string }> = {
                fix_osteological:      { cat: 'identity',   sub: 'osteological',    label: 'Osteological Accuracy' },
                fix_feature_fidelity:  { cat: 'identity',   sub: 'feature_fidelity', label: 'Feature Fidelity' },
                fix_skin_texture:      { cat: 'identity',   sub: 'skin_texture',     label: 'Skin Texture' },
                fix_skin_tone:         { cat: 'identity',   sub: 'skin_tone',        label: 'Skin Tone' },
                fix_lighting_match:    { cat: 'theme',      sub: 'lighting_match',   label: 'Lighting Match' },
                fix_background_logic:  { cat: 'theme',      sub: 'background_logic', label: 'Background Logic' },
                fix_outfit_coherence:  { cat: 'theme',      sub: 'outfit_coherence', label: 'Outfit Coherence' },
                fix_mood_alignment:    { cat: 'theme',      sub: 'mood_alignment',   label: 'Mood Alignment' },
                fix_color_harmony:     { cat: 'aesthetics', sub: 'color_harmony',    label: 'Color Harmony' },
                fix_depth_bokeh:       { cat: 'aesthetics', sub: 'depth_bokeh',      label: 'Depth & Bokeh' },
                fix_composition:       { cat: 'aesthetics', sub: 'composition',      label: 'Composition' },
                fix_visual_pop:        { cat: 'aesthetics', sub: 'visual_pop',       label: 'Visual Pop' },
                fix_sharpness:         { cat: 'technical',  sub: 'sharpness',        label: 'Sharpness' },
                fix_denoise:           { cat: 'technical',  sub: 'denoise_quality',  label: 'Denoise Quality' },
                fix_exposure:          { cat: 'technical',  sub: 'exposure',         label: 'Exposure' },
                fix_resolution:        { cat: 'technical',  sub: 'resolution',       label: 'Resolution' },
              };
              const mapping = COMPARATIVE_GOAL_MAP[refinementGoal ?? ''];
              const parentSubScore = (granularDiagnostic && mapping)
                ? (granularDiagnostic as Record<string, { subScores?: Record<string, number> }>)[mapping.cat]?.subScores?.[mapping.sub]
                : undefined;
              try {
                comparativeScore = await scoreComparativeWithGemini(
                  image,
                  imageBase64ForScoring,
                  {
                    targetCriterionKey: mapping?.sub,
                    targetCriterionLabel: mapping?.label,
                    refinementGoal: refinementGoal ?? undefined,
                    secondaryRefinementGoals: secondaryRefinementGoals?.map(sg => sg.goal),
                    mode: intensityMode,
                    comparedAgainst: 'parent_variant',
                    parentSubScoreForTarget: parentSubScore,
                  }
                ) ?? undefined;
              } catch (cmpErr) {
                console.warn('[P1-Comparative] outer catch — null fallback:', cmpErr);
                comparativeScore = undefined;
              }
            }

            // P1 v2: Comparative scoring — initial generation vs original image.
            // Feature-flagged OFF by default. Metadata-only: no final_score or Expert's Choice change.
            if (Deno.env.get('ENABLE_INITIAL_COMPARATIVE_SCORING') === 'true' && !isRefinement && image && imageBase64ForScoring) {
              try {
                const comparativeResult = await Promise.race([
                  scoreComparativeWithGemini(
                    image,
                    imageBase64ForScoring,
                    {
                      isInitialGeneration: true,
                      mode: intensityMode,
                      comparedAgainst: 'original',
                    }
                  ),
                  new Promise<null>(resolve => setTimeout(() => resolve(null), 3000)),
                ]);
                comparativeScore = comparativeResult ?? undefined;
                if (comparativeScore) {
                  console.log(`[P1v2-Comparative][Variant ${i}] ✅ delta=${comparativeScore.comparative_delta} artifact=${comparativeScore.artifact_risk} conf=${comparativeScore.confidence}`);
                }
              } catch (cmpErr) {
                console.warn('[P1v2-Comparative] outer catch — null fallback:', cmpErr);
              }
            }

            // v14.5 E.7: Identity post-upscale validation — reject upscale if preservation < 8.0
            if (detailLevel !== 'standard' && preUpscaleUrl && scores.identity_preservation < 8.0 && !scores.isEstimated) {
              console.warn(`[Variant ${i}] ⚠️ E.7 IDENTITY REJECTION: preservation=${(scores.identity_preservation ?? 0).toFixed(1)} < 8.0 after upscale, reverting to pre-upscale`);
              generatedImageUrl = preUpscaleUrl;
              await sendEvent({ type: 'status', message: `Upscale reverted: identity preservation too low (${(scores.identity_preservation ?? 0).toFixed(1)})` });
            }

            // 🏆 v14.2: Collect scores for ranking
            variantScoresCollector.push({
              index: i,
              final_score: scores.final_score || 0,
              scores
            });

            // =========================================================
            // 🎯 v10.0 IDENTITY PASS: Double-pass for identity preservation
            // =========================================================
            // SCENARIO B: If preservation was targeted OR critically low, run Identity Pass
            let finalUrl = publicUrl;
            let identityPassApplied = false;

            // 🔐 v12.9.4: Identity Pass triggered by:
            // 1. Original singleShotMode with URL reference
            // 2. NEW: Refinement mode with base64 reference for identity restoration
            // 3. v16.5: IDENTITY DRIFT GUARD — force Identity Pass if identity < 7.0 during ANY refinement
            const WARNING_IDENTITY = 7.0;
            // v23.1: Fallback — during initial gen, `image` (body.imageBase64) IS the original photo
            const hasOriginalReference = originalImageUrl || originalImageBase64 || (!isRefinement && !singleShotMode && image);
            // v35.6: skip identity drift for multiChar — secondary subject would fail identity check (it wasn't in source)
            const identityDriftDetected = !isMultiCharacterCompositionMode && isRefinement && hasOriginalReference &&
              scores.identity_preservation !== undefined && scores.identity_preservation < WARNING_IDENTITY;
            if (identityDriftDetected) {
              console.log(`[Variant ${i}] 🛡️ v16.5 IDENTITY DRIFT GUARD: identity=${(scores.identity_preservation ?? 0).toFixed(1)} < ${WARNING_IDENTITY} → forcing Identity Pass`);
            }
            const shouldRunIdentityPass = (singleShotMode && shouldReinforceIdentity && hasOriginalReference) ||
                                          (isRefinement && shouldReinforceIdentity && hasOriginalReference) ||
                                          identityDriftDetected;

            if (shouldRunIdentityPass) {
              currentStage = 'identity_pass';
              console.log(`[Variant ${i}] 🔐 IDENTITY PASS: Reinforcing facial features from original...`);
              console.log(`[Variant ${i}] 🔐 Source: ${originalImageUrl ? 'URL' : 'Base64'}, Mode: ${isRefinement ? 'REFINEMENT' : 'SINGLE_SHOT'}`);
              await sendEvent({
                type: 'identity_pass_start',
                variantIndex: i,
                message: 'Renforcement de l\'identité en cours...'
              });

              try {
                // 🔐 v12.9.4: Build identity restoration prompt - SPECIFIC to refinementGoal
                let identityPrompt: string;

                // v18.1: Backport face_descriptions to refinement Identity Pass
                // Previously only available in v23.1 Biometric Fortress (initial generation).
                // Refinement Identity Pass was operating blind without biometric anchors.
                const refinementFaceAnchors = geminiAnalysisData?.face_descriptions?.length
                  ? '\nBIOMETRIC REFERENCE:\n' + geminiAnalysisData.face_descriptions
                      .map((fd: { position?: string; bone_structure?: string; skin_tone?: string; distinguishing_features?: string; hair_description?: string }, idx: number) =>
                        `SUBJECT ${idx + 1}: ${fd.bone_structure || 'standard'} structure, ${fd.skin_tone || ''} skin, ${fd.distinguishing_features || ''}. Hair: ${fd.hair_description || 'N/A'}.`
                      )
                      .join('\n')
                  : '';

                if (isRefinement && refinementGoal) {
                  // v16.5: Adaptive precision — "EXACT" when sharp, "PLAUSIBLE" when blurry
                  const precisionWord = isBlurry ? 'RECONSTRUCT PLAUSIBLE' : 'Restore EXACT';
                  const surgeryType = isBlurry ? 'APPROXIMATIVE' : 'SURGICAL';
                  const blurNote = isBlurry ? '\n                        SOURCE IS BLURRY: Prioritize plausible human features over exact pixel match. Lock geometric structure, regenerate texture.' : '';

                  // Prompt spécifique selon le sous-critère d'identité détecté
                  switch (refinementGoal) {
                    case 'fix_osteological':
                      identityPrompt = `OSTEOLOGICAL RESTORATION from reference image.
                        HIGHEST PRIORITY: ${precisionWord} skull geometry from reference.${blurNote}
                        - JAW: Match original mandible angle and width precisely
                        - CHEEKBONES: Preserve zygomatic arch position exactly
                        - FOREHEAD: Maintain frontal bone contour
                        - CHIN: Lock mentum shape - no elongation, no rounding
                        - Do NOT baby-face. Do NOT round. Do NOT soften bone structure.
                        PHYSICS: Bone does NOT morph. Bone is RIGID.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is ${surgeryType} BONE RESTORATION.`;
                      break;

                    case 'fix_feature_fidelity':
                      identityPrompt = `FACIAL FEATURE RESTORATION from reference image.
                        HIGHEST PRIORITY: ${precisionWord} facial proportions from reference.${blurNote}
                        - EYES: Match exact interpupillary distance, eye shape, lid position
                        - STRICT IRIS PROTECTION: Use original pixel colors for the eyes. Any color shift is a failure.
                        - NOSE: Match original bridge width, nostril shape, tip angle
                        - MOUTH: Preserve lip shape, cupid's bow, commissure position
                        - EARS: If visible, match ear shape and position exactly
                        GOLDEN RATIO CHECK: All facial ratios must match source exactly.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is ${surgeryType} PROPORTION RESTORATION.`;
                      break;

                    case 'fix_skin_texture':
                      identityPrompt = `SKIN TEXTURE RESTORATION from reference image.
                        HIGHEST PRIORITY: ${isBlurry ? 'RECONSTRUCT PLAUSIBLE' : 'Restore NATURAL'} skin texture from reference.${blurNote}
                        - ${isBlurry ? 'REGENERATE' : 'RESTORE'} natural pore structure visible at normal viewing distance
                        - RE-INJECT micro-texture: fine lines, natural imperfections
                        - ANTI-SMOOTHING: Zero blur on skin areas
                        - Preserve freckles, moles, beauty marks from reference
                        - Maintain ethnic skin characteristics exactly
                        NO PLASTIC SKIN. Real skin has pores, fine hairs, natural sebum.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is ${surgeryType} TEXTURE RESTORATION.`;
                      break;

                    case 'fix_skin_tone':
                      identityPrompt = `SKIN TONE RESTORATION from reference image.
                        HIGHEST PRIORITY: ${precisionWord} melanin and undertone from reference.${blurNote}
                        - MATCH original skin undertone precisely (warm/cool/neutral)
                        - REMOVE any unnatural color cast (green, magenta, orange)
                        - PRESERVE ethnic skin characteristics exactly
                        - Restore natural skin color variation (cheeks, nose, forehead differ)
                        - WHITE BALANCE: Ensure accurate flesh tones
                        No artificial uniformity - skin has natural color zones.
                        Keep all technical improvements (lighting, sharpness) from enhanced image.
                        This is ${surgeryType} MELANIN RESTORATION.`;
                      break;

                    default:
                      // Fallback générique pour autres goals d'identité
                      identityPrompt = `BIOMETRIC RESTORATION from reference image.${blurNote}
                        CRITICAL PRIORITY: ${precisionWord.toUpperCase()} match of bone structure - zygomatic arch, mandible angle, frontal bone.
                        ${precisionWord.toUpperCase()} match of feature proportions - interpupillary distance, nose bridge width, lip shape.
                        ${precisionWord.toUpperCase()} match of skin characteristics - texture, tone, melanin.
                        STRICT IRIS PROTECTION: Use original pixel colors for the eyes. Any color shift is a failure.
                        Keep all technical improvements (lighting, color, sharpness) from enhanced image.
                        LOCK: Eye color, skin tone, facial bone structure, hair color, ear shape.
                        This is ${surgeryType} RESTORATION - recover the identity.`;
                  }
                } else {
                  // Mode non-refinement (singleShotMode)
                  identityPrompt = `Restore facial features precisely from reference image.
                    CRITICAL: Match exact eye shape, nose structure, lip shape, jawline, and facial proportions from reference.
                    Keep the improved lighting, color grading, and technical quality from the enhanced image.
                    LOCK: Eye color, skin tone, facial bone structure, hair color.
                    This is RESTORATION, not generation - reveal the true identity.`;
                }

                // v18.1: Append biometric anchors to all Identity Pass prompts
                if (refinementFaceAnchors) {
                  identityPrompt = `${identityPrompt}${refinementFaceAnchors}`;
                  console.log(`[Variant ${i}] 🔬 v18.1: face_descriptions backported to refinement Identity Pass`);
                }

                // v26.2: Backport somatotype/pilosité guards to refinement Identity Pass
                // "Le chirurgien doit avoir le dossier complet lors de l'affinage"
                identityPrompt += `\nBODY COHERENCE LOCK: If body visible — preserve somatotype (ecto/meso/endomorph deduced from neck/jaw), body hair density (interpolated from facial follicle concentration), muscle definition, and skin continuity. Zero body alteration during facial restoration.`;
                console.log(`[Variant ${i}] 🧬 v26.2: somatotype/pilosité guard backported to refinement Identity Pass`);

                // 🔐 v12.9.4 + C2 LOT 1 SYNERGIE: Determine reference image source
                // v28.3: Fallback to body.imageBase64 in refinement — prevents silent Identity Pass skip
                // C2 LOT 1 (AXE 12): the character reference photo (B.2) is INSERTED in the chain
                // ONLY for the "char-only" case (no input image at all). When an input image IS
                // present, the input remains the primary anchor (V28.3 chain unchanged) and the
                // character reference acts as a contextual cue via the constraint block above.
                // This preserves QUARANTAINE v18.11 + V28.3 + audit invariant.
                const characterRefPhotoUrl = humanContext.characterLockProfile?.referencePhotoUrl ?? null;
                const hasInputImage = !!(originalImageUrl || originalImageBase64 || image);

                const referenceImageForIdentity = originalImageUrl
                  ? originalImageUrl
                  : (originalImageBase64 ? `data:image/jpeg;base64,${originalImageBase64}`
                    : (image ? `data:image/jpeg;base64,${image}`
                      : (characterRefPhotoUrl ? characterRefPhotoUrl : null)));

                if (!referenceImageForIdentity) {
                  console.warn(`[Variant ${i}] ⚠️ No reference image available for Identity Pass (all sources exhausted)`);
                  throw new Error('No reference image for identity pass');
                }
                if (!originalImageUrl && !originalImageBase64 && image) {
                  console.log(`[Variant ${i}] 🔄 v28.3 IDENTITY FALLBACK: using body.imageBase64 as biometric anchor (originalImageBase64 was null)`);
                }
                if (!hasInputImage && characterRefPhotoUrl) {
                  console.log(`[Variant ${i}] ✨ C2 SYNERGIE — char-only mode: using character reference photo as primary biometric anchor`);
                } else if (hasInputImage && characterRefPhotoUrl) {
                  console.log(`[Variant ${i}] 🔥 C2 SYNERGIE — image+char mode: input image as primary anchor + character profile as contextual cue (constraint block)`);
                }

                // Call img2img with LOW strength to only affect facial features
                // 🔐 v12.9.4: Lower strength for refinement (more surgical)
                const identityStrength = isRefinement ? 0.22 : 0.28;
                const identityResultUrl = await correctiveGenerator(
                  identityPrompt,
                  generatedImageUrl, // Input: the enhanced variant
                  {
                    model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                    strength: identityStrength,
                    aspectRatio: targetAspectRatio !== 'original' ? targetAspectRatio : effectiveOriginalRatio,
                    renderMode: 'faithful' // Always faithful for identity pass
                  }
                );

                if (identityResultUrl) {
                  console.log(`[Variant ${i}] 🔐 IDENTITY PASS SUCCESS`);

                  // 🗂️ B2E (2026-07-04): sortie corrective écrite dans generated-images/{historyId}/
                  // — préfixe gouverné par le cleanup B2A (delete-history/delete-account suppriment
                  // tout le préfixe automatiquement). Le legacy images/enhanced/ est FERMÉ aux
                  // nouvelles écritures (les URLs existantes restent lisibles). Les sorties
                  // Identity/Bio exigent un historyId pour être gouvernées : sans historyId,
                  // l'upload correctif est SKIPPÉ plutôt qu'écrit dans un path non gouverné —
                  // finalUrl reste l'URL du variant, le flux continue normalement.
                  const identityFilePath = historyId
                    ? `${historyId}/identity_pass_${i}_${Date.now()}.png`
                    : null;

                  // Convert to buffer and upload
                  const identityBase64Clean = identityResultUrl.replace(/^data:image\/\w+;base64,/, '');
                  const identityBytes = Uint8Array.from(atob(identityBase64Clean), c => c.charCodeAt(0));

                  let identityUploadError: { message: string } | null = null;
                  if (identityFilePath) {
                    const { error: identityUpErr } = await supabase.storage
                      .from('generated-images')
                      .upload(identityFilePath, identityBytes, {
                        contentType: 'image/png',
                        upsert: true
                      });
                    identityUploadError = identityUpErr;
                  } else {
                    identityUploadError = { message: 'skipped_no_history_id' };
                    console.warn(`[Variant ${i}] ⚠️ B2E: Identity Pass upload skipped — no historyId (ungoverned Storage write refused)`);
                  }

                  if (!identityUploadError && identityFilePath) {
                    const { data: identityPublicUrl } = supabase.storage
                      .from('generated-images')
                      .getPublicUrl(identityFilePath);

                    finalUrl = identityPublicUrl.publicUrl;
                    identityPassApplied = true;

                    // Re-score the identity-corrected image
                    try {
                      const identityScores = await scoreImageWithGemini(
                        finalUrl,
                        category,
                        subCategory || 'portrait',
                        'Identity-restored version with preserved facial features'
                      );
                      // Only update if preservation score improved
                      if (identityScores.identity_preservation > scores.identity_preservation) {
                        scores = { ...identityScores, isEstimated: false };
                        console.log(`[Variant ${i}] 🔐 Identity Pass improved preservation: ${(scores.identity_preservation ?? 0).toFixed(1)}`);
                      } else {
                        console.log(`[Variant ${i}] 🔐 Identity Pass did not improve preservation, keeping original scores`);
                      }
                    } catch (rescoreErr) {
                      console.warn(`[Variant ${i}] ⚠️ Identity Pass re-scoring failed`);
                    }
                  }
                }
              } catch (identityErr: unknown) {
                // 🛡️ FAIL-SAFE: If Identity Pass fails, silently continue with original result
                const errMsg = identityErr instanceof Error ? identityErr.message : 'Unknown error';
                console.warn(`[Variant ${i}] ⚠️ IDENTITY PASS FAILED - Using Step 1 result (fail-safe):`, errMsg);
                // finalUrl remains the original publicUrl
                // scores remain from Step 1
              }
            }

            // =========================================================
            // 🔒 v22.0 BIOMETRIC SOVEREIGNTY: Identity Pass for INITIAL generation
            // =========================================================
            // Unlike the existing Identity Pass (refinement/singleShot only),
            // this block triggers on INITIAL 4-variant generation when identity
            // preservation scores below threshold. Uses the same corrective
            // double-pass mechanism but with a generic restoration prompt.
            // v23.1: Threshold lowered to 7.2 (expert tolerance) + isEstimated guard removed
            const INITIAL_IDENTITY_THRESHOLD = 7.2;
            if (!isRefinement && !singleShotMode && !identityPassApplied && hasOriginalReference &&
                !hasVariantEraserActive &&  // v27.x: skip generic Biometric Fortress in Magic Eraser mode; eraser-induced identity variance must not trigger a blind corrective pass
                scores.identity_preservation !== undefined && scores.identity_preservation < INITIAL_IDENTITY_THRESHOLD) {
              console.log(`[Variant ${i}] 🔒 v23.1 BIOMETRIC FORTRESS: identity=${(scores.identity_preservation ?? 0).toFixed(1)} < ${INITIAL_IDENTITY_THRESHOLD} → corrective pass`);
              await sendEvent({ type: 'status', message: `🛡️ Stabilisation identité variante ${i + 1}...` });

              try {
                // v23.1: Enrich corrective prompt with Gemini face_descriptions if available
                const faceAnchors = geminiAnalysisData?.face_descriptions?.length
                  ? geminiAnalysisData.face_descriptions
                      .map((fd: { position?: string; bone_structure?: string; skin_tone?: string; distinguishing_features?: string; hair_description?: string; approximate_age?: string }, idx: number) =>
                        `SUBJECT ${idx + 1}: ${fd.bone_structure || 'standard'} structure, ${fd.skin_tone || ''} skin, ${fd.distinguishing_features || ''}. Hair: ${fd.hair_description || 'N/A'}.`
                      )
                      .join('\n')
                  : '';

                const bioPrompt = `CORRECTIVE PASS: Synchronize facial features with high-fidelity biometric data.
                  DNA LOCK: Zero permission for OSTEOLOGICAL modification. Bone structure is mathematical immutable.
                  CEPHALOMETRIC ANCHORS (IMMUTABLE):
                  - Zygomatic arch width and prominence
                  - Mandible angle and gonial definition
                  - Bigonial width (jaw biangular distance) — ±1.5% tolerance
                  - Frontal bone contour and brow ridge
                  - Interpupillary distance (IPD) — EXACT pixel match
                  - Nasal bridge width and dorsum profile
                  - Philtrum length and lip vermilion shape
                  MYOLOGY FREEDOM: Authorized facial muscle movement for natural expression (Zygomaticus major/minor, Orbicularis oculi, Frontalis). Expressions FREE only if skeletal anchors remain pixel-fixed.
                  ${faceAnchors ? `\n[GEMINI FACE DATA]\n${faceAnchors}\n[END FACE DATA]` : ''}
                  STRICT IRIS PROTECTION: Restore original pixel colors for the eyes. Any color shift is a failure.
                  SKIN FIDELITY: Match original melanin density, texture microstructure, subsurface scattering profile.
                  Keep ALL technical improvements (lighting, color grading, sharpness, background, outfit) from enhanced image.
                  LOCK: Eye color, skin tone, facial bone structure, hair color, ear shape.
                  BODY COHERENCE LOCK: If body visible — preserve somatotype (ecto/meso/endomorph deduced from neck/jaw), body hair density (interpolated from facial follicle concentration), muscle definition, and skin continuity. Zero body alteration during facial restoration.
                  Use 0.22 energy to restore original features ONLY — zero creative deviation.`;

                // v23.1: Fallback reference gate — use imageBase64 for initial gen
                const referenceImage = originalImageUrl
                  ? originalImageUrl
                  : (originalImageBase64 ? `data:image/jpeg;base64,${originalImageBase64}`
                    : (image ? `data:image/jpeg;base64,${image}` : null));

                if (referenceImage) {
                  const bioResult = await correctiveGenerator(
                    bioPrompt,
                    generatedImageUrl, // Enhanced variant as input — corrective pass refines this
                    {
                      model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                      strength: 0.22, // v23.1: Surgical precision — face correction only
                      aspectRatio: targetAspectRatio !== 'original' ? targetAspectRatio : effectiveOriginalRatio,
                      renderMode: 'faithful' // Always faithful for identity correction
                    }
                  );

                  if (bioResult) {
                    // 🗂️ B2E (2026-07-04): même règle que l'Identity Pass — écriture dans
                    // generated-images/{historyId}/ (gouverné B2A), legacy images/enhanced/
                    // fermé aux nouvelles écritures, skip si historyId absent.
                    const bioFilePath = historyId
                      ? `${historyId}/bio_pass_${i}_${Date.now()}.png`
                      : null;
                    const bioBase64Clean = bioResult.replace(/^data:image\/\w+;base64,/, '');
                    const bioBytes = Uint8Array.from(atob(bioBase64Clean), c => c.charCodeAt(0));

                    let bioUploadError: { message: string } | null = null;
                    if (bioFilePath) {
                      const { error: bioUpErr } = await supabase.storage
                        .from('generated-images')
                        .upload(bioFilePath, bioBytes, { contentType: 'image/png', upsert: true });
                      bioUploadError = bioUpErr;
                    } else {
                      bioUploadError = { message: 'skipped_no_history_id' };
                      console.warn(`[Variant ${i}] ⚠️ B2E: Bio Pass upload skipped — no historyId (ungoverned Storage write refused)`);
                    }

                    if (!bioUploadError && bioFilePath) {
                      const { data: bioPublicUrl } = supabase.storage
                        .from('generated-images')
                        .getPublicUrl(bioFilePath);

                      // Re-score the corrected image
                      try {
                        const bioScores = await scoreImageWithGemini(
                          bioPublicUrl.publicUrl,
                          category,
                          subCategory || 'portrait',
                          'Identity-restored version with preserved facial features'
                        );
                        if (bioScores.identity_preservation > scores.identity_preservation) {
                          finalUrl = bioPublicUrl.publicUrl;
                          identityPassApplied = true;
                          scores = { ...bioScores, isEstimated: false };
                          console.log(`[Variant ${i}] 🔒 v22.0 BIOMETRIC PASS SUCCESS: identity ${(scores.identity_preservation ?? 0).toFixed(1)} (improved)`);
                        } else {
                          console.log(`[Variant ${i}] 🔒 v22.0 BIOMETRIC PASS: no improvement, keeping original`);
                        }
                      } catch (rescoreErr) {
                        // Score improved by default assumption if re-scoring fails
                        finalUrl = bioPublicUrl.publicUrl;
                        identityPassApplied = true;
                        console.warn(`[Variant ${i}] ⚠️ v22.0 BIOMETRIC PASS: re-scoring failed, using corrected image by default`);
                      }
                    }
                  }
                }
              } catch (bioErr: unknown) {
                const errMsg = bioErr instanceof Error ? bioErr.message : 'Unknown error';
                console.warn(`[Variant ${i}] ⚠️ v22.0 BIOMETRIC PASS FAILED (fail-safe): ${errMsg}`);
                // finalUrl remains unchanged — graceful degradation
              }
            }

            // v12.9.14: Subject Preservation Pass REMOVED
            // Edge blending is now handled INSIDE Master Canvas (prepareMasterCanvas)
            // This ensures variants receive a clean base image without visible seams

            // Update publicUrl to the final result (original or identity-passed)
            publicUrl = finalUrl;

            // =========================================================
            // 🛡️ v15.1 BU1: OVER-PROCESSING QUALITY SIGNAL (informational only)
            // =========================================================
            // Philosophy: NEVER reject or retry variants. The user sees ALL results
            // and decides. The 8.5+/10 scoring system handles quality gating.
            // Detection enriches variant metadata with safety flags for:
            //   - Frontend display (warning badges)
            //   - Quantum Scoring context (synthetic variants score lower naturally)
            //   - Oracle feedback loop (admin can see which variants flagged)
            let safetyWarning: string | undefined;
            try {
              // v18.9 FIX: Use imageBase64ForScoring (already fetched+converted) instead of publicUrl.
              // publicUrl is a Supabase storage URL — Gemini API rejects it as invalid inline_data.data.
              const safetyCheck = await detectOverProcessingWithGemini(image, imageBase64ForScoring || publicUrl);
              if (safetyCheck.safetyLevel === 'RED') {
                console.error(`[Variant ${i}] 🛡️ RED: Over-processing detected — ${safetyCheck.recommendation}`);
                safetyWarning = `⚠️ ${safetyCheck.recommendation}`;

                // v16.1 AUTO-RESCUE: On RED, retry with -15% strength to reduce over-processing
                // v35.6: skip rescue for multiChar — reducing strength would kill secondary subject generation
                // isTimePressed: skip rescue if <90s remaining (not enough time for a full Nano generation)
                const _rescueRemainingMs = globalTimeoutAt - Date.now();
                const isTimePressed = _rescueRemainingMs < 90_000;
                if (isMultiCharacterCompositionMode) {
                  console.log(`[Variant ${i}] 👥 v35.6 AUTO-RESCUE skipped (multiChar composition mode — strength floor must hold)`);
                } else if (isTimePressed) {
                  console.warn(`[Variant ${i}] ⏭️ AUTO-RESCUE skipped — time-pressed (${Math.round(_rescueRemainingMs / 1000)}s remaining < 90s needed)`);
                } else {
                const rescueStrength = Math.max(0.20, finalStrength * 0.85);
                console.log(`[Variant ${i}] 🛡️ AUTO-RESCUE: Retrying with strength ${(rescueStrength ?? 0).toFixed(2)} (was ${(finalStrength ?? 0).toFixed(2)})`);
                try {
                  const rescueResult = await correctiveGenerator(variantPrompt, workingImage, {
                    model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                    mode: intensityMode,
                    strength: rescueStrength,
                    aspectRatio: targetAspectRatio,
                    renderMode,
                    detailLevel: 'standard', // skip upscale on rescue
                    seed: variantSeed,
                  });
                  if (rescueResult) {
                    generatedImageUrl = rescueResult;
                    publicUrl = rescueResult;
                    safetyWarning = undefined; // Clear warning — rescue variant is cleaner
                    console.log(`[Variant ${i}] 🛡️ AUTO-RESCUE SUCCESS — cleaner variant generated`);
                  }
                } catch (rescueErr) {
                  console.warn(`[Variant ${i}] 🛡️ AUTO-RESCUE failed, keeping original variant:`, rescueErr);
                }
                } // end !isMultiCharacterCompositionMode && !isTimePressed
              } else if (safetyCheck.safetyLevel === 'YELLOW') {
                console.warn(`[Variant ${i}] 🛡️ YELLOW: ${safetyCheck.recommendation}`);
                safetyWarning = safetyCheck.recommendation;
              }
              // GREEN: no warning, variant is natural
            } catch (safetyErr) {
              // Fail open — never block a variant because safety check itself failed
              console.warn(`[Variant ${i}] 🛡️ Safety check failed (accepting variant):`, safetyErr);
            }

            // =========================================================
            // 🛡️ REFINE DELIVERY GATE (Plan A — 2026-06-12)
            // A paid refinement must never deliver a worse image than its parent.
            // Decision uses REAL quantum scores only (estimated → gate bypassed,
            // current behavior preserved). Exactly 1 retry — straight-line code,
            // no loop. If neither attempt beats the parent: refund + counter
            // deliver best attempt regardless — no refund, no block.
            // =========================================================
            let refineGateStatus: 'REFINE_IMPROVED' | 'REFINE_RETRY_USED' | 'REFINE_BELOW_PARENT' | 'REFINE_RETRY_BELOW_PARENT' | null = null;
            if (isRefinement && refineParentFinalScore !== null) {
              const scoresAreReal = scores.isEstimated === false
                && (scores as { isQuantum?: boolean }).isQuantum !== false;
              if (!scoresAreReal) {
                console.warn(`[RefineGate] ⏭️ Gate skipped — refined scores are estimated/degraded (no delivery decision on estimated scores)`);
              } else if ((scores.final_score ?? 0) >= refineParentFinalScore) {
                refineGateStatus = 'REFINE_IMPROVED';
                console.log(`[RefineGate] ✅ Refined ${(scores.final_score ?? 0).toFixed(2)} >= parent ${refineParentFinalScore.toFixed(2)} — delivering`);
              } else {
                console.warn(`[RefineGate] ⚠️ Refined ${(scores.final_score ?? 0).toFixed(2)} < parent ${refineParentFinalScore.toFixed(2)} — single retry`);
                let retryUsed = false;
                const gateRemainingMs = globalTimeoutAt - Date.now();
                if (shouldApplyWatermark || shouldApplyBlur) {
                  console.warn(`[RefineGate] ⏭️ Retry skipped — freemium watermark/blur pipeline not replicated in retry path`);
                } else if (gateRemainingMs < 60_000) {
                  console.warn(`[RefineGate] ⏭️ Retry skipped — time-pressed (${Math.round(gateRemainingMs / 1000)}s < 60s)`);
                } else {
                  try {
                    await sendEvent({
                      type: 'status',
                      message: userLanguage === 'fr'
                        ? '🛡️ Garantie qualité : nouvelle tentative d\'affinage...'
                        : '🛡️ Quality guarantee: retrying refinement...',
                    });
                    const retryImage = await correctiveGenerator(variantPrompt, workingImage, {
                      model: bananaModel === 'banana-pro' ? 'nano-banana-pro' : 'nano-banana',
                      mode: intensityMode,
                      strength: finalStrength,
                      aspectRatio: targetAspectRatio,
                      renderMode,
                      detailLevel: 'standard', // no upscale on gate retry
                      seed: variantSeed,
                    });
                    if (retryImage) {
                      // Score the retry through the SAME scoring path/params as the first attempt
                      let retryB64 = retryImage;
                      if (!retryB64.startsWith('data:')) {
                        const rResp = await fetch(retryImage, { signal: AbortSignal.timeout(15_000) });
                        const rBuf = new Uint8Array(await rResp.arrayBuffer());
                        let rBin = '';
                        for (let k = 0; k < rBuf.length; k++) rBin += String.fromCharCode(rBuf[k]);
                        retryB64 = `data:image/png;base64,${btoa(rBin)}`;
                      }
                      const { scores: retryQuantum, isQuantum: retryIsQuantum } = await scoreImageSmart(
                        retryB64,
                        category,
                        subCategory || 'portrait',
                        derivative,
                        undefined,
                        bodyContextualWeights,
                        true,
                        refinementGoal ?? undefined,
                        secondaryRefinementGoals ?? undefined,
                        intensityMode,
                      );
                      if (retryIsQuantum && retryQuantum.final_score > (scores.final_score ?? 0)) {
                        // Retry beats first attempt — recompute V29 target fields vs the SAME parent diagnostic
                        const beforeGdGate = granularDiagnostic as Record<string, { subScores?: Record<string, number> }> | null;
                        const gateCats = ['identity', 'theme', 'aesthetics', 'technical'] as const;
                        let rTargetedDelta: number | undefined;
                        let rPerCriterion: Record<string, number> | undefined;
                        let rOutcomes: Array<{ goal: string; key: string; before: number; after: number; delta: number; status: TargetOutcomeStatus }> | undefined;
                        if (refinementGoal && beforeGdGate) {
                          const pd: Record<string, number> = {};
                          for (const cat of gateCats) {
                            const b = beforeGdGate[cat]?.subScores;
                            const a = (retryQuantum[cat] as { subScores?: Record<string, number> } | undefined)?.subScores;
                            if (b && a) {
                              for (const [k, av] of Object.entries(a)) {
                                if (typeof b[k] === 'number' && typeof av === 'number') pd[k] = Number((av - b[k]).toFixed(2));
                              }
                            }
                          }
                          rPerCriterion = Object.keys(pd).length > 0 ? pd : undefined;
                          const gateGoals = [refinementGoal, ...((secondaryRefinementGoals ?? []).map(sg => sg.goal))];
                          const outs: Array<{ goal: string; key: string; before: number; after: number; delta: number; status: TargetOutcomeStatus }> = [];
                          for (const g of gateGoals) {
                            const m = REFINE_GOAL_SUBKEY_MAP[g];
                            if (!m) continue;
                            const bv = beforeGdGate[m.cat]?.subScores?.[m.sub];
                            const av = (retryQuantum[m.cat] as { subScores?: Record<string, number> } | undefined)?.subScores?.[m.sub];
                            if (typeof bv === 'number' && typeof av === 'number') {
                              const d = Number((av - bv).toFixed(2));
                              outs.push({ goal: g, key: m.sub, before: bv, after: av, delta: d, status: classifyTargetOutcome(d) });
                            }
                          }
                          rOutcomes = outs.length > 0 ? outs : undefined;
                          if (outs.length > 0) rTargetedDelta = Number((outs.reduce((acc, o) => acc + o.delta, 0) / outs.length).toFixed(2));
                        }
                        scores = {
                          final_score: retryQuantum.final_score,
                          identity_preservation: retryQuantum.identity.score,
                          technical_quality: retryQuantum.technical.score,
                          aesthetic_appeal: retryQuantum.aesthetics.score,
                          theme_relevance: retryQuantum.theme.score,
                          improvement_delta: retryQuantum.final_score - (previousVariantScore !== null ? previousVariantScore : (body.originalScore ?? 0)),
                          isEstimated: false,
                          quantum: retryQuantum,
                          isQuantum: retryIsQuantum,
                          targeted_delta: rTargetedDelta,
                          per_criterion_deltas: rPerCriterion,
                          target_outcomes: rOutcomes,
                        };
                        publicUrl = retryImage; // AUTO-RESCUE precedent: image delivered directly (no re-upload)
                        generatedImageUrl = retryImage;
                        const gateCi = variantScoresCollector.findIndex(v => v.index === i);
                        if (gateCi !== -1) {
                          variantScoresCollector[gateCi].final_score = retryQuantum.final_score;
                          variantScoresCollector[gateCi].scores = scores;
                        }
                        retryUsed = true;
                        console.log(`[RefineGate] 🔁 Retry better: ${retryQuantum.final_score.toFixed(2)} — swapped in`);
                      } else {
                        console.log(`[RefineGate] Retry ${retryIsQuantum ? retryQuantum.final_score.toFixed(2) : 'estimated'} did not beat first attempt ${(scores.final_score ?? 0).toFixed(2)} — keeping first for decision`);
                      }
                    }
                  } catch (gateRetryErr) {
                    console.warn(`[RefineGate] Retry failed — keeping first attempt for decision:`, gateRetryErr);
                  }
                }

                // Final decision on the best available attempt
                if ((scores.final_score ?? 0) >= refineParentFinalScore) {
                  refineGateStatus = retryUsed ? 'REFINE_RETRY_USED' : 'REFINE_IMPROVED';
                  console.log(`[RefineGate] ✅ ${refineGateStatus}: ${(scores.final_score ?? 0).toFixed(2)} >= parent ${refineParentFinalScore.toFixed(2)}`);
                } else {
                  // Best attempt did not reach parent — deliver it anyway, no refund
                  refineGateStatus = retryUsed ? 'REFINE_RETRY_BELOW_PARENT' : 'REFINE_BELOW_PARENT';
                  console.warn(`[RefineGate] ⚠️ ${refineGateStatus}: best ${(scores.final_score ?? 0).toFixed(2)} < parent ${refineParentFinalScore.toFixed(2)} — delivering anyway`);
                }
              }
            }

            // =========================================================
            // ENVOI RESULTAT AU FRONTEND
            // =========================================================
            // 🎯 v8.0.12: Include Gemini strategy data for frontend display
            await sendEvent({
              type: 'variant',
              variantIndex: i,
              url: publicUrl,
              prompt: sanitizeForLog(variantPrompt.substring(0, 500)),
              scores: { ...scores, ...(comparativeScore !== undefined ? { comparative_score: comparativeScore } : {}) },
              seed: variantSeed,  // 🌱 A2 Seed Bridge: For Sandbox Replay
              upscaled: detailLevel !== 'standard' && generatedImageUrl !== preUpscaleUrl,  // 🔬 A1: HD flag
              characterLockActive,  // 🔐 A2: Identity preservation active
              coherentPromptPreview: recipeCoherentPrompt,  // 🎯 v16.1: Full prompt for DB persistence (was 200 chars)
              settings: {
                mode: renderMode,
                intensity: intensityMode,
                derivative,
                detailLevel,
                signatureBlend: renderMode === 'faithful' ? `V${i + 1}` : undefined,
                ...(renderMode === 'faithful' && technicianSlots ? (() => { const _sseSlot = technicianSlots.find(s => s.slotIndex === i); return (_sseSlot && _sseSlot.technician !== 'auto') ? { selectedTechnician: _sseSlot.technician } : {}; })() : {}),
                // B4.1: Auto → resolved technician UI truth. `typeof` guard is a runtime crash shield only —
                // correctness comes from resolvedTechnicianForSSE being declared outside the faithful-mode
                // if-block (see declaration above), never from this guard alone. Omits the field entirely
                // (no null, no empty string, no default) unless Auto genuinely resolved.
                ...(typeof resolvedTechnicianForSSE !== 'undefined' && resolvedTechnicianForSSE ? { resolvedTechnician: resolvedTechnicianForSSE } : {}),
              },
              // 🎯 GEMINI STRATEGY DATA - For VariantCarousel/StrategyDetailView display
              strategy: {
                // v18.9: Faithful mode — display prestige signature title (Le Sculpteur/Le Coloriste/etc.)
                // Creative mode — display Gemini recipe name (contextual, derivative-aware)
                name: (renderMode === 'faithful' && signatureBlend)
                  ? `${signatureBlend.title} — ${signatureBlend.subtitle}`
                  : currentRecipe.name || `Variante ${i + 1}`,
                // 🎯 v24.1: Derivative-aware description (reuse faithfulDescription from variant_start)
                description: (renderMode === 'faithful' && signatureBlend)
                  ? faithfulDescription
                  : recipeDescription,
                coherentPrompt: recipeCoherentPrompt.substring(0, 300), // Limit for SSE
                // B.7: Faithful mode — technician-aware UI truth. Index: 0=SCULPTOR, 1=COLORIST, 2=OPTICIAN, 3=RESTORER (default)
                technical_focus: (renderMode === 'faithful' && signatureBlend)
                  ? (
                    effectiveBlendIndex === 0 ? ['lighting', 'contrast', 'shadow_depth'] :
                    effectiveBlendIndex === 1 ? ['tonal_balance', 'color_harmony', 'controlled_color_grading'] :
                    effectiveBlendIndex === 2 ? ['sharpness', 'clarity', 'optical_detail'] :
                    effectiveBlendIndex === 4 ? ['exposure_recovery', 'shadow_lift', 'highlight_containment'] :
                    ['correction', 'restoration', 'natural_balance']
                  )
                  : currentRecipe.technical_focus || [],
                // v18.12 P1-3: Expertise Appliquée — expose technician directives to frontend
                technicalDirectives: (renderMode === 'faithful' && signatureBlend)
                  ? (signatureBlend.technicalDirectives || '').substring(0, 300)
                  : undefined
              },
              // 🔮 v20.1: Quantum directive for frontend display
              quantumDirective: signatureBlend?.quantumDirective,
              // 🛡️ v16.5: Blur source flag for frontend badge "Qualité source : Basse"
              isBlurrySource: isBlurry,
              // P1-3: Freemium gate — frontend shows paywall popup when true
              is_blurred: shouldApplyBlur,
              // 🔒 v22.0: Identity stabilized badge — shown when biometric pass was auto-triggered
              ...(identityPassApplied ? { identityStabilized: true } : {}),
              // 🛡️ v14: Safety warning if over-processing detected (YELLOW level)
              ...(safetyWarning ? { safetyWarning } : {}),
              // 🛡️ Plan A Delivery Gate: REFINE_IMPROVED | REFINE_RETRY_USED (additive — current FE ignores it)
              ...(refineGateStatus ? { refine_status: refineGateStatus } : {}),
              provider_used: _providerUsed,
              model_used: _modelUsed,
            });

            console.log(`[Variant ${i}] 📡 SSE EVENT SENT`);

            // P1-8: Audit log — fire-and-forget, never blocks the stream
            if (authenticatedUserId) {
              const costPerVariant = bananaModel === 'banana-pro' ? 10 : 5; // NB2 pricing 2026-06-12
              const supabaseAudit = createClient(
                Deno.env.get('SUPABASE_URL')!,
                Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
              );
              supabaseAudit.from('audit_generations').insert({
                user_id: authenticatedUserId,
                model_used: bananaModel || 'nano_banana',
                credits_consumed: costPerVariant,
                variant_index: i,
                is_freemium: isFreemiumUser,
                final_score: scores.final_score ?? null,
                metadata: {
                  category,
                  mode: renderMode,
                  derivative: derivative || null,
                  variant_count: effectiveIterations,
                  refinement: isRefinement,
                },
              }).then(({ error }) => {
                if (error) console.warn(`[Audit] ⚠️ audit_generations insert failed:`, error.message);
              });
            }

            // v14.6 M16: Sigma-based anomaly detection (replaces hard 4.0 threshold)
            // Flags scores that are statistically anomalous for this user
            if (!scores.isEstimated && authenticatedUserId) {
              try {
                const supabaseAdmin = createClient(
                  Deno.env.get('SUPABASE_URL')!,
                  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
                );

                // Compute user-specific anomaly threshold from last 20 scores
                let anomalyThreshold = ANOMALY_FALLBACK_THRESHOLD; // v16.2: SSOT fallback if no history
                let computedMean: number | null = null;
                let computedSigma: number | null = null;

                const { data: historyScores } = await supabaseAdmin
                  .from('history')
                  .select('final_score')
                  .eq('user_id', authenticatedUserId)
                  .not('final_score', 'is', null)
                  .order('created_at', { ascending: false })
                  .limit(20);

                if (historyScores && historyScores.length >= 5) {
                  const vals = historyScores.map((h: { final_score: number }) => h.final_score);
                  computedMean = vals.reduce((a: number, b: number) => a + b, 0) / vals.length;
                  const variance = vals.reduce((sum: number, v: number) => sum + (v - computedMean!) ** 2, 0) / vals.length;
                  computedSigma = Math.sqrt(variance);
                  // v16.2: SSOT constants from scoringConstants.ts
                  anomalyThreshold = Math.max(ANOMALY_FLOOR, computedMean - ANOMALY_SIGMA_MULTIPLIER * computedSigma);
                  console.log(`[Variant ${i}] 📊 M16 sigma: mean=${(computedMean ?? 0).toFixed(2)}, σ=${(computedSigma ?? 0).toFixed(2)}, threshold=${(anomalyThreshold ?? 4).toFixed(2)}`);
                } else {
                  console.log(`[Variant ${i}] 📊 M16: <5 historical scores, using fallback threshold (4.0)`);
                }

                if (scores.final_score < anomalyThreshold) {
                  // M16: Flag in user_feedback
                  const { data: fbData } = await supabaseAdmin.from('user_feedback').insert({
                    user_id: authenticatedUserId,
                    feedback_type: 'low_score',
                    variant_index: i,
                    description: `[AUTO] Anomaly: ${(scores.final_score ?? 0).toFixed(1)}/10 < threshold ${(anomalyThreshold ?? 4).toFixed(1)} (σ-based)`,
                    sse_request_body: { category, renderMode, intensityMode, bananaModel, detailLevel, seed: variantSeed },
                    variant_scores: { final_score: scores.final_score },
                    image_url: publicUrl,
                    auto_flagged: true,
                    status: 'pending',
                  }).select('id').single();

                  // v14.6 Self-Healing: Auto-populate regression corpus
                  await supabaseAdmin.from('regression_corpus' as string).insert({
                    user_id: authenticatedUserId,
                    category,
                    render_mode: renderMode,
                    intensity_mode: intensityMode,
                    model: bananaModel,
                    detail_level: detailLevel,
                    variant_index: i,
                    final_score: scores.final_score,
                    anomaly_threshold: anomalyThreshold,
                    sigma: computedSigma,
                    mean_score: computedMean,
                    image_url: publicUrl,
                    feedback_id: fbData?.id || null,
                  }).then(() => {
                    console.log(`[Variant ${i}] 🧬 Self-Healing: Regression entry auto-created`);
                  }).catch(() => { /* non-fatal */ });

                  console.log(`[Variant ${i}] 🚩 M16: Anomaly flagged (${(scores.final_score ?? 0).toFixed(1)} < ${(anomalyThreshold ?? 4).toFixed(1)})`);
                }
              } catch { /* non-fatal */ }
            }

            console.log(`[Variant ${i}] ========== COMPLETE ==========\n`);
          }; // End of generateVariant

          // =========================================================
          // 🤖 v14.7 AUTO-PILOT v2: Progressive Sequential Generation
          // Generate variants one by one. After each, check score >= 8.5.
          // If excellent, stop early and refund credits for skipped variants.
          // Cost: 20 credits total = 5 per variant × 4 variants max.
          // ⏱️ v14 GLOBAL TIMEOUT: 120s max to prevent infinite hang
          // =========================================================
          let autoPilotTriggered = false;
          let autoPilotTriggerScore = 0;
          let generatedCount = 0;
          let creditsRefunded = 0;
          // v16.2: AUTOPILOT_THRESHOLD imported from scoringConstants.ts (SSOT)
          // P1-14: model-aware cost per variant for accurate autopilot refunds
          const COST_PER_VARIANT = costPerVariantUnit;

          // 🤖 v14.7: Continuation mode — skip analysis, generate remaining only
          // 🔄 v16.1: SSE Resume — start from reconnection point if client provides resumeFromVariant
          const effectiveIterations = autoPilotContinue ? continuationVariantsCount
            : resumeFromVariant > 0 ? (iterations - resumeFromVariant) : iterations;
          const startIndex = autoPilotContinue ? continuationStartFrom
            : resumeFromVariant > 0 ? resumeFromVariant
            : variantStartIndex;

          // Dynamic timeout: 90s/variant + 30s buffer, capped at 130s (20s under Supabase Pro 150s wall_clock)
          const GLOBAL_TIMEOUT_MS = Math.min(requestedVariants * 90_000 + 30_000, 130_000);
          const globalTimeoutAt = Date.now() + GLOBAL_TIMEOUT_MS;
          console.log(`[enhance-image] ⏱️ Timeout: ${GLOBAL_TIMEOUT_MS / 1000}s (${requestedVariants} variant(s) × 90s + 30s buffer, cap 130s)`);


          for (let i = startIndex; i < startIndex + effectiveIterations; i++) {
            // ⏱️ Check global timeout before each variant
            if (Date.now() > globalTimeoutAt) {
              console.error(`[enhance-image] ⏱️ GLOBAL TIMEOUT: 120s exceeded at variant ${i}`);
              // v15.4 2.10: Notify client before breaking
              await sendEvent({
                type: 'error',
                error: userLanguage === 'fr'
                  ? `Délai dépassé (${GLOBAL_TIMEOUT_MS / 1000}s). ${generatedCount} variante(s) livrée(s) sur ${effectiveIterations}.`
                  : `Timeout exceeded (${GLOBAL_TIMEOUT_MS / 1000}s). ${generatedCount} of ${effectiveIterations} variant(s) delivered.`,
                partial: true,
                deliveredCount: generatedCount,
              });
              // 💳 v17.0 FINANCIAL ATOMICITY: Full refund if timeout before any variant delivered
              // P0.4 (T3): paid refinements are now refunded too on zero-variant delivery.
              // Non-refine: refund_credits_sse_failure (cap 20) with creditCost.
              // Refine: refund_credits_refinement (cap 80) with the EXACT amount deducted.
              if (generatedCount === 0 && !zeroDeliveryRefundExecuted && authenticatedUserId && operationId && (!isRefinement || refineCreditCostCharged !== null)) {
                try {
                  const refundAmount = isRefinement ? (refineCreditCostCharged as number) : creditCost;
                  const refundFn = isRefinement ? 'refund_credits_refinement' : 'refund_credits_sse_failure';
                  const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
                  const { data: refundResult } = await adminClient.rpc(refundFn, {
                    p_user_id: authenticatedUserId,
                    p_amount: refundAmount,
                    p_operation_id: operationId,
                  });
                  const refundRow = refundResult?.[0] || refundResult;
                  if (refundRow?.success) {
                    zeroDeliveryRefundExecuted = true; // B2D: bloque tout second refund zéro-output
                    console.log(`[Credits] 💰 SSE timeout refund${isRefinement ? ' (refinement)' : ''}: ${refundAmount} credits returned (new balance: ${refundRow.new_balance})`);
                  } else {
                    console.error(`[Credits] ❌ SSE timeout refund failed: ${refundRow?.error_code}`);
                    captureException(new Error(`SSE timeout refund failed: ${refundRow?.error_code}`));
                  }
                } catch (refundErr) {
                  console.error('[Credits] ❌ SSE timeout refund exception:', refundErr);
                  captureException(refundErr);
                }
              }
              // 💳 PARTIAL REFUND: Reimburse skipped variants (user paid for N, received <N)
              if (generatedCount > 0 && generatedCount < effectiveIterations && authenticatedUserId && operationId && !isRefinement) {
                const skippedCount = effectiveIterations - generatedCount;
                const partialRefundAmount = skippedCount * COST_PER_VARIANT;
                try {
                  const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
                  const { data: refundResult } = await adminClient.rpc('refund_credits_sse_failure', {
                    p_user_id: authenticatedUserId,
                    p_amount: partialRefundAmount,
                    p_operation_id: `${operationId}-partial`,
                  });
                  const refundRow = refundResult?.[0] || refundResult;
                  if (refundRow?.success) {
                    console.log(`[Credits] 💰 Partial timeout refund: ${partialRefundAmount} cr returned (${skippedCount} skipped variant(s), new balance: ${refundRow.new_balance})`);
                  } else {
                    console.error(`[Credits] ❌ Partial timeout refund failed: ${refundRow?.error_code}`);
                    captureException(new Error(`Partial timeout refund failed: ${refundRow?.error_code}`));
                  }
                } catch (refundErr) {
                  console.error('[Credits] ❌ Partial timeout refund exception:', refundErr);
                  captureException(refundErr);
                }
              }
              break;
            }

            // 🛑 Abort check
            if (aborted) {
              console.warn(`[enhance-image] 🛑 ABORTED at variant ${i}`);
              break;
            }

            await generateVariant(i);
            generatedCount++;

            // 🤖 Auto-Pilot check (P1-15): score >= 8.5 → stop early
            // Requires: ≥2 variants generated, not last variant, not continuation mode
            if (!singleShotMode && !autoPilotContinue && effectiveIterations > 1 && i < startIndex + effectiveIterations - 1 && generatedCount >= 2) {
              const latestScore = variantScoresCollector.find(v => v.index === i)?.final_score || 0;
              if (latestScore >= AUTOPILOT_THRESHOLD) {
                autoPilotTriggered = true;
                autoPilotTriggerScore = latestScore;
                const skipped = effectiveIterations - generatedCount;
                creditsRefunded = skipped * COST_PER_VARIANT;
                console.log(`[enhance-image] 🤖 AUTO-PILOT v2: Variant ${i} scored ${(latestScore ?? 0).toFixed(1)} >= ${AUTOPILOT_THRESHOLD}, stopping. ${skipped} variants skipped, ${creditsRefunded} credits to refund.`);
                await sendEvent({
                  type: 'status',
                  message: userLanguage === 'fr'
                    ? `Auto-pilot: score excellent (${(latestScore ?? 0).toFixed(1)}/10) ! ${creditsRefunded} crédits économisés.`
                    : `Auto-pilot: excellent score (${(latestScore ?? 0).toFixed(1)}/10)! ${creditsRefunded} credits saved.`
                });
                break;
              }
            }
          }

          currentStage = 'completing';

          // 💳 v14.7: Refund credits for skipped variants
          if (autoPilotTriggered && creditsRefunded > 0 && authenticatedUserId && operationId) {
            try {
              const supabaseAdmin = createClient(
                Deno.env.get('SUPABASE_URL')!,
                Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
              );
              const { data: refundResult } = await supabaseAdmin.rpc('refund_credits_autopilot', {
                p_user_id: authenticatedUserId,
                p_amount: creditsRefunded,
                p_operation_id: operationId,
              });
              const refundRow = refundResult?.[0] || refundResult;
              if (refundRow?.success) {
                console.log(`[Credits] 💰 Auto-pilot refund: ${creditsRefunded} credits returned (new balance: ${refundRow.new_balance})`);
              } else {
                console.warn(`[Credits] ⚠️ Auto-pilot refund failed: ${refundRow?.error_code}`);
              }
            } catch (refundErr) {
              console.error(`[Credits] ❌ Auto-pilot refund error:`, refundErr);
            }
          }

          // 💓 Stop heartbeat
          if (heartbeatIntervalRef) clearInterval(heartbeatIntervalRef);

          // Log results summary
          const fulfilled = generatedCount;
          const rejected = (effectiveIterations - generatedCount);
          console.log(`[enhance-image] 📊 Results: ${fulfilled} generated, ${rejected} skipped${autoPilotTriggered ? ' (AUTO-PILOT)' : ''}`);

          // 🚨 G3.3/H4 CASH LEAK → 💳 B2D FIX (2026-07-04): zéro output livré + crédits
          // déduits → restauration automatique des crédits, exactement une fois
          // (flag zeroDeliveryRefundExecuted — la RPC n'est pas SQL-idempotente).
          // Couvre le cas prouvé : blocage safety/provider → aiClient return null →
          // throw par-variant avalé → boucle finie "normalement" avec fulfilled===0.
          // Preuve de déduction : operationId n'est créé qu'au moment du deduct (pattern
          // partagé avec les refunds timeout/catch existants) ; creditCost > 0 et !isAdmin
          // (deduct_credits_atomic exempte l'admin) excluent les flux gratuits/mock.
          if (fulfilled === 0 && authenticatedUserId && operationId && creditCost > 0 && !isAdmin && !isRefinement) {
            let auditLogged = false;
            if (!zeroDeliveryRefundExecuted) {
              try {
                const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
                const { data: refundResult } = await adminClient.rpc('refund_credits_sse_failure', {
                  p_user_id: authenticatedUserId,
                  p_amount: creditCost,
                  p_operation_id: operationId,
                });
                const refundRow = refundResult?.[0] || refundResult;
                if (refundRow?.success) {
                  zeroDeliveryRefundExecuted = true;
                  console.log(`[Credits] 💰 B2D zero-output refund: ${creditCost} credits returned (new balance: ${refundRow.new_balance}, op: ${operationId})`);
                } else {
                  console.error(`[Credits] ❌ B2D zero-output refund NOT confirmed: ${refundRow?.error_code} (op: ${operationId})`);
                }
                // Audit d'échec AWAITÉ — colonnes variant_index/final_score nullables, zéro
                // migration. Raisons internes tronquées (pas d'image, pas de détails classifier).
                const { error: auditError } = await adminClient.from('audit_generations').insert({
                  user_id: authenticatedUserId,
                  model_used: bananaModel || 'nano_banana',
                  credits_consumed: creditCost,
                  variant_index: null,
                  is_freemium: isFreemiumUser,
                  final_score: null,
                  metadata: {
                    failure_reason: 'no_usable_output',
                    operation_id: operationId,
                    requested: effectiveIterations,
                    fulfilled: 0,
                    credits_refunded: zeroDeliveryRefundExecuted ? creditCost : 0,
                    reasons: variantFailureReasons.slice(0, 4).map(r => r.slice(0, 160)),
                    category,
                    mode: renderMode,
                  },
                });
                if (auditError) {
                  console.warn(`[Audit] ⚠️ B2D failure audit insert failed:`, auditError.message);
                } else {
                  auditLogged = true;
                }
              } catch (refundErr) {
                console.error('[Credits] ❌ B2D zero-output refund exception:', refundErr);
              }
            }
            const refundConfirmed = zeroDeliveryRefundExecuted;
            await sendEvent({
              type: 'generation_blocked_refunded',
              failureCode: 'no_usable_output',
              creditsRefunded: refundConfirmed ? creditCost : 0,
              refundConfirmed,
              auditLogged,
            });
            captureException(
              new Error(`[CASH LEAK] Deduction without image: ${creditCost} credits deducted, 0 variants generated`),
              {
                function: 'enhance-image',
                userId: authenticatedUserId,
                operationId,
                creditCost,
                category,
                subCategory,
                renderMode,
                bananaModel,
                effectiveIterations,
                refunded: refundConfirmed,
              }
            );
            console.error(`[Credits] 🚨 ZERO-OUTPUT: ${creditCost} credits deducted, 0 images generated (op: ${operationId}, refunded: ${refundConfirmed})`);
          }

          // ========================================
          // H. FIN DU STREAM + 🏆 v14.2 RANKING QUANTUM
          // ========================================
          const ranking = variantScoresCollector
            .sort((a, b) => b.final_score - a.final_score)
            .map(v => v.index);

          const bestVariantIndex = ranking.length > 0 ? ranking[0] : 0;
          const bestScore = variantScoresCollector.find(v => v.index === bestVariantIndex)?.final_score || 0;

          console.log(`[enhance-image] 🏆 RANKING: best=#${bestVariantIndex} (${(bestScore ?? 0).toFixed(1)}/10), order=[${ranking.join(',')}]`);

          // 🎯 v18.5 Axe I: Save quantum_scores per variant to DB BEFORE complete event
          // Ensures "Bug du Poisson Rouge" is fixed even if frontend fails after complete event
          if (historyId && variantScoresCollector.length > 0) {
            try {
              const quantumVariants = variantScoresCollector
                .map(v => {
                  const q = (v.scores as Record<string, unknown>).quantum as Record<string, unknown> | undefined;
                  if (!q) return null;
                  return {
                    index: v.index,
                    final_score: v.final_score,
                    identity: q.identity,
                    theme: q.theme,
                    aesthetics: q.aesthetics,
                    technical: q.technical,
                    isQuantum: (v.scores as Record<string, unknown>).isQuantum ?? true,
                  };
                })
                .filter(Boolean);
              if (quantumVariants.length > 0) {
                await supabase.from('history').update({
                  quantum_scores: { variants: quantumVariants }
                }).eq('id', historyId);
                console.log(`[enhance-image] 💾 quantum_scores saved for ${quantumVariants.length} variant(s) (Axe I)`);
              }
            } catch (dbErr) {
              console.warn('[enhance-image] ⚠️ quantum_scores DB save failed (non-fatal):', dbErr);
            }
          }

          // 🎯 v14.7: Generate dynamic expertise summary for Expert's Choice banner
          const bestScores = variantScoresCollector.find(v => v.index === bestVariantIndex)?.scores || {};
          const expertSummaryParts: string[] = [];
          const identity = (bestScores as Record<string, number>).identity_preservation || 0;
          const aesthetic = (bestScores as Record<string, number>).aesthetic_appeal || 0;
          const technical = (bestScores as Record<string, number>).technical_quality || 0;
          const theme = (bestScores as Record<string, number>).theme_relevance || 0;

          // Pick the 2 strongest dimensions for the summary
          const dims = [
            { key: 'identity', score: identity, en: 'Identity perfectly preserved', fr: 'Identité parfaitement préservée' },
            { key: 'aesthetic', score: aesthetic, en: 'Outstanding visual quality', fr: 'Qualité visuelle remarquable' },
            { key: 'technical', score: technical, en: 'Optimal optical clarity', fr: 'Clarté optique optimale' },
            { key: 'theme', score: theme, en: 'Ideal thematic match', fr: 'Correspondance thématique idéale' },
          ].sort((a, b) => b.score - a.score);

          if (dims[0].score >= EXPERT_SUMMARY_THRESHOLD) expertSummaryParts.push(dims[0].key);
          if (dims[1].score >= EXPERT_SUMMARY_THRESHOLD) expertSummaryParts.push(dims[1].key);

          const expertSummary = {
            topDimensions: expertSummaryParts,
            labels: {
              en: dims.filter(d => d.score >= EXPERT_SUMMARY_THRESHOLD).slice(0, 2).map(d => d.en),
              fr: dims.filter(d => d.score >= EXPERT_SUMMARY_THRESHOLD).slice(0, 2).map(d => d.fr),
            },
            detailedScores: { identity, aesthetic, technical, theme },
          };

          const failedVariantIndices: number[] = [];

          await sendEvent({
            type: 'complete',
            message: autoPilotTriggered
              ? `Auto-pilot: ${generatedCount} variant${generatedCount > 1 ? 's' : ''}, ${creditsRefunded} credits saved`
              : 'All variants generated',
            totalVariants: effectiveIterations,
            successfulVariants: fulfilled,
            failedVariants: rejected,
            failedVariantIndices,
            renderMode,
            intensityMode,
            watermarkApplied: shouldApplyWatermark,
            // 🏆 v14.2: Ranking & Expert's Choice
            bestVariantIndex,
            bestScore,
            ranking,
            autoSelected: bestScore >= AUTOPILOT_THRESHOLD,
            // 🎯 v14.7: Dynamic expertise summary for copywriting-style messages
            expertSummary,
            // 🤖 v14.7: Auto-Pilot v2 metadata
            autoPilot: autoPilotTriggered,
            autoPilotScore: autoPilotTriggered ? autoPilotTriggerScore : undefined,
            // 💳 v14.7: Auto-Pilot savings data for frontend banner
            autoPilotSavings: autoPilotTriggered ? {
              generated: generatedCount,
              skipped: effectiveIterations - generatedCount,
              total: effectiveIterations,
              creditsRefunded,
              triggerScore: autoPilotTriggerScore,
              canGenerateRemaining: true,
              remainingCost: creditsRefunded,
            } : null,
          });

          console.log('[enhance-image] ✅ All variants complete, closing stream');

          // P2-3: reward referrer fire-and-forget — idempotent SQL fn, safe to call every generation
          if (fulfilled > 0 && !isRefinement && authenticatedUserId) {
            const supabaseRef = createClient(
              Deno.env.get('SUPABASE_URL')!,
              Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
            );
            supabaseRef.rpc('reward_referrer', { p_new_user_id: authenticatedUserId })
              .then(({ data }) => {
                if (data === true) console.log(`[Referral] ✅ Rewarded referrer of ${authenticatedUserId}`);
              })
              .catch((e) => console.warn('[Referral] reward_referrer failed (non-critical):', e));
          }

          try { controller.close(); } catch { /* stream already closed */ }

        } catch (err: unknown) {
          console.error("[enhance-image] Stream Error:", err);
          captureException(err);
          const errMsg = err instanceof Error ? err.message : 'Stream error';
          try { await sendEvent({ type: 'error', error: errMsg }); } catch { /* stream closed */ }
          // 💳 v17.0 FINANCIAL ATOMICITY: Full refund if stream crashed before any variant
          // P0.4 (T3): paid refinements refunded too (refund_credits_refinement, exact amount)
          if (generatedCount === 0 && !zeroDeliveryRefundExecuted && authenticatedUserId && operationId && (!isRefinement || refineCreditCostCharged !== null)) {
            try {
              const refundAmount = isRefinement ? (refineCreditCostCharged as number) : creditCost;
              const refundFn = isRefinement ? 'refund_credits_refinement' : 'refund_credits_sse_failure';
              const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
              const { data: refundResult } = await adminClient.rpc(refundFn, {
                p_user_id: authenticatedUserId,
                p_amount: refundAmount,
                p_operation_id: operationId,
              });
              const refundRow = refundResult?.[0] || refundResult;
              if (refundRow?.success) {
                zeroDeliveryRefundExecuted = true; // B2D: bloque tout second refund zéro-output
                console.log(`[Credits] 💰 Stream error refund${isRefinement ? ' (refinement)' : ''}: ${refundAmount} credits returned (new balance: ${refundRow.new_balance})`);
              } else {
                console.error(`[Credits] ❌ Stream error refund failed: ${refundRow?.error_code}`);
              }
            } catch (refundErr) {
              console.error('[Credits] ❌ Stream error refund exception:', refundErr);
            }
          }
          try { controller.close(); } catch { /* stream already closed */ }
        }
      }
    });

    return new Response(stream, { headers: streamHeaders });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Unknown error';

    // P0-7: Gemini NSFW guard — return 422, skip bug report + Sentry noise
    if (errMsg.includes('blocked content') || errMsg.includes('blockReason') || errMsg.includes('SAFETY')) {
      console.warn(`[NSFW] Gemini safety block in enhance-image | user: ${authenticatedUserId ?? 'anon'}`);
      return new Response(
        JSON.stringify({ ok: false, code: 'CONTENT_MODERATED', message: 'This image could not be enhanced. Please try with a different photo.' }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    console.error("[enhance-image] ❌ FATAL ERROR:", error);
    captureException(error, { function: 'enhance-image', category, subCategory, intensityMode, renderMode, bananaModel });
    await sentryFlush();

    // Phase 7: Auto-report error to Nexus Oracle pipeline
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL');
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      if (supabaseUrl && supabaseKey) {
        const supa = createClient(supabaseUrl, supabaseKey);
        const { data: fbRecord } = await supa.from('user_feedback').insert({
          feedback_type: 'bug',
          bug_category: 'other',
          description: `[AUTO] enhance-image fatal error: ${errMsg}\n\nStack: ${error instanceof Error ? error.stack : 'No stack trace'}`,
          sse_request_body: { category, subCategory, intensityMode, renderMode, bananaModel },
          auto_flagged: true,
          status: 'pending',
        }).select('id').single();

        if (fbRecord?.id) {
          await fetch(`${supabaseUrl}/functions/v1/telegram-handler`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${supabaseKey}` },
            signal: AbortSignal.timeout(10000), // v15.4 2.1: 10s timeout
            body: JSON.stringify({
              action: 'notify',
              feedbackId: fbRecord.id,
              feedbackType: 'bug',
              bugCategory: 'other',
              description: `[AUTO] enhance-image: ${errMsg}\nStack: ${error instanceof Error ? error.stack : 'N/A'}`,
              variantScores: null,
              sseRequestBody: { category, subCategory, intensityMode, renderMode, bananaModel },
            }),
          }).catch(tgErr => console.warn('[Auto-Report] Telegram notify failed (non-blocking):', tgErr));
        }
      }
    } catch (autoReportErr) {
      console.warn('[Auto-Report] Failed (non-blocking):', autoReportErr);
    }

    return new Response(
      JSON.stringify({ error: errMsg }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
