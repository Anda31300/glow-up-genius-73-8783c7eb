/**
 * PHASE 2.2: Diagnose Scoring Consistency
 *
 * This edge function allows admins to analyze scoring inconsistencies
 * by comparing enhancement series iterations and detecting score anomalies.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hammingDistance } from "../_shared/perceptualHash.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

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
    console.log('=== Diagnose Scoring Request Started ===');
    
    const { historyId, seriesId } = await req.json();
    
    if (!historyId && !seriesId) {
      return new Response(
        JSON.stringify({ error: 'Missing historyId or seriesId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Verify admin access
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    const { data: isAdminData } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    if (!isAdminData) {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Build diagnostic report
    const report: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      inconsistencies: [],
      summary: {
        totalIterations: 0,
        inconsistentIterations: 0,
        maxDelta: 0,
        avgDelta: 0
      }
    };
    
    // Fetch history if provided
    if (historyId) {
      const { data: history, error: historyError } = await supabase
        .from('history')
        .select('*')
        .eq('id', historyId)
        .maybeSingle();
      
      if (historyError || !history) {
        return new Response(
          JSON.stringify({ error: 'History not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      report.history = {
        id: history.id,
        category: history.category,
        subCategory: history.sub_category,
        originalScore: history.score_original,
        finalScore: history.final_score,
        iterations: history.enhancement_iterations
      };
      
      // Find associated series
      const { data: seriesData } = await supabase
        .from('enhancement_series')
        .select('*')
        .eq('user_id', history.user_id)
        .eq('category', history.category)
        .eq('sub_category', history.sub_category)
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (seriesData && seriesData.length > 0) {
        report.series = seriesData[0];
      }
    }
    
    // Fetch series if provided (or already fetched from history)
    let series = report.series;
    if (seriesId && !series) {
      const { data: seriesData, error: seriesError } = await supabase
        .from('enhancement_series')
        .select('*')
        .eq('id', seriesId)
        .maybeSingle();
      
      if (seriesError || !seriesData) {
        return new Response(
          JSON.stringify({ error: 'Series not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      series = seriesData;
      report.series = series;
    }
    
    // Analyze series iterations for inconsistencies
    if (series && series.iterations && Array.isArray(series.iterations)) {
      const iterations = series.iterations;
      report.summary.totalIterations = iterations.length;
      
      let totalDelta = 0;
      let maxDelta = 0;
      
      for (let i = 1; i < iterations.length; i++) {
        const prev = iterations[i - 1];
        const curr = iterations[i];
        
        if (!prev.score || !curr.score) continue;
        
        const prevScore = parseFloat(prev.score);
        const currScore = parseFloat(curr.score);
        const delta = Math.abs(currScore - prevScore);
        
        totalDelta += delta;
        if (delta > maxDelta) maxDelta = delta;
        
        // Check perceptual hash similarity
        const perceptualDistance = prev.perceptual_hash && curr.perceptual_hash 
          ? hammingDistance(prev.perceptual_hash, curr.perceptual_hash)
          : null;
        
        if (delta > 0.2) {
          report.inconsistencies.push({
            iteration: i,
            prevScore,
            currScore,
            delta: parseFloat(delta.toFixed(2)),
            perceptualDistance,
            perceptualHashMatch: perceptualDistance !== null && perceptualDistance <= 5,
            prevImageUrl: prev.image_url,
            currImageUrl: curr.image_url,
            timestamp: curr.date
          });
          report.summary.inconsistentIterations++;
        }
      }
      
      report.summary.maxDelta = parseFloat(maxDelta.toFixed(2));
      report.summary.avgDelta = iterations.length > 1 
        ? parseFloat((totalDelta / (iterations.length - 1)).toFixed(2))
        : 0;
    }
    
    // Add locked weights info
    if (series) {
      report.lockedWeights = series.locked_weights;
      report.lockedModes = {
        render: series.locked_render_mode,
        intensity: series.locked_intensity_mode
      };
    }
    
    console.log('=== Diagnostic completed ===');
    console.log('Inconsistencies found:', report.summary.inconsistentIterations);
    
    return new Response(
      JSON.stringify(report),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error('Error in diagnose-scoring:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});