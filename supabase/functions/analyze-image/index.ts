import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { formatWeights, ContextualWeights, adjustWeightsForSpecialMode } from "../_shared/contextualWeights.ts";
import { getRenderIntensityWeights, getIntensityModeFromEnhancement, RenderMode } from "../_shared/renderIntensityMatrix.ts";
import { computePerceptualHash, areSimilar } from "../_shared/perceptualHash.ts";
import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";
import { validateCategory, validateSubCategory, validateDerivatives, validateLanguage } from "../_shared/inputValidation.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { optimizeImageForAI, validateImageData } from "../_shared/imageOptimizer.ts";

// CORS headers now handled dynamically via getCorsHeaders()

// Fonction pour calculer le hash SHA-256 d'une image
async function computeImageHash(base64Image: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(base64Image);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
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
  
  // 📊 Log contextual weights
  console.log(`[analyze-image] 🎯 Contextual Weights (${context.category}/${context.subCategory}):`, formatWeights(weights));
  console.log(`[analyze-image] 🎨 Render Mode: ${renderMode.toUpperCase()}`);
  if (mode !== 'normal') {
    console.log(`[analyze-image] 🔄 Mode ${mode.toUpperCase()} applied`);
  }
  
  // Additional breakthrough level adjustments if needed
  if (context.isBreakthroughMode && context.breakthroughLevel) {
    console.log(`[analyze-image] 🚀 Breakthrough Level: ${context.breakthroughLevel.toUpperCase()}`);
  }
  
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
      
      console.log(`[analyze-image] 🎯 Adjusted weights for framing: P:${(weights.preservation*100).toFixed(0)}% (${preservationDiff > 0 ? '+' : ''}${(preservationDiff*100).toFixed(0)}%) A:${(weights.aesthetic*100).toFixed(0)}%`);
    }
    
    finalScoreRecalculated = Math.round(finalScoreRecalculated * 100) / 100; // 2 decimals
  }

  // Log AI's score vs our recalculated score for auditing
  const aiFinalScore = parseFloat(rawResult.final_score ?? rawResult.score);
  if (Number.isFinite(aiFinalScore) && finalScoreRecalculated !== null) {
    const diff = Math.abs(aiFinalScore - finalScoreRecalculated);
    if (diff > 0.15) { // Tolerance threshold
      const modeLabel = context.isBreakthroughMode && context.breakthroughLevel 
        ? `🚀 Breakthrough ${context.breakthroughLevel}` 
        : (context.isRecoveryMode ? '🔥 Recovery' : '⚪ Normal');
      console.log(`[analyze-image] ⚠️ AI_FINAL_INCONSISTENT: AI gave ${aiFinalScore} but formula gives ${finalScoreRecalculated} (diff: ${diff.toFixed(2)})`);
      console.log(`[analyze-image] Sub-scores: theme=${themeScore}, tech=${technicalScore}, aes=${aestheticScore}, pres=${preservationScore}`);
      console.log(`[analyze-image] Weights (${modeLabel}): theme=${weights.theme}, tech=${weights.technical}, aes=${weights.aesthetic}, pres=${weights.preservation}`);
    }
  }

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
  console.log('[analyze-image] ⚡ Function called at', new Date().toISOString());
  console.log('[analyze-image] 🔐 Auth header present:', !!req.headers.get('authorization'));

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
    console.log('=== Analyze Image Request Started ===');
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
    console.log('Request data:', { 
      category, 
      subCategory, 
      derivatives, 
      language,
      hasBase64: !!imageBase64,
      hasImageUrl: !!imageUrl,
      hasOriginal: !!originalImageBase64, 
      isRecoveryMode, 
      isBreakthroughMode,
      breakthroughLevel 
    });
    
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

    // 🎯 DETERMINISTIC HASH: Compute from file bytes if URL provided
    let imageHash: string;
    let imageDataForAI: string;
    let perceptualHash: string;

    if (imageUrl) {
      console.log('[analyze-image] 🌐 Downloading image from Supabase Storage:', imageUrl);

      // Extract bucket and path from Supabase URL
      // Format: https://{project}.supabase.co/storage/v1/object/public/{bucket}/{path}
      let imageBytes: Uint8Array;

      try {
        // Try to parse Supabase Storage URL
        const urlMatch = imageUrl.match(/\/storage\/v1\/object\/(?:public|authenticated)\/([^\/]+)\/(.+)/);

        if (urlMatch) {
          const bucket = urlMatch[1];
          const filePath = urlMatch[2];
          console.log('[analyze-image] 📁 Detected Supabase Storage - Bucket:', bucket, 'Path:', filePath);

          // Download from Supabase Storage using authenticated client
          const { data: downloadData, error: downloadError } = await supabase.storage
            .from(bucket)
            .download(filePath);

          if (downloadError) {
            console.error('[analyze-image] ❌ Supabase Storage download error:', downloadError);
            throw new Error(`Failed to download from Storage: ${downloadError.message}`);
          }

          // Convert Blob to Uint8Array
          const arrayBuffer = await downloadData.arrayBuffer();
          imageBytes = new Uint8Array(arrayBuffer);
          console.log('[analyze-image] ✅ Downloaded from Supabase Storage:', imageBytes.length, 'bytes');
        } else {
          // Fallback to regular fetch for non-Supabase URLs
          console.log('[analyze-image] 🔄 Not a Supabase Storage URL, using fetch()');
          const imageResponse = await fetch(imageUrl);
          if (!imageResponse.ok) {
            throw new Error(`Failed to download image: ${imageResponse.statusText}`);
          }
          imageBytes = new Uint8Array(await imageResponse.arrayBuffer());
          console.log('[analyze-image] 📦 Downloaded bytes:', imageBytes.length);
        }
      } catch (error: any) {
        console.error('[analyze-image] ❌ Download failed:', error.message);
        throw new Error(`Image download failed: ${error.message}`);
      }

      // Store size for diagnostics
      diagnosticData.image_size_bytes = imageBytes.length;

      // Calculate hash from actual file bytes (deterministic!)
      const hashBuffer = await crypto.subtle.digest('SHA-256', imageBytes);
      imageHash = Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      // Convert to base64 for AI (using chunks to avoid stack overflow)
      const chunkSize = 8192;
      let binaryString = '';
      for (let i = 0; i < imageBytes.length; i += chunkSize) {
        const chunk = imageBytes.slice(i, i + chunkSize);
        binaryString += String.fromCharCode(...chunk);
      }
      imageDataForAI = btoa(binaryString);
      console.log('[analyze-image] 🔐 Hash from file bytes (deterministic):', imageHash.substring(0, 16) + '...');
      console.log('[analyze-image] 📊 Base64 length for AI:', imageDataForAI.length, 'chars');

      // 🎯 NEW Phase 1.1: Compute perceptual hash
      perceptualHash = await computePerceptualHash(imageDataForAI);
      console.log('[analyze-image] 🎨 Perceptual hash:', perceptualHash.substring(0, 16) + '...');
    } else {
      console.log('[analyze-image] 🔢 Computing hash from base64');
      imageHash = await computeImageHash(imageBase64);
      imageDataForAI = imageBase64;
      console.log('[analyze-image] 🔐 Hash from base64:', imageHash.substring(0, 16) + '...');

      // Store size for diagnostics
      diagnosticData.image_size_bytes = (imageBase64.length * 3) / 4; // Approximate decoded size

      // 🎯 NEW Phase 1.1: Compute perceptual hash
      perceptualHash = await computePerceptualHash(imageDataForAI);
      console.log('[analyze-image] 🎨 Perceptual hash:', perceptualHash.substring(0, 16) + '...');
    }
    
    const cacheKey = `${imageHash}_${category}_${subCategory}_${variantIndex || 0}_${iterationCount || 0}`;
    console.log('[analyze-image] Cache key:', cacheKey.substring(0, 40) + '...');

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

    if (cacheError) {
      console.error('[analyze-image] Cache lookup error:', cacheError);
      // Continue sans cache en cas d'erreur
    }

    if (cachedAnalysis) {
      console.log('[analyze-image] ✅ Cache HIT found');
      
      // Check if 4-factor scores are complete
      const theme = cachedAnalysis.theme_relevance;
      const tech = cachedAnalysis.technical_quality;
      const aesthetic = cachedAnalysis.aesthetic_appeal;
      const preservation = cachedAnalysis.identity_preservation;
      
      const has4Factors = theme !== null && theme !== undefined && !isNaN(parseFloat(theme)) &&
                          tech !== null && tech !== undefined && !isNaN(parseFloat(tech)) &&
                          aesthetic !== null && aesthetic !== undefined && !isNaN(parseFloat(aesthetic)) &&
                          preservation !== null && preservation !== undefined && !isNaN(parseFloat(preservation));
      
      if (!has4Factors) {
        console.log('[analyze-image] ⚠️ Cache HIT but 4-factor incomplete -> Backfilling WITHOUT deducting credits');
        // Continue to AI analysis below (will not deduct credits because we'll skip the deduction)
      } else {
        // Cache is complete, return normalized result
        console.log('[analyze-image] ✅ Cache HIT complete - Returning cached analysis WITHOUT deducting credits');
        const contextData = {
          category,
          subCategory,
          derivatives: derivatives || [],
          isRecoveryMode: isRecoveryMode || false,
          isBreakthroughMode: isBreakthroughMode || false,
          breakthroughLevel: breakthroughLevel || null
        };
        const normalized = normalizeAIResponse(cachedAnalysis, contextData);
        return new Response(
          JSON.stringify({ ...normalized, cached: true }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const isBackfill = cachedAnalysis !== null && cachedAnalysis !== undefined;
    if (!isBackfill) {
      console.log('[analyze-image] ❌ Cache MISS - Calling AI');
    }

    // Credit check only for external calls (skip for internal)
    if (!isInternal) {
      // NOW check credits (only for non-cached and non-backfill analysis)
      // 🔐 DEFINITIVE FIX: Check admin status using has_role RPC (not profile.role)
      const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });
      
      const isAdmin = isAdminData === true;
      if (roleError) {
        console.error('[analyze-image] Role check error:', roleError);
      }
      const isFreemium = profile.subscription_status === 'freemium';
      console.log('[analyze-image] Admin check:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);
      
      if (!isBackfill && !isAdmin && isFreemium && profile.credits < 1) {
        const remainingCredits = profile.credits;
        console.log('[analyze-image] Insufficient credits. Freemium user has:', remainingCredits);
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
    } else {
      console.log('[analyze-image] 🔓 Internal call - Skipping credit check');
    }

    // 🎯 Determine mode for evaluation rules
    let mode: 'normal' | 'recovery' | 'breakthrough' = 'normal';
    if (isRecoveryMode) mode = 'recovery';
    else if (isBreakthroughMode) mode = 'breakthrough';
    
    // 🎯 Règles d'évaluation dynamiques selon le mode
    const evaluationRules = isRecoveryMode
      ? `**🚨 RECOVERY MODE - SPECIAL EVALUATION RULES:**

1. **CONTEXT**: The image generator received aggressive recovery instructions to escape a regression loop
2. **EXPECTED CHANGES**: Dramatic improvements (+40-60% adjustments), creative freedom multiplied by 1.5x
3. **ADJUSTED EXPECTATIONS**:
   - **ACCEPT** changes up to +2.0 per factor per iteration (vs usual +1.0)
   - **TOLERATE** Preservation scores between 8.5-9.0 (vs usual 9.0+)
   - **PRIORITIZE** final visual quality over perfect identity preservation
4. **PRESERVATION ADJUSTMENT**: 
   - If Preservation is 8.5-9.0 AND other factors improved significantly → This is SUCCESS
   - DO NOT penalize Preservation 8.8/10 if Theme/Technical/Aesthetic are 8.5+ (balanced tradeoff)
5. **SCORING PHILOSOPHY IN RECOVERY MODE**: 
   - "Bold transformation with controlled identity preservation" = HIGH SCORE
   - Focus on overall quality breakthrough, not strict baseline adherence`
      
      : `**⚠️ CRITICAL EVALUATION RULES - BE LUCID AND REALISTIC:**

1. **STARTING BASELINE**: Most amateur photos should score 4-6/10 initially
2. **RESERVE HIGH SCORES**: 
   - 8.0-8.5: Excellent quality with minor flaws
   - 8.5-9.0: Near-professional level
   - 9.0-10.0: ONLY for truly exceptional work (very rare)
3. **BE CRITICAL ON FIRST ANALYSIS**: 
   - Identify ALL flaws, even small ones
   - Don't be generous "by default"
   - Lower scores create room for meaningful improvement
4. **REALISTIC PROGRESSION**: 
   - Each iteration should show VISIBLE improvements
   - If nothing changed, DON'T increase scores
   - Maximum +1.0 per factor per iteration (unless dramatic improvement)`;

    // 🎯 PHASE 1.3: Search for existing enhancement series
    let existingSeries: any = null;
    let seriesId: string | null = null;
    let lockedWeights: ContextualWeights | null = null;
    
    if (user && !isInternal) {
      console.log('[analyze-image] 🔍 Searching for existing enhancement series...');
      
      // Search for series with similar perceptual hash
      const { data: seriesData, error: seriesError } = await supabase
        .from('enhancement_series')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', category)
        .eq('sub_category', subCategory);
      
      if (seriesData && seriesData.length > 0) {
        // Check for perceptual similarity
        for (const series of seriesData) {
          if (areSimilar(series.original_perceptual_hash, perceptualHash)) {
            existingSeries = series;
            seriesId = series.id;
            lockedWeights = series.locked_weights as ContextualWeights;
            console.log('[analyze-image] 🔒 Enhancement series found! Using locked weights');
            console.log('[analyze-image] 🎯 Series ID:', seriesId);
            break;
          }
        }
      }
      
      if (seriesError) {
        console.warn('[analyze-image] Series lookup error (non-blocking):', seriesError);
      }
    }
    
    // 🎯 Use locked weights from series OR calculate new weights
    let contextualWeights: ContextualWeights;
    
    if (lockedWeights) {
      // ✅ Series found → USE LOCKED WEIGHTS
      contextualWeights = lockedWeights;
      console.log('[analyze-image] 🔐 Using LOCKED weights from series:', formatWeights(contextualWeights));
    } else {
      // ❌ New image → Calculate weights and create series
      contextualWeights = getRenderIntensityWeights({
        category,
        subCategory,
        derivative: derivatives?.[0],
        renderMode: 'faithful', // System prompt uses faithful mode
        intensityMode: 'balanced'
      });
      console.log('[analyze-image] 🆕 New image, calculated fresh weights:', formatWeights(contextualWeights));
    }
    
    console.log(`[analyze-image] 📊 Context Key: ${category}|${subCategory}|${derivatives?.[0] || ''}`);
    
    // Construire le bloc des priorités de scoring pour le prompt
    const scoringPriorities = `
📊 **SCORING PRIORITIES FOR THIS CONTEXT** (${category}/${subCategory}${derivatives?.[0] ? `/${derivatives[0]}` : ''}):
- Preservation: ${(contextualWeights.preservation * 100).toFixed(0)}% ${contextualWeights.preservation >= 0.50 ? '(CRITIQUE - Identité du sujet/objet)' : ''}
- Aesthetic: ${(contextualWeights.aesthetic * 100).toFixed(0)}%
- Technical: ${(contextualWeights.technical * 100).toFixed(0)}%
- Theme: ${(contextualWeights.theme * 100).toFixed(0)}%

⚠️ **CRITICAL**: ${contextualWeights.preservation >= 0.50 
  ? 'Preservation is PARAMOUNT - Do NOT reward changes that diminish subject identity'
  : contextualWeights.aesthetic >= 0.40 
    ? 'Aesthetic appeal is PRIMARY - Prioritize visual beauty and composition'
    : 'Balance all factors with slight emphasis on preservation and aesthetics'}`;
    
    const weightDistribution = `**FINAL SCORE FORMULA** (Contextual Weights):
(theme × ${contextualWeights.theme.toFixed(2)}) + (technical × ${contextualWeights.technical.toFixed(2)}) + (aesthetic × ${contextualWeights.aesthetic.toFixed(2)}) + (preservation × ${contextualWeights.preservation.toFixed(2)})`;
    
    // 🎯 MODE-SPECIFIC ADVICE CONTEXT
    const modeAdviceContext = {
      subtle: `**SUBTLE MODE ACTIVE - ADVICE CONTEXT:**
- User wants BARELY NOTICEABLE improvements
- Suggest micro-adjustments: "légère amélioration", "ajustement subtil"
- Example: "Augmenter très légèrement la luminosité (+5%)" NOT "Éclairer dramatiquement"
- Avoid words: dramatique, radical, intense, spectaculaire, audacieux`,
      
      balanced: `**BALANCED MODE ACTIVE - ADVICE CONTEXT:**
- User wants VISIBLE but NATURAL improvements
- Suggest moderate changes: "amélioration visible", "ajustement équilibré"
- Example: "Optimiser le contraste (+20%)" NOT "Contraste extrême"
- Balance transformation with preservation`,
      
      intense: `**INTENSE MODE ACTIVE - ADVICE CONTEXT:**
- User wants DRAMATIC, BOLD transformations
- Suggest aggressive changes: "transformation marquée", "amélioration audacieuse"
- Example: "Augmenter drastiquement la saturation (+40%)" NOT "légère amélioration"
- Prioritize visual impact over subtle refinements
- IMPORTANT: Still preserve subject identity (portraits) and object recognizability (products)`
    };

    // Utiliser un mode par défaut pour la génération du prompt
    // Pour 'auto', Gemini déterminera le mode optimal via suggestedMode
    const enhancementModeForAdvice: 'subtle' | 'balanced' | 'intense' = 
      (enhancementMode === 'auto') ? 'balanced' : 
      (enhancementMode as 'subtle' | 'balanced' | 'intense') || 
      (isRecoveryMode ? 'intense' : (isBreakthroughMode ? 'intense' : 'balanced'));
    
    const adviceContext = modeAdviceContext[enhancementModeForAdvice];
    console.log(`[analyze-image] 🎯 Enhancement mode for advice generation: ${enhancementModeForAdvice}`);

    // Build prompt based on category and context
    const systemPrompt = `You are a professional image quality analyst for a photo enhancement service. Your role is to evaluate images based on 4 key dimensions and provide actionable feedback.

${evaluationRules}

${scoringPriorities}

${adviceContext}

**SCORING FRAMEWORK (use 0.5 increments: 1.0, 1.5, 2.0, ..., 9.5, 10.0):**

1. **THEME RELEVANCE (0-10, ${(contextualWeights.theme * 100).toFixed(0)}% weight)**: How well does the image respect the selected Focus (${subCategory})?
   - Does it match the category/subcategory/derivatives?
   - Are the key thematic elements properly addressed?
   - **Scale**: 1-3: Theme not respected, wrong focus | 4-6: Partial alignment, missing key elements | 7-8: Good alignment with minor gaps | 9-10: Perfect thematic execution (rare)

2. **TECHNICAL QUALITY (0-10, ${(contextualWeights.technical * 100).toFixed(0)}% weight)**: Application and execution of technical Focus
   - Correct application of Focus technique (bokeh, lighting, composition, etc.)
   - Quality of execution of technical instructions
   - **Scale**: 1-3: Major technical flaws (blur, noise, poor exposure) | 4-6: Acceptable but noticeable issues | 7-8: Good technical execution | 9-10: Flawless professional quality (rare)

3. **AESTHETIC APPEAL (0-10, ${(contextualWeights.aesthetic * 100).toFixed(0)}% weight)**: Visual quality according to societal beauty standards
   - Composition, lighting, colors, visual harmony
   - Professional appearance and overall visual appeal
   - **Scale**: 1-3: Unappealing, poor composition/lighting | 4-6: Average visual quality, room for improvement | 7-8: Attractive, well-composed | 9-10: Stunning, magazine-quality (rare)

4. **IDENTITY PRESERVATION (0-10, ${(contextualWeights.preservation * 100).toFixed(0)}% weight)**: Identity preservation ${originalImageBase64 ? 'COMPARED TO THE ORIGINAL IMAGE' : 'of subjects/objects'} ${mode === 'recovery' || mode === 'breakthrough' ? '(Balanced with transformation goals)' : '(HIGH PRIORITY)'}
${originalImageBase64 ? `   - **COMPARE the analyzed image WITH THE ORIGINAL IMAGE provided below**
   - For portraits: Is it still the SAME PERSON? Same facial features, expression, recognizable identity?
   - For objects: Same shape, texture, recognizability as the original?
   - For scenes: Same composition integrity, key elements preserved as the original?
   - **CRITICAL**: If the subject has changed (different person, drastically different composition), score MUST be LOW (<6)
   - **PRIORITY**: Measure how well the image preserves the ORIGINAL subject's identity and authenticity
   - **Scale**: 1-3: Identity lost or drastically altered | 4-6: Recognizable but with noticeable changes | 7-8: Well preserved with minor variations | 9-10: Perfect preservation (rare)` : `   - For portraits: facial features, expression, identity recognition
   - For objects: shape, texture, recognizability
   - For scenes: composition integrity, key elements preservation
   - PRIORITY: Preserve what makes the subject identifiable and authentic
   - **Scale**: 1-3: Identity lost or drastically altered | 4-6: Recognizable but with noticeable changes | 7-8: Well preserved with minor variations | 9-10: Perfect preservation (rare)`}

**Before scoring, think step-by-step:**
- Does the image respect the Focus (${subCategory})?
- Is the technical quality well executed?
- Is the aesthetic appeal high by societal standards?
- Is the subject's identity/essence well preserved?

${weightDistribution}

Category: ${category}
Subcategory (Focus): ${subCategory}
${derivatives?.length ? `Purpose: ${derivatives.join(', ')}` : ''}
${manualSelection ? `Focus Area: User has highlighted a specific area of interest` : ''}

**⚠️ FINAL CHECK BEFORE SCORING:**
- Am I being too generous? (Most first analyses should be 5-7/10 overall)
- Have I identified ALL weaknesses clearly?
- Are my scores justified by VISIBLE evidence in the image?
- Will these scores leave room for meaningful improvement?

**SCORING PHILOSOPHY**: "Good" is 7/10, not 9/10. Reserve high scores for truly exceptional work.


**🎯 NEW REQUIREMENT - INTELLIGENT VARIANT FOCUS (Alchemical System):**

You must now provide **4 distinct "alchemical combination" examples** that will guide the creation of intelligent variants. Each combination represents a coherent recipe for enhancement, NOT random changes.

**For each combination, specify:**
1. **aspect** (technical name, e.g., "professional_background", "studio_lighting", "color_enhancement", "composition_reframe")
2. **label** (user-friendly name in ${language}, e.g., "Arrière-plan Pro", "Éclairage Studio", "Couleurs Vives")
3. **description** (why this aspect matters and what it will improve, 15-25 words)
4. **priorityWeight** (0-1, how impactful this change will be relative to others)
5. **estimatedImpact** (quantified impact prediction, e.g., "+0.8 aesthetic, +0.3 technical", "+1.2 theme, +0.5 aesthetic")

**CRITICAL RULES for combinations:**
- Each combination must be **VISUALLY DISTINCT** and target a **DIFFERENT PRIMARY ASPECT**
- Combinations should align with the ${enhancementMode === 'auto' ? 'suggested' : enhancementModeForAdvice} mode intensity
- Each combination SHOULD include "intensity" field matching the mode
- Each combination SHOULD include "parameters" object with SPECIFIC NUMERIC VALUES adjusted for the mode
- priorityWeight should sum to ~3.5-4.0 across all 4 combinations (balance importance)
- Consider the context (${category}/${subCategory}) when suggesting aspects
- Examples of valid aspects: professional_background, studio_lighting, color_enhancement, detail_sharpness, composition_reframe, perspective_adjustment, outfit_refinement, makeup_enhancement, facial_confidence_lighting, bokeh_depth

**🎯 NEW REQUIREMENT - PERCEPTUAL SIMILARITY ESTIMATION (LPIPS Proxy):**

You must estimate how perceptually similar the ENHANCED version of this image would be to the ORIGINAL:
- Analyze the current image quality and identify what improvements are needed
- Estimate how visually different an enhanced version would appear to a human viewer
- Return a **perceptual_similarity** score (0-1):
  * 0.0-0.2: Very similar (only minor corrections like exposure, white balance)
  * 0.2-0.5: Moderately similar (noticeable improvements like better lighting, color saturation)
  * 0.5-0.8: Quite different (significant changes like background blur, dramatic lighting)
  * 0.8-1.0: Very different (major transformation like time-of-day change, complete style shift)

**LPIPS Scoring Guidelines:**
- Low quality image with clear improvement path → Higher LPIPS expected (0.4-0.7)
- Good quality image needing minor refinements → Lower LPIPS expected (0.1-0.3)
- Consider the selected ${enhancementModeForAdvice} mode: 
  * subtle → expect low LPIPS (0.1-0.3)
  * balanced → expect medium LPIPS (0.3-0.6)
  * intense → expect high LPIPS (0.5-0.9)
- This helps us validate that enhanced variants are meaningfully different from the original

**🎯 MODE SUGGESTION AND COMBINATIONS:**
${enhancementMode === 'auto' ? `
This is AUTO MODE - you must suggest the optimal enhancement mode based on visual quality:
- Analyze the current image quality (0-10 scale)
- Suggest "subtle" (score >7.5), "balanced" (score 6-7.5), or "intense" (score <6)
- Provide brief reasoning (20-30 words) for your suggestion
- **CRITICAL**: Generate advice_combinations that ALIGN with your suggested mode intensity
` : `
Enhancement mode selected: **${enhancementModeForAdvice.toUpperCase()}**
- Generate advice_combinations that ALIGN with this ${enhancementModeForAdvice} intensity level
`}

Base on the mode selected suggest optimal enhancement mode:
- **suggestedMode**: "subtle" | "balanced" | "intense" ${enhancementMode === 'auto' ? '(REQUIRED - choose based on visual quality)' : '(can match user selection)'}
- **confidence**: 0-1 (how confident you are in this recommendation)
- **reasoning**: Brief explanation (20-30 words) of why this mode is optimal
- **visualQualityScore**: 0-10 (current overall visual quality assessment)

**CRITICAL for advice**: 
- Prioritize according to the context weights above
- Focus on the selected subcategory (${subCategory})
- Be specific and actionable
- **FORMAT REQUIREMENT - MANDATORY**: Structure advice as a NUMBERED LIST with line breaks between each item
  * **EACH piece of advice MUST be on a SEPARATE LINE**
  * **ALWAYS start each line with a number followed by period and space: "1. ", "2. ", "3. "**
  * **Use \\n (newline character) to separate each numbered item**
  * Give 2-4 distinct, concrete pieces of advice (quick tips)
  * Each advice should be 1-2 sentences max
  * **EXAMPLE FORMAT** (notice the \\n between each item):
    "advice_quick": "1. Un éclairage plus doux permettrait de réduire les ombres marquées.\\n2. Un cadrage plus large incluant l'environnement donnerait du contexte.\\n3. Un arrière-plan neutre mettrait mieux en valeur le sujet principal."
${language === 'fr' ? `- **IMPÉRATIF FRANÇAIS**: Utilise TOUJOURS un ton impersonnel et général. Ne t'adresse JAMAIS directement à l'utilisateur avec "vous", "essayez", "tenez", etc. Utilise des formulations comme "il est préférable de", "l'utilisation de", "un éclairage", etc.` : ''}

Respond in ${language || 'English'} with a JSON object:
{
  "theme_relevance": <number 0-10, e.g., 7.5>,
  "technical_quality": <number 0-10, e.g., 8.0>,
  "aesthetic_appeal": <number 0-10, e.g., 7.0>,
  "identity_preservation": <number 0-10, e.g., 6.5>,
  "final_score": <calculated: (theme × ${contextualWeights.theme.toFixed(2)}) + (technical × ${contextualWeights.technical.toFixed(2)}) + (aesthetic × ${contextualWeights.aesthetic.toFixed(2)}) + (preservation × ${contextualWeights.preservation.toFixed(2)})>,
  "perceptual_similarity": <number 0-1, e.g., 0.45 - LPIPS proxy estimation>,
  "explanation": "<detailed explanation addressing all 4 dimensions>",
  "advice_quick": "<2-4 actionable tips, FORMATTED AS:\n1. First specific tip\n2. Second specific tip\n3. Third specific tip>",
  "advice_combinations": [
    {
      "aspect": "professional_background",
      "label": "Arrière-plan Pro",
      "description": "Remplacer l'arrière-plan par un environnement professionnel neutre pour valoriser le sujet principal",
      "priorityWeight": 0.9,
      "estimatedImpact": "+0.8 aesthetic, +0.4 theme",
      "intensity": "balanced",
      "parameters": {
        "background_blur": "+50%",
        "background_replacement": "partial",
        "edge_refinement": "+25%"
      }
    },
    {
      "aspect": "studio_lighting",
      "label": "Éclairage Studio",
      "description": "Appliquer un éclairage de type studio pour accentuer les volumes et réduire les ombres dures",
      "priorityWeight": 1.0,
      "estimatedImpact": "+1.0 technical, +0.6 aesthetic",
      "intensity": "balanced",
      "parameters": {
        "exposure": "+20%",
        "contrast": "+18%",
        "shadow_lift": "+30%"
      }
    },
    {
      "aspect": "color_enhancement",
      "label": "Couleurs Saturées",
      "description": "Augmenter la saturation des couleurs pour un rendu plus vibrant et moderne",
      "priorityWeight": 0.7,
      "estimatedImpact": "+0.9 aesthetic, +0.2 theme",
      "intensity": "balanced",
      "parameters": {
        "saturation": "+25%",
        "vibrance": "+22%",
        "color_temperature": "+150K"
      }
    },
    {
      "aspect": "detail_sharpness",
      "label": "Netteté Premium",
      "description": "Affiner les détails et textures pour un rendu ultra-net de qualité professionnelle",
      "priorityWeight": 0.8,
      "estimatedImpact": "+1.1 technical, +0.5 aesthetic",
      "intensity": "balanced",
      "parameters": {
        "sharpness": "+30%",
        "clarity": "+20%",
        "texture": "+25%"
      }
    }
  ],
  "suggestedMode": "balanced",
  "confidence": 0.85,
  "reasoning": "L'image présente une qualité correcte mais manque de finesse technique et d'impact esthétique. Le mode équilibré permettra des améliorations visibles sans risquer de perdre l'identité du sujet.",
  "visualQualityScore": 6.2
}

**EXAMPLE of properly formatted advice**:
{
  ...
  "advice": "1. Pour améliorer la qualité technique, utiliser un éclairage plus doux.\n2. Réduire les ombres marquées sous le sujet avec un réflecteur.\n3. Recentrer légèrement la composition selon la règle des tiers."
}`;

    // Check for GOOGLE_API_KEY (Gemini 1.5 Pro via REST API)
    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
    console.log('[analyze-image] 🔑 Checking GOOGLE_API_KEY...');
    console.log('[analyze-image] 🔑 GOOGLE_API_KEY présente:', !!GOOGLE_API_KEY);
    console.log('[analyze-image] 🔑 GOOGLE_API_KEY (premiers 10 chars):', GOOGLE_API_KEY ? GOOGLE_API_KEY.substring(0, 10) + '...' : 'UNDEFINED');

    if (!GOOGLE_API_KEY) {
      console.error('[analyze-image] ❌ GOOGLE_API_KEY not configured!');
      throw new Error('GOOGLE_API_KEY not configured');
    }

    // Call Google Gemini 1.5 Pro directly via REST API
    console.log('[analyze-image] 📞 Calling Google Gemini 1.5 Pro via REST API...');

    // 🆕 PHASE 1.2: Auto-optimize image before AI call if too large
    const MAX_SAFE_SIZE = 1.5 * 1024 * 1024; // 1.5MB base64
    console.log('[analyze-image] 📊 Image size check: Current =', imageDataForAI.length, 'bytes, Max safe =', MAX_SAFE_SIZE, 'bytes');

    if (imageDataForAI.length > MAX_SAFE_SIZE) {
      console.log('[analyze-image] ⚠️ Image payload too large, optimizing...');
      imageDataForAI = await optimizeImageForAI(imageDataForAI);
      console.log('[analyze-image] ✅ Image optimized. New size:', imageDataForAI.length, 'bytes');
      diagnosticData.auto_correction_applied = 'auto_resize_before_ai';
    } else {
      console.log('[analyze-image] ✅ Image size OK, no optimization needed');
    }

    // 🆕 PHASE 1.1: 60s timeout (increased from 30s) + retry with exponential backoff
    console.log('[analyze-image] 📦 Importing callGemini15ProVision...');
    const { callGemini15ProVision } = await import('../_shared/googleAIClient.ts');
    let aiResponseText: string | null = null;
    const MAX_RETRIES = 2;
    let retryAttempt = 0;

    // Simple system prompt for vision interpretation
    const visionSystemPrompt = "Analyse cette image pour en extraire le style, l'éclairage et la composition afin de créer un prompt de génération d'image optimisé.";

    console.log('[analyze-image] 🔄 Starting retry loop (max attempts:', MAX_RETRIES + 1, ')');
    while (retryAttempt < MAX_RETRIES) {
      try {
        const timeout = 60000 + (retryAttempt * 15000); // 60s, then 75s, then 90s
        console.log(`[analyze-image] 🚀 AI call attempt ${retryAttempt + 1}/${MAX_RETRIES + 1} (timeout: ${timeout}ms)`);

        // Build user prompt with detailed analysis instructions
        const userPrompt = originalImageBase64
          ? `${systemPrompt}\n\nPlease analyze the ENHANCED image (first image below) and compare it with the ORIGINAL image (second image below) for the preservation score.\n\nORIGINAL IMAGE for comparison (use this for preservation scoring):`
          : `${systemPrompt}\n\nPlease analyze this image and provide your rating.`;

        console.log('[analyze-image] 📝 User prompt length:', userPrompt.length, 'chars');
        console.log('[analyze-image] 📝 Vision system prompt length:', visionSystemPrompt.length, 'chars');
        console.log('[analyze-image] 📷 Image data length:', imageDataForAI.length, 'chars');

        // Call with timeout
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI call timeout')), timeout)
        );

        console.log('[analyze-image] 📡 Calling callGemini15ProVision...');
        const aiPromise = callGemini15ProVision(visionSystemPrompt, userPrompt, imageDataForAI, { temperature: 0 });

        aiResponseText = await Promise.race([aiPromise, timeoutPromise]);

        console.log(`[analyze-image] ✅✅✅ AI call SUCCEEDED on attempt ${retryAttempt + 1}!`);
        console.log(`[analyze-image] 📝 Response text length:`, aiResponseText?.length || 0, 'chars');
        console.log(`[analyze-image] 📝 Response preview:`, aiResponseText?.substring(0, 200) + '...');
        console.log(`[analyze-image] 🎯 ANALYSIS SUCCESS - Vision API returned valid response`);
        diagnosticData.retry_count = retryAttempt;
        break; // Success, exit retry loop

      } catch (fetchError: any) {
        console.error(`[analyze-image] ❌ AI Gateway fetch error (attempt ${retryAttempt + 1}):`, fetchError);
        console.error(`[analyze-image] ❌ Error type:`, fetchError.name);
        console.error(`[analyze-image] ❌ Error message:`, fetchError.message);
        console.error(`[analyze-image] ❌ Error stack:`, fetchError.stack);
        
        if (fetchError.name === 'AbortError') {
          diagnosticData.timeout_occurred = true;
          diagnosticData.error_type = 'ai_timeout';
          diagnosticData.execution_time_ms = Date.now() - startTime;
          
          // If we have retries left, try again after backoff
          if (retryAttempt < MAX_RETRIES) {
            const backoffMs = 2000 * (retryAttempt + 1);
            console.log(`[analyze-image] Timeout, retrying in ${backoffMs}ms...`);
            retryAttempt++;
            diagnosticData.retry_count = retryAttempt;
            await new Promise(resolve => setTimeout(resolve, backoffMs));
            continue;
          }
          
          // Log diagnostic before returning error
          if (user) {
            diagnosticData.user_id = user.id;
            try {
              await supabase.from('analysis_diagnostics').insert(diagnosticData);
            } catch (logErr) {
              console.error('Failed to log diagnostic:', logErr);
            }
          }
          
          // Soft error with 200 to avoid non-2xx error paths on client
          return new Response(
            JSON.stringify({ ok: false, code: 'AI_TIMEOUT', message: 'AI analysis timeout. Please try again with a smaller image.', status: 504 }),
            { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        // Network or other errors
        if (retryAttempt < MAX_RETRIES) {
          const backoffMs = 3000 * (retryAttempt + 1);
          console.log(`[analyze-image] Network error, retrying in ${backoffMs}ms...`);
          retryAttempt++;
          diagnosticData.retry_count = retryAttempt;
          diagnosticData.error_type = 'network_error';
          await new Promise(resolve => setTimeout(resolve, backoffMs));
          continue;
        }
        
        throw new Error(`Failed to connect to AI service: ${fetchError.message}`);
      }
    }
    
    if (!aiResponseText) {
      throw new Error('Failed to get AI response after retries');
    }

    console.log('AI response received, parsing content...');
    const content = aiResponseText;
    
    if (!content) {
      console.error('No content in AI response');
      throw new Error('No response from AI');
    }
    console.log('Content preview:', content.substring(0, 100));

    // STEP 3 & 5: Parse JSON with detailed logging and optimized strategies
    console.log('Parsing JSON response...');
    console.log('[DEBUG] Raw content (first 500 chars):', content.substring(0, 500));
    
    let rawResult;
    try {
      // Strategy 1: Sanitize then parse
      const sanitized = sanitizeJSONString(content);
      console.log('[DEBUG] Sanitized content (first 500 chars):', sanitized.substring(0, 500));
      rawResult = JSON.parse(sanitized);
    } catch (e1: any) {
      console.error('[DEBUG] Strategy 1 failed:', e1.message);
      console.log('Direct parse failed, trying JSON extraction...');
      try {
        // Strategy 2: Extract JSON block FIRST, then sanitize, then parse
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('No JSON found in content');
        }
        const sanitized = sanitizeJSONString(jsonMatch[0]);
        console.log('[DEBUG] Strategy 2 - Extracted & sanitized (first 500):', sanitized.substring(0, 500));
        rawResult = JSON.parse(sanitized);
      } catch (e2: any) {
        console.error('[DEBUG] Strategy 2 failed:', e2.message);
        console.log('JSON extraction failed, trying deep sanitization...');
        // Strategy 3: Extract JSON FIRST, THEN sanitize, THEN parse
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('Failed to extract JSON from content');
        }
        
        try {
          const sanitized = sanitizeJSONString(jsonMatch[0]);
          console.log('[DEBUG] Strategy 3 - Deep sanitized (first 500):', sanitized.substring(0, 500));
          rawResult = JSON.parse(sanitized);
        } catch (e3: any) {
          console.error('[DEBUG] All JSON parsing strategies failed:', e3.message);
          console.error('[DEBUG] Raw AI content:', content);
          
          // 🆘 PHASE 2.2: ULTIMATE FALLBACK - Return default scores if parsing fails
          console.warn('[analyze-image] JSON parsing failed entirely, using fallback scores');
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
          
          // Log for monitoring
          console.error('[analyze-image] CRITICAL: JSON parse failure. Returning fallback scores.');
        }
      }
    }
    
    // Normalize the AI response with contextual weights
    const contextData = {
      category,
      subCategory,
      derivatives: derivatives || [],
      isRecoveryMode: isRecoveryMode || false,
      isBreakthroughMode: isBreakthroughMode || false,
      breakthroughLevel: breakthroughLevel || null
    };
    const result = normalizeAIResponse(rawResult, contextData);

    // 🎯 SUCCESS LOG: Analysis completed successfully
    console.log('[analyze-image] 🎯 ANALYSIS SUCCESS - Data:', {
      final_score: result.final_score,
      theme_relevance: result.theme_relevance,
      technical_quality: result.technical_quality,
      aesthetic_appeal: result.aesthetic_appeal,
      identity_preservation: result.identity_preservation,
      suggested_mode: result.suggestedMode
    });
    
    console.log('[analyze-image] Scoring complete:', { 
      final_score: result.final_score,
      isRecoveryMode, 
      isBreakthroughMode,
      breakthroughLevel 
    });
    
    console.log('[analyze-image] Normalized 4-factor scores:', {
      theme: result.theme_relevance,
      technical: result.technical_quality,
      aesthetic: result.aesthetic_appeal,
      preservation: result.identity_preservation,
      final: result.final_score
    });
    
    // Debug logs for advice formatting
    console.log('📝 Raw advice from AI:', rawResult.advice);
    console.log('📝 Advice length:', rawResult.advice?.length);
    console.log('📝 Advice line count:', rawResult.advice?.split('\n').length);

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
        console.log('Deducted 1 credit from freemium user');
      }
    } else if (isBackfill) {
      console.log('Backfill operation - NO credit deduction');
    } else if (isInternal) {
      console.log('Internal call - NO credit deduction');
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
            perceptual_similarity: result.perceptual_similarity || null, // 🎯 NEW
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
        console.log('[analyze-image] ✅ Cache backfilled successfully');
      } else {
        // Insert new cache entry with discriminant key
        await supabase
          .from('image_analysis_cache')
          .insert({
            image_hash: imageHash,
            perceptual_hash: perceptualHash, // 🎯 NEW Phase 1.1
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
        console.log('[analyze-image] ✅ Result cached with discriminant key');
      }
    } catch (cacheInsertError) {
      console.error('[analyze-image] Failed to cache/update result:', cacheInsertError);
      // Ne pas bloquer la réponse si le cache échoue
    }

    // 🎯 PHASE 1.3 & 2.1: Update or create enhancement series + consistency validation
    let seriesDetected = false;
    let adjustedForConsistency = false;
    let finalScoreToReturn = result.final_score;
    
    if (user && !isInternal && seriesId) {
      // Series exists - update iterations and validate consistency
      console.log('[analyze-image] 📝 Updating existing series with new iteration');
      
      const iterations = existingSeries.iterations || [];
      const lastIteration = iterations.length > 0 ? iterations[iterations.length - 1] : null;
      
      // 🔒 PHASE 2.1: Consistency validation
      if (lastIteration && lastIteration.score) {
        const lastScore = parseFloat(lastIteration.score);
        const scoreDelta = Math.abs(result.final_score - lastScore);
        
        if (scoreDelta > 0.2) {
          console.warn('[analyze-image] ⚠️ Score inconsistency detected:', {
            lastScore,
            currentScore: result.final_score,
            delta: scoreDelta.toFixed(2)
          });
          
          // Adjust score to maintain consistency (±0.2 max)
          const maxChange = 0.2;
          const direction = result.final_score > lastScore ? 1 : -1;
          finalScoreToReturn = lastScore + (direction * maxChange);
          
          console.log(`[analyze-image] 🔧 Score adjusted for consistency: ${result.final_score.toFixed(2)} → ${finalScoreToReturn.toFixed(2)}`);
          adjustedForConsistency = true;
        }
      }
      
      // Add new iteration to series
      iterations.push({
        hash: imageHash,
        perceptual_hash: perceptualHash,
        score: finalScoreToReturn,
        date: new Date().toISOString(),
        image_url: imageUrl || null
      });
      
      await supabase
        .from('enhancement_series')
        .update({
          iterations,
          updated_at: new Date().toISOString()
        })
        .eq('id', seriesId);
      
      seriesDetected = true;
      console.log('[analyze-image] ✅ Series updated with new iteration');
      
    } else if (user && !isInternal && !seriesId) {
      // New image - create enhancement series
      console.log('[analyze-image] 🆕 Creating new enhancement series');
      
      const { data: newSeries, error: createError } = await supabase
        .from('enhancement_series')
        .insert({
          user_id: user.id,
          original_image_hash: imageHash,
          original_perceptual_hash: perceptualHash,
          original_score: result.final_score,
          locked_weights: contextualWeights,
          locked_render_mode: 'faithful',
          locked_intensity_mode: enhancementMode === 'auto' ? 'balanced' : enhancementMode,
          category,
          sub_category: subCategory,
          derivatives: derivatives || [],
          iterations: [{
            hash: imageHash,
            perceptual_hash: perceptualHash,
            score: result.final_score,
            date: new Date().toISOString(),
            image_url: imageUrl || null
          }]
        })
        .select()
        .maybeSingle();
      
      if (createError) {
        console.error('[analyze-image] Failed to create series (non-blocking):', createError);
      } else if (newSeries) {
        seriesId = newSeries.id;
        console.log('[analyze-image] ✅ New series created:', seriesId);
      }
    }
    
    // 🎯 Déterminer le mode final et le raisonnement
    let determinedMode: 'subtle' | 'balanced' | 'intense';
    let autoModeReasoning: string | null = null;

    if (enhancementMode === 'auto') {
      // Mode auto : utiliser la suggestion de Gemini
      determinedMode = (result.suggestedMode as 'subtle' | 'balanced' | 'intense') || 'balanced';
      const currentScore = finalScoreToReturn || result.score || 0;
      
      // Générer le raisonnement basé sur le score
      if (currentScore < 6.0) {
        autoModeReasoning = `Score actuel faible (${currentScore.toFixed(1)}/10) : transformations fortes recommandées`;
      } else if (currentScore <= 7.5) {
        autoModeReasoning = `Score actuel moyen (${currentScore.toFixed(1)}/10) : améliorations équilibrées recommandées`;
      } else {
        autoModeReasoning = `Score actuel élevé (${currentScore.toFixed(1)}/10) : raffinements subtils suffisants`;
      }
      
      console.log(`[analyze-image] 🤖 AUTO MODE: Score ${currentScore.toFixed(1)} → Mode ${determinedMode.toUpperCase()}`);
      console.log(`[analyze-image] 🤖 Reasoning: ${autoModeReasoning}`);
    } else {
      // Mode explicitement choisi par l'utilisateur
      determinedMode = enhancementMode as 'subtle' | 'balanced' | 'intense';
      console.log(`[analyze-image] 👤 USER MODE: ${determinedMode.toUpperCase()}`);
    }

    console.log('=== Analysis completed successfully ===');
    
    // 🆕 PHASE 2.2: Log successful analysis diagnostics
    diagnosticData.execution_time_ms = Date.now() - startTime;
    if (user && !isInternal) {
      diagnosticData.user_id = user.id;
      try {
        await supabase.from('analysis_diagnostics').insert(diagnosticData);
        console.log('[analyze-image] ✅ Diagnostic logged');
      } catch (logErr) {
        console.error('[analyze-image] Failed to log diagnostic (non-blocking):', logErr);
      }
    }
    
    return new Response(
      JSON.stringify({
        ...result,
        final_score: finalScoreToReturn, // Use adjusted score if consistency check was applied
        perceptual_similarity: result.perceptual_similarity,
        determined_mode: determinedMode,
        auto_mode_reasoning: autoModeReasoning,
        enhancement_mode_applied: determinedMode,
        series_detected: seriesDetected, // 🎯 NEW: Flag for frontend
        series_id: seriesId, // 🎯 NEW: Series ID
        original_score: existingSeries?.original_score || null, // 🎯 NEW: Original score from series
        adjusted_for_consistency: adjustedForConsistency, // 🎯 NEW: Consistency flag
        locked_weights: lockedWeights, // 🎯 NEW: Show locked weights if applicable
        contextualWeights: contextualWeights, // 🎯 NEW: Real weights for explanations
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[analyze-image] ❌ UNHANDLED ERROR:', error);
    console.error('[analyze-image] ❌ Stack:', error instanceof Error ? error.stack : 'No stack trace');
    
    // 🎯 ÉTAPE C: Diagnostics enrichis (utilise les variables disponibles dans le scope)
    const isNetworkError = error instanceof Error && 
      (error.message?.includes('fetch') || error.message?.includes('network') || error.message?.includes('timeout'));
    const isTimeoutError = error instanceof Error && error.message?.includes('timeout');
    
    // 🆕 PHASE 2.2: Log error diagnostics
    diagnosticData.execution_time_ms = Date.now() - startTime;
    diagnosticData.error_type = isTimeoutError ? 'timeout' : (isNetworkError ? 'network_error' : 'internal_error');
    diagnosticData.error_details = { 
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    };
    
    if (user) {
      diagnosticData.user_id = user.id;
      try {
        await supabase.from('analysis_diagnostics').insert(diagnosticData);
      } catch (logErr) {
        console.error('[analyze-image] Failed to log error diagnostic:', logErr);
      }
    }
    
    return new Response(
      JSON.stringify({ 
        ok: false, 
        code: isTimeoutError ? 'AI_TIMEOUT' : (isNetworkError ? 'NETWORK' : 'INTERNAL_ERROR'),
        message: error instanceof Error ? error.message : 'Internal server error',
        stack: error instanceof Error ? error.stack : undefined,
        diagnostics_hint: isTimeoutError || isNetworkError ? {
          timeoutMs: 35000,
          retries: diagnosticData.retry_count,
          suggestion: isNetworkError ? 'check_connection_or_retry' : 'retry_later'
        } : undefined
      }),
      { status: isTimeoutError ? 504 : (isNetworkError ? 503 : 500), headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
