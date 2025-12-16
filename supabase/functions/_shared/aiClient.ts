import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sanitizePromptForGeneration } from "./promptGenerator.ts";

// Note: corsHeaders moved to corsHeaders.ts - use getCorsHeaders() instead

// Configuration constante
const GEMINI_FLASH_MODEL = 'gemini-2.0-flash-exp'; // Le seul qui supporte tout actuellement

// ========================================
// 🎯 v3.0.2 FIX: ASPECT RATIO DETECTION
// Anti-déformation: Match original image ratio
// ========================================

/**
 * Standard aspect ratios supported by Replicate/Nano Banana
 * Maps ratio value to API string format
 */
const STANDARD_ASPECT_RATIOS: { ratio: number; label: string }[] = [
  { ratio: 1.0, label: "1:1" },        // Square
  { ratio: 9/16, label: "9:16" },      // Portrait (phone)
  { ratio: 2/3, label: "2:3" },        // Portrait (classic)
  { ratio: 3/4, label: "3:4" },        // Portrait (4:3 vertical)
  { ratio: 4/5, label: "4:5" },        // Portrait (Instagram)
  { ratio: 16/9, label: "16:9" },      // Landscape (widescreen)
  { ratio: 3/2, label: "3:2" },        // Landscape (classic)
  { ratio: 4/3, label: "4:3" },        // Landscape (standard)
  { ratio: 5/4, label: "5:4" },        // Landscape (photo)
  { ratio: 21/9, label: "21:9" },      // Ultra-wide
];

/**
 * Detect image dimensions from base64 data URL
 * Supports PNG, JPEG, GIF headers
 */
function detectImageDimensions(base64DataUrl: string): { width: number; height: number } | null {
  try {
    // Remove data URL prefix
    const base64Clean = base64DataUrl.replace(/^data:image\/\w+;base64,/, '');
    const binaryString = atob(base64Clean);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // PNG: dimensions at bytes 16-23
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
      const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
      const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
      return { width, height };
    }

    // JPEG: Find SOF0/SOF2 marker for dimensions
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) {
      let offset = 2;
      while (offset < bytes.length - 10) {
        if (bytes[offset] !== 0xFF) { offset++; continue; }
        const marker = bytes[offset + 1];
        // SOF0 (0xC0) or SOF2 (0xC2) contain dimensions
        if (marker === 0xC0 || marker === 0xC2) {
          const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
          const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
          return { width, height };
        }
        // Skip to next marker
        const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
        offset += 2 + length;
      }
    }

    // GIF: dimensions at bytes 6-9
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
      const width = bytes[6] | (bytes[7] << 8);
      const height = bytes[8] | (bytes[9] << 8);
      return { width, height };
    }

    return null;
  } catch (err) {
    console.warn('[aiClient] Failed to detect image dimensions:', err);
    return null;
  }
}

/**
 * Get the closest standard aspect ratio for Replicate API
 * @param imageBase64 - Base64 data URL of the image
 * @returns Standard aspect ratio string (e.g., "9:16", "1:1", "16:9")
 */
export function detectAspectRatio(imageBase64: string): string {
  const dimensions = detectImageDimensions(imageBase64);

  if (!dimensions || dimensions.width === 0 || dimensions.height === 0) {
    console.log('[aiClient] 📐 Could not detect dimensions, defaulting to 1:1');
    return "1:1";
  }

  const { width, height } = dimensions;
  const ratio = width / height;

  // Find closest standard ratio
  let closestRatio = STANDARD_ASPECT_RATIOS[0];
  let minDiff = Math.abs(ratio - closestRatio.ratio);

  for (const standard of STANDARD_ASPECT_RATIOS) {
    const diff = Math.abs(ratio - standard.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closestRatio = standard;
    }
  }

  console.log(`[aiClient] 📐 Detected: ${width}x${height} (ratio=${ratio.toFixed(3)}) → ${closestRatio.label}`);
  return closestRatio.label;
}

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

      // 🎯 v2.5.3 CRITICAL FIX: Normalize mode to prevent BALANCED fallback bug
      // BUG FIX: If mode was 'Intense' (capitalized) or any unexpected value, it fell into BALANCED else branch
      const strengthMultiplier = options?.strengthMultiplier || 1.0;

      // 🛡️ NORMALIZE MODE: Lowercase + map French variations + validate
      const rawMode = (options?.mode || 'balanced').toLowerCase().trim();
      const validModes = ['intense', 'subtle', 'balanced', 'fort', 'subtil'];

      // Log warning if unexpected mode received (helps debug frontend issues)
      if (!validModes.includes(rawMode)) {
        console.warn(`[aiClient] ⚠️ UNEXPECTED MODE "${options?.mode}" received → defaulting to BALANCED`);
        console.warn(`[aiClient] ⚠️ Valid modes are: ${validModes.join(', ')}`);
      }

      // Map French variations to English equivalents
      const explicitMode =
        rawMode === 'fort' ? 'intense' :
        rawMode === 'subtil' ? 'subtle' :
        validModes.includes(rawMode) ? rawMode : 'balanced';

      // 🛡️ v3.0.2 FIX: Check if prompt ALREADY has mode instructions from Gemini/coherentPrompt
      // If yes, DON'T add redundant/contradictory suffixes
      const promptLower = prompt.toLowerCase();
      const hasExistingModeInstructions =
        promptLower.includes('intense') ||
        promptLower.includes('transformation') ||
        promptLower.includes('dramatic') ||
        promptLower.includes('subtle') ||
        promptLower.includes('balanced') ||
        promptLower.includes('enhancement mode') ||
        promptLower.includes('coherent') ||
        prompt.length > 500; // Long prompts from Gemini already have instructions

      if (hasExistingModeInstructions) {
        // DON'T add any suffix - prompt already has instructions
        console.log(`[aiClient] 📋 SKIP MODE SUFFIX: Prompt already has instructions (length=${prompt.length}, mode=${explicitMode})`);
        // finalPrompt stays as original prompt
      } else {
        // Only add suffix for short/simple prompts without mode instructions
        console.log(`[aiClient] 📋 ADD MODE SUFFIX: Short prompt without instructions (length=${prompt.length}, mode=${explicitMode})`);

        // 🚨 v3.0.2 FIX: EXPLICIT mode matching - NO catch-all else clause
        // ONLY add suffix that EXACTLY matches the requested mode
        if (explicitMode === 'intense') {
          finalPrompt = `${prompt}\n\nINTENSE TRANSFORMATION: Make dramatic, bold, clearly visible changes. Transform 70-90% of elements.`;
          console.log(`[aiClient] ✅ Added INTENSE suffix`);
        } else if (explicitMode === 'subtle') {
          finalPrompt = `${prompt}\n\nSUBTLE REFINEMENT: Make minimal changes. Preserve 85-90% of original appearance.`;
          console.log(`[aiClient] ✅ Added SUBTLE suffix`);
        } else if (explicitMode === 'balanced') {
          // ONLY add balanced suffix if mode is EXPLICITLY 'balanced'
          finalPrompt = `${prompt}\n\nBALANCED ENHANCEMENT: Make moderate, visible changes. 40-60% transformation.`;
          console.log(`[aiClient] ✅ Added BALANCED suffix`);
        } else {
          // Unknown mode - DO NOT add any suffix, log warning
          console.warn(`[aiClient] ⚠️ UNKNOWN MODE "${explicitMode}" - no suffix added`);
        }
      }

      console.log(`[aiClient] Mode: ${explicitMode.toUpperCase()}, Strength: ${strengthMultiplier}x`);

      // 🧹 v3.0.2 FIX: SANITIZE PROMPT HERE - The "Douanier Final"
      // This is the LAST checkpoint before sending to Replicate
      // Removes ALL emojis, markdown, and meta-comments from the COMPLETE prompt
      const renderModeForSanitizer: 'faithful' | 'creative' =
        explicitMode === 'subtle' ? 'faithful' : 'creative';
      const cleanPrompt = sanitizePromptForGeneration(finalPrompt, renderModeForSanitizer);
      console.log(`[aiClient] SANITIZER: ${finalPrompt.length} → ${cleanPrompt.length} chars (${Math.round((1 - cleanPrompt.length / finalPrompt.length) * 100)}% reduction)`);

      // 🎯 v3.0.2: Final log showing EXACTLY what is sent to Replicate (100% English, no emojis, no contradictions)
      console.log(`[aiClient] 🚀 SENDING PROMPT TO REPLICATE (mode=${explicitMode}, ${cleanPrompt.length} chars):`);
      console.log(`[aiClient] ────────────────────────────────────────`);
      console.log(`[aiClient] ${cleanPrompt.substring(0, 500)}${cleanPrompt.length > 500 ? '...[truncated]' : ''}`);
      console.log(`[aiClient] ────────────────────────────────────────`);

      // 🎯 v3.0.2 FIX: Dynamic aspect ratio detection (anti-déformation)
      // Detect original image ratio instead of forcing 1:1 (which crushes portraits)
      const detectedAspectRatio = imageBase64 ? detectAspectRatio(imageBase64) : "1:1";

      const input: any = {
        prompt: cleanPrompt,
        aspect_ratio: detectedAspectRatio,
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

      // Add mode-specific negative prompts (explicitMode is already normalized above)
      if (explicitMode === 'intense') {
        // INTENSE mode: avoid subtlety
        negativePromptParts.push("subtle", "minimal", "barely noticeable", "conservative", "weak changes");
      } else if (explicitMode === 'subtle') {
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

      // 🛡️ v3.0.5 BIOMETRIC IDENTITY SHIELD - Anti-Morphing Protection (ALL Human Categories)
      const isHumanCategory =
        category.includes('selfie') ||
        category.includes('portrait') ||
        category.includes('couple') ||
        category.includes('group') ||
        category.includes('groupe');

      if (isHumanCategory) {
        negativePromptParts.push(
          // Anti-Morphing (CRITICAL - prevents facial structure alteration)
          "phenotype alteration", "cranial distortion", "facial feature refinement",
          "nose job", "rhinoplasty look", "cosmetic surgery appearance",
          "eye surgery look", "blepharoplasty", "canthal tilt change",
          "jaw reshaping", "chin implant look", "cheekbone enhancement",
          "facial slimming", "face elongation", "skull shape change",
          // Anti-Beautification (preserves natural features)
          "airbrushed skin", "porcelain doll face", "uncanny valley",
          "wax figure", "mannequin face", "smoothed out features",
          "removed moles", "removed freckles", "removed birthmarks",
          // Eye biometrics protection
          "changed eye spacing", "altered eye shape", "modified eye angle",
          "different eye color", "enlarged eyes", "anime eyes",
          // Ethnic feature protection
          "westernized features", "ethnic feature alteration", "race change"
        );
        console.log(`[aiClient] 🛡️ Biometric Identity Shield (Anti-Morphing) added for ${category} category`);
      }

      // 🐾 PETS/ANIMALS - Anti-Cartoon Protection (LAW 4b)
      if (category.includes('pet') || category.includes('animal')) {
        negativePromptParts.push(
          // Anti-Cartoon (CRITICAL - prevents Pixar/Disney style)
          "cartoon", "3D render", "Pixar style", "Disney style", "animated",
          "CGI animal", "stuffed toy look", "plush toy", "mascot style",
          "anthropomorphic", "humanized animal", "cartoon eyes",
          // Anatomical safety
          "extra legs", "extra tails", "twisted paws", "fused ears",
          "deformed snout", "mutated whiskers", "wrong number of toes",
          "extra eyes", "misplaced ears", "floating body parts"
        );
        console.log(`[aiClient] 🐾 Anti-Cartoon protection added for ${category} category`);
      }

      // 📦 PRODUCTS - OCR Guard & Commercial Integrity (LAW 4c)
      if (category.includes('product')) {
        negativePromptParts.push(
          // OCR Guard (Text/Logo Protection)
          "warped logo", "misspelled text", "illegible label", "distorted typography",
          "blurry text", "stretched logo", "inverted text", "corrupted brand name",
          "unreadable packaging", "text artifacts", "logo mutation",
          // Commercial integrity
          "wrong product shape", "deformed packaging", "melted product",
          "impossible product geometry", "floating product elements"
        );
        console.log(`[aiClient] 📦 OCR Guard protection added for ${category} category`);
      }

      // 🍽️ FOOD/BEVERAGE - Gastrophysics Integrity (LAW 4d)
      if (category.includes('food') || category.includes('beverage') || category.includes('boisson')) {
        negativePromptParts.push(
          // Anti-plastic food
          "plastic food", "artificial looking food", "wax food", "fake food",
          "food prop", "inedible appearance", "synthetic ingredients",
          // Ingredient protection
          "wrong ingredients", "changed dish type", "mutated food",
          "impossible food geometry", "floating food elements",
          // Human contamination (Food should NOT have human skin vocabulary)
          "pores on food", "skin texture on food", "human skin appearance"
        );
        console.log(`[aiClient] 🍽️ Gastrophysics protection added for ${category} category`);
      }

      // 👗 FASHION/OUTFIT - Editorial Textile Integrity (LAW 4e)
      if (category.includes('fashion') || category.includes('outfit') || category.includes('tenue') || category.includes('mode')) {
        negativePromptParts.push(
          // Anti-CGI garment
          "plastic fabric", "CGI garment", "impossible drape", "floating fabric",
          "physics-defying cloth", "synthetic cloth appearance", "rendered clothing",
          // Textile integrity
          "stretched pattern", "warped print", "impossible seams",
          "gravity-defying fabric", "cloth clipping through body",
          "impossible fold patterns", "metallic fabric look"
        );
        console.log(`[aiClient] 👗 Editorial Textile protection added for ${category} category`);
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
          explicitMode: explicitMode.toUpperCase(),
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
 * FLUX.1 DEV - MAGIC EDIT (PREMIUM FEATURE)
 * ========================================
 *
 * Uses Black Forest Labs FLUX.1 Dev model for high-quality image editing.
 * Premium/Admin only feature for custom edits on generated variants.
 *
 * @param prompt - User's edit instruction (e.g., "Add sunglasses", "Change background to beach")
 * @param sourceImageBase64 - Source image to edit (base64 data URL)
 * @param options - Edit options (strength, reference image)
 * @returns Data URL of edited image or null on failure
 */
export async function callFluxImageEdit(
  prompt: string,
  sourceImageBase64: string,
  options?: {
    promptStrength?: number; // 0.0-1.0, default 0.75
    numInferenceSteps?: number; // default 28
    guidanceScale?: number; // default 3.0
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  console.log(`[aiClient] FLUX.1 Magic Edit starting...`);
  console.log(`[aiClient] Prompt: "${prompt.substring(0, 100)}..."`);

  // Configuration - CAPPED at 0.70 max for identity preservation
  const rawStrength = options?.promptStrength ?? 0.65;
  const promptStrength = Math.min(0.70, Math.max(0.30, rawStrength)); // Hard cap: 0.30-0.70
  const numInferenceSteps = options?.numInferenceSteps ?? 28;
  const guidanceScale = options?.guidanceScale ?? 3.0;

  console.log(`[aiClient] FLUX.1 Strength: requested=${rawStrength}, capped=${promptStrength}`);

  // Retry configuration
  const MAX_RETRIES = 2;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] FLUX.1 attempt ${retryCount + 1}/${MAX_RETRIES + 1}`);

      // Clean base64 - ensure proper data URL format
      const cleanBase64 = sourceImageBase64.includes('base64,')
        ? sourceImageBase64
        : `data:image/jpeg;base64,${sourceImageBase64}`;

      // 🛡️ BIOMETRIC IDENTITY PRESERVATION (Scientific Vocabulary from v3.0.5)
      // Uses osteological, ocular and dermatological anchors for maximum fidelity
      const enhancedPrompt = `${prompt}, photorealistic, 8k, preserve facial identity, preserve original lighting, ` +
        `BIOMETRIC FIDELITY: maintain exact craniofacial structure, preserve zygomatic arch width, ` +
        `preserve mandibular shape and jawline, keep nasal bridge unchanged, ` +
        `maintain interpupillary distance (IPD), preserve canthal tilt, same person, ` +
        `preserve melanin patterns (moles, freckles, birthmarks), keep skin texture`;

      // 🚫 ANTI-MORPHING NEGATIVE PROMPTS (Complete biometric shield from v3.0.5)
      const negativePrompt = [
        // Base anti-style
        "cartoon, anime, illustration, 3d render, CGI, digital art",
        // Identity change prevention
        "changing face, new person, different person, altered identity",
        // Anti-cosmetic surgery appearance
        "nose job, rhinoplasty look, jaw reshaping, chin implant look, eye surgery look, blepharoplasty",
        // Anti-cranial deformation
        "phenotype alteration, cranial distortion, facial feature refinement, skull shape change",
        // Anti-artificial beautification
        "plastic skin, airbrushed skin, porcelain doll face, uncanny valley, wax figure, mannequin face, smoothed out features",
        // Biometric protection
        "changed eye spacing, altered eye shape, modified eye angle, different eye color, enlarged eyes, anime eyes",
        // Ethnic protection
        "westernized features, ethnic feature alteration, race change, lightened skin, darkened skin",
        // Dermatological preservation
        "removed moles, removed freckles, removed birthmarks, destroyed skin texture"
      ].join(", ");

      // FLUX.1 Dev model version (img2img capable)
      const FLUX_DEV_VERSION = "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b";

      const input: Record<string, any> = {
        prompt: enhancedPrompt,
        image: cleanBase64,
        prompt_strength: promptStrength,
        num_inference_steps: numInferenceSteps,
        guidance: guidanceScale,
        output_format: "jpg",
        output_quality: 90,
        // Safety settings
        disable_safety_checker: false,
        go_fast: true // Use faster inference
      };

      // Add negative prompt if supported by the model
      // FLUX.1 Dev supports negative_prompt parameter
      input.negative_prompt = negativePrompt;

      console.log(`[aiClient] FLUX.1 Identity Shield: negative_prompt applied`);

      console.log(`[aiClient] FLUX.1 Config:`, {
        promptStrength,
        numInferenceSteps,
        guidanceScale,
        promptPreview: enhancedPrompt.substring(0, 80)
      });

      // Create prediction
      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Wait up to 60s for result
        },
        body: JSON.stringify({
          version: FLUX_DEV_VERSION,
          input: input
        })
      });

      // Handle rate limiting
      if (createResponse.status === 429) {
        const errorData = await createResponse.json();
        const retryAfter = errorData.retry_after || 10;
        console.warn(`[aiClient] FLUX.1 Rate limited. Waiting ${retryAfter}s...`);

        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          retryCount++;
          continue;
        } else {
          throw new Error(`FLUX.1 Rate limit exceeded after ${MAX_RETRIES} retries`);
        }
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error(`[aiClient] FLUX.1 API Error ${createResponse.status}:`, errorText);
        throw new Error(`FLUX.1 API Error: ${createResponse.status}`);
      }

      // Parse response
      const responseText = await createResponse.text();
      console.log(`[aiClient] FLUX.1 Response preview:`, responseText.substring(0, 300));

      // Extract URL and status from response
      const extractData = (jsonText: string): { status: string; url: string | null; id?: string } => {
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        const status = statusMatch ? statusMatch[1] : "unknown";

        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Try different output formats
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        return { status, url: null, id };
      };

      const initialData = extractData(responseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] FLUX.1 Initial: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        throw new Error("No prediction ID in FLUX.1 response");
      }

      // If URL available immediately (Prefer: wait worked)
      if (imageUrl) {
        console.log(`[aiClient] FLUX.1 Image ready immediately`);
      } else {
        // Poll for result
        const maxAttempts = 90; // FLUX can take longer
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
            console.error(`[aiClient] FLUX.1 Polling failed: ${pollResponse.status}`);
            break;
          }

          const pollText = await pollResponse.text();
          const extracted = extractData(pollText);

          currentStatus = extracted.status;
          imageUrl = extracted.url;

          if (attempts % 5 === 0) {
            console.log(`[aiClient] FLUX.1 Polling attempt ${attempts}: status=${currentStatus}`);
          }
        }
      }

      if (!imageUrl) {
        console.error(`[aiClient] FLUX.1 No image URL after polling`);
        throw new Error("FLUX.1 generation failed - no output URL");
      }

      console.log(`[aiClient] FLUX.1 Image URL: ${imageUrl.substring(0, 60)}...`);

      // Download and convert to base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch FLUX.1 image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Convert to base64 in chunks
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Result = btoa(binary);

      console.log(`[aiClient] FLUX.1 Magic Edit complete (${imageBase64Result.length} chars)`);

      return `data:image/jpeg;base64,${imageBase64Result}`;

    } catch (error: any) {
      console.error("[aiClient] FLUX.1 Magic Edit failed:", error);

      if (error.message?.includes("Rate limit") && retryCount < MAX_RETRIES) {
        retryCount++;
        continue;
      }

      return null;
    }
  }

  console.error("[aiClient] FLUX.1 All retries exhausted");
  return null;
}

/**
 * ========================================
 * FLUX DEPTH - STRUCTURE-PRESERVING EDIT (PREMIUM FEATURE)
 * ========================================
 *
 * Uses Black Forest Labs FLUX.1 Depth model for STRUCTURAL editing.
 * The depth map extracted from control_image LOCKS the 3D geometry.
 * This prevents identity drift, face changes, and cartoon artifacts.
 *
 * KEY DIFFERENCE vs callFluxImageEdit:
 * - control_image provides the STRUCTURAL CONSTRAINT (depth map)
 * - Higher strength (0.85) is SAFE because geometry is locked by depth
 * - Identity is pixel-perfect preserved
 *
 * @param prompt - User's edit instruction (e.g., "Remove jacket", "Add sunglasses")
 * @param controlImageBase64 - Source image providing 3D structure (depth map extracted automatically)
 * @param options - Edit options (strength, guidance)
 * @returns Data URL of edited image or null on failure
 */
export async function callFluxDepthEdit(
  prompt: string,
  controlImageBase64: string,
  options?: {
    strength?: number; // 0.0-1.0, default 0.85 (high is safe with depth control)
    guidanceScale?: number; // default 2.5
    numInferenceSteps?: number; // default 28
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  console.log(`[aiClient] 🎯 FLUX DEPTH Edit starting (Structure-Preserving Mode)...`);
  console.log(`[aiClient] User prompt: "${prompt.substring(0, 100)}..."`);

  // Configuration - Higher strength is SAFE because depth map locks geometry
  const strength = options?.strength ?? 0.85;
  const guidanceScale = options?.guidanceScale ?? 2.5;
  const numInferenceSteps = options?.numInferenceSteps ?? 28;

  console.log(`[aiClient] FLUX DEPTH Config: strength=${strength}, guidance=${guidanceScale}, steps=${numInferenceSteps}`);

  // Retry configuration
  const MAX_RETRIES = 2;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] FLUX DEPTH attempt ${retryCount + 1}/${MAX_RETRIES + 1}`);

      // Clean base64 - ensure proper data URL format
      const cleanBase64 = controlImageBase64.includes('base64,')
        ? controlImageBase64
        : `data:image/jpeg;base64,${controlImageBase64}`;

      // 🛡️ IDENTITY-PRESERVING PROMPT PREFIX
      // Forces the model to describe the SAME person, not generate a new one
      const identityPrefix = "Portrait of the exact same person, identical face and body, ";
      const qualitySuffix = ", photorealistic, 8k, highly detailed, natural lighting, preserve all facial features";

      const enhancedPrompt = `${identityPrefix}${prompt}${qualitySuffix}`;

      console.log(`[aiClient] FLUX DEPTH Enhanced prompt: "${enhancedPrompt.substring(0, 120)}..."`);

      // FLUX.1 Depth model version (Structure-preserving via depth map)
      const FLUX_DEPTH_VERSION = "fc4f1401056237174d207056c49cd2afd44ede232ba286a3d40eb6376b726600";

      const input: Record<string, any> = {
        prompt: enhancedPrompt,
        control_image: cleanBase64, // 🎯 KEY: This image provides the DEPTH MAP for structural constraint
        guidance: guidanceScale,
        num_inference_steps: numInferenceSteps,
        output_format: "jpg",
        output_quality: 90,
        megapixels: "1", // Standard quality
        disable_safety_checker: false
      };

      console.log(`[aiClient] FLUX DEPTH Request:`, {
        prompt_preview: enhancedPrompt.substring(0, 80),
        guidance: guidanceScale,
        steps: numInferenceSteps,
        control_image_length: cleanBase64.length
      });

      // Create prediction
      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Wait up to 60s for result
        },
        body: JSON.stringify({
          version: FLUX_DEPTH_VERSION,
          input: input
        })
      });

      // Handle rate limiting
      if (createResponse.status === 429) {
        const errorData = await createResponse.json();
        const retryAfter = errorData.retry_after || 10;
        console.warn(`[aiClient] FLUX DEPTH Rate limited. Waiting ${retryAfter}s...`);

        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          retryCount++;
          continue;
        } else {
          throw new Error(`FLUX DEPTH Rate limit exceeded after ${MAX_RETRIES} retries`);
        }
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error(`[aiClient] FLUX DEPTH API Error ${createResponse.status}:`, errorText);
        throw new Error(`FLUX DEPTH API Error: ${createResponse.status}`);
      }

      // Parse response
      const responseText = await createResponse.text();
      console.log(`[aiClient] FLUX DEPTH Response preview:`, responseText.substring(0, 300));

      // Extract URL and status from response (same helper as FLUX.1 Dev)
      const extractData = (jsonText: string): { status: string; url: string | null; id?: string } => {
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        const status = statusMatch ? statusMatch[1] : "unknown";

        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Try different output formats
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        return { status, url: null, id };
      };

      const initialData = extractData(responseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] FLUX DEPTH Initial: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        throw new Error("No prediction ID in FLUX DEPTH response");
      }

      // If URL available immediately (Prefer: wait worked)
      if (imageUrl) {
        console.log(`[aiClient] FLUX DEPTH Image ready immediately`);
      } else {
        // Poll for result
        const maxAttempts = 90; // Allow longer for complex edits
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
            console.error(`[aiClient] FLUX DEPTH Polling failed: ${pollResponse.status}`);
            break;
          }

          const pollText = await pollResponse.text();
          const extracted = extractData(pollText);

          currentStatus = extracted.status;
          imageUrl = extracted.url;

          if (attempts % 5 === 0) {
            console.log(`[aiClient] FLUX DEPTH Polling attempt ${attempts}: status=${currentStatus}`);
          }
        }
      }

      if (!imageUrl) {
        console.error(`[aiClient] FLUX DEPTH No image URL after polling`);
        throw new Error("FLUX DEPTH generation failed - no output URL");
      }

      console.log(`[aiClient] FLUX DEPTH Image URL: ${imageUrl.substring(0, 60)}...`);

      // Download and convert to base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch FLUX DEPTH image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Convert to base64 in chunks
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Result = btoa(binary);

      console.log(`[aiClient] ✅ FLUX DEPTH Edit complete (${imageBase64Result.length} chars)`);
      console.log(`[aiClient] ✅ Geometry locked by depth map - identity preserved`);

      return `data:image/jpeg;base64,${imageBase64Result}`;

    } catch (error: any) {
      console.error("[aiClient] FLUX DEPTH Edit failed:", error);

      if (error.message?.includes("Rate limit") && retryCount < MAX_RETRIES) {
        retryCount++;
        continue;
      }

      return null;
    }
  }

  console.error("[aiClient] FLUX DEPTH All retries exhausted");
  return null;
}

/**
 * ========================================
 * INSTRUCT PIX2PIX - INSTRUCTION-BASED IMAGE EDITING (MAGIC EDIT v3.0.8)
 * ========================================
 *
 * Uses InstructPix2Pix model for instruction-based editing.
 * PERFECT FOR: Object removal, additions, and semantic edits.
 *
 * KEY ADVANTAGE vs FLUX Depth:
 * - FLUX Depth LOCKS geometry (can't remove objects)
 * - Pix2Pix UNDERSTANDS instructions ("Remove X", "Add Y")
 * - Semantic inpainting: reconstructs background when removing objects
 *
 * IMPORTANT: Pass user prompt AS-IS (instruction format)
 * - ✅ "Remove the chairs on the right"
 * - ✅ "Add sunglasses"
 * - ❌ Don't transform to description format
 *
 * @param prompt - User's edit instruction (e.g., "Remove the chairs")
 * @param sourceImageBase64 - Source image to edit (base64 data URL)
 * @param options - Edit options (image_guidance_scale, etc.)
 * @returns Data URL of edited image or null on failure
 */
export async function callMagicEditPix2Pix(
  prompt: string,
  sourceImageBase64: string,
  options?: {
    imageGuidanceScale?: number; // 1.5 = sweet spot for editing (too high = no change, too low = too much change)
    guidanceScale?: number; // 7.5 = how much to follow text instruction
    numInferenceSteps?: number; // default 30
  }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  console.log(`[aiClient] 🎯 InstructPix2Pix Magic Edit starting...`);
  console.log(`[aiClient] User instruction: "${prompt}"`);

  // Configuration - Optimized for editing
  const imageGuidanceScale = options?.imageGuidanceScale ?? 1.5; // Sweet spot for edits
  const guidanceScale = options?.guidanceScale ?? 7.5; // Text instruction adherence
  const numInferenceSteps = options?.numInferenceSteps ?? 30;

  console.log(`[aiClient] Pix2Pix Config: image_guidance=${imageGuidanceScale}, text_guidance=${guidanceScale}, steps=${numInferenceSteps}`);

  // Retry configuration
  const MAX_RETRIES = 2;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[aiClient] Pix2Pix attempt ${retryCount + 1}/${MAX_RETRIES + 1}`);

      // Clean base64 - ensure proper data URL format
      const cleanBase64 = sourceImageBase64.includes('base64,')
        ? sourceImageBase64
        : `data:image/jpeg;base64,${sourceImageBase64}`;

      // 🎯 IMPORTANT: Pass prompt AS-IS (instruction format)
      // InstructPix2Pix expects instructions like "Remove X" or "Add Y"
      // Do NOT transform to description format
      console.log(`[aiClient] Pix2Pix Prompt (pass-through): "${prompt}"`);

      // InstructPix2Pix model version
      const PIX2PIX_VERSION = "30c1d0b916a6f8efce20493f5d61ee27491ab2a60437c13c588468b9810ec23f";

      const input: Record<string, any> = {
        image: cleanBase64,
        prompt: prompt, // Pass instruction AS-IS
        image_guidance_scale: imageGuidanceScale,
        guidance_scale: guidanceScale,
        num_inference_steps: numInferenceSteps,
        num_outputs: 1,
        scheduler: "K_EULER_ANCESTRAL" // Good balance quality/speed
      };

      console.log(`[aiClient] Pix2Pix Request:`, {
        prompt: prompt,
        image_guidance_scale: imageGuidanceScale,
        guidance_scale: guidanceScale,
        steps: numInferenceSteps,
        image_length: cleanBase64.length
      });

      // Create prediction
      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Wait up to 60s for result
        },
        body: JSON.stringify({
          version: PIX2PIX_VERSION,
          input: input
        })
      });

      // Handle rate limiting
      if (createResponse.status === 429) {
        const errorData = await createResponse.json();
        const retryAfter = errorData.retry_after || 10;
        console.warn(`[aiClient] Pix2Pix Rate limited. Waiting ${retryAfter}s...`);

        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          retryCount++;
          continue;
        } else {
          throw new Error(`Pix2Pix Rate limit exceeded after ${MAX_RETRIES} retries`);
        }
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error(`[aiClient] Pix2Pix API Error ${createResponse.status}:`, errorText);
        throw new Error(`Pix2Pix API Error: ${createResponse.status}`);
      }

      // Parse response
      const responseText = await createResponse.text();
      console.log(`[aiClient] Pix2Pix Response preview:`, responseText.substring(0, 300));

      // Extract URL and status from response
      const extractData = (jsonText: string): { status: string; url: string | null; id?: string } => {
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        const status = statusMatch ? statusMatch[1] : "unknown";

        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Try different output formats
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) return { status, url: outputMatch[1], id };

        return { status, url: null, id };
      };

      const initialData = extractData(responseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[aiClient] Pix2Pix Initial: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        throw new Error("No prediction ID in Pix2Pix response");
      }

      // If URL available immediately (Prefer: wait worked)
      if (imageUrl) {
        console.log(`[aiClient] Pix2Pix Image ready immediately`);
      } else {
        // Poll for result - Pix2Pix can take ~44s on average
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
            console.error(`[aiClient] Pix2Pix Polling failed: ${pollResponse.status}`);
            break;
          }

          const pollText = await pollResponse.text();
          const extracted = extractData(pollText);

          currentStatus = extracted.status;
          imageUrl = extracted.url;

          if (attempts % 5 === 0) {
            console.log(`[aiClient] Pix2Pix Polling attempt ${attempts}: status=${currentStatus}`);
          }
        }
      }

      if (!imageUrl) {
        console.error(`[aiClient] Pix2Pix No image URL after polling`);
        throw new Error("Pix2Pix generation failed - no output URL");
      }

      console.log(`[aiClient] Pix2Pix Image URL: ${imageUrl.substring(0, 60)}...`);

      // Download and convert to base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch Pix2Pix image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Convert to base64 in chunks
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Result = btoa(binary);

      console.log(`[aiClient] ✅ Pix2Pix Magic Edit complete (${imageBase64Result.length} chars)`);
      console.log(`[aiClient] ✅ Instruction-based edit - semantic understanding applied`);

      return `data:image/jpeg;base64,${imageBase64Result}`;

    } catch (error: any) {
      console.error("[aiClient] Pix2Pix Magic Edit failed:", error);

      if (error.message?.includes("Rate limit") && retryCount < MAX_RETRIES) {
        retryCount++;
        continue;
      }

      return null;
    }
  }

  console.error("[aiClient] Pix2Pix All retries exhausted");
  return null;
}

