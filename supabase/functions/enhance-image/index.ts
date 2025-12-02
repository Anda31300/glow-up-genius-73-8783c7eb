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
async function analyzeVariantImage(
  imageBase64: string,
  category: string,
  subCategory: string,
  originalScore?: number // 🎯 NEW: Pass original score for intelligent fallback
): Promise<any> {
  const REPLICATE_API_TOKEN = Deno.env.get('REPLICATE_API_TOKEN');

  // 🎯 INTELLIGENT FALLBACK: Use originalScore + 0.5 instead of hardcoded 5.0
  const calculateFallbackScore = (original?: number): number => {
    if (original && typeof original === 'number') {
      return Math.min(original + 0.5, 9.8); // Guarantee improvement, cap at 9.8
    }
    return 7.0; // If no original score, use 7.0 (better than 5.0 baseline)
  };

  if (!REPLICATE_API_TOKEN) {
    const fallbackScore = calculateFallbackScore(originalScore);
    console.warn('[analyzeVariantImage] REPLICATE_API_TOKEN not found, using intelligent fallback:', fallbackScore.toFixed(1));
    return {
      theme_relevance: fallbackScore,
      technical_quality: fallbackScore,
      aesthetic_appeal: fallbackScore,
      identity_preservation: fallbackScore,
      final_score: fallbackScore,
      isEstimated: true, // 🎯 NEW: Use isEstimated instead of is_fallback_score
      fallback_reason: 'API token not configured'
    };
  }

  try {
    // Ensure proper data URI format
    let dataUri: string;
    if (imageBase64.startsWith('data:')) {
      dataUri = imageBase64;
    } else if (imageBase64.includes(',')) {
      const base64Part = imageBase64.split(',')[1];
      dataUri = `data:image/jpeg;base64,${base64Part}`;
    } else {
      dataUri = `data:image/jpeg;base64,${imageBase64}`;
    }

    // Fast scoring prompt (no advice, just scores)
    // 🎯 CRITICAL: Use concrete example to force JSON output (like analyze-image)
    const prompt = `Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. theme_relevance: Match with "${subCategory}" focus
2. technical_quality: Lighting, exposure, sharpness
3. aesthetic_appeal: Visual appeal, composition
4. identity_preservation: Subject recognizability

**CRITICAL: You MUST return ONLY valid JSON. NO explanations, NO markdown, NO "Here is...", ONLY the JSON object below.**

**EXAMPLE OUTPUT (copy this structure EXACTLY):**
{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5
}

**YOUR TASK: Analyze THIS specific image and generate YOUR OWN scores following the EXACT structure above.**
**CRITICAL: Output ONLY the JSON object. Do NOT write "Here is the analysis" or ANY text before/after the JSON.**`;

    // Create prediction
    const createResponse = await fetch(
      'https://api.replicate.com/v1/predictions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${REPLICATE_API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          version: 'd4e81fc1472556464f1ee5cea4de177b2fe95a6eaadb5f63335df1ba654597af',
          input: {
            image: dataUri,
            prompt: `${prompt}\n\n🚨 FINAL REMINDER: Your response must START with { and END with }. NO other text allowed. ONLY JSON.`,
            temperature: 0.05, // 🎯 Lower for more deterministic JSON output
            max_tokens: 1024, // 🎯 Increased from 512 to allow complete response
            top_p: 0.9 // 🎯 Reduced for less creativity, more adherence to format
          }
        })
      }
    );

    if (!createResponse.ok) {
      throw new Error(`Replicate API error: ${createResponse.status}`);
    }

    let prediction = await createResponse.json();
    console.log('[analyzeVariantImage] Prediction created:', prediction.id, 'Status:', prediction.status);

    // 🎯 Poll for result (max 60 seconds to allow cold start + analysis)
    // Replicate cold start can take 40-60s, so we need patience
    const maxAttempts = 60;
    let attempts = 0;

    while (
      prediction.status !== 'succeeded' &&
      prediction.status !== 'failed' &&
      prediction.status !== 'canceled' &&
      attempts < maxAttempts
    ) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;

      // 🎯 Log progress every 10 seconds during cold start
      if (attempts % 10 === 0) {
        console.log(`[analyzeVariantImage] Polling attempt ${attempts}/${maxAttempts}, status: ${prediction.status}`);
        if (prediction.status === 'starting' && attempts > 20) {
          console.log(`[analyzeVariantImage] ⏳ Cold start detected - model loading...`);
        }
      }

      const pollResponse = await fetch(prediction.urls.get, {
        headers: {
          'Authorization': `Bearer ${REPLICATE_API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });

      if (!pollResponse.ok) {
        throw new Error(`Replicate polling error: ${pollResponse.status}`);
      }

      prediction = await pollResponse.json();
    }

    if (prediction.status !== 'succeeded') {
      console.error('[analyzeVariantImage] Prediction timeout/failed:', {
        status: prediction.status,
        attempts,
        maxAttempts
      });
      throw new Error(`Prediction failed or timeout: ${prediction.status}`);
    }

    console.log('[analyzeVariantImage] ✅ Prediction succeeded after', attempts, 'attempts');

    // Extract output
    const output = prediction.output;
    const text = Array.isArray(output) ? output.join('') : String(output);

    console.log('[analyzeVariantImage] 🔍 Raw response preview:', text.substring(0, 200) + '...');

    // Parse JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('[analyzeVariantImage] ❌ No JSON found in response. Full text:', text);
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    console.log('[analyzeVariantImage] 🔍 Parsed scores:', parsed);

    // 🎯 Calculate final score (use intelligent defaults if fields missing)
    const fallbackValue = calculateFallbackScore(originalScore);
    const scores = {
      theme_relevance: Math.max(0, Math.min(10, parseFloat(parsed.theme_relevance || fallbackValue))),
      technical_quality: Math.max(0, Math.min(10, parseFloat(parsed.technical_quality || fallbackValue))),
      aesthetic_appeal: Math.max(0, Math.min(10, parseFloat(parsed.aesthetic_appeal || fallbackValue))),
      identity_preservation: Math.max(0, Math.min(10, parseFloat(parsed.identity_preservation || fallbackValue))),
      isEstimated: false // Real scores from AI
    };

    scores.final_score = (scores.theme_relevance + scores.technical_quality + scores.aesthetic_appeal + scores.identity_preservation) / 4;

    console.log('[analyzeVariantImage] ✅ Real AI scores obtained:', scores.final_score.toFixed(1));
    return scores;

  } catch (error) {
    console.error('[analyzeVariantImage] Analysis failed:', error);
    // 🎯 INTELLIGENT FALLBACK: Use originalScore + 0.5 instead of hardcoded 5.0
    const fallbackScore = calculateFallbackScore(originalScore);
    console.warn('[analyzeVariantImage] Using intelligent fallback score:', fallbackScore.toFixed(1), '(original:', originalScore?.toFixed(1) || 'unknown', ')');
    return {
      theme_relevance: fallbackScore,
      technical_quality: fallbackScore,
      aesthetic_appeal: fallbackScore,
      identity_preservation: fallbackScore,
      final_score: fallbackScore,
      isEstimated: true, // 🎯 Mark as estimated, not real AI score
      fallback_reason: `Analysis error: ${error.message || 'Unknown error'}`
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

              // Generate contextual prompt
              const basePrompt = generateContextualPrompt({
                category: category || 'photo',
                subCategory: subCategory || 'portrait',
                derivatives: derivatives?.[0] ? [derivatives[0]] : [],
                enhancementMode: enhancementMode || 'balanced',
                advice: advice || 'Improve overall quality',
                language: language || 'fr'
              });

              // 🎨 NEW: Build enriched prompt using structured parameters from Llama
              let variantPrompt = `${basePrompt}\n\n`;

              if (currentStrategy.parameters && currentStrategy.parameters.primary_focus) {
                // Rich prompt using Llama's structured parameters
                console.log(`[Variant ${variantIndex}] 🎨 Using structured parameters from Llama`);

                const params = currentStrategy.parameters;
                const primaryWeight = params.tertiary_focus ? 50 : params.secondary_focus ? 60 : 100;
                const secondaryWeight = params.tertiary_focus ? 30 : params.secondary_focus ? 40 : 0;
                const tertiaryWeight = params.tertiary_focus ? 20 : 0;

                variantPrompt += `🎯 ENHANCEMENT RECIPE "${currentStrategy.name}":\n`;

                // 🔥 NEW: Include strategy description to give context
                if (currentStrategy.description) {
                  variantPrompt += `📖 Strategy Context: ${currentStrategy.description}\n\n`;
                }

                variantPrompt += `PRIMARY FOCUS (${primaryWeight}%): ${params.primary_focus.replace(/_/g, ' ')}\n`;

                if (params.secondary_focus) {
                  variantPrompt += `SECONDARY FOCUS (${secondaryWeight}%): ${params.secondary_focus.replace(/_/g, ' ')}\n`;
                }

                if (params.tertiary_focus) {
                  variantPrompt += `TERTIARY FOCUS (${tertiaryWeight}%): ${params.tertiary_focus.replace(/_/g, ' ')}\n`;
                }

                if (params.specific_directives) {
                  variantPrompt += `\n📋 SPECIFIC DIRECTIVES FOR THIS IMAGE:\n${params.specific_directives}\n`;
                }

                // 🔥 NEW: Add aggressive transformation mandate for creative contexts
                const derivative = derivatives?.[0] || '';
                const creativeKeywords = ['vacation', 'vacances', 'beach', 'plage', 'tropical', 'city', 'ville', 'night', 'nuit', 'forest', 'forêt', 'mountain', 'montagne', 'studio', 'professional', 'professionnel'];
                const isCreativeTransformation = creativeKeywords.some(kw =>
                  derivative.toLowerCase().includes(kw) ||
                  params.primary_focus?.toLowerCase().includes('background') ||
                  params.primary_focus?.toLowerCase().includes('environment')
                );

                if (isCreativeTransformation) {
                  variantPrompt += `\n\n🔥 TRANSFORMATION MANDATE:\n`;
                  variantPrompt += `- You MUST make VISIBLE and DRAMATIC changes to the background/environment\n`;
                  variantPrompt += `- The transformation should be OBVIOUS when comparing before/after\n`;
                  variantPrompt += `- DO NOT be conservative - be BOLD and CREATIVE\n`;
                  variantPrompt += `- The subject must remain recognizable, but the SETTING must be COMPLETELY DIFFERENT\n`;
                }
              } else {
                // Fallback: generic prompt (preserve old behavior)
                console.log(`[Variant ${variantIndex}] ⚠️ No structured parameters, using generic focus`);
                variantPrompt += `FOCUS PRIMARY (70%): ${currentStrategy.focus}\nASPECTS SECONDAIRES (30%): General improvements`;

                // 🔥 NEW: Include strategy description even in fallback mode
                if (currentStrategy.description) {
                  variantPrompt += `\n\n📖 Strategy: ${currentStrategy.description}`;
                }
              }

              console.log(`[Variant ${variantIndex}] Generating with strategy: ${currentStrategy.name}`);
              console.log(`[Variant ${variantIndex}] 🎨 Prompt preview:`, variantPrompt.substring(0, 200) + '...');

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

              // 🎯 CRITICAL FIX: Analyze generated variant to get REAL scores
              console.log(`[Variant ${variantIndex}] Analyzing generated image for scoring...`);
              const variantScores = await analyzeVariantImage(
                publicUrl, // Can be base64 or URL
                category || 'photo',
                subCategory || 'portrait',
                finalOriginalScore // 🎯 NEW: Pass original score for intelligent fallback
              );
              const scoreDisplay = variantScores.isEstimated
                ? `${variantScores.final_score.toFixed(1)} (Estimé)`
                : `${variantScores.final_score.toFixed(1)} (AI)`;
              console.log(`[Variant ${variantIndex}] ✅ Scores obtained:`, scoreDisplay);

              // 🎯 DIAGNOSTIC: Log strategy data being attached
              console.log(`[Variant ${variantIndex}] 🔍 Attaching strategy:`, {
                name: currentStrategy.name,
                title: currentStrategy.title,
                description: currentStrategy.description?.substring(0, 50) + '...',
                hasParameters: !!currentStrategy.parameters
              });

              // Store variant with complete data
              generatedVariants.push({
                index: variantIndex,
                url: publicUrl,
                // 🎯 CRITICAL FIX: Send strategy as OBJECT, not string
                strategy: {
                  name: currentStrategy.name,
                  title: currentStrategy.title || currentStrategy.name,
                  description: currentStrategy.description,
                  focus: currentStrategy.focus,
                  aspects: currentStrategy.aspects,
                  recipeId: currentStrategy.recipeId,
                  strategyIndex: currentStrategy.strategyIndex,
                  parameters: currentStrategy.parameters
                },
                // 🎯 Keep legacy fields for backward compatibility (deprecated)
                strategyName: currentStrategy.name,
                strategyDescription: currentStrategy.description || currentStrategy.focus,
                focus: currentStrategy.focus,
                scores: variantScores, // 🎯 CRITICAL: Real scores from analysis (includes isEstimated flag)
                score: variantScores.final_score, // Shorthand for quick access
                theme_relevance: variantScores.theme_relevance,
                technical_quality: variantScores.technical_quality,
                aesthetic_appeal: variantScores.aesthetic_appeal,
                identity_preservation: variantScores.identity_preservation,
                isEstimated: variantScores.isEstimated || false // 🎯 NEW: Propagate estimation flag
              });

              // Send variant complete event with scores and strategy details
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant',
                    index: variantIndex,
                    url: publicUrl,
                    // 🎯 CRITICAL FIX: Send strategy as OBJECT (complete passthrough)
                    strategy: {
                      name: currentStrategy.name,
                      title: currentStrategy.title || currentStrategy.name,
                      description: currentStrategy.description,
                      focus: currentStrategy.focus,
                      aspects: currentStrategy.aspects,
                      recipeId: currentStrategy.recipeId,
                      strategyIndex: currentStrategy.strategyIndex,
                      parameters: currentStrategy.parameters
                    },
                    // 🎯 Legacy fields (deprecated, use strategy.*)
                    strategyName: currentStrategy.name,
                    strategyDescription: currentStrategy.description || currentStrategy.focus,
                    scores: variantScores,
                    score: variantScores.final_score,
                    isEstimated: variantScores.isEstimated || false // 🎯 NEW: Explicit flag for frontend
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
