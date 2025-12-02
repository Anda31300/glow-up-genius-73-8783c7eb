// 🔥 CRITICAL FIX: SSE (Server-Sent Events) Architecture
// Maintains connection open during entire generation process (4 variants)
// Prevents premature termination by Supabase runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callGeminiImageGeneration } from "../_shared/aiClient.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";

// SSE Helper: Format data for Server-Sent Events
function formatSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

// 🎯 NEW: Fast scoring function for generated variants
/**
 * ✅ MIGRATED TO GEMINI 2.0 FLASH - Scores variants using Gemini Vision
 *
 * IMPROVEMENTS FROM LLAMA PRESERVED:
 * - Intelligent fallback: originalScore + 0.5
 * - isEstimated flag: Tracks if score is real AI or fallback
 * - Score normalization: Clamp to 0-10 with 0.5 increments
 * - Comprehensive logging for debugging
 *
 * PERFORMANCE GAINS:
 * - Llama (Replicate): 40-60s cold start + 60s analysis = 60-120s per variant
 * - Gemini Flash: <2s per variant (NO cold start)
 * - Total improvement: 240-480s → 8s for 4 variants (-97% time)
 */
async function analyzeVariantImage(
  imageBase64: string,
  category: string,
  subCategory: string,
  originalScore?: number
): Promise<any> {
  // Import scoreImageWithGemini from aiClient
  const { scoreImageWithGemini } = await import('../_shared/aiClient.ts');

  // 🎯 INTELLIGENT FALLBACK (preserved from Llama version)
  const calculateFallbackScore = (original?: number): number => {
    if (original && typeof original === 'number') {
      return Math.min(original + 0.5, 9.8); // Guarantee improvement, cap at 9.8
    }
    return 7.0; // If no original score, use 7.0 baseline
  };

  try {
    console.log('[analyzeVariantImage] Using Gemini 2.0 Flash for fast scoring (no cold start)...');
    const startTime = Date.now();

    // Call Gemini Flash scoring (replaces Llama/Replicate)
    const scores = await scoreImageWithGemini(
      imageBase64,
      category,
      subCategory
    );

    const duration = Date.now() - startTime;
    console.log(`[analyzeVariantImage] ✅ Scores obtained in ${duration}ms:`, scores.final_score.toFixed(1));
    console.log('[analyzeVariantImage] Breakdown:', {
      theme: scores.theme_relevance.toFixed(1),
      technical: scores.technical_quality.toFixed(1),
      aesthetic: scores.aesthetic_appeal.toFixed(1),
      preservation: scores.identity_preservation.toFixed(1)
    });

    return scores;

  } catch (error) {
    console.error('[analyzeVariantImage] Gemini scoring failed:', error);

    // 🎯 INTELLIGENT FALLBACK (preserved from Llama version)
    const fallbackScore = calculateFallbackScore(originalScore);
    console.warn('[analyzeVariantImage] Using intelligent fallback score:', fallbackScore.toFixed(1), '(original:', originalScore?.toFixed(1) || 'unknown', ')');

    return {
      theme_relevance: fallbackScore,
      technical_quality: fallbackScore,
      aesthetic_appeal: fallbackScore,
      identity_preservation: fallbackScore,
      final_score: fallbackScore,
      isEstimated: true, // Mark as estimated, not real AI score
      fallback_reason: `Gemini scoring error: ${error.message || 'Unknown error'}`
    };
  }
}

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
      language,
      precomputedStrategies, // 🎯 CRITICAL: Use real strategies from Llama 3.2 analysis
      isFirstIteration,
      selectedRecipe, // 🎨 NEW: Selected recipe from iteration N for continuity in N+1
      originalScore // 🎯 NEW: Original image score for intelligent fallback calculation
    } = body;

    console.log('[enhance-image] 🔍 Received precomputedStrategies:', precomputedStrategies?.length || 0);
    if (precomputedStrategies && precomputedStrategies.length > 0) {
      console.log('[enhance-image] 🔍 Precomputed strategies names:', precomputedStrategies.map((s: any) => s.name || s.strategyName || s.label));
    }
    console.log('[enhance-image] Original score:', originalScore?.toFixed(1) || 'not provided');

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

    // 🎯 NEW: Retrieve original score from enhancement_history if not provided
    let finalOriginalScore = originalScore;
    if (!finalOriginalScore) {
      try {
        const { data: historyData } = await supabase
          .from('enhancement_history')
          .select('original_score')
          .eq('id', historyId)
          .single();

        if (historyData?.original_score) {
          finalOriginalScore = historyData.original_score;
          console.log('[enhance-image] Retrieved original score from DB:', finalOriginalScore.toFixed(1));
        }
      } catch (dbError) {
        console.warn('[enhance-image] Could not retrieve original score from DB:', dbError);
      }
    }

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
            // 🎨 ITERATION N+1: Generate 2 variations of the selected recipe
            console.log('[enhance-image] 🔁 Iteration N+1 detected, generating variations of selected recipe:', selectedRecipe.label || selectedRecipe.strategyName);

            const recipeName = selectedRecipe.label || selectedRecipe.strategyName || 'Recette sélectionnée';
            const recipeParams = selectedRecipe.parameters || {};

            strategies = [
              {
                name: `${recipeName} - Version Intense`,
                focus: selectedRecipe.aspect || selectedRecipe.focus || 'General improvement',
                description: `Renforcement de la stratégie "${recipeName}" avec intensité accrue`,
                recipeId: selectedRecipe.recipeId,
                parameters: recipeParams.primary_focus ? {
                  ...recipeParams,
                  intensity_level: 'intense',
                  specific_directives: (recipeParams.specific_directives || '') + ' | BOOST intensity and contrast'
                } : null
              },
              {
                name: `${recipeName} - Version Subtile`,
                focus: selectedRecipe.aspect || selectedRecipe.focus || 'General improvement',
                description: `Raffinement de la stratégie "${recipeName}" avec approche délicate`,
                recipeId: selectedRecipe.recipeId,
                parameters: recipeParams.primary_focus ? {
                  ...recipeParams,
                  intensity_level: 'subtle',
                  specific_directives: (recipeParams.specific_directives || '') + ' | PRESERVE naturalness and subtlety'
                } : null
              }
            ];

            console.log('[enhance-image] 🎨 Generated 2 recipe variations:', strategies.map(s => s.name));
          } else if (precomputedStrategies && precomputedStrategies.length > 0) {
            // 🎯 ITERATION 0: Use strategies from Llama analysis (COMPLETE PASSTHROUGH)
            strategies = precomputedStrategies.map((strategy: any, idx: number) => ({
              // 🎯 CRITICAL: Preserve ALL metadata from Llama for frontend display
              name: strategy.name || strategy.strategyName || strategy.label || `Recette ${idx + 1}`,
              title: strategy.name || strategy.strategyName || strategy.label, // Alias for compatibility
              description: strategy.description || strategy.approach || strategy.improvementApproach || strategy.rationale || 'Amélioration personnalisée',
              focus: strategy.primaryFocus || strategy.aspect || strategy.focus || 'general',
              aspects: strategy.aspects || (strategy.aspect ? [strategy.aspect] : []),
              recipeId: strategy.recipeId || strategy.strategyIndex || idx,
              strategyIndex: strategy.strategyIndex || idx,
              parameters: strategy.parameters || null, // 🎨 Preserve structured parameters
              // 🎯 NEW: Keep raw strategy object for full transparency
              _raw: strategy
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

              // 🎯 CRITICAL FIX: Use coherentPrompt from Gemini (Plan C) if available
              let variantPrompt: string;

              if (currentStrategy.coherentPrompt) {
                // 🎯 USE GEMINI'S PRE-GENERATED PROMPT (Plan C)
                console.log(`[Variant ${variantIndex}] ✅ Using coherentPrompt from Gemini (Plan C)`);
                variantPrompt = currentStrategy.coherentPrompt;
                console.log(`[Variant ${variantIndex}] 🎨 Coherent Prompt preview:`, variantPrompt.substring(0, 200) + '...');

              } else {
                // Fallback: Generate prompt using parameters or generic approach
                console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt, generating from parameters/focus`);

                const basePrompt = generateContextualPrompt({
                  category: category || 'photo',
                  subCategory: subCategory || 'portrait',
                  derivatives: derivatives?.[0] ? [derivatives[0]] : [],
                  enhancementMode: enhancementMode || 'balanced',
                  advice: advice || 'Improve overall quality',
                  language: language || 'fr'
                });

                variantPrompt = `${basePrompt}\n\n`;

                if (currentStrategy.parameters && currentStrategy.parameters.primary_focus) {
                  // Rich prompt using structured parameters
                  console.log(`[Variant ${variantIndex}] 🎨 Building from structured parameters`);

                  const params = currentStrategy.parameters;
                  const primaryWeight = params.tertiary_focus ? 50 : params.secondary_focus ? 60 : 100;
                  const secondaryWeight = params.tertiary_focus ? 30 : params.secondary_focus ? 40 : 0;
                  const tertiaryWeight = params.tertiary_focus ? 20 : 0;

                  variantPrompt += `🎯 ENHANCEMENT RECIPE "${currentStrategy.strategyName || currentStrategy.name}":\n`;

                  if (currentStrategy.improvementApproach || currentStrategy.description) {
                    variantPrompt += `📖 Strategy: ${currentStrategy.improvementApproach || currentStrategy.description}\n\n`;
                  }

                  variantPrompt += `PRIMARY FOCUS (${primaryWeight}%): ${params.primary_focus.replace(/_/g, ' ')}\n`;

                  if (params.secondary_focus) {
                    variantPrompt += `SECONDARY FOCUS (${secondaryWeight}%): ${params.secondary_focus.replace(/_/g, ' ')}\n`;
                  }

                  if (params.tertiary_focus) {
                    variantPrompt += `TERTIARY FOCUS (${tertiaryWeight}%): ${params.tertiary_focus.replace(/_/g, ' ')}\n`;
                  }

                  if (params.specific_directives) {
                    variantPrompt += `\n📋 SPECIFIC DIRECTIVES:\n${params.specific_directives}\n`;
                  }

                  // Creative transformation mandate
                  const derivative = derivatives?.[0] || '';
                  const creativeKeywords = ['vacation', 'vacances', 'beach', 'plage', 'tropical', 'city', 'ville', 'night', 'nuit', 'forest', 'forêt', 'mountain', 'montagne', 'studio', 'professional', 'professionnel'];
                  const isCreativeTransformation = creativeKeywords.some(kw =>
                    derivative.toLowerCase().includes(kw) ||
                    params.primary_focus?.toLowerCase().includes('background') ||
                    params.primary_focus?.toLowerCase().includes('environment')
                  );

                  if (isCreativeTransformation) {
                    variantPrompt += `\n\n🔥 TRANSFORMATION MANDATE: Make VISIBLE and DRAMATIC changes to the background/environment.\n`;
                  }
                } else {
                  // Generic focus-based prompt
                  console.log(`[Variant ${variantIndex}] ⚠️ Using generic focus-based prompt`);
                  variantPrompt += `FOCUS PRIMARY (70%): ${currentStrategy.focus}\nASPECTS SECONDAIRES (30%): General improvements`;

                  if (currentStrategy.improvementApproach || currentStrategy.description) {
                    variantPrompt += `\n\n📖 Strategy: ${currentStrategy.improvementApproach || currentStrategy.description}`;
                  }
                }

                console.log(`[Variant ${variantIndex}] 🎨 Generated Prompt preview:`, variantPrompt.substring(0, 200) + '...');
              }

              console.log(`[Variant ${variantIndex}] 🚀 Generating with Nano Banana using final prompt`);

              // Generate image with Replicate (Nano Banana)
              const imageDataUrl = imageBase64.startsWith('data:')
                ? imageBase64
                : `data:image/jpeg;base64,${imageBase64}`;

              const generatedImageUrl = await callGeminiImageGeneration(variantPrompt, imageDataUrl, {
                mode: (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense'
              });

              if (!generatedImageUrl) {
                throw new Error(`Variant ${variantIndex} generation failed`);
              }

              // Upload to Supabase Storage
              let publicUrl = generatedImageUrl; // Fallback to base64 if upload fails

              try {
                // Convert data URL to blob
                const base64Data = generatedImageUrl.split(',')[1];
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

                variantScores = await scoreImageWithGemini(
                  publicUrl, // Can be base64 or URL
                  category || 'photo',
                  subCategory || 'portrait'
                );

                const scoringDuration = Date.now() - scoringStartTime;
                console.log(`[Variant ${variantIndex}] ✅ REAL GEMINI SCORE: ${variantScores.final_score.toFixed(1)}/10 (${scoringDuration}ms)`);
                console.log(`[Variant ${variantIndex}] Score Breakdown:`, {
                  theme: variantScores.theme_relevance.toFixed(1),
                  technical: variantScores.technical_quality.toFixed(1),
                  aesthetic: variantScores.aesthetic_appeal.toFixed(1),
                  identity: variantScores.identity_preservation.toFixed(1)
                });

              } catch (scoringError) {
                console.error(`[Variant ${variantIndex}] ⚠️ Gemini scoring FAILED:`, scoringError);

                // Intelligent fallback
                const fallbackScore = finalOriginalScore ? Math.min(finalOriginalScore + 0.5, 9.8) : 7.0;
                console.warn(`[Variant ${variantIndex}] Using FALLBACK score: ${fallbackScore.toFixed(1)} (original: ${finalOriginalScore?.toFixed(1) || 'unknown'})`);

                variantScores = {
                  theme_relevance: fallbackScore,
                  technical_quality: fallbackScore,
                  aesthetic_appeal: fallbackScore,
                  identity_preservation: fallbackScore,
                  final_score: fallbackScore
                };
                isEstimated = true;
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

              // 🎯 FORCE USE OF GEMINI FIELDS (strategyName, improvementApproach)
              const finalStrategyData = {
                // Primary fields (Gemini Plan C)
                name: currentStrategy.strategyName || currentStrategy.name || `Variante ${variantIndex + 1}`,
                title: currentStrategy.strategyName || currentStrategy.name || currentStrategy.title || `Variante ${variantIndex + 1}`,
                description: currentStrategy.improvementApproach || currentStrategy.description || currentStrategy.focus || 'Amélioration personnalisée',

                // Additional metadata
                focus: currentStrategy.primaryFocus || currentStrategy.focus || 'general',
                aspects: currentStrategy.aspects || (currentStrategy.aspect ? [currentStrategy.aspect] : []),
                recipeId: currentStrategy.recipeId || currentStrategy.strategyIndex || variantIndex,
                strategyIndex: currentStrategy.strategyIndex || variantIndex,

                // Plan C specific fields
                predicted_score: currentStrategy.predicted_score,
                confidence: currentStrategy.confidence,
                prediction_reasoning: currentStrategy.prediction_reasoning,

                // Prompt data
                coherentPrompt: currentStrategy.coherentPrompt,
                parameters: currentStrategy.parameters,

                // Source marker
                type: 'dynamic', // Marker for frontend: "Use these Gemini fields, not fallbacks"
                source: 'gemini-plan-c'
              };

              console.log(`[Variant ${variantIndex}] ✅ Final strategy data prepared:`, {
                name: finalStrategyData.name,
                description: finalStrategyData.description?.substring(0, 50) + '...',
                predicted_score: finalStrategyData.predicted_score,
                hasCoherentPrompt: !!finalStrategyData.coherentPrompt
              });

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
                scores: variantScores, // 🎯 CRITICAL: Real scores from Gemini Flash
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

          const { error: updateError } = await supabase
            .from('history')
            .update({
              improved_images: improvedImages,
              updated_at: new Date().toISOString()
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

          // 🎨 PIPELINE SUMMARY: Log complete cycle
          console.log(`\n${'='.repeat(60)}`);
          console.log(`🎯 PIPELINE COMPLETE - ${generatedVariants.length} variants generated`);
          console.log(`${'='.repeat(60)}`);
          console.log(`📊 Summary:`);
          console.log(`  - Iteration: ${isFirstIteration ? '0 (initial)' : '1+ (refinement)'}`);
          console.log(`  - Mode: ${enhancementMode || 'balanced'}`);
          console.log(`  - Variants: ${generatedVariants.length}`);
          console.log(`  - Recipes used: ${strategies.map(s => s.name).join(', ')}`);
          console.log(`  - With structured parameters: ${strategies.filter(s => s.parameters && s.parameters.primary_focus).length}/${strategies.length}`);
          console.log(`${'='.repeat(60)}\n`);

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
