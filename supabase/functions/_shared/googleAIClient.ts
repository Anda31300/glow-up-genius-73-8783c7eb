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
 * Image generation using Google Gemini 2.0 Flash (100% Google)
 * Uses gemini-2.0-flash-exp with native image generation support
 *
 * ✅ MIGRATED FROM REPLICATE TO GOOGLE API
 * ✅ SEQUENTIAL PROCESSING - One image at a time
 * ✅ USES GOOGLE_API_KEY EXCLUSIVELY
 * ✅ GRACEFUL FAILURE - Returns null on rate limit exhaustion instead of throwing
 *
 * @returns Base64 image data URL or null if rate limit exceeded after retries
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string | null> {
  const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");

  if (!GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] callGeminiImageGeneration - Using gemini-2.0-flash-exp");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] ⚠️ MODE: TEXT-TO-IMAGE ONLY (image-to-image not supported by Gemini 2.0 REST API)`);
  if (imageBase64) {
    console.log(`[googleAIClient] ℹ️ Source image provided but will be IGNORED (prompt-based generation only)`);
  }

  // 🚨 RETRY LOGIC with 20s wait for 429 errors
  const MAX_RETRIES = 1; // One retry only
  let lastError: any = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[googleAIClient] ⏳ Retry attempt ${attempt}/${MAX_RETRIES} after rate limit...`);
      }

      // 🚨 CRITICAL FIX: Gemini 2.0 Flash Exp does NOT support image-to-image via REST API
      // It returns 0 candidates when image is provided in the request
      // SOLUTION: Use pure TEXT-TO-IMAGE generation (no source image in payload)

      console.log("[googleAIClient] ⚠️ Using TEXT-TO-IMAGE mode (Gemini 2.0 does not support image-to-image via REST API)");

      // Build the request for gemini-2.0-flash-exp (TEXT-TO-IMAGE ONLY)
      const requestBody: any = {
        contents: [
          {
            role: "user",
            parts: [
              { text: `Generate an image based on this description: ${prompt}` }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 1,
          maxOutputTokens: 4096
        }
      };

      // ❌ DO NOT send source image - Gemini 2.0 Flash Exp rejects it (0 candidates)
      // The prompt should contain all enhancement instructions instead

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GOOGLE_API_KEY}`;

      console.log("[googleAIClient] Calling gemini-2.0-flash-exp API...");
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[googleAIClient] Gemini API error (${response.status}):`, errorText);

        // 🚨 CRITICAL: Handle 429 / RESOURCE_EXHAUSTED with 20s wait and retry
        if (response.status === 429 || errorText.includes('RESOURCE_EXHAUSTED')) {
          console.error("[googleAIClient] ❌ RATE LIMIT (429) or RESOURCE_EXHAUSTED detected");

          if (attempt < MAX_RETRIES) {
            console.log("[googleAIClient] ⏳ Waiting 20 seconds before retry (Google quota limit)...");
            await new Promise(resolve => setTimeout(resolve, 20000));
            continue; // Retry
          } else {
            console.error("[googleAIClient] ❌ Max retries reached for rate limit. Returning null gracefully.");
            return null; // Return null instead of throwing to allow other images to succeed
          }
        }

        // Specific error handling for other errors
        if (response.status === 404) {
          console.error("[googleAIClient] ❌ CRITICAL: Model not found or image generation not enabled for this API key");
          console.error("[googleAIClient] ℹ️ Native image generation with Gemini requires 'Trusted Tester' access");
          console.error("[googleAIClient] ℹ️ Alternative: The API key may not have image generation capabilities enabled");
          throw new Error("Image generation not available - API key may lack required permissions");
        }
        if (response.status === 400) {
          console.error("[googleAIClient] ❌ Bad request - Invalid prompt or image format");
          throw new Error(`Invalid request: ${errorText}`);
        }

        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("[googleAIClient] Response received from gemini-2.0-flash-exp");

      // Parse response to extract image data
      if (!data.candidates || data.candidates.length === 0) {
        console.error("[googleAIClient] No candidates in response:", JSON.stringify(data).substring(0, 200));
        throw new Error("No content returned from Gemini image generation");
      }

      const candidate = data.candidates[0];
      const parts = candidate.content?.parts || [];

      // Look for image data in response (base64 in inlineData or text with data URL)
      let base64Image: string | null = null;

      for (const part of parts) {
        // Check for inline_data (most common for image generation)
        if (part.inline_data && part.inline_data.data) {
          base64Image = part.inline_data.data;
          console.log("[googleAIClient] ✅ Found image in inline_data");
          break;
        }
        // Check for inlineData (alternative format)
        if (part.inlineData && part.inlineData.data) {
          base64Image = part.inlineData.data;
          console.log("[googleAIClient] ✅ Found image in inlineData");
          break;
        }
        // Check if text contains a data URL
        if (part.text && part.text.includes('data:image')) {
          const match = part.text.match(/data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)/);
          if (match && match[1]) {
            base64Image = match[1];
            console.log("[googleAIClient] ✅ Found image in text data URL");
            break;
          }
        }
      }

      if (!base64Image) {
        console.error("[googleAIClient] ❌ No image data found in response");
        console.error("[googleAIClient] Response structure:", JSON.stringify(data).substring(0, 500));
        console.error("[googleAIClient] ℹ️ This API key may not support native image generation");
        console.error("[googleAIClient] ℹ️ Gemini can only generate images with specific 'Trusted Tester' access");
        throw new Error("No image data in response - image generation not supported by this API key");
      }

      console.log("[googleAIClient] ✅ Image generated successfully via gemini-2.0-flash-exp");
      return `data:image/png;base64,${base64Image}`;

    } catch (error: any) {
      lastError = error;
      console.error(`[googleAIClient] Image generation error (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`, error.message);

      // If not a rate limit error, don't retry
      if (!error.message?.includes('429') && !error.message?.includes('RESOURCE_EXHAUSTED')) {
        throw error;
      }
    }
  }

  // If we exhausted retries, return null gracefully
  console.error("[googleAIClient] ❌ All retry attempts failed. Returning null gracefully.");
  return null;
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
