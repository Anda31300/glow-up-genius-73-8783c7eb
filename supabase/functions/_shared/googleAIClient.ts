/**
 * GOOGLE AI CLIENT
 *
 * Direct Google AI API integration using @google/generative-ai SDK
 * Uses GOOGLE_AI_API_KEY for authentication
 */

import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.21.0";

const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

if (!GOOGLE_AI_API_KEY) {
  console.error("[googleAIClient] GOOGLE_AI_API_KEY not configured - AI calls will fail");
}

const genAI = GOOGLE_AI_API_KEY ? new GoogleGenerativeAI(GOOGLE_AI_API_KEY) : null;

/**
 * Text-to-text generation using Google AI
 * Default model: gemini-2.0-flash-exp
 * Used for: analysis, scoring, summaries, validations
 */
export async function callGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number; model?: string } = {}
): Promise<string> {
  if (!genAI) {
    throw new Error("GOOGLE_AI_API_KEY is required for text generation");
  }

  const modelName = options.model || "gemini-2.0-flash-exp";
  console.log(`[googleAIClient] callGeminiText - Using model: ${modelName}`);

  try {
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      systemInstruction: systemPrompt
    });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
      },
    });

    const response = await result.response;
    const text = response.text();
    
    if (!text) {
      console.error("[googleAIClient] No text in response");
      throw new Error("No content returned from Google AI");
    }
    
    console.log("[googleAIClient] callGeminiText - Success");
    return text;
  } catch (error: any) {
    console.error("[googleAIClient] callGeminiText - Error:", error.message);
    
    if (error.message?.includes("quota")) {
      throw new Error("Google AI quota exceeded. Please check your API usage.");
    }
    if (error.message?.includes("429")) {
      throw new Error("Rate limit exceeded. Please try again in a moment.");
    }
    throw error;
  }
}

/**
 * Image analysis using Google AI
 * Uses gemini-2.0-flash-exp for vision capabilities
 * Used for: analyzing images before enhancement
 */
export async function callGeminiVision(
  prompt: string,
  imageBase64: string,
  options: { temperature?: number } = {}
): Promise<string> {
  if (!genAI) {
    throw new Error("GOOGLE_AI_API_KEY is required for vision analysis");
  }

  console.log("[googleAIClient] callGeminiVision - Using gemini-2.0-flash-exp");
  
  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const imagePart = {
      inlineData: {
        data: cleanBase64,
        mimeType: "image/jpeg",
      },
    };

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }, imagePart] }],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
      },
    });

    const response = await result.response;
    const text = response.text();
    
    if (!text) {
      console.error("[googleAIClient] No text in vision response");
      throw new Error("No content returned from vision analysis");
    }
    
    console.log("[googleAIClient] callGeminiVision - Success");
    return text;
  } catch (error: any) {
    console.error("[googleAIClient] callGeminiVision - Error:", error.message);
    
    if (error.message?.includes("quota")) {
      throw new Error("Google AI quota exceeded. Please check your API usage.");
    }
    if (error.message?.includes("429")) {
      throw new Error("Rate limit exceeded. Please try again in a moment.");
    }
    throw error;
  }
}

/**
 * Image generation using Replicate Nano Banana Pro
 * Uses google/nano-banana-pro for high-quality image generation and editing
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  const REPLICATE_API_KEY = Deno.env.get("REPLICATE_API_KEY");

  if (!REPLICATE_API_KEY) {
    throw new Error("REPLICATE_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] callGeminiImageGeneration - Using Nano Banana Pro (Official Model) on Replicate");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] Input image: ${imageBase64 ? 'YES (image-to-image)' : 'NO (text-to-image)'}`);

  try {
    // ✅ FIX: Préparer l'input pour Nano Banana avec output_format explicite
    const input: any = {
      prompt: prompt,
      output_format: "png",  // ✅ FIX 1: Spécifier le format de sortie
    };

    // ✅ FIX: Si image source fournie, vérifier le format data URL
    if (imageBase64) {
      // ✅ FIX 2: Ensure proper data URL format
      if (imageBase64.startsWith('data:')) {
        input.image = imageBase64;
      } else {
        // Assume it's base64 encoded, add data URL prefix
        input.image = `data:image/png;base64,${imageBase64}`;
      }
      console.log("[googleAIClient] Input image format:", input.image.substring(0, 50) + '...');
    }

    // ✅ FIX 3: Utiliser l'endpoint correct pour modèles officiels
    // Official models use: /v1/models/{owner}/{name}/predictions
    // Community models use: /v1/predictions with version parameter
    console.log("[googleAIClient] Creating prediction with Replicate (official model endpoint)...");
    const createResponse = await fetch("https://api.replicate.com/v1/models/google/nano-banana/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${REPLICATE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: input  // ✅ FIX: No "model" field needed when using model-specific endpoint
      })
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.error(`[googleAIClient] Replicate API error (${createResponse.status}):`, errorText);
      
      if (createResponse.status === 429) {
        throw new Error("Rate limit exceeded on Replicate. Please try again in a moment.");
      }
      if (createResponse.status === 402) {
        throw new Error("Replicate API payment required. Please check your Replicate account.");
      }
      throw new Error(`Replicate API error: ${createResponse.status} - ${errorText}`);
    }

    const prediction = await createResponse.json();
    console.log("[googleAIClient] Prediction created:", prediction.id);
    
    // Attendre que la génération soit terminée (polling)
    let result = prediction;
    let attempts = 0;
    const maxAttempts = 60; // Max 30 secondes (60 * 0.5s)
    
    while (result.status !== "succeeded" && result.status !== "failed" && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const statusResponse = await fetch(
        `https://api.replicate.com/v1/predictions/${prediction.id}`,
        {
          headers: {
            "Authorization": `Bearer ${REPLICATE_API_KEY}`,
          }
        }
      );
      
      if (!statusResponse.ok) {
        throw new Error("Failed to check prediction status");
      }
      
      result = await statusResponse.json();
      attempts++;
      
      if (attempts % 10 === 0) {
        console.log(`[googleAIClient] Waiting for generation... (${attempts * 0.5}s elapsed, status: ${result.status})`);
      }
    }

    if (result.status === "failed") {
      console.error("[googleAIClient] Generation failed:", result.error);
      throw new Error(`Image generation failed: ${result.error || "Unknown error"}`);
    }

    if (result.status !== "succeeded") {
      throw new Error("Image generation timeout (exceeded 30 seconds)");
    }

    // Récupérer l'URL de l'image générée
    const imageUrl = Array.isArray(result.output) ? result.output[0] : result.output;
    
    if (!imageUrl) {
      console.error("[googleAIClient] No image URL in response:", JSON.stringify(result));
      throw new Error("No image URL in Replicate response");
    }

    console.log("[googleAIClient] Image generated successfully, downloading...");
    
    // Télécharger l'image et la convertir en base64
    const imageResponse = await fetch(imageUrl);
    
    if (!imageResponse.ok) {
      throw new Error("Failed to download generated image from Replicate");
    }
    
    const imageBuffer = await imageResponse.arrayBuffer();
    const base64Image = btoa(String.fromCharCode(...new Uint8Array(imageBuffer)));
    
    console.log("[googleAIClient] callGeminiImageGeneration - Success");
    return `data:image/png;base64,${base64Image}`;
    
  } catch (error: any) {
    console.error("[googleAIClient] Nano Banana Pro generation error:", error.message);
    throw new Error(`Image generation failed: ${error.message}`);
  }
}

/**
 * Streaming text generation using Google AI
 * For future streaming implementations
 */
export async function* streamGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number } = {}
): AsyncGenerator<string> {
  if (!genAI) {
    throw new Error("GOOGLE_AI_API_KEY is required for streaming text generation");
  }

  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash-exp",
    systemInstruction: systemPrompt
  });

  const result = await model.generateContentStream({
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: options.temperature ?? 0.7,
    },
  });

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      yield text;
    }
  }
}
