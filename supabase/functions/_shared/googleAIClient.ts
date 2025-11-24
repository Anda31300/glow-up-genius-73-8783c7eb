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
 */
export async function callGemini15ProVision(
  prompt: string, 
  imageBase64: string, 
  systemInstruction?: string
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
        { text: prompt },
        {
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        }
      ]
    }],
    generationConfig: {
      temperature: 0.4,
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
 * Génération d'image via Google Gemini 2.0 Flash
 * MODE: TEXT-TO-IMAGE UNIQUEMENT (Pour éviter les erreurs 0 candidats)
 */
export async function callGeminiImageGeneration(prompt: string, sourceImageBase64?: string): Promise<string | null> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FLASH_MODEL}:generateContent?key=${apiKey}`;

  // ⚠️ IMPORTANT : On ignore sourceImageBase64 volontairement ici
  // car l'API rejette souvent les requêtes multimodales pour la génération d'image
  console.log("[googleAIClient] MODE: TEXT-TO-IMAGE ONLY (Stability Fix)");

  const payload = {
    contents: [{
      parts: [
        { text: "Generate an image of: " + prompt }
      ]
    }],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 2048, 
    }
  };

  try {
    // Gestion manuelle du Rate Limit (1 retry)
    let response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (response.status === 429) {
      console.warn("[googleAIClient] Rate Limit hit (429). Waiting 10s...");
      await new Promise(r => setTimeout(r, 10000));
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[googleAIClient] Image Gen API Error: ${errText}`);
      return null; // On ne plante pas, on renvoie null
    }

    const data = await response.json();
    
    // Extraction de l'image (le format peut varier selon la version de l'API)
    // Souvent dans inlineData ou via un lien. 
    // Pour Gemini Flash Exp Image Gen, c'est parfois complexe.
    
    // Tentative 1: Recherche d'images Base64 inline
    const parts = data.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inline_data && part.inline_data.data) {
        return `data:${part.inline_data.mime_type};base64,${part.inline_data.data}`;
      }
      // Parfois l'image est encodée dans le texte executable_code (cas rares)
    }

    console.error("[googleAIClient] No image data found in response", JSON.stringify(data).substring(0, 200));
    return null;

  } catch (error) {
    console.error("[googleAIClient] callGeminiImageGeneration crashed:", error);
    return null;
  }
}