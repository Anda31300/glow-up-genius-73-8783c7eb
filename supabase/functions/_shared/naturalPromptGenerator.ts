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
  
  // Generate natural instructions for each aspect (WITH renderMode)
  for (const [aspect, intensity] of sortedAspects) {
    const instruction = generateAspectInstruction(aspect, intensity as number, modeApplied, parameters, context.renderMode || 'faithful');
    if (instruction) instructions.push(instruction);
  }
  
  // Add preservation constraint based on adjusted preservation (WITH renderMode + intensityMode)
  const preservationInstruction = generatePreservationInstruction(
    context.category,
    adjustedPreservation,
    context.renderMode || 'faithful',
    modeApplied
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
 * NOW WITH FAITHFUL vs CREATIVE DIFFERENTIATION
 */
function generateAspectInstruction(
  aspect: string,
  intensity: number,
  mode: 'subtle' | 'balanced' | 'intense',
  params: any,
  renderMode: 'faithful' | 'creative' = 'faithful'
): string | null {
  const intensityPct = Math.round(intensity * 100);
  
  const instructions: Record<string, (i: number, m: string, rm: string) => string> = {
    'background_replacement': (i, m, rm) => {
      if (rm === 'faithful') {
        return `Focus technique uniquement - correction exposition/netteté de l'arrière-plan existant (${i}% intensité), AUCUN remplacement ou bokeh créatif`;
      }
      // CREATIVE MODE
      if (m === 'intense') {
        return `Transformation complète arrière-plan (${i}% intensité) - PERMISSION COMPLÈTE de remplacer par décor optimal pour contexte (studio, nature, urbain) OU créer bokeh dramatique professionnel. Priorité: impact visuel maximum`;
      }
      if (m === 'balanced') {
        return `Bokeh cinématique marqué (${i}% intensité) OU remplacement arrière-plan si incompatible au contexte (câbles, murs sales → fond cohérent/studio). Résultat doit être clairement amélioré`;
      }
      return `Créer bokeh artistique naturel (${i}% intensité) pour isoler sujet élégamment - résultat doit sembler naturel mais clairement amélioré`;
    },
    
    'lighting_adjustment': (i, m, rm) => {
      if (rm === 'faithful') {
        if (m === 'intense') {
          return `Correction exposition poussée (${i}% intensité) - HDR merging, récupération ombres/hautes lumières maximale, AUCUN changement d'ambiance`;
        }
        if (m === 'balanced') {
          return `Optimisation exposition/contraste (${i}% intensité) - balance ombres/hautes lumières technique, AUCUNE altération d'ambiance`;
        }
        return `Correction exposition légère (${i}% intensité) - ajustement technique pur sans altération d'ambiance`;
      }
      // CREATIVE MODE
      if (m === 'intense') {
        return `Transformation lumière dramatique (${i}% intensité) - PERMISSION COMPLÈTE de changer heure du jour (jour→sunset/blue hour), ajout sources lumineuses créatives, lens flare subtil, effets cinématiques. Priorité: impact atmosphérique maximum`;
      }
      if (m === 'balanced') {
        return `Transformation ambiance lumière (${i}% intensité) - passage soft light → golden hour subtil, ajout éclairage de contour, dramatisation modérée. NE PAS changer heure du jour de façon dramatique`;
      }
      return `Harmonisation lumière (${i}% intensité) - ajout glow subtil, soft light naturel, ambiance légèrement optimisée`;
    },
    
    'color_adjustment': (i, m, rm) => {
      if (rm === 'faithful') {
        return `Correction colorimétrique technique (${i}% intensité) - balance des blancs, fidélité couleurs réelles, AUCUNE créativité`;
      }
      // CREATIVE MODE
      if (m === 'intense') {
        return `Transformation couleurs dramatique (${i}% intensité - +40-50% saturation) - color grading cinématique complet, contraste chromatique élevé, palette artistique audacieuse`;
      }
      if (m === 'balanced') {
        return `Couleurs vibrantes (${i}% intensité - +20-30% saturation) - saturation perceptible, palette cinématique, tons chauds/froids accentués`;
      }
      return `Harmonisation couleurs (${i}% intensité - +10-15% saturation) - palette cohérente, couleurs naturelles mais optimisées`;
    },
    
    'composition_reframe': (i, m, rm) => {
      if (rm === 'faithful') {
        return `Correction perspective technique uniquement (${i}% intensité) - AUCUN recadrage créatif`;
      }
      // CREATIVE MODE
      if (m === 'intense') {
        return `Recadrage créatif audacieux (${i}% intensité) - angles optimaux ±15°, compositions dramatiques, perspectives créatives`;
      }
      if (m === 'balanced') {
        return `Recadrage dynamique (${i}% intensité) - optimisation composition avec rotation ±5°, cadrage éditorial`;
      }
      return `Micro-recadrage composition (${i}% intensité) - application règle des tiers, golden ratio subtil`;
    },
    
    'sharpness_enhancement': (i, m, rm) =>
      m === 'intense'
        ? `Accentuer fortement les détails et textures (${i}% d'intensité). Créer un rendu ultra-net de type macro.`
        : m === 'balanced'
        ? `Améliorer la netteté (${i}% d'intensité) pour des détails plus crisp sans sur-traitement.`
        : `Affiner légèrement les détails (${i}% d'intensité) pour une définition subtile.`,
    
    'perspective_adjustment': (i, m, rm) =>
      m === 'intense'
        ? `Modifier l'angle et la perspective (${i}% d'intensité). Créer une vue plus dynamique ou corriger les distorsions.`
        : m === 'balanced'
        ? `Ajuster la perspective (${i}% d'intensité) pour une vue plus équilibrée.`
        : `Corriger subtilement la perspective (${i}% d'intensité) sans changements majeurs.`,
    
    'background_change': (i, m, rm) => instructions['background_replacement'](i, m, rm),
    'lighting_change': (i, m, rm) => instructions['lighting_adjustment'](i, m, rm),
    'saturation_change': (i, m, rm) => instructions['color_adjustment'](i, m, rm),
    'ambient_lighting': (i, m, rm) => instructions['lighting_adjustment'](i, m, rm)
  };
  
  const generator = instructions[aspect];
  return generator ? generator(intensityPct, mode, renderMode) : null;
}

/**
 * Generate preservation instruction based on category and preservation weight
 * NOW WITH FAITHFUL vs CREATIVE DIFFERENTIATION
 */
function generatePreservationInstruction(
  category: string,
  preservationWeight: number,
  renderMode: 'faithful' | 'creative' = 'faithful',
  intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced'
): string {
  const isHighPreservation = preservationWeight > 0.50;
  const isPortrait = category === 'Selfie/Portrait' || category === 'Couple/Group';
  
  if (isPortrait) {
    if (renderMode === 'faithful') {
      // FAITHFUL: Préservation identité 100% stricte pour tous niveaux
      return `PRÉSERVATION IDENTITÉ 100% STRICTE (MODE FAITHFUL): AUCUNE modification pose, angle facial, géométrie corporelle. Le visage et l'expression doivent rester PARFAITEMENT identiques à l'original.`;
    }
    
    // CREATIVE MODE: Préservation progressive selon intensité
    if (intensityMode === 'intense') {
      return `PRÉSERVATION IDENTITÉ SOUPLE (${(preservationWeight * 100).toFixed(0)}%): Variations pose ±15°, angles optimisés, recadrage dynamique AUTORISÉS si gain esthétique +0.8pts minimum. Identité reconnaissable à 95% minimum. Priorité: IMPACT VISUEL > Fidélité stricte.`;
    }
    if (intensityMode === 'balanced') {
      return `PRÉSERVATION IDENTITÉ MODÉRÉE (${(preservationWeight * 100).toFixed(0)}%): Ajustements pose/angle ±5° autorisés UNIQUEMENT si gain esthétique +0.5pts minimum. Sujet doit rester immédiatement reconnaissable à 98%.`;
    }
    // subtle
    return `PRÉSERVATION IDENTITÉ FORTE (${(preservationWeight * 100).toFixed(0)}%): Micro-ajustements angle si améliore nettement, mais sujet immédiatement reconnaissable à 99%. AUCUN changement de pose corporelle.`;
  }
  
  // Non-portrait categories
  if (isHighPreservation) {
    return `PRÉSERVATION FORTE: Maintenir la forme, structure et identité du sujet principal (${(preservationWeight * 100).toFixed(0)}%). Modifications autorisées uniquement pour amélioration technique.`;
  }
  
  if (category === 'Product') {
    return `PRÉSERVATION PRODUIT: La forme, la couleur, la texture, et les détails du produit doivent rester identiques. Ne modifier QUE l'éclairage, l'arrière-plan, ou la présentation.`;
  } else if (category === 'Fashion') {
    return `PRÉSERVATION TENUE: Les vêtements, motifs, couleurs, et style doivent être préservés. Modifier UNIQUEMENT l'éclairage, les ombres, ou l'arrière-plan.`;
  }
  
  return `PRÉSERVATION: Maintenir l'essence et l'identité du sujet principal malgré les améliorations.`;
}

/**
 * 🎯 PHASE 6.1 - Generates mode-specific rules with conditional permissions
 * Complete matrix for all 6 combinations of renderMode × intensityMode
 * COMPLETELY REWRITTEN FOR FAITHFUL vs CREATIVE DIFFERENTIATION
 */
function generateModeRules(
  renderMode: 'creative' | 'faithful',
  intensityMode: 'subtle' | 'balanced' | 'intense'
): string {
  // FAITHFUL MODE - Photographe technique puriste
  if (renderMode === 'faithful') {
    if (intensityMode === 'intense') {
      return `**FAITHFUL INTENSE - Mode technique maximal**
Corrections techniques poussées UNIQUEMENT:
• Exposition ±35%, contraste/saturation ±30%
• Netteté forte +30-40%, HDR merging possible
• Correction perspective/distorsion
• Réduction bruit avancée

❌ INTERDICTIONS STRICTES:
• AUCUN changement créatif (bokeh, effets, color grading)
• AUCUNE modification géométrie sujet (pose, angle, recadrage créatif)
• AUCUNE transformation atmosphérique

🎯 Résultat: Version techniquement optimisée de l'original, sans créativité ajoutée`;
    }
    
    if (intensityMode === 'balanced') {
      return `**FAITHFUL BALANCED - Mode technique standard**
Corrections techniques visibles mais réalistes:
• Exposition ±20%, contraste/saturation ±15%
• Netteté modérée +15-25%
• Correction perspective/distorsion
• Balance des blancs

❌ INTERDICTIONS STRICTES:
• AUCUN changement créatif
• AUCUNE modification géométrie sujet
• AUCUNE transformation atmosphérique

🎯 Résultat: Corrections techniques visibles mais réalistes`;
    }
    
    // subtle
    return `**FAITHFUL SUBTLE - Mode technique pur**
Micro-corrections invisibles:
• Exposition ±10%, balance blancs, réduction bruit
• Netteté légère +5-10%

❌ INTERDICTIONS STRICTES:
• AUCUN changement créatif
• AUCUN recadrage artistique
• AUCUNE modification couleurs non-technique

🎯 Résultat: Micro-corrections invisibles, image "naturellement corrigée"`;
  }
  
  // CREATIVE MODE - Artiste photographe avec liberté progressive
  if (intensityMode === 'intense') {
    return `**CREATIVE INTENSE - Transformation artistique complète**

✅ PERMISSIONS ARTISTIQUES MAXIMALES (70-95% intensité):

**Selfie/Portrait:**
• Transformation décor complète si inadapté au dérivé
• PERMISSION COMPLÈTE changement heure du jour (jour → sunset/golden hour/blue hour)
• Variations pose/angle ±15° pour optimisation esthétique
• Couleurs cinématiques dramatiques (+40-50% saturation)
• Ajout 2-3 accessoires cohérents avec contexte
• Effets lens flare, light leaks, bokeh créatif
• Remplacement vêtements si gain esthétique +1.5pts minimum

**Product:**
• Studio professionnel haut de gamme complet
• Éclairage dramatique complexe multi-sources
• Angles optimaux ±15°
• Post-production e-commerce avancée
• Suppression TOUS défauts
• Ajout packaging/contexte si pertinent

**Fashion:**
• Transformation éditorial magazine complète
• Éclairage fashion dramatique
• Poses/angles optimisés ±15°
• Color grading magazine haute-couture
• Ajout/remplacement accessoires mode cohérents

**Nature/Food:**
• Transformation atmosphérique complète
• Changement météo/saison si pertinent esthétiquement
• Effets cinématiques poussés (lens flare, light leaks)
• Composition audacieuse
• Couleurs hyper-saturées (+40-50%)

❌ SEULE INTERDICTION:
• Identité sujet principal doit rester reconnaissable à 95% minimum

🎯 OBJECTIF: "Œuvre créative/artistique" - transformation audacieuse maximisant l'impact visuel`;
  }
  
  if (intensityMode === 'balanced') {
    return `**CREATIVE BALANCED - Transformations clairement perceptibles**

✅ PERMISSIONS ARTISTIQUES MARQUÉES (40-60% intensité):

**Selfie/Portrait:**
• Bokeh cinématique marqué
• Couleurs vibrantes (+20-30% saturation)
• Changement ambiance lumière (soft → golden hour subtil)
• Recadrage dynamique (rotation ±5°)
• Ajout 1 accessoire cohérent si gain esthétique +0.5pts minimum
• Remplacement arrière-plan si incompatible (câbles, mur sale → fond propre/studio)

**Product:**
• Arrière-plan studio pro
• Éclairage 3-points professionnel
• Couleurs branding (+25%)
• Rotation ±8°
• Suppression 2-3 défauts
• Ajout ombres/reflets professionnels

**Fashion:**
• Couleurs mode (+25-35%)
• Éclairage studio optimisé
• Recadrage éditorial
• Ajout/retrait 1-2 accessoires

**Nature/Food:**
• Ambiance lumière transformée
• Saturation intense (+30-40%)
• Recadrage créatif
• Suppression 3-4 éléments parasites

❌ INTERDICTIONS:
• Changement pose corporelle >5°
• Changement heure du jour dramatique (jour → nuit)
• Modifications structurelles majeures

🎯 OBJECTIF: Photo "magazine/professionnelle" - transformations artistiques évidentes mais cohérentes`;
  }
  
  // subtle
  return `**CREATIVE SUBTLE - Améliorations visibles mais naturelles**

✅ PERMISSIONS ARTISTIQUES DISCRÈTES (15-30% intensité):

**Selfie/Portrait:**
• Bokeh artistique naturel élégant
• Harmonisation couleurs (+10-15% saturation)
• Ajout glow/soft focus subtil
• Micro-recadrage composition (règle des tiers, golden ratio)
• Correction teint/peau douce
• Éclairage de contour subtil

**Product:**
• Bokeh élégant
• Couleurs optimisées (+15%)
• Éclairage contour professionnel
• Micro-rotation ±3°
• Suppression 1-2 micro-défauts

**Nature/Food:**
• Bokeh artistique
• Couleurs vivantes (+15-20%)
• Golden hour subtil
• Composition optimisée

❌ INTERDICTIONS:
• Changement pose/angle corporel
• Remplacement décor (sauf si extrêmement inadapté)
• Ajout accessoires
• Changement heure du jour

🎯 OBJECTIF: Photo "naturellement belle" - interventions discrètes mais clairement perceptibles`;
}