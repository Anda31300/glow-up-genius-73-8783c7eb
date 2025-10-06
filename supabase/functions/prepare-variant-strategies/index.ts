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
      language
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
    const promptGenSystemPrompt = `You are an expert AI image enhancement strategist. Your role is to create 4 INTELLIGENT IMPROVEMENT STRATEGIES (Alchemical Combinations) for an image editor AI.

${autoModeInstructions}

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
        "<aspect 4>"
      ],
      "coherentPrompt": "<COMPLETE natural language instruction combining ALL aspects for image AI, 3-5 sentences>"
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
- Combine ALL aspects naturally in 3-5 sentences
- Make aspects work together coherently
- If Preservation is ${(contextWeights.preservation * 100).toFixed(0)}%, explicitly mention preserving subject identity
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
    
    // 🎯 P2-6: VALIDATE GEMINI OUTPUT
    const strategies = parsed.strategies;
    
    if (!Array.isArray(strategies)) {
      console.error('[prepare-variant-strategies] ❌ Invalid Gemini response: strategies is not an array');
      throw new Error('Gemini did not return a valid strategies array');
    }
    
    if (strategies.length !== 4) {
      console.error(`[prepare-variant-strategies] ❌ Gemini returned ${strategies.length} strategies instead of 4`);
      throw new Error(`Expected 4 strategies but received ${strategies.length}`);
    }
    
    // Validate each strategy has required fields
    const requiredFields = ['strategyIndex', 'strategyName', 'improvementApproach', 'combinedAspects', 'coherentPrompt'];
    for (let i = 0; i < strategies.length; i++) {
      const strategy = strategies[i];
      for (const field of requiredFields) {
        if (!strategy[field]) {
          console.error(`[prepare-variant-strategies] ❌ Strategy ${i + 1} missing required field: ${field}`);
          throw new Error(`Strategy ${i + 1} is missing required field: ${field}`);
        }
      }
      
      if (!Array.isArray(strategy.combinedAspects) || strategy.combinedAspects.length === 0) {
        console.error(`[prepare-variant-strategies] ❌ Strategy ${i + 1} has invalid combinedAspects`);
        throw new Error(`Strategy ${i + 1} has invalid combinedAspects array`);
      }
    }
    
    console.log('[prepare-variant-strategies] ✅ Validation passed: 4 valid strategies');
    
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
