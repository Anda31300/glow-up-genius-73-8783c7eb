// ═══════════════════════════════════════════════════════════════════════════════
// 🏗️ v8.0.6 GREENFIELD ARCHITECTURE - SSE FIX + RATE LIMIT BYPASS
// ═══════════════════════════════════════════════════════════════════════════════
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import {
  callNanoBananaImageGeneration,
  callNanoBananaProGeneration,
  scoreImageWithGemini,
  callGeminiVisionForAnalysis
} from "../_shared/aiClient.ts";
import {
  buildFaithfulPrompt,
  buildCreativeEngine,
  getSignatureBlend,
  sanitizePromptForGeneration
} from "../_shared/promptGenerator.ts";
import { getModeIntensityConfig } from "../_shared/universalMatrix.ts";
import { sanitizeForLog } from "../_shared/securityGuards.ts";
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
    logo = logo.rotate(diagonalAngle);
    logo = logo.opacity(WATERMARK_CONFIG.opacity);

    const centerX = Math.round((mainImage.width - logo.width) / 2);
    const centerY = Math.round((mainImage.height - logo.height) / 2);

    mainImage.composite(logo, centerX, centerY);

    const watermarkedBytes = await mainImage.encode();
    return uint8ArrayToBase64DataUrl(watermarkedBytes, 'image/png');

  } catch (err) {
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

    console.log('[enhance-image] 🔍 Parameters:', {
      category, renderMode, intensityMode, bananaModel,
      hasImage: !!image,
      hasHistoryId: !!historyId,
      hasPrecomputed: !!precomputedStrategies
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
      } catch (err) {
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
          // ========================================
          // A. PREPARATION DONNEES
          // ========================================
          const framingType = subCategory ? subCategory.toLowerCase() : 'full-body';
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
              );
              recipes = geminiResult.recipes || [];
              geminiAnalysisData = geminiResult.analysisData;
              coherentPrompt = geminiResult.coherentPrompt || '';
              console.log('[enhance-image] ✅ Gemini analysis complete, recipes:', recipes.length);
            } catch (geminiErr) {
              console.error('[enhance-image] ❌ Gemini analysis failed:', geminiErr);
              sendEvent({ type: 'error', error: 'Gemini analysis failed: ' + geminiErr.message });
              controller.close();
              return;
            }
          }

          // ========================================
          // C. GENERATION VARIANTES (BOUCLE)
          // ========================================
          const iterations = Math.min(recipes.length || 4, 4);
          console.log(`[enhance-image] 🔄 Starting ${iterations} variant generations`);

          for (let i = 0; i < iterations; i++) {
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
            // v9.2.5: GEMINI SANITIZATION FOR FAITHFUL MODE (NUCLEAR)
            // Gemini sometimes injects creative verbs ("Transform", "Change")
            // which breaks the FAITHFUL promise of preservation-only
            // =========================================================
            if (renderMode === 'faithful') {
              const beforeSanitize = recipeCoherentPrompt;
              const isBackgroundFocus = subCategory?.toLowerCase().includes('background') || false;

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
              // ═══════════════════════════════════════════════════════════════
              recipeCoherentPrompt = recipeCoherentPrompt.replace(
                /\b(Transform|Change|Alter|Modify|Replace|Improve|Upgrade|Modernize|Add|Create|Insert|Revamp|Reimagine|Redesign|Relocate|Transport|Move)\b/gi,
                "Preserve"
              );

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
              // ═══════════════════════════════════════════════════════════════
              if (!isBackgroundFocus) {
                recipeCoherentPrompt = recipeCoherentPrompt.replace(
                  /\b(background|setting|location|scene|backdrop|environment|scenery|place)\b[^.]*(?=\.|$)/gi,
                  ""
                );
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

              if (beforeSanitize !== recipeCoherentPrompt) {
                console.log(`[Variant ${i}] 🧼 v9.2.5: FAITHFUL SANITIZER (NUCLEAR) - Removed ${beforeSanitize.length - recipeCoherentPrompt.length} chars of Gemini hallucinations`);
              }
            }

            // =========================================================
            // BUILD PROMPT (Faithful or Creative)
            // =========================================================
            let variantPrompt = "";
            let signatureBlend: any = null; // v8.0.7: Declared outside for SSE access

            if (renderMode === 'faithful') {
              signatureBlend = getSignatureBlend(i, geminiAnalysisData, derivative, intensityMode);

              variantPrompt = buildFaithfulPrompt({
                variantIndex: i,
                signatureBlend,
                coherentPrompt: recipeCoherentPrompt,
                recipeContext: recipeDescription,
                intensity: intensityMode,
                skinTone: geminiAnalysisData?.detected_skin_tone,
                category,
                subCategory,   // v8.0.19: For SCENE_LOCK - focus area
                framingType    // v8.0.19: For SCENE_LOCK - only Full Image gets lock
              });

              console.log(`[Variant ${i}] 🛡️ FAITHFUL prompt built (${variantPrompt.length} chars)`);
            } else {
              const engine = buildCreativeEngine({
                variantIndex: i,
                intensity: intensityMode,
                derivative,
                category,
                framing: framingType,
                lightingConditions: geminiAnalysisData?.lighting_conditions,
                skinTone: geminiAnalysisData?.detected_skin_tone,
                recipeContext: recipeDescription,
                coherentPrompt: recipeCoherentPrompt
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
            // APPEL REPLICATE (Nano Banana)
            // =========================================================
            let generatedImageUrl: string;
            const modeConfig = getModeIntensityConfig(renderMode, intensityMode);

            try {
              console.log(`[Variant ${i}] 🍌 Calling ${bananaModel}...`);

              if (bananaModel === 'banana-pro') {
                generatedImageUrl = await callNanoBananaProGeneration(variantPrompt, image, {
                  mode: intensityMode,
                  strength: modeConfig.strength
                });
              } else {
                generatedImageUrl = await callNanoBananaImageGeneration(variantPrompt, image, {
                  mode: intensityMode,
                  strength: modeConfig.strength
                });
              }

              console.log(`[Variant ${i}] ✅ Generation SUCCESS`);
            } catch (genErr) {
              console.error(`[Variant ${i}] ❌ Generation FAILED:`, genErr);
              sendEvent({ type: 'variant_error', variantIndex: i, error: genErr.message || 'Generation failed' });
              continue;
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
            // SCORING
            // =========================================================
            let scores = { final_score: 7.0, identity_preservation: 8.0, technical_quality: 7.0, aesthetic_appeal: 7.0, theme_relevance: 7.0 };

            try {
              const rawScores = await scoreImageWithGemini(
                generatedImageUrl, // Use original for scoring
                category,
                subCategory || 'portrait',
                recipeDescription
              );
              scores = rawScores;
              console.log(`[Variant ${i}] 📊 Score: ${scores.final_score.toFixed(1)}`);
            } catch (scoreErr) {
              console.warn(`[Variant ${i}] ⚠️ Scoring failed, using defaults`);
            }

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
          }

          // ========================================
          // H. FIN DU STREAM
          // ========================================
          sendEvent({
            type: 'complete',
            message: 'All variants generated',
            totalVariants: iterations,
            renderMode,
            intensityMode,
            watermarkApplied: shouldApplyWatermark
          });

          console.log('[enhance-image] ✅ All variants complete, closing stream');
          controller.close();

        } catch (err) {
          console.error("[enhance-image] Stream Error:", err);
          sendEvent({ type: 'error', error: err.message || 'Stream error' });
          controller.close();
        }
      }
    });

    return new Response(stream, { headers: streamHeaders });

  } catch (error) {
    console.error("[enhance-image] ❌ FATAL ERROR:", error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
