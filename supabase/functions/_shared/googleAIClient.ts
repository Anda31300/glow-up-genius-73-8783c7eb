/**
 * LOVABLE AI CLIENT
 *
 * Centralized helper for Lovable AI Gateway calls.
 * Provides access to Google Gemini and OpenAI models without managing API keys.
 * GOOGLE_AI_API_KEY is automatically provided by the platform.
 */

const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

if (!GOOGLE_AI_API_KEY) {
  console.error("[lovableAIClient] GOOGLE_AI_API_KEY not configured - AI calls will fail");
}

const AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

/**
 * Text-to-text generation using Lovable AI Gateway
 * Default model: google/gemini-2.5-flash (equivalent to gemini-2.5-flash)
 * Used for: analysis, scoring, summaries, validations
 */
export async function callGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number; model?: string } = {}
): Promise<string> {
  if (!GOOGLE_AI_API_KEY) {
    throw new Error("GOOGLE_AI_API_KEY is required for text generation");
  }

  const model = options.model || "google/gemini-2.5-flash";
  console.log(`[lovableAIClient] callGeminiText - Using model: ${model}`);

  try {
    const response = await fetch(AI_GATEWAY_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GOOGLE_AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: options.temperature ?? 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[lovableAIClient] API error (${response.status}):`, errorText);
      
      if (response.status === 429) {
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (response.status === 402) {
        throw new Error("Lovable AI credits exhausted. Please add credits to your workspace.");
      }
      throw new Error(`Lovable AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error("[lovableAIClient] No content in response:", JSON.stringify(data));
      throw new Error("No content returned from Lovable AI");
    }
    
    console.log("[lovableAIClient] callGeminiText - Success");
    return content;
  } catch (error: any) {
    console.error("[lovableAIClient] callGeminiText - Error:", error.message);
    throw error;
  }
}

/**
 * Image analysis using Lovable AI Gateway
 * Uses google/gemini-2.5-pro for vision capabilities
 * Used for: analyzing images before enhancement
 */
export async function callGeminiVision(
  prompt: string,
  imageBase64: string,
  options: { temperature?: number } = {}
): Promise<string> {
  if (!GOOGLE_AI_API_KEY) {
    throw new Error("GOOGLE_AI_API_KEY is required for vision analysis");
  }

  console.log("[lovableAIClient] callGeminiVision - Using google/gemini-2.5-pro");
  
  // Clean base64 data
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, "");
  
  try {
    const response = await fetch(AI_GATEWAY_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GOOGLE_AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro", // Pro model for better vision analysis
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${cleanBase64}`
                }
              }
            ]
          }
        ],
        temperature: options.temperature ?? 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[lovableAIClient] Vision API error (${response.status}):`, errorText);
      
      if (response.status === 429) {
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (response.status === 402) {
        throw new Error("Lovable AI credits exhausted. Please add credits to your workspace.");
      }
      throw new Error(`Lovable AI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error("[lovableAIClient] No content in vision response:", JSON.stringify(data));
      throw new Error("No content returned from vision analysis");
    }
    
    console.log("[lovableAIClient] callGeminiVision - Success");
    return content;
  } catch (error: any) {
    console.error("[lovableAIClient] callGeminiVision - Error:", error.message);
    throw error;
  }
}

/**
 * Image generation using Lovable AI Gateway
 * Uses google/gemini-2.5-flash-image for image generation
 * 
 * Note: This is a simplified version. For full image generation capabilities,
 * consider using a dedicated image generation service or extending this with
 * proper image generation endpoints.
 */
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  console.log("[lovableAIClient] callGeminiImageGeneration - Starting");
  console.log(`[lovableAIClient] Prompt length: ${prompt.length} chars`);
  console.log(`[lovableAIClient] Input image: ${imageBase64 ? 'YES' : 'NO'}`);

  // For now, image generation via Lovable AI Gateway requires special handling
  // The gateway primarily supports chat completions, not direct image generation
  // 
  // Options:
  // 1. Use a different service for image generation (e.g., Replicate, Stability AI)
  // 2. Implement a custom image generation endpoint
  // 3. Use the vision models to describe changes, then apply them programmatically
  
  throw new Error(
    "Direct image generation is not available via Lovable AI Gateway. " +
    "Please use an alternative image generation service or implement a custom solution."
  );
}

/**
 * Streaming text generation using Lovable AI Gateway
 * For future streaming implementations
 */
export async function* streamGeminiText(
  systemPrompt: string,
  userPrompt: string,
  options: { temperature?: number } = {}
): AsyncGenerator<string> {
  if (!GOOGLE_AI_API_KEY) {
    throw new Error("GOOGLE_AI_API_KEY is required for streaming text generation");
  }

  const response = await fetch(AI_GATEWAY_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GOOGLE_AI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: options.temperature ?? 0.7,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Lovable AI API error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("No response body");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") continue;
        
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            yield content;
          }
        } catch (e) {
          // Ignore parse errors for partial chunks
        }
      }
    }
  }
}
