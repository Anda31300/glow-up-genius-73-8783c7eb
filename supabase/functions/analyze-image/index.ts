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
    console.log('=== Analyze Image Request Started ===');
    const { imageBase64, category, subCategory, derivatives, manualSelection, language } = await req.json();
    console.log('Request data:', { category, subCategory, derivatives, language, hasImage: !!imageBase64 });
    
    if (!imageBase64 || !category || !subCategory) {
      console.error('Missing required fields:', { hasImage: !!imageBase64, category, subCategory });
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    console.log('Checking authorization...');
    const authHeader = req.headers.get('authorization');
    console.log('Auth header present:', !!authHeader, 'len:', authHeader?.length || 0);

    if (!authHeader) {
      console.error('Auth error: No authorization header');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Decode JWT locally (platform already verified it)
    const token = authHeader.replace('Bearer ', '');
    let userId: string | null = null;
    let tokenRole: string | null = null;
    try {
      const payloadPart = token.split('.')[1];
      const payloadJson = atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(payloadJson);
      userId = payload.sub || payload.user_id || null;
      tokenRole = payload.role || null;
      console.log('JWT decoded role:', tokenRole, 'userId present:', !!userId);
    } catch (e) {
      console.error('Failed to decode JWT:', e);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (tokenRole !== 'authenticated' || !userId) {
      console.error('Auth error: token is not an authenticated user');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('User authenticated:', userId);

    // Create admin client for database operations
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Check user's profile and credits
    console.log('Fetching user profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError || !profile) {
      console.error('Profile error:', profileError?.message || 'No profile found');
      return new Response(
        JSON.stringify({ error: 'Profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('Profile loaded:', { role: profile.role, subscription: profile.subscription_status, ratings: profile.ratings_this_month });

    // Check if user is admin or has ratings left
    const isAdmin = profile.role === 'admin';
    if (!isAdmin) {
      if (profile.subscription_status === 'freemium' && profile.ratings_this_month >= 5) {
        return new Response(
          JSON.stringify({ error: 'Monthly rating limit reached. Please upgrade your plan.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Build prompt based on category and context
    const systemPrompt = `You are an expert image analyst for GlowRate. Your role is to:
1. Rate images on a scale of 1-10 based on how well they match their intended category and purpose
2. Always find positive aspects in the image
3. Provide constructive, actionable advice for improvement
4. Be concise but comprehensive
5. Score should prioritize matching the category/subcategory/derivatives over pure aesthetics

Category: ${category}
Subcategory: ${subCategory}
${derivatives?.length ? `Purpose: ${derivatives.join(', ')}` : ''}
${manualSelection ? `Focus Area: User has highlighted a specific area of interest` : ''}

Respond in ${language || 'English'} with a JSON object containing:
{
  "score": <number 1-10>,
  "explanation": "<detailed explanation of the score, highlighting positives>",
  "advice": "<specific, actionable tips for improvement>"
}`;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Call Gemini via Lovable AI
    console.log('Calling Lovable AI Gateway...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Please analyze this image and provide your rating.' },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
            ]
          }
        ],
        temperature: 0
      }),
    });

    console.log('AI Response status:', aiResponse.status);

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI Gateway error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'AI service rate limit reached. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway error: ${errorText}`);
    }

    const aiData = await aiResponse.json();
    console.log('AI response received, parsing content...');
    const content = aiData.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error('No content in AI response:', JSON.stringify(aiData).substring(0, 200));
      throw new Error('No response from AI');
    }
    console.log('Content preview:', content.substring(0, 100));

    // Parse JSON response
    console.log('Parsing JSON response...');
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    console.log('Analysis result:', { score: result.score });

    // Update user's ratings count if not admin
    if (!isAdmin) {
      if (profile.subscription_status === 'freemium') {
        console.log('Updating ratings count for user...');
        await supabase
          .from('profiles')
          .update({ ratings_this_month: profile.ratings_this_month + 1 })
          .eq('id', userId);
      }
    }

    console.log('=== Analysis completed successfully ===');
    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
