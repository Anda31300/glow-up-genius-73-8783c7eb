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
    framingConstraint?: any; // 🆕 NEW: Framing constraint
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
  
  // Generate natural instructions for each aspect (WITH renderMode + category)
  for (const [aspect, intensity] of sortedAspects) {
    const instruction = generateAspectInstruction(aspect, intensity as number, modeApplied, parameters, context.renderMode || 'faithful', context.category);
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
  
  // 🎯 FRAMING CONSTRAINT: Add framing section if present
  const framingSection = context.framingConstraint?.mandatoryForAllStrategies
    ? `

**🎯 MANDATORY FRAMING (USER REQUEST - PRIORITY #1):**
${context.framingConstraint.compositionRules}

**CRITICAL:** This framing MUST be respected in the generated image. It is a user-specified requirement, not optional.
`
    : '';
  
  const prompt = `${hierarchyHeader}${intensityLabel} - ${recipe.label} [Phase ${phaseConfig.phase}/3: ${phaseLabel}]
${framingSection}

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
  renderMode: 'faithful' | 'creative' = 'faithful',
  category: string = ''
): string | null {
  const intensityPct = Math.round(intensity * 100);
  
  const instructions: Record<string, (i: number, m: string, rm: string, cat: string) => string> = {
    'background_replacement': (i, m, rm, cat) => {
      if (rm === 'faithful') {
        return `Focus technique uniquement - correction exposition/netteté de l'arrière-plan existant (${i}% intensité), AUCUN remplacement ou bokeh créatif`;
      }
      
      // CREATIVE MODE - ADAPTIVE RULES
      const categoryContext = cat === 'Selfie/Portrait' || cat === 'Couple/Group' ? 'portrait' :
                             cat === 'Product' ? 'produit' :
                             cat === 'Food/Beverage' ? 'gastronomie' :
                             cat === 'Nature' ? 'paysage' : 'général';
      
      if (m === 'intense') {
        return `ANALYSER compatibilité décor actuel (score 0-1: encombrement, cohérence thématique, distractions)
→ SI score <0.6 ET poids Preservation <40% ET predictedGain >+0.8pts
→ ALORS remplacement décor contextuel AUTORISÉ:
  ${cat === 'Selfie/Portrait' || cat === 'Couple/Group' ? '• Portraits: studio (Corporate), nature (Dating), urbain (Editorial)' : ''}
  ${cat === 'Product' ? '• Produits: studio pro haut de gamme, fond blanc pur, lifestyle contextualisé' : ''}
  ${cat === 'Nature' ? '• Nature: LIBERTÉ TOTALE (changement météo/saison si améliore)' : ''}
  ${cat === 'Food/Beverage' ? '• Food: mise en scène gastronomique (décor chef étoilé, contexte restaurant)' : ''}
→ SINON SI score <0.8 → Bokeh dramatique uniquement (préserver décor, isoler sujet)
→ SINON → Arrière-plan conservé, micro-optimisations uniquement
→ Intensité: ${i}%, Type: analyse contextuelle (PAS preset fixe)`;
      }
      
      if (m === 'balanced') {
        return `ÉVALUER compatibilité décor avec dérivé (score 0-1)
→ SI score <0.6 ET poids Aesthetic >35% ET predictedGain >+0.5pts
→ ALORS bokeh cinématique marqué (${i}% blur) OU remplacement si inadapté (câbles/mur sale → fond cohérent)
→ Type: contextuel selon ${categoryContext}
→ SINON → Bokeh naturel élégant uniquement`;
      }
      
      return `ANALYSER séparation sujet/fond (score 0-1 basé sur depth_map)
→ SI separation <0.6 ET poids Aesthetic >30%
→ ALORS bokeh naturel élégant (${i}% blur, magnitude contextuelle selon profondeur)
→ Résultat: isoler sujet sans altérer décor existant`;
    },
    
    'lighting_adjustment': (i, m, rm, cat) => {
      if (rm === 'faithful') {
        if (m === 'intense') {
          return `MESURER histogramme (sous/sur-exposition >15%)
→ SI déséquilibre détecté → Correction maximale (±35%, HDR merging, récupération ombres/hautes lumières)
→ Méthode: Ajustements courbes tonales UNIQUEMENT, AUCUN changement d'ambiance`;
        }
        if (m === 'balanced') {
          return `ANALYSER exposition actuelle
→ SI écart >10% par rapport optimal → Correction (±20%, balance ombres/hautes lumières)
→ AUCUNE altération d'ambiance, technique pure uniquement`;
        }
        return `VÉRIFIER balance exposition
→ Correction légère (±10%) SI nécessaire, ajustement technique pur`;
      }
      
      // CREATIVE MODE - ADAPTIVE RULES
      if (m === 'intense') {
        return `1️⃣ ANALYSER température couleur actuelle (K) et qualité lumière (dure/douce/diffuse)
2️⃣ CALCULER température optimale pour category/derivative
3️⃣ MESURER écart (ΔK = |actuel - optimal|)
4️⃣ ÉVALUER poids (aestheticWeight, preservationWeight)
5️⃣ PRÉDIRE gain transformation (predictedGain)
6️⃣ DÉCISION:
   • SI ΔK >400K ET aestheticWeight >45% ET preservationWeight <60% ET predictedGain >+0.8pts
   • ALORS transformation AUTORISÉE (changement heure du jour: jour→sunset/golden hour/blue hour)
   • Direction: Contextuelle (Dating→golden hour, Editorial→dramatique, Corporate→studio)
   • SINON SI ΔK >200K → Ajustements modérés (température +10-20%, exposition ±15%)
   • SINON → Micro-corrections techniques (<±10%)
→ Intensité: ${i}%`;
      }
      
      if (m === 'balanced') {
        return `ANALYSER température & qualité lumière
→ CALCULER écart avec optimal
→ SI écart >30% ET aestheticWeight >35% ET predictedGain >+0.5pts
→ ALORS transformation ambiance MODÉRÉE (soft→golden hour subtil, harsh→diffuse)
→ INTERDICTION: Changement heure du jour dramatique (jour→nuit)
→ Intensité: ${i}%`;
      }
      
      return `MESURER qualité lumière actuelle
→ SI écart subtil avec optimal
→ ALORS harmonisation douce (glow subtil, soft light naturel +${i}%)
→ Ambiance légèrement optimisée sans transformation majeure`;
    },
    
    'color_adjustment': (i, m, rm, cat) => {
      if (rm === 'faithful') {
        return `ANALYSER balance des blancs (température K)
→ SI déviation >200K → Correction technique (balance blancs, fidélité réelle)
→ AUCUNE saturation créative, correction technique pure`;
      }
      
      // CREATIVE MODE - ADAPTIVE RULES
      const optimalRanges: Record<string, string> = {
        'Nature': '40-50%',
        'Selfie/Portrait': '25-35%',
        'Couple/Group': '25-35%',
        'Product': '30-40%',
        'Food/Beverage': '35-45%',
        'Fashion': '30-40%'
      };
      const range = optimalRanges[cat] || '25-35%';
      
      if (m === 'intense') {
        return `1️⃣ MESURER saturation actuelle par channel HSL (R,G,B)
2️⃣ CALCULER gamme optimale pour ${cat}: ${range}
3️⃣ CALCULER ajustement = (optimal - actuel) × ${i/100} × aestheticWeight × (1 - preservationWeight)
4️⃣ VALIDER predictedGain >+0.8pts
5️⃣ APPLIQUER de manière NON-UNIFORME:
   • Sujet principal: 100% de l'ajustement
   • Éléments secondaires: 70% de l'ajustement
   • Arrière-plan: 50% de l'ajustement
6️⃣ LIMITER à +50% saturation maximum (protection over-saturation)`;
      }
      
      if (m === 'balanced') {
        return `MESURER saturation actuelle
→ COMPARER avec gamme optimale ${cat}: ${range}
→ Ajustement = (optimal - actuel) × ${i/100} × aestheticWeight × (1 - preservationWeight)
→ Application progressive, pas uniforme
→ Validation: SI predictedGain <+0.3pts → réduire magnitude 30%`;
      }
      
      return `ANALYSER palette couleurs actuelle
→ COMPARER avec optimal ${cat}: ${range}
→ SI sous-optimal >10% → Ajustement progressif (+10-15% saturation)
→ Palette cohérente, naturelle mais optimisée`;
    },
    
    'composition_reframe': (i, m, rm, cat) => {
      if (rm === 'faithful') {
        return `Correction perspective technique uniquement (${i}% intensité) - AUCUN recadrage créatif`;
      }
      
      // CREATIVE MODE - ADAPTIVE RULES
      if (m === 'intense') {
        return `ANALYSER composition actuelle: règle des tiers, golden ratio, espace négatif
→ CALCULER score composition 0-10
→ SI score <7 ET aestheticWeight >50% ET predictedGain >+1.0pts
→ ALORS optimisation composition:
  • Angles optimaux ±15° pour mise en valeur
  • Recadrage dynamique créatif
  • Décision basée sur ${cat}: ${cat === 'Selfie/Portrait' ? 'prudent' : cat === 'Product' ? 'angles marketing' : cat === 'Fashion' ? 'éditorial' : 'optimal'}
→ CONTRAINTE: Sujet principal reste focus central
→ Intensité: ${i}%`;
      }
      
      if (m === 'balanced') {
        return `ANALYSER composition (score 0-10)
→ SI score <8 ET aestheticWeight >40%
→ ALORS recadrage dynamique (±5°, cadrage éditorial ${i}%)
→ Application règle des tiers, optimisation espace négatif`;
      }
      
      return `VÉRIFIER composition actuelle
→ SI score <9 → Micro-recadrage (règle des tiers, golden ratio subtil ±2°)
→ Ajustements discrets ${i}%`;
    },
    
    'sharpness_enhancement': (i, m, rm, cat) =>
      m === 'intense'
        ? `Accentuer fortement les détails et textures (${i}% d'intensité). Créer un rendu ultra-net de type macro.`
        : m === 'balanced'
        ? `Améliorer la netteté (${i}% d'intensité) pour des détails plus crisp sans sur-traitement.`
        : `Affiner légèrement les détails (${i}% d'intensité) pour une définition subtile.`,
    
    'perspective_adjustment': (i, m, rm, cat) =>
      m === 'intense'
        ? `Modifier l'angle et la perspective (${i}% d'intensité). Créer une vue plus dynamique ou corriger les distorsions.`
        : m === 'balanced'
        ? `Ajuster la perspective (${i}% d'intensité) pour une vue plus équilibrée.`
        : `Corriger subtilement la perspective (${i}% d'intensité) sans changements majeurs.`,
    
    'background_change': (i, m, rm, cat) => instructions['background_replacement'](i, m, rm, cat),
    'lighting_change': (i, m, rm, cat) => instructions['lighting_adjustment'](i, m, rm, cat),
    'saturation_change': (i, m, rm, cat) => instructions['color_adjustment'](i, m, rm, cat),
    'ambient_lighting': (i, m, rm, cat) => instructions['lighting_adjustment'](i, m, rm, cat)
  };
  
  const generator = instructions[aspect];
  return generator ? generator(intensityPct, mode, renderMode, category) : null;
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
  const pct = Math.round(preservationWeight * 100);
  const isPortrait = category === 'Selfie/Portrait' || category === 'Couple/Group';
  
  if (isPortrait) {
    if (renderMode === 'faithful') {
      return `PRÉSERVATION IDENTITÉ 100% STRICTE (MODE FAITHFUL): AUCUNE modification pose, angle facial, géométrie corporelle. Le visage et l'expression doivent rester PARFAITEMENT identiques à l'original.`;
    }
    
    // CREATIVE MODE - ADAPTIVE PRESERVATION
    if (intensityMode === 'intense') {
      return `PRÉSERVATION IDENTITÉ ${pct}% SOUPLE (MODE CREATIVE INTENSE):
→ ANALYSER identité actuelle (traits faciaux, posture, expression)
→ SI aestheticWeight >45% ET predictedGain >+0.8pts
→ AUTORISER variations pose ±15°, angles optimisés, recadrage dynamique
→ CONTRAINTE: identité reconnaissable à 95% minimum (validation LPIPS <0.15)
→ Priorité: IMPACT VISUEL > Fidélité stricte`;
    }
    
    if (intensityMode === 'balanced') {
      return `PRÉSERVATION IDENTITÉ ${pct}% MODÉRÉE (MODE CREATIVE BALANCED):
→ Ajustements pose/angle ±5° autorisés SEULEMENT SI gain esthétique >+0.5pts
→ Validation: sujet immédiatement reconnaissable (LPIPS <0.10)`;
    }
    
    return `PRÉSERVATION IDENTITÉ ${pct}% FORTE (MODE CREATIVE SUBTLE):
→ Micro-ajustements angle SI améliore nettement (+0.3pts minimum)
→ Sujet immédiatement reconnaissable (LPIPS <0.05)
→ AUCUN changement pose corporelle`;
  }
  
  // PRODUCT
  if (category === 'Product') {
    return `PRÉSERVATION PRODUIT ${pct}%:
→ ANALYSER géométrie produit actuelle
→ SI deformation_risk >0.3 → réduire intensité transformations de 40%
→ Couleurs marque: fidélité ±15% maximum
→ Validation: produit identifiable à 90% minimum`;
  }
  
  // NATURE (low preservation, high freedom)
  if (category === 'Nature') {
    return `PRÉSERVATION PAYSAGE ${pct}% SOUPLE:
→ Transformations atmosphériques autorisées (météo, saison)
→ Priorité ABSOLUE: impact visuel >fidélité stricte
→ Validation: scène cohérente et crédible`;
  }
  
  // FOOD
  if (category === 'Food/Beverage') {
    return `PRÉSERVATION PLAT ${pct}%:
→ Plat principal reconnaissable (ingrédients majeurs préservés)
→ Portions réalistes (pas de sur-garnissage trompeur)
→ Couleurs appétissantes autorisées (+30-45% saturation si aestheticWeight >40%)`;
  }
  
  // FASHION
  if (category === 'Fashion') {
    return `PRÉSERVATION TENUE ${pct}%:
→ Vêtements principaux reconnaissables
→ Style général préservé
→ Styling autorisé si gain >+0.8pts (accessoires mode cohérents)`;
  }
  
  return `PRÉSERVATION SUJET ${pct}%: balance entre fidélité et amélioration esthétique contextuelle`;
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
  // FAITHFUL MODE - Corrections techniques UNIQUEMENT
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
  
  // CREATIVE MODE - Règles de décision intelligentes adaptatives
  if (intensityMode === 'intense') {
    return `**CREATIVE INTENSE - Décisions intelligentes pour transformation audacieuse**

🧠 **RÈGLES DE DÉCISION ADAPTATIVES** (chaque transformation JUSTIFIÉE par analyse):

**Transformation Lumière**:
1️⃣ ANALYSER température couleur actuelle (K) et qualité (dure/douce/diffuse)
2️⃣ CALCULER température optimale pour category/derivative
3️⃣ MESURER écart (ΔK = |actuel - optimal|)
4️⃣ ÉVALUER poids contextuels (aestheticWeight, preservationWeight)
5️⃣ PRÉDIRE gain transformation (predictedGain)
6️⃣ DÉCISION:
   • SI ΔK >400K ET aestheticWeight >45% ET preservationWeight <60% ET predictedGain >+0.8pts
   • ALORS transformation AUTORISÉE (changement heure du jour: jour→sunset/golden hour/blue hour)
   • Direction: Contextuelle (Dating→golden hour, Editorial→dramatique, Corporate→studio)
   • SINON SI ΔK >200K → Ajustements modérés (température +10-20%, exposition ±15%)
   • SINON → Micro-corrections techniques (<±10%)

**Saturation Couleurs**:
1️⃣ MESURER saturation actuelle par channel HSL
2️⃣ CALCULER gamme optimale: Nature(40-50%) | Portrait(25-35%) | Product(30-40%) | Food(35-45%)
3️⃣ CALCULER ajustement = (optimal - actuel) × globalIntensity × aestheticWeight × (1 - preservationWeight)
4️⃣ VALIDER predictedGain >+0.8pts
5️⃣ APPLIQUER NON-UNIFORME: Sujet(100%), Secondaire(70%), Fond(50%)
6️⃣ LIMITER à +50% saturation maximum

**Remplacement Décor**:
1️⃣ ANALYSER compatibilité (0-1): encombrement, cohérence thématique, distractions
2️⃣ SI score <0.6 ET preservationWeight <40% ET predictedGain >+1.0pts
3️⃣ ALORS remplacement AUTORISÉ (type: contextuel — Portraits: studio/nature/urbain, Products: studio pro, Nature: LIBERTÉ TOTALE, Food: gastronomique)
4️⃣ SINON SI score <0.8 → Bokeh dramatique
5️⃣ SINON → Arrière-plan conservé

**Poses & Angles** (Portraits/Fashion):
1️⃣ ANALYSER composition (score 0-10)
2️⃣ SI score <7 ET aestheticWeight >50% ET predictedGain >+1.0pts
3️⃣ ALORS optimisation AUTORISÉE: variations ±15°, angles optimaux, recadrage dynamique
4️⃣ CONTRAINTE: Identité reconnaissable à 95% (LPIPS <0.15)

**Accessoires** (Portraits):
1️⃣ ANALYSER cohérence avec derivative (0-1)
2️⃣ SI cohérence <0.7 ET predictedGain >+0.8pts PAR élément
3️⃣ ALORS ajout 2-3 accessoires cohérents (types: contextuel selon analyse)

🎯 **PRINCIPE**: Chaque transformation JUSTIFIÉE par: analyse image + poids contextuels + gain prédit

❌ **SEULE INTERDICTION**: Identité sujet reconnaissable à 95% minimum`;
  }
  
  if (intensityMode === 'balanced') {
    return `**CREATIVE BALANCED - Décisions intelligentes pour transformations mesurées**

🧠 **RÈGLES DE DÉCISION ADAPTATIVES** (transformations perceptibles mais contrôlées):

**Transformation Lumière**:
→ ANALYSER température & qualité lumière actuelle
→ CALCULER écart avec optimal
→ SI écart >30% ET aestheticWeight >35% ET predictedGain >+0.5pts
→ ALORS transformation ambiance MODÉRÉE (soft→golden hour subtil, harsh→diffuse)
→ INTERDICTION: Changement heure du jour dramatique
→ SINON → Glow subtil uniquement

**Saturation Couleurs**:
→ MESURER saturation actuelle
→ COMPARER avec gamme optimale par category
→ Ajustement = (optimal - actuel) × intensity × aestheticWeight × (1 - preservationWeight)
→ Plage autorisée: +20-30% saturation
→ Application progressive, validation predictedGain >+0.3pts

**Décor**:
→ SCORER compatibilité avec derivative (0-1)
→ SI score <0.6 ET preservationWeight <50%
→ ALORS remplacement contextuel OU bokeh cinématique marqué
→ Types: studio (Product), fond propre (Portrait inadapté), contexte cohérent (Fashion)
→ SINON → Bokeh naturel

**Accessoires** (Portraits):
→ SI coherence_score <0.7 ET predictedGain >+0.5pts
→ AUTORISER ajout 1 accessoire cohérent (type: contextuel)

🎯 **RÉSULTAT**: Photo "magazine/professionnelle" - transformations évidentes mais harmonieuses

❌ **INTERDICTIONS**: Changement pose >5°, changement heure jour dramatique`;
  }
  
  // subtle
  return `**CREATIVE SUBTLE - Décisions intelligentes pour améliorations naturelles**

🧠 **RÈGLES DE DÉCISION ADAPTATIVES** (interventions discrètes mais perceptibles):

**Bokeh Artistique**:
→ ANALYSER séparation sujet/fond (score 0-1 basé depth_map)
→ SI separation <0.6 ET aestheticWeight >30%
→ ALORS bokeh naturel élégant (magnitude contextuelle selon profondeur)

**Harmonisation Couleurs**:
→ MESURER saturation actuelle
→ CALCULER optimal pour category
→ SI sous-optimal >15% → Ajustement progressif (+10-15% saturation)

**Glow/Soft Focus** (Portraits):
→ SI skin_quality_score <7/10
→ AUTORISER soft focus subtil (inversement proportionnel à quality_score)

**Micro-Recadrage**:
→ ANALYSER composition (règle tiers, golden ratio)
→ SI composition_score <8/10 → Micro-ajustements ±2°

🎯 **RÉSULTAT**: Photo "naturellement belle" - discrète mais perceptible

❌ **INTERDICTIONS**: Changement pose, remplacement décor (sauf score <0.3), ajout accessoires, changement heure jour`;
}