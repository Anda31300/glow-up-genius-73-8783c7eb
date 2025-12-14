import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, upscaleImageWithESRGAN } from "../_shared/aiClient.ts";

/**
 * ========================================
 * UPSCALE-IMAGE EDGE FUNCTION
 * ========================================
 *
 * Upscale HD non-destructif utilisant Real-ESRGAN
 * - x4 agrandissement (512px → 2048px)
 * - Zéro hallucination (algorithme mathématique)
 * - Préserve texture de peau et géométrie du visage
 * - face_enhance=false pour fidélité totale
 *
 * Input: { imageUrl: string }
 * Output: { upscaledUrl: string }
 */

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("[upscale-image] 🚀 Request received");

    // Parse request body
    const { imageUrl, scaleFactor = 4 } = await req.json();

    if (!imageUrl) {
      console.error("[upscale-image] ❌ Missing imageUrl");
      return new Response(
        JSON.stringify({ ok: false, error: "imageUrl is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate scale factor (only 2 or 4 allowed)
    const validScale = scaleFactor === 2 ? 2 : 4;

    console.log("[upscale-image] 📷 Processing image x" + validScale + ":", imageUrl.substring(0, 80) + "...");

    // Call Real-ESRGAN upscale with scale factor
    const upscaledUrl = await upscaleImageWithESRGAN(imageUrl, validScale);

    console.log("[upscale-image] ✅ Upscale complete:", upscaledUrl.substring(0, 80) + "...");

    return new Response(
      JSON.stringify({
        ok: true,
        upscaledUrl: upscaledUrl
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );

  } catch (error: any) {
    console.error("[upscale-image] ❌ Error:", error.message);

    return new Response(
      JSON.stringify({
        ok: false,
        error: error.message || "Upscale failed"
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
