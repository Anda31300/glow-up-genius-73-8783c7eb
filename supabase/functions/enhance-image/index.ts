// 🚀 ULTIMATE FIX - CPU timeout solution for Supabase free plan
// This function ONLY returns 202 and triggers worker
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

serve(async (req) => {
  console.log("[enhance-image] 🚀 ULTIMATE FIX - V5: " + new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { historyId, imageBase64 } = body;

    // ✅ VALIDATION ULTRA-MINIMALE (~5ms)
    if (!historyId || !imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const authHeader = req.headers.get('authorization');

    // ✅ STOCKAGE DES PARAMÈTRES + STATUS (~15ms)
    const { error: updateError } = await supabase
      .from('history')
      .update({
        processing_status: 'ready_for_worker',
        processing_params: body, // Stocke TOUS les paramètres pour le worker
        processing_auth: authHeader, // Stocke le JWT pour le worker
        updated_at: new Date().toISOString()
      })
      .eq('id', historyId);

    if (updateError) {
      console.error('[enhance-image] Failed to update status:', updateError);
    }

    // ✅ RETOUR 202 IMMÉDIAT (~15ms total de CPU)
    console.log('[enhance-image] ✅ Returning 202 immediately');

    return new Response(
      JSON.stringify({
        success: true,
        asyncMode: true,
        historyId,
        message: 'Parameters stored. Call process-enhancement to start generation.',
        nextStep: {
          function: 'process-enhancement',
          params: { historyId }
        }
      }),
      {
        status: 202,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('[enhance-image] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
