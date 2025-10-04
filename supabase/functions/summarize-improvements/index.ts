import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("=== Summarize Improvements Request Started ===");
    
    const { originalImageUrl, enhancedImageUrl, category, language = "fr" } = await req.json();
    
    if (!originalImageUrl || !enhancedImageUrl) {
      return new Response(
        JSON.stringify({ error: "originalImageUrl and enhancedImageUrl are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Language: ${language}, Category: ${category}`);

    // Authenticate user
    const authHeader = req.headers.get("authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error("Auth error:", authError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`User authenticated: ${user.id}`);

    // Prepare system prompt based on language
    const systemPrompt = language === "fr" 
      ? `Tu es un expert en analyse d'images. Ta tâche est de comparer deux images (originale et améliorée) et de générer un résumé concis des améliorations qui ont été appliquées.

IMPORTANT: Tu dois décrire les CHANGEMENTS CONCRETS qui ont été effectués, pas ce qui pourrait être fait.

FORMAT OBLIGATOIRE:
1. Une liste numérotée de 3 points maximum (max 10 mots par point)
2. Une ligne vide
3. Un paragraphe court (2-3 phrases, max 50 mots) expliquant pourquoi ces améliorations améliorent le rendu global

Exemple attendu:
1. Luminosité améliorée de 30%
2. Arrière-plan simplifié et harmonisé
3. Netteté renforcée sur le sujet

Ces ajustements techniques renforcent la qualité visuelle de l'image en améliorant la lisibilité du sujet principal et en créant une composition plus équilibrée et professionnelle.

Ne fournis AUCUN autre texte que ce format exact.`
      : `You are an image analysis expert. Your task is to compare two images (original and enhanced) and generate a concise summary of the improvements that have been applied.

IMPORTANT: Describe the CONCRETE CHANGES that were made, not what could be done.

MANDATORY FORMAT:
1. A numbered list of maximum 3 points (max 10 words per point)
2. An empty line
3. A short paragraph (2-3 sentences, max 50 words) explaining why these improvements enhance the overall rendering

Expected example:
1. Brightness improved by 30%
2. Background simplified and harmonized
3. Sharpness enhanced on main subject

These technical adjustments strengthen the visual quality of the image by improving the main subject's readability and creating a more balanced and professional composition.

Provide NO other text than this exact format.`;

    const userPrompt = language === "fr"
      ? `Compare ces deux images et décris les améliorations concrètes qui ont été appliquées pour passer de l'image originale à l'image améliorée. Catégorie: ${category || "Non spécifiée"}`
      : `Compare these two images and describe the concrete improvements that were applied to transform the original image into the enhanced one. Category: ${category || "Not specified"}`;

    // Call Lovable AI Gateway
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    console.log("Calling Lovable AI Gateway to summarize improvements...");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Image originale:" },
              { type: "image_url", image_url: { url: originalImageUrl } },
              { type: "text", text: "Image améliorée:" },
              { type: "image_url", image_url: { url: enhancedImageUrl } },
              { type: "text", text: userPrompt }
            ]
          }
        ]
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Gateway error:", aiResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI analysis failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    const summary = aiData.choices?.[0]?.message?.content || "";

    console.log("Summary generated:", summary);

    return new Response(
      JSON.stringify({ summary }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in summarize-improvements:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});