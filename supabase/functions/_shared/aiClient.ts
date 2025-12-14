import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Configuration constante
const GEMINI_FLASH_MODEL = 'gemini-2.0-flash-exp'; // Le seul qui supporte tout actuellement

/**
 * Appel générique pour le texte (Scoring, Prompting)
 */
export async function callGeminiText(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload: any = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 65536, // Maximum pour Gemini 2.0 Flash Exp (permet 4 stratégies complètes)
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Gemini API Error ${response.status}: ${errorData}`);
    }

    const data = await response.json();

    // Parsing robuste
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.warn("Gemini response empty or blocked:", JSON.stringify(data));
      // Fallback si bloqué
      if (data.promptFeedback?.blockReason) {
        throw new Error(`Gemini blocked content: ${data.promptFeedback.blockReason}`);
      }
      return "{}"; // Retour vide par sécurité
    }

    return text;
  } catch (error) {
    console.error("callGeminiText failed:", error);
    throw error;
  }
}

/**
 * Appel Vision pour l'analyse d'image
 * @param systemInstruction - Instruction système optionnelle
 * @param userPrompt - Prompt utilisateur avec instructions d'analyse
 * @param imageBase64 - Image en Base64
 * @param options - Options de génération (température, etc.)
 */

/**
 * ========================================
 * GEMINI FLASH IMAGE SCORING (ULTRA-FAST)
 * ========================================
 *
 * ✅ Score an image using Gemini 2.0 Flash (ultra-fast vision model)
 * ✅ Returns 4-factor scores in <2 seconds (NO cold start vs Replicate 40-60s)
 * ✅ Replaces Llama 3.2 Vision for scoring (Plan A implementation)
 *
 * @param imageBase64 - Image to score (base64 or data URL)
 * @param category - Category for context (e.g., "Selfie/Portrait")
 * @param subCategory - SubCategory for focus (e.g., "Background")
 * @param context - Optional context string (e.g., strategy description)
 * @returns 4-factor scores object with isEstimated=false (real AI scores)
 */
export async function scoreImageWithGemini(
  imageBase64: string,
  category: string,
  subCategory: string,
  context?: string
): Promise<{
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  final_score: number;
  isEstimated: false;
}> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

  // Clean base64
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  const systemInstruction = `You are an expert image quality assessor. Analyze images and provide scores on a 0-10 scale (use 0.5 increments).

CRITICAL: Return ONLY a JSON object with these exact fields:
{
  "theme_relevance": <score>,
  "technical_quality": <score>,
  "aesthetic_appeal": <score>,
  "identity_preservation": <score>
}

NO explanations, NO markdown, ONLY the JSON object.`;

  const userPrompt = `Analyze this ${category} image (focus: ${subCategory}) and rate it on 4 dimensions:

1. **theme_relevance** (0-10): How well does it match the "${subCategory}" focus?
   - Does it align with the category "${category}"?
   - Are the improvements visible and relevant?

2. **technical_quality** (0-10): Sharpness, exposure, lighting, noise level
   - Is the image sharp and well-exposed?
   - Are there technical defects (noise, blur, artifacts)?

3. **aesthetic_appeal** (0-10): Visual appeal, composition, color harmony
   - Is the image visually appealing?
   - Is the composition balanced?
   - Are colors harmonious?

4. **identity_preservation** (0-10): Subject recognizability (CRITICAL for portraits/pets)
   - Is the subject still recognizable?
   - Are facial features/characteristics preserved?
   - No deformation or distortion?

${context ? `Context: ${context}` : ''}

Return scores as JSON object ONLY (no text before or after).`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [
        { text: userPrompt },
        {
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        }
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.1,  // Low for consistent scoring
      maxOutputTokens: 512
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API Error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  // Extract JSON (handle markdown wrapping)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.error('[scoreImageWithGemini] No JSON in response:', text);
    throw new Error('No JSON in Gemini response');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  // Clamp and validate (same logic as Llama)
  const clamp = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0;
    return Math.max(0, Math.min(10, Math.round(num * 2) / 2));  // 0.5 increments
  };

  const scores = {
    theme_relevance: clamp(parsed.theme_relevance),
    technical_quality: clamp(parsed.technical_quality),
    aesthetic_appeal: clamp(parsed.aesthetic_appeal),
    identity_preservation: clamp(parsed.identity_preservation)
  };

  // Calculate final score (unweighted average - weights applied elsewhere)
  const final_score = (
    scores.theme_relevance +
    scores.technical_quality +
    scores.aesthetic_appeal +
    scores.identity_preservation
  ) / 4;

  return {
    ...scores,
    final_score: Math.round(final_score * 2) / 2,
    isEstimated: false  // Real AI score from Gemini
  };
}

/**
 * ✅ GEMINI 2.0 FLASH - COMPLETE IMAGE ANALYSIS
 *
 * Full analysis for initial image scoring including:
 * - 4-factor scores (theme, technical, aesthetic, preservation)
 * - Metadata (explanation, advice, suggested mode, confidence, reasoning)
 * - 4 recipe strategies with descriptions and technical focuses
 *
 * Replaces callReplicateVision() in analyze-image function.
 *
 * Performance: <2s (vs 40-120s with Llama cold start)
 */
export async function callGeminiVisionForAnalysis(
  imageBase64: string,
  category: string,
  subCategory: string,
  mode: string,
  userLanguage: string = 'fr',
  derivatives?: string[], // 🎯 BUG FIX #4: Add derivatives for contextual strategies
  customSystemPrompt?: string // 🧠 GOLDEN MASTER: Custom system prompt with 5 Universal Laws
): Promise<string> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    throw new Error('GOOGLE_API_KEY not configured');
  }

  // ========================================
  // 🧠 GOLDEN MASTER v2.1.0 - PROOF OF PASSAGE
  // ========================================
  console.log('🧠 [aiClient] callGeminiVisionForAnalysis CALLED');
  console.log('🧠 [aiClient] Received System Prompt length:', customSystemPrompt?.length || 0);

  if (customSystemPrompt && customSystemPrompt.includes('5 UNIVERSAL LAWS')) {
    console.log('✅ [aiClient] GOLDEN MASTER PROMPT DETECTED (5 Universal Laws)');
    console.log('✅ [aiClient] LAW 1 (SPACE):', customSystemPrompt.includes('LAW OF SPACE') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 2 (MATTER):', customSystemPrompt.includes('LAW OF MATTER') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 3 (INTENSITY):', customSystemPrompt.includes('LAW OF INTENSITY') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 4 (GROUP):', customSystemPrompt.includes('LAW OF GROUP') ? 'PRESENT' : 'MISSING');
    console.log('✅ [aiClient] LAW 5 (TRUTH):', customSystemPrompt.includes('LAW OF TRUTH') ? 'PRESENT' : 'MISSING');
  } else if (customSystemPrompt) {
    console.warn('⚠️ [aiClient] Custom prompt received but NOT Golden Master format');
    console.warn('⚠️ [aiClient] Prompt preview:', customSystemPrompt.substring(0, 200) + '...');
  } else {
    console.error('❌ [aiClient] WARNING: Running with DEFAULT prompt (Not Golden Master)');
    console.error('❌ [aiClient] This means analyze-image did NOT pass the Golden Master Prompt');
  }

  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  const isFrench = userLanguage === 'fr';
  const exampleOutput = isFrench ? `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "explanation": "Portrait de qualité professionnelle avec un éclairage naturel bien maîtrisé. La composition est équilibrée.",
  "advice_quick": "1. Adoucir légèrement les ombres\\n2. Renforcer la netteté du regard\\n3. Équilibrer les tons chauds",
  "recipes": [
    {
      "index": 0,
      "name": "Portrait Lumière Naturelle",
      "description": "Cette recette sublime les tons naturels de votre visage avec un éclairage doux qui préserve la texture authentique de votre peau tout en valorisant votre regard.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "name": "Éclat Studio Pro",
      "description": "Rendu professionnel avec contraste renforcé et couleurs vives qui mettent en valeur les traits du visage pour un impact visuel maximal.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "name": "Douceur Cinématique",
      "description": "Ambiance cinématographique avec arrière-plan adouci et mise au point sur le sujet pour créer une profondeur de champ artistique.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "name": "Clarté Optimale",
      "description": "Netteté améliorée et détails précis qui révèlent toute la finesse de l'image avec une balance des blancs optimisée.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Image de bonne qualité technique nécessitant des ajustements légers pour atteindre un rendu professionnel optimal.",
  "visualQualityScore": 7.5
}` : `{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "aesthetic_appeal": 7.0,
  "identity_preservation": 8.5,
  "perceptual_similarity": 0.85,
  "explanation": "Professional quality portrait with well-controlled natural lighting. The composition is balanced.",
  "advice_quick": "1. Soften shadows slightly\\n2. Enhance eye sharpness\\n3. Balance warm tones",
  "recipes": [
    {
      "index": 0,
      "name": "Natural Light Portrait",
      "description": "This recipe enhances the natural tones of your face with soft lighting that preserves authentic skin texture while highlighting your gaze.",
      "technical_focus": ["lighting", "texture"]
    },
    {
      "index": 1,
      "name": "Studio Pro Glow",
      "description": "Professional rendering with enhanced contrast and vibrant colors that highlight facial features for maximum visual impact.",
      "technical_focus": ["contrast", "color_grading"]
    },
    {
      "index": 2,
      "name": "Cinematic Softness",
      "description": "Cinematic atmosphere with softened background and focus on subject to create artistic depth of field.",
      "technical_focus": ["background", "composition"]
    },
    {
      "index": 3,
      "name": "Optimal Clarity",
      "description": "Improved sharpness and precise details that reveal the full finesse of the image with optimized white balance.",
      "technical_focus": ["sharpness", "color_grading"]
    }
  ],
  "suggestedMode": "balanced",
  "confidence": 0.8,
  "reasoning": "Good technical quality image requiring light adjustments to achieve optimal professional rendering.",
  "visualQualityScore": 7.5
}`;

  const modeGuidance = mode === 'subtle' || mode === 'subtil'
    ? 'SUBTLE mode: Gentle refinements (2 focuses)'
    : mode === 'intense' || mode === 'fort'
    ? 'INTENSE mode: Dramatic transformation (3+ focuses)'
    : 'BALANCED mode: Harmonious improvements (2-3 focuses)';

  // 🧠 GOLDEN MASTER: Use custom system prompt if provided, otherwise fallback to default
  const systemInstruction = customSystemPrompt || `You are an expert image quality assessor and enhancement strategist. Analyze images and provide:
1. Scores on 4 dimensions (0-10 scale, 0.5 increments)
2. Brief explanation and quick advice
3. 4 creative recipe strategies with unique names and descriptions

OUTPUT LANGUAGE: ${isFrench ? 'French (fr)' : 'English (en)'}
CRITICAL: ALL text fields MUST be in ${isFrench ? 'FRENCH' : 'ENGLISH'}.

Return ONLY valid JSON matching the example structure. NO markdown, NO explanations.`;

  // 🎯 BUG FIX #4: Build contextual examples based on subCategory and derivatives
  const derivativeContext = derivatives && derivatives.length > 0 ? derivatives[0] : null;

  const subCategoryFocus = (() => {
    const sub = subCategory.toLowerCase();
    if (sub.includes('hair') || sub.includes('coiff')) {
      return isFrench ? 'cheveux (texture, volume, brillance)' : 'hair (texture, volume, shine)';
    } else if (sub.includes('face') || sub.includes('visage')) {
      return isFrench ? 'visage (peau, traits faciaux, regard)' : 'face (skin, facial features, gaze)';
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      return isFrench ? 'maquillage (couleurs makeup, définition yeux/lèvres)' : 'makeup (makeup colors, eye/lip definition)';
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      return isFrench ? 'vêtements (texture tissu, couleurs, style)' : 'clothing (fabric texture, colors, style)';
    } else if (sub.includes('background') || sub.includes('arrière') || sub.includes('environment')) {
      return isFrench ? 'arrière-plan (transformation environnement, profondeur, ambiance)' : 'background (environment transformation, depth, ambiance)';
    } else if (sub.includes('whole') || sub.includes('toute') || sub.includes('complete')) {
      return isFrench ? 'image complète (équilibre tous aspects)' : 'whole image (balance all aspects)';
    } else {
      return subCategory;
    }
  })();

  const derivativeGuidance = derivativeContext ? (isFrench
    ? `\n🎯 **CONTEXTE D'UTILISATION : ${derivativeContext}**\nL'utilisateur veut optimiser cette image pour "${derivativeContext}".\nTes 4 recettes DOIVENT être adaptées à ce contexte spécifique.\nExemples d'adaptation :\n- "LinkedIn/Professional" → Mise en valeur professionnelle, crédibilité, sérieux\n- "Dating Apps" → Attractivité, chaleur, accessibilité\n- "Instagram/Social" → Esthétique tendance, impact visuel\n- "Vacation/Travel" → Ambiance décontractée, souvenirs chaleureux\nAjuste tes recettes en conséquence pour maximiser l'impact pour "${derivativeContext}".`
    : `\n🎯 **USE CONTEXT: ${derivativeContext}**\nUser wants to optimize this image for "${derivativeContext}".\nYour 4 recipes MUST be adapted to this specific context.\nAdaptation examples:\n- "LinkedIn/Professional" → Professional value, credibility, seriousness\n- "Dating Apps" → Attractiveness, warmth, accessibility\n- "Instagram/Social" → Trendy aesthetics, visual impact\n- "Vacation/Travel" → Relaxed ambiance, warm memories\nAdjust your recipes accordingly to maximize impact for "${derivativeContext}".`
  ) : '';

  // 🧠 GOLDEN MASTER: If custom system prompt provided, use minimal user prompt
  // (all instructions are in systemInstruction). Otherwise use detailed prompt.
  const userPrompt = customSystemPrompt
    ? `Analyze this ${category}/${subCategory} image.${derivativeContext ? ` Context: ${derivativeContext}` : ''}`
    : `Analyze this ${category}/${subCategory} image and provide:

**SCORES (0-10, use 0.5 increments):**
1. theme_relevance: Match with "${subCategory}" focus
2. technical_quality: Lighting, exposure, sharpness, noise
3. aesthetic_appeal: Visual appeal, composition, color harmony
4. identity_preservation: Subject recognizability (CRITICAL for portraits/pets)

**METADATA:**
- perceptual_similarity: Estimated similarity to ideal (0.0-1.0)
- explanation: Brief analysis in ${isFrench ? 'French' : 'English'} (2-3 sentences)
- advice_quick: 3 quick tips in ${isFrench ? 'French' : 'English'}, numbered with \\n separators
- suggestedMode: "subtle", "balanced", or "intense"
- confidence: 0.0-1.0
- reasoning: Why this mode in ${isFrench ? 'French' : 'English'} (1 sentence)
- visualQualityScore: Overall quality 0-10

**RECIPES (4 unique enhancement strategies):**
${modeGuidance}

🎯 **CRITICAL FOCUS (SUBCATEGORY): "${subCategory}"**
User specifically wants to focus enhancements on: ${subCategoryFocus}
Your 4 recipes MUST ALL concentrate primarily on "${subCategory}".
At least 3 of 4 recipes MUST have this focus as technical_focus[0] (PRIMARY).${derivativeGuidance}

Available technical focuses: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing

Each recipe MUST have:
- index: 0-3
- name: Creative, SPECIFIC name in ${isFrench ? 'French' : 'English'} that reflects "${subCategory}" focus (NOT generic like "Recipe 1" or "Natural Light Portrait")
- description: SPECIFIC to THIS image AND "${subCategory}" focus AND ${derivativeContext || 'usage'}, 15-30 words, explain WHY relevant for THIS photo in ${isFrench ? 'French' : 'English'}
- technical_focus: Array of 2-3 focuses, with "${subCategory}"-related focus as [0]

Context: ${category}/${subCategory}${derivativeContext ? ` for ${derivativeContext}` : ''}. Language: ${userLanguage}.

**EXAMPLE OUTPUT (GENERIC - ADAPT TO YOUR IMAGE!):**
${exampleOutput}

**YOUR TASK: Analyze THIS image and return JSON following the EXACT structure above.**
**CRITICAL: Output ONLY the JSON object. NO markdown blocks, NO explanations before/after.**
**CRITICAL: Recipe names and descriptions MUST be SPECIFIC to "${subCategory}"${derivativeContext ? ` and "${derivativeContext}"` : ''}, NOT generic!**`;

  console.log('[callGeminiVisionForAnalysis] Starting complete analysis with Gemini 2.0 Flash...');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{
      parts: [
        { text: userPrompt },
        { inline_data: { mime_type: "image/jpeg", data: cleanBase64 } }
      ]
    }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      temperature: 0.2,  // Slightly higher for creative recipe names
      maxOutputTokens: 2048  // Need more tokens for full analysis
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[callGeminiVisionForAnalysis] API Error:', errorText);
    throw new Error(`Gemini API Error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  console.log('[callGeminiVisionForAnalysis] Response received, length:', text.length);

  // Return raw text (will be parsed by analyze-image using existing extractJSON logic)
  return text;
}

/**
 * ========================================
 * REPLICATE NANOBANANA - GÉNÉRATION D'IMAGES
 * ========================================
 *
 * ✅ Utilise le modèle Replicate "google/nano-banana"
 * ✅ Support text-to-image ET image-to-image (refinement/img2img)
 * ✅ API simple et fiable avec polling automatique
 * ✅ Retourne l'image en base64
 *
 * @param prompt - Prompt de génération (envoyé tel quel)
 * @param imageBase64 - Image source pour le mode raffinement/img2img (optionnel)
 * @param options - Options de génération (mode: subtle/balanced/intense)
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callNanoBananaImageGeneration(
  prompt: string,
  imageBase64?: string,
  options?: { mode?: 'subtle' | 'balanced' | 'intense'; strengthMultiplier?: number; category?: string; zoomNegativePrompts?: string[] }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  // Configuration retry pour rate limiting
  const MAX_RETRIES = 3;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] Calling Replicate Nanobanana (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // Construction du payload selon la vraie API Nano Banana
      let finalPrompt = prompt;

      // 🎯 CRITICAL FIX: Ultra-aggressive prompt reinforcement (Nano Banana has no strength parameter)
      const strengthMultiplier = options?.strengthMultiplier || 1.0;

      if (strengthMultiplier >= 1.3) {
        // INTENSE: Instructions ULTRA agressives
        finalPrompt = `${prompt}

🔥🔥🔥 ULTRA-INTENSE TRANSFORMATION MANDATE 🔥🔥🔥
CRITICAL: This is a ${(strengthMultiplier * 100).toFixed(0)}% INTENSITY transformation.

MANDATORY REQUIREMENTS:
1. Transform 70-90% of visual elements
2. Make DRAMATIC, BOLD, OBVIOUS changes
3. Every enhancement must be CLEARLY VISIBLE
4. Push transformations to MAXIMUM strength
5. Create SIGNIFICANT visual impact

FORBIDDEN (Will cause rejection):
- Subtle or minimal changes
- "Natural-looking" if it means weak
- Conservative enhancements
- Barely noticeable improvements

IF BACKGROUND/ENVIRONMENT TRANSFORMATION REQUESTED:
- COMPLETELY REPLACE the background
- TOTAL environmental transformation required
- Make it look like a DIFFERENT LOCATION

RESULT MUST: Look dramatically different and significantly improved.`;

        console.log(`[aiClient] 🔥🔥🔥 ULTRA-INTENSE mode activated (${strengthMultiplier}x)`);

      } else if (strengthMultiplier <= 0.8) {
        // SUBTLE: Instructions de retenue
        finalPrompt = `${prompt}

🌿 SUBTLE REFINEMENT MODE (${(strengthMultiplier * 100).toFixed(0)}% intensity)
- Make MINIMAL changes (10-20% transformation)
- PRESERVE 85-90% of original appearance
- Refinements should be BARELY noticeable
- Natural preservation is priority`;

        console.log(`[aiClient] 🍃 Subtle mode activated (${strengthMultiplier}x)`);

      } else {
        // BALANCED: Instructions modérées
        finalPrompt = `${prompt}

⚖️ BALANCED ENHANCEMENT MODE
- Make MODERATE, VISIBLE changes (40-60% transformation)
- Clear improvements while maintaining recognizability
- Noticeable but harmonious transformations`;

        console.log(`[aiClient] ⚖️ Balanced mode activated (${strengthMultiplier}x)`);
      }

      const input: any = {
        prompt: finalPrompt,
        aspect_ratio: "1:1",
        output_format: "png"
      };

      // 🚨 CRITICAL: Negative prompt for ETHICAL protection and QUALITY control
      // ALWAYS include anti-darkening and skin tone protection
      let negativePromptParts = [
        // Anti-darkening (CRITICAL for all images)
        "dark filter", "darkened image", "dimmed photo", "muddy shadows",
        "over-darkened", "heavy vignette", "excessive shadow", "black crush",
        "underexposed look", "moody dark filter", "cinematic dark grade",
        // Skin tone protection (for portraits)
        "lightened skin", "whitewashed", "darkened skin", "changed ethnicity",
        "altered complexion", "skin tone modification", "colorism", "ethnic feature changes",
        // Quality issues (NOTE: "noise" deliberately removed - we WANT natural grain for raw photo authenticity)
        "blurry", "low quality", "pixelated", "distorted", "artifacts",
        // 🎯 ANTI-CGI / ORGANIC REALISM (prevents AI-filter look)
        "CGI render", "3D render look", "computer generated appearance",
        "plastic skin", "wax figure look", "doll-like appearance",
        "AI filter aesthetic", "instagram filter look", "beauty app processed",
        "over-smoothed skin", "destroyed skin texture", "airbrushed face",
        "synthetic lighting", "fake bokeh", "artificial depth blur",
        "HDR tonemapping artifacts", "excessive clarity filter",
        "frequency separation artifacts", "skin blur layer",
        "unnatural specular highlights", "fake subsurface scattering",
        "orange skin tone shift", "oversaturated colors", "vibrance filter abuse"
      ];

      // Add mode-specific negative prompts
      if (strengthMultiplier > 1.2) {
        // INTENSE mode: avoid subtlety
        negativePromptParts.push("subtle", "minimal", "barely noticeable", "conservative", "weak changes");
      } else if (strengthMultiplier < 0.9) {
        // SUBTLE mode: avoid overdoing
        negativePromptParts.push("dramatic", "obvious", "artificial", "over-processed", "extreme changes");
      }

      // 👥 COUPLE/GROUP ANATOMICAL SAFETY (prevents body fusion horrors)
      const category = options?.category?.toLowerCase() || '';
      if (category.includes('couple') || category.includes('group') || category.includes('groupe')) {
        negativePromptParts.push(
          "fused bodies", "fused hands", "extra limbs", "extra hands",
          "missing limbs", "mutated hands", "extra people", "floating limbs",
          "distorted faces in background", "clones", "twins", "merged bodies",
          "conjoined limbs", "body horror", "anatomical errors"
        );
        console.log(`[aiClient] 👥 Anatomical safety negative prompts added for ${category} category`);
      }

      // 📸 ZOOM GUARD NEGATIVE PROMPTS (prevents hallucination when zooming)
      const zoomNegativePrompts = options?.zoomNegativePrompts || [];
      if (zoomNegativePrompts.length > 0) {
        negativePromptParts.push(...zoomNegativePrompts);
        console.log(`[aiClient] 📸 Zoom Guard added ${zoomNegativePrompts.length} anti-hallucination negative prompts`);
      }

      input.negative_prompt = negativePromptParts.join(", ");
      console.log(`[aiClient] 🚨 Negative prompt applied (${negativePromptParts.length} restrictions)`);

      // Mode Img2Img: Ajouter l'image source si fournie
      if (imageBase64) {
        // Nettoyage du Base64 pour le convertir en data URL
        const cleanBase64 = imageBase64.includes('base64,')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;

        // Nano Banana attend un ARRAY d'images dans "image_input"
        input.image_input = [cleanBase64];

        console.log(`[aiClient] 🔍 DIAGNOSTIC - Nano Banana payload:`, {
          promptLength: finalPrompt.length,
          intensityLevel: strengthMultiplier > 1.2 ? 'INTENSE' : strengthMultiplier < 0.9 ? 'SUBTLE' : 'BALANCED',
          strengthMultiplier: strengthMultiplier,
          hasNegativePrompt: !!input.negative_prompt,
          promptPreview: finalPrompt.substring(0, 300) + '...'
        });
      }

      // 1. Lancer la prédiction avec le bon endpoint et version hash
      const NANOBANANA_VERSION = "7ea0000951d8ec4b579c6f7e12533077a32bc60be3a8a70d171cd57eb2341ed4";

      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Demande à Replicate d'attendre jusqu'à 60s avant de répondre
        },
        body: JSON.stringify({
          version: NANOBANANA_VERSION,
          input: input
        })
      });

      // 🎯 DIAGNOSTIC LOG CRITIQUE
      console.log(`[aiClient] 📋 FULL DIAGNOSTIC - Nano Banana Request:`, {
        endpoint: "https://api.replicate.com/v1/predictions",
        version: NANOBANANA_VERSION,
        payload: {
          input: {
            promptLength: input.prompt.length,
            promptStart: input.prompt.substring(0, 200),
            hasImageInput: !!input.image_input,
            hasNegativePrompt: !!input.negative_prompt,
            aspectRatio: input.aspect_ratio,
            outputFormat: input.output_format
          }
        },
        options: {
          mode: options?.mode,
          strengthMultiplier: options?.strengthMultiplier
        }
      });

      // Gestion du rate limiting (429)
      if (createResponse.status === 429) {
        const errorData = await createResponse.json();
        const retryAfter = errorData.retry_after || 10; // Délai en secondes

        console.warn(`[aiClient] Rate limited (429). Waiting ${retryAfter}s before retry ${retryCount + 1}/${MAX_RETRIES}`);

        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          retryCount++;
          continue; // Retry
        } else {
          throw new Error(`Rate limit exceeded after ${MAX_RETRIES} retries`);
        }
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error(`[aiClient] Replicate API Error ${createResponse.status}:`, errorText);
        throw new Error(`Replicate API Error: ${createResponse.status}`);
      }

      // Parser la réponse initiale comme TEXTE pour éviter références circulaires
      const initialResponseText = await createResponse.text();

      // Log pour debug
      console.log(`[aiClient] Initial response preview (first 500 chars):`, initialResponseText.substring(0, 500));

      // Helper: extraire URL depuis le texte JSON brut
      const extractUrlFromJsonText = (jsonText: string): { status: string; url: string | null; id?: string } => {
        // Extraire le status (essayer plusieurs formats)
        let status = "unknown";
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        if (statusMatch) {
          status = statusMatch[1];
        } else {
          // Format sans guillemets: "status":starting
          const statusMatch2 = jsonText.match(/"status"\s*:\s*(\w+)/);
          if (statusMatch2) status = statusMatch2[1];
        }

        // Extraire l'ID
        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Extraire l'URL de l'output - chercher n'importe quelle URL https:// dans tout le JSON
        // Format 1: "output":["https://..."]
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 2: "output":"https://..."
        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 3: chercher toute URL dans "urls" ou autre propriété
        outputMatch = jsonText.match(/"urls?"\s*:\s*\[?\s*"(https?:\/\/replicate\.delivery\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 4: dernière chance - chercher n'importe quelle URL replicate.delivery
        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        return { status, url: null, id };
      };

      // Extraire infos de la réponse initiale
      const initialData = extractUrlFromJsonText(initialResponseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] Extracted from initial response: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        console.error(`[aiClient] ❌ Failed to extract prediction ID from response`);
        throw new Error("No prediction ID in response");
      }

      // Si l'URL est déjà disponible (Prefer: wait a fonctionné), pas besoin de poll
      if (imageUrl) {
        console.log(`[aiClient] ✅ Image URL available immediately (Prefer: wait worked)`);
        console.log(`[aiClient] Image URL obtained: ${imageUrl.substring(0, 80)}...`);

        // Télécharger et convertir en base64
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
          throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
        }

        const imageBlob = await imageResponse.arrayBuffer();
        const bytes = new Uint8Array(imageBlob);

        // Conversion base64 par chunks pour éviter stack overflow
        let binary = '';
        const chunkSize = 8192;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
          binary += String.fromCharCode(...chunk);
        }
        const imageBase64Generated = btoa(binary);

        console.log(`[aiClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);
        return `data:image/png;base64,${imageBase64Generated}`;
      }

      // 2. Sinon, polling manuel
      const maxAttempts = 60;
      const pollInterval = 2000;
      let attempts = 0;

      while (!imageUrl && currentStatus !== "succeeded" && currentStatus !== "failed" && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: {
            "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
            "Content-Type": "application/json"
          }
        });

        if (!pollResponse.ok) {
          console.error(`[aiClient] Polling failed: ${pollResponse.status}`);
          break;
        }

        // Parser comme TEXTE pour éviter les références circulaires
        const responseText = await pollResponse.text();

        // Log un extrait pour debug (premier attempt seulement)
        if (attempts === 1) {
          const preview = responseText.substring(0, 500);
          console.log(`[aiClient] Response preview (first 500 chars):`, preview);
        }

        const extracted = extractUrlFromJsonText(responseText);

        currentStatus = extracted.status;
        imageUrl = extracted.url;

        if (imageUrl) {
          console.log(`[aiClient] ✅ Image URL captured at attempt ${attempts}`);
        }

        console.log(`[aiClient] Polling attempt ${attempts}: status=${currentStatus}, hasURL=${!!imageUrl}`);
      }

      // 3. Vérifier le résultat final
      console.log(`[aiClient] 🔍 Final status: "${currentStatus}", hasURL: ${!!imageUrl}`);

      if (!imageUrl) {
        console.error(`[aiClient] ❌ No image URL found after ${attempts} polling attempts`);
        throw new Error("No image URL in prediction output");
      }

      console.log(`[aiClient] ✅ Image URL obtained: ${imageUrl.substring(0, 80)}...`);

      // 5. Télécharger l'image et la convertir en base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Conversion base64 par chunks pour éviter stack overflow
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Generated = btoa(binary);

      console.log(`[aiClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);

      // Retourner le format Data URL attendu par le frontend
      return `data:image/png;base64,${imageBase64Generated}`;

    } catch (error: any) {
      console.error("[aiClient] Image generation failed:", error);

      // Si c'est une erreur de rate limit et qu'on a des retries restants, on continue la boucle
      if (error.message?.includes("Rate limit") && retryCount < MAX_RETRIES) {
        retryCount++;
        continue;
      }

      // Sinon, on retourne null pour permettre au backend de gérer le fallback
      return null;
    }
  }

  // Si on arrive ici, tous les retries ont échoué
  console.error("[aiClient] All retries exhausted");
  return null;
}

/**
 * ========================================
 * REAL-ESRGAN - UPSCALE HD NON-DESTRUCTIF
 * ========================================
 *
 * ✅ Upscale x2 ou x4 sans hallucination (algorithme mathématique, pas génératif)
 * ✅ Préserve fidèlement la texture de peau et les détails
 * ✅ NE modifie PAS la géométrie du visage
 * ✅ face_enhance=false pour éviter le remplacement du visage
 *
 * @param imageUrl - URL de l'image à upscaler (doit être accessible publiquement)
 * @param scaleFactor - Facteur d'upscale: 2 ou 4 (défaut: 4)
 * @returns URL de l'image HD upscalée
 */
export async function upscaleImageWithESRGAN(imageUrl: string, scaleFactor: 2 | 4 = 4): Promise<string> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  console.log(`[aiClient] 🔍 Starting Real-ESRGAN x${scaleFactor} upscale for: ${imageUrl.substring(0, 80)}...`);

  // Real-ESRGAN model on Replicate
  const ESRGAN_VERSION = "f121d640bd286e1fdc67f9799164c1d5be36ff74576ee11c803ae5b665dd46aa";

  const input = {
    image: imageUrl,
    scale: scaleFactor,    // x2 ou x4 upscale
    face_enhance: false    // 🚨 CRITICAL: Désactivé pour préserver l'identité
  };

  console.log(`[aiClient] 📦 Real-ESRGAN payload:`, {
    scale: input.scale,
    face_enhance: input.face_enhance,
    imageUrlPreview: imageUrl.substring(0, 50) + '...'
  });

  // 1. Lancer la prédiction
  const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
      "Content-Type": "application/json",
      "Prefer": "wait"  // Attendre jusqu'à 60s
    },
    body: JSON.stringify({
      version: ESRGAN_VERSION,
      input: input
    })
  });

  if (!createResponse.ok) {
    const errorText = await createResponse.text();
    console.error(`[aiClient] Real-ESRGAN API Error ${createResponse.status}:`, errorText);
    throw new Error(`Real-ESRGAN API Error: ${createResponse.status}`);
  }

  const initialResponseText = await createResponse.text();
  console.log(`[aiClient] Real-ESRGAN initial response (preview):`, initialResponseText.substring(0, 300));

  // Helper: extraire URL depuis JSON
  const extractOutputUrl = (jsonText: string): { status: string; url: string | null; id?: string } => {
    const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
    const status = statusMatch ? statusMatch[1] : "unknown";

    const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
    const id = idMatch ? idMatch[1] : undefined;

    // Real-ESRGAN retourne l'URL directement dans "output" (pas un array)
    let outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
    if (outputMatch) {
      return { status, url: outputMatch[1], id };
    }

    // Fallback: chercher URL replicate.delivery
    outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
    if (outputMatch) {
      return { status, url: outputMatch[1], id };
    }

    return { status, url: null, id };
  };

  const initialData = extractOutputUrl(initialResponseText);
  const predictionId = initialData.id;
  let currentStatus = initialData.status;
  let upscaledUrl = initialData.url;

  console.log(`[aiClient] Real-ESRGAN extracted: id=${predictionId}, status=${currentStatus}, hasURL=${!!upscaledUrl}`);

  // Si URL déjà disponible, retourner directement
  if (upscaledUrl) {
    console.log(`[aiClient] ✅ Real-ESRGAN completed immediately: ${upscaledUrl.substring(0, 80)}...`);
    return upscaledUrl;
  }

  if (!predictionId) {
    throw new Error("No prediction ID in Real-ESRGAN response");
  }

  // 2. Polling si nécessaire
  const maxAttempts = 30;  // Real-ESRGAN est rapide (~10-20s)
  const pollInterval = 2000;
  let attempts = 0;

  while (!upscaledUrl && currentStatus !== "succeeded" && currentStatus !== "failed" && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, pollInterval));
    attempts++;

    const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
      headers: {
        "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json"
      }
    });

    if (!pollResponse.ok) {
      console.error(`[aiClient] Real-ESRGAN polling failed: ${pollResponse.status}`);
      break;
    }

    const responseText = await pollResponse.text();
    const extracted = extractOutputUrl(responseText);

    currentStatus = extracted.status;
    upscaledUrl = extracted.url;

    console.log(`[aiClient] Real-ESRGAN poll ${attempts}: status=${currentStatus}, hasURL=${!!upscaledUrl}`);
  }

  if (!upscaledUrl) {
    console.error(`[aiClient] ❌ Real-ESRGAN failed after ${attempts} attempts`);
    throw new Error("Real-ESRGAN upscale failed - no output URL");
  }

  console.log(`[aiClient] ✅ Real-ESRGAN upscale complete: ${upscaledUrl.substring(0, 80)}...`);
  return upscaledUrl;
}
