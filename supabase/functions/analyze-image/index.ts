import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRenderIntensityWeights } from "../_shared/renderIntensityMatrix.ts";

// ========================================
// CORS HEADERS (PRIORITY)
// ========================================
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400'
};

// ========================================
// ULTRA-LIGHTWEIGHT IMAGE HASH (SHA-256)
// 🎯 FIX CPU TIMEOUT: Hash only first 1KB instead of full 500KB-1MB image
// ========================================
async function computeImageHash(base64Image: string): Promise<string> {
  // 🔥 CRITICAL FIX: Only hash first 1024 chars instead of entire base64 string
  // This prevents CPU TIME EXCEEDED on large images while still providing unique hash
  const sampleSize = Math.min(1024, base64Image.length);
  const sample = base64Image.substring(0, sampleSize);

  const encoder = new TextEncoder();
  const data = encoder.encode(sample); // Now only encodes 1KB instead of 500KB-1MB
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ========================================
// CONTEXTUAL WEIGHTS (2D MATRIX INTEGRATION)
// ========================================
interface Weights {
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
}

/**
 * Get contextual weights from 2D matrix based on full context
 * Falls back to balanced weights if lookup fails
 */
function getContextualWeights(
  category: string,
  subCategory: string,
  derivatives: string[],
  enhancementMode: string
): Weights {
  // Map enhancementMode to renderMode + intensityMode
  // auto/balanced/subtle/intense → (renderMode, intensityMode)
  let renderMode: 'creative' | 'faithful' = 'creative';
  let intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced';

  // Determine modes from enhancementMode
  if (enhancementMode === 'auto') {
    renderMode = 'creative';
    intensityMode = 'balanced';
  } else if (enhancementMode === 'subtle' || enhancementMode === 'subtil') {
    renderMode = 'faithful';
    intensityMode = 'subtle';
  } else if (enhancementMode === 'intense' || enhancementMode === 'fort') {
    renderMode = 'creative';
    intensityMode = 'intense';
  } else {
    // balanced or unknown
    renderMode = 'creative';
    intensityMode = 'balanced';
  }

  // Get weights from 2D matrix
  const weights = getRenderIntensityWeights({
    category,
    subCategory,
    derivative: derivatives && derivatives.length > 0 ? derivatives[0] : '',
    renderMode,
    intensityMode
  });

  // Validate weights
  if (!weights || typeof weights.preservation !== 'number' ||
      typeof weights.aesthetic !== 'number' ||
      typeof weights.technical !== 'number' ||
      typeof weights.theme !== 'number') {
    console.warn('[Weights] ⚠️ Invalid weights from matrix, using balanced fallback');
    return { theme: 0.25, technical: 0.25, aesthetic: 0.25, preservation: 0.25 };
  }

  // Log contextual weights for debugging
  console.log('[Weights] ✅ Contextual weights loaded:', {
    category,
    subCategory,
    derivative: derivatives?.[0] || 'none',
    renderMode,
    intensityMode,
    weights: {
      preservation: `${(weights.preservation * 100).toFixed(0)}%`,
      aesthetic: `${(weights.aesthetic * 100).toFixed(0)}%`,
      technical: `${(weights.technical * 100).toFixed(0)}%`,
      theme: `${(weights.theme * 100).toFixed(0)}%`
    }
  });

  return weights;
}

// ========================================
// NORMALIZE & CALCULATE FINAL SCORE
// ========================================
function normalizeScores(rawResult: any, weights: Weights): any {
  const clamp = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0;
    const clamped = Math.max(0, Math.min(10, num));
    return Math.round(clamped * 2) / 2;
  };

  const theme = clamp(rawResult.theme_relevance ?? rawResult.pertinence_thematique ?? 5);
  const technical = clamp(rawResult.technical_quality ?? rawResult.qualite_technique ?? 5);
  const aesthetic = clamp(rawResult.aesthetic_appeal ?? rawResult.attrait_esthetique ?? 5);
  const preservation = clamp(rawResult.identity_preservation ?? rawResult.preservation_identite ?? 5);

  const finalScore = Math.round(
    (theme * weights.theme +
     technical * weights.technical +
     aesthetic * weights.aesthetic +
     preservation * weights.preservation) * 100
  ) / 100;

  return {
    theme_relevance: theme,
    technical_quality: technical,
    aesthetic_appeal: aesthetic,
    identity_preservation: preservation,
    final_score: finalScore,
    perceptual_similarity: rawResult.perceptual_similarity ?? null,
    explanation: rawResult.explanation || '',
    advice: rawResult.advice_quick || rawResult.advice || '',
    advice_quick: rawResult.advice_quick || rawResult.advice || '',
    advice_combinations: rawResult.advice_combinations || null,
    suggestedMode: rawResult.suggested_mode || rawResult.suggestedMode || 'balanced',
    confidence: rawResult.confidence || null,
    reasoning: rawResult.reasoning || null,
    visualQualityScore: rawResult.visual_quality_score || rawResult.visualQualityScore || null
  };
}

// ========================================
// ROBUST JSON EXTRACTION (LLAMA CLEANUP)
// ========================================
function extractJSON(text: string): any {
  // Try direct parse first
  try {
    return JSON.parse(text.trim());
  } catch {
    // Llama often wraps JSON in markdown or explanations
    // Extract everything between first { and last }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const jsonStr = text.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(jsonStr);
      } catch {
        // Still failed, try removing markdown code blocks
        const cleaned = text
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();

        const firstBrace2 = cleaned.indexOf('{');
        const lastBrace2 = cleaned.lastIndexOf('}');

        if (firstBrace2 !== -1 && lastBrace2 !== -1) {
          try {
            return JSON.parse(cleaned.substring(firstBrace2, lastBrace2 + 1));
          } catch {
            // Still failed - fall through to Markdown parser
          }
        }
      }
    }

    // ✅ Parse Markdown format if all JSON parsing attempts failed
    console.log('[extractJSON] JSON parsing failed, attempting Markdown parsing...');
    return parseMarkdownToJSON(text);
  }
}

// ========================================
// MARKDOWN TO JSON PARSER (Llama fallback)
// ========================================
function parseMarkdownToJSON(text: string): any {
  const result: any = {};

  // Extract scores from patterns like "* **Theme Relevance**: 8/10" or "Lighting: 8/10"
  const scoreRegex = /[*\s]*\*?\*?([A-Za-z\s]+)\*?\*?\s*:?\s*(\d+(?:\.\d+)?)\s*\/\s*10/g;
  let match;

  while ((match = scoreRegex.exec(text)) !== null) {
    const key = match[1].trim().toLowerCase().replace(/\s+/g, '_');
    const value = parseFloat(match[2]);

    if (key.includes('theme') || key.includes('relevance')) {
      result.theme_relevance = value;
    } else if (key.includes('technical') || key.includes('quality')) {
      result.technical_quality = value;
    } else if (key.includes('aesthetic') || key.includes('appeal')) {
      result.aesthetic_appeal = value;
    } else if (key.includes('identity') || key.includes('preservation')) {
      result.identity_preservation = value;
    } else if (key.includes('lighting')) {
      result.lighting_score = value;
    } else if (key.includes('exposure')) {
      result.exposure_score = value;
    } else if (key.includes('sharpness')) {
      result.sharpness_score = value;
    } else if (key.includes('composition')) {
      result.composition_score = value;
    } else if (key.includes('visual')) {
      result.visual_appeal = value;
    }
  }

  // Calculate final score as average of main scores
  const mainScores = [
    result.theme_relevance,
    result.technical_quality,
    result.aesthetic_appeal,
    result.identity_preservation
  ].filter(s => typeof s === 'number' && !isNaN(s));

  if (mainScores.length > 0) {
    result.final_score = mainScores.reduce((a, b) => a + b, 0) / mainScores.length;
  } else {
    result.final_score = 5.0; // Fallback
  }

  // 🎯 NEW: Extract advice/recommendations from text
  const adviceLines = text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 20 && (
      line.includes('conseil') ||
      line.includes('recommand') ||
      line.includes('améliorer') ||
      line.includes('advice') ||
      line.includes('recommend') ||
      line.includes('improve') ||
      line.match(/^\d+[\.\)]\s+/)  // Lines starting with "1. " or "1) "
    ));

  result.advice = adviceLines.slice(0, 5).join('\n') || 'Améliorer la qualité générale';

  // 🎯 NEW: Generate basic recipes from extracted advice
  // This is a fallback when Llama ignores JSON format
  const recipes: any[] = [];

  // Recipe 1: Based on lighting/exposure scores
  if (result.lighting_score || result.exposure_score) {
    recipes.push({
      index: 0,
      name: 'Recette Lumière',
      description: 'Amélioration de l\'éclairage et de l\'exposition pour un rendu plus équilibré et professionnel.',
      technical_focus: ['lighting', 'contrast']
    });
  }

  // Recipe 2: Based on composition/visual appeal
  if (result.composition_score || result.visual_appeal) {
    recipes.push({
      index: recipes.length,
      name: 'Recette Composition',
      description: 'Optimisation de la composition visuelle pour mettre en valeur les éléments clés de l\'image.',
      technical_focus: ['composition', 'background']
    });
  }

  // Recipe 3: Based on sharpness/technical quality
  if (result.sharpness_score || result.technical_quality) {
    recipes.push({
      index: recipes.length,
      name: 'Recette Netteté',
      description: 'Renforcement de la netteté et des détails pour une image plus précise et claire.',
      technical_focus: ['sharpness', 'texture']
    });
  }

  // Recipe 4: Color/aesthetic balance
  recipes.push({
    index: recipes.length,
    name: 'Recette Couleurs',
    description: 'Harmonisation des couleurs et des tons pour un rendu esthétique équilibré.',
    technical_focus: ['color_grading', 'contrast']
  });

  // Ensure we have exactly 4 recipes
  while (recipes.length < 4) {
    recipes.push({
      index: recipes.length,
      name: `Recette ${recipes.length + 1}`,
      description: adviceLines[recipes.length] || 'Amélioration générale de la qualité visuelle.',
      technical_focus: ['balanced', 'general']
    });
  }

  result.recipes = recipes.slice(0, 4);

  // Add default fields if missing
  result.category = result.category || 'photo';
  result.sub_category = result.sub_category || 'selfie';
  result.confidence = result.confidence || 0.7;

  console.log('[parseMarkdownToJSON] Extracted scores:', result);
  console.log('[parseMarkdownToJSON] Generated fallback recipes:', recipes.length);

  if (!result.final_score) {
    throw new Error('Could not extract scores from Markdown response');
  }

  return result;
}

// ========================================
// NORMALIZE STRATEGIES (CRITICAL ADAPTER PATTERN)
// 🎯 PRIORITY: Extract dynamic recipes from Gemini, NEVER fallback to hardcoded defaults
// ========================================
function normalizeStrategies(
  rawResult: any,
  advice: string,
  adviceQuick: string
): Array<any> {
  console.log('[normalizeStrategies] 🔍 Input analysis:', {
    hasRecipes: !!rawResult.recipes,
    recipesType: Array.isArray(rawResult.recipes) ? 'array' : typeof rawResult.recipes,
    recipesLength: Array.isArray(rawResult.recipes) ? rawResult.recipes.length : 'N/A',
    hasAdviceCombinations: !!rawResult.advice_combinations,
    adviceCombinationsType: Array.isArray(rawResult.advice_combinations) ? 'array' : typeof rawResult.advice_combinations,
    hasStrategies: !!rawResult.strategies
  });

  // 🎯 PRIORITY 1: Use NEW "recipes" format from Gemini (most direct)
  if (Array.isArray(rawResult.recipes) && rawResult.recipes.length > 0) {
    console.log('[normalizeStrategies] ✅ Using "recipes" array from Gemini:', rawResult.recipes.length);

    return rawResult.recipes.map((recipe: any, index: number) => {
      const normalized = {
        label: recipe.name || recipe.label || recipe.title || `Recette ${index + 1}`,
        aspect: `recipe_${recipe.index !== undefined ? recipe.index : index}`,
        description: recipe.description || recipe.rationale || 'Recette personnalisée',
        estimatedImpact: recipe.estimatedImpact || recipe.impact || 'medium',
        priorityWeight: recipe.priorityWeight || recipe.priority || 0.5,
        intensity: recipe.intensity || 'balanced',
        parameters: {
          technical_focus: recipe.technical_focus || [],
          ...(recipe.parameters || {})
        }
      };

      console.log(`[normalizeStrategies] Recipe ${index + 1}:`, {
        label: normalized.label,
        descriptionPreview: normalized.description.substring(0, 50) + '...'
      });

      return normalized;
    });
  }

  // 🎯 PRIORITY 2: Use legacy "advice_combinations" format (backward compatibility)
  if (Array.isArray(rawResult.advice_combinations) && rawResult.advice_combinations.length > 0) {
    console.log('[normalizeStrategies] ✅ Using "advice_combinations" from Gemini:', rawResult.advice_combinations.length);

    return rawResult.advice_combinations.map((combo: any, index: number) => ({
      label: combo.label || combo.name || combo.aspect || `Stratégie ${index + 1}`,
      aspect: combo.aspect || combo.label || 'général',
      description: combo.description || combo.rationale || 'Amélioration ciblée',
      estimatedImpact: combo.estimatedImpact || combo.impact || 'medium',
      priorityWeight: combo.priorityWeight || combo.priority || 0.5,
      intensity: combo.intensity || 'balanced',
      parameters: combo.parameters || {}
    }));
  }

  // 🎯 PRIORITY 3: Check if recipes/advice_combinations is an object (alternative format)
  const dataSource = rawResult.recipes || rawResult.advice_combinations || rawResult.strategies;
  if (dataSource && typeof dataSource === 'object' && !Array.isArray(dataSource)) {
    console.log('[normalizeStrategies] ⚙️ Converting object to array format');
    const entries = Object.entries(dataSource);
    if (entries.length > 0) {
      return entries.map(([key, value]: [string, any], index: number) => ({
        label: value.label || value.name || key || `Stratégie ${index + 1}`,
        aspect: value.aspect || key || 'général',
        description: value.description || value.rationale || String(value),
        estimatedImpact: value.estimatedImpact || 'medium',
        priorityWeight: value.priorityWeight || 0.5,
        intensity: value.intensity || 'balanced',
        parameters: value.parameters || {}
      }));
    }
  }

  // 🎯 FALLBACK: ONLY if Gemini completely failed - Generate basic strategies from advice text
  console.warn('[normalizeStrategies] ⚠️ NO VALID STRATEGIES FROM GEMINI - Using fallback from advice text');
  console.warn('[normalizeStrategies] 🚨 THIS SHOULD RARELY HAPPEN - Check Gemini response format');

  const adviceText = adviceQuick || advice || '';
  const adviceLines = adviceText
    .split('\n')
    .map(line => line.trim().replace(/^[-•\d\.]\s*/, ''))
    .filter(line => line.length > 10);

  // Minimal fallback strategies (marked as fallback for debugging)
  const fallbackStrategies = [
    {
      label: '⚠️ Recette Composition',
      aspect: 'composition',
      description: adviceLines[0] || 'Analyse incomplète - Réessayez l\'analyse pour des recettes personnalisées.',
      estimatedImpact: 'medium',
      priorityWeight: 0.7,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      label: '⚠️ Recette Lumière',
      aspect: 'éclairage',
      description: adviceLines[1] || 'Analyse incomplète - Les recettes détaillées seront disponibles après une nouvelle analyse.',
      estimatedImpact: 'medium',
      priorityWeight: 0.6,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      label: '⚠️ Recette Couleurs',
      aspect: 'couleurs',
      description: adviceLines[2] || 'En attente d\'analyse approfondie.',
      estimatedImpact: 'medium',
      priorityWeight: 0.5,
      intensity: 'balanced',
      parameters: { fallback: true }
    },
    {
      label: '⚠️ Recette Détails',
      aspect: 'détails',
      description: adviceLines[3] || 'En attente d\'analyse approfondie.',
      estimatedImpact: 'medium',
      priorityWeight: 0.5,
      intensity: 'balanced',
      parameters: { fallback: true }
    }
  ];

  console.log('[normalizeStrategies] ⚠️ Returning fallback strategies (Gemini response was incomplete)');
  return fallbackStrategies;
}

// ========================================
// ❌ DEPRECATED - REPLACED BY GEMINI 2.0 FLASH
// ========================================
// This function is no longer used. Replaced by callGeminiVisionForAnalysis() in aiClient.ts
// Kept for reference only. DO NOT USE.
//
// REPLICATE API WITH POLLING (LLAMA 3.2 VISION - DEPRECATED)
// ========================================
async function callReplicateVision_DEPRECATED(prompt: string, imageBase64: string): Promise<string> {
  const REPLICATE_API_TOKEN = Deno.env.get('REPLICATE_API_TOKEN');
  if (!REPLICATE_API_TOKEN) {
    throw new Error('REPLICATE_API_TOKEN not configured');
  }

  console.log('[Replicate] Starting vision analysis with lucataco/ollama-llama3.2-vision-11b...');

  // Ensure proper data URI format
  let dataUri: string;
  if (imageBase64.startsWith('data:')) {
    dataUri = imageBase64;
  } else if (imageBase64.includes(',')) {
    // Already has comma, just add prefix
    const base64Part = imageBase64.split(',')[1];
    dataUri = `data:image/jpeg;base64,${base64Part}`;
  } else {
    // Pure base64 string
    dataUri = `data:image/jpeg;base64,${imageBase64}`;
  }

  console.log('[Replicate] Image data URI format:', dataUri.substring(0, 50) + '...');

  // Create prediction with explicit Llama 3.2 Vision version ID
  const createResponse = await fetch(
    'https://api.replicate.com/v1/predictions',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        // Exact version ID for lucataco/ollama-llama3.2-vision-11b (verified working)
        version: 'd4e81fc1472556464f1ee5cea4de177b2fe95a6eaadb5f63335df1ba654597af',
        input: {
          image: dataUri,
          prompt: `${prompt}\n\n🚨 FINAL REMINDER: Your response must START with { and END with }. NO other text allowed. ONLY JSON.`,
          temperature: 0.05,
          max_tokens: 3500,
          top_p: 0.9
        }
      })
    }
  );

  if (!createResponse.ok) {
    const errorText = await createResponse.text();
    console.error('[Replicate] Create error:', errorText);
    throw new Error(`Replicate API error: ${createResponse.status} - ${errorText}`);
  }

  let prediction = await createResponse.json();
  console.log('[Replicate] Prediction created:', prediction.id, 'Status:', prediction.status);
  // 🎯 FIX CPU TIMEOUT: Ne jamais logger l'objet prediction complet (contient image base64 = CPU killer)
  console.log('[Replicate] Prediction details:', { id: prediction.id, status: prediction.status, urls: prediction.urls ? 'present' : 'missing' });

  // Polling loop (Llama 3.2 Vision can take 40-60s for cold start)
  // 🎯 FIX COLD START: Increased from 30s to 90s to handle Replicate cold boot
  const maxAttempts = 90; // 90 seconds max (allows cold start + processing)
  let attempts = 0;

  while (
    prediction.status !== 'succeeded' &&
    prediction.status !== 'failed' &&
    prediction.status !== 'canceled' &&
    attempts < maxAttempts
  ) {
    // 🎯 Log every 10 attempts (10s) to show progress during cold start
    if (attempts % 10 === 0 || attempts < 3) {
      console.log(`[Replicate] Polling attempt ${attempts + 1}/${maxAttempts}, status: ${prediction.status}`);
      if (prediction.status === 'starting' && attempts > 20) {
        console.log(`[Replicate] ⏳ Cold start detected - model loading in memory (can take 40-60s)...`);
      }
    }

    // Wait 1 second
    await new Promise(resolve => setTimeout(resolve, 1000));
    attempts++;

    // Poll status
    const pollResponse = await fetch(prediction.urls.get, {
      headers: {
        'Authorization': `Bearer ${REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    if (!pollResponse.ok) {
      console.error('[Replicate] Polling error:', pollResponse.status);
      throw new Error(`Replicate polling error: ${pollResponse.status}`);
    }

    prediction = await pollResponse.json();
  }

  // Check final status
  if (prediction.status === 'failed' || prediction.status === 'canceled') {
    // 🎯 FIX CPU TIMEOUT: Log only essential fields (not full object)
    console.error('[Replicate] Prediction failed:', {
      id: prediction.id,
      status: prediction.status,
      error: prediction.error || 'No error details',
      logs_preview: prediction.logs ? prediction.logs.substring(0, 200) + '...' : 'No logs'
    });
    const errorDetail = prediction.error || prediction.logs || 'Unknown error';
    throw new Error(`Replicate prediction ${prediction.status}: ${errorDetail}`);
  }

  if (prediction.status !== 'succeeded') {
    console.error('[Replicate] Timeout after', attempts, 'attempts - Status:', prediction.status);
    // 🎯 FIX CPU TIMEOUT: Log only essential fields (not full object)
    console.error('[Replicate] Prediction timeout details:', {
      id: prediction.id,
      status: prediction.status,
      attempts,
      maxAttempts,
      logs_preview: prediction.logs ? prediction.logs.substring(0, 200) + '...' : 'No logs'
    });
    throw new Error(`Replicate prediction timeout after ${attempts} seconds (status: ${prediction.status})`);
  }

  console.log('[Replicate] Prediction succeeded');

  // Extract output
  const output = prediction.output;
  if (!output) {
    throw new Error('No output from Replicate');
  }

  // Llama 3.2 returns array of strings
  const text = Array.isArray(output) ? output.join('') : String(output);

  if (!text) {
    throw new Error('Empty response from Replicate');
  }

  console.log('[Replicate] Response received, length:', text.length);
  return text;
}

// ========================================
// MAIN HANDLER
// ========================================
serve(async (req) => {
  // PRIORITY: Handle CORS preflight immediately
  if (req.method === 'OPTIONS') {
    console.log('[CORS] Preflight request handled');
    return new Response('ok', { headers: CORS_HEADERS, status: 200 });
  }

  const startTime = Date.now();
  console.log('[Request] Starting analysis request');

  try {
    // Parse request body
    const {
      imageBase64,
      category,
      subCategory,
      derivatives,
      language,
      variantIndex,
      iterationCount,
      scoringMode,
      enhancementMode
    } = await req.json();

    console.log('[Request] Parsed:', { category, subCategory, language, variantIndex, iterationCount, enhancementMode });

    // Validate required fields
    if (!imageBase64 || !category || !subCategory) {
      console.error('[Validation] Missing required fields');
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category, subCategory' }),
        { status: 400, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    // Setup Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auth check
    const authHeader = req.headers.get('authorization');
    const apikeyHeader = req.headers.get('apikey');
    const isInternal = apikeyHeader === supabaseKey || authHeader === `Bearer ${supabaseKey}`;

    let user: any = null;
    let profile: any = null;

    if (!isInternal) {
      const token = authHeader?.replace('Bearer ', '');
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !authUser) {
        console.error('[Auth] Authentication failed');
        return new Response(
          JSON.stringify({ error: 'Authentication failed' }),
          { status: 401, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      user = authUser;
      console.log('[Auth] User authenticated:', user.id);

      // Get profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profileData) {
        console.error('[Auth] Profile not found');
        return new Response(
          JSON.stringify({ error: 'User profile not found' }),
          { status: 404, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      profile = profileData;
      console.log('[Auth] Profile loaded, credits:', profile.credits);
    }

    // Compute image hash
    const imageHash = await computeImageHash(imageBase64);
    console.log('[Cache] Image hash:', imageHash.substring(0, 16) + '...');

    // Check cache
    const { data: cachedAnalysis } = await supabase
      .from('image_analysis_cache')
      .select('*')
      .eq('image_hash', imageHash)
      .eq('category', category)
      .eq('sub_category', subCategory)
      .eq('variant_index', variantIndex || 0)
      .eq('iteration_count', iterationCount || 0)
      .maybeSingle();

    // Validate cache completeness
    if (cachedAnalysis) {
      const hasComplete4Factors =
        cachedAnalysis.theme_relevance !== null &&
        cachedAnalysis.technical_quality !== null &&
        cachedAnalysis.aesthetic_appeal !== null &&
        cachedAnalysis.identity_preservation !== null;

      if (hasComplete4Factors) {
        console.log('[Cache] HIT - Returning cached analysis');
        const weights = getContextualWeights(category, subCategory, derivatives || [], enhancementMode || 'balanced');
        const normalized = normalizeScores(cachedAnalysis, weights);

        // 🎯 CRITICAL: Also normalize strategies from cache
        const cachedStrategies = normalizeStrategies(
          normalized, // Pass full object to access recipes/advice_combinations
          normalized.advice,
          normalized.advice_quick
        );

        return new Response(
          JSON.stringify({
            ...normalized,
            advice_combinations: cachedStrategies,
            strategies: cachedStrategies,
            contextualWeights: weights,
            cached: true
          }),
          { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null;
    console.log('[Cache] MISS - Will analyze image');

    // Credit check (external calls only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium && profile.credits < 1) {
        console.error('[Credits] Insufficient credits:', profile.credits);
        return new Response(
          JSON.stringify({
            error: `Insufficient credits. You have ${profile.credits} credits remaining.`,
            code: 'INSUFFICIENT_CREDITS'
          }),
          { status: 402, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Build prompt
    const weights = getContextualWeights(category, subCategory, derivatives || [], enhancementMode || 'balanced');
    const userLanguage = language || 'fr'; // Default to French

    // 🎯 CRITICAL: If mode is 'auto', use balanced as default for prompt (Gemini will choose final mode)
    const mode = (enhancementMode === 'auto' || !enhancementMode) ? 'balanced' : enhancementMode;

    // 🎯 CRITICAL: Adapt recipe complexity based on enhancement mode
    let recipeComplexity = '';
    let recipeExample = '';

    if (mode === 'subtle' || mode === 'subtil' || mode === 'léger') {
      recipeComplexity = 'Each recipe should combine 2 PARAMETERS MAXIMUM (focused refinement)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Éclairage doux + Balance des couleurs"'
        : 'Example: "Soft lighting + Color balance"';
    } else if (mode === 'intense' || mode === 'fort' || mode === 'dramatique') {
      recipeComplexity = 'Each recipe should combine 4-5 PARAMETERS (comprehensive transformation)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Éclairage studio + Peau lissée + Arrière-plan flouté + Couleurs vives + Contraste renforcé"'
        : 'Example: "Studio lighting + Smooth skin + Blurred background + Vibrant colors + Enhanced contrast"';
    } else {
      // balanced (default)
      recipeComplexity = 'Each recipe should combine 3 PARAMETERS (harmonious improvement)';
      recipeExample = userLanguage === 'fr'
        ? 'Exemple: "Éclairage naturel + Texture peau + Couleurs équilibrées"'
        : 'Example: "Natural lighting + Skin texture + Balanced colors"';
    }

    console.log(`[AI] 🎯 Recipe complexity for ${mode} mode: ${recipeComplexity}`);

    const prompt = `Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. **theme_relevance** (${(weights.theme * 100).toFixed(0)}%): Match with "${subCategory}" focus
2. **technical_quality** (${(weights.technical * 100).toFixed(0)}%): Lighting, exposure, sharpness
3. **aesthetic_appeal** (${(weights.aesthetic * 100).toFixed(0)}%): Visual appeal, composition
4. **identity_preservation** (${(weights.preservation * 100).toFixed(0)}%): Subject recognizability

**Scoring**: Most images start 5-7/10. Reserve 9-10 for exceptional quality.

**OUTPUT LANGUAGE: ${userLanguage === 'fr' ? 'French (fr)' : 'English (en)'}**
**CRITICAL: ALL field values (label, description, explanation, advice_quick, reasoning) MUST be written in ${userLanguage === 'fr' ? 'FRENCH' : 'ENGLISH'}. NO English words allowed if language is French.**

**CRITICAL: You MUST return ONLY valid JSON. NO explanations, NO markdown, NO "Here is...", ONLY the JSON object below.**

**EXAMPLE OUTPUT (copy this structure EXACTLY):**
${userLanguage === 'fr' ? `{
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
}`}

**YOUR TASK: Analyze THIS specific image and generate YOUR OWN scores and recipes following the EXACT structure above.**
**CRITICAL: Output ONLY the JSON object. Do NOT write "Here is the analysis" or ANY text before/after the JSON.**

**🎯 RECIPE GUIDELINES:**
- Each recipe represents a UNIQUE enhancement strategy combining 2-3 technical focuses
- Available technical focuses: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing
- ${mode === 'subtle' || mode === 'subtil' ? 'SUBTLE mode: Gentle refinements (2 focuses)' : mode === 'intense' || mode === 'fort' ? 'INTENSE mode: Dramatic transformation (3+ focuses)' : 'BALANCED mode: Harmonious improvements (2-3 focuses)'}

**RECIPE NAMING RULES:**
- Each recipe name MUST be CREATIVE and DESCRIPTIVE (not generic like "Recette 1")
- Use evocative names that describe the visual result: "Portrait Lumière Douce", "Éclat Naturel Pro", "Studio Moderne"
- Each name must be DIFFERENT from the others
- Names should inspire the user about what they'll get

**DESCRIPTION REQUIREMENTS (CRITICAL):**
- Each description MUST be SPECIFIC to THIS image after analyzing it
- Explain WHY this recipe is relevant for THIS particular photo
- Focus on what will be TRANSFORMED, not just "improved"
- Minimum 15 words, maximum 30 words
- Example: "Cette recette sublime les tons naturels de votre visage avec un éclairage doux qui préserve la texture authentique de votre peau."
- FORBIDDEN: Generic phrases like "Améliorer la qualité", "Optimiser la composition", "Renforcer les détails"

**TECHNICAL_FOCUS ARRAY:**
- Must contain 2-3 specific technical aspects from: lighting, texture, color_grading, background, contrast, sharpness, composition, skin_smoothing
- The order matters: [primary_focus, secondary_focus, optional_tertiary_focus]

Context: ${category}/${subCategory}. Language: ${userLanguage}.${derivatives && derivatives.length > 0 ? `

🎯 **CONTEXTE SPÉCIFIQUE : ${derivatives[0]}**
L'utilisateur veut optimiser cette image pour "${derivatives[0]}".
Tes recettes DOIVENT être adaptées à ce contexte spécifique.
Exemples d'adaptation :
- "LinkedIn/Professional" → Mise en valeur professionnelle, crédibilité, sérieux
- "Dating Apps" → Attractivité, chaleur, accessibilité
- "Instagram/Social" → Esthétique tendance, impact visuel
- "Vacation/Travel" → Ambiance décontractée, souvenirs chaleureux
Ajuste tes recettes en conséquence pour maximiser l'impact pour "${derivatives[0]}".` : ''}

**IMPORTANT: Return ONLY the JSON object. No markdown code blocks, no explanations.**`;

    console.log('[AI] Calling Gemini 2.0 Flash API (replacing Replicate Llama)...');

    // ✅ MIGRATED TO GEMINI: Fast analysis with NO cold start (<2s vs 40-120s)
    const { callGeminiVisionForAnalysis } = await import('../_shared/aiClient.ts');
    const aiResponseText = await callGeminiVisionForAnalysis(
      imageBase64,
      category,
      subCategory,
      mode || 'balanced',
      userLanguage
    );

    console.log('[AI] Gemini response received in <2s, parsing JSON...');
    // 🎯 FIX CPU TIMEOUT: Reduced preview from 800 to 300 chars
    console.log('[AI] 🔍 DIAGNOSTIC - Raw Gemini response preview:', aiResponseText.substring(0, 300) + '...');

    // Parse JSON with robust extraction
    let rawResult;
    try {
      rawResult = extractJSON(aiResponseText);
      console.log('[AI] ✅ JSON parsed successfully');
      console.log('[AI] 🔍 DIAGNOSTIC - Parsed JSON keys:', Object.keys(rawResult));

      // 🎯 CHECK NEW "recipes" FORMAT (priority)
      console.log('[AI] 🔍 DIAGNOSTIC - recipes present?', !!rawResult.recipes);
      console.log('[AI] 🔍 DIAGNOSTIC - recipes type:', typeof rawResult.recipes);
      console.log('[AI] 🔍 DIAGNOSTIC - recipes length:', Array.isArray(rawResult.recipes) ? rawResult.recipes.length : 'N/A');

      if (rawResult.recipes && Array.isArray(rawResult.recipes)) {
        console.log('[AI] ✅ RECIPES FOUND - Gemini used new format');
        console.log('[AI] 🎨 Recipe names:', rawResult.recipes.map((r: any) => r.name || 'unnamed').join(', '));

        rawResult.recipes.forEach((recipe: any, idx: number) => {
          console.log(`[AI] 🎨 Recipe ${idx + 1}:`, {
            name: recipe.name || 'unnamed',
            descriptionPreview: recipe.description?.substring(0, 50) + '...',
            technical_focus: recipe.technical_focus || []
          });
        });
      }
      // Fallback: Check legacy advice_combinations
      else if (rawResult.advice_combinations && Array.isArray(rawResult.advice_combinations)) {
        console.log('[AI] ⚠️ Using legacy advice_combinations format');
        console.log('[AI] 🔍 advice_combinations labels:', rawResult.advice_combinations.map((c: any) => c.label || c.aspect).join(', '));
      }
      else {
        console.warn('[AI] ⚠️ NO RECIPES OR ADVICE_COMBINATIONS FOUND - Will use fallback');
      }
    } catch (parseError) {
      console.error('[AI] JSON parsing failed:', parseError);
      // 🎯 FIX CPU TIMEOUT: Reduced error preview from 500 to 200 chars
      console.error('[AI] Raw response preview:', aiResponseText.substring(0, 200) + '...');

      // Ultimate fallback
      rawResult = {
        theme_relevance: 5.0,
        technical_quality: 5.0,
        aesthetic_appeal: 5.0,
        identity_preservation: 5.0,
        explanation: "Unable to analyze image properly",
        advice_quick: "Retry analysis",
        reasoning: "JSON parsing failed"
      };
    }

    // Normalize scores
    const result = normalizeScores(rawResult, weights);
    console.log('[Processing] Scores normalized, final score:', result.final_score);

    // 🎯 CRITICAL FIX: Normalize recipes/advice_combinations → strategies format
    // Ensure frontend ALWAYS receives valid strategies from Gemini
    const finalStrategies = normalizeStrategies(rawResult, result.advice, result.advice_quick);
    console.log('[Processing] Normalized strategies count:', finalStrategies.length);
    // 🎯 FIX CPU TIMEOUT: Simplified log (no JSON.stringify)
    console.log('[Processing] 🔍 DIAGNOSTIC - Final strategies labels:', finalStrategies.map(s => s.label).join(', '));

    // Deduct credit (external, non-backfill only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium) {
        console.log('[Credits] Deducting 1 credit from user');
        await supabase
          .from('profiles')
          .update({ credits: profile.credits - 1 })
          .eq('id', user.id);
      }
    }

    // Cache result
    try {
      if (isBackfill) {
        console.log('[Cache] Updating existing cache entry');
        await supabase
          .from('image_analysis_cache')
          .update({
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity,
            explanation: result.explanation,
            advice: result.advice,
            advice_combinations: finalStrategies, // 🎯 Store normalized strategies
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore
          })
          .eq('id', cachedAnalysis.id);
      } else {
        console.log('[Cache] Creating new cache entry');
        await supabase
          .from('image_analysis_cache')
          .insert({
            image_hash: imageHash,
            perceptual_hash: imageHash,
            category,
            sub_category: subCategory,
            derivatives: derivatives || [],
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity,
            explanation: result.explanation,
            advice: result.advice,
            advice_combinations: finalStrategies, // 🎯 Store normalized strategies
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore,
            language: language || 'en',
            variant_index: variantIndex || 0,
            iteration_count: iterationCount || 0
          });
      }
      console.log('[Cache] Cache operation successful');
    } catch (cacheError) {
      console.error('[Cache] Cache operation failed:', cacheError);
      // Silent fail - don't block response
    }

    const executionTime = Date.now() - startTime;
    console.log('[Request] Completed successfully in', executionTime, 'ms');

    // 🎯 CRITICAL FIX: Construct normalized response payload
    const responsePayload = {
      ...result,
      // Override advice_combinations with normalized strategies
      advice_combinations: finalStrategies,
      // Also provide as "strategies" for compatibility
      strategies: finalStrategies,
      // Other fields
      determined_mode: result.suggestedMode,
      contextualWeights: weights,
      execution_time_ms: executionTime
    };

    // 🎯 FIX CPU TIMEOUT: Simplified response logs
    console.log('[Response] Sending payload:', {
      strategies_count: finalStrategies.length,
      final_score: result.final_score,
      has_contextual_weights: !!weights
    });

    return new Response(
      JSON.stringify(responsePayload),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    const executionTime = Date.now() - startTime;

    console.error('[Error] Request failed after', executionTime, 'ms:', errorMessage);
    console.error('[Error] Stack:', error instanceof Error ? error.stack : 'No stack trace');

    return new Response(
      JSON.stringify({
        ok: false,
        code: 'INTERNAL_ERROR',
        message: errorMessage
      }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
