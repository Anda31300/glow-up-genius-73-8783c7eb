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
 * ========================================
 * IMAGEN 2 - GÉNÉRATION D'IMAGES (API KEY ONLY)
 * ========================================
 *
 * ✅ Utilise l'API publique Google Generative Language (GOOGLE_API_KEY uniquement)
 * ✅ STRICT PASS-THROUGH - Le prompt est envoyé tel quel, sans modification
 * ✅ Support text-to-image ET image-to-image (editing/refinement)
 * ✅ Pas besoin de GOOGLE_CLOUD_PROJECT_ID ni de Vertex AI
 * ✅ Anti-crash protection - Retourne null en cas d'échec
 *
 * @param prompt - Prompt de génération (envoyé tel quel, aucune modification)
 * @param imageBase64 - Image source pour le mode image-to-image (optionnel)
 * @param options - Options de génération
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callGeminiImageGeneration(prompt: string, imageBase64?: string): Promise<string | null> {
  const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");
  if (!GOOGLE_API_KEY) throw new Error("GOOGLE_API_KEY is missing");

  // Utilise Imagen 2 (image-generation-002) disponible publiquement avec API Key
  const url = `https://generativelanguage.googleapis.com/v1beta/models/image-generation-002:predict?key=${GOOGLE_API_KEY}`;

  // Préparation du payload standard Google API
  const requestBody: any = {
    instances: [
      {
        prompt: prompt,
      }
    ],
    parameters: {
      sampleCount: 1,
      aspectRatio: "1:1", // Format carré standard pour LinkedIn
      addWatermark: false
    }
  };

  // Gestion du mode Raffinement (Img2Img) pour Imagen 2
  if (imageBase64) {
    // Pour Imagen 2, l'image source doit être dans instances[0].image.bytesBase64Encoded
    requestBody.instances[0].image = {
        bytesBase64Encoded: imageBase64
    };
  }

  try {
    console.log(`[googleAIClient] Calling Google Image API (Imagen 2): ${url}`);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[googleAIClient] Error ${response.status}:`, errorText);
      throw new Error(`Google Image API Error: ${response.status}`);
    }

    const data = await response.json();

    // Extraction de l'image (Format standard Imagen)
    const base64Image = data.predictions?.[0]?.bytesBase64Encoded;

    if (!base64Image) {
      console.error("[googleAIClient] No image in response:", data);
      throw new Error("No image generated");
    }

    // On retourne le format Data URL attendu par le frontend
    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("[googleAIClient] Critical Failure:", error);
    // On laisse le backend gérer le null pour le fallback ou l'erreur
    return null;
  }
}
