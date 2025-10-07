import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getContextualWeights } from "../_shared/contextualWeights.ts";
import { getIntensityMode } from "../_shared/intensityMatrix.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      historyId,
      category, 
      subCategory, 
      derivatives,
      enhancementMode,
      language,
      iterationCount  // 🎯 NEW: Phase tracking
    } = await req.json();
    
    if (!historyId || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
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

    // Get contextual weights
    const contextWeights = getContextualWeights({
      category,
      subCategory,
      derivative: derivatives?.[0]
    });
    
    let recipeIntensityMode = getIntensityMode(enhancementMode);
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
- Enhancement Mode: ${enhancementMode === 'auto' ? 'AUTO (you choose based on score)' : recipeIntensityMode}
${enhancementMode !== 'auto' ? `- Mode Behavior: ${recipeIntensityMode === 'subtle' ? 'subtle, refined changes' : recipeIntensityMode === 'balanced' ? 'visible but natural improvements' : 'dramatic, bold transformations'}` : ''}
- Original Score: ${scoreOriginal.toFixed(1)}/10
- Language: ${language || 'fr'}

**CONTEXTUAL PRIORITIES:**
- Preservation: ${(contextWeights.preservation * 100).toFixed(0)}% ${contextWeights.preservation >= 0.50 ? '(CRITICAL - preserve subject identity!)' : ''}
- Aesthetic: ${(contextWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextWeights.theme * 100).toFixed(0)}%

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

**🔥 CRITICAL DIVERGENCE REQUIREMENT:**
- Each strategy MUST explore a DIFFERENT improvement direction (distinct primary focus)
- Each strategy MUST produce VISUALLY DISTINCT results
- Each strategy MUST have AT LEAST the minimum combinedAspects for the mode:
  * SUBTLE: min 2 combinedAspects
  * BALANCED: min 3 combinedAspects
  * INTENSE: min 4 combinedAspects
- DO NOT use fixed axes - intelligently adapt to the image's needs and context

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

**MODE-SPECIFIC TRANSFORMATION GUIDELINES:**

${recipeIntensityMode === 'intense' ? `
🔥 **INTENSE MODE** - Be BOLD and RADICAL:
- Focus on DISTINCT technical corrections per strategy
- Each must address a DIFFERENT aspect combination detected in the image
- Intensity: 70-95% transformations
- Minimum 4 combinedAspects per strategy
- EXPANDED PERMISSIONS:
  * Time of day transformation (day→golden hour, etc.)
  * Subtle geometric/expression adjustments IF beneficial
  * Atmospheric transformation (studio→outdoor, etc.)
  * Subject identity MUST remain recognizable
  
Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('Social Media') ? `
- Strategy 1: "Golden Hour Glow" → [golden_hour, warm_tones, background_blur, saturation_boost]
- Strategy 2: "Cinematic Drama" → [dramatic_lighting, cinematic_contrast, depth_enhancement, cool_tones]
- Strategy 3: "Hyperreal Texture" → [ultra_sharp_details, skin_texture, clarity_improvement, contrast_enhancement]
- Strategy 4: "Studio Perfection" → [studio_lighting, professional_background, facial_harmony, color_balance]
→ Notez la DIVERSITÉ des aspects!
` : category === 'Selfie/Portrait' && derivatives?.includes('LinkedIn') ? `
- Strategy 1: "Professional Studio" → [studio_lighting, professional_background, clarity_improvement, facial_harmony]
- Strategy 2: "Corporate Polish" → [color_balance, detail_enhancement, background_blur, composition_refinement]
- Strategy 3: "Confident Presence" → [dynamic_lighting, contrast_enhancement, sharpness_boost, warm_tones]
- Strategy 4: "Premium Clarity" → [ultra_sharp_details, depth_enhancement, vibrant_colors, bokeh_effect]
→ Chaque stratégie explore des aspects DIFFÉRENTS!
` : `
- Create 4 RADICALLY DISTINCT creative visions
- Each exploring a DIFFERENT transformation direction with UNIQUE aspects
- Bold, creative approach while preserving core identity
`}
` : recipeIntensityMode === 'balanced' ? `
⚖️ **BALANCED MODE** - Visible but Natural:
- Generate 4 strategies exploring DISTINCT improvement directions
- Adapt choices to IMAGE CONTEXT (category/subCategory/derivatives)
- Each strategy must produce VISUALLY DIFFERENT results
- Subtle time-of-day/geometry changes ONLY IF NECESSARY
- Intensity: 35-60%
- Minimum 3 combinedAspects per strategy

Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('LinkedIn') ? `
- Strategy 1: "Professional BG blur + studio lighting simulation"
- Strategy 2: "Color pop + confident expression enhancement"
- Strategy 3: "Cinematic mood + depth of field adjustment"
- Strategy 4: "Clean background + crisp details emphasis"
` : category === 'Product' && derivatives?.includes('E-commerce') ? `
- Strategy 1: "Clean white BG + soft shadows"
- Strategy 2: "Vibrant colors + texture details"
- Strategy 3: "Luxury lighting + reflections"
- Strategy 4: "Lifestyle context + natural ambiance"
` : `
- Explore DISTINCT improvement directions
- Visually different results
- Natural but noticeable changes
`}
` : `
🌱 **SUBTLE MODE** - Gentle and Refined:
- Generate 4 strategies focusing on DISTINCT technical corrections
- Each must address a DIFFERENT technical weakness detected in the image
- Avoid aspects that are already optimal (8.0-10.0 scores)
- NO geometric/atmospheric changes
- Intensity: 10-30% max
- Minimum 2 combinedAspects per strategy

Examples for ${category}${derivatives?.[0] ? ` (${derivatives[0]})` : ''}:
${category === 'Selfie/Portrait' && derivatives?.includes('LinkedIn') ? `
- Strategy 1: "Micro-exposure balance + skin tone warmth"
- Strategy 2: "White balance correction + eye sharpness"
- Strategy 3: "Shadow detail recovery + highlight smoothing"
- Strategy 4: "Color cast removal + natural contrast boost"
` : `
- Focus on DISTINCT technical corrections
- Address DIFFERENT weaknesses per strategy
- Gentle, refined improvements only
`}
`}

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
          "specificInstruction": "<EXACT transformation with percentages and visual details>",
          "intensity": "<percentage like 85%>",
          "visualEffect": "<Expected visual result>"
        },
        {
          "aspect": "<aspect_name_2>",
          "specificInstruction": "<EXACT transformation>",
          "intensity": "<percentage>",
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

**WRITE AS IF YOU'RE INSTRUCTING A PRECISE IMAGE EDITOR - GIVE EXACT ORDERS!**
`;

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
          { role: 'system', content: promptGenSystemPrompt },
          {
            role: 'user',
            content: `Generate 4 distinct, intelligent enhancement strategies based on the advice combinations and context provided. Make sure each is tailored to the ${recipeIntensityMode} mode and produces visually different results.`
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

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
    
    // Validation 1: Minimum combinedAspects per mode
    const minAspectsPerMode: Record<string, number> = {
      subtle: 2,
      balanced: 3,
      intense: 4
    };
    const minAspects = minAspectsPerMode[recipeIntensityMode] || 3;
    
    strategies.forEach((s: any, idx: number) => {
      const aspectCount = Array.isArray(s.combinedAspects) ? s.combinedAspects.length : 0;
      if (aspectCount < minAspects) {
        console.error(`[prepare-variant-strategies] ❌ Strategy ${idx + 1} has only ${aspectCount} aspects (min ${minAspects} for ${recipeIntensityMode} mode)`);
        throw new Error(`Strategy ${idx + 1} has insufficient aspects: ${aspectCount} < ${minAspects}`);
      }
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
    console.error('[prepare-variant-strategies] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
