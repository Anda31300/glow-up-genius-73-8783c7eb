// Generate a single image variant (called 4 times by frontend)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callGeminiImageGeneration } from "../_shared/googleAIClient.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";

serve(async (req) => {
  console.log("[generate-single-variant] Called at", new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { historyId, variantIndex } = await req.json();

    if (!historyId || variantIndex === undefined) {
      return new Response(
        JSON.stringify({ error: 'Missing historyId or variantIndex' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Récupérer les paramètres stockés
    const { data: historyData, error: fetchError } = await supabase
      .from('history')
      .select('processing_params, processing_auth')
      .eq('id', historyId)
      .single();

    if (fetchError || !historyData?.processing_params) {
      return new Response(
        JSON.stringify({ error: 'Could not load processing parameters' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const params = historyData.processing_params;
    const {
      imageBase64,
      category,
      subCategory,
      derivatives,
      advice,
      enhancementMode,
      language
    } = params;

    // Définir les 4 axes de stratégie (fallback rapide)
    const strategies = [
      { name: 'Background & Composition', focus: 'Background/Composition' },
      { name: 'Lighting & Contrast', focus: 'Lighting/Contrast' },
      { name: 'Colors & Saturation', focus: 'Colors/Saturation' },
      { name: 'Details & Sharpness', focus: 'Details/Sharpness' }
    ];

    const currentStrategy = strategies[variantIndex];

    // Générer le prompt contextuel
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

    // Générer l'image avec Replicate
    const imageDataUrl = imageBase64.startsWith('data:')
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

    const generatedImageUrl = await callGeminiImageGeneration(variantPrompt, imageDataUrl, {
      mode: (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense'
    });

    if (!generatedImageUrl) {
      return new Response(
        JSON.stringify({ error: 'Image generation failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Stocker dans la bonne colonne
    const variantColumn = `variant_${variantIndex + 1}_url`;
    const updateData: any = {
      [variantColumn]: generatedImageUrl,
      updated_at: new Date().toISOString()
    };

    // Si c'est le dernier variant (index 3), marquer comme completed
    if (variantIndex === 3) {
      updateData.processing_status = 'completed';
      updateData.enhanced_url = generatedImageUrl; // Use last variant as main
    }

    const { error: updateError } = await supabase
      .from('history')
      .update(updateData)
      .eq('id', historyId);

    if (updateError) {
      console.error('[generate-single-variant] Update error:', updateError);
    }

    console.log(`[Variant ${variantIndex}] ✅ Generated and stored`);

    return new Response(
      JSON.stringify({
        success: true,
        variantIndex,
        strategyName: currentStrategy.name,
        imageUrl: generatedImageUrl
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('[generate-single-variant] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
