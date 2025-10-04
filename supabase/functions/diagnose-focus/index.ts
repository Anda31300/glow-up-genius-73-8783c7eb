import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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
  score: number;
  delta: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  timestamp: string;
}

interface SubCategoryDerivativeResult {
  subCategory: string;
  derivative: string;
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
    const { imageBase64, category, language = 'en', maxIterations = 5 } = await req.json();
    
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

    console.log('[diagnose-focus] ✅ Admin user authenticated:', user.id);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const startTime = Date.now();
    const rawLogs: string[] = [];
    const results: SubCategoryDerivativeResult[] = [];
    const validatedMaxIterations = Math.min(Math.max(maxIterations, 1), 5);
    const TIMEOUT_MS = 20 * 60 * 1000; // 20 minutes

    // Get sub-categories and derivatives
    const allSubCategories = subCategoriesMap[category] || [];
    const derivatives = derivativesMap[category] || ['General'];

    if (allSubCategories.length === 0) {
      throw new Error(`No sub-categories found for category: ${category}`);
    }

    const totalTests = allSubCategories.length * derivatives.length * validatedMaxIterations;
    
    console.log(`[diagnose-focus] 🎯 Testing: ${category}`);
    console.log(`[diagnose-focus] 📊 ${allSubCategories.length} sub-categories × ${derivatives.length} derivatives × ${validatedMaxIterations} iterations = ${totalTests} total tests`);

    rawLogs.push(`=== DIAGNOSTIC START: ${category} ===`);
    rawLogs.push(`Timestamp: ${new Date().toISOString()}`);
    rawLogs.push(`Sub-categories: ${allSubCategories.join(', ')}`);
    rawLogs.push(`Derivatives: ${derivatives.join(', ')}`);
    rawLogs.push(`Max iterations: ${validatedMaxIterations}`);
    rawLogs.push('');

    // Analyze original image first
    console.log('[diagnose-focus] Analyzing original image...');
    const originalAnalysisResponse = await supabase.functions.invoke('analyze-image', {
      body: {
        imageBase64,
        category,
        subCategory: allSubCategories[0],
        derivatives: [derivatives[0]],
        language,
      },
      headers: { authorization: authHeader! }
    });

    if (originalAnalysisResponse.error) {
      throw new Error('Failed to analyze original image');
    }

    const originalScore = originalAnalysisResponse.data.score || 7.0;
    console.log(`[diagnose-focus] Original score: ${originalScore.toFixed(2)}`);
    rawLogs.push(`Original Score: ${originalScore.toFixed(2)}\n`);

    // TRIPLE NESTED LOOP
    let testCounter = 0;
    
    for (const subCategory of allSubCategories) {
      for (const derivative of derivatives) {
        // Check timeout
        if (Date.now() - startTime > TIMEOUT_MS) {
          console.warn('[diagnose-focus] ⏱️ Timeout reached, stopping early');
          rawLogs.push('\n⚠️ TIMEOUT: Diagnostic stopped early');
          break;
        }

        console.log(`[diagnose-focus] 🔍 Testing: ${subCategory} × ${derivative}`);
        rawLogs.push(`\n========================================`);
        rawLogs.push(`SUB-CATEGORY: ${subCategory} | DERIVATIVE: ${derivative}`);
        rawLogs.push(`========================================`);
        
        const iterations: IterationResult[] = [];
        let previousScore = originalScore;
        let previousImageBase64 = `data:image/jpeg;base64,${imageBase64}`;
        
        // ITERATIONS WITH VALIDATED MAX
        for (let i = 1; i <= validatedMaxIterations; i++) {
          testCounter++;
          console.log(`[diagnose-focus] 🔄 Test ${testCounter}/${totalTests}: Iteration ${i}/${validatedMaxIterations}`);
          rawLogs.push(`\n--- ITERATION ${i}/${validatedMaxIterations} ---`);
          
          try {
            // Generate variant
            const variantPayload = {
              model: 'google/gemini-2.5-flash-image-preview',
              messages: [{
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Enhance this ${category} image focusing on ${subCategory} for ${derivative} use case. Iteration ${i}/5. Make subtle but noticeable improvements while preserving the subject's identity and core characteristics.`
                  },
                  {
                    type: 'image_url',
                    image_url: { url: previousImageBase64 }
                  }
                ]
              }],
              modalities: ['image', 'text']
            };
            
            const variantData = await callAIWithRetry(variantPayload, LOVABLE_API_KEY);
            const generatedImageUrl = variantData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
            
            if (!generatedImageUrl) {
              throw new Error('No image generated');
            }
            
            // Analyze variant
            const analysisResponse = await supabase.functions.invoke('analyze-image', {
              body: {
                imageBase64: generatedImageUrl.split(',')[1],
                category,
                subCategory,
                derivatives: [derivative],
                language,
              },
              headers: { authorization: authHeader! }
            });
            
            if (analysisResponse.error) {
              throw new Error('Analysis failed');
            }
            
            const analysis = analysisResponse.data;
            const currentScore = analysis.score || 0;
            const delta = currentScore - previousScore;
            
            const iterResult: IterationResult = {
              iterationNumber: i,
              score: parseFloat(currentScore.toFixed(2)),
              delta: parseFloat(delta.toFixed(2)),
              theme_relevance: analysis.theme_relevance || 0,
              technical_quality: analysis.technical_quality || 0,
              aesthetic_appeal: analysis.aesthetic_appeal || 0,
              identity_preservation: analysis.identity_preservation || 0,
              timestamp: new Date().toISOString()
            };
            
            iterations.push(iterResult);
            
            // Ultra-detailed logs
            rawLogs.push(`Score: ${currentScore.toFixed(2)} (${delta > 0 ? '+' : ''}${delta.toFixed(2)})`);
            rawLogs.push(`  Theme Relevance:       ${(analysis.theme_relevance || 0).toFixed(2)}`);
            rawLogs.push(`  Technical Quality:     ${(analysis.technical_quality || 0).toFixed(2)}`);
            rawLogs.push(`  Aesthetic Appeal:      ${(analysis.aesthetic_appeal || 0).toFixed(2)}`);
            rawLogs.push(`  Identity Preservation: ${(analysis.identity_preservation || 0).toFixed(2)}`);
            
            console.log(`[diagnose-focus] ✅ Iter ${i}: ${currentScore.toFixed(2)} (${delta > 0 ? '+' : ''}${delta.toFixed(2)})`);
            
            // Prepare for next iteration
            previousScore = currentScore;
            previousImageBase64 = generatedImageUrl;
            
            // Rate limiting
            await new Promise(resolve => setTimeout(resolve, 300));
            
          } catch (error) {
            console.error(`[diagnose-focus] ❌ Error at iteration ${i}:`, error);
            rawLogs.push(`❌ ERROR: ${error instanceof Error ? error.message : 'Unknown error'}`);
            
            iterations.push({
              iterationNumber: i,
              score: previousScore,
              delta: 0,
              theme_relevance: 0,
              technical_quality: 0,
              aesthetic_appeal: 0,
              identity_preservation: 0,
              timestamp: new Date().toISOString(),
            });
            
            break; // Skip to next derivative
          }
        }
        
        // Detect status and plateau
        const status = detectStatus(iterations);
        const plateauAt = detectPlateauIteration(iterations);
        const bestIter = iterations.reduce((best, curr) => 
          curr.score > best.score ? curr : best, iterations[0]);
        
        rawLogs.push(`\nSTATUS: ${status.toUpperCase()}`);
        if (plateauAt) rawLogs.push(`PLATEAU DETECTED AT: Iteration ${plateauAt}`);
        rawLogs.push(`BEST SCORE: ${bestIter.score.toFixed(2)} at Iteration ${bestIter.iterationNumber}`);
        
        results.push({
          subCategory,
          derivative,
          iterations,
          status,
          plateauAt,
          bestIteration: bestIter.iterationNumber,
          bestScore: bestIter.score
        });
      }
    }

    const executionTime = ((Date.now() - startTime) / 1000).toFixed(1);
    rawLogs.push(`\n=== DIAGNOSTIC COMPLETE ===`);
    rawLogs.push(`Total execution time: ${executionTime}s`);
    rawLogs.push(`Tests completed: ${testCounter}/${totalTests}`);

    // Calculate summary
    const totalCombinations = results.length;
    const improving = results.filter(r => r.status === 'improving').length;
    const plateau = results.filter(r => r.status === 'plateau').length;
    const regressing = results.filter(r => r.status === 'regressing').length;
    
    const plateauIterations = results
      .filter(r => r.plateauAt !== undefined)
      .map(r => r.plateauAt!);
    const avgPlateauIteration = plateauIterations.length > 0
      ? plateauIterations.reduce((a, b) => a + b, 0) / plateauIterations.length
      : 0;

    console.log('[diagnose-focus] ✅ Diagnostic complete');
    console.log(`[diagnose-focus] 📊 Summary: ${improving} improving, ${plateau} plateau, ${regressing} regressing`);

    return new Response(
      JSON.stringify({
        categoryTested: category,
        language,
        totalTests: testCounter,
        executionTime: `${executionTime}s`,
        results,
        summary: {
          totalCombinations,
          improving,
          plateau,
          regressing,
          avgPlateauIteration
        },
        rawLogs
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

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
