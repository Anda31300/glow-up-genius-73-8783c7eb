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
    const amount = body.amount;
    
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

    // v16.4: Atomic refund via RPC — eliminates race condition (SELECT FOR UPDATE inside SQL)
    const { data: refundResult, error: rpcError } = await supabase.rpc('refund_credits_atomic', {
      p_user_id: user.id,
      p_amount: amount,
      p_reason: body.reason || 'admin_manual_refund',
      p_operation_id: `refund-admin-${Date.now()}`,
    });

    if (rpcError) {
      console.error('[refund-credits] RPC error:', rpcError);
      throw rpcError;
    }

    const row = Array.isArray(refundResult) ? refundResult[0] : refundResult;
    if (row && !row.success) {
      console.error('[refund-credits] Refund rejected:', row.error_code);
      return new Response(
        JSON.stringify({ error: row.error_code || 'Refund failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[refund-credits] Refund successful. New balance: ${row?.balance_after ?? 'unknown'}`);

    return new Response(
      JSON.stringify({ success: true, newBalance: row?.balance_after }),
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
