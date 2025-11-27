import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ========================================
// CORS HEADERS (INLINE - NO EXTERNAL DEPS)
// ========================================
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400'
};

// ========================================
// ULTRA-LIGHTWEIGHT IMAGE HASH (SHA-256)
// ========================================
async function computeImageHash(base64Image: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(base64Image);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ========================================
// MINIMAL WEIGHTS (INLINE - NO EXTERNAL MATRIX)
// ========================================
interface Weights {
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
}

function getSimpleWeights(category: string, subCategory: string): Weights {
  // Ultra-simple fallback weights for speed
  return {
    theme: 0.25,
    technical: 0.25,
    aesthetic: 0.25,
    preservation: 0.25
  };
}

// ========================================
// NORMALIZE & CALCULATE FINAL SCORE
// ========================================
function normalizeScores(rawResult: any, weights: Weights): any {
  const clamp = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0;
    const clamped = Math.max(0, Math.min(10, num));
    return Math.round(clamped * 2) / 2; // Round to 0.5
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
// DIRECT GEMINI 1.5 FLASH API CALL
// ========================================
async function callGeminiFlash(prompt: string, imageBase64: string): Promise<string> {
  const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
  if (!GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY not configured');
  }

  const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GOOGLE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: "image/jpeg", data: cleanBase64 } }
          ]
        }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 2048
        }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('No text response from Gemini');
  }

  return text;
}

// ========================================
// MAIN HANDLER
// ========================================
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS_HEADERS });
  }

  const startTime = Date.now();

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
      scoringMode
    } = await req.json();

    // Validate required fields
    if (!imageBase64 || !category || !subCategory) {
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
        return new Response(
          JSON.stringify({ error: 'Authentication failed' }),
          { status: 401, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      user = authUser;

      // Get profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profileData) {
        return new Response(
          JSON.stringify({ error: 'User profile not found' }),
          { status: 404, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      profile = profileData;
    }

    // Compute image hash
    const imageHash = await computeImageHash(imageBase64);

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
        const weights = getSimpleWeights(category, subCategory);
        const normalized = normalizeScores(cachedAnalysis, weights);
        return new Response(
          JSON.stringify({ ...normalized, cached: true }),
          { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null;

    // Credit check (external calls only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium && profile.credits < 1) {
        return new Response(
          JSON.stringify({
            error: `Insufficient credits. You have ${profile.credits} credits remaining.`,
            code: 'INSUFFICIENT_CREDITS'
          }),
          { status: 402, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Build ultra-minimal prompt
    const weights = getSimpleWeights(category, subCategory);
    const prompt = `Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. **theme_relevance** (${(weights.theme * 100).toFixed(0)}%): Match with "${subCategory}" focus
2. **technical_quality** (${(weights.technical * 100).toFixed(0)}%): Lighting, exposure, sharpness
3. **aesthetic_appeal** (${(weights.aesthetic * 100).toFixed(0)}%): Visual appeal, composition
4. **identity_preservation** (${(weights.preservation * 100).toFixed(0)}%): Subject recognizability

**Scoring**: Most images start 5-7/10. Reserve 9-10 for exceptional quality.

**Required JSON response**:
{
  "theme_relevance": <0-10>,
  "technical_quality": <0-10>,
  "aesthetic_appeal": <0-10>,
  "identity_preservation": <0-10>,
  "perceptual_similarity": <0-1>,
  "explanation": "<brief, 2-3 sentences>",
  "advice_quick": "1. <tip>\\n2. <tip>\\n3. <tip>",
  "advice_combinations": [
    {"aspect": "<name>", "label": "<label>", "description": "<desc>", "priorityWeight": <0-1>, "estimatedImpact": "low|medium|high", "intensity": "balanced", "parameters": {}}
  ],
  "suggestedMode": "subtle|balanced|intense",
  "confidence": <0-1>,
  "reasoning": "<20-30 words>",
  "visualQualityScore": <0-10>
}

Context: ${category}/${subCategory}. Language: ${language || 'en'}.`;

    // Call Gemini Flash directly
    const aiResponseText = await callGeminiFlash(prompt, imageBase64);

    // Parse JSON response
    let rawResult;
    try {
      const sanitized = aiResponseText
        .replace(/```json\s*/g, '')
        .replace(/```\s*/g, '')
        .trim();
      rawResult = JSON.parse(sanitized);
    } catch {
      // Fallback: extract JSON from response
      const jsonMatch = aiResponseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const sanitized = jsonMatch[0]
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();
        rawResult = JSON.parse(sanitized);
      } else {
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
    }

    // Normalize scores
    const result = normalizeScores(rawResult, weights);

    // Deduct credit (external, non-backfill only)
    if (!isInternal && !isBackfill && user && profile) {
      const { data: isAdminData } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isAdmin && isFreemium) {
        await supabase
          .from('profiles')
          .update({ credits: profile.credits - 1 })
          .eq('id', user.id);
      }
    }

    // Cache result
    try {
      if (isBackfill) {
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
            advice_combinations: result.advice_combinations,
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore
          })
          .eq('id', cachedAnalysis.id);
      } else {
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
            advice_combinations: result.advice_combinations,
            suggested_mode: result.suggestedMode,
            confidence: result.confidence,
            reasoning: result.reasoning,
            visual_quality_score: result.visualQualityScore,
            language: language || 'en',
            variant_index: variantIndex || 0,
            iteration_count: iterationCount || 0
          });
      }
    } catch {
      // Silent fail - don't block response
    }

    const executionTime = Date.now() - startTime;

    return new Response(
      JSON.stringify({
        ...result,
        determined_mode: result.suggestedMode,
        contextualWeights: weights,
        execution_time_ms: executionTime
      }),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';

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
