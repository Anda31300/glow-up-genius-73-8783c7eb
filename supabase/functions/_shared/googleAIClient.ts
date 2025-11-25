import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Configuration constante
const GEMINI_FLASH_MODEL = 'gemini-2.0-flash-exp'; // Le seul qui supporte tout actuellement

/**
 * Appel générique pour le texte (Scoring, Prompting)
 */
export async function callGeminiText(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload: any = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Gemini API Error ${response.status}: ${errorData}`);
    }

    const data = await response.json();
    
    // Parsing robuste
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.warn("Gemini response empty or blocked:", JSON.stringify(data));
      // Fallback si bloqué
      if (data.promptFeedback?.blockReason) {
        throw new Error(`Gemini blocked content: ${data.promptFeedback.blockReason}`);
      }
      return "{}"; // Retour vide par sécurité
    }

    return text;
  } catch (error) {
    console.error("callGeminiText failed:", error);
    throw error;
  }
}

/**
 * Appel Vision pour l'analyse d'image
 * @param systemInstruction - Instruction système optionnelle
 * @param userPrompt - Prompt utilisateur avec instructions d'analyse
 * @param imageBase64 - Image en Base64
 * @param options - Options de génération (température, etc.)
 */
export async function callGemini15ProVision(
  systemInstruction: string,
  userPrompt: string,
  imageBase64: string,
  options?: { temperature?: number }
): Promise<string> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY is not configured');

  // Nettoyage du Base64
  const cleanBase64 = imageBase64.includes('base64,')
    ? imageBase64.split('base64,')[1]
    : imageBase64;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  const payload: any = {
    contents: [{
      parts: [
        { text: userPrompt },
        {
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        }
      ]
    }],
    generationConfig: {
      temperature: options?.temperature ?? 0.4,
      maxOutputTokens: 2048,
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const txt = await response.text();
      throw new Error(`Gemini Vision Error ${response.status}: ${txt}`);
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

  } catch (error) {
    console.error("callGemini15ProVision failed:", error);
    throw error;
  }
}

/**
 * 🎨 UTILITY: Simplify prompts for SDXL Lightning (guidance_scale=0)
 * Removes boilerplate quality keywords and keeps essential visual descriptors
 */
function simplifyPromptForSDXL(prompt: string): string {
  return prompt
    // Remove common quality boilerplate that pollutes SDXL Lightning
    .replace(/\b(high quality|4k|8k|detailed|photorealistic|best quality|masterpiece|ultra detailed|perfect)\b,?\s?/gi, "")
    // Keep first 400 chars (most important context)
    .slice(0, 400)
    .trim();
}

/**
 * Image generation using Replicate SDXL Lightning (MODE TORTUE)
 * Uses bytedance/sdxl-lightning-4step - rapide et peu cher
 *
 * ✅ MIGRATED BACK TO REPLICATE (Google key lacks image generation access)
 * ✅ ANTI-CRASH PROTECTION - Handles 429 rate limits gracefully
 * ✅ 15s wait on rate limit + single retry
 * ✅ Returns null on failure (no throw) to allow other images to succeed
 * ✅ ADAPTIVE PROMPT STRENGTH - Adjusts based on enhancement mode
 * ✅ PROMPT SIMPLIFICATION - Optimized for guidance_scale=0
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string,
  options: { mode?: 'subtle' | 'balanced' | 'intense'; strength?: number } = {}
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");

  if (!REPLICATE_API_TOKEN) {
    console.error("[googleAIClient] ❌ REPLICATE_API_TOKEN not configured");
    return null;
  }

  console.log("[googleAIClient] 🐢 MODE TORTUE - Using Replicate SDXL Lightning 4-step");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars (original)`);

  // 🎯 ADAPTIVE PROMPT STRENGTH based on mode
  let promptStrength = 0.75; // Default fallback
  if (options.strength !== undefined) {
    promptStrength = options.strength;
    console.log(`[googleAIClient] Using custom strength: ${promptStrength}`);
  } else if (options.mode) {
    const strengthMap = {
      subtle: 0.45,    // Light refinement
      balanced: 0.65,  // Moderate transformation
      intense: 0.80    // Strong transformation
    };
    promptStrength = strengthMap[options.mode] || 0.75;
    console.log(`[googleAIClient] Adaptive strength for ${options.mode} mode: ${promptStrength}`);
  }

  // 🎨 SIMPLIFY PROMPT for SDXL Lightning (guidance_scale=0)
  const cleanPrompt = simplifyPromptForSDXL(prompt);
  console.log(`[googleAIClient] Simplified prompt length: ${cleanPrompt.length} chars`);

  // 🐢 RETRY LOGIC with 15s wait for 429 errors
  const MAX_RETRIES = 1; // Une seule réessaye

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[googleAIClient] ⏳ Retry attempt ${attempt}/${MAX_RETRIES} after rate limit...`);
      }

      // Préparer l'input pour Replicate
      const replicateInput: any = {
        prompt: cleanPrompt,  // ✅ Use simplified prompt
        num_inference_steps: 4,
        guidance_scale: 0, // SDXL Lightning fonctionne mieux avec guidance_scale=0
        width: 1024,
        height: 1024,
        scheduler: "K_EULER",
        output_format: "png",
        output_quality: 90
      };

      // Si une image source est fournie, l'utiliser (img2img)
      if (imageBase64) {
        const imageDataUrl = imageBase64.startsWith('data:')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;
        replicateInput.image = imageDataUrl;
        replicateInput.prompt_strength = promptStrength; // ✅ Use adaptive strength
        console.log(`[googleAIClient] img2img mode with strength: ${promptStrength}`);
      }

      console.log("[googleAIClient] 🚀 Calling Replicate API...");
      const response = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Token ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          version: "5599ed30703defd1d160a25a63321b4dbaa1dd195d6399715dd81c38170d71dc",
          input: replicateInput
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[googleAIClient] Replicate API error (${response.status}):`, errorText);

        // 🐢 BLINDAGE ANTI-CRASH: Handle 429 gracefully
        if (response.status === 429) {
          console.warn("[googleAIClient] ⚠️ Rate limit Replicate, pause de 15s...");

          if (attempt < MAX_RETRIES) {
            await new Promise(r => setTimeout(r, 15000)); // Pause longue de 15s
            continue; // Réessayer
          } else {
            console.error("[googleAIClient] ❌ Max retries reached for rate limit. Returning null gracefully.");
            return null; // Ne PAS lancer d'erreur, renvoyer null
          }
        }

        // Pour les autres erreurs, retourner null aussi (pas de crash)
        console.error("[googleAIClient] ❌ API error, returning null to avoid crash");
        return null;
      }

      const prediction = await response.json();
      console.log("[googleAIClient] ✅ Prediction created:", prediction.id);

      // Polling pour attendre le résultat (max 60s)
      let pollAttempts = 0;
      const MAX_POLL_ATTEMPTS = 60; // 60 tentatives × 1s = 60s max

      while (pollAttempts < MAX_POLL_ATTEMPTS) {
        await new Promise(r => setTimeout(r, 1000)); // 1s entre chaque poll

        const statusResponse = await fetch(
          `https://api.replicate.com/v1/predictions/${prediction.id}`,
          {
            headers: {
              "Authorization": `Token ${REPLICATE_API_TOKEN}`,
            }
          }
        );

        if (!statusResponse.ok) {
          console.error("[googleAIClient] ❌ Polling error");
          return null;
        }

        const status = await statusResponse.json();

        if (status.status === "succeeded") {
          console.log("[googleAIClient] ✅ Image generated successfully");

          // Récupérer l'URL de l'image
          const imageUrl = status.output?.[0] || status.output;

          if (!imageUrl) {
            console.error("[googleAIClient] ❌ No image URL in response");
            return null;
          }

          // Télécharger l'image et la convertir en base64
          const imageResponse = await fetch(imageUrl);
          const imageBlob = await imageResponse.blob();
          const arrayBuffer = await imageBlob.arrayBuffer();
          const base64 = btoa(
            new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );

          return `data:image/png;base64,${base64}`;
        }

        if (status.status === "failed" || status.status === "canceled") {
          console.error("[googleAIClient] ❌ Prediction failed:", status.error);
          return null;
        }

        pollAttempts++;
      }

      console.error("[googleAIClient] ❌ Timeout waiting for prediction");
      return null;

    } catch (error: any) {
      console.error(`[googleAIClient] Exception (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`, error.message);

      // Si c'est la dernière tentative, retourner null
      if (attempt >= MAX_RETRIES) {
        console.error("[googleAIClient] ❌ All retry attempts failed. Returning null gracefully.");
        return null;
      }

      // Sinon, attendre et réessayer
      console.log("[googleAIClient] ⏳ Waiting 15s before retry...");
      await new Promise(r => setTimeout(r, 15000));
    }
  }

  // Si on arrive ici, toutes les tentatives ont échoué
  console.error("[googleAIClient] ❌ All attempts exhausted. Returning null.");
  return null;
}