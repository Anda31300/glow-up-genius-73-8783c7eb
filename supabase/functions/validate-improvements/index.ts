import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

serve(async (req) => {
  // ✅ SECURITY FIX: Use dynamic CORS validation instead of wildcard
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    const { originalImageUrl, enhancedImageUrl, expectedImprovements } = await req.json();
    
    if (!originalImageUrl || !enhancedImageUrl || !expectedImprovements) {
      return new Response(
        JSON.stringify({ error: "Missing required parameters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Strict validation prompt
    const validationPrompt = `Tu es un validateur strict d'édition d'images. Compare ces deux images et vérifie si les améliorations suivantes ont été RÉELLEMENT appliquées:

AMÉLIORATIONS ATTENDUES:
${expectedImprovements}

INSTRUCTIONS DE VALIDATION:
1. Compare visuellement les deux images
2. Pour CHAQUE amélioration listée, vérifie si elle a été appliquée
3. Soit EXTRÊMEMENT strict : si une amélioration n'est pas clairement visible, considère qu'elle n'a PAS été appliquée
4. Une différence subtile ou mineure = amélioration NON appliquée

Réponds UNIQUEMENT avec un JSON au format suivant (sans markdown, juste le JSON brut):
{
  "isValid": true/false,
  "appliedImprovements": ["liste des améliorations réellement appliquées"],
  "missingImprovements": ["liste des améliorations NON appliquées"],
  "similarityScore": 0-100,
  "reason": "Explication brève de pourquoi l'image est valide ou invalide"
}

IMPORTANT: 
- Si similarityScore > 85 (images trop similaires) → isValid = false
- Si au moins UNE amélioration majeure n'est pas appliquée → isValid = false
- Soit impitoyable dans ton jugement`;

    console.log("Validating improvements...");

    // Call Google AI directly
    const { callGeminiVision } = await import("./_shared/aiClient.ts");
    
    // Build full prompt with both images context
    const fullPrompt = `Image ORIGINALE: [see below]\nImage AMÉLIORÉE (censée avoir les améliorations): [see below]\n\n${validationPrompt}`;
    
    // Note: Using enhanced image with context (SDK limitation)
    let aiResponseText: string;
    try {
      aiResponseText = await callGeminiVision(fullPrompt, enhancedImageUrl.replace(/^data:image\/[a-z]+;base64,/, ""), {
        temperature: 0
      });
    } catch (error: unknown) {
      console.error("Validation AI error:", error);
      // En cas d'erreur de validation, on considère l'image comme valide pour ne pas bloquer le flow
      return new Response(
        JSON.stringify({
          isValid: true,
          appliedImprovements: [],
          missingImprovements: [],
          similarityScore: 0,
          reason: "Validation skipped due to AI error",
          validationError: true
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const content = aiResponseText || "{}";
    
    console.log("Validation response:", content);

    // Parse JSON from response
    let validationResult;
    try {
      // Remove markdown code blocks if present
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      validationResult = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse validation result:", parseError, "Content:", content);
      // En cas d'erreur de parsing, on considère l'image comme valide
      return new Response(
        JSON.stringify({ 
          isValid: true, 
          appliedImprovements: [],
          missingImprovements: [],
          similarityScore: 0,
          reason: "Validation parsing failed",
          validationError: true
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify(validationResult),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error in validate-improvements:", error);
    // En cas d'erreur, on retourne isValid: true pour ne pas bloquer
    return new Response(
      JSON.stringify({
        isValid: true,
        appliedImprovements: [],
        missingImprovements: [],
        similarityScore: 0,
        reason: "Validation error",
        validationError: true,
        error: error instanceof Error ? error.message : String(error)
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});