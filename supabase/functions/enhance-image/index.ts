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
    const { imageBase64, category, subCategory, advice, isFirstIteration, selectedModel, historyId } = await req.json();
    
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
    const creditsNeeded = isFirstIteration ? 10 : 5;
    if (!isAdmin && profile.credits < creditsNeeded) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits. Please purchase more credits or upgrade your plan.' }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Build comprehensive prompt that emphasizes ALL advice points
    const adviceText = advice || 'Better lighting, improved colors, enhanced clarity';
    const basePrompt = `You are a professional image editor. Your task is to modify this ${category} - ${subCategory} image by executing EVERY instruction below with precision.

===MANDATORY INSTRUCTIONS TO EXECUTE===
${adviceText}
===END OF INSTRUCTIONS===

EXECUTION CHECKLIST - YOU MUST COMPLETE ALL ITEMS:
1. READ each instruction in the list above carefully
2. EXECUTE each instruction completely - no partial application
3. SPECIAL ATTENTION to these common instructions:
   • Background cleaning/simplification → Apply aggressive blur or remove distracting elements entirely
   • Background removal/whitening → Replace background with clean, simple backdrop
   • Subject sharpness → Ensure main subject is in perfect focus
   • Lighting adjustments → Modify brightness, contrast, warmth as specified
   • Composition changes → Adjust framing, angle, or positioning as requested

CRITICAL: If the advice mentions MULTIPLE improvements (e.g., "clean background AND sharpen subject"), you MUST apply ALL of them, not just one.

The final image should clearly show that EVERY instruction was followed.`;

    let enhancedImages: { name: string; imageUrl: string; model: string }[] = [];

    if (isFirstIteration) {
      // First iteration: Generate 2 images with Nano Banana + 2 with Qwen Edit (4 total)
      console.log('First iteration: generating 4 images (2 Nano Banana + 2 Qwen Edit)...');
      
      const nanoBananaPromises = [1, 2].map(async (num) => {
        try {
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
                    { type: 'text', text: basePrompt },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                  ]
                }
              ],
              modalities: ['image', 'text']
            }),
          });

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`Nano Banana ${num} error:`, aiResponse.status, errorText);
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`Nano Banana ${num} response:`, JSON.stringify(aiData).substring(0, 500));
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for Nano Banana ${num}. Full response:`, JSON.stringify(aiData));
            return null;
          }

          return {
            name: `Variante #${num}`,
            imageUrl,
            model: 'nano_banana'
          };
        } catch (error) {
          console.error(`Nano Banana ${num} exception:`, error);
          return null;
        }
      });

      const qwenEditPromises = [1, 2].map(async (num) => {
        try {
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
                    { type: 'text', text: basePrompt },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                  ]
                }
              ],
              modalities: ['image', 'text']
            }),
          });

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`Qwen Edit ${num} error:`, aiResponse.status, errorText);
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`Qwen Edit ${num} response:`, JSON.stringify(aiData).substring(0, 500));
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for Qwen Edit ${num}. Full response:`, JSON.stringify(aiData));
            return null;
          }

          return {
            name: `Variante #${num + 2}`,
            imageUrl,
            model: 'qwen_edit'
          };
        } catch (error) {
          console.error(`Qwen Edit ${num} exception:`, error);
          return null;
        }
      });

      const allImages = await Promise.all([...nanoBananaPromises, ...qwenEditPromises]);
      enhancedImages = allImages.filter(img => img !== null) as { name: string; imageUrl: string; model: string }[];
      
      if (enhancedImages.length === 0) {
        throw new Error('Failed to generate any valid images. Please try again.');
      }
      
    } else {
      // Subsequent iterations: Generate 2 images with selected model
      console.log(`Subsequent iteration: generating 2 images with ${selectedModel}...`);
      
      const promises = [1, 2].map(async (num) => {
        try {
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
                    { type: 'text', text: basePrompt },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                  ]
                }
              ],
              modalities: ['image', 'text']
            }),
          });

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`${selectedModel} ${num} error:`, aiResponse.status, errorText);
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`${selectedModel} ${num} response:`, JSON.stringify(aiData).substring(0, 500));
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for ${selectedModel} ${num}. Full response:`, JSON.stringify(aiData));
            return null;
          }

          return {
            name: `Variante #${num}`,
            imageUrl,
            model: selectedModel
          };
        } catch (error) {
          console.error(`${selectedModel} ${num} exception:`, error);
          return null;
        }
      });

      const allImages = await Promise.all(promises);
      enhancedImages = allImages.filter(img => img !== null) as { name: string; imageUrl: string; model: string }[];
      
      if (enhancedImages.length === 0) {
        throw new Error('Failed to generate any valid images. Please try again.');
      }
    }

    console.log(`Successfully generated ${enhancedImages.length} variations`);

    // Upload images to Storage and get URLs
    const uploadedImages = [];
    for (const img of enhancedImages) {
      try {
        // Extract base64 data from data URL
        const base64Data = img.imageUrl.split(',')[1];
        const buffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const filename = `${user.id}/${timestamp}-${randomStr}.png`;
        
        // Upload to Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('generated-images')
          .upload(filename, buffer, {
            contentType: 'image/png',
            cacheControl: '3600',
            upsert: false
          });
        
        if (uploadError) {
          console.error('Storage upload error:', uploadError);
          continue;
        }
        
        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('generated-images')
          .getPublicUrl(filename);
        
        uploadedImages.push({
          name: img.name,
          url: publicUrl,
          model: img.model
        });
        
        console.log(`Uploaded image to Storage: ${publicUrl}`);
      } catch (uploadErr) {
        console.error('Error uploading image:', uploadErr);
        // Fallback to base64 if upload fails
        uploadedImages.push({
          name: img.name,
          url: img.imageUrl,
          model: img.model
        });
      }
    }

    // Deduct credits if not admin
    if (!isAdmin) {
      await supabase
        .from('profiles')
        .update({ credits: profile.credits - creditsNeeded })
        .eq('id', user.id);
    }

    return new Response(
      JSON.stringify({ 
        enhancedImages: uploadedImages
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
