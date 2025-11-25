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
 * IMAGEN 3.0 FAST - GÉNÉRATION D'IMAGES
 * ========================================
 *
 * ✅ Utilise Vertex AI Imagen 3.0 Fast (imagen-3.0-fast-generate-001)
 * ✅ STRICT PASS-THROUGH - Le prompt est envoyé tel quel, sans modification
 * ✅ Support text-to-image ET image-to-image (editing/refinement)
 * ✅ Coût optimisé : ~$0.002 par image
 * ✅ Anti-crash protection - Retourne null en cas d'échec
 *
 * @param prompt - Prompt de génération (envoyé tel quel, aucune modification)
 * @param imageBase64 - Image source pour le mode image-to-image (optionnel)
 * @param options - Options de génération
 * @returns Data URL de l'image générée (data:image/png;base64,...) ou null
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string,
  options: {
    mode?: 'subtle' | 'balanced' | 'intense';
    strength?: number;
    negativePrompt?: string;
  } = {}
): Promise<string | null> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  const projectId = Deno.env.get('GOOGLE_CLOUD_PROJECT_ID');

  if (!apiKey) {
    console.error('[Imagen] ❌ GOOGLE_API_KEY is not configured');
    return null;
  }

  console.log('[Imagen] 🎨 Using Vertex AI Imagen 3.0 Fast');
  console.log(`[Imagen] Prompt (${prompt.length} chars): "${prompt.substring(0, 100)}..."`);
  console.log(`[Imagen] Mode: ${imageBase64 ? 'image-to-image' : 'text-to-image'}`);

  try {
    // ========================================
    // ENDPOINT CONFIGURATION
    // ========================================

    // Imagen 3.0 Fast endpoint
    const model = 'imagen-3.0-fast-generate-001';
    const location = 'us-central1'; // Default Vertex AI location

    // Si projectId est fourni, utilise Vertex AI, sinon utilise l'API directe
    let url: string;
    let headers: Record<string, string>;

    if (projectId) {
      // Vertex AI endpoint (nécessite OAuth ou service account)
      url = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/${model}:predict`;
      headers = {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      };
    } else {
      // Fallback sur l'API REST directe avec clé API
      // Note: Cet endpoint peut ne pas être disponible pour Imagen
      url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateImages?key=${apiKey}`;
      headers = {
        'Content-Type': 'application/json'
      };
    }

    // ========================================
    // PAYLOAD CONSTRUCTION
    // ========================================

    const instances: any[] = [];
    const parameters: any = {
      sampleCount: 1, // Nombre d'images à générer
      aspectRatio: '1:1', // Format carré par défaut
      safetySetting: 'block_some', // Filtrage de contenu modéré
      personGeneration: 'allow_adult', // Autoriser la génération de personnes
    };

    // Mode text-to-image
    if (!imageBase64) {
      instances.push({
        prompt: prompt // ✅ PASS-THROUGH STRICT : prompt envoyé tel quel
      });

      // Negative prompt optionnel
      if (options.negativePrompt) {
        parameters.negativePrompt = options.negativePrompt;
      }
    }
    // Mode image-to-image (editing/refinement)
    else {
      console.log('[Imagen] 🔄 Image-to-image editing enabled');

      // Nettoyage du base64
      let cleanBase64 = imageBase64;
      if (imageBase64.startsWith('data:')) {
        cleanBase64 = imageBase64.split('base64,')[1] || imageBase64;
      }

      instances.push({
        prompt: prompt, // ✅ PASS-THROUGH STRICT
        image: {
          bytesBase64Encoded: cleanBase64
        }
      });

      // Strength control pour l'editing
      // subtle: 0.3, balanced: 0.5, intense: 0.7
      const strengthMap = { subtle: 0.3, balanced: 0.5, intense: 0.7 };
      const editStrength = options.strength ?? strengthMap[options.mode ?? 'balanced'];

      parameters.editConfig = {
        editMode: 'inpainting-insert', // Mode d'édition
        maskMode: 'semantic', // Masque sémantique automatique
        guidanceScale: editStrength * 10, // Scale de guidance (0-10)
      };
    }

    const payload = {
      instances,
      parameters
    };

    // ========================================
    // API CALL
    // ========================================

    console.log('[Imagen] 🚀 Calling Vertex AI Imagen API...');

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Imagen] ❌ API Error ${response.status}:`, errorText);

      // Si l'erreur est liée au projet ID manquant
      if (response.status === 401 || response.status === 403) {
        console.error('[Imagen] 💡 Tip: Set GOOGLE_CLOUD_PROJECT_ID environment variable');
      }

      return null;
    }

    const data = await response.json();
    console.log('[Imagen] ✅ Response received from Vertex AI');

    // ========================================
    // RESPONSE PARSING
    // ========================================

    // Format de réponse Vertex AI Imagen:
    // {
    //   "predictions": [
    //     {
    //       "bytesBase64Encoded": "...",
    //       "mimeType": "image/png"
    //     }
    //   ]
    // }

    const prediction = data.predictions?.[0];

    if (!prediction?.bytesBase64Encoded) {
      console.error('[Imagen] ❌ No image data in response');
      console.error('[Imagen] Response structure:', JSON.stringify(data, null, 2));
      return null;
    }

    // Construction de la Data URL
    const mimeType = prediction.mimeType || 'image/png';
    const imageData = prediction.bytesBase64Encoded;

    console.log(`[Imagen] 🎉 Image generated successfully (${mimeType})`);

    return `data:${mimeType};base64,${imageData}`;

  } catch (error: any) {
    console.error('[Imagen] ❌ Exception:', error.message);
    console.error('[Imagen] Stack:', error.stack);
    return null;
  }
}
