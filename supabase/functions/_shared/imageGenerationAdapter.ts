/**
 * IMAGE GENERATION ADAPTER SYSTEM
 * 
 * Provides abstraction layer for multiple AI image generation models.
 * Currently supports Gemini (Nano Banana) with planned support for DALL-E, Midjourney, etc.
 * 
 * Purpose: Enable easy switching between different image generation APIs while
 * maintaining consistent prompt formatting and generation logic.
 */

import { generateNaturalPrompt } from './naturalPromptGenerator.ts';

export interface ImageAdapter {
  name: string;
  description: string;
  supportedModes: Array<'creative' | 'faithful'>;
  maxImageSize: number; // Max base64 size in bytes
  
  /**
   * Format a recipe and context into a model-specific prompt
   */
  formatPrompt(
    recipe: {
      primaryFocus: string;
      label: string;
      description: string;
      parameters?: any;
      intensityDistribution: Record<string, number>;
      weightDistribution: {
        preservation: number;
        aesthetic: number;
        technical: number;
        theme: number;
      };
      coherenceScore: number;
      modeApplied: 'subtle' | 'balanced' | 'intense';
      globalIntensityLevel: number;
    },
    context: {
      category: string;
      subCategory: string;
      language: string;
      renderMode?: 'creative' | 'faithful';
    },
    mode: 'subtle' | 'balanced' | 'intense',
    variantIndex: number,
    iterationCount: number
  ): string;
  
  /**
   * Generate an image using the model's API
   */
  generateImage(
    prompt: string,
    imageBase64: string,
    apiKey: string,
    options?: Record<string, any>
  ): Promise<string>; // Returns new image as base64
}

/**
 * GEMINI ADAPTER (Nano Banana - Gemini 2.5 Flash Image Preview)
 * 
 * Characteristics:
 * - Excellent at understanding natural language prompts
 * - Supports creative and faithful modes well
 * - Handles complex multi-step transformations
 * - Good at preserving identity while making changes
 */
export const GEMINI_ADAPTER: ImageAdapter = {
  name: 'Gemini 2.5 Flash Image Preview',
  description: 'Nano Banana - Natural language image editor with strong preservation capabilities',
  supportedModes: ['creative', 'faithful'],
  maxImageSize: 20 * 1024 * 1024, // 20MB
  
  formatPrompt(recipe, context, mode, variantIndex, iterationCount) {
    // Use existing naturalPromptGenerator
    return generateNaturalPrompt(recipe, context, mode, variantIndex, iterationCount);
  },
  
  async generateImage(prompt, imageBase64, apiKey, options = {}) {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: imageBase64 }
              }
            ]
          }
        ],
        modalities: ['image', 'text'],
        ...options
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    const generatedImageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    
    if (!generatedImageUrl) {
      throw new Error('No image returned from Gemini API');
    }
    
    return generatedImageUrl; // Already in base64 format
  }
};

/**
 * 🎯 ÉTAPE E: QWEN ADAPTER (Qwen-Image Edit) - PLACEHOLDER ONLY
 * 
 * Characteristics:
 * - Excellent at local editing and identity preservation
 * - Strong performance on leaderboard benchmarks
 * - Best for portrait and product editing
 * - Supports creative mode primarily
 * 
 * NOTE: Implementation ready but NOT ACTIVE - awaiting user activation
 */
/* COMMENTED OUT - TO BE ACTIVATED LATER
export const QWEN_ADAPTER: ImageAdapter = {
  name: 'Qwen Image Edit',
  description: 'Qwen-based editor - Best for portrait preservation and local edits',
  supportedModes: ['creative', 'faithful'],
  maxImageSize: 15 * 1024 * 1024, // 15MB
  
  formatPrompt(recipe, context, mode, variantIndex, iterationCount) {
    // Qwen prefers shorter, more direct prompts (similar to DALL-E)
    const intensityLabel = mode === 'intense' ? 'Dramatically enhance' : 
                          mode === 'balanced' ? 'Improve' : 
                          'Subtly refine';
    
    return `${intensityLabel} this ${context.category}: ${recipe.description}. Focus: ${recipe.primaryFocus}. Preserve subject identity.`;
  },
  
  async generateImage(prompt, imageBase64, apiKey, options = {}) {
    // TODO: Implement Qwen API call (via CometAPI or similar)
    throw new Error('QWEN_ADAPTER not activated yet. Use GEMINI_ADAPTER for now.');
  }
};
*/

/**
 * 🎯 ÉTAPE E: FLUX ADAPTER (Flux.1 Dev) - PLACEHOLDER ONLY
 * 
 * Characteristics:
 * - Excellent aesthetic quality
 * - Best for creative, artistic transformations
 * - Higher latency but better visual results
 * - Free tier available but unstable
 * 
 * NOTE: Implementation ready but NOT ACTIVE - awaiting user activation
 */
/* COMMENTED OUT - TO BE ACTIVATED LATER
export const FLUX_ADAPTER: ImageAdapter = {
  name: 'Flux.1 Dev',
  description: 'Flux-based generator - Best for artistic, high-quality transformations',
  supportedModes: ['creative'],
  maxImageSize: 10 * 1024 * 1024, // 10MB
  
  formatPrompt(recipe, context, mode, variantIndex, iterationCount) {
    // Flux prefers short, artistic prompts
    return `${recipe.description}. ${recipe.primaryFocus}. High quality, professional look.`;
  },
  
  async generateImage(prompt, imageBase64, apiKey, options = {}) {
    // TODO: Implement Flux API call
    throw new Error('FLUX_ADAPTER not activated yet. Use GEMINI_ADAPTER for now.');
  }
};
*/

/**
 * DALL-E ADAPTER (OpenAI DALL-E 3) - STRUCTURE ONLY
 * 
 * Characteristics:
 * - Prefers shorter, more direct prompts
 * - Best for creative transformations
 * - Less granular control than Gemini
 * - Does not support faithful mode well
 * 
 * NOTE: Implementation incomplete - requires OpenAI API integration
 */
export const DALLE_ADAPTER: ImageAdapter = {
  name: 'DALL-E 3',
  description: 'OpenAI image generation - Best for creative artistic transformations',
  supportedModes: ['creative'], // DALL-E doesn't support faithful mode well
  maxImageSize: 4 * 1024 * 1024, // 4MB
  
  formatPrompt(recipe, context, mode, variantIndex, iterationCount) {
    // DALL-E prefers short, direct prompts
    const intensityLabel = mode === 'intense' ? 'dramatically enhance' : 
                          mode === 'balanced' ? 'improve' : 
                          'subtly refine';
    
    return `${intensityLabel} this ${context.category} image: ${recipe.description}. 
Focus on ${recipe.primaryFocus}. 
Style: ${mode === 'intense' ? 'bold and cinematic' : mode === 'balanced' ? 'natural but enhanced' : 'subtle and refined'}.
Language: ${context.language}`;
  },
  
  async generateImage(prompt, imageBase64, apiKey, options = {}) {
    // TODO: Implement OpenAI DALL-E 3 API call
    // OpenAI uses gpt-image-1 model for image editing
    throw new Error('DALL-E adapter not implemented yet. Use GEMINI_ADAPTER for now.');
    
    /* PLANNED IMPLEMENTATION:
    const response = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        image: imageBase64,
        prompt: prompt,
        n: 1,
        size: '1024x1024',
        ...options
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DALL-E API error: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    return data.data[0].b64_json;
    */
  }
};

/**
 * Get the appropriate adapter based on model name
 */
export function getAdapter(modelName: string): ImageAdapter {
  const adapters: Record<string, ImageAdapter> = {
    'gemini': GEMINI_ADAPTER,
    'nano-banana': GEMINI_ADAPTER,
    'nano_banana': GEMINI_ADAPTER,
    'gemini-2.5-flash-image-preview': GEMINI_ADAPTER,
    'dalle': DALLE_ADAPTER,
    'dalle3': DALLE_ADAPTER,
    'gpt-image-1': DALLE_ADAPTER,
    // 🎯 ÉTAPE E: Adapters prêts pour activation future
    // 'qwen': QWEN_ADAPTER,
    // 'qwen-image-edit': QWEN_ADAPTER,
    // 'flux': FLUX_ADAPTER,
    // 'flux.1': FLUX_ADAPTER,
  };
  
  const adapter = adapters[modelName.toLowerCase()];
  
  if (!adapter) {
    console.warn(`[imageGenerationAdapter] Unknown model: ${modelName}, falling back to Gemini`);
    return GEMINI_ADAPTER;
  }
  
  return adapter;
}

/**
 * Validate that an adapter supports the requested render mode
 */
export function validateAdapterMode(
  adapter: ImageAdapter,
  renderMode: 'creative' | 'faithful'
): boolean {
  return adapter.supportedModes.includes(renderMode);
}
