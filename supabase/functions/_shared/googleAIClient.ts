/**
 * GOOGLE AI CLIENT FOR SUPABASE (DENO)
 *
 * Direct Google AI API integration
 * Uses GOOGLE_API_KEY for authentication
 *
 * Functions:
 * - callGeminiText: Text-to-text generation (scoring, analysis)
 * - callGemini15ProVision: Image analysis with vision capabilities
 * - callGeminiImageGeneration: Text-to-image generation (NEW)
 */

import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.21.0";

const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");

if (!GOOGLE_API_KEY) {
  console.error("[googleAIClient] GOOGLE_API_KEY not configured - AI calls will fail");
}

const genAI = GOOGLE_API_KEY ? new GoogleGenerativeAI(GOOGLE_API_KEY) : null;

/**
 * Text-to-text generation using Google Gemini
 * Model: gemini-2.0-flash-exp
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
 * Image analysis using Google Gemini Vision via REST API
 * Model: gemini-2.0-flash-exp
 * Used for: image analysis before enhancement
 */
export async function callGemini15ProVision(
  systemPrompt: string,
  userPrompt: string,
  imageBase64: string,
  options: { temperature?: number } = {}
): Promise<string> {
  const API_KEY = Deno.env.get("GOOGLE_API_KEY");

  console.log("[googleAIClient] callGemini15ProVision - START");
  console.log("[googleAIClient] GOOGLE_API_KEY present:", !!API_KEY);

  if (!API_KEY) {
    console.error("[googleAIClient] GOOGLE_API_KEY is missing!");
    throw new Error("GOOGLE_API_KEY is required for vision analysis");
  }

  console.log("[googleAIClient] Using gemini-2.0-flash-exp via REST API");

  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  console.log("[googleAIClient] Base64 image length:", cleanBase64.length, "chars");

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

    const modelName = "gemini-2.0-flash-exp";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;
    console.log("[googleAIClient] Sending request to Google Gemini...");

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody)
    });

    console.log("[googleAIClient] Response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[googleAIClient] Gemini API error (${response.status}):`, errorText);

      if (response.status === 429) {
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (response.status === 400) {
        throw new Error(`Invalid request: ${errorText}`);
      }
      if (response.status === 401 || response.status === 403) {
        throw new Error(`Authentication error: ${errorText}`);
      }
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    console.log("[googleAIClient] Response OK, parsing JSON...");
    const data = await response.json();

    // Extract text from response
    if (!data.candidates || data.candidates.length === 0) {
      console.error("[googleAIClient] No candidates in response!");
      throw new Error("No content returned from vision analysis");
    }

    console.log("[googleAIClient] Found", data.candidates.length, "candidate(s)");
    const candidate = data.candidates[0];

    // Check finish reason
    if (candidate.finishReason) {
      console.log("[googleAIClient] Finish reason:", candidate.finishReason);

      if (candidate.finishReason === "SAFETY") {
        throw new Error("Content blocked by safety filters");
      } else if (candidate.finishReason === "RECITATION") {
        throw new Error("Content blocked due to recitation");
      }
    }

    // Extract text from multiple possible paths
    let text: string | undefined;

    if (candidate.content?.parts?.[0]?.text) {
      text = candidate.content.parts[0].text;
    } else if (candidate.text) {
      text = candidate.text;
    } else if (candidate.content?.parts && Array.isArray(candidate.content.parts)) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          text = part.text;
          break;
        }
      }
    }

    if (!text) {
      console.error("[googleAIClient] No text found in response!");
      throw new Error("No text content found in vision response");
    }

    console.log("[googleAIClient] callGemini15ProVision - Success");
    console.log("[googleAIClient] Response text length:", text.length, "chars");
    return text;
  } catch (error: any) {
    console.error("[googleAIClient] callGemini15ProVision - Error:", error.message);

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
 * Image generation using Google Gemini 2.0 Flash
 * Model: gemini-2.0-flash-exp
 * Mode: TEXT-TO-IMAGE ONLY (no image input support)
 *
 * Returns: Base64 image data URL or null on rate limit exhaustion
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string | null> {
  const API_KEY = Deno.env.get("GOOGLE_API_KEY");

  if (!API_KEY) {
    throw new Error("GOOGLE_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] callGeminiImageGeneration - Using gemini-2.0-flash-exp");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] MODE: TEXT-TO-IMAGE ONLY`);

  if (imageBase64) {
    console.log(`[googleAIClient] Source image provided but will be IGNORED (text-to-image only)`);
  }

  // Retry logic for 429 errors
  const MAX_RETRIES = 1;
  let lastError: any = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[googleAIClient] Retry attempt ${attempt}/${MAX_RETRIES}...`);
      }

      // Build request payload (TEXT-TO-IMAGE)
      const requestBody = {
        contents: [
          {
            role: "user",
            parts: [
              { text: `Generate an image of: ${prompt}` }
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

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`;

      console.log("[googleAIClient] Calling Gemini API for image generation...");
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

        // Handle 429 rate limit with retry
        if (response.status === 429 || errorText.includes('RESOURCE_EXHAUSTED')) {
          console.error("[googleAIClient] Rate limit or resource exhausted");

          if (attempt < MAX_RETRIES) {
            console.log("[googleAIClient] Waiting 10 seconds before retry...");
            await new Promise(resolve => setTimeout(resolve, 10000));
            continue;
          } else {
            console.error("[googleAIClient] Max retries reached. Returning null gracefully.");
            return null;
          }
        }

        // Other errors
        if (response.status === 404) {
          throw new Error("Image generation not available - model not found or API key lacks permissions");
        }
        if (response.status === 400) {
          throw new Error(`Invalid request: ${errorText}`);
        }

        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("[googleAIClient] Response received");

      // Parse response to extract image data
      if (!data.candidates || data.candidates.length === 0) {
        console.error("[googleAIClient] No candidates in response");
        throw new Error("No content returned from image generation");
      }

      const candidate = data.candidates[0];
      const parts = candidate.content?.parts || [];

      // Look for image data in response
      let base64Image: string | null = null;

      for (const part of parts) {
        // Check for inline_data
        if (part.inline_data && part.inline_data.data) {
          base64Image = part.inline_data.data;
          console.log("[googleAIClient] Found image in inline_data");
          break;
        }
        // Check for inlineData (alternative format)
        if (part.inlineData && part.inlineData.data) {
          base64Image = part.inlineData.data;
          console.log("[googleAIClient] Found image in inlineData");
          break;
        }
        // Check if text contains a data URL
        if (part.text && part.text.includes('data:image')) {
          const match = part.text.match(/data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)/);
          if (match && match[1]) {
            base64Image = match[1];
            console.log("[googleAIClient] Found image in text data URL");
            break;
          }
        }
      }

      if (!base64Image) {
        console.error("[googleAIClient] No image data found in response");
        throw new Error("No image data in response - image generation not supported by this API key");
      }

      console.log("[googleAIClient] Image generated successfully");
      return `data:image/png;base64,${base64Image}`;

    } catch (error: any) {
      lastError = error;
      console.error(`[googleAIClient] Error (attempt ${attempt + 1}/${MAX_RETRIES + 1}):`, error.message);

      // If not a rate limit error, don't retry
      if (!error.message?.includes('429') && !error.message?.includes('RESOURCE_EXHAUSTED')) {
        throw error;
      }
    }
  }

  // All retries exhausted
  console.error("[googleAIClient] All retry attempts failed. Returning null.");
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
