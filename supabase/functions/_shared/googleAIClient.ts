/**
 * GOOGLE AI CLIENT
 *
 * Direct Google AI API integration using @google/generative-ai SDK
 * Uses GOOGLE_API_KEY for authentication
 */

import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.21.0";

const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");

if (!GOOGLE_API_KEY) {
  console.error("[googleAIClient] GOOGLE_API_KEY not configured - AI calls will fail");
}

const genAI = GOOGLE_API_KEY ? new GoogleGenerativeAI(GOOGLE_API_KEY) : null;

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
    throw new Error("GOOGLE_API_KEY is required for text generation");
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
 * Image analysis using Google Gemini 1.5 Flash via REST API
 * Uses direct REST API call to generativelanguage.googleapis.com
 * Used for: initial image analysis before enhancement
 */
export async function callGemini15ProVision(
  systemPrompt: string,
  userPrompt: string,
  imageBase64: string,
  options: { temperature?: number } = {}
): Promise<string> {
  const API_KEY = Deno.env.get("GOOGLE_API_KEY");

  console.log("[googleAIClient] 🔍 callGemini15ProVision - START");
  console.log("[googleAIClient] 🔑 GOOGLE_API_KEY présente:", !!API_KEY);
  console.log("[googleAIClient] 🔑 GOOGLE_API_KEY (premiers 10 chars):", API_KEY ? API_KEY.substring(0, 10) + "..." : "UNDEFINED");

  if (!API_KEY) {
    console.error("[googleAIClient] ❌ GOOGLE_API_KEY is missing!");
    throw new Error("GOOGLE_API_KEY is required for vision analysis");
  }

  console.log("[googleAIClient] ✅ Using gemini-2.5-flash via REST API");

  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  console.log("[googleAIClient] 📷 Base64 image length:", cleanBase64.length, "chars");
  console.log("[googleAIClient] 📝 System prompt length:", systemPrompt.length, "chars");
  console.log("[googleAIClient] 📝 User prompt length:", userPrompt.length, "chars");

  try {
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [
            { text: `${systemPrompt}\n\n${userPrompt}` },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: cleanBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: 8192
      }
    };

    const modelName = "gemini-2.5-flash";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;
    console.log("[googleAIClient] 🌐 API URL:", apiUrl.replace(API_KEY, "***API_KEY***"));
    console.log("[googleAIClient] 📤 Sending request to Google Gemini...");

    const response = await fetch(
      apiUrl,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody)
      }
    );

    console.log("[googleAIClient] 📥 Response status:", response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[googleAIClient] ❌ Gemini API error (${response.status}):`, errorText);
      console.error(`[googleAIClient] ❌ Full error body:`, errorText);

      // 🔍 DIAGNOSTIC INTELLIGENT: Si 404 ou 400, lister les modèles disponibles
      if (response.status === 404 || response.status === 400) {
        console.log("[googleAIClient] 🔍 DIAGNOSTIC: Fetching available models...");
        try {
          const modelsListUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
          const modelsResponse = await fetch(modelsListUrl);

          if (modelsResponse.ok) {
            const modelsData = await modelsResponse.json();
            console.log("[googleAIClient] 🔍 AVAILABLE MODELS:", JSON.stringify(modelsData, null, 2));

            // Extract just model names for easier reading
            if (modelsData.models && Array.isArray(modelsData.models)) {
              const modelNames = modelsData.models.map((m: any) => m.name || m);
              console.log("[googleAIClient] 🔍 MODEL NAMES:", JSON.stringify(modelNames));
            }
          } else {
            const modelsError = await modelsResponse.text();
            console.error("[googleAIClient] 🔍 Failed to fetch available models:", modelsError);
          }
        } catch (diagError: any) {
          console.error("[googleAIClient] 🔍 Diagnostic error:", diagError.message);
        }
      }

      if (response.status === 429) {
        console.error("[googleAIClient] ❌ Rate limit exceeded!");
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (response.status === 400) {
        console.error("[googleAIClient] ❌ Bad request - Invalid request format!");
        throw new Error(`Invalid request: ${errorText}`);
      }
      if (response.status === 401 || response.status === 403) {
        console.error("[googleAIClient] ❌ Authentication failed - Check GOOGLE_API_KEY!");
        throw new Error(`Authentication error: ${errorText}`);
      }
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    console.log("[googleAIClient] ✅ Response OK, parsing JSON...");
    const data = await response.json();
    console.log("[googleAIClient] 📊 Response data keys:", Object.keys(data));

    // Extract text from response with improved tolerance
    if (!data.candidates || data.candidates.length === 0) {
      console.error("[googleAIClient] ❌ No candidates in response!");
      console.error("[googleAIClient] ❌ Full response:", JSON.stringify(data).substring(0, 1000));
      throw new Error("No content returned from vision analysis");
    }

    console.log("[googleAIClient] ✅ Found", data.candidates.length, "candidate(s)");
    const candidate = data.candidates[0];

    // 🔍 DEBUG: Log full candidate structure for troubleshooting
    console.log("[googleAIClient] 🔍 Full candidate structure:", JSON.stringify(candidate, null, 2));

    // Check finish reason
    if (candidate.finishReason) {
      console.log("[googleAIClient] 📝 Finish reason:", candidate.finishReason);

      if (candidate.finishReason === "MAX_TOKENS") {
        console.warn("[googleAIClient] ⚠️ Response truncated due to MAX_TOKENS - consider increasing maxOutputTokens");
      } else if (candidate.finishReason === "SAFETY") {
        console.error("[googleAIClient] ❌ Response blocked by safety filters!");
        throw new Error("Content blocked by safety filters");
      } else if (candidate.finishReason === "RECITATION") {
        console.error("[googleAIClient] ❌ Response blocked due to recitation!");
        throw new Error("Content blocked due to recitation");
      }
    }

    // More tolerant parsing: try multiple paths to get text
    let text: string | undefined;

    // Path 1: Standard path
    if (candidate.content?.parts?.[0]?.text) {
      text = candidate.content.parts[0].text;
      console.log("[googleAIClient] ✅ Text extracted via standard path");
    }
    // Path 2: Alternative structure
    else if (candidate.text) {
      text = candidate.text;
      console.log("[googleAIClient] ✅ Text extracted via alternative path (candidate.text)");
    }
    // Path 3: Check all parts for any text
    else if (candidate.content?.parts && Array.isArray(candidate.content.parts)) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          text = part.text;
          console.log("[googleAIClient] ✅ Text extracted from parts array");
          break;
        }
      }
    }

    if (!text) {
      console.error("[googleAIClient] ❌ No text found in any expected location!");
      console.error("[googleAIClient] ❌ Candidate keys:", Object.keys(candidate));
      if (candidate.content) {
        console.error("[googleAIClient] ❌ Content keys:", Object.keys(candidate.content));
        if (candidate.content.parts) {
          console.error("[googleAIClient] ❌ Parts structure:", JSON.stringify(candidate.content.parts));
        }
      }
      throw new Error("No text content found in vision response");
    }

    // Even if truncated (MAX_TOKENS), use what we have
    if (candidate.finishReason === "MAX_TOKENS" && text) {
      console.warn("[googleAIClient] ⚠️ Using truncated response (partial content may be incomplete)");
    }

    console.log("[googleAIClient] ✅ callGemini15ProVision - Success!");
    console.log("[googleAIClient] 📝 Response text length:", text.length, "chars");
    console.log("[googleAIClient] 📝 Response text preview:", text.substring(0, 200) + "...");
    return text;
  } catch (error: any) {
    console.error("[googleAIClient] ❌ callGemini15ProVision - EXCEPTION:", error.message);
    console.error("[googleAIClient] ❌ Error stack:", error.stack);

    if (error.message?.includes("quota")) {
      console.error("[googleAIClient] ❌ Quota exceeded!");
      throw new Error("Google AI quota exceeded. Please check your API usage.");
    }
    if (error.message?.includes("429")) {
      console.error("[googleAIClient] ❌ Rate limit!");
      throw new Error("Rate limit exceeded. Please try again in a moment.");
    }
    if (error.message?.includes("fetch")) {
      console.error("[googleAIClient] ❌ Network error!");
      throw new Error(`Network error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Image analysis using Google AI (Legacy - for backward compatibility)
 * Uses gemini-2.0-flash-exp for vision capabilities
 * @deprecated Use callGemini15ProVision for new implementations
 */
export async function callGeminiVision(
  prompt: string,
  imageBase64: string,
  options: { temperature?: number } = {}
): Promise<string> {
  if (!genAI) {
    throw new Error("GOOGLE_API_KEY is required for vision analysis");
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
 * Image generation using Google Imagen API (100% Google)
 * Uses imagen-3.0-generate-001 for image generation and editing
 *
 * ✅ MIGRATED FROM REPLICATE TO GOOGLE API
 * ✅ NO RATE LIMITS - Google handles parallel requests
 * ✅ FAST - No artificial delays needed
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");

  if (!GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] callGeminiImageGeneration - Using Google Imagen API");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] Input image: ${imageBase64 ? 'YES (image-to-image)' : 'NO (text-to-image)'}`);

  try {
    // ✅ GOOGLE IMAGEN API - Image editing/generation
    // For image-to-image editing, we use editImage endpoint
    // For text-to-image, we use generateImages endpoint

    if (imageBase64) {
      // ✅ IMAGE-TO-IMAGE EDITING with Google Imagen
      console.log("[googleAIClient] Using Google Imagen editImage endpoint...");

      // Clean base64 data
      const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");

      const requestBody = {
        prompt: prompt,
        image: {
          bytesBase64Encoded: cleanBase64
        },
        numberOfImages: 1,
        guidance_scale: 7, // Control how closely the output follows the prompt (1-20)
        safety_filter_level: "block_only_high" // Less strict filtering for professional use
      };

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:editImage?key=${GOOGLE_API_KEY}`;

      console.log("[googleAIClient] Calling Google Imagen editImage API...");
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[googleAIClient] Google Imagen API error (${response.status}):`, errorText);
        throw new Error(`Google Imagen API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("[googleAIClient] Response received, extracting image...");

      // Extract generated image from response
      // Response format: { generatedImages: [{ bytesBase64Encoded: "..." }] }
      if (!data.generatedImages || data.generatedImages.length === 0) {
        console.error("[googleAIClient] No images in response:", JSON.stringify(data).substring(0, 200));
        throw new Error("No images returned from Google Imagen API");
      }

      const generatedImage = data.generatedImages[0];
      const base64Image = generatedImage.bytesBase64Encoded;

      if (!base64Image) {
        console.error("[googleAIClient] No base64 data in response");
        throw new Error("No base64 image data in Google response");
      }

      console.log("[googleAIClient] Image generated successfully via Google Imagen");
      return `data:image/png;base64,${base64Image}`;

    } else {
      // ✅ TEXT-TO-IMAGE GENERATION with Google Imagen
      console.log("[googleAIClient] Using Google Imagen generateImages endpoint...");

      const requestBody = {
        prompt: prompt,
        numberOfImages: 1,
        aspectRatio: "1:1",
        guidance_scale: 7,
        safety_filter_level: "block_only_high"
      };

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:generateImages?key=${GOOGLE_API_KEY}`;

      console.log("[googleAIClient] Calling Google Imagen generateImages API...");
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[googleAIClient] Google Imagen API error (${response.status}):`, errorText);
        throw new Error(`Google Imagen API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("[googleAIClient] Response received, extracting image...");

      if (!data.generatedImages || data.generatedImages.length === 0) {
        console.error("[googleAIClient] No images in response:", JSON.stringify(data).substring(0, 200));
        throw new Error("No images returned from Google Imagen API");
      }

      const generatedImage = data.generatedImages[0];
      const base64Image = generatedImage.bytesBase64Encoded;

      if (!base64Image) {
        console.error("[googleAIClient] No base64 data in response");
        throw new Error("No base64 image data in Google response");
      }

      console.log("[googleAIClient] Image generated successfully via Google Imagen");
      return `data:image/png;base64,${base64Image}`;
    }

  } catch (error: any) {
    console.error("[googleAIClient] Image generation error:", error.message);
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
    throw new Error("GOOGLE_API_KEY is required for streaming text generation");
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
