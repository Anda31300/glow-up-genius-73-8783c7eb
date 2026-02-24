import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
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
    const body = await req.json();
    
    // ✅ SECURITY: Validate input with proper constraints
    const amount = body.amount ?? 10;
    
    // Validate amount is a positive integer within reasonable bounds
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 || amount > 1000 || !Number.isInteger(amount)) {
      console.error('[refund-credits] Invalid amount:', amount);
      return new Response(
        JSON.stringify({ error: 'Invalid amount: must be a positive integer between 1 and 1000' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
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

    // ✅ SECURITY: Verify admin authorization before allowing refunds
    const { data: isAdmin, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });

    if (roleError) {
      console.error('[refund-credits] Role check error:', roleError);
      return new Response(
        JSON.stringify({ error: 'Authorization check failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!isAdmin) {
      console.error('[refund-credits] Unauthorized access attempt by user:', user.id);
      return new Response(
        JSON.stringify({ error: 'Unauthorized: Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[refund-credits] Admin ${user.id} refunding ${amount} credits`);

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
