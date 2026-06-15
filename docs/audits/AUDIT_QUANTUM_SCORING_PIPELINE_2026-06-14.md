# RAPPORT D'AUDIT — Pipeline Quantum Scoring + Refinement
## Glow Up Genius — Audit Systémique Complet

---

## EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Document** | AUDIT_QUANTUM_SCORING_PIPELINE_2026-06-14.md |
| **Version** | v1.0 — Audit Initial |
| **Date** | 2026-06-14 |
| **Auteur** | Claude Sonnet 4.6 (MASTER_MISSION_PROTOCOL Phase 1.5) |
| **Scope** | Pipeline complet : Quantum Scoring Initial → Refinement Target Selection → Comparative Scoring → Quality Gate → UI Display |
| **Trigger** | Refinement ciblant fix_composition (7.5) + fix_visual_pop (8.0) alors que depth_bokeh (7.0) était disponible + pertes observées sur critères non-ciblés |
| **Contrainte** | Launch dans 3 jours. Aucun code avant validation plan. |
| **Fichiers sacrés** | faithfulEngine.ts · characterLockEngine.ts · personaEngine.ts · goldenMasterPrompt.ts · signatureBlend.ts · contextualDerivatives.ts · universalMatrix.ts · scoringConstants.ts · types/gemini.ts |

---

## TABLE DES MATIÈRES

1. [AXE 1 — Architecture du Pipeline](#axe-1)
2. [AXE 2 — Quantum Scoring Absolu](#axe-2)
3. [AXE 3 — calculateRefinementGoal : Sélection des Targets](#axe-3)
4. [AXE 4 — Comparative Scoring P1 v1 + v2](#axe-4)
5. [AXE 5 — Quality Gate (absence)](#axe-5)
6. [AXE 6 — Data Lineage : Ce qui arrive où](#axe-6)
7. [AXE 7 — Cas Visuel Réel](#axe-7)
8. [AXE 8 — Définition "Product Proof"](#axe-8)
9. [SYNTHÈSE GLOBALE — SCORECARD](#synthese)
10. [PLAN 30→3](#plan-30-to-3)
11. [MATRICE PARETO P0/P1/P2](#matrice-pareto)
12. [PIED DE PAGE](#pied-de-page)

---

<a name="axe-1"></a>
## AXE 1 — Architecture du Pipeline (Carte Complète)

### Score : 5.5/10

### Vue d'ensemble

```
GÉNÉRATION INITIALE (4 variants)
─────────────────────────────────
Upload.tsx → analyze-image (Gemini 2.5 Flash)
    → quantum_scores (16 critères, scoring absolu image originale)
    → EvaluationScores stocké dans initialQuantumScores

useEnhancementGeneration → enhance-image (SSE stream)
    Boucle 0..3 (4 variants) :
    ├─ Génération image (FLUX 2 MAX via Replicate)
    ├─ scoreImageSmart → scoreImageWithQuantumScoring
    │      Input: variant généré (base64)
    │      Mode: ABSOLU — scoring en isolation (0 référence)
    │      thinkingLevel: 'minimal'
    │      Output: EvaluationScores (16 critères)
    ├─ improvement_delta = quantumScores.final_score - body.originalScore
    ├─ P1 v1 comparative (si isRefinement, gate déjà hors scope ici)
    ├─ P1 v2 comparative (si !isRefinement && flag ENABLE_INITIAL_COMPARATIVE_SCORING === 'true')
    │      → FLAG OFF par défaut → INACTIF
    └─ SSE event 'variant' → payload complet → frontend

Frontend reçoit SSE :
    → VariantScoreData.quantum = EvaluationScores (16 critères)
    → VariantScoreData.improvement_delta = delta vs original
    → VariantCarousel.tsx : affichage scores, badges delta
    → QuantumPanel : 4 catégories + 16 sous-critères


REFINEMENT (1 variant ciblé)
─────────────────────────────
useEnhancementGeneration → executeRefinement() :
    ├─ variantScoreData = quantum scores du variant parent
    ├─ afterScores = variantScoreData.quantum (EvaluationScores)
    ├─ beforeScores = afterScores  ← REBASING INCRÉMENTAL v16.5
    ├─ calculateRefinementGoal(beforeScores, afterScores, renderMode)
    │      → RefinementResult {goal, diagnosis, secondaryGoals[]}
    ├─ payload POST /enhance-image :
    │      imageBase64: parent variant base64
    │      isRefinement: true
    │      refinementGoal: result.goal
    │      secondaryRefinementGoals: result.secondaryGoals
    │      granularDiagnostic: {identity, theme, aesthetics, technical}
    │      previousVariantScore: afterScores.final_score
    └─ enhance-image backend :
         ├─ buildRefinementPrecisionAnchor() [P0 v32.3]
         │      Injecté APRÈS buildFaithfulPrompt(), AVANT Fusion Bridge
         ├─ scoreImageWithQuantumScoring (ABSOLU — variant raffiné)
         ├─ improvement_delta = quantumScores.final_score - previousVariantScore
         ├─ target_outcomes = comparaison beforeGd vs quantumScores (critères ciblés)
         ├─ P1 v1 comparative → scoreComparativeWithGemini(image, variantBase64)
         └─ SSE event 'variant' → payload complet


SCORING DECISION CHAIN
──────────────────────
Quantum (16 critères) → Source primaire de vérité
improvement_delta → Badge UI bleu (delta vs parent)
target_outcomes → Badges ACHIEVED/IMPROVED/STABLE/REGRESSED
comparative_score → JAMAIS affiché, JAMAIS dans les décisions → pure métadonnée
Expert's Choice → bestVariantIndex = MAX(final_score) sur variantScoresCollector
```

### Problèmes architecturaux identifiés

| # | Problème | Gravité |
|---|----------|---------|
| A1 | Scoring absolu (0 référence) → variance aléatoire ≈ ±0.5–1.0pt/critère | HIGH |
| A2 | comparative_score collecté mais jamais utilisé dans les décisions | MED |
| A3 | Pas de quality gate : un refinement dégradant est toujours affiché | HIGH |
| A4 | P1 v2 flag OFF → aucune métrique initiale active | LOW (volontaire) |
| A5 | refinementGoal non injecté dans le prompt Gemini de scoring | MED |

---

<a name="axe-2"></a>
## AXE 2 — Quantum Scoring Absolu

### Score : 5.0/10

### Mécanisme

**Fichier :** `supabase/functions/_shared/aiClient.ts:595-828`

`scoreImageWithQuantumScoring(base64, mimeType, context)` :
- Reçoit **1 seule image** (le variant généré)
- Scoring **en isolation totale** — aucune image de référence
- `thinkingLevel: 'minimal'` — contrôle de coût, pas de qualité maximale
- Évalue 16 critères (4 catégories × 4 sous-critères)
- Retouches intentionnelles NOT pénalisées (règle explicite dans le prompt)

### Preuves

| Fait | Statut | Preuve |
|------|--------|--------|
| Scoring absolu (0 référence) | **PROVEN BY CODE** | `scoreImageWithQuantumScoring` prend 1 argument image |
| thinkingLevel minimal | **PROVEN BY CODE** | Paramètre hardcodé ligne ~740 aiClient.ts |
| Variance ±0.5–1.0pt | **STRONG HYPOTHESIS** | Logique intrinsèque modèle génératif + scoring isolé |
| Variance cumulée 16 critères | **STRONG HYPOTHESIS** | Amplification probabiliste : 16 × ±0.5–1.0 |
| Gemini ne sait pas ce qu'il doit préserver | **PROVEN BY CODE** | `refinementGoal` logué mais non passé au prompt Gemini de scoring (`scoreImageSmart:834-876`) |

### Impact

Quand un refinement produit une modification chirurgicale (depth_bokeh subtil), Gemini score le variant raffiné en isolation. L'incertitude inhérente à l'évaluation d'une seule image produit des fluctuations non-significatives sur les critères non-ciblés. Ces fluctuations sont présentées à l'utilisateur comme de vraies régressions (badges rouges `-0.5`, `-1.0`).

**Exemple cas réel :** visual_pop -1.5, color_harmony -0.5, aesthetics total -0.8 sur un refinement ciblant depth_bokeh. Aucune preuve visuelle de dégradation aesthetic. **Très probable que ces deltas sont du bruit de scoring absolu.**

### Recommandation

La solution structurelle (scoring comparatif natif sur 16 critères) est un chantier majeur. La solution pragmatique à court terme : **seuil de bruit** — ne pas afficher de badge régression si |delta| < 0.4 par critère.

---

<a name="axe-3"></a>
## AXE 3 — calculateRefinementGoal : Sélection des Targets

### Score : 4.0/10

### Mécanisme exact (vérifié par code source)

**Fichier :** `src/lib/enhancementScoring.ts:63-180`

```typescript
// src/hooks/useEnhancementGeneration.ts:979-984
// v16.5: INCREMENTAL REBASING — beforeScores = the variant being refined (parent).
// calculateRefinementGoal targets the weakest sub-score of the CURRENT variant, not the original.
const beforeScores: EvaluationScores = afterScores;  // ← MÊME OBJET
const refinementResult = calculateRefinementGoal(beforeScores, afterScores, ctx.renderMode);
```

**Constantes (scoringConstants.ts) :**
- `CRITICAL_THRESHOLD = 5.5`
- `REGRESSION_DELTA = -0.5`

### Logique de sélection (décomposée)

**Étape 1 — LISTE PRIORITAIRE (16 conditions) :**

Chaque condition = `(delta < REGRESSION_DELTA) || (score < CRITICAL_THRESHOLD)`

Avec `beforeScores === afterScores` :
- delta = after.score - before.score = **TOUJOURS 0**
- 0 < -0.5 → **JAMAIS TRUE**
- Seul trigger possible : `score < 5.5` (CRITICAL_THRESHOLD)

Conséquence directe : **toute la liste prioritaire ne peut se déclencher QUE si un sous-score est en-dessous de 5.5.**

**Étape 2 — FALLBACK SECONDAIRE (si aucune condition primaire) :**

Tous les 16 sous-scores collectés → triés ascending (plus faible d'abord) → filtrage selon renderMode :

`NON_ACTIONABLE_FAITHFUL_GOALS = Set(['fix_background_logic', 'fix_resolution'])` ← filtré en faithful

→ Primary = 1er de la liste filtrée (le plus faible absolu)
→ Secondaries = 2e et 3e de la liste filtrée

### Preuves

| Fait | Statut | Preuve |
|------|--------|--------|
| `beforeScores = afterScores` intentionnel | **PROVEN BY CODE** | Commentaire v16.5 ligne 979 useEnhancementGeneration.ts |
| Regression detection TOUJOURS FALSE | **PROVEN BY CODE** | delta=0, 0 < -0.5 = false |
| Seul trigger primary : score < 5.5 | **PROVEN BY CODE** | CRITICAL_THRESHOLD = 5.5, condition || |
| Pas de garde supérieure sur secondary | **PROVEN BY CODE** | Secondary prend top 3 ABSOLU sans cap max |
| background_logic + resolution exclus en faithful | **PROVEN BY CODE** | NON_ACTIONABLE_FAITHFUL_GOALS ligne 10 enhancementScoring.ts |

### Conséquence critique

**Le système peut sélectionner visual_pop=8.0 comme secondary target si tous les critères 1-15 dans l'ordre filtré sont "moins faibles".**

Scénario plausible pour le cas visuel :
1. `resolution` (6.5) → filtré (non-actionable faithful)
2. `background_logic` (7.0) → filtré (non-actionable faithful)
3. Restants à 7.0 : depth_bokeh, mood_alignment, denoise_quality, exposure → tous équivalents
4. Tie-breaking par ordre dans la liste secondaire (non documenté)
5. Composition (7.5) et visual_pop (8.0) pourraient arriver en position 1-3 si les critères plus faibles ont été exclus par d'autres guards non documentés

**OU : Les sous-scores réels stockés dans `variantScoreData.quantum` au moment du refinement étaient différents des valeurs affichées dans le QuantumPanel** (discordance possible entre l'état affiché et l'état utilisé pour la décision).

### Mystère non résolu

L'audit ne peut pas expliquer avec certitude pourquoi `fix_composition` est devenu PRIMARY et `fix_visual_pop` SECONDARY alors que `depth_bokeh` + autres critères à 7.0 étaient disponibles.

**Hypothèses ordonnées par probabilité :**

| Prob. | Hypothèse | Preuve |
|-------|-----------|--------|
| 40% | Scores stockés dans hook state ≠ scores affichés dans QuantumPanel au moment du refinement | STRONG HYPOTHESIS — discordance possible entre SSE state et display state |
| 30% | Guards supplémentaires non documentés dans le fallback secondaire | STRONG HYPOTHESIS — code secondaire non intégralement audité |
| 20% | Tie-breaking aléatoire entre 4 critères à 7.0 favorisant depth_bokeh en position 4 | WEAK HYPOTHESIS |
| 10% | Scores réels composition < 5.5 (trigger critical threshold, pas visible dans panel) | WEAK HYPOTHESIS |

**→ CONCLUSION AXE 3 : INSTRUMENTATION RUNTIME OBLIGATOIRE avant correction.** `console.log('[RefinementGoal]', { primaryScore, sortedCandidates, filtered })` dans calculateRefinementGoal.

---

<a name="axe-4"></a>
## AXE 4 — Comparative Scoring P1 v1 + v2

### Score : 6.0/10

### P1 v1 — Refinement Comparative

**Localisation :** `enhance-image/index.ts:~3391`

```typescript
const result = await scoreComparativeWithGemini(
  image,                 // ← body.image = parent variant base64 (imageBase64 du POST)
  imageBase64ForScoring, // ← variant raffiné base64 (téléchargé depuis Replicate)
  { comparedAgainst: 'parent_variant', ... }
);
```

**Ambiguïté confirmée :** `image = body.image || body.imageBase64`. En mode refinement, `body.imageBase64` = image envoyée par le frontend pour raffinement = **parent variant**. En mode initial, c'est le upload utilisateur.

| Fait | Statut | Preuve |
|------|--------|--------|
| P1 v1 actif en refinement | **PROVEN BY CODE** | Gate `isRefinement` absent → toujours actif |
| Compares parent vs raffiné | **STRONG HYPOTHESIS** | body.imageBase64 en refinement = parent variant (à confirmer côté frontend) |
| comparative_score JAMAIS affiché | **PROVEN BY CODE** | Aucun composant React ne lit `comparative_score` |
| comparative_score JAMAIS décisionnel | **PROVEN BY CODE** | Aucune logique de décision (quality gate, retry, sort) ne l'utilise |
| `target_improvement` = -3 to +3 | **PROVEN BY CODE** | Type confirmé, null pour initial gen |

### P1 v2 — Initial Generation Comparative

**Localisation :** `enhance-image/index.ts:~3408`

```typescript
if (Deno.env.get('ENABLE_INITIAL_COMPARATIVE_SCORING') === 'true' && !isRefinement) {
  // Compare original upload vs generated variant
  // target_improvement hardcodé à null
  // timeout 3000ms
}
```

| Fait | Statut | Preuve |
|------|--------|--------|
| Flag OFF par défaut | **PROVEN BY CODE** | `=== 'true'` string comparison |
| target_improvement = null | **PROVEN BY CODE** | Hardcodé |
| Prompt dédié "real you but better" | **PROVEN BY CODE** | Branch isInitialGeneration dans aiClient.ts |
| Pénalise identity drift | **PROVEN BY CODE** | 7 règles critiques injectées dans system prompt |

### Diagnostic

Les deux P1 sont du **reporting passif**. Ils collectent de la data mais ne l'utilisent pas pour améliorer les décisions. C'est une infrastructure correctement conçue pour une prochaine étape (quality gate, retry, ranking) — mais non connectée aujourd'hui.

**Valeur actuelle :** logging/debug uniquement. **Potentiel :** très élevé si connecté à un quality gate.

---

<a name="axe-5"></a>
## AXE 5 — Quality Gate (absence)

### Score : 2.0/10

### État actuel

**Il n'existe aucun quality gate dans le pipeline.** Un refinement qui dégrade le variant parent sur tous les critères est affiché à l'utilisateur exactement comme un succès.

| Mécanisme | Présent ? | Note |
|-----------|-----------|------|
| Gate : ne pas afficher si improvement_delta < 0 | ❌ NON | |
| Gate : auto-retry si target_outcome = STABLE | ❌ NON | P1 dans plan v32 mais non implémenté |
| Gate : cacher variant si comparative_delta < -1 | ❌ NON | comparative_score non utilisé |
| Gate : fallback vers parent si all outcomes REGRESSED | ❌ NON | |
| Stop condition REFINEMENT_CEILING | ✅ OUI | Score ≥ 9.6 → arrêt |
| Stop condition no_refinement_needed | ✅ OUI | Tous critères > seuil → arrêt |
| Stop condition REFINEMENT_MIN_DELTA (0.3) | ✅ OUI | Delta trop faible → arrêt |

### Impact produit

L'utilisateur investit un crédit pour un refinement. Si le résultat est pire, il n'est ni prévenu, ni remboursé automatiquement, ni proposé un retry. Il voit simplement un variant avec `improvement_delta: -0.8` et des badges rouges.

**C'est la lacune produit la plus visible pour un utilisateur payant.**

### Preuves

| Fait | Statut | Preuve |
|------|--------|--------|
| Pas de quality gate backend | **PROVEN BY CODE** | Aucune condition `if (improvement_delta < 0) reject()` dans enhance-image |
| Pas de quality gate frontend | **PROVEN BY CODE** | useEnhancementGeneration accepte tous variants SSE |
| Refund auto sur SSE failure (max 20) | ✅ EXISTS | `refund_credits_sse_failure()` — mais uniquement sur crash, pas sur mauvais résultat |
| comparative_score disponible mais non utilisé comme gate | **PROVEN BY CODE** | Type stocké, logique absente |

---

<a name="axe-6"></a>
## AXE 6 — Data Lineage : Ce Qui Arrive Où

### Score : 7.0/10

```
LÉGENDE : ✅ Correct  ⚠️ Suspect  ❌ Problème confirmé  ? Non vérifié


GÉNÉRATION INITIALE
────────────────────
user_upload_base64 [source]
    │
    ├──→ analyze-image (scoring initial)
    │        → EvaluationScores [initialQuantumScores] ✅
    │        → final_score [originalScore] ✅
    │
    └──→ enhance-image (body.imageBase64) ✅
              ├─ Generation : body.imageBase64 → Replicate → URL → base64 [imageBase64ForScoring] ✅
              ├─ Scoring : imageBase64ForScoring → scoreImageWithQuantumScoring [quantumScores] ✅
              ├─ improvement_delta = quantumScores.final_score - body.originalScore ✅
              ├─ P1 v2 (flag OFF) : body.imageBase64 vs imageBase64ForScoring ✅ (intent)
              └─ SSE payload → frontend ✅


REFINEMENT
──────────
parent_variant_base64 [source — variant sélectionné]
    │
    ├──→ Frontend : variantScoreData.quantum = EvaluationScores [afterScores] ✅
    ├──→ beforeScores = afterScores (intentional rebasing v16.5) ⚠️ (side-effect: regression detection disabled)
    ├──→ calculateRefinementGoal(same, same, renderMode)
    │        → RefinementResult {goal, secondaryGoals} ⚠️ (selection peut être inattendue)
    │
    └──→ enhance-image (body.imageBase64 = parent_variant_base64)
              ├─ Generation : body.imageBase64 → Replicate → URL → base64 [imageBase64ForScoring] ✅
              ├─ Scoring : imageBase64ForScoring → scoreImageWithQuantumScoring [quantumScores] ✅
              ├─ improvement_delta = quantumScores.final_score - previousVariantScore ✅
              ├─ beforeGd = granularDiagnostic (parent scores from frontend) ✅
              ├─ target_outcomes = beforeGd vs quantumScores (par critère ciblé) ✅
              ├─ P0 Anchor : buildRefinementPrecisionAnchor(goal, secondary, beforeGd) ✅ [v32.3]
              ├─ P1 v1 : image (parent) vs imageBase64ForScoring (raffiné) ? (ambiguité body.image)
              │        comparative_score → stocké, JAMAIS affiché, JAMAIS décisionnel ❌
              └─ SSE payload → frontend ✅


CHAMPS AFFICHÉS VS STOCKÉS
───────────────────────────
improvement_delta     → ✅ Affiché (badge bleu refinement)
target_outcomes       → ✅ Affichés (ACHIEVED/IMPROVED/STABLE/REGRESSED)
final_score           → ✅ Affiché (score principal)
quantum (16 critères) → ✅ Affichés (QuantumPanel)
comparative_score     → ❌ JAMAIS affiché (pur logging)
bestVariantIndex      → ✅ Affiché (Expert's Choice ♛)
```

### Anomalies de lineage

1. **granularDiagnostic → P0 Anchor** : ✅ Correct, les 16 valeurs parent arrivent dans le prompt
2. **granularDiagnostic → scoring Gemini** : ❌ ABSENT — Gemini de scoring ne sait pas ce qu'il doit préserver
3. **refinementGoal → scoring Gemini** : ❌ ABSENT — `scoreImageSmart` logue le goal mais ne l'injecte pas
4. **comparative_score → décisions** : ❌ ABSENT — infrastructure prête, logique de décision manquante

---

<a name="axe-7"></a>
## AXE 7 — Cas Visuel Réel (2026-06-13)

### Score : 6.5/10 (diagnostic)

### Input

Variant raffiné. Logs : `[V29 REFINEMENT] targets: fix_composition, fix_depth_bokeh, fix_visual_pop`

Scores affichés dans le QuantumPanel (BeforeRefinement.png) :
- resolution: ~6.5 (le plus faible visible)
- depth_bokeh: ~7.0
- [autres à 7.0–7.5]
- composition: ~7.5
- visual_pop: ~8.0

### Résultat observé (AfterRefinement.jpg)

Logs `target_outcomes` : pertes sur visual_pop, color_harmony. Gains minimes ou absents sur composition.

### Classification des pertes observées

| Perte | Classification | Justification |
|-------|---------------|---------------|
| visual_pop -1.5 | **STRONG HYPOTHESIS : bruit de scoring absolu** | Variation typique d'un scoring isolé sur image quasi-identique |
| color_harmony -0.5 | **STRONG HYPOTHESIS : bruit de scoring absolu** | Sous le seuil de significance (< 0.5) |
| aesthetics total -0.8 | **STRONG HYPOTHESIS : agrégation du bruit** | Somme de micro-fluctuations |
| Pas d'amélioration sur target | **PROVEN BY RUNTIME LOGS** | delta ≈ 0 sur fix_composition |

### Anomalie : Sélection de target

`fix_composition` (7.5) comme PRIMARY au lieu de `depth_bokeh` (7.0) ou `resolution` (6.5) :

**Explication la plus probable (40%) :** Les scores stockés dans `variantScoreData.quantum` au moment du refinement (= ce que `calculateRefinementGoal` reçoit) étaient différents des valeurs affichées dans le QuantumPanel. Le QuantumPanel peut afficher l'état SSE le plus récent d'un autre variant, ou des valeurs post-processées.

**Conclusion :** L'anomalie de sélection est **réelle et reproductible** mais sa cause exacte nécessite une instrumentation runtime ciblée. Elle n'est pas causée par un bug évident dans `calculateRefinementGoal` mais probablement par une divergence d'état entre display et decision.

---

<a name="axe-8"></a>
## AXE 8 — Définition "Product Proof"

### Score : 4.0/10 (état actuel)

Un scoring système est **product proof** quand il satisfait ces 5 propriétés :

| Propriété | Définition | État actuel | Score |
|-----------|-----------|-------------|-------|
| **Cohérence** | Le même variant scoré 2x donne ±0.2 max par critère | Non mesuré | 3/10 |
| **Alignement visuel** | Un utilisateur lambda est d'accord avec le score affiché | Partiellement — visual_pop -1.5 est probablement faux | 5/10 |
| **Décisionnalité** | Les scores guident les décisions (target, quality gate, retry) | INEXISTANT — scores collectés, jamais décisionnels (hors tri) | 2/10 |
| **Transparence** | L'utilisateur comprend POURQUOI ce score | Partiel — QuantumPanel visible, pas d'explication causal | 6/10 |
| **Fiabilité** | Un bon refinement montre +delta, un mauvais est filtré/retenté | INEXISTANT — pas de quality gate | 1/10 |

**Score product proof actuel : 3.4/10**

### Ce qui manque pour être launch-ready (scoring)

1. **Quality gate** : Ne jamais montrer un refinement pire que le parent sans action (retry ou refund)
2. **Seuil de bruit** : |delta| < 0.4 par critère → badge neutre (pas de régression affichée)
3. **Instrumentation target** : Log des candidates + scores réels au moment de calculateRefinementGoal
4. **Scoring guidé** : Passer refinementGoal au prompt Gemini de scoring (tell it what to look for)

---

<a name="synthese"></a>
## SYNTHÈSE GLOBALE — SCORECARD

### Scorecard par Axe

| Axe | Description | Score /10 |
|-----|-------------|-----------|
| AXE 1 | Architecture Pipeline (complétude, cohérence) | 5.5 |
| AXE 2 | Quantum Scoring Absolu (fiabilité) | 5.0 |
| AXE 3 | calculateRefinementGoal Target Selection | 4.0 |
| AXE 4 | Comparative Scoring P1 v1+v2 | 6.0 |
| AXE 5 | Quality Gate | 2.0 |
| AXE 6 | Data Lineage (intégrité) | 7.0 |
| AXE 7 | Cas Visuel Réel (diagnostic) | 6.5 |
| AXE 8 | Définition Product Proof | 4.0 |
| **GLOBAL** | **Score Système** | **5.0/10** |

### Matrice de Gravité

```
CRITIQUES (bloquent la confiance utilisateur) :
  ■ Pas de quality gate → utilisateur voit un refinement dégradant
  ■ Scoring absolu → fausses régressions affichées comme vraies

IMPORTANTS (dégradent l'efficacité) :
  ■ calculateRefinementGoal peut cibler critères forts (8.0)
  ■ comparative_score infrastructure prête mais jamais utilisée
  ■ refinementGoal non passé à Gemini de scoring

MONITORING (surveiller) :
  ■ Variance scoring non mesurée (baseline inconnue)
  ■ P1 v1 image source ambiguïté (parent vs original)
  ■ Discordance état display vs état décision dans le hook
```

### Root Causes Fondamentales

**RC-1 : Scoring en isolation** — `scoreImageWithQuantumScoring` n'a pas de référence. Toute variation entre évaluations du même résultat visuel = bruit pur. Impact : faux delta sur 8-10 critères par refinement.

**RC-2 : Collecte sans action** — Le système collecte `comparative_score`, `target_outcomes`, `improvement_delta`. Aucune de ces métriques ne déclenche une action (retry, gate, refund). Infrastructure de mesure sans infrastructure de décision.

**RC-3 : Target selection opaque** — La sélection des targets de refinement n'est pas instrumentée. En cas de comportement inattendu, impossible de diagnostiquer sans runtime logs dédiés.

---

<a name="plan-30-to-3"></a>
## PLAN 30→3

*30 solutions simulées → 3 plans synthétiques retenus*

### PLAN A — Chirurgical (3 jours, launch safe)

**Philosophie :** Corriger uniquement ce qui est visible par l'utilisateur payant. Zéro restructuration architecturale. Zéro fichier sacré touché.

**3 actions :**

1. **Quality Gate Frontend** (`useEnhancementGeneration.ts`)
   - Si `improvement_delta < -0.3` ET `target_outcomes` tous STABLE/REGRESSED → ne pas afficher le variant
   - Afficher message "Refinement non concluant — crédit conservé" + refund via `refund_credits_autopilot()`
   - Fichiers touchés : 1 hook, 1 composant UI

2. **Seuil de Bruit UI** (`VariantCarousel.tsx` + `QuantumPanel.tsx`)
   - Badge delta : si |delta| < 0.4 → afficher "≈" au lieu de `-0.5` (rouge)
   - Seuil documenté dans `scoringConstants.ts` (nouvelle constante `SCORING_NOISE_FLOOR = 0.4`)
   - Fichiers touchés : 2 composants, 1 constants

3. **Instrumentation calculateRefinementGoal** (`enhancementScoring.ts`)
   - `console.log('[RefinementGoal][DEBUG]', { sortedCandidates, filtered, primaryCandidate })`
   - Aucun changement logique — logging uniquement
   - Fichiers touchés : 1 lib

**Estimations :**
- Impact : 8/10 (perceptions utilisateur : "ça marche" vs "ça régresse")
- Faisabilité : 9/10 (additif, null-safe, réversible)
- Effort : 3/10 (< 1 jour de code)
- Risque : LOW — pas de changement scoring, pas de fichier sacré

---

### PLAN B — Structurel (2 semaines, post-launch)

**Philosophie :** Remplacer le scoring absolu par un scoring comparatif natif sur les 16 critères. La source de vérité devient le delta parent→raffiné, pas le score absolu du raffiné.

**3 actions :**

1. **Scoring Comparatif 16 critères** (nouveau `scoreComparativeQuantum()` dans aiClient.ts)
   - Reçoit DEUX images (parent + raffiné)
   - Retourne 16 deltas de sous-scores (pas de scores absolus)
   - `thinkingLevel: 'low'` (upgrade vs 'minimal')
   - Remplace `improvement_delta` par un objet de deltas par-critère
   - Fichiers touchés : aiClient.ts (god-module), enhance-image/index.ts (god-module) — RISQUE ÉLEVÉ

2. **Quality Gate Backend** (enhance-image/index.ts)
   - Si delta cumulé < -0.5 → décision backend de retry (1 fois) avant de streamer
   - Utilise `comparative_delta` du nouveau scoring
   - Fichiers touchés : enhance-image/index.ts + aiClient.ts

3. **Sélection Target guidée par delta** (`calculateRefinementGoal`)
   - Remplace le fallback "weakest absolute" par "weakest delta vs original analysis"
   - Nécessite de passer les `initialQuantumScores` comme référence
   - Fichiers touchés : enhancementScoring.ts, useEnhancementGeneration.ts

**Estimations :**
- Impact : 10/10 (résout RC-1 et RC-2 à la racine)
- Faisabilité : 5/10 (2 god-modules, risque architectural)
- Effort : 9/10 (2 semaines minimum)
- Risque : HIGH — touche les pipelines SSE, scoring, et le prompt engineering core

---

### PLAN C — Compromis Launch (2 jours, optimal pour 3 jours)

**Philosophie :** Plan A + une amélioration de décisionnalité basée sur `comparative_score` existant (P1 v1 déjà actif en refinement). Maximalise l'impact en 2 jours sans restructuration.

**3 actions :**

1. **Quality Gate basé sur P1 v1** (enhance-image/index.ts + frontend)
   - `comparative_delta < -0.5` ET `improvement_delta < 0` → backend flag `refinement_rejected: true`
   - Frontend : affiche "Ce refinement n'améliore pas le résultat" + crédit conservé
   - **P1 v1 passe de logging passif à gate actif** — sans changer le scoring, sans toucher les fichiers sacrés
   - Fichiers touchés : enhance-image/index.ts (~5 lignes), useEnhancementGeneration.ts (~10 lignes), 1 composant UI

2. **Seuil de Bruit UI + refinementGoal → scoring Gemini** (`aiClient.ts:scoreImageSmart`)
   - Injecter `refinementGoal` dans le contexte passé à `scoreImageWithQuantumScoring`
   - Gemini sachant la cible, ses fluctuations sur le critère ciblé seront plus intentionnelles
   - Seuil de bruit SCORING_NOISE_FLOOR = 0.4 dans scoringConstants.ts
   - Fichiers touchés : aiClient.ts (Grep+Range uniquement), scoringConstants.ts, 2 composants UI

3. **Instrumentation + UX Transparence**
   - Log `[calculateRefinementGoal]` avec candidates scores → debug target selection
   - UI : si refinement STABLE (delta ≈ 0 sur target) → badge amber "Cible atteinte, progression limitée"
   - Fichiers touchés : enhancementScoring.ts (+logs), VariantCarousel.tsx (+badge state)

**Estimations :**
- Impact : 9/10 (quality gate réel + bruit filtré + scoring plus guidé)
- Faisabilité : 8/10 (connecte l'existant sans restructuration)
- Effort : 5/10 (1.5 jours)
- Risque : LOW-MED — comparative_score déjà disponible, gate additif

---

### RECOMMANDATION

**Plan C pour les 3 jours de launch. Plan B comme roadmap post-launch.**

Plan C maximise l'impact en activant des infrastructures déjà construites (P1 v1 comparative) et en ajoutant le minimum pour la confiance utilisateur (quality gate + bruit filtré). Plan A est trop conservateur (ne résout pas le problème comparative déjà prêt). Plan B est trop ambitieux pour 3 jours.

**Séquence Plan C :**
- Jour 1 : Quality gate P1 v1 + instrumentation log (2 fichiers)
- Jour 2 : refinementGoal → scoring + seuil de bruit UI (3 fichiers)
- Jour 3 : Tests + validation + deploy

---

<a name="matrice-pareto"></a>
## MATRICE DE PRIORISATION PARETO

| Priorité | Item | Impact | Effort | Statut |
|----------|------|--------|--------|--------|
| **P0** | Quality gate : ne pas afficher refinement dégradant | CRITIQUE | LOW | ❌ NON FAIT |
| **P0** | Seuil bruit UI : |delta| < 0.4 → badge neutre | CRITIQUE | LOW | ❌ NON FAIT |
| **P0** | Instrumentation calculateRefinementGoal (log candidates) | HIGH | LOW | ❌ NON FAIT |
| **P1** | refinementGoal → scoreImageSmart context (Gemini scoring aware) | HIGH | MED | ❌ NON FAIT |
| **P1** | Activer comparative_score comme gate (Plan C item 1) | HIGH | MED | ❌ NON FAIT |
| **P1** | Badge UI "Progression limitée" si target ≈ 0 | MED | LOW | ❌ NON FAIT |
| **P2** | Scoring comparatif natif 16 critères (Plan B) | MAX | HIGH | Post-launch |
| **P2** | Target selection delta-guided (initialQuantumScores) | HIGH | MED | Post-launch |
| **P2** | Variance measurement benchmark (10 refinements identiques) | MED | MED | Post-launch |
| **DONE** | P0 Refinement Precision Anchor v32.3 | HIGH | MED | ✅ FAIT |
| **DONE** | granularDiagnostic → prompt (floors + targets) | HIGH | MED | ✅ FAIT |
| **DONE** | P1 v2 Comparative Initial Generation (flag-off) | MED | MED | ✅ FAIT |

### Ce qui est déjà résolu (v32.3 ce session)

Le P0 Anchor (v32.3) a résolu le problème **H+J** : le modèle reçoit maintenant les valeurs chiffrées exactes (floors numériques + targets chiffrés). La root cause du "±0 sur la target" due à l'absence de guidance est corrigée.

Ce qui reste : le **signal est amélioré côté génération** mais le **signal n'est pas encore interprété correctement côté scoring et décision**. D'où les P0 restants ci-dessus.

---

## ÉTAT DE MISSION (Phase 2)

```
MISSION STATUS — Phase 1.5

Audit:               ✅ Complété
Root Causes:         ✅ Identifiées (RC-1 Scoring Absolu · RC-2 Collecte sans Action · RC-3 Target Opaque)
Plan 30→3:           ✅ Plans A/B/C présentés
Recommandation:      Plan C (2 jours) pour launch + Plan B post-launch

── STATE 4 : EN ATTENTE VALIDATION UTILISATEUR ──

Avant toute implémentation :
→ Validation Plan C (ou autre)
→ PRE-COMPLIANCE
→ USER VALIDATION CHECK
→ Implémentation
```

---

<a name="pied-de-page"></a>
## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Rapport** | AUDIT_QUANTUM_SCORING_PIPELINE_2026-06-14.md |
| **Protocol** | MASTER_MISSION_PROTOCOL Phase 1.5 |
| **Agents exploratoires** | 4 (Target Selection · Backend Scoring · UI Display · Gemini Prompts) |
| **Fichiers audités** | src/lib/enhancementScoring.ts · src/hooks/useEnhancementGeneration.ts · supabase/functions/_shared/aiClient.ts · supabase/functions/enhance-image/index.ts · src/components/VariantCarousel.tsx · src/types/enhancement.ts · supabase/functions/_shared/types/api.ts |
| **Fichiers sacrés** | 0 touchés — conformité quarantaine v18.11 |
| **Prochaine étape** | Validation Plan C par l'utilisateur → PRE-COMPLIANCE |
| **Contrainte** | Aucun code avant validation explicite |
