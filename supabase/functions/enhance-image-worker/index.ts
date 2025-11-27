// 🔧 OPERATIONAL LOG - Enhanced with intelligent fallback 2025-01-09 16:00 UTC
// Personal Gemini API → Lovable AI Gateway fallback for image generation
// 🔄 DEPLOY TIMESTAMP: 1763914367 - CRITICAL FIX: Auth header forwarding to prepare-variant-strategies
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";
import { getIntensityParameters, getIntensityMode } from "../_shared/intensityMatrix.ts";
import { ContextualWeights } from "../_shared/contextualWeights.ts";
import { getRenderIntensityWeights, getIntensityModeFromEnhancement, RenderMode } from "../_shared/renderIntensityMatrix.ts";
import { generateTargetedImprovementPrompts, generateReinforcementPrompts } from "../_shared/targetedReanalysis.ts";
import { deductCreditsAtomic } from "../_shared/creditManager.ts";
import { validateIterationCount, validateEnhancementMode, validateScoringMode } from "../_shared/inputValidation.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

// Type declaration for EdgeRuntime
declare const EdgeRuntime: {
  waitUntil(promise: Promise<any>): void;
};

// CORS headers are now handled dynamically via getCorsHeaders()

// ✅ Named constants for maintainability
const MAX_ITERATIONS = 2; // 0-indexed: allows iterations 0, 1, 2 (total of 3)
const CREDITS_PER_ENHANCEMENT = 10;
const MAX_IMAGE_SIZE_MB = 15;

serve(async (req) => {
  console.log("DEPLOYMENT_FORCE_V2 - Fix Applied: " + new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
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
      scoringMode,  // ✅ PHASE 1: 'creative' ou 'faithful'
      derivatives,
      adaptiveGoals,
      isBreakthroughMode,
      precomputedStrategies,
      iterationCount,  // 🎯 NEW: Phase tracking
      isOneShotMode,   // 🎯 NEW: One-shot intense mode
      asyncMode = true,  // 🎯 NEW: Async polling mode (default true for mobile)
      // 🎯 STABILITY PARAMETERS
      highChangeBase,
      isConservativeMode,
      intensityCorrection,
      preservationCorrection,
      microRecalibrationPulse
    } = body;

    // ✅ SECURITY: Comprehensive input validation
    const iterationValidation = validateIterationCount(iterationCount);
    if (!iterationValidation.valid) {
      console.error('[enhance-image] Invalid iterationCount:', iterationCount);
      return new Response(
        JSON.stringify({ error: iterationValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const modeValidation = validateEnhancementMode(enhancementMode);
    if (!modeValidation.valid) {
      console.error('[enhance-image] Invalid enhancementMode:', enhancementMode);
      return new Response(
        JSON.stringify({ error: modeValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const scoringValidation = validateScoringMode(scoringMode);
    if (!scoringValidation.valid) {
      console.error('[enhance-image] Invalid scoringMode:', scoringMode);
      return new Response(
        JSON.stringify({ error: scoringValidation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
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

    const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    const isAdmin = isAdminData === true;
    if (roleError) {
      console.error('[enhance-image] Role check error:', roleError);
    }
    console.log('[enhance-image] Admin check:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);

    // ✅ SECURITY FIX: Use atomic credit deduction to prevent race conditions
    const creditsNeeded = CREDITS_PER_ENHANCEMENT;
    const operationId = `enhance_${historyId}_${Date.now()}`;

    if (!isAdmin) {
      console.log('[enhance-image] Attempting atomic credit deduction...');
      const creditResult = await deductCreditsAtomic(
        supabase,
        user.id,
        creditsNeeded,
        operationId
      );

      if (!creditResult.success) {
        console.log('[enhance-image] Credit deduction failed:', creditResult.errorCode);

        const errorMessage = creditResult.errorCode === 'INSUFFICIENT_CREDITS'
          ? (profile.subscription_status === 'freemium'
              ? `Insufficient credits. You have ${creditResult.newBalance} credit${creditResult.newBalance !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Please upgrade your plan to continue.`
              : `Insufficient credits. You have ${creditResult.newBalance} credit${creditResult.newBalance !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Your credits will reset at the start of next month.`)
          : 'Credit check failed. Please try again.';

        return new Response(
          JSON.stringify({
            error: errorMessage,
            code: creditResult.errorCode || 'CREDIT_ERROR',
