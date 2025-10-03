import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Sub-categories mapping (same as frontend)
const subCategoriesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Full Image', 'Face', 'Upper Body', 'Full Body', 'Outfit', 'Make-up', 'Hairstyle'],
  'Couple/Group': ['Full Image', 'Faces Only', 'Upper Body', 'Group Composition'],
  'Fashion/Outfit': ['Full Outfit', 'Upper', 'Lower', 'Flat Lay', 'Accessories', 'Footwear'],
  'Food/Beverage': ['Full Dish', 'Close-up', 'Drink', 'Dessert', 'Ingredients', 'Table Setting'],
  'Products': ['Full Product', 'Close-up', 'Packaging', 'Lifestyle/In-use'],
  'Creative Art': ['Full Scene', 'Detail', 'Medium-specific', 'Texture'],
  'Nature/Landscape': ['Full View', 'Landmark', 'Scenic Detail', 'Golden Hour'],
  'Architecture': ['Exterior', 'Interior Room', 'Detail', 'Staging'],
  'Events': ['Group Shot', 'Couple Highlight', 'Speaker', 'Candids'],
  'Sports/Fitness': ['Action Shot', 'Pose/Form', 'Equipment', 'Progress'],
  'Pets/Animals': ['Pet Portrait', 'Owner+Pet', 'Action', 'Breed Detail'],
  'Ads/Marketing': ['Product Ad', 'Lifestyle', 'Banner', 'Story/Vertical'],
};

const frenchSubCategoriesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Image complète', 'Visage', 'Buste', 'Corps entier', 'Tenue', 'Maquillage', 'Coiffure'],
  'Couple/Group': ['Image complète', 'Visages uniquement', 'Buste', 'Composition de groupe'],
  'Fashion/Outfit': ['Tenue complète', 'Haut', 'Bas', 'Flat Lay', 'Accessoires', 'Chaussures'],
  'Food/Beverage': ['Plat entier', 'Gros plan', 'Boisson', 'Dessert', 'Ingrédients', 'Mise en place'],
  'Products': ['Produit entier', 'Gros plan', 'Emballage', 'Lifestyle/En usage'],
  'Creative Art': ['Scène complète', 'Détail', 'Spécifique au médium', 'Texture'],
  'Nature/Landscape': ['Vue complète', 'Monument', 'Détail scénique', 'Heure dorée'],
  'Architecture': ['Extérieur', 'Intérieur pièce', 'Détail', 'Mise en scène'],
  'Events': ['Photo de groupe', 'Couple en vedette', 'Orateur', 'Candides'],
  'Sports/Fitness': ['Plan d\'action', 'Pose/Forme', 'Équipement', 'Progrès'],
  'Pets/Animals': ['Portrait d\'animal', 'Propriétaire+Animal', 'Action', 'Détail de race'],
  'Ads/Marketing': ['Pub produit', 'Lifestyle', 'Bannière', 'Story/Vertical'],
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, category, language = 'en' } = await req.json();
    
    if (!imageBase64 || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check admin authentication
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[diagnose-focus] Admin user authenticated:', user.id, 'Testing category:', category);

    // Get all sub-categories for this category
    const subCategories = language === 'fr' 
      ? frenchSubCategoriesMap[category] || []
      : subCategoriesMap[category] || [];
    
    // Add "Background" to the list
    const backgroundLabel = language === 'fr' ? 'Arrière-plan' : 'Background';
    const allSubCategories = [...subCategories, backgroundLabel];

    console.log('[diagnose-focus] Testing sub-categories:', allSubCategories);

    // First, analyze the original image to get baseline score
    console.log('[diagnose-focus] Analyzing original image...');
    const originalAnalysis = await supabase.functions.invoke('analyze-image', {
      body: {
        imageBase64,
        category,
        subCategory: allSubCategories[0], // Use first sub-category for original
        derivatives: [],
        language,
      },
      headers: {
        authorization: authHeader!,
      }
    });

    if (originalAnalysis.error) {
      console.error('[diagnose-focus] Error analyzing original:', originalAnalysis.error);
      throw new Error('Failed to analyze original image');
    }

    const originalScore = originalAnalysis.data?.score || 0;
    console.log('[diagnose-focus] Original score:', originalScore);

    // Test each sub-category
    const results = [];
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    for (const subCategory of allSubCategories) {
      console.log(`[diagnose-focus] Testing sub-category: ${subCategory}`);
      
      try {
        // Generate 1 variant for this sub-category
        const prompt = `Tu es un éditeur d'images professionnel. Améliore cette image ${category} en te concentrant UNIQUEMENT sur : ${subCategory}.

🎯 FOCUS EXCLUSIF : ${subCategory}
Toutes tes modifications doivent cibler UNIQUEMENT ce focus. N'altère pas les autres zones.

✅ MODIFICATIONS AUTORISÉES POUR CE FOCUS :
• Ajuster la luminosité, le contraste, la netteté
• Améliorer les couleurs et la saturation
• Corriger la composition si nécessaire
• Optimiser la qualité visuelle

❌ INTERDICTIONS ABSOLUES :
• Ne pas changer l'identité du sujet (visage, corps, forme)
• Ne pas modifier les zones hors focus
• Ne pas remplacer des éléments

Applique des modifications VISIBLES et MESURABLES qui augmentent clairement la qualité de ce focus spécifique.`;

        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                ]
              }
            ],
            modalities: ['image', 'text']
          }),
        });

        if (!aiResponse.ok) {
          console.error(`[diagnose-focus] AI error for ${subCategory}:`, aiResponse.status);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ Generation failed',
            error: `AI generation failed with status ${aiResponse.status}`
          });
          continue;
        }

        const aiData = await aiResponse.json();
        const variantImageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!variantImageUrl) {
          console.error(`[diagnose-focus] No image generated for ${subCategory}`);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ No image generated',
            error: 'AI did not return an image'
          });
          continue;
        }

        // Extract base64 from data URL
        const variantBase64 = variantImageUrl.split(',')[1];

        // Analyze the variant with temperature=0 for consistent scoring
        console.log(`[diagnose-focus] Analyzing variant for ${subCategory}...`);
        const variantAnalysis = await supabase.functions.invoke('analyze-image', {
          body: {
            imageBase64: variantBase64,
            category,
            subCategory,
            derivatives: [],
            language,
          },
          headers: {
            authorization: authHeader!,
          }
        });

        if (variantAnalysis.error) {
          console.error(`[diagnose-focus] Error analyzing variant for ${subCategory}:`, variantAnalysis.error);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ Analysis failed',
            error: 'Failed to analyze variant'
          });
          continue;
        }

        const variantScore = variantAnalysis.data?.score || 0;
        const delta = variantScore - originalScore;
        
        let status;
        if (delta > 0.2) {
          status = '✅ Improved';
        } else if (delta >= -0.2) {
          status = '⚠️ Stagnation';
        } else {
          status = '❌ Regression';
        }

        console.log(`[diagnose-focus] ${subCategory}: original=${originalScore}, variant=${variantScore}, delta=${delta}`);

        results.push({
          subCategory,
          originalScore,
          variantScore,
          delta: parseFloat(delta.toFixed(2)),
          status
        });

      } catch (error) {
        console.error(`[diagnose-focus] Exception for ${subCategory}:`, error);
        results.push({
          subCategory,
          variantScore: null,
          delta: null,
          status: '❌ Error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Calculate summary statistics
    const successful = results.filter(r => r.status !== '❌ Error' && r.status !== '❌ Generation failed' && r.status !== '❌ No image generated' && r.status !== '❌ Analysis failed');
    const improved = successful.filter(r => r.status === '✅ Improved').length;
    const regression = successful.filter(r => r.status === '❌ Regression').length;
    const stagnation = successful.filter(r => r.status === '⚠️ Stagnation').length;
    const problematic = results.filter(r => r.status === '❌ Regression').map(r => r.subCategory);

    console.log('[diagnose-focus] Diagnostic complete. Results:', {
      total: results.length,
      successful: successful.length,
      improved,
      regression,
      stagnation,
      problematic
    });

    return new Response(
      JSON.stringify({
        categoryTested: category,
        language,
        originalScore,
        results,
        summary: {
          total: results.length,
          successful: successful.length,
          improved,
          regression,
          stagnation,
          problematic
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('[diagnose-focus] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
