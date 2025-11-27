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

  // ========== EXISTANT : BACKGROUND, LIGHTING, etc. (NE PAS SUPPRIMER) ==========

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

  // ========== CATEGORIES CACHÉES (pour futur) ==========
  // Les directives pour Creative Art, Nature, Architecture, Events, Sports, Ads
  // peuvent être ajoutées ici si/quand les catégories sont activées

  // ========== DERIVATIVE-SPECIFIC DIRECTIVES (GARDER EXISTANT) ==========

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
