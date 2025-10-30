import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRenderIntensityWeights, getIntensityModeFromEnhancement, type RenderMode } from "../_shared/renderIntensityMatrix.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('[prepare-variant-strategies] ⚡ Function called at', new Date().toISOString());
  console.log('[prepare-variant-strategies] 🔐 Auth header present:', !!req.headers.get('authorization'));
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { 
      historyId,
      category, 
      subCategory, 
      derivatives,
      enhancementMode,
      scoringMode,  // 🎯 PHASE 3: creative/faithful
      language,
      iterationCount,  // 🎯 NEW: Phase tracking
      imageBase64  // 🎯 SOLUTION 1: Image pour analyse pré-génération
    } = body;
    
    if (!historyId || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ✅ SECURITY: Validate input parameters
    if (iterationCount !== undefined && (typeof iterationCount !== 'number' || !Number.isInteger(iterationCount) || iterationCount < 0 || iterationCount > 2)) {
      return new Response(
        JSON.stringify({ error: 'Invalid iterationCount: must be an integer between 0 and 2' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (category && (typeof category !== 'string' || category.length > 100)) {
      return new Response(
        JSON.stringify({ error: 'Invalid category: must be a string with max 100 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (subCategory && (typeof subCategory !== 'string' || subCategory.length > 100)) {
      return new Response(
        JSON.stringify({ error: 'Invalid subCategory: must be a string with max 100 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (derivatives && (!Array.isArray(derivatives) || derivatives.length > 10)) {
      return new Response(
        JSON.stringify({ error: 'Invalid derivatives: must be an array with max 10 elements' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[prepare-variant-strategies] User:', user.id, 'History:', historyId);

    // Fetch history data for advice_combinations and score
    const { data: historyData, error: historyError } = await supabase
      .from('history')
      .select('advice_combinations, score_original')
      .eq('id', historyId)
      .single();
    
    if (historyError || !historyData) {
      console.error('[prepare-variant-strategies] History fetch error:', historyError);
      return new Response(
        JSON.stringify({ error: 'Could not load history data' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adviceCombinations = historyData.advice_combinations || [];
    const scoreOriginal = historyData.score_original || 5.0;

    if (adviceCombinations.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No advice combinations found in history' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 🎯 PHASE 3: Get contextual weights from 2D matrix
    const renderMode: RenderMode = scoringMode === 'creative' ? 'creative' : 'faithful';
    const intensityMode = getIntensityModeFromEnhancement(enhancementMode);
    
    const contextWeights = getRenderIntensityWeights({
      category,
      subCategory,
      derivative: derivatives?.[0],
      renderMode,
      intensityMode
    });
    
    console.log(`[prepare-variant-strategies] 🎨 Render Mode: ${renderMode.toUpperCase()}, Intensity: ${intensityMode}`);
    console.log(`[prepare-variant-strategies] 🎯 Context Weights: P:${(contextWeights.preservation*100).toFixed(0)}% A:${(contextWeights.aesthetic*100).toFixed(0)}% T:${(contextWeights.technical*100).toFixed(0)}% Th:${(contextWeights.theme*100).toFixed(0)}%`);
    
    let recipeIntensityMode = intensityMode;
    let autoModeInstructions = '';
    
    // AUTO MODE: Let Gemini choose intensity
    if (enhancementMode === 'auto') {
      autoModeInstructions = `
🤖 **AUTO MODE ACTIVATED**

You must FIRST analyze the original image score (${scoreOriginal.toFixed(2)}/10) and intelligently choose the best enhancement intensity:

**SCORING RULES:**
- Score 8.0-10.0 → Use "subtle" intensity (image is already excellent, only light refinements)
- Score 6.0-7.9 → Use "balanced" intensity (good base, needs visible improvements)
- Score 0.0-5.9 → Use "intense" intensity (significant improvements needed)

**AFTER** choosing the intensity, generate 4 prompts using that chosen mode's guidelines.

You MUST specify which mode you chose in your response and explain why briefly.
`;
      console.log('[prepare-variant-strategies] AUTO MODE enabled');
    }

    // Get LOVABLE_API_KEY
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // 🎯 SOLUTION 1: PRÉ-ANALYSE DE L'IMAGE AVANT GÉNÉRATION
    let imageAnalysis: any = null;
    
    if (imageBase64) {
      console.log('[prepare-variant-strategies] 🔬 Analysing image BEFORE strategy generation...');
      
      try {
        const preAnalysisResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [{
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Analyse cette image et retourne un JSON strict avec ces métriques exactes (AUCUN texte additionnel):
{
  "currentTemp": <température couleur en Kelvin 2000-8000>,
  "saturation": <saturation actuelle en % 0-100>,
  "technical": <qualité technique 0-10>,
  "backgroundScore": <compatibilité décor 0-1>,
  "lightingQuality": <qualité lumière actuelle 0-10>,
  "sharpness": <netteté actuelle 0-10>,
  "needsImprovement": {
    "lighting": <booléen>,
    "color": <booléen>,
    "background": <booléen>,
    "sharpness": <booléen>
  }
}`
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${imageBase64}`
                  }
                }
              ]
            }]
          })
        });

        if (preAnalysisResponse.ok) {
          const preAnalysisData = await preAnalysisResponse.json();
          const analysisText = preAnalysisData.choices?.[0]?.message?.content;
          
          if (analysisText) {
            // Extraire le JSON de la réponse (au cas où il y aurait du texte autour)
            const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              imageAnalysis = JSON.parse(jsonMatch[0]);
              console.log('[prepare-variant-strategies] ✅ Image analysis:', imageAnalysis);
            }
          }
        } else {
          console.warn('[prepare-variant-strategies] ⚠️ Pre-analysis failed, continuing without analysis');
        }
      } catch (err) {
        console.warn('[prepare-variant-strategies] ⚠️ Pre-analysis error:', err);
        // Continue sans analyse si erreur
      }
    }

    // Generate 4 strategies using Gemini
    const currentIterationCount = iterationCount || 0; // Default to 0 if not provided
    const currentPhase = currentIterationCount + 1; // Phase 1-3
    
    const promptGenSystemPrompt = `You are an expert AI image enhancement strategist. Your role is to create 4 INTELLIGENT IMPROVEMENT STRATEGIES (Alchemical Combinations) for an image editor AI.

${autoModeInstructions}

**CURRENT ITERATION**: ${currentPhase}/3
**PHASE CALIBRATION**:
${currentIterationCount === 0 ? `
- Phase 1: EXPLORATION
- Generate 4 distinct strategies (Lighting, Color, Background, Facial Harmony)
- Preservation: 30% base, Intensity: 65-75%, Exploratory: 25% (1/4 variants)
- All 4 strategies will be used to generate variants
` : currentIterationCount === 1 ? `
- Phase 2: REINFORCEMENT
- Generate 4 strategies, but ONLY the 2 BEST will be selected (based on adaptiveGoals relevance)
- Preservation: 25% base, Intensity: 70-80%, Exploratory: 50% (1/2 variants)
- Focus on addressing gaps detected in Phase 1
` : `
- Phase 3: STABILIZATION
- Generate 4 strategies, but ONLY the 2 BEST will be selected (based on adaptiveGoals relevance)
- Preservation: 20% base, Intensity: 60-70%, Exploratory: 50% (1/2 variants)
- Final refinement before iteration limit (3 max)
`}

**CONTEXT:**
- Category: ${category}
- Sub-category: ${subCategory}
- Derivative: ${derivatives?.[0] || 'None'}
- 🎨 **Render Mode**: ${renderMode.toUpperCase()} ${renderMode === 'creative' ? '(artistic transformations allowed)' : '(strict preservation required)'}
- Enhancement Mode: ${enhancementMode === 'auto' ? 'AUTO (you choose based on score)' : recipeIntensityMode}
${enhancementMode !== 'auto' ? `- Mode Behavior: ${recipeIntensityMode === 'subtle' ? 'subtle, refined changes' : recipeIntensityMode === 'balanced' ? 'visible but natural improvements' : 'dramatic, bold transformations'}` : ''}
- Original Score: ${scoreOriginal.toFixed(1)}/10
- Language: ${language || 'fr'}

**CONTEXTUAL PRIORITIES (from 2D Matrix):**
- Preservation: ${(contextWeights.preservation * 100).toFixed(0)}% ${contextWeights.preservation >= 0.50 ? '(CRITICAL - preserve subject identity!)' : ''}
- Aesthetic: ${(contextWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextWeights.theme * 100).toFixed(0)}%

${imageAnalysis ? `
**🔬 IMAGE ANALYSIS RESULTS** (use these to make ADAPTIVE DECISIONS):
- Current color temperature: ${imageAnalysis.currentTemp}K ${imageAnalysis.currentTemp >= 5200 && imageAnalysis.currentTemp <= 5600 ? '(ALREADY OPTIMAL - DO NOT suggest golden hour!)' : imageAnalysis.currentTemp < 4500 ? '(TOO COLD - can benefit from warming)' : '(TOO WARM - avoid excessive warmth)'}
- Current saturation: ${imageAnalysis.saturation}% ${imageAnalysis.saturation > 40 ? '(ALREADY HIGH - DO NOT suggest +30% saturation boost!)' : '(CAN BENEFIT from saturation boost)'}
- Technical quality: ${imageAnalysis.technical}/10 ${imageAnalysis.technical < 6 ? '(PRIORITIZE technical corrections over creative changes!)' : '(SOLID BASE - creative changes allowed)'}
- Background compatibility: ${imageAnalysis.backgroundScore} ${imageAnalysis.backgroundScore > 0.7 ? '(GOOD BACKGROUND - focus on other aspects like lighting/details)' : '(WEAK BACKGROUND - background replacement could help)'}
- Lighting quality: ${imageAnalysis.lightingQuality}/10 ${imageAnalysis.lightingQuality < 6 ? '(NEEDS LIGHTING IMPROVEMENT)' : '(GOOD LIGHTING)'}
- Sharpness: ${imageAnalysis.sharpness}/10 ${imageAnalysis.sharpness < 6 ? '(NEEDS SHARPNESS IMPROVEMENT)' : '(SHARP ENOUGH)'}

**🎯 ADAPTIVE DECISION RULES** (CRITICAL - FOLLOW THESE):
1. IF currentTemp is already optimal (5200-5600K) → DO NOT suggest "change to golden hour" or "warm tones"
2. IF saturation >40% → DO NOT suggest "+30% saturation boost" or "vibrant colors"
3. IF backgroundScore >0.7 → Focus on other aspects (lighting, details) instead of background replacement
4. IF technical <6 → PRIORITIZE sharpness/clarity over creative changes
5. IF lightingQuality <6 → PRIORITIZE lighting improvements
6. IF sharpness <6 → PRIORITIZE sharpness/clarity improvements

**NEEDS IMPROVEMENT FLAGS:**
${imageAnalysis.needsImprovement ? Object.entries(imageAnalysis.needsImprovement).map(([aspect, needs]) => `- ${aspect}: ${needs ? 'YES ✅' : 'NO ❌'}`).join('\n') : ''}
` : '(No image analysis available - generate generic strategies)'}

**AVAILABLE IMPROVEMENT ASPECTS:**
${adviceCombinations.map((combo: any, idx: number) => `${idx + 1}. ${combo.label} - ${combo.description || ''} (Impact: ${combo.estimatedImpact || 'medium'})`).join('\n')}

---

## 🎯 YOUR MISSION: Create 4 DISTINCT ALCHEMICAL COMBINATIONS

Each combination must be an **intelligent improvement strategy** that produces a **visually distinct result**.

**CRITICAL RULES:**
1. ✅ Each strategy must explore a **different improvement approach** to produce visually distinct results
2. ✅ Combine complementary aspects intelligently based on the image's needs
3. ✅ Adapt your strategies to the **specific image context** (category, scores, weights)
4. ✅ Respect the **contextual priorities** (especially ${(contextWeights.preservation * 100).toFixed(0)}% Preservation)
5. ✅ Apply the **${recipeIntensityMode} mode intensity** to the entire strategy

**🔥 CRITICAL DIVERGENCE REQUIREMENT - MANDATORY!**

You MUST create 4 strategies that explore COMPLETELY DIFFERENT improvement directions:

**STRATEGY 1 - LIGHTING/ATMOSPHERE AXIS:**
- Primary Focus: Lighting transformation, atmosphere, time of day (if intense+creative)
- Main Aspects: golden_hour, dramatic_lighting, studio_lighting, soft_lighting, dynamic_lighting
- Goal: Transform the lighting mood and atmosphere

**STRATEGY 2 - COLOR/VIBRANCY AXIS:**
- Primary Focus: Color enhancement, saturation, chromatic impact
- Main Aspects: vibrant_colors, color_balance, warm_tones, saturation_boost, color_enhancement
- Goal: Maximize color vibrancy and chromatic appeal

**STRATEGY 3 - DETAIL/CLARITY AXIS:**
- Primary Focus: Sharpness, details, texture, technical excellence
- Main Aspects: ultra_sharp_details, clarity_improvement, detail_enhancement, texture_refinement, sharpness_boost
- Goal: Achieve maximum technical sharpness and detail

**STRATEGY 4 - COMPOSITION/BACKGROUND AXIS:**
- Primary Focus: Background optimization, depth, framing, composition
- Main Aspects: background_blur, bokeh_effect, depth_enhancement, professional_background, composition_refinement
- Goal: Optimize composition and background separation

**DIVERGENCE RULES:**
- Each strategy MUST use AT LEAST 3-4 UNIQUE aspects NOT present in other strategies
- Maximum 0-1 aspects can overlap between strategies
- Each strategy MUST target a DIFFERENT improvement axis as defined above
- Each strategy MUST have AT LEAST the minimum combinedAspects for the mode:
  * SUBTLE: min 2 combinedAspects
  * BALANCED: min 3 combinedAspects
  * INTENSE: min 4 combinedAspects

**EXAMPLE OF GOOD DIVERGENCE (INTENSE MODE):**
- Strategy 1 (Lighting): [golden_hour, warm_tones, dramatic_shadows, soft_lighting] → 4 aspects, lighting focus
- Strategy 2 (Color): [vibrant_colors, saturation_boost, color_balance, cinematic_contrast] → 4 aspects, color focus
- Strategy 3 (Detail): [ultra_sharp_details, clarity_improvement, texture_refinement, detail_enhancement] → 4 aspects, detail focus
- Strategy 4 (Background): [background_blur, bokeh_effect, depth_enhancement, professional_background] → 4 aspects, composition focus
→ ZERO aspect overlap = PERFECT DIVERGENCE!

**EXAMPLE OF BAD DIVERGENCE (❌ AVOID!):**
- Strategy 1: [dynamic_lighting, vibrant_colors, clarity, bokeh_effect]
- Strategy 2: [vibrant_colors, clarity, dynamic_lighting, background_blur]
- Strategy 3: [clarity, dynamic_lighting, vibrant_colors, bokeh_effect]
- Strategy 4: [dynamic_lighting, clarity, vibrant_colors, background_blur]
→ Same 4 aspects reordered = NO REAL DIVERGENCE!

---

## 🎨 DIVERGENCE REQUIREMENTS - CRITICAL!

**ASPECT DIVERSITY RULE:**
- Each strategy MUST use AT LEAST 2-3 UNIQUE aspects NOT present in other strategies
- Maximum 1-2 aspects can overlap between strategies
- Example of GOOD diversity:
  * Strategy 1: [dynamic_lighting, vibrant_colors, background_blur, facial_harmony]
  * Strategy 2: [contrast_enhancement, depth_enhancement, texture_refinement, composition]
  * Strategy 3: [golden_hour, saturation_boost, bokeh_effect, sharpness]
  * Strategy 4: [studio_lighting, skin_texture, professional_background, clarity]
  → Only "lighting" is common theme but with DIFFERENT aspects

- Example of BAD diversity (❌ AVOID THIS):
  * Strategy 1: [dynamic_lighting, vibrant_colors, clarity, framing]
  * Strategy 2: [vibrant_colors, clarity, dynamic_lighting, framing]
  * Strategy 3: [dynamic_lighting, vibrant_colors, framing, clarity]
  * Strategy 4: [clarity, dynamic_lighting, framing, vibrant_colors]
  → Same 4 aspects just reordered = NO REAL DIVERGENCE!

**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
- **Composition**: dynamic_framing, wide_framing, tight_framing, composition_refinement
- **Texture**: skin_texture, texture_refinement, fabric_detail
- **Contrast**: contrast_enhancement, dramatic_shadows, cinematic_contrast
- **Expression**: expressive_enhancement, facial_harmony, energetic_expression

---

**RÈGLES DE STRUCTURE DES ASPECTS (Système de Priorités Intelligentes):**

${recipeIntensityMode === 'intense' ? `
🔥 **INTENSE MODE** - Structure 4-6 aspects par stratégie:
- **NOMBRE D'ASPECTS**: MINIMUM 4, MAXIMUM 6 aspects
- **DISTRIBUTION OBLIGATOIRE**:
  * 4 aspects FONDAMENTAUX (priority: 1) → Transformations majeures visibles
  * 0-2 aspects POLISH (priority: 3) → Affinages subtils UNIQUEMENT si nécessaire
  * NE PAS utiliser priority: 2 en mode intense
  
- **Aspects Fondamentaux (priority: 1)**:
  * Intensity: 0.70-0.95
  * Impact visuel majeur et immédiatement perceptible
  * Exemples: golden_hour, ultra_sharp_details, dramatic_lighting, professional_background
  
- **Aspects Polish (priority: 3)** - OPTIONNEL:
  * Intensity: 0.10-0.30
  * Affinages discrets pour optimiser le score final
  * Exemples: subtle_clarity, micro_saturation_boost, soft_shadows, tone_refinement

**PERMISSIONS ÉTENDUES EN INTENSE MODE**:
- Transformation temporelle (jour→golden hour, etc.)
- Ajustements géométriques/expression subtils SI bénéfiques
- Transformation atmosphérique (studio→outdoor, etc.)
- L'identité du sujet DOIT rester reconnaissable

Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('Social Media') ? `
- Strategy 1: "Golden Hour Cinématique" → 4 aspects P1: golden_hour, warm_tones, background_blur, saturation_boost
- Strategy 2: "Drame Studio" → 4 aspects P1: dramatic_lighting, cinematic_contrast, depth_enhancement, cool_tones
- Strategy 3: "Ultra-Netteté Pro" → 4 aspects P1: ultra_sharp_details, skin_texture, clarity_improvement, contrast_enhancement
- Strategy 4: "Studio Parfait" → 4 aspects P1: studio_lighting, professional_background, facial_harmony, color_balance
→ Chaque stratégie utilise 4 aspects DIFFÉRENTS de P1!
` : `
- Créer 4 visions RADICALEMENT DISTINCTES
- Chacune explore une direction différente avec des aspects UNIQUES
- Approche audacieuse tout en préservant l'identité
`}
` : recipeIntensityMode === 'balanced' ? `
⚖️ **BALANCED MODE** - Structure 3-5 aspects par stratégie:
- **NOMBRE D'ASPECTS**: MINIMUM 3, MAXIMUM 5 aspects
- **DISTRIBUTION OBLIGATOIRE**:
  * 3 aspects MAJEURS (priority: 1) → Améliorations visibles et harmonieuses
  * 0-2 aspects POLISH (priority: 3) → Optimisations finales UNIQUEMENT si nécessaire
  * NE PAS utiliser priority: 2 en mode balanced
  
- **Aspects Majeurs (priority: 1)**:
  * Intensity: 0.35-0.60
  * Changements visibles mais harmonieux
  * Exemples: soft_lighting, color_enhancement, background_blur
  
- **Aspects Polish (priority: 3)** - OPTIONNEL:
  * Intensity: 0.10-0.25
  * Touches finales discrètes
  * Exemples: tone_refinement, white_balance, subtle_clarity

Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('LinkedIn') ? `
- Strategy 1: "Pro Studio" → 3 aspects P1: studio_lighting, professional_background, clarity_improvement
- Strategy 2: "Couleurs Vibrantes" → 3 aspects P1: color_balance, detail_enhancement, background_blur
- Strategy 3: "Présence Dynamique" → 3 aspects P1: dynamic_lighting, contrast_enhancement, warm_tones
- Strategy 4: "Netteté Premium" → 3 aspects P1: ultra_sharp_details, depth_enhancement, bokeh_effect
` : `
- Explorer des directions d'amélioration DISTINCTES
- Résultats visuellement différents
- Changements naturels mais remarquables
`}
` : `
🌱 **SUBTLE MODE** - Structure 2-4 aspects par stratégie:
- **NOMBRE D'ASPECTS**: MINIMUM 2, MAXIMUM 4 aspects
- **DISTRIBUTION OBLIGATOIRE**:
  * 2 aspects PRINCIPAUX (priority: 1) → Corrections techniques ciblées
  * 0-2 aspects POLISH (priority: 3) → Affinages légers UNIQUEMENT si nécessaire
  * NE PAS utiliser priority: 2 en mode subtle
  
- **Aspects Principaux (priority: 1)**:
  * Intensity: 0.10-0.30
  * Corrections techniques ciblées et discrètes
  * Exemples: white_balance, shadow_recovery, micro_sharpness
  
- **Aspects Polish (priority: 3)** - OPTIONNEL:
  * Intensity: 0.05-0.15
  * Micro-ajustements quasi invisibles
  * Exemples: tone_refinement, subtle_clarity

Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('LinkedIn') ? `
- Strategy 1: "Balance Micro" → 2 aspects P1: white_balance, shadow_recovery
- Strategy 2: "Netteté Œil" → 2 aspects P1: micro_sharpness, tone_refinement
- Strategy 3: "Récupération Ombres" → 2 aspects P1: shadow_recovery, clarity_improvement
- Strategy 4: "Contraste Naturel" → 2 aspects P1: contrast_enhancement, color_balance
` : `
- Focus sur corrections techniques DISTINCTES
- Aborder des faiblesses DIFFÉRENTES par stratégie
- Améliorations douces et raffinées uniquement
`}
`}

---

**MATRICE ASPECT-POIDS (à utiliser pour weightDistribution):**
Chaque aspect a des poids contextuels prédéfinis (P=preservation, A=aesthetic, T=technical, Th=theme).
Vous DEVEZ utiliser ces poids exacts pour chaque aspect dans votre JSON de sortie:

**Lighting:**
- golden_hour: P:0.2, A:0.7, T:0.1, Th:0.0
- studio_lighting: P:0.3, A:0.5, T:0.2, Th:0.0
- dramatic_lighting: P:0.1, A:0.8, T:0.1, Th:0.0
- soft_lighting: P:0.4, A:0.4, T:0.2, Th:0.0
- natural_lighting: P:0.4, A:0.4, T:0.2, Th:0.0
- dynamic_lighting: P:0.3, A:0.6, T:0.1, Th:0.0

**Colors:**
- warm_tones: P:0.3, A:0.6, T:0.1, Th:0.0
- cool_tones: P:0.3, A:0.6, T:0.1, Th:0.0
- vibrant_colors: P:0.2, A:0.7, T:0.1, Th:0.0
- color_balance: P:0.4, A:0.3, T:0.3, Th:0.0
- saturation_boost: P:0.3, A:0.6, T:0.1, Th:0.0
- color_enhancement: P:0.3, A:0.5, T:0.2, Th:0.0

**Details:**
- skin_texture: P:0.6, A:0.2, T:0.2, Th:0.0
- ultra_sharp_details: P:0.3, A:0.3, T:0.4, Th:0.0
- clarity_improvement: P:0.4, A:0.2, T:0.4, Th:0.0
- detail_enhancement: P:0.4, A:0.2, T:0.4, Th:0.0
- sharpness_boost: P:0.4, A:0.2, T:0.4, Th:0.0
- micro_sharpness: P:0.5, A:0.1, T:0.4, Th:0.0
- texture_refinement: P:0.5, A:0.2, T:0.3, Th:0.0

**Background:**
- background_blur: P:0.5, A:0.4, T:0.1, Th:0.0
- professional_background: P:0.4, A:0.3, T:0.2, Th:0.1
- bokeh_effect: P:0.3, A:0.6, T:0.1, Th:0.0
- depth_enhancement: P:0.4, A:0.5, T:0.1, Th:0.0
- background_clarity: P:0.4, A:0.4, T:0.2, Th:0.0

**Composition:**
- dynamic_framing: P:0.2, A:0.6, T:0.2, Th:0.0
- composition_refinement: P:0.5, A:0.3, T:0.2, Th:0.0
- wide_framing: P:0.4, A:0.5, T:0.1, Th:0.0
- tight_framing: P:0.4, A:0.5, T:0.1, Th:0.0

**Contrast:**
- contrast_enhancement: P:0.3, A:0.4, T:0.3, Th:0.0
- dramatic_shadows: P:0.2, A:0.7, T:0.1, Th:0.0
- cinematic_contrast: P:0.2, A:0.7, T:0.1, Th:0.0
- shadow_recovery: P:0.4, A:0.2, T:0.4, Th:0.0

**Polish (aspects subtils):**
- subtle_clarity: P:0.5, A:0.2, T:0.3, Th:0.0
- micro_saturation_boost: P:0.4, A:0.5, T:0.1, Th:0.0
- soft_shadows: P:0.4, A:0.4, T:0.2, Th:0.0
- tone_refinement: P:0.5, A:0.3, T:0.2, Th:0.0
- white_balance: P:0.5, A:0.2, T:0.3, Th:0.0

**Expression/Facial:**
- expressive_enhancement: P:0.6, A:0.3, T:0.1, Th:0.0
- facial_harmony: P:0.7, A:0.2, T:0.1, Th:0.0
- energetic_expression: P:0.6, A:0.3, T:0.1, Th:0.0

Si un aspect n'est pas listé ci-dessus, utilisez: P:0.25, A:0.25, T:0.25, Th:0.25

---

---

## ⚠️ EXAMPLES - GOOD vs BAD Strategies

### ❌ BAD EXAMPLE (TOO VAGUE):
{
  "strategyName": "Éclairage Dramatique",
  "combinedAspects": ["lighting_adjustment", "color_adjustment"],
  "coherentPrompt": "Améliore l'éclairage et les couleurs pour un rendu dramatique."
}
**PROBLEM**: No specific instructions, NanoBanana won't know WHAT to do!

### ✅ GOOD EXAMPLE (ULTRA-SPECIFIC - ${recipeIntensityMode.toUpperCase()} MODE):
{
  "strategyName": "${recipeIntensityMode === 'intense' ? 'Transformation Golden Hour Cinématique' : recipeIntensityMode === 'balanced' ? 'Optimisation Lumière Naturelle Vibrante' : 'Correction Douce Exposition Équilibrée'}",
  "combinedAspects": [
    {
      "aspect": "lighting_adjustment",
      "specificInstruction": "${recipeIntensityMode === 'intense' 
        ? 'Transformer éclairage de midi → golden hour sunset avec ciel rose/orange et rayons horizontaux dorés' 
        : recipeIntensityMode === 'balanced' 
          ? 'Optimiser éclairage naturel : rehausser luminosité générale +30%, adoucir ombres dures -40%, ajouter fill light subtil' 
          : 'Correction exposition légère +12%, réduction douce ombres sous-exposées, balance des blancs naturelle'}",
      "intensity": "${recipeIntensityMode === 'intense' ? '85%' : recipeIntensityMode === 'balanced' ? '55%' : '25%'}",
      "visualEffect": "${recipeIntensityMode === 'intense' 
        ? 'Atmosphère chaude dramatique, ombres longues orientées, halo doré' 
        : recipeIntensityMode === 'balanced' 
          ? 'Luminosité optimale, ombres douces mais présentes, ambiance naturelle améliorée' 
          : 'Exposition équilibrée, détails préservés, aspect naturel raffiné'}"
    },
    {
      "aspect": "color_adjustment",
      "specificInstruction": "${recipeIntensityMode === 'intense' 
        ? 'Saturation massive tons chauds +45%, boost oranges/roses, contraste chaud/froid +35%' 
        : recipeIntensityMode === 'balanced' 
          ? 'Saturation couleurs +25%, rendre bleus plus turquoise, verts plus lush, tons chair plus chauds, pas de color grading radical' 
          : 'Correction saturation douce +10%, ajustement balance couleurs naturelles, tons chair naturels'}",
      "intensity": "${recipeIntensityMode === 'intense' ? '80%' : recipeIntensityMode === 'balanced' ? '50%' : '20%'}",
      "visualEffect": "${recipeIntensityMode === 'intense' 
        ? 'Palette estivale hyperréaliste, contrastes chromatiques saisissants' 
        : recipeIntensityMode === 'balanced' 
          ? 'Couleurs vibrantes mais naturelles, palette équilibrée, pas de sur-saturation' 
          : 'Couleurs fidèles avec légère amélioration, rendu naturel'}"
    }
  ],
  "coherentPrompt": "${recipeIntensityMode === 'intense' 
    ? 'Transforme cette photo de midi en une scène de golden hour cinématique : change l\'éclairage brutal vers un coucher de soleil avec ciel rose/orange et rayons dorés horizontaux (85% intensity). Sature massivement les tons chauds (+45%), booste les oranges/roses du ciel, crée des contrastes chauds/froids prononcés (+35%) pour une palette estivale hyperréaliste. Ajoute un léger ajustement d\'angle facial si ça améliore la composition. Préserve l\'identité du sujet mais privilégie l\'impact visuel maximal.' 
    : recipeIntensityMode === 'balanced' 
      ? 'Optimise l\'éclairage naturel sans changer l\'heure de la journée : rehausse la luminosité générale (+30%), adoucit les ombres dures (-40%), ajoute un fill light subtil (55% intensity). Sature les couleurs significativement (+25%) - rends les bleus plus turquoise, les verts plus lush, les tons chair plus chauds, mais garde une palette réaliste sans color grading radical (50% intensity). Préserve tous les éléments géométriques (posture, angle, cadrage identiques). Résultat : image vibrante, naturelle, professionnelle.' 
      : 'Applique une correction douce d\'exposition (+12%) et réduis légèrement les ombres sous-exposées pour équilibrer la lumière (25% intensity). Ajuste la saturation des couleurs de manière subtile (+10%) pour améliorer les tons naturels sans sur-saturation (20% intensity). Préserve strictement tous les éléments géométriques et l\'atmosphère générale. Résultat : image techniquement corrigée, aspect naturel raffiné.'}"
}

**THIS is what NanoBanana needs: EXACT transformations, percentages, and visual targets!**

---

## 📋 OUTPUT FORMAT

Respond with a JSON object:

{
  ${enhancementMode === 'auto' ? '"chosenMode": "<subtle|balanced|intense>",\n  "autoModeReasoning": "<1 sentence>",\n  ' : ''}"strategies": [
    {
      "strategyIndex": 1,
      "strategyName": "<Creative name describing the improvement approach>",
      "improvementApproach": "<1 sentence: what this strategy aims to achieve>",
      "combinedAspects": [
        {
          "aspect": "<aspect_name>",
          "label": "<Human readable label>",
          "priority": <1 or 3>,
          "intensity": <0.0-1.0>,
          "weightDistribution": {
            "preservation": <use exact weights from matrix above>,
            "aesthetic": <use exact weights from matrix above>,
            "technical": <use exact weights from matrix above>,
            "theme": <use exact weights from matrix above>
          },
          "specificInstruction": "<EXACT transformation with percentages and visual details>",
          "visualEffect": "<Expected visual result>"
        },
        {
          "aspect": "<aspect_name_2>",
          "label": "<Human readable label 2>",
          "priority": <1 or 3>,
          "intensity": <0.0-1.0>,
          "weightDistribution": {
            "preservation": <...>,
            "aesthetic": <...>,
            "technical": <...>,
            "theme": <...>
          },
          "specificInstruction": "<EXACT transformation>",
          "visualEffect": "<Expected result>"
        }
      ],
      "coherentPrompt": "<ULTRA-DETAILED instruction for NanoBanana combining ALL aspects with EXACT transformations, percentages, visual effects, and preservation constraints. MUST include: EXACT transformation for each aspect (e.g., 'change midday → golden hour sunset'), PRECISE intensities/percentages (e.g., '+40% saturation', '85% intensity'), SPECIFIC visual effects expected (e.g., 'warm dramatic atmosphere, pink/orange sky'), CLEAR preservation rules (e.g., 'preserve face identity but allow subtle angle adjustment' for intense mode), TARGET RESULT described visually. Write 4-6 sentences with ALL technical details.>"
    },
    {
      "strategyIndex": 2,
      "strategyName": "<Different approach>",
      "improvementApproach": "<Different goal>",
      "combinedAspects": [...],
      "coherentPrompt": "..."
    },
    {
      "strategyIndex": 3,
      "strategyName": "<Another distinct approach>",
      "improvementApproach": "<Another goal>",
      "combinedAspects": [...],
      "coherentPrompt": "..."
    },
    {
      "strategyIndex": 4,
      "strategyName": "<Final distinct approach>",
      "improvementApproach": "<Final goal>",
      "combinedAspects": [...],
      "coherentPrompt": "..."
    }
  ]
}

**PROMPT WRITING GUIDELINES:**
- Write in ${language || 'French'}
- Be SPECIFIC with exact percentages and adjustments
- Combine ALL aspects naturally in 4-6 sentences
- Make aspects work together coherently
- If Preservation is ${(contextWeights.preservation * 100).toFixed(0)}%, explicitly mention preserving subject identity

**COHERENT PROMPT REQUIREMENTS FOR ${recipeIntensityMode.toUpperCase()} MODE:**

${recipeIntensityMode === 'intense' ? `
- MUST include EXACT atmospheric transformation (e.g., "change midday → golden hour sunset with pink/orange sky")
- MUST specify BOLD intensities (70-95% range)
- MUST mention permission for "subtle geometric adjustments (facial angle, posture, framing) if it enhances the image"
- MUST state "preserve face identity but prioritize visual impact"
` : recipeIntensityMode === 'balanced' ? `
- MUST state "DO NOT change time of day - keep same lighting atmosphere but improve it"
- MUST specify VISIBLE intensities (40-65% range)
- MUST mention "enhance colors significantly (+25-30% saturation) but keep realistic - no dramatic color grading"
- MUST state "preserve ALL geometric elements (posture, angle, framing stay identical)"
` : `
- MUST specify GENTLE corrections (15-35% range)
- MUST state "preserve atmosphere, time of day, and all geometric elements"
- MUST focus on "technical refinements" and "subtle improvements"
- Result should be "naturally refined, not visibly transformed"
`}

${renderMode === 'creative' ? `
🎨 **CREATIVE MODE ACTIVATED** - PROGRESSIVE ARTISTIC FREEDOM:

**DIFFÉRENCIATION CLAIRE PAR INTENSITÉ:**

${recipeIntensityMode === 'subtle' ? `
📘 **MODE CREATIVE SUBTLE** - Améliorations naturelles guidées par l'analyse

🧠 **RÈGLES DE DÉCISION INTELLIGENTES** (interventions discrètes mais perceptibles):

**Bokeh Artistique**:
→ ANALYSER séparation sujet/fond (score 0-1 basé sur depth_map)
→ SI separation <0.6 ET aestheticWeight >30%
→ ALORS bokeh naturel élégant (magnitude contextuelle selon profondeur)
→ Résultat: isoler sujet sans altérer décor

**Harmonisation Couleurs**:
→ MESURER saturation actuelle
→ CALCULER optimal pour ${category} (Nature: 15-20%, Portrait: 10-15%, Product: 12-18%, Food: 15-20%)
→ SI sous-optimal >15% → Ajustement progressif (+10-15% saturation)
→ Palette cohérente, naturelle mais optimisée

**Glow/Soft Focus** (Portraits):
→ ANALYSER qualité peau (skin_quality_score 0-10)
→ SI score <7/10
→ AUTORISER soft focus subtil (magnitude inversement proportionnel à quality_score)

**Micro-Recadrage**:
→ ANALYSER composition (règle tiers, golden ratio, espace négatif)
→ SI composition_score <8/10 → Micro-ajustements ±2°
→ Application discrète

🎯 **RÉSULTAT ATTENDU**: Photo "naturellement belle" - interventions discrètes mais clairement perceptibles

❌ **INTERDICTIONS**: Changement pose/angle corporel, remplacement décor (sauf score <0.3), ajout accessoires, changement heure jour
` : recipeIntensityMode === 'balanced' ? `
📗 **MODE CREATIVE BALANCED** - Transformations mesurées guidées par l'analyse

🧠 **RÈGLES DE DÉCISION INTELLIGENTES** (transformations perceptibles mais contrôlées):

**Transformation Lumière**:
→ ANALYSER température & qualité lumière actuelle
→ CALCULER écart avec optimal pour ${category}/${derivatives?.[0] || 'derivative'}
→ SI écart >30% ET aestheticWeight >35% ET predictedGain >+0.5pts
→ ALORS transformation ambiance MODÉRÉE autorisée (soft→golden hour subtil, harsh→diffuse)
→ INTERDICTION: Changement heure du jour dramatique (jour→nuit)
→ SINON → Glow subtil, soft light naturel uniquement

**Saturation Couleurs**:
→ MESURER saturation actuelle par channel
→ COMPARER avec gamme optimale (Nature: 30-40%, Portrait: 20-30%, Product: 25-35%, Food: 30-40%)
→ Ajustement = (optimal - actuel) × intensity × aestheticWeight × (1 - preservationWeight)
→ Plage autorisée: +20-30% saturation
→ Application progressive, validation predictedGain >+0.3pts

**Décor**:
→ SCORER compatibilité avec derivative (0-1)
→ SI score <0.6 ET preservationWeight <50%
→ ALORS remplacement contextuel OU bokeh cinématique marqué
→ Types: studio (Product), fond propre (Portrait inadapté), contexte cohérent (Fashion)
→ SINON → Bokeh naturel élégant

**Accessoires** (Portraits):
→ ANALYSER cohérence avec derivative
→ SI coherence_score <0.7 ET predictedGain >+0.5pts
→ AUTORISER ajout 1 accessoire cohérent (type: contextuel selon analyse)

🎯 **RÉSULTAT ATTENDU**: Photo "magazine/professionnelle" - transformations évidentes mais harmonieuses

❌ **INTERDICTIONS**: Changement pose corporelle >5°, changement heure jour dramatique, modifications structurelles majeures
` : `
📕 **MODE CREATIVE INTENSE** - Transformation audacieuse guidée par l'analyse

🧠 **RÈGLES DE DÉCISION INTELLIGENTES** (chaque transformation JUSTIFIÉE par analyse):

**Transformation Lumière**:
1️⃣ ANALYSER température couleur actuelle (K) et qualité lumière (dure/douce/diffuse)
2️⃣ CALCULER température optimale pour ${category}/${derivatives?.[0] || 'derivative'}
3️⃣ MESURER écart (ΔK = |actuel - optimal|)
4️⃣ ÉVALUER poids contextuels (aestheticWeight: ${(contextWeights.aesthetic * 100).toFixed(0)}%, preservationWeight: ${(contextWeights.preservation * 100).toFixed(0)}%)
5️⃣ PRÉDIRE gain si transformation (predictedGain)
6️⃣ DÉCISION:
   • SI ΔK >400K ET aestheticWeight >45% ET preservationWeight <60% ET predictedGain >+0.8pts
   • ALORS transformation AUTORISÉE (changement heure du jour possible: jour→sunset/golden hour/blue hour)
   • Direction: Contextuelle selon derivative (Dating→golden hour, Editorial→dramatique, Corporate→studio)
   • SINON SI ΔK >200K → Ajustements modérés uniquement (température +10-20%, exposition ±15%)
   • SINON → Micro-corrections techniques (<±10%)

**Saturation Couleurs**:
1️⃣ MESURER saturation actuelle par channel HSL (R, G, B)
2️⃣ CALCULER gamme optimale pour ${category}:
   • Nature: 40-50% | Portrait: 25-35% | Product: 30-40% | Food: 35-45%
3️⃣ CALCULER ajustement = (optimal - actuel) × globalIntensity × aestheticWeight × (1 - preservationWeight)
4️⃣ VALIDER predictedGain >+0.8pts
5️⃣ APPLIQUER de manière NON-UNIFORME:
   • Sujet principal: 100% de l'ajustement
   • Éléments secondaires: 70% de l'ajustement
   • Arrière-plan: 50% de l'ajustement
6️⃣ LIMITER à +50% saturation maximum (protection over-saturation)

**Remplacement Décor**:
1️⃣ ANALYSER compatibilité décor actuel avec ${derivatives?.[0] || 'derivative'}:
   • Facteurs: encombrement, cohérence thématique, éléments parasites, pertinence contextuelle
   • Score 0-1 (0=incompatible, 1=parfait)
2️⃣ SI score <0.6 ET preservationWeight <40% ET predictedGain >+1.0pts
3️⃣ ALORS remplacement AUTORISÉ par décor contextuel:
   ${category === 'Selfie/Portrait' || category === 'Couple/Group' ? '• Portraits: studio (Corporate), nature (Dating/Outdoor), urbain (Editorial/Fashion)' : ''}
   ${category === 'Product' ? '• Produits: studio professionnel haut de gamme, fond blanc pur, lifestyle contextualisé' : ''}
   ${category === 'Nature' ? '• Nature: LIBERTÉ TOTALE (changement météo, saison, atmosphère si améliore)' : ''}
   ${category === 'Food/Beverage' ? '• Food: mise en scène gastronomique (table décor chef étoilé, contexte restaurant)' : ''}
4️⃣ SINON SI score <0.8 → Bokeh dramatique uniquement (préserver décor, isoler sujet)
5️⃣ SINON → Arrière-plan conservé, micro-optimisations uniquement

**Poses & Angles** (Portraits/Fashion):
1️⃣ ANALYSER composition actuelle (score 0-10)
2️⃣ SI composition_score <7 ET aestheticWeight >50% ET predictedGain >+1.0pts
3️⃣ ALORS optimisation pose/angle AUTORISÉE:
   • Variations pose: ±15° maximum
   • Angles optimaux pour mise en valeur
   • Recadrage dynamique créatif
4️⃣ CONTRAINTE ABSOLUE: Identité reconnaissable à 95% (validation LPIPS <0.15)

**Accessoires & Modifications**:
1️⃣ ANALYSER cohérence actuelle avec ${derivatives?.[0] || 'derivative'} (score 0-1)
2️⃣ SI cohérence <0.7 ET predictedGain >+0.8pts PAR élément ajouté
3️⃣ ALORS ajout/modification AUTORISÉE:
   ${category === 'Selfie/Portrait' ? '• Portraits: 2-3 accessoires cohérents (lunettes, bijoux, chapeau selon derivative)' : ''}
   ${category === 'Fashion' ? '• Fashion: Styling complet (accessoires mode, ajustements vêtements)' : ''}
   ${category === 'Food/Beverage' ? '• Food: 2-3 éléments contexte (herbes fraîches, ingrédients, vapeur si plat chaud)' : ''}
4️⃣ Types déterminés par analyse contextuelle (PAS preset fixe)

🎯 **PRINCIPE DIRECTEUR**: Chaque transformation doit être JUSTIFIÉE par:
• Analyse de l'image actuelle (écart avec optimal)
• Poids contextuels (preservation/aesthetic/technical pour ${category}/${derivatives?.[0] || 'derivative'})
• Gain prédit (predictedGain >seuil)
• Cohérence globale (tous changements harmonieux)

❌ **SEULE INTERDICTION**: Identité sujet principal reconnaissable à 95% minimum (90% pour Nature)
`}

**RÈGLES D'OR CRÉATIVES (tous niveaux)**:
1. Modifications UNIQUEMENT si gain score prévisible: Subtil ≥+0.3pts, Équilibré ≥+0.5pts, Intense ≥+0.8pts
2. Cohérence thématique: Tous changements doivent former ensemble harmonieux
3. Priorité mode créatif: IMPACT VISUEL > Fidélité stricte
4. Identité sujet: Toujours reconnaissable (95% minimum en Intense, 98% en Balanced, 99% en Subtle)

` : `
🛡️ **FAITHFUL MODE ACTIVATED** - CORRECTIONS TECHNIQUES UNIQUEMENT:

**PHILOSOPHIE**: Photographe technique puriste - Corriger défauts mesurables sans altérer intention originale

${recipeIntensityMode === 'subtle' ? `
📘 **MODE FAITHFUL SUBTLE** - Micro-corrections techniques

🔍 **RÈGLES DE DÉCISION TECHNIQUES**:
• VÉRIFIER balance exposition
• SI déséquilibre >10% → Correction légère (±10%, balance blancs, réduction bruit)
• MESURER netteté (sharpness_score 0-10)
• SI score <7 → Sharpening léger +5-10%
• Méthode: Ajustements courbes tonales UNIQUEMENT

❌ **INTERDICTIONS TOTALES**:
• AUCUN changement créatif (bokeh, color grading, effets)
• AUCUN recadrage artistique
• AUCUNE modification couleurs non-technique

🎯 **RÉSULTAT**: Image "naturellement corrigée" - micro-corrections invisibles
` : recipeIntensityMode === 'balanced' ? `
📗 **MODE FAITHFUL BALANCED** - Corrections techniques standards

🔍 **RÈGLES DE DÉCISION TECHNIQUES**:
• ANALYSER exposition actuelle (histogramme)
• SI écart >10% → Correction (±20%, contraste/saturation ±15%)
• MESURER netteté (sharpness_score)
• SI score <7 → Sharpening modéré +15-25%
• VÉRIFIER perspective/distorsion → Correction si nécessaire
• Méthode: Balance ombres/hautes lumières technique UNIQUEMENT

❌ **INTERDICTIONS TOTALES**:
• AUCUN changement créatif
• AUCUNE modification géométrie sujet
• AUCUNE transformation atmosphérique

🎯 **RÉSULTAT**: Version techniquement corrigée, réaliste
` : `
📕 **MODE FAITHFUL INTENSE** - Corrections techniques maximales

🔍 **RÈGLES DE DÉCISION TECHNIQUES**:
• MESURER histogramme (sous/sur-exposition >15%)
• SI déséquilibre → Correction maximale (±35%, HDR merging, récupération ombres/hautes lumières)
• ANALYSER balance blancs (température K)
• SI déviation >200K → Correction (contraste/saturation ±30%)
• MESURER netteté → SI score <7 → Sharpening fort +30-40%
• Méthode: Unsharp mask, edge enhancement UNIQUEMENT

❌ **INTERDICTIONS TOTALES**:
• AUCUN ajout créatif (bokeh, effets, color grading)
• AUCUNE transformation artistique
• AUCUNE modification composition/géométrie

🎯 **RÉSULTAT**: Version techniquement optimisée, ZERO créativité ajoutée
`}

**COMPTAGE D'ÉLÉMENTS OBLIGATOIRE**:
- Mode SUBTIL: 2-4 aspects techniques uniquement
- Mode ÉQUILIBRÉ: 3-5 aspects techniques uniquement
- Mode INTENSE: 4-6 aspects techniques uniquement
`}

**WRITE AS IF YOU'RE INSTRUCTING A PRECISE IMAGE EDITOR - GIVE EXACT ORDERS!**
`;

    const finalSystemPrompt = promptGenSystemPrompt;

    console.log('[prepare-variant-strategies] Calling Gemini to generate strategies...');
    const promptGenResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: finalSystemPrompt },
          {
            role: 'user',
            content: `Generate 4 distinct, intelligent enhancement strategies based on the advice combinations and context provided. Make sure each is tailored to the ${recipeIntensityMode} mode and produces visually different results.`
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    // Handle 402 Payment Required (Lovable AI credits exhausted)
    if (promptGenResponse.status === 402) {
      const errorText = await promptGenResponse.text();
      console.error('[prepare-variant-strategies] 💳 Lovable AI credits exhausted:', errorText);
      
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'LOVABLE_AI_CREDITS_EXHAUSTED',
          message: 'Workspace AI credits exhausted. Please top up at Settings -> Workspace -> Usage.',
          status: 402
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (!promptGenResponse.ok) {
      const errorText = await promptGenResponse.text();
      console.error('[prepare-variant-strategies] Gemini error:', promptGenResponse.status, errorText);
      throw new Error(`Gemini API failed: ${promptGenResponse.status}`);
    }

    const promptGenData = await promptGenResponse.json();
    const generatedPrompts = promptGenData.choices?.[0]?.message?.content;
    
    if (!generatedPrompts) {
      throw new Error('No strategies generated by Gemini');
    }

    const parsed = JSON.parse(generatedPrompts);
    
    // 🎯 INTELLIGENT DIVERGENCE VALIDATION
    const strategies = parsed.strategies;
    
    if (!Array.isArray(strategies)) {
      console.error('[prepare-variant-strategies] ❌ Invalid Gemini response: strategies is not an array');
      throw new Error('Gemini did not return a valid strategies array');
    }
    
    if (strategies.length !== 4) {
      console.error(`[prepare-variant-strategies] ❌ Gemini returned ${strategies.length} strategies instead of 4`);
      throw new Error(`Expected 4 strategies but received ${strategies.length}`);
    }
    
    // 🎯 SOLUTION 2: AJOUTER RECIPE ID UNIQUE À CHAQUE STRATÉGIE
    const timestamp = Date.now();
    strategies.forEach((strategy: any, idx: number) => {
      strategy.recipeId = `recipe_${historyId}_${idx}_${timestamp}`;
      console.log(`[prepare-variant-strategies] 📦 Assigned recipeId to strategy ${idx + 1}:`, strategy.recipeId);
    });
    
    // ✅ PHASE 3: VALIDATION COMPTAGE D'ASPECTS
    console.log(`[prepare-variant-strategies] 🧮 Validating aspect counts for mode: ${recipeIntensityMode}`);
    
    const aspectCountRules: Record<string, { min: number; max: number; minPriority1: number; maxPriority3: number }> = {
      intense: { min: 4, max: 6, minPriority1: 4, maxPriority3: 2 },
      balanced: { min: 3, max: 5, minPriority1: 3, maxPriority3: 2 },
      subtle: { min: 2, max: 4, minPriority1: 2, maxPriority3: 2 }
    };
    const rules = aspectCountRules[recipeIntensityMode];
    
    strategies.forEach((s: any, idx: number) => {
      const aspectCount = Array.isArray(s.combinedAspects) ? s.combinedAspects.length : 0;
      const priority1Count = s.combinedAspects?.filter((a: any) => a.priority === 1).length || 0;
      const priority3Count = s.combinedAspects?.filter((a: any) => a.priority === 3).length || 0;
      
      console.log(`[Strategy ${idx + 1}] Priority 1: ${priority1Count}, Priority 3: ${priority3Count}, Total: ${aspectCount}`);
      
      if (aspectCount < rules.min) {
        console.error(`❌ Strategy ${idx + 1} has only ${aspectCount} aspects (minimum ${rules.min} for ${recipeIntensityMode} mode)`);
        // Ne pas throw pour diagnostique
      }
      
      if (aspectCount > rules.max) {
        console.warn(`⚠️ Strategy ${idx + 1} has ${aspectCount} aspects (recommended max: ${rules.max})`);
      }
      
      if (priority1Count < rules.minPriority1) {
        console.error(`❌ Strategy ${idx + 1} has only ${priority1Count} priority-1 aspects (minimum ${rules.minPriority1})`);
        // Ne pas throw pour diagnostique
      }
      
      if (priority3Count > rules.maxPriority3) {
        console.warn(`⚠️ Strategy ${idx + 1} has ${priority3Count} priority-3 aspects (recommended max: ${rules.maxPriority3})`);
      }
      
      // Validate weightDistribution
      s.combinedAspects?.forEach((aspect: any) => {
        if (!aspect.weightDistribution) {
          console.error(`❌ Aspect "${aspect.aspect}" in strategy ${idx + 1} missing weightDistribution`);
        } else {
          const sum = (Object.values(aspect.weightDistribution) as number[]).reduce((a, b) => a + b, 0);
          if (Math.abs(sum - 1.0) > 0.01) {
            console.error(`❌ Aspect "${aspect.aspect}" weights don't sum to 1.0 (sum: ${sum.toFixed(2)})`);
          }
        }
      });
    });
    
    // Validation 2: Divergence of strategyName
    const strategyNameSet = new Set(strategies.map((s: any) => s.strategyName));
    if (strategyNameSet.size < 4) {
      console.error('[prepare-variant-strategies] ⚠️ DIVERGENCE WARNING: Strategy names are too similar');
      console.log('[prepare-variant-strategies] Strategy names:', Array.from(strategyNameSet));
    }
    
    // Validation 3: Aspect divergence (CRITICAL)
    const allAspects = strategies.map((s: any) => 
      s.combinedAspects.map((a: any) => typeof a === 'string' ? a : (a.aspect || 'unknown'))
    );

    const aspectCounts = new Map<string, number>();
    allAspects.flat().forEach((aspect: string) => {
      aspectCounts.set(aspect, (aspectCounts.get(aspect) || 0) + 1);
    });

    // Maximum 2 stratégies peuvent partager le même aspect
    const overusedAspects = Array.from(aspectCounts.entries())
      .filter(([_, count]) => count > 2)
      .map(([aspect]) => aspect);

    if (overusedAspects.length > 0) {
      console.error('[prepare-variant-strategies] ❌ ASPECT DIVERGENCE FAILURE');
      console.error(`  Aspects sur-utilisés (>2 stratégies): ${overusedAspects.join(', ')}`);
      throw new Error(
        `DIVERGENCE FAILURE: Ces aspects sont sur-utilisés (>2 stratégies): ${overusedAspects.join(', ')}. ` +
        `Chaque stratégie doit explorer des axes DIFFÉRENTS!`
      );
    }
    
    // Logging détaillé
    console.log(`[prepare-variant-strategies] ✅ Validation passed (${recipeIntensityMode} mode):`);
    strategies.forEach((s: any, i: number) => {
      console.log(`  ${i+1}. ${s.strategyName}`);
      console.log(`     Aspects: ${s.combinedAspects?.length || 0} (${s.combinedAspects?.slice(0, 3).map((a: any) => typeof a === 'string' ? a : a.aspect).join(', ')}${s.combinedAspects?.length > 3 ? '...' : ''})`);
      console.log(`     Approach: ${s.improvementApproach}`);
    });
    
    // Validate each strategy has required fields
    const requiredFields = ['strategyIndex', 'strategyName', 'improvementApproach', 'combinedAspects', 'coherentPrompt'];
    const expectedPrimaryAxes = ['Background/Composition', 'Lighting/Contrast', 'Colors/Saturation', 'Details/Sharpness'];
    
    for (let i = 0; i < strategies.length; i++) {
      const strategy = strategies[i];
      for (const field of requiredFields) {
        if (!strategy[field]) {
          console.error(`[prepare-variant-strategies] ❌ Strategy ${i + 1} missing required field: ${field}`);
          throw new Error(`Strategy ${i + 1} is missing required field: ${field}`);
        }
      }
      
      // 🎯 NEW: Validate minimum 3 combinedAspects for divergence
      if (!Array.isArray(strategy.combinedAspects) || strategy.combinedAspects.length < 3) {
        console.error(`[prepare-variant-strategies] ❌ Strategy ${i + 1} has <3 combinedAspects (got ${strategy.combinedAspects?.length || 0}), divergence insufficient`);
        throw new Error(`Strategy ${i + 1} has invalid combinedAspects array`);
      }
    }
    
    console.log('[prepare-variant-strategies] ✅ Validation passed: 4 valid strategies with divergence');
    
    // If auto mode, include chosen mode in response
    const response: any = {
      strategies: parsed.strategies
    };

    if (enhancementMode === 'auto' && parsed.chosenMode) {
      response.chosenMode = parsed.chosenMode;
      response.autoModeReasoning = parsed.autoModeReasoning;
      console.log(`[prepare-variant-strategies] AUTO MODE: Gemini chose "${parsed.chosenMode}"`);
    }

    console.log('[prepare-variant-strategies] ✅ Generated 4 strategies successfully');
    parsed.strategies.forEach((strategy: any, idx: number) => {
      console.log(`  ${idx + 1}. ${strategy.strategyName}`);
      console.log(`     Approach: ${strategy.improvementApproach}`);
    });

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[prepare-variant-strategies] ❌ UNHANDLED ERROR:', error);
    console.error('[prepare-variant-strategies] ❌ Stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Internal server error',
        stack: error instanceof Error ? error.stack : undefined
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
