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
 * Image generation/editing with intelligent fallback to Lovable AI Gateway
 * 
 * Strategy:
 * 1. Try personal Google AI image-capable endpoints (Gemini 2.5 Flash Image, Imagen 3)
 * 2. If they fail or don't return image data → automatic fallback to Lovable gateway
 * 
 * Used for: enhancing images, manual edits, diagnostics
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  console.log("[googleAIClient] callGeminiImageGeneration - Attempting personal Google AI image endpoints");
  
  const cleanBase64 = imageBase64 
    ? imageBase64.replace(/^data:image\/[a-z]+;base64,/, "")
    : undefined;
  
  // Strategy 1: Try Gemini 2.5 Flash Image endpoint
  const imageEndpoints = [
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent",
    "https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict"
  ];
  
  for (const endpoint of imageEndpoints) {
    try {
      console.log(`[googleAIClient] Trying endpoint: ${endpoint}`);
      
      const parts: any[] = [{ text: prompt }];
      if (cleanBase64) {
        parts.push({
          inline_data: {
            mime_type: "image/jpeg",
            data: cleanBase64
          }
        });
      }
      
      const body = {
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "image/jpeg"
        }
      };
      
      const response = await fetch(`${endpoint}?key=${GOOGLE_AI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      
      if (response.ok) {
        const data = await response.json();
        const imageData = data.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data;
        
        if (imageData) {
          console.log(`[googleAIClient] ✅ SUCCESS with personal endpoint: ${endpoint}`);
          return `data:image/jpeg;base64,${imageData}`;
        } else {
          console.warn(`[googleAIClient] ⚠️ Endpoint returned 200 but no image data: ${endpoint}`);
        }
      } else {
        const errorText = await response.text();
        console.warn(`[googleAIClient] ⚠️ Endpoint failed (${response.status}): ${endpoint}`, errorText);
      }
    } catch (endpointError: any) {
      console.warn(`[googleAIClient] ⚠️ Endpoint error: ${endpoint}`, endpointError.message);
    }
  }
  
  // Strategy 2: Fallback to Lovable AI Gateway (stable, always works)
  console.log("[googleAIClient] 🔄 FALLBACK to Lovable AI Gateway (google/gemini-2.5-flash-image-preview)");
  
  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured for fallback");
    }
    
    const content: any[] = [{ type: "text", text: prompt }];
    if (imageBase64) {
      content.push({
        type: "image_url",
        image_url: { url: imageBase64 }
      });
    }
    
    const fallbackResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image-preview",
        messages: [{ role: "user", content }],
        modalities: ["image", "text"]
      })
    });
    
    if (!fallbackResponse.ok) {
      const fallbackError = await fallbackResponse.text();
      console.error("[googleAIClient] Lovable fallback failed:", fallbackResponse.status, fallbackError);
      throw new Error(`Lovable AI Gateway error: ${fallbackResponse.status} - ${fallbackError}`);
    }
    
    const fallbackData = await fallbackResponse.json();
    const fallbackImageUrl = fallbackData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!fallbackImageUrl) {
      console.error("[googleAIClient] Lovable fallback returned no image data");
      throw new Error("No image data returned from Lovable AI Gateway");
    }
    
    console.log("[googleAIClient] ✅ FALLBACK SUCCESS via Lovable AI Gateway");
    return fallbackImageUrl;
    
  } catch (fallbackError: any) {
    console.error("[googleAIClient] CRITICAL: Both personal and fallback strategies failed:", fallbackError.message);
    throw new Error(`Image generation failed: ${fallbackError.message}`);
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
