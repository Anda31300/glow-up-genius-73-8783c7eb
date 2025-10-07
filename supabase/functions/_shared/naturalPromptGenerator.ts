/**
 * NATURAL PROMPT GENERATOR
 * 
 * Translates enhancement strategies into natural language prompts
 * for Nano Banana (Gemini 2.5 Flash Image Preview) that understands
 * creative instructions, not technical parameters.
 */

// 🎯 PHASE CALIBRATION: Progressive system with 3 phases
interface PhaseCalibration {
  phase: number;
  preservationBase: number;  // % preservation base
  intensityRange: [number, number]; // [min, max] intensity
  exploratoryWeight: number; // % de variantes exploratory
  lpipsThreshold: number;    // Seuil LPIPS pour validation
  scoreGainMin: number;      // Δscore minimum requis
}

const PHASE_CONFIGS: PhaseCalibration[] = [
  // Phase 1 : Exploration large (4 variants)
  {
    phase: 1,
    preservationBase: 0.30,      // 30% preservation
    intensityRange: [0.65, 0.75], // Intensité 65-75%
    exploratoryWeight: 0.25,     // 25% exploratory (1/4 variantes)
    lpipsThreshold: 0.05,        // LPIPS < 0.05 = trop similaire
    scoreGainMin: 0.3            // Δscore minimum +0.3
  },
  // Phase 2 : Renforcement ciblé (2 variants)
  {
    phase: 2,
    preservationBase: 0.25,      // 25% preservation
    intensityRange: [0.70, 0.80], // Intensité 70-80%
    exploratoryWeight: 0.50,     // 50% exploratory (1/2 variantes)
    lpipsThreshold: 0.07,        // LPIPS < 0.07 = trop similaire
    scoreGainMin: 0.1            // Δscore minimum +0.1
  },
  // Phase 3 : Stabilisation finale (2 variants)
  {
    phase: 3,
    preservationBase: 0.20,      // 20% preservation
    intensityRange: [0.60, 0.70], // Intensité 60-70% (plus prudent)
    exploratoryWeight: 0.50,     // 50% exploratory (1/2 variantes)
    lpipsThreshold: 0.03,        // LPIPS < 0.03 = trop similaire
    scoreGainMin: 0.05           // Δscore minimum +0.05
  }
];

function getPhaseCalibration(iterationCount: number): PhaseCalibration {
  return PHASE_CONFIGS[iterationCount] || PHASE_CONFIGS[2]; // Fallback Phase 3
}

/**
 * Convert a strategy into a natural language prompt
 * that Nano Banana can understand and execute
 * 
 * @param variantIndex - Phase 1: 0=safe, 1-3=exploratory. Phase 2-3: 0=safe, 1=exploratory
 * @param iterationCount - Current iteration (0=Phase 1, 1=Phase 2, 2=Phase 3)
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
    renderMode?: 'creative' | 'faithful';  // ✅ PHASE 2: Ajouter renderMode
  },
  mode: 'subtle' | 'balanced' | 'intense' = 'balanced',
  variantIndex: number = 0,
  iterationCount: number = 0  // 🎯 NEW: Phase tracking
): string {
  const { primaryFocus, modeApplied, intensityDistribution, parameters } = recipe;
  
  // 🎯 PHASE-AWARE CALIBRATION
  const phaseConfig = getPhaseCalibration(iterationCount);
  console.log(`[NaturalPrompt] Phase ${phaseConfig.phase} calibration:`, phaseConfig);
  
  // Mode multiplier: Intense = plus créatif (0.65), Balanced/Subtle = standard (1.0)
  const modeMultiplier = modeApplied === 'intense' ? 0.65 : 1.0;
  
  // Phase-aware variant adjustment
  // Phase 1 (4 variants): variantIndex 0 = safe (+20%), 1-3 = exploratory (-15%)
  // Phases 2-3 (2 variants): variantIndex 0 = safe (+20%), 1 = exploratory (-15%)
  const isExploratory = variantIndex > 0;
  const variantMultiplier = isExploratory ? 0.85 : 1.2;
  
  // Apply phase preservation base
  const adjustedPreservation = phaseConfig.preservationBase * variantMultiplier * modeMultiplier;
  
  // Apply phase intensity range
  const [minIntensity, maxIntensity] = phaseConfig.intensityRange;
  const intensityFactor = modeApplied === 'intense' ? maxIntensity : 
                        modeApplied === 'subtle' ? minIntensity : 
                        (minIntensity + maxIntensity) / 2;
  
  console.log(`[naturalPromptGenerator] Phase ${phaseConfig.phase}/3, Variant ${variantIndex + 1}: Preservation ${(adjustedPreservation * 100).toFixed(0)}%, Intensity ${(intensityFactor * 100).toFixed(0)}% (${isExploratory ? 'EXPLORATORY' : 'SAFE'})`);
  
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
  
  // Build final prompt with phase context
  const intensityLabel = {
    'intense': 'TRANSFORMATION AUDACIEUSE',
    'balanced': 'AMÉLIORATION ÉQUILIBRÉE',
    'subtle': 'RAFFINEMENT SUBTIL'
  }[modeApplied] || 'AMÉLIORATION';
  
  const phaseLabel = phaseConfig.phase === 1 ? 'Exploration' : phaseConfig.phase === 2 ? 'Reinforcement' : 'Stabilization';
  
  const prompt = `${intensityLabel} - ${recipe.label} [Phase ${phaseConfig.phase}/3: ${phaseLabel}]

${recipe.description}

**PHASE CONTEXT:**
Phase ${phaseConfig.phase}/3 (${phaseLabel})
- Preservation: ${(adjustedPreservation * 100).toFixed(0)}% (base: ${(phaseConfig.preservationBase * 100).toFixed(0)}%)
- Global Intensity: ${(intensityFactor * 100).toFixed(0)}%
- Variant Type: ${isExploratory ? 'EXPLORATORY' : 'SAFE'}

**PRESERVATION (${(adjustedPreservation * 100).toFixed(0)}%):**
${preservationInstruction}

**PRIMARY FOCUS (75-80%):**
${primaryFocus} transformations

**MODE INTENSITY:**
${mode}: ${(intensityFactor * 100).toFixed(0)}% (Range: ${(minIntensity * 100).toFixed(0)}-${(maxIntensity * 100).toFixed(0)}%)

**MODE RULES FOR IMAGE GENERATION:**
${mode === 'intense' && context.renderMode === 'creative' ? `
🔥 MODE INTENSE + CRÉATIF - MAXIMUM TRANSFORMATIONS:
✅ PERMISSION: Change time of day (midday → golden hour, sunset, night)
✅ PERMISSION: Adjust body posture subtly (≤15°) for better composition
✅ PERMISSION: Remove 1-3 distracting objects (trash, wires, etc.)
✅ PERMISSION: Add 1-2 contextual accessories (sunglasses, hat) if enhances aesthetic ≥+0.8pts
✅ PERMISSION: Replace textures/clothing ONLY if massive improvement (≥+1.5pts)
❌ FORBIDDEN: Change facial identity (person must be 95% recognizable)
→ PRIORITY: Maximum visual impact while preserving subject identity
` : mode === 'balanced' && context.renderMode === 'creative' ? `
⚖️ MODE ÉQUILIBRÉ + CRÉATIF - MODERATE ENHANCEMENTS:
✅ PERMISSION: Micro-adjust facial angle (≤5°) for better light
✅ PERMISSION: Remove 1 minor distracting object if critical
✅ PERMISSION: Enhance colors significantly (+25-30% saturation)
❌ NO time of day changes
❌ NO object additions
❌ NO pose variations >5°
→ PRIORITY: Natural but enhanced look
` : mode === 'subtle' || context.renderMode === 'faithful' ? `
🌿 MODE SUBTIL / FIDÈLE - TECHNICAL CORRECTIONS ONLY:
❌ NO geometric modifications
❌ NO object additions/removals
❌ NO atmospheric transformations
✅ ONLY: Technical corrections (exposure, white balance, sharpness, color balance)
→ PRIORITY: Keep 100% natural appearance
` : `⚖️ BALANCED TECHNICAL MODE`}

INSTRUCTIONS DÉTAILLÉES:
${instructions.map((instr, i) => `${i + 1}. ${instr}`).join('\n')}

CONTRAINTES:
- Intensité globale: ${recipe.globalIntensityLevel}% (mode: ${mode} = ${(intensityFactor * 100).toFixed(0)}%)
- Cohérence: ${(recipe.coherenceScore * 100).toFixed(0)}% (tous les changements doivent fonctionner ensemble harmonieusement)
- Préservation: ${(adjustedPreservation * 100).toFixed(0)}% priorité ${isExploratory ? '(VARIANTE EXPLORATOIRE)' : '(VARIANTE SÛRE)'}
- Esthétique: ${(recipe.weightDistribution.aesthetic * 100).toFixed(0)}% priorité
- Phase: ${phaseConfig.phase}/3 - ${phaseLabel}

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