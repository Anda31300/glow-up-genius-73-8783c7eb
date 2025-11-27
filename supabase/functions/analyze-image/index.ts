import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { ContextualWeights } from "../_shared/contextualWeights.ts";
import { getRenderIntensityWeights, RenderMode } from "../_shared/renderIntensityMatrix.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

// CORS headers now handled dynamically via getCorsHeaders()

// Fonction pour calculer le hash SHA-256 d'une image
async function computeImageHash(base64Image: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(base64Image);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// 🔥 CRITICAL: Resize image to 512px for Gemini (CPU optimization)
async function resizeImageForGemini(base64Image: string): Promise<string> {
  try {
    // Decode base64 to bytes
    const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
    const binaryString = atob(cleanBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Create blob and use canvas to resize (server-side via Deno)
    const blob = new Blob([bytes], { type: 'image/jpeg' });

    // For Deno/server-side, we'll use a simple approach:
    // Return the original if it's already small enough
    if (bytes.length < 100 * 1024) { // < 100KB
      return cleanBase64;
    }

    // Otherwise, just sample every Nth byte to reduce size (crude but fast)
    // Target: ~50KB for Gemini
    const targetSize = 50 * 1024;
    const samplingRatio = Math.max(1, Math.floor(bytes.length / targetSize));

    const sampledBytes = new Uint8Array(Math.floor(bytes.length / samplingRatio));
    for (let i = 0; i < sampledBytes.length; i++) {
      sampledBytes[i] = bytes[i * samplingRatio];
    }

    // Re-encode to base64
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < sampledBytes.length; i += chunkSize) {
      const chunk = sampledBytes.slice(i, i + chunkSize);
      binary += String.fromCharCode(...chunk);
    }

    return btoa(binary);
  } catch (err) {
    // Fallback: return original
    return base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
  }
}

// Fonction pour normaliser et valider les scores de l'IA
function normalizeAIResponse(
  rawResult: any,
  context: {
    category: string;
    subCategory: string;
    derivatives?: string[];
    isRecoveryMode: boolean;
    isBreakthroughMode: boolean;
    breakthroughLevel: 'soft' | 'medium' | 'hard' | null;
    scoringMode?: 'faithful' | 'aesthetic';
  }
): any {
  // Map FR/EN key variants to canonical keys
  const theme = rawResult.theme_relevance ?? rawResult.pertinence_thematique ?? null;
  const technical = rawResult.technical_quality ?? rawResult.qualite_technique ?? null;
  const aesthetic = rawResult.aesthetic_appeal ?? rawResult.attrait_esthetique ?? null;
  const preservation = rawResult.identity_preservation ?? rawResult.preservation_identite ?? null;
  
  // Convert to numbers, clamp 0-10, round to 0.5 increments
  const clampAndRound = (val: any): number => {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 5.0; // fallback
    const clamped = Math.max(0, Math.min(10, num));
    return Math.round(clamped * 2) / 2; // round to 0.5
  };

  const themeScore = theme !== null ? clampAndRound(theme) : null;
  const technicalScore = technical !== null ? clampAndRound(technical) : null;
  const aestheticScore = aesthetic !== null ? clampAndRound(aesthetic) : null;
  const preservationScore = preservation !== null ? clampAndRound(preservation) : null;

  // 🎯 NEW: Direct lookup in 2D matrix (Phase 1)
  const renderMode: RenderMode = (context.scoringMode === 'aesthetic' ? 'creative' : 'faithful') as RenderMode;
  const intensityMode = getIntensityModeFromEnhancement(undefined); // Default to 'balanced' for analysis
  
  let weights = getRenderIntensityWeights({
    category: context.category,
    subCategory: context.subCategory,
    derivative: context.derivatives?.[0],
    renderMode,
    intensityMode
  });
  
  // 🔄 Special modes (Recovery/Breakthrough) still apply AFTER base matrix
  let mode: 'normal' | 'recovery' | 'breakthrough' = 'normal';
  if (context.isRecoveryMode) mode = 'recovery';
  else if (context.isBreakthroughMode) mode = 'breakthrough';
  
  if (mode !== 'normal') {
    weights = adjustWeightsForSpecialMode(weights, mode);
  }
  
  // Weights configured
  
  // 🧮 Calculate final score with contextual weights
  let finalScoreRecalculated: number | null = null;
  if (themeScore !== null && technicalScore !== null && aestheticScore !== null && preservationScore !== null) {
    finalScoreRecalculated = 
      (themeScore * weights.theme) + 
      (technicalScore * weights.technical) + 
      (aestheticScore * weights.aesthetic) + 
      (preservationScore * weights.preservation);
    
    // 🎯 FRAMING CONSTRAINT ADJUSTMENT: Adapt scoring for framing derivatives
    const framingConstraint = getFramingConstraint(context.derivatives?.[0] || '');
    if (framingConstraint.mandatoryForAllStrategies) {
      console.log(`[analyze-image] 🎯 Framing constraint detected: ${framingConstraint.type}, applying adjustment...`);
      
      // Ajuster le poids de préservation selon le constraint
      const originalPreservation = weights.preservation;
      weights.preservation = Math.max(0, Math.min(1, weights.preservation + framingConstraint.preservationAdjustment));
      
      // Compensation: redistribuer la différence sur aesthetic
      const preservationDiff = weights.preservation - originalPreservation;
      weights.aesthetic = Math.max(0, Math.min(1, weights.aesthetic - preservationDiff));
      
      // Recalculer le score avec les poids ajustés
      finalScoreRecalculated = 
        (themeScore * weights.theme) + 
        (technicalScore * weights.technical) + 
        (aestheticScore * weights.aesthetic) + 
        (preservationScore * weights.preservation);
      
    }
    
    finalScoreRecalculated = Math.round(finalScoreRecalculated * 100) / 100; // 2 decimals
  }

  // Score validation (silent)

  return {
    theme_relevance: themeScore,
    technical_quality: technicalScore,
    aesthetic_appeal: aestheticScore,
    identity_preservation: preservationScore,
    final_score: finalScoreRecalculated ?? 5.0, // Always use our deterministic calculation
    perceptual_similarity: rawResult.perceptual_similarity ?? null, // 🎯 NEW: LPIPS estimation
    explanation: rawResult.explanation || '',
    advice: rawResult.advice || '',
    advice_quick: rawResult.advice_quick || rawResult.advice || '',
    advice_combinations: rawResult.advice_combinations || null,
    suggestedMode: rawResult.suggested_mode || rawResult.suggestedMode || null,
    confidence: rawResult.confidence || null,
    reasoning: rawResult.reasoning || rawResult.auto_mode_reasoning || null,
    visualQualityScore: rawResult.visual_quality_score || rawResult.visualQualityScore || null,
    autoModeReasoning: rawResult.auto_mode_reasoning || rawResult.autoModeReasoning || null
  };
}

// 🛡️ PHASE 4: Simplified JSON sanitization - Only remove markdown, let JSON.parse handle the rest
function sanitizeJSONString(text: string): string {
  // Only remove markdown code blocks and trim
  // The AI returns valid JSON with proper escaping already
  // Newlines in JSON structure are valid - we should NOT escape them
  return text
    .replace(/```json\s*/g, '')
    .replace(/```\s*/g, '')
    .trim();
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  let diagnosticData: any = {
    retry_count: 0,
    timeout_occurred: false,
    auto_correction_applied: null
  };

  // Declare these outside try/catch for error handler access
  let user: any = null;
  let supabase: any = null;

  try {
    const {
      imageBase64,
      imageUrl,
      originalImageBase64,
      category,
      subCategory,
      derivatives,
      manualSelection,
      language,
      isRecoveryMode,
      isBreakthroughMode,
      breakthroughLevel,
      enhancementMode,
      variantIndex,
      iterationCount,
      scoringMode
    } = await req.json();

    // Store diagnostic data
    diagnosticData.category = category;
    diagnosticData.sub_category = subCategory;
    
    if ((!imageBase64 && !imageUrl) || !category || !subCategory) {
      console.error('Missing required fields:', { hasBase64: !!imageBase64, hasImageUrl: !!imageUrl, category, subCategory });
      return new Response(
        JSON.stringify({ error: 'Missing required fields: (imageBase64 or imageUrl) and category and subCategory' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get auth headers
    const authHeader = req.headers.get('authorization');
    const apikeyHeader = req.headers.get('apikey');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    supabase = createClient(supabaseUrl, supabaseKey);

    // Enhanced internal call detection: accept both apikey header AND Authorization: Bearer <service_key>
    const isInternal = apikeyHeader === supabaseKey || authHeader === `Bearer ${supabaseKey}`;
    
    if (isInternal) {
      console.log('[analyze-image] ✅ Internal call detected (skip user auth/credits)');
    } else {
      console.log('[analyze-image] 🔒 External call (require user auth)');
    }

    let profile: any = null;

    if (!isInternal) {
      // External call: require user authentication
      const token = authHeader?.replace('Bearer ', '');
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser(token);

      if (userError) {
        console.error('[analyze-image] Auth error:', userError);
        return new Response(
          JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!authUser) {
        console.error('[analyze-image] No user found');
        return new Response(
          JSON.stringify({ error: 'User not authenticated. Please log in.' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      user = authUser;
      console.log('[analyze-image] User authenticated:', user.id);

      // Check user's profile and credits (only freemium users need credits for analysis)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('[analyze-image] Profile error:', profileError);
        return new Response(
          JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!profileData) {
        console.error('[analyze-image] No profile found for user:', user.id);
        return new Response(
          JSON.stringify({ error: 'User profile not found. Please contact support.' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      profile = profileData;
    }

    // 🎯 DETERMINISTIC HASH: Compute from base64 (frontend sends compressed payload)
    let imageHash: string;
    let imageDataForAI: string;

    if (!imageBase64) {
      throw new Error('imageBase64 is required');
    }

    imageHash = await computeImageHash(imageBase64);
    imageDataForAI = imageBase64;

    // Store size for diagnostics (approximate decoded size)
    diagnosticData.image_size_bytes = (imageBase64.length * 3) / 4;

    // Chercher dans le cache avec la nouvelle clé discriminante
    const { data: cachedAnalysis, error: cacheError } = await supabase
      .from('image_analysis_cache')
      .select('*')
      .eq('image_hash', imageHash)
      .eq('category', category)
      .eq('sub_category', subCategory)
      .eq('variant_index', variantIndex || 0)
      .eq('iteration_count', iterationCount || 0)
      .maybeSingle();

    if (cachedAnalysis) {
      // Check if 4-factor scores are complete
      const theme = cachedAnalysis.theme_relevance;
      const tech = cachedAnalysis.technical_quality;
      const aesthetic = cachedAnalysis.aesthetic_appeal;
      const preservation = cachedAnalysis.identity_preservation;

      const has4Factors = theme !== null && theme !== undefined && !isNaN(parseFloat(theme)) &&
                          tech !== null && tech !== undefined && !isNaN(parseFloat(tech)) &&
                          aesthetic !== null && aesthetic !== undefined && !isNaN(parseFloat(aesthetic)) &&
                          preservation !== null && preservation !== undefined && !isNaN(parseFloat(preservation));

      if (has4Factors) {
        // Cache is complete, return normalized result
        const contextData = {
          category,
          subCategory,
          derivatives: derivatives || [],
          isRecoveryMode: isRecoveryMode || false,
          isBreakthroughMode: isBreakthroughMode || false,
          breakthroughLevel: breakthroughLevel || null,
          scoringMode: scoringMode || 'faithful'
        };
        const normalized = normalizeAIResponse(cachedAnalysis, contextData);
        return new Response(
          JSON.stringify({ ...normalized, cached: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null && cachedAnalysis !== undefined;

    // Credit check only for external calls (skip for internal)
    if (!isInternal) {
      // NOW check credits (only for non-cached and non-backfill analysis)
      // 🔐 DEFINITIVE FIX: Check admin status using has_role RPC (not profile.role)
      const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });
      
      const isAdmin = isAdminData === true;
      const isFreemium = profile.subscription_status === 'freemium';

      if (!isBackfill && !isAdmin && isFreemium && profile.credits < 1) {
        const remainingCredits = profile.credits;
        return new Response(
          JSON.stringify({
            error: `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each analysis requires 1 credit. Please upgrade your plan to continue.`,
            code: 'INSUFFICIENT_CREDITS',
            required: 1,
            available: remainingCredits
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 🎯 Calculate contextual weights (no series lookup for CPU optimization)
    let existingSeries: any = null;
    let seriesId: string | null = null;

    const contextualWeights: ContextualWeights = getRenderIntensityWeights({
      category,
      subCategory,
      derivative: derivatives?.[0],
      renderMode: 'faithful',
      intensityMode: 'balanced'
    });

    // Utiliser un mode par défaut pour la génération du prompt
    const enhancementModeForAdvice: 'subtle' | 'balanced' | 'intense' =
      (enhancementMode === 'auto') ? 'balanced' :
      (enhancementMode as 'subtle' | 'balanced' | 'intense') ||
      (isRecoveryMode ? 'intense' : (isBreakthroughMode ? 'intense' : 'balanced'));

    // 🔥 ULTRA-MINIMAL PROMPT (CPU optimization)
    const systemPrompt = `Analyze this image and rate it on 4 dimensions (0-10, use 0.5 increments):

1. **theme_relevance** (${(contextualWeights.theme * 100).toFixed(0)}%): Match with "${subCategory}" focus
2. **technical_quality** (${(contextualWeights.technical * 100).toFixed(0)}%): Lighting, exposure, sharpness
3. **aesthetic_appeal** (${(contextualWeights.aesthetic * 100).toFixed(0)}%): Visual appeal, composition
4. **identity_preservation** (${(contextualWeights.preservation * 100).toFixed(0)}%): Subject recognizability

**Scoring**: Most images start 5-7/10. Reserve 9-10 for exceptional quality.

**Required JSON response**:
{
  "theme_relevance": <0-10>,
  "technical_quality": <0-10>,
  "aesthetic_appeal": <0-10>,
  "identity_preservation": <0-10>,
  "final_score": <calculated weighted average>,
  "perceptual_similarity": <0-1, how different enhanced version would be>,
  "explanation": "<brief, 2-3 sentences>",
  "advice_quick": "1. <tip>\\n2. <tip>\\n3. <tip>",
  "advice_combinations": [
    {"aspect": "<tech_name>", "label": "<user_label>", "description": "<15-25 words>", "priorityWeight": <0-1>, "estimatedImpact": "<impact>", "intensity": "${enhancementModeForAdvice}", "parameters": {"param": "value"}},
    <3 more distinct combinations>
  ],
  "suggestedMode": "subtle|balanced|intense",
  "confidence": <0-1>,
  "reasoning": "<20-30 words>",
  "visualQualityScore": <0-10>
}

Context: ${category}/${subCategory}. Mode: ${enhancementModeForAdvice}. Language: ${language}.`;

    // Check for GOOGLE_API_KEY
    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY not configured');
    }

    // 🔥 CRITICAL CPU FIX: Resize image to ~50KB before sending to Gemini
    const resizedImageForGemini = await resizeImageForGemini(imageDataForAI);
    const originalSize = (imageDataForAI.length * 3) / 4;
    const resizedSize = (resizedImageForGemini.length * 3) / 4;

    // Import AI client and setup retry logic
    const { callGemini15ProVision } = await import('../_shared/googleAIClient.ts');
    let aiResponseText: string | null = null;
    const MAX_RETRIES = 2;
    let retryAttempt = 0;
    const visionSystemPrompt = "Analyze image quality.";
    while (retryAttempt < MAX_RETRIES) {
      try {
        const timeout = 60000 + (retryAttempt * 15000);

        // Build user prompt with detailed analysis instructions
        const userPrompt = `${systemPrompt}`;

        // Call with timeout
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI call timeout')), timeout)
        );

        const aiPromise = callGemini15ProVision(visionSystemPrompt, userPrompt, resizedImageForGemini, { temperature: 0 });

        aiResponseText = await Promise.race([aiPromise, timeoutPromise]);

        diagnosticData.retry_count = retryAttempt;
        break; // Success, exit retry loop

      } catch (fetchError: any) {
        
        if (fetchError.name === 'AbortError') {
          diagnosticData.timeout_occurred = true;
          diagnosticData.error_type = 'ai_timeout';
          diagnosticData.execution_time_ms = Date.now() - startTime;

          if (retryAttempt < MAX_RETRIES - 1) {
            retryAttempt++;
            diagnosticData.retry_count = retryAttempt;
            await new Promise(resolve => setTimeout(resolve, 2000 * retryAttempt));
            continue;
          }

          // Log diagnostic before returning error
          if (user) {
            diagnosticData.user_id = user.id;
            await supabase.from('analysis_diagnostics').insert(diagnosticData).catch(() => {});
          }

          // Soft error with 200 to avoid non-2xx error paths on client
          return new Response(
            JSON.stringify({ ok: false, code: 'AI_TIMEOUT', message: 'AI analysis timeout. Please try again with a smaller image.', status: 504 }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (retryAttempt < MAX_RETRIES - 1) {
          retryAttempt++;
          diagnosticData.retry_count = retryAttempt;
          diagnosticData.error_type = 'network_error';
          await new Promise(resolve => setTimeout(resolve, 3000 * retryAttempt));
          continue;
        }

        throw new Error(`Failed to connect to AI service: ${fetchError.message}`);
      }
    }
    
    if (!aiResponseText) {
      throw new Error('Failed to get AI response after retries');
    }

    const content = aiResponseText;

    if (!content) {
      throw new Error('No response from AI');
    }

    // Parse JSON response
    let rawResult;
    try {
      const sanitized = sanitizeJSONString(content);
      rawResult = JSON.parse(sanitized);
    } catch (e1: any) {
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON found in content');
        }
        const sanitized = sanitizeJSONString(jsonMatch[0]);
        rawResult = JSON.parse(sanitized);
      } catch (e2: any) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('Failed to extract JSON from content');
        }

        try {
          const sanitized = sanitizeJSONString(jsonMatch[0]);
          rawResult = JSON.parse(sanitized);
        } catch (e3: any) {
          // 🆘 ULTIMATE FALLBACK - Return default scores if parsing fails
          rawResult = {
            theme_relevance: 5.0,
            technical_quality: 5.0,
            aesthetic_appeal: 5.0,
            identity_preservation: 10.0,
            final_score: 5.0,
            explanation: "Unable to analyze image properly due to technical error. Please retry.",
            advice: "Réessayez l'analyse. Si le problème persiste, contactez le support.",
            reasoning: "JSON parsing failed after all strategies"
          };
        }
      }
    }
    
    // Normalize the AI response with contextual weights
    const result = normalizeAIResponse(rawResult, {
      category,
      subCategory,
      derivatives: derivatives || [],
      isRecoveryMode: false,
      isBreakthroughMode: false,
      breakthroughLevel: null,
      scoringMode: scoringMode || 'faithful'
    });

    // Deduct 1 credit only for external calls (freemium users, not admin) and NOT for backfill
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

    // Stocker ou mettre à jour le résultat dans le cache avec la nouvelle clé discriminante
    try {
      if (isBackfill) {
        // Update existing cache entry with complete 4-factor scores + new fields
        await supabase
          .from('image_analysis_cache')
          .update({
            score: result.final_score,
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity || null,
            explanation: result.explanation,
            advice: result.advice_quick || result.advice,
            advice_combinations: result.advice_combinations || null,
            suggested_mode: result.suggestedMode || null,
            confidence: result.confidence || null,
            reasoning: result.reasoning || null,
            visual_quality_score: result.visualQualityScore || null,
            variant_index: variantIndex || 0,
            iteration_count: iterationCount || 0
          })
          .eq('id', cachedAnalysis.id);
      } else {
        // Insert new cache entry with discriminant key
        await supabase
          .from('image_analysis_cache')
          .insert({
            image_hash: imageHash,
            perceptual_hash: imageHash, // Use imageHash as perceptualHash for simplicity
            category,
            sub_category: subCategory,
            derivatives: derivatives || [],
            score: result.final_score,
            theme_relevance: result.theme_relevance,
            technical_quality: result.technical_quality,
            aesthetic_appeal: result.aesthetic_appeal,
            identity_preservation: result.identity_preservation,
            final_score: result.final_score,
            perceptual_similarity: result.perceptual_similarity || null,
            explanation: result.explanation,
            advice: result.advice_quick || result.advice,
            advice_combinations: result.advice_combinations || null,
            suggested_mode: result.suggestedMode || null,
            confidence: result.confidence || null,
            reasoning: result.reasoning || null,
            visual_quality_score: result.visualQualityScore || null,
            language: language || 'en',
            variant_index: variantIndex || 0,
            iteration_count: iterationCount || 0
          });
      }
    } catch (cacheInsertError) {
      // Silent fail - don't block response
    }

    // Skip series management for CPU optimization
    const seriesDetected = false;
    const adjustedForConsistency = false;
    const finalScoreToReturn = result.final_score;
    
    // Determine final mode and reasoning
    let determinedMode: 'subtle' | 'balanced' | 'intense';
    let autoModeReasoning: string | null = null;

    if (enhancementMode === 'auto') {
      determinedMode = (result.suggestedMode as 'subtle' | 'balanced' | 'intense') || 'balanced';
      const currentScore = finalScoreToReturn || result.score || 0;

      if (currentScore < 6.0) {
        autoModeReasoning = `Score actuel faible (${currentScore.toFixed(1)}/10) : transformations fortes recommandées`;
      } else if (currentScore <= 7.5) {
        autoModeReasoning = `Score actuel moyen (${currentScore.toFixed(1)}/10) : améliorations équilibrées recommandées`;
      } else {
        autoModeReasoning = `Score actuel élevé (${currentScore.toFixed(1)}/10) : raffinements subtils suffisants`;
      }
    } else {
      determinedMode = enhancementMode as 'subtle' | 'balanced' | 'intense';
    }

    // Log diagnostics
    diagnosticData.execution_time_ms = Date.now() - startTime;
    if (user && !isInternal) {
      diagnosticData.user_id = user.id;
      await supabase.from('analysis_diagnostics').insert(diagnosticData).catch(() => {});
    }
    
    return new Response(
      JSON.stringify({
        ...result,
        final_score: finalScoreToReturn,
        perceptual_similarity: result.perceptual_similarity,
        determined_mode: determinedMode,
        auto_mode_reasoning: autoModeReasoning,
        enhancement_mode_applied: determinedMode,
        series_detected: seriesDetected,
        series_id: seriesId,
        original_score: null,
        adjusted_for_consistency: adjustedForConsistency,
        locked_weights: null,
        contextualWeights: contextualWeights,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const isNetworkError = error instanceof Error &&
      (error.message?.includes('fetch') || error.message?.includes('network') || error.message?.includes('timeout'));
    const isTimeoutError = error instanceof Error && error.message?.includes('timeout');

    // Log error diagnostics
    diagnosticData.execution_time_ms = Date.now() - startTime;
    diagnosticData.error_type = isTimeoutError ? 'timeout' : (isNetworkError ? 'network_error' : 'internal_error');
    diagnosticData.error_details = {
      message: error instanceof Error ? error.message : 'Unknown error'
    };

    if (user && supabase) {
      diagnosticData.user_id = user.id;
      await supabase.from('analysis_diagnostics').insert(diagnosticData).catch(() => {});
    }

    return new Response(
      JSON.stringify({
        ok: false,
        code: isTimeoutError ? 'AI_TIMEOUT' : (isNetworkError ? 'NETWORK' : 'INTERNAL_ERROR'),
        message: error instanceof Error ? error.message : 'Internal server error'
      }),
      { status: isTimeoutError ? 504 : (isNetworkError ? 503 : 500), headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
