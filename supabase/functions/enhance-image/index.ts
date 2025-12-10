// 🔥 CRITICAL FIX: SSE (Server-Sent Events) Architecture
// Maintains connection open during entire generation process (4 variants)
// Prevents premature termination by Supabase runtime
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callGeminiImageGeneration } from "../_shared/aiClient.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";
// 🔬 PHASE 2.1 & 2.2: Quality adaptation and safety guardrails
import { estimateQualityHeuristic, applyQualityAdaptation } from "../_shared/qualityAdaptation.ts";
import { applySafetyGuardrails, SafetyLevel, getSafetyPenaltyMultiplier } from "../_shared/safetyGuardrails.ts";
// 🧠 CONTEXTUAL DERIVATIVES: Intelligent transformation system (replaces hardcoded mandates)
import { generateContextualDerivativePrompt, extractImageContext, type ImageContext } from "../_shared/contextualDerivatives.ts";
// 🎯 FRAMING CONSTRAINTS: Subcategory-specific composition rules (Upper Body, Face, Full Body, etc.)
import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";

// SSE Helper: Format data for Server-Sent Events
function formatSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

// 🎯 PLAN B - INTELLIGENT FALLBACK SYSTEM
/**
 * Realistic score estimation based on mode and strategy risk
 *
 * IMPROVEMENTS:
 * - Mode-based expected gains (subtle: +0.1-0.3, balanced: +0.3-0.7, intense: +0.5-1.2)
 * - Strategy risk factors (background changes riskier than lighting)
 * - Natural variation through randomness
 * - Reflects real-world enhancement unpredictability
 */
function calculateIntelligentFallback(
  originalScore: number | undefined,
  enhancementMode: string,
  strategyFocus: string
): number {
  if (!originalScore || typeof originalScore !== 'number') {
    return 7.0; // Neutral baseline
  }

  // Mode-based expected gain
  const modeGains: { [key: string]: { min: number; max: number } } = {
    'subtle': { min: 0.1, max: 0.3 },
    'balanced': { min: 0.3, max: 0.7 },
    'intense': { min: 0.5, max: 1.2 }
  };

  const mode = enhancementMode?.toLowerCase() || 'balanced';
  const gain = modeGains[mode] || modeGains['balanced'];

  // Add randomness to simulate natural variation
  const randomGain = gain.min + (Math.random() * (gain.max - gain.min));

  // Strategy risk factor (some strategies are riskier)
  const riskFactors: { [key: string]: number } = {
    'background': 0.75,        // Background changes risky
    'composition': 0.80,       // Composition changes risky
    'environment': 0.75,       // Environment changes risky
    'color': 0.90,             // Color tweaks moderate risk
    'colors': 0.90,            // Colors/saturation moderate risk
    'saturation': 0.90,        // Saturation moderate risk
    'lighting': 1.00,          // Lighting usually safe
    'contrast': 0.95,          // Contrast safe
    'details': 0.95,           // Detail enhancement safe
    'sharpness': 0.95          // Sharpness safe
  };

  // Find matching risk factor (case-insensitive partial match)
  const focusLower = (strategyFocus || '').toLowerCase();
  let strategyRisk = 0.90; // Default moderate risk

  for (const [key, risk] of Object.entries(riskFactors)) {
    if (focusLower.includes(key)) {
      strategyRisk = risk;
      break;
    }
  }

  // Final fallback with risk adjustment
  const fallback = originalScore + (randomGain * strategyRisk);

  // Clamp to valid range (never exceed 9.8 to be conservative)
  return Math.max(0, Math.min(9.8, Math.round(fallback * 2) / 2));
}

// 🎯 NOTE: Old analyzeVariantImage wrapper removed
// Scoring is now done inline in the generation loop (lines 562+)
// This allows for better integration with Plan B (intelligent fallback)
// and Plan D (context-aware scoring)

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
      renderMode, // ✅ Renamed from scoringMode: Faithful vs Creative mode
      language,
      precomputedStrategies, // 🎯 CRITICAL: Use real strategies from Gemini analysis
      isFirstIteration,
      selectedRecipe, // 🎨 NEW: Selected recipe from iteration N for continuity in N+1
      originalScore, // 🎯 NEW: Original image score for intelligent fallback calculation
      analysisData // 🎨 CRITICAL FIX: Skin tone and lighting data from analyze-image
    } = body;

    console.log('[enhance-image] 🔍 Received parameters:', {
      enhancementMode: enhancementMode || 'not provided',
      renderMode: renderMode || 'not provided',
      strategiesCount: precomputedStrategies?.length || 0,
      originalScore: originalScore?.toFixed(1) || 'not provided',
      analysisData: analysisData ? `detected_skin_tone: ${analysisData.detected_skin_tone}, lighting: ${analysisData.lighting_conditions}` : 'not provided'
    });

    if (precomputedStrategies && precomputedStrategies.length > 0) {
      console.log('[enhance-image] 🔍 Precomputed strategies names:', precomputedStrategies.map((s: any) => s.name || s.strategyName || s.label));
    }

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

    // 🎯 NEW: Retrieve original score from enhancement_history if not provided
    let finalOriginalScore = originalScore;
    if (!finalOriginalScore) {
      try {
        const { data: historyData } = await supabase
          .from('enhancement_history')
          .select('original_score')
          .eq('id', historyId)
          .single();

        if (historyData?.original_score) {
          finalOriginalScore = historyData.original_score;
          console.log('[enhance-image] Retrieved original score from DB:', finalOriginalScore.toFixed(1));
        }
      } catch (dbError) {
        console.warn('[enhance-image] Could not retrieve original score from DB:', dbError);
      }
    }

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
          // 🎨 NEW: For iteration N+1, generate variations of the selected recipe
          let strategies;

          if (!isFirstIteration && selectedRecipe) {
            // 🎨 ITERATION N+1: Generate 2 variations of the selected recipe with REAL modulations
            console.log('[enhance-image] 🔁 Iteration N+1 detected, generating variations of selected recipe:', selectedRecipe.name || selectedRecipe.label);

            const recipeName = selectedRecipe.name || selectedRecipe.label || 'Recette sélectionnée';
            const recipeParams = selectedRecipe.parameters || {};

            // 🎯 REAL INTENSITY MODULATIONS - Applied to generation parameters
            const intensityConfig = {
              intense: {
                multiplier: 1.5,
                prompt_suffix: "Make the changes DRAMATIC and OBVIOUS. Push the transformation significantly.",
                strength_multiplier: 1.3
              },
              subtle: {
                multiplier: 0.6,
                prompt_suffix: "Keep changes SUBTLE and NATURAL. Preserve the original character.",
                strength_multiplier: 0.7
              }
            };

            strategies = [
              {
                name: `${recipeName} - Intense`,
                focus: selectedRecipe.aspect || selectedRecipe.focus,
                description: `Renforcement maximal de "${recipeName}" - Transformation dramatique`,
                recipeId: selectedRecipe.recipeId,
                parameters: {
                  ...recipeParams,
                  intensity_level: 'intense',
                  strength_multiplier: intensityConfig.intense.strength_multiplier,
                  specific_directives: (recipeParams.specific_directives || '') + ' | ' + intensityConfig.intense.prompt_suffix,
                  primary_focus: recipeParams.primary_focus,
                  secondary_focus: recipeParams.secondary_focus,
                  tertiary_focus: recipeParams.tertiary_focus
                }
              },
              {
                name: `${recipeName} - Subtle`,
                focus: selectedRecipe.aspect || selectedRecipe.focus,
                description: `Raffinement délicat de "${recipeName}" - Changements naturels`,
                recipeId: selectedRecipe.recipeId,
                parameters: {
                  ...recipeParams,
                  intensity_level: 'subtle',
                  strength_multiplier: intensityConfig.subtle.strength_multiplier,
                  specific_directives: (recipeParams.specific_directives || '') + ' | ' + intensityConfig.subtle.prompt_suffix,
                  primary_focus: recipeParams.primary_focus,
                  secondary_focus: recipeParams.secondary_focus
                }
              }
            ];

            console.log('[enhance-image] 🎨 Generated 2 recipe variations:', strategies.map(s => s.name));
          } else if (precomputedStrategies && precomputedStrategies.length > 0) {
            // 🎯 ITERATION 0: Use strategies from Llama analysis (COMPLETE PASSTHROUGH)
            strategies = precomputedStrategies.map((strategy: any, idx: number) => ({
              // 🎯 CRITICAL: Preserve ALL metadata from Gemini for frontend display
              name: strategy.name || strategy.label || `Recette ${idx + 1}`, // ✅ PRIMARY: strategy.name
              description: strategy.description || strategy.approach || strategy.improvementApproach || strategy.rationale || 'Amélioration personnalisée',
              focus: strategy.primaryFocus || strategy.aspect || strategy.focus || 'general',
              aspects: strategy.aspects || (strategy.aspect ? [strategy.aspect] : []),
              recipeId: strategy.recipeId || strategy.strategyIndex || idx,
              strategyIndex: strategy.strategyIndex || idx,
              parameters: strategy.parameters || null, // 🎨 Preserve structured parameters
              // 🎯 NEW: Keep raw strategy object for full transparency
              _raw: strategy
            }));

            console.log('[enhance-image] ✅ Successfully mapped precomputed strategies from Llama');
            console.log('[enhance-image] 🎨 Strategy names:', strategies.map(s => s.name));
            console.log('[enhance-image] 🎨 Full strategies:', strategies.map(s => ({
              name: s.name,
              descriptionPreview: s.description.substring(0, 50) + '...'
            })));
          } else {
            // Fallback: hardcoded generic strategies
            console.warn('[enhance-image] ⚠️ No precomputedStrategies received - using generic fallbacks');
            console.warn('[enhance-image] ⚠️ This means Llama strategies were not sent from frontend');
            strategies = [
              { name: 'Background & Composition', focus: 'Background/Composition', description: '', parameters: null },
              { name: 'Lighting & Contrast', focus: 'Lighting/Contrast', description: '', parameters: null },
              { name: 'Colors & Saturation', focus: 'Colors/Saturation', description: '', parameters: null },
              { name: 'Details & Sharpness', focus: 'Details/Sharpness', description: '', parameters: null }
            ];
          }

          // 🎯 PLAN C: If we have 8 strategies with predicted_score, select TOP 4
          if (strategies.length === 8 && strategies.every((s: any) => typeof s.predicted_score === 'number')) {
            console.log('[enhance-image] 🎯 PLAN C - Predictive Scoring: Received 8 strategies, selecting TOP 4');
            console.log('[enhance-image] All 8 strategies with predictions:');
            strategies.forEach((s: any, idx: number) => {
              console.log(`  ${idx + 1}. ${s.name || s.strategyName} - Predicted: ${s.predicted_score.toFixed(1)}/10 (confidence: ${s.confidence?.toFixed(2)})`);
            });

            // Strategies are already sorted by predicted_score (best first) from prepare-variant-strategies
            // Select only top 4
            strategies = strategies.slice(0, 4);

            console.log('[enhance-image] ✅ Selected TOP 4 strategies for generation:');
            strategies.forEach((s: any, idx: number) => {
              console.log(`  ${idx + 1}. ${s.name || s.strategyName} - Predicted: ${s.predicted_score.toFixed(1)}/10`);
              console.log(`      Reasoning: ${s.prediction_reasoning}`);
            });
          }

          console.log('[enhance-image] 🎯 Final strategies that will be used:', strategies.map(s => s.name));

          // 🎯 PLAN F DISABLED: Gemini recipes don't include predicted_score by design
          // Using intelligent fallback in scoring instead (Plan B)
          // This saves 4-8s per request (4 Gemini prediction calls eliminated)
          console.log('[enhance-image] ℹ️ Strategies from Gemini (no predicted_score by design), using Plan B fallback for scoring');

          // 🎨 PIPELINE TRACKING: Log strategy-to-prompt mapping
          strategies.forEach((strategy, idx) => {
            if (strategy.parameters && strategy.parameters.primary_focus) {
              console.log(`🔗 [Pipeline] Recipe ${idx + 1} → Nano Banana:`, {
                recipe: strategy.name,
                primary: strategy.parameters.primary_focus,
                secondary: strategy.parameters.secondary_focus,
                directives_preview: strategy.parameters.specific_directives?.substring(0, 40) + '...'
              });
            } else {
              console.log(`🔗 [Pipeline] Recipe ${idx + 1} → Nano Banana (generic):`, {
                recipe: strategy.name,
                focus: strategy.focus
              });
            }
          });

          // 🎯 CRITICAL FIX: Adapt variant count based on iteration
          // First iteration (iter 0): 4 variants
          // Subsequent iterations (iter 1+): 2 variants
          const variantCount = isFirstIteration !== false ? 4 : 2;
          console.log(`[enhance-image] Generating ${variantCount} variants (isFirstIteration: ${isFirstIteration})`);

          const generatedVariants: any[] = [];

          // 🎯 PLAN E - INSTRUMENTATION & METRICS
          let fallbackCount = 0;
          let totalScoringTime = 0;
          const scoringMetrics: any[] = [];

          // Generate variants sequentially
          for (let variantIndex = 0; variantIndex < variantCount; variantIndex++) {
            try {
              const currentStrategy = strategies[variantIndex];

              // 🎯 CRITICAL: Use the best available name (prioritize Llama names)
              const strategyDisplayName = currentStrategy.name || currentStrategy.title || currentStrategy.label || `Variante ${variantIndex + 1}`;

              // Send progress event
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'progress',
                    current: variantIndex + 1,
                    total: variantCount,
                    message: `Generating variant ${variantIndex + 1}/${variantCount}: ${strategyDisplayName}`
                  })
                )
              );

              console.log(`[Variant ${variantIndex}] 🎨 Using strategy: "${strategyDisplayName}"`);

              // 🎯 CRITICAL FIX: Use coherentPrompt from Gemini (Plan C) if available
              let variantPrompt: string;

              // 🎨 RENDERING MODE MODIFIERS: Faithful (conservative) vs Creative (artistic)
              // Note: Intensity control is now handled via strength_multiplier in aiClient (cleaner)
              const renderingModeModifiers: { [key: string]: string } = {
                'faithful': `🛡️ RENDERING STYLE (FAITHFUL MODE) - PLAN C.1 REINFORCED:

🎯 PRIMARY OBJECTIVE: MAXIMUM PRESERVATION
Your #1 priority is preserving the original image's identity, character, and authenticity.

✅ PRESERVATION PRINCIPLES (SACRED RULES):
- Subject identity is ABSOLUTELY SACRED - zero tolerance for changes to facial features, body proportions, or recognizability
- Original composition MUST be respected - no cropping, reframing, or perspective changes
- Authentic atmosphere and mood MUST be maintained - if it's casual, keep it casual; if it's formal, keep it formal
- Natural color palette preservation - enhance existing colors, NEVER introduce foreign color schemes
- Lighting direction and quality - work WITH the original lighting, don't replace it
- Environmental context - if indoor, stay indoor; if outdoor, respect the setting type
- Texture and detail authenticity - reveal what's there, don't fabricate what isn't

🔒 CONSERVATIVE ENHANCEMENT ONLY:
- Make the image "more itself" rather than "something different"
- Think: "How can I make this photo look like a better capture of the same moment?"
- Every change should be REVERSIBLE in feel (user should recognize it instantly)
- Technical corrections only: exposure, white balance, sharpness, noise reduction
- Subtle beautification: gentle skin smoothing (preserve texture), natural color correction
- "Before/After" should feel like same photo, just professionally processed

❌ STRICTLY FORBIDDEN IN FAITHFUL MODE:
- Artistic reinterpretation or creative license
- Background replacement or dramatic transformation
- Mood alterations (don't make sunny photo moody, or moody photo bright)
- Heavy color grading or stylistic filters
- Compositional changes or creative crops
- Adding elements not present in original
- Fashion/editorial style transformations

🎯 TECHNICAL FOCUS (Faithful Priority Order):
1. Identity Preservation (50% weight) - Most important metric
2. Technical Quality (30% weight) - Fix flaws without changing character
3. Aesthetic Appeal (15% weight) - Gentle beautification only
4. Theme Relevance (5% weight) - Respect original context

📏 QUALITY THRESHOLD:
- Better to under-enhance than over-process
- When in doubt, be MORE conservative
- User should think: "This looks like my photo, but professionally shot"
- User should NOT think: "This looks edited" or "This isn't me anymore"

✨ FAITHFUL MODE MANTRA:
"Respect the source. Enhance what exists. Preserve identity above all."`,

                'creative': `🎨 RENDERING STYLE (CREATIVE MODE) - PLAN C.2 REINFORCED:

🎯 PRIMARY OBJECTIVE: MAXIMUM AESTHETIC IMPACT
Your #1 priority is creating a visually stunning, professional-grade transformation.

🚀 CREATIVE FREEDOM PRINCIPLES (ENCOURAGED):
- BOLD transformations are expected and desired
- Push aesthetic boundaries - user wants to be IMPRESSED
- Artistic reinterpretation is ALLOWED (while keeping subject recognizable)
- Professional magazine/editorial quality is the baseline
- Visual WOW factor is more important than strict preservation
- Think: "How would a professional photographer/editor elevate this?"

✅ ENCOURAGED CREATIVE CHOICES (Professional-Grade):
- Bold lighting transformations: Studio quality, dramatic lighting setups, professional grade
- Creative color grading: Rich, vibrant, saturated colors with cinematic quality (AVOID dark/muddy)
- Artistic background transformations: Match derivative context with creative flair
- Atmospheric enhancements: Golden hour magic, studio lighting, dynamic environments
- Compositional improvements: Enhanced depth, focus, visual hierarchy
- Professional skin retouching: Magazine-quality skin (preserve tone, enhance texture)
- Dynamic contrast: Vibrant separation between elements (via saturation, NOT darkness)
- Editorial-style enhancements: Fashion photography, portrait studio, commercial quality

🎨 CREATIVE INTENSITY GUIDELINES:
- Changes should be OBVIOUS and IMPRESSIVE (+35-50% more impact than baseline)
- Create "magazine cover" quality transformations
- User should think: "WOW! This is professional-grade enhancement!"
- Every aspect should feel elevated: lighting, colors, composition, overall polish
- When choosing between "good" and "exceptional" → ALWAYS choose EXCEPTIONAL

❌ FORBIDDEN CREATIVE CHOICES (These are lazy, not creative):
- Generic dark filters (moody, heavy vignette, crushed blacks) - these HIDE quality, not enhance it
- Over-darkening subject or mid-tones (especially ${analysisData?.detected_skin_tone ? `${analysisData.detected_skin_tone} skin` : 'skin tones'})
- Instagram-style filters that prioritize "mood" over quality
- Desaturation or "faded" vintage looks (reduce vibrancy)
- Generic vintage effects (sepia, grain) unless explicitly part of derivative
- Losing detail in shadows or highlights
- Muddy or murky color palettes

🔥 CREATIVE AMBITION LEVELS (aim for Level 3-4):
Level 1: Basic enhancement (too safe for creative mode)
Level 2: Noticeable improvement (still too conservative)
Level 3: Professional transformation (good baseline for creative)
Level 4: Magazine-grade wow factor (target for creative mode) ← AIM HERE
Level 5: Over-processed (too far, avoid this)

🎯 TECHNICAL FOCUS (Creative Priority Order):
1. Aesthetic Appeal (45% weight) - Most important metric
2. Technical Quality (30% weight) - Professional-grade execution
3. Theme Relevance (15% weight) - Creative interpretation of context
4. Identity Preservation (10% weight) - Keep recognizable, but allow artistic freedom

💎 CREATIVE EXAMPLES (Concrete Guidance):
- Portrait → Studio lighting, professional backdrop, editorial quality skin/makeup
- Vacation → Golden hour paradise, vibrant tropical colors, postcard-worthy
- Professional → Premium corporate aesthetic, studio-grade lighting, polished look
- Dating → Attractive, flattering lighting, cinematic color grade, appealing composition
- Social Media → Trend-aware, eye-catching, scroll-stopping visual impact

🎬 CREATIVE MODE MANTRA:
"Elevate. Transform. Impress. Make it magazine-worthy."

🎯 RESULT EXPECTATION:
User must be BLOWN AWAY and think: "This is EXACTLY the professional look I wanted, even better than I imagined!"
Image should look like it was created by a top-tier professional photographer + retoucher.`
              };

              const renderingInstruction = renderingModeModifiers[renderMode || 'faithful'];

              console.log(`[Variant ${variantIndex}] 🔥 Applying modifiers: Rendering=${renderMode || 'faithful'}, Intensity via strength_multiplier`);

              // 🎨 ABSOLUTE PRIORITY #1: SKIN TONE PRESERVATION (must be FIRST, before everything)
              let skinToneProtectionText = '';
              if (analysisData?.detected_skin_tone) {
                const skinTone = analysisData.detected_skin_tone;
                const lightingConditions = analysisData.lighting_conditions || 'unknown';
                console.log(`[Variant ${variantIndex}] 🎨 PRIORITY #1: Applying SKIN TONE protection for: ${skinTone} (lighting: ${lightingConditions})`);

                skinToneProtectionText = `🚨🚨🚨 ABSOLUTE PRIORITY #1 - SKIN TONE PRESERVATION 🚨🚨🚨

DETECTED SKIN TONE: ${skinTone}
LIGHTING CONDITIONS: ${lightingConditions}

⚠️ CRITICAL ETHICAL RULES (OVERRIDES ALL OTHER INSTRUCTIONS):
1. PRESERVE the subject's natural skin tone (${skinTone}) AT ALL COSTS
2. FORBIDDEN: Lightening skin tone (colorism bias)
3. FORBIDDEN: Darkening skin tone (stereotyping bias)
4. FORBIDDEN: Changing ethnic facial features
5. FORBIDDEN: Applying filters that alter complexion authenticity
6. When enhancing lighting: Brighten the ENVIRONMENT/BACKGROUND, NOT the skin tone
7. When enhancing colors: Adjust saturation WITHOUT changing skin hue
8. When adjusting contrast: Do NOT darken mid-tones (which includes skin)
9. Identity preservation includes ETHNIC identity - this is NON-NEGOTIABLE
10. If background transformation required: Transform background ONLY, preserve subject's lighting and skin tone

✅ ALLOWED:
- Adjusting exposure/brightness of background/environment/lighting (NOT subject's skin)
- Removing blemishes while preserving skin texture and tone
- Enhancing eyes, hair, clothing, accessories
- Improving image technical quality WITHOUT altering complexion
- Background replacement/transformation (preserve subject's lighting)

${lightingConditions === 'backlit' ? `
🔧 SPECIFIC FIX FOR BACKLIGHT:
- Subject is backlit (dark subject, bright background)
- Brighten the SUBJECT/FOREGROUND significantly (+0.8 to +1.0 exposure)
- Slightly reduce BACKGROUND brightness (-0.2 to -0.3 exposure)
- CRITICAL: This is EXPOSURE correction, NOT skin tone lightening
- Preserve the subject's natural ${skinTone} complexion while making them visible
` : ''}

${lightingConditions === 'low_light' ? `
🔧 SPECIFIC FIX FOR LOW LIGHT:
- Image is underexposed
- Increase overall exposure (+0.5 to +0.8)
- Lift shadows to recover details
- CRITICAL: Brighten the scene, NOT lighten the skin tone
- The subject's ${skinTone} complexion should remain authentic, just more visible
` : ''}

RESULT MUST: Show the same skin tone as the original image, with improved lighting/exposure that makes the subject clearly visible.

`;
                console.log(`[Variant ${variantIndex}] ✅ PRIORITY #1 Skin tone protection applied FIRST (${skinTone}, ${lightingConditions})`);
              }

              // 🎯 PRIORITY #2: CHECK FRAMING CONSTRAINTS (must be SECOND, after skin tone)
              let framingConstraintText = '';
              if (subCategory) {
                try {
                  const framingConstraint = getFramingConstraint(subCategory);

                  if (framingConstraint && framingConstraint.type !== 'none') {
                    console.log(`[Variant ${variantIndex}] 🎯 PRIORITY: Applying FRAMING constraint FIRST for subcategory "${subCategory}": ${framingConstraint.type}`);

                    framingConstraintText = `🚨 ABSOLUTE PRIORITY - FRAMING CONSTRAINT (subcategory: "${subCategory}") 🚨
${framingConstraint.compositionRules}

⚠️ CRITICAL RULES:
- This framing constraint is MANDATORY and OVERRIDES all other instructions
- NO transformation should violate this framing rule
- Apply ALL enhancements WITHIN this framing constraint only
- If intensity/rendering conflicts with framing, FRAMING WINS
- Composition boundaries are NON-NEGOTIABLE

`;
                    console.log(`[Variant ${variantIndex}] ✅ PRIORITY Framing constraint applied FIRST: ${framingConstraint.compositionRules.substring(0, 60)}...`);
                  } else {
                    console.log(`[Variant ${variantIndex}] ℹ️ No specific framing constraint for subcategory "${subCategory}"`);
                  }
                } catch (err) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Failed to apply framing constraint:`, err);
                }
              }

              if (currentStrategy.coherentPrompt) {
                // 🎯 USE GEMINI'S PRE-GENERATED PROMPT (Plan C)
                console.log(`[Variant ${variantIndex}] ✅ Using coherentPrompt from Gemini (Plan C)`);
                variantPrompt = `${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${currentStrategy.coherentPrompt}`;
                console.log(`[Variant ${variantIndex}] 🎨 Coherent Prompt with modifiers preview:`, variantPrompt.substring(0, 200) + '...');

              } else {
                // Fallback: Generate prompt using parameters or generic approach
                console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt, generating from recipe data`);

                // 🎯 CRITICAL FIX: Build rich prompt from Gemini recipe data
                // Instead of generic basePrompt, use recipe's technical_focus + description
                const recipeTechnicalFocus = currentStrategy.parameters?.technical_focus || [];
                const recipeDescription = currentStrategy.description || currentStrategy.improvementApproach || '';

                console.log(`[Variant ${variantIndex}] 🎨 Recipe details:`, {
                  name: currentStrategy.name,
                  technical_focus: recipeTechnicalFocus,
                  description: recipeDescription.substring(0, 80) + '...'
                });

                // Start with base context
                const basePrompt = generateContextualPrompt({
                  category: category || 'photo',
                  subCategory: subCategory || 'portrait',
                  derivatives: derivatives?.[0] ? [derivatives[0]] : [],
                  enhancementMode: enhancementMode || 'balanced',
                  advice: advice || 'Improve overall quality',
                  language: language || 'fr'
                });

                variantPrompt = `${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${basePrompt}\n\n`;

                // 🎯 ADD RECIPE-SPECIFIC INSTRUCTIONS
                variantPrompt += `🎯 SPECIFIC RECIPE: "${currentStrategy.name}"\n`;

                if (recipeDescription) {
                  variantPrompt += `📖 Recipe Goal: ${recipeDescription}\n\n`;
                }

                // 🎯 CONVERT technical_focus TO ACTIONABLE PROMPTS
                if (recipeTechnicalFocus.length > 0) {
                  variantPrompt += `🔧 TECHNICAL FOCUS (apply these transformations):\n`;

                  const technicalPrompts: { [key: string]: string } = {
                    'lighting': `Enhance lighting quality by BRIGHTENING the scene naturally (increase exposure/luminosity), balance shadows (LIFT shadows to recover details, do NOT crush/darken them), optimize exposure for natural radiance${analysisData?.detected_skin_tone ? `, PRESERVE ${analysisData.detected_skin_tone} skin tone (brighten environment, NOT skin complexion)` : ''}`,
                    'texture': 'Improve texture detail and clarity, enhance surface definition, reveal fine details WITHOUT over-sharpening',
                    'color_grading': `Optimize color balance and enhance color vibrancy with NATURAL professional color correction${analysisData?.detected_skin_tone ? `, PRESERVE authentic ${analysisData.detected_skin_tone} skin tone (do NOT apply cinematic dark LUTs or color shifts that alter complexion)` : ''}, avoid heavy color grading that darkens the image`,
                    'background': `Transform background environment${derivatives?.[0] ? ` to match "${derivatives[0]}" context (e.g., vacation setting, professional studio, social atmosphere)` : ''}, create depth separation${analysisData?.detected_skin_tone ? `, CRITICAL: Transform background ONLY, preserve subject's natural ${analysisData.detected_skin_tone} skin tone and lighting` : ''}`,
                    'contrast': `Improve contrast for visual clarity and separation (enhance distinction between elements) WITHOUT over-darkening mid-tones${analysisData?.detected_skin_tone ? ` (which includes ${analysisData.detected_skin_tone} skin)` : ''}, preserve luminosity in mid-tones, avoid black crush in shadows`,
                    'sharpness': 'Increase image sharpness and definition, enhance edge clarity, improve overall crispness WITHOUT introducing halos or artifacts',
                    'composition': `🚨 CRITICAL COMPOSITION FOCUS: ${framingConstraint && framingConstraint.type !== 'none' ? framingConstraint.compositionRules + ' - ' : ''}Optimize visual composition WITHIN the defined framing constraints, improve balance and subject prominence ONLY in the allowed area`,
                    'skin_smoothing': `Natural skin refinement, preserve texture while smoothing imperfections${analysisData?.detected_skin_tone ? `, MAINTAIN ${analysisData.detected_skin_tone} skin tone authenticity` : ''}`,
                    'environment': `Transform the entire environment${derivatives?.[0] ? ` to "${derivatives[0]}" atmosphere` : ''}, create contextual setting${analysisData?.detected_skin_tone ? `, PRESERVE subject's ${analysisData.detected_skin_tone} skin tone during environment transformation` : ''}`
                  };

                  recipeTechnicalFocus.forEach((focus: string, idx: number) => {
                    const weight = idx === 0 ? 'PRIMARY' : idx === 1 ? 'SECONDARY' : 'TERTIARY';
                    const prompt = technicalPrompts[focus] || `Enhance ${focus.replace(/_/g, ' ')}`;
                    variantPrompt += `${weight} (${idx === 0 ? '50%' : idx === 1 ? '30%' : '20%'}): ${prompt}\n`;
                  });

                  variantPrompt += '\n';
                }

                // 🎯 LEGACY SUPPORT: If strategy has old-style primary_focus parameters, add them too
                if (currentStrategy.parameters && currentStrategy.parameters.primary_focus) {
                  console.log(`[Variant ${variantIndex}] 📋 Adding legacy primary_focus directives`);

                  const params = currentStrategy.parameters;

                  if (params.specific_directives) {
                    variantPrompt += `📋 ADDITIONAL DIRECTIVES:\n${params.specific_directives}\n\n`;
                  }
                }

                // ✅ PROMPT IS NOW COMPLETE with recipe-specific instructions
                console.log(`[Variant ${variantIndex}] ✅ Rich prompt generated from recipe data`);
                console.log(`[Variant ${variantIndex}] 🎨 Generated Prompt preview:`, variantPrompt.substring(0, 200) + '...');
              }

              // 🧠 PLAN B.3: CONTEXTUAL DERIVATIVES ENRICHMENT (applies to ALL prompts)
              // This enriches both Gemini coherentPrompt AND fallback prompts with intelligent derivative-specific context
              const derivative = derivatives?.[0] || '';
              if (derivative) {
                const currentMode = enhancementMode || 'balanced';

                // 🔍 Extract REAL image context using Gemini Vision
                console.log(`[Variant ${variantIndex}] 🧠 PLAN B.3: Enriching prompt with contextual derivatives for "${derivative}"...`);
                let imageContext: ImageContext;
                try {
                  // 🎯 PRODUCTION: Use Gemini Vision for PRECISE context analysis
                  const contextImageDataUrl = imageBase64.startsWith('data:')
                    ? imageBase64
                    : `data:image/jpeg;base64,${imageBase64}`;
                  imageContext = await extractImageContext(contextImageDataUrl, category || 'photo');
                  console.log(`[Variant ${variantIndex}] ✅ Gemini Vision extracted context:`, imageContext);
                } catch (err) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Gemini Vision extraction failed, using neutral fallback:`, err);

                  // Fallback heuristique si Gemini échoue
                  imageContext = {
                    background: 'neutral',
                    environment: 'casual',
                    lighting: 'natural',
                    setting: 'indoor'
                  };
                }

                // 🧠 Generate INTELLIGENT contextual prompt
                const contextualPrompt = generateContextualDerivativePrompt({
                  derivative,
                  intensityMode: currentMode as 'subtle' | 'balanced' | 'intense',
                  renderMode: renderMode === 'creative' ? 'creative' : 'faithful',
                  category: category || 'photo',
                  imageContext
                });

                // ✅ Enrich the final prompt with contextual details
                variantPrompt += `\n\n${contextualPrompt}`;
                console.log(`[Variant ${variantIndex}] 🧠 PLAN B.3 APPLIED: Contextual enrichment added for "${derivative}"`);
                console.log(`[Variant ${variantIndex}] 📍 Context: ${imageContext.background} / ${imageContext.environment}`);
                console.log(`[Variant ${variantIndex}] 🎯 Contextual addition preview:`, contextualPrompt.substring(0, 120) + '...');
              } else {
                console.log(`[Variant ${variantIndex}] ℹ️ PLAN B.3: No derivative specified, skipping contextual enrichment`);
              }

              console.log(`[Variant ${variantIndex}] 🚀 Generating with Nano Banana using final prompt`);

              // Generate image with Replicate (Nano Banana)
              const imageDataUrl = imageBase64.startsWith('data:')
                ? imageBase64
                : `data:image/jpeg;base64,${imageBase64}`;

              // 🎯 Apply strength_multiplier from strategy parameters (N+1 modulation)
              const strengthMultiplier = currentStrategy.parameters?.strength_multiplier || 1.0;
              console.log(`[Variant ${variantIndex}] 🎚️ Using strength_multiplier: ${strengthMultiplier}`);

              const generatedImageUrl = await callGeminiImageGeneration(variantPrompt, imageDataUrl, {
                mode: (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense',
                strengthMultiplier: strengthMultiplier
              });

              if (!generatedImageUrl) {
                throw new Error(`Variant ${variantIndex} generation failed`);
              }

              // Upload to Supabase Storage
              let publicUrl = generatedImageUrl; // Fallback to base64 if upload fails
              let variantImageBase64 = generatedImageUrl; // 🎯 CRITICAL FIX: Keep base64 for Gemini scoring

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
                  // ✅ KEEP base64 for scoring even if upload succeeds
                }
              } catch (uploadErr) {
                console.warn(`[Variant ${variantIndex}] Storage upload failed, using base64:`, uploadErr);
              }

              // 🎯 CRITICAL FIX: DIRECT CALL to scoreImageWithGemini (no wrapper)
              console.log(`[Variant ${variantIndex}] 🎯 SCORING: Calling scoreImageWithGemini directly...`);
              let variantScores: any;
              let isEstimated = false;

              try {
                // Import and call Gemini scoring DIRECTLY
                const { scoreImageWithGemini } = await import('../_shared/aiClient.ts');
                const scoringStartTime = Date.now();

                // 🎯 PLAN D: Pass strategy context for contextual scoring
                const strategyContext = currentStrategy.improvementApproach
                  || currentStrategy.description
                  || (currentStrategy.coherentPrompt ? `Enhanced with: ${currentStrategy.strategyName || currentStrategy.name}` : undefined);

                console.log(`[Variant ${variantIndex}] 📋 Strategy context for scoring:`, strategyContext?.substring(0, 80) + '...');

                // 🎯 CRITICAL FIX: Get contextual weights for consistent scoring
                const { getRenderIntensityWeights } = await import('../_shared/renderIntensityMatrix.ts');
                let contextWeights = getRenderIntensityWeights({
                  category: category || 'photo',
                  subCategory: subCategory || 'portrait',
                  derivative: derivatives?.[0] || '',
                  renderMode: renderMode === 'creative' ? 'creative' : 'faithful',
                  intensityMode: enhancementMode || 'balanced'
                });

                console.log(`[Variant ${variantIndex}] ⚖️ Base contextual weights:`, contextWeights);

                // 🔬 PHASE 2.2: Apply quality adaptation to weights
                try {
                  const base64Data = variantImageBase64.split(',')[1];
                  const byteCharacters = atob(base64Data);
                  const byteNumbers = new Array(byteCharacters.length);
                  for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                  }
                  const imageBuffer = new Uint8Array(byteNumbers);

                  const qualityMetrics = await estimateQualityHeuristic(imageBuffer);
                  contextWeights = applyQualityAdaptation(contextWeights, qualityMetrics);

                  console.log(`[Variant ${variantIndex}] 🔬 Phase 2.2 - Quality adapted weights:`, contextWeights);
                } catch (qualityError) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Quality adaptation failed, using base weights:`, qualityError);
                }

                // 🎯 CRITICAL FIX: Use base64 for Gemini scoring (Gemini doesn't support URL fetching)
                const rawScores = await scoreImageWithGemini(
                  variantImageBase64, // ✅ MUST be base64 data URL (not https:// URL)
                  category || 'photo',
                  subCategory || 'portrait',
                  strategyContext // 🎯 PLAN D: Context-aware scoring
                );

                // 🔥 APPLY CONTEXTUAL WEIGHTS (same as analyze-image for consistency)
                let finalScore = Math.round(
                  (rawScores.theme_relevance * contextWeights.theme +
                   rawScores.technical_quality * contextWeights.technical +
                   rawScores.aesthetic_appeal * contextWeights.aesthetic +
                   rawScores.identity_preservation * contextWeights.preservation) * 100
                ) / 100;

                console.log(`[Variant ${variantIndex}] 🎯 RAW scores (unweighted):`, {
                  theme: rawScores.theme_relevance.toFixed(1),
                  technical: rawScores.technical_quality.toFixed(1),
                  aesthetic: rawScores.aesthetic_appeal.toFixed(1),
                  preservation: rawScores.identity_preservation.toFixed(1),
                  raw_average: rawScores.final_score.toFixed(1)
                });

                console.log(`[Variant ${variantIndex}] ⚖️ WEIGHTED final score (before safety):`, finalScore.toFixed(1));

                // 🔬 PHASE 2.1: Apply safety guardrails to detect over-processing
                let safetyLevel = SafetyLevel.GREEN;
                let safetyFlags: any = {};
                try {
                  // Convert variant image to buffer
                  const variantBase64Data = variantImageBase64.split(',')[1];
                  const variantBytes = atob(variantBase64Data);
                  const variantByteNumbers = new Array(variantBytes.length);
                  for (let i = 0; i < variantBytes.length; i++) {
                    variantByteNumbers[i] = variantBytes.charCodeAt(i);
                  }
                  const variantBuffer = new Uint8Array(variantByteNumbers);

                  // Convert original image to buffer
                  const originalBase64 = imageBase64.startsWith('data:') ? imageBase64.split(',')[1] : imageBase64;
                  const originalBytes = atob(originalBase64);
                  const originalByteNumbers = new Array(originalBytes.length);
                  for (let i = 0; i < originalBytes.length; i++) {
                    originalByteNumbers[i] = originalBytes.charCodeAt(i);
                  }
                  const originalBuffer = new Uint8Array(originalByteNumbers);

                  const safetyResult = await applySafetyGuardrails(variantBuffer, originalBuffer);
                  safetyLevel = safetyResult.safetyLevel;
                  safetyFlags = safetyResult.flags;

                  if (safetyResult.safetyLevel === SafetyLevel.RED) {
                    console.error(`[Variant ${variantIndex}] 🚨 Phase 2.1 - REJECTED (over-processing): ${safetyResult.recommendation}`);
                    // Skip this variant completely
                    controller.enqueue(
                      new TextEncoder().encode(
                        formatSSE({
                          type: 'variant_rejected',
                          index: variantIndex,
                          reason: 'over-processing',
                          severity: safetyResult.severity,
                          recommendation: safetyResult.recommendation
                        })
                      )
                    );
                    continue; // Skip to next variant
                  } else if (safetyResult.safetyLevel === SafetyLevel.YELLOW) {
                    const penalty = getSafetyPenaltyMultiplier(safetyResult.safetyLevel, safetyResult.severity);
                    finalScore *= penalty;
                    console.warn(`[Variant ${variantIndex}] ⚠️ Phase 2.1 - PENALIZED (borderline): Score ${finalScore.toFixed(1)} (penalty: ${(penalty * 100).toFixed(0)}%)`);
                  } else {
                    console.log(`[Variant ${variantIndex}] ✅ Phase 2.1 - SAFE (no over-processing detected)`);
                  }
                } catch (safetyError) {
                  console.warn(`[Variant ${variantIndex}] ⚠️ Safety guardrails failed, proceeding without checks:`, safetyError);
                }

                variantScores = {
                  theme_relevance: rawScores.theme_relevance,
                  technical_quality: rawScores.technical_quality,
                  aesthetic_appeal: rawScores.aesthetic_appeal,
                  identity_preservation: rawScores.identity_preservation,
                  final_score: finalScore,
                  isEstimated: false,
                  safetyLevel: safetyLevel,
                  safetyFlags: safetyFlags
                };

                console.log(`[Variant ${variantIndex}] ⚖️ FINAL score (after safety):`, variantScores.final_score.toFixed(1));

                const scoringDuration = Date.now() - scoringStartTime;
                totalScoringTime += scoringDuration;

                console.log(`[Variant ${variantIndex}] ✅ REAL GEMINI SCORE: ${variantScores.final_score.toFixed(1)}/10 (${scoringDuration}ms)`);
                console.log(`[Variant ${variantIndex}] Score Breakdown:`, {
                  theme: variantScores.theme_relevance.toFixed(1),
                  technical: variantScores.technical_quality.toFixed(1),
                  aesthetic: variantScores.aesthetic_appeal.toFixed(1),
                  identity: variantScores.identity_preservation.toFixed(1)
                });

                // 🎯 PLAN E: Collect scoring metrics
                scoringMetrics.push({
                  variantIndex,
                  scoringTime: scoringDuration,
                  model: 'gemini-flash',
                  score: variantScores.final_score,
                  isEstimated: false,
                  strategy: currentStrategy.strategyName || currentStrategy.name,
                  timestamp: new Date().toISOString()
                });

              } catch (scoringError) {
                console.error(`[Variant ${variantIndex}] ⚠️ Gemini scoring FAILED:`, scoringError);

                // 🎯 PLAN B: Intelligent fallback with mode and strategy risk
                const strategyFocus = currentStrategy.primaryFocus || currentStrategy.focus || 'general';
                const fallbackScore = calculateIntelligentFallback(
                  finalOriginalScore,
                  enhancementMode || 'balanced',
                  strategyFocus
                );

                console.warn(`[Variant ${variantIndex}] 🎲 INTELLIGENT FALLBACK:`, {
                  score: fallbackScore.toFixed(1),
                  original: finalOriginalScore?.toFixed(1) || 'unknown',
                  mode: enhancementMode || 'balanced',
                  strategyRisk: strategyFocus,
                  delta: finalOriginalScore ? `+${(fallbackScore - finalOriginalScore).toFixed(1)}` : 'N/A'
                });

                variantScores = {
                  theme_relevance: fallbackScore,
                  technical_quality: fallbackScore,
                  aesthetic_appeal: fallbackScore,
                  identity_preservation: fallbackScore,
                  final_score: fallbackScore
                };
                isEstimated = true;
                fallbackCount++; // 🎯 PLAN E: Track fallback usage

                // 🎯 PLAN E: Collect fallback metrics
                scoringMetrics.push({
                  variantIndex,
                  scoringTime: 0,
                  model: 'fallback',
                  score: fallbackScore,
                  isEstimated: true,
                  fallback_reason: scoringError instanceof Error ? scoringError.message : 'Unknown error',
                  strategy: currentStrategy.strategyName || currentStrategy.name,
                  timestamp: new Date().toISOString()
                });
              }

              const scoreDisplay = isEstimated
                ? `${variantScores.final_score.toFixed(1)} (⚠️ FALLBACK)`
                : `${variantScores.final_score.toFixed(1)} (✅ GEMINI AI)`;
              console.log(`[Variant ${variantIndex}] Final Score Display:`, scoreDisplay);

              // 🎯 CRITICAL FIX: COMPLETE PASSTHROUGH of Gemini strategy data
              console.log(`[Variant ${variantIndex}] 🔍 DIAGNOSTIC - Raw strategy from Gemini:`, {
                strategyName: currentStrategy.strategyName,
                name: currentStrategy.name,
                improvementApproach: currentStrategy.improvementApproach?.substring(0, 50) + '...',
                description: currentStrategy.description?.substring(0, 50) + '...',
                predicted_score: currentStrategy.predicted_score,
                confidence: currentStrategy.confidence,
                hasCoherentPrompt: !!currentStrategy.coherentPrompt,
                hasParameters: !!currentStrategy.parameters
              });

              // ✅ PASSTHROUGH: Preserve ALL Gemini fields (name, description, parameters)
              const finalStrategyData = {
                // Primary fields from Gemini
                name: currentStrategy.name || currentStrategy.strategyName || `Variante ${variantIndex + 1}`, // ✅ PRIMARY: strategy.name
                description: currentStrategy.description || currentStrategy.improvementApproach || currentStrategy.focus || 'Amélioration personnalisée',

                // Additional metadata
                focus: currentStrategy.primaryFocus || currentStrategy.focus || 'general',
                aspects: currentStrategy.aspects || (currentStrategy.aspect ? [currentStrategy.aspect] : []),
                recipeId: currentStrategy.recipeId || currentStrategy.strategyIndex || variantIndex,
                strategyIndex: currentStrategy.strategyIndex || variantIndex,

                // Plan C specific fields
                predicted_score: currentStrategy.predicted_score,
                confidence: currentStrategy.confidence,
                prediction_reasoning: currentStrategy.prediction_reasoning,

                // Prompt data
                coherentPrompt: currentStrategy.coherentPrompt,
                parameters: currentStrategy.parameters,

                // Source marker
                type: 'dynamic', // Marker for frontend: "Use these Gemini fields, not fallbacks"
                source: 'gemini-plan-c'
              };

              console.log(`[Variant ${variantIndex}] ✅ Final strategy data prepared:`, {
                name: finalStrategyData.name,
                description: finalStrategyData.description?.substring(0, 50) + '...',
                predicted_score: finalStrategyData.predicted_score,
                hasCoherentPrompt: !!finalStrategyData.coherentPrompt
              });

              // 🎯 PLAN E: Calculate score delta and improvement metrics
              const scoreDelta = finalOriginalScore ? variantScores.final_score - finalOriginalScore : 0;
              const scoreImprovement = scoreDelta > 0;
              const improvementPercent = finalOriginalScore
                ? ((scoreDelta / finalOriginalScore) * 100).toFixed(1)
                : '0';

              // Store variant with complete data
              generatedVariants.push({
                index: variantIndex,
                url: publicUrl,
                // 🎯 CRITICAL FIX: Complete Gemini strategy object
                strategy: finalStrategyData,
                // 🎯 Keep legacy fields for backward compatibility (deprecated)
                strategyName: finalStrategyData.name,
                strategyDescription: finalStrategyData.description,
                focus: finalStrategyData.focus,
                // 🎯 PLAN E: Enhanced scores with delta tracking
                scores: {
                  ...variantScores,
                  originalScore: finalOriginalScore,
                  scoreDelta: scoreDelta,
                  scoreImprovement: scoreImprovement,
                  improvementPercent: improvementPercent
                },
                score: variantScores.final_score,
                theme_relevance: variantScores.theme_relevance,
                technical_quality: variantScores.technical_quality,
                aesthetic_appeal: variantScores.aesthetic_appeal,
                identity_preservation: variantScores.identity_preservation,
                isEstimated: isEstimated // 🎯 Use local variable, not variantScores.isEstimated
              });

              // Send variant complete event with scores and strategy details
              controller.enqueue(
                new TextEncoder().encode(
                  formatSSE({
                    type: 'variant',
                    index: variantIndex,
                    url: publicUrl,
                    // 🎯 CRITICAL FIX: Send complete Gemini strategy data
                    strategy: finalStrategyData,
                    // 🎯 Legacy fields (deprecated, use strategy.*)
                    strategyName: finalStrategyData.name,
                    strategyDescription: finalStrategyData.description,
                    scores: variantScores,
                    score: variantScores.final_score,
                    isEstimated: isEstimated // 🎯 Use local variable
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

          // Update history table with all variants (include scores and descriptions)
          const improvedImages = generatedVariants.map(v => ({
            url: v.url,
            strategy: v.strategy,
            strategyDescription: v.strategyDescription,
            focus: v.focus,
            index: v.index,
            scores: v.scores,
            score: v.score,
            theme_relevance: v.theme_relevance,
            technical_quality: v.technical_quality,
            aesthetic_appeal: v.aesthetic_appeal,
            identity_preservation: v.identity_preservation
          }));

          // 🎯 CRITICAL FIX: Remove updated_at (column doesn't exist in history table)
          const { error: updateError } = await supabase
            .from('history')
            .update({
              improved_images: improvedImages
              // ❌ REMOVED: updated_at (PGRST204 error - column not found)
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
                // 🎯 CRITICAL FIX: Send complete strategy objects (full passthrough)
                strategies: strategies.map((s, idx) => ({
                  // New structured format
                  name: s.name,
                  title: s.title || s.name,
                  description: s.description,
                  focus: s.focus,
                  aspects: s.aspects,
                  recipeId: s.recipeId,
                  strategyIndex: s.strategyIndex || idx,
                  parameters: s.parameters,
                  // Legacy fields for backward compatibility
                  strategyName: s.name,
                  primaryFocus: s.focus
                }))
              })
            )
          );

          // 🎯 PLAN E - METRICS REPORTING
          const fallbackRate = variantCount > 0 ? ((fallbackCount / variantCount) * 100).toFixed(1) : '0.0';
          const avgScoringTime = scoringMetrics.length > 0
            ? (totalScoringTime / scoringMetrics.filter(m => !m.isEstimated).length).toFixed(0)
            : '0';

          const scoreDeltaValues = generatedVariants
            .map(v => v.scores?.scoreDelta)
            .filter(d => typeof d === 'number');
          const avgScoreDelta = scoreDeltaValues.length > 0
            ? (scoreDeltaValues.reduce((a, b) => a + b, 0) / scoreDeltaValues.length).toFixed(2)
            : '0.00';

          // 🎨 PIPELINE SUMMARY: Log complete cycle with metrics
          console.log(`\n${'='.repeat(60)}`);
          console.log(`🎯 PIPELINE COMPLETE - ${generatedVariants.length} variants generated`);
          console.log(`${'='.repeat(60)}`);
          console.log(`📊 Summary:`);
          console.log(`  - Iteration: ${isFirstIteration ? '0 (initial)' : '1+ (refinement)'}`);
          console.log(`  - Mode: ${enhancementMode || 'balanced'}`);
          console.log(`  - Variants: ${generatedVariants.length}`);
          console.log(`  - Recipes used: ${strategies.map(s => s.name).join(', ')}`);
          console.log(`  - With structured parameters: ${strategies.filter(s => s.parameters && s.parameters.primary_focus).length}/${strategies.length}`);
          console.log(`${'='.repeat(60)}`);
          console.log(`📈 METRICS (Plan E):`);
          console.log(`  - Fallback rate: ${fallbackCount}/${variantCount} (${fallbackRate}%)`);
          console.log(`  - Avg scoring time: ${avgScoringTime}ms (Gemini Flash)`);
          console.log(`  - Total scoring time: ${totalScoringTime}ms`);
          console.log(`  - Avg score improvement: ${avgScoreDelta > 0 ? '+' : ''}${avgScoreDelta}`);
          console.log(`  - Improved variants: ${generatedVariants.filter(v => v.scores?.scoreImprovement).length}/${generatedVariants.length}`);
          console.log(`${'='.repeat(60)}\n`);

          // 🎯 PLAN E + F: Log detailed scoring metrics (JSON for analytics)
          const predictionAccuracy = generatedVariants
            .filter(v => typeof v.strategy?.predicted_score === 'number' && v.score)
            .map(v => ({
              predicted: v.strategy.predicted_score,
              actual: v.score,
              error: Math.abs(v.strategy.predicted_score - v.score)
            }));

          const avgPredictionError = predictionAccuracy.length > 0
            ? (predictionAccuracy.reduce((sum, p) => sum + p.error, 0) / predictionAccuracy.length).toFixed(2)
            : 'N/A';

          console.log('[METRICS] Scoring details:', JSON.stringify({
            historyId,
            category: category || 'photo',
            subCategory: subCategory || 'portrait',
            enhancementMode: enhancementMode || 'balanced',
            variantCount,
            fallbackCount,
            fallbackRate: parseFloat(fallbackRate),
            avgScoringTime: parseInt(avgScoringTime),
            totalScoringTime,
            avgScoreDelta: parseFloat(avgScoreDelta),
            scoringBreakdown: scoringMetrics,
            // Plan F metrics
            predictionAccuracy: avgPredictionError !== 'N/A' ? parseFloat(avgPredictionError) : null,
            predictedVsActual: predictionAccuracy.length > 0 ? predictionAccuracy : null,
            timestamp: new Date().toISOString()
          }));

          if (avgPredictionError !== 'N/A') {
            console.log(`[METRICS] 🔮 Plan F - Prediction accuracy: ±${avgPredictionError} pts average error`);
          }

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
