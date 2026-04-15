import { DEFAULT_WEIGHTS } from "@/lib/scoringConstants";

// ============================================
// SYSTÈME ADAPTATIF INTELLIGENT DE PROMPTS
// Avec zones colorées + ajustements scientifiques
// ============================================

export interface ScoreWithConfidence {
  value: number;
  confidence?: number; // 0-1, défaut 0.8
  margin?: number; // ±marge d'erreur estimée
}

export interface ScoreHistory {
  iteration: number;
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
  final: number;
  isExploration?: boolean; // true si c'était une itération d'exploration
}

export interface AdaptiveGoal {
  factor: 'theme' | 'technical' | 'aesthetic' | 'preservation';
  label: string;
  current: number;
  goal: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  color: string; // Pour l'affichage UI
  zone: string; // Rouge/Orange/Jaune/Vert/Bleu
  confidence: number; // 0-1
  projectedIterations?: number; // Estimation du nombre d'itérations nécessaires
  isRecoveryMode?: boolean; // 🔥 FLAG pour mode recovery (régression forte)
  isBreakthroughMode?: boolean; // 🚀 FLAG pour mode percée (stagnation)
  breakthroughLevel?: 'soft' | 'medium' | 'intense'; // 🎯 Niveau de percée
}

export interface IterationLog {
  iteration: number;
  zone: string;
  goals: AdaptiveGoal[];
  actualDelta: number;
  isExploration: boolean;
  confidence: number;
  timestamp: number;
}

// ========== v10.0 SINGLE SHOT TARGETING ==========
export interface WeakestScoreTarget {
  factor: 'theme' | 'technical' | 'aesthetic' | 'preservation';
  score: number;
  weight: number;
  priority: number; // Composite priority = (10 - score) * weight * basePriority
  description: string;
  shouldReinforceIdentity: boolean; // Trigger Identity Pass if true
}

/**
 * 🎯 v10.0 SINGLE SHOT TARGETING ALGORITHM
 * Identifies the weakest score dimension to target for the unique improvement iteration.
 *
 * Priority logic:
 * 1. Identify lowest score
 * 2. If multiple scores are close (<0.5 diff), prioritize by weight
 * 3. Weight priority: aesthetic (35%) > preservation (30%) > technical (20%) > theme (15%) — v16.2 SSOT aligned
 *
 * @param scores Initial 4-factor scores from image analysis
 * @param contextWeights Optional contextual weights from 2D matrix
 * @returns Target info with the factor to improve and whether to trigger Identity Pass
 */
export function identifyWeakestScore(
  scores: { theme: number; technical: number; aesthetic: number; preservation: number },
  contextWeights?: { theme: number; technical: number; aesthetic: number; preservation: number }
): WeakestScoreTarget {
  // v16.2: SSOT default weights from scoringConstants.ts
  const weights = contextWeights || DEFAULT_WEIGHTS;

  // Base priority multipliers for tie-breaking (preservation > aesthetic > technical > theme)
  const basePriority: Record<string, number> = {
    preservation: 4,
    aesthetic: 3,
    technical: 2,
    theme: 1
  };

  // Calculate composite priority for each factor
  // Priority = (10 - score) × weight × basePriority
  // Higher priority = worse score that matters more
  const factors: Array<{
    factor: 'theme' | 'technical' | 'aesthetic' | 'preservation';
    score: number;
    weight: number;
    priority: number;
  }> = [
    {
      factor: 'theme',
      score: scores.theme,
      weight: weights.theme,
      priority: (10 - scores.theme) * weights.theme * basePriority.theme
    },
    {
      factor: 'technical',
      score: scores.technical,
      weight: weights.technical,
      priority: (10 - scores.technical) * weights.technical * basePriority.technical
    },
    {
      factor: 'aesthetic',
      score: scores.aesthetic,
      weight: weights.aesthetic,
      priority: (10 - scores.aesthetic) * weights.aesthetic * basePriority.aesthetic
    },
    {
      factor: 'preservation',
      score: scores.preservation,
      weight: weights.preservation,
      priority: (10 - scores.preservation) * weights.preservation * basePriority.preservation
    }
  ];

  // Sort by priority (highest first = worst score × weight × base)
  factors.sort((a, b) => b.priority - a.priority);

  const target = factors[0];

  // Trigger Identity Pass if preservation is targeted OR preservation is critically low (<6.5)
  const shouldReinforceIdentity = target.factor === 'preservation' || scores.preservation < 6.5;

  // Generate human-readable rationale
  const rationales: Record<string, string> = {
    theme: `Thématique faible (${target.score.toFixed(1)}/10) - Amélioration de la cohérence contextuelle`,
    technical: `Qualité technique insuffisante (${target.score.toFixed(1)}/10) - Optimisation netteté/exposition/bruit`,
    aesthetic: `Esthétique à améliorer (${target.score.toFixed(1)}/10) - Renforcement attrait visuel et composition`,
    preservation: `Préservation identité critique (${target.score.toFixed(1)}/10) - ACTIVATION IDENTITY PASS`
  };

  if (import.meta.env.DEV) console.log('[SINGLE SHOT] Target Analysis:', {
    inputScores: scores,
    weights,
    sortedFactors: factors.map(f => `${f.factor}: ${f.score.toFixed(1)} × ${f.weight} = priority ${f.priority.toFixed(2)}`),
    selectedTarget: target.factor,
    shouldReinforceIdentity,
    description: rationales[target.factor]
  });

  return {
    factor: target.factor,
    score: target.score,
    weight: target.weight,
    priority: target.priority,
    description: rationales[target.factor],
    shouldReinforceIdentity
  };
}

// ========== CONSTANTES SYSTÈME ==========
const ABSOLUTE_CEILING = 10.0;
const PERFECTION_THRESHOLD = 9.5;
const EXCELLENCE_THRESHOLD = 8.0;
const MEDIOCRE_THRESHOLD = 6.5;
const CRITICAL_THRESHOLD = 5.0;

const PRIORITY_WEIGHTS = { critical: 4, high: 3, medium: 2, low: 1 };

// Zones colorées avec seuils et stratégies
const ZONE_COLORS = {
  red: { min: 0, max: 5, name: 'Rouge', color: 'destructive', emoji: '🔴', strategy: 'Transformation radicale' },
  orange: { min: 5, max: 6.5, name: 'Orange', color: 'accent', emoji: '🟠', strategy: 'Amélioration forte' },
  yellow: { min: 6.5, max: 8, name: 'Jaune', color: 'primary', emoji: '🟡', strategy: 'Optimisation ciblée' },
  green: { min: 8, max: 9.5, name: 'Vert', color: 'secondary', emoji: '🟢', strategy: 'Perfectionnement subtil' },
  blue: { min: 9.5, max: 10, name: 'Bleu', color: 'primary', emoji: '🔵', strategy: 'Maintien excellence' }
};

/**
 * Détecte la zone d'un score donné
 */
export function detectZone(score: number): keyof typeof ZONE_COLORS {
  // Valider le score d'entrée
  if (typeof score !== 'number' || isNaN(score) || score === null || score === undefined) {
    console.warn('[detectZone] Invalid score:', score, '- defaulting to red zone');
    return 'red';
  }
  
  if (score < CRITICAL_THRESHOLD) return 'red';
  if (score < MEDIOCRE_THRESHOLD) return 'orange';
  if (score < EXCELLENCE_THRESHOLD) return 'yellow';
  if (score < PERFECTION_THRESHOLD) return 'green';
  return 'blue';
}

/**
 * Récupère les infos d'une zone
 */
export function getZoneInfo(zone: keyof typeof ZONE_COLORS) {
  // Vérifier que la zone existe
  if (!ZONE_COLORS[zone]) {
    console.warn('[getZoneInfo] Invalid zone:', zone, '- defaulting to red');
    return ZONE_COLORS.red;
  }
  return ZONE_COLORS[zone];
}

/**
 * Détecte le niveau de percée nécessaire selon la zone et la stagnation
 * Seuils progressifs pour éviter les changements brutaux
 */
function detectBreakthroughLevel(
  zone: keyof typeof ZONE_COLORS, 
  totalRecentGain: number, 
  iterations: number
): 'soft' | 'medium' | 'intense' | null {
  if (iterations < 2) return null; // Pas assez d'itérations
  
  // Seuils progressifs par zone (ajustés pour progression stable)
  const thresholds = {
    blue: { soft: 0.20, medium: 0.12, intense: 0.08 },
    green: { soft: 0.35, medium: 0.22, intense: 0.15 },
    yellow: { soft: 0.40, medium: 0.25, intense: 0.12 }, // ✅ Seuils plus stricts pour éviter INTENSE trop tôt
    orange: { soft: 0.55, medium: 0.38, intense: 0.25 },
    red: { soft: 0.65, medium: 0.45, intense: 0.30 }
  };
  
  const t = thresholds[zone] || thresholds.yellow;
  
  if (totalRecentGain < t.intense) return 'intense';
  if (totalRecentGain < t.medium) return 'medium';
  if (totalRecentGain < t.soft) return 'soft';
  return null;
}

/**
 * Calcule un goal adaptatif intelligent pour un facteur donné
 * Avec intégration des zones colorées + exploration + confidence + anti-stagnation
 * 
 * @param selectedRecipe - P2: Recipe of selected variant (optional, used to adjust weights based on PRIMARY AXIS)
 */

export function calculateAdaptiveGoal(
  history: ScoreHistory[],
  factor: 'theme' | 'technical' | 'aesthetic' | 'preservation',
  labels: { theme: string; technical: string; aesthetic: string; preservation: string },
  context?: { category: string; subCategory: string; derivative?: string },
  selectedRecipe?: Record<string, unknown>, // 🎯 P1-5: Recipe of selected variant (used to adjust weights)
  providedContextWeights?: { theme: number; technical: number; aesthetic: number; preservation: number } // 🎯 Contextual weights from 2D matrix
): AdaptiveGoal {
  const scores = history.map(h => h[factor]);
  let current = scores[scores.length - 1];
  
  // Valider current
  if (typeof current !== 'number' || isNaN(current) || current === null || current === undefined) {
    console.warn('[calculateAdaptiveGoal] Invalid current score for', factor, '- defaulting to 0');
    current = 0;
  }
  
  const label = labels[factor];
  
  // Détection de la zone actuelle
  const zone = detectZone(current);
  const zoneInfo = getZoneInfo(zone);

  // Confidence par défaut (peut être ajustée)
  let confidence = 0.8;

  // Couleur par facteur (pour UI)
  const colorMap = {
    theme: 'primary',
    technical: 'secondary',
    aesthetic: 'accent',
    preservation: 'muted'
  };
  const color = colorMap[factor];

  // 🎯 Use provided contextual weights from 2D matrix, or fall back to defaults
  let contextWeights: Record<string, number> = providedContextWeights
    ? {
        theme: providedContextWeights.theme,
        technical: providedContextWeights.technical,
        aesthetic: providedContextWeights.aesthetic,
        preservation: providedContextWeights.preservation
      }
    : { theme: 0.25, technical: 0.25, aesthetic: 0.25, preservation: 0.25 };

  if (providedContextWeights) {
    if (import.meta.env.DEV) console.log('[AdaptiveGoal] Using contextual weights from 2D matrix:', {
      theme: `${(contextWeights.theme * 100).toFixed(0)}%`,
      technical: `${(contextWeights.technical * 100).toFixed(0)}%`,
      aesthetic: `${(contextWeights.aesthetic * 100).toFixed(0)}%`,
      preservation: `${(contextWeights.preservation * 100).toFixed(0)}%`
    });
  } else {
    if (import.meta.env.DEV) console.log('[AdaptiveGoal] Using default balanced weights (25% each)');
  }
  
  // 🎯 P1-5: Si recette sélectionnée, ajuster les poids selon le PRIMARY AXIS
  if (selectedRecipe?.primaryAxis) {
    const axisToFactorMap: Record<string, Record<string, number>> = {
      'BACKGROUND': { theme: 1.15, aesthetic: 1.20, preservation: 0.95 },
      'LIGHTING': { technical: 1.25, aesthetic: 1.15, preservation: 0.95 },
      'COLORS': { aesthetic: 1.30, theme: 1.10, preservation: 0.90 },
      'SHARPNESS': { technical: 1.35, preservation: 0.90 }
    };
    
    const adjustments = axisToFactorMap[selectedRecipe.primaryAxis] || {};
    const factorAdjustment = adjustments[factor] || 1.0;
    
    if (factorAdjustment !== 1.0) {
      if (import.meta.env.DEV) console.log(`[AdaptiveGoal] Adjusted ${factor} weight: x${factorAdjustment.toFixed(2)} (PRIMARY AXIS: ${selectedRecipe.primaryAxis})`);
    }
    
    // Ajuster le poids contextuel
    const originalWeight = contextWeights[factor];
    contextWeights[factor] *= factorAdjustment;
    
    // Normaliser pour que la somme = 1.0
    const totalWeight = Object.values(contextWeights).reduce((sum, w) => sum + w, 0);
    Object.keys(contextWeights).forEach(key => {
      contextWeights[key] /= totalWeight;
    });
    
    if (import.meta.env.DEV) console.log(`[AdaptiveGoal] ${factor}: ${(originalWeight * 100).toFixed(0)}% -> ${(contextWeights[factor] * 100).toFixed(0)}%`);
  }
  
  if (context) {
    const factorWeight = contextWeights[factor];
    
    if (import.meta.env.DEV) console.log(`[AdaptiveGoal] ${factor} weight in context ${context.category}/${context.subCategory}: ${(factorWeight * 100).toFixed(0)}%`);
    
    // 📊 Si ce facteur a un poids élevé dans ce contexte, augmenter sa priorité
    if (factorWeight >= 0.50 && zone === 'red') {
      // Facteur dominant + zone critique = PRIORITÉ MAXIMALE
      return {
        factor,
        label,
        current,
        goal: Math.min(current + 1.5, ABSOLUTE_CEILING),
        priority: 'critical',
        description: `🔥 FACTEUR CRITIQUE pour ${context.category}/${context.subCategory} (poids: ${(factorWeight * 100).toFixed(0)}%)`,
        color,
        zone: zoneInfo.name,
        confidence: 0.95,
        projectedIterations: 1
      };
    }
    
    // Augmenter la priorité si le poids est significatif
    if (factorWeight >= 0.40 && zone === 'orange') {
      return {
        factor,
        label,
        current,
        goal: Math.min(current + 1.2, ABSOLUTE_CEILING),
        priority: 'critical',
        description: `⚡ FACTEUR PRIORITAIRE pour ce contexte (poids: ${(factorWeight * 100).toFixed(0)}%)`,
        color,
        zone: zoneInfo.name,
        confidence: 0.90,
        projectedIterations: 2
      };
    }
  }

  // ========== CAS 1 : Plafond absolu atteint ==========
  if (current >= ABSOLUTE_CEILING) {
    return {
      factor,
      label,
      current,
      goal: ABSOLUTE_CEILING,
      priority: 'low',
      description: 'Perfection absolue atteinte',
      color,
      zone: zoneInfo.name,
      confidence: 1.0,
      projectedIterations: 0
    };
  }

  // ========== CAS 2 : Exploration aléatoire (10% de chance) ==========
  if (history.length >= 2 && Math.random() < 0.10) {
    const explorationGoal = current + (0.5 + Math.random() * 1.0);
    return {
      factor,
      label,
      current,
      goal: Math.min(explorationGoal, ABSOLUTE_CEILING),
      priority: 'medium',
      description: '🔬 Exploration (test de nouvelles stratégies)',
      color,
      zone: zoneInfo.name,
      confidence: 0.6, // Confidence réduite en exploration
      projectedIterations: Math.ceil((explorationGoal - current) / 0.4)
    };
  }

  // ========== CAS 3 : 1ère itération (baseline) ==========
  if (history.length < 2) {
    const baselineGoal = zone === 'red' ? current + 1.0 : current + 0.5;
    return {
      factor,
      label,
      current,
      goal: Math.min(baselineGoal, ABSOLUTE_CEILING),
      priority: zone === 'red' ? 'critical' : 'medium',
      description: 'Première itération (baseline)',
      color,
      zone: zoneInfo.name,
      confidence: 0.7,
      projectedIterations: Math.ceil(baselineGoal / 0.5)
    };
  }

  // ========== ANALYSE HISTORIQUE (2+ itérations) ==========
  const deltas: number[] = [];
  for (let i = 1; i < scores.length; i++) {
    // Exclure les itérations d'exploration du calcul de moyenne
    if (!history[i].isExploration) {
      deltas.push(scores[i] - scores[i - 1]);
    }
  }

  if (deltas.length === 0) {
    // Fallback si toutes les itérations étaient en exploration
    const fallbackGoal = current + 0.4;
    return {
      factor,
      label,
      current,
      goal: Math.min(fallbackGoal, ABSOLUTE_CEILING),
      priority: 'medium',
      description: 'Calcul adaptatif (données limitées)',
      color,
      zone: zoneInfo.name,
      confidence: 0.6,
      projectedIterations: Math.ceil((fallbackGoal - current) / 0.4)
    };
  }

  const lastDelta = deltas[deltas.length - 1];
  const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const isAccelerating = deltas.length >= 2 && deltas[deltas.length - 1] > deltas[deltas.length - 2];

  // ========== BREAKTHROUGH MODE : Détection de stagnation progressive (3+ itérations) ==========
  const recentDeltas = deltas.slice(-3); // ✅ 3 dernières itérations pour vision plus large
  const totalRecentGain = recentDeltas.reduce((sum, d) => sum + d, 0);
  
  // Détection du niveau de percée nécessaire
  const breakthroughLevel = detectBreakthroughLevel(zone, totalRecentGain, recentDeltas.length);

  if (breakthroughLevel) {
    // 🚀 MODE PERCÉE PROGRESSIF: Objectif adapté au niveau
    const targetMap = {
      soft: 1.0,    // Percée douce: +1.0
      medium: 1.2,  // Percée modérée: +1.2
      intense: 1.5  // Percée intense: +1.5 (FIX: était "hard")
    };
    const breakthroughTarget = Math.min(current + targetMap[breakthroughLevel], ABSOLUTE_CEILING);
    
    // 🛡️ PRUDENT CEILING : Si on est proche du plafond de zone ET en mode INTENSE, on freine
    let finalGoal = breakthroughTarget;
    const distanceToNextZone = zoneInfo.max - current;
    if (breakthroughLevel === 'intense' && distanceToNextZone < 0.5) {
      // On réduit l'objectif pour éviter de dépasser le plafond de zone
      const prudentTarget = current + (distanceToNextZone * 0.7); // 70% de la distance restante
      finalGoal = Math.min(breakthroughTarget, prudentTarget);
      if (import.meta.env.DEV) console.log(`[AdaptiveGoal] Prudent Ceiling activated: ${breakthroughTarget.toFixed(2)} -> ${finalGoal.toFixed(2)}`);
    }
    
    const emojiMap = {
      soft: '🟢',
      medium: '🟡',
      hard: '🔴'
    };
    
    return {
      factor,
      label,
      current,
      goal: finalGoal, // ✅ Utiliser le goal ajusté
      priority: 'critical',
      description: `${emojiMap[breakthroughLevel]} PERCÉE ${breakthroughLevel.toUpperCase()} : Stagnation détectée (+${totalRecentGain.toFixed(2)} sur 3 iter)`,
      color,
      zone: zoneInfo.name,
      confidence: 0.9,
      projectedIterations: 1,
      isBreakthroughMode: true, // 🚀 FLAG PERCÉE
      breakthroughLevel // 🎯 NIVEAU
    };
  }

  // ========== CAS 4 : Accélération détectée 🚀 ==========
  if (isAccelerating && lastDelta > 0) {
    const zoneBoostMap = { red: 2.0, orange: 1.8, yellow: 1.5, green: 1.2, blue: 1.1 };
    const boostMultiplier = zoneBoostMap[zone];
    const ambitiousGoal = current + (lastDelta * boostMultiplier);
    
    return {
      factor,
      label,
      current,
      goal: Math.min(ambitiousGoal, ABSOLUTE_CEILING),
      priority: zone === 'red' || zone === 'orange' ? 'critical' : 'high',
      description: `🚀 Accélération (+${lastDelta.toFixed(2)} → ×${boostMultiplier})`,
      color,
      zone: zoneInfo.name,
      confidence: 0.85,
      projectedIterations: Math.ceil((ambitiousGoal - current) / (lastDelta * boostMultiplier))
    };
  }

  // ========== CAS 5 : Progression stable 📈 ==========
  if (avgDelta > 0.15 && lastDelta > 0) {
    const zoneBoostMap = { red: 1.5, orange: 1.3, yellow: 1.2, green: 1.1, blue: 1.05 };
    const boostMultiplier = zoneBoostMap[zone];
    const steadyGoal = current + (lastDelta * boostMultiplier);
    
    return {
      factor,
      label,
      current,
      goal: Math.min(steadyGoal, ABSOLUTE_CEILING),
      priority: zone === 'red' ? 'critical' : zone === 'orange' ? 'high' : 'medium',
      description: `📈 Progression stable (moy: +${avgDelta.toFixed(2)})`,
      color,
      zone: zoneInfo.name,
      confidence: 0.8,
      projectedIterations: Math.ceil((steadyGoal - current) / (lastDelta * boostMultiplier))
    };
  }

  // ========== CAS 6 : Stagnation légère (pas assez pour anti-stagnation) ⚠️ ==========
  if (Math.abs(lastDelta) < 0.2) {
    const zoneRelaunchMap = { red: 0.8, orange: 0.6, yellow: 0.5, green: 0.3, blue: 0.2 };
    const relaunchBoost = zoneRelaunchMap[zone];
    const relaunchGoal = current + relaunchBoost;
    
    return {
      factor,
      label,
      current,
      goal: Math.min(relaunchGoal, ABSOLUTE_CEILING),
      priority: zone === 'red' || zone === 'orange' ? 'high' : 'medium',
      description: `⚠️ Relance (stagnation: ${lastDelta.toFixed(2)})`,
      color,
      zone: zoneInfo.name,
      confidence: 0.7,
      projectedIterations: Math.ceil(relaunchBoost / 0.4)
    };
  }

  // ========== CAS 7 : Régression légère 🚨 ==========
  if (lastDelta < 0 && lastDelta >= -0.5) {
    const recoveryTarget = scores[scores.length - 2] + (Math.abs(lastDelta) * 0.7);
    return {
      factor,
      label,
      current,
      goal: Math.min(recoveryTarget, ABSOLUTE_CEILING),
      priority: 'critical',
      description: `🚨 Récupération après ${lastDelta.toFixed(2)}`,
      color,
      zone: zoneInfo.name,
      confidence: 0.6, // Confidence réduite après régression
      projectedIterations: Math.ceil((recoveryTarget - current) / 0.5)
    };
  }

  // ========== CAS 8 : Régression forte 🔥 + SOLUTION 1 ==========
  if (lastDelta < -0.5) {
    // Trouver le meilleur score précédent (avec fallback sécurisé)
    const previousBestScore = scores.length > 1 
      ? Math.max(...scores.slice(0, -1)) 
      : (current + 1.0); // Fallback si pas d'historique
    
    const strongRecoveryTarget = previousBestScore + 1.5; // 🚀 OVERCOMPENSATION
    
    return {
      factor,
      label,
      current,
      goal: Math.min(strongRecoveryTarget, ABSOLUTE_CEILING),
      priority: 'critical',
      description: `🔥 URGENCE : régression forte (${lastDelta.toFixed(2)}) - MODE RECOVERY ACTIVÉ`,
      color,
      zone: zoneInfo.name,
      confidence: 0.85, // Confiance élevée pour forcer breakthrough
      projectedIterations: Math.ceil((strongRecoveryTarget - current) / 0.8),
      isRecoveryMode: true // 🚀 FLAG SPÉCIAL pour activer le mode ultra-agressif
    };
  }

  // ========== FALLBACK ==========
  const fallbackGoal = current + 0.3;
  return {
    factor,
    label,
    current,
    goal: Math.min(fallbackGoal, ABSOLUTE_CEILING),
    priority: 'medium',
    description: 'Objectif adaptatif standard',
    color,
    zone: zoneInfo.name,
    confidence: 0.75,
    projectedIterations: Math.ceil(0.3 / 0.3)
  };
}

/**
 * Re-priorise les goals en fonction de l'écart au goal (gap)
 * Tout en préservant les priorités critiques si l'écart est substantiel
 */
export function prioritizeByGap(goals: AdaptiveGoal[]): AdaptiveGoal[] {
  const criticalGoals = goals.filter(g => g.priority === 'critical');
  const nonCriticalGoals = goals.filter(g => g.priority !== 'critical');
  
  // Si un goal critique a un gap > 0.5, on le garde critique
  const substantialCritical = criticalGoals.filter(g => (g.goal - g.current) > 0.5);
  const minorCritical = criticalGoals.filter(g => (g.goal - g.current) <= 0.5);
  
  // Re-prioriser les non-critiques + mineurs par gap
  const toReprioritize = [...nonCriticalGoals, ...minorCritical];
  toReprioritize.sort((a, b) => (b.goal - b.current) - (a.goal - a.current));
  
  // Assigner des nouvelles priorités
  toReprioritize.forEach((goal, idx) => {
    if (idx === 0) goal.priority = 'high';
    else if (idx === 1) goal.priority = 'medium';
    else goal.priority = 'low';
  });
  
  return [...substantialCritical, ...toReprioritize];
}

/**
 * Génère les instructions spécifiques par facteur, priorité et zone
 */
function getActionInstructions(goal: AdaptiveGoal): string {
  const { factor, current, goal: targetGoal, priority, zone } = goal;
  const gap = targetGoal - current;
  
  // Sécuriser l'accès à zone.toLowerCase()
  const zoneLower = (typeof zone === 'string' ? zone.toLowerCase() : 'red') as keyof typeof ZONE_COLORS;
  const zoneInfo = getZoneInfo(zoneLower);
  
  // Vérifier que zoneInfo est valide avant de l'utiliser
  if (!zoneInfo) {
    console.error('[getActionInstructions] Invalid zoneInfo for goal:', goal);
    return `Objectif : ${targetGoal.toFixed(2)}/10 (+${gap.toFixed(2)})`;
  }

  if (priority === 'critical') {
    const actionMap: Record<string, string> = {
      red: '🔥 TRANSFORMATION RADICALE',
      orange: '⚡ AMÉLIORATION FORTE',
      yellow: '🎯 CORRECTION CIBLÉE',
      green: '🔧 AJUSTEMENT SUBTIL',
      blue: '✨ MAINTIEN PERFECTION'
    };
    const action = actionMap[zone.toLowerCase()] || '⚠️ PRIORITÉ ABSOLUE';
    
    switch (factor) {
      case 'theme':
        return `${action} : Stabiliser le thème. Gap : ${gap.toFixed(2)}. ${zoneInfo.strategy}.`;
      case 'technical':
        return `${action} : Corriger la technique. Gap : ${gap.toFixed(2)}. Focus netteté/exposition.`;
      case 'aesthetic':
        return `${action} : Restaurer l'esthétique. Gap : ${gap.toFixed(2)}. Harmoniser couleurs.`;
      case 'preservation':
        return `${action} : Préserver l'identité. Gap : ${gap.toFixed(2)}. Réduire intensité.`;
    }
  }

  if (priority === 'high') {
    switch (factor) {
      case 'theme':
        return `⚡ Relancer le thème : +${gap.toFixed(2)} via ajustements clés.`;
      case 'technical':
        return `⚡ Améliorer la technique : +${gap.toFixed(2)} via netteté/contraste.`;
      case 'aesthetic':
        return `⚡ Booster l'esthétique : +${gap.toFixed(2)} via harmonisation.`;
      case 'preservation':
        return `⚡ Consolider la préservation : +${gap.toFixed(2)} en gardant traits essentiels.`;
    }
  }

  // Medium/Low : instructions douces
  return `Objectif : ${targetGoal.toFixed(2)}/10 (+${gap.toFixed(2)})`;
}

/**
 * Génère le prompt dynamique complet pour NanoBanana
 * Avec contexte de zone + stratégie + goals priorisés
 */
export function generateDynamicPrompt(
  goals: AdaptiveGoal[],
  language: string = 'fr',
  shouldReducePreservation: boolean = false,
  preservationReducedOnce: boolean = false,
  isBreakthroughMode: boolean = false // 🚀 Nouveau paramètre
): string {
  // Filtrer les goals avec des scores invalides
  const validGoals = goals.filter(g => 
    typeof g.current === 'number' && 
    !isNaN(g.current) && 
    g.current !== null && 
    g.current !== undefined
  );

  if (validGoals.length === 0) {
    console.error('[generateDynamicPrompt] No valid goals provided');
    return language === 'fr' 
      ? '\n\n🎯 Objectif : Amélioration générale de l\'image.\n'
      : '\n\n🎯 Goal: General image improvement.\n';
  }

  const sortedGoals = validGoals.sort(
    (a, b) => PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority]
  );

  const criticalGoals = sortedGoals.filter(g => g.priority === 'critical');
  const highGoals = sortedGoals.filter(g => g.priority === 'high');
  
  // Calcul du score moyen actuel
  const avgScore = validGoals.reduce((sum, g) => sum + g.current, 0) / validGoals.length;
  const avgZone = detectZone(avgScore);
  const avgZoneInfo = getZoneInfo(avgZone);
  
  // Vérifier que avgZoneInfo est valide
  if (!avgZoneInfo || !avgZoneInfo.strategy) {
    console.error('[generateDynamicPrompt] Invalid avgZoneInfo');
    return language === 'fr' 
      ? '\n\n🎯 Amélioration en cours...\n'
      : '\n\n🎯 Improvement in progress...\n';
  }

  // Utiliser des fallbacks pour les propriétés
  const emoji = avgZoneInfo.emoji || '🔵';
  const name = avgZoneInfo.name || 'Zone inconnue';
  const strategy = avgZoneInfo.strategy || 'Amélioration générale';

  let prompt = language === 'fr' 
    ? `\n\n🎯 CONTEXTE DE CETTE ITÉRATION :\n\n`
    : `\n\n🎯 THIS ITERATION CONTEXT:\n\n`;
  
  prompt += language === 'fr'
    ? `${emoji} Zone actuelle : ${name.toUpperCase()} (Score moyen: ${avgScore.toFixed(2)}/10)\n`
    : `${emoji} Current zone: ${name.toUpperCase()} (Average score: ${avgScore.toFixed(2)}/10)\n`;
  
  prompt += language === 'fr'
    ? `📋 Stratégie : ${strategy}\n\n`
    : `📋 Strategy: ${strategy}\n\n`;

  // ========== DÉTECTION DES MODES DEPUIS LES GOALS ==========
  const hasBreakthrough = goals.some(g => g.isBreakthroughMode === true);
  const breakthroughLevels = goals.filter(g => g.isBreakthroughMode).map(g => g.breakthroughLevel);
  const maxBreakthroughLevel = breakthroughLevels.includes('intense') ? 'intense' 
    : breakthroughLevels.includes('medium') ? 'medium' 
    : breakthroughLevels.includes('soft') ? 'soft' 
    : null;
  const hasRecoveryMode = goals.some(g => g.isRecoveryMode === true);
  const hasCombined = hasRecoveryMode && hasBreakthrough;

  // ========== PROMPTS MUTUELLEMENT EXCLUSIFS (CASCADE PRIORITAIRE) ==========
  
  // PRIORITÉ 1 : MODE COMBINÉ (Recovery + Breakthrough)
  if (hasCombined) {
    prompt += language === 'fr'
      ? `\n🔥🚀 ⚡ MODE URGENCE + PERCÉE ⚡ 🚀🔥\n\n` +
        `SITUATION CRITIQUE : Régression forte + Stagnation\n\n` +
        `🔥 RECOVERY : Overcompensation +1.5 minimum\n` +
        `🚀 PERCÉE : Créativité maximale, transformations audacieuses\n` +
        `⚡ PRIORITÉ : Impact visuel > Préservation stricte\n` +
        `🎯 OBJECTIF : Rupture totale avec les itérations précédentes\n\n`
      : `\n🔥🚀 ⚡ EMERGENCY + BREAKTHROUGH MODE ⚡ 🚀🔥\n\n` +
        `CRITICAL SITUATION: Strong regression + Stagnation\n\n` +
        `🔥 RECOVERY: Overcompensation +1.5 minimum\n` +
        `🚀 BREAKTHROUGH: Maximum creativity, bold transformations\n` +
        `⚡ PRIORITY: Visual impact > Strict preservation\n` +
        `🎯 OBJECTIVE: Total break from previous iterations\n\n`;
  }
  // PRIORITÉ 2 : MODE PERCÉE SEUL (par niveau)
  else if (hasBreakthrough && maxBreakthroughLevel) {
    const levelEmojis = { soft: '🟢', medium: '🟡', intense: '🔴' };
    const levelNames = { soft: 'DOUCE', medium: 'MODÉRÉE', intense: 'INTENSE' };
    const levelNamesEN = { soft: 'SOFT', medium: 'MODERATE', intense: 'INTENSE' };
    
    const emoji = levelEmojis[maxBreakthroughLevel];
    const levelName = language === 'fr' ? levelNames[maxBreakthroughLevel] : levelNamesEN[maxBreakthroughLevel];
    
    prompt += language === 'fr'
      ? `\n${emoji} ⚡ MODE PERCÉE ${levelName} ⚡ ${emoji}\n\n` +
        `STAGNATION DÉTECTÉE - Ajustements créatifs requis\n\n`
      : `\n${emoji} ⚡ ${levelName} BREAKTHROUGH MODE ⚡ ${emoji}\n\n` +
        `STAGNATION DETECTED - Creative adjustments required\n\n`;
    
    if (maxBreakthroughLevel === 'intense') {
      prompt += language === 'fr'
        ? `🔴 PERCÉE INTENSE :\n` +
          `• Transformations audacieuses (pas de micro-ajustements)\n` +
          `• Expérimente couleurs, lumière, composition\n` +
          `• Privilégie l'impact visuel FORT\n` +
          `• Vise une rupture visible avec l'itération précédente\n\n`
        : `🔴 INTENSE BREAKTHROUGH:\n` +
          `• Bold transformations (no micro-adjustments)\n` +
          `• Experiment with colors, light, composition\n` +
          `• Prioritize STRONG visual impact\n` +
          `• Aim for visible break from previous iteration\n\n`;
    } else if (maxBreakthroughLevel === 'medium') {
      prompt += language === 'fr'
        ? `🟡 PERCÉE MODÉRÉE :\n` +
          `• Ajustements créatifs significatifs\n` +
          `• Explore nouvelles approches visuelles\n` +
          `• Équilibre entre créativité et préservation\n` +
          `• Vise des changements notables mais maîtrisés\n\n`
        : `🟡 MODERATE BREAKTHROUGH:\n` +
          `• Significant creative adjustments\n` +
          `• Explore new visual approaches\n` +
          `• Balance between creativity and preservation\n` +
          `• Aim for noticeable but controlled changes\n\n`;
    } else { // soft
      prompt += language === 'fr'
        ? `🟢 PERCÉE DOUCE :\n` +
          `• Ajustements créatifs subtils mais efficaces\n` +
          `• Raffine les détails existants\n` +
          `• Maintient l'équilibre préservation/amélioration\n` +
          `• Vise une progression douce mais visible\n\n`
        : `🟢 SOFT BREAKTHROUGH:\n` +
          `• Subtle but effective creative adjustments\n` +
          `• Refine existing details\n` +
          `• Maintain preservation/improvement balance\n` +
          `• Aim for gentle but visible progression\n\n`;
    }
  }
  // PRIORITÉ 3 : MODE RECOVERY SEUL
  else if (hasRecoveryMode) {
    prompt += language === 'fr'
      ? `\n🔥 ⚡ MODE RECOVERY ⚡ 🔥\n\n` +
        `RÉGRESSION FORTE DÉTECTÉE\n\n` +
        `🔥 OVERCOMPENSATION : Viser score SUPÉRIEUR au meilleur précédent\n` +
        `⚡ AJUSTEMENTS SPECTACULAIRES : +40-60% sur tous critères\n` +
        `🚀 LIBERTÉ CRÉATIVE : Multiplier l'intensité par 1.5x\n` +
        `🎯 PRIORITÉ : Récupération immédiate des scores\n\n`
      : `\n🔥 ⚡ RECOVERY MODE ⚡ 🔥\n\n` +
        `STRONG REGRESSION DETECTED\n\n` +
        `🔥 OVERCOMPENSATION: Aim HIGHER than previous best\n` +
        `⚡ SPECTACULAR ADJUSTMENTS: +40-60% on all criteria\n` +
        `🚀 CREATIVE FREEDOM: Multiply intensity by 1.5x\n` +
        `🎯 PRIORITY: Immediate score recovery\n\n`;
  }

  // ========== SOLUTION 3 : Réduction Stratégique Préservation (si applicable) ==========
  if (shouldReducePreservation && !hasCombined && !hasRecoveryMode && !hasBreakthrough) {
    prompt += language === 'fr'
      ? `\n🎯 AJUSTEMENT STRATÉGIQUE : Préservation très haute (>9.0) mais critères faibles.\n` +
        `   → Réduire Préservation à 8.8/10 pour libérer Theme/Technical/Aesthetic.\n` +
        `   → Conserver l'identité, mais permettre ajustements audacieux.\n\n`
      : `\n🎯 STRATEGIC ADJUSTMENT: Preservation very high (>9.0) but criteria low.\n` +
        `   → Reduce Preservation to 8.8/10 to free Theme/Technical/Aesthetic.\n` +
        `   → Keep identity, but allow bolder adjustments.\n\n`;
  }

  // ========== MODE NORMAL : Objectifs adaptatifs standard (si aucun mode spécial) ==========
  // Note: Critical and high goals are shown regardless of mode

  if (criticalGoals.length > 0) {
    prompt += language === 'fr' ? '\n🚨 OBJECTIFS CRITIQUES :\n' : '\n🚨 CRITICAL OBJECTIVES:\n';
    criticalGoals.forEach(g => {
      prompt += `- ${g.label}: ${g.current.toFixed(2)} → ${g.goal.toFixed(2)} (${g.zone}, confiance: ${(g.confidence * 100).toFixed(0)}%)\n`;
      prompt += `  ${getActionInstructions(g)}\n`;
    });
  }

  if (highGoals.length > 0) {
    prompt += language === 'fr' ? '\n⚡ HAUTE PRIORITÉ :\n' : '\n⚡ HIGH PRIORITY:\n';
    highGoals.forEach(g => {
      prompt += `- ${g.label}: ${g.current.toFixed(2)} → ${g.goal.toFixed(2)} (${g.zone})\n`;
      prompt += `  ${getActionInstructions(g)}\n`;
    });
  }

  if (criticalGoals.length === 0 && highGoals.length === 0) {
    prompt += language === 'fr' 
      ? `✅ Tous les facteurs sont stables dans la zone ${avgZoneInfo.name}. ${avgZoneInfo.strategy}.\n`
      : `✅ All factors are stable in ${avgZoneInfo.name} zone. ${avgZoneInfo.strategy}.\n`;
  }

  return prompt;
}
