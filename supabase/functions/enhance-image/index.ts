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
    const { imageBase64, category, subCategory, advice } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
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
    const isAdmin = profile.role === 'admin';
    if (!isAdmin && profile.credits <= 0) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits. Please purchase more credits or upgrade your plan.' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Build enhancement prompts - 3 variations
    const variations = [
      {
        name: "Professional",
        prompt: `Improve this ${category} - ${subCategory} image with SUBTLE professional enhancements: ${advice || 'Better lighting, improved colors, enhanced clarity'}. IMPORTANT: Keep the same subject, same composition, same scene - only enhance the existing photo quality. Do NOT change objects or replace the scene.`
      },
      {
        name: "Artistic", 
        prompt: `Improve this ${category} - ${subCategory} image with SUBTLE artistic style: ${advice || 'Creative lighting, enhanced mood, artistic color grading'}. IMPORTANT: Keep the same subject, same composition, same scene - only enhance the existing photo aesthetically. Do NOT change objects or replace the scene.`
      },
      {
        name: "Natural",
        prompt: `Improve this ${category} - ${subCategory} image with SUBTLE natural enhancement: ${advice || 'Soft natural lighting, authentic colors, gentle improvements'}. IMPORTANT: Keep the same subject, same composition, same scene - only improve photo quality naturally. Do NOT change objects or replace the scene.`
      }
    ];

    console.log('Generating 3 enhancement variations...');

    // Generate all 3 variations in parallel
    const enhancementPromises = variations.map(async (variation) => {
      const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image-preview',
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: variation.prompt },
                { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
              ]
            }
          ],
          modalities: ['image', 'text']
        }),
      });

      if (!aiResponse.ok) {
        const errorText = await aiResponse.text();
        console.error(`AI error for ${variation.name}:`, aiResponse.status, errorText);
        throw new Error(`AI error for ${variation.name}: ${aiResponse.status} - ${errorText}`);
      }

      const aiData = await aiResponse.json();
      console.log(`AI response for ${variation.name}:`, JSON.stringify(aiData).substring(0, 200));
      
      const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      
      if (!imageUrl) {
        console.error(`No image in response for ${variation.name}:`, JSON.stringify(aiData));
        throw new Error(`No image returned for ${variation.name}`);
      }

      return {
        name: variation.name,
        imageUrl
      };
    });

    const enhancedImages = await Promise.all(enhancementPromises);
    
    console.log('Successfully generated 3 variations');

    // Deduct credits if not admin (10 credits for 3 versions)
    if (!isAdmin) {
      await supabase
        .from('profiles')
        .update({ credits: profile.credits - 10 })
        .eq('id', user.id);
    }

    return new Response(
      JSON.stringify({ 
        enhancedImages: enhancedImages.map(img => ({
          name: img.name,
          url: img.imageUrl
        }))
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in enhance-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
