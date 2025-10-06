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
  // Mode multiplier: Intense = plus créatif (0.65), Balanced/Subtle = standard (1.0)
  const modeMultiplier = modeApplied === 'intense' ? 0.65 : 1.0;
  
  // Variant 1 (index 0) = safe (60% preservation base)
  // Variants 2-4 (index 1-3) = exploratory (42% preservation base)
  // En mode intense, ces valeurs deviennent ~39% (safe) et ~27.3% (exploratory)
  const preservationMultiplier = variantIndex === 0 ? 1.2 : 0.85;
  const adjustedPreservation = recipe.weightDistribution.preservation * preservationMultiplier * modeMultiplier;
  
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
    intense: '75-95%' // ✅ Permet transformations radicales (coucher de soleil, etc.)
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

**MODE RULES:**
${mode === 'intense' ? `🔥 MODE INTENSE:
- You CAN change the time of day (midday → golden hour, sunset, blue hour, night)
- You CAN make dramatic atmospheric transformations
- You CAN subtly adjust body posture, facial angle, camera perspective, framing
- You MUST preserve facial identity (person must be recognizable)
- PRIORITY: Maximum visual impact and aesthetic appeal` 
: mode === 'balanced' ? `⚖️ MODE BALANCED:
- DO NOT change the time of day - keep the same general lighting atmosphere
- You CAN enhance colors significantly (more vibrant, saturated, turquoise blues, lush greens)
- You CAN improve lighting quality (softer shadows, better highlights)
- You MUST preserve all geometric elements (posture, angle, framing stay identical)
- PRIORITY: Natural but enhanced look`
: `🌿 MODE SUBTLE:
- Make minimal, refined adjustments only
- Preserve all geometry and atmosphere
- Focus on technical corrections (exposure, white balance, minor sharpness)
- PRIORITY: Keep natural appearance`}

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
        ? `Transform lighting dramatically (${i}% intensity). You have FULL PERMISSION to change the time of day (e.g., midday → golden hour, sunset, blue hour). Add light sources, create dramatic shadows, use studio lighting. PRIORITY: Visual impact and atmosphere transformation.`
        : m === 'balanced'
        ? `Optimize lighting (${i}% intensity) to balance shadows and highlights, soften harsh shadows. DO NOT change the time of day - keep the same general lighting atmosphere but improve it.`
        : `Gently adjust lighting (${i}% intensity) for better exposure without major changes.`,
    
    'color_adjustment': (i, m) =>
      m === 'intense'
        ? `Transform colors boldly (${i}% intensity). Highly saturate, create dramatic chromatic contrasts, shift color tones completely if needed.`
        : m === 'balanced'
        ? `Enhance colors significantly (${i}% intensity) for a vibrant but natural look. Make blues more turquoise, greens more lush, skin tones warmer. Keep the overall color atmosphere realistic - no dramatic color grading.`
        : `Subtly refine colors (${i}% intensity) for a harmonized palette.`,
    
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
      return `IDENTITY PRESERVATION (HIGH PRIORITY): The person's face, expression, and identity must remain PERFECTLY recognizable. You MAY make subtle micro-adjustments to facial angle, body posture, or framing if it significantly enhances the image, but the person must be instantly recognizable.`;
    } else {
      return `IDENTITY PRESERVATION (MEDIUM PRIORITY - CREATIVE FREEDOM): The person's identity must remain recognizable, but you have FULL PERMISSION to:
- Adjust body posture subtly (or more if it dramatically improves the image)
- Change facial angle slightly to find a more flattering perspective
- Modify camera perspective (closer, further, different angle) for better composition
- Improve framing and cropping for stronger visual impact
- Make subtle refinements to facial features (smoother skin, better symmetry) while preserving identity
PRIORITY: Visual impact and aesthetic appeal. Be bold but keep the person recognizable.`;
    }
  } else if (category === 'Product') {
    return `PRÉSERVATION PRODUIT: La forme, la couleur, la texture, et les détails du produit doivent rester identiques. Ne modifier QUE l'éclairage, l'arrière-plan, ou la présentation.`;
  } else if (category === 'Fashion') {
    return `PRÉSERVATION TENUE: Les vêtements, motifs, couleurs, et style doivent être préservés. Modifier UNIQUEMENT l'éclairage, les ombres, ou l'arrière-plan.`;
  }
  
  return `PRÉSERVATION: Maintenir l'essence et l'identité du sujet principal malgré les améliorations.`;
}