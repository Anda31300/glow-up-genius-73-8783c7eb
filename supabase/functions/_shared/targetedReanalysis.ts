/**
 * 🎯 TARGETED RE-ANALYSIS FUNCTION
 * Calls Gemini to analyze current image and generate targeted improvement prompts
 * based on adaptive goals and breakthrough mode
 */

interface AdaptiveGoal {
  factor: string;
  label: string;
  current: number;
  goal: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  rationale: string;
  zone: string;
  isBreakthroughMode?: boolean;
  breakthroughLevel?: 'soft' | 'medium' | 'intense';
}

/**
 * 🎯 P0: REINFORCEMENT PROMPTS
 * Generate 2 reinforcement prompts that strengthen the selected variant's PRIMARY AXIS
 * while addressing adaptive goals through SECONDARY adjustments
 * 
 * @param imageBase64 - Current image to analyze (base64)
 * @param selectedRecipe - Recipe of the selected variant
 * @param adaptiveGoals - Goals from adaptive system
 * @param contextWeights - Contextual weights for this image type
 * @param mode - Enhancement mode (subtle/balanced/intense)
 * @param apiKey - Lovable API key
 * @param language - User language
 * @returns Array of 2 reinforcement prompts or empty array if failed
 */
export async function generateReinforcementPrompts(
  imageBase64: string,
  selectedRecipe: {
    primaryAxis: string;
    selectedAspects: string[];
    mode: string;
    intensityRange: string;
    preservationLevel: number;
  },
  adaptiveGoals: AdaptiveGoal[],
  contextWeights: { theme: number; technical: number; aesthetic: number; preservation: number },
  mode: string,
  apiKey: string,
  language: string = 'fr',
  category?: string,
  subCategory?: string,
  derivatives?: string[]
): Promise<string[]> {
  try {
    // Extract critical and high priority goals
    const priorityGoals = adaptiveGoals.filter(g => 
      g.priority === 'critical' || g.priority === 'high'
    ).slice(0, 3); // Max 3 goals

    if (priorityGoals.length === 0) {
      console.log('[generateReinforcementPrompts] No priority goals found, skipping reinforcement');
      return [];
    }

    // Detect breakthrough level if any goal has it
    const breakthroughGoals = priorityGoals.filter(g => g.isBreakthroughMode);
    const breakthroughLevel = breakthroughGoals.length > 0
      ? (breakthroughGoals.find(g => g.breakthroughLevel === 'intense')?.breakthroughLevel ||
         breakthroughGoals.find(g => g.breakthroughLevel === 'medium')?.breakthroughLevel ||
         'soft')
      : null;

    console.log(`[generateReinforcementPrompts] Reinforcing PRIMARY AXIS: ${selectedRecipe.primaryAxis}`);
    console.log(`[generateReinforcementPrompts] Priority goals:`, priorityGoals.map(g => `${g.label}: ${g.current.toFixed(1)}→${g.goal.toFixed(1)}`));
    if (breakthroughLevel) {
      console.log(`[generateReinforcementPrompts] 🚀 Breakthrough Mode: ${breakthroughLevel.toUpperCase()}`);
    }

    // Build context-specific guidance
    const contextGuidance = category && derivatives ? `
IMAGE CONTEXT:
- Category: ${category}
- SubCategory: ${subCategory || 'N/A'}
- Derivatives: ${derivatives.join(", ")}

CONTEXT-SPECIFIC GUIDANCE:
${category === 'Selfie/Portrait' && derivatives.includes('LinkedIn') 
  ? '- Focus on professional studio lighting, clean backgrounds, confident expressions'
  : category === 'Product' && derivatives.includes('E-commerce')
  ? '- Focus on clean white backgrounds, soft shadows, vibrant colors, texture details'
  : category === 'Selfie/Portrait' && derivatives.includes('Social Media')
  ? '- Focus on vibrant colors, engaging atmosphere, dynamic lighting'
  : '- Adapt enhancements to the specific image type and purpose'
}
` : '';

    // Build system prompt for Gemini
    const systemPrompt = `You are an expert AI image enhancement analyst specializing in VARIANT REINFORCEMENT. Your role is to:
1. ANALYZE the current image and the selected variant's recipe
2. GENERATE 2 reinforcement prompts that STRENGTHEN the variant while addressing adaptive goals

${contextGuidance}

REINFORCEMENT MODE: ${breakthroughLevel === 'soft' ? 'SUBTLE' : breakthroughLevel === 'medium' ? 'BALANCED' : breakthroughLevel === 'intense' ? 'INTENSE' : mode.toUpperCase()}
- Apply the mode-specific constraints (intensity, permissions, preservation)
- Stay coherent with the selected recipe's primary axis

**SELECTED VARIANT RECIPE:**
- Primary Axis: ${selectedRecipe.primaryAxis} (was 75-80% focus in initial variant)
- Selected Aspects: ${selectedRecipe.selectedAspects.join(', ')}
- Mode: ${mode} (${selectedRecipe.intensityRange})
- Current Preservation: ${selectedRecipe.preservationLevel}%

**ADAPTIVE GOALS (from current iteration analysis):**
${priorityGoals.map((g, idx) => `${idx + 1}. **${g.label}**: ${g.current.toFixed(1)}/10 → TARGET: ${g.goal.toFixed(1)}/10
   - Zone: ${g.zone}
   - Gap: +${(g.goal - g.current).toFixed(1)}
   - Rationale: ${g.rationale}`).join('\n')}

**CONTEXTUAL WEIGHTS (Critical for preservation):**
- Preservation: ${(contextWeights.preservation * 100).toFixed(0)}% ${contextWeights.preservation >= 0.50 ? '🔴 CRITICAL - MUST preserve subject identity!' : ''}
- Aesthetic: ${(contextWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextWeights.theme * 100).toFixed(0)}%

${breakthroughLevel ? `
**🚀 BREAKTHROUGH MODE: ${breakthroughLevel.toUpperCase()}**
${breakthroughLevel === 'intense' ? `
- Apply DRAMATIC reinforcement (40-70% intensity)
- Be BOLD and AUDACIOUS in your improvements
- Example: "Transformer radicalement", "Dramatiquement renforcer"
` : breakthroughLevel === 'medium' ? `
- Apply SIGNIFICANT reinforcement (30-50% intensity)
- Be CREATIVE while maintaining natural look
- Example: "Fortement améliorer", "Significativement renforcer"
` : `
- Apply GENTLE but NOTICEABLE reinforcement (20-35% intensity)
- Introduce subtle creativity to overcome plateau
- Example: "Progressivement améliorer", "Subtilement renforcer"
`}` : ''}

---

## YOUR MISSION:

1. **ANALYZE** the image and identify what worked well in the selected variant + what needs improvement

2. **GENERATE 2 REINFORCEMENT PROMPTS** that:
   - STRENGTHEN the primary axis (${selectedRecipe.primaryAxis}) that worked well (70-75% focus, slightly reduced from initial 75-80%)
   - ADDRESS the adaptive goals by adjusting SECONDARY aspects (25-30%)
   - MAINTAIN coherence with the selected variant's aesthetic
   - DO NOT create a new combination - REINFORCE the existing one
   - Are written in ${language === 'fr' ? 'French' : language === 'en' ? 'English' : language}

**REINFORCEMENT STRUCTURE:**
Each prompt should:
- Start with reinforcing the PRIMARY AXIS (70-75% focus)
- Add SECONDARY adjustments to address adaptive goals (25-30%)
- Include specific percentages (e.g., "+35% exposure", "-10% saturation")
- End with preservation reminder if needed
- Be 3-5 sentences long

**IMPORTANT:**
- Your prompts will be sent DIRECTLY to Nano Banana
- Be SPECIFIC and ACTIONABLE (not vague)
- Use percentages and concrete instructions
- KEEP the variant's identity while improving weak scores
${breakthroughLevel ? '- Apply BREAKTHROUGH MODE intensity guidelines' : ''}

---

## OUTPUT FORMAT:

Respond with a JSON object:

{
  "analysis": "<1-2 sentences: what worked in the selected variant + what needs improvement>",
  "reinforcementPrompts": [
    "<First reinforcement prompt: strengthen PRIMARY AXIS + address goal 1>",
    "<Second reinforcement prompt: strengthen PRIMARY AXIS + address goal 2 differently>"
  ]
}`;

    console.log('[generateReinforcementPrompts] Calling Gemini for reinforcement analysis...');
    
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this image and generate 2 reinforcement prompts that strengthen the ${selectedRecipe.primaryAxis} axis while addressing the adaptive goals. ${breakthroughLevel ? `Remember: BREAKTHROUGH MODE ${breakthroughLevel.toUpperCase()} is ACTIVE!` : ''}`
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in Gemini response');
    }

    const parsed = JSON.parse(content);
    
    if (!parsed.reinforcementPrompts || parsed.reinforcementPrompts.length === 0) {
      throw new Error('No reinforcement prompts generated');
    }

    console.log('[generateReinforcementPrompts] ✅ Gemini analysis:', parsed.analysis);
    console.log('[generateReinforcementPrompts] ✅ Generated 2 reinforcement prompts');
    parsed.reinforcementPrompts.forEach((prompt: string, idx: number) => {
      console.log(`  ${idx + 1}. ${prompt.substring(0, 100)}...`);
    });

    return parsed.reinforcementPrompts.slice(0, 2); // Ensure max 2 prompts

  } catch (error) {
    console.error('[generateReinforcementPrompts] ❌ Failed to generate reinforcement prompts:', error);
    return []; // Return empty array as fallback
  }
}

/**
 * Generate 2 targeted improvement prompts using Gemini
 * 
 * @param imageBase64 - Current image to analyze (base64)
 * @param adaptiveGoals - Goals from adaptive system
 * @param contextWeights - Contextual weights for this image type
 * @param isBreakthroughMode - Whether breakthrough mode is active
 * @param apiKey - Lovable API key
 * @param language - User language
 * @returns Array of 2 targeted prompts or empty array if failed
 */
export async function generateTargetedImprovementPrompts(
  imageBase64: string,
  adaptiveGoals: AdaptiveGoal[],
  contextWeights: { theme: number; technical: number; aesthetic: number; preservation: number },
  isBreakthroughMode: boolean,
  apiKey: string,
  language: string = 'fr'
): Promise<string[]> {
  try {
    // Extract critical and high priority goals
    const priorityGoals = adaptiveGoals.filter(g => 
      g.priority === 'critical' || g.priority === 'high'
    ).slice(0, 3); // Max 3 goals

    if (priorityGoals.length === 0) {
      console.log('[targetedReanalysis] No priority goals found, skipping targeted re-analysis');
      return [];
    }

    // Detect breakthrough level if any goal has it
    const breakthroughGoals = priorityGoals.filter(g => g.isBreakthroughMode);
    const breakthroughLevel = breakthroughGoals.length > 0
      ? (breakthroughGoals.find(g => g.breakthroughLevel === 'intense')?.breakthroughLevel ||
         breakthroughGoals.find(g => g.breakthroughLevel === 'medium')?.breakthroughLevel ||
         'soft')
      : null;

    console.log(`[targetedReanalysis] Priority goals:`, priorityGoals.map(g => `${g.label}: ${g.current.toFixed(1)}→${g.goal.toFixed(1)}`));
    if (breakthroughLevel) {
      console.log(`[targetedReanalysis] 🚀 Breakthrough Mode: ${breakthroughLevel.toUpperCase()}`);
    }

    // Build system prompt for Gemini
    const systemPrompt = `You are an expert AI image enhancement analyst. Your role is to:
1. ANALYZE the current image and identify specific weaknesses
2. GENERATE 2 targeted improvement prompts for Nano Banana (image generation AI)

**CURRENT IMAGE ANALYSIS CONTEXT:**

**Priority Goals to Address:**
${priorityGoals.map((g, idx) => `${idx + 1}. **${g.label}**: ${g.current.toFixed(1)}/10 → TARGET: ${g.goal.toFixed(1)}/10
   - Zone: ${g.zone}
   - Gap: +${(g.goal - g.current).toFixed(1)}
   - Rationale: ${g.rationale}`).join('\n')}

**Contextual Weights (Critical for preservation):**
- Preservation: ${(contextWeights.preservation * 100).toFixed(0)}% ${contextWeights.preservation >= 0.50 ? '🔴 CRITICAL - MUST preserve subject identity!' : ''}
- Aesthetic: ${(contextWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextWeights.theme * 100).toFixed(0)}%

${breakthroughLevel ? `
**🚀 BREAKTHROUGH MODE: ${breakthroughLevel.toUpperCase()}**
${breakthroughLevel === 'intense' ? `
- Apply DRAMATIC transformations (40-70% intensity)
- Be BOLD and AUDACIOUS in your improvements
- Break out of stagnation with CREATIVE solutions
- Example instructions: "Transformer radicalement", "Dramatiquement améliorer", "Audacieusement renforcer"
` : breakthroughLevel === 'medium' ? `
- Apply SIGNIFICANT transformations (30-50% intensity)
- Be CREATIVE while maintaining natural look
- Example instructions: "Fortement améliorer", "Significativement renforcer"
` : `
- Apply GENTLE but NOTICEABLE transformations (20-35% intensity)
- Introduce subtle creativity to overcome plateau
- Example instructions: "Progressivement améliorer", "Subtilement renforcer"
`}` : ''}

---

## YOUR MISSION:

1. **ANALYZE** the image and identify the SPECIFIC weaknesses related to the priority goals
   - What exactly is causing the low scores?
   - What specific aspects need improvement?

2. **GENERATE 2 TARGETED PROMPTS** that:
   - Address the SPECIFIC gaps identified in the priority goals
   - Are DIFFERENT from each other (explore 2 distinct improvement strategies)
   - Include CONCRETE percentages and adjustments
   - PRESERVE subject identity (${(contextWeights.preservation * 100).toFixed(0)}% priority)
   - Are written in ${language === 'fr' ? 'French' : language === 'en' ? 'English' : language}

**PROMPT STRUCTURE:**
Each prompt should:
- Start with the main transformation goal
- Include specific percentages (e.g., "+35% exposure", "-10% saturation")
- Address 2-3 priority goals simultaneously
- End with preservation reminder if needed
- Be 3-5 sentences long

**IMPORTANT:**
- Your prompts will be sent DIRECTLY to Nano Banana
- Be SPECIFIC and ACTIONABLE (not vague)
- Use percentages and concrete instructions
${breakthroughLevel ? '- Apply BREAKTHROUGH MODE intensity guidelines' : ''}

---

## OUTPUT FORMAT:

Respond with a JSON object:

{
  "analysis": "<1-2 sentences describing what you see in the image and the main weaknesses>",
  "targetedPrompts": [
    "<First targeted prompt addressing goals in a specific way>",
    "<Second targeted prompt addressing goals differently>"
  ]
}`;

    console.log('[targetedReanalysis] Calling Gemini for targeted analysis...');
    
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this image and generate 2 targeted improvement prompts based on the priority goals and context provided. ${breakthroughLevel ? `Remember: BREAKTHROUGH MODE ${breakthroughLevel.toUpperCase()} is ACTIVE!` : ''}`
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in Gemini response');
    }

    const parsed = JSON.parse(content);
    
    if (!parsed.targetedPrompts || parsed.targetedPrompts.length === 0) {
      throw new Error('No targeted prompts generated');
    }

    console.log('[targetedReanalysis] ✅ Gemini analysis:', parsed.analysis);
    console.log('[targetedReanalysis] ✅ Generated 2 targeted prompts');
    parsed.targetedPrompts.forEach((prompt: string, idx: number) => {
      console.log(`  ${idx + 1}. ${prompt.substring(0, 100)}...`);
    });

    return parsed.targetedPrompts.slice(0, 2); // Ensure max 2 prompts

  } catch (error) {
    console.error('[targetedReanalysis] ❌ Failed to generate targeted prompts:', error);
    return []; // Return empty array as fallback
  }
}
