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

    // Build balanced prompt for visible but proportionate changes
    const normalizeAdvice = (input: unknown): string => {
      if (typeof input === 'string') return input;
      if (Array.isArray(input)) return input.filter(Boolean).join('. ');
      if (input && typeof input === 'object') {
        try {
          const obj = input as Record<string, unknown>;
          if (typeof obj.text === 'string') return obj.text;
          if (Array.isArray(obj.points)) {
            return (obj.points as unknown[])
              .filter((p): p is string => typeof p === 'string')
              .join('. ');
          }
          const strings = Object.values(obj).filter((v): v is string => typeof v === 'string');
          if (strings.length) return strings.join('. ');
        } catch (_) {}
      }
      return '';
    };

    const adviceText: string = normalizeAdvice(advice) || 'Améliorer la qualité visuelle de manière équilibrée';
    
    // Parse individual advice points safely
    const advicePoints = adviceText
      .split(/[.,;]/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    const structuredInstructions = advicePoints.length
      ? advicePoints.map((point: string, idx: number) => `${idx + 1}. ${point}`).join('\n')
      : '1. Améliorer la netteté\n2. Optimiser la luminosité et le contraste\n3. Respecter le focus défini';

    const basePrompt = `Tu es un éditeur d'images professionnel. Ta mission : améliorer cette image ${category} - ${subCategory} en suivant les conseils donnés.

🚨 RÈGLE ABSOLUE - NON NÉGOCIABLE 🚨
PRÉSERVATION DE L'IDENTITÉ :
• Si c'est une PERSONNE : le visage, les traits, la morphologie DOIVENT rester IDENTIQUES et RECONNAISSABLES
• Si c'est un OBJET : la forme, le type, les caractéristiques DOIVENT rester les MÊMES
• Si c'est un ANIMAL : l'espèce, l'apparence DOIVENT être PRÉSERVÉES
• Le sujet doit être IMMÉDIATEMENT RECONNAISSABLE comme étant exactement la même personne/objet/animal

FOCUS PRINCIPAL: ${subCategory}
→ Toutes les modifications doivent cibler EXCLUSIVEMENT ce focus. N'altère pas les zones hors focus.

📋 CONSEILS À APPLIQUER :
${structuredInstructions}

🎯 MODIFICATIONS AUTORISÉES :
• Améliorer la LUMIÈRE, les COULEURS, la NETTETÉ, le CONTRASTE
• Ajuster l'EXPOSITION, la BALANCE DES BLANCS
• Affiner les DÉTAILS VISUELS sans changer les traits
• Optimiser la COMPOSITION en suivant les conseils
• Ajuster légèrement la POSTURE ou l'EXPRESSION (sans changer l'identité)

❌ MODIFICATIONS STRICTEMENT INTERDITES :
• Changer le VISAGE, les TRAITS DU VISAGE, la FORME DU CORPS
• Remplacer le sujet par une autre personne/objet
• Modifier l'IDENTITÉ ou l'APPARENCE FONDAMENTALE
• Créer un visage ou un corps différent

✅ EXEMPLES CORRECTS :
• "Rendre plus dynamique" → Ajuste légèrement la posture (SANS changer le visage ou le corps)
• "Améliorer luminosité" → Augmentation de 20-30%
• "Sourire plus accrocheur" → Expression plus chaleureuse (SANS changer les traits du visage)
• "Meilleure composition" → Recadrage léger, ajustement de l'équilibre

🎨 PRINCIPE CLÉ :
Applique les conseils de manière visible pour améliorer la qualité, MAIS préserve ABSOLUMENT l'identité du sujet. Une personne doit rester la même personne, un objet doit rester le même objet.`;

    let enhancedImages: { name: string; imageUrl: string; model: string }[] = [];

    // Helper function to generate a single image with simple retry
    const generateSingleImage = async (
      modelType: 'nano_banana' | 'qwen_edit',
      attemptNum: number,
      maxRetries: number = 1
    ): Promise<{ name: string; imageUrl: string; model: string } | null> => {
      
      for (let retry = 0; retry <= maxRetries; retry++) {
        if (retry > 0) {
          console.log(`Retry ${retry}/${maxRetries} for ${modelType} attempt ${attemptNum}`);
        }
        
        console.log(`Starting ${modelType} generation ${attemptNum}...`);
        
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`${modelType} ${attemptNum} timeout after 30s`);
            controller.abort();
          }, 30000); // Reduced to 30s
          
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
            console.error(`${modelType} ${attemptNum} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429 || aiResponse.status === 402) {
              console.error(`Rate limit or payment issue for ${modelType} ${attemptNum}`);
              if (retry === maxRetries) return null;
              await new Promise(resolve => setTimeout(resolve, 2000)); // Backoff
              continue;
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`${modelType} ${attemptNum} response received, size:`, JSON.stringify(aiData).length);
          const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          
          if (!imageUrl) {
            console.error(`No image in response for ${modelType} ${attemptNum}. Response structure:`, {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
            });
            if (retry < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 1000));
              continue;
            }
            return null;
          }

          console.log(`${modelType} ${attemptNum} completed successfully`);
          return {
            name: `Variante #${attemptNum}`,
            imageUrl,
            model: modelType
          };
        } catch (error: any) {
          console.error(`${modelType} ${attemptNum} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`${modelType} ${attemptNum} was aborted due to timeout`);
          }
          if (retry < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          return null;
        }
      }
      return null;
    };

    // Generate exactly 4 images in a controlled manner
    if (isFirstIteration) {
      console.log('First iteration: generating 4 images...');
      
      // Generate 4 images alternating between models
      for (let i = 1; i <= 4; i++) {
        const modelType = i % 2 === 1 ? 'nano_banana' : 'qwen_edit';
        const result = await generateSingleImage(modelType, i, 1); // 1 retry max
        if (result) {
          enhancedImages.push(result);
          console.log(`Progress: ${enhancedImages.length}/4 images generated`);
        } else {
          console.warn(`Failed to generate image ${i}, skipping...`);
        }
      }
      
      // If we have less than 4, try to fill up with additional attempts
      let extraAttempts = 0;
      while (enhancedImages.length < 4 && extraAttempts < 4) {
        extraAttempts++;
        const modelType = extraAttempts % 2 === 1 ? 'nano_banana' : 'qwen_edit';
        console.log(`Extra attempt ${extraAttempts} to reach 4 images...`);
        const result = await generateSingleImage(modelType, 4 + extraAttempts, 0); // No retries for extra attempts
        if (result) {
          enhancedImages.push(result);
          console.log(`Progress: ${enhancedImages.length}/4 images generated`);
        }
      }
      
      if (enhancedImages.length === 0) {
        throw new Error('Impossible de générer des images. Veuillez réessayer.');
      }
      
    } else {
      console.log(`Subsequent iteration: generating 4 images with ${selectedModel}...`);
      
      // Generate 4 images with selected model
      for (let i = 1; i <= 4; i++) {
        const result = await generateSingleImage(selectedModel as 'nano_banana' | 'qwen_edit', i, 1);
        if (result) {
          enhancedImages.push(result);
          console.log(`Progress: ${enhancedImages.length}/4 images generated`);
        } else {
          console.warn(`Failed to generate image ${i}, skipping...`);
        }
      }
      
      // If we have less than 4, try to fill up with additional attempts
      let extraAttempts = 0;
      while (enhancedImages.length < 4 && extraAttempts < 4) {
        extraAttempts++;
        console.log(`Extra attempt ${extraAttempts} to reach 4 images...`);
        const result = await generateSingleImage(selectedModel as 'nano_banana' | 'qwen_edit', 4 + extraAttempts, 0);
        if (result) {
          enhancedImages.push(result);
          console.log(`Progress: ${enhancedImages.length}/4 images generated`);
        }
      }
      
      if (enhancedImages.length === 0) {
        throw new Error('Impossible de générer des images. Veuillez réessayer.');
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

    // Evaluate each generated image: must be better than or equal to the original AND show real changes
    let originalScore = 0;
    let originalUrl = '';
    try {
      if (historyId) {
        const { data: hist } = await supabase
          .from('history')
          .select('score_original, image_url, sub_category, category')
          .eq('id', historyId)
          .maybeSingle();
        if (hist) {
          originalScore = Number(hist.score_original) || 0;
          originalUrl = hist.image_url || '';
        }
      }
    } catch (e) {
      console.warn('[enhance-image] Could not load original score/url for filtering:', e);
    }

    async function urlToBase64(url: string): Promise<string> {
      const res = await fetch(url);
      const buf = new Uint8Array(await res.arrayBuffer());
      // Base64 encode
      let binary = '';
      for (let i = 0; i < buf.length; i++) binary += String.fromCharCode(buf[i]);
      return btoa(binary);
    }

    async function rateImage(base64: string): Promise<number> {
      try {
        const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: `Tu notes l'image sur 10 (demi-points possibles) en priorisant la catégorie ${category} et le focus ${subCategory}. Retourne UNIQUEMENT un JSON: {"score": number}` },
              { role: 'user', content: [ { type: 'text', text: 'Note cette image' }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}` } } ] }
            ]
          })
        });
        if (!aiResp.ok) return 0;
        const aiData = await aiResp.json();
        const content = aiData.choices?.[0]?.message?.content || '{}';
        const match = content.match(/\{[\s\S]*\}/);
        const parsed = match ? JSON.parse(match[0]) : JSON.parse(content);
        return Number(parsed.score) || 0;
      } catch {
        return 0;
      }
    }

    const accepted: { name: string; url: string; model: string }[] = [];
    for (const img of uploadedImages) {
      try {
        const base64 = img.url.startsWith('data:') ? img.url.split(',')[1] : await urlToBase64(img.url);
        const score = await rateImage(base64);

        // Validate visible change using our validation function (public)
        let isValid = true;
        try {
          const { data: valRes } = await supabase.functions.invoke('validate-improvements', {
            body: {
              originalImageUrl: originalUrl || `data:image/jpeg;base64,${imageBase64}`,
              enhancedImageUrl: img.url,
              expectedImprovements: structuredInstructions,
            }
          });
          if (valRes) {
            isValid = !!valRes.isValid && (valRes.similarityScore ?? 0) <= 85;
          }
        } catch (e) {
          console.warn('[enhance-image] Validation skipped due to error:', e);
          // Fall back to score-only check
          isValid = true;
        }

        if (isValid && score >= originalScore && (originalScore === 0 || score - originalScore >= 0.5)) {
          accepted.push(img);
        }
      } catch (e) {
        console.warn('[enhance-image] Skipping image due to evaluation error:', e);
      }
    }

    // If none accepted, keep the highest scoring image only if >= original score
    if (accepted.length === 0 && uploadedImages.length > 0) {
      const withScores: { img: any; score: number }[] = [];
      for (const img of uploadedImages) {
        const base64 = img.url.startsWith('data:') ? img.url.split(',')[1] : await urlToBase64(img.url);
        const s = await rateImage(base64);
        withScores.push({ img, score: s });
      }
      withScores.sort((a, b) => b.score - a.score);
      if (withScores[0] && withScores[0].score >= originalScore) {
        accepted.push(withScores[0].img);
      }
    }

    // Persist accepted images to history
    try {
      if (historyId) {
        console.log(`[enhance-image] Updating history ${historyId} with ${accepted.length} accepted images...`);
        const { data: existingHistory, error: fetchErr } = await supabase
          .from('history')
          .select('all_generated_images')
          .eq('id', historyId)
          .maybeSingle();

        if (fetchErr) {
          console.error('[enhance-image] Failed to fetch existing history:', fetchErr);
        } else {
          const existing = Array.isArray(existingHistory?.all_generated_images) ? existingHistory!.all_generated_images : [];
          const merged = [...existing, ...accepted].filter((item, index, arr) =>
            item && item.url && index === arr.findIndex((x: any) => x?.url === item.url)
          );

          const { error: updateErr } = await supabase
            .from('history')
            .update({ all_generated_images: merged })
            .eq('id', historyId);

          if (updateErr) {
            console.error('[enhance-image] Failed to update history with generated images:', updateErr);
          } else {
            console.log('[enhance-image] History updated with accepted images');
          }
        }
      }
    } catch (persistErr) {
      console.error('[enhance-image] Unexpected error while persisting accepted images:', persistErr);
    }

    // Deduct credits if not admin
    if (!isAdmin) {
      await supabase
        .from('profiles')
        .update({ credits: profile.credits - creditsNeeded })
        .eq('id', user.id);
    }

    if (accepted.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Aucune amélioration significative. Essayez un autre focus ou ajustez les conseils.' }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ 
        enhancedImages: accepted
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
