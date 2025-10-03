// ============================================
// SYSTÈME ADAPTATIF INTELLIGENT DE PROMPTS
// ============================================

export interface ScoreHistory {
  iteration: number;
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
  final: number;
}

export interface AdaptiveGoal {
  factor: 'theme' | 'technical' | 'aesthetic' | 'preservation';
  label: string;
  current: number;
  goal: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  rationale: string;
  color: string; // Pour l'affichage UI
}

const ULTIMATE_CEILING = 8.5;
const PRIORITY_WEIGHTS = { critical: 4, high: 3, medium: 2, low: 1 };

/**
 * Calcule un goal adaptatif intelligent pour un facteur donné
 */
export function calculateAdaptiveGoal(
  history: ScoreHistory[],
  factor: 'theme' | 'technical' | 'aesthetic' | 'preservation',
  labels: { theme: string; technical: string; aesthetic: string; preservation: string }
): AdaptiveGoal {
  const scores = history.map(h => h[factor]);
  const current = scores[scores.length - 1];
  const label = labels[factor];

  // Couleur par facteur (pour UI)
  const colorMap = {
    theme: 'indigo',
    technical: 'blue',
    aesthetic: 'purple',
    preservation: 'green'
  };
  const color = colorMap[factor];

  // ========== CAS 1 : Plafond atteint ==========
  if (current >= ULTIMATE_CEILING) {
    return {
      factor,
      label,
      current,
      goal: ULTIMATE_CEILING,
      priority: 'low',
      rationale: `Plafond atteint (${ULTIMATE_CEILING}/10)`,
      color
    };
  }

  // ========== CAS 2 : 1ère itération (baseline) ==========
  if (history.length < 2) {
    return {
      factor,
      label,
      current,
      goal: Math.min(current + 0.4, ULTIMATE_CEILING),
      priority: 'medium',
      rationale: 'Première itération (goal baseline)',
      color
    };
  }

  // ========== ANALYSE HISTORIQUE (2+ itérations) ==========
  const deltas: number[] = [];
  for (let i = 1; i < scores.length; i++) {
    deltas.push(scores[i] - scores[i - 1]);
  }

  const lastDelta = deltas[deltas.length - 1];
  const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const isAccelerating = deltas.length >= 2 && deltas[deltas.length - 1] > deltas[deltas.length - 2];

  // ========== CAS 3 : Accélération détectée 🚀 ==========
  if (isAccelerating && lastDelta > 0) {
    const ambitiousGoal = current + (lastDelta * 1.5);
    return {
      factor,
      label,
      current,
      goal: Math.min(ambitiousGoal, ULTIMATE_CEILING),
      priority: 'high',
      rationale: `Accélération (+${lastDelta.toFixed(1)} → +${(lastDelta * 1.5).toFixed(1)})`,
      color
    };
  }

  // ========== CAS 4 : Progression stable 📈 ==========
  if (avgDelta > 0.2 && lastDelta > 0) {
    return {
      factor,
      label,
      current,
      goal: Math.min(current + (lastDelta * 1.2), ULTIMATE_CEILING),
      priority: 'medium',
      rationale: 'Progression stable, on consolide',
      color
    };
  }

  // ========== CAS 5 : Stagnation ⚠️ ==========
  if (Math.abs(lastDelta) < 0.3) {
    return {
      factor,
      label,
      current,
      goal: Math.min(current + 0.4, ULTIMATE_CEILING),
      priority: 'high',
      rationale: 'Stagnation détectée, relance',
      color
    };
  }

  // ========== CAS 6 : Régression légère 🚨 ==========
  if (lastDelta < 0 && lastDelta >= -0.5) {
    const recoveryTarget = scores[scores.length - 2] + (Math.abs(lastDelta) * 0.5);
    return {
      factor,
      label,
      current,
      goal: Math.min(recoveryTarget, ULTIMATE_CEILING),
      priority: 'critical',
      rationale: `Récupération après ${lastDelta.toFixed(1)}`,
      color
    };
  }

  // ========== CAS 7 : Régression forte 🔥 ==========
  if (lastDelta < -0.5) {
    return {
      factor,
      label,
      current,
      goal: Math.min(scores[scores.length - 2], ULTIMATE_CEILING),
      priority: 'critical',
      rationale: `Récupération urgente (${lastDelta.toFixed(1)})`,
      color
    };
  }

  // ========== FALLBACK ==========
  return {
    factor,
    label,
    current,
    goal: Math.min(current + 0.3, ULTIMATE_CEILING),
    priority: 'medium',
    rationale: 'Objectif par défaut',
    color
  };
}

/**
 * Génère les instructions spécifiques par facteur et priorité
 */
function getActionInstructions(goal: AdaptiveGoal): string {
  const { factor, current, goal: targetGoal, priority } = goal;
  const gap = targetGoal - current;

  if (priority === 'critical') {
    switch (factor) {
      case 'theme':
        return `⚠️ PRIORITÉ ABSOLUE : Stabiliser le thème. Gap actuel : ${gap.toFixed(1)} points. Revenir aux fondamentaux de la catégorie.`;
      case 'technical':
        return `⚠️ PRIORITÉ ABSOLUE : Corriger les défauts techniques. Gap : ${gap.toFixed(1)}. Focus sur netteté et exposition.`;
      case 'aesthetic':
        return `⚠️ PRIORITÉ ABSOLUE : Restaurer l'esthétique. Gap : ${gap.toFixed(1)}. Simplifier les modifications.`;
      case 'preservation':
        return `⚠️ PRIORITÉ ABSOLUE : Préserver l'identité. Gap : ${gap.toFixed(1)}. Réduire l'intensité des changements.`;
    }
  }

  if (priority === 'high') {
    switch (factor) {
      case 'theme':
        return `⚡ Relancer le thème : viser +${gap.toFixed(1)} points via des ajustements ciblés sur les éléments clés.`;
      case 'technical':
        return `⚡ Améliorer la technique : viser +${gap.toFixed(1)} points via optimisation de la netteté et du contraste.`;
      case 'aesthetic':
        return `⚡ Booster l'esthétique : viser +${gap.toFixed(1)} points via harmonisation des couleurs.`;
      case 'preservation':
        return `⚡ Consolider la préservation : viser +${gap.toFixed(1)} points en gardant les traits essentiels.`;
    }
  }

  // Medium/Low : instructions douces
  return `Objectif : atteindre ${targetGoal.toFixed(1)}/10 (+${gap.toFixed(1)})`;
}

/**
 * Génère le prompt dynamique complet pour NanoBanana
 */
export function generateDynamicPrompt(
  goals: AdaptiveGoal[],
  language: string = 'fr'
): string {
  const sortedGoals = goals.sort(
    (a, b) => PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority]
  );

  const criticalGoals = sortedGoals.filter(g => g.priority === 'critical');
  const highGoals = sortedGoals.filter(g => g.priority === 'high');

  let prompt = language === 'fr' 
    ? '\n\n🎯 FOCUS DE CETTE ITÉRATION :\n\n'
    : '\n\n🎯 THIS ITERATION FOCUS:\n\n';

  if (criticalGoals.length > 0) {
    prompt += language === 'fr' ? '🚨 CRITIQUES :\n' : '🚨 CRITICAL:\n';
    criticalGoals.forEach(g => {
      prompt += `- ${g.label}: ${g.current.toFixed(1)} → ${g.goal.toFixed(1)} (${g.rationale})\n`;
      prompt += `  ${getActionInstructions(g)}\n`;
    });
  }

  if (highGoals.length > 0) {
    prompt += language === 'fr' ? '\n⚡ HAUTE PRIORITÉ :\n' : '\n⚡ HIGH PRIORITY:\n';
    highGoals.forEach(g => {
      prompt += `- ${g.label}: ${g.current.toFixed(1)} → ${g.goal.toFixed(1)} (${g.rationale})\n`;
      prompt += `  ${getActionInstructions(g)}\n`;
    });
  }

  if (criticalGoals.length === 0 && highGoals.length === 0) {
    prompt += language === 'fr' 
      ? '✅ Tous les facteurs sont stables. Maintenir la qualité.\n'
      : '✅ All factors are stable. Maintain quality.\n';
  }

  return prompt;
}
