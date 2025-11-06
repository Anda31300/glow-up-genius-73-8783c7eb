/**
 * DEPRECATED: This function is no longer used.
 * The queuing system has been removed in favor of direct error handling.
 * Kept for backwards compatibility only.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

serve(async (req) => {
  // ✅ SECURITY FIX: Use dynamic CORS validation instead of wildcard
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('[process-analysis-queue] Starting queue processing...');

    // Get pending jobs (limit to 5 per invocation to avoid timeout)
    const { data: pendingJobs, error: fetchError } = await supabase
      .from('analysis_queue')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(5);

    if (fetchError) {
      console.error('[process-analysis-queue] Failed to fetch jobs:', fetchError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch pending jobs' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!pendingJobs || pendingJobs.length === 0) {
      console.log('[process-analysis-queue] No pending jobs found');
      return new Response(
        JSON.stringify({ message: 'No pending jobs', processed: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[process-analysis-queue] Found ${pendingJobs.length} pending jobs`);

    let successCount = 0;
    let failCount = 0;

    // Process each job
    for (const job of pendingJobs) {
      try {
        // Mark as processing
        await supabase
          .from('analysis_queue')
          .update({ status: 'processing' })
          .eq('id', job.id);

        console.log(`[process-analysis-queue] Processing job ${job.id}...`);

        // Call analyze-image with internal credentials (no credit deduction)
        const analysisResponse = await supabase.functions.invoke('analyze-image', {
          body: {
            imageUrl: job.image_url,
            category: job.category,
            subCategory: job.sub_category,
            derivatives: job.derivatives,
            language: job.language,
            enhancementMode: 'auto',
            scoringMode: 'faithful',
            variantIndex: 0,
            iterationCount: 0,
          },
        });

        if (analysisResponse.error) {
          throw new Error(analysisResponse.error.message);
        }

        const result = analysisResponse.data;

        // Check if analysis succeeded
        if (result && (result.score || result.final_score)) {
          // Update job as completed with result
          await supabase
            .from('analysis_queue')
            .update({
              status: 'completed',
              result: result,
            })
            .eq('id', job.id);

          console.log(`[process-analysis-queue] ✅ Job ${job.id} completed successfully`);
          successCount++;
        } else {
          throw new Error('Invalid response from analysis service');
        }

      } catch (error: any) {
        console.error(`[process-analysis-queue] ❌ Job ${job.id} failed:`, error.message);
        
        // Update job as failed with error log
        await supabase
          .from('analysis_queue')
          .update({
            status: 'failed',
            error_log: {
              message: error.message,
              timestamp: new Date().toISOString(),
            },
          })
          .eq('id', job.id);

        failCount++;
      }
    }

    console.log(`[process-analysis-queue] Processing complete: ${successCount} succeeded, ${failCount} failed`);

    return new Response(
      JSON.stringify({
        message: 'Queue processing complete',
        processed: pendingJobs.length,
        succeeded: successCount,
        failed: failCount,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('[process-analysis-queue] Fatal error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
