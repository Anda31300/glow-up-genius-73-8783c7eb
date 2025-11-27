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

serve(async (req) => {
  console.log("DEPLOYMENT_FORCE_V2 - Fix Applied: " + new Date().toISOString());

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
      scoringMode,  // ✅ PHASE 1: 'creative' ou 'faithful'
      derivatives,
      adaptiveGoals,
      isBreakthroughMode,
      precomputedStrategies,
      iterationCount,  // 🎯 NEW: Phase tracking
      isOneShotMode,   // 🎯 NEW: One-shot intense mode
      asyncMode = true,  // 🎯 NEW: Async polling mode (default true for mobile)
      // 🎯 STABILITY PARAMETERS
      highChangeBase,
      isConservativeMode,
      intensityCorrection,
      preservationCorrection,
      microRecalibrationPulse
    } = body;

    // ✅ SECURITY: Comprehensive input validation
    const iterationValidation = validateIterationCount(iterationCount);
    if (!iterationValidation.valid) {
      console.error('[enhance-image] Invalid iterationCount:', iterationCount);
      return new Response(
        JSON.stringify({ error: iterationValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const modeValidation = validateEnhancementMode(enhancementMode);
    if (!modeValidation.valid) {
      console.error('[enhance-image] Invalid enhancementMode:', enhancementMode);
      return new Response(
        JSON.stringify({ error: modeValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const scoringValidation = validateScoringMode(scoringMode);
    if (!scoringValidation.valid) {
      console.error('[enhance-image] Invalid scoringMode:', scoringMode);
      return new Response(
        JSON.stringify({ error: scoringValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    console.log('[enhance-image] Auth header present:', !!authHeader);
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError) {
      console.error('[enhance-image] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!user) {
      console.error('[enhance-image] No user found');
      return new Response(
        JSON.stringify({ error: 'User not authenticated. Please log in.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[enhance-image] User authenticated:', user.id);
    
    const userJWT = authHeader;
    if (!userJWT) {
      console.error('[enhance-image] No JWT found despite successful authentication');
      return new Response(
        JSON.stringify({ error: 'Authentication token missing' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('[enhance-image] JWT preserved for internal calls');

    // Check user's profile and credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[enhance-image] Profile error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      console.error('[enhance-image] No profile found for user:', user.id);
      return new Response(
        JSON.stringify({ error: 'User profile not found. Please contact support.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    const isAdmin = isAdminData === true;
    if (roleError) {
      console.error('[enhance-image] Role check error:', roleError);
    }
    console.log('[enhance-image] Admin check:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);

    // ✅ SECURITY FIX: Use atomic credit deduction to prevent race conditions
    const creditsNeeded = CREDITS_PER_ENHANCEMENT;
    const operationId = `enhance_${historyId}_${Date.now()}`;

    if (!isAdmin) {
      console.log('[enhance-image] Attempting atomic credit deduction...');
      const creditResult = await deductCreditsAtomic(
        supabase,
        user.id,
        creditsNeeded,
        operationId
      );

      if (!creditResult.success) {
        console.log('[enhance-image] Credit deduction failed:', creditResult.errorCode);

        const errorMessage = creditResult.errorCode === 'INSUFFICIENT_CREDITS'
          ? (profile.subscription_status === 'freemium'
              ? `Insufficient credits. You have ${creditResult.newBalance} credit${creditResult.newBalance !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Please upgrade your plan to continue.`
              : `Insufficient credits. You have ${creditResult.newBalance} credit${creditResult.newBalance !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Your credits will reset at the start of next month.`)
          : 'Credit check failed. Please try again.';

        return new Response(
          JSON.stringify({
            error: errorMessage,
            code: creditResult.errorCode || 'CREDIT_ERROR',
            required: creditsNeeded,
            available: creditResult.newBalance
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`[enhance-image] ✅ Credits deducted atomically. New balance: ${creditResult.newBalance}`);
      // Store the operation ID for potential refund
      body.creditOperationId = operationId;
    }

    // Fetch history data
    console.log('[enhance-image] Fetching advice_combinations + selected_recipe from history:', historyId);
    let adviceCombinations: any[] = [];
    let storedCategory = category;
    let storedSubCategory = subCategory;
    let scoreOriginal: number | null = null;
    let selectedRecipe: any = null; 
    
    if (historyId) {
      const { data: historyData, error: historyError } = await supabase
        .from('history')
        .select('advice_combinations, category, sub_category, score_original, selected_recipe')
        .eq('id', historyId)
        .maybeSingle();
      
      if (historyError) {
        console.warn('[enhance-image] Could not fetch history:', historyError);
      } else if (historyData) {
        adviceCombinations = historyData.advice_combinations || [];
        storedCategory = historyData.category || category;
        storedSubCategory = historyData.sub_category || subCategory;
        scoreOriginal = historyData.score_original;
        selectedRecipe = historyData.selected_recipe; 
        console.log('[enhance-image] Retrieved advice_combinations:', adviceCombinations.length);
        console.log('[enhance-image] Score original:', scoreOriginal);
        if (selectedRecipe) {
          console.log('[enhance-image] 📦 Selected recipe retrieved from history:', selectedRecipe);
        }
        
        // 🎯 ÉTAPE B: Check early convergence AVANT de générer
        if (iterationCount > 0 && adaptiveGoals && adaptiveGoals.length > 0) {
          const allGreenOrBlue = adaptiveGoals.every((g: any) => 
            g.zone === 'green' || g.zone === 'blue'
          );
          
          // Fetch recent score history for delta stability check
          const { data: recentHistory } = await supabase
            .from('history')
            .select('score_final')
            .eq('id', historyId)
            .order('created_at', { ascending: false })
            .limit(3);
          
          if (recentHistory && recentHistory.length >= 2) {
            const recentDeltas = [];
            for (let i = 1; i < recentHistory.length; i++) {
              recentDeltas.push(Math.abs(recentHistory[i-1].score_final - recentHistory[i].score_final));
            }
            const isStable = recentDeltas.every(d => d < 0.05);
            
            if (allGreenOrBlue && isStable) {
              console.log('[enhance-image] 🎯 EARLY CONVERGENCE: All goals green/blue + stable deltas');
              
              // Emit early convergence via SSE
              const encoder = new TextEncoder();
              const stream = new ReadableStream({
                async start(controller) {
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                    type: 'complete',
                    enhancedImages: [],
                    context: {
                      converged: true,
                      reason: 'stable_state_profile',
                      message: 'Convergence atteinte : tous les objectifs sont dans les zones optimales avec stabilité confirmée.'
                    }
                  })}\n\n`));
                  controller.close();
                }
              });
              
              return new Response(stream, {
                headers: {
                  ...corsHeaders,
                  'Content-Type': 'text/event-stream',
                  'Cache-Control': 'no-cache',
                  'Connection': 'keep-alive',
                },
              });
            }
          }
        }
      }
    }

    if (!adviceCombinations || adviceCombinations.length === 0) {
      console.log('[enhance-image] No advice_combinations found, using generic fallback');
      adviceCombinations = [
        { aspect: 'professional_background', label: 'Fond Pro' },
        { aspect: 'studio_lighting', label: 'Éclairage' },
        { aspect: 'color_enhancement', label: 'Couleurs' },
        { aspect: 'detail_sharpness', label: 'Netteté' }
      ];
    }

    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY not configured');
    }

    // ✅ PHASE 1: CORRECTION CRITIQUE - Utiliser scoringMode directement
    const renderMode: RenderMode = scoringMode === 'creative' ? 'creative' : 'faithful';
    const intensityMode = getIntensityModeFromEnhancement(enhancementMode);
    
    console.log(`[enhance-image] 🎨 Deduced renderMode: ${renderMode}, intensityMode: ${intensityMode}`);
    
    const contextWeights = getRenderIntensityWeights({
      category: storedCategory,
      subCategory: storedSubCategory,
      derivative: derivatives?.[0],
      renderMode: renderMode as RenderMode,
      intensityMode
    });
    
    let recipeIntensityMode = getIntensityMode(enhancementMode);
    
    // Normalize advice
    const normalizeAdvice = (input: unknown): string => {
      if (typeof input === 'string') return input;
      if (Array.isArray(input)) return input.filter(Boolean).join('. ');
      if (input && typeof input === 'object') {
        try {
          const obj = input as Record<string, unknown>;
          if (typeof obj.text === 'string') return obj.text;
          if (Array.isArray(obj.points)) {
            return (obj.points as unknown[])
              .filter((p): p is string => typeof p === 'string')
              .join('. ');
          }
          const strings = Object.values(obj).filter((v): v is string => typeof v === 'string');
          if (strings.length) return strings.join('. ');
        } catch (_) {}
      }
      return '';
    };

    const rawAdviceText: string = normalizeAdvice(advice) || 'Améliorer la qualité visuelle de manière équilibrée';
    const adviceText = rawAdviceText;
    
    const advicePoints = adviceText
      .split(/[.,;]/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    const structuredInstructions = advicePoints.length
      ? advicePoints.map((point: string, idx: number) => `${idx + 1}. ${point}`).join('\n')
      : '1. Améliorer la netteté\n2. Optimiser la luminosité et le contraste\n3. Respecter le focus défini';

    // Generate full contextual prompt
    const fullPrompt = generateContextualPrompt({
      category: storedCategory,
      subCategory: storedSubCategory,
      derivatives: derivatives?.[0] ? [derivatives[0]] : [],
      enhancementMode: enhancementMode || 'balanced',
      validatedImprovements: explanation || undefined,
      advice: adviceText,
      language: language || 'fr'
    });

    console.log('[enhance-image] Full prompt generated, length:', fullPrompt.length);

    // Helper function to generate single image with controlled retry logic (NO RECURSION)
    const generateSingleImageWithPrompt = async (
      model: string,
      attemptNumber: number,
      prompt: string,
      maxRetries: number,
      isRetry: boolean,
      startTime: number,
      variantIndex?: number,
      seed?: number,  // 🎯 NEW: Optional deterministic seed
      recipeId?: string  // 🎯 SOLUTION 2: Accept recipeId parameter
    ): Promise<{ imageUrl: string; model: string; name: string; seed?: number; recipeId?: string } | null> => {
      // ✅ CRITICAL FIX: Use a for-loop instead of recursion to prevent stack overflow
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

          // 🎯 GOOGLE-ONLY IMAGE GENERATION - Using GOOGLE_API_KEY
          console.log(`[Attempt ${attemptNumber}] 🚀 Initiating image generation (Google Gemini API)`);
          const operationId = `${historyId}_${attemptNumber}_${Date.now()}`;
          console.log(`[Attempt ${attemptNumber}] Operation ID: ${operationId}`);

          // Call Google Gemini image generation with adaptive mode (static import for performance)
          // 🎯 Pass enhancement mode for adaptive prompt_strength
          const generatedImageUrl = await callGeminiImageGeneration(prompt, imageDataUrl, {
            mode: enhancementMode as 'subtle' | 'balanced' | 'intense'
          });

          if (!generatedImageUrl) {
            console.error(`[Attempt ${attemptNumber}] ❌ No image in response (operation: ${operationId})`);

            // If no retries left, return null
            if (attemptIndex >= retriesLeft) {
              return null;
            }

            // Otherwise, wait and continue to next retry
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
            ...(recipeId && { recipeId })  // 🎯 SOLUTION 2: Include recipeId if provided
          };

        } catch (error: any) {
          console.error(`[Attempt ${attemptNumber}] Generation error:`, error);

          // ✅ CRITICAL FIX: Handle Rate Limit (429) with exponential backoff
          if (error.message?.includes('RATE_LIMIT_EXCEEDED') || error.message?.includes('429')) {
            console.error(`[Attempt ${attemptNumber}] ❌ RATE LIMIT EXCEEDED - Applying exponential backoff`);

            // If no retries left, return null
            if (attemptIndex >= retriesLeft) {
              console.error(`[Attempt ${attemptNumber}] ❌ Maximum retries reached for rate limit. Giving up.`);
              return null;
            }

            // Exponential backoff: wait longer with each retry (2s, 4s, 8s...)
            const backoffMs = Math.min(2000 * Math.pow(2, attemptIndex), 10000);
            console.log(`[Attempt ${attemptNumber}] Waiting ${backoffMs}ms before retry due to rate limit...`);
            await new Promise(resolve => setTimeout(resolve, backoffMs));
            continue;
          }

          // For other errors, check if we should retry
          if (attemptIndex >= retriesLeft) {
            console.error(`[Attempt ${attemptNumber}] ❌ Maximum retries reached. Giving up.`);
            return null;
          }

          // Wait and retry
          console.log(`[Attempt ${attemptNumber}] Retrying (${retriesLeft - attemptIndex} attempts left)...`);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      // If we exhausted all retries, return null
      return null;
    };

    // ========================================
    // 🎯 ASYNC MODE: Return immediately and process in background
    // ========================================
    // FORCE ASYNC MODE ON to avoid CPU timeout (plan gratuit has 10s limit)
    const forceAsyncMode = true;

    if (asyncMode || forceAsyncMode) {
      console.log('[enhance-image] 🚀 Async mode enabled - returning immediately to avoid CPU timeout');

      // Start background processing using EdgeRuntime.waitUntil
      const backgroundTask = (async () => {
        console.log('[enhance-image] 📦 Background job started for historyId:', historyId);
        const globalStartTime = Date.now();
        const MAX_RUN_MS = isFirstIteration ? 120000 : 60000;
        const expectedCount = isFirstIteration ? 4 : 2;
        const enhancedImages: { imageUrl: string; model: string; name: string }[] = [];

        try {
          // ========================================
          // STEP 1: Generate strategies if first iteration (MOVED HERE to avoid CPU timeout)
          // ========================================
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
                const prepareResponse = await supabase.functions.invoke('prepare-variant-strategies', {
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

          // ========================================
          // STEP 2: Generate images sequentially
          // ========================================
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

          // Update history with results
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

          // Mark as failed
          await supabase
            .from('history')
            .update({
              processing_status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('id', historyId);
        }
      })();

      // Use EdgeRuntime.waitUntil to keep the background task running
      if (typeof EdgeRuntime !== 'undefined') {
        EdgeRuntime.waitUntil(backgroundTask);
      }

      // Return immediately
      return new Response(
        JSON.stringify({
          success: true,
          asyncMode: true,
          historyId,
          message: 'Generation started in background. Poll the history table for results.'
        }),
        {
          status: 202, // Accepted
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // ========================================
    // SSE MODE (original behavior)
    // ========================================
    // Array to store generated images
    const enhancedImages: { imageUrl: string; model: string; name: string }[] = [];

    // Create SSE stream
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const encoder = new TextEncoder();
    
    let lastHeartbeatTime = Date.now();
    const HEARTBEAT_INTERVAL = 10000; // 10s
    
    const sendProgress = async (current: number, total: number, message?: string) => {
      lastHeartbeatTime = Date.now();
      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'progress',
        current,
        total,
        message 
      })}\n\n`));
    };

    // ✅ HEARTBEAT TIMER to send progress even if no images are generated
    let attemptCounter = 0;
    
    // Return SSE stream immediately
    const responsePromise = new Response(stream.readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
    const heartbeatTimer = setInterval(() => {
      if (Date.now() - lastHeartbeatTime > HEARTBEAT_INTERVAL) {
        try {
          attemptCounter++;
          const message = attemptCounter <= 1 ? 'Génération en cours…' : 'Nouvelle tentative…';
          sendProgress(enhancedImages.length, isFirstIteration ? 4 : 2, message);
        } catch (e) {
          console.error("[Heartbeat] Error sending progress:", e);
        }
      }
    }, HEARTBEAT_INTERVAL);

    // Start generation task immediately (IIFE)
    (async () => {
      console.log('[enhance-image] ✅ Generation task launched (IIFE)');
      try {
        const globalStartTime = Date.now();
        const MAX_RUN_MS = isFirstIteration ? 120000 : 60000; // 120s première itération (mobile-friendly), 60s ensuite
        const expectedCount = isFirstIteration ? 4 : 2;
        const MAX_ATTEMPTS = isFirstIteration ? 3 : 2; // Limite de tentatives initiales
        
        // 🎯 PHASE 6B: Predictive Scoring (optional pre-check)
        let predictions: any[] = [];
        if (isFirstIteration && generatedStrategies && generatedStrategies.length > 0) {
          console.log('[enhance-image] 🔮 Running predictive scoring...');
          try {
            const { predictScoreGain } = await import('../_shared/predictiveScoring.ts');
            const predictionPromises = generatedStrategies.map(async (strategy: any, idx: number) => {
              const prediction = await predictScoreGain({
                category,
                subCategory,
                currentScore: scoreOriginal || 5.0,
                renderMode,
                intensityMode: enhancementMode || 'balanced',
                strategy,
                iterationCount: iterationCount || 0,
              });
              prediction.strategyIndex = idx;
              return prediction;
            });
            predictions = await Promise.all(predictionPromises);
            
            predictions.forEach((pred, idx) => {
              console.log(`[Prediction ${idx + 1}] Gain: +${pred.predictedGain.toFixed(2)}pts, Risk: ${pred.riskLevel}, Confidence: ${(pred.confidence * 100).toFixed(0)}%`);
              if (pred.shouldRegenerate) {
                console.warn(`⚠️ Strategy ${idx + 1} flagged for regeneration: ${pred.reasoning}`);
              }
            });
          } catch (error) {
            console.error('[enhance-image] Predictive scoring error:', error);
          }
        }

        // Generate images
        if (isFirstIteration && variantPrompts.length > 0) {
          console.log('First iteration: generating 4 images SEQUENTIALLY with Replicate SDXL Lightning (MODE TORTUE)...');

          // ✅ SEQUENTIAL GENERATION - One at a time with 10s delay to respect Replicate rate limits
          for (let i = 1; i <= Math.min(4, variantPrompts.length); i++) {
            // 🐢 MODE TORTUE: Wait 10 seconds between requests to avoid rate limits
            if (i > 1) {
              console.log(`[enhance-image] 🐢 Waiting 10 seconds before next generation (MODE TORTUE - Rate limit protection)...`);
              await new Promise(resolve => setTimeout(resolve, 10000));
            }

            const variantPrompt = variantPrompts[i - 1];
            const aspectLabel = adviceCombinations[i - 1]?.label || `Variant ${i}`;
            const variantIndex = i - 1;
            const currentStrategy = generatedStrategies[i - 1];

            console.log(`[enhance-image] 🚀 Generating variant ${i}/4: ${aspectLabel} (variantIndex=${variantIndex})`);

            try {
              const result = await generateSingleImageWithPrompt(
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
                console.log(`✅ Variant ${i} generated successfully`);
                enhancedImages.push(result);
                await sendProgress(enhancedImages.length, 4);
              } else {
                console.warn(`⚠️ Variant ${i} failed`);
              }
            } catch (error: any) {
              console.error(`❌ Variant ${i} error:`, error.message);
            }
          }

          console.log(`[enhance-image] Sequential generation complete: ${enhancedImages.length}/4 images generated`);
          
          // If we have less than 4 and time remaining, try extra attempts with remaining recipes
          let extraAttempts = 0;
          while (enhancedImages.length < 4 && extraAttempts < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            extraAttempts++;
            const nextIdx = Math.min(enhancedImages.length, variantPrompts.length - 1);
            const extraPrompt = variantPrompts[nextIdx];
            const extraAspectLabel = adviceCombinations[nextIdx]?.label || `Extra variant`;
            console.log(`Extra attempt ${extraAttempts} to reach 4 images: ${extraAspectLabel}...`);
            const result = await generateSingleImageWithPrompt('replicate_sdxl', enhancedImages.length + 1, extraPrompt, 1, false, globalStartTime, undefined, undefined, undefined);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/4 images generated`);
              await sendProgress(enhancedImages.length, 4);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
          
        } else {
          console.log(`Subsequent iteration: generating up to 2 images with Google Imagen...`);
          
          // 🎯 P0: PHASE 2 - Retrieve selected recipe from history
          const { data: historyData, error: historyError } = await supabase
            .from('history')
            .select('selected_recipe, enhancement_mode')
            .eq('id', historyId)
            .single();
          
          if (historyError) {
            console.error('[enhance-image] ❌ Failed to retrieve history data:', historyError);
          }
          
          let reinforcementPrompts: string[] = [];
          
          // 🎯 P0: Use reinforcement prompts if recipe exists, otherwise fallback to targeted
          if (historyData?.selected_recipe && adaptiveGoals && adaptiveGoals.length > 0) {
            console.log('[enhance-image] 🔄 Calling Gemini for VARIANT REINFORCEMENT...');
            console.log(`[enhance-image] Selected variant PRIMARY AXIS: ${historyData.selected_recipe.primaryAxis}`);
            
            reinforcementPrompts = await generateReinforcementPrompts(
              imageBase64,
              historyData.selected_recipe,
              adaptiveGoals,
              contextWeights,
              historyData.enhancement_mode || intensityMode, // P1: Propagate mode
              GOOGLE_API_KEY,
              language || 'fr',
              storedCategory,
              storedSubCategory,
              derivatives
            );
          } else if (adaptiveGoals && adaptiveGoals.length > 0) {
            // Fallback to generic targeted prompts if no recipe
            console.log('[enhance-image] 🔄 Calling Gemini for TARGETED re-analysis (no recipe found)...');
            reinforcementPrompts = await generateTargetedImprovementPrompts(
              imageBase64,
              adaptiveGoals,
              contextWeights,
              isBreakthroughMode || false,
              GOOGLE_API_KEY,
              language || 'fr'
            );
          }
          
          // Use reinforcement/targeted prompts or fallback to fullPrompt
          const promptsToUse = reinforcementPrompts.length > 0 ? reinforcementPrompts : [fullPrompt, fullPrompt];
          console.log(`[enhance-image] Using ${reinforcementPrompts.length > 0 ? (historyData?.selected_recipe ? 'REINFORCEMENT' : 'TARGETED') : 'GENERIC'} prompts for subsequent iteration`);

          // ✅ SEQUENTIAL GENERATION for subsequent iterations (2 images) with 10s delay
          console.log('[enhance-image] Generating 2 images SEQUENTIALLY with Replicate SDXL Lightning...');

          for (let i = 0; i < Math.min(promptsToUse.length, 2); i++) {
            // 🐢 MODE TORTUE: Wait 10 seconds between requests to avoid rate limits
            if (i > 0) {
              console.log(`[enhance-image] 🐢 Waiting 10 seconds before next generation (MODE TORTUE - Rate limit protection)...`);
              await new Promise(resolve => setTimeout(resolve, 10000));
            }

            const currentPrompt = promptsToUse[i];
            console.log(`[enhance-image] 🚀 Generating subsequent variant ${i + 1}/2`);

            try {
              const result = await generateSingleImageWithPrompt('replicate_sdxl', i + 1, currentPrompt, 1, false, globalStartTime, undefined, undefined, undefined);

              if (result) {
                console.log(`✅ Subsequent variant ${i + 1} generated successfully`);
                enhancedImages.push(result);
                await sendProgress(enhancedImages.length, 2);
              } else {
                console.warn(`⚠️ Subsequent variant ${i + 1} failed`);
              }
            } catch (error: any) {
              console.error(`❌ Subsequent variant ${i + 1} error:`, error.message);
            }
          }

          console.log(`[enhance-image] Sequential generation complete: ${enhancedImages.length}/2 images generated`);
          
          // If we have less than 2 and time remaining, try one extra attempt
          if (enhancedImages.length < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            console.log(`Extra attempt to reach 2 images...`);
            const result = await generateSingleImageWithPrompt('replicate_sdxl', MAX_ATTEMPTS + 1, fullPrompt, 1, false, globalStartTime, undefined, undefined, undefined);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/2 images generated`);
              await sendProgress(enhancedImages.length, 2);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
        }

        console.log(`Successfully generated ${enhancedImages.length} variations`);

        // Upload images to Storage and get URLs
        const uploadedImages: { name: string; url: string; model: string }[] = [];
        for (const img of enhancedImages) {
          try {
            console.log(`Processing image for upload: ${img.name}`);
            
            // Safely extract base64 data with robust error handling
            let base64Data: string;
            let buffer: Uint8Array;
            
            if (img.imageUrl.startsWith('data:')) {
              // It's a data URL - extract base64 part
              const parts = img.imageUrl.split(',');
              if (parts.length !== 2) {
                console.error(`Invalid data URL format for ${img.name}: missing comma separator`);
                throw new Error('Invalid data URL format');
              }
              base64Data = parts[1];
            } else if (img.imageUrl.startsWith('http')) {
              // It's already an HTTP URL - skip upload
              console.log(`Image ${img.name} is already a URL, skipping upload`);
              uploadedImages.push({
                name: img.name,
                url: img.imageUrl,
                model: img.model
              });
              continue;
            } else {
              // Assume it's raw base64
              base64Data = img.imageUrl;
            }
            
            // Use Deno's native base64 decoder instead of atob()
            try {
              // Remove any whitespace that might cause issues
              base64Data = base64Data.replace(/\s/g, '');

              // ✅ ISSUE #4 FIX: Validate size before decoding to prevent buffer overflow
              const estimatedSizeBytes = (base64Data.length * 3) / 4;
              const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

              if (estimatedSizeBytes > MAX_IMAGE_SIZE_BYTES) {
                const sizeMB = (estimatedSizeBytes / 1024 / 1024).toFixed(1);
                const maxMB = (MAX_IMAGE_SIZE_BYTES / 1024 / 1024).toFixed(0);
                console.error(`Image too large: ${sizeMB}MB (max ${maxMB}MB)`);
                throw new Error(`Image too large: ${sizeMB}MB. Maximum allowed size is ${maxMB}MB.`);
              }

              // Decode using Deno's built-in decoder
              const binaryString = atob(base64Data);
              buffer = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                buffer[i] = binaryString.charCodeAt(i);
              }

              console.log(`Decoded base64 data, buffer size: ${buffer.length} bytes (${(buffer.length / 1024 / 1024).toFixed(2)}MB)`);
            } catch (decodeError: any) {
              console.error(`Failed to decode base64 for ${img.name}:`, decodeError);
              throw new Error(`Base64 decode failed: ${decodeError?.message || 'unknown error'}`);
            }
            
            // Generate unique filename
            const timestamp = Date.now();
            const randomStr = Math.random().toString(36).substring(7);
            const filename = `${user.id}/${timestamp}-${randomStr}.png`;
            
            console.log(`Uploading to Storage: ${filename}`);
            
            // Upload to Storage with retry logic
            let uploadAttempts = 0;
            const maxAttempts = 2;
            let uploadError: any = null;
            
            while (uploadAttempts < maxAttempts) {
              const { data: uploadData, error: attemptError } = await supabase.storage
                .from('generated-images')
                .upload(filename, buffer, {
                  contentType: 'image/png',
                  cacheControl: '3600',
                  upsert: false
                });
              
              if (!attemptError) {
                uploadError = null;
                break;
              }
              
              uploadError = attemptError;
              uploadAttempts++;
              console.error(`Storage upload attempt ${uploadAttempts} failed for ${img.name}:`, attemptError);
              
              if (uploadAttempts < maxAttempts) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            
            if (uploadError) {
              console.error(`All upload attempts failed for ${img.name}:`, uploadError);
              throw uploadError;
            }
            
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('generated-images')
              .getPublicUrl(filename);
            
            uploadedImages.push({
              name: img.name,
              url: publicUrl,
              model: img.model
            });
            
            console.log(`Successfully uploaded ${img.name} to Storage: ${publicUrl}`);
          } catch (uploadErr) {
            console.error(`Critical error processing image ${img.name}:`, uploadErr);
            // Fallback to base64 if upload fails
            uploadedImages.push({
              name: img.name,
              url: img.imageUrl,
              model: img.model
            });
            console.log(`Using base64 fallback for ${img.name}`);
          }
        }

        // Analyser toutes les variantes AVANT de les envoyer (calcul instantané des scores)
        console.log('[enhance-image] Analyzing all variants for instant scoring...');
        const variantsWithScores = await Promise.all(
          uploadedImages.map(async (img, idx) => {
            try {
              console.log(`[enhance-image] Analyzing variant ${idx + 1}/${uploadedImages.length}...`);
              
              // Convertir l'URL en base64 pour analyze-image
              let variantImageBase64: string;
              if (img.url.startsWith('data:')) {
                variantImageBase64 = img.url.split(',')[1];
              } else {
                const imageResponse = await fetch(img.url);
                const imageBlob = await imageResponse.blob();
                const imageBuffer = await imageBlob.arrayBuffer();
                variantImageBase64 = btoa(
                  new Uint8Array(imageBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
                );
              }

              // 🔍 Détecter le Recovery Mode dans le prompt dynamique
              const hasRecoveryMode = dynamicPrompt?.includes('MODE RECOVERY ACTIVÉ') || 
                                      dynamicPrompt?.includes('RECOVERY MODE ACTIVATED') ||
                                      false;
              
              console.log(`[enhance-image] Analyzing variant ${idx + 1} - Recovery Mode: ${hasRecoveryMode}`);
              
              // 🎯 FIX: Pass variantIndex and iterationCount for cache stability
              const iterationNumber = isFirstIteration ? 1 : (scoreOriginal ? 2 : 1);
              
              // Appeler analyze-image avec propagation du JWT utilisateur + Recovery Mode flag
              const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
                body: {
                  imageBase64: variantImageBase64,
                  originalImageBase64: imageBase64, // Pour la préservation d'identité
                  category,
                  subCategory,
                  derivatives: [],
                  language: language || 'fr',
                  isRecoveryMode: hasRecoveryMode, // 🚀 FLAG RECOVERY MODE
                  enhancementMode: intensityMode, // 🎯 PHASE 1: Propagation du mode réel
                  variantIndex: idx, // 🎯 FIX: For cache stability
                  iterationCount: iterationNumber // 🎯 FIX: For cache stability
                },
                headers: {
                  Authorization: userJWT // 🚀 PROPAGATION DU JWT
                }
              });

              if (analysisError) {
                console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, {
                  error: analysisError,
                  message: analysisError.message,
                  status: analysisError.context?.status,
                  statusText: analysisError.context?.statusText
                });
                return { ...img, scores: null };
              }

              console.log(`[enhance-image] Variant ${idx + 1} analyzed successfully:`, analysisData?.final_score);
              return { ...img, scores: analysisData };
              
            } catch (error) {
              console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, error);
              return { ...img, scores: null };
            }
          })
        );

        console.log('[enhance-image] All variants analyzed, scores ready');

        // 🎯 PHASE 7: Smart retry if no significant improvement
        // 🔧 FIX: Use correct lastScores fields
        const currentScoreValue = lastScores?.final ?? lastScores?.final_score ?? lastScores?.score ?? scoreOriginal ?? 0;
        const allScores = variantsWithScores
          .map(v => v.scores?.final_score ?? v.scores?.score ?? 0)
          .filter(s => typeof s === 'number');
        const bestScore = allScores.length > 0 ? Math.max(...allScores) : 0;

        console.log('[enhance-image] Improvement check:', {
          currentScore: currentScoreValue,
          bestScore,
          threshold: currentScoreValue + 0.10,
          needsRetry: bestScore < currentScoreValue + 0.10
        });

        // ✅ ISSUE #1 FIX: Credits already deducted atomically at the start
        // No need to deduct again here - this prevents double charging on retry

        // If no significant improvement and we have time, try one beauty-only recovery variant
        if (!isFirstIteration && bestScore < currentScoreValue + 0.10 && (Date.now() - globalStartTime < MAX_RUN_MS - 15000)) {
          console.log('[enhance-image] 🚀 Attempting beauty-only recovery variant...');
          
          const beautyPrompt = `BEAUTY-ONLY ENHANCEMENT (High Preservation):
Subtly enhance ONLY these aspects while preserving the subject identity 100%:
- Sharpness & micro-details (+20%)
- Micro-contrast & clarity (+15%)
- Natural color vibrancy (+10%)
- Composition balance (minimal crop)
DO NOT modify: facial features, skin texture authenticity, overall lighting scheme, background structure.
Focus on technical polish, not transformation.`;
          
          try {
            await sendProgress(variantsWithScores.length, variantsWithScores.length + 1);
            const recoveryResult = await generateSingleImageWithPrompt('replicate_sdxl', 1, beautyPrompt, variantsWithScores.length + 1, false, globalStartTime, undefined, undefined, undefined);
            
            if (recoveryResult) {
              // Upload recovery image
              const base64Data = recoveryResult.imageUrl.startsWith('data:') 
                ? recoveryResult.imageUrl.split(',')[1] 
                : recoveryResult.imageUrl;
              const binaryString = atob(base64Data.replace(/\s/g, ''));
              const buffer = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                buffer[i] = binaryString.charCodeAt(i);
              }
              
              const timestamp = Date.now();
              const randomStr = Math.random().toString(36).substring(7);
              const filename = `${user.id}/${timestamp}-${randomStr}-recovery.png`;
              
              const { data: uploadData, error: uploadError } = await supabase.storage
                .from('generated-images')
                .upload(filename, buffer, { contentType: 'image/png', upsert: false });
              
              if (!uploadError && uploadData) {
                const recoveryUrl = `${supabaseUrl}/storage/v1/object/public/generated-images/${uploadData.path}`;
                
                // Analyze recovery variant
                const recoveryImageBase64 = await fetch(recoveryUrl).then(r => r.arrayBuffer()).then(buf => {
                  const bytes = new Uint8Array(buf);
                  const binaryStr = Array.from(bytes, b => String.fromCharCode(b)).join('');
                  return `data:image/png;base64,${btoa(binaryStr)}`;
                }).catch(() => `data:image/png;base64,${base64Data}`);
                
                const { data: recoveryAnalysis } = await supabase.functions.invoke('analyze-image', {
                  body: {
                    imageBase64: recoveryImageBase64,
                    originalImageBase64: imageBase64,
                    category,
                    subCategory,
                    derivatives: [],
                    language: language || 'fr',
                    isRecoveryMode: true,
                    enhancementMode: intensityMode
                  },
                  headers: { Authorization: userJWT }
                });
                
                const recoveryScore = recoveryAnalysis?.final_score ?? recoveryAnalysis?.score ?? 0;
                console.log('[enhance-image] Recovery variant score:', recoveryScore);
                
                // Add recovery variant if it improves
                if (recoveryScore > bestScore) {
                  console.log('[enhance-image] ✅ Recovery variant improved! Adding to results.');
                  variantsWithScores.push({
                    name: recoveryResult.name,
                    url: recoveryUrl,
                    model: 'replicate_sdxl',
                    scores: recoveryAnalysis
                  });
                } else {
                  console.log('[enhance-image] Recovery variant did not improve, discarding.');
                }
              }
            }
          } catch (recoveryError) {
            console.error('[enhance-image] Recovery attempt failed:', recoveryError);
            // Continue with existing variants
          }
        }

        // ✅ FIXED: Credits already deducted atomically at the start
        // No post-generation deduction needed (prevents race conditions)
        console.log('[enhance-image] ✅ Image generation successful. Credits were deducted atomically before generation.');

        clearInterval(heartbeatTimer);
        
        // 🎯 NEW: Build reinforcementInfo for N+1 iterations
        let reinforcementInfo = null;
        if (!isFirstIteration && selectedRecipe) {
          reinforcementInfo = {
            selectedRecipe: {
              primaryAxis: selectedRecipe.primaryAxis,
              label: selectedRecipe.label || selectedRecipe.primaryAxis,
              combinedAspects: selectedRecipe.combinedAspects || selectedRecipe.selectedAspects || []
            },
            priorityGoals: adaptiveGoals
              ? adaptiveGoals
                  .filter((g: any) => g.priority === 'critical' || g.priority === 'high')
                  .slice(0, 3)
                  .map((g: any) => ({
                    factor: g.factor,
                    current: g.current,
                    goal: g.goal,
                    rationale: g.rationale
                  }))
              : [],
            mode: enhancementMode || intensityMode,
            breakthroughLevel: adaptiveGoals?.find((g: any) => g.isBreakthroughMode)?.breakthroughLevel || 'none'
          };
        }
        
        // Send final result avec les scores pré-calculés + strategies (si première itération) + reinforcementInfo (si N+1)
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'complete',
          enhancedImages: variantsWithScores,
          strategies: isFirstIteration && generatedStrategies.length > 0 ? generatedStrategies.map((s: any) => ({
            strategyIndex: s.strategyIndex,
            name: s.strategyName,
            approach: s.improvementApproach,
            combinedAspects: s.combinedAspects,
            coherentPrompt: s.coherentPrompt
          })) : undefined,
          reinforcementInfo: !isFirstIteration && reinforcementInfo ? reinforcementInfo : undefined
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer:", closeErr);
        }
        
      } catch (error: any) {
        console.error('Error in generation:', error);
        clearInterval(heartbeatTimer);
        
        // ✅ EMIT STRUCTURED ERROR EVENT
        const errorCode = error.message?.includes('IMAGE_SAFETY') ? 'IMAGE_SAFETY_BLOCKED' 
          : error.message?.includes('429') ? 'RATE_LIMIT'
          : error.message?.includes('402') ? 'PAYMENT_REQUIRED'
          : 'GENERATION_ERROR';
        
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'error',
          code: errorCode,
          error: error.message || 'Generation failed'
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer after error:", closeErr);
        }
      }
    })(); // ✅ P0-MAIN: IIFE auto-execution (EdgeRuntime.waitUntil removed)

    // Return SSE stream
    return new Response(stream.readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Error in enhance-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
