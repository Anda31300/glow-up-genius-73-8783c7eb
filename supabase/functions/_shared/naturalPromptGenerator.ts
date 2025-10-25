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
 * 🎯 ÉTAPE A: HIÉRARCHIE DES MODES ADAPTATIFS
 * Résout les conflits entre Recovery, High-Change Base, et Breakthrough
 * Priorité: Recovery > High-Change > Breakthrough > Normal
 */
interface ModeHierarchyResult {
  mode: 'recovery' | 'high-change' | 'breakthrough' | 'normal';
  preservationAdjustment: number;
  intensityAdjustment: number;
  instructions: string;
}

export function resolveModeHierarchy(context: {
  isRecoveryMode?: boolean;
  highChangeBase?: boolean;
  isBreakthroughMode?: boolean;
  breakthroughLevel?: 'soft' | 'medium' | 'intense';
  lastDelta?: number;
}): ModeHierarchyResult {
  const { isRecoveryMode, highChangeBase, isBreakthroughMode, breakthroughLevel, lastDelta = 0 } = context;
  
  // 🔥 PRIORITÉ 1: Recovery (régression détectée)
  if (isRecoveryMode || lastDelta < -0.5) {
    console.log('[ModeHierarchy] 🔥 RECOVERY MODE - Anti-régression activé');
    return {
      mode: 'recovery',
      preservationAdjustment: 1.5,  // Boost préservation
      intensityAdjustment: 0.6,      // Réduit intensité
      instructions: 'MODE CONSERVATEUR : Micro-ajustements seulement, préservation 100% du sujet principal.'
    };
  }
  
  // 🛡️ PRIORITÉ 2: High-Change Base (stabilisation post-saut)
  if (highChangeBase && !isBreakthroughMode) {
    const delta = Math.abs(lastDelta);
    const preservationBoost = Math.min(delta * 0.1, 0.2); // Cap à 0.2
    console.log('[ModeHierarchy] 🛡️ HIGH-CHANGE BASE - Stabilisation (Δ=${delta.toFixed(2)})');
    return {
      mode: 'high-change',
      preservationAdjustment: preservationBoost,
      intensityAdjustment: 0.85,
      instructions: 'MODE STABILISATION : Préserve géométrie et éclairage core, focus refinement technique.'
    };
  }
  
  // 🚀 PRIORITÉ 3: Breakthrough (créativité contrôlée)
  if (isBreakthroughMode) {
    const levelMultiplier = breakthroughLevel === 'intense' ? 1.5 : breakthroughLevel === 'medium' ? 1.2 : 1.0;
    console.log('[ModeHierarchy] 🚀 BREAKTHROUGH MODE - Niveau: ${breakthroughLevel}');
    return {
      mode: 'breakthrough',
      preservationAdjustment: -0.15 * levelMultiplier, // Réduit préservation
      intensityAdjustment: 1.2,
      instructions: 'MODE PERCÉE : Autorise transformations créatives modérées, mais garde identité reconnue.'
    };
  }
  
  // ⚪ Normal: Pas d'ajustement
  return {
    mode: 'normal',
    preservationAdjustment: 0,
    intensityAdjustment: 1.0,
    instructions: ''
  };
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
    renderMode?: 'creative' | 'faithful';
    lpipsValue?: number;
    currentScore?: number;
    originalScore?: number;
    preservationCorrection?: number;
    intensityCorrection?: number;
    highChangeBase?: boolean;
    targetScore?: number;
    isConservativeMode?: boolean;
    // 🎯 NEW: Flags pour hiérarchie des modes
    isRecoveryMode?: boolean;
    isBreakthroughMode?: boolean;
    breakthroughLevel?: 'soft' | 'medium' | 'intense';
  },
  mode: 'subtle' | 'balanced' | 'intense' = 'balanced',
  variantIndex: number = 0,
  iterationCount: number = 0  // 🎯 NEW: Phase tracking
): string {
  const { primaryFocus, modeApplied, intensityDistribution, parameters } = recipe;
  
  // 🎯 PHASE-AWARE CALIBRATION
  const phaseConfig = getPhaseCalibration(iterationCount);
  console.log(`[NaturalPrompt] Phase ${phaseConfig.phase} calibration:`, phaseConfig);
  
  // 🎯 DYNAMIC INTENSITY SCHEDULER
  const adaptiveIntensityMultiplier = (
    lpipsValue: number | undefined,
    currentScore: number | undefined,
    originalScore: number | undefined
  ): number => {
    if (!currentScore || !originalScore) return 1.0;
    
    const deltaScore = currentScore - originalScore;
    
    // If large initial jump detected, reduce intensity
    if (deltaScore >= 1.5 && iterationCount > 0) {
      const lpipsAdjustment = lpipsValue ? (1 - lpipsValue * 0.6) : 0.85;
      const progressAdjustment = Math.max(0.6, 1 - (deltaScore * 0.05));
      
      console.log(`[Stability] 📉 Adaptive intensity: LPIPS adj=${lpipsAdjustment.toFixed(2)}, Progress adj=${progressAdjustment.toFixed(2)}`);
      
      return lpipsAdjustment * progressAdjustment;
    }
    
    return 1.0;
  };
  
  // 🎯 DYNAMIC PRESERVATION BOOST
  const preservationBoost = (
    deltaScore: number | undefined,
    iterationCount: number
  ): number => {
    if (!deltaScore || deltaScore < 1.5 || iterationCount === 0) return 0;
    return deltaScore * 0.1; // +10% preservation per +1.0 score gain
  };
  
  const deltaScore = context.currentScore && context.originalScore 
    ? context.currentScore - context.originalScore 
    : 0;
  
  // 🎯 ÉTAPE A: Résoudre la hiérarchie des modes
  const hierarchyResult = resolveModeHierarchy({
    isRecoveryMode: context.isRecoveryMode,
    highChangeBase: context.highChangeBase,
    isBreakthroughMode: context.isBreakthroughMode,
    breakthroughLevel: context.breakthroughLevel,
    lastDelta: deltaScore
  });
  
  console.log(`[naturalPromptGenerator] Hiérarchie résolue: ${hierarchyResult.mode.toUpperCase()}`);
  
  const dynamicPreservationBoost = preservationBoost(deltaScore, iterationCount) + (context.preservationCorrection || 0) + hierarchyResult.preservationAdjustment;
  
  // Mode multiplier: Intense = plus créatif (0.65), Balanced/Subtle = standard (1.0)
  const modeMultiplier = modeApplied === 'intense' ? 0.65 : 1.0;
  
  // Phase-aware variant adjustment
  const isExploratory = variantIndex > 0;
  const variantMultiplier = isExploratory ? 0.85 : 1.2;
  
  // Apply phase preservation base with dynamic boost + hierarchy adjustment
  const adjustedPreservation = (phaseConfig.preservationBase + dynamicPreservationBoost) * variantMultiplier * modeMultiplier;
  
  // Apply phase intensity range with adaptive multiplier + hierarchy adjustment
  const [minIntensity, maxIntensity] = phaseConfig.intensityRange;
  const baseIntensityFactor = modeApplied === 'intense' ? maxIntensity : 
                        modeApplied === 'subtle' ? minIntensity : 
                        (minIntensity + maxIntensity) / 2;
  
  const adaptiveMultiplier = adaptiveIntensityMultiplier(
    context.lpipsValue, 
    context.currentScore, 
    context.originalScore
  );
  
  const intensityCorrection = (context.intensityCorrection || 1.0) * hierarchyResult.intensityAdjustment;
  const intensityFactor = baseIntensityFactor * adaptiveMultiplier * intensityCorrection;
  
  console.log(`[naturalPromptGenerator] Phase ${phaseConfig.phase}/3, Variant ${variantIndex + 1}: Preservation ${(adjustedPreservation * 100).toFixed(0)}% (boost: +${(dynamicPreservationBoost * 100).toFixed(0)}%), Intensity ${(intensityFactor * 100).toFixed(0)}% (${isExploratory ? 'EXPLORATORY' : 'SAFE'})`);
  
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
  
  // 🎯 ÉTAPE A: Ajouter header de hiérarchie si mode actif
  const hierarchyHeader = hierarchyResult.mode !== 'normal' 
    ? `**HIÉRARCHIE ACTIVE : ${hierarchyResult.mode.toUpperCase()}**
${hierarchyResult.instructions}

` 
    : '';
  
  const prompt = `${hierarchyHeader}${intensityLabel} - ${recipe.label} [Phase ${phaseConfig.phase}/3: ${phaseLabel}]

${recipe.description}

**PHASE CONTEXT:**
Phase ${phaseConfig.phase}/3 (${phaseLabel})
- Preservation: ${(adjustedPreservation * 100).toFixed(0)}% (base: ${(phaseConfig.preservationBase * 100).toFixed(0)}%)
- Global Intensity: ${(intensityFactor * 100).toFixed(0)}%
- Variant Type: ${isExploratory ? 'EXPLORATORY' : 'SAFE'}
- Mode Hierarchy: ${hierarchyResult.mode.toUpperCase()}

**PRESERVATION (${(adjustedPreservation * 100).toFixed(0)}%):**
${preservationInstruction}

**PRIMARY FOCUS (75-80%):**
${primaryFocus} transformations

**MODE INTENSITY:**
${mode}: ${(intensityFactor * 100).toFixed(0)}% (Range: ${(minIntensity * 100).toFixed(0)}-${(maxIntensity * 100).toFixed(0)}%)

**MODE RULES FOR IMAGE GENERATION:**
${generateModeRules(context.renderMode || 'faithful', mode)}

INSTRUCTIONS DÉTAILLÉES:
${instructions.map((instr, i) => `${i + 1}. ${instr}`).join('\n')}

CONTRAINTES:
- Intensité globale: ${recipe.globalIntensityLevel}% (mode: ${mode} = ${(intensityFactor * 100).toFixed(0)}%)
- Cohérence: ${(recipe.coherenceScore * 100).toFixed(0)}% (tous les changements doivent fonctionner ensemble harmonieusement)
- Préservation: ${(adjustedPreservation * 100).toFixed(0)}% priorité ${isExploratory ? '(VARIANTE EXPLORATOIRE)' : '(VARIANTE SÛRE)'}
- Esthétique: ${(recipe.weightDistribution.aesthetic * 100).toFixed(0)}% priorité
- Phase: ${phaseConfig.phase}/3 - ${phaseLabel}

**Résultat attendu:**
${recipe.description}

Quality requirements:
- High-resolution rendering`;

  let finalPrompt = prompt;

  if (iterationCount > 0 && context.highChangeBase) {
    finalPrompt += `

**STRUCTURAL PRESERVATION (Critical):**
- Preserve main subject geometry 100%
- Maintain core lighting and colors
- Focus on technical refinement only
- Subtle improvements: micro-details, clarity, polish
Goal: ${context.targetScore ? `${context.targetScore.toFixed(1)}/10` : 'progressive improvement'} | Current: ${context.currentScore ? context.currentScore.toFixed(1) : 'N/A'}/10`;
    console.log('[Stability] 🛡️ Prompt stabilization applied');
  }

  if (context.isConservativeMode) {
    finalPrompt += `

**CONSERVATIVE MODE:**
- Micro-contrast enhancement (+5-10%)
- Detail sharpening (edges only, +10%)
- NO structural transformations`;
    console.log('[Stability] 🛡️ Conservative mode applied');
  }

  finalPrompt += `

IMPORTANT: Applique EXACTEMENT les instructions ci-dessus sans dévier.`;
  
  return finalPrompt;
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

/**
 * 🎯 PHASE 6.1 - Generates mode-specific rules with conditional permissions
 * Complete matrix for all 6 combinations of renderMode × intensityMode
 */
function generateModeRules(
  renderMode: 'creative' | 'faithful',
  intensityMode: 'subtle' | 'balanced' | 'intense'
): string {
  // FAITHFUL MODE - Technical corrections only
  if (renderMode === 'faithful') {
    if (intensityMode === 'subtle') {
      return `🌿 FAITHFUL + SUBTLE - MINIMAL TECHNICAL CORRECTIONS:
❌ NO geometric modifications (pose, angle, framing stay identical)
❌ NO object additions/removals/replacements
❌ NO atmospheric transformations (time, weather, style)
✅ ONLY: Micro-corrections (exposure ±10%, white balance, subtle sharpness +5-15%)
→ PRIORITY: Preserve 100% natural appearance, imperceptible improvements`;
    }
    if (intensityMode === 'balanced') {
      return `🌿 FAITHFUL + BALANCED - MODERATE TECHNICAL CORRECTIONS:
❌ NO geometric modifications (pose, angle, framing stay identical)
❌ NO object additions/removals
❌ NO time of day or atmospheric changes
✅ ALLOWED: Technical corrections (exposure ±20%, contrast ±25%, saturation ±20%, sharpness enhancement)
✅ ALLOWED: Shadow recovery, highlight correction, color balance optimization
→ PRIORITY: Natural look with visible technical improvements`;
    }
    // Faithful + Intense
    return `🌿 FAITHFUL + INTENSE - STRONG TECHNICAL CORRECTIONS:
❌ NO geometric modifications (pose, angle, framing stay identical)
❌ NO creative transformations (time, objects, atmosphere)
✅ ALLOWED: Aggressive technical corrections (exposure ±30%, contrast ±35%, saturation ±30%)
✅ ALLOWED: Strong sharpness enhancement (+40%), advanced detail recovery
✅ ALLOWED: Dramatic shadow/highlight optimization, advanced color grading (within natural range)
→ PRIORITY: Maximum technical quality while preserving original scene`;
  }
  
  // CREATIVE MODE - Artistic transformations allowed
  if (intensityMode === 'subtle') {
    return `🎨 CREATIVE + SUBTLE - LIGHT CREATIVE ENHANCEMENTS:
❌ NO geometric modifications (pose/angle stay identical)
❌ NO object additions/removals
❌ NO time of day changes
✅ ALLOWED: Light creative enhancements (saturation +15-25%, color toning, subtle lighting adjustment)
✅ ALLOWED: Subtle atmospheric effects (soft bokeh, gentle vignette, light color grading)
✅ CONDITIONAL: Micro-facial angle adjustment (≤3°) ONLY IF aesthetic gain ≥+0.5pts
→ PRIORITY: Natural enhanced look with subtle creative touch`;
  }
  
  if (intensityMode === 'balanced') {
    return `🎨 CREATIVE + BALANCED - MODERATE CREATIVE TRANSFORMATIONS:
❌ NO time of day changes (keep same lighting atmosphere but enhance it)
❌ NO object additions
❌ NO pose variations >5°
✅ ALLOWED: Significant color enhancement (+25-35% saturation, creative color grading)
✅ ALLOWED: Moderate background modifications (blur, bokeh, depth enhancement)
✅ CONDITIONAL: Micro-adjust facial angle (≤5°) ONLY IF aesthetic gain ≥+0.6pts
✅ CONDITIONAL: Remove 1 minor distracting object ONLY IF critical for composition
→ PRIORITY: Visibly enhanced natural look with creative flair`;
  }
  
  // Creative + Intense
  return `🔥 CREATIVE + INTENSE - MAXIMUM CREATIVE TRANSFORMATIONS:
✅ FULL PERMISSION: Change time of day (midday → golden hour, sunset, blue hour, night) IF aesthetic gain ≥+0.8pts
✅ FULL PERMISSION: Dramatic lighting transformations (studio, cinematic, atmospheric)
✅ FULL PERMISSION: Bold color transformations (+40-60% saturation, dramatic color grading)
✅ CONDITIONAL: Adjust body posture/angle (≤15°) IF aesthetic gain ≥+0.8pts
✅ CONDITIONAL: Remove 1-3 distracting objects (trash, wires, clutter) IF improves composition
✅ CONDITIONAL: Add 1-2 contextual accessories (sunglasses, hat, jewelry) IF aesthetic gain ≥+1.0pts
✅ CONDITIONAL: Replace textures/clothing ONLY IF massive improvement ≥+1.5pts (rare, use sparingly)
✅ ALLOWED: Atmospheric effects (lens flare, dramatic shadows, cinematic contrast, bokeh)
❌ FORBIDDEN: Change facial identity (person must remain 95% recognizable)
❌ FORBIDDEN: Add/remove people, change scene completely
→ PRIORITY: Maximum visual impact and aesthetic transformation while preserving subject identity`;
}