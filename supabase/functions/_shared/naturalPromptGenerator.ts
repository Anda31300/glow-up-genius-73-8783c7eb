/**
 * NATURAL PROMPT GENERATOR
 * 
 * Translates enhancement strategies into natural language prompts
 * for Nano Banana (Gemini 2.5 Flash Image Preview) that understands
 * creative instructions, not technical parameters.
 */

/**
 * Convert a strategy into a natural language prompt
 * that Nano Banana can understand and execute
 * 
 * @param variantIndex - 0 = safe variant (60% preservation), 1-3 = exploratory (42% preservation)
 */
export function generateNaturalPrompt(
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
  },
  mode: 'subtle' | 'balanced' | 'intense' = 'balanced',
  variantIndex: number = 0
): string {
  const { primaryFocus, modeApplied, intensityDistribution, parameters } = recipe;
  
  // 🎯 P1: DYNAMIC PRESERVATION ADJUSTMENT
  // Variant 1 (index 0) = safe (60% preservation)
  // Variants 2-4 (index 1-3) = exploratory (42% preservation)
  const preservationMultiplier = variantIndex === 0 ? 1.2 : 0.85;
  const adjustedPreservation = recipe.weightDistribution.preservation * preservationMultiplier;
  
  console.log(`[naturalPromptGenerator] Variant ${variantIndex + 1}: Preservation ${(adjustedPreservation * 100).toFixed(0)}% (${variantIndex === 0 ? 'SAFE' : 'EXPLORATORY'})`);
  
  // Build natural language instructions based on intensity distribution
  const instructions: string[] = [];
  
  // Sort aspects by intensity (highest first)
  const sortedAspects = Object.entries(intensityDistribution)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 3); // Top 3 aspects
  
  // Generate natural instructions for each aspect
  for (const [aspect, intensity] of sortedAspects) {
    const instruction = generateAspectInstruction(aspect, intensity as number, modeApplied, parameters);
    if (instruction) instructions.push(instruction);
  }
  
  // Add preservation constraint based on adjusted preservation
  const preservationInstruction = generatePreservationInstruction(
    context.category,
    adjustedPreservation
  );
  
  // 🎯 P1: MODE INTENSITY MAP
  const modeIntensityMap = {
    subtle: '15-30%',
    balanced: '35-60%',
    intense: '60-85%'
  };
  const intensityRange = modeIntensityMap[mode];
  
  // Build final prompt
  const intensityLabel = {
    'intense': 'TRANSFORMATION AUDACIEUSE',
    'balanced': 'AMÉLIORATION ÉQUILIBRÉE',
    'subtle': 'RAFFINEMENT SUBTIL'
  }[modeApplied] || 'AMÉLIORATION';
  
  const prompt = `${intensityLabel} - ${recipe.label}

${recipe.description}

**PRESERVATION (${(adjustedPreservation * 100).toFixed(0)}%):**
${preservationInstruction}

**PRIMARY FOCUS (75-80%):**
${primaryFocus} transformations

**MODE INTENSITY:**
${mode}: ${intensityRange}

INSTRUCTIONS DÉTAILLÉES:
${instructions.map((instr, i) => `${i + 1}. ${instr}`).join('\n')}

CONTRAINTES:
- Intensité globale: ${recipe.globalIntensityLevel}% (mode: ${mode} = ${intensityRange})
- Cohérence: ${(recipe.coherenceScore * 100).toFixed(0)}% (tous les changements doivent fonctionner ensemble harmonieusement)
- Préservation: ${(adjustedPreservation * 100).toFixed(0)}% priorité ${variantIndex === 0 ? '(VARIANTE SÛRE)' : '(VARIANTE EXPLORATOIRE)'}
- Esthétique: ${(recipe.weightDistribution.aesthetic * 100).toFixed(0)}% priorité

IMPORTANT: Applique EXACTEMENT les instructions ci-dessus sans dévier. Ne fais PAS d'autres modifications que celles listées.`;
  
  return prompt;
}

/**
 * Generate natural instruction for a specific aspect
 */
function generateAspectInstruction(
  aspect: string,
  intensity: number,
  mode: 'subtle' | 'balanced' | 'intense',
  params: any
): string | null {
  const intensityPct = Math.round(intensity * 100);
  
  const instructions: Record<string, (i: number, m: string) => string> = {
    'background_replacement': (i, m) => 
      m === 'intense' 
        ? `Remplacer/flouter l'arrière-plan à ${i}% d'intensité. Créer un bokeh dramatique ou un arrière-plan professionnel uni.`
        : m === 'balanced'
        ? `Flouter légèrement l'arrière-plan (${i}% d'intensité) pour isoler le sujet sans perdre le contexte.`
        : `Adoucir subtilement l'arrière-plan (${i}% d'intensité) pour une légère séparation du sujet.`,
    
    'lighting_adjustment': (i, m) =>
      m === 'intense'
        ? `Modifier drastiquement l'éclairage (${i}% d'intensité). Ajouter des sources lumineuses, créer des ombres marquées, utiliser un éclairage de studio.`
        : m === 'balanced'
        ? `Optimiser l'éclairage (${i}% d'intensité) pour équilibrer les zones sombres et claires, adoucir les ombres dures.`
        : `Ajuster délicatement l'éclairage (${i}% d'intensité) pour une meilleure exposition sans changements marqués.`,
    
    'color_adjustment': (i, m) =>
      m === 'intense'
        ? `Transformer les couleurs de manière audacieuse (${i}% d'intensité). Saturer fortement, créer des contrastes chromatiques marqués.`
        : m === 'balanced'
        ? `Rehausser les couleurs (${i}% d'intensité) pour un rendu plus vibrant tout en restant naturel.`
        : `Affiner subtilement les couleurs (${i}% d'intensité) pour une palette harmonisée.`,
    
    'sharpness_enhancement': (i, m) =>
      m === 'intense'
        ? `Accentuer fortement les détails et textures (${i}% d'intensité). Créer un rendu ultra-net de type macro.`
        : m === 'balanced'
        ? `Améliorer la netteté (${i}% d'intensité) pour des détails plus crisp sans sur-traitement.`
        : `Affiner légèrement les détails (${i}% d'intensité) pour une définition subtile.`,
    
    'composition_reframe': (i, m) =>
      m === 'intense'
        ? `Recadrer l'image de manière créative (${i}% d'intensité). Appliquer la règle des tiers, modifier l'angle de vue, ajuster les proportions.`
        : m === 'balanced'
        ? `Recentrer la composition (${i}% d'intensité) selon les principes photographiques classiques.`
        : `Ajuster légèrement le cadrage (${i}% d'intensité) pour une meilleure balance visuelle.`,
    
    'perspective_adjustment': (i, m) =>
      m === 'intense'
        ? `Modifier l'angle et la perspective (${i}% d'intensité). Créer une vue plus dynamique ou corriger les distorsions.`
        : m === 'balanced'
        ? `Ajuster la perspective (${i}% d'intensité) pour une vue plus équilibrée.`
        : `Corriger subtilement la perspective (${i}% d'intensité) sans changements majeurs.`,
    
    'background_change': (i, m) => instructions['background_replacement'](i, m),
    'lighting_change': (i, m) => instructions['lighting_adjustment'](i, m),
    'saturation_change': (i, m) => instructions['color_adjustment'](i, m),
    'ambient_lighting': (i, m) => instructions['lighting_adjustment'](i, m)
  };
  
  const generator = instructions[aspect];
  return generator ? generator(intensityPct, mode) : null;
}

/**
 * Generate preservation instruction based on category and preservation weight
 */
function generatePreservationInstruction(
  category: string,
  preservationWeight: number
): string {
  const isHighPreservation = preservationWeight > 0.50;
  
  if (category === 'Selfie/Portrait' || category === 'Couple/Group') {
    if (isHighPreservation) {
      return `PRÉSERVATION IDENTITAIRE (PRIORITÉ MAXIMALE): Les traits du visage, l'expression, et l'identité de la personne doivent rester PARFAITEMENT reconnaissables. Ne JAMAIS modifier la structure faciale, la forme du visage, ou les caractéristiques distinctives.`;
    } else {
      return `PRÉSERVATION IDENTITAIRE (PRIORITÉ MOYENNE): Les traits du visage et l'expression doivent rester reconnaissables. Accepter des variations esthétiques si elles améliorent significativement l'attrait visuel.`;
    }
  } else if (category === 'Product') {
    return `PRÉSERVATION PRODUIT: La forme, la couleur, la texture, et les détails du produit doivent rester identiques. Ne modifier QUE l'éclairage, l'arrière-plan, ou la présentation.`;
  } else if (category === 'Fashion') {
    return `PRÉSERVATION TENUE: Les vêtements, motifs, couleurs, et style doivent être préservés. Modifier UNIQUEMENT l'éclairage, les ombres, ou l'arrière-plan.`;
  }
  
  return `PRÉSERVATION: Maintenir l'essence et l'identité du sujet principal malgré les améliorations.`;
}