import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Fonction pour calculer le hash SHA-256 d'une image
async function computeImageHash(base64Image: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(base64Image);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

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
    const authHeader = req.headers.get('authorization');
    console.log('[analyze-image] Auth header present:', !!authHeader);
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError) {
      console.error('[analyze-image] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!user) {
      console.error('[analyze-image] No user found');
      return new Response(
        JSON.stringify({ error: 'User not authenticated. Please log in.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[analyze-image] User authenticated:', user.id);

    // Check user's profile and credits (only freemium users need credits for analysis)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[analyze-image] Profile error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      console.error('[analyze-image] No profile found for user:', user.id);
      return new Response(
        JSON.stringify({ error: 'User profile not found. Please contact support.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check credits: only freemium users need 1 credit per analysis
    const isAdmin = profile.role === 'admin';
    const isFreemium = profile.subscription_status === 'freemium';
    console.log('[analyze-image] User role:', profile.role, 'isAdmin:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);
    
    if (!isAdmin && isFreemium && profile.credits < 1) {
      const remainingCredits = profile.credits;
      console.log('[analyze-image] Insufficient credits. Freemium user has:', remainingCredits);
      return new Response(
        JSON.stringify({ 
          error: `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each analysis requires 1 credit. Please upgrade your plan to continue.`
        }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculer le hash de l'image pour le cache
    const imageHash = await computeImageHash(imageBase64);
    console.log('[analyze-image] Image hash:', imageHash.substring(0, 16) + '...');

    // Chercher dans le cache
    const { data: cachedAnalysis, error: cacheError } = await supabase
      .from('image_analysis_cache')
      .select('*')
      .eq('image_hash', imageHash)
      .eq('category', category)
      .eq('sub_category', subCategory)
      .maybeSingle();

    if (cacheError) {
      console.error('[analyze-image] Cache lookup error:', cacheError);
      // Continue sans cache en cas d'erreur
    }

    if (cachedAnalysis) {
      console.log('[analyze-image] ✅ Cache HIT - Returning cached analysis');
      
      // Déduire 1 crédit même pour le cache (analyse = crédit)
      if (!isAdmin && isFreemium) {
        await supabase
          .from('profiles')
          .update({ credits: profile.credits - 1 })
          .eq('id', user.id);
        console.log('Deducted 1 credit (cached result)');
      }
      
      return new Response(
        JSON.stringify({
          score: parseFloat(cachedAnalysis.score),
          explanation: cachedAnalysis.explanation,
          advice: cachedAnalysis.advice,
          cached: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[analyze-image] ❌ Cache MISS - Calling AI');

    // Build prompt based on category and context
    const systemPrompt = `You are an expert image analyst for GlowRate. Your role is to:
1. Rate images on a scale of 1-10 with 0.5 increments (1.0, 1.5, 2.0, 2.5, ..., 9.5, 10.0) based on how well they match their intended category and purpose
2. Always find positive aspects in the image
3. Provide constructive, actionable advice for improvement
4. Be concise but comprehensive
5. Score should prioritize matching the category/subcategory/derivatives over pure aesthetics
6. Use half-point precision to provide more accurate ratings
7. CRITICAL: All analysis and advice must focus primarily on the selected Focus: ${subCategory}. Avoid suggestions outside this focus unless necessary.

Category: ${category}
Subcategory (Focus): ${subCategory}
${derivatives?.length ? `Purpose: ${derivatives.join(', ')}` : ''}
${manualSelection ? `Focus Area: User has highlighted a specific area of interest` : ''}

Respond in ${language || 'English'} with a JSON object containing:
{
  "score": <number 1-10 with 0.5 increments, e.g., 7.5>,
  "explanation": "<detailed explanation of the score, highlighting positives, tied to the Focus>",
  "advice": "<specific, actionable tips for improvement strictly tied to the Focus>"
}`;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Call Gemini via Lovable AI
    console.log('Calling Lovable AI Gateway...');
    
    let aiResponse;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 50000); // 50s timeout

      aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          temperature: 0,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: [
                { type: 'text', text: 'Please analyze this image and provide your rating.' },
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
              ]
            }
          ]
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
    } catch (fetchError: any) {
      console.error('AI Gateway fetch error:', fetchError);
      if (fetchError.name === 'AbortError') {
        return new Response(
          JSON.stringify({ error: 'AI analysis timeout. Please try again with a smaller image.' }),
          { status: 504, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Failed to connect to AI service: ${fetchError.message}`);
    }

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

    // Deduct 1 credit only for freemium users (not admin)
    if (!isAdmin && isFreemium) {
      await supabase
        .from('profiles')
        .update({ credits: profile.credits - 1 })
        .eq('id', user.id);
      console.log('Deducted 1 credit from freemium user');
    }

    // Stocker le résultat dans le cache pour les prochaines analyses
    try {
      await supabase
        .from('image_analysis_cache')
        .insert({
          image_hash: imageHash,
          category,
          sub_category: subCategory,
          derivatives: derivatives || [],
          score: result.score,
          explanation: result.explanation,
          advice: result.advice,
          language: language || 'en'
        });
      console.log('[analyze-image] ✅ Result cached successfully');
    } catch (cacheInsertError) {
      console.error('[analyze-image] Failed to cache result:', cacheInsertError);
      // Ne pas bloquer la réponse si le cache échoue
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
