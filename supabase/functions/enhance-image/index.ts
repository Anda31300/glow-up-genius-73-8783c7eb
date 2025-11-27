// 🔧 OPERATIONAL LOG - Enhanced with intelligent fallback 2025-01-09 16:00 UTC
// Personal Gemini API → Lovable AI Gateway fallback for image generation
// 🔄 DEPLOY TIMESTAMP: 1763914367 - CRITICAL FIX: Auth header forwarding to prepare-variant-strategies
// ⚡ PERFORMANCE: Static imports for CPU optimization
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";
import { getIntensityParameters, getIntensityMode } from "../_shared/intensityMatrix.ts";
import { ContextualWeights } from "../_shared/contextualWeights.ts";
import { getRenderIntensityWeights, getIntensityModeFromEnhancement, RenderMode } from "../_shared/renderIntensityMatrix.ts";
import { generateTargetedImprovementPrompts, generateReinforcementPrompts } from "../_shared/targetedReanalysis.ts";
import { deductCreditsAtomic } from "../_shared/creditManager.ts";
import { validateIterationCount, validateEnhancementMode, validateScoringMode } from "../_shared/inputValidation.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callGeminiImageGeneration } from "../_shared/googleAIClient.ts";

// Type declaration for EdgeRuntime
declare const EdgeRuntime: {
  waitUntil(promise: Promise<any>): void;
};

// CORS headers are now handled dynamically via getCorsHeaders()

// ✅ Named constants for maintainability
const MAX_ITERATIONS = 2; // 0-indexed: allows iterations 0, 1, 2 (total of 3)
const CREDITS_PER_ENHANCEMENT = 10;
const MAX_IMAGE_SIZE_MB = 15;

// Helper function to generate single image with controlled retry logic (NO RECURSION)
async function generateSingleImageWithPrompt(
  imageBase64: string,
  historyId: string,
  enhancementMode: string,
  model: string,
  attemptNumber: number,
  prompt: string,
  maxRetries: number,
  isRetry: boolean,
  startTime: number,
  variantIndex?: number,
  seed?: number,
  recipeId?: string
): Promise<{ imageUrl: string; model: string; name: string; seed?: number; recipeId?: string } | null> {
  let retriesLeft = maxRetries;

  for (let attemptIndex = 0; attemptIndex <= retriesLeft; attemptIndex++) {
    try {
      const isRetryAttempt = attemptIndex > 0;
      console.log(`[Attempt ${attemptNumber}${isRetryAttempt ? ` RETRY ${attemptIndex}/${retriesLeft}` : ''}] Calling Google Gemini (${model})...`);

      // Ensure imageBase64 is a complete Data URL
      const imageDataUrl = imageBase64.startsWith('data:')
        ? imageBase64
        : `data:image/jpeg;base64,${imageBase64}`;

      console.log(`[Attempt ${attemptNumber}] Image format: ${imageDataUrl.substring(0, 50)}...`);

      console.log(`[Attempt ${attemptNumber}] 🚀 Initiating image generation (Google Gemini API)`);
      const operationId = `${historyId}_${attemptNumber}_${Date.now()}`;
      console.log(`[Attempt ${attemptNumber}] Operation ID: ${operationId}`);

      const generatedImageUrl = await callGeminiImageGeneration(prompt, imageDataUrl, {
        mode: enhancementMode as 'subtle' | 'balanced' | 'intense'
      });

      if (!generatedImageUrl) {
        console.error(`[Attempt ${attemptNumber}] ❌ No image in response (operation: ${operationId})`);

        if (attemptIndex >= retriesLeft) {
          return null;
        }

        console.log(`[Attempt ${attemptNumber}] Waiting before retry...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      }

      console.log(`[Attempt ${attemptNumber}] ✅ Image generated successfully (operation: ${operationId})`);

      return {
        imageUrl: generatedImageUrl,
        model: 'replicate_sdxl',
        name: `variant_${attemptNumber}_${Date.now()}.png`,
        seed,
        ...(recipeId && { recipeId })
      };

    } catch (error: any) {
      console.error(`[Attempt ${attemptNumber}] Generation error:`, error);

      if (error.message?.includes('RATE_LIMIT_EXCEEDED') || error.message?.includes('429')) {
        console.error(`[Attempt ${attemptNumber}] ❌ RATE LIMIT EXCEEDED - Applying exponential backoff`);

        if (attemptIndex >= retriesLeft) {
          console.error(`[Attempt ${attemptNumber}] ❌ Maximum retries reached for rate limit. Giving up.`);
          return null;
        }

        const backoffMs = Math.min(2000 * Math.pow(2, attemptIndex), 10000);
        console.log(`[Attempt ${attemptNumber}] Waiting ${backoffMs}ms before retry due to rate limit...`);
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        continue;
      }

      if (attemptIndex >= retriesLeft) {
        console.error(`[Attempt ${attemptNumber}] ❌ Maximum retries reached. Giving up.`);
        return null;
      }

      console.log(`[Attempt ${attemptNumber}] Retrying (${retriesLeft - attemptIndex} attempts left)...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  return null;
}

serve(async (req) => {
  console.log("DEPLOYMENT_FORCE_V4 - COMPLETE 202 IMPLEMENTATION: " + new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      imageBase64,
      category,
      subCategory,
      advice,
      explanation,
      lastScores,
      dynamicPrompt,
      isFirstIteration,
      selectedModel,
      historyId,
      language,
      enhancementMode,
      scoringMode,
      derivatives,
      adaptiveGoals,
      isBreakthroughMode,
      precomputedStrategies,
      iterationCount,
      isOneShotMode,
      asyncMode = true,
      highChangeBase,
      isConservativeMode,
      intensityCorrection,
      preservationCorrection,
      microRecalibrationPulse
    } = body;

    // ✅ MINIMAL VALIDATION ONLY (must be fast <50ms)
    if (!historyId) {
      return new Response(
        JSON.stringify({ error: 'Missing historyId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ========================================
    // 🚀 RETURN 202 IMMEDIATELY - All processing in background
    // ========================================
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    console.log('[enhance-image] ⚡ Returning 202 immediately to avoid CPU timeout');

    // Start background task IMMEDIATELY
    const backgroundTask = (async () => {
      console.log('[Background] 📦 Starting full processing for historyId:', historyId);
      const supabase = createClient(supabaseUrl, supabaseKey);

      try {
        // STEP 1: Authentication (in background, not counted in main CPU time)
        const token = authHeader?.replace('Bearer ', '');
        const { data: { user }, error: userError } = await supabase.auth.getUser(token);

        if (userError || !user) {
          console.error('[Background] Auth failed:', userError);
          await supabase.from('history').update({ processing_status: 'failed' }).eq('id', historyId);
          return;
        }

        console.log('[Background] User authenticated:', user.id);
        const userJWT = authHeader;

        // STEP 2: Profile and credits (in background)
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (!profile) {
          console.error('[Background] No profile found');
          await supabase.from('history').update({ processing_status: 'failed' }).eq('id', historyId);
          return;
        }

        const { data: isAdminData } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
        const isAdmin = isAdminData === true;

        // STEP 3: Deduct credits (in background)
        if (!isAdmin) {
          const creditsNeeded = CREDITS_PER_ENHANCEMENT;
          const operationId = `enhance_${historyId}_${Date.now()}`;

          const creditResult = await deductCreditsAtomic(supabase, user.id, creditsNeeded, operationId);

          if (!creditResult.success) {
            console.error('[Background] Insufficient credits');
            await supabase.from('history').update({ processing_status: 'failed' }).eq('id', historyId);
            return;
          }

          console.log('[Background] ✅ Credits deducted:', creditResult.newBalance);
        }

        // STEP 4: Fetch history data (in background)
        const { data: historyData } = await supabase
          .from('history')
          .select('advice_combinations, category, sub_category, score_original, selected_recipe')
          .eq('id', historyId)
          .maybeSingle();

        let adviceCombinations = historyData?.advice_combinations || [
          { aspect: 'professional_background', label: 'Fond Pro' },
          { aspect: 'studio_lighting', label: 'Éclairage' },
          { aspect: 'color_enhancement', label: 'Couleurs' },
          { aspect: 'detail_sharpness', label: 'Netteté' }
        ];

        const storedCategory = historyData?.category || category;
        const storedSubCategory = historyData?.sub_category || subCategory;
        const scoreOriginal = historyData?.score_original;
        const selectedRecipe = historyData?.selected_recipe;

        // STEP 5: Generate contextual data (in background)
        const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
        if (!GOOGLE_API_KEY) {
          throw new Error('GOOGLE_API_KEY not configured');
        }

        const renderMode: RenderMode = scoringMode === 'creative' ? 'creative' : 'faithful';
        const intensityMode = getIntensityModeFromEnhancement(enhancementMode);

        const contextWeights = getRenderIntensityWeights({
          category: storedCategory,
          subCategory: storedSubCategory,
          derivative: derivatives?.[0],
          renderMode: renderMode as RenderMode,
          intensityMode
        });

        const normalizeAdvice = (input: unknown): string => {
          if (typeof input === 'string') return input;
          if (Array.isArray(input)) return input.filter(Boolean).join('. ');
          if (input && typeof input === 'object') {
            try {
              const obj = input as Record<string, unknown>;
              if (typeof obj.text === 'string') return obj.text;
              if (Array.isArray(obj.points)) {
                return (obj.points as unknown[]).filter((p): p is string => typeof p === 'string').join('. ');
              }
              const strings = Object.values(obj).filter((v): v is string => typeof v === 'string');
              if (strings.length) return strings.join('. ');
            } catch (_) {}
          }
          return '';
        };

        const rawAdviceText = normalizeAdvice(advice) || 'Améliorer la qualité visuelle de manière équilibrée';
        const fullPrompt = generateContextualPrompt({
          category: storedCategory,
          subCategory: storedSubCategory,
          derivatives: derivatives?.[0] ? [derivatives[0]] : [],
          enhancementMode: enhancementMode || 'balanced',
          validatedImprovements: explanation || undefined,
          advice: rawAdviceText,
          language: language || 'fr'
        });

        console.log('[Background] Contextual data prepared');

        // STEP 6: Generate strategies if first iteration
        let variantPrompts: string[] = [];
        let generatedStrategies: any[] = [];

        if (isFirstIteration) {
          if (precomputedStrategies && Array.isArray(precomputedStrategies) && precomputedStrategies.length === 4) {
            console.log('[Background] ✅ Using PRECOMPUTED strategies from frontend (4 recipes)');

            variantPrompts = precomputedStrategies.map((strategy: any) => {
              if (typeof strategy === 'string') return strategy;
              if (typeof strategy === 'object' && strategy.coherentPrompt) return strategy.coherentPrompt;
              if (typeof strategy === 'object' && strategy.prompt) return strategy.prompt;
              return JSON.stringify(strategy);
            });

            generatedStrategies = precomputedStrategies.map((strategy: any, idx: number) => ({
              strategyIndex: idx,
              strategyName: (typeof strategy === 'object' && strategy.strategyName)
                ? strategy.strategyName
                : adviceCombinations[idx]?.label || `Variant ${idx + 1}`,
              improvementApproach: (typeof strategy === 'object' && strategy.improvementApproach)
                ? strategy.improvementApproach
                : (typeof strategy === 'object' && strategy.coherentPrompt)
                  ? strategy.coherentPrompt.substring(0, 120) + '...'
                  : 'Amélioration ciblée intelligente',
              combinedAspects: Array.isArray(strategy.combinedAspects)
                ? strategy.combinedAspects.map((asp: any) => {
                    if (typeof asp === 'string') return asp;
                    return asp.label || asp.name || asp.aspect || 'enhancement';
                  })
                : [adviceCombinations[idx]?.aspect || 'general'],
              coherentPrompt: (typeof strategy === 'object' && strategy.coherentPrompt)
                ? strategy.coherentPrompt
                : variantPrompts[idx] || fullPrompt,
              recipeId: (typeof strategy === 'object' && strategy.recipeId)
                ? strategy.recipeId
                : `recipe_fallback_${idx}_${Date.now()}`
            }));
          } else {
            console.log('[Background] ⚠️ No precomputed strategies, calling prepare-variant-strategies...');
            try {
              // ⏱️ Add 8-second timeout to avoid blocking background task
              const preparePromise = supabase.functions.invoke('prepare-variant-strategies', {
                headers: {
                  Authorization: userJWT || '',
                },
                body: {
                  historyId,
                  category: storedCategory,
                  subCategory: storedSubCategory,
                  derivatives,
                  enhancementMode,
                  scoringMode,
                  language,
                  iterationCount
                }
              });

              const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('prepare-variant-strategies timeout after 8s')), 8000)
              );

              const prepareResponse = await Promise.race([preparePromise, timeoutPromise]) as any;

              if (prepareResponse.error) {
                console.error('[Background] prepare-variant-strategies error:', prepareResponse.error);
                throw new Error('Failed to generate strategies');
              }

              const preparedData = prepareResponse.data;
              if (preparedData && Array.isArray(preparedData.strategies) && preparedData.strategies.length === 4) {
                console.log('[Background] ✅ Generated 4 structured strategies');

                variantPrompts = preparedData.strategies.map((s: any) => s.coherentPrompt);
                generatedStrategies = preparedData.strategies.map((s: any, idx: number) => ({
                  strategyIndex: idx,
                  strategyName: s.strategyName || `Variant ${idx + 1}`,
                  improvementApproach: s.improvementApproach || s.coherentPrompt.substring(0, 120),
                  combinedAspects: Array.isArray(s.combinedAspects)
                    ? s.combinedAspects.map((asp: any) => typeof asp === 'string' ? asp : asp.aspect)
                    : [adviceCombinations[idx]?.aspect || 'general'],
                  coherentPrompt: s.coherentPrompt,
                  recipeId: s.recipeId
                }));
              } else {
                throw new Error('Invalid response from prepare-variant-strategies');
              }
            } catch (error) {
              console.error('[Background] ❌ Failed to call prepare-variant-strategies, using fallback');
              const fallbackAxes = ['Background/Composition', 'Lighting/Contrast', 'Colors/Saturation', 'Details/Sharpness'];
              variantPrompts = fallbackAxes.map((axis, idx) => {
                const aspects = adviceCombinations.slice(idx * 2, idx * 2 + 3).map(a => a.aspect).filter(Boolean);
                return `${fullPrompt}\n\nFOCUS PRIMARY (70%): ${axis}\nASPECTS SECONDAIRES (30%): ${aspects.join(', ')}`;
              });

              generatedStrategies = variantPrompts.map((prompt, idx) => ({
                strategyIndex: idx,
                strategyName: fallbackAxes[idx],
                improvementApproach: `Focus ${fallbackAxes[idx]} avec aspects secondaires`,
                combinedAspects: adviceCombinations.slice(idx * 2, idx * 2 + 3).map(a => a.aspect).filter(Boolean).slice(0, 3),
                coherentPrompt: prompt
              }));

              console.log('[Background] ⚠️ Using synthesized fallback strategies');
            }
          }
        }

        // STEP 7: Generate images sequentially
        const enhancedImages: { imageUrl: string; model: string; name: string }[] = [];
        const globalStartTime = Date.now();
        const MAX_RUN_MS = isFirstIteration ? 120000 : 60000;

        if (isFirstIteration && variantPrompts.length > 0) {
          console.log('[Background] Generating 4 images sequentially...');

          for (let i = 1; i <= Math.min(4, variantPrompts.length); i++) {
            // Rate limit protection
            if (i > 1) {
              console.log(`[Background] 🐢 Waiting 10s before next generation...`);
              await new Promise(resolve => setTimeout(resolve, 10000));
            }

            const variantPrompt = variantPrompts[i - 1];
            const variantIndex = i - 1;
            const currentStrategy = generatedStrategies[i - 1];

            console.log(`[Background] Generating variant ${i}/4 (variantIndex=${variantIndex})`);

            try {
              const result = await generateSingleImageWithPrompt(
                imageBase64,
                historyId,
                enhancementMode || 'balanced',
                'replicate_sdxl',
                i,
                variantPrompt,
                1,
                false,
                globalStartTime,
                variantIndex,
                undefined,
                currentStrategy?.recipeId
              );

              if (result) {
                console.log(`[Background] ✅ Variant ${i} generated successfully`);
                enhancedImages.push(result);
              } else {
                console.warn(`[Background] ⚠️ Variant ${i} failed`);
              }
            } catch (err) {
              console.error(`[Background] Error generating variant ${i}:`, err);
            }

            // Check timeout
            if (Date.now() - globalStartTime > MAX_RUN_MS) {
              console.warn(`[Background] ⏱️ Timeout reached after ${i} variants`);
              break;
            }
          }
        }

        // STEP 8: Update history with results
        if (enhancedImages.length > 0) {
          console.log(`[Background] ✅ Generated ${enhancedImages.length} images, updating history...`);

          // Store all 4 variants in history
          const updateData: any = {
            enhanced_url: enhancedImages[0]?.imageUrl || null,
            variant_1_url: enhancedImages[0]?.imageUrl || null,
            variant_2_url: enhancedImages[1]?.imageUrl || null,
            variant_3_url: enhancedImages[2]?.imageUrl || null,
            variant_4_url: enhancedImages[3]?.imageUrl || null,
            processing_status: 'completed',
            updated_at: new Date().toISOString()
          };

          const { error: updateError } = await supabase
            .from('history')
            .update(updateData)
            .eq('id', historyId);

          if (updateError) {
            console.error('[Background] ❌ Failed to update history:', updateError);
          } else {
            console.log('[Background] ✅ History updated successfully');
          }
        } else {
          console.error('[Background] ❌ No images generated');

          // Mark as failed
          await supabase
            .from('history')
            .update({
              processing_status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('id', historyId);
        }
      } catch (err) {
        console.error('[Background] Fatal error:', err);
        await supabase.from('history').update({ processing_status: 'failed' }).eq('id', historyId);
      }
    })();

    // Use EdgeRuntime.waitUntil to keep background task running
    if (typeof EdgeRuntime !== 'undefined') {
      EdgeRuntime.waitUntil(backgroundTask);
    }

    // ✅ RETURN 202 IMMEDIATELY (<100ms)
    return new Response(
      JSON.stringify({
        success: true,
        asyncMode: true,
        historyId,
        message: 'Generation started in background. Poll the history table for results.'
      }),
      {
        status: 202,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in enhance-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
