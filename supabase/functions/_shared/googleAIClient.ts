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
 * Image generation using Google AI Imagen
 * Uses imagen-3.0-generate-001 for image generation
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  if (!GOOGLE_AI_API_KEY) {
    throw new Error("GOOGLE_AI_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] callGeminiImageGeneration - Starting");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] Input image: ${imageBase64 ? 'YES' : 'NO'}`);

  try {
    const requestBody: any = {
      instances: [{ prompt: prompt }],
      parameters: {
        sampleCount: 1,
      },
    };

    // If there's an input image, add it for image-to-image generation
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
      requestBody.instances[0].image = {
        bytesBase64Encoded: cleanBase64,
      };
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[googleAIClient] Imagen API error (${response.status}):`, errorText);
      
      if (response.status === 429) {
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (response.status === 403) {
        throw new Error("Google AI API access denied. Please check your API key and quota.");
      }
      throw new Error(`Google AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const imageBase64Result = data.predictions?.[0]?.bytesBase64Encoded;
    
    if (!imageBase64Result) {
      console.error("[googleAIClient] No image in response:", JSON.stringify(data));
      throw new Error("No image returned from Imagen API");
    }
    
    console.log("[googleAIClient] callGeminiImageGeneration - Success");
    return `data:image/png;base64,${imageBase64Result}`;
  } catch (error: any) {
    console.error("[googleAIClient] callGeminiImageGeneration - Error:", error.message);
    throw error;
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
