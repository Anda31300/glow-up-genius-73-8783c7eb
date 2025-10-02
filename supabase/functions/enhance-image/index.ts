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
    const { imageBase64, category, subCategory, advice, isFirstIteration, selectedModel, historyId, language } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    console.log('[enhance-image] Auth header present:', !!authHeader);
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError) {
      console.error('[enhance-image] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!user) {
      console.error('[enhance-image] No user found');
      return new Response(
        JSON.stringify({ error: 'User not authenticated. Please log in.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[enhance-image] User authenticated:', user.id);

    // Check user's profile and credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[enhance-image] Profile error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      console.error('[enhance-image] No profile found for user:', user.id);
      return new Response(
        JSON.stringify({ error: 'User profile not found. Please contact support.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check credits (admin has unlimited, all others need 10 credits per enhancement)
    const isAdmin = profile.role === 'admin';
    console.log('[enhance-image] User role:', profile.role, 'isAdmin:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);
    
    const creditsNeeded = 10; // Always 10 credits per enhancement (regardless of iteration)
    if (!isAdmin && profile.credits < creditsNeeded) {
      const remainingCredits = profile.credits;
      console.log('[enhance-image] Insufficient credits. User has:', remainingCredits, 'needs:', creditsNeeded);
      return new Response(
        JSON.stringify({ 
          error: profile.subscription_status === 'freemium' 
            ? `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Please upgrade your plan to continue.`
            : `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Your credits will reset at the start of next month.`
        }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Build ULTRA-AGGRESSIVE prompt that FORCES visible changes
    const adviceText = advice || 'Améliorer significativement la qualité visuelle';
    
    // Parse individual advice points to make them more aggressive
    const advicePoints = adviceText.split(/[.,;]/).filter((p: string) => p.trim().length > 0);
    const aggressiveInstructions = advicePoints.map((point: string, idx: number) => {
      const trimmed = point.trim();
      return `${idx + 1}. ${trimmed.toUpperCase()} - Applique cette modification de manière EXTREME et VISIBLE, pas subtile`;
    }).join('\n');

    const basePrompt = `🚨 MISSION CRITIQUE 🚨
Tu es un éditeur d'images AGRESSIF. Ta mission : transformer radicalement cette image ${category} - ${subCategory}.

⚠️ RÈGLE ABSOLUE ⚠️
L'image finale DOIT être VISIBLEMENT DIFFÉRENTE de l'originale. Si quelqu'un compare les deux images, il DOIT immédiatement voir les changements. Une modification subtile = ÉCHEC.

═══════════════════════════════════════
📋 INSTRUCTIONS OBLIGATOIRES À EXÉCUTER
═══════════════════════════════════════
${aggressiveInstructions}

═══════════════════════════════════════
🎯 NIVEAU D'INTENSITÉ REQUIS
═══════════════════════════════════════
Pour CHAQUE instruction ci-dessus :
• Applique les modifications à 200% d'intensité
• Rends les changements ÉVIDENTS et DRAMATIQUES
• Si l'instruction dit "améliorer", TRANSFORME complètement
• Si l'instruction dit "nettoyer", ÉLIMINE agressivement
• Si l'instruction dit "ajuster", CHANGE radicalement

📌 EXEMPLES DE MODIFICATIONS ACCEPTABLES :
✅ Fond flou → FOND COMPLÈTEMENT UNIFIÉ ou TOTALEMENT EFFACÉ
✅ Améliorer luminosité → AUGMENTATION DRASTIQUE (+50% minimum)
✅ Nettoyer fond → SUPPRESSION COMPLÈTE des éléments parasites
✅ Améliorer netteté → DÉTAILS HYPER-PRÉCIS, contraste maximum
✅ Meilleure composition → RECADRAGE SIGNIFICATIF

❌ MODIFICATIONS INACCEPTABLES (trop subtiles) :
❌ Légère amélioration qui se voit à peine
❌ Changement de 5-10% d'un paramètre
❌ Modification presque invisible

🔥 VALIDATION FINALE 🔥
Avant de générer l'image, demande-toi :
"Si je compare mon image à l'originale, est-ce que TOUT LE MONDE verra instantanément la différence ?"
Si la réponse est NON ou "peut-être" → Recommence avec plus d'intensité

⚡ EXECUTE MAINTENANT AVEC FORCE MAXIMALE ⚡`;

    let enhancedImages: { name: string; imageUrl: string; model: string }[] = [];

    if (isFirstIteration) {
      // First iteration: Generate 2 images with Nano Banana + 2 with Qwen Edit (4 total)
      console.log('First iteration: generating 4 images (2 Nano Banana + 2 Qwen Edit)...');
      
      const nanoBananaPromises = [1, 2].map(async (num) => {
        try {
          console.log(`Starting Nano Banana generation ${num}...`);
          
          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`Nano Banana ${num} timeout after 60s`);
            controller.abort();
          }, 60000); // 60s timeout
          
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
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`Nano Banana ${num} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429) {
              console.error(`Rate limit hit for Nano Banana ${num}`);
            } else if (aiResponse.status === 402) {
              console.error(`Payment required for Nano Banana ${num}`);
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`Nano Banana ${num} response received, size:`, JSON.stringify(aiData).length);
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for Nano Banana ${num}. Response structure:`, {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
            });
            return null;
          }

          console.log(`Nano Banana ${num} completed successfully`);
          return {
            name: `Variante #${num}`,
            imageUrl,
            model: 'nano_banana'
          };
        } catch (error: any) {
          console.error(`Nano Banana ${num} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`Nano Banana ${num} was aborted due to timeout`);
          }
          return null;
        }
      });

      const qwenEditPromises = [1, 2].map(async (num) => {
        try {
          console.log(`Starting Qwen Edit generation ${num}...`);
          
          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`Qwen Edit ${num} timeout after 60s`);
            controller.abort();
          }, 60000); // 60s timeout
          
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
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`Qwen Edit ${num} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429) {
              console.error(`Rate limit hit for Qwen Edit ${num}`);
            } else if (aiResponse.status === 402) {
              console.error(`Payment required for Qwen Edit ${num}`);
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`Qwen Edit ${num} response received, size:`, JSON.stringify(aiData).length);
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for Qwen Edit ${num}. Response structure:`, {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
            });
            return null;
          }

          console.log(`Qwen Edit ${num} completed successfully`);
          return {
            name: `Variante #${num + 2}`,
            imageUrl,
            model: 'qwen_edit'
          };
        } catch (error: any) {
          console.error(`Qwen Edit ${num} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`Qwen Edit ${num} was aborted due to timeout`);
          }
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
          console.log(`Starting ${selectedModel} generation ${num}...`);
          
          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`${selectedModel} ${num} timeout after 60s`);
            controller.abort();
          }, 60000); // 60s timeout
          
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
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`${selectedModel} ${num} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429) {
              console.error(`Rate limit hit for ${selectedModel} ${num}`);
            } else if (aiResponse.status === 402) {
              console.error(`Payment required for ${selectedModel} ${num}`);
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`${selectedModel} ${num} response received, size:`, JSON.stringify(aiData).length);
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for ${selectedModel} ${num}. Response structure:`, {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
            });
            return null;
          }

          console.log(`${selectedModel} ${num} completed successfully`);
          return {
            name: `Variante #${num}`,
            imageUrl,
            model: selectedModel
          };
        } catch (error: any) {
          console.error(`${selectedModel} ${num} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`${selectedModel} ${num} was aborted due to timeout`);
          }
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
    const uploadedImages: { name: string; url: string; model: string }[] = [];
    for (const img of enhancedImages) {
      try {
        console.log(`Processing image for upload: ${img.name}`);
        
        // Safely extract base64 data with robust error handling
        let base64Data: string;
        let buffer: Uint8Array;
        
        if (img.imageUrl.startsWith('data:')) {
          // It's a data URL - extract base64 part
          const parts = img.imageUrl.split(',');
          if (parts.length !== 2) {
            console.error(`Invalid data URL format for ${img.name}: missing comma separator`);
            throw new Error('Invalid data URL format');
          }
          base64Data = parts[1];
        } else if (img.imageUrl.startsWith('http')) {
          // It's already an HTTP URL - skip upload
          console.log(`Image ${img.name} is already a URL, skipping upload`);
          uploadedImages.push({
            name: img.name,
            url: img.imageUrl,
            model: img.model
          });
          continue;
        } else {
          // Assume it's raw base64
          base64Data = img.imageUrl;
        }
        
        // Use Deno's native base64 decoder instead of atob()
        try {
          // Remove any whitespace that might cause issues
          base64Data = base64Data.replace(/\s/g, '');
          
          // Decode using Deno's built-in decoder
          const binaryString = atob(base64Data);
          buffer = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            buffer[i] = binaryString.charCodeAt(i);
          }
          
          console.log(`Decoded base64 data, buffer size: ${buffer.length} bytes`);
        } catch (decodeError: any) {
          console.error(`Failed to decode base64 for ${img.name}:`, decodeError);
          throw new Error(`Base64 decode failed: ${decodeError?.message || 'unknown error'}`);
        }
        
        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const filename = `${user.id}/${timestamp}-${randomStr}.png`;
        
        console.log(`Uploading to Storage: ${filename}`);
        
        // Upload to Storage with retry logic
        let uploadAttempts = 0;
        const maxAttempts = 2;
        let uploadError: any = null;
        
        while (uploadAttempts < maxAttempts) {
          const { data: uploadData, error: attemptError } = await supabase.storage
            .from('generated-images')
            .upload(filename, buffer, {
              contentType: 'image/png',
              cacheControl: '3600',
              upsert: false
            });
          
          if (!attemptError) {
            uploadError = null;
            break;
          }
          
          uploadError = attemptError;
          uploadAttempts++;
          console.error(`Storage upload attempt ${uploadAttempts} failed for ${img.name}:`, attemptError);
          
          if (uploadAttempts < maxAttempts) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
        
        if (uploadError) {
          console.error(`All upload attempts failed for ${img.name}:`, uploadError);
          throw uploadError;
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
        
        console.log(`Successfully uploaded ${img.name} to Storage: ${publicUrl}`);
      } catch (uploadErr) {
        console.error(`Critical error processing image ${img.name}:`, uploadErr);
        // Fallback to base64 if upload fails
        uploadedImages.push({
          name: img.name,
          url: img.imageUrl,
          model: img.model
        });
        console.log(`Using base64 fallback for ${img.name}`);
      }
    }

    // Persist generated images to history so Before/After can show something even before selection
    try {
      if (historyId) {
        console.log(`[enhance-image] Updating history ${historyId} with ${uploadedImages.length} generated images...`);
        const { data: existingHistory, error: fetchErr } = await supabase
          .from('history')
          .select('all_generated_images')
          .eq('id', historyId)
          .maybeSingle();

        if (fetchErr) {
          console.error('[enhance-image] Failed to fetch existing history:', fetchErr);
        } else {
          const existing = Array.isArray(existingHistory?.all_generated_images) ? existingHistory!.all_generated_images : [];
          const merged = [...existing, ...uploadedImages].filter((item, index, arr) =>
            item && item.url && index === arr.findIndex((x: any) => x?.url === item.url)
          );

          const { error: updateErr } = await supabase
            .from('history')
            .update({ all_generated_images: merged })
            .eq('id', historyId);

          if (updateErr) {
            console.error('[enhance-image] Failed to update history with generated images:', updateErr);
          } else {
            console.log('[enhance-image] History updated with generated images');
          }
        }
      }
    } catch (persistErr) {
      console.error('[enhance-image] Unexpected error while persisting generated images:', persistErr);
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
