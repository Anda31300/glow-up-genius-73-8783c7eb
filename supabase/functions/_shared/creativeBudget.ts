/**
 * CREATIVE BUDGET SYSTEM
 * 
 * Quantifie les permissions de modification de Gemini via un système de points
 * pour garantir cohérence et contrôle des transformations créatives
 */

export type RenderMode = 'creative' | 'faithful';
export type IntensityMode = 'subtle' | 'balanced' | 'intense';

export interface CreativeBudget {
  totalPoints: number;
  usedPoints: number;
  remainingPoints: number;
  allowedActions: string[];
  actionCosts: Record<string, number>;
  rules: string[];
}

export interface BudgetAction {
  name: string;
  cost: number;
  description: string;
  minIntensity: IntensityMode;
  creativeModeOnly: boolean;
}

/**
 * Définition des coûts par action créative
 */
const BUDGET_ACTIONS: BudgetAction[] = [
  // 🌿 Actions techniques (Faithful + Creative)
  { name: 'exposure_correction', cost: 5, description: 'Correction exposition ±15%', minIntensity: 'subtle', creativeModeOnly: false },
  { name: 'white_balance', cost: 5, description: 'Balance des blancs', minIntensity: 'subtle', creativeModeOnly: false },
  { name: 'sharpness_enhance', cost: 8, description: 'Amélioration netteté +20%', minIntensity: 'subtle', creativeModeOnly: false },
  { name: 'noise_reduction', cost: 10, description: 'Réduction bruit', minIntensity: 'subtle', creativeModeOnly: false },
  { name: 'contrast_adjust', cost: 8, description: 'Ajustement contraste ±20%', minIntensity: 'subtle', creativeModeOnly: false },
  
  // 🎨 Actions créatives modérées
  { name: 'color_saturation_moderate', cost: 15, description: 'Saturation +25-30%', minIntensity: 'balanced', creativeModeOnly: true },
  { name: 'micro_facial_angle', cost: 20, description: 'Micro-ajustement angle facial ≤5°', minIntensity: 'balanced', creativeModeOnly: true },
  { name: 'remove_minor_object', cost: 25, description: 'Retrait 1 objet mineur', minIntensity: 'balanced', creativeModeOnly: true },
  
  // 🔥 Actions créatives intenses
  { name: 'color_saturation_high', cost: 30, description: 'Saturation +40-50%', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'pose_variation', cost: 40, description: 'Variation pose subtile ≤15°', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'time_of_day_change', cost: 60, description: 'Changement heure du jour', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'remove_multiple_objects', cost: 50, description: 'Retrait 2-3 objets distrayants', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'add_accessory', cost: 55, description: 'Ajout 1-2 accessoires contextuels', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'atmospheric_transform', cost: 70, description: 'Transformation atmosphérique (météo, lens flare)', minIntensity: 'intense', creativeModeOnly: true },
  { name: 'texture_replacement', cost: 80, description: 'Remplacement texture/vêtement (gain ≥+1.5pts requis)', minIntensity: 'intense', creativeModeOnly: true },
];

/**
 * Calcule le budget créatif disponible selon le mode
 */
export function calculateCreativeBudget(
  renderMode: RenderMode,
  intensityMode: IntensityMode
): CreativeBudget {
  // Budget total selon le mode
  const baseBudgets: Record<IntensityMode, number> = {
    subtle: 30,
    balanced: 65,
    intense: 120
  };

  const totalPoints = baseBudgets[intensityMode];

  // Filtrer les actions autorisées
  const allowedActions = BUDGET_ACTIONS.filter(action => {
    // Mode Faithful : Seulement actions techniques
    if (renderMode === 'faithful' && action.creativeModeOnly) {
      return false;
    }

    // Vérifier intensité minimale requise
    const intensityOrder = ['subtle', 'balanced', 'intense'];
    const currentLevel = intensityOrder.indexOf(intensityMode);
    const requiredLevel = intensityOrder.indexOf(action.minIntensity);
    
    return currentLevel >= requiredLevel;
  });

  // Calculer les coûts d'actions
  const actionCosts: Record<string, number> = {};
  allowedActions.forEach(action => {
    actionCosts[action.name] = action.cost;
  });

  // Générer les règles
  const rules = generateBudgetRules(renderMode, intensityMode, totalPoints, allowedActions);

  return {
    totalPoints,
    usedPoints: 0,
    remainingPoints: totalPoints,
    allowedActions: allowedActions.map(a => a.name),
    actionCosts,
    rules
  };
}

/**
 * Génère les règles textuelles pour le prompt Gemini
 */
function generateBudgetRules(
  renderMode: RenderMode,
  intensityMode: IntensityMode,
  totalPoints: number,
  allowedActions: BudgetAction[]
): string[] {
  const rules: string[] = [
    `💰 BUDGET CRÉATIF: ${totalPoints} points disponibles`,
    `📊 MODE: ${renderMode.toUpperCase()} + ${intensityMode.toUpperCase()}`,
    '',
    '🎯 COÛT DES ACTIONS AUTORISÉES:'
  ];

  // Grouper par catégorie
  const technical = allowedActions.filter(a => !a.creativeModeOnly);
  const creative = allowedActions.filter(a => a.creativeModeOnly);

  if (technical.length > 0) {
    rules.push('  🌿 TECHNIQUES (Fidèle + Créatif):');
    technical.forEach(action => {
      rules.push(`     - ${action.description}: ${action.cost} pts`);
    });
  }

  if (creative.length > 0) {
    rules.push('  🎨 CRÉATIVES (Créatif uniquement):');
    creative.forEach(action => {
      rules.push(`     - ${action.description}: ${action.cost} pts`);
    });
  }

  rules.push('');
  rules.push('⚠️ RÈGLES BUDGÉTAIRES:');
  rules.push('  1. Toujours rester sous le budget total');
  rules.push('  2. Prioriser actions avec meilleur ratio impact/coût');
  rules.push('  3. Actions coûteuses (≥50pts) UNIQUEMENT si gain score ≥+0.8pts');
  rules.push('  4. Optimiser combinaisons pour maximiser résultat visuel');

  return rules;
}

/**
 * Formate le budget pour l'inclure dans le prompt Gemini
 */
export function formatBudgetForPrompt(budget: CreativeBudget): string {
  return `
${budget.rules.join('\n')}

💡 EXEMPLE D'UTILISATION OPTIMALE (Mode ${budget.totalPoints}pts):
${budget.totalPoints === 30 ? `
  - Exposure correction (5pts) + Sharpness enhance (8pts) + Contrast adjust (8pts)
  → Total: 21pts / 30pts utilisés
  → Focus: Qualité technique pure
` : budget.totalPoints === 65 ? `
  - White balance (5pts) + Sharpness (8pts) + Color saturation moderate (15pts) 
    + Micro facial angle (20pts) + Remove minor object (25pts)
  → Total: 73pts DÉPASSÉ! ❌
  → Optimisation: Retirer "Remove object" → 48pts ✅
` : `
  - Exposure (5pts) + Sharpness (8pts) + Color saturation high (30pts)
    + Pose variation (40pts) + Time of day change (60pts)
  → Total: 143pts DÉPASSÉ! ❌
  → Optimisation: Retirer "Pose variation" → 103pts ✅
  → Résultat: Transformation atmosphérique dramatique + corrections techniques
`}

🚨 TOUJOURS vérifier total ≤ ${budget.totalPoints} points avant génération!
`.trim();
}
