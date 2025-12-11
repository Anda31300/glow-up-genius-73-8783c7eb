// Generate a single image variant (called 4 times by frontend)
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callNanoBananaImageGeneration } from "../_shared/aiClient.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";

serve(async (req) => {
  console.log("[generate-single-variant] Called at", new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      historyId,
      variantIndex,
      imageBase64,
      category,
      subCategory,
      derivatives,
      advice,
      enhancementMode,
      language
    } = body;

    if (!historyId || variantIndex === undefined || !imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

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

    const generatedImageUrl = await callNanoBananaImageGeneration(variantPrompt, imageDataUrl, {
      mode: (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense'
    });

    if (!generatedImageUrl) {
      return new Response(
        JSON.stringify({ error: 'Image generation failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Lire le tableau actuel improved_images
    const { data: currentHistory, error: fetchError } = await supabase
      .from('history')
      .select('improved_images')
      .eq('id', historyId)
      .single();

    if (fetchError) {
      console.error('[generate-single-variant] Fetch error:', fetchError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch history' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Créer ou mettre à jour le tableau des variantes
    let improvedImages: any[] = currentHistory?.improved_images || [];

    // Ajouter ou remplacer la variante à l'index
    const variantData = {
      url: generatedImageUrl,
      strategyName: currentStrategy.name,
      strategyFocus: currentStrategy.focus,
      variantIndex
    };

    // S'assurer que le tableau a la bonne taille
    while (improvedImages.length <= variantIndex) {
      improvedImages.push(null);
    }
    improvedImages[variantIndex] = variantData;

    // Mettre à jour la base de données
    const updateData: any = {
      improved_images: improvedImages
    };

    // Si c'est le dernier variant (index 3), mettre à jour chosen_improved_url
    if (variantIndex === 3) {
      updateData.chosen_improved_url = generatedImageUrl;
    }

    const { error: updateError } = await supabase
      .from('history')
      .update(updateData)
      .eq('id', historyId);

    if (updateError) {
      console.error('[generate-single-variant] Update error:', updateError);
      return new Response(
        JSON.stringify({ error: 'Failed to update history' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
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
