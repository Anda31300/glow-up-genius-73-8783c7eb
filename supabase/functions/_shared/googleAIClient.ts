/**
 * GOOGLE AI CLIENT
 * 
 * Centralized helper for direct Google AI API calls using personal API key.
 * Replaces Lovable AI Gateway to control costs and billing via Google Cloud Platform.
 */

import { GoogleGenerativeAI } from "npm:@google/generative-ai@^0.21.0";

const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

if (!GOOGLE_AI_API_KEY) {
  throw new Error("GOOGLE_AI_API_KEY is not configured");
}

const genAI = new GoogleGenerativeAI(GOOGLE_AI_API_KEY);

/**
 * Text-to-text generation (gemini-2.5-flash)
 * Used for: analysis, scoring, summaries, validations
 */
export async function callGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number; model?: string } = {}
): Promise<string> {
  const modelName = options.model || "gemini-2.5-flash";
  const model = genAI.getGenerativeModel({ model: modelName });
  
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
  
  return result.response.text();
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
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  
  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  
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
  
  return result.response.text();
}

/**
 * Image generation/editing via REST API (gemini-2.5-flash-image-preview)
 * Used for: enhancing images, manual edits, diagnostics
 * 
 * Note: SDK doesn't support image output yet, using REST API directly
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
  
  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64) {
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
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
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google AI API error: ${response.status} - ${error}`);
  }
  
  const data = await response.json();
  
  // Extract base64 image from response
  const imageData = data.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data;
  
  if (!imageData) {
    throw new Error("No image data returned from Google AI API");
  }
  
  // Return as data URL
  return `data:image/jpeg;base64,${imageData}`;
}

/**
 * Streaming text generation (for future use)
 */
export async function* streamGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number } = {}
): AsyncGenerator<string> {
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
