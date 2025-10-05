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
  
  // Background specific directives
  if (subCategory === 'Arrière-plan' || subCategory === 'Background') {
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
  
  // Outfit/Style specific directives
  if (subCategory === 'Outfit' || subCategory === 'Make-up') {
    if (intensityMode === 'intense') {
      directives += '⚡ STYLE/OUTFIT INTENSE:\n';
      directives += '- Ambiance FORTE sculptant le vêtement/maquillage\n';
      directives += '- Lumière plus SCULPTÉE et dramatique mais naturelle\n';
      directives += '- NE PAS changer couleur/pattern des vêtements\n';
      directives += '- PRÉSERVER strictement le visage (traits, expression)\n';
      directives += '- Mise en valeur maximale par l\'éclairage uniquement\n';
    } else if (intensityMode === 'balanced') {
      directives += '⚖️ STYLE/OUTFIT ÉQUILIBRÉ:\n';
      directives += '- Ambiance perceptible mais naturelle\n';
      directives += '- Renfort contraste/texture sans sur-traitement\n';
      directives += '- Préserver couleurs et patterns originaux\n';
      directives += '- Préserver le visage\n';
    } else {
      directives += '🍃 STYLE/OUTFIT SUBTIL:\n';
      directives += '- Micro-ajustements peau/lumière\n';
      directives += '- Rendu très proche de l\'original\n';
      directives += '- Finesse maximale\n';
    }
  }
  
  // Derivative-specific directives
  if (derivatives.length > 0) {
    directives += '\n📱 USAGE SPÉCIFIQUE:\n';
    for (const deriv of derivatives) {
      if (deriv === 'LinkedIn' || deriv === 'Professional') {
        directives += '- LINKEDIN/PRO: Fond neutre, éclairage doux, composition poitrine/visage, regard caméra si possible\n';
      } else if (deriv === 'Dating' || deriv === 'Dating Apps') {
        directives += '- DATING: Lumière chaude, fond harmonieux, naturel ET attrayant, authenticité\n';
      } else if (deriv === 'E-commerce') {
        directives += '- E-COMMERCE: Fond blanc/clean, pas de déformation produit, netteté maximale\n';
      } else if (deriv === 'Social Media') {
        directives += '- SOCIAL MEDIA: Esthétique forte, couleurs vibrantes, composition dynamique\n';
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
