import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getRenderIntensityWeights, getIntensityModeFromEnhancement, RenderMode } from "../_shared/renderIntensityMatrix.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

serve(async (req) => {
  // ✅ SECURITY FIX: Use dynamic CORS validation instead of wildcard
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { imageBase64, areas, focus, advice } = body;
    
    if (!imageBase64 || !focus || !Array.isArray(focus) || focus.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing required data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ✅ SECURITY: Validate input arrays and strings
    if (areas && (!Array.isArray(areas) || areas.length > 10)) {
      return new Response(
        JSON.stringify({ error: 'Invalid areas: must be an array with max 10 elements' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (focus.length > 10) {
      return new Response(
        JSON.stringify({ error: 'Invalid focus: must be an array with max 10 elements' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Validate array element lengths
    if (areas && areas.some((item: any) => typeof item !== 'string' || item.length > 200)) {
      return new Response(
        JSON.stringify({ error: 'Invalid areas: elements must be strings with max 200 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (focus.some((item: any) => typeof item !== 'string' || item.length > 200)) {
      return new Response(
        JSON.stringify({ error: 'Invalid focus: elements must be strings with max 200 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (advice && (typeof advice !== 'string' || advice.length > 1000)) {
      return new Response(
        JSON.stringify({ error: 'Invalid advice: must be a string with max 1000 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check user's profile and credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check credits (admin has unlimited)
    // 🔐 DEFINITIVE FIX: Check admin status using has_role RPC (not profile.role)
    const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    const isAdmin = isAdminData === true;
    if (roleError) {
      console.error('[manual-enhance] Role check error:', roleError);
    }
    console.log('[manual-enhance] Admin check:', isAdmin, 'credits:', profile.credits);
    
    if (!isAdmin && profile.credits < 15) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits. Please purchase more credits or upgrade your plan.' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const GOOGLE_AI_API_KEY = Deno.env.get('GOOGLE_AI_API_KEY');
    if (!GOOGLE_AI_API_KEY) {
      throw new Error('GOOGLE_AI_API_KEY not configured');
    }

    // Build enhancement prompt based on manual selection
    const areasText = areas && areas.length > 0 ? `Focus on: ${areas.join(', ')}. ` : '';
    const focusText = focus.map((f: string) => {
      switch(f) {
        case 'lighting': return 'improve lighting';
        case 'colors': return 'enhance colors';
        case 'sharpness': return 'increase sharpness';
        case 'composition': return 'better composition';
        case 'saturation': return 'adjust saturation';
        default: return f;
      }
    }).join(', ');

    const prompt = `${areasText}Apply these SUBTLE improvements to the image: ${focusText}. ${advice || ''}. IMPORTANT: Keep the same subject, same composition, same scene - only apply the requested enhancements to existing photo.`;

    console.log('Manual enhancement prompt:', prompt);

    // Call Google AI directly
    const { callGeminiImageGeneration } = await import('./_shared/googleAIClient.ts');
    const imageUrl = await callGeminiImageGeneration(prompt, `data:image/jpeg;base64,${imageBase64}`);
    
    if (!imageUrl) {
      console.error('No image in response');
      throw new Error('No image returned from AI');
    }

    // Deduct credits if not admin (15 credits for manual enhancement)
    if (!isAdmin) {
      await supabase
        .from('profiles')
        .update({ credits: profile.credits - 15 })
        .eq('id', user.id);
    }

    return new Response(
      JSON.stringify({ enhancedImage: imageUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in manual-enhance:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});