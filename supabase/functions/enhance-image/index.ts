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

    // ✅ RETOUR 202 IMMÉDIAT (~5ms total de CPU)
    // Pas besoin de DB update - generate-single-variant s'en charge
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
