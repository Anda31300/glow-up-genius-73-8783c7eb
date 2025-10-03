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

// FR→EN normalization mapping
const subCategoryFrToEn: Record<string, string> = {
  'Image complète': 'Full Image',
  'Visage': 'Face',
  'Buste': 'Upper Body',
  'Corps entier': 'Full Body',
  'Tenue': 'Outfit',
  'Maquillage': 'Make-up',
  'Coiffure': 'Hairstyle',
  'Visages uniquement': 'Faces Only',
  'Composition de groupe': 'Group Composition',
  'Arrière-plan': 'Background',
  'Tenue complète': 'Full Outfit',
  'Haut': 'Upper',
  'Bas': 'Lower',
  'Accessoires': 'Accessories',
  'Chaussures': 'Footwear',
  'Plat entier': 'Full Dish',
  'Gros plan': 'Close-up',
  'Boisson': 'Drink',
  'Dessert': 'Dessert',
  'Ingrédients': 'Ingredients',
  'Mise en place': 'Table Setting',
  'Produit entier': 'Full Product',
  'Emballage': 'Packaging',
  'Lifestyle/En usage': 'Lifestyle/In-use',
  'Scène complète': 'Full Scene',
  'Détail': 'Detail',
  'Spécifique au médium': 'Medium-specific',
  'Texture': 'Texture',
  'Vue complète': 'Full View',
  'Monument': 'Landmark',
  'Détail scénique': 'Scenic Detail',
  'Heure dorée': 'Golden Hour',
  'Extérieur': 'Exterior',
  'Intérieur pièce': 'Interior Room',
  'Mise en scène': 'Staging',
  'Photo de groupe': 'Group Shot',
  'Couple en vedette': 'Couple Highlight',
  'Orateur': 'Speaker',
  'Candides': 'Candids',
  "Plan d'action": 'Action Shot',
  'Pose/Forme': 'Pose/Form',
  'Équipement': 'Equipment',
  'Progrès': 'Progress',
  "Portrait d'animal": 'Pet Portrait',
  'Propriétaire+Animal': 'Owner+Pet',
  'Action': 'Action',
  'Détail de race': 'Breed Detail',
  'Pub produit': 'Product Ad',
  'Bannière': 'Banner',
  'Story/Vertical': 'Story/Vertical',
};

// Focus examples mapping (condensed version from enhance-image)
const focusExamples: Record<string, string[]> = {
  'Full Image': [
    'Adjust overall exposure and white balance for uniform lighting',
    'Correct lens distortion and perspective issues',
    'Balance brightness across all regions of the frame',
  ],
  'Face': [
    'Smooth skin texture while keeping natural details',
    'Brighten under-eye area and reduce dark circles',
    'Enhance eye clarity and catchlight intensity',
    'Balance facial highlights and shadows',
  ],
  'Upper Body': [
    'Define shoulder and chest contours through lighting',
    'Enhance fabric texture and clothing details',
    'Balance skin tone across face, neck, and arms',
  ],
  'Full Body': [
    'Balance lighting between upper and lower body',
    'Enhance body proportions through perspective correction',
    'Improve outfit visibility and texture across full frame',
  ],
  'Outfit': [
    'Enhance fabric texture and material details',
    'Increase color saturation for clothing vibrancy',
    'Add definition to garment folds and structure',
  ],
  'Make-up': [
    'Intensify lip color and definition',
    'Enhance eyeshadow pigmentation and blending',
    'Brighten highlighter and contour definition',
  ],
  'Hairstyle': [
    'Add definition to hair strands and texture',
    'Enhance hair color depth and shine',
    'Increase contrast between hair sections',
  ],
  'Faces Only': [
    'Balance lighting across multiple faces uniformly',
    'Enhance eye contact and expression clarity',
    'Smooth skin tones while maintaining individual features',
  ],
  'Group Composition': [
    'Balance exposure across all group members',
    'Enhance depth of field for clear focus on subjects',
    'Correct perspective distortion for natural proportions',
  ],
  'Background': [
    'Slightly blur background to emphasize subjects',
    'Reduce background brightness by 15-25%',
    'Adjust background color saturation to complement subjects',
    'Increase background contrast subtly',
  ],
};

const defaultFocusExamples = focusExamples['Face'];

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
        // Normalize sub-category to English
        const normalizedSubCategory = subCategoryFrToEn[subCategory] || subCategory;
        console.log(`[diagnose-focus] SubCategory: "${subCategory}" → Normalized: "${normalizedSubCategory}"`);
        
        // Get specific examples for this focus
        const focusSpecific = (focusExamples[normalizedSubCategory] || defaultFocusExamples).join('\n• ');
        console.log(`[diagnose-focus] FOCUS examples found: ${!!focusExamples[normalizedSubCategory]}`);
        
        // Adapt intensity based on focus
        let intensityGuidance = '';
        if (normalizedSubCategory === 'Background') {
          intensityGuidance = `
🔧 INTENSITÉS SPÉCIFIQUES POUR L'ARRIÈRE-PLAN :
• Légère réduction de luminosité : -15 à -25%
• Ajustement subtil de saturation : -10 à +10%
• Flou doux pour mise au point : +5 à +15%
• Contraste modéré : +10 à +20%

⚠️ ATTENTION : Les modifications doivent rester subtiles pour ne pas dénaturer l'arrière-plan.`;
        } else {
          intensityGuidance = `
🔧 INTENSITÉS DE MODIFICATION :
• Luminosité : ±30-40%
• Saturation : ±25-35%
• Netteté : +25-40%
• Contraste : ±25-35%

💡 Applique des modifications FORTES et VISIBLES pour améliorer nettement ce focus.`;
        }

        const prompt = `Tu es un éditeur d'images professionnel utilisant un AI image generator. Tu dois améliorer cette image ${category} en te concentrant EXCLUSIVEMENT sur : ${normalizedSubCategory}.

🎯 FOCUS EXCLUSIF : ${normalizedSubCategory}
${language === 'fr' ? 'Sous-catégorie' : 'Sub-category'}: ${subCategory}

📋 EXEMPLES CONCRETS POUR CE FOCUS :
• ${focusSpecific}

${intensityGuidance}

✅ ACTIONS OBLIGATOIRES (minimum 3) :
1. Ajuster la lumière et l'exposition pour ce focus
2. Optimiser les couleurs et la saturation
3. Améliorer la netteté et les détails
4. Corriger le contraste
5. Affiner la composition si pertinent

❌ INTERDICTIONS ABSOLUES :
• NE PAS modifier l'identité du sujet (visage, corps, forme générale)
• NE PAS altérer les zones hors du focus spécifié
• NE PAS ajouter ou supprimer d'éléments
• NE PAS changer la pose ou l'expression

🎯 OBJECTIF : Applique des modifications MESURABLES et VISIBLES qui améliorent SIGNIFICATIVEMENT la qualité de "${normalizedSubCategory}".`;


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
        if (delta > 0.1) {
          status = '✅ Improved';
        } else if (delta >= -0.1) {
          status = '⚠️ Stagnation';
        } else {
          status = '❌ Regression';
        }

        console.log(`[diagnose-focus] ${subCategory}: original=${originalScore}, variant=${variantScore}, delta=${delta.toFixed(2)}`);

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
