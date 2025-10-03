import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { amount = 10 } = await req.json();
    
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      console.error('[refund-credits] Authentication failed:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[refund-credits] Refunding ${amount} credits to user ${user.id}`);

    // Get current credits first
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[refund-credits] Failed to fetch profile:', profileError);
      throw profileError;
    }

    // Increment credits
    const newCredits = profile.credits + amount;
    const { data, error } = await supabase
      .from('profiles')
      .update({ credits: newCredits })
      .eq('id', user.id)
      .select('credits')
      .single();

    if (error) {
      console.error('[refund-credits] Error:', error);
      throw error;
    }

    console.log(`[refund-credits] Refund successful. New balance: ${data.credits}`);

    return new Response(
      JSON.stringify({ success: true, newBalance: data.credits }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[refund-credits] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Refund failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
