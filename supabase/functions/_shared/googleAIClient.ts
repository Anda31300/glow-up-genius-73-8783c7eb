/**
 * GOOGLE AI CLIENT
 * 
 * Centralized helper for direct Google AI API calls using personal API key.
 * Replaces Lovable AI Gateway to control costs and billing via Google Cloud Platform.
 */

import { GoogleGenerativeAI } from "npm:@google/generative-ai@^0.21.0";

const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

// Allow module to load even without GOOGLE_AI_API_KEY for image generation fallback
if (!GOOGLE_AI_API_KEY) {
  console.warn("[googleAIClient] GOOGLE_AI_API_KEY not configured - image generation will use Lovable AI fallback");
}

// Only initialize if key exists (required for text/vision, optional for images with fallback)
const genAI = GOOGLE_AI_API_KEY ? new GoogleGenerativeAI(GOOGLE_AI_API_KEY) : null;

/**
 * Text-to-text generation (gemini-2.5-flash)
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

  console.log("[googleAIClient] callGeminiText - Using Google AI API directly");
  const modelName = options.model || "gemini-2.5-flash";
  const model = genAI.getGenerativeModel({ model: modelName });
  
  try {
    const result = await model.generateContent({
      contents: [
        { 
          role: "user", 
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] 
        }
      ],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
      }
    });
    
    console.log("[googleAIClient] callGeminiText - Success");
    return result.response.text();
  } catch (error: any) {
    console.error("[googleAIClient] callGeminiText - Google AI Error:", error.message);
    throw new Error(`Google AI API error: ${error.message}`);
  }
}

/**
 * Image analysis (gemini-2.5-flash with vision)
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

  console.log("[googleAIClient] callGeminiVision - Using Google AI API directly");
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  
  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  
  try {
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: cleanBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: options.temperature ?? 0.7,
      }
    });
    
    console.log("[googleAIClient] callGeminiVision - Success");
    return result.response.text();
  } catch (error: any) {
    console.error("[googleAIClient] callGeminiVision - Google AI Error:", error.message);
    if (error.message?.includes("429") || error.message?.includes("quota")) {
      throw new Error("Google AI quota exceeded. Please check your Google Cloud Console quotas.");
    }
    throw new Error(`Google AI API error: ${error.message}`);
  }
}

/**
 * Image generation/editing using Google AI SDK
 *
 * Uses Gemini 2.0 Flash Experimental with native image generation capability.
 * Model: gemini-2.0-flash-exp (supports responseMimeType: "image/jpeg")
 *
 * Used for: enhancing images, manual edits, diagnostics
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  if (!genAI) {
    throw new Error("GOOGLE_AI_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] 🎨 Starting image generation with Gemini 2.0 Flash Exp");
  console.log(`[googleAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[googleAIClient] Input image: ${imageBase64 ? 'YES' : 'NO'}`);

  try {
    // Clean base64 if provided
    const cleanBase64 = imageBase64
      ? imageBase64.replace(/^data:image\/[a-z]+;base64,/, "")
      : undefined;

    // Build content parts
    const parts: any[] = [{ text: prompt }];

    if (cleanBase64) {
      console.log(`[googleAIClient] Adding input image (base64 length: ${cleanBase64.length})`);
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanBase64
        }
      });
    }

    // Try primary model: gemini-2.0-flash-exp (native image generation)
    const models = [
      "gemini-2.0-flash-exp",
      "gemini-2.5-flash-image" // Fallback if available
    ];

    for (const modelName of models) {
      try {
        console.log(`[googleAIClient] Attempting with model: ${modelName}`);

        const model = genAI.getGenerativeModel({
          model: modelName
        });

        const result = await model.generateContent({
          contents: [
            {
              role: "user",
              parts: parts
            }
          ],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "image/jpeg"
          }
        });

        console.log("[googleAIClient] ✅ Generation completed, extracting image data...");

        // Extract image data from response
        const response = result.response;
        const candidate = response.candidates?.[0];

        if (!candidate) {
          console.error("[googleAIClient] ❌ No candidates in response");
          console.error("[googleAIClient] Response structure:", JSON.stringify(response, null, 2));
          continue;
        }

        // The image should be in the first part's inlineData
        const imagePart = candidate.content?.parts?.[0];
        const imageData = imagePart?.inlineData?.data;

        if (imageData) {
          const mimeType = imagePart.inlineData.mimeType || "image/jpeg";
          console.log(`[googleAIClient] ✅ SUCCESS - Image extracted (${imageData.length} chars, ${mimeType})`);
          return `data:${mimeType};base64,${imageData}`;
        } else {
          console.error("[googleAIClient] ❌ No image data in candidate");
          console.error("[googleAIClient] Candidate structure:", JSON.stringify(candidate, null, 2));
          continue;
        }

      } catch (modelError: any) {
        console.error(`[googleAIClient] ⚠️ Model ${modelName} failed:`, modelError.message);

        // Log detailed error for debugging
        if (modelError.message?.includes("404")) {
          console.error(`[googleAIClient] Model ${modelName} not found - might not be available with your API key`);
        } else if (modelError.message?.includes("429")) {
          console.error(`[googleAIClient] Rate limit exceeded - check your quota`);
        } else if (modelError.message?.includes("400")) {
          console.error(`[googleAIClient] Bad request - check prompt and configuration`);
          console.error(`[googleAIClient] Error details:`, JSON.stringify(modelError, null, 2));
        }

        // Try next model
        continue;
      }
    }

    // If we reach here, all models failed
    throw new Error(
      `Image generation failed with all available models. ` +
      `Models tried: ${models.join(', ')}. ` +
      `Check logs above for detailed error information. ` +
      `Verify your GOOGLE_AI_API_KEY has access to image generation models.`
    );

  } catch (error: any) {
    console.error("[googleAIClient] 💥 CRITICAL ERROR in image generation:", error.message);
    console.error("[googleAIClient] Stack trace:", error.stack);

    // Provide helpful error message
    if (error.message?.includes("API key")) {
      throw new Error(`Google AI API key error: ${error.message}. Please verify your GOOGLE_AI_API_KEY.`);
    } else if (error.message?.includes("quota")) {
      throw new Error(`Google AI quota exceeded: ${error.message}. Check your Google Cloud Console quotas.`);
    } else {
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }
}

/**
 * Streaming text generation (for future use)
 */
export async function* streamGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number } = {}
): AsyncGenerator<string> {
  if (!genAI) {
    throw new Error("GOOGLE_AI_API_KEY is required for streaming text generation");
  }
  
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  
  const result = await model.generateContentStream({
    contents: [
      { 
        role: "user", 
        parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] 
      }
    ],
    generationConfig: {
      temperature: options.temperature ?? 0.7,
    }
  });
  
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) {
      yield text;
    }
  }
}
