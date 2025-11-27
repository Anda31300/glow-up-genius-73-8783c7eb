/**
 * CONTEXTUAL PROMPT GENERATOR
 * 
 * Generates ultra-precise prompts based on:
 * - Category + SubCategory + Derivative context
 * - Enhancement mode (intense/balanced/subtle)
 * - Intensity parameters from matrix
 * - Previous validated improvements
 * 
 * Eliminates generic "creative freedom" in favor of specific instructions
 */

import { getIntensityParameters, formatIntensityForPrompt, getIntensityMode } from './intensityMatrix.ts';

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
 * Generate contextual prompt for image enhancement
 */
export function generateContextualPrompt(context: PromptContext): string {
  const {
    category,
    subCategory,
    derivatives = [],
    enhancementMode,
    validatedImprovements,
    advice,
    language = 'fr'
  } = context;
  
  // Determine intensity mode
  const intensityMode = getIntensityMode(enhancementMode);
  
  // Get intensity parameters for this focus
  const intensityParams = getIntensityParameters(subCategory, intensityMode);
  
  // Build contextual prompt sections
  const sections: string[] = [];
  
  // 1. CONTEXT HEADER
  sections.push(buildContextHeader(category, subCategory, derivatives, intensityMode, language));
  
  // 2. INTENSITY PARAMETERS
  sections.push(buildIntensitySection(intensityParams, intensityMode, language));
  
  // 3. VALIDATED IMPROVEMENTS (if any)
  if (validatedImprovements) {
    sections.push(buildValidatedSection(validatedImprovements, language));
  }
  
  // 4. SPECIFIC ADVICE (if any)
  if (advice) {
    sections.push(buildAdviceSection(advice, language));
  }
  
  // 5. SPECIFIC SUBCATEGORY × MODE DIRECTIVES
  sections.push(buildSubCategoryModeDirectives(subCategory, intensityMode, derivatives, language));
  
  // 6. PRESERVATION RULES
  sections.push(buildPreservationRules(category, subCategory, language));
  
  // 7. QUALITY REQUIREMENTS
  sections.push(buildQualityRequirements(category, language));
  
  // Join all sections
  const prompt = sections.join('\n\n');
  
  console.log(`[PromptGenerator] Generated ${intensityMode.toUpperCase()} prompt for ${category}/${subCategory}`);
  
  return prompt;
}

/**
 * Build context header
 */
function buildContextHeader(
  category: string,
  subCategory: string,
  derivatives: string[],
  intensityMode: string,
  language: string
): string {
  const modeLabels = {
    fr: {
      intense: 'TRANSFORMATION INTENSE',
      balanced: 'AMÉLIORATION ÉQUILIBRÉE',
      subtle: 'RAFFINEMENT SUBTIL'
    },
    en: {
      intense: 'INTENSE TRANSFORMATION',
      balanced: 'BALANCED ENHANCEMENT',
      subtle: 'SUBTLE REFINEMENT'
    }
  };
  
  const label = modeLabels[language as 'fr' | 'en']?.[intensityMode as 'intense' | 'balanced' | 'subtle'] || modeLabels.fr[intensityMode as 'intense' | 'balanced' | 'subtle'];
  
  let header = `=== ${label} ===\n`;
  header += `Catégorie: ${category}\n`;
  header += `Focus: ${subCategory}`;
  
  if (derivatives.length > 0) {
    header += `\nContexte spécifique: ${derivatives.join(', ')}`;
  }
  
  return header;
}

/**
 * Build intensity section with specific parameters
 */
function buildIntensitySection(
  params: any,
  intensityMode: string,
  language: string
): string {
  const intensityText = formatIntensityForPrompt(params);
  
  let section = `📊 PARAMÈTRES D'INTENSITÉ (Mode ${intensityMode.toUpperCase()}):\n`;
  section += intensityText;
  
  // Add mode-specific instructions
  if (intensityMode === 'intense') {
    section += '\n\n⚡ INSTRUCTIONS CLÉS:\n';
    section += '- Transformation RADICALE et VISIBLE\n';
    section += '- Changements MARQUÉS et AUDACIEUX\n';
    section += '- Résultat DRAMATIQUEMENT différent de l\'original\n';
    section += '- Ne pas avoir peur d\'être CRÉATIF et TRANSFORMATEUR';
  } else if (intensityMode === 'balanced') {
    section += '\n\n⚖️ INSTRUCTIONS CLÉS:\n';
    section += '- Modifications SIGNIFICATIVES mais HARMONIEUSES\n';
    section += '- Changements NOTABLES tout en restant NATUREL\n';
    section += '- Équilibre entre transformation et cohérence\n';
    section += '- Amélioration visible mais pas excessive';
  } else {
    section += '\n\n🍃 INSTRUCTIONS CLÉS:\n';
    section += '- Modifications LÉGÈRES et DÉLICATES\n';
    section += '- Changements SUBTILS et RAFFINÉS\n';
    section += '- Amélioration discrète, presque imperceptible\n';
    section += '- Priorité à la NATURALITÉ et la FINESSE';
  }
  
  return section;
}

/**
 * Build validated improvements section
 */
function buildValidatedSection(validatedImprovements: string, language: string): string {
  return `✅ AMÉLIORATIONS VALIDÉES (À CONSERVER ABSOLUMENT):\n${validatedImprovements}\n\nCes modifications ont déjà été approuvées et DOIVENT être préservées dans cette itération.`;
}

/**
 * Build advice section
 */
function buildAdviceSection(advice: string, language: string): string {
  return `💡 CONSEILS D'AMÉLIORATION:\n${advice}`;
}

/**
 * Build subcategory × mode specific directives
 */
function buildSubCategoryModeDirectives(
  subCategory: string,
  intensityMode: string,
  derivatives: string[],
  language: string
): string {
  let directives = '🎯 DIRECTIVES SPÉCIFIQUES:\n';

  // ========== SELFIE/PORTRAIT ==========

  if (subCategory === 'Hairstyle' || subCategory === 'Coiffure') {
    directives += '💇 HAIR FOCUS:\n';
    directives += 'CRITICAL: Prioritize hair-specific improvements\n';
    directives += '- Hair definition and strand separation\n';
    directives += '- Natural hair shine and healthy appearance\n';
    directives += '- Hair texture enhancement (curly/straight/wavy)\n';
    directives += '- Hair color richness and depth\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC hair volume boost\n';
      directives += '- STRONG hair color vibrance\n';
    } else if (intensityMode === 'balanced') {
      directives += '- MODERATE hair volume and shine\n';
    } else {
      directives += '- SUBTLE hair refinement\n';
    }
    directives += '- PRESERVE: Face and facial features (NO changes to face)\n';
  }

  else if (subCategory === 'Face' || subCategory === 'Visage') {
    directives += '👤 FACE FOCUS:\n';
    directives += 'CRITICAL: Prioritize facial clarity and skin quality\n';
    directives += '- Facial clarity and definition\n';
    directives += '- Skin tone balance (reduce redness/discoloration)\n';
    directives += '- Natural skin glow and radiance\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG skin refinement and clarity\n';
      directives += '- VISIBLE skin improvement\n';
    } else if (intensityMode === 'balanced') {
      directives += '- MODERATE skin smoothing (preserve texture)\n';
    } else {
      directives += '- SUBTLE skin refinement (naturalness CRITICAL)\n';
    }
    directives += '- PRESERVE: Facial identity, features, and recognizability\n';
  }

  else if (subCategory === 'Make-up' || subCategory === 'Maquillage') {
    directives += '💄 MAKE-UP FOCUS:\n';
    directives += 'CRITICAL: Enhance makeup visibility and definition\n';
    directives += '- Makeup color vibrance (lips, eyes, cheeks)\n';
    directives += '- Eye definition and clarity\n';
    directives += '- Eyebrow sharpness and definition\n';
    directives += '- Skin tone balance\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC makeup enhancement\n';
      directives += '- BOLD makeup colors and definition\n';
    } else {
      directives += '- NATURAL makeup enhancement\n';
    }
    directives += '- PRESERVE: Facial features and identity\n';
  }

  else if (subCategory === 'Outfit' || subCategory === 'Tenue') {
    directives += '👔 OUTFIT FOCUS:\n';
    directives += 'CRITICAL: Enhance clothing presentation\n';
    directives += '- Fabric texture and material definition\n';
    directives += '- Clothing contrast and color vibrancy\n';
    directives += '- Pattern clarity (if applicable)\n';
    directives += '- Garment details (seams, buttons)\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG fabric definition and contrast\n';
    }
    directives += '- PRESERVE: Subject face and body (NO alterations)\n';
  }

  else if (subCategory === 'Upper Body' || subCategory === 'Haut du corps') {
    directives += '🧍 UPPER BODY FOCUS:\n';
    directives += '- Face clarity and definition\n';
    directives += '- Upper body composition\n';
    directives += '- Clothing/fabric (if visible)\n';
    directives += '- Posture and framing\n';
    directives += '- PRESERVE: Facial identity and body proportions\n';
  }

  else if (subCategory === 'Full Body' || subCategory === 'Corps entier') {
    directives += '🧘 FULL BODY FOCUS:\n';
    directives += '- Overall composition and framing\n';
    directives += '- Body silhouette and definition\n';
    directives += '- Full outfit presentation\n';
    directives += '- Background context\n';
    directives += '- PRESERVE: Facial identity and body proportions\n';
  }

  else if (subCategory === 'Full Image' || subCategory === 'Image complète') {
    directives += '🖼️ FULL IMAGE ENHANCEMENT:\n';
    directives += '- Balanced improvement across all elements\n';
    directives += '- Overall composition and harmony\n';
    directives += '- Flexibility for creative enhancements\n';
    directives += '- PRESERVE: Subject identity\n';
  }

  // ========== COUPLE/GROUP ==========

  else if (subCategory === 'Faces Only' || subCategory === 'Visages uniquement') {
    directives += '👥 MULTIPLE FACES FOCUS:\n';
    directives += 'CRITICAL: ALL faces must be clear and well-defined\n';
    directives += '- Balance lighting across all faces\n';
    directives += '- Ensure all faces are in focus\n';
    directives += '- Even skin tones across multiple people\n';
    directives += '- PRESERVE: ALL facial identities (MAXIMUM priority)\n';
  }

  else if (subCategory === 'Group Composition' || subCategory === 'Composition de groupe') {
    directives += '🎭 GROUP COMPOSITION FOCUS:\n';
    directives += '- Group arrangement and positioning\n';
    directives += '- Unified lighting across group\n';
    directives += '- Visual connection between people\n';
    directives += '- Group harmony and balance\n';
    directives += '- PRESERVE: All identities in group\n';
  }

  // ========== FASHION ==========

  else if (subCategory === 'Full Outfit' || subCategory === 'Tenue complète') {
    directives += '👗 FULL OUTFIT FOCUS:\n';
    directives += '- Complete outfit presentation\n';
    directives += '- Fabric texture and material\n';
    directives += '- Style coherence and harmony\n';
    directives += '- Fashion color balance\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC fashion impact\n';
    }
    directives += '- PRESERVE: Garment identity and style\n';
  }

  else if (subCategory === 'Upper' || subCategory === 'Haut') {
    directives += '👚 UPPER GARMENT FOCUS:\n';
    directives += '- Upper garment shape and fit\n';
    directives += '- Fabric detail and texture\n';
    directives += '- Top clothing presentation\n';
    directives += '- PRESERVE: Garment identity\n';
  }

  else if (subCategory === 'Lower' || subCategory === 'Bas') {
    directives += '👖 LOWER GARMENT FOCUS:\n';
    directives += '- Lower garment shape and fit\n';
    directives += '- Fabric detail and texture\n';
    directives += '- Bottom clothing presentation\n';
    directives += '- PRESERVE: Garment identity\n';
  }

  else if (subCategory === 'Flat Lay') {
    directives += '📐 FLAT LAY FOCUS:\n';
    directives += '- Overhead composition and arrangement\n';
    directives += '- Item placement and styling\n';
    directives += '- Color coordination\n';
    directives += '- Detail visibility from above\n';
    if (intensityMode === 'intense') {
      directives += '- CREATIVE arrangement and composition\n';
    }
  }

  else if (subCategory === 'Accessories' || subCategory === 'Accessoires') {
    directives += '💍 ACCESSORIES FOCUS:\n';
    directives += '- Accessory highlight and emphasis\n';
    directives += '- Jewelry sparkle and shine\n';
    directives += '- Metal/leather texture\n';
    directives += '- Detail sharpness\n';
    directives += '- PRESERVE: Accessory identity\n';
  }

  else if (subCategory === 'Footwear' || subCategory === 'Chaussures') {
    directives += '👟 FOOTWEAR FOCUS:\n';
    directives += '- Shoe detail and sharpness\n';
    directives += '- Material texture (leather, fabric)\n';
    directives += '- Sole and lace definition\n';
    directives += '- PRESERVE: Footwear identity\n';
  }

  // ========== FOOD ==========

  else if (subCategory === 'Full Dish' || subCategory === 'Plat complet') {
    directives += '🍽️ FULL DISH FOCUS:\n';
    directives += '- Appetizing appearance\n';
    directives += '- Plating composition\n';
    directives += '- Food color vibrancy\n';
    directives += '- Texture definition (crunchy, creamy)\n';
    directives += '- Garnish enhancement\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC food appeal\n';
    }
    directives += '- PRESERVE: Dish identity and recognizability\n';
  }

  else if (subCategory === 'Drink' || subCategory === 'Boisson') {
    directives += '🥤 DRINK FOCUS:\n';
    directives += '- Liquid clarity and transparency\n';
    directives += '- Bubble definition (if carbonated)\n';
    directives += '- Glass sparkle and shine\n';
    directives += '- Condensation (if cold)\n';
    directives += '- Drink color richness\n';
    directives += '- PRESERVE: Beverage identity\n';
  }

  else if (subCategory === 'Dessert') {
    directives += '🍰 DESSERT FOCUS:\n';
    directives += '- Dessert appeal and indulgence\n';
    directives += '- Frosting/topping definition\n';
    directives += '- Texture (smooth, layered)\n';
    directives += '- Color vibrancy\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM dessert appeal\n';
    }
    directives += '- PRESERVE: Dessert identity\n';
  }

  else if (subCategory === 'Ingredients' || subCategory === 'Ingrédients') {
    directives += '🥬 INGREDIENTS FOCUS:\n';
    directives += '- Ingredient freshness appearance\n';
    directives += '- Natural color enhancement\n';
    directives += '- Raw texture definition\n';
    directives += '- Detail clarity\n';
    directives += '- PRESERVE: Ingredient identity\n';
  }

  else if (subCategory === 'Table Setting' || subCategory === 'Dressage de table') {
    directives += '🍴 TABLE SETTING FOCUS:\n';
    directives += '- Overall table composition\n';
    directives += '- Setting harmony and balance\n';
    directives += '- Dining ambiance\n';
    directives += '- Context enhancement\n';
  }

  // ========== PRODUCTS ==========

  else if (subCategory === 'Full Product' || subCategory === 'Produit complet') {
    directives += '📦 FULL PRODUCT FOCUS:\n';
    directives += 'CRITICAL: Product identity MUST be preserved\n';
    directives += '- Logo clarity and readability\n';
    directives += '- Product detail definition\n';
    directives += '- Material texture\n';
    directives += '- PRESERVE: Product identity, logos, branding (CRITICAL)\n';
  }

  else if (subCategory === 'Packaging' || subCategory === 'Emballage') {
    directives += '📄 PACKAGING FOCUS:\n';
    directives += '- Label readability\n';
    directives += '- Packaging sharpness\n';
    directives += '- Print quality\n';
    directives += '- Box edges and definition\n';
    directives += '- PRESERVE: All text, logos, barcodes\n';
  }

  else if (subCategory === 'Product Close-up') {
    directives += '🔍 PRODUCT CLOSE-UP FOCUS:\n';
    directives += 'CRITICAL: Extreme detail and sharpness\n';
    directives += '- Macro detail definition\n';
    directives += '- Material texture visibility\n';
    directives += '- Surface quality and finish\n';
    directives += '- Edge sharpness and precision\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM detail enhancement\n';
    }
    directives += '- PRESERVE: Product identity and features\n';
  }

  else if (subCategory === 'Lifestyle/In-use' || subCategory === 'Style de vie/Utilisation') {
    directives += '🛋️ LIFESTYLE FOCUS:\n';
    directives += '- Contextual harmony\n';
    directives += '- Usage demonstration\n';
    directives += '- Product in real-life context\n';
    directives += '- Authentic use appearance\n';
    directives += '- PRESERVE: Product identity\n';
  }

  // ========== PETS ==========

  else if (subCategory === 'Pet Portrait' || subCategory === 'Portrait d\'animal') {
    directives += '🐾 PET PORTRAIT FOCUS:\n';
    directives += 'CRITICAL: Pet identity MUST be preserved\n';
    directives += '- Fur texture and shine\n';
    directives += '- Eye sparkle and clarity\n';
    directives += '- Nose detail\n';
    directives += '- Whisker definition\n';
    directives += '- Pet expression and character\n';
    directives += '- PRESERVE: Pet identity (MAXIMUM priority)\n';
  }

  else if (subCategory === 'Owner+Pet' || subCategory === 'Propriétaire+Animal') {
    directives += '👤🐾 OWNER+PET FOCUS:\n';
    directives += '- Bond and connection emphasis\n';
    directives += '- Dual focus (person + pet)\n';
    directives += '- Interaction clarity\n';
    directives += '- PRESERVE: Both identities (person + pet)\n';
  }

  else if (subCategory === 'Action') {
    directives += '⚡ PET ACTION FOCUS:\n';
    directives += '- Motion freeze and clarity\n';
    directives += '- Dynamic composition\n';
    directives += '- Movement definition\n';
    directives += '- Athletic capture\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC action freeze\n';
    }
    directives += '- PRESERVE: Pet identity in motion\n';
  }

  else if (subCategory === 'Breed Detail' || subCategory === 'Détail de race') {
    directives += '🏆 BREED DETAIL FOCUS:\n';
    directives += 'CRITICAL: Breed-specific features MUST be preserved\n';
    directives += '- Breed characteristics emphasis\n';
    directives += '- Coat pattern definition\n';
    directives += '- Marking clarity\n';
    directives += '- Distinctive traits\n';
    directives += '- PRESERVE: Breed identity (CRITICAL)\n';
  }

  // ========== CREATIVE ART ==========

  else if (subCategory === 'Full Scene' || subCategory === 'Scène complète') {
    directives += '🎨 FULL SCENE FOCUS:\n';
    directives += 'CRITICAL: Maximum creative freedom\n';
    directives += '- Overall artistic composition\n';
    directives += '- Creative interpretation and expression\n';
    directives += '- Artistic style enhancement\n';
    directives += '- Visual impact and drama\n';
    if (intensityMode === 'intense') {
      directives += '- RADICAL artistic transformation\n';
      directives += '- BOLD creative choices\n';
    } else if (intensityMode === 'balanced') {
      directives += '- SIGNIFICANT artistic enhancement\n';
    } else {
      directives += '- SUBTLE artistic refinement\n';
    }
    directives += '- FLEXIBILITY: Creative interpretation allowed\n';
  }

  else if (subCategory === 'Detail' || subCategory === 'Détail') {
    directives += '🔬 DETAIL FOCUS:\n';
    directives += '- Extreme detail clarity and definition\n';
    directives += '- Texture richness and depth\n';
    directives += '- Fine detail enhancement\n';
    directives += '- Surface quality and finish\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM detail sharpness\n';
      directives += '- DRAMATIC texture definition\n';
    }
    directives += '- Artistic detail presentation\n';
  }

  else if (subCategory === 'Medium-specific' || subCategory === 'Spécifique au médium') {
    directives += '🖌️ MEDIUM-SPECIFIC FOCUS:\n';
    directives += '- Medium characteristics emphasis\n';
    directives += '- Technique-appropriate enhancement\n';
    directives += '- Material-specific texture\n';
    directives += '- Style coherence with medium\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG medium characteristics\n';
    }
    directives += '- Respect medium authenticity\n';
  }

  else if (subCategory === 'Texture') {
    directives += '🧵 TEXTURE FOCUS:\n';
    directives += '- Texture definition and clarity\n';
    directives += '- Surface quality enhancement\n';
    directives += '- Tactile visual quality\n';
    directives += '- Material texture richness\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC texture emphasis\n';
    }
  }

  // ========== NATURE/LANDSCAPE ==========

  else if (subCategory === 'Full View' || subCategory === 'Vue complète') {
    directives += '🌄 FULL VIEW FOCUS:\n';
    directives += '- Expansive landscape beauty\n';
    directives += '- Panoramic composition\n';
    directives += '- Atmospheric depth and clarity\n';
    directives += '- Natural color vibrancy\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC landscape transformation\n';
      directives += '- BOLD color and contrast\n';
    } else if (intensityMode === 'balanced') {
      directives += '- SIGNIFICANT beauty enhancement\n';
    } else {
      directives += '- SUBTLE natural refinement\n';
    }
    directives += '- FLEXIBILITY: Creative interpretation allowed\n';
  }

  else if (subCategory === 'Landmark' || subCategory === 'Monument') {
    directives += '🏛️ LANDMARK FOCUS:\n';
    directives += '- Landmark identity and recognition\n';
    directives += '- Architectural/natural feature clarity\n';
    directives += '- Structure definition\n';
    directives += '- Iconic element emphasis\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC presentation\n';
    }
    directives += '- PRESERVE: Landmark identity and recognizability\n';
  }

  else if (subCategory === 'Scenic Detail' || subCategory === 'Détail pittoresque') {
    directives += '🍃 SCENIC DETAIL FOCUS:\n';
    directives += '- Natural detail clarity\n';
    directives += '- Scenic element definition\n';
    directives += '- Texture and pattern enhancement\n';
    directives += '- Fine natural detail\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM detail and sharpness\n';
    }
  }

  else if (subCategory === 'Golden Hour' || subCategory === 'Heure dorée') {
    directives += '🌅 GOLDEN HOUR FOCUS:\n';
    directives += 'CRITICAL: Warm golden light emphasis\n';
    directives += '- Golden hour light quality\n';
    directives += '- Warm color temperature\n';
    directives += '- Soft directional lighting\n';
    directives += '- Atmospheric glow and warmth\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC golden light enhancement\n';
      directives += '- STRONG warm color cast\n';
    } else if (intensityMode === 'balanced') {
      directives += '- ENHANCED golden light quality\n';
    } else {
      directives += '- SUBTLE golden warmth\n';
    }
  }

  // ========== ARCHITECTURE ==========

  else if (subCategory === 'Exterior' || subCategory === 'Extérieur') {
    directives += '🏢 EXTERIOR FOCUS:\n';
    directives += '- Building structure and form\n';
    directives += '- Architectural lines and geometry\n';
    directives += '- Facade detail and texture\n';
    directives += '- Exterior lighting and shadows\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC architectural presentation\n';
    }
    directives += '- PRESERVE: Building structure and identity\n';
  }

  else if (subCategory === 'Interior Room' || subCategory === 'Intérieur') {
    directives += '🛋️ INTERIOR FOCUS:\n';
    directives += '- Interior space composition\n';
    directives += '- Room ambiance and atmosphere\n';
    directives += '- Interior lighting quality\n';
    directives += '- Spatial harmony and balance\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG ambiance enhancement\n';
    }
  }

  else if (subCategory === 'Architectural Detail') {
    directives += '🔨 ARCHITECTURAL DETAIL FOCUS:\n';
    directives += 'CRITICAL: Precision and sharpness\n';
    directives += '- Architectural detail definition\n';
    directives += '- Material texture and quality\n';
    directives += '- Line precision and clarity\n';
    directives += '- Construction detail emphasis\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM detail clarity\n';
    }
    directives += '- PRESERVE: Architectural integrity\n';
  }

  else if (subCategory === 'Staging' || subCategory === 'Mise en scène') {
    directives += '🎬 STAGING FOCUS:\n';
    directives += '- Presentation and styling\n';
    directives += '- Staged composition enhancement\n';
    directives += '- Interior design appeal\n';
    directives += '- Visual merchandising quality\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC staging enhancement\n';
      directives += '- CREATIVE presentation\n';
    }
  }

  // ========== EVENTS ==========

  else if (subCategory === 'Group Shot' || subCategory === 'Photo de groupe') {
    directives += '👨‍👩‍👧‍👦 GROUP SHOT FOCUS:\n';
    directives += 'CRITICAL: ALL people must be well-presented\n';
    directives += '- Balanced lighting across all individuals\n';
    directives += '- Group composition and arrangement\n';
    directives += '- Even focus and clarity for everyone\n';
    directives += '- Unified color and tone\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG group enhancement\n';
    }
    directives += '- PRESERVE: ALL identities in the group (CRITICAL)\n';
  }

  else if (subCategory === 'Couple Highlight' || subCategory === 'Mise en valeur du couple') {
    directives += '💑 COUPLE HIGHLIGHT FOCUS:\n';
    directives += 'CRITICAL: Both individuals must be preserved\n';
    directives += '- Couple connection and intimacy\n';
    directives += '- Romantic atmosphere\n';
    directives += '- Flattering presentation for both\n';
    directives += '- Emotional moment capture\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC romantic enhancement\n';
    }
    directives += '- PRESERVE: Both identities (MAXIMUM priority)\n';
  }

  else if (subCategory === 'Speaker' || subCategory === 'Orateur') {
    directives += '🎤 SPEAKER FOCUS:\n';
    directives += '- Speaker presence and authority\n';
    directives += '- Clear facial visibility\n';
    directives += '- Professional presentation\n';
    directives += '- Engagement and expression\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG professional impact\n';
    }
    directives += '- PRESERVE: Speaker identity\n';
  }

  else if (subCategory === 'Candids' || subCategory === 'Spontanés') {
    directives += '📸 CANDIDS FOCUS:\n';
    directives += '- Natural spontaneous moments\n';
    directives += '- Authentic expressions and emotions\n';
    directives += '- Moment preservation\n';
    directives += '- Natural atmosphere\n';
    if (intensityMode === 'intense') {
      directives += '- ENHANCED emotional impact\n';
    } else {
      directives += '- PRESERVE naturalness and authenticity\n';
    }
    directives += '- PRESERVE: Subject identities\n';
  }

  // ========== SPORTS/FITNESS ==========

  else if (subCategory === 'Action Shot') {
    directives += '⚡ ACTION SHOT FOCUS:\n';
    directives += 'CRITICAL: Motion freeze and clarity\n';
    directives += '- Sharp action freeze\n';
    directives += '- Dynamic movement capture\n';
    directives += '- Athletic motion definition\n';
    directives += '- Energy and dynamism\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC action emphasis\n';
      directives += '- MAXIMUM motion sharpness\n';
    }
    directives += '- PRESERVE: Athlete identity in motion\n';
  }

  else if (subCategory === 'Pose/Form' || subCategory === 'Pose/Forme') {
    directives += '🧘 POSE/FORM FOCUS:\n';
    directives += '- Body form and posture\n';
    directives += '- Muscle definition clarity\n';
    directives += '- Athletic physique presentation\n';
    directives += '- Form precision\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG physique definition\n';
    }
    directives += '- PRESERVE: Athlete identity and proportions\n';
  }

  else if (subCategory === 'Equipment' || subCategory === 'Équipement') {
    directives += '🏋️ EQUIPMENT FOCUS:\n';
    directives += '- Equipment detail and sharpness\n';
    directives += '- Gear presentation quality\n';
    directives += '- Material texture and quality\n';
    directives += '- Equipment context and use\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM equipment clarity\n';
    }
    directives += '- PRESERVE: Equipment identity\n';
  }

  else if (subCategory === 'Progress' || subCategory === 'Progrès') {
    directives += '📈 PROGRESS FOCUS:\n';
    directives += '- Transformation presentation\n';
    directives += '- Progress visualization\n';
    directives += '- Achievement emphasis\n';
    directives += '- Before/after consistency\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC progress visualization\n';
    }
    directives += '- PRESERVE: Subject identity for comparison\n';
  }

  // ========== ADS/MARKETING ==========

  else if (subCategory === 'Product Ad' || subCategory === 'Publicité produit') {
    directives += '📢 PRODUCT AD FOCUS:\n';
    directives += 'CRITICAL: Maximum visual impact\n';
    directives += '- Product hero presentation\n';
    directives += '- Commercial appeal maximization\n';
    directives += '- Attention-grabbing composition\n';
    directives += '- Professional advertising quality\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC advertising impact\n';
      directives += '- BOLD visual presentation\n';
    }
    directives += '- PRESERVE: Product identity\n';
  }

  else if (subCategory === 'Lifestyle' || subCategory === 'Style de vie') {
    directives += '🌟 LIFESTYLE FOCUS:\n';
    directives += '- Aspirational lifestyle presentation\n';
    directives += '- Emotional connection and appeal\n';
    directives += '- Contextual storytelling\n';
    directives += '- Brand atmosphere and values\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM lifestyle appeal\n';
      directives += '- CREATIVE interpretation allowed\n';
    }
  }

  else if (subCategory === 'Banner' || subCategory === 'Bannière') {
    directives += '🎯 BANNER FOCUS:\n';
    directives += 'CRITICAL: Immediate visual impact\n';
    directives += '- Strong attention capture\n';
    directives += '- Clear focal point\n';
    directives += '- High-impact composition\n';
    directives += '- Commercial-grade quality\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM visual impact\n';
      directives += '- BOLD and eye-catching\n';
    }
  }

  else if (subCategory === 'Story/Vertical') {
    directives += '📱 STORY/VERTICAL FOCUS:\n';
    directives += '- Vertical format optimization\n';
    directives += '- Mobile-first composition\n';
    directives += '- Social media appeal\n';
    directives += '- Engaging visual narrative\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG social media impact\n';
    }
  }

  // ========== LEGACY SUBCATEGORIES (BACKGROUND, LIGHTING, etc.) ==========

  else if (subCategory === 'Arrière-plan' || subCategory === 'Background') {
    if (intensityMode === 'intense') {
      directives += '⚡ ARRIÈRE-PLAN INTENSE:\n';
      directives += '- Si fond blanc/plat → PROPOSER un fond cohérent (couleurs complémentaires au sujet)\n';
      directives += '- Le nouveau fond DOIT être RADICALEMENT différent de l\'original\n';
      directives += '- Créer une NOUVELLE AMBIANCE forte et harmonieuse avec le sujet\n';
      directives += '- Bokeh prononcé si approprié (séparation sujet/fond)\n';
      directives += '- PRÉSERVER ABSOLUMENT le sujet/visage (aucune déformation)\n';
    } else if (intensityMode === 'balanced') {
      directives += '⚖️ ARRIÈRE-PLAN ÉQUILIBRÉ:\n';
      directives += '- Changer significativement l\'ambiance du fond\n';
      directives += '- Améliorer la profondeur et la séparation sujet/fond\n';
      directives += '- Modifications perceptibles mais naturelles\n';
      directives += '- Pas de déformation du sujet\n';
    } else {
      directives += '🍃 ARRIÈRE-PLAN SUBTIL:\n';
      directives += '- Retouches minimes (teinte/lumière)\n';
      directives += '- Pas de remplacement complet\n';
      directives += '- Légère amélioration de la profondeur uniquement\n';
    }
  }

  // ========== DERIVATIVE-SPECIFIC DIRECTIVES ==========

  if (derivatives.length > 0) {
    directives += '\n📱 USAGE SPÉCIFIQUE:\n';
    for (const deriv of derivatives) {
      if (deriv === 'LinkedIn' || deriv === 'Professional') {
        directives += '- LINKEDIN/PRO: Fond neutre, éclairage doux, composition poitrine/visage, regard caméra si possible\n';
      } else if (deriv === 'Dating' || deriv === 'Dating Apps' || deriv === 'Applications de rencontre') {
        directives += '- DATING: Lumière chaude, fond harmonieux, naturel ET attrayant, authenticité\n';
      } else if (deriv === 'E-commerce') {
        directives += '- E-COMMERCE: Fond blanc/clean, pas de déformation produit, netteté maximale\n';
      } else if (deriv === 'Social Media' || deriv === 'Réseaux sociaux') {
        directives += '- SOCIAL MEDIA: Esthétique forte, couleurs vibrantes, composition dynamique\n';
      } else if (deriv === 'Portfolio') {
        directives += '- PORTFOLIO: Qualité professionnelle, composition soignée, présentation impeccable\n';
      } else if (deriv === 'Restaurant Menu' || deriv === 'Menu restaurant') {
        directives += '- MENU RESTAURANT: Présentation appétissante, éclairage professionnel, couleurs naturelles\n';
      } else if (deriv === 'Marketplace') {
        directives += '- MARKETPLACE: Fond neutre, produit bien visible, qualité commerciale\n';
      }
    }
  }

  return directives;
}

/**
 * Build preservation rules based on context
 */
function buildPreservationRules(category: string, subCategory: string, language: string): string {
  let rules = '🛡️ RÈGLES DE PRÉSERVATION:\n';
  
  // Context-specific preservation rules
  if (category === 'Selfie/Portrait') {
    rules += '- CRITIQUE: Préserver l\'identité du visage (traits, expression, reconnaissance)\n';
    rules += '- Garder la structure faciale intacte\n';
    rules += '- Ne pas altérer les caractéristiques distinctives';
    
    if (subCategory === 'Arrière-plan' || subCategory === 'Background') {
      rules += '\n- Le sujet principal doit rester parfaitement reconnaissable\n';
      rules += '- UNIQUEMENT modifier l\'arrière-plan, PAS le sujet';
    }
  } else if (category === 'Product') {
    rules += '- Préserver l\'identité du produit (forme, logo, packaging)\n';
    rules += '- Garder les détails essentiels du produit\n';
    rules += '- Ne pas déformer l\'apparence du produit';
  } else if (category === 'Pets') {
    rules += '- CRITIQUE: Préserver l\'identité de l\'animal (pelage, traits, expression)\n';
    rules += '- Garder les caractéristiques distinctives de l\'animal\n';
    rules += '- Ne pas altérer l\'apparence de l\'animal';
  } else {
    rules += '- Préserver les éléments principaux du sujet\n';
    rules += '- Garder la cohérence visuelle\n';
    rules += '- Ne pas dénaturer l\'essence de l\'image';
  }
  
  return rules;
}

/**
 * Build quality requirements
 */
function buildQualityRequirements(category: string, language: string): string {
  let requirements = '⭐ EXIGENCES QUALITÉ:\n';
  
  if (category === 'Product') {
    requirements += '- Netteté maximale et détails ultra-définis\n';
    requirements += '- Éclairage professionnel et uniforme\n';
    requirements += '- Couleurs précises et fidèles\n';
    requirements += '- Présentation commerciale impeccable';
  } else if (category === 'Selfie/Portrait') {
    requirements += '- Peau naturelle et textures préservées\n';
    requirements += '- Éclairage flatteur mais réaliste\n';
    requirements += '- Couleurs naturelles et harmonieuses\n';
    requirements += '- Aspect professionnel sans sur-traitement';
  } else if (category === 'Fashion') {
    requirements += '- Esthétique forte et cohérence stylistique\n';
    requirements += '- Mise en valeur des vêtements/accessoires\n';
    requirements += '- Ambiance visuelle distinctive\n';
    requirements += '- Qualité éditoriale';
  } else if (category === 'Food') {
    requirements += '- Aspect appétissant et attractif\n';
    requirements += '- Couleurs vives et naturelles\n';
    requirements += '- Détails et textures bien définis\n';
    requirements += '- Présentation gastronomique';
  } else {
    requirements += '- Qualité professionnelle\n';
    requirements += '- Cohérence visuelle\n';
    requirements += '- Rendu naturel et harmonieux\n';
    requirements += '- Absence d\'artefacts visuels';
  }
  
  return requirements;
}

/**
 * Generate prompt for specific category/subcategory combinations
 */
export function generateCategorySpecificPrompt(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  // This function can be extended with highly specific prompts for edge cases
  // For now, it uses the main generator
  return generateContextualPrompt({
    category,
    subCategory,
    enhancementMode: intensityMode
  });
}
