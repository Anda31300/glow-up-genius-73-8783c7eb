// ═══════════════════════════════════════════════════════════════════════════════
// 🏗️ v8.0.5 GREENFIELD ARCHITECTURE - SSE STREAMING RESTORED
// ═══════════════════════════════════════════════════════════════════════════════
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callNanoBananaImageGeneration, callNanoBananaProGeneration, scoreImageWithGemini } from "../_shared/aiClient.ts";
import {
  buildFaithfulPrompt,
  buildCreativeEngine,
  getSignatureBlend,
  sanitizePromptForGeneration
} from "../_shared/promptGenerator.ts";
import { getModeIntensityConfig } from "../_shared/universalMatrix.ts";
import { checkRateLimit, createRateLimitResponse, sanitizeForLog } from "../_shared/securityGuards.ts";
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
// 📡 SSE HELPER FUNCTIONS
// ========================================
function formatSSE(event: string, data: any): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

// ========================================
// 🚀 MAIN HANDLER - SSE STREAMING
// ========================================
serve(async (req) => {
  console.log("[enhance-image] 🚀 v8.0.5 SSE STREAMING - Request received:", new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      historyId,
      imageBase64,
      category = 'Selfie/Portrait',
      subCategory,
      derivatives = [],
      enhancementMode = 'balanced',
      renderMode = 'faithful',
      precomputedStrategies,
      analysisData,
      bananaModel = 'banana'
    } = body;

    console.log('[enhance-image] 🔍 Parameters:', {
      category, renderMode, enhancementMode, bananaModel,
      strategiesCount: precomputedStrategies?.length || 0
    });

    // Validation
    if (!historyId || !imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: historyId, imageBase64' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // ========================================
    // 🔐 SECURITY: Authentication & Rate Limiting
    // ========================================
    const authHeader = req.headers.get('authorization');
    let userId: string | null = null;
    let shouldApplyWatermark = true;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);

      if (!authError && user) {
        userId = user.id;

        // Rate Limit Check
        const rateLimitResult = await checkRateLimit(supabase, userId);
        if (!rateLimitResult.allowed) {
          console.log(`[enhance-image] 🚫 Rate limit exceeded for user ${userId}`);
          return createRateLimitResponse(rateLimitResult, corsHeaders);
        }

        // Premium Detection
        try {
          const { data: adminRole } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', userId)
            .eq('role', 'admin')
            .maybeSingle();

          if (adminRole) {
            shouldApplyWatermark = false;
          } else {
            const { data: profile } = await supabase
              .from('profiles')
              .select('subscription_status, is_premium')
              .eq('id', userId)
              .single();

            if (profile) {
              const subscriptionStatus = (profile.subscription_status || 'freemium').toLowerCase();
              const isExempt = profile.is_premium === true || subscriptionStatus !== 'freemium';
              shouldApplyWatermark = !isExempt;
            }
          }
        } catch (err) {
          console.warn('[Watermark] ⚠️ Premium check failed');
        }
      }
    }

    // ========================================
    // 📡 SSE STREAMING RESPONSE
    // ========================================
    const strategies = precomputedStrategies || [];
    const derivative = derivatives.length > 0 ? derivatives[0] : '';
    const framingType = (subCategory || 'full-body').toLowerCase();
    const iterations = Math.min(strategies.length || 4, 4);

    // Create SSE ReadableStream
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        // Send initial connection event
        controller.enqueue(encoder.encode(formatSSE('connected', {
          message: 'SSE connection established',
          totalVariants: iterations,
          renderMode,
          enhancementMode
        })));

        // ========================================
        // 🔄 VARIANT GENERATION LOOP
        // ========================================
        for (let i = 0; i < iterations; i++) {
          console.log(`\n[Variant ${i}] ========== STARTING ==========`);

          const currentStrategy = strategies[i] || {};
          const recipeContext = currentStrategy.description || currentStrategy.rationale || '';
          const coherentPrompt = currentStrategy.coherentPrompt || '';

          let variantPrompt = "";

          // =========================================================
          // 🛡️ FAITHFUL MODE - buildFaithfulPrompt
          // =========================================================
          if (renderMode === 'faithful') {
            const signatureBlend = getSignatureBlend(i, analysisData, derivative, enhancementMode);

            variantPrompt = buildFaithfulPrompt({
              variantIndex: i,
              signatureBlend,
              coherentPrompt,
              recipeContext,
              intensity: enhancementMode,
              skinTone: analysisData?.detected_skin_tone,
              category,
              framingType
            });
          }
          // =========================================================
          // 🎨 CREATIVE MODE - buildCreativeEngine
          // =========================================================
          else {
            const creativeEngine = buildCreativeEngine({
              variantIndex: i,
              intensity: enhancementMode,
              derivative,
              category,
              framing: framingType,
              lightingConditions: analysisData?.lighting_conditions,
              skinTone: analysisData?.detected_skin_tone,
              recipeContext,
              coherentPrompt
            });

            variantPrompt = creativeEngine.fullDirective;
          }

          // =========================================================
          // 🧹 SANITIZATION
          // =========================================================
          variantPrompt = sanitizePromptForGeneration(variantPrompt, renderMode);

          if (variantPrompt.includes('[object Object]') || variantPrompt.includes('undefined')) {
            variantPrompt = variantPrompt.replace(/\[object Object\]/g, '').replace(/undefined/g, '');
          }

          // =========================================================
          // 💓 HEARTBEAT MECHANISM
          // =========================================================
          let heartbeatCount = 0;
          const heartbeatInterval = setInterval(() => {
            heartbeatCount++;
            controller.enqueue(encoder.encode(formatSSE('heartbeat', {
              variant: i,
              count: heartbeatCount,
              message: `Generating variant ${i + 1}...`
            })));
            console.log(`[Variant ${i}] 💓 Heartbeat ${heartbeatCount}`);
          }, 5000); // Every 5 seconds

          // =========================================================
          // 🍌 IMAGE GENERATION
          // =========================================================
          let generatedImageUrl: string;
          const modeConfig = getModeIntensityConfig(renderMode, enhancementMode);

          try {
            if (bananaModel === 'banana-pro') {
              generatedImageUrl = await callNanoBananaProGeneration(variantPrompt, imageBase64, {
                mode: enhancementMode,
                strength: modeConfig.strength
              });
            } else {
              generatedImageUrl = await callNanoBananaImageGeneration(variantPrompt, imageBase64, {
                mode: enhancementMode,
                strength: modeConfig.strength
              });
            }

            console.log(`[Variant ${i}] ✅ Generation SUCCESS`);
          } catch (genErr) {
            console.error(`[Variant ${i}] ❌ Generation FAILED:`, genErr);
            clearInterval(heartbeatInterval);

            // Send error event for this variant
            controller.enqueue(encoder.encode(formatSSE('variant_error', {
              variantIndex: i,
              error: genErr.message || 'Generation failed'
            })));

            continue;
          }

          // Stop heartbeat
          clearInterval(heartbeatInterval);
          console.log(`[Variant ${i}] 💓 Heartbeat stopped after ${heartbeatCount} beats`);

          // =========================================================
          // 🎨 WATERMARK (Freemium users only)
          // =========================================================
          let finalImageUrl = generatedImageUrl;

          if (shouldApplyWatermark) {
            try {
              finalImageUrl = await applyLogoWatermark(generatedImageUrl);
              console.log(`[Variant ${i}] 🎨 Watermark applied`);
            } catch (wmErr) {
              console.warn(`[Variant ${i}] ⚠️ Watermark failed`);
            }
          }

          // =========================================================
          // 📤 UPLOAD TO STORAGE
          // =========================================================
          let publicUrl = finalImageUrl;

          try {
            const base64Data = finalImageUrl.split(',')[1];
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
            }
          } catch (uploadErr) {
            console.warn(`[Variant ${i}] ⚠️ Upload failed`);
          }

          // =========================================================
          // 📊 SCORING
          // =========================================================
          let scores = { final_score: 7.0, identity_preservation: 8.0, technical_quality: 7.0, aesthetic_appeal: 7.0, theme_relevance: 7.0 };

          try {
            const rawScores = await scoreImageWithGemini(
              generatedImageUrl,
              category,
              subCategory || 'portrait',
              recipeContext
            );
            scores = rawScores;
          } catch (scoreErr) {
            console.warn(`[Variant ${i}] ⚠️ Scoring failed`);
          }

          // =========================================================
          // 📡 SEND VARIANT EVENT
          // =========================================================
          const variantData = {
            variantIndex: i,
            url: publicUrl,
            prompt: sanitizeForLog(variantPrompt.substring(0, 500)),
            scores,
            settings: {
              mode: renderMode,
              intensity: enhancementMode,
              derivative,
              signatureBlend: renderMode === 'faithful' ? `V${i + 1}` : undefined
            }
          };

          controller.enqueue(encoder.encode(formatSSE('variant', variantData)));
          console.log(`[Variant ${i}] 📡 SSE EVENT SENT - Score: ${scores.final_score.toFixed(1)}`);
          console.log(`[Variant ${i}] ========== COMPLETE ==========\n`);
        }

        // ========================================
        // 📡 SEND COMPLETION EVENT
        // ========================================
        controller.enqueue(encoder.encode(formatSSE('complete', {
          message: 'All variants generated',
          totalVariants: iterations,
          renderMode,
          enhancementMode,
          watermarkApplied: shouldApplyWatermark
        })));

        console.log('[enhance-image] ✅ All variants complete, closing stream');
        controller.close();
      }
    });

    // ========================================
    // 📤 SSE RESPONSE
    // ========================================
    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });

  } catch (error) {
    console.error("[enhance-image] ❌ FATAL ERROR:", error);
    return new Response(
      JSON.stringify({ error: error.message || 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
