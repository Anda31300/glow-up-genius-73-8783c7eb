/**
 * MAGIC EDIT - Premium Feature (InstructPix2Pix)
 *
 * Allows premium/admin users to make custom edits on generated variants
 * using InstructPix2Pix model for INSTRUCTION-BASED editing.
 *
 * KEY ADVANTAGE: Understands natural language INSTRUCTIONS
 * - ✅ "Remove the chairs" → Removes chairs and reconstructs background
 * - ✅ "Add sunglasses" → Adds sunglasses naturally
 * - ✅ "Make it sunset" → Changes lighting to sunset
 *
 * WHY NOT FLUX DEPTH: FLUX Depth locks geometry, so it CAN'T remove objects.
 * Pix2Pix uses semantic understanding to ADD/REMOVE elements.
 *
 * Input:
 * - sourceImageUrl: URL of the variant to edit
 * - prompt: User's edit INSTRUCTION (e.g., "Remove the chairs", "Add sunglasses")
 * - historyId: For associating the result
 *
 * Output:
 * - url: Public URL of the edited image
 * - strategy: Metadata for the new variant
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { callMagicEditPix2Pix } from "../_shared/aiClient.ts";

serve(async (req) => {
  console.log("[magic-edit] Request received:", new Date().toISOString());

  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      sourceImageUrl,
      sourceImageBase64,
      prompt,
      historyId
    } = body;

    // Validation
    if (!prompt || prompt.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required (minimum 3 characters)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!sourceImageUrl && !sourceImageBase64) {
      return new Response(
        JSON.stringify({ error: 'Source image is required (sourceImageUrl or sourceImageBase64)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // InstructPix2Pix: Pass prompt AS-IS (instruction format, not description)

    // Initialize Supabase
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Authenticate user
    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      console.error('[magic-edit] Authentication failed:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[magic-edit] User authenticated: ${user.id}`);

    // Check premium/admin access
    const { data: isAdmin } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });

    // TODO: Add premium check when subscription system is implemented
    // const { data: subscription } = await supabase
    //   .from('subscriptions')
    //   .select('status')
    //   .eq('user_id', user.id)
    //   .eq('status', 'active')
    //   .maybeSingle();
    // const isPremium = !!subscription;

    const isPremium = isAdmin; // For now, only admins have access

    if (!isAdmin && !isPremium) {
      console.error('[magic-edit] Premium feature access denied for user:', user.id);
      return new Response(
        JSON.stringify({
          error: 'Premium feature',
          message: 'Magic Edit is available for Premium and Admin users only.',
          code: 'PREMIUM_REQUIRED'
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[magic-edit] Access granted (isAdmin: ${isAdmin}, isPremium: ${isPremium})`);
    console.log(`[magic-edit] 🎯 InstructPix2Pix Mode (semantic instruction-based editing)`);
    console.log(`[magic-edit] User instruction: "${prompt}"`);

    // Get source image as base64
    let imageBase64: string;

    if (sourceImageBase64) {
      imageBase64 = sourceImageBase64;
      console.log(`[magic-edit] Using provided base64 (${imageBase64.length} chars)`);
    } else {
      // Fetch image from URL
      console.log(`[magic-edit] Fetching image from URL: ${sourceImageUrl.substring(0, 60)}...`);

      const imageResponse = await fetch(sourceImageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch source image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Convert to base64
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      imageBase64 = `data:image/jpeg;base64,${btoa(binary)}`;
      console.log(`[magic-edit] Image fetched and converted (${imageBase64.length} chars)`);
    }

    // Call InstructPix2Pix for Semantic Instruction-Based Editing
    console.log(`[magic-edit] 🎯 Calling InstructPix2Pix...`);
    const startTime = Date.now();

    // InstructPix2Pix understands natural language INSTRUCTIONS
    // - "Remove the chairs" → Removes chairs and reconstructs background
    // - "Add sunglasses" → Adds sunglasses naturally
    // image_guidance_scale: 1.5 = sweet spot (too high = no change, too low = too much change)
    const editedImageBase64 = await callMagicEditPix2Pix(prompt, imageBase64, {
      imageGuidanceScale: 1.5, // Sweet spot for balanced edits
      guidanceScale: 7.5,     // Text instruction adherence
      numInferenceSteps: 30
    });

    const duration = Date.now() - startTime;
    console.log(`[magic-edit] ✅ InstructPix2Pix completed in ${duration}ms`);

    if (!editedImageBase64) {
      console.error('[magic-edit] InstructPix2Pix generation failed');
      return new Response(
        JSON.stringify({ error: 'Image generation failed. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Upload to Supabase Storage
    let publicUrl = editedImageBase64; // Fallback to base64

    try {
      const base64Data = editedImageBase64.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/jpeg' });

      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const filename = `${historyId || 'magic-edit'}/magic-edit-${timestamp}-${randomStr}.jpg`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('generated-images')
        .upload(filename, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: false
        });

      if (!uploadError && uploadData) {
        const { data: { publicUrl: storageUrl } } = supabase.storage
          .from('generated-images')
          .getPublicUrl(filename);
        publicUrl = storageUrl;
        console.log(`[magic-edit] Uploaded to Storage: ${publicUrl}`);
      } else {
        console.warn(`[magic-edit] Storage upload failed, using base64:`, uploadError);
      }
    } catch (uploadErr) {
      console.warn(`[magic-edit] Storage upload error:`, uploadErr);
    }

    // Build strategy metadata for the new variant
    const strategy = {
      name: "Retouche Manuelle",
      description: prompt,
      type: "custom",
      source: "instruct-pix2pix", // Instruction-based semantic editing
      model: "timothybrooks/instruct-pix2pix",
      editMode: "instruction-based", // Semantic understanding of ADD/REMOVE commands
      generatedAt: new Date().toISOString()
    };

    console.log(`[magic-edit] Success! Returning edited image`);

    return new Response(
      JSON.stringify({
        success: true,
        url: publicUrl,
        strategy: strategy,
        generationTime: duration
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[magic-edit] Error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
