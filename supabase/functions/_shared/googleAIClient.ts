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
 * GEMINI 2.0 FLASH EXP - GÉNÉRATION D'IMAGES (NANOBANANA)
 * ========================================
 *
 * ✅ Utilise le modèle multimodal Gemini 2.0 Flash Exp ("Nanobanana")
 * ✅ Endpoint standard: generateContent (pas predict, pas Imagen)
 * ✅ Support text-to-image ET image-to-image (refinement/img2img)
 * ✅ L'image est retournée directement dans les parts de la réponse
 * ✅ Safety settings configurés pour permettre la génération d'humains
 *
 * @param prompt - Prompt de génération (un préfixe sera ajouté automatiquement)
 * @param imageBase64 - Image source pour le mode raffinement/img2img (optionnel)
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callGeminiImageGeneration(prompt: string, imageBase64?: string): Promise<string | null> {
  const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");
  if (!GOOGLE_API_KEY) throw new Error("GOOGLE_API_KEY is missing");

  // Endpoint standard de génération de contenu
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GOOGLE_API_KEY}`;

  // Construction du prompt avec préfixe pour forcer la génération d'image
  const fullPrompt = `Generate a photorealistic image of: ${prompt}`;

  // Construction du tableau parts
  const parts: any[] = [{ text: fullPrompt }];

  // Mode Img2Img: Ajouter l'image source si fournie
  if (imageBase64) {
    // Nettoyage du Base64
    const cleanBase64 = imageBase64.includes('base64,')
      ? imageBase64.split('base64,')[1]
      : imageBase64;

    parts.push({
      inline_data: {
        mime_type: "image/jpeg",
        data: cleanBase64
      }
    });
  }

  // Payload complet
  const requestBody = {
    contents: [{
      parts: parts
    }],
    safetySettings: [
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_LOW_AND_ABOVE"
      }
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 8192
    }
  };

  try {
    console.log(`[googleAIClient] Calling Gemini 2.0 Flash Exp (Nanobanana) for image generation`);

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
      throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // PARSING CRUCIAL: L'image est dans les parts de la réponse
    const parts = data.candidates?.[0]?.content?.parts;

    if (!parts || parts.length === 0) {
      console.error("[googleAIClient] No parts in response:", JSON.stringify(data));

      // Vérifier si le contenu a été bloqué
      if (data.promptFeedback?.blockReason) {
        console.error(`[googleAIClient] Content blocked: ${data.promptFeedback.blockReason}`);
        throw new Error(`Content generation blocked: ${data.promptFeedback.blockReason}`);
      }

      throw new Error("No content generated");
    }

    // Chercher la partie contenant inline_data avec une image
    let imageBase64Generated: string | null = null;
    let imageMimeType = "image/png";

    for (const part of parts) {
      if (part.inline_data && part.inline_data.mime_type?.startsWith("image/")) {
        imageBase64Generated = part.inline_data.data;
        imageMimeType = part.inline_data.mime_type;
        break;
      }
    }

    if (!imageBase64Generated) {
      // Le modèle a peut-être répondu par du texte au lieu d'une image
      const textResponse = parts.find((p: any) => p.text)?.text;
      if (textResponse) {
        console.error("[googleAIClient] Model returned text instead of image:", textResponse);
        throw new Error("Model did not generate an image (text response received)");
      }

      console.error("[googleAIClient] No image found in response parts:", JSON.stringify(parts));
      throw new Error("No image generated in response");
    }

    // Retourner le format Data URL attendu par le frontend
    return `data:${imageMimeType};base64,${imageBase64Generated}`;

  } catch (error) {
    console.error("[googleAIClient] Image generation failed:", error);
    // Retourner null pour permettre au backend de gérer le fallback
    return null;
  }
}
