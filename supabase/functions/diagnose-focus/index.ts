import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";
import { getIntensityParameters, formatIntensityForPrompt } from "../_shared/intensityMatrix.ts";
import { generateContextualPrompt } from "../_shared/promptGenerator.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

// Chunking configuration
const CHUNK_SIZE = 30; // Process max 30 iterations per invocation
const CHUNK_TIME_LIMIT_MS = 25000; // 25s per chunk before self-reinvoke
const MAX_CONSECUTIVE_ERRORS = 3;

// Global state tracker for emergency saves
let globalJobState: {
  jobId: string | null;
  state: DiagnosticState | null;
  supabase: ReturnType<typeof createClient> | null;
} = {
  jobId: null,
  state: null,
  supabase: null
};

addEventListener('beforeunload', async (ev: Event) => {
  try {
    const reason = (ev as Event & { detail?: { reason?: string } })?.detail?.reason || 'unknown';
    console.log('Function shutdown due to:', reason);
    
    // Emergency state save on shutdown
    if (globalJobState.jobId && globalJobState.state && globalJobState.supabase) {
      console.log('[shutdown] 💾 Emergency save of job state...');
      try {
        await globalJobState.supabase.from('diagnostic_jobs').update({
          state: globalJobState.state,
          status: 'processing', // Keep as processing, not failed
          updated_at: new Date().toISOString()
        }).eq('id', globalJobState.jobId);
        console.log('[shutdown] ✅ State saved successfully');
      } catch (saveError) {
        console.error('[shutdown] ❌ Failed to save state:', saveError);
      }
    }
  } catch {
    console.log('Function shutdown event');
  }
});

// Derivatives mapping by category
const derivativesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Social Media', 'Dating Apps', 'Portfolio', 'LinkedIn', 'Events'],
  'Couple/Group': ['Social Media', 'Events', 'Dating', 'Portfolio'],
  'Fashion/Outfit': ['Social Media', 'Lookbook', 'E-commerce', 'Ads'],
  'Food/Beverage': ['Social Media', 'Restaurant Menu', 'Blogging', 'Ads'],
  'Products': ['Marketplace', 'E-commerce', 'Ads', 'Catalog'],
  'Creative Art': ['Portfolio', 'Social Media', 'Merch', 'Book Cover'],
  'Nature/Landscape': ['Travel', 'Tourism', 'Social Media', 'Real Estate'],
  'Architecture': ['Real Estate', 'Portfolio', 'Airbnb', 'Hotels'],
  'Events': ['Social Media', 'Event Promo', 'Album'],
  'Sports/Fitness': ['Social Media', 'Coaching', 'Sports Ads'],
  'Pets/Animals': ['Social Media', 'Adoption', 'Pet Ads'],
  'Ads/Marketing': ['Facebook Ads', 'Instagram Ads', 'TikTok Ads', 'Branding'],
};

// Sub-categories mapping
const subCategoriesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Full Image', 'Face', 'Upper Body', 'Full Body', 'Outfit', 'Make-up', 'Hairstyle'],
  'Couple/Group': ['Full Image', 'Faces Only', 'Upper Body', 'Group Composition'],
  'Fashion/Outfit': ['Full Outfit', 'Upper', 'Lower', 'Flat Lay', 'Accessories', 'Footwear'],
  'Food/Beverage': ['Full Dish', 'Close-up', 'Drink', 'Dessert', 'Ingredients', 'Table Setting'],
  'Products': ['Full Product', 'Close-up', 'Packaging', 'Lifestyle/In-use'],
  'Creative Art': ['Full Scene', 'Detail', 'Medium-specific', 'Texture'],
  'Nature/Landscape': ['Full View', 'Landmark', 'Scenic Detail', 'Golden Hour'],
  'Architecture': ['Exterior', 'Interior Room', 'Detail', 'Staging'],
  'Events': ['Group Shot', 'Couple Highlight', 'Speaker', 'Candids'],
  'Sports/Fitness': ['Action Shot', 'Pose/Form', 'Equipment', 'Progress'],
  'Pets/Animals': ['Pet Portrait', 'Owner+Pet', 'Action', 'Breed Detail'],
  'Ads/Marketing': ['Product Ad', 'Lifestyle', 'Banner', 'Story/Vertical'],
};

interface DiagnosticState {
  subCategoryIndex: number;
  derivativeIndex: number;
  modeIndex: number;
  iterationNumber: number;
  currentImagePath: string;  // Store path instead of base64 to avoid index size limit
  consecutiveErrors: number;
  originalScore: number;
}

// Robust analyze with retry and fallback
async function analyzeWithRetry(
  supabase: ReturnType<typeof createClient>,
  params: Record<string, unknown>,
  maxRetries = 2
): Promise<Record<string, unknown>> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const { data, error } = await supabase.functions.invoke('analyze-image', {
        body: params
      });
      
      if (error) {
        const isInfraError = !error.status || error.status === 0 || error.status >= 500;
        console.error(`[analyze-retry] Attempt ${attempt}/${maxRetries} failed:`, {
          message: error.message,
          status: error.status,
          isInfraError
        });
        
        if (attempt === maxRetries) {
          console.warn('[analyze-retry] ⚠️ Max retries reached, returning fallback score 5.0');
          return {
            final_score: 5.0,
            score: 5.0,
            theme_relevance: 5.0,
            technical_quality: 5.0,
            aesthetic_appeal: 5.0,
            identity_preservation: 5.0,
            explanation: 'Analysis unavailable',
            advice: 'Retry recommended',
            fallback: true
          };
        }
        
        const backoff = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        const jitter = Math.random() * 500;
        console.warn(`[analyze-retry] Retrying in ${backoff + jitter}ms...`);
        await new Promise(resolve => setTimeout(resolve, backoff + jitter));
        continue;
      }
      
      return { ...data, fallback: false };
      
    } catch (error: unknown) {
      console.error(`[analyze-retry] Attempt ${attempt}/${maxRetries} exception:`, error instanceof Error ? error.message : String(error));
      
      if (attempt === maxRetries) {
        console.warn('[analyze-retry] ⚠️ Max retries reached after exceptions, returning fallback');
        return {
          final_score: 5.0,
          score: 5.0,
          theme_relevance: 5.0,
          technical_quality: 5.0,
          aesthetic_appeal: 5.0,
          identity_preservation: 5.0,
          explanation: 'Analysis unavailable (network error)',
          advice: 'Retry recommended',
          fallback: true
        };
      }
      
      const backoff = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      const jitter = Math.random() * 500;
      await new Promise(resolve => setTimeout(resolve, backoff + jitter));
    }
  }
}

// AI call with retry for rate limiting using Google AI directly
async function callAIWithRetry(systemPrompt: string, userPrompt: string, maxRetries = 3): Promise<string> {
  const { callGeminiText } = await import('../_shared/aiClient.ts');
  const googleAPIKey = Deno.env.get('GOOGLE_API_KEY');

  if (!googleAPIKey) {
    throw new Error('GOOGLE_API_KEY not configured');
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await callGeminiText(systemPrompt, userPrompt, { temperature: 0.7 });
      return response;
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      if (errMsg?.includes('Rate limit') || errMsg?.includes('429')) {
        console.warn(`[AI] Rate limit (attempt ${attempt}/${maxRetries}), waiting ${attempt * 2}s...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        continue;
      }

      if (attempt === maxRetries) throw error;
      console.warn(`[AI] Attempt ${attempt} failed, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  throw new Error('AI call failed after all retries');
}

// Upload base64 image to diagnostics bucket
async function uploadImageToBucket(
  supabase: ReturnType<typeof createClient>,
  jobId: string,
  subCategory: string,
  derivative: string,
  mode: string,
  iteration: number,
  base64Image: string
): Promise<string> {
  try {
    // Remove data:image/jpeg;base64, prefix if present
    const base64Data = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
    
    // Decode base64 to binary
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const filePath = `${jobId}/${subCategory}/${derivative}/${mode}/iter-${iteration}.jpg`;
    
    const { data, error } = await supabase.storage
      .from('diagnostics')
      .upload(filePath, bytes, {
        contentType: 'image/jpeg',
        upsert: true
      });
    
    if (error) {
      console.error('[upload] Error uploading to bucket:', error);
      throw error;
    }
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('diagnostics')
      .getPublicUrl(filePath);
    
    return urlData.publicUrl;
    
  } catch (error) {
    console.error('[upload] Exception:', error);
    throw error;
  }
}

// Log to diagnostic_logs table
async function logDiagnostic(
  supabase: ReturnType<typeof createClient>,
  jobId: string,
  level: 'info' | 'warning' | 'error' | 'debug',
  message: string,
  context?: Record<string, unknown>
) {
  try {
    await supabase.from('diagnostic_logs').insert({
      job_id: jobId,
      level,
      message,
      context: context ? context : null
    });
  } catch (error) {
    console.error('[log] Failed to write log:', error);
  }
}

serve(async (req) => {
  // ✅ SECURITY FIX: Use dynamic CORS validation instead of wildcard
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    const {
      imageBase64,
      category,
      language = 'en',
      maxIterations = 5,
      jobId: existingJobId, // If provided, resume existing job
      resumeFromJobId // Backward compatibility alias for jobId
    } = await req.json();
    
    // Accept both jobId and resumeFromJobId for compatibility
    const finalJobId = existingJobId ?? resumeFromJobId;
    
    if (!imageBase64 || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Auth check
    const authHeader = req.headers.get('authorization');
    const apikeyHeader = req.headers.get('apikey');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const googleAPIKey = Deno.env.get('GOOGLE_API_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let user: { id: string } | null = null;
    
    // Enhanced internal call detection: accept both apikey header AND Authorization: Bearer <service_key>
    const isInternal = finalJobId && (
      apikeyHeader === supabaseKey || 
      authHeader === `Bearer ${supabaseKey}`
    );
    
    console.log('[diagnose-focus] Request type:', {
      hasAuthHeader: !!authHeader,
      hasApikey: !!apikeyHeader,
      hasJobId: !!finalJobId,
      isInternal
    });
    
    if (isInternal) {
      console.log('[diagnose-focus] ✅ Internal self-call detected (skip auth)');
      
      const { data: job, error: jobError } = await supabase
        .from('diagnostic_jobs')
        .select('user_id')
        .eq('id', finalJobId)
        .single();
      
      if (jobError || !job) {
        return new Response(
          JSON.stringify({ error: 'Job not found for internal call' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      user = { id: job.user_id };
    } else {
      console.log('[diagnose-focus] 🔒 External call (require JWT + admin)');
      // External call: require JWT + admin role
      const token = authHeader?.replace('Bearer ', '');
      const { data: { user: authUser }, error: userError } = await supabase.auth.getUser(token);

      if (userError || !authUser) {
        return new Response(
          JSON.stringify({ error: 'Authentication required' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: isAdmin, error: roleError } = await supabase.rpc('has_role', {
        _user_id: authUser.id,
        _role: 'admin'
      });

      if (roleError || !isAdmin) {
        console.error('[diagnose-focus] Admin check failed:', roleError);
        return new Response(
          JSON.stringify({ error: 'Admin access required' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      user = authUser;
    }

    const validatedMaxIterations = Math.min(Math.max(maxIterations || 5, 1), 10);
    const allSubCategories = subCategoriesMap[category] || [];
    const derivatives = derivativesMap[category] || [];
    const modes: ('intense' | 'balanced' | 'subtle')[] = ['intense', 'balanced', 'subtle'];
    
    let jobId = finalJobId;
    let state: DiagnosticState | null = null;
    let originalScore = 0;

    // Register global state for emergency saves
    globalJobState.supabase = supabase;

    // ========== RESUME OR CREATE JOB ==========
    if (jobId) {
      // Resume existing job
      console.log(`[diagnose-focus] 🔄 RESUMING job ${jobId}`);
      
      const { data: job, error: jobError } = await supabase
        .from('diagnostic_jobs')
        .select('state, results')
        .eq('id', jobId)
        .single();
      
      if (jobError || !job) {
        return new Response(
          JSON.stringify({ error: 'Job not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      state = job.state;
      originalScore = job.results?.originalScore || 0;
      
      if (!state) {
        return new Response(
          JSON.stringify({ error: 'Job has no state to resume' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      // CRITICAL: Reset consecutive errors counter on resume
      state.consecutiveErrors = 0;
      
      // Register state for emergency saves
      globalJobState.jobId = jobId;
      globalJobState.state = state;
      
      console.log(`[diagnose-focus] State loaded: subCat=${state.subCategoryIndex}, deriv=${state.derivativeIndex}, mode=${state.modeIndex}, iter=${state.iterationNumber}`);
      
      // Update job status to processing when resuming
      await supabase.from('diagnostic_jobs').update({
        status: 'processing',
        state,
        updated_at: new Date().toISOString()
      }).eq('id', jobId);
      
    } else {
      // Create new job
      jobId = crypto.randomUUID();
      console.log(`[diagnose-focus] ✨ CREATING new job ${jobId}`);
      
      // Analyze original image
      const originalAnalysis = await analyzeWithRetry(
        supabase,
        {
          imageBase64: imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64,
          category,
          subCategory: allSubCategories[0],
          derivatives: [derivatives[0]],
          language
        }
      );
      
      originalScore = originalAnalysis.score;
      
      // Upload original image to bucket
      const originalImagePath = await uploadImageToBucket(
        supabase,
        jobId,
        'original',
        'original',
        'original',
        0,
        imageBase64
      );
      
      // Register for emergency saves
      globalJobState.jobId = jobId;
      
      // Create initial state with image path instead of base64
      state = {
        subCategoryIndex: 0,
        derivativeIndex: 0,
        modeIndex: 0,
        iterationNumber: 1,
        currentImagePath: originalImagePath,  // Store path instead of base64
        consecutiveErrors: 0,
        originalScore
      };
      
      // Register state for emergency saves
      globalJobState.state = state;
      
      const totalTests = allSubCategories.length * derivatives.length * modes.length * validatedMaxIterations;
      
      // Insert job
      const { error: insertError } = await supabase
        .from('diagnostic_jobs')
        .insert({
          id: jobId,
          user_id: user.id,
          category,
          language,
          max_iterations: validatedMaxIterations,
          status: 'running',
          progress_current: 0,
          progress_total: totalTests,
          state,
          results: {
            originalScore,
            categoryTested: category,
            language
          }
        });
      
      if (insertError) {
        console.error('[diagnose-focus] Failed to create job:', insertError);
        throw insertError;
      }
      
      await logDiagnostic(supabase, jobId, 'info', `Job created: ${category} - ${totalTests} tests`, { originalScore });
      
      // ========== STORE ORIGINAL ANALYSIS AS ITERATION 0 ==========
      console.log('[diagnose-focus] 💾 Storing original analysis as iteration 0');
      await supabase.from('diagnostic_iterations').insert({
        job_id: jobId,
        sub_category: allSubCategories[0],
        derivative: derivatives[0],
        mode: 'balanced', // Default mode for original
        iteration: 0, // Iteration 0 = original
        score: originalScore,
        delta: 0,
        theme_relevance: originalAnalysis.theme_relevance,
        technical_quality: originalAnalysis.technical_quality,
        aesthetic_appeal: originalAnalysis.aesthetic_appeal,
        identity_preservation: originalAnalysis.identity_preservation,
        explanation: originalAnalysis.explanation,
        advice: originalAnalysis.advice || 'No advice available',
        is_fallback: originalAnalysis.fallback || false,
        image_path: originalImagePath
      });
      console.log('[diagnose-focus] ✅ Original analysis stored as iteration 0');
    }

    // ========== PROCESS CHUNK ==========
    const processChunk = async () => {
      try {
        const chunkStartTime = Date.now();
        let iterationsProcessed = 0;
        let shouldContinue = true;

        while (shouldContinue && iterationsProcessed < CHUNK_SIZE) {
          const { subCategoryIndex, derivativeIndex, modeIndex, iterationNumber, currentImagePath, consecutiveErrors, originalScore } = state!;
          
          // Check if we've completed all work
          if (subCategoryIndex >= allSubCategories.length) {
            console.log('[diagnose-focus] ✅ All work completed');
            
            // Calculate summary
            const { data: iterations } = await supabase
              .from('diagnostic_iterations')
              .select('*')
              .eq('job_id', jobId);
            
            const totalIterations = iterations?.length || 0;
            const avgScore = iterations?.reduce((sum: number, it: { score: number }) => sum + it.score, 0) / (totalIterations || 1);
            
            // Mark job as completed
            await supabase.from('diagnostic_jobs').update({
              status: 'completed',
              progress_current: allSubCategories.length * derivatives.length * modes.length * validatedMaxIterations,
              state: null,
              results: {
                ...state,
                completed: true,
                summary: {
                  totalIterations,
                  avgScore: avgScore.toFixed(2)
                }
              },
              updated_at: new Date().toISOString()
            }).eq('id', jobId);
            
            await logDiagnostic(supabase, jobId!, 'info', 'Diagnostic completed successfully', { totalIterations, avgScore });
            
            shouldContinue = false;
            break;
          }
          
          const subCategory = allSubCategories[subCategoryIndex];
          const derivative = derivatives[derivativeIndex];
          const mode = modes[modeIndex];
          
          console.log(`[diagnose-focus] 🔄 Processing: ${subCategory} × ${derivative} × ${mode.toUpperCase()} × Iter ${iterationNumber}`);
          
          try {
            // Check if iteration already exists
            const { data: existingIter } = await supabase
              .from('diagnostic_iterations')
              .select('id')
              .eq('job_id', jobId)
              .eq('sub_category', subCategory)
              .eq('derivative', derivative)
              .eq('mode', mode)
              .eq('iteration', iterationNumber)
              .maybeSingle();
            
            if (existingIter) {
              console.log(`[diagnose-focus] ⏭️ Iteration already exists, skipping`);
            } else {
              // Download image from bucket
              let currentImageBase64: string;
              
              try {
                const pathInBucket = currentImagePath.includes('/diagnostics/') 
                  ? currentImagePath.split('/diagnostics/')[1]
                  : currentImagePath;
                  
                console.log(`[diagnose-focus] Downloading image from bucket: ${pathInBucket}`);
                
                const { data: imageBlob, error: downloadError } = await supabase.storage
                  .from('diagnostics')
                  .download(pathInBucket);
                
                if (downloadError) {
                  console.error('[diagnose-focus] Failed to download from bucket:', downloadError);
                  throw downloadError;
                }
                
                // Convert blob to base64
                const arrayBuffer = await imageBlob.arrayBuffer();
                const uint8Array = new Uint8Array(arrayBuffer);
                let binary = '';
                uint8Array.forEach((byte: number) => binary += String.fromCharCode(byte));
                currentImageBase64 = btoa(binary);
                
              } catch (downloadErr) {
                console.error('[diagnose-focus] ❌ Image download failed, trying to fetch from public URL');
                
                // Fallback: try to fetch from public URL
                try {
                  const response = await fetch(currentImagePath, {
                    signal: AbortSignal.timeout(30000), // v15.4 2.1: 30s timeout for image download
                  });
                  if (!response.ok) throw new Error('Failed to fetch image from URL');
                  
                  const blob = await response.blob();
                  const arrayBuffer = await blob.arrayBuffer();
                  const uint8Array = new Uint8Array(arrayBuffer);
                  let binary = '';
                  uint8Array.forEach((byte: number) => binary += String.fromCharCode(byte));
                  currentImageBase64 = btoa(binary);
                  
                  console.log('[diagnose-focus] ✅ Successfully fetched image from public URL');
                } catch (fetchErr) {
                  console.error('[diagnose-focus] ❌ Both download methods failed:', fetchErr);
                  throw new Error('Failed to retrieve image: ' + downloadErr);
                }
              }
              
              // ========== RETRIEVE VALIDATED IMPROVEMENTS ==========
              let validatedImprovements = '';
              if (iterationNumber > 1) {
                console.log(`[diagnose-focus] Fetching validated improvements for ${mode} mode...`);
                
                // Récupérer TOUTES les itérations précédentes de ce mode
                const { data: previousIterations } = await supabase
                  .from('diagnostic_iterations')
                  .select('advice, explanation')
                  .eq('job_id', jobId)
                  .eq('sub_category', subCategory)
                  .eq('derivative', derivative)
                  .eq('mode', mode)
                  .lt('iteration', iterationNumber)
                  .order('iteration', { ascending: true });
                
                if (previousIterations && previousIterations.length > 0) {
                  // Combiner les advice des itérations précédentes (limité à 500 chars par advice)
                  validatedImprovements = previousIterations
                    .map((iter, idx) => {
                      const iterAdvice = iter.advice || '';
                      const truncated = iterAdvice.length > 500 
                        ? iterAdvice.substring(0, 500) + '...' 
                        : iterAdvice;
                      return truncated ? `Iter ${idx + 1}: ${truncated}` : '';
                    })
                    .filter(Boolean)
                    .join('\n');
                  
                  console.log(`[diagnose-focus] Found ${previousIterations.length} previous iterations with advice`);
                }
              }
              
              // ========== RETRIEVE CURRENT ADVICE ==========
              let currentAdvice = '';
              if (iterationNumber === 1) {
                // Pour la 1ère itération, utiliser les advice de l'analyse originale
                const { data: originalIter } = await supabase
                  .from('diagnostic_iterations')
                  .select('advice')
                  .eq('job_id', jobId)
                  .eq('sub_category', subCategory)
                  .eq('derivative', derivative)
                  .eq('mode', mode)
                  .eq('iteration', 0) // Iteration 0 = original analysis
                  .maybeSingle();
                
                currentAdvice = originalIter?.advice || 'Améliorer la qualité générale de l\'image';
              } else {
                // Pour les itérations suivantes, utiliser les advice de l'itération précédente
                const { data: prevIter } = await supabase
                  .from('diagnostic_iterations')
                  .select('advice')
                  .eq('job_id', jobId)
                  .eq('sub_category', subCategory)
                  .eq('derivative', derivative)
                  .eq('mode', mode)
                  .eq('iteration', iterationNumber - 1)
                  .maybeSingle();
                
                currentAdvice = prevIter?.advice || 'Améliorer la qualité générale de l\'image';
              }
              
              console.log(`[diagnose-focus] Current advice length: ${currentAdvice.length} chars`);
              console.log(`[diagnose-focus] Validated improvements length: ${validatedImprovements.length} chars`);
              
              // ========== 🚀 GÉNÉRATION DU PROMPT CONTEXTUEL (EXACTEMENT comme enhance-image) ==========
              const fullPrompt = generateContextualPrompt({
                category,
                subCategory,
                derivatives: [derivative],
                enhancementMode: mode, // 'subtle', 'balanced', 'intense'
                validatedImprovements,
                advice: currentAdvice,
                language
              });
              
              console.log(`[diagnose-focus] 📝 Generated contextual prompt (${fullPrompt.length} chars)`);
              
              // v35.4: Gemini Direct (Replicate removed)
              const { callGeminiImageGeneration } = await import('../_shared/aiClient.ts');

              const generatedImageUrl = await callGeminiImageGeneration(fullPrompt, `data:image/jpeg;base64,${currentImageBase64}`);
              
              if (!generatedImageUrl) {
                throw new Error('No image generated');
              }
              
              const genImageBase64 = generatedImageUrl.split(',')[1];
              
              // Upload to bucket
              const imagePath = await uploadImageToBucket(
                supabase,
                jobId!,
                subCategory,
                derivative,
                mode,
                iterationNumber,
                genImageBase64
              );
              
              // Analyze variant
              const analysis = await analyzeWithRetry(
                supabase,
                {
                  imageBase64: genImageBase64,
                  category,
                  subCategory,
                  derivatives: [derivative],
                  language
                }
              );

              const score = analysis.final_score;
              const isFallback = analysis.fallback || false;
              
              // Calculate delta: compare with previous iteration of same mode
              let delta = 0;
              if (iterationNumber === 1) {
                // First iteration of this mode - compare with original score
                // CRITICAL FIX: Validate originalScore before calculating delta
                if (typeof originalScore === 'number' && !isNaN(originalScore)) {
                  delta = score - originalScore;
                } else {
                  console.error('[diagnose-focus] ⚠️ originalScore is invalid:', originalScore);
                  delta = 0; // Fallback sécurisé
                }
              } else {
                // Get previous iteration score for this mode
                const { data: prevIter } = await supabase
                  .from('diagnostic_iterations')
                  .select('score')
                  .eq('job_id', jobId)
                  .eq('sub_category', subCategory)
                  .eq('derivative', derivative)
                  .eq('mode', mode)
                  .eq('iteration', iterationNumber - 1)
                  .maybeSingle();
                
                delta = prevIter ? score - prevIter.score : 0;
              }
              
              // Final validation: ensure delta is never NaN
              if (typeof delta !== 'number' || isNaN(delta)) {
                console.error('[diagnose-focus] 🚨 Delta is NaN, using 0. score:', score, 'originalScore:', originalScore);
                delta = 0;
              }
              
              // Insert into diagnostic_iterations (with upsert to avoid duplicates)
              const { error: insertError } = await supabase.from('diagnostic_iterations').upsert({
                job_id: jobId,
                sub_category: subCategory,
                derivative,
                mode,
                iteration: iterationNumber,
                score,
                delta,
                theme_relevance: analysis.theme_relevance,
                technical_quality: analysis.technical_quality,
                aesthetic_appeal: analysis.aesthetic_appeal,
                identity_preservation: analysis.identity_preservation,
                explanation: analysis.explanation,
                advice: analysis.advice || 'No advice available',
                is_fallback: isFallback,
                image_path: imagePath
              }, {
                onConflict: 'job_id,sub_category,derivative,mode,iteration'
              });
              
              if (insertError) {
                console.error('[diagnose-focus] ⚠️ Insert error:', insertError);
                // Continue anyway - might be a duplicate which is fine
              }
              
              console.log(`[diagnose-focus] ✅ Iter ${iterationNumber}: ${score.toFixed(2)} (delta: ${delta.toFixed(2)})${isFallback ? ' [FALLBACK]' : ''}`);
              
              if (isFallback) {
                await logDiagnostic(supabase, jobId!, 'warning', `Fallback score used`, { subCategory, derivative, mode, iteration: iterationNumber });
              }
              
            // Update state with new image path for next iteration
              state!.currentImagePath = imagePath;
              state!.consecutiveErrors = 0;
              
              // Update global state for emergency saves
              globalJobState.state = state;
            }
            
            // Move to next iteration/combination
            if (iterationNumber < validatedMaxIterations) {
              state!.iterationNumber++;
            } else {
              // Move to next mode - reset to original image
              state!.iterationNumber = 1;
              // Get original image path from bucket
              const { data: urlData } = supabase.storage
                .from('diagnostics')
                .getPublicUrl(`${jobId}/original/original/original/iter-0.jpg`);
              state!.currentImagePath = urlData.publicUrl;
              
              if (modeIndex < modes.length - 1) {
                state!.modeIndex++;
              } else {
                // Move to next derivative
                state!.modeIndex = 0;
                
                if (derivativeIndex < derivatives.length - 1) {
                  state!.derivativeIndex++;
                } else {
                  // Move to next sub-category
                  state!.derivativeIndex = 0;
                  state!.subCategoryIndex++;
                }
              }
            }
            
            iterationsProcessed++;
            
            // Update progress
            const currentProgress = (subCategoryIndex * derivatives.length * modes.length * validatedMaxIterations) +
                                   (derivativeIndex * modes.length * validatedMaxIterations) +
                                   (modeIndex * validatedMaxIterations) +
                                   iterationNumber;
            
            // Update DB and global state
            await supabase.from('diagnostic_jobs').update({
              progress_current: currentProgress,
              state,
              updated_at: new Date().toISOString()
            }).eq('id', jobId);
            
            // Update global state for emergency saves
            globalJobState.state = state;
            
          } catch (error: unknown) {
            const errMsg = error instanceof Error ? error.message : String(error);
            console.error(`[diagnose-focus] ❌ Error:`, errMsg);

            state!.consecutiveErrors++;

            await logDiagnostic(supabase, jobId!, 'error', `Error processing iteration`, {
              error: errMsg,
              subCategory,
              derivative,
              mode,
              iteration: iterationNumber,
              currentImagePath: state!.currentImagePath
            });

            if (state!.consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
              console.error(`[diagnose-focus] ❌ Max consecutive errors reached (${MAX_CONSECUTIVE_ERRORS})`);

              await supabase.from('diagnostic_jobs').update({
                status: 'failed',
                error_message: `Too many consecutive errors (${MAX_CONSECUTIVE_ERRORS}). Last error: ${errMsg}`,
                state,  // Save state even on failure so it can be resumed
                updated_at: new Date().toISOString()
              }).eq('id', jobId);
              
              shouldContinue = false;
              break;
            }
            
            // Skip this iteration and move to next
            console.log(`[diagnose-focus] ⚠️ Skipping failed iteration, moving to next (errors: ${state!.consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS})`);
            
            if (iterationNumber < validatedMaxIterations) {
              state!.iterationNumber++;
            } else {
              state!.iterationNumber = 1;
              // Reset to original image path
              const { data: urlData } = supabase.storage
                .from('diagnostics')
                .getPublicUrl(`${jobId}/original/original/original/iter-0.jpg`);
              state!.currentImagePath = urlData.publicUrl;
              
              if (modeIndex < modes.length - 1) {
                state!.modeIndex++;
              } else {
                state!.modeIndex = 0;
                if (derivativeIndex < derivatives.length - 1) {
                  state!.derivativeIndex++;
                } else {
                  state!.derivativeIndex = 0;
                  state!.subCategoryIndex++;
                }
              }
            }
          }
          
          // Check time limit
          if (Date.now() - chunkStartTime > CHUNK_TIME_LIMIT_MS) {
            console.log('[diagnose-focus] ⏰ Chunk time limit reached, will self-reinvoke');
            shouldContinue = false;
          }
        }
        
        // Self-reinvoke if more work to do
        if (state!.subCategoryIndex < allSubCategories.length) {
          console.log('[diagnose-focus] 🔄 Self-reinvoking to continue...');
          
          // Call self (internal call without JWT, using service apikey)
          const { error: reinvokeError } = await supabase.functions.invoke('diagnose-focus', {
            body: {
              imageBase64,
              category,
              language,
              maxIterations: validatedMaxIterations,
              jobId
            },
            headers: { apikey: supabaseKey }
          });
          
          if (reinvokeError) {
            console.error('[diagnose-focus] Failed to self-reinvoke:', reinvokeError);
            await logDiagnostic(supabase, jobId!, 'error', 'Failed to self-reinvoke', { error: reinvokeError.message });
          } else {
            console.log('[diagnose-focus] ✅ Self-reinvoke successful');
          }
        }
        
      } catch (error: unknown) {
        console.error('[diagnose-focus] Chunk processing error:', error);

        await supabase.from('diagnostic_jobs').update({
          status: 'failed',
          error_message: error instanceof Error ? error.message : 'Unknown error during processing',
          updated_at: new Date().toISOString()
        }).eq('id', jobId);
      }
    };

    // Start background processing
    try {
      const rt = (globalThis as unknown as Record<string, unknown>).EdgeRuntime as { waitUntil?: (p: Promise<void>) => void } | undefined;
      if (rt && typeof rt.waitUntil === 'function') {
        rt.waitUntil(processChunk());
      } else {
        processChunk();
      }
    } catch {
      processChunk();
    }
    
    return new Response(
      JSON.stringify({ 
        jobId,
        status: existingJobId ? 'resumed' : 'started',
        message: existingJobId ? 'Job resumed' : 'Diagnostic started'
      }),
      { 
        status: 202, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error: unknown) {
    console.error('[diagnose-focus] Error:', error);
    // 🔐 VF.1: Generic error message — never leak stack traces or internal details to client
    return new Response(
      JSON.stringify({ error: 'Diagnostic failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
