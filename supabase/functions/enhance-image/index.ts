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

              // Store variant
              generatedVariants.push({
                index: variantIndex,
                url: publicUrl,
                strategy: currentStrategy.name,
                focus: currentStrategy.focus
              });

              // Send variant complete event
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant',
                    index: variantIndex,
                    url: publicUrl,
                    strategy: currentStrategy.name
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

          // Update history table with all variants
          const improvedImages = generatedVariants.map(v => ({
            url: v.url,
            strategy: v.strategy,
            focus: v.focus,
            index: v.index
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
