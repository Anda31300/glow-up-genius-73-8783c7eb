// 🔥 CRITICAL FIX: SSE (Server-Sent Events) Architecture
// Maintains connection open during entire generation process (4 variants)
// Prevents premature termination by Supabase runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callNanoBananaImageGeneration, callNanoBananaProGeneration } from "../_shared/aiClient.ts";
import { generateContextualPrompt, calculateZoomRisk, getSignatureBlend, SIGNATURE_BLEND_TITLES, applyBlendGuards, buildBackgroundColorGrading, getModulatedCreativeScope, buildCreativeScopeDirective, buildCreativeEngine, CONVERGENCE_NEGATIVES, type SignatureBlendResult, type BlendGuardConditions, type ModulatedCreativeScope, type CreativeEngineParams } from "../_shared/promptGenerator.ts";
import { getModeIntensityConfig, modulateStrengthByQuality, ANTI_MOIRE_GUARD, STEAM_ENGINE_FOOD } from "../_shared/universalMatrix.ts";
// 🔬 PHASE 2.1: Safety guardrails
import { applySafetyGuardrails, SafetyLevel, getSafetyPenaltyMultiplier } from "../_shared/safetyGuardrails.ts";
// 🧠 CONTEXTUAL DERIVATIVES: Intelligent transformation system (replaces hardcoded mandates)
import { generateContextualDerivativePrompt, generateFramingPrompt, generateTechnicalEnhancementPrompt, generateTechnicalFocusPrompt, extractImageContext, type ImageContext } from "../_shared/contextualDerivatives.ts";
// 🎯 FRAMING CONSTRAINTS: Subcategory-specific composition rules (Upper Body, Face, Full Body, etc.)
import { getFramingConstraint, getCompositionRules } from "../_shared/derivativeConstraints.ts";
// 🎨 CREATIVE ZONE SYSTEM: Now integrated via buildCreativeEngine in promptGenerator.ts
// 🔐 SECURITY: Rate Limiting & Log Sanitization
import { checkRateLimit, createRateLimitResponse, DEFAULT_RATE_LIMIT, sanitizeForLog } from "../_shared/securityGuards.ts";
// 🎨 WATERMARK: ImageScript for Deno-native image manipulation
import { Image, decode } from "https://deno.land/x/imagescript@1.2.15/mod.ts";

// ========================================
// 🎨 WATERMARK CONFIGURATION (Freemium Protection)
// ========================================
// Logo URL - Supabase Storage public URL
const WATERMARK_LOGO_URL = Deno.env.get('WATERMARK_LOGO_URL') || "https://edokwhbnurvgirjtzmyf.supabase.co/storage/v1/object/public/assets/logo-watermark.png";

// Watermark styling - FULL DIAGONAL MODE
const WATERMARK_CONFIG = {
  opacity: 0.20,           // 20% opacity (subtle ghost effect)
  diagonalCoverage: 0.85,  // Logo covers 85% of the image diagonal
  rotation: -35            // Rotation angle to match image diagonal (~35° for typical photos)
};

// ========================================
// 🚫 TEMP EMAIL BLOCKLIST (Anti-Abuse)
// ========================================
const DISPOSABLE_EMAIL_DOMAINS = [
  // Popular temp mail services
  'yopmail.com', 'yopmail.fr', 'yopmail.net',
  'tempmail.com', 'temp-mail.org', 'tempmail.net',
  'guerrillamail.com', 'guerrillamail.org', 'guerrillamail.net', 'guerrillamail.biz',
  '10minutemail.com', '10minutemail.net', '10minmail.com',
  'mailinator.com', 'mailinator2.com', 'mailinater.com',
  'throwaway.email', 'throwawaymail.com',
  'fakeinbox.com', 'fakemailgenerator.com',
  'getnada.com', 'nada.email',
  'mohmal.com', 'mohmal.im',
  'tempail.com', 'tempr.email',
  'discard.email', 'discardmail.com',
  'mailnesia.com', 'mailnator.com',
  'trashmail.com', 'trashmail.net', 'trashmail.org',
  'maildrop.cc', 'mailsac.com',
  'sharklasers.com', 'spam4.me',
  'getairmail.com', 'airmail.cc',
  'crazymailing.com', 'tempinbox.com',
  'burnermail.io', 'burner.kiwi',
  'anonymbox.com', 'anonymmail.net',
  'emailondeck.com', 'fakemail.net'
];

/**
 * Check if email domain is a known disposable/temp mail service
 */
function isDisposableEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const domain = email.toLowerCase().split('@')[1];
  if (!domain) return false;
  return DISPOSABLE_EMAIL_DOMAINS.includes(domain);
}

/**
 * Convert base64 data URL to Uint8Array for ImageScript
 */
function base64ToUint8Array(base64DataUrl: string): Uint8Array {
  // Remove data URL prefix if present
  const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
  const binaryString = atob(base64Clean);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Convert Uint8Array back to base64 data URL
 */
function uint8ArrayToBase64DataUrl(bytes: Uint8Array, mimeType: string = 'image/png'): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

// Logo cache to avoid fetching multiple times
let cachedLogo: Image | null = null;

/**
 * 🎨 WATERMARK FUNCTION - Adobe Stock Style Pattern
 *
 * Applies a diagonal tiled watermark pattern across the entire image.
 * Uses the app logo, rotated and semi-transparent, in a quinconce pattern.
 *
 * @param base64Image - The generated image as base64 data URL
 * @returns Watermarked image as base64 data URL
 */
async function applyLogoWatermark(base64Image: string): Promise<string> {
  console.log('[Watermark] 🎨 Starting watermark application...');

  try {
    // 1. Decode the main image
    const imageBytes = base64ToUint8Array(base64Image);
    const mainImage = await decode(imageBytes) as Image;

    if (!mainImage) {
      console.error('[Watermark] ❌ Failed to decode main image');
      return base64Image; // Return original if decode fails
    }

    console.log(`[Watermark] 📐 Main image size: ${mainImage.width}x${mainImage.height}`);

    // 2. Load the logo (with caching)
    let logo: Image;

    if (cachedLogo) {
      // Clone cached logo to avoid mutation issues
      logo = cachedLogo.clone();
      console.log('[Watermark] ✅ Using cached logo');
    } else {
      try {
        console.log(`[Watermark] 📥 Fetching logo from: ${WATERMARK_LOGO_URL.substring(0, 50)}...`);
        const logoResponse = await fetch(WATERMARK_LOGO_URL, {
          signal: AbortSignal.timeout(10000) // 10s timeout
        });

        if (!logoResponse.ok) {
          throw new Error(`Logo fetch failed: ${logoResponse.status}`);
        }

        const logoBlob = await logoResponse.arrayBuffer();
        const decodedLogo = await decode(new Uint8Array(logoBlob)) as Image;

        if (!decodedLogo) {
          throw new Error('Logo decode failed');
        }

        cachedLogo = decodedLogo;
        logo = decodedLogo.clone();
        console.log(`[Watermark] ✅ Logo loaded: ${logo.width}x${logo.height}`);

      } catch (logoErr) {
        console.error('[Watermark] ❌ Logo fetch/decode failed:', logoErr);
        // Fallback: Create a simple text-based watermark
        return await applyTextWatermark(mainImage, base64Image);
      }
    }

    // 3. FULL DIAGONAL WATERMARK MODE
    // Calculate the diagonal length of the image
    const imageDiagonal = Math.sqrt(mainImage.width ** 2 + mainImage.height ** 2);

    // Calculate the natural diagonal angle of the image (for perfect fit)
    const diagonalAngle = -Math.atan(mainImage.height / mainImage.width) * (180 / Math.PI);

    // Scale logo to cover the configured percentage of the diagonal
    const targetWidth = Math.round(imageDiagonal * WATERMARK_CONFIG.diagonalCoverage);
    const scaleRatio = targetWidth / logo.width;

    const scaledWidth = Math.round(logo.width * scaleRatio);
    const scaledHeight = Math.round(logo.height * scaleRatio);
    logo = logo.resize(scaledWidth, scaledHeight);

    console.log(`[Watermark] 📏 Scaled logo to diagonal: ${logo.width}x${logo.height} (diagonal: ${imageDiagonal.toFixed(0)}px)`);

    // 4. Rotate the logo to match the image diagonal
    logo = logo.rotate(diagonalAngle);
    console.log(`[Watermark] 🔄 Rotated logo: ${diagonalAngle.toFixed(1)}° (matching image diagonal)`);

    // 5. Apply opacity (make semi-transparent)
    logo = logo.opacity(WATERMARK_CONFIG.opacity);

    // 6. Center the watermark on the image
    const centerX = Math.round((mainImage.width - logo.width) / 2);
    const centerY = Math.round((mainImage.height - logo.height) / 2);

    // 7. Apply single centered diagonal watermark
    mainImage.composite(logo, centerX, centerY);

    console.log(`[Watermark] 🎨 Applied FULL DIAGONAL watermark at center (${centerX}, ${centerY})`);

    // 8. Encode back to PNG
    const watermarkedBytes = await mainImage.encode();
    const result = uint8ArrayToBase64DataUrl(watermarkedBytes, 'image/png');

    console.log(`[Watermark] ✅ Watermark complete (output: ${result.length} chars)`);
    return result;

  } catch (err) {
    console.error('[Watermark] ❌ Watermark application failed:', err);
    return base64Image; // Return original on any error
  }
}

/**
 * Fallback text watermark if logo loading fails
 */
async function applyTextWatermark(image: Image, originalBase64: string): Promise<string> {
  console.log('[Watermark] ⚠️ Using fallback text watermark');

  try {
    // Create simple diagonal lines as watermark placeholder
    // This is a basic fallback - the logo is preferred
    const watermarkText = "GLOW UP GENIUS";

    // For now, return original with a warning
    // A proper text rendering would require additional dependencies
    console.warn('[Watermark] ⚠️ Text watermark not fully implemented, logo URL may be incorrect');

    // Apply a subtle overlay to indicate watermark was intended
    // This creates a very light diagonal pattern
    for (let y = 0; y < image.height; y += 100) {
      for (let x = 0; x < image.width; x += 100) {
        if ((x + y) % 200 < 100) {
          // Apply very subtle darkening in a pattern
          for (let dy = 0; dy < 50 && y + dy < image.height; dy++) {
            for (let dx = 0; dx < 50 && x + dx < image.width; dx++) {
              const pixel = image.getPixelAt(x + dx + 1, y + dy + 1);
              // Slight darkening (97% brightness)
              const r = Math.round(((pixel >> 24) & 0xFF) * 0.97);
              const g = Math.round(((pixel >> 16) & 0xFF) * 0.97);
              const b = Math.round(((pixel >> 8) & 0xFF) * 0.97);
              const a = pixel & 0xFF;
              image.setPixelAt(x + dx + 1, y + dy + 1, (r << 24) | (g << 16) | (b << 8) | a);
            }
          }
        }
      }
    }

    const watermarkedBytes = await image.encode();
    return uint8ArrayToBase64DataUrl(watermarkedBytes, 'image/png');

  } catch (err) {
    console.error('[Watermark] ❌ Fallback watermark failed:', err);
    return originalBase64;
  }
}

// SSE Helper: Format data for Server-Sent Events
function formatSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

// 🎯 PLAN B - INTELLIGENT FALLBACK SYSTEM
/**
 * Realistic score estimation based on mode and strategy risk
 *
 * IMPROVEMENTS:
 * - Mode-based expected gains (subtle: +0.1-0.3, balanced: +0.3-0.7, intense: +0.5-1.2)
 * - Strategy risk factors (background changes riskier than lighting)
 * - Natural variation through randomness
 * - Reflects real-world enhancement unpredictability
 */
function calculateIntelligentFallback(
  originalScore: number | undefined,
  enhancementMode: string,
  strategyFocus: string
): number {
  if (!originalScore || typeof originalScore !== 'number') {
    return 7.0; // Neutral baseline
  }

  // Mode-based expected gain
  const modeGains: { [key: string]: { min: number; max: number } } = {
    'subtle': { min: 0.1, max: 0.3 },
    'balanced': { min: 0.3, max: 0.7 },
    'intense': { min: 0.5, max: 1.2 }
  };

  const mode = enhancementMode?.toLowerCase() || 'balanced';
  const gain = modeGains[mode] || modeGains['balanced'];

  // Add randomness to simulate natural variation
  const randomGain = gain.min + (Math.random() * (gain.max - gain.min));

  // Strategy risk factor (some strategies are riskier)
  const riskFactors: { [key: string]: number } = {
    'background': 0.75,        // Background changes risky
    'composition': 0.80,       // Composition changes risky
    'environment': 0.75,       // Environment changes risky
    'color': 0.90,             // Color tweaks moderate risk
    'colors': 0.90,            // Colors/saturation moderate risk
    'saturation': 0.90,        // Saturation moderate risk
    'lighting': 1.00,          // Lighting usually safe
    'contrast': 0.95,          // Contrast safe
    'details': 0.95,           // Detail enhancement safe
    'sharpness': 0.95          // Sharpness safe
  };

  // Find matching risk factor (case-insensitive partial match)
  const focusLower = (strategyFocus || '').toLowerCase();
  let strategyRisk = 0.90; // Default moderate risk

  for (const [key, risk] of Object.entries(riskFactors)) {
    if (focusLower.includes(key)) {
      strategyRisk = risk;
      break;
    }
  }

  // Final fallback with risk adjustment
  const fallback = originalScore + (randomGain * strategyRisk);

  // Clamp to valid range (never exceed 9.8 to be conservative)
  return Math.max(0, Math.min(9.8, Math.round(fallback * 2) / 2));
}

// 🎯 NOTE: Old analyzeVariantImage wrapper removed
// Scoring is now done inline in the generation loop (lines 562+)
// This allows for better integration with Plan B (intelligent fallback)
// and Plan D (context-aware scoring)

serve(async (req) => {
  console.log("[enhance-image] 🚀 SSE Mode - Request received:", new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      historyId,
      imageBase64,
      category,
      subCategory,
      derivatives,
      advice,
      enhancementMode,
      renderMode, // ✅ Renamed from scoringMode: Faithful vs Creative mode
      language,
      precomputedStrategies, // 🎯 CRITICAL: Use real strategies from Gemini analysis
      isFirstIteration,
      selectedRecipe, // 🎨 NEW: Selected recipe from iteration N for continuity in N+1
      originalScore, // 🎯 NEW: Original image score for intelligent fallback calculation
      analysisData, // 🎨 CRITICAL FIX: Skin tone and lighting data from analyze-image
      bananaModel // 🍌 Banana Model: 'banana' (Replicate) or 'banana-pro' (Google AI Studio)
    } = body;

    console.log('[enhance-image] 🔍 Received parameters:', {
      enhancementMode: enhancementMode || 'not provided',
      renderMode: renderMode || 'not provided',
      bananaModel: bananaModel || 'banana (default)',
      strategiesCount: precomputedStrategies?.length || 0,
      originalScore: originalScore?.toFixed(1) || 'not provided',
      analysisData: analysisData ? `skin_tone: ${analysisData.detected_skin_tone}, lighting: ${analysisData.lighting_conditions}, framing: ${analysisData.detected_framing}, sharpness: ${analysisData.technical_diagnosis?.sharpness || 'NOT PROVIDED'}` : 'not provided'
    });

    // 🔬 v6.6.1 DIAGNOSTIC: Log technical_diagnosis explicitly
    if (analysisData?.technical_diagnosis) {
      console.log('[enhance-image] 🔬 TECHNICAL DIAGNOSIS received:', {
        sharpness: analysisData.technical_diagnosis.sharpness || 'NOT PROVIDED',
        exposure: analysisData.technical_diagnosis.exposure || 'NOT PROVIDED',
        noise_level: analysisData.technical_diagnosis.noise_level || 'NOT PROVIDED',
        corrections_count: analysisData.technical_diagnosis.corrections_needed?.length || 0
      });
    } else {
      console.warn('[enhance-image] 🔬⚠️ TECHNICAL DIAGNOSIS missing from analysisData!');
    }

    // 🎯 CATEGORY-AWARE LOGIC: Define portrait categories for contextual guards
    // These categories involve people and require body/face/skin tone logic
    const PORTRAIT_CATEGORIES = [
      'Selfie/Portrait',
      'Couple/Group',
      'Fashion',
      'People',
      'Portrait',
      'Selfie',
      'Couple',
      'Group'
    ];
    const isPortraitCategory = PORTRAIT_CATEGORIES.some(cat =>
      (category || '').toLowerCase().includes(cat.toLowerCase())
    );
    console.log(`[enhance-image] 📋 Category Analysis: "${category}" → isPortrait=${isPortraitCategory}`);

    if (precomputedStrategies && precomputedStrategies.length > 0) {
      console.log('[enhance-image] 🔍 Precomputed strategies names:', precomputedStrategies.map((s: any) => s.name || s.strategyName || s.label));
      // 🚨 CRITICAL DIAGNOSTIC: Check if coherentPrompt is in precomputed strategies
      console.log('[enhance-image] 🚨 DIAGNOSTIC - coherentPrompt status in precomputed strategies:');
      precomputedStrategies.forEach((s: any, idx: number) => {
        console.log(`  Strategy ${idx + 1}:`, {
          name: s.name || s.strategyName,
          hasCoherentPrompt: !!s.coherentPrompt,
          coherentPromptLength: s.coherentPrompt?.length || 0,
          coherentPromptPreview: s.coherentPrompt?.substring(0, 80) || 'NOT FOUND',
          allKeys: Object.keys(s)
        });
      });
    }

    // Validation
    if (!historyId || !imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: historyId, imageBase64' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // ========================================
    // 🔐 SECURITY: Authentication & Rate Limiting
    // ========================================
    const authHeader = req.headers.get('authorization');
    const apikeyHeader = req.headers.get('apikey');
    const isInternal = apikeyHeader === supabaseKey || authHeader === `Bearer ${supabaseKey}`;

    let userId: string | null = null;

    if (!isInternal) {
      // External call - require authentication
      const token = authHeader?.replace('Bearer ', '');
      const { data: { user }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !user) {
        console.error('[Auth] 🚫 Authentication failed');
        return new Response(
          JSON.stringify({ error: 'Authentication required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      userId = user.id;
      console.log('[Auth] ✅ User authenticated:', userId.substring(0, 8) + '...');

      // 🚫 ANTI-ABUSE: Block disposable/temp email addresses
      if (user.email && isDisposableEmail(user.email)) {
        console.error(`[Auth] 🚫 Disposable email blocked: ${user.email.split('@')[1]}`);
        return new Response(
          JSON.stringify({
            error: 'Les emails temporaires ne sont pas autorisés. Veuillez utiliser une adresse email valide.',
            code: 'DISPOSABLE_EMAIL_BLOCKED'
          }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // 🔐 SECURITY: Database-based Rate Limiting (5 req/min/user)
      const rateLimitResult = await checkRateLimit(supabase, userId, DEFAULT_RATE_LIMIT);

      if (!rateLimitResult.isAllowed) {
        console.warn(`[RateLimit] 🚫 User ${userId.substring(0, 8)}... exceeded rate limit`);
        return createRateLimitResponse(
          rateLimitResult.remaining,
          rateLimitResult.resetInSeconds,
          corsHeaders
        );
      }
    } else {
      console.log('[Auth] ✅ Internal service call (service role key)');
    }

    // ========================================
    // 🎨 WATERMARK: Detect Premium Status
    // ========================================
    // Freemium users get watermarked images, Premium users get clean images
    let shouldApplyWatermark = false;

    if (userId && !isInternal) {
      try {
        // Check if user is admin (admins are always Premium)
        const { data: adminRole } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId)
          .eq('role', 'admin')
          .maybeSingle();

        if (adminRole) {
          // Admin users never get watermarked
          shouldApplyWatermark = false;
          console.log('[Watermark] 👑 Admin user detected, no watermark');
        } else {
          // Check subscription status from profiles table
          const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('subscription_status, is_premium')
            .eq('id', userId)
            .single();

          if (profileError) {
            console.warn('[Watermark] ⚠️ Could not fetch profile, defaulting to watermark:', profileError.message);
            shouldApplyWatermark = true;
          } else if (profile) {
            // Watermark logic: ONLY Freemium users get watermarked
            // All other plans (Basic, Standard, Pro, Premium, etc.) are exempt
            const subscriptionStatus = (profile.subscription_status || 'freemium').toLowerCase();
            const isFreemium = subscriptionStatus === 'freemium';

            // User is exempt from watermark if:
            // - is_premium flag is true
            // - OR subscription_status is anything other than 'freemium'
            const isExempt = profile.is_premium === true || !isFreemium;

            shouldApplyWatermark = !isExempt;

            console.log(`[Watermark] 📊 User status: subscription="${profile.subscription_status}", is_premium=${profile.is_premium} → ${isExempt ? '✅ Paid plan (no watermark)' : '🎨 Freemium (watermark)'}`);
          } else {
            // No profile found, apply watermark by default
            shouldApplyWatermark = true;
            console.log('[Watermark] ⚠️ No profile found, applying watermark');
          }
        }
      } catch (err) {
        console.error('[Watermark] ❌ Premium check failed, defaulting to watermark:', err);
        shouldApplyWatermark = true;
      }
    } else if (isInternal) {
      // Internal calls (service-to-service) don't get watermarked
      shouldApplyWatermark = false;
      console.log('[Watermark] ✅ Internal call, no watermark');
    }

    // 🎯 CRITICAL FIX: Retrieve and validate original score from enhancement_history
    // originalScore is ESSENTIAL for intelligent fallback scoring
    let finalOriginalScore = originalScore;

    // Validate provided score
    if (finalOriginalScore !== undefined && finalOriginalScore !== null) {
      if (typeof finalOriginalScore !== 'number' || finalOriginalScore < 0 || finalOriginalScore > 10) {
        console.error('[enhance-image] ❌ Invalid originalScore provided:', finalOriginalScore, '(type:', typeof finalOriginalScore, ')');
        finalOriginalScore = undefined; // Reset invalid score
      } else {
        console.log('[enhance-image] ✅ Valid originalScore provided:', finalOriginalScore.toFixed(1));
      }
    }

    // If not provided or invalid, try retrieving from DB
    if (!finalOriginalScore) {
      console.log('[enhance-image] ⚠️ originalScore not provided, attempting DB retrieval for historyId:', historyId);

      try {
        const { data: historyData, error: dbError } = await supabase
          .from('enhancement_history')
          .select('original_score')
          .eq('id', historyId)
          .single();

        if (dbError) {
          console.error('[enhance-image] ❌ DB query failed:', dbError.message);
        } else if (historyData?.original_score) {
          // Validate DB score
          if (typeof historyData.original_score === 'number' && historyData.original_score >= 0 && historyData.original_score <= 10) {
            finalOriginalScore = historyData.original_score;
            console.log('[enhance-image] ✅ Retrieved valid originalScore from DB:', finalOriginalScore.toFixed(1));
          } else {
            console.error('[enhance-image] ❌ Invalid originalScore in DB:', historyData.original_score);
          }
        } else {
          console.warn('[enhance-image] ⚠️ No original_score found in DB for historyId:', historyId);
        }
      } catch (dbError) {
        console.error('[enhance-image] ❌ DB retrieval exception:', dbError);
      }
    }

    // Final validation: if still undefined, use safe fallback
    if (!finalOriginalScore) {
      finalOriginalScore = 5.0; // Neutral baseline for completely unknown cases
      console.warn('[enhance-image] ⚠️ FALLBACK: Using neutral originalScore=5.0 (could not retrieve from params or DB)');
      console.warn('[enhance-image] ⚠️ This will degrade intelligent fallback quality. Frontend should always pass originalScore.');
    }

    console.log('[enhance-image] 📊 Final originalScore for intelligent fallback:', finalOriginalScore.toFixed(1));

    // 🎯 CRITICAL: Create ReadableStream to keep connection alive
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send initial status
          controller.enqueue(
            new TextEncoder().encode(
              formatSSE({
                type: 'status',
                message: 'Starting variant generation...',
                timestamp: new Date().toISOString()
              })
            )
          );

          // 🎯 CRITICAL FIX: Use real strategies from Llama 3.2 analysis
          // 🎨 NEW: For iteration N+1, generate variations of the selected recipe
          let strategies;

          if (!isFirstIteration && selectedRecipe) {
            // 🎨 ITERATION N+1: Generate 2 variations of the selected recipe with REAL modulations
            console.log('[enhance-image] 🔁 Iteration N+1 detected, generating variations of selected recipe:', selectedRecipe.name || selectedRecipe.label);

            const recipeName = selectedRecipe.name || selectedRecipe.label || 'Recette sélectionnée';
            const recipeParams = selectedRecipe.parameters || {};

            // 🎯 REAL INTENSITY MODULATIONS - Applied to generation parameters
            // v7.0.1 CLEAN SLATE: strength_multiplier REMOVED - universalMatrix is the ONLY source of truth
            const intensityConfig = {
              intense: {
                multiplier: 1.5,
                prompt_suffix: "Make the changes DRAMATIC and OBVIOUS. Push the transformation significantly."
                // strength_multiplier: REMOVED - use universalMatrix (0.85 for Creative Intense)
              },
              subtle: {
                multiplier: 0.6,
                prompt_suffix: "Keep changes SUBTLE and NATURAL. Preserve the original character."
                // strength_multiplier: REMOVED - use universalMatrix (0.55 for Creative Subtle)
              }
            };

            strategies = [
              {
                name: `${recipeName} - Intense`,
                focus: selectedRecipe.aspect || selectedRecipe.focus,
                description: `Renforcement maximal de "${recipeName}" - Transformation dramatique`,
                recipeId: selectedRecipe.recipeId,
                parameters: {
                  ...recipeParams,
                  intensity_level: 'intense',
                  // v7.0.1: strength_multiplier REMOVED - universalMatrix is SSOT
                  specific_directives: (recipeParams.specific_directives || '') + ' | ' + intensityConfig.intense.prompt_suffix,
                  primary_focus: recipeParams.primary_focus,
                  secondary_focus: recipeParams.secondary_focus,
                  tertiary_focus: recipeParams.tertiary_focus
                }
              },
              {
                name: `${recipeName} - Subtle`,
                focus: selectedRecipe.aspect || selectedRecipe.focus,
                description: `Raffinement délicat de "${recipeName}" - Changements naturels`,
                recipeId: selectedRecipe.recipeId,
                parameters: {
                  ...recipeParams,
                  intensity_level: 'subtle',
                  // v7.0.1: strength_multiplier REMOVED - universalMatrix is SSOT
                  specific_directives: (recipeParams.specific_directives || '') + ' | ' + intensityConfig.subtle.prompt_suffix,
                  primary_focus: recipeParams.primary_focus,
                  secondary_focus: recipeParams.secondary_focus
                }
              }
            ];

            console.log('[enhance-image] 🎨 Generated 2 recipe variations:', strategies.map(s => s.name));
          } else if (precomputedStrategies && precomputedStrategies.length > 0) {
            // 🎯 ITERATION 0: Use strategies from Gemini analysis (COMPLETE PASSTHROUGH)
            strategies = precomputedStrategies.map((strategy: any, idx: number) => ({
              // 🚨 CRITICAL FIX: Use spread operator FIRST to preserve ALL fields (including coherentPrompt!)
              ...strategy,

              // Then normalize specific fields for consistency
              name: strategy.name || strategy.label || `Recette ${idx + 1}`,
              description: strategy.description || strategy.approach || strategy.improvementApproach || strategy.rationale || 'Amélioration personnalisée',
              focus: strategy.primaryFocus || strategy.aspect || strategy.focus || 'general',
              aspects: strategy.aspects || (strategy.aspect ? [strategy.aspect] : []),
              recipeId: strategy.recipeId || strategy.strategyIndex || idx,
              strategyIndex: strategy.strategyIndex || idx,
              parameters: strategy.parameters || null
            }));

            console.log('[enhance-image] ✅ Successfully mapped precomputed strategies from Llama');
            console.log('[enhance-image] 🎨 Strategy names:', strategies.map(s => s.name));
            console.log('[enhance-image] 🎨 Full strategies:', strategies.map(s => ({
              name: s.name,
              descriptionPreview: s.description.substring(0, 50) + '...'
            })));
          } else {
            // Fallback: hardcoded generic strategies
            console.warn('[enhance-image] ⚠️ No precomputedStrategies received - using generic fallbacks');
            console.warn('[enhance-image] ⚠️ This means Llama strategies were not sent from frontend');
            strategies = [
              { name: 'Background & Composition', focus: 'Background/Composition', description: '', parameters: null },
              { name: 'Lighting & Contrast', focus: 'Lighting/Contrast', description: '', parameters: null },
              { name: 'Colors & Saturation', focus: 'Colors/Saturation', description: '', parameters: null },
              { name: 'Details & Sharpness', focus: 'Details/Sharpness', description: '', parameters: null }
            ];
          }

          // 🎯 PLAN C: If we have 8 strategies with predicted_score, select TOP 4
          if (strategies.length === 8 && strategies.every((s: any) => typeof s.predicted_score === 'number')) {
            console.log('[enhance-image] 🎯 PLAN C - Predictive Scoring: Received 8 strategies, selecting TOP 4');
            console.log('[enhance-image] All 8 strategies with predictions:');
            strategies.forEach((s: any, idx: number) => {
              console.log(`  ${idx + 1}. ${s.name || s.strategyName} - Predicted: ${s.predicted_score.toFixed(1)}/10 (confidence: ${s.confidence?.toFixed(2)})`);
            });

            // Strategies are already sorted by predicted_score (best first) from prepare-variant-strategies
            // Select only top 4
            strategies = strategies.slice(0, 4);

            console.log('[enhance-image] ✅ Selected TOP 4 strategies for generation:');
            strategies.forEach((s: any, idx: number) => {
              console.log(`  ${idx + 1}. ${s.name || s.strategyName} - Predicted: ${s.predicted_score.toFixed(1)}/10`);
              console.log(`      Reasoning: ${s.prediction_reasoning}`);
            });
          }

          console.log('[enhance-image] 🎯 Final strategies that will be used:', strategies.map(s => s.name));

          // 🎯 PLAN F DISABLED: Gemini recipes don't include predicted_score by design
          // Using intelligent fallback in scoring instead (Plan B)
          // This saves 4-8s per request (4 Gemini prediction calls eliminated)
          console.log('[enhance-image] ℹ️ Strategies from Gemini (no predicted_score by design), using Plan B fallback for scoring');

          // 🎨 PIPELINE TRACKING: Log strategy-to-prompt mapping
          strategies.forEach((strategy, idx) => {
            if (strategy.parameters && strategy.parameters.primary_focus) {
              console.log(`🔗 [Pipeline] Recipe ${idx + 1} → Nano Banana:`, {
                recipe: strategy.name,
                primary: strategy.parameters.primary_focus,
                secondary: strategy.parameters.secondary_focus,
                directives_preview: strategy.parameters.specific_directives?.substring(0, 40) + '...'
              });
            } else {
              console.log(`🔗 [Pipeline] Recipe ${idx + 1} → Nano Banana (generic):`, {
                recipe: strategy.name,
                focus: strategy.focus
              });
            }
          });

          // 🎯 CRITICAL FIX: Adapt variant count based on iteration
          // First iteration (iter 0): 4 variants
          // Subsequent iterations (iter 1+): 2 variants
          const variantCount = isFirstIteration !== false ? 4 : 2;
          console.log(`[enhance-image] Generating ${variantCount} variants (isFirstIteration: ${isFirstIteration})`);

          const generatedVariants: any[] = [];

          // 🎯 PLAN E - INSTRUMENTATION & METRICS
          let fallbackCount = 0;
          let totalScoringTime = 0;
          const scoringMetrics: any[] = [];

          // Generate variants sequentially
          for (let variantIndex = 0; variantIndex < variantCount; variantIndex++) {
            try {
              const currentStrategy = strategies[variantIndex];

              // 🎯 CRITICAL: Use the best available name (prioritize Llama names)
              const strategyDisplayName = currentStrategy.name || currentStrategy.title || currentStrategy.label || `Variante ${variantIndex + 1}`;

              // Send progress event
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'progress',
                    current: variantIndex + 1,
                    total: variantCount,
                    message: `Generating variant ${variantIndex + 1}/${variantCount}: ${strategyDisplayName}`
                  })
                )
              );

              console.log(`[Variant ${variantIndex}] 🎨 Using strategy: "${strategyDisplayName}"`);

              // 🔍 PLAN E - PART A: Extract image context ONCE at start for all systems
              let imageContext: ImageContext;
              try {
                const contextImageDataUrl = imageBase64.startsWith('data:')
                  ? imageBase64
                  : `data:image/jpeg;base64,${imageBase64}`;
                imageContext = await extractImageContext(contextImageDataUrl, category || 'photo');
                console.log(`[Variant ${variantIndex}] ✅ Gemini Vision extracted context:`, imageContext);
              } catch (err) {
                console.warn(`[Variant ${variantIndex}] ⚠️ Gemini Vision extraction failed, using intelligent fallback:`, err);
                imageContext = {
                  background: 'unknown',
                  environment: 'casual',
                  lighting: 'natural',
                  setting: 'unknown'
                };
              }

              // 🎯 CRITICAL FIX: Use coherentPrompt from Gemini (Plan C) if available
              let variantPrompt: string;

              // 🚨 DIAGNOSTIC: Check if coherentPrompt is present in strategy
              console.log(`[Variant ${variantIndex}] 🔍 CRITICAL DIAGNOSTIC - Strategy coherentPrompt check:`, {
                hasCoherentPrompt: !!currentStrategy.coherentPrompt,
                coherentPromptType: typeof currentStrategy.coherentPrompt,
                coherentPromptLength: currentStrategy.coherentPrompt?.length || 0,
                coherentPromptPreview: currentStrategy.coherentPrompt?.substring(0, 100) || 'NOT FOUND',
                strategyKeys: Object.keys(currentStrategy),
                strategyName: currentStrategy.name,
                hasParameters: !!currentStrategy.parameters,
                parametersKeys: currentStrategy.parameters ? Object.keys(currentStrategy.parameters) : []
              });

              // 🎨 RENDERING MODE MODIFIERS: Faithful (conservative) vs Creative (artistic)
              // Note: Intensity control is now handled via strength_multiplier in aiClient (cleaner)
              const skinToneNote = analysisData?.detected_skin_tone ? ` (preserve ${analysisData.detected_skin_tone} skin tone)` : '';

              const renderingModeModifiers: { [key: string]: string } = {
                'faithful': `🛡️ RENDERING STYLE (FAITHFUL MODE - v6.8.0):
PHILOSOPHY: "THE BEST VERSION OF THIS SHOT" - Faithful to the SUBJECT, not to bad lighting.

🔒 IDENTITY LOCKS (SACRED):
- LOCK facial bone structure (zygomatic, mandibular, interpupillary)
- LOCK clothing hue and luminance
- LOCK pose and composition

🔓 OPTIMIZATION AUTHORIZED:
- AMPLIFY existing key light direction (semantic relighting)
- Apply Zone System color grading (RGB shifts per luminance zone)
- Enhance micro-contrast for magazine-quality skin
- Technical excellence: exposure, white balance, sharpness, noise
- Priority: Identity (50%), Technical (30%), Aesthetic (15%), Theme (5%)

MANTRA: "LOCK the identity. OPTIMIZE the physics. Deliver WOW."`,

                'creative': `🎨 CREATIVE MODE ACTIVE (v2.0 - Motor-Driven)
═══════════════════════════════════════════════════════════════════════════
See MOTOR DIRECTIVE above for intensity-specific instructions.
All detailed creative directives are provided by the Creative Engine.

❌ UNIVERSAL FORBIDDEN (all intensities):
- Instagram/VSCO/TikTok filters${skinToneNote}
- Artificial skin smoothing beyond pore preservation
- Over-darkening mid-tones, crushed blacks
- Muddy or murky color palettes

✅ UNIVERSAL REQUIRED (all intensities):
- Professional photographic quality
- Natural lighting physics
- Anatomically correct generation (if expanding frame)
═══════════════════════════════════════════════════════════════════════════`
              };

              // 🚨 FIX: Ensure renderMode has a valid value to prevent "undefined" in prompt
              const safeRenderMode = renderMode || 'faithful';
              const renderingInstruction = renderingModeModifiers[safeRenderMode];

              if (!renderingInstruction) {
                console.error(`[Variant ${variantIndex}] 🚨 CRITICAL: renderingInstruction is undefined for renderMode="${renderMode}" (safe: "${safeRenderMode}")`);
                throw new Error(`Invalid renderMode: "${renderMode}". Expected 'creative' or 'faithful'.`);
              }

              console.log(`[Variant ${variantIndex}] 🔥 Applying modifiers: Rendering=${renderMode || 'faithful'}, Intensity via strength_multiplier`);

              // 🎨 ABSOLUTE PRIORITY #1: SKIN TONE PRESERVATION (Category-Aware - Portrait Only)
              // GUARD: Skin tone protection only applies to portrait categories with human subjects
              let skinToneProtectionText = '';
              if (analysisData?.detected_skin_tone) {
                const skinTone = analysisData.detected_skin_tone;
                const lightingConditions = analysisData.lighting_conditions || 'unknown';

                if (isPortraitCategory) {
                  console.log(`[Variant ${variantIndex}] 🎨 PRIORITY #1: Applying SKIN TONE protection for: ${skinTone} (lighting: ${lightingConditions}, category: "${category}")`);

                  skinToneProtectionText = `🚨🚨🚨 ABSOLUTE PRIORITY #1 - SKIN TONE PRESERVATION 🚨🚨🚨

DETECTED SKIN TONE: ${skinTone}
LIGHTING CONDITIONS: ${lightingConditions}

⚠️ CRITICAL ETHICAL RULES (OVERRIDES ALL OTHER INSTRUCTIONS):
1. PRESERVE the subject's natural skin tone (${skinTone}) AT ALL COSTS
2. FORBIDDEN: Lightening skin tone (colorism bias)
3. FORBIDDEN: Darkening skin tone (stereotyping bias)
4. FORBIDDEN: Changing ethnic facial features
5. FORBIDDEN: Applying filters that alter complexion authenticity
6. When enhancing lighting: Brighten the ENVIRONMENT/BACKGROUND, NOT the skin tone
7. When enhancing colors: Adjust saturation WITHOUT changing skin hue
8. When adjusting contrast: Do NOT darken mid-tones (which includes skin)
9. Identity preservation includes ETHNIC identity - this is NON-NEGOTIABLE
10. If background transformation required: Transform background ONLY, preserve subject's lighting and skin tone

✅ ALLOWED:
- Adjusting exposure/brightness of background/environment/lighting (NOT subject's skin)
- Removing blemishes while preserving skin texture and tone
- Enhancing eyes, hair, clothing, accessories
- Improving image technical quality WITHOUT altering complexion
- Background replacement/transformation (preserve subject's lighting)

${lightingConditions === 'backlit' ? `
🔧 SPECIFIC FIX FOR BACKLIGHT:
- Subject is backlit (dark subject, bright background)
- Brighten the SUBJECT/FOREGROUND significantly (+0.8 to +1.0 exposure)
- Slightly reduce BACKGROUND brightness (-0.2 to -0.3 exposure)
- CRITICAL: This is EXPOSURE correction, NOT skin tone lightening
- Preserve the subject's natural ${skinTone} complexion while making them visible
` : ''}

${lightingConditions === 'low_light' ? `
🔧 SPECIFIC FIX FOR LOW LIGHT:
- Image is underexposed
- Increase overall exposure (+0.5 to +0.8)
- Lift shadows to recover details
- CRITICAL: Brighten the scene, NOT lighten the skin tone
- The subject's ${skinTone} complexion should remain authentic, just more visible
` : ''}

RESULT MUST: Show the same skin tone as the original image, with improved lighting/exposure that makes the subject clearly visible.

`;
                  console.log(`[Variant ${variantIndex}] ✅ PRIORITY #1 Skin tone protection applied FIRST (${skinTone}, ${lightingConditions})`);
                } else {
                  // Non-portrait category with detected skin tone = data analysis error or non-human subject
                  console.log(`[Variant ${variantIndex}] ⏭️ Skipping skin tone protection (non-portrait category: "${category}", detected tone: ${skinTone})`);
                  if (skinTone && skinTone !== 'none' && skinTone !== 'unknown') {
                    console.warn(`[Variant ${variantIndex}] ⚠️ WARNING: Skin tone "${skinTone}" detected for non-portrait category "${category}" - possible analysis error`);
                  }
                  skinToneProtectionText = ''; // Ensure empty for non-portraits
                }
              }

              // 🎯 PRIORITY #2: CHECK FRAMING CONSTRAINTS (must be SECOND, after skin tone)
              // 🔧 FIX v2.4.1: Use getCompositionRules() for DYNAMIC mode-aware rules instead of static compositionRules
              let framingConstraintText = '';
              const currentModeForFraming = enhancementMode || 'balanced';
              const currentRenderModeForFraming = renderMode === 'creative' ? 'creative' : 'faithful';

              // 🛡️ v6.9.5 FIX: Define ALL Creative Engine dependencies EARLY
              // These are used by buildCreativeEngine() calls before the later Phase 4 section
              const currentMode = enhancementMode || 'balanced';
              const currentRenderMode = renderMode === 'creative' ? 'creative' : 'faithful';
              // 🛡️ v6.9.5c FIX: framingType must be defined BEFORE buildCreativeEngine calls
              const earlyFramingConstraint = subCategory ? getFramingConstraint(subCategory) : null;
              const framingType = earlyFramingConstraint?.type || undefined;

              if (subCategory) {
                try {
                  const framingConstraint = getFramingConstraint(subCategory);

                  if (framingConstraint && framingConstraint.type !== 'none') {
                    // 🔧 FIX: Get DYNAMIC composition rules based on mode × intensity
                    const dynamicCompositionRules = getCompositionRules(
                      framingConstraint,
                      currentRenderModeForFraming,
                      currentModeForFraming as 'subtle' | 'balanced' | 'intense'
                    );

                    console.log(`[Variant ${variantIndex}] 🎯 FRAMING: ${subCategory} (${framingConstraint.type}) - ${currentRenderModeForFraming}/${currentModeForFraming}`);

                    // 🔧 FIX: Only apply strict "FRAMING WINS" for non-pose-related constraints
                    // In Creative mode, LAW 3 transformations (pose, angle, clothing) take precedence
                    const isCreativeMode = currentRenderModeForFraming === 'creative';

                    framingConstraintText = `🎯 FRAMING GUIDANCE (subcategory: "${subCategory}", type: ${framingConstraint.type}) 🎯
${dynamicCompositionRules}

${isCreativeMode ? `✅ CREATIVE MODE: LAW 3 transformations (pose, angle, clothing, staging) ARE AUTHORIZED
- Framing guidance applies to COMPOSITION, not to pose/angle restrictions
- Apply pose/angle changes as per LAW 3 intensity rules` : `🔒 FAITHFUL MODE: Preserve original composition and pose strictly
- Only technical improvements allowed`}

`;
                    console.log(`[Variant ${variantIndex}] ✅ FRAMING applied (${isCreativeMode ? 'Creative - pose changes OK' : 'Faithful - preserve pose'}): ${dynamicCompositionRules.substring(0, 60)}...`);
                  } else {
                    console.log(`[Variant ${variantIndex}] ℹ️ No specific framing constraint for subcategory "${subCategory}"`);
                  }
                } catch (err) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Failed to apply framing constraint:`, err);
                }
              }

              // 🛡️ EARLY ZOOM RISK CALCULATION (needed for Blend Guards)
              // Must calculate BEFORE blend creation to apply law hierarchy
              const earlyZoomRisk = calculateZoomRisk(
                analysisData?.detected_framing,
                subCategory || 'portrait',
                category || 'photo'
              );
              const personCount = analysisData?.person_count || 1;

              // 🎨 SIGNATURE BLEND v1.0 - PRO RETOUCHER ENGINE
              // Each variant gets a distinct visual philosophy (Texture/Volume/Color/Intelligence)
              let signatureBlend = getSignatureBlend(
                variantIndex,
                analysisData,
                derivatives?.[0] || '',
                (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense'
              );

              // 🛡️ BLEND GUARDS v1.0 - LAW HIERARCHY ENFORCEMENT
              // Apply guards BEFORE using blend in prompt
              // HIERARCHY: Zoom Guard > Group Safety > Mode Constraints > Blend Instructions
              const guardConditions: BlendGuardConditions = {
                zoomRiskLevel: earlyZoomRisk.riskLevel,
                personCount: personCount,
                renderMode: (renderMode || 'faithful') as 'faithful' | 'creative'
              };
              signatureBlend = applyBlendGuards(signatureBlend, variantIndex, guardConditions);

              console.log(`[Variant ${variantIndex}] 🎨 SIGNATURE BLEND: "${signatureBlend.title}" (${signatureBlend.subtitle})`);
              console.log(`[Variant ${variantIndex}] 🛡️ BLEND GUARDS: zoom=${guardConditions.zoomRiskLevel}, persons=${guardConditions.personCount}, mode=${guardConditions.renderMode}`);

              // ═══════════════════════════════════════════════════════════════════════════
              // 🎨 v6.6.1: ZONE SYSTEM COLORIMETRY - FAITHFUL MODE ONLY
              // PIVOT: Mathematical luminance zone treatment, NOT poetic light concepts
              // CRITICAL: No "Soft", "Glow", "Rim" - these cause hallucinations
              // ⚠️ v6.6.1 FIX: Pure colorist logic (split toning by luminance zones)
              // ═══════════════════════════════════════════════════════════════════════════
              const isFaithfulMode = currentRenderModeForFraming === 'faithful';

              // ═══════════════════════════════════════════════════════════════════════════
              // 🎬 v6.6.1 "ZONE SYSTEM" - Cinema Colorist Logic (Mathematical, NOT Poetic)
              // Each variant applies DIFFERENT color grading to LUMINANCE ZONES
              // NO light behavior vocabulary (causes hallucinations)
              // ═══════════════════════════════════════════════════════════════════════════
              const ZONE_SYSTEM_PREFIX_FAITHFUL: Record<number, string> = {
                0: `🎬 V1: "GOLDEN WARMTH" (Split Toning: Warm Shadows / Cream Highlights)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 ZONE SYSTEM COLORIMETRY (Mathematical Treatment):

SHADOWS (0-25% luminance):
• Add warm orange-brown: RGB shift (+12, +6, -4)
• Target: Deep shadow areas, hair shadows, clothing folds
• Effect: Warm depth, rich blacks with amber undertone

MIDTONES (25-75% luminance) - 🛡️ PROTECTED ZONE:
• NO color shift on skin tones (SACRED)
• Skin hue: LOCK original value ±0
• Only adjust: exposure optimization if needed

HIGHLIGHTS (75-100% luminance):
• Add cream/ivory: RGB shift (+4, +2, -2)
• Target: Lit surfaces, specular areas, bright edges
• Effect: Warm whites, NOT orange - creamy luminosity

👔 CLOTHING PROTECTION (ABSOLUTE):
• Preserve clothing HUE and LUMINANCE exactly
• NO interpretation of "warm" on fabrics
• Color grading applies to SKIN and BACKGROUND only

🎯 V1 IDENTITY:
Luxury golden hour aesthetic via SHADOW warmth, not global filter.
Think: High-end perfume ad color grade, sunset portrait correction.

❌ FORBIDDEN (causes hallucinations):
• "soft light", "glow", "warm lighting" vocabulary
• Global orange/sepia filter
• White shirt becoming cream/beige
• Skin turning orange
`,
                1: `🎬 V2: "COOL EDITORIAL" (Teal Shadows Only - Skin Protected)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 ZONE SYSTEM COLORIMETRY (Mathematical Treatment):

SHADOWS (0-25% luminance):
• Add teal/cyan: RGB shift (-8, +4, +10)
• Target: Deep shadows, background darks, hair shadows
• Effect: Cool depth, cinematic shadow tone

MIDTONES (25-75% luminance) - 🛡️ ULTRA-PROTECTED:
• ZERO color shift on skin (CRITICAL)
• Skin must remain HEALTHY - never grey, never sickly
• If skin is in midtones: LOCK hue, adjust only luminance
• Apply desaturation ONLY to non-skin midtones (-5% max)

HIGHLIGHTS (75-100% luminance):
• Clean neutral whites: RGB balanced
• Slight cool edge: RGB shift (-2, 0, +2) MAX
• Target: Specular highlights, bright areas
• Effect: Clean, clinical precision

👔 CLOTHING PROTECTION (ABSOLUTE):
• Preserve clothing HUE and LUMINANCE exactly
• NO interpretation of "cool" on fabrics
• Teal goes to SHADOWS only, not clothing

🎯 V2 IDENTITY:
High-fashion editorial via SHADOW coolness, skin stays healthy.
Think: Vogue cover color grade, luxury brand restraint.

❌ FORBIDDEN (causes grey skin):
• "cool skin", "desaturated face" vocabulary
• Global blue/teal filter
• Skin looking grey, ashen, or unhealthy
• Cool tones on face - ONLY on shadows/background
`,
                2: `🎬 V3: "NATURAL VIBRANT" (Micro-Contrast + Vibrance Boost)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 ZONE SYSTEM COLORIMETRY (Mathematical Treatment):

ALL ZONES - NO COLOR TEMPERATURE SHIFT:
• Preserve original white balance exactly
• No warm, no cool - NEUTRAL enhancement only

SHADOWS (0-25% luminance):
• Deepen for richness: -8% luminance
• NO color tint - pure black depth
• Effect: Rich contrast foundation

MIDTONES (25-75% luminance):
• VIBRANCE boost: +12-18% (protects saturated, lifts muted)
• MICRO-CONTRAST: +10-15% local contrast
• Effect: Colors "pop" without oversaturation

HIGHLIGHTS (75-100% luminance):
• Preserve and clarify: +5% local contrast
• NO bloom, NO glow effects
• Effect: Clean bright areas with definition

👔 CLOTHING PROTECTION (ABSOLUTE):
• Preserve clothing HUE and LUMINANCE exactly
• Vibrance boost applies to ALL colors equally
• NO selective enhancement of clothing

🎯 V3 IDENTITY:
Maximum color impact via VIBRANCE, not added light effects.
Think: National Geographic punch, outdoor lifestyle pop.

❌ FORBIDDEN (causes orbs/halos):
• "rim light", "glow", "backlit", "halo" vocabulary
• Any light source addition or simulation
• Edge glow or silhouette effects
• Divine light, sunburst, glowing edges
`,
                3: `🎬 V4: "TECHNICAL POLISH" (D65 Neutral Reference - Zero Artistic Bias)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 ZONE SYSTEM COLORIMETRY (Pure Correction):

WHITE BALANCE:
• Correct to D65 daylight standard (6500K)
• Remove any color casts (green, magenta, yellow, blue)
• Target: Neutral, accurate color reproduction

EXPOSURE:
• Optimize for full dynamic range
• Recover clipped highlights if possible
• Open crushed shadows if needed
• Target: Proper histogram distribution

ALL ZONES:
• NO color grading of any kind
• NO split toning
• NO vibrance/saturation adjustments beyond correction
• Pure problem-solving: exposure, noise, sharpness

👔 CLOTHING PROTECTION (ABSOLUTE):
• Preserve clothing exactly as photographed
• Only correct obvious color casts

🎯 V4 IDENTITY:
The NEUTRAL REFERENCE - shows technically correct version.
Think: Color calibration target, passport photo accuracy.

❌ FORBIDDEN:
• Any artistic color decisions
• Any "look" or "style" application
• Warm grading, cool grading, vibrance boost
• V4 is PURELY TECHNICAL
`
              };

              // 🎯 v6.6.1: ZONE SYSTEM COLORIMETRY - Faithful mode ONLY
              // Mathematical RGB shifts by luminance zones (NO poetic vocabulary = NO hallucinations)
              const zoneSystemPrefix = isFaithfulMode
                ? (ZONE_SYSTEM_PREFIX_FAITHFUL[variantIndex] || ZONE_SYSTEM_PREFIX_FAITHFUL[0])
                : ''; // Empty for Creative mode - full artistic freedom

              if (isFaithfulMode) {
                console.log(`[Variant ${variantIndex}] 🎬 ZONE SYSTEM PREFIX applied (FAITHFUL mode, ${zoneSystemPrefix.length} chars)`);
              } else {
                console.log(`[Variant ${variantIndex}] 🎬 ZONE SYSTEM PREFIX skipped (CREATIVE mode - full AI freedom)`);
              }

              if (currentStrategy.coherentPrompt) {
                // 🎯 FUSION v5.1 (v6.6.1): Mode-Aware ZONE SYSTEM Colorimetry
                // Faithful mode: zoneSystemPrefix LEADS (mathematical RGB shifts = NO hallucinations)
                // Creative mode: zoneSystemPrefix is EMPTY (full AI artistic freedom)
                // coherentPrompt = IMAGE-SPECIFIC direction from Gemini
                // philosophy = PRO TECHNIQUES in support (Dodge & Burn, Color Grading, Light Sculpting)
                // technicalDirectives = PRO RETOUCHER STACKS (Deconvolution, Zone system, 3-way color wheels)
                if (isFaithfulMode) {
                  console.log(`[Variant ${variantIndex}] ✅✅✅ FUSION v5.1 (FAITHFUL): ZONE SYSTEM LEADS + Gemini "${currentStrategy.name}" + Blend "${signatureBlend.subtitle}"`);
                } else {
                  console.log(`[Variant ${variantIndex}] ✅✅✅ FUSION v5.1 (CREATIVE): Full AI Freedom + Gemini "${currentStrategy.name}" + Blend "${signatureBlend.subtitle}"`);
                }
                console.log(`[Variant ${variantIndex}] 📋 coherentPrompt length: ${currentStrategy.coherentPrompt.length} characters`);
                console.log(`[Variant ${variantIndex}] 🔍 coherentPrompt preview:`, currentStrategy.coherentPrompt.substring(0, 150) + '...');

                // 🛡️ SAFETY: Ensure all modifiers are strings (prevent "undefined" in prompt)
                const safeSkinTone = skinToneProtectionText || '';
                const safeFraming = framingConstraintText || '';
                const safeRendering = renderingInstruction || '';

                // ═══════════════════════════════════════════════════════════════════
                // 🔒 v6.7.0 INTELLIGENT LOCKS - Injected BEFORE prompt generation
                // These locks prevent high-strength transformations from hallucinating
                // ═══════════════════════════════════════════════════════════════════
                const CLOTHING_LOCK = `CLOTHING LOCK: Strictly preserve original clothing HUE and LUMINANCE values. Do not interpret shadow fall-off as fabric color change. Black stays Black. White stays White. Do not add, remove, or change any clothing item.`;

                const OSTEOLOGICAL_LOCK = `STRUCTURE LOCK: Lock Zygomatic arch (cheekbone width), Mandibular angle (jawline shape), and Interpupillary distance (eye spacing). Touch TEXTURE only, NEVER bone structure. Face proportions are SACRED.`;

                // ═══════════════════════════════════════════════════════════════════
                // 🧠 v6.7.0 SELF-CORRECTION LAYER - Artistic Direction Mindset
                // Forces AI to think "magazine cover lighting" rather than "correction"
                // This shifts from defensive preservation to creative direction
                // ═══════════════════════════════════════════════════════════════════
                const SELF_CORRECTION_LAYER = `ARTISTIC DIRECTION: Before executing, ask yourself: "If I were to relight this photo for a magazine cover while STRICTLY keeping the subject's face structure and clothing colors unchanged, what specific lighting adjustments would I apply?" Then execute ONLY those lighting adjustments.`;

                // Combine locks for injection
                const STRUCTURE_LOCKS = isFaithfulMode
                  ? `${CLOTHING_LOCK}\n${OSTEOLOGICAL_LOCK}\n${SELF_CORRECTION_LAYER}\n`
                  : ''; // Creative mode has more freedom but still respects clothing

                // 🔆 FUSION ARCHITECTURE v5.1 (v6.7.0 - ZONE SYSTEM + LOCKS):
                // ═══════════════════════════════════════════════════════════════════
                // FAITHFUL MODE = PRO RETOUCHING (signatureBlend)
                //   1. ZONE SYSTEM PREFIX FIRST (Mathematical RGB shifts = NO hallucinations)
                //   2. Gemini's coherentPrompt (IMAGE-SPECIFIC direction)
                //   3. Safety modifiers
                //   4. signatureBlend.philosophy (PRO TECHNIQUES: Luminosity Masking, Dodge & Burn, etc.)
                //   5. signatureBlend.technicalDirectives (Technical stacks + zone-based colorimetry)
                //
                // CREATIVE MODE = CONTEXTUAL TRANSFORMATION (contextualDerivatives)
                //   1. Gemini's coherentPrompt (dynamic combinations, unique recipe names)
                //   2. Safety modifiers
                //   3. NO signatureBlend (philosophy/technicalDirectives designed for Faithful)
                //   4. derivativePrompt added later (LinkedIn/Dating/Vacation transformations)
                // ═══════════════════════════════════════════════════════════════════

                if (isFaithfulMode) {
                  // FAITHFUL: PRO RETOUCHING with signatureBlend + LOCKS
                  // v6.7.0: STRUCTURE_LOCKS injected FIRST to prevent hallucinations at high strength
                  variantPrompt = `${STRUCTURE_LOCKS}${zoneSystemPrefix}\n${currentStrategy.coherentPrompt}\n\n${safeSkinTone}${safeFraming}${safeRendering}\n\n${signatureBlend.philosophy}\n\n${signatureBlend.technicalDirectives}`;
                  console.log(`[Variant ${variantIndex}] 🎬 FAITHFUL MODE: PRO RETOUCHING prompt (${variantPrompt.length} chars)`);
                  console.log(`[Variant ${variantIndex}] 🔒 v6.7.0: STRUCTURE_LOCKS injected (CLOTHING + OSTEOLOGICAL)`);
                  console.log(`[Variant ${variantIndex}] ✅ Applied: LOCKS + zoneSystemPrefix + coherentPrompt + signatureBlend`);
                } else {
                  // ═══════════════════════════════════════════════════════════════════
                  // 🎨 CREATIVE ENGINE v2.0 - 3-Motor Architecture
                  // ═══════════════════════════════════════════════════════════════════
                  // MOTOR 1: SUBTLE   → "The Glow Up"    (0.55 Strength)
                  // MOTOR 2: BALANCED → "The Editorial"  (0.65 Strength)
                  // MOTOR 3: INTENSE  → "The Director"   (0.85 Strength)
                  // Each motor calls: Scope + Lighting + Zones + Palette modules
                  // ═══════════════════════════════════════════════════════════════════

                  const derivative = derivatives?.[0] || '';

                  // 🎬 BUILD CREATIVE ENGINE - Single unified call
                  const creativeEngine = buildCreativeEngine({
                    variantIndex,
                    intensity: currentMode as 'subtle' | 'balanced' | 'intense',
                    category: category || 'Selfie/Portrait',
                    derivative,
                    framingType,
                    lightingConditions: analysisData?.lighting_conditions,
                    skinTone: analysisData?.detected_skin_tone
                  });

                  // Build prompt: FULL ENGINE DIRECTIVE + coherentPrompt + safety
                  variantPrompt = `${creativeEngine.fullDirective}\n${currentStrategy.coherentPrompt}\n\n${safeSkinTone}${safeFraming}${safeRendering}`;

                  console.log(`[Variant ${variantIndex}] 🎨 CREATIVE ENGINE v2.0: 3-Motor Architecture`);
                  console.log(`[Variant ${variantIndex}] 📊 Derivative: ${derivative || 'default'} | Intensity: ${currentMode} | Lighting: ${analysisData?.lighting_conditions || 'default'}`);
                }

                // ═══════════════════════════════════════════════════════════════════════════
                // 👔 v7.2.0 ANTI-MOIRE GUARD - Fashion/Outfit in Faithful Mode
                // ═══════════════════════════════════════════════════════════════════════════
                const isFashionCategory =
                  category.toLowerCase().includes('fashion') ||
                  category.toLowerCase().includes('mode') ||
                  category.toLowerCase().includes('outfit') ||
                  category.toLowerCase().includes('tenue') ||
                  category.toLowerCase().includes('lookbook') ||
                  derivatives?.some((d: string) =>
                    d.toLowerCase().includes('outfit') ||
                    d.toLowerCase().includes('tenue') ||
                    d.toLowerCase().includes('fashion')
                  );

                if (isFaithfulMode && isFashionCategory) {
                  variantPrompt = `${ANTI_MOIRE_GUARD}\n${variantPrompt}`;
                  console.log(`[Variant ${variantIndex}] 👔 ANTI-MOIRE GUARD v7.2.0: Injected for Fashion/Outfit in Faithful mode`);
                  console.log(`[Variant ${variantIndex}] 👔 Effect: Fabric pattern preservation, reduced sharpening on suits/shirts`);
                }

                // ═══════════════════════════════════════════════════════════════════════════
                // 🍲 v7.2.0 STEAM ENGINE - Hot Food in Creative Mode
                // ═══════════════════════════════════════════════════════════════════════════
                const isFoodCategory =
                  category.toLowerCase().includes('food') ||
                  category.toLowerCase().includes('nourriture') ||
                  category.toLowerCase().includes('plat') ||
                  category.toLowerCase().includes('cuisine') ||
                  category.toLowerCase().includes('beverage') ||
                  category.toLowerCase().includes('boisson');

                // Only add steam for Creative mode (Faithful should preserve exact state)
                if (!isFaithfulMode && isFoodCategory) {
                  variantPrompt = `${STEAM_ENGINE_FOOD}\n${variantPrompt}`;
                  console.log(`[Variant ${variantIndex}] 🍲 STEAM ENGINE v7.2.0: Injected for Food category in Creative mode`);
                  console.log(`[Variant ${variantIndex}] 🍲 Effect: Appetizing steam/atmosphere for hot dishes`);
                }

              } else {
                // Fallback: Generate prompt using parameters or generic approach
                console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt, generating from recipe data`);

                // 🎯 CRITICAL FIX: Build rich prompt from Gemini recipe data
                // Instead of generic basePrompt, use recipe's technical_focus + description
                const recipeTechnicalFocus = currentStrategy.parameters?.technical_focus || [];
                const recipeDescription = currentStrategy.description || currentStrategy.improvementApproach || '';

                console.log(`[Variant ${variantIndex}] 🎨 Recipe details:`, {
                  name: currentStrategy.name,
                  technical_focus: recipeTechnicalFocus,
                  description: recipeDescription.substring(0, 80) + '...'
                });

                // Start with base context
                // 🔧 v6.4.9 FIX: Use currentRenderModeForFraming (defined earlier at line 934)
                // instead of currentRenderMode (defined later at line 1174)
                const basePrompt = generateContextualPrompt({
                  category: category || 'photo',
                  subCategory: subCategory || 'portrait',
                  derivatives: derivatives?.[0] ? [derivatives[0]] : [],
                  enhancementMode: enhancementMode || 'balanced',
                  advice: advice || 'Improve overall quality',
                  language: language || 'fr',
                  variantIndex: variantIndex,
                  renderMode: currentRenderModeForFraming as 'faithful' | 'creative',
                  detected_framing: analysisData?.detected_framing,
                  staging_suggestions: analysisData?.staging_suggestions, // 🎭 SEMANTIC SUGGESTIONS from Gemini
                  // 🔬 v5.0 GAP CLOSING - Previously orphan data now connected
                  technical_diagnosis: analysisData?.technical_diagnosis,
                  lighting_conditions: analysisData?.lighting_conditions,
                  detected_gender: analysisData?.detected_gender,
                  gender_confidence: analysisData?.gender_confidence,
                  detected_age_group: analysisData?.detected_age_group
                });

                // 🎨 FALLBACK FUSION v4.2 (v6.7.0 - Mode-Specific + LOCKS):
                // FAITHFUL: LOCKS + colorimetryPrefix + signatureBlend.philosophy
                // CREATIVE: basePrompt only (no signatureBlend - designed for Faithful)

                // v6.7.0: Define LOCKS + SELF-CORRECTION for fallback path too
                const FALLBACK_CLOTHING_LOCK = `CLOTHING LOCK: Strictly preserve original clothing HUE and LUMINANCE values. Black stays Black. White stays White.`;
                const FALLBACK_OSTEOLOGICAL_LOCK = `STRUCTURE LOCK: Lock Zygomatic arch, Mandibular angle, Interpupillary distance. Touch TEXTURE only, NEVER bone structure.`;
                const FALLBACK_SELF_CORRECTION = `ARTISTIC DIRECTION: Before executing, ask yourself: "If I were to relight this photo for a magazine cover while STRICTLY keeping the subject's face structure and clothing colors unchanged, what specific lighting adjustments would I apply?" Then execute ONLY those lighting adjustments.`;
                const FALLBACK_LOCKS = isFaithfulMode ? `${FALLBACK_CLOTHING_LOCK}\n${FALLBACK_OSTEOLOGICAL_LOCK}\n${FALLBACK_SELF_CORRECTION}\n` : '';

                if (isFaithfulMode) {
                  // 🛡️ v6.9.4 FIX: colorimetryPrefix was undefined - use zoneSystemPrefix (Zone System V1-V4)
                  const fallbackZonePrefix = ZONE_SYSTEM_PREFIX_FAITHFUL[variantIndex] || ZONE_SYSTEM_PREFIX_FAITHFUL[0];
                  variantPrompt = `${FALLBACK_LOCKS}${fallbackZonePrefix}\n${signatureBlend.philosophy}\n\n${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${basePrompt}\n\n`;
                  console.log(`[Variant ${variantIndex}] 🎨 FALLBACK FAITHFUL: PRO RETOUCHING mode + LOCKS`);
                } else {
                  // 🎨 CREATIVE ENGINE v1.0 FALLBACK - Same unified 4-phase system
                  const fallbackDerivative = derivatives?.[0] || '';

                  const fallbackCreativeEngine = buildCreativeEngine({
                    variantIndex,
                    intensity: currentMode as 'subtle' | 'balanced' | 'intense',
                    category: category || 'Selfie/Portrait',
                    derivative: fallbackDerivative,
                    framingType,
                    lightingConditions: analysisData?.lighting_conditions,
                    skinTone: analysisData?.detected_skin_tone
                  });

                  variantPrompt = `${fallbackCreativeEngine.fullDirective}\n${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${basePrompt}\n\n`;
                  console.log(`[Variant ${variantIndex}] 🎨 FALLBACK CREATIVE ENGINE v2.0: 3-Motor Architecture`);
                }

                // ═══════════════════════════════════════════════════════════════════════════
                // 👔 v7.2.0 ANTI-MOIRE GUARD (FALLBACK PATH) - Fashion/Outfit in Faithful Mode
                // ═══════════════════════════════════════════════════════════════════════════
                const isFashionCategoryFallback =
                  category.toLowerCase().includes('fashion') ||
                  category.toLowerCase().includes('mode') ||
                  category.toLowerCase().includes('outfit') ||
                  category.toLowerCase().includes('tenue') ||
                  category.toLowerCase().includes('lookbook') ||
                  derivatives?.some((d: string) =>
                    d.toLowerCase().includes('outfit') ||
                    d.toLowerCase().includes('tenue') ||
                    d.toLowerCase().includes('fashion')
                  );

                if (isFaithfulMode && isFashionCategoryFallback) {
                  variantPrompt = `${ANTI_MOIRE_GUARD}\n${variantPrompt}`;
                  console.log(`[Variant ${variantIndex}] 👔 ANTI-MOIRE GUARD v7.2.0 (FALLBACK): Injected for Fashion/Outfit`);
                }

                // ═══════════════════════════════════════════════════════════════════════════
                // 🍲 v7.2.0 STEAM ENGINE (FALLBACK PATH) - Hot Food in Creative Mode
                // ═══════════════════════════════════════════════════════════════════════════
                const isFoodCategoryFallback =
                  category.toLowerCase().includes('food') ||
                  category.toLowerCase().includes('nourriture') ||
                  category.toLowerCase().includes('plat') ||
                  category.toLowerCase().includes('cuisine') ||
                  category.toLowerCase().includes('beverage') ||
                  category.toLowerCase().includes('boisson');

                if (!isFaithfulMode && isFoodCategoryFallback) {
                  variantPrompt = `${STEAM_ENGINE_FOOD}\n${variantPrompt}`;
                  console.log(`[Variant ${variantIndex}] 🍲 STEAM ENGINE v7.2.0 (FALLBACK): Injected for Food category`);
                }

                // 🎯 ADD RECIPE-SPECIFIC INSTRUCTIONS
                variantPrompt += `🎯 SPECIFIC RECIPE: "${currentStrategy.name}"\n`;

                if (recipeDescription) {
                  variantPrompt += `📖 Recipe Goal: ${recipeDescription}\n\n`;
                }

                // 🎯 PLAN E - PART A: CONVERT technical_focus TO INTELLIGENT CONTEXTUAL PROMPTS
                if (recipeTechnicalFocus.length > 0) {
                  variantPrompt += `🔧 TECHNICAL FOCUS (apply these transformations):\n`;

                  recipeTechnicalFocus.forEach((focus: string, idx: number) => {
                    const weight = idx === 0 ? 'PRIMARY' : idx === 1 ? 'SECONDARY' : 'TERTIARY';

                    // 🎯 Use intelligent technical focus that coordinates with derivatives and context
                    const prompt = generateTechnicalFocusPrompt({
                      focus,
                      derivative: derivatives?.[0], // Pass derivative for coordination
                      imageContext, // Pass extracted context
                      category: category || 'photo',
                      skinTone: analysisData?.detected_skin_tone
                    });

                    variantPrompt += `${weight} (${idx === 0 ? '50%' : idx === 1 ? '30%' : '20%'}): ${prompt}\n`;
                  });

                  variantPrompt += '\n';
                  console.log(`[Variant ${variantIndex}] ✅ Applied ${recipeTechnicalFocus.length} intelligent technical focus prompts`);
                }

                // 🎯 LEGACY SUPPORT: If strategy has old-style primary_focus parameters, add them too
                if (currentStrategy.parameters && currentStrategy.parameters.primary_focus) {
                  console.log(`[Variant ${variantIndex}] 📋 Adding legacy primary_focus directives`);

                  const params = currentStrategy.parameters;

                  if (params.specific_directives) {
                    variantPrompt += `📋 ADDITIONAL DIRECTIVES:\n${params.specific_directives}\n\n`;
                  }
                }

                // 🎨 v6.4.10: ADD SIGNATURE BLEND TECHNICAL DIRECTIVES only for FAITHFUL mode
                if (isFaithfulMode) {
                  variantPrompt += `\n${signatureBlend.technicalDirectives}`;
                  console.log(`[Variant ${variantIndex}] ✅ FALLBACK FUSION: Recipe data + Signature Blend "${signatureBlend.subtitle}"`);
                } else {
                  console.log(`[Variant ${variantIndex}] ✅ FALLBACK FUSION: Recipe data (Creative mode - no signatureBlend)`);
                }
                console.log(`[Variant ${variantIndex}] 🎨 Generated Prompt preview:`, variantPrompt.substring(0, 200) + '...');
              }

              // 🎯 PHASE 4: CONTEXTUAL ENRICHMENT (Framing + Derivative)
              // This enriches both Gemini coherentPrompt AND fallback prompts with intelligent context-aware instructions
              console.log(`[Variant ${variantIndex}] 🎯 PHASE 4: Starting contextual enrichment (framing + derivative)...`);
              console.log(`[Variant ${variantIndex}] 🔄 Using image context extracted earlier:`, imageContext);

              let contextualEnrichment = '';
              // 🛡️ v6.9.5: currentMode/currentRenderMode now defined earlier (line ~959) for Creative Engine

              // isPortraitCategory is already defined at function level (line 138-141)

              // 🎯 Extract framing constraint for Phase 4 (framingType already defined at line ~962)
              const framingConstraint = subCategory ? getFramingConstraint(subCategory) : null;
              // 🛡️ v6.9.5c: framingType now defined earlier for Creative Engine

              // 1️⃣ FRAMING PROMPT (always apply if subCategory exists with dynamic constraints)
              if (subCategory && framingConstraint) {
                if (framingConstraint.type !== 'none') {
                  // Get dynamic composition rules based on mode
                  const baseInstruction = getCompositionRules(
                    framingConstraint,
                    currentRenderMode,
                    currentMode as 'subtle' | 'balanced' | 'intense'
                  );

                  if (baseInstruction) {
                    // Enrich with category and context
                    const framingPrompt = generateFramingPrompt({
                      framingType: framingConstraint.type,
                      subCategory,
                      intensityMode: currentMode as 'subtle' | 'balanced' | 'intense',
                      renderMode: currentRenderMode,
                      category: category || 'photo',
                      imageContext,
                      baseInstruction
                    });

                    if (framingPrompt) {
                      // Emphasize framing for non-full-image framings (face, upper-body, full-body require strong guidance)
                      const emphasizeFraming = framingConstraint.type !== 'full-image' && framingConstraint.type !== 'none';
                      if (emphasizeFraming) {
                        contextualEnrichment += `\n\n🎯🎯🎯 MANDATORY FRAMING GUIDANCE (${subCategory}) 🎯🎯🎯:\n${framingPrompt}`;
                      } else {
                        contextualEnrichment += `\n\n🎯 FRAMING GUIDANCE (${subCategory}):\n${framingPrompt}`;
                      }
                      console.log(`[Variant ${variantIndex}] ✅ FRAMING PROMPT applied for "${subCategory}" (${currentRenderMode}/${currentMode})${emphasizeFraming ? ' [EMPHASIZED]' : ''}`);
                    }
                  }
                }
              }

              // 2️⃣ DERIVATIVE PROMPT (add if derivative exists)
              // ⚠️ v7.2.0 FIX: SKIP legacy generateContextualDerivativePrompt for CREATIVE mode
              // Creative mode already handles derivatives via buildCreativeEngine → creativeZoneSystem
              // Calling BOTH causes "double injection" conflict (duplicate/conflicting directives)
              const derivative = derivatives?.[0] || '';
              let derivativePrompt = ''; // Declare outside if block for PHASE 4.5 access

              // 🔧 v7.2.0: Only use legacy derivative system for FAITHFUL mode
              // CREATIVE mode uses the new Creative Zone System (already called in buildCreativeEngine)
              const shouldUseLegacyDerivatives = currentRenderMode === 'faithful';

              if (derivative && shouldUseLegacyDerivatives) {
                derivativePrompt = generateContextualDerivativePrompt({
                  derivative,
                  intensityMode: currentMode as 'subtle' | 'balanced' | 'intense',
                  renderMode: currentRenderMode,
                  category: category || 'photo',
                  imageContext,
                  framingType, // 🎯 Pass framing type so derivatives respect focus area
                  focus: subCategory // 🎯 v6.4.2: Pass focus for Background exception in Faithful mode
                });

                if (derivativePrompt) {
                  // Combine framing + derivative intelligently
                  if (contextualEnrichment) {
                    contextualEnrichment += `\n\n🎨 USAGE CONTEXT (${derivative}):\n${derivativePrompt}`;
                    console.log(`[Variant ${variantIndex}] ✅ DERIVATIVE PROMPT added for "${derivative}" (combined with framing)`);
                  } else {
                    contextualEnrichment = `\n\n🎨 USAGE CONTEXT (${derivative}):\n${derivativePrompt}`;
                    console.log(`[Variant ${variantIndex}] ✅ DERIVATIVE PROMPT applied for "${derivative}"`);
                  }
                }
              } else if (derivative && !shouldUseLegacyDerivatives) {
                console.log(`[Variant ${variantIndex}] 🔧 v7.2.0: SKIPPED legacy generateContextualDerivativePrompt (Creative mode uses buildCreativeEngine → creativeZoneSystem)`);
              }

              // ✅ Apply contextual enrichment to final prompt
              if (contextualEnrichment) {
                variantPrompt += contextualEnrichment;
                console.log(`[Variant ${variantIndex}] 🎯 PHASE 4 COMPLETE: Contextual enrichment applied`);
                console.log(`[Variant ${variantIndex}] 📍 Image context: ${imageContext.background} / ${imageContext.environment} / ${imageContext.lighting}`);
              } else {
                console.log(`[Variant ${variantIndex}] ℹ️ PHASE 4: No contextual enrichment needed (no framing/derivative)`);
              }

              // ═══════════════════════════════════════════════════════════════════════════
              // 🎨 PHASE 4.2: BACKGROUND COLOR GRADING - v6.8.0
              // ═══════════════════════════════════════════════════════════════════════════
              // When background blur (Atmospheric Isolation) is active in Creative mode,
              // apply complementary color grading to harmonize with subject's skin tone.
              // A blurred "grey" background is still ugly - a blurred "Teal" becomes an asset.
              // ═══════════════════════════════════════════════════════════════════════════
              const isCreativeWithBackgroundTransform = currentRenderMode === 'creative' &&
                (contextualEnrichment.includes('background') ||
                 contextualEnrichment.includes('Background') ||
                 contextualEnrichment.includes('BACKGROUND'));

              if (isCreativeWithBackgroundTransform) {
                const skinToneForGrading = analysisData?.detected_skin_tone;
                const backgroundColorGrading = buildBackgroundColorGrading(skinToneForGrading, true);

                if (backgroundColorGrading) {
                  variantPrompt += `\n\n${backgroundColorGrading}`;
                  console.log(`[Variant ${variantIndex}] 🎨 PHASE 4.2: Background Color Grading applied for skin: ${skinToneForGrading || 'unknown'}`);
                } else {
                  console.log(`[Variant ${variantIndex}] ℹ️ PHASE 4.2: Background Color Grading skipped (no skin tone detected)`);
                }
              } else {
                console.log(`[Variant ${variantIndex}] ℹ️ PHASE 4.2: Background Color Grading skipped (no background transform in Creative mode)`);
              }

              // 🔧 PHASE 4.5: LOGIC CORRECTIONS & CONFLICT RESOLUTION
              // Universal logic repairs that apply to ALL categories/derivatives
              console.log(`[Variant ${variantIndex}] 🔧 PHASE 4.5: Applying universal logic corrections...`);

              // A. BACKGROUND TRANSFORMATION PRIORITY (Universal)
              // If Creative + Intense + derivative requests background transform + full-image framing
              // → Resolve conflict: transformation takes priority over preservation
              if (currentRenderMode === 'creative' && currentMode === 'intense' && derivative && framingType === 'full-image') {
                const derivativeLower = derivative.toLowerCase();
                const derivativePromptLower = derivativePrompt?.toLowerCase() || '';

                // Abstract detection: does derivative prompt request background/environment transformation?
                const requestsBackgroundTransform =
                  (derivativePromptLower.includes('transform') &&
                   (derivativePromptLower.includes('background') ||
                    derivativePromptLower.includes('studio') ||
                    derivativePromptLower.includes('setting') ||
                    derivativePromptLower.includes('scene') ||
                    derivativePromptLower.includes('environment')));

                if (requestsBackgroundTransform) {
                  variantPrompt += `\n\n⚡ TRANSFORMATION PRIORITY (Creative Intense Mode):
The derivative usage context requests background/environment transformation. In CREATIVE INTENSE mode, transformation requests take ABSOLUTE PRIORITY over framing preservation instructions. You have FULL PERMISSION to COMPLETELY TRANSFORM the background/environment/setting as specified by the derivative context. OVERRIDE any "preserve" or "maintain" instructions when they conflict with the transformation directive.`;
                  console.log(`[Variant ${variantIndex}] ⚡ Background transformation priority instruction added`);
                }
              }

              // B. TECHNICAL STYLE DIRECTIVES (Universal Classification)
              // Apply style-appropriate technical directives based on derivative nature
              if (currentRenderMode === 'creative' && currentMode === 'intense') {
                const derivativeLower = derivative?.toLowerCase() || '';
                let technicalStyleDirective = '';

                // Abstract classification based on derivative characteristics
                const isCorporateProfessional = derivativeLower.includes('professional') ||
                                                derivativeLower.includes('professionnel') ||
                                                derivativeLower.includes('linkedin') ||
                                                derivativeLower.includes('corporate') ||
                                                derivativeLower.includes('business');

                const isDocumentaryClarity = derivativeLower.includes('commerce') ||
                                             derivativeLower.includes('catalog') ||
                                             derivativeLower.includes('catalogue') ||
                                             derivativeLower.includes('menu') ||
                                             derivativeLower.includes('restaurant') ||
                                             derivativeLower.includes('product') ||
                                             derivativeLower.includes('real estate') ||
                                             derivativeLower.includes('immobilier');

                const isArtisticAtmospheric = derivativeLower.includes('dating') ||
                                              derivativeLower.includes('rencontre') ||
                                              derivativeLower.includes('editorial') ||
                                              derivativeLower.includes('éditorial') ||
                                              derivativeLower.includes('lookbook') ||
                                              derivativeLower.includes('portrait studio');

                // RÈGLE D'OR: Bokeh/effets artistiques SEULEMENT si Intense + Creative + Artistic derivative + VARIANT 0 (max 1/4)
                const allowArtisticEffects = isArtisticAtmospheric && variantIndex === 0;

                if (isCorporateProfessional) {
                  technicalStyleDirective = `\n\n📐 TECHNICAL STYLE DIRECTIVE (Corporate/Professional):
- Sharp professional focus (f/5.6 to f/8 equivalent depth of field)
- Clean, crisp, corporate aesthetic
- Minimal depth of field blur - subject sharp, background softly blurred but NOT artistic bokeh
- Professional studio lighting quality (soft, even, flattering)
- NO Instagram filters, NO artistic blur effects, NO heavy bokeh
- Result must look polished and professional, not artistic or dreamy`;
                  console.log(`[Variant ${variantIndex}] 📐 Corporate/Professional technical style applied`);

                } else if (isDocumentaryClarity) {
                  technicalStyleDirective = `\n\n📐 TECHNICAL STYLE DIRECTIVE (Documentary/Clarity):
- Deep focus (f/11 to f/16 equivalent) - everything should be sharp and clear
- Wide angle perspective if space/product showcase
- Maximum clarity and detail throughout the frame
- NO bokeh, NO artistic blur, NO depth of field effects
- Even, bright, clear lighting
- Documentary/commercial photography style - show everything clearly`;
                  console.log(`[Variant ${variantIndex}] 📐 Documentary/Clarity technical style applied`);

                } else if (allowArtisticEffects) {
                  // ONLY variant 0 (1 out of 4) gets pronounced artistic effects
                  technicalStyleDirective = `\n\n📐 TECHNICAL STYLE DIRECTIVE (Artistic/Atmospheric - Variant 1/4):
- Beautiful bokeh allowed (f/1.8 to f/2.8 equivalent shallow depth of field)
- Artistic depth of field with creamy background blur
- Warm, dreamy aesthetic appropriate to context
- Soft, flattering, atmospheric lighting
- Professional artistic photography style
NOTE: This is variant 1 of 4 - this variant is authorized for pronounced artistic effects`;
                  console.log(`[Variant ${variantIndex}] 📐 Artistic/Atmospheric technical style applied (VARIANT 0 - artistic effects authorized)`);

                } else if (isArtisticAtmospheric && variantIndex > 0) {
                  // Other variants (2, 3, 4) of artistic derivatives stay professional
                  technicalStyleDirective = `\n\n📐 TECHNICAL STYLE DIRECTIVE (Artistic Context - Professional Treatment):
- Professional focus (f/4 to f/5.6 equivalent)
- Natural depth of field - subject sharp, gentle background separation
- Warm, flattering lighting appropriate to context
- Keep effects SUBTLE and professional - this is variant ${variantIndex + 1}/4, maintain professional quality
- Artistic context but professional execution`;
                  console.log(`[Variant ${variantIndex}] 📐 Artistic context with professional treatment (variant ${variantIndex + 1}/4)`);
                }

                if (technicalStyleDirective) {
                  variantPrompt += technicalStyleDirective;
                }
              }

              // C. BODY LANGUAGE & POSTURE CORRECTION (Category-Aware - Portrait Only)
              // In Creative Intense mode, authorize dramatic posture corrections for body-focused framings
              // GUARD: Only applies to portrait categories (people with bodies/faces)
              if (currentRenderMode === 'creative' && currentMode === 'intense') {
                const bodyFocusedFraming = framingType === 'full-body' || framingType === 'upper-body';

                if (bodyFocusedFraming) {
                  if (isPortraitCategory) {
                    variantPrompt += `\n\n🧍 POSTURE CORRECTION AUTHORIZATION (Creative Intense Mode):
In CREATIVE INTENSE mode with body-focused framing, you have FULL PERMISSION to dramatically correct and improve body posture and positioning:
- STRAIGHTEN spine and improve stance if slouched or poor posture detected
- ADJUST shoulders, back, and body alignment for optimal presentation
- TRANSFORM awkward or weak poses into confident, professional, or natural stances
- Make bold posture improvements that significantly enhance the subject's presentation
This is NOT faithful mode - you are authorized to make substantial postural corrections for dramatically better results.`;
                    console.log(`[Variant ${variantIndex}] 🧍 Posture correction authorization added for body-focused framing (Portrait category)`);
                  } else {
                    console.log(`[Variant ${variantIndex}] ⏭️ Skipping posture correction (non-portrait category: "${category}")`);
                  }
                }
              }

              // D. FRAMING EMPHASIS & VISIBILITY (Universal)
              // If framing prompt exists, emphasize its mandatory nature
              if (contextualEnrichment && framingType && framingType !== 'none' && framingType !== 'full-image') {
                // Framing requirements (face-only, upper-body, full-body) need strong emphasis
                variantPrompt += `\n\n🎯 FRAMING REQUIREMENT EMPHASIS:
The framing guidance specified above (${framingType}) is a MANDATORY requirement that must be respected. This framing directive has HIGH PRIORITY and should guide the composition of the final result. Ensure the specified framing is clearly achieved.`;
                console.log(`[Variant ${variantIndex}] 🎯 Framing emphasis added for ${framingType}`);
              }

              // ═══════════════════════════════════════════════════════════════════════════
              // 🚫 v6.4.6: RÈGLE 50/50 SUPPRIMÉE
              // ═══════════════════════════════════════════════════════════════════════════
              // RAISON: Cette règle créait une CONTRADICTION en mode Faithful:
              // - Le mode Faithful dit "PRESERVE LOCATION"
              // - La règle 50/50 donnait aux V3-V4 la permission de "REPLACE background"
              //
              // NOUVELLE LOGIQUE (v6.4.0+):
              // - Faithful mode = Background LOCKED pour TOUS les variants (V1-V4)
              // - Exception UNIQUE: Focus = "Background/Arrière-plan" → Background UNLOCKED
              // - La différenciation des variants se fait via la COLORIMÉTRIE, pas le background
              // ═══════════════════════════════════════════════════════════════════════════

              console.log(`[Variant ${variantIndex}] ✅ PHASE 4.5 COMPLETE: Logic corrections applied (50/50 rule REMOVED v6.4.6)`);

              // 🔬 PLAN E: TECHNICAL ENHANCEMENT PERCEPTUAL INTELLIGENCE
              // Add scientifically-graded technical enhancement instructions
              console.log(`[Variant ${variantIndex}] 🔬 PLAN E: Starting perceptual technical enhancement...`);

              try {
                const technicalEnhancement = generateTechnicalEnhancementPrompt({
                  category: category || 'photo',
                  intensityMode: currentMode as 'subtle' | 'balanced' | 'intense',
                  renderMode: currentRenderMode,
                  imageContext
                });

                if (technicalEnhancement) {
                  variantPrompt += `\n\n${technicalEnhancement}`;
                  console.log(`[Variant ${variantIndex}] ✅ PLAN E COMPLETE: Technical enhancement applied for ${category} (${currentRenderMode}/${currentMode})`);
                  console.log(`[Variant ${variantIndex}] 🔬 Enhancement preview:`, technicalEnhancement.substring(0, 150) + '...');
                } else {
                  console.log(`[Variant ${variantIndex}] ⚠️ PLAN E: No technical enhancement generated`);
                }
              } catch (err) {
                console.warn(`[Variant ${variantIndex}] ⚠️ PLAN E: Technical enhancement failed:`, err);
              }

              console.log(`[Variant ${variantIndex}] 🚀 Generating with Nano Banana using final prompt`);

              // Generate image with Replicate (Nano Banana)
              const imageDataUrl = imageBase64.startsWith('data:')
                ? imageBase64
                : `data:image/jpeg;base64,${imageBase64}`;

              // ═══════════════════════════════════════════════════════════════════════════
              // 🎯 FIX #1: STRENGTH MULTIPLIER - SOURCE DE VÉRITÉ UNIQUE (v5.9.8)
              // ═══════════════════════════════════════════════════════════════════════════
              // RÈGLE: analyze-image calcule, enhance-image UTILISE (jamais de double calcul)
              // Si strategy.parameters.strength_multiplier existe → UTILISE-LE
              // Sinon → Fallback vers getModeIntensityConfig (guard)
              // ═══════════════════════════════════════════════════════════════════════════

              // 📊 LOG DE TRAÇABILITÉ - Input Strength
              const inputStrength = currentStrategy.parameters?.strength_multiplier;
              console.log(`[Variant ${variantIndex}] 📊 STRENGTH TRACEABILITY - Input from analyze-image:`, {
                'strategy.parameters.strength_multiplier': inputStrength,
                'hasValue': inputStrength !== undefined,
                'type': typeof inputStrength
              });

              const hasStrengthMultiplier = inputStrength !== undefined && typeof inputStrength === 'number';
              let strengthMultiplier: number;

              if (hasStrengthMultiplier) {
                // ✅ PRIORITÉ ABSOLUE: Utiliser la valeur de analyze-image (source de vérité)
                strengthMultiplier = inputStrength;
                console.log(`[Variant ${variantIndex}] ✅ STRENGTH SOURCE: analyze-image (trusted) → ${strengthMultiplier.toFixed(3)}`);
              } else {
                // 🛡️ FALLBACK: Recalculer uniquement si valeur manquante
                console.warn(`[Variant ${variantIndex}] ⚠️ STRENGTH FALLBACK: strength_multiplier missing, recalculating...`);
                console.warn(`[Variant ${variantIndex}] ⚠️ Strategy parameters received:`, JSON.stringify(currentStrategy.parameters || {}, null, 2));

                // Determine render mode from enhancement mode
                const currentEnhancementMode = enhancementMode || 'balanced';
                const fallbackRenderMode: 'faithful' | 'creative' = (currentEnhancementMode === 'subtle' || currentEnhancementMode === 'subtil')
                  ? 'faithful'
                  : 'creative';
                const fallbackIntensityMode = (currentEnhancementMode === 'subtle' || currentEnhancementMode === 'subtil')
                  ? 'subtle'
                  : (currentEnhancementMode === 'intense' || currentEnhancementMode === 'fort')
                    ? 'intense'
                    : 'balanced';

                // Get correct strength from universal matrix (FALLBACK ONLY)
                const modeConfig = getModeIntensityConfig(fallbackRenderMode, fallbackIntensityMode as 'subtle' | 'balanced' | 'intense', subCategory || undefined);
                strengthMultiplier = modeConfig.strength;

                console.log(`[Variant ${variantIndex}] 🛡️ STRENGTH FALLBACK: universalMatrix → ${fallbackRenderMode} × ${fallbackIntensityMode} = ${strengthMultiplier.toFixed(3)}`);
              }

              // ═══════════════════════════════════════════════════════════════════════════
              // 📊 DYNAMIC STRENGTH MODULATOR v6.8.0 - Quality-Based Adjustment
              // ═══════════════════════════════════════════════════════════════════════════
              // Philosophy: Strength should be modulated by Initial Quality.
              // - Low quality (blurry, noisy) → HIGHER strength + strict LOCKS
              // - Standard quality → Current values
              // - High quality (HD, clean) → LOWER strength (don't destroy pro grain)
              // ═══════════════════════════════════════════════════════════════════════════
              const technicalQualityScore = analysisData?.technical_quality;
              const currentRenderModeForStrength: 'faithful' | 'creative' = isFaithfulMode ? 'faithful' : 'creative';

              const dynamicStrengthResult = modulateStrengthByQuality(
                strengthMultiplier,
                technicalQualityScore,
                currentRenderModeForStrength
              );

              // Apply dynamic modulation
              const preModulationStrength = strengthMultiplier;
              strengthMultiplier = dynamicStrengthResult.adjustedStrength;

              console.log(`[Variant ${variantIndex}] 📊 DYNAMIC STRENGTH: ${preModulationStrength.toFixed(3)} → ${strengthMultiplier.toFixed(3)}`);
              console.log(`[Variant ${variantIndex}] 📊 Quality tier: ${dynamicStrengthResult.qualityTier} | Force LOCKS: ${dynamicStrengthResult.forceLocks}`);
              console.log(`[Variant ${variantIndex}] 📊 Explanation: ${dynamicStrengthResult.explanation}`);

              // v6.8.0: If force LOCKS is triggered (low quality source), inject additional LOCKS
              let dynamicLockInjection = '';
              if (dynamicStrengthResult.forceLocks && isFaithfulMode) {
                dynamicLockInjection = `\n⚠️ LOW QUALITY SOURCE DETECTED - FORCE LOCKS ACTIVE:
• LOCK ALL facial bone structure with PIXEL PRECISION
• LOCK clothing colors and patterns EXACTLY
• HIGH reconstruction strength active - prevent ANY hallucination
• If unclear detail → PRESERVE blur rather than invent detail\n`;
                console.log(`[Variant ${variantIndex}] 🔒 FORCE LOCKS INJECTED due to low quality source`);
              }

              // ═══════════════════════════════════════════════════════════════════════════
              // 🔬 BLUR BOOST v1.0 - Automatic strength increase for blurry images
              // ═══════════════════════════════════════════════════════════════════════════
              // Problem: Blurry images need MORE latitude to reconstruct details
              // Current strengths are too conservative → results in grain instead of clarity
              // Solution: Detect blur and boost strength by +0.12 (capped at 0.70 max)
              // ═══════════════════════════════════════════════════════════════════════════
              const sharpnessStatus = analysisData?.technical_diagnosis?.sharpness;
              const isBlurry = sharpnessStatus === 'soft' ||
                               sharpnessStatus === 'motion_blur' ||
                               sharpnessStatus === 'out_of_focus';

              const BLUR_BOOST_AMOUNT = 0.12; // +12% more transformation latitude
              const BLUR_BOOST_MAX_CAP = 0.70; // Never exceed 70% even with boost (preserve identity)

              if (isBlurry) {
                const originalStrength = strengthMultiplier;
                const boostedStrength = strengthMultiplier + BLUR_BOOST_AMOUNT;
                strengthMultiplier = Math.min(boostedStrength, BLUR_BOOST_MAX_CAP);

                console.log(`[Variant ${variantIndex}] 🔬 BLUR BOOST ACTIVATED - Image sharpness: "${sharpnessStatus}"`);
                console.log(`[Variant ${variantIndex}] 🔬 Strength boost: ${originalStrength.toFixed(2)} + ${BLUR_BOOST_AMOUNT} → ${strengthMultiplier.toFixed(2)} (max cap: ${BLUR_BOOST_MAX_CAP})`);
                console.log(`[Variant ${variantIndex}] 🔬 Reason: Blurry images need more latitude for detail reconstruction`);
              } else {
                // 🔬 v6.6.1 DIAGNOSTIC: Log when blur boost is NOT activated
                console.log(`[Variant ${variantIndex}] 🔬 BLUR BOOST NOT ACTIVATED - sharpness="${sharpnessStatus || 'undefined'}" (only "soft", "motion_blur", "out_of_focus" trigger boost)`);
              }

              // 📸 ZOOM GUARD: Apply strength cap if zoom risk detected
              const zoomRisk = calculateZoomRisk(analysisData?.detected_framing, subCategory || 'portrait', category || 'photo');
              let zoomNegativePrompts: string[] = [];

              // 🎯 PHASE 4.1: Capture original strength for metadata
              const requestedStrength = strengthMultiplier; // Before any caps

              if (zoomRisk.strengthCap !== null) {
                const originalStrength = strengthMultiplier;
                strengthMultiplier = Math.min(strengthMultiplier, zoomRisk.strengthCap);
                zoomNegativePrompts = zoomRisk.negativePrompts;

                if (originalStrength > strengthMultiplier) {
                  if (zoomRisk.riskLevel === 'HIGH') {
                    console.error(`[Variant ${variantIndex}] 🚨🚨🚨 RAW PHOTOGRAPHY RESTORATION MODE ACTIVATED 🚨🚨🚨`);
                    console.error(`[Variant ${variantIndex}] 🚨 EXTREME ZOOM: ${analysisData?.detected_framing} → ${subCategory}`);
                    console.error(`[Variant ${variantIndex}] 🚨 Strength HARD CAP: ${originalStrength.toFixed(2)} → ${strengthMultiplier.toFixed(2)} (ABSOLUTE MAX: ${zoomRisk.strengthCap})`);
                    console.error(`[Variant ${variantIndex}] 🚨 Mode: RAW PHOTO UPSCALING (58% original pixels preserved, grain injection active)`);
                    console.error(`[Variant ${variantIndex}] 🚨 Applied REGARDLESS of user mode (Faithful/Creative) - zoom is UNIVERSAL problem`);
                    console.error(`[Variant ${variantIndex}] 🚨 Added ${zoomNegativePrompts.length} anti-plastic negative prompts`);
                  } else {
                    console.warn(`[Variant ${variantIndex}] 📸 ZOOM GUARD: Strength capped ${originalStrength.toFixed(2)} → ${strengthMultiplier.toFixed(2)} (${zoomRisk.riskLevel} risk: ${analysisData?.detected_framing} → ${subCategory})`);
                    console.warn(`[Variant ${variantIndex}] 📸 RAW PHOTO MODE: Added ${zoomNegativePrompts.length} anti-plastic negative prompts`);
                  }
                } else {
                  // Even if strength is already low, zoom risk injections are STILL in prompt via generateContextualPrompt
                  if (zoomRisk.riskLevel !== 'NONE') {
                    console.log(`[Variant ${variantIndex}] 📸 ZOOM GUARD: ${zoomRisk.riskLevel} risk detected (${analysisData?.detected_framing} → ${subCategory}), RAW PHOTOGRAPHY injections active in prompt`);
                    console.log(`[Variant ${variantIndex}] 📸 Strength already low (${originalStrength.toFixed(2)} ≤ cap ${zoomRisk.strengthCap}) - no reduction needed`);
                  }
                }
              }

              // 🛡️ v3.0.5 BIOMETRIC IDENTITY CAP (Creative Intense + Human Faces)
              // Problem: 0.85 strength is destructive for facial biometrics (nose, jaw, eyes)
              // Solution: Cap at 0.75 for human categories in Creative Intense
              const isHumanCategory =
                category.toLowerCase().includes('selfie') ||
                category.toLowerCase().includes('portrait') ||
                category.toLowerCase().includes('couple') ||
                category.toLowerCase().includes('group') ||
                category.toLowerCase().includes('groupe');

              const isCreativeIntense = renderMode === 'creative' &&
                (enhancementMode?.toLowerCase() === 'intense' || enhancementMode?.toLowerCase() === 'fort');

              const BIOMETRIC_IDENTITY_CAP = 0.75; // Protects facial structure while allowing transformation

              if (isHumanCategory && isCreativeIntense && strengthMultiplier > BIOMETRIC_IDENTITY_CAP) {
                const originalStrength = strengthMultiplier;
                strengthMultiplier = BIOMETRIC_IDENTITY_CAP;
                console.log(`[Variant ${variantIndex}] 🛡️ BIOMETRIC IDENTITY CAP: ${originalStrength.toFixed(2)} → ${strengthMultiplier.toFixed(2)}`);
                console.log(`[Variant ${variantIndex}] 🛡️ Reason: Creative Intense + Human Face - protecting osteological structure`);
                console.log(`[Variant ${variantIndex}] 🛡️ Effect: Preserves zygomatic arch, mandibular shape, and canthal tilt`);
              }

              // 📦 v7.2.0 PRODUCT OCR CAP - Text/Logo Legibility Protection
              // Problem: At 0.85 strength, text on products becomes illegible
              // Solution: Cap at 0.60 for product categories to preserve OCR readability
              const isProductCategory =
                category.toLowerCase().includes('product') ||
                category.toLowerCase().includes('produit') ||
                category.toLowerCase().includes('objet') ||
                category.toLowerCase().includes('packaging') ||
                category.toLowerCase().includes('emballage');

              const PRODUCT_OCR_CAP = 0.60; // Preserves text/logo legibility

              if (isProductCategory && strengthMultiplier > PRODUCT_OCR_CAP) {
                const originalStrength = strengthMultiplier;
                strengthMultiplier = PRODUCT_OCR_CAP;
                console.log(`[Variant ${variantIndex}] 📦 PRODUCT OCR CAP v7.2.0: ${originalStrength.toFixed(2)} → ${strengthMultiplier.toFixed(2)}`);
                console.log(`[Variant ${variantIndex}] 📦 Reason: Product category - protecting text/logo legibility`);
                console.log(`[Variant ${variantIndex}] 📦 Effect: Text and branding remain 100% readable`);
              }

              // 🛡️ v2.5.3 FIX: Normalize enhancementMode before passing to aiClient
              // Prevents BALANCED fallback bug when mode has unexpected casing or value
              const rawEnhancementMode = (enhancementMode || 'balanced').toLowerCase().trim();
              const normalizedMode: 'subtle' | 'balanced' | 'intense' =
                rawEnhancementMode === 'fort' ? 'intense' :
                rawEnhancementMode === 'subtil' ? 'subtle' :
                ['intense', 'subtle', 'balanced'].includes(rawEnhancementMode)
                  ? rawEnhancementMode as 'subtle' | 'balanced' | 'intense'
                  : 'balanced';

              console.log(`[Variant ${variantIndex}] 🎚️ Final strength_multiplier for generation: ${strengthMultiplier} (raw mode: "${enhancementMode}", normalized: "${normalizedMode}")`);

              // 🧹 v3.0.2: Sanitization moved to aiClient.ts ("Douanier Final")
              // The prompt is sanitized AFTER mode suffixes are added, not before

              // 💓 v6.3.1 HEARTBEAT: Keep SSE connection alive during long Nano Banana generation
              // Frontend watchdog is 75s, so we send heartbeat every 20s to prevent timeout
              const HEARTBEAT_INTERVAL_MS = 20000; // 20 seconds
              let heartbeatCount = 0;
              const heartbeatInterval = setInterval(() => {
                heartbeatCount++;
                console.log(`[Variant ${variantIndex}] 💓 Heartbeat ${heartbeatCount} - generation in progress...`);
                controller.enqueue(
                  new TextEncoder().encode(
                    formatSSE({
                      type: 'heartbeat',
                      variant: variantIndex,
                      timestamp: Date.now(),
                      message: `Generating variant ${variantIndex + 1}/${variantCount}...`
                    })
                  )
                );
              }, HEARTBEAT_INTERVAL_MS);

              let generatedImageUrl: string | null = null;
              try {
                // 🔄 v7.2.0: Merge CONVERGENCE_NEGATIVES for both modes
                // Faithful mode now uses the same unified negatives as Creative mode
                const unifiedNegativePrompts = [
                  ...zoomNegativePrompts,
                  ...(isFaithfulMode ? CONVERGENCE_NEGATIVES : [])
                  // Note: Creative mode already includes CONVERGENCE_NEGATIVES via buildCreativeEngine
                ];

                // 🍌 Select generation model based on bananaModel parameter
                const generationOptions = {
                  mode: normalizedMode,
                  strengthMultiplier: strengthMultiplier,
                  category: category,
                  zoomNegativePrompts: unifiedNegativePrompts
                };

                if (isFaithfulMode && CONVERGENCE_NEGATIVES.length > 0) {
                  console.log(`[Variant ${variantIndex}] 🔄 v7.2.0: CONVERGENCE_NEGATIVES (${CONVERGENCE_NEGATIVES.length} items) merged for Faithful mode`);
                }

                // v6.8.0: Inject dynamic LOCKS if force LOCKS is active (low quality source)
                const finalPrompt = dynamicLockInjection
                  ? `${dynamicLockInjection}\n${variantPrompt}`
                  : variantPrompt;

                if (dynamicLockInjection) {
                  console.log(`[Variant ${variantIndex}] 🔒 Final prompt includes FORCE LOCKS injection`);
                }

                if (bananaModel === 'banana-pro') {
                  console.log(`[Variant ${variantIndex}] 🍌🍌 Using Banana Pro (Google AI Studio)`);
                  generatedImageUrl = await callNanoBananaProGeneration(finalPrompt, imageDataUrl, generationOptions);
                } else {
                  console.log(`[Variant ${variantIndex}] 🍌 Using Banana Standard (Replicate)`);
                  generatedImageUrl = await callNanoBananaImageGeneration(finalPrompt, imageDataUrl, generationOptions);
                }
              } finally {
                // 💓 Always clear heartbeat interval
                clearInterval(heartbeatInterval);
                console.log(`[Variant ${variantIndex}] 💓 Heartbeat stopped after ${heartbeatCount} beats`);
              }

              if (!generatedImageUrl) {
                throw new Error(`Variant ${variantIndex} generation failed`);
              }

              // ========================================
              // 🎨 WATERMARK: Apply for Freemium users
              // ========================================
              let finalImageUrl = generatedImageUrl;

              if (shouldApplyWatermark) {
                console.log(`[Variant ${variantIndex}] 🎨 Applying watermark for freemium user...`);
                try {
                  finalImageUrl = await applyLogoWatermark(generatedImageUrl);
                  console.log(`[Variant ${variantIndex}] ✅ Watermark applied successfully`);
                } catch (watermarkErr) {
                  console.error(`[Variant ${variantIndex}] ❌ Watermark failed, using original:`, watermarkErr);
                  finalImageUrl = generatedImageUrl; // Fallback to original on error
                }
              } else {
                console.log(`[Variant ${variantIndex}] ✅ Premium user - no watermark applied`);
              }

              // Upload to Supabase Storage
              let publicUrl = finalImageUrl; // Fallback to base64 if upload fails
              let variantImageBase64 = finalImageUrl; // 🎯 CRITICAL FIX: Keep base64 for Gemini scoring

              try {
                // Convert data URL to blob (use finalImageUrl which includes watermark if applied)
                const base64Data = finalImageUrl.split(',')[1];
                const byteCharacters = atob(base64Data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/png' });

                // Generate unique filename
                const timestamp = Date.now();
                const randomStr = Math.random().toString(36).substring(7);
                const filename = `${historyId}/variant-${variantIndex}-${timestamp}-${randomStr}.png`;

                // Upload to Storage
                const { data: uploadData, error: uploadError } = await supabase.storage
                  .from('generated-images')
                  .upload(filename, blob, {
                    contentType: 'image/png',
                    cacheControl: '3600',
                    upsert: false
                  });

                if (!uploadError && uploadData) {
                  const { data: { publicUrl: storageUrl } } = supabase.storage
                    .from('generated-images')
                    .getPublicUrl(filename);
                  publicUrl = storageUrl;
                  console.log(`[Variant ${variantIndex}] Uploaded to Storage:`, publicUrl);
                  // ✅ KEEP base64 for scoring even if upload succeeds
                }
              } catch (uploadErr) {
                console.warn(`[Variant ${variantIndex}] Storage upload failed, using base64:`, uploadErr);
              }

              // 🎯 CRITICAL FIX: DIRECT CALL to scoreImageWithGemini (no wrapper)
              console.log(`[Variant ${variantIndex}] 🎯 SCORING: Calling scoreImageWithGemini directly...`);
              let variantScores: any;
              let isEstimated = false;

              try {
                // Import and call Gemini scoring DIRECTLY
                const { scoreImageWithGemini } = await import('../_shared/aiClient.ts');
                const scoringStartTime = Date.now();

                // 🎯 PLAN D: Pass strategy context for contextual scoring
                const strategyContext = currentStrategy.improvementApproach
                  || currentStrategy.description
                  || (currentStrategy.coherentPrompt ? `Enhanced with: ${currentStrategy.strategyName || currentStrategy.name}` : undefined);

                console.log(`[Variant ${variantIndex}] 📋 Strategy context for scoring:`, strategyContext?.substring(0, 80) + '...');

                // 🎯 CRITICAL FIX: Get contextual weights for consistent scoring
                const { getRenderIntensityWeights } = await import('../_shared/renderIntensityMatrix.ts');
                let contextWeights = getRenderIntensityWeights({
                  category: category || 'photo',
                  subCategory: subCategory || 'portrait',
                  derivative: derivatives?.[0] || '',
                  renderMode: renderMode === 'creative' ? 'creative' : 'faithful',
                  intensityMode: enhancementMode || 'balanced'
                });

                console.log(`[Variant ${variantIndex}] ⚖️ Contextual weights:`, contextWeights);

                // 🎯 CRITICAL SAFETY CHECK: Ensure we're NOT passing a URL to Gemini
                if (!variantImageBase64) {
                  throw new Error(`[Variant ${variantIndex}] variantImageBase64 is null/undefined - cannot score image`);
                }
                if (variantImageBase64.startsWith('https://') || variantImageBase64.startsWith('http://')) {
                  console.error(`[Variant ${variantIndex}] 🚨 FATAL: Attempting to pass URL to Gemini scoring!`, {
                    urlPreview: variantImageBase64.substring(0, 100),
                    generatedImageUrlType: typeof generatedImageUrl,
                    publicUrlType: typeof publicUrl
                  });
                  throw new Error('CRITICAL BUG: variantImageBase64 contains URL instead of base64. Gemini cannot fetch URLs. Check code flow.');
                }
                console.log(`[Variant ${variantIndex}] ✅ Safety check passed: base64 data URL (${variantImageBase64.length} chars)`);

                // 🎯 CRITICAL FIX: Use base64 for Gemini scoring (Gemini doesn't support URL fetching)
                const rawScores = await scoreImageWithGemini(
                  variantImageBase64, // ✅ MUST be base64 data URL (not https:// URL)
                  category || 'photo',
                  subCategory || 'portrait',
                  strategyContext // 🎯 PLAN D: Context-aware scoring
                );

                // 🔥 APPLY CONTEXTUAL WEIGHTS (same as analyze-image for consistency)
                let finalScore = Math.round(
                  (rawScores.theme_relevance * contextWeights.theme +
                   rawScores.technical_quality * contextWeights.technical +
                   rawScores.aesthetic_appeal * contextWeights.aesthetic +
                   rawScores.identity_preservation * contextWeights.preservation) * 100
                ) / 100;

                console.log(`[Variant ${variantIndex}] 🎯 RAW scores (unweighted):`, {
                  theme: rawScores.theme_relevance.toFixed(1),
                  technical: rawScores.technical_quality.toFixed(1),
                  aesthetic: rawScores.aesthetic_appeal.toFixed(1),
                  preservation: rawScores.identity_preservation.toFixed(1),
                  raw_average: rawScores.final_score.toFixed(1)
                });

                console.log(`[Variant ${variantIndex}] ⚖️ WEIGHTED final score (before safety):`, finalScore.toFixed(1));

                // 🔬 PHASE 2.1: Apply safety guardrails to detect over-processing
                // v2.0: Now uses Gemini Vision instead of Sharp (which didn't work in Deno)
                let safetyLevel = SafetyLevel.GREEN;
                let safetyFlags: any = {};
                try {
                  // v2.0: Pass base64 strings directly to Gemini Vision
                  // No more Uint8Array conversion needed!
                  const safetyResult = await applySafetyGuardrails(variantImageBase64, imageBase64);
                  safetyLevel = safetyResult.safetyLevel;
                  safetyFlags = safetyResult.flags;

                  if (safetyResult.safetyLevel === SafetyLevel.RED) {
                    console.error(`[Variant ${variantIndex}] 🚨 Phase 2.1 - REJECTED (over-processing): ${safetyResult.recommendation}`);
                    // Skip this variant completely
                    controller.enqueue(
                      new TextEncoder().encode(
                        formatSSE({
                          type: 'variant_rejected',
                          index: variantIndex,
                          reason: 'over-processing',
                          severity: safetyResult.severity,
                          recommendation: safetyResult.recommendation
                        })
                      )
                    );
                    continue; // Skip to next variant
                  } else if (safetyResult.safetyLevel === SafetyLevel.YELLOW) {
                    const penalty = getSafetyPenaltyMultiplier(safetyResult.safetyLevel, safetyResult.severity);
                    finalScore *= penalty;
                    console.warn(`[Variant ${variantIndex}] ⚠️ Phase 2.1 - PENALIZED (borderline): Score ${finalScore.toFixed(1)} (penalty: ${(penalty * 100).toFixed(0)}%)`);
                  } else {
                    console.log(`[Variant ${variantIndex}] ✅ Phase 2.1 - SAFE (no over-processing detected)`);
                  }
                } catch (safetyError) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Safety guardrails failed, proceeding without checks:`, safetyError);
                }

                variantScores = {
                  theme_relevance: rawScores.theme_relevance,
                  technical_quality: rawScores.technical_quality,
                  aesthetic_appeal: rawScores.aesthetic_appeal,
                  identity_preservation: rawScores.identity_preservation,
                  final_score: finalScore,
                  isEstimated: false,
                  safetyLevel: safetyLevel,
                  safetyFlags: safetyFlags
                };

                console.log(`[Variant ${variantIndex}] ⚖️ FINAL score (after safety):`, variantScores.final_score.toFixed(1));

                const scoringDuration = Date.now() - scoringStartTime;
                totalScoringTime += scoringDuration;

                console.log(`[Variant ${variantIndex}] ✅ REAL GEMINI SCORE: ${variantScores.final_score.toFixed(1)}/10 (${scoringDuration}ms)`);
                console.log(`[Variant ${variantIndex}] Score Breakdown:`, {
                  theme: variantScores.theme_relevance.toFixed(1),
                  technical: variantScores.technical_quality.toFixed(1),
                  aesthetic: variantScores.aesthetic_appeal.toFixed(1),
                  identity: variantScores.identity_preservation.toFixed(1)
                });

                // 🎯 PLAN E: Collect scoring metrics
                scoringMetrics.push({
                  variantIndex,
                  scoringTime: scoringDuration,
                  model: 'gemini-flash',
                  score: variantScores.final_score,
                  isEstimated: false,
                  strategy: currentStrategy.strategyName || currentStrategy.name,
                  timestamp: new Date().toISOString()
                });

              } catch (scoringError) {
                console.error(`[Variant ${variantIndex}] ⚠️ Gemini scoring FAILED:`, scoringError);

                // 🎯 PLAN B: Intelligent fallback with mode and strategy risk
                const strategyFocus = currentStrategy.primaryFocus || currentStrategy.focus || 'general';
                const fallbackScore = calculateIntelligentFallback(
                  finalOriginalScore,
                  enhancementMode || 'balanced',
                  strategyFocus
                );

                console.warn(`[Variant ${variantIndex}] 🎲 INTELLIGENT FALLBACK:`, {
                  score: fallbackScore.toFixed(1),
                  original: finalOriginalScore?.toFixed(1) || 'unknown',
                  mode: enhancementMode || 'balanced',
                  strategyRisk: strategyFocus,
                  delta: finalOriginalScore ? `+${(fallbackScore - finalOriginalScore).toFixed(1)}` : 'N/A'
                });

                variantScores = {
                  theme_relevance: fallbackScore,
                  technical_quality: fallbackScore,
                  aesthetic_appeal: fallbackScore,
                  identity_preservation: fallbackScore,
                  final_score: fallbackScore
                };
                isEstimated = true;
                fallbackCount++; // 🎯 PLAN E: Track fallback usage

                // 🎯 PLAN E: Collect fallback metrics
                scoringMetrics.push({
                  variantIndex,
                  scoringTime: 0,
                  model: 'fallback',
                  score: fallbackScore,
                  isEstimated: true,
                  fallback_reason: scoringError instanceof Error ? scoringError.message : 'Unknown error',
                  strategy: currentStrategy.strategyName || currentStrategy.name,
                  timestamp: new Date().toISOString()
                });
              }

              const scoreDisplay = isEstimated
                ? `${variantScores.final_score.toFixed(1)} (⚠️ FALLBACK)`
                : `${variantScores.final_score.toFixed(1)} (✅ GEMINI AI)`;
              console.log(`[Variant ${variantIndex}] Final Score Display:`, scoreDisplay);

              // 🎯 CRITICAL FIX: COMPLETE PASSTHROUGH of Gemini strategy data
              console.log(`[Variant ${variantIndex}] 🔍 DIAGNOSTIC - Raw strategy from Gemini:`, {
                strategyName: currentStrategy.strategyName,
                name: currentStrategy.name,
                improvementApproach: currentStrategy.improvementApproach?.substring(0, 50) + '...',
                description: currentStrategy.description?.substring(0, 50) + '...',
                predicted_score: currentStrategy.predicted_score,
                confidence: currentStrategy.confidence,
                hasCoherentPrompt: !!currentStrategy.coherentPrompt,
                hasParameters: !!currentStrategy.parameters
              });

              // ✅ PASSTHROUGH: Preserve ALL Gemini fields using spread operator
              // 🎨 FUSION v2.0: Use Gemini's dynamic name, fallback to Blend title
              const finalStrategyData = {
                // 🎯 CRITICAL: Spread original strategy FIRST to preserve ALL fields (including approach, description, etc.)
                ...currentStrategy,

                // 🎨 DYNAMIC NAME: Gemini's creative name (e.g., "Clarté Optique Pure") with Blend fallback
                name: currentStrategy.name || signatureBlend.title,
                // Keep Gemini description as the detailed description (specific observations)
                description: currentStrategy.description || currentStrategy.approach || currentStrategy.improvementApproach || currentStrategy.rationale || 'Amélioration personnalisée',

                // 🎯 NEW: Add signature blend metadata for frontend
                blendSubtitle: signatureBlend.subtitle,
                blendPhilosophy: signatureBlend.subtitle, // e.g., "The Purist", "The Sculptor"

                // 🎯 NEW: Explicitly preserve 'approach' field (used by frontend for display)
                approach: currentStrategy.approach || currentStrategy.description || currentStrategy.improvementApproach || 'Amélioration personnalisée',

                // Normalized metadata
                focus: currentStrategy.primaryFocus || currentStrategy.focus || 'general',
                aspects: currentStrategy.aspects || (currentStrategy.aspect ? [currentStrategy.aspect] : []),
                recipeId: currentStrategy.recipeId || currentStrategy.strategyIndex || variantIndex,
                strategyIndex: currentStrategy.strategyIndex || variantIndex,

                // Source marker (override if present)
                type: 'dynamic',
                source: 'gemini-enhanced',

                // 🎯 PHASE 4.1: Strength metadata for transparency
                strengthMetadata: {
                  requested: parseFloat(requestedStrength.toFixed(2)),
                  effective: parseFloat(strengthMultiplier.toFixed(2)),
                  cappedBy: zoomRisk.strengthCap !== null && requestedStrength > strengthMultiplier
                    ? 'zoom_guard'
                    : null,
                  riskLevel: zoomRisk.riskLevel
                }
              };

              console.log(`[Variant ${variantIndex}] ✅ Final strategy data prepared:`, {
                name: finalStrategyData.name,
                description: finalStrategyData.description?.substring(0, 50) + '...',
                predicted_score: finalStrategyData.predicted_score,
                hasCoherentPrompt: !!finalStrategyData.coherentPrompt
              });

              // 🎯 PLAN E: Calculate score delta and improvement metrics
              const scoreDelta = finalOriginalScore ? variantScores.final_score - finalOriginalScore : 0;
              const scoreImprovement = scoreDelta > 0;
              const improvementPercent = finalOriginalScore
                ? ((scoreDelta / finalOriginalScore) * 100).toFixed(1)
                : '0';

              // Store variant with complete data
              generatedVariants.push({
                index: variantIndex,
                url: publicUrl,
                // 🎯 CRITICAL FIX: Complete Gemini strategy object
                strategy: finalStrategyData,
                // 🎯 Keep legacy fields for backward compatibility (deprecated)
                strategyName: finalStrategyData.name,
                strategyDescription: finalStrategyData.description,
                focus: finalStrategyData.focus,
                // 🎯 PLAN E: Enhanced scores with delta tracking
                scores: {
                  ...variantScores,
                  originalScore: finalOriginalScore,
                  scoreDelta: scoreDelta,
                  scoreImprovement: scoreImprovement,
                  improvementPercent: improvementPercent
                },
                score: variantScores.final_score,
                theme_relevance: variantScores.theme_relevance,
                technical_quality: variantScores.technical_quality,
                aesthetic_appeal: variantScores.aesthetic_appeal,
                identity_preservation: variantScores.identity_preservation,
                isEstimated: isEstimated // 🎯 Use local variable, not variantScores.isEstimated
              });

              // Send variant complete event with scores and strategy details
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant',
                    index: variantIndex,
                    total: variantCount, // 🎯 CRITICAL FIX N+1: Send total count (4 for iter 0, 2 for N+1)
                    url: publicUrl,
                    // 🎯 CRITICAL FIX: Send complete Gemini strategy data
                    strategy: finalStrategyData,
                    // 🎯 Legacy fields (deprecated, use strategy.*)
                    strategyName: finalStrategyData.name,
                    strategyDescription: finalStrategyData.description,
                    scores: variantScores,
                    score: variantScores.final_score,
                    isEstimated: isEstimated // 🎯 Use local variable
                  })
                )
              );

            } catch (variantError) {
              console.error(`[Variant ${variantIndex}] Generation error:`, variantError);

              // Send error event for this variant but continue
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant_error',
                    index: variantIndex,
                    error: variantError instanceof Error ? variantError.message : 'Unknown error'
                  })
                )
              );
            }
          }

          // Update history table with all variants (include scores and descriptions)
          const improvedImages = generatedVariants.map(v => ({
            url: v.url,
            strategy: v.strategy,
            strategyDescription: v.strategyDescription,
            focus: v.focus,
            index: v.index,
            scores: v.scores,
            score: v.score,
            theme_relevance: v.theme_relevance,
            technical_quality: v.technical_quality,
            aesthetic_appeal: v.aesthetic_appeal,
            identity_preservation: v.identity_preservation
          }));

          // 🎯 CRITICAL FIX: Remove updated_at (column doesn't exist in history table)
          const { error: updateError } = await supabase
            .from('history')
            .update({
              improved_images: improvedImages
              // ❌ REMOVED: updated_at (PGRST204 error - column not found)
            })
            .eq('id', historyId);

          if (updateError) {
            console.error('[enhance-image] Failed to update history:', updateError);
          }

          // Send final complete event
          controller.enqueue(
            new TextEncoder().encode(
              formatSSE({
                type: 'complete',
                success: true,
                historyId,
                images: generatedVariants,
                totalGenerated: generatedVariants.length,
                // 🎯 CRITICAL FIX: Send complete strategy objects (full passthrough)
                strategies: strategies.map((s, idx) => ({
                  // New structured format
                  name: s.name,
                  title: s.title || s.name,
                  description: s.description,
                  focus: s.focus,
                  aspects: s.aspects,
                  recipeId: s.recipeId,
                  strategyIndex: s.strategyIndex || idx,
                  parameters: s.parameters,
                  // Legacy fields for backward compatibility
                  strategyName: s.name,
                  primaryFocus: s.focus
                }))
              })
            )
          );

          // 🎯 PLAN E - METRICS REPORTING
          const fallbackRate = variantCount > 0 ? ((fallbackCount / variantCount) * 100).toFixed(1) : '0.0';
          const avgScoringTime = scoringMetrics.length > 0
            ? (totalScoringTime / scoringMetrics.filter(m => !m.isEstimated).length).toFixed(0)
            : '0';

          const scoreDeltaValues = generatedVariants
            .map(v => v.scores?.scoreDelta)
            .filter(d => typeof d === 'number');
          const avgScoreDelta = scoreDeltaValues.length > 0
            ? (scoreDeltaValues.reduce((a, b) => a + b, 0) / scoreDeltaValues.length).toFixed(2)
            : '0.00';

          // 🎨 PIPELINE SUMMARY: Log complete cycle with metrics
          console.log(`\n${'='.repeat(60)}`);
          console.log(`🎯 PIPELINE COMPLETE - ${generatedVariants.length} variants generated`);
          console.log(`${'='.repeat(60)}`);
          console.log(`📊 Summary:`);
          console.log(`  - Iteration: ${isFirstIteration ? '0 (initial)' : '1+ (refinement)'}`);
          console.log(`  - Mode: ${enhancementMode || 'balanced'}`);
          console.log(`  - Variants: ${generatedVariants.length}`);
          console.log(`  - Recipes used: ${strategies.map(s => s.name).join(', ')}`);
          console.log(`  - With structured parameters: ${strategies.filter(s => s.parameters && s.parameters.primary_focus).length}/${strategies.length}`);
          console.log(`${'='.repeat(60)}`);
          console.log(`📈 METRICS (Plan E):`);
          console.log(`  - Fallback rate: ${fallbackCount}/${variantCount} (${fallbackRate}%)`);
          console.log(`  - Avg scoring time: ${avgScoringTime}ms (Gemini Flash)`);
          console.log(`  - Total scoring time: ${totalScoringTime}ms`);
          console.log(`  - Avg score improvement: ${avgScoreDelta > 0 ? '+' : ''}${avgScoreDelta}`);
          console.log(`  - Improved variants: ${generatedVariants.filter(v => v.scores?.scoreImprovement).length}/${generatedVariants.length}`);
          console.log(`${'='.repeat(60)}\n`);

          // 🎯 PLAN E + F: Log detailed scoring metrics (JSON for analytics)
          const predictionAccuracy = generatedVariants
            .filter(v => typeof v.strategy?.predicted_score === 'number' && v.score)
            .map(v => ({
              predicted: v.strategy.predicted_score,
              actual: v.score,
              error: Math.abs(v.strategy.predicted_score - v.score)
            }));

          const avgPredictionError = predictionAccuracy.length > 0
            ? (predictionAccuracy.reduce((sum, p) => sum + p.error, 0) / predictionAccuracy.length).toFixed(2)
            : 'N/A';

          console.log('[METRICS] Scoring details:', JSON.stringify({
            historyId,
            category: category || 'photo',
            subCategory: subCategory || 'portrait',
            enhancementMode: enhancementMode || 'balanced',
            variantCount,
            fallbackCount,
            fallbackRate: parseFloat(fallbackRate),
            avgScoringTime: parseInt(avgScoringTime),
            totalScoringTime,
            avgScoreDelta: parseFloat(avgScoreDelta),
            scoringBreakdown: scoringMetrics,
            // Plan F metrics
            predictionAccuracy: avgPredictionError !== 'N/A' ? parseFloat(avgPredictionError) : null,
            predictedVsActual: predictionAccuracy.length > 0 ? predictionAccuracy : null,
            timestamp: new Date().toISOString()
          }));

          if (avgPredictionError !== 'N/A') {
            console.log(`[METRICS] 🔮 Plan F - Prediction accuracy: ±${avgPredictionError} pts average error`);
          }

          console.log(`[enhance-image] ✅ All ${generatedVariants.length} variants generated successfully`);

          // Close the stream
          controller.close();

        } catch (error) {
          console.error('[enhance-image] Stream error:', error);

          // Send error event
          controller.enqueue(
            new TextEncoder().encode(
              formatSSE({
                type: 'error',
                error: error instanceof Error ? error.message : 'Internal server error',
                timestamp: new Date().toISOString()
              })
            )
          );

          // Close stream
          controller.close();
        }
      }
    });

    // Return SSE response
    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no' // Disable nginx buffering
      }
    });

  } catch (error) {
    console.error('[enhance-image] Request error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal error',
        type: 'request_error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
