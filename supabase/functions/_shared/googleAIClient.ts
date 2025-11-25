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
      maxOutputTokens: 8192, // Augmenté pour les réponses JSON longues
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
 * ========================================
 * REPLICATE NANOBANANA - GÉNÉRATION D'IMAGES
 * ========================================
 *
 * ✅ Utilise le modèle Replicate "google/nano-banana"
 * ✅ Support text-to-image ET image-to-image (refinement/img2img)
 * ✅ API simple et fiable avec polling automatique
 * ✅ Retourne l'image en base64
 *
 * @param prompt - Prompt de génération (envoyé tel quel)
 * @param imageBase64 - Image source pour le mode raffinement/img2img (optionnel)
 * @param options - Options de génération (mode: subtle/balanced/intense)
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string,
  options?: { mode?: 'subtle' | 'balanced' | 'intense' }
): Promise<string | null> {
  const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
  if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN is missing");

  // Configuration retry pour rate limiting
  const MAX_RETRIES = 3;
  let retryCount = 0;

  while (retryCount <= MAX_RETRIES) {
    try {
      console.log(`[googleAIClient] Calling Replicate Nanobanana (attempt ${retryCount + 1}/${MAX_RETRIES + 1})`);

      // Construction du payload selon la vraie API Nano Banana
      const input: any = {
        prompt: prompt,
        aspect_ratio: "1:1",
        output_format: "png"
      };

      // Mode Img2Img: Ajouter l'image source si fournie
      if (imageBase64) {
        // Nettoyage du Base64 pour le convertir en data URL
        const cleanBase64 = imageBase64.includes('base64,')
          ? imageBase64
          : `data:image/jpeg;base64,${imageBase64}`;

        // Nano Banana attend un ARRAY d'images dans "image_input"
        input.image_input = [cleanBase64];

        const mode = options?.mode || 'balanced';
        console.log(`[googleAIClient] Using mode=${mode} for img2img transformation`);
      }

      // 1. Lancer la prédiction avec le bon endpoint et version hash
      const NANOBANANA_VERSION = "7ea0000951d8ec4b579c6f7e12533077a32bc60be3a8a70d171cd57eb2341ed4";

      const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait" // Demande à Replicate d'attendre jusqu'à 60s avant de répondre
        },
        body: JSON.stringify({
          version: NANOBANANA_VERSION,
          input: input
        })
      });

      // Gestion du rate limiting (429)
      if (createResponse.status === 429) {
        const errorData = await createResponse.json();
        const retryAfter = errorData.retry_after || 10; // Délai en secondes

        console.warn(`[googleAIClient] Rate limited (429). Waiting ${retryAfter}s before retry ${retryCount + 1}/${MAX_RETRIES}`);

        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          retryCount++;
          continue; // Retry
        } else {
          throw new Error(`Rate limit exceeded after ${MAX_RETRIES} retries`);
        }
      }

      if (!createResponse.ok) {
        const errorText = await createResponse.text();
        console.error(`[googleAIClient] Replicate API Error ${createResponse.status}:`, errorText);
        throw new Error(`Replicate API Error: ${createResponse.status}`);
      }

      let prediction = await createResponse.json();
      console.log(`[googleAIClient] Prediction created: ${prediction.id}, status: ${prediction.status}`);

      // 2. Polling jusqu'à ce que la prédiction soit terminée
      const maxAttempts = 60; // 60 tentatives max
      const pollInterval = 2000; // 2 secondes entre chaque tentative
      let attempts = 0;

      while (prediction.status !== "succeeded" && prediction.status !== "failed" && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
          headers: {
            "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
            "Content-Type": "application/json"
          }
        });

        if (!pollResponse.ok) {
          console.error(`[googleAIClient] Polling failed: ${pollResponse.status}`);
          break;
        }

        prediction = await pollResponse.json();
        console.log(`[googleAIClient] Polling attempt ${attempts}: status=${prediction.status}`);
      }

      // 3. Vérifier le statut final
      console.log(`[googleAIClient] 🔍 Final prediction status: "${prediction.status}"`);
      console.log(`[googleAIClient] 🔍 Prediction ID: ${prediction.id}`);

      if (prediction.status !== "succeeded") {
        console.error(`[googleAIClient] Prediction failed or timed out: ${prediction.status}`, prediction.error);
        throw new Error(`Prediction ${prediction.status}: ${prediction.error || "Unknown error"}`);
      }

      // 4. Extraire l'URL de l'image générée
      console.log(`[googleAIClient] ✅ Prediction succeeded!`);

      // Extraction défensive pour éviter les références circulaires
      let imageUrl: string | null = null;

      try {
        // Accès très défensif à l'output
        const output = prediction?.output;

        if (!output) {
          console.error(`[googleAIClient] ❌ prediction.output is null or undefined`);
          throw new Error("No output in prediction");
        }

        // Vérifier le type sans le logger
        if (Array.isArray(output)) {
          console.log(`[googleAIClient] Output is array with length: ${output.length}`);
          if (output.length > 0) {
            imageUrl = output[0];
            console.log(`[googleAIClient] ✅ Extracted URL from array[0]`);
          }
        } else if (typeof output === 'string') {
          console.log(`[googleAIClient] Output is string`);
          imageUrl = output;
          console.log(`[googleAIClient] ✅ Using direct string output`);
        } else if (typeof output === 'object') {
          console.log(`[googleAIClient] Output is object`);

          // Essayer les propriétés communes une par une
          if ('url' in output && typeof output.url === 'string') {
            imageUrl = output.url;
            console.log(`[googleAIClient] ✅ Extracted from output.url`);
          } else if ('image' in output && typeof output.image === 'string') {
            imageUrl = output.image;
            console.log(`[googleAIClient] ✅ Extracted from output.image`);
          } else if ('imageUrl' in output && typeof output.imageUrl === 'string') {
            imageUrl = output.imageUrl;
            console.log(`[googleAIClient] ✅ Extracted from output.imageUrl`);
          } else {
            console.error(`[googleAIClient] ❌ Unknown output object structure`);
          }
        }
      } catch (err: any) {
        console.error(`[googleAIClient] ❌ Error extracting image URL:`, err.message);
        throw new Error(`Failed to extract image URL: ${err.message}`);
      }

      if (!imageUrl) {
        console.error(`[googleAIClient] ❌ No image URL found in output`);
        throw new Error("No image generated");
      }

      console.log(`[googleAIClient] Image generated successfully: ${imageUrl}`);

      // 5. Télécharger l'image et la convertir en base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const imageBase64Generated = btoa(String.fromCharCode(...new Uint8Array(imageBlob)));

      // Retourner le format Data URL attendu par le frontend
      return `data:image/png;base64,${imageBase64Generated}`;

    } catch (error: any) {
      console.error("[googleAIClient] Image generation failed:", error);

      // Si c'est une erreur de rate limit et qu'on a des retries restants, on continue la boucle
      if (error.message?.includes("Rate limit") && retryCount < MAX_RETRIES) {
        retryCount++;
        continue;
      }

      // Sinon, on retourne null pour permettre au backend de gérer le fallback
      return null;
    }
  }

  // Si on arrive ici, tous les retries ont échoué
  console.error("[googleAIClient] All retries exhausted");
  return null;
}
