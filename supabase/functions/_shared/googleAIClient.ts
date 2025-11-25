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
      maxOutputTokens: 65536, // Maximum pour Gemini 2.0 Flash Exp (permet 4 stratégies complètes)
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

      // Parser la réponse initiale comme TEXTE pour éviter références circulaires
      const initialResponseText = await createResponse.text();

      // Log pour debug
      console.log(`[googleAIClient] Initial response preview (first 500 chars):`, initialResponseText.substring(0, 500));

      // Helper: extraire URL depuis le texte JSON brut
      const extractUrlFromJsonText = (jsonText: string): { status: string; url: string | null; id?: string } => {
        // Extraire le status (essayer plusieurs formats)
        let status = "unknown";
        const statusMatch = jsonText.match(/"status"\s*:\s*"([^"]+)"/);
        if (statusMatch) {
          status = statusMatch[1];
        } else {
          // Format sans guillemets: "status":starting
          const statusMatch2 = jsonText.match(/"status"\s*:\s*(\w+)/);
          if (statusMatch2) status = statusMatch2[1];
        }

        // Extraire l'ID
        const idMatch = jsonText.match(/"id"\s*:\s*"([^"]+)"/);
        const id = idMatch ? idMatch[1] : undefined;

        // Extraire l'URL de l'output - chercher n'importe quelle URL https:// dans tout le JSON
        // Format 1: "output":["https://..."]
        let outputMatch = jsonText.match(/"output"\s*:\s*\[\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 2: "output":"https://..."
        outputMatch = jsonText.match(/"output"\s*:\s*"(https?:\/\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 3: chercher toute URL dans "urls" ou autre propriété
        outputMatch = jsonText.match(/"urls?"\s*:\s*\[?\s*"(https?:\/\/replicate\.delivery\/[^"]+)"/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        // Format 4: dernière chance - chercher n'importe quelle URL replicate.delivery
        outputMatch = jsonText.match(/(https?:\/\/replicate\.delivery\/[^\s"']+)/);
        if (outputMatch) {
          return { status, url: outputMatch[1], id };
        }

        return { status, url: null, id };
      };

      // Extraire infos de la réponse initiale
      const initialData = extractUrlFromJsonText(initialResponseText);
      const predictionId = initialData.id;
      let currentStatus = initialData.status;
      let imageUrl = initialData.url;

      console.log(`[googleAIClient] Extracted from initial response: id=${predictionId}, status=${currentStatus}, hasURL=${!!imageUrl}`);

      if (!predictionId) {
        console.error(`[googleAIClient] ❌ Failed to extract prediction ID from response`);
        throw new Error("No prediction ID in response");
      }

      // Si l'URL est déjà disponible (Prefer: wait a fonctionné), pas besoin de poll
      if (imageUrl) {
        console.log(`[googleAIClient] ✅ Image URL available immediately (Prefer: wait worked)`);
        console.log(`[googleAIClient] Image URL obtained: ${imageUrl.substring(0, 80)}...`);

        // Télécharger et convertir en base64
        const imageResponse = await fetch(imageUrl);
        if (!imageResponse.ok) {
          throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
        }

        const imageBlob = await imageResponse.arrayBuffer();
        const bytes = new Uint8Array(imageBlob);

        // Conversion base64 par chunks pour éviter stack overflow
        let binary = '';
        const chunkSize = 8192;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
          binary += String.fromCharCode(...chunk);
        }
        const imageBase64Generated = btoa(binary);

        console.log(`[googleAIClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);
        return `data:image/png;base64,${imageBase64Generated}`;
      }

      // 2. Sinon, polling manuel
      const maxAttempts = 60;
      const pollInterval = 2000;
      let attempts = 0;

      while (!imageUrl && currentStatus !== "succeeded" && currentStatus !== "failed" && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: {
            "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
            "Content-Type": "application/json"
          }
        });

        if (!pollResponse.ok) {
          console.error(`[googleAIClient] Polling failed: ${pollResponse.status}`);
          break;
        }

        // Parser comme TEXTE pour éviter les références circulaires
        const responseText = await pollResponse.text();

        // Log un extrait pour debug (premier attempt seulement)
        if (attempts === 1) {
          const preview = responseText.substring(0, 500);
          console.log(`[googleAIClient] Response preview (first 500 chars):`, preview);
        }

        const extracted = extractUrlFromJsonText(responseText);

        currentStatus = extracted.status;
        imageUrl = extracted.url;

        if (imageUrl) {
          console.log(`[googleAIClient] ✅ Image URL captured at attempt ${attempts}`);
        }

        console.log(`[googleAIClient] Polling attempt ${attempts}: status=${currentStatus}, hasURL=${!!imageUrl}`);
      }

      // 3. Vérifier le résultat final
      console.log(`[googleAIClient] 🔍 Final status: "${currentStatus}", hasURL: ${!!imageUrl}`);

      if (!imageUrl) {
        console.error(`[googleAIClient] ❌ No image URL found after ${attempts} polling attempts`);
        throw new Error("No image URL in prediction output");
      }

      console.log(`[googleAIClient] ✅ Image URL obtained: ${imageUrl.substring(0, 80)}...`);

      // 5. Télécharger l'image et la convertir en base64
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch generated image: ${imageResponse.status}`);
      }

      const imageBlob = await imageResponse.arrayBuffer();
      const bytes = new Uint8Array(imageBlob);

      // Conversion base64 par chunks pour éviter stack overflow
      let binary = '';
      const chunkSize = 8192;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
      }
      const imageBase64Generated = btoa(binary);

      console.log(`[googleAIClient] ✅ Image converted to base64 (${imageBase64Generated.length} chars)`);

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
