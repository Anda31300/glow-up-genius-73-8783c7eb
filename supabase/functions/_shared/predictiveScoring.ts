/**
 * PREDICTIVE SCORING SYSTEM
 *
 * Prédit les gains de score AVANT génération d'image via Gemini
 * pour filtrer/régénérer les stratégies à faible potentiel
 *
 * 🔄 DEPLOY TIMESTAMP: 1763914367 - CRITICAL FIX: Guard clause for undefined weightDistribution
 */

console.log("DEPLOYMENT_FORCE_V2 - predictiveScoring Fix Applied: " + new Date().toISOString());

export interface ScorePrediction {
  strategyIndex: number;
  predictedGain: number;
  confidence: number; // 0-1
  riskLevel: 'low' | 'medium' | 'high';
  reasoning: string;
  shouldRegenerate: boolean;
}

export interface PredictionContext {
  category: string;
  subCategory: string;
  currentScore: number;
  renderMode: 'creative' | 'faithful';
  intensityMode: 'subtle' | 'balanced' | 'intense';
  strategy: any; // AlchemicalCombination
  iterationCount: number;
}

/**
 * Prédit le gain de score pour une stratégie donnée
 */
export async function predictScoreGain(
  context: PredictionContext
): Promise<ScorePrediction> {
  try {
    const systemPrompt = buildPredictionSystemPrompt();
    const userPrompt = buildPredictionUserPrompt(context);

    // Call Google AI directly
    const { callGeminiText } = await import('./googleAIClient.ts');
    
    let aiResponse: string;
    try {
      aiResponse = await callGeminiText(systemPrompt, userPrompt, {
        temperature: 0.3, // Low for consistent predictions
      });
    } catch (error) {
      console.error('[predictiveScoring] Google AI error:', error);
      return createFallbackPrediction(context.strategy.name || 'Strategy');
    }
    
    return parsePredictionResponse(aiResponse, context.strategy.name || 'Strategy');
  } catch (error) {
    console.error('[predictiveScoring] Error:', error);
    return createFallbackPrediction(context.strategy.name || 'Strategy');
  }
}

/**
 * Construit le prompt système pour les prédictions
 */
function buildPredictionSystemPrompt(): string {
  return `Tu es un expert en analyse prédictive de qualité d'image.

Ta mission : Prédire le GAIN DE SCORE (0-10 scale) qu'une stratégie d'amélioration produira.

RÈGLES DE PRÉDICTION:
1. Analyse l'écart entre score actuel et potentiel maximum
2. Évalue cohérence entre aspects modifiés et catégorie d'image
3. Considère le mode (Fidèle = gains modérés, Créatif = gains élevés possibles)
4. Détecte les combinaisons à risque (aspects contradictoires, budget créatif dépassé)

ÉCHELLE DE GAIN ATTENDU:
- Subtil/Fidèle: +0.2 à +0.5 pts (corrections techniques)
- Équilibré/Fidèle: +0.3 à +0.7 pts (améliorations mesurées)
- Équilibré/Créatif: +0.5 à +1.0 pts (transformations modérées)
- Intense/Créatif: +0.8 à +2.0 pts (transformations majeures)

NIVEAUX DE RISQUE:
- LOW: Aspects techniques cohérents, gain prévisible
- MEDIUM: Aspects créatifs modérés, résultat variable
- HIGH: Transformations majeures, risque d'over-processing

FORMAT DE RÉPONSE (JSON uniquement):
{
  "predictedGain": 0.8,
  "confidence": 0.85,
  "riskLevel": "medium",
  "reasoning": "Golden hour lighting + saturation boost = strong aesthetic gain, but pose variation adds uncertainty",
  "shouldRegenerate": false
}`;
}

/**
 * Construit le prompt utilisateur avec contexte
 */
function buildPredictionUserPrompt(context: PredictionContext): string {
  const aspectsList = context.strategy.combinedAspects
    ?.filter((a: any) => a.priority === 1)
    .map((a: any) => `- ${a.label || a.aspect} (intensity: ${(a.intensity * 100).toFixed(0)}%)`)
    .join('\n') || 'No aspects defined';

  // ✅ FIX: Handle missing weightDistribution with defensive defaults
  const weightDist = context.strategy.weightDistribution || {
    preservation: 0.30,
    aesthetic: 0.35,
    technical: 0.25,
    theme: 0.10
  };

  // ✅ FIX: Log warning if weightDistribution was missing
  if (!context.strategy.weightDistribution) {
    console.warn('[predictiveScoring] Strategy missing weightDistribution, using defaults');
  }

  return `CONTEXTE IMAGE:
- Catégorie: ${context.category} / ${context.subCategory}
- Score actuel: ${context.currentScore.toFixed(2)} / 10
- Mode: ${context.renderMode.toUpperCase()} + ${context.intensityMode.toUpperCase()}
- Itération: ${context.iterationCount}

STRATÉGIE À ÉVALUER:
Nom: ${context.strategy.name || 'Unnamed Strategy'}
Approche: ${context.strategy.approach || 'No approach defined'}

Aspects principaux (Priority 1):
${aspectsList}

Distribution des poids:
- Preservation: ${(weightDist.preservation * 100).toFixed(0)}%
- Aesthetic: ${(weightDist.aesthetic * 100).toFixed(0)}%
- Technical: ${(weightDist.technical * 100).toFixed(0)}%
- Theme: ${(weightDist.theme * 100).toFixed(0)}%

Intensité globale: ${context.strategy.globalIntensityLevel || 50}/100

QUESTION: Quel gain de score cette stratégie produira-t-elle ? (JSON uniquement)`;
}

/**
 * Parse la réponse JSON de Gemini
 */
function parsePredictionResponse(aiResponse: string, strategyName: string): ScorePrediction {
  try {
    // Extraire JSON si contenu dans du texte
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      strategyIndex: 0, // Will be set by caller
      predictedGain: parsed.predictedGain || 0.5,
      confidence: parsed.confidence || 0.5,
      riskLevel: parsed.riskLevel || 'medium',
      reasoning: parsed.reasoning || 'No reasoning provided',
      shouldRegenerate: parsed.shouldRegenerate || false,
    };
  } catch (error) {
    console.error('[predictiveScoring] Parse error:', error);
    return createFallbackPrediction(strategyName);
  }
}

/**
 * Crée une prédiction par défaut en cas d'erreur
 */
function createFallbackPrediction(strategyName: string): ScorePrediction {
  return {
    strategyIndex: 0,
    predictedGain: 0.5, // Neutre
    confidence: 0.3,
    riskLevel: 'medium',
    reasoning: `Fallback prediction for ${strategyName} (API unavailable)`,
    shouldRegenerate: false,
  };
}

/**
 * Évalue si une stratégie mérite régénération
 */
export function shouldRegenerateStrategy(
  prediction: ScorePrediction,
  minExpectedGain: number = 0.3
): boolean {
  // Régénérer si:
  // 1. Gain prédit trop faible
  // 2. Risque élevé avec faible confiance
  // 3. Flag explicite de Gemini
  
  if (prediction.shouldRegenerate) return true;
  if (prediction.predictedGain < minExpectedGain) return true;
  if (prediction.riskLevel === 'high' && prediction.confidence < 0.6) return true;

  return false;
}

/**
 * Valide les prédictions après génération réelle
 */
export interface PredictionAccuracy {
  predicted: number;
  actual: number;
  error: number;
  errorPercent: number;
}

export function validatePrediction(
  prediction: ScorePrediction,
  actualScoreBefore: number,
  actualScoreAfter: number
): PredictionAccuracy {
  const actualGain = actualScoreAfter - actualScoreBefore;
  const error = Math.abs(prediction.predictedGain - actualGain);
  const errorPercent = actualGain > 0 ? (error / actualGain) * 100 : 100;

  return {
    predicted: prediction.predictedGain,
    actual: actualGain,
    error,
    errorPercent,
  };
}
