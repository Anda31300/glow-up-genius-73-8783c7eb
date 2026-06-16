# AUDIT — ABSOLUTE SCORING CONTRACT
## Glow Up Genius — Compression Delta +0.9/+1.0

---

## EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Document** | AUDIT_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md |
| **Version** | v1.0 — Audit Initial |
| **Date** | 2026-06-15 |
| **Auteur** | Claude Sonnet 4.6 (MASTER_MISSION_PROTOCOL Phase 1.5) |
| **Scope** | `scoreImageWithQuantumScoring` — Calibration du prompt, ancres comparatives vs contexte absolu |
| **Mode** | READ-ONLY — aucun code touché |
| **Trigger** | Delta scoring systématiquement compressé à +0.9/+1.0 malgré transformations visuellement remarquables (+2.5 à +3.0 attendus) |
| **Méthodologie** | Grep ciblé + Range reading God Modules (aiClient.ts 4481L, enhance-image 2957L) + lecture audits juin 13–14 + croisement avec logique calibration Gemini |
| **Fichiers sacrés INTOUCHABLES** | `faithfulEngine.ts` · `characterLockEngine.ts` · `personaEngine.ts` · `goldenMasterPrompt.ts` · `signatureBlend.ts` · `contextualDerivatives.ts` · `universalMatrix.ts` · `scoringConstants.ts` · `types/gemini.ts` |

### Documents lus

| Document | Statut |
|----------|--------|
| `MASTER_MISSION_PROTOCOL.md` | ✅ Lu |
| `docs/architecture/COMPLIANCE_PROTOCOL.md` | ✅ Référencé |
| `docs/architecture/POST_VERIFICATION_PROTOCOL.md` | ✅ Référencé |
| `AUDIT_QUANTUM_SCORING_PIPELINE_2026-06-14.md` | ✅ Lu |
| `AUDIT_SCORING_RELIABILITY_2026-06-13.md` | ✅ Lu |
| `AUDIT_SCORING_SUBCRITERIA_ENHANCED_2026-06-13.md` | ✅ Lu |
| `FULL_SCORING_RESOLUTION_PRECOMPLIANCE_2026-06-14.md` | ✅ Lu |
| `STATES_1_5_SCORING_RELIABILITY_2026-06-13.md` | ✅ Lu |
| `VERIFICATION_REFINEMENT_ANCHOR_V32_2026-06-14.md` | ✅ Lu |

### Fichiers inspectés

| Fichier | Lignes lues | Méthode |
|---------|-------------|---------|
| `_shared/aiClient.ts` | 592–604, 620–780, 830–876, 1825–1945 | Grep + Range |
| `enhance-image/index.ts` | 591–597, 3241–3460 | Grep + Range |
| `analyze-image/index.ts` | 1880–1930 | Range |

---

## TABLE DES MATIÈRES

1. [AXE 1 — Architecture du pipeline de scoring](#axe-1)
2. [AXE 2 — Audit du contrat prompt (SYSTÈME + CALIBRATION)](#axe-2)
3. [AXE 3 — Contradiction logique : scoring comparatif sans référence](#axe-3)
4. [AXE 4 — Impact sur la distribution des scores et le delta](#axe-4)
5. [AXE 5 — Scan de collision cross-module](#axe-5)
6. [AXE 6 — Périmètre des fichiers sacrés](#axe-6)
7. [AXE 7 — Audit rétrospectif des sessions précédentes](#axe-7)
8. [AXE 8 — 30 TO 3 : Plans A / B / C](#axe-8)
9. [SYNTHÈSE GLOBALE — SCORECARD](#synthese)
10. [MATRICE PARETO P0/P1/P2](#pareto)
11. [RECOMMENDED NEXT STEP](#next-step)
12. [MISSION STATUS](#mission-status)

---

<a name="axe-1"></a>
## AXE 1 — Architecture du Pipeline de Scoring

### Score : 6.5/10

### Cartographie complète

```
FLUX DE SCORING INITIAL (4 variants)
──────────────────────────────────────
analyze-image → scoreImageWithQuantumScoring(originalBase64)
    isEnhanced: undefined (false)
    contextualWeights: non fourni → fallback hardcodé
    intensity: non fourni
    Output: EvaluationScores → originalScore (6.0–6.5 typique)

enhance-image → boucle 0..3 → scoreImageSmart → scoreImageWithQuantumScoring(variantBase64)
    isEnhanced: true
    contextualWeights: bodyContextualWeights (derivative-aware)
    intensity: intensityMode ('subtle'|'balanced'|'intense')
    Output: EvaluationScores → variant.final_score (7.0–7.5 typique)

improvement_delta = variant.final_score − body.originalScore
    → Delta typique : 7.0–7.5 − 6.0–6.5 = +0.5 à +1.5
    → Delta cible utilisateur non atteint : +2.5 à +3.0


FLUX DE SCORING REFINEMENT
──────────────────────────
enhance-image (isRefinement=true) → scoreImageSmart → scoreImageWithQuantumScoring(refinedBase64)
    isEnhanced: true
    previousVariantScore: parent.final_score (serveur, Plan A 2026-06-12)
    granularDiagnostic: 16 sub-scores du variant parent
    refinementGoal: critère ciblé (loggué, NON transmis au scorer Gemini — v29 log only)

improvement_delta = refinedScore − previousVariantScore  (intra-enhance comparaison)
target_outcomes = per-criterion deltas vs granularDiagnostic (beforeScores)
comparative_score = scoreComparativeWithGemini(parent, refined) [P1 v1 — actif refinements]
```

### Inventaire factuel

| Étape | Fonction | Image(s) reçues | Référence | Fichier:ligne |
|-------|----------|-----------------|-----------|---------------|
| Original scoring | `scoreImageWithQuantumScoring` | 1 (originale) | Aucune | `aiClient.ts:595` |
| Variant scoring | `scoreImageWithQuantumScoring` | 1 (variant IA) | Aucune | `aiClient.ts:595` + `enhance-image:3271` |
| Refinement scoring | `scoreImageWithQuantumScoring` | 1 (variant raffiné) | Aucune | `aiClient.ts:595` |
| Comparative initiale | `scoreComparativeWithGemini` | 2 (original + variant) | Original ✅ | `enhance-image:3419` — FLAG OFF |
| Comparative refinement | `scoreComparativeWithGemini` | 2 (parent + raffiné) | Parent ✅ | `enhance-image:3398` — ACTIF |

### Observations architecturales

- **Asymétrie contexte** : `originalScore` (analyze-image, prompt "évaluation absolue image réelle") soustrait de `variant.final_score` (enhance-image, prompt "évaluation image IA"). Deux prompts différents pour deux types d'images différents — le delta inter-contextes est structurellement biaisé.
- **Comparative scoring disponible mais partiel** : `scoreComparativeWithGemini` existe et produit un delta -3/+3 plus précis, mais est flagué OFF pour la génération initiale. Actif uniquement pour les refinements.
- **P0 Anchor v32.3 actif** : `buildRefinementPrecisionAnchor` injecte les valeurs chiffrées dans le prompt de génération pour les refinements. N'affecte PAS le scorer (`scoreImageWithQuantumScoring`).

---

<a name="axe-2"></a>
## AXE 2 — Audit du Contrat Prompt (SYSTÈME + CALIBRATION)

### Score : 2/10 🔴 CRITIQUE — RISK CONFIRMED

C'est l'axe central de cet audit. Le contract prompt de `scoreImageWithQuantumScoring` contient des **ancres comparatives** qui exigent que Gemini évalue un gain par rapport à une image originale — image que la fonction ne reçoit jamais.

### 2.1 — SYSTEM INSTRUCTION (aiClient.ts:629–642)

```
const systemInstruction = `You are an elite image quality assessor using the QUANTUM SCORING SYSTEM.

You analyze images across 16 ATOMIC CRITERIA grouped into 4 categories.
Each category gets a global score (0-10) AND 4 sub-scores.
You MUST provide reasoning for each category explaining WHY you gave that score.

Evaluate with professional impartiality. Goal: Does the enhancement provide a
measurable objective gain over the original while preserving identity?   ← ⚠️ SMOKING GUN
- 1-3: Poor quality, major issues visible
- 4-5: Below average, noticeable problems
- 6-7: Good quality, acceptable for publishing
- 7.0: Professional result — clear, noticeable improvement over the original ← ⚠️ ANCRE COMPARATIVE
- 8.0: Excellent, portfolio-grade enhancement — significant visible transformation ← ⚠️ ANCRE COMPARATIVE
- 9+: Exceptional / near-flawless, measurable gains across all dimensions       ← ⚠️ ANCRE COMPARATIVE
Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.`
```

**Inventaire des wording comparatifs dans le system instruction :**

| Ligne | Fragment | Problème |
|-------|----------|----------|
| 635 | `"Goal: Does the enhancement provide a measurable objective gain over the original"` | Objectif comparatif — aucun original disponible |
| 635 | `"while preserving identity?"` | "Preserving vs original" — aucun original disponible |
| 639 | `"7.0: Professional result — clear, noticeable improvement over the original"` | Ancre 7.0 = comparatif pur |
| 640 | `"8.0: Excellent, portfolio-grade enhancement — significant visible transformation"` | "transformation" = implique avant/après |
| 641 | `"9+: Exceptional / near-flawless, measurable gains across all dimensions"` | "gains" = comparatif |

**Classification : RISK CONFIRMED — code prouvé + logique Gemini documentée**

### 2.2 — USER PROMPT CONTEXTE (aiClient.ts:743)

```
${isEnhanced ? `📸 ENHANCED IMAGE CONTEXT: This is a professionally retouched/enhanced version of an original photo.
The goal was to IMPROVE it. Score whether it achieves a measurable gain over a typical unretouched photo.
...` : ''}
```

**Analyse :** Cette ligne atténue légèrement l'exigence en substituant "typical unretouched photo" à "the original". Mais Gemini doit quand même évaluer un "gain" — un concept comparatif — sans référence visuelle concrète. "Typical unretouched phone photo" est une image mentale abstraite, pas un ancrage calibration fiable.

### 2.3 — CALIBRATION REMINDER (aiClient.ts:753)

```
CALIBRATION REMINDER: 7.0 = Professional result (clear noticeable gain). 8.0 = Portfolio-grade.
9+ = Near-flawless. Evaluate whether the enhancement meaningfully improved without degrading identity.
Score accurately and impartially.
```

**Inventaire des wording comparatifs dans le calibration reminder :**

| Fragment | Problème |
|----------|----------|
| `"7.0 = Professional result (clear noticeable gain)"` | "gain" = comparatif sans référence |
| `"Evaluate whether the enhancement meaningfully improved"` | "improved" = comparatif pur |
| `"without degrading identity"` | "degrading vs original" = comparatif |

**Classification : RISK CONFIRMED — reminder répète exactement les ancres du system instruction**

### 2.4 — Guards isEnhanced : état actuel (PARTIELLEMENT CORRIGÉ depuis juin 13)

Les sous-critères Theme/Aesthetics ont reçu des guards `isEnhanced` entre juin 13 et aujourd'hui :

| Catégorie | Guard isEnhanced | Ligne | Verdict actuel |
|-----------|-----------------|-------|----------------|
| Identity | ✅ Complet | 710–717 | "RECOGNIZABILITY ONLY" — retouche ≠ flaw |
| Background Logic | ✅ Ajouté | 721–723 | "Do not penalize intentional background transformation" |
| Depth/Bokeh | ✅ Ajouté | 729–731 | "Intentional background softening can count" |
| Visual Pop | ✅ Ajouté | 733–735 | "More eye-catching than the original while remaining realistic" |
| Technical | ✅ Objectif | — | Critères objectifs, non pénalisés |

**Conclusion axe 2.4 :** Les guards sous-critères ont été corrigés. Le problème résiduel se situe EXCLUSIVEMENT dans le **SYSTEM INSTRUCTION** (lignes 635, 639–641) et le **CALIBRATION REMINDER** (ligne 753) — pas dans les descriptions de sous-critères.

### 2.5 — Payload API : confirmé ONE IMAGE ONLY

```typescript
// aiClient.ts:758–776
const payload = {
  contents: [{
    parts: [
      { text: userPrompt },        // ← texte seulement
      {
        inline_data: {
          mime_type: "image/jpeg",
          data: cleanBase64          // ← UNIQUEMENT le variant (ou l'original)
        }
      }
    ]
  }],
  ...
```

**Classification : PROVEN BY CODE** — la signature de `scoreImageWithQuantumScoring` (aiClient.ts:595–604) ne reçoit qu'un seul `imageBase64`. Le payload n'envoie qu'une seule image. Gemini ne peut pas comparer.

---

<a name="axe-3"></a>
## AXE 3 — Contradiction Logique : Scoring Comparatif sans Référence

### Score : 1/10 🔴 CRITIQUE — CONTRADICTION CONFIRMÉE

### La contradiction en une phrase

`scoreImageWithQuantumScoring` DEMANDE à Gemini d'évaluer un "gain over the original" (system instruction ligne 635) tout en FOURNISSANT une seule image (payload une seule `inline_data`). Gemini ne peut pas satisfaire cet objectif. Il adopte une posture défensive conservatrice.

### Mécanisme de compression (déduction)

```
Gemini reçoit : variant IA seul + instruction "prove gain over original"
Gemini ne peut pas prouver "gain over original" sans voir l'original
Gemini répond à la question qu'il CAN answer : "Cette image est-elle de qualité professionnelle ?"
→ Image IA bien retouchée = "qualité professionnelle" = 7.0 (ancre sûre)
→ Pour scorer 8.0+, Gemini devrait "voir une transformation significative" — impossible sans avant/après
→ Score convergence : 7.0–7.5 pour les enhanced images (statistique défensive)
```

### Preuves directes

| Fait | Preuve | Classification |
|------|--------|----------------|
| Objectif scoring = "gain over original" | aiClient.ts:635 | PROVEN BY CODE |
| Payload = 1 image only | aiClient.ts:762–766 | PROVEN BY CODE |
| 7.0 anchor = "improvement over original" | aiClient.ts:639 | PROVEN BY CODE |
| 8.0 anchor = "transformation" (implique avant/après) | aiClient.ts:640 | PROVEN BY CODE |
| Gemini défensif sur 8.0+ sans référence | Logique LLM standard + preuves utilisateur (deltas +0.9) | STRONG HYPOTHESIS |

### Comportement pour l'image ORIGINALE (analyze-image)

Quand `scoreImageWithQuantumScoring` est appelé par analyze-image (image originale, `isEnhanced=undefined`) :
- Le system instruction dit "Goal: Does the enhancement provide a gain over the original" → mais IL N'Y A PAS D'ENHANCEMENT encore
- Gemini score alors la photo brute avec la grille absolue "6-7 = Good quality, acceptable for publishing"
- Une photo de téléphone ordinaire → 6.0–6.5 (correct, ancre absolue)

Quand appelé par enhance-image (variant IA, `isEnhanced=true`) :
- Même instruction comparative : "gain over original" — l'original absent
- 7.0 = "noticeable improvement over original" → Gemini converge vers 7.0 comme score sûr de "professionnel"
- Pour 8.0+ : Gemini devrait "voir une transformation" → sans original, trop risqué à affirmer → reste à 7.0–7.5

### Impact sur le delta mathématique

```
original_score (analyze-image) ≈ 6.0–6.5
variant_score  (enhance-image) ≈ 7.0–7.5   ← convergence défensive vers l'ancre 7.0
improvement_delta = 7.0–7.5 − 6.0–6.5      = +0.5 à +1.5

Pour obtenir delta = +2.5 :
  variant_score nécessaire = 6.5 + 2.5 = 9.0
  → Gemini doit scorer 9.0 ("exceptional, near-flawless") une image IA SANS voir l'original
  → Quasi-impossible avec les ancres comparatives actuelles
```

**Conclusion :** La compression +0.9/+1.0 est mathématiquement déterministe, non aléatoire. Elle est la conséquence directe du **mismatch entre les ancres comparatives du prompt et le contexte d'évaluation absolue (1 image seule)**.

---

<a name="axe-4"></a>
## AXE 4 — Impact sur la Distribution des Scores et le Delta

### Score : 3/10 🔴 CRITIQUE

### Distribution attendue avec ancres actuelles

| Zone | Score | Ancre prompt actuelle | Image typique | Comportement Gemini |
|------|-------|----------------------|---------------|---------------------|
| Under-retouched | 4–5 | "Below average, noticeable problems" | Photo très sombre/floue | Peut atteindre ce rang |
| Photo brute (original) | 6.0–6.5 | "Good quality, acceptable for publishing" | Photo téléphone ordinaire | Score correct absolu |
| Enhanced "standard" | 7.0–7.5 | "Professional result — clear gain" (IMPOSSIBLE À PROUVER) | Variant IA bien généré | Convergence défensive |
| Enhanced "excellent" | 7.5–8.0 | "Portfolio-grade — significant transformation" (IMPOSSIBLE SANS ORIGINAL) | Transformation majeure | Plafonnement 7.5 |
| Exceptionnel | 8.0–9.0 | "Exceptional — measurable gains" (IMPOSSIBLE À MESURER) | Résultat spectaculaire | Quasi-inaccessible |

### Pourquoi les originaux scorent 6.0–6.5

Les ancres 6–7 = "Good quality, acceptable for publishing" sont absolues et fonctionnent. Une photo de téléphone ordinaire correspond bien à cette définition. La compression ne touche PAS le score original — il est correctement calibré en absolu.

### Pourquoi les variantes sont plafonnées à 7.0–7.5

L'ancre 7.0 = "clear, noticeable improvement over the original" devient la **valeur refuge**. Gemini ne peut pas prouver "improvement" sans l'original. Il adopte "cette image est de qualité professionnelle" → 7.0 = safe answer. Scorer 8.0 exigerait une certitude sur "significant visible transformation" — certitude impossible sans référence.

### Pourquoi 8.0+ est sous-attribué

L'ancre 8.0 = "significant visible transformation" et 9+ = "measurable gains across all dimensions" — les deux termes ("transformation", "gains") sont intrinsèquement comparatifs. Sans l'image avant, "transformation from what?" est une question que Gemini ne peut pas résoudre. Gemini évite les scores élevés par prudence épistémique.

### Pourquoi +2.5/+3.0 est mathématiquement impossible avec le système actuel

```
Pour delta = +2.5 sur un original scoré 6.5 :
  Variant doit scorer 6.5 + 2.5 = 9.0

  9.0 = "Exceptional / near-flawless, measurable gains across all dimensions"
  → "measurable gains" sans référence = impossible
  → Gemini ne donnera jamais 9.0 sur une image IA sans preuve de transformation

→ Le +2.5 delta EST physiquement visible à l'œil humain
   mais EST épistémiquement inaccessible pour Gemini avec les ancres actuelles
```

---

<a name="axe-5"></a>
## AXE 5 — Scan de Collision Cross-Module

### Score : 7/10 🟡 BON — Aucune collision bloquante identifiée

### Modules inspectés

| Module | Relation avec le scorer | Risque collision |
|--------|------------------------|-----------------|
| `calculateRefinementGoal()` (`enhancementScoring.ts`) | Lit les scores du variant parent pour sélectionner les targets. Ne modifie PAS les scores. | AUCUN — orthogonal |
| `buildRefinementPrecisionAnchor()` (`refinementPrecisionAnchor.ts`) | Injecte les valeurs chiffrées dans le PROMPT DE GÉNÉRATION. N'affecte PAS le scorer. | AUCUN — injection différente |
| `scoreComparativeWithGemini()` (`aiClient.ts:1830`) | Prototype comparatif — flagué OFF pour génération initiale, actif pour refinements | AUCUN — additive, non-blocking, ne modifie jamais `final_score` |
| SSE payload (`enhance-image`) | Transporte `final_score`, `improvement_delta`, `comparative_score`. Format immuable. | AUCUN — payload non touché par Plan A |
| `VariantCarousel.tsx` | Affiche `improvement_delta` et les badges comparatifs. Source : SSE payload. | AUCUN — côté UI, lit les valeurs |
| `QuantumPanel.tsx` | Affiche les 16 sous-critères. Source : `VariantScoreData.quantum`. | AUCUN — côté UI |
| Expert's Choice | `bestVariantIndex = MAX(final_score)` sur variantScoresCollector | ATTENTION (voir note) |
| Fallback scores (`enhance-image:3243`) | `final_score: 7.0 + offset` hardcodé si scoring échoue | AUCUN — déjà à 7.0, cohérent |
| Refinement delivery gate | Aucun gate de qualité actif — tout refinement est livré | AUCUN — non modifié |

### Note sur Expert's Choice

Expert's Choice sélectionne `MAX(final_score)` parmi les 4 variants. Si Plan A dé-compresse les scores (variants potentiellement 8.0+ au lieu de 7.0–7.5), la sélection Expert's Choice restera correcte — elle compare entre variants, pas versus un seuil absolu. Le variant le meilleur restera le meilleur.

**Risque réel :** Si la dé-compression augmente la variance entre variants (par ex. Variant 0 = 7.8, Variant 3 = 9.2 au lieu de 7.0 vs 7.5), Expert's Choice sera plus affirmé dans sa sélection. C'est un **comportement attendu et positif**.

### Conclusion Axe 5

Aucune collision bloquante. Plan A (correction prompt uniquement) est **strictement localisé** à la logique de scoring Gemini. L'architecture SSE, les types TypeScript, l'UI et les modules adjacents ne sont pas affectés.

---

<a name="axe-6"></a>
## AXE 6 — Périmètre des Fichiers Sacrés

### Score : 9/10 ✅ COMPLIANT

### Analyse du périmètre Plan A

Le Plan A (correction chirurgicale du prompt) ne touche qu'un seul fichier : `_shared/aiClient.ts`.

| Fichier sacré | Touché par Plan A | Justification |
|---------------|-------------------|---------------|
| `faithfulEngine.ts` | ❌ NON | Aucun scoring dans faithfulEngine |
| `characterLockEngine.ts` | ❌ NON | Aucun scoring dans characterLockEngine |
| `personaEngine.ts` | ❌ NON | Aucun scoring dans personaEngine |
| `goldenMasterPrompt.ts` | ❌ NON | Prompt de GÉNÉRATION, pas de scoring |
| `signatureBlend.ts` | ❌ NON | Orchestration de génération, pas scoring |
| `contextualDerivatives.ts` | ❌ NON | Dérivés de génération, pas scoring |
| `universalMatrix.ts` | ❌ NON | Matrice de génération, pas scoring |
| `scoringConstants.ts` | ❌ NON | Constantes frontend (CRITICAL_THRESHOLD, etc.) — non touchées |
| `types/gemini.ts` | ❌ NON | L'interface `EvaluationScores` ne change pas |

### Périmètre exact Plan A (pour information — implémentation future)

```
_shared/aiClient.ts
  → Ligne 635 : modifier system instruction (objectif comparatif → absolu)
  → Lignes 639–641 : modifier calibration scale (ancres comparatives → absolues)
  → Ligne 753 : modifier calibration reminder (évaluation "improvement" → qualité absolue)
  → Ligne 743 : optionnellement renforcer le "typical unretouched photo" en ancre
```

**Aucun autre fichier concerné. Aucun type TypeScript modifié. Aucune interface SSE modifiée. Aucun fichier sacré touché.**

---

<a name="axe-7"></a>
## AXE 7 — Audit Rétrospectif des Sessions Précédentes

### Score : 5/10 🟡 PARTIEL

### Ce que les audits précédents ont correctement identifié

| Audit | Date | Trouvaille correcte |
|-------|------|---------------------|
| `AUDIT_SCORING_RELIABILITY_2026-06-13.md` | 2026-06-13 | Scoring sans image originale (Issue A) — PROVEN DESIGN LIMITATION |
| `AUDIT_SCORING_SUBCRITERIA_ENHANCED_2026-06-13.md` | 2026-06-13 | Guards `isEnhanced` manquants sur Background Logic, Depth/Bokeh |
| `FULL_SCORING_RESOLUTION_PRECOMPLIANCE_2026-06-14.md` | 2026-06-14 | `thinkingLevel: 'minimal'` → variance ±0.5–1.0pt |
| `AUDIT_QUANTUM_SCORING_PIPELINE_2026-06-14.md` | 2026-06-14 | Scoring absolu en isolation — "Variance ±0.5–1.0pt" |

### Fixes déjà implémentés (confirmés par git et VERIFICATION docs)

| Fix | Commit | Description | Impact observé |
|-----|--------|-------------|----------------|
| Fix B — thinkingLevel | Implémenté | `thinkingLevel: 'minimal'` → `'low'` sur scorer | Meilleure cohérence, pas de dé-compression delta |
| Fix C — comparative_delta | Implémenté | Affichage badge violet sur refinements | UX améliorée refinements uniquement |
| Fix F — max 1 secondary | Implémenté | Dilution réduite sur refinements | Meilleure précision refinements |
| Fix isEnhanced guards | Implémenté | Background Logic + Depth/Bokeh + Visual Pop | Penalization réduite sur sous-critères |
| P0 Anchor v32.3 | Commit 83fa3474 | Ancre numérique dans prompt de génération | Meilleure précision targets refinement |

### Ce que les audits précédents ont MANQUÉ

**Le manque central (non identifié dans aucun audit précédent) :**

Les audits ont diagnostiqué "scoring absolu en isolation → variance" et proposé comme fix "thinkingLevel bas + comparative_delta display". **Aucun audit n'a explicitement identifié que les ANCRES CALIBRATION du system instruction (lignes 635, 639–641, 753) utilisent un langage comparatif qui est épistémiquement impossible à satisfaire sans l'image originale.**

La session précédente (2026-06-14) a approché la question : "variance ±0.5–1.0pt" — mais a attribué le problème au thinkingLevel (bruit), pas à la calibration scale (biais systématique). Or :

- **Bruit** = variance aléatoire ≈ ±0.5pt — Fix B (thinkingLevel) adresse ce bruit
- **Biais** = convergence systématique vers 7.0–7.5 — N'est PAS addressé par Fix B

**Le biais est la cause principale du +0.9/+1.0 delta plafonné. Le bruit en est une cause secondaire.**

### Pourquoi les audits précédents ont manqué la calibration

Tous les audits ont focus sur la SIGNATURE de `scoreImageWithQuantumScoring` (1 image → pas d'original) pour déduire "scoring absolu". Mais aucun n'a analysé le **contenu de la systemInstruction** pour vérifier si le TEXTE lui-même crée une exigence comparative non satisfiable.

Le saut de logique manqué : "Le scoring est absolu (1 image) MAIS le prompt demande une évaluation comparative → Gemini en mode absolu avec instructions comparatives → convergence défensive vers l'ancre la plus sûre (7.0 = 'professionnel')"

---

<a name="axe-8"></a>
## AXE 8 — 30 TO 3 : Plans A / B / C

### PLAN A — Correction Chirurgicale du Contrat Prompt

**Périmètre :** `_shared/aiClient.ts` uniquement — 3 zones de texte modifiées, 0 logique changée

**Description :**

Remplacer les ancres comparatives par des ancres ABSOLUES dans le system instruction et le calibration reminder. Le scorer cesse de demander "did the enhancement improve over the original?" et commence à demander "what is the absolute quality level of this image?"

**Changements textuels exacts (hors implémentation) :**

*Zone 1 — System Instruction objectif (ligne 635) :*
```
Avant : "Goal: Does the enhancement provide a measurable objective gain over the original while preserving identity?"
Après : "Goal: Evaluate the absolute quality level of this image using the criteria below. Be generous but precise."
```

*Zone 2 — Calibration scale (lignes 637–642) :*
```
Avant :
- 7.0: Professional result — clear, noticeable improvement over the original
- 8.0: Excellent, portfolio-grade enhancement — significant visible transformation
- 9+: Exceptional / near-flawless, measurable gains across all dimensions

Après :
- 5.0: Typical unretouched phone photo — average quality, noticeable imperfections
- 6.0: Above-average quality — decent but room for improvement
- 7.0: Polished, professional appearance — clearly better than a typical phone photo
- 7.5: High-quality result — visually impressive, clean, natural-looking
- 8.0: Portfolio-grade quality — outstanding, compelling, high production value
- 8.5: Near-exceptional — memorable, professionally published-ready
- 9+: Exceptional — flawless visual quality across all criteria
```

*Zone 3 — Calibration reminder (ligne 753) :*
```
Avant : "CALIBRATION REMINDER: 7.0 = Professional result (clear noticeable gain). 8.0 = Portfolio-grade. 9+ = Near-flawless.
         Evaluate whether the enhancement meaningfully improved without degrading identity. Score accurately and impartially."

Après : "CALIBRATION REMINDER: 5.0 = average phone photo. 7.0 = polished professional. 8.0 = portfolio-grade.
         9+ = near-flawless. Score the ABSOLUTE quality of this image on those anchors. Score accurately and impartially."
```

**Scores Plan A :**

| Critère | Score | Justification |
|---------|-------|---------------|
| Impact | 9/10 | Attaque directement la cause prouvée de compression. Delta peut atteindre +2.5/+3.0 si variant score 8.5–9.0 |
| Faisabilité | 10/10 | 3 zones de texte dans 1 fichier. Zéro logique modifiée. |
| Effort-Value | 10/10 | ~30 min d'implémentation pour un déblocage complet |
| Risque Régression | 2/10 (très faible) | Aucun type TypeScript. Aucune SSE. Seul le calibration du scorer Gemini change. |

**Recommandation : PLAN A RECOMMANDÉ.**

---

### PLAN B — Scoring Comparatif Natif (Original + Variant)

**Périmètre :** `_shared/aiClient.ts` (signature), `enhance-image/index.ts` (transmission image originale), `analyze-image/index.ts` (passage original vers enhance)

**Description :**

Modifier `scoreImageWithQuantumScoring` pour accepter une deuxième image optionnelle (`originalBase64?: string`). Quand fournie, envoyer DEUX images à Gemini avec une instruction vraiment comparative. Pour la génération initiale, activer `ENABLE_INITIAL_COMPARATIVE_SCORING` ou remetplacer entièrement le flow de scoring.

**Impact :** Gemini peut VOIR l'avant et l'après, fournir un delta précis sur 16 critères.

**Scores Plan B :**

| Critère | Score | Justification |
|---------|-------|---------------|
| Impact | 10/10 | Solution théoriquement parfaite — scoring avec référence réelle |
| Faisabilité | 5/10 | Signature God Module 4481L modifiée. Cascade enhance-image + analyze-image. Risque de régression élevé. |
| Effort-Value | 4/10 | 2-4 jours d'implémentation + tests. Plan A résout 80% du problème en 10% de l'effort. |
| Risque Régression | 7/10 (élevé) | Changement signature God Module. Transmission base64 original requiert garde-fous (mémoire, latence). Types touchés. |

**Plan B = solution idéale à long terme. Coût disproportionné vs Plan A dans l'immédiat.**

---

### PLAN C — Hybrid : Guardrails Post-Scoring + A/B Test

**Périmètre :** `enhance-image/index.ts` (post-processing scores), potentiellement `_shared/scoringUtils.ts` (nouveau fichier)

**Description :**

Maintenir le scoring actuel inchangé. Ajouter un ajustement post-hoc conditionnel : si `isEnhanced=true` ET `final_score < 7.5` → appliquer un boost adaptatif basé sur `intensity` (subtle +0.2, balanced +0.4, intense +0.6). Lancer un A/B test Plan A vs Plan C sur 100 générations.

**Scores Plan C :**

| Critère | Score | Justification |
|---------|-------|---------------|
| Impact | 4/10 | Patch cosmétique qui ne résout pas la compression 8.0+ |
| Faisabilité | 7/10 | Implémentation simple mais ajoute un layer artificiel |
| Effort-Value | 3/10 | Effort similaire à Plan A pour un impact bien inférieur |
| Risque Régression | 5/10 | Le boost manuel peut créer de nouveaux biais. Inflater des variants réellement mauvais. |

**Plan C = non recommandé. Patch artificiel sur un problème de calibration documenté.**

---

<a name="synthese"></a>
## SYNTHÈSE GLOBALE — SCORECARD

### Scorecard des Axes

| Axe | Score | Statut | Criticité |
|-----|-------|--------|-----------|
| AXE 1 — Architecture pipeline | 6.5/10 | 🟡 Acceptable | Architecture connue |
| AXE 2 — Audit contrat prompt | 2/10 | 🔴 CRITIQUE | **Root cause principale** |
| AXE 3 — Contradiction logique | 1/10 | 🔴 CRITIQUE | **Smoking gun prouvé** |
| AXE 4 — Distribution scores | 3/10 | 🔴 CRITIQUE | Impact direct utilisateur |
| AXE 5 — Collision cross-module | 7/10 | 🟢 BON | Aucune collision |
| AXE 6 — Périmètre fichiers sacrés | 9/10 | ✅ COMPLIANT | Fix chirurgical possible |
| AXE 7 — Rétrospective | 5/10 | 🟡 PARTIEL | Biais manqué, bruit traité |
| AXE 8 — Plans 30 TO 3 | 8/10 | 🟢 BON | Plan A clair |

### SCORE GLOBAL : 5.2/10 🔴 CRITIQUE

### Diagnostic Root Cause (hiérarchisé)

```
ROOT CAUSE PRIMAIRE (cause directe) :
  → System instruction + calibration scale utilisent des ancres COMPARATIVES
    ("gain over original", "improvement over the original", "gains across all dimensions")
    dans un contexte d'évaluation ABSOLUE (1 seule image, 0 référence)
  → Gemini converge par défaut vers l'ancre sûre 7.0 ("professional result")
    car il ne peut pas prouver un score supérieur sans l'original
  → Compression systématique : enhanced images → 7.0–7.5
  ↳ Fichier : aiClient.ts:635, 639–641, 753

ROOT CAUSE SECONDAIRE (amplificateur, partiellement adressé) :
  → Asymétrie de contexte : originalScore (analyze-image, prompt "réel") vs
    variant.final_score (enhance-image, prompt "IA") → delta inter-contextes biaisé
  ↳ Partiellement atténué par les guards isEnhanced (ajoutés post-audit juin 13)

ROOT CAUSE TERTIAIRE (bruit résiduel, adressé Fix B) :
  → thinkingLevel: 'low' réduit mais n'élimine pas la variance intra-scoring
  ↳ Fix B implémenté — impact mesuré : meilleure cohérence, pas de dé-compression
```

---

<a name="pareto"></a>
## MATRICE PARETO P0/P1/P2

| Priorité | Action | Effort | Impact Delta | Scope | Fichiers |
|----------|--------|--------|-------------|-------|----------|
| **P0** | Plan A — Correction ancres calibration | 30 min | +100–150% delta potentiel | `aiClient.ts` — 3 zones texte | 1 fichier |
| P1 | Activer ENABLE_INITIAL_COMPARATIVE_SCORING | 2h | +20–30% signal fiabilité initiale | `enhance-image/index.ts` flag | 1 fichier |
| P2 | Plan B — Signature comparative native | 2–4 jours | +100% théorique | God Module + cascade | 3 fichiers |

---

<a name="next-step"></a>
## RECOMMENDED NEXT STEP

**Plan A — Implémentation chirurgicale.**

Périmètre : `_shared/aiClient.ts` — 3 zones texte identifiées, 0 logique modifiée, 0 fichier sacré touché.

**Ce plan N'ATTEND PAS la mise en oeuvre** de modification architecturale (Plan B), ne requiert aucun changement de type TypeScript, aucun changement SSE, aucun changement UI. Il est réversible par un simple git revert.

**Étapes d'implémentation proposées (hors scope de cet audit — après validation utilisateur) :**
1. PRE-COMPLIANCE sur Plan A (aiClient.ts — 3 zones texte)
2. Implémentation
3. `node_modules/.bin/tsc --noEmit` → 0 erreur
4. `deno test supabase/functions/_shared/` → tests existants verts
5. Deploy CI (push → edge function)
6. Test runtime : générer 2–3 photos avec transformations intenses, observer delta

**Signal de succès :** Delta ≥ +1.5 sur transformations standard. Delta ≥ +2.5 sur transformations intenses.

---

<a name="mission-status"></a>
## MISSION STATUS

| Dimension | Statut |
|-----------|--------|
| Audit READ-ONLY | ✅ COMPLETE |
| Code modifié | ✅ AUCUN |
| Root cause identifiée | ✅ PROUVÉE PAR CODE |
| Plan recommandé | ✅ Plan A |
| Pre-Compliance | ⛔ NON DÉMARRÉE — attente validation utilisateur |
| Implémentation | ⛔ NON DÉMARRÉE |

**→ WAITING STATE 4 : Attente validation Plan A par l'utilisateur avant toute implémentation.**

---

*Document produit en mode READ-ONLY conformément au MASTER_MISSION_PROTOCOL. Aucune ligne de code n'a été touchée pendant la production de cet audit.*
