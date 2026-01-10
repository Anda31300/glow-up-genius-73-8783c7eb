// ═══════════════════════════════════════════════════════════════════════════════
// 🏗️ v8.0.6 GREENFIELD ARCHITECTURE - SSE FIX + RATE LIMIT BYPASS
// ═══════════════════════════════════════════════════════════════════════════════
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import {
  callNanoBananaImageGeneration,
  callFlux2MaxGeneration,
  scoreImageWithGemini,
  callGeminiVisionForAnalysis,
  detectAspectRatio,  // 🎯 v9.6.3: For SCENE EXTENSION comparison
  detectImageDimensions,  // 🎨 v12.2: For Master Canvas dimension calculations
  prepareMasterCanvas  // 🎨 v12.2: Master Canvas pre-processing for outpainting
} from "../_shared/aiClient.ts";
import {
  buildFaithfulPrompt,
  buildCreativeEngine,
  getSignatureBlend,
  sanitizePromptForGeneration
} from "../_shared/promptGenerator.ts";
import { getModelStrength } from "../_shared/universalMatrix.ts";
import { sanitizeForLog } from "../_shared/securityGuards.ts";
// 🔧 v10.15 FIX: Restore getFramingConstraint for proper subCategory → framingType translation
import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";
import { Image, decode } from "https://deno.land/x/imagescript@1.2.15/mod.ts";

// ========================================
// 🎨 WATERMARK CONFIGURATION
// ========================================
const WATERMARK_LOGO_URL = Deno.env.get('WATERMARK_LOGO_URL') || "https://edokwhbnurvgirjtzmyf.supabase.co/storage/v1/object/public/assets/logo-watermark.png";

const WATERMARK_CONFIG = {
  opacity: 0.20,
  diagonalCoverage: 0.85,
  rotation: -35
};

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
// 🚀 MAIN HANDLER - SSE STREAMING v8.0.6
// ========================================
serve(async (req) => {
  console.log("[enhance-image] 🚀 v8.0.6 SSE FIX - Request received:", new Date().toISOString());

  // 1. CORS Headers (from helper)
  const corsHeaders = getCorsHeaders(req);

  // 2. GESTION CORS (Preflight)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();

    // Support both old and new parameter names
    const image = body.image || body.imageBase64;
    const category = body.category || 'Selfie/Portrait';
    const subCategory = body.subCategory;
    const intensityMode = body.mode || body.enhancementMode || 'balanced';
    const userLanguage = body.userLanguage || body.language || 'fr';
    const derivatives = body.derivatives || [];
    const bananaModel = body.bananaModel || 'banana';
    const renderMode = body.renderMode || 'faithful';
    const historyId = body.historyId;
    const precomputedStrategies = body.precomputedStrategies;
    const analysisData = body.analysisData;
    // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
    // 🎨 v12.2: Made mutable - can be cleared after Master Canvas processes them
    let removalPoints = body.removalPoints || [];
    const targetAspectRatio = body.targetAspectRatio || 'original';

    // 🎯 v10.0 SINGLE SHOT: Targeting parameters for intelligent single-variant generation
    const targetFactor = body.targetFactor || null; // 'theme' | 'technical' | 'aesthetic' | 'preservation'
    const shouldReinforceIdentity = body.shouldReinforceIdentity || false; // Trigger Identity Pass
    const originalImageUrl = body.originalImageUrl || null; // Original image URL for Identity Pass reference
    const originalImageBase64 = body.originalImageBase64 || null; // 🔐 v12.9.4: Original image base64 for Identity Pass

    // 🔬 QUANTUM SCORING v2.0: Atomic Refinement Loop parameters
    const isRefinement = body.isRefinement || false;
    const refinementGoal = body.refinementGoal || null; // 16 atomic goals: fix_osteological, fix_feature_fidelity, etc.
    const refinementDiagnosis = body.refinementDiagnosis || '';
    const granularDiagnostic = body.granularDiagnostic || null;

    // 🎯 v9.6.3 FIX: Detect original ratio for SCENE EXTENSION comparison
    const detectedOriginalRatio = image ? detectAspectRatio(image) : '1:1';
    console.log('[enhance-image] 📐 User requested Ratio:', targetAspectRatio);
    console.log('[enhance-image] 📐 Original detected Ratio:', detectedOriginalRatio);

    // 🎨 v12.1 MASTER CANVAS: Modifiable working variables
    // These will be swapped if Master Canvas preprocessing is applied
    let workingImage = image;
    let effectiveOriginalRatio = detectedOriginalRatio;

    console.log('[enhance-image] 🔍 Parameters:', {
      category, renderMode, intensityMode, bananaModel,
      hasImage: !!image,
      hasHistoryId: !!historyId,
      hasPrecomputed: !!precomputedStrategies,
      removalPointsCount: removalPoints.length,
      targetAspectRatio
    });

    // Validation
    if (!image) {
      return new Response(
        JSON.stringify({ error: 'Missing required field: image or imageBase64' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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
    // 🚫 RATE LIMIT BYPASS (TEMPORAIRE)
    // ========================================
    // TODO: Réactiver après debug
    // const rateLimitResult = await checkRateLimit(supabase, userId);
    // if (!rateLimitResult.allowed) {
    //   console.warn('[Rate Limit] ⚠️ Would block but BYPASSED for debug');
    // }
    console.log('[Rate Limit] 🔓 BYPASSED (debug mode)');

    // 🚨 DEBUG TRACE v12.7.2 - OUTSIDE STREAM
    console.log(`🚨🚨🚨 DEBUG TRACE v12.7.2 🚨🚨🚨`);
    console.log(`🚨 targetAspectRatio (from body): "${targetAspectRatio}"`);
    console.log(`🚨 detectedOriginalRatio: "${detectedOriginalRatio}"`);
    console.log(`🚨 renderMode: "${renderMode}"`);
    console.log(`🚨 Will need ratio change: ${targetAspectRatio !== 'original' && targetAspectRatio !== detectedOriginalRatio}`);

    // ========================================
    // 🎨 WATERMARK: Detect Premium Status
    // ========================================
    let shouldApplyWatermark = true; // Default to watermark
    const authHeader = req.headers.get('authorization');

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const { data: { user } } = await supabase.auth.getUser(token);

        if (user) {
          // 🎨 v8.0.12: FIX - Read subscription from profiles, role from user_roles
          // profiles.role column was migrated to user_roles table
          const { data: profile } = await supabase
            .from('profiles')
            .select('subscription_status')
            .eq('id', user.id)
            .single();

          // 🔑 Read admin role from user_roles table (same pattern as useCredits.tsx)
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .eq('role', 'admin')
            .maybeSingle();

          const isAdmin = !!roleData;
          const subscriptionStatus = (profile?.subscription_status || 'freemium').toLowerCase().trim();

          // 🎨 v8.0.12: ADMIN role OR PAID subscriptions = NO watermark
          // DB ENUM subscription: 'freemium', 'basic', 'standard', 'pro', 'ultra', 'inactive'
          const PAID_SUBSCRIPTIONS = ['basic', 'standard', 'pro', 'ultra'];
          const isPaidSubscription = PAID_SUBSCRIPTIONS.includes(subscriptionStatus);

          // Admin bypass OR paid subscription = no watermark
          shouldApplyWatermark = !(isAdmin || isPaidSubscription);

          console.log(`[Watermark] 📊 isAdmin: ${isAdmin}, subscription: "${subscriptionStatus}", isPaid: ${isPaidSubscription}, watermark: ${shouldApplyWatermark}`);
        }
      } catch (err: unknown) {
        console.warn('[Watermark] ⚠️ Premium check failed, applying watermark');
      }
    }

    // 4. INITIALISATION DU STREAM
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        // Helper pour envoyer des messages SSE (format standard)
        const sendEvent = (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };

        try {
          // 🚨 DEBUG TRACE v12.7.2 - INSIDE STREAM
          console.log(`🚨🚨🚨 STREAM STARTED - INSIDE TRY BLOCK 🚨🚨🚨`);

          // ========================================
          // A. PREPARATION DONNEES
          // ========================================
          // 🔧 v10.15 FIX: Restore proper subCategory → framingType translation
          // BEFORE (broken): framingType = subCategory.toLowerCase() → "corps entier" ❌
          // AFTER (fixed): framingType = getFramingConstraint(subCategory).type → "full-body" ✅
          const earlyFramingConstraint = subCategory ? getFramingConstraint(subCategory) : null;
          const framingType = earlyFramingConstraint?.type || 'full-body';
          console.log(`[Framing Fix v10.15] subCategory: "${subCategory}" → translated framingType: "${framingType}"`);
          const derivative = derivatives && derivatives.length > 0 ? derivatives[0] : '';

          // ========================================
          // B. ANALYSE GEMINI (si pas de precomputed)
          // ========================================
          let recipes: any[] = [];
          let geminiAnalysisData = analysisData;
          let coherentPrompt = '';

          if (precomputedStrategies && precomputedStrategies.length > 0) {
            // Use precomputed strategies
            recipes = precomputedStrategies;
            coherentPrompt = precomputedStrategies[0]?.coherentPrompt || '';
            console.log('[enhance-image] 📋 Using precomputed strategies:', recipes.length);
          } else {
            // Call Gemini for analysis
            sendEvent({ type: 'status', message: 'Analysing image...' });
            console.log('[enhance-image] 🔬 Calling Gemini for analysis...');

            try {
              const geminiResult = await callGeminiVisionForAnalysis(
                image, category, subCategory, intensityMode, userLanguage, derivatives
              ) as { recipes?: any[]; analysisData?: any; coherentPrompt?: string };  // Type assertion for Gemini response
              recipes = geminiResult.recipes || [];
              geminiAnalysisData = geminiResult.analysisData;
              coherentPrompt = geminiResult.coherentPrompt || '';
              console.log('[enhance-image] ✅ Gemini analysis complete, recipes:', recipes.length);
            } catch (geminiErr: unknown) {
              const errMsg = geminiErr instanceof Error ? geminiErr.message : 'Unknown error';
              console.error('[enhance-image] ❌ Gemini analysis failed:', geminiErr);
              sendEvent({ type: 'error', error: 'Gemini analysis failed: ' + errMsg });
              controller.close();
              return;
            }
          }

          // ========================================
          // C. GENERATION VARIANTES (BOUCLE)
          // 🎯 v10.0 SINGLE SHOT: Generate only 1 targeted variant
          // ========================================
          // In Single Shot mode, we generate only 1 variant targeted at the weakest score factor
          const singleShotMode = targetFactor !== null;
          const iterations = singleShotMode ? 1 : Math.min(recipes.length || 4, 4);
          console.log(`[enhance-image] 🔄 Starting ${iterations} variant generations${singleShotMode ? ` (SINGLE SHOT targeting: ${targetFactor})` : ''}`);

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
          console.log(`🚨🚨🚨 ENTERING MASTER CANVAS ZONE 🚨🚨🚨`);
          console.log(`🚨 targetAspectRatio received: "${targetAspectRatio}"`);
          console.log(`🚨 renderMode: "${renderMode}"`);
          console.log(`🚨 effectiveOriginalRatio: "${effectiveOriginalRatio}"`);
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
          console.log(`[MasterCanvas] 📏 Source dimensions: ${sourceWidth}x${sourceHeight}`);

          // Calculate target dimensions using OPTION B (max dimension as base)
          const maxSourceDimension = Math.max(sourceWidth, sourceHeight);
          const targetRatioNumeric = parseRatioToNumeric(targetAspectRatio);
          let targetWidth = sourceWidth;
          let targetHeight = sourceHeight;

          if (targetAspectRatio !== 'original' && targetRatioNumeric > 0) {
            if (targetRatioNumeric >= 1) {
              // Landscape or square: width is larger
              targetWidth = maxSourceDimension;
              targetHeight = Math.round(maxSourceDimension / targetRatioNumeric);
            } else {
              // Portrait: height is larger
              targetHeight = maxSourceDimension;
              targetWidth = Math.round(maxSourceDimension * targetRatioNumeric);
            }
            console.log(`[MasterCanvas] 📐 Target dimensions: ${targetWidth}x${targetHeight} (ratio: ${targetAspectRatio})`);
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
          const userRequestedRatioChange = targetAspectRatio !== 'original';
          let needsAspectRatioChange = userRequestedRatioChange && dimensionsDiffer;

          // v12.9.10: LOGIQUE CORRIGÉE - Activation si dimensions différentes
          const requiresMasterCanvas = needsAspectRatioChange;

          // 🔍 LOGS DE DÉBUGAGE HURLEURS
          console.log(`🔍 ═══════════════════════════════════════════════════════════`);
          console.log(`🔍 MASTER CANVAS CHECK v12.9.10 (DIMENSION-BASED):`);
          console.log(`🔍   - isFaithfulMode: ${isFaithfulMode}`);
          console.log(`🔍   - isCreativeMode: ${isCreativeMode}`);
          console.log(`🔍   - targetAspectRatio: ${targetAspectRatio}`);
          console.log(`🔍   - effectiveOriginalRatio: ${effectiveOriginalRatio}`);
          console.log(`🔍   - userRequestedRatioChange: ${userRequestedRatioChange}`);
          console.log(`🔍   - sourceSize: ${sourceWidth}x${sourceHeight}`);
          console.log(`🔍   - targetSize: ${targetWidth}x${targetHeight}`);
          console.log(`🔍   - dimensionsDiffer: ${dimensionsDiffer}`);
          console.log(`🔍   - needsAspectRatioChange: ${needsAspectRatioChange}`);
          console.log(`🔍   👉 DECISION: ${requiresMasterCanvas ? '✅ MASTER CANVAS ACTIVATED' : '❌ MASTER CANVAS SKIPPED'}`);
          console.log(`🔍 ═══════════════════════════════════════════════════════════`);

          if (requiresMasterCanvas) {
            console.log(`[MasterCanvas] 🎨 ═══════════════════════════════════════════════════════`);
            console.log(`[MasterCanvas] 🔄 MASTER CANVAS ACTIVÉ: Outpainting ${renderMode.toUpperCase()} détecté`);
            console.log(`[MasterCanvas] 📐 Extension: ${sourceWidth}x${sourceHeight} → ${targetWidth}x${targetHeight}`);
            console.log(`[MasterCanvas] 🧹 Magic Eraser points: ${removalPoints.length}`);
            console.log(`[MasterCanvas] 💰 Coût: 1 unité Nano (géométrie + eraser si présent)`);
            console.log(`[MasterCanvas] 🎨 ═══════════════════════════════════════════════════════`);

            sendEvent({ type: 'status', message: 'Preparing Master Canvas (outpainting + eraser)...' });

            try {
              // APPEL DU PRE-PROCESSING (Coût: 1 Unité Nano)
              // v12.5 SMART MASTER CANVAS: Blurred Fill + Dynamic Instructions
              // On passe category + detectedFraming pour instructions contextuelles
              const masterCanvasResult = await prepareMasterCanvas(
                workingImage,
                targetWidth,
                targetHeight,
                removalPoints,  // Points eraser (ou tableau vide)
                renderMode,     // v12.4.1: LOI 3 - Creative mode = NO overlay
                geminiAnalysisData?.detected_framing || 'MEDIUM_SHOT',  // v12.5: Intelligence anatomique
                category  // v12.5: ALL CATEGORIES - Instructions dynamiques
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

                sendEvent({ type: 'status', message: 'Master Canvas ready. Starting variant generation...' });
              } else {
                console.warn(`[MasterCanvas] ⚠️ Master Canvas generation failed - falling back to normal flow`);
                console.warn(`[MasterCanvas] ⚠️ Variants will use original image with CANVAS EXTENSION blocks`);
              }
            } catch (masterCanvasError) {
              console.error(`[MasterCanvas] ❌ Master Canvas error:`, masterCanvasError instanceof Error ? masterCanvasError.message : 'Unknown');
              console.warn(`[MasterCanvas] ⚠️ Falling back to normal flow with CANVAS EXTENSION`);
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

          // 💓 HEARTBEAT: Keep SSE alive during long async operations
          let heartbeatCount = 0;
          const heartbeatInterval = setInterval(() => {
            heartbeatCount++;
            sendEvent({ type: 'heartbeat', count: heartbeatCount, timestamp: Date.now() });
            console.log(`[Heartbeat] 💓 #${heartbeatCount} - Keeping SSE alive...`);
          }, 5000); // Every 5 seconds

          // 🚀 PARALLEL GENERATION: Create all variant promises
          const variantPromises = Array.from({ length: iterations }).map(async (_, i) => {
            console.log(`\n[Variant ${i}] ========== STARTING ==========`);

            // Send progress event
            sendEvent({ type: 'progress', message: `Generating variant ${i + 1}/${iterations}...`, variant: i });

            const currentRecipe = recipes[i] || {};
            const rawRecipeDescription = currentRecipe.description || currentRecipe.rationale || '';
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
            // ═══════════════════════════════════════════════════════════════
            // In Creative mode, FLUX already adds detail. If Gemini says "Sharpen",
            // it creates noise/grain → "bumpy skin" effect.
            // Kill technical sharpening jargon that pollutes the creative render.
            // ═══════════════════════════════════════════════════════════════
            if (renderMode === 'creative') {
              const beforeSharpFilter = recipeCoherentPrompt;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(/\b(deconvolution|sharpening|unsharp\s*mask|laplacian|high-pass|high\s*pass|grain|sharpen)\b/gi, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              if (beforeSharpFilter !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🧼 v9.8 ANTI-SHARPENING: Removed technical sharpening terms from Gemini analysis`);
              }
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
            if (renderMode === 'faithful') {
              const CREATIVE_LEAK_REGEX = /\b(CREATIVE\s+INTENSE|CREATIVE\s+BALANCED|CREATIVE\s+SUBTLE|MANDATORY\s+for\s+.*?Creative|Add\s+elegant\s+visible\s+makeup|Add\s+manicure\s+with\s+color|bold\s+artistic\s+full-face\s+makeup|cosplay-level)\b[^.]*\.?/gi;
              recipeCoherentPrompt = recipeCoherentPrompt
                .replace(CREATIVE_LEAK_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              recipeDescription = recipeDescription
                .replace(CREATIVE_LEAK_REGEX, '')
                .replace(/\s{2,}/g, ' ')
                .trim();

              console.log(`[Variant ${i}] 🔒 FAITHFUL MODE: Creative-specific instructions stripped from coherentPrompt`);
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
            // BUILD PROMPT (Faithful or Creative)
            // =========================================================
            let variantPrompt = "";
            let signatureBlend: any = null; // v8.0.7: Declared outside for SSE access

            if (renderMode === 'faithful') {
              // 🛡️ v10.3: Pass category for anatomical safety (human vs object terminology)
              signatureBlend = getSignatureBlend(i, geminiAnalysisData, derivative, intensityMode, removalPoints, category);

              variantPrompt = buildFaithfulPrompt({
                variantIndex: i,
                signatureBlend,
                coherentPrompt: recipeCoherentPrompt,
                recipeContext: recipeDescription,
                intensity: intensityMode,
                skinTone: geminiAnalysisData?.detected_skin_tone,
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
                isBlurrySource: geminiAnalysisData?.technical_diagnosis?.sharpness === 'soft' ||
                                geminiAnalysisData?.technical_diagnosis?.sharpness === 'motion_blur' ||
                                geminiAnalysisData?.technical_diagnosis?.sharpness === 'out_of_focus'
              });

              console.log(`[Variant ${i}] 🛡️ FAITHFUL prompt built (${variantPrompt.length} chars)`);
            } else {
              const engine = buildCreativeEngine({
                variantIndex: i,
                intensity: intensityMode,
                derivative,
                category,
                framingType: framingType,
                lightingConditions: geminiAnalysisData?.lighting_conditions,
                skinTone: geminiAnalysisData?.detected_skin_tone,
                recipeContext: recipeDescription,
                coherentPrompt: recipeCoherentPrompt,
                // v9.6.14: CREATIVE ERASER - Pass removal points for generative fill
                removalPoints: removalPoints
              });

              variantPrompt = engine.fullDirective;
              console.log(`[Variant ${i}] 🎨 CREATIVE prompt built (${variantPrompt.length} chars)`);
            }

            // =========================================================
            // SSE: VARIANT_START EVENT (Pre-announce to Frontend)
            // =========================================================
            // v8.0.7: Send metadata BEFORE generation so UI can show loading state
            // v8.0.16: Use actual strategy name from Gemini instead of hardcoded motor names
            const variantMeta = (renderMode === 'faithful' && signatureBlend)
              ? {
                  name: signatureBlend.title,
                  description: signatureBlend.subtitle,
                  philosophy: (signatureBlend.philosophy || '').split('\n')[0] // First line only
                }
              : {
                  // Use Gemini strategy name, fallback to motor name if missing
                  name: currentRecipe.name || currentRecipe.label || `Creative ${intensityMode.charAt(0).toUpperCase() + intensityMode.slice(1)}`,
                  description: recipeDescription || (intensityMode === 'intense' ? 'Maximum Transformation'
                             : intensityMode === 'balanced' ? 'Professional Enhancement'
                             : 'Minimal Enhancement'),
                  philosophy: `${derivative || 'default'} context`
                };

            sendEvent({
              type: 'variant_start',
              index: i,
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

            // Sanitize
            variantPrompt = sanitizePromptForGeneration(variantPrompt, renderMode);

            if (variantPrompt.includes('[object Object]') || variantPrompt.includes('undefined')) {
              console.warn(`[Variant ${i}] ⚠️ Cleaning corrupted prompt`);
              variantPrompt = variantPrompt.replace(/\[object Object\]/g, '').replace(/undefined/g, '');
            }

            // =========================================================
            // APPEL REPLICATE (Nano Banana / FLUX 2 MAX)
            // =========================================================
            let generatedImageUrl: string;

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
            // 🔬 QUANTUM SCORING v2.0: REFINEMENT STRENGTH OVERRIDE
            // =========================================================
            // When isRefinement=true, we override the strength based on the refinementGoal
            // This ensures surgical precision for corrective passes
            if (isRefinement && refinementGoal) {
              let refinementIntensity: 'subtle' | 'balanced' | 'intense' = 'subtle';

              // ═══════════════════════════════════════════════════════════════
              // 🔬 QUANTUM SCORING v2.0 - 16 Atomic Goals Intensity Mapping
              // ═══════════════════════════════════════════════════════════════

              // IDENTITY GOALS (Priority 1-4): SUBTLE - Surgical precision required
              if (['fix_osteological', 'fix_feature_fidelity', 'fix_skin_texture', 'fix_skin_tone'].includes(refinementGoal)) {
                refinementIntensity = 'subtle';
                console.log(`[Variant ${i}] 🔬 IDENTITY FIX: Goal "${refinementGoal}" → SUBTLE (surgical biometric precision)`);
              }
              // THEME GOALS (Priority 5-8): BALANCED - Contextual adjustments
              else if (['fix_lighting_match', 'fix_background_logic', 'fix_outfit_coherence', 'fix_mood_alignment'].includes(refinementGoal)) {
                refinementIntensity = 'balanced';
                console.log(`[Variant ${i}] 🔬 THEME FIX: Goal "${refinementGoal}" → BALANCED (contextual coherence)`);
              }
              // AESTHETICS GOALS (Priority 9-12): BALANCED - Visual adjustments
              else if (['fix_color_harmony', 'fix_depth_bokeh', 'fix_composition', 'fix_visual_pop'].includes(refinementGoal)) {
                refinementIntensity = 'balanced';
                console.log(`[Variant ${i}] 🔬 AESTHETICS FIX: Goal "${refinementGoal}" → BALANCED (visual enhancement)`);
              }
              // TECHNICAL GOALS (Priority 13-16): Mixed - depends on type
              else if (refinementGoal === 'fix_sharpness') {
                refinementIntensity = 'intense'; // Sharpness needs aggressive action
                console.log(`[Variant ${i}] 🔬 TECHNICAL FIX: Goal "${refinementGoal}" → INTENSE (aggressive deconvolution)`);
              }
              else if (['fix_denoise', 'fix_exposure', 'fix_resolution'].includes(refinementGoal)) {
                refinementIntensity = 'balanced';
                console.log(`[Variant ${i}] 🔬 TECHNICAL FIX: Goal "${refinementGoal}" → BALANCED (signal quality)`);
              }
              // META GOALS: SUBTLE for general polish
              else if (refinementGoal === 'general_polish') {
                refinementIntensity = 'subtle';
                console.log(`[Variant ${i}] 🔬 META FIX: Goal "${refinementGoal}" → SUBTLE (light touch-up)`);
              }
              else {
                // Fallback for any unmapped goals
                refinementIntensity = 'subtle';
                console.log(`[Variant ${i}] 🔬 FALLBACK: Goal "${refinementGoal}" → SUBTLE (safe default)`);
              }

              // Override strength using model-aware matrix with refinement intensity
              // This ensures Flux gets ~0.30 for subtle (safe) and Nano gets ~0.45 (active)
              modelAwareStrength = getModelStrength(
                bananaModel as 'banana' | 'banana-pro',
                'faithful', // Refinement ALWAYS uses faithful mode
                refinementIntensity
              );

              console.log(`[Variant ${i}] 🔬 REFINEMENT STRENGTH: ${modelAwareStrength.toFixed(2)} (goal: ${refinementGoal}, model: ${bananaModel})`);
            }

            // =========================================================
            // 🔬 BLUR BOOST v5.8.0 - Automatic Quality Restoration
            // =========================================================
            // If image is blurry, give AI more latitude to reconstruct details
            const BLUR_BOOST_AMOUNT = 0.12;
            const BLUR_BOOST_MAX_CAP = 0.70;

            const sharpnessValue = geminiAnalysisData?.technical_diagnosis?.sharpness || 'sharp';
            const isBlurry = sharpnessValue === 'soft' ||
                             sharpnessValue === 'motion_blur' ||
                             sharpnessValue === 'out_of_focus';

            let finalStrength = modelAwareStrength;
            if (isBlurry) {
              finalStrength = Math.min(BLUR_BOOST_MAX_CAP, modelAwareStrength + BLUR_BOOST_AMOUNT);
              console.log(`[Variant ${i}] 🔬 BLUR BOOST ACTIVATED: sharpness="${sharpnessValue}" → strength ${modelAwareStrength} → ${finalStrength} (+${BLUR_BOOST_AMOUNT})`);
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
            const GROUP_MIN_STRENGTH = 0.65; // v9.6.9 BALANCED: Was 0.75 (too aggressive, caused hallucinations)
            const isGroupCategory = category.toLowerCase().includes('couple') || category.toLowerCase().includes('group');

            if (isGroupCategory && renderMode === 'faithful' && finalStrength < GROUP_MIN_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = GROUP_MIN_STRENGTH;
              console.log(`[Variant ${i}] 👥 GROUP STRENGTH BOOST v9.6.8 AGGRESSIVE: Couple/Group Faithful → strength ${previousStrength.toFixed(2)} → ${finalStrength.toFixed(2)} (AGGRESSIVE min ${GROUP_MIN_STRENGTH} for multi-face reconstruction)`);
            }

            // =========================================================
            // 🎥 OUTPAINTING STRENGTH BOOST v10.8 - Generative Fill Power
            // =========================================================
            // Outpainting requires creative power to generate NEW pixels.
            // If strength is too low, AI creates blurred/mirrored borders instead of real content.
            // Solution: Boost to minimum 0.80 when outpainting is active.
            // Subject protection is handled by CENTER_LOCK in the prompt.
            const OUTPAINTING_MIN_STRENGTH = 0.80;
            const needsOutpainting = targetAspectRatio !== 'original' && targetAspectRatio !== effectiveOriginalRatio;  // 🎨 v12.1: Use effective ratio

            if (needsOutpainting && finalStrength < OUTPAINTING_MIN_STRENGTH) {
              const previousStrength = finalStrength;
              finalStrength = OUTPAINTING_MIN_STRENGTH;
              console.log(`[Variant ${i}] 🎥 OUTPAINTING BOOST ACTIVATED: strength ${previousStrength.toFixed(2)} → ${finalStrength.toFixed(2)} (min ${OUTPAINTING_MIN_STRENGTH} required for generative fill)`);
            } else if (needsOutpainting) {
              console.log(`[Variant ${i}] 🎥 OUTPAINTING: strength ${finalStrength.toFixed(2)} already sufficient (min ${OUTPAINTING_MIN_STRENGTH})`);
            }

            try {
              // v9.10.2: Nano Banana (standard) / FLUX 2 MAX (premium)
              if (bananaModel === 'banana-pro') {
                // FLUX 2 MAX - Premium model via Replicate
                console.log(`[Variant ${i}] 🌲🌲 Calling FLUX 2 MAX...`);
                const fluxResult = await callFlux2MaxGeneration(variantPrompt, workingImage, {  // 🎨 v12.1: Use workingImage (may be Master Canvas)
                  mode: intensityMode,
                  strength: finalStrength,  // 🎯 v9.10.2: Model-aware strength
                  aspectRatio: targetAspectRatio,
                  renderMode  // 🛡️ v10.2: Pass renderMode to bypass optimizer for Faithful
                });
                generatedImageUrl = fluxResult || '';  // Handle null case
              } else {
                // Nano Banana - Standard model via Replicate
                console.log(`[Variant ${i}] 🍌 Calling NANO BANANA...`);
                const nanoResult = await callNanoBananaImageGeneration(variantPrompt, workingImage, {  // 🎨 v12.1: Use workingImage (may be Master Canvas)
                  mode: intensityMode,
                  strength: finalStrength,  // 🔬 BLUR BOOST: Uses boosted strength if image is blurry
                  aspectRatio: targetAspectRatio,  // 🎯 v9.6.3: User ratio > Auto-detection
                  renderMode  // 🛡️ v10.2: Pass renderMode to bypass optimizer for Faithful
                });
                generatedImageUrl = nanoResult || '';  // Handle null case
              }

              if (!generatedImageUrl) {
                throw new Error('No image URL returned from generation');
              }

              console.log(`[Variant ${i}] ✅ Generation SUCCESS`);
            } catch (genErr: unknown) {
              const errMsg = genErr instanceof Error ? genErr.message : 'Generation failed';
              console.error(`[Variant ${i}] ❌ Generation FAILED:`, genErr);
              sendEvent({ type: 'variant_error', variantIndex: i, error: errMsg });
              return; // 🚀 v9.6.15: Return instead of continue (inside map)
            }

            // =========================================================
            // WATERMARK (Freemium users only)
            // =========================================================
            let finalImageUrl = generatedImageUrl;

            if (shouldApplyWatermark) {
              try {
                finalImageUrl = await applyLogoWatermark(generatedImageUrl);
                console.log(`[Variant ${i}] 🎨 Watermark applied`);
              } catch (wmErr) {
                console.warn(`[Variant ${i}] ⚠️ Watermark failed, using original`);
              }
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
            const variantFallbackOffset = i * 0.1; // Each variant gets slightly different fallback
            let scores = {
              final_score: 7.0 + variantFallbackOffset,
              identity_preservation: 8.0 - variantFallbackOffset,
              technical_quality: 7.0 + variantFallbackOffset * 0.5,
              aesthetic_appeal: 7.0 + variantFallbackOffset * 0.3,
              theme_relevance: 7.0 + variantFallbackOffset * 0.2,
              isEstimated: true // Flag to indicate fallback scores
            };

            try {
              // 🎯 v10.0 FIX: Score the GENERATED variant image (not original)
              const rawScores = await scoreImageWithGemini(
                generatedImageUrl, // This IS the generated variant image URL
                category,
                subCategory || 'portrait',
                recipeDescription
              );
              scores = { ...rawScores, isEstimated: false };
              console.log(`[Variant ${i}] 📊 Score: ${scores.final_score.toFixed(1)} (AI-scored)`);
            } catch (scoreErr) {
              console.warn(`[Variant ${i}] ⚠️ Scoring failed, using variant-specific fallback: ${scores.final_score.toFixed(1)}`);
            }

            // =========================================================
            // 🎯 v10.0 IDENTITY PASS: Double-pass for identity preservation
            // =========================================================
            // SCENARIO B: If preservation was targeted OR critically low, run Identity Pass
            let finalUrl = publicUrl;
            let identityPassApplied = false;

            // 🔐 v12.9.4: Identity Pass triggered by:
            // 1. Original singleShotMode with URL reference
            // 2. NEW: Refinement mode with base64 reference for identity restoration
            const hasOriginalReference = originalImageUrl || originalImageBase64;
            const shouldRunIdentityPass = (singleShotMode && shouldReinforceIdentity && hasOriginalReference) ||
                                          (isRefinement && shouldReinforceIdentity && hasOriginalReference);

            if (shouldRunIdentityPass) {
              console.log(`[Variant ${i}] 🔐 IDENTITY PASS: Reinforcing facial features from original...`);
              console.log(`[Variant ${i}] 🔐 Source: ${originalImageUrl ? 'URL' : 'Base64'}, Mode: ${isRefinement ? 'REFINEMENT' : 'SINGLE_SHOT'}`);
              sendEvent({
                type: 'identity_pass_start',
                variantIndex: i,
                message: 'Renforcement de l\'identité en cours...'
              });

              try {
                // 🔐 v12.9.4: Build identity restoration prompt - SPECIFIC to refinementGoal
                let identityPrompt: string;

                if (isRefinement && refinementGoal) {
                  // Prompt spécifique selon le sous-critère d'identité détecté
                  switch (refinementGoal) {
                    case 'fix_osteological':
                      identityPrompt = `OSTEOLOGICAL RESTORATION from reference image.
                        HIGHEST PRIORITY: Restore EXACT skull geometry from reference.
                        - JAW: Match original mandible angle and width precisely
                        - CHEEKBONES: Preserve zygomatic arch position exactly
                        - FOREHEAD: Maintain frontal bone contour
                        - CHIN: Lock mentum shape - no elongation, no rounding
                        - Do NOT baby-face. Do NOT round. Do NOT soften bone structure.
                        PHYSICS: Bone does NOT morph. Bone is RIGID.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is SURGICAL BONE RESTORATION.`;
                      break;

                    case 'fix_feature_fidelity':
                      identityPrompt = `FACIAL FEATURE RESTORATION from reference image.
                        HIGHEST PRIORITY: Restore EXACT facial proportions from reference.
                        - EYES: Match exact interpupillary distance, eye shape, lid position
                        - NOSE: Match original bridge width, nostril shape, tip angle
                        - MOUTH: Preserve lip shape, cupid's bow, commissure position
                        - EARS: If visible, match ear shape and position exactly
                        GOLDEN RATIO CHECK: All facial ratios must match source exactly.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is SURGICAL PROPORTION RESTORATION.`;
                      break;

                    case 'fix_skin_texture':
                      identityPrompt = `SKIN TEXTURE RESTORATION from reference image.
                        HIGHEST PRIORITY: Restore NATURAL skin texture from reference.
                        - RESTORE natural pore structure visible at normal viewing distance
                        - RE-INJECT micro-texture: fine lines, natural imperfections
                        - ANTI-SMOOTHING: Zero blur on skin areas
                        - Preserve freckles, moles, beauty marks from reference
                        - Maintain ethnic skin characteristics exactly
                        NO PLASTIC SKIN. Real skin has pores, fine hairs, natural sebum.
                        Keep all technical improvements (lighting, color) from enhanced image.
                        This is SURGICAL TEXTURE RESTORATION.`;
                      break;

                    case 'fix_skin_tone':
                      identityPrompt = `SKIN TONE RESTORATION from reference image.
                        HIGHEST PRIORITY: Restore EXACT melanin and undertone from reference.
                        - MATCH original skin undertone precisely (warm/cool/neutral)
                        - REMOVE any unnatural color cast (green, magenta, orange)
                        - PRESERVE ethnic skin characteristics exactly
                        - Restore natural skin color variation (cheeks, nose, forehead differ)
                        - WHITE BALANCE: Ensure accurate flesh tones
                        No artificial uniformity - skin has natural color zones.
                        Keep all technical improvements (lighting, sharpness) from enhanced image.
                        This is SURGICAL MELANIN RESTORATION.`;
                      break;

                    default:
                      // Fallback générique pour autres goals d'identité
                      identityPrompt = `BIOMETRIC RESTORATION from reference image.
                        CRITICAL PRIORITY: EXACT match of bone structure - zygomatic arch, mandible angle, frontal bone.
                        EXACT match of feature proportions - interpupillary distance, nose bridge width, lip shape.
                        EXACT match of skin characteristics - texture, tone, melanin.
                        Keep all technical improvements (lighting, color, sharpness) from enhanced image.
                        LOCK: Eye color, skin tone, facial bone structure, hair color, ear shape.
                        This is SURGICAL RESTORATION - recover the EXACT identity.`;
                  }
                } else {
                  // Mode non-refinement (singleShotMode)
                  identityPrompt = `Restore facial features precisely from reference image.
                    CRITICAL: Match exact eye shape, nose structure, lip shape, jawline, and facial proportions from reference.
                    Keep the improved lighting, color grading, and technical quality from the enhanced image.
                    LOCK: Eye color, skin tone, facial bone structure, hair color.
                    This is RESTORATION, not generation - reveal the true identity.`;
                }

                // 🔐 v12.9.4: Determine reference image source
                const referenceImageForIdentity = originalImageUrl
                  ? originalImageUrl
                  : (originalImageBase64 ? `data:image/jpeg;base64,${originalImageBase64}` : null);

                if (!referenceImageForIdentity) {
                  console.warn(`[Variant ${i}] ⚠️ No reference image available for Identity Pass`);
                  throw new Error('No reference image for identity pass');
                }

                // Call img2img with LOW strength to only affect facial features
                // 🔐 v12.9.4: Lower strength for refinement (more surgical)
                const identityStrength = isRefinement ? 0.22 : 0.28;
                const identityResultUrl = await callNanoBananaImageGeneration(
                  identityPrompt,
                  generatedImageUrl, // Input: the enhanced variant
                  {
                    strength: identityStrength,
                    aspectRatio: targetAspectRatio !== 'original' ? targetAspectRatio : effectiveOriginalRatio,
                    renderMode: 'faithful' // Always faithful for identity pass
                  }
                );

                if (identityResultUrl) {
                  console.log(`[Variant ${i}] 🔐 IDENTITY PASS SUCCESS`);

                  // Upload Identity Pass result
                  const identityFileName = `identity_pass_${historyId || 'unknown'}_${i}_${Date.now()}.png`;
                  const identityFilePath = `enhanced/${identityFileName}`;

                  // Convert to buffer and upload
                  const identityBase64Clean = identityResultUrl.replace(/^data:image\/\w+;base64,/, '');
                  const identityBytes = Uint8Array.from(atob(identityBase64Clean), c => c.charCodeAt(0));

                  const { error: identityUploadError } = await supabase.storage
                    .from('images')
                    .upload(identityFilePath, identityBytes, {
                      contentType: 'image/png',
                      upsert: true
                    });

                  if (!identityUploadError) {
                    const { data: identityPublicUrl } = supabase.storage
                      .from('images')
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
                        console.log(`[Variant ${i}] 🔐 Identity Pass improved preservation: ${scores.identity_preservation.toFixed(1)}`);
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
            // 🐾 v12.9.12: SUBJECT PRESERVATION PASS (Non-Portrait Categories)
            // =========================================================
            // Similar to Identity Pass but for pets, food, products, fashion, etc.
            // Runs when Master Canvas was used and category is NOT portrait
            // Seals edge boundaries by restoring subject features from original
            // =========================================================
            const isPortraitCategory = category.toLowerCase().includes('selfie') ||
                                       category.toLowerCase().includes('portrait') ||
                                       category.toLowerCase().includes('headshot');

            // Only run if: NOT portrait (has Identity Pass), Master Canvas was used, faithful mode, has reference
            const shouldRunSubjectPreservation = !isPortraitCategory &&
                                                  requiresMasterCanvas &&
                                                  renderMode === 'faithful' &&
                                                  (originalImageUrl || workingImage);

            if (shouldRunSubjectPreservation && !identityPassApplied) {
              console.log(`[Variant ${i}] 🐾 SUBJECT PRESERVATION PASS: Sealing edges for ${category}...`);

              try {
                // Build category-specific preservation prompt
                let preservationPrompt: string;
                const catLower = category.toLowerCase();

                if (catLower.includes('pet') || catLower.includes('animal') || catLower.includes('dog') || catLower.includes('cat')) {
                  preservationPrompt = `ANIMAL FEATURE RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT fur texture and pattern from reference.
                    - FUR: Match original fur direction, texture, color pattern precisely
                    - EYES: Restore exact eye color, pupil shape, and eye shine from reference
                    - MARKINGS: Preserve breed-specific markings, spots, stripes exactly
                    - EDGES: Seal any visible boundary between subject and background
                    - WHISKERS: If visible, restore exact whisker position and count
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is SURGICAL RESTORATION - recover the EXACT animal appearance.
                    CRITICAL: Remove any visible seam or cut line around the animal.`;
                }
                else if (catLower.includes('food') || catLower.includes('beverage') || catLower.includes('dish')) {
                  preservationPrompt = `FOOD/DISH RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT food appearance from reference.
                    - COLORS: Match original food colors precisely (sauce, ingredients)
                    - TEXTURE: Restore food textures (crispy, smooth, glistening)
                    - GARNISH: Preserve garnish placement and appearance exactly
                    - PLATING: Match original plate arrangement precisely
                    - EDGES: Seal any visible boundary between dish and background
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT dish presentation.`;
                }
                else if (catLower.includes('product') || catLower.includes('packshot') || catLower.includes('ecommerce')) {
                  preservationPrompt = `PRODUCT RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT product appearance from reference.
                    - LABELS: Preserve all text legibility and label positioning
                    - SHAPE: Match product geometry and proportions exactly
                    - REFLECTIONS: Restore original reflection patterns and angles
                    - MATERIALS: Match surface textures (matte, glossy, metallic)
                    - EDGES: Seal any visible boundary between product and background
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT product appearance.`;
                }
                else if (catLower.includes('fashion') || catLower.includes('outfit') || catLower.includes('clothing')) {
                  preservationPrompt = `FASHION/OUTFIT RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT garment appearance from reference.
                    - FABRIC: Match original fabric texture and weave pattern
                    - COLORS: Restore exact color hues and gradients
                    - DETAILS: Preserve stitching, buttons, zippers, patterns exactly
                    - DRAPING: Match original fabric draping and folds
                    - EDGES: Seal any visible boundary between clothing and background
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT outfit appearance.`;
                }
                else if (catLower.includes('couple') || catLower.includes('group') || catLower.includes('family')) {
                  preservationPrompt = `GROUP RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT appearance of all people from reference.
                    - FACES: Match all facial features precisely for each person
                    - POSITIONS: Preserve relative distances between people exactly
                    - CLOTHING: Restore all outfit details and colors
                    - EDGES: Seal any visible boundary between group and background
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT group appearance.`;
                }
                else if (catLower.includes('architect') || catLower.includes('interior') || catLower.includes('building') || catLower.includes('room')) {
                  preservationPrompt = `ARCHITECTURE RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT architectural features from reference.
                    - LINES: Match all straight lines and angles precisely
                    - PERSPECTIVE: Preserve vanishing points and depth accurately
                    - MATERIALS: Restore surface textures (wood, stone, glass) exactly
                    - WINDOWS: Match reflections and transparency precisely
                    - EDGES: Seal any visible boundary between structure and extended areas
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT architectural appearance.`;
                }
                else {
                  // Generic fallback
                  preservationPrompt = `SUBJECT RESTORATION from reference image.
                    HIGHEST PRIORITY: Restore EXACT subject appearance from reference.
                    - Match all visual characteristics precisely from original
                    - Preserve colors, textures, and details exactly
                    - EDGES: Seal any visible boundary between subject and background
                    Keep all technical improvements (lighting, color) from enhanced image.
                    This is RESTORATION - recover the EXACT subject appearance.`;
                }

                // v12.9.12 FIX: No reference needed - use generatedImageUrl directly (like Identity Pass)
                // The prompt guides the AI to restore features and seal edges
                const preservationStrength = 0.18;

                console.log(`[Variant ${i}] 🐾 Running preservation with strength ${preservationStrength}...`);
                console.log(`[Variant ${i}] 🐾 Input image: ${generatedImageUrl ? 'OK' : 'MISSING'}`);

                const preservedResultUrl = await callNanoBananaImageGeneration(
                  preservationPrompt,
                  generatedImageUrl, // Input: the enhanced variant (same as Identity Pass)
                  {
                    strength: preservationStrength,
                    aspectRatio: targetAspectRatio !== 'original' ? targetAspectRatio : effectiveOriginalRatio,
                    renderMode: 'faithful'
                  }
                );

                if (preservedResultUrl) {
                  console.log(`[Variant ${i}] 🐾 SUBJECT PRESERVATION SUCCESS`);

                  // Upload preserved result
                  const preservedFileName = `preserved_${historyId || 'unknown'}_${i}_${Date.now()}.png`;
                  const preservedFilePath = `enhanced/${preservedFileName}`;

                  const preservedBase64Clean = preservedResultUrl.replace(/^data:image\/\w+;base64,/, '');
                  const preservedBytes = Uint8Array.from(atob(preservedBase64Clean), c => c.charCodeAt(0));

                  const { error: preservedUploadError } = await supabase.storage
                    .from('images')
                    .upload(preservedFilePath, preservedBytes, {
                      contentType: 'image/png',
                      upsert: true
                    });

                  if (!preservedUploadError) {
                    const { data: preservedPublicUrl } = supabase.storage
                      .from('images')
                      .getPublicUrl(preservedFilePath);

                    finalUrl = preservedPublicUrl.publicUrl;
                    console.log(`[Variant ${i}] 🐾 Subject edges sealed successfully`);
                  } else {
                    console.error(`[Variant ${i}] 🐾 Upload error:`, preservedUploadError.message);
                  }
                } else {
                  console.warn(`[Variant ${i}] 🐾 NANO returned null for preservation pass`);
                }
              } catch (preserveErr: unknown) {
                const errMsg = preserveErr instanceof Error ? preserveErr.message : 'Unknown error';
                console.warn(`[Variant ${i}] ⚠️ SUBJECT PRESERVATION FAILED - Using previous result (fail-safe):`, errMsg);
              }
            }

            // Update publicUrl to the final result (original, identity-passed, or preserved)
            publicUrl = finalUrl;

            // =========================================================
            // ENVOI RESULTAT AU FRONTEND
            // =========================================================
            // 🎯 v8.0.12: Include Gemini strategy data for frontend display
            sendEvent({
              type: 'variant',
              variantIndex: i,
              url: publicUrl,
              prompt: sanitizeForLog(variantPrompt.substring(0, 500)),
              scores: scores,
              settings: {
                mode: renderMode,
                intensity: intensityMode,
                derivative,
                signatureBlend: renderMode === 'faithful' ? `V${i + 1}` : undefined
              },
              // 🎯 GEMINI STRATEGY DATA - For VariantCarousel/StrategyDetailView display
              strategy: {
                name: currentRecipe.name || currentRecipe.label || `Variante ${i + 1}`,
                description: recipeDescription,
                coherentPrompt: recipeCoherentPrompt.substring(0, 300), // Limit for SSE
                aspects: currentRecipe.technical_focus || currentRecipe.parameters?.technical_focus || []
              }
            });

            console.log(`[Variant ${i}] 📡 SSE EVENT SENT`);
            console.log(`[Variant ${i}] ========== COMPLETE ==========\n`);
          }); // End of map callback

          // =========================================================
          // 🚀 v9.6.15: AWAIT ALL VARIANTS IN PARALLEL
          // =========================================================
          console.log(`[enhance-image] 🚀 Awaiting ${iterations} variants in PARALLEL...`);
          const results = await Promise.allSettled(variantPromises);

          // 💓 Stop heartbeat - parallel execution complete
          clearInterval(heartbeatInterval);
          console.log(`[enhance-image] 💓 Heartbeat stopped after ${heartbeatCount} pulses`);

          // Log results summary
          const fulfilled = results.filter(r => r.status === 'fulfilled').length;
          const rejected = results.filter(r => r.status === 'rejected').length;
          console.log(`[enhance-image] 📊 Parallel Results: ${fulfilled} success, ${rejected} failed`);

          // ========================================
          // H. FIN DU STREAM
          // ========================================
          sendEvent({
            type: 'complete',
            message: 'All variants generated',
            totalVariants: iterations,
            successfulVariants: fulfilled,
            failedVariants: rejected,
            renderMode,
            intensityMode,
            watermarkApplied: shouldApplyWatermark
          });

          console.log('[enhance-image] ✅ All variants complete, closing stream');
          controller.close();

        } catch (err: unknown) {
          console.error("[enhance-image] Stream Error:", err);
          const errMsg = err instanceof Error ? err.message : 'Stream error';
          sendEvent({ type: 'error', error: errMsg });
          controller.close();
        }
      }
    });

    return new Response(stream, { headers: streamHeaders });

  } catch (error: unknown) {
    console.error("[enhance-image] ❌ FATAL ERROR:", error);
    const errMsg = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errMsg }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
