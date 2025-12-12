/**
 * UNIFIED PROMPT GENERATOR
 *
 * Generates clean, conversational prompts in English for Nano Banana.
 *
 * ✅ FIXES APPLIED:
 * - Uses conversationalTranslator to convert technical params to natural language
 * - All prompts in English (better model comprehension)
 * - Removed technical noise (±1.2 stops, percentages)
 * - Integrated derivatives into contextual instructions
 * - Mode modulates intensity of all directives
 *
 * Architecture:
 * 1. Context Header (category/subcategory/mode)
 * 2. Conversational Instructions (from translator)
 * 3. Category-Specific Directives (what to focus on)
 * 4. Preservation Rules (what NOT to change)
 */

import { getIntensityParameters, getIntensityMode } from './intensityMatrix.ts';
import { translateToConversational, type TranslationContext } from './conversationalTranslator.ts';

export interface PromptContext {
  category: string;
  subCategory: string;
  derivatives?: string[];
  enhancementMode?: string;
  validatedImprovements?: string;
  advice?: string;
  language?: string;
}

/**
 * Generate clean, conversational prompt for image enhancement
 */
export function generateContextualPrompt(context: PromptContext): string {
  const {
    category,
    subCategory,
    derivatives = [],
    enhancementMode,
    validatedImprovements,
    advice,
    language = 'en'
  } = context;

  // Determine intensity mode
  const intensityMode = getIntensityMode(enhancementMode);

  // Get intensity parameters for this focus
  const intensityParams = getIntensityParameters(subCategory, intensityMode);

  // Build conversational instructions using translator
  // NOTE: Translator only handles technical param translation
  // Derivative-specific content comes from Gemini's coherentPrompt!
  const conversationalInstructions = translateToConversational({
    mode: intensityMode,
    focus: subCategory,
    technicalParams: intensityParams
  });

  // Build sections
  const sections: string[] = [];

  // 1. CONTEXT HEADER (simple, no emojis)
  const derivative = derivatives.length > 0 ? derivatives[0] : undefined;
  sections.push(buildContextHeader(category, subCategory, intensityMode, derivative));

  // 2. CONVERSATIONAL INSTRUCTIONS (core transformation)
  if (conversationalInstructions) {
    sections.push('SPECIFIC INSTRUCTIONS:');
    sections.push(conversationalInstructions);
  }

  // 3. CATEGORY-SPECIFIC FOCUS (what to prioritize)
  sections.push(buildCategoryFocus(category, subCategory, intensityMode));

  // 4. VALIDATED IMPROVEMENTS (from previous iteration)
  if (validatedImprovements) {
    sections.push('\nPREVIOUSLY APPROVED CHANGES (PRESERVE):');
    sections.push(validatedImprovements);
  }

  // 5. ADDITIONAL ADVICE (if provided)
  if (advice) {
    sections.push('\nADDITIONAL GUIDANCE:');
    sections.push(advice);
  }

  // 6. PRESERVATION RULES (what NOT to change)
  sections.push(buildPreservationRules(category, subCategory));

  // Join all sections
  const prompt = sections.filter(s => s.length > 0).join('\n\n');

  console.log(`[PromptGenerator] Generated ${intensityMode.toUpperCase()} prompt for ${category}/${subCategory}`);
  console.log(`[PromptGenerator] Prompt length: ${prompt.length} chars`);

  return prompt;
}

/**
 * Build context header (clean, minimal)
 */
function buildContextHeader(
  category: string,
  subCategory: string,
  intensityMode: string,
  derivative?: string
): string {
  const modeLabel = intensityMode.toUpperCase();

  let header = `${modeLabel} ENHANCEMENT\nCategory: ${category}\nFocus: ${subCategory}`;

  if (derivative) {
    header += `\nContext: ${derivative}`;
  }

  return header;
}

/**
 * Build category-specific focus directives
 * Tells Nano Banana WHAT to prioritize for this category
 */
function buildCategoryFocus(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  let focus = 'PRIMARY FOCUS:\n';

  const cat = category.toLowerCase();
  const sub = subCategory.toLowerCase();

  // SELFIE/PORTRAIT
  if (cat.includes('selfie') || cat.includes('portrait')) {
    if (sub.includes('hair') || sub.includes('coiff')) {
      focus += '- Hair definition, texture, and shine\n';
      focus += '- Hair volume and natural movement\n';
      focus += '- Hair color richness';
      if (intensityMode === 'intense') {
        focus += '\n- Make hair improvements DRAMATIC and clearly visible';
      }
    } else if (sub.includes('face') || sub.includes('visage')) {
      focus += '- Facial clarity and definition\n';
      focus += '- Skin tone balance via CIE Lab adjustment and melanin distribution preservation\n';
      focus += '- Facial features: high-frequency texture preservation while maintaining identity';
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      focus += '- Makeup color vibrancy and definition\n';
      focus += '- Eye makeup clarity and emphasis\n';
      focus += '- Lip color enhancement';
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      focus += '- Clothing texture and fabric detail\n';
      focus += '- Garment color and contrast\n';
      focus += '- Overall outfit presentation';
    } else if (sub.includes('background') || sub.includes('arrière')) {
      focus += '- Background transformation and replacement\n';
      focus += '- Subject-background separation using depth\n';
      focus += '- Environmental atmosphere and mood';
    } else {
      focus += '- Overall portrait quality and appeal\n';
      focus += '- Balanced enhancement across face and composition';
    }
  }

  // COUPLE/GROUP
  else if (cat.includes('couple') || cat.includes('group')) {
    focus += '- ALL individuals must be equally enhanced\n';
    focus += '- Balanced lighting across all faces\n';
    focus += '- Group harmony and visual connection\n';
    focus += '- Preserve ALL identities (CRITICAL)';
  }

  // FASHION
  else if (cat.includes('fashion')) {
    focus += '- Fabric texture and material definition\n';
    focus += '- Color vibrancy and style coherence\n';
    focus += '- Fashion presentation and visual impact';
    if (intensityMode === 'intense') {
      focus += '\n- Create DRAMATIC fashion statement';
    }
  }

  // FOOD
  else if (cat.includes('food')) {
    focus += '- Appetizing appearance and appeal\n';
    focus += '- Food color vibrancy and natural tones\n';
    focus += '- Texture definition (crispy, creamy, etc.)\n';
    focus += '- Professional plating presentation';
  }

  // PRODUCTS
  else if (cat.includes('product')) {
    focus += '- Product detail and sharpness\n';
    focus += '- Material texture visibility\n';
    focus += '- Logo and branding clarity\n';
    focus += '- CRITICAL: Preserve product identity exactly';
  }

  // PETS
  else if (cat.includes('pet')) {
    focus += '- Fur/coat texture and shine\n';
    focus += '- Eye sparkle and clarity\n';
    focus += '- Pet personality and expression\n';
    focus += '- CRITICAL: Preserve pet identity';
  }

  // NATURE/LANDSCAPE
  else if (cat.includes('nature') || cat.includes('landscape') || cat.includes('paysage')) {
    focus += '- Atmospheric depth via perspective scattering (Rayleigh) and Z-depth gradient\n';
    focus += '- Landscape color vibrancy\n';
    focus += '- Sky and environmental elements';
    if (intensityMode === 'intense') {
      focus += '\n- Create DRAMATIC landscape transformation';
    }
  }

  // ARCHITECTURE
  else if (cat.includes('architecture') || cat.includes('building')) {
    focus += '- Architectural lines and geometry\n';
    focus += '- Structure detail and texture\n';
    focus += '- Spatial composition and lighting';
  }

  // DEFAULT
  else {
    focus += '- Overall image quality and appeal\n';
    focus += '- Balanced enhancement across all elements\n';
    focus += '- Natural and professional result';
  }

  return focus;
}

/**
 * Build preservation rules based on category
 * Tells Nano Banana what NOT to change
 */
function buildPreservationRules(category: string, subCategory: string): string {
  const cat = category.toLowerCase();

  let rules = 'PRESERVATION RULES (DO NOT CHANGE):';

  if (cat.includes('selfie') || cat.includes('portrait') ||
      cat.includes('couple') || cat.includes('group')) {
    rules += '\n- Subject identity and facial features (CRITICAL)';
    rules += '\n- Face recognizability and likeness';
    rules += '\n- Facial structure and proportions';
    rules += '\n- Natural facial characteristics';
  } else if (cat.includes('product')) {
    rules += '\n- Product identity, shape, and design (CRITICAL)';
    rules += '\n- All logos, text, and branding';
    rules += '\n- Product proportions and features';
  } else if (cat.includes('pet')) {
    rules += '\n- Pet identity and breed characteristics (CRITICAL)';
    rules += '\n- Distinctive markings and patterns';
    rules += '\n- Pet facial features and expression';
  } else if (cat.includes('food')) {
    rules += '\n- Dish identity and recognizability';
    rules += '\n- Food type and main ingredients';
    rules += '\n- Plating composition';
  } else {
    rules += '\n- Subject identity and main elements';
    rules += '\n- Core composition and structure';
    rules += '\n- Essential visual characteristics';
  }

  return rules;
}

/**
 * Generate prompt for specific category/subcategory combinations
 * (Kept for backward compatibility)
 */
export function generateCategorySpecificPrompt(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  return generateContextualPrompt({
    category,
    subCategory,
    enhancementMode: intensityMode
  });
}
