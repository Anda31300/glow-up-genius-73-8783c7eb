import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";
import { getIntensityParameters, getIntensityMode } from "../_shared/intensityMatrix.ts";
import { getContextualWeights, adjustWeightsForMode } from "../_shared/contextualWeights.ts";
import { generateTargetedImprovementPrompts } from "../_shared/targetedReanalysis.ts";

// Type declaration for EdgeRuntime
declare const EdgeRuntime: {
  waitUntil(promise: Promise<any>): void;
};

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
      imageBase64, 
      category, 
      subCategory, 
      advice, 
      explanation, 
      lastScores, 
      dynamicPrompt, 
      isFirstIteration, 
      selectedModel, 
      historyId, 
      language,
      enhancementMode,
      derivatives,
      adaptiveGoals, // 🎯 NEW: for targeted re-analysis
      isBreakthroughMode, // 🚀 NEW: for breakthrough prompts
      precomputedStrategies // 🎨 NEW: pre-generated strategies to skip Gemini call
    } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    console.log('[enhance-image] Auth header present:', !!authHeader);
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError) {
      console.error('[enhance-image] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!user) {
      console.error('[enhance-image] No user found');
      return new Response(
        JSON.stringify({ error: 'User not authenticated. Please log in.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[enhance-image] User authenticated:', user.id);
    
    // 🔐 Conserver le JWT pour le propager aux appels internes
    const userJWT = authHeader;
    if (!userJWT) {
      console.error('[enhance-image] No JWT found despite successful authentication');
      return new Response(
        JSON.stringify({ error: 'Authentication token missing' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('[enhance-image] JWT preserved for internal calls');

    // Check user's profile and credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[enhance-image] Profile error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      console.error('[enhance-image] No profile found for user:', user.id);
      return new Response(
        JSON.stringify({ error: 'User profile not found. Please contact support.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 🔐 DEFINITIVE FIX: Check admin status using has_role RPC (not profile.role)
    const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    const isAdmin = isAdminData === true;
    if (roleError) {
      console.error('[enhance-image] Role check error:', roleError);
    }
    console.log('[enhance-image] Admin check:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);
    
    const creditsNeeded = 10; // Always 10 credits per enhancement (regardless of iteration)
    if (!isAdmin && profile.credits < creditsNeeded) {
      const remainingCredits = profile.credits;
      console.log('[enhance-image] Insufficient credits. User has:', remainingCredits, 'needs:', creditsNeeded);
      
      // Return proper JSON error with 402 status
      return new Response(
        JSON.stringify({ 
          error: profile.subscription_status === 'freemium' 
            ? `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Please upgrade your plan to continue.`
            : `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Your credits will reset at the start of next month.`,
          code: 'INSUFFICIENT_CREDITS',
          required: creditsNeeded,
          available: remainingCredits
        }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ========== FETCH HISTORY DATA FOR ADVICE_COMBINATIONS ==========
    console.log('[enhance-image] Fetching advice_combinations from history:', historyId);
    let adviceCombinations: any[] = [];
    let storedCategory = category;
    let storedSubCategory = subCategory;
    let scoreOriginal: number | null = null;
    
    if (historyId) {
      const { data: historyData, error: historyError } = await supabase
        .from('history')
        .select('advice_combinations, category, sub_category, score_original')
        .eq('id', historyId)
        .maybeSingle();
      
      if (historyError) {
        console.warn('[enhance-image] Could not fetch history:', historyError);
      } else if (historyData) {
        adviceCombinations = historyData.advice_combinations || [];
        storedCategory = historyData.category || category;
        storedSubCategory = historyData.sub_category || subCategory;
        scoreOriginal = historyData.score_original;
        console.log('[enhance-image] Retrieved advice_combinations:', adviceCombinations.length);
        console.log('[enhance-image] Score original:', scoreOriginal);
      }
    }

    // Fallback: If no advice_combinations, create generic ones
    if (!adviceCombinations || adviceCombinations.length === 0) {
      console.log('[enhance-image] No advice_combinations found, using generic fallback');
      adviceCombinations = [
        { aspect: 'professional_background', label: 'Fond Pro' },
        { aspect: 'studio_lighting', label: 'Éclairage' },
        { aspect: 'color_enhancement', label: 'Couleurs' },
        { aspect: 'detail_sharpness', label: 'Netteté' }
      ];
    }

    // Get LOVABLE_API_KEY early (needed for prompt generation)
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // ========== 🎯 GENERATE 4 INTELLIGENT DISTINCT PROMPTS VIA GEMINI ==========
    let variantPrompts: string[] = [];
    let generatedStrategies: any[] = []; // 🎨 STORE for SSE emission later
    
    // Get contextual weights for this image
    const contextWeights = getContextualWeights({
      category: storedCategory,
      subCategory: storedSubCategory,
      derivative: derivatives?.[0]
    });
    
    // Get intensity mode (or let Gemini decide if auto)
    let recipeIntensityMode = getIntensityMode(enhancementMode);
    
    // 🎨 CHECK IF PRECOMPUTED STRATEGIES PROVIDED (skip Gemini call)
    if (precomputedStrategies && Array.isArray(precomputedStrategies) && precomputedStrategies.length === 4) {
      console.log('[enhance-image] ✅ Using precomputed strategies (skipping Gemini call)');
      generatedStrategies = precomputedStrategies;
      variantPrompts = precomputedStrategies.map((strategy: any) => strategy.coherentPrompt);
      
      console.log('[enhance-image] Ready with 4 precomputed distinct prompts');
      precomputedStrategies.forEach((strategy: any, idx: number) => {
        console.log(`  ${idx + 1}. ${strategy.strategyName}`);
      });
    } else {
      // No precomputed strategies - generate via Gemini
      console.log('[enhance-image] Generating 4 intelligent variant prompts via Gemini...');
      
      let autoModeInstructions = '';
      
      // 🤖 AUTO MODE: Let Gemini choose intensity based on score_original
      if (enhancementMode === 'auto' && scoreOriginal !== null) {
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
        console.log('[enhance-image] 🤖 AUTO MODE: Gemini will choose intensity based on score:', scoreOriginal);
      }
      
      try {
      // Build intelligent prompt for Gemini to generate 4 distinct enhancement prompts
      const promptGenSystemPrompt = `You are an expert AI image enhancement strategist. Your role is to analyze an image and create 4 INTELLIGENT IMPROVEMENT STRATEGIES (Alchemical Combinations) for an image editor AI (Nano Banana).

${autoModeInstructions}

**CONTEXT:**
- Category: ${storedCategory}
- Sub-category: ${storedSubCategory}
- Derivative: ${derivatives?.[0] || 'None'}
- Enhancement Mode: ${enhancementMode === 'auto' ? 'AUTO (you choose based on score)' : recipeIntensityMode}
${enhancementMode !== 'auto' ? `- Mode Behavior: ${recipeIntensityMode === 'subtle' ? 'subtle, refined changes' : recipeIntensityMode === 'balanced' ? 'visible but natural improvements' : 'dramatic, bold transformations'}` : ''}
- Original Score: ${scoreOriginal ? scoreOriginal.toFixed(1) + '/10' : 'Unknown'}
- Language: ${language || 'fr'}

**CONTEXTUAL PRIORITIES (Critical for your strategies):**
- Preservation: ${(contextWeights.preservation * 100).toFixed(0)}% ${contextWeights.preservation >= 0.50 ? '(CRITICAL - preserve subject identity!)' : ''}
- Aesthetic: ${(contextWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextWeights.theme * 100).toFixed(0)}%

**AVAILABLE IMPROVEMENT ASPECTS (Building blocks to combine):**
${adviceCombinations.map((combo: any, idx: number) => `${idx + 1}. ${combo.label} - ${combo.description} (Impact: ${combo.estimatedImpact})`).join('\n')}

---

## 🎯 YOUR MISSION: Create 4 DISTINCT ALCHEMICAL COMBINATIONS

Each combination must be an **intelligent improvement strategy** that produces a **visually distinct result**.

**CRITICAL RULES:**
1. ✅ Each strategy must explore a **different improvement approach** to produce visually distinct results
2. ✅ Combine complementary aspects intelligently based on the image's needs
3. ✅ Adapt your strategies to the **specific image context** (category, scores, weights)
4. ✅ Respect the **contextual priorities** (especially ${(contextWeights.preservation * 100).toFixed(0)}% Preservation)
5. ✅ Apply the **${recipeIntensityMode} mode intensity** to the entire strategy

**EXAMPLES OF INTELLIGENT STRATEGIES:**

**Strategy 1: "Professional Cold Background + Studio Lighting"**
- Combines: background_replacement (blue-grey gradient), lighting_adjustment (+35% exposure), contrast_enhancement (+30%), color_desaturation (-10%)
- Approach: Creates a modern, corporate aesthetic with technical polish
- Result: Cold, professional look with clean separation between subject and background

**Strategy 2: "Warm Storytelling Ambiance"**
- Combines: background_warm_bokeh, color_temperature (+500K oranges), vibrance_boost (+35%), soft_light_diffusion
- Approach: Enhances emotional warmth and narrative depth
- Result: Warm, inviting mood with cinematic feel

**Strategy 3: "Natural HDR Detail Enhancement"**
- Combines: hdr_shadow_lift (+30%), highlight_recovery (-15%), texture_sharpness (+25%), facial_expression_enhancement
- Approach: Reveals details while keeping natural look
- Result: Rich details without artificial feel

**Strategy 4: "Bright High-Key Professional"**
- Combines: background_pure_white, frontal_lighting (+40%), clarity_boost (+45%), overall_exposure (+25%)
- Approach: Creates bright, optimistic LinkedIn-style portrait
- Result: Ultra-clean, high-key professional headshot

---

## 🎨 INTENSITY MODE APPLICATION

Apply the ${recipeIntensityMode} intensity **to your entire strategy** (not individual aspects):

**Subtle Mode (Score 8.0-10.0):**
- Percentages: 5-20%
- Terms: "légèrement", "subtilement", "raffiner doucement"
- Keep refinements natural and delicate

**Balanced Mode (Score 6.0-7.9):**
- Percentages: 20-40%
- Terms: "améliorer", "optimiser", "ajuster visiblement"
- Clear visible improvements without extremes

**Intense Mode (Score 0.0-5.9):**
- Percentages: 40-70%
- Terms: "transformer", "dramatiquement", "audacieusement"
- Bold, dramatic transformations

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
        "<aspect 1 from advice_combinations>",
        "<aspect 2>",
        "<aspect 3>",
        "<aspect 4>",
        "<aspect 5 (optional)>",
        "<aspect 6 (optional)>"
      ],
      "coherentPrompt": "<COMPLETE natural language instruction combining ALL aspects for Nano Banana, 3-5 sentences>"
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
- Combine ALL 4-6 aspects naturally in 3-5 sentences
- Make aspects work together coherently (not random pile of changes)
- If Preservation is ${(contextWeights.preservation * 100).toFixed(0)}%, explicitly mention preserving subject identity
- Sound like instructing a skilled human photo editor

**Example of a coherent combined prompt:**
"Remplacer l'arrière-plan par un dégradé bleu-gris moderne et épuré (replacement 80%). Appliquer un éclairage de studio froid augmentant l'exposition de +35% avec contraste fort de +30%. Ajuster la température des couleurs vers le froid (+200K bleu) et désaturer légèrement de -10% pour une ambiance contemporaine. Accentuer la netteté du visage de +25% tout en préservant parfaitement les traits et l'expression naturelle. Priorité Preservation: ${(contextWeights.preservation * 100).toFixed(0)}%."
`;

      console.log('[enhance-image] Calling Gemini to generate variant prompts...');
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
              content: `Generate 4 distinct, intelligent enhancement prompts based on the advice combinations and context provided. Make sure each prompt is tailored to the ${recipeIntensityMode} mode and produces visually different results.`
            }
          ],
          response_format: { type: "json_object" }
        }),
      });

      if (!promptGenResponse.ok) {
        throw new Error(`Gemini prompt generation failed: ${promptGenResponse.status}`);
      }

      const promptGenData = await promptGenResponse.json();
      const generatedPrompts = promptGenData.choices?.[0]?.message?.content;
      
      if (generatedPrompts) {
        const parsed = JSON.parse(generatedPrompts);
        
        // If auto mode, update intensity based on Gemini's choice
        if (enhancementMode === 'auto' && parsed.chosenMode) {
          recipeIntensityMode = parsed.chosenMode;
          console.log(`[enhance-image] 🤖 AUTO MODE: Gemini chose "${recipeIntensityMode}" intensity`);
          if (parsed.autoModeReasoning) {
            console.log(`[enhance-image] 🤖 Reasoning: ${parsed.autoModeReasoning}`);
          }
        }
        
        // Extract prompts from alchemical strategies
        variantPrompts = parsed.strategies.map((strategy: any) => strategy.coherentPrompt);
        
        console.log('[enhance-image] ✅ Generated 4 alchemical strategies via Gemini');
        console.log('[enhance-image] 🎨 Each strategy is distinct for unique visual results\n');
        
        parsed.strategies.forEach((strategy: any, idx: number) => {
          console.log(`  ${idx + 1}. ${strategy.strategyName}`);
          console.log(`     Approach: ${strategy.improvementApproach}`);
          console.log(`     Combines: ${strategy.combinedAspects.join(', ')}\n`);
        });
        
        // 🎨 STORE STRATEGIES to emit via SSE (4 combinations, 1 per variant)
        generatedStrategies = parsed.strategies;
        } else {
          throw new Error('No strategies generated by Gemini');
        }
      } catch (error) {
        console.error('[enhance-image] ❌ Failed to generate prompts via Gemini:', error);
        // Fallback: create simple prompts from advice_combinations
        console.log('[enhance-image] Using fallback simple prompts...');
        variantPrompts = adviceCombinations.slice(0, 4).map((combo: any) => {
          const intensityDesc = recipeIntensityMode === 'subtle' ? 'légèrement' : recipeIntensityMode === 'balanced' ? 'de manière équilibrée' : 'dramatiquement';
          return `Améliorer l'image ${intensityDesc} en se concentrant sur: ${combo.description}. Préserver l'identité du sujet à ${(contextWeights.preservation * 100).toFixed(0)}%.`;
        });
      }
    }
    
    console.log(`[enhance-image] Ready with ${variantPrompts.length} distinct prompts`);

    // ========== ROBUST IMAGE EXTRACTION FUNCTION ==========
    const robustExtractImageUrl = (aiData: any): string | null => {
      try {
        // Method 1: message.images[].image_url.url (standard Gemini format)
        if (aiData?.choices?.[0]?.message?.images?.[0]?.image_url?.url) {
          return aiData.choices[0].message.images[0].image_url.url;
        }
        
        // Method 2: content[] with type image_url
        const content = aiData?.choices?.[0]?.message?.content;
        if (Array.isArray(content)) {
          for (const item of content) {
            if (item?.type === 'image_url' && item?.image_url?.url) {
              return item.image_url.url;
            }
          }
        }
        
        // Method 3: content string base64
        if (typeof content === 'string' && content.includes('data:image')) {
          const match = content.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/);
          if (match) return match[0];
        }
        
        // Method 4: global regex on JSON stringify
        const jsonStr = JSON.stringify(aiData);
        const globalMatch = jsonStr.match(/"url"\s*:\s*"(data:image\/[^"]+)"/);
        if (globalMatch) return globalMatch[1];
        
        return null;
      } catch (err) {
        console.error("[robustExtractImageUrl] Error:", err);
        return null;
      }
    };

    // Build balanced prompt for visible but proportionate changes
    const normalizeAdvice = (input: unknown): string => {
      if (typeof input === 'string') return input;
      if (Array.isArray(input)) return input.filter(Boolean).join('. ');
      if (input && typeof input === 'object') {
        try {
          const obj = input as Record<string, unknown>;
          if (typeof obj.text === 'string') return obj.text;
          if (Array.isArray(obj.points)) {
            return (obj.points as unknown[])
              .filter((p): p is string => typeof p === 'string')
              .join('. ');
          }
          const strings = Object.values(obj).filter((v): v is string => typeof v === 'string');
          if (strings.length) return strings.join('. ');
        } catch (_) {}
      }
      return '';
    };

    // 🎯 PHASE 3: SUPPRESSION de amplifyAdviceForMode() - Mode propagé directement à analyze-image
    const rawAdviceText: string = normalizeAdvice(advice) || 'Améliorer la qualité visuelle de manière équilibrée';
    
    // 🎯 Déterminer le mode d'intensité (intense/balanced/subtle)
    const intensityMode = getIntensityMode(enhancementMode);
    
    // Utiliser directement les advice bruts (le mode est propagé à analyze-image qui génère les advice adaptés)
    const adviceText = rawAdviceText;
    
    // Parse individual advice points safely
    const advicePoints = adviceText
      .split(/[.,;]/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    const structuredInstructions = advicePoints.length
      ? advicePoints.map((point: string, idx: number) => `${idx + 1}. ${point}`).join('\n')
      : '1. Améliorer la netteté\n2. Optimiser la luminosité et le contraste\n3. Respecter le focus défini';

    // Extract validated improvements from history if available
    let validatedImprovements = '';
    if (historyId && !isFirstIteration) {
      console.log('[enhance-image] Fetching validated improvements from history:', historyId);
      const { data: historyData } = await supabase
        .from('history')
        .select('improvements_summary')
        .eq('id', historyId)
        .maybeSingle();
      
      if (historyData?.improvements_summary) {
        validatedImprovements = historyData.improvements_summary;
        console.log('[enhance-image] Found validated improvements:', validatedImprovements);
      }
    }

    // 🎯 Récupérer les paramètres d'intensité pour ce contexte
    const intensityParams = getIntensityParameters(subCategory, intensityMode);
    
    console.log(`[enhance-image] 🎨 Context: ${category}/${subCategory} | Intensity: ${intensityMode.toUpperCase()}`);
    console.log(`[enhance-image] 📊 Intensity Params:`, intensityParams);
    
    // 🚀 GÉNÉRATION DU PROMPT CONTEXTUEL ULTRA-PRÉCIS
    let fullPrompt = generateContextualPrompt({
      category,
      subCategory,
      derivatives: derivatives || [],
      enhancementMode: intensityMode,
      validatedImprovements,
      advice: adviceText,
      language: language || 'fr'
    });
    
    // 🎯 PHASE 2: INJECTION DES CONTEXTUAL WEIGHTS DANS LE PROMPT NANO BANANA
    const baseWeights = getContextualWeights({
      category,
      subCategory,
      derivative: derivatives?.[0]
    });
    
    const adjustedWeights = adjustWeightsForMode(baseWeights, 'normal');
    
    const weightsPrompt = `

🎯 TRANSFORMATION PRIORITIES (STRICT ENFORCEMENT):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Preservation Score: ${(adjustedWeights.preservation * 100).toFixed(0)}% priority
→ **CRITICAL**: Final Preservation MUST remain > ${(adjustedWeights.preservation * 8.5).toFixed(1)}/10
→ If you degrade preservation below this threshold, the image will be REJECTED

Aesthetic Appeal: ${(adjustedWeights.aesthetic * 100).toFixed(0)}% priority
Technical Quality: ${(adjustedWeights.technical * 100).toFixed(0)}% priority
Theme Relevance: ${(adjustedWeights.theme * 100).toFixed(0)}% priority

⚠️ CONSTRAINT: Apply transformations WITHIN these priority bounds
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
    
    fullPrompt += weightsPrompt;
    console.log(`[enhance-image] 🎯 Injected contextual weights: P:${(adjustedWeights.preservation * 100).toFixed(0)}% A:${(adjustedWeights.aesthetic * 100).toFixed(0)}% T:${(adjustedWeights.technical * 100).toFixed(0)}% Th:${(adjustedWeights.theme * 100).toFixed(0)}%`);
    
    // 🛡️ PROTECTION FASHION INTENSE MODE
    if (category === 'Fashion' && intensityMode === 'intense') {
      fullPrompt += '\n\n⚠️ CRITICAL FASHION CONSTRAINT:\n';
      fullPrompt += '- PRESERVE clothing colors, patterns, and style EXACTLY as original\n';
      fullPrompt += '- ONLY modify: lighting, shadows, background blur, pose refinement\n';
      fullPrompt += '- DO NOT: change fabric color, alter patterns, modify garment style\n';
      fullPrompt += '- Focus on enhancing the presentation, not transforming the outfit';
      console.log('[enhance-image] 🛡️ Fashion INTENSE mode protection activated');
    }
    
    console.log(`[enhance-image] 📝 Generated contextual prompt (${fullPrompt.length} chars)`);

    let enhancedImages: { name: string; imageUrl: string; model: string }[] = [];

    // 🔥 DEFINITIVE FIX: Helper function with CUSTOM PROMPT support
    const generateSingleImageWithPrompt = async (
      modelType: 'nano_banana' | 'qwen_edit',
      attemptNum: number,
      promptToUse: string, // 🎯 NEW: Accept custom prompt
      maxRetries: number = 1,
      useSafePrompt: boolean = false,
      globalStartTime: number = Date.now()
    ): Promise<{ name: string; imageUrl: string; model: string } | null> => {
      
      for (let retry = 0; retry <= maxRetries; retry++) {
        if (retry > 0) {
          console.log(`Retry ${retry}/${maxRetries} for ${modelType} attempt ${attemptNum}${useSafePrompt ? ' (safe-edit mode)' : ''}`);
        }
        
        const elapsedTime = Date.now() - globalStartTime;
        console.log(`Starting ${modelType} generation ${attemptNum}${useSafePrompt ? ' (safe-edit mode)' : ''}... (elapsed: ${(elapsedTime / 1000).toFixed(1)}s)`);
        
        // 🛡️ Safe-edit prompt for IMAGE_SAFETY retry
        const finalPrompt = useSafePrompt 
          ? promptToUse.replace(/audacieux|audace|dramatique|intense|spectaculaire/gi, 'subtil')
              .replace(/\+\s*(\d+)%/g, (_, num) => `+${Math.floor(parseInt(num) * 0.6)}%`)
              + '\n\n⚠️ IMPORTANT: Apply only conservative, subtle edits. Preserve the original image as much as possible.'
          : promptToUse;
        
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`${modelType} ${attemptNum} timeout after 45s`);
            controller.abort();
          }, 45000);
          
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
                    { type: 'text', text: finalPrompt },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                  ]
                }
              ],
              modalities: ['image', 'text']
            }),
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`${modelType} ${attemptNum} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429 || aiResponse.status === 402) {
              console.error(`Rate limit or payment issue for ${modelType} ${attemptNum}`);
              if (retry === maxRetries) return null;
              await new Promise(resolve => setTimeout(resolve, 2000)); // Backoff
              continue;
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`${modelType} ${attemptNum} response received, size:`, JSON.stringify(aiData).length);
          
          // ✅ USE ROBUST IMAGE EXTRACTION
          const imageUrl = robustExtractImageUrl(aiData);
          const nativeFinishReason = aiData.choices?.[0]?.finish_reason || aiData.choices?.[0]?.native_finish_reason;
          
          if (!imageUrl) {
            // Log excerpt (200-300 chars) for debugging
            const responseExcerpt = JSON.stringify(aiData).substring(0, 300);
            console.error(`[${modelType} ${attemptNum}] No image found. Response excerpt:`, responseExcerpt);
            console.error(`No image in response for ${modelType} ${attemptNum}.`);
            console.error('Native finish reason:', nativeFinishReason);
            console.error('Response structure:', {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
              hasContent: !!aiData.choices?.[0]?.message?.content,
              finishReason: nativeFinishReason
            });
            
            // ✅ NEW STRATEGY: Treat "stop without image" OR "IMAGE_SAFETY" as retry case
            const isImageSafety = nativeFinishReason === 'IMAGE_SAFETY';
            const isStopWithoutImage = nativeFinishReason === 'stop';
            
            if ((isImageSafety || isStopWithoutImage) && !useSafePrompt && retry < maxRetries) {
              const reason = isImageSafety ? 'IMAGE_SAFETY' : 'STOP_WITHOUT_IMAGE';
              console.log(`[${reason}] Retrying ${modelType} ${attemptNum} with ultra-safe prompt...`);
              await new Promise(resolve => setTimeout(resolve, 2000));
              // Recursive call with safe prompt
              return generateSingleImageWithPrompt(modelType, attemptNum, promptToUse, Math.min(maxRetries, 1), true, globalStartTime);
            }
            
            if (retry < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 2000));
              continue;
            }
            return null;
          }

          console.log(`${modelType} ${attemptNum} completed successfully`);
          return {
            name: `Variante #${attemptNum}`,
            imageUrl,
            model: modelType
          };
        } catch (error: any) {
          console.error(`${modelType} ${attemptNum} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`${modelType} ${attemptNum} was aborted due to timeout`);
          }
          if (retry < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          return null;
        }
      }
      return null;
    };

    // Setup SSE stream
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const encoder = new TextEncoder();
    
    let lastHeartbeatTime = Date.now();
    const HEARTBEAT_INTERVAL = 10000; // 10s
    
    const sendProgress = async (current: number, total: number, message?: string) => {
      lastHeartbeatTime = Date.now();
      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'progress',
        current,
        total,
        message 
      })}\n\n`));
    };
    
    // ✅ HEARTBEAT TIMER to send progress even if no images are generated
    let attemptCounter = 0;
    const heartbeatTimer = setInterval(() => {
      if (Date.now() - lastHeartbeatTime > HEARTBEAT_INTERVAL) {
        try {
          attemptCounter++;
          const message = attemptCounter <= 1 ? 'Génération en cours…' : 'Nouvelle tentative…';
          sendProgress(enhancedImages.length, isFirstIteration ? 4 : 2, message);
        } catch (e) {
          console.error("[Heartbeat] Error sending progress:", e);
        }
      }
    }, HEARTBEAT_INTERVAL);
    
    // 🎨 EMIT STRATEGIES VIA SSE (non-blocking to avoid pre-Response deadlock)
    if (isFirstIteration && generatedStrategies.length > 0) {
      try {
        console.log('[enhance-image] Scheduling strategies SSE (non-blocking)');
        setTimeout(async () => {
          try {
            await writer.write(encoder.encode(`data: ${JSON.stringify({
              type: 'strategies',
              strategies: generatedStrategies.map((s: any) => ({
                strategyIndex: s.strategyIndex,
                name: s.strategyName,
                approach: s.improvementApproach,
                aspects: s.combinedAspects
              }))
            })}\n\n`));
            console.log('[enhance-image] ✅ 4 combinations sent to frontend (1 per variant)');
          } catch (emitErr) {
            console.error('[enhance-image] ❌ Failed to emit strategies (async):', emitErr);
          }
        }, 0);
      } catch (e) {
        console.error('[enhance-image] ❌ Failed to schedule strategies emission:', e);
      }
    }

    // Préparer l'image originale en base64 pour les analyses ultérieures
    const originalImageBase64 = imageBase64;
    console.log('[enhance-image] Original image prepared for instant scoring');

    // Detect EdgeRuntime.waitUntil support
    const hasEdgeWaitUntil = typeof EdgeRuntime !== 'undefined' && typeof EdgeRuntime.waitUntil === 'function';
    console.log('[enhance-image] Background support:', { hasEdgeWaitUntil });

    // Start generation in background - hybrid approach
    const generationTask = (async () => {
      console.log('[enhance-image] ▶️ Starting background generation task...');
      try {
        const globalStartTime = Date.now();
        const MAX_RUN_MS = isFirstIteration ? 70000 : 50000; // 70s première itération, 50s ensuite
        const expectedCount = isFirstIteration ? 4 : 2;
        const MAX_ATTEMPTS = isFirstIteration ? 3 : 2; // Limite de tentatives initiales
        
        // Generate images
        if (isFirstIteration && variantPrompts.length > 0) {
          console.log('First iteration: generating 4 images with unique alchemical prompts...');
          
          // Generate jusqu'à 4 images avec 4 PROMPTS DISTINCTS
          for (let i = 1; i <= Math.min(4, variantPrompts.length); i++) {
            // Check global timeout
            if (Date.now() - globalStartTime > MAX_RUN_MS) {
              console.log(`[GLOBAL TIMEOUT] Stopping after ${((Date.now() - globalStartTime) / 1000).toFixed(1)}s`);
              break;
            }
            
            const variantPrompt = variantPrompts[i - 1]; // Use distinct prompt for each variant
            const aspectLabel = adviceCombinations[i - 1]?.label || `Variant ${i}`;
            console.log(`[enhance-image] 🚀 Generating variant ${i}/4: ${aspectLabel}`);
            
            const result = await generateSingleImageWithPrompt('nano_banana', i, variantPrompt, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/4 images generated`);
              await sendProgress(enhancedImages.length, 4);
            } else {
              console.warn(`Failed to generate image ${i}, skipping...`);
            }
            
            // Arrêt anticipé si 0 image après 2 tentatives
            if (i >= 2 && enhancedImages.length === 0) {
              console.log(`[EARLY STOP] No images after ${i} attempts, stopping...`);
              break;
            }
          }
          
          // If we have less than 4 and time remaining, try extra attempts with remaining recipes
          let extraAttempts = 0;
          while (enhancedImages.length < 4 && extraAttempts < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            extraAttempts++;
            const nextIdx = Math.min(enhancedImages.length, variantPrompts.length - 1);
            const extraPrompt = variantPrompts[nextIdx];
            const extraAspectLabel = adviceCombinations[nextIdx]?.label || `Extra variant`;
            console.log(`Extra attempt ${extraAttempts} to reach 4 images: ${extraAspectLabel}...`);
            const result = await generateSingleImageWithPrompt('nano_banana', enhancedImages.length + 1, extraPrompt, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/4 images generated`);
              await sendProgress(enhancedImages.length, 4);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
          
        } else {
          console.log(`Subsequent iteration: generating up to 2 images with nano_banana...`);
          
          // 🎯 TARGETED RE-ANALYSIS: Generate prompts based on adaptiveGoals
          let targetedPrompts: string[] = [];
          if (adaptiveGoals && adaptiveGoals.length > 0) {
            console.log('[enhance-image] 🔄 Calling Gemini for TARGETED re-analysis...');
            targetedPrompts = await generateTargetedImprovementPrompts(
              imageBase64,
              adaptiveGoals,
              contextWeights,
              isBreakthroughMode || false,
              LOVABLE_API_KEY,
              language || 'fr'
            );
          }
          
          // Use targeted prompts or fallback to fullPrompt
          const promptsToUse = targetedPrompts.length > 0 ? targetedPrompts : [fullPrompt, fullPrompt];
          console.log(`[enhance-image] Using ${targetedPrompts.length > 0 ? 'TARGETED' : 'GENERIC'} prompts for subsequent iteration`);
          
          // Generate up to 2 images using the prompts
          for (let i = 0; i < Math.min(promptsToUse.length, 2); i++) {
            // Check global timeout
            if (Date.now() - globalStartTime > MAX_RUN_MS) {
              console.log(`[GLOBAL TIMEOUT] Stopping after ${((Date.now() - globalStartTime) / 1000).toFixed(1)}s`);
              break;
            }
            
            const currentPrompt = promptsToUse[i];
            const result = await generateSingleImageWithPrompt('nano_banana', i + 1, currentPrompt, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/2 images generated`);
              await sendProgress(enhancedImages.length, 2);
            } else {
              console.warn(`Failed to generate image ${i + 1}, skipping...`);
            }
            
            // Arrêt anticipé si 0 image après 2 tentatives
            if (i >= 2 && enhancedImages.length === 0) {
              console.log(`[EARLY STOP] No images after ${i} attempts, stopping...`);
              break;
            }
          }
          
          // If we have less than 2 and time remaining, try one extra attempt
          if (enhancedImages.length < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            console.log(`Extra attempt to reach 2 images...`);
            const result = await generateSingleImageWithPrompt('nano_banana', MAX_ATTEMPTS + 1, fullPrompt, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/2 images generated`);
              await sendProgress(enhancedImages.length, 2);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
        }

        console.log(`Successfully generated ${enhancedImages.length} variations`);


        // Upload images to Storage and get URLs
        const uploadedImages: { name: string; url: string; model: string }[] = [];
        for (const img of enhancedImages) {
          try {
            console.log(`Processing image for upload: ${img.name}`);
            
            // Safely extract base64 data with robust error handling
            let base64Data: string;
            let buffer: Uint8Array;
            
            if (img.imageUrl.startsWith('data:')) {
              // It's a data URL - extract base64 part
              const parts = img.imageUrl.split(',');
              if (parts.length !== 2) {
                console.error(`Invalid data URL format for ${img.name}: missing comma separator`);
                throw new Error('Invalid data URL format');
              }
              base64Data = parts[1];
            } else if (img.imageUrl.startsWith('http')) {
              // It's already an HTTP URL - skip upload
              console.log(`Image ${img.name} is already a URL, skipping upload`);
              uploadedImages.push({
                name: img.name,
                url: img.imageUrl,
                model: img.model
              });
              continue;
            } else {
              // Assume it's raw base64
              base64Data = img.imageUrl;
            }
            
            // Use Deno's native base64 decoder instead of atob()
            try {
              // Remove any whitespace that might cause issues
              base64Data = base64Data.replace(/\s/g, '');
              
              // Decode using Deno's built-in decoder
              const binaryString = atob(base64Data);
              buffer = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                buffer[i] = binaryString.charCodeAt(i);
              }
              
              console.log(`Decoded base64 data, buffer size: ${buffer.length} bytes`);
            } catch (decodeError: any) {
              console.error(`Failed to decode base64 for ${img.name}:`, decodeError);
              throw new Error(`Base64 decode failed: ${decodeError?.message || 'unknown error'}`);
            }
            
            // Generate unique filename
            const timestamp = Date.now();
            const randomStr = Math.random().toString(36).substring(7);
            const filename = `${user.id}/${timestamp}-${randomStr}.png`;
            
            console.log(`Uploading to Storage: ${filename}`);
            
            // Upload to Storage with retry logic
            let uploadAttempts = 0;
            const maxAttempts = 2;
            let uploadError: any = null;
            
            while (uploadAttempts < maxAttempts) {
              const { data: uploadData, error: attemptError } = await supabase.storage
                .from('generated-images')
                .upload(filename, buffer, {
                  contentType: 'image/png',
                  cacheControl: '3600',
                  upsert: false
                });
              
              if (!attemptError) {
                uploadError = null;
                break;
              }
              
              uploadError = attemptError;
              uploadAttempts++;
              console.error(`Storage upload attempt ${uploadAttempts} failed for ${img.name}:`, attemptError);
              
              if (uploadAttempts < maxAttempts) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            
            if (uploadError) {
              console.error(`All upload attempts failed for ${img.name}:`, uploadError);
              throw uploadError;
            }
            
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('generated-images')
              .getPublicUrl(filename);
            
            uploadedImages.push({
              name: img.name,
              url: publicUrl,
              model: img.model
            });
            
            console.log(`Successfully uploaded ${img.name} to Storage: ${publicUrl}`);
          } catch (uploadErr) {
            console.error(`Critical error processing image ${img.name}:`, uploadErr);
            // Fallback to base64 if upload fails
            uploadedImages.push({
              name: img.name,
              url: img.imageUrl,
              model: img.model
            });
            console.log(`Using base64 fallback for ${img.name}`);
          }
        }

        // Analyser toutes les variantes AVANT de les envoyer (calcul instantané des scores)
        console.log('[enhance-image] Analyzing all variants for instant scoring...');
        const variantsWithScores = await Promise.all(
          uploadedImages.map(async (img, idx) => {
            try {
              console.log(`[enhance-image] Analyzing variant ${idx + 1}/${uploadedImages.length}...`);
              
              // Convertir l'URL en base64 pour analyze-image
              let variantImageBase64: string;
              if (img.url.startsWith('data:')) {
                variantImageBase64 = img.url.split(',')[1];
              } else {
                const imageResponse = await fetch(img.url);
                const imageBlob = await imageResponse.blob();
                const imageBuffer = await imageBlob.arrayBuffer();
                variantImageBase64 = btoa(
                  new Uint8Array(imageBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
                );
              }

              // 🔍 Détecter le Recovery Mode dans le prompt dynamique
              const hasRecoveryMode = dynamicPrompt?.includes('MODE RECOVERY ACTIVÉ') || 
                                      dynamicPrompt?.includes('RECOVERY MODE ACTIVATED') ||
                                      false;
              
              console.log(`[enhance-image] Analyzing variant ${idx + 1} - Recovery Mode: ${hasRecoveryMode}`);
              
              // Appeler analyze-image avec propagation du JWT utilisateur + Recovery Mode flag
              const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
                body: {
                  imageBase64: variantImageBase64,
                  originalImageBase64, // Pour la préservation d'identité
                  category,
                  subCategory,
                  derivatives: [],
                  language: language || 'fr',
                  isRecoveryMode: hasRecoveryMode, // 🚀 FLAG RECOVERY MODE
                  enhancementMode: intensityMode // 🎯 PHASE 1: Propagation du mode réel
                },
                headers: {
                  Authorization: userJWT // 🚀 PROPAGATION DU JWT
                }
              });

              if (analysisError) {
                console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, {
                  error: analysisError,
                  message: analysisError.message,
                  status: analysisError.context?.status,
                  statusText: analysisError.context?.statusText
                });
                return { ...img, scores: null };
              }

              console.log(`[enhance-image] Variant ${idx + 1} analyzed successfully:`, analysisData?.final_score);
              return { ...img, scores: analysisData };
              
            } catch (error) {
              console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, error);
              return { ...img, scores: null };
            }
          })
        );

        console.log('[enhance-image] All variants analyzed, scores ready');

        // Deduct credits only after successful generation and upload
        if (!isAdmin && uploadedImages.length > 0) {
          console.log(`[enhance-image] Deducting ${creditsNeeded} credits from user ${user.id}`);
          const { error: creditError } = await supabase
            .from('profiles')
            .update({ credits: profile.credits - creditsNeeded })
            .eq('id', user.id);
          
          if (creditError) {
            console.error('[enhance-image] Failed to deduct credits:', creditError);
            // Don't throw - generation succeeded, just log the issue
          } else {
            console.log(`[enhance-image] Credits deducted successfully. New balance: ${profile.credits - creditsNeeded}`);
          }
        }

        clearInterval(heartbeatTimer);
        
        // Send final result avec les scores pré-calculés + strategies (si première itération)
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'complete',
          enhancedImages: variantsWithScores,
          strategies: isFirstIteration && generatedStrategies.length > 0 ? generatedStrategies.map((s: any) => ({
            strategyIndex: s.strategyIndex,
            name: s.strategyName,
            approach: s.improvementApproach,
            aspects: s.combinedAspects
          })) : undefined
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer:", closeErr);
        }
        
      } catch (error: any) {
        console.error('Error in generation:', error);
        clearInterval(heartbeatTimer);
        
        // ✅ EMIT STRUCTURED ERROR EVENT
        const errorCode = error.message?.includes('IMAGE_SAFETY') ? 'IMAGE_SAFETY_BLOCKED' 
          : error.message?.includes('429') ? 'RATE_LIMIT'
          : error.message?.includes('402') ? 'PAYMENT_REQUIRED'
          : 'GENERATION_ERROR';
        
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'error',
          code: errorCode,
          error: error.message || 'Generation failed'
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer after error:", closeErr);
        }
      }
    })();

    // Use EdgeRuntime.waitUntil if available, otherwise task runs directly
    if (hasEdgeWaitUntil) {
      try {
        EdgeRuntime.waitUntil(generationTask);
        console.log('[enhance-image] ✅ Background task registered with EdgeRuntime.waitUntil');
      } catch (e) {
        console.warn('[enhance-image] ⚠️ waitUntil failed, task running without it:', e);
      }
    } else {
      console.log('[enhance-image] ℹ️ EdgeRuntime.waitUntil not available, task running directly');
    }

    // Return SSE stream
    return new Response(stream.readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });


  } catch (error) {
    console.error('Error in enhance-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
