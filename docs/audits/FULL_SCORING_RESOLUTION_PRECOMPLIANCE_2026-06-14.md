# FULL SCORING RESOLUTION — PRE-COMPLIANCE
## Glow Up Genius — Résolution Cohérence Scoring End-to-End

---

## EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Document** | FULL_SCORING_RESOLUTION_PRECOMPLIANCE_2026-06-14.md |
| **Version** | v1.0 |
| **Date** | 2026-06-14 |
| **Auteur** | Claude Sonnet 4.6 |
| **Scope** | Pipeline complet : analyze-image → variant scoring → refinement scoring → UI display |
| **Statut** | PRE-COMPLIANCE — aucun code touché, approbation requise |
| **Launch** | 3 jours |
| **Contraintes absolues** | Pas de billing. Pas de crédits. Pas de refund. Pas de retry automatique. Pas de prompting system. |
| **Fichiers sacrés INTOUCHABLES** | `faithfulEngine.ts` · `characterLockEngine.ts` · `personaEngine.ts` · `goldenMasterPrompt.ts` · `signatureBlend.ts` · `contextualDerivatives.ts` · `universalMatrix.ts` · `scoringConstants.ts` · `types/gemini.ts` |

---

## TABLE DES MATIÈRES

1. [Executive Diagnosis](#1-executive-diagnosis)
2. [Pourquoi target selection correct ≠ scoring résolu](#2-pourquoi-target-selection-correct--scoring-résolu)
3. [Audit scoring image originale (analyze-image)](#3-audit-scoring-image-originale)
4. [Audit scoring variants générés (enhance-image initiale)](#4-audit-scoring-variants-générés)
5. [Audit scoring refinement](#5-audit-scoring-refinement)
6. [Verdict comparabilité baseline](#6-verdict-comparabilité-baseline)
7. [P0 Fix A — Baseline comparable](#7-p0-fix-a--baseline-comparable)
8. [P0 Fix B — thinkingLevel minimal → low](#8-p0-fix-b--thinklevel-minimal--low)
9. [P0 Fix C — Afficher comparative_delta pour refinements](#9-p0-fix-c--afficher-comparative_delta)
10. [P0 Fix D — Noise floor C4](#10-p0-fix-d--noise-floor-c4)
11. [P1 Fix E — P1 v2 benchmark interne](#11-p1-fix-e--p1-v2-benchmark-interne)
12. [P1 Fix F — Max 1 secondary](#12-p1-fix-f--max-1-secondary)
13. [Ce qui ne change pas](#13-ce-qui-ne-change-pas)
14. [Fichiers touchés (exact)](#14-fichiers-touchés-exact)
15. [Risk matrix](#15-risk-matrix)
16. [Rollback plan](#16-rollback-plan)
17. [Validation plan](#17-validation-plan)
18. [Ordre d'implémentation recommandé](#18-ordre-dimplémentation-recommandé)
19. [Approbation requise](#19-approbation-requise)

---

## 1. EXECUTIVE DIAGNOSIS

Deux problèmes distincts coexistent. Deux solutions distinctes.

### Problème A — Variance absolue du scoring (root cause structurelle)

`scoreImageWithQuantumScoring` tourne avec `thinkingLevel: 'minimal'` sur **tous** les appels de scoring :
- analyze-image (image originale)
- enhance-image (4 variants initiaux)
- enhance-image (variant raffiné)

Résultat : ±0.5–1.0pt de variance par critère × 16 critères = bruit cumulatif important.
Un refinement qui améliore visuellement peut scorer identique ou même inférieur à cause du bruit seul.

### Problème B — Signal d'amélioration caché (root cause UX)

Le système P1 v1 calcule déjà un `comparative_score` pour chaque refinement :
- Compare parent_variant → variant_raffiné
- Produit un `comparative_delta` (-3 to +3)
- Est inclus dans le payload SSE
- Est déclaré dans les types TypeScript frontend
- **N'est jamais affiché à l'utilisateur**

L'image est visuellement meilleure, le système le sait via `comparative_delta`, l'utilisateur ne le voit pas.

### Diagnostic synthétique

| Root Cause | Symptôme visible | Fix |
|------------|-----------------|-----|
| `thinkingLevel: 'minimal'` sur scorer | Score final_score identique malgré amélioration visuelle | Fix B |
| `comparative_score` jamais affiché | Utilisateur ne voit pas "image meilleure vs précédente" | Fix C |
| 3 targets (1P + 2S) dilution FLUX | Refinement dispersé sur 3 critères | Fix F |
| Noise floor absent en UI | Petits deltas ±0.2 affichés comme régressions | Fix D ✅ déjà fait |

---

## 2. POURQUOI TARGET SELECTION CORRECT ≠ SCORING RÉSOLU

La session précédente a prouvé que `calculateRefinementGoal()` sélectionne le bon critère primaire.
Ce n'est pas le problème.

Target selection correct ne résout pas :

1. **La fiabilité du score du variant parent** (noisy baseline absolu)
2. **La fiabilité du score du variant raffiné** (noisy output absolu)
3. **L'affichage de l'amélioration réelle** quand le score absolu ne bouge pas malgré amélioration visuelle
4. **La confiance utilisateur** quand `improvement_delta ≈ 0` mais image manifestement meilleure
5. **La dilution** quand FLUX/Kontext reçoit 3 targets simultanés (1P + 2S)

---

## 3. AUDIT SCORING IMAGE ORIGINALE

### Chemin d'exécution (analyze-image)

```
analyze-image/index.ts:1891
  → import scoreImageWithQuantumScoring from _shared/aiClient.ts
  → scoreImageWithQuantumScoring(imageBase64, category, subCategory, derivatives[0], label)
      └─ aiClient.ts:595  → function scoreImageWithQuantumScoring(...)
      └─ aiClient.ts:774  → thinkingConfig: { thinkingLevel: 'minimal' }
      └─ modèle: GEMINI_FLASH_MODEL = 'gemini-3-flash-preview'  (aiClient.ts:49)
      └─ Output: EvaluationScores (16 critères)

analyze-image/index.ts:1914
  → result.final_score = quantumScores.final_score   ← quantum override (v24.1)
```

### Tableau de faits

| Champ | Valeur | Ligne |
|-------|--------|-------|
| Fonction | `scoreImageWithQuantumScoring` | aiClient.ts:595 |
| Modèle | `gemini-3-flash-preview` | aiClient.ts:49 |
| thinkingLevel | **`'minimal'`** | aiClient.ts:774 |
| Output | `EvaluationScores` (16 critères) | — |
| `originalScore` envoyé à enhance-image | `quantumScores.final_score` | analyze-image:1914 |
| Scoring absolu ou comparatif | **Absolu** (0 référence) | — |

### Risque

Variance ±0.5–1.0pt par critère en mode `'minimal'`. Le `originalScore` transmis à enhance-image est donc lui-même bruité. Ce bruit se propage dans tous les `improvement_delta` calculés ensuite.

---

## 4. AUDIT SCORING VARIANTS GÉNÉRÉS

### Chemin d'exécution (enhance-image initiale)

```
enhance-image/index.ts:3264
  → scoreImageSmart(imageData, category, subCategory, derivative, label, blurrySource, isRefinement)
      └─ aiClient.ts:834  → function scoreImageSmart(...)
      └─ appelle scoreImageWithQuantumScoring(...)
      └─ aiClient.ts:774  → thinkingConfig: { thinkingLevel: 'minimal' }
      └─ modèle: 'gemini-3-flash-preview'

enhance-image/index.ts:3350
  → improvement_delta = quantumScores.final_score - body.originalScore
    (body.originalScore vient de analyze-image:1914, même scorer)
```

### Tableau de faits

| Champ | Valeur | Ligne |
|-------|--------|-------|
| Fonction | `scoreImageSmart → scoreImageWithQuantumScoring` | enhance-image:3264 |
| Modèle | `gemini-3-flash-preview` (idem) | aiClient.ts:49 |
| thinkingLevel | **`'minimal'`** (idem) | aiClient.ts:774 |
| `improvement_delta` | `variant.final_score - body.originalScore` | enhance-image:3350 |
| Scoring absolu ou comparatif | **Absolu** (0 référence) | — |
| P1 v2 comparative initiale | **FLAG OFF** (`ENABLE_INITIAL_COMPARATIVE_SCORING`) | enhance-image:~3380 |

---

## 5. AUDIT SCORING REFINEMENT

### Chemin d'exécution (enhance-image refinement)

```
useEnhancementGeneration.ts:1035
  → previousVariantScore: afterScores.final_score  ← score du parent variant

enhance-image/index.ts:368
  → const previousVariantScore = body.previousVariantScore ?? null

enhance-image/index.ts:3264
  → scoreImageSmart(...)   ← même fonction, même scorer
  → thinkingLevel: 'minimal'
  → modèle: 'gemini-3-flash-preview'

enhance-image/index.ts:3350
  → improvement_delta = quantumScores.final_score - previousVariantScore
    (quand isRefinement && previousVariantScore !== null)

enhance-image/index.ts:3391–3428  ← P1 v1 COMPARATIVE SCORING (ACTIF pour refinements)
  → scoreComparativeWithGemini(parentImageData, refinedImageData, ...)
  → comparative_delta: -3 to +3

enhance-image/index.ts:4014
  → scores: { ...scores, comparative_score: comparativeScore }
    ← comparative_score EST dans le payload SSE
```

### Tableau de faits

| Champ | Valeur | Ligne |
|-------|--------|-------|
| Fonction scoring | `scoreImageSmart → scoreImageWithQuantumScoring` | enhance-image:3264 |
| Modèle | `gemini-3-flash-preview` (idem) | aiClient.ts:49 |
| thinkingLevel | **`'minimal'`** (idem) | aiClient.ts:774 |
| `improvement_delta` refinement | `refined.final_score - previousVariantScore` | enhance-image:3350 |
| `comparative_score` calculé | **OUI** (P1 v1 actif pour refinements) | enhance-image:3391 |
| `comparative_score` dans SSE payload | **OUI** | enhance-image:4014 |
| `comparative_score` dans types TS | **OUI** — `VariantScoreData.comparative_score?: ComparativeScore` | enhancement.ts:362 |
| `comparative_score` affiché UI | **JAMAIS** — 0 composant ne le lit | grep → 0 hits |

### ComparativeScore (type complet)

```typescript
// enhancement.ts:179–191
export interface ComparativeScore {
  comparative_delta: number;            // -3 to +3 (net improvement)
  target_improvement: number | null;    // -3 to +3 (targeted criterion only)
  identity_preservation_delta: number;  // -3 to +3
  technical_delta: number;              // -3 to +3
  aesthetic_delta: number;              // -3 to +3
  artifact_risk: number;                // 0-10
  mode_fulfillment: number;             // 0-10
  confidence: 'high' | 'medium' | 'low';
  score_source: 'comparative_gemini';
  compared_against: 'original' | 'parent_variant';
  summary: string;
}
```

---

## 6. VERDICT COMPARABILITÉ BASELINE

**RC-1 (chemins différents) = DISPROVEN.**

Les trois paths utilisent exactement la même stack :
- Même fonction : `scoreImageWithQuantumScoring`
- Même modèle : `gemini-3-flash-preview`
- Même thinkingLevel : `'minimal'`

Le `improvement_delta = variant.final_score - originalScore` est comparable (apples-to-apples).
Le `improvement_delta = refined.final_score - previousVariantScore` est comparable.

**Le vrai problème = `thinkingLevel: 'minimal'` sur toute la chaîne.** Même chemin, mais chemin bruité pour tout le monde. La comparaison est juste, mais les deux termes sont bruités.

---

## 7. P0 FIX A — BASELINE COMPARABLE

**NON NÉCESSAIRE.**

La baseline est déjà comparable. Analyze-image et enhance-image utilisent la même fonction, le même modèle, le même thinkingLevel. Aucune action requise sur ce point.

**Statut : CLOS — pas de fix.**

---

## 8. P0 FIX B — thinkingLevel `'minimal'` → `'low'`

### Description

Passer `thinkingLevel` de `'minimal'` à `'low'` dans `scoreImageWithQuantumScoring`.
Ce changement s'applique automatiquement à **toute la chaîne** : original, variants initiaux, refinements.

### Localisation exacte

| Fichier | Ligne | Changement |
|---------|-------|------------|
| `supabase/functions/_shared/aiClient.ts` | 774 | `'minimal'` → `'low'` |

Changement : **1 mot**.

### Impact technique

| Aspect | Avant | Après |
|--------|-------|-------|
| Variance par critère | ±0.5–1.0pt | ±0.2–0.4pt (estimé) |
| Tokens thinking par appel | ~0 (minimal) | ~500–2000 (low) |
| Latence par scoring call | ~1–2s | ~2–4s |
| Appels par génération initiale | 5 (1 original + 4 variants) | 5 |
| Latence totale génération (parallèle) | +0s | +2–3s perçus |
| Appels par refinement | 1 | 1 |
| Latence totale refinement | ~2–3s total scoring | ~3–5s total scoring |
| Coût Gemini par génération | +~$0.002 | — |

### Scope du changement

- Génération initiale : ✅ tous les 4 variants
- Refinements : ✅ variant raffiné
- Image originale (analyze-image) : ✅ scoring initial
- Prompt de génération : ❌ non touché (line 384 `'low'` est déjà la génération principale — non concerné)

### Risque

**LOW.** Même fonction, même modèle. Gemini `'low'` est plus déterministe que `'minimal'`. Aucun changement de formule, de schema, de SSE.

### Rollback

1 mot : `'low'` → `'minimal'`. 30 secondes.

**Statut : SAFE NOW — en attente approbation.**

---

## 9. P0 FIX C — Afficher `comparative_delta` pour refinements

### Description

Surfacer le `comparative_score.comparative_delta` déjà calculé et livré dans le payload SSE.
Afficher : "Amélioration vs précédent : +1.2" quand `isRefinement && scores?.comparative_score`.

Cela résout le cas : image visuellement meilleure, `improvement_delta ≈ 0` (bruit absolu), mais `comparative_delta > 0` (signal direct parent→raffiné).

### Aucun changement backend

- `comparative_score` déjà calculé : ✅ (enhance-image:3391–3428)
- `comparative_score` déjà dans SSE : ✅ (enhance-image:4014)
- `comparative_score` déjà dans types TS : ✅ (enhancement.ts:362)

### Changements frontend uniquement

| Fichier | Emplacement | Changement |
|---------|-------------|------------|
| `src/components/enhancement/DetailsTab.tsx` | Section scores refinement (~ligne 260–300) | Ligne dédiée "Amélioration vs précédent : +X.X" quand `isRefinement && comparative_score` |
| `src/components/VariantCarousel.tsx` | Badge thumbnail variant raffiné (~ligne 410–420) | Badge compact "↑ +X.X vs préc." sur thumbnails refinement |

### Logique d'affichage

```typescript
// Condition d'affichage
if (variant.isRefinement && variant.scores?.comparative_score) {
  const { comparative_delta, confidence, compared_against } = variant.scores.comparative_score;
  // Afficher comparative_delta avec confidence badge
  // "↑ +1.2 vs précédent" (confidence: high) ou "~ +0.4 vs précédent" (confidence: low)
}
```

### Ce qui NE change pas

| Champ | Status |
|-------|--------|
| `final_score` | ✅ inchangé |
| `improvement_delta` | ✅ inchangé (toujours affiché) |
| Expert's Choice | ✅ inchangé |
| Formule scoring | ✅ inchangée |
| Billing / crédits | ✅ inchangés |
| SSE format | ✅ inchangé |
| Fichiers sacrés | ✅ 0/9 touchés |

### Risque

**LOW.** Affichage purement additif conditionné à `isRefinement`. Les variants non-refinements ne sont pas affectés. Si `comparative_score` est absent (anciens variants) → affichage conditionnel → rien ne s'affiche.

**Statut : SAFE NOW — en attente approbation.**

---

## 10. P0 FIX D — Noise floor C4

**DÉJÀ ACTIF.**

Déployé dans commit `be5dc729` (session précédente).

| Fichier | Ligne | Valeur |
|---------|-------|--------|
| `src/components/enhancement/DetailsTab.tsx` | ~252 | `const SCORING_NOISE_FLOOR = 0.4;` |

Les deltas `|delta| < 0.4` s'affichent en `≈` muted au lieu d'un chiffre coloré.

**Statut : CLOS — déjà en prod.**

---

## 11. P1 FIX E — P1 v2 benchmark interne

### Description

Activer `ENABLE_INITIAL_COMPARATIVE_SCORING` pour les générations initiales (non-refinements).
Produit un `comparative_score` original→variant pour chaque des 4 variants.

### Pourquoi POST-LAUNCH

- 4 appels `scoreComparativeWithGemini` supplémentaires par génération (parallèles mais coûteux)
- Latence génération : +2–4s (partiellement masqué par parallélisation)
- Coût non négligeable sur volume
- Impact UX : métadonnées de debug, pas un signal utilisateur direct
- Utilité principale : benchmark qualité interne, pas confiance utilisateur immédiate

### Recommandation

Garder flag OFF avant launch. Activer post-launch via variable d'environnement Supabase. Analyser les données sur 500+ générations.

**Statut : POST-LAUNCH — pas de code.**

---

## 12. P1 FIX F — Max 1 secondary

### Description

Réduire de 2 secondaries à 1 secondary dans `calculateRefinementGoal()`.
De : 1 primary + 2 secondaries = 3 targets.
À : 1 primary + 1 secondary = 2 targets.

### Localisation exacte

| Fichier | Ligne | Changement |
|---------|-------|------------|
| `src/lib/enhancementScoring.ts` | 173 | `sorted.slice(1, 3)` → `sorted.slice(1, 2)` |

Changement : **1 argument** (`3` → `2`).

### Rationale

FLUX/Kontext et Nano Banana reçoivent 3 mandats simultanés. Plus les targets sont nombreux, plus la génération est diluée. 2 targets (1P + 1S) concentrent mieux l'attention du modèle tout en gardant un signal secondaire de préservation.

### Risque

**LOW.** Réduction de scope, pas suppression. 1 secondary reste toujours présent. Si le secondary était utile → légère perte ; si il était du bruit → gain net. Rollback trivial.

**Statut : SAFE NOW — en attente approbation.**

---

## 13. CE QUI NE CHANGE PAS

Liste exhaustive des éléments garantis inchangés :

| Élément | Garantie |
|---------|---------|
| `final_score` (valeur, formule, stockage) | ✅ |
| `improvement_delta` (valeur, formule, affichage existant) | ✅ |
| Expert's Choice (algorithme de sélection) | ✅ |
| Formule de scoring quantum (16 critères) | ✅ |
| Schema SSE (format, events, payload structure) | ✅ |
| `comparative_score` schema (Fix C = display only) | ✅ |
| Billing / crédits / paiement | ✅ |
| DB schema | ✅ |
| Provider routing (FLUX, Replicate) | ✅ |
| Prompting system (faithfulEngine, signatureBlend, etc.) | ✅ |
| Fichiers sacrés (9/9) | ✅ |
| analyze-image flow | ✅ |
| `body.originalScore` source | ✅ |
| Rebasing incrémental v16.5 (`beforeScores = afterScores`) | ✅ |

---

## 14. FICHIERS TOUCHÉS (EXACT)

| # | Fichier | Fix | Type de change | Lignes estimées |
|---|---------|-----|----------------|-----------------|
| 1 | `supabase/functions/_shared/aiClient.ts` | B — thinkingLevel | 1 mot changé | 774 |
| 2 | `src/components/enhancement/DetailsTab.tsx` | C — display comparative | ~30 lignes additives | ~260–300 |
| 3 | `src/components/VariantCarousel.tsx` | C — badge comparative | ~20 lignes additives | ~410–420 |
| 4 | `src/lib/enhancementScoring.ts` | F — max 1 secondary | 1 argument changé | 173 |

**Total : 4 fichiers. 0 fichier sacré. 0 billing. 0 DB.**

---

## 15. RISK MATRIX

| Risque | Probabilité | Sévérité | Fix concerné | Mitigation |
|--------|-------------|----------|--------------|------------|
| Fix B : latence +2s perçus génération | MOYEN | FAIBLE | B | Acceptable — signal scoring > vitesse. Parallèle partiel. |
| Fix B : coût Gemini thinking légèrement plus élevé | MOYEN | TRÈS FAIBLE | B | ~$0.002/génération supplémentaire |
| Fix B : `'low'` comportement différent de `'minimal'` sur edge cases | TRÈS FAIBLE | FAIBLE | B | Même modèle, même function, plus de budget thinking = plus stable |
| Fix C : `comparative_score` null sur vieux variants (avant P1 v1) | FAIBLE | NUL | C | Conditionnel `if (comparative_score)` — rien n'affiche si absent |
| Fix C : `comparative_delta` positif mais image objectivement pire | TRÈS FAIBLE | MOYEN | C | Afficher avec badge `confidence` — l'utilisateur voit le niveau de confiance |
| Fix F : secondary utile ignoré → légère perte qualité refinement | FAIBLE | TRÈS FAIBLE | F | 1 secondary reste toujours. Rollback trivial en 30s. |

**Risque global : LOW. Aucun P0 bloquant identifié.**

---

## 16. ROLLBACK PLAN

| Fix | Action de rollback | Délai |
|-----|--------------------|-------|
| B — thinkingLevel | `aiClient.ts:774` : `'low'` → `'minimal'` | 30s |
| C — comparative display | Supprimer les 2 blocs conditionnels dans DetailsTab.tsx et VariantCarousel.tsx | 2 min |
| F — max 1 secondary | `enhancementScoring.ts:173` : `slice(1, 2)` → `slice(1, 3)` | 30s |

**Chaque fix est indépendant.** Rollback de B n'affecte pas C ou F.

---

## 17. VALIDATION PLAN

### Avant commit

```bash
# TypeScript baseline obligatoire
node_modules/.bin/tsc --noEmit   # → 0 erreur

# Build frontend
rtk npx vite build                # → ✅ sans erreur
```

### Après deploy (tests fonctionnels)

**Fix B — thinkingLevel**
1. Lancer une génération complète (4 variants)
2. Vérifier dans logs Supabase : scoring calls aboutissent
3. Observer les scores : variance entre variants ≤ amélioration attendue
4. Vérifier latence acceptable (+2–3s max vs baseline)

**Fix C — comparative_delta display**
1. Lancer un refinement sur un variant
2. DetailsTab : section "Amélioration vs précédent" visible avec valeur
3. VariantCarousel : badge "↑ +X.X vs préc." visible sur thumbnail raffiné
4. Cas : image visuellement meilleure, `improvement_delta ≈ 0`, `comparative_delta > 0` → badge confirme amélioration
5. Vérifier : si `comparative_score` absent (vieux variant) → rien ne s'affiche (pas de crash)

**Fix F — max 1 secondary**
1. Lancer un refinement
2. Vérifier logs `[RefinementGoal][DEBUG]` : `selectedSecondary.length === 1` (pas 2)
3. Vérifier `target_outcomes` dans SSE : 2 critères ciblés (pas 3)

**Billing / crédits (obligatoire)**
- Vérifier qu'aucun flux de crédit n'est altéré
- Générations comptent normalement

---

## 18. ORDRE D'IMPLÉMENTATION RECOMMANDÉ

```
SÉQUENCE OPTIMALE (1 fichier à la fois, tsc après chaque)

1. Fix B — aiClient.ts:774 (1 mot)
   Pourquoi en premier : réduit la variance à la SOURCE pour toute la chaîne.
   Affecte analyze-image + enhance-image initiale + enhance-image refinement.
   Impact immédiat sur tous les scores dès le prochain deploy.

2. Fix C — DetailsTab.tsx (~30 lignes)
   Pourquoi en deuxième : résout le problème utilisateur le plus visible.
   "Image meilleure mais score identique" → comparative_delta le confirme.
   Le signal Fix B (meilleure qualité absolue) + Fix C (signal relatif) = double garantie.

3. Fix C (suite) — VariantCarousel.tsx (~20 lignes)
   Badge thumbnail pour cohérence visuelle.

4. Fix F — enhancementScoring.ts:173 (1 argument)
   Pourquoi en dernier : impact plus subtil, valide après Fix B+C en prod.
   Peut être différé post-launch si time-constrained.

5. TypeScript baseline final
   node_modules/.bin/tsc --noEmit → 0 erreur
   → GO commit + push → deploy CI auto
```

---

## 19. APPROBATION REQUISE

### Questions ouvertes (réponse avant implémentation)

| # | Question | Options |
|---|----------|---------|
| 1 | **Fix B — Latence** : +2–3s perçus sur génération complète acceptables ? | OUI / NON / Acceptable seulement sur refinement |
| 2 | **Fix C — Format display** : comment afficher `comparative_delta` ? | (a) Ligne dédiée dans DetailsTab uniquement / (b) Badge thumbnail VariantCarousel uniquement / (c) Les deux |
| 3 | **Fix F — Timing** : max 1 secondary maintenant ou après Fix B+C validés en prod ? | Maintenant / Post-validation Fix B+C |

### Décision GO/NO-GO par fix

| Fix | Description | Approbation |
|-----|-------------|-------------|
| Fix B | `thinkingLevel: 'minimal'` → `'low'` dans aiClient.ts:774 | ⬜ GO / ⬜ NO-GO |
| Fix C | Afficher `comparative_delta` dans DetailsTab + VariantCarousel | ⬜ GO / ⬜ NO-GO |
| Fix F | Max 1 secondary dans enhancementScoring.ts:173 | ⬜ GO / ⬜ NO-GO |

**Dis GO [B / C / F / B+C / B+C+F] et l'implémentation démarre immédiatement.**

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| Document produit par | Claude Sonnet 4.6 |
| Session | 2026-06-14 |
| Statut | PRE-COMPLIANCE — aucun code modifié |
| Prochain step | Approbation utilisateur → implémentation séquentielle (1 fichier/tsc) |
| Audit source | `docs/audits/AUDIT_QUANTUM_SCORING_PIPELINE_2026-06-14.md` |
| Plan P0 Anchor | `plan2.txt` (precision anchor refinement — scope distinct, non couvert ici) |
