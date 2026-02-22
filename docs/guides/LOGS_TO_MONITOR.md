# 🔍 LOGS À SURVEILLER - PLANS B, D, E, F

**Fichier** : Logs Supabase Edge Functions (enhance-image)
**Date** : 2 Décembre 2025

---

## 📊 PLAN E - METRICS REPORTING (Principal)

### Logs finaux de pipeline
Cherchez ces logs à la fin de chaque génération :

```
============================================================
🎯 PIPELINE COMPLETE - 4 variants generated
============================================================
📊 Summary:
  - Iteration: 0 (initial)
  - Mode: balanced
  - Variants: 4
  - Recipes used: Éclat Naturel Renforcé, Luminosité Dorée, ...
  - With structured parameters: 4/4
============================================================
📈 METRICS (Plan E):
  - Fallback rate: 0/4 (0.0%)
  - Avg scoring time: 1847ms (Gemini Flash)
  - Total scoring time: 7388ms
  - Avg score improvement: +0.82
  - Improved variants: 4/4
============================================================

[METRICS] Scoring details: {
  "historyId": "...",
  "category": "photo",
  "subCategory": "portrait",
  "enhancementMode": "balanced",
  "variantCount": 4,
  "fallbackCount": 0,
  "fallbackRate": 0.0,
  "avgScoringTime": 1847,
  "totalScoringTime": 7388,
  "avgScoreDelta": 0.82,
  "scoringBreakdown": [
    {
      "variantIndex": 0,
      "scoringTime": 1847,
      "model": "gemini-flash",
      "score": 8.5,
      "isEstimated": false,
      "strategy": "Éclat Naturel Renforcé",
      "timestamp": "2025-12-02T..."
    },
    ...
  ],
  "predictionAccuracy": 0.34,
  "predictedVsActual": [
    {"predicted": 8.7, "actual": 8.5, "error": 0.2},
    ...
  ],
  "timestamp": "2025-12-02T..."
}
```

### ✅ Ce qui est BON
- `fallbackRate: 0.0%` ou `< 5%` → Gemini fonctionne bien
- `avgScoringTime: < 2500ms` → Performance excellente
- `avgScoreDelta: +0.5 à +1.2` → Améliorations visibles
- `Improved variants: 3/4 ou 4/4` → Stratégies efficaces

### ⚠️ Ce qui est SUSPECT
- `fallbackRate: > 10%` → Problème avec Gemini (quota, API key, format image)
- `avgScoringTime: > 5000ms` → Latence élevée (réseau ?)
- `avgScoreDelta: < 0.2` → Stratégies peu efficaces
- `Improved variants: 0/4 ou 1/4` → Problème majeur

---

## 🎲 PLAN B - INTELLIGENT FALLBACK

### Logs de fallback (uniquement si scoring échoue)

```
[Variant 2] ⚠️ Gemini scoring FAILED: Error: API timeout
[Variant 2] 🎲 INTELLIGENT FALLBACK: {
  "score": 7.8,
  "original": 7.2,
  "mode": "balanced",
  "strategyRisk": "background",
  "delta": "+0.6"
}
```

### ✅ Comportement attendu
- Score basé sur `mode` : subtle (+0.1-0.3), balanced (+0.3-0.7), intense (+0.5-1.2)
- Ajustement par `strategyRisk` : background/composition (0.75-0.8), lighting (1.0)
- Variation naturelle (pas toujours le même gain)

### ⚠️ Problème potentiel
- Si vous voyez TOUJOURS le même fallback score → Random pas assez variable
- Si fallback > 9.8 → Bug dans le clamp

---

## 📋 PLAN D - CONTEXT-AWARE SCORING

### Logs de contexte stratégie

```
[Variant 0] 📋 Strategy context for scoring: Renforcement subtil de l'éclairage naturel avec...
[Variant 0] ✅ REAL GEMINI SCORE: 8.5/10 (1847ms)
```

### ✅ Comportement attendu
- Context extrait de `improvementApproach` ou `description`
- Passé à Gemini pour scoring contextuel
- Score reflète l'intention de la stratégie

### ⚠️ Problème potentiel
- Si context toujours `undefined` → Stratégies manquent improvementApproach
- Si scores ne reflètent pas la stratégie → Context mal formulé

---

## 🔮 PLAN F - PREDICTIVE SCORING

### Logs de prédiction (si Plan C n'a pas fourni predicted_score)

```
[enhance-image] 🔮 Plan F: Strategies missing predicted_score, enabling predictive scoring...
[Strategy 0] 🔮 Predicted score: 8.5 (gain: +0.8, confidence: 0.82)
[Strategy 1] 🔮 Predicted score: 7.9 (gain: +0.2, confidence: 0.65)
[Strategy 2] ⚠️ Low potential detected (confidence: 0.15, gain: 0.03)
[Strategy 2] ⚠️ Reasoning: Strategy conflicts with current image composition

[METRICS] 🔮 Plan F - Prediction accuracy: ±0.34 pts average error
```

### ✅ Comportement attendu
- Si Plan C a fourni `predicted_score` → Skip Plan F (log "✅ All strategies have predicted_score from Plan C")
- Si manquant → Prédiction via `predictScoreGain()`
- Accuracy < 0.5 pts → Bonnes prédictions
- Warnings pour low-confidence strategies (mais génération continue)

### ⚠️ Problème potentiel
- Si accuracy > 1.0 pt → Prédictions très imprécises (recalibrage nécessaire)
- Si TOUTES les stratégies ont low confidence → Problème avec le prédicteur

---

## 🎯 LOGS DE SCORING INDIVIDUAL (CRITIQUE)

### Format attendu pour chaque variante

```
[Variant 0] 🎨 Using strategy: "Éclat Naturel Renforcé"
[Variant 0] ✅ Using coherentPrompt from Gemini (Plan C)
[Variant 0] 🎨 Coherent Prompt preview: Enhance the natural lighting subtly, focusing on...
[Variant 0] 🚀 Generating with Nano Banana using final prompt
[Variant 0] Uploaded to Storage: https://...
[Variant 0] 🎯 SCORING: Calling scoreImageWithGemini directly...
[Variant 0] 📋 Strategy context for scoring: Renforcement subtil de l'éclairage naturel...
[Variant 0] ✅ REAL GEMINI SCORE: 8.5/10 (1847ms)
[Variant 0] Score Breakdown: {
  theme: 8.5,
  technical: 9.0,
  aesthetic: 8.2,
  identity: 9.0
}
[Variant 0] 🔍 DIAGNOSTIC - Raw strategy from Gemini: {
  strategyName: "Éclat Naturel Renforcé",
  improvementApproach: "Renforcement subtil...",
  predicted_score: 8.7,
  confidence: 0.82,
  hasCoherentPrompt: true,
  hasParameters: true
}
[Variant 0] ✅ Final strategy data prepared: {
  name: "Éclat Naturel Renforcé",
  description: "Renforcement subtil...",
  predicted_score: 8.7,
  hasCoherentPrompt: true
}
[Variant 0] Final Score Display: 8.5 (✅ GEMINI AI)
```

### ✅ Checkpoints de succès
1. ✅ `Using coherentPrompt from Gemini` → Prompt pré-généré utilisé
2. ✅ `REAL GEMINI SCORE` → Scoring réussi (pas fallback)
3. ✅ `Score Breakdown` → Détails des 4 facteurs
4. ✅ `Raw strategy from Gemini` → Métadonnées complètes
5. ✅ `(✅ GEMINI AI)` → Score réel, pas estimé

### ⚠️ Warnings normaux
- `⚠️ No coherentPrompt, generating from parameters/focus` → Fallback prompt OK
- `⚠️ Using generic focus-based prompt` → Fallback ultime OK (mais rare)

### 🚨 ERREURS CRITIQUES
- `⚠️ Gemini scoring FAILED` + `(⚠️ FALLBACK)` → Problème scoring
- `⚠️ No precomputedStrategies received` → Plan C pas exécuté (fallback générique)
- `⚠️ This means Llama strategies were not sent from frontend` → Problème frontend

---

## 🔥 TROUBLESHOOTING RAPIDE

### Problème : Tous les scores sont identiques (ex: 7.5, 7.5, 7.5, 7.5)
**Cause** : Fallback utilisé pour toutes les variantes
**Solution** :
1. Vérifier `GOOGLE_API_KEY` dans Supabase
2. Vérifier quota Google AI
3. Chercher logs `⚠️ Gemini scoring FAILED`
4. Vérifier format image (base64 vs URL)

### Problème : fallbackRate > 20%
**Cause** : Gemini Flash instable ou quota dépassé
**Solution** :
1. Vérifier quota Google AI dashboard
2. Ajouter retry logic si timeout
3. Vérifier taille des images (trop grandes ?)

### Problème : avgScoreDelta toujours négatif
**Cause** : Stratégies dégradent l'image
**Solution** :
1. Vérifier qualité des stratégies (Plan C selection)
2. Analyser prediction_reasoning
3. Ajuster paramètres Nano Banana (mode, intensity)

### Problème : Prediction accuracy > 1.5 pts
**Cause** : Prédicteur mal calibré
**Solution** :
1. Collecter plus de données (predictedVsActual)
2. Analyser patterns d'erreur (overestimate vs underestimate)
3. Ajuster prompts de prédiction dans predictiveScoring.ts

---

## 📈 MÉTRIQUES IDÉALES (PRODUCTION)

```
fallbackRate: 0-5%        ✅ Excellent (Gemini stable)
avgScoringTime: 1500-2500ms  ✅ Excellent (Gemini Flash rapide)
avgScoreDelta: +0.5 à +1.2   ✅ Bon (amélioration visible)
Improved variants: 3/4 ou 4/4  ✅ Stratégies efficaces
predictionAccuracy: ±0.2-0.5 pts  ✅ Prédictions fiables
```

---

**Fichier créé par** : Claude Code - Implémentation Plans B, D, E, F
**Date** : 2 Décembre 2025
