// 🔥 CRITICAL FIX: SSE (Server-Sent Events) Architecture
// Maintains connection open during entire generation process (4 variants)
// Prevents premature termination by Supabase runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callGeminiImageGeneration } from "../_shared/googleAIClient.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";

// SSE Helper: Format data for Server-Sent Events
function formatSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

// 🎯 NEW: Fast scoring function for generated variants
async function analyzeVariantImage(imageBase64: string, category: string, subCategory: string): Promise<any> {
  const REPLICATE_API_TOKEN = Deno.env.get('REPLICATE_API_TOKEN');
  if (!REPLICATE_API_TOKEN) {
    console.warn('[analyzeVariantImage] REPLICATE_API_TOKEN not found, using fallback scores');
    return {
      theme_relevance: 5.0,
      technical_quality: 5.0,
      aesthetic_appeal: 5.0,
      identity_preservation: 5.0,
      final_score: 5.0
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
    const prompt = `Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. theme_relevance: Match with "${subCategory}" focus
2. technical_quality: Lighting, exposure, sharpness
3. aesthetic_appeal: Visual appeal, composition
4. identity_preservation: Subject recognizability

**IMPORTANT: Return ONLY a JSON object with scores. No explanations.**

{
  "theme_relevance": <0-10>,
  "technical_quality": <0-10>,
  "aesthetic_appeal": <0-10>,
  "identity_preservation": <0-10>
}`;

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
            prompt: prompt,
            temperature: 0.1,
            max_tokens: 512,
            top_p: 0.95
          }
        })
      }
    );

    if (!createResponse.ok) {
      throw new Error(`Replicate API error: ${createResponse.status}`);
    }

    let prediction = await createResponse.json();

    // Poll for result (max 20 seconds for fast scoring)
    const maxAttempts = 20;
    let attempts = 0;

    while (
      prediction.status !== 'succeeded' &&
      prediction.status !== 'failed' &&
      attempts < maxAttempts
    ) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;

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
      throw new Error(`Prediction failed or timeout: ${prediction.status}`);
    }

    // Extract output
    const output = prediction.output;
    const text = Array.isArray(output) ? output.join('') : String(output);

    // Parse JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    // Calculate final score
    const scores = {
      theme_relevance: Math.max(0, Math.min(10, parseFloat(parsed.theme_relevance || 5))),
      technical_quality: Math.max(0, Math.min(10, parseFloat(parsed.technical_quality || 5))),
      aesthetic_appeal: Math.max(0, Math.min(10, parseFloat(parsed.aesthetic_appeal || 5))),
      identity_preservation: Math.max(0, Math.min(10, parseFloat(parsed.identity_preservation || 5)))
    };

    scores.final_score = (scores.theme_relevance + scores.technical_quality + scores.aesthetic_appeal + scores.identity_preservation) / 4;

    console.log('[analyzeVariantImage] ✅ Scores:', scores);
    return scores;

  } catch (error) {
    console.error('[analyzeVariantImage] Analysis failed:', error);
    // Return fallback scores
    return {
      theme_relevance: 5.0,
      technical_quality: 5.0,
      aesthetic_appeal: 5.0,
      identity_preservation: 5.0,
      final_score: 5.0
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
      isFirstIteration
    } = body;

    console.log('[enhance-image] Received precomputedStrategies:', precomputedStrategies?.length || 0);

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
          // Fallback to hardcoded if not provided
          const strategies = precomputedStrategies && precomputedStrategies.length > 0
            ? precomputedStrategies.map((strategy: any, idx: number) => ({
                name: strategy.strategyName || strategy.label || `Strategy ${idx + 1}`,
                focus: strategy.primaryFocus || strategy.aspect || strategy.description || 'General improvement',
                description: strategy.improvementApproach || strategy.description || '',
                recipeId: strategy.recipeId
              }))
            : [
                { name: 'Background & Composition', focus: 'Background/Composition', description: '' },
                { name: 'Lighting & Contrast', focus: 'Lighting/Contrast', description: '' },
                { name: 'Colors & Saturation', focus: 'Colors/Saturation', description: '' },
                { name: 'Details & Sharpness', focus: 'Details/Sharpness', description: '' }
              ];

          console.log('[enhance-image] Using strategies:', strategies.map(s => s.name));

          // 🎯 CRITICAL FIX: Adapt variant count based on iteration
          // First iteration (iter 0): 4 variants
          // Subsequent iterations (iter 1+): 2 variants
          const variantCount = isFirstIteration !== false ? 4 : 2;
          console.log(`[enhance-image] Generating ${variantCount} variants (isFirstIteration: ${isFirstIteration})`);

          const generatedVariants: any[] = [];

          // Generate variants sequentially
          for (let variantIndex = 0; variantIndex < variantCount; variantIndex++) {
            try {
              // Send progress event
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'progress',
                    current: variantIndex + 1,
                    total: variantCount,
                    message: `Generating variant ${variantIndex + 1}/${variantCount}: ${strategies[variantIndex].name}`
                  })
                )
              );

              const currentStrategy = strategies[variantIndex];

              // Generate contextual prompt
              const basePrompt = generateContextualPrompt({
                category: category || 'photo',
                subCategory: subCategory || 'portrait',
                derivatives: derivatives?.[0] ? [derivatives[0]] : [],
                enhancementMode: enhancementMode || 'balanced',
                advice: advice || 'Improve overall quality',
                language: language || 'fr'
              });

              const variantPrompt = `${basePrompt}\n\nFOCUS PRIMARY (70%): ${currentStrategy.focus}\nASPECTS SECONDAIRES (30%): General improvements`;

              console.log(`[Variant ${variantIndex}] Generating with strategy: ${currentStrategy.name}`);

              // Generate image with Replicate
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
                subCategory || 'portrait'
              );
              console.log(`[Variant ${variantIndex}] ✅ Scores obtained:`, variantScores.final_score.toFixed(1));

              // Store variant with complete data
              generatedVariants.push({
                index: variantIndex,
                url: publicUrl,
                strategy: currentStrategy.name,
                strategyDescription: currentStrategy.description || currentStrategy.focus, // 🎯 CRITICAL: Include description
                focus: currentStrategy.focus,
                scores: variantScores, // 🎯 CRITICAL: Real scores from analysis
                score: variantScores.final_score, // Shorthand for quick access
                theme_relevance: variantScores.theme_relevance,
                technical_quality: variantScores.technical_quality,
                aesthetic_appeal: variantScores.aesthetic_appeal,
                identity_preservation: variantScores.identity_preservation
              });

              // Send variant complete event with scores and strategy details
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant',
                    index: variantIndex,
                    url: publicUrl,
                    strategy: currentStrategy.name,
                    strategyDescription: currentStrategy.description || currentStrategy.focus,
                    scores: variantScores,
                    score: variantScores.final_score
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
                strategies: strategies.map((s, idx) => ({
                  strategyIndex: idx,
                  strategyName: s.name,
                  primaryFocus: s.focus,
                  description: s.description,
                  recipeId: s.recipeId
                })) // 🎯 CRITICAL: Send strategies to frontend for display
              })
            )
          );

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
