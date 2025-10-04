import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";
import { getIntensityParameters, formatIntensityForPrompt } from "../_shared/intensityMatrix.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes
const MAX_CONSECUTIVE_ERRORS = 5;

// Log edge shutdowns for diagnostics
addEventListener('beforeunload', (ev: any) => {
  try {
    // Some environments may not include detail
    const reason = (ev as any)?.detail?.reason || 'unknown';
    console.log('Function shutdown due to:', reason);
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

interface IterationResult {
  iterationNumber: number;
  imageUrl: string;
  score: number;
  delta: number;
  fallback?: boolean;  // STEP 4: Track if fallback score was used
  analysis: {
    theme_relevance: number;
    technical_quality: number;
    aesthetic_appeal: number;
    identity_preservation: number;
  };
}

interface SubCategoryDerivativeResult {
  subCategory: string;
  derivative: string;
  mode: 'intense' | 'balanced' | 'subtle';
  iterations: IterationResult[];
  status: 'improving' | 'plateau' | 'regressing' | 'error';
  plateauAt?: number;
  bestIteration?: number;
  bestScore?: number;
}

// Detect status based on iteration deltas
function detectStatus(iterations: IterationResult[]): 'improving' | 'plateau' | 'regressing' | 'error' {
  if (iterations.length === 0) return 'error';
  
  const deltas = iterations.map(it => it.delta);
  
  // Regression: delta négatif significatif (<-0.15) avant iter 5
  const hasRegression = deltas.slice(0, 4).some(d => d < -0.15);
  if (hasRegression) return 'regressing';
  
  // Plateau: 2 deltas consécutifs faibles (|-delta| < 0.05)
  let plateauCount = 0;
  for (let i = 1; i < deltas.length; i++) {
    if (Math.abs(deltas[i]) < 0.05) {
      plateauCount++;
      if (plateauCount >= 2) return 'plateau';
    } else {
      plateauCount = 0;
    }
  }
  
  // Improving: continue à progresser
  const lastThreeDeltas = deltas.slice(-3);
  const isImproving = lastThreeDeltas.some(d => d > 0.05);
  return isImproving ? 'improving' : 'plateau';
}

// Detect at which iteration plateau starts
function detectPlateauIteration(iterations: IterationResult[]): number | undefined {
  const deltas = iterations.map(it => it.delta);
  
  let plateauCount = 0;
  for (let i = 1; i < deltas.length; i++) {
    if (Math.abs(deltas[i]) < 0.05) {
      plateauCount++;
      if (plateauCount >= 2) {
        return i; // Première itération du plateau
      }
    } else {
      plateauCount = 0;
    }
  }
  
  return undefined;
}

// 🛡️ PHASE 2: Circuit Breaker (STEP 2: Reduced from 5 to 2 retries)
async function analyzeWithRetry(
  supabase: any,
  payload: any,
  authHeader: string,
  maxRetries = 2  // ← STEP 2: Reduced from 5 to 2 for faster failures
): Promise<any> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const backoff = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
      const jitter = Math.random() * 500;
      
      const response = await supabase.functions.invoke('analyze-image', {
        body: payload,
        headers: { authorization: authHeader }
      });
      
      if (response.error) {
        const statusCode = response.error.status || 0;
        const isInfraError = statusCode === 520 || statusCode === 503;
        
        console.error(`[analyze-retry] Attempt ${attempt}/${maxRetries} failed:`, {
          message: response.error.message,
          status: statusCode,
          isInfraError
        });
        
        // For infrastructure errors (520, 503), wait longer and retry
        if (isInfraError && attempt < maxRetries) {
          const infraBackoff = 5000 + Math.random() * 5000; // 5-10s
          console.warn(`[analyze-retry] Infrastructure error, retrying in ${(infraBackoff/1000).toFixed(1)}s...`);
          await new Promise(resolve => setTimeout(resolve, infraBackoff));
          continue;
        }
        
        if (attempt < maxRetries) {
          console.warn(`[analyze-retry] Retrying in ${backoff + jitter}ms...`);
          await new Promise(resolve => setTimeout(resolve, backoff + jitter));
          continue;
        }
        
        // Max retries reached - return fallback instead of throwing
        console.warn('[analyze-retry] ⚠️ Max retries reached, returning fallback score 5.0');
        return {
          final_score: 5.0,
          score: 5.0,
          theme_relevance: 5.0,
          technical_quality: 5.0,
          aesthetic_appeal: 5.0,
          identity_preservation: 5.0,
          explanation: 'Analysis unavailable (infrastructure error)',
          advice: 'Retry recommended',
          fallback: true
        };
      }
      
      const analysis = response.data;
      
      // VALIDATION STRICTE
      if (!analysis || typeof analysis.final_score !== 'number') {
        console.error('[analyze-retry] Invalid analysis data:', analysis);
        throw new Error('Invalid analysis response - missing final_score');
      }
      
      if (analysis.final_score === 0) {
        console.warn('[analyze-retry] Score is 0 - potential error');
      }
      
      if (!analysis.score) {
        analysis.score = analysis.final_score;
      }
      
      return analysis;
      
    } catch (error: any) {
      console.error(`[analyze-retry] Attempt ${attempt}/${maxRetries} exception:`, error.message);
      
      if (attempt === maxRetries) {
        // Return fallback instead of throwing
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
      
      const backoff = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
      const jitter = Math.random() * 500;
      console.warn(`[analyze-retry] Retrying in ${backoff + jitter}ms...`);
      await new Promise(resolve => setTimeout(resolve, backoff + jitter));
    }
  }
}

// AI call with retry logic for rate limiting
async function callAIWithRetry(payload: any, apiKey: string, maxRetries = 3): Promise<any> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });
      
      if (response.status === 429) {
        console.warn(`[AI] Rate limit hit (attempt ${attempt}/${maxRetries}), waiting ${attempt * 2}s...`);
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        continue;
      }
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`AI API error: ${response.status} - ${errorText}`);
      }
      
      return await response.json();
      
    } catch (error) {
      if (attempt === maxRetries) throw error;
      console.warn(`[AI] Attempt ${attempt} failed, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, category, language = 'en', maxIterations = 5, resumeFromJobId } = await req.json();
    
    if (!imageBase64 || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check admin authentication with secure RPC
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Secure admin check using RPC
    const { data: isAdmin, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });

    if (roleError || !isAdmin) {
      console.error('[diagnose-focus] Admin check failed:', roleError);
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const validatedMaxIterations = Math.min(Math.max(maxIterations || 5, 1), 10);
    
    console.log('[diagnose-focus] ✅ Admin user authenticated:', user.id);
    
    // ================== RESUME MODE CHECK ==================
    let resumedResults: SubCategoryDerivativeResult[] = [];
    let resumedCompletedSubCategories: string[] = [];
    let completedCombinationsSet = new Set<string>();
    
    if (resumeFromJobId) {
      console.log(`[diagnose-focus] 🔄 RESUME MODE: Loading from job ${resumeFromJobId}`);
      
      const { data: oldJob, error: oldJobError } = await supabase
        .from('diagnostic_jobs')
        .select('results')
        .eq('id', resumeFromJobId)
        .single();
      
      if (!oldJobError && oldJob && oldJob.results) {
        const oldResults = oldJob.results;
        
        if (oldResults.inProgress && oldResults.partialResults) {
          resumedResults = oldResults.partialResults;
          resumedCompletedSubCategories = oldResults.completedSubCategories || [];
          
          // 🔧 PHASE 3: Granular resume by iteration, not just sub-category
          // Build set of completed combinations: "subCat|deriv|mode|iter"
          for (const result of resumedResults) {
            for (const iter of result.iterations) {
              const key = `${result.subCategory}|${result.derivative}|${result.mode}|${iter.iterationNumber}`;
              completedCombinationsSet.add(key);
            }
          }
          
          console.log(`[diagnose-focus] ✅ Resumed ${resumedResults.length} partial results, ${completedCombinationsSet.size} iterations to skip`);
        } else if (oldResults.results) {
          // Fully completed job - load all results
          resumedResults = oldResults.results;
          for (const result of resumedResults) {
            const key = `${result.subCategory}|${result.derivative}|${result.mode}`;
            completedCombinationsSet.add(key);
          }
          console.log(`[diagnose-focus] ✅ Resumed ${resumedResults.length} completed results`);
        }
      }
    }
    
    // ================== CLEANUP OLD RUNNING JOBS ==================
    // Mark any old "running" jobs for this user as failed (>25 min old)
    const { data: oldJobs } = await supabase
      .from('diagnostic_jobs')
      .select('id, created_at')
      .eq('user_id', user.id)
      .eq('status', 'running');
    
    if (oldJobs && oldJobs.length > 0) {
      const now = Date.now();
      const MAX_JOB_AGE = 25 * 60 * 1000; // 25 minutes
      
      for (const job of oldJobs) {
        const jobAge = now - new Date(job.created_at).getTime();
        if (jobAge > MAX_JOB_AGE) {
          console.warn(`[diagnose-focus] Marking stale job as failed: ${job.id}`);
          await supabase
            .from('diagnostic_jobs')
            .update({
              status: 'failed',
              error_message: 'Stale job auto-failed - exceeded maximum duration'
            })
            .eq('id', job.id);
        }
      }
    }
    
    // Create job ID and insert into database
    const jobId = crypto.randomUUID();
    const startTime = Date.now();
    
    const results: SubCategoryDerivativeResult[] = [...resumedResults];
    const rawLogs: any[] = [];
    
    // Calculate total tests with modes
    const allSubCategories = subCategoriesMap[category] || [];
    const derivatives = derivativesMap[category] || [];
    const modes: ('intense' | 'balanced' | 'subtle')[] = ['intense', 'balanced', 'subtle'];
    
    const totalTests = allSubCategories.length * derivatives.length * modes.length * validatedMaxIterations;
    
    // Insert job into database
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
        progress_total: totalTests
      });
    
    if (insertError) {
      console.error('[diagnose-focus] Failed to create job:', insertError);
      throw new Error('Failed to create diagnostic job');
    }
    
    console.log(`[diagnose-focus] Job created: ${jobId}`);
    console.log(`[diagnose-focus] 📊 ${allSubCategories.length} sub-categories × ${derivatives.length} derivatives × ${modes.length} modes × ${validatedMaxIterations} iterations = ${totalTests} total tests`);
    
    // Return job ID immediately (202 Accepted)
    const response = new Response(
      JSON.stringify({ jobId, status: 'started', totalTests }),
      { 
        status: 202,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
    
    // Continue processing in background
    const processJob = async () => {
      try {
        const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
        if (!LOVABLE_API_KEY) {
          throw new Error('LOVABLE_API_KEY not configured');
        }

        // Step 1: Analyze original image with robustness
        console.log('[diagnose-focus] Analyzing original image...');
        console.log(`[diagnose-focus] 🎯 Testing: ${category}`);

        let originalScore = 5.0; // Fallback score
        let originalAnalysisFallback = false;
        try {
          const originalAnalysis = await analyzeWithRetry(
            supabase,
            {
              imageBase64: imageBase64,
              category,
              subCategory: allSubCategories[0],
              derivatives: [derivatives[0]],
              language
            },
            authHeader!,
            2 // STEP 2: Reduced to 2 retries
          );
          
          originalScore = originalAnalysis.score;
          originalAnalysisFallback = originalAnalysis.fallback || false;
          console.log(`[diagnose-focus] Original score: ${originalScore.toFixed(2)}`);
          
          // STEP 4: Log fallback if used
          if (originalAnalysisFallback) {
            rawLogs.push({
              timestamp: new Date().toISOString(),
              level: 'warning',
              message: 'Original analysis used fallback score',
              score: originalScore,
              fallback: true
            });
          }
        } catch (error: any) {
          console.error('[diagnose-focus] ⚠️ Initial analysis failed, using fallback score 5.0:', error.message);
          originalAnalysisFallback = true;
          rawLogs.push({
            type: 'initial_analysis_error',
            error: error.message,
            fallback_score: 5.0,
            timestamp: new Date().toISOString(),
            fallback: true
          });
          // Continue with fallback score instead of failing entire job
        }
        
        // Step 2: Run diagnostic for each sub-category, derivative, and mode
        // Calculate accurate testCounter from resumed iterations
        let testCounter = 0;
        for (const result of resumedResults) {
          testCounter += result.iterations.length;
        }
        
        let consecutiveErrors = 0;
        const completedSubCategories: string[] = [...resumedCompletedSubCategories];
        let currentSubCategoryDerivativesDone = 0;

        for (const subCategory of allSubCategories) {
          currentSubCategoryDerivativesDone = 0; // Reset for each sub-category
          
          // HEARTBEAT: Update at start of each sub-category
          await supabase.from('diagnostic_jobs').update({
            updated_at: new Date().toISOString()
          }).eq('id', jobId);
          
          for (const derivative of derivatives) {
            for (const mode of modes) {
              // 🔧 PHASE 3: Resume will be checked per iteration below
              const comboBaseKey = `${subCategory}|${derivative}|${mode}`;
              
              // Check timeout
              if (Date.now() - startTime > TIMEOUT_MS) {
                console.warn('[diagnose-focus] ⏱️ Global timeout reached');
                await supabase.from('diagnostic_jobs').update({
                  status: 'failed',
                  error_message: 'Diagnostic timeout (20 min exceeded)',
                  updated_at: new Date().toISOString()
                }).eq('id', jobId);
                return;
              }
              
              console.log(`[diagnose-focus] 🔍 Testing: ${subCategory} × ${derivative} × ${mode.toUpperCase()}`);
              
              const iterations: IterationResult[] = [];
              let currentImageBase64 = imageBase64;
              
              // Get intensity parameters for this mode
              const intensityParams = getIntensityParameters(subCategory, mode);
              const intensityPrompt = formatIntensityForPrompt(intensityParams);

              for (let i = 1; i <= validatedMaxIterations; i++) {
                // 🔧 PHASE 3: Skip completed iterations granularly
                const iterKey = `${subCategory}|${derivative}|${mode}|${i}`;
                if (completedCombinationsSet.has(iterKey)) {
                  console.log(`[diagnose-focus] ⏭️ Skipping completed iteration: ${iterKey}`);
                  continue;
                }
                
                testCounter++;
                console.log(`[diagnose-focus] 🔄 Test ${testCounter}/${totalTests}: Iteration ${i}/${validatedMaxIterations}`);
                
                // Update heartbeat before heavy operations
                await supabase.from('diagnostic_jobs').update({
                  updated_at: new Date().toISOString()
                }).eq('id', jobId);
                
                try {
                  // Generate enhanced variant with intensity prompt
                  const variantPayload = {
                    model: 'google/gemini-2.5-flash-image-preview',
                    messages: [
                      {
                        role: 'user',
                        content: [
                          {
                            type: 'text',
                            text: `${intensityPrompt}

Enhance this ${category} image focusing on ${subCategory} for ${derivative} use case in ${mode.toUpperCase()} mode.
Iteration ${i}/${validatedMaxIterations}.

Apply the intensity parameters specified above while preserving the original composition and identity of the subject.`
                          },
                          {
                            type: 'image_url',
                            image_url: {
                              url: `data:image/jpeg;base64,${currentImageBase64}`
                            }
                          }
                        ]
                      }
                    ],
                    modalities: ['image', 'text']
                  };

                  const variantData = await callAIWithRetry(variantPayload, LOVABLE_API_KEY);
                  const generatedImageUrl = variantData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
                  
                  if (!generatedImageUrl) {
                    throw new Error('No image generated');
                  }
                  
                  // Analyze the variant with retry
                  const analysis = await analyzeWithRetry(
                    supabase,
                    {
                      imageBase64: generatedImageUrl.split(',')[1],
                      category,
                      subCategory,
                      derivatives: [derivative],
                      language
                    },
                    authHeader!
                  );

                  const score = analysis.score;
                  const delta = i === 1 ? score - originalScore : score - iterations[i - 2].score;
                  const isFallback = analysis.fallback || false;
                  
                  console.log(`[diagnose-focus] ✅ Iter ${i}: ${score.toFixed(2)} (${delta >= 0 ? '+' : ''}${delta.toFixed(2)})${isFallback ? ' [FALLBACK]' : ''}`);
                  
                  // STEP 4: Log fallback usage
                  if (isFallback) {
                    rawLogs.push({
                      timestamp: new Date().toISOString(),
                      level: 'warning',
                      message: `Fallback score used for ${subCategory} × ${derivative} × ${mode} × Iter ${i}`,
                      score,
                      fallback: true,
                      context: { subCategory, derivative, mode, iteration: i }
                    });
                  }
                  
                  iterations.push({
                    iterationNumber: i,
                    imageUrl: generatedImageUrl,
                    score,
                    delta,
                    fallback: isFallback,  // STEP 4: Track fallback status
                    analysis: {
                      theme_relevance: analysis.theme_relevance,
                      technical_quality: analysis.technical_quality,
                      aesthetic_appeal: analysis.aesthetic_appeal,
                      identity_preservation: analysis.identity_preservation
                    }
                  });
                  
                  currentImageBase64 = generatedImageUrl.split(',')[1];
                  
                  // Reset consecutive errors on success
                  consecutiveErrors = 0;
                  
                  // 🔧 PHASE 3: Save iteration immediately to partial results for granular resume
                  const existingResultIndex = results.findIndex(r => 
                    r.subCategory === subCategory && 
                    r.derivative === derivative && 
                    r.mode === mode
                  );

                  if (existingResultIndex >= 0) {
                    results[existingResultIndex].iterations = [...iterations];
                  } else {
                    results.push({
                      subCategory,
                      derivative,
                      mode,
                      iterations: [...iterations],
                      status: 'improving' // Temporary, will be updated later
                    });
                  }
                  
                  // Update progress + partial results in database
                  await supabase.from('diagnostic_jobs').update({
                    progress_current: testCounter,
                    results: {
                      categoryTested: category,
                      language,
                      inProgress: true,
                      currentSubCategory: subCategory,
                      partialResults: [...results]
                    },
                    updated_at: new Date().toISOString()
                  }).eq('id', jobId);
                  
                } catch (error) {
                  const errorDetails: any = {
                    subCategory,
                    derivative,
                    mode,
                    iteration: i,
                    error: error instanceof Error ? error.message : String(error),
                    timestamp: new Date().toISOString()
                  };
                  
                  // Capture HTTP status if available
                  if ((error as any).status) {
                    errorDetails.statusCode = (error as any).status;
                  }
                  
                  rawLogs.push(errorDetails);
                  
                  consecutiveErrors++;
                  console.error(`[diagnose-focus] ❌ Error at iteration ${i} (${consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS}):`, error);
                  
                  if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
                    console.error(`[diagnose-focus] ❌ Max consecutive errors reached`);
                    
                    // Don't throw - mark job as failed gracefully
                    await supabase.from('diagnostic_jobs').update({
                      status: 'failed',
                      error_message: `Too many consecutive errors (${MAX_CONSECUTIVE_ERRORS})`,
                      updated_at: new Date().toISOString()
                    }).eq('id', jobId);
                    return;
                  }
                  
                  // Check if too many consecutive errors - reset and continue instead of stopping
                  if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
                    console.warn(`[diagnose-focus] ⚠️ ${consecutiveErrors} consecutive errors reached for ${subCategory} × ${derivative} × ${mode}, resetting counter and continuing`);
                    consecutiveErrors = 0;
                  }
                  
                  break; // Skip to next combination
                }
              }

              // Analyze results for this combination
              if (iterations.length > 0) {
                const status = detectStatus(iterations);
                const plateauAt = detectPlateauIteration(iterations);
                
                const bestIter = iterations.reduce((best, curr) => 
                  curr.score > best.score ? curr : best
                );
                
                results.push({
                  subCategory,
                  derivative,
                  mode,
                  iterations,
                  status,
                  plateauAt,
                  bestIteration: bestIter.iterationNumber,
                  bestScore: bestIter.score
                });
              } else {
                // No successful iterations - record as error
                console.warn(`[diagnose-focus] ⚠️ No successful iterations for ${subCategory} × ${derivative} × ${mode}`);
                results.push({
                  subCategory,
                  derivative,
                  mode,
                  iterations: [],
                  status: 'error'
                });
              }
            }
            
            // Derivative completed (all 3 modes) - write partial update
            currentSubCategoryDerivativesDone++;
            console.log(`[diagnose-focus] 📦 Derivative "${derivative}" completed for "${subCategory}" (${currentSubCategoryDerivativesDone}/${derivatives.length})`);
            
            try {
              const { error: derivativeUpdateError } = await supabase.from('diagnostic_jobs').update({
                results: {
                  categoryTested: category,
                  language,
                  inProgress: true,
                  currentSubCategory: subCategory,
                  derivativesDone: currentSubCategoryDerivativesDone,
                  derivativesTotal: derivatives.length,
                  completedSubCategories: [...completedSubCategories],
                  partialResults: [...results]
                },
                updated_at: new Date().toISOString()
              }).eq('id', jobId);
              
              if (derivativeUpdateError) {
                console.warn('[diagnose-focus] ⚠️ Failed to write derivative partial update:', derivativeUpdateError);
              }
            } catch (error) {
              console.warn('[diagnose-focus] ⚠️ Exception writing derivative update:', error);
            }
          }
          
          // Sub-category completed - write partial results to DB
          if (!completedSubCategories.includes(subCategory)) {
            completedSubCategories.push(subCategory);
            console.log(`[diagnose-focus] ✅ Sub-category "${subCategory}" completed (${completedSubCategories.length}/${allSubCategories.length})`);
            
            const { error: partialUpdateError } = await supabase.from('diagnostic_jobs').update({
              results: {
                categoryTested: category,
                language,
                inProgress: true,
                completedSubCategories: [...completedSubCategories],
                partialResults: [...results]
              },
              updated_at: new Date().toISOString()
            }).eq('id', jobId);
            if (partialUpdateError) {
              console.warn('[diagnose-focus] ⚠️ Failed to write partial sub-category results:', partialUpdateError);
            }
          }
        }

        // Step 3: Generate summary and save results
        const executionTime = ((Date.now() - startTime) / 1000).toFixed(2);
        const totalCombinations = results.length;
        const improving = results.filter(r => r.status === 'improving').length;
        const plateau = results.filter(r => r.status === 'plateau').length;
        const regressing = results.filter(r => r.status === 'regressing').length;
        const avgPlateauIteration = results
          .filter(r => r.plateauAt)
          .reduce((sum, r) => sum + (r.plateauAt || 0), 0) / (plateau || 1);
        
        console.log('[diagnose-focus] ✅ Diagnostic complete');
        
        // Save final results to database
        await supabase.from('diagnostic_jobs').update({
          status: 'completed',
          results: {
            categoryTested: category,
            language,
            totalTests: testCounter,
            executionTime: `${executionTime}s`,
            results,
            inProgress: false,
            completedSubCategories: allSubCategories,
            summary: {
              totalCombinations,
              improving,
              plateau,
              regressing,
              avgPlateauIteration: avgPlateauIteration.toFixed(1)
            },
            rawLogs,
            ...(resumeFromJobId ? { resumed: true, prev_job_id: resumeFromJobId } : {})
          },
          progress_current: testCounter,
          updated_at: new Date().toISOString()
        }).eq('id', jobId);
        
      } catch (error: any) {
        console.error('[diagnose-focus] Job processing error:', error);
        
        const errorMsg = error.message || 'Unknown error during processing';
        rawLogs.push({
          type: 'job_fatal_error',
          error: errorMsg,
          timestamp: new Date().toISOString()
        });
        
        await supabase.from('diagnostic_jobs').update({
          status: 'failed',
          error_message: errorMsg,
          updated_at: new Date().toISOString()
        }).eq('id', jobId);
      }
    };
    
    // Start background processing (keep function alive)
    try {
      const rt = (globalThis as any).EdgeRuntime;
      if (rt && typeof rt.waitUntil === 'function') {
        rt.waitUntil(processJob());
      } else {
        processJob();
      }
    } catch {
      processJob();
    }
    
    return response;

  } catch (error: any) {
    console.error('[diagnose-focus] Error:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Diagnostic failed',
        details: error.toString()
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
