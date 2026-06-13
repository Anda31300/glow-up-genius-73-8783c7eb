# AUDIT FORENSIQUE — SCORING RELIABILITY OVERHAUL
**Date :** 2026-06-13  
**Auteur :** Claude (Lead Architect)  
**Mission :** SCORING RELIABILITY OVERHAUL — Initial Scoring + Refinement Score State + Fallback Transparency  
**Scope :** Pipeline de scoring end-to-end — 4 issues suspects + cross-checks adjacents  
**Mode :** READ-ONLY — Phase 1.5 (rapport) → Phase 2 (plan 30→3)  
**Méthodologie :** Grep ciblé + Range reading sur God Modules (aiClient.ts, enhance-image/index.ts), lecture complète useEnhancementGeneration.ts (scoring path), enhancement.ts, VariantCarousel.tsx. Croisement avec AUDIT_SCORING_SUBCRITERIA_ENHANCED_2026-06-13.md (module adjacent, même session).

---

## TABLE DES MATIÈRES

1. [Axe A — Scoring initial sans image originale](#axe-a)
2. [Axe B — Fallback quantum→legacy silencieux](#axe-b)
3. [Axe C — isEstimated hardcodé affiché comme réel](#axe-c)
4. [Axe D — variantScores Map gelée après refinement](#axe-d)
5. [Axe E — Cross-checks modules adjacents](#axe-e)
6. [Synthèse Globale — Scorecard](#synthese)
7. [Plan 30 TO 3](#plans)
8. [Matrice Pareto](#pareto)

---

## Axe A — Scoring initial sans image originale {#axe-a}

**Score : 4/10 🔴 CRITIQUE (design limitation prouvée)**  
**Classification : PROVEN DESIGN LIMITATION**

### Preuve code

`scoreImageWithQuantumScoring` — signature complète (aiClient.ts:592-601) :

```ts
export async function scoreImageWithQuantumScoring(
  imageBase64: string,       // ← UNIQUEMENT le variant généré
  category: string,
  subCategory: string,
  derivative?: string,
  context?: string,          // ← recipeDescription (texte seulement)
  contextualWeights?: { identity: number; theme: number; aesthetics: number; technical: number },
  isEnhanced?: boolean,
  intensity?: 'subtle' | 'balanced' | 'intense'
): Promise<EvaluationScores>
```

`scoreImageWithGemini` — fallback legacy (aiClient.ts:441-453) :

```ts
export async function scoreImageWithGemini(
  imageBase64: string,
  category: string,
  subCategory: string,
  context?: string
)
```

**Aucune des deux fonctions ne reçoit l'image originale.** L'image d'origine est disponible dans enhance-image (c'est `image`/`originalImageBase64` du payload) mais n'est JAMAIS transmise.

### Conséquence sur improvement_delta (enhance-image/index.ts:3330)

```ts
improvement_delta: quantumScores.final_score - (
  isRefinement && previousVariantScore !== null
    ? previousVariantScore          // REFINEMENT : intra-contexte (enhance↔enhance) ✅
    : (body.originalScore ?? 0)     // INITIAL : inter-contextes (analyze↔enhance) ⚠️
)
```

| Scoring | Endpoint | Prompt Gemini | Contexte image |
|---------|----------|---------------|----------------|
| `originalScore` | `analyze-image` | Prompt A (évaluation absolue photo réelle) | Photo originale |
| `quantumScores.final_score` | `enhance-image` | Prompt B (évaluation absolue image IA) | Variant généré |
| Delta initial | `enhance - analyze` | **Deux prompts différents** | **Deux types d'images** |
| Delta refinement | `enhance - enhance` | **Même prompt** | **Même type d'image** |

### Impact utilisateur

- Gemini est structurellement plus strict sur les images IA (artefacts de génération, skin plasticity, backgrounds synthétiques)
- Une photo réelle score 7.2 sur `analyze-image`. Le variant IA score 6.9 sur `enhance-image`. Delta affiché : -0.3 alors que l'image est visuellement meilleure
- Ce biais est amplifié par les guards manquants sur Depth/Bokeh et Background Logic (audit adjacent AUDIT_SCORING_SUBCRITERIA_ENHANCED)

### Fréquence

**Systématique** — s'applique à 100% des générations initiales. Le delta de refinement est épargné (intra-contexte).

### Risque modification

**Élevé.** Loi 3 (PROMPT_UNIVERSAL_INSTRUCTIONS.md:2233) : "JAMAIS modifier le pipeline de scoring (4-factor: final_score, identity, technical, aesthetic)". Passer l'image originale à `scoreImageWithQuantumScoring` nécessite un changement de signature sur un God Module + cascade FE→BE. Nécessite approbation explicite.

### Verdict

**PROVEN DESIGN LIMITATION — non un bug (comportement intentionnel), mais impact scoring mesurable et systématique.** Fix possible mais surface large. P1.

---

## Axe B — Fallback quantum→legacy silencieux {#axe-b}

**Score : 3/10 🔴 CRITIQUE (observabilité)**  
**Classification : PROVEN CODE BEHAVIOR — opacité prouvée**

### Preuve code — chaîne de fallback

`scoreImageSmart` (aiClient.ts:831-872) :

```ts
const attemptQuantum = () => scoreImageWithQuantumScoring(...);
try {
  return { scores: await attemptQuantum(), isQuantum: true };    // path normal
} catch (firstError) {
  if (isTransient) {
    try { return { scores: await attemptQuantum(), isQuantum: true }; }  // retry
    catch { /* fall through to legacy */ }
  }
  // ← FALLBACK SILENCIEUX — aucun log visible côté frontend
  const legacy = await scoreImageWithGemini(imageBase64, category, subCategory, context);
  return { scores: convertLegacyToEvaluationScores(legacy), isQuantum: false };
}
```

### Preuve code — scores synthétiques produits par le fallback

`convertLegacyToEvaluationScores` (enhancementScoring.ts:15-57) :

```ts
subScores: {
  osteological: identity + 0.2,       // ← SYNTHÉTIQUE
  skin_texture: identity - 0.3,       // ← SYNTHÉTIQUE
  skin_tone: identity,                // ← SYNTHÉTIQUE
  feature_fidelity: identity - 0.1   // ← SYNTHÉTIQUE
}
// idem pour les 12 autres sous-critères
```

Quand `scoreImageSmart` retourne `isQuantum: false`, les **16 sous-critères sont des valeurs synthétiques** dérivées de 4 scores legacy — pas des mesures Gemini réelles.

### Preuve code — isQuantum transmis dans le SSE

enhance-image/index.ts:3333 :
```ts
isQuantum,   // ← présent dans le scores object envoyé via SSE
```

enhance-image/index.ts:3923 :
```ts
scores: scores,   // ← isQuantum est dans ce payload
```

`SSEVariantData` (enhancement.ts:339) :
```ts
isQuantum?: boolean;   // ← champ existe dans le type
```

### Preuve code — aucune distinction visuelle dans le QuantumPanel

VariantCarousel.tsx:497 :
```tsx
{variantData?.quantum && openQuantumPanel === idx && (
  <div ...>
    <p>✦ 16-criteria quantum detail</p>
    {/* aucune vérification de variantData?.isQuantum */}
  </div>
)}
```

`isQuantum` est présent dans les types, transmis dans le SSE, stocké dans `variant.scores` — mais **jamais utilisé pour distinguer les sous-critères synthétiques des vrais dans le QuantumPanel**.

### Impact utilisateur

L'utilisateur voit "✦ 16-criteria quantum detail" avec 16 scores précis (ex: osteological: 7.2, depth_bokeh: 6.4) alors que ces valeurs peuvent être entièrement synthétiques. Il prend des décisions de refinement basées sur de la fiction.

### Fréquence

Conditionnelle — se déclenche si Gemini Flash est flaky (timeout, 503, 429). Ces erreurs transientes ont été observées en prod. Non systématique mais possible plusieurs fois par heure en période de charge.

### Verdict

**PROVEN CODE BEHAVIOR — observabilité nulle prouvée.** `isQuantum` existe mais n'est jamais utilisé en affichage. Fix P0 : utiliser `isQuantum` pour badger "Estimated" sur le QuantumPanel. Fix complet : propager `score_source` dans l'UI.

---

## Axe C — isEstimated hardcodé affiché comme réel {#axe-c}

**Score : 5/10 🟠 INSUFFISANT (rare mais non détectable)**  
**Classification : PROVEN CODE — fallback de dernier recours, rare**

### Preuve code

enhance-image/index.ts:3214-3224 :
```ts
const variantFallbackOffset = i * 0.1;
let scores = {
  final_score: 7.0 + variantFallbackOffset,           // 7.0, 7.1, 7.2, 7.3
  identity_preservation: 8.0 - variantFallbackOffset,
  technical_quality: 7.0 + variantFallbackOffset * 0.5,
  aesthetic_appeal: 7.0 + variantFallbackOffset * 0.3,
  theme_relevance: 7.0 + variantFallbackOffset * 0.2,
  isEstimated: true,
  improvement_delta: 0,
};
// ...
try {
  // scoring Gemini (quantum + retry + legacy fallback)
} catch (scoreErr) {
  console.warn(`⚠️ Scoring failed, using variant-specific fallback`);
  // ← scores reste à {7.0-7.3, isEstimated: true}
}
```

enhance-image/index.ts:3345 :
```ts
if (detailLevel !== 'standard' && preUpscaleUrl && scores.identity_preservation < 8.0 && !scores.isEstimated) {
```

**`isEstimated` est utilisé côté BACKEND** pour conditionner la logique d'upscale. Il est transmis dans le SSE via `scores: scores`.

### Preuve code — aucune distinction UI pour isEstimated

`SSEVariantData` (enhancement.ts) : `isEstimated` n'est **pas** dans l'interface SSEVariantData (seul `isQuantum?: boolean` est présent à la ligne 339).

`VariantScoreData` (VariantCarousel.tsx:37) : pas d'`isEstimated` dans l'interface locale.

**`isEstimated` est donc perdu lors du parsing SSE côté frontend** — jamais stocké, jamais affiché.

### Garde côté backend existant (raffinement)

enhance-image/index.ts:649 :
```ts
if (storedParent && storedParent.isQuantum === false) {
  return refineError(409, 'REFINE_PARENT_SCORE_ESTIMATED', ...);
}
```

Le backend bloque le refinement si `isQuantum: false`. Mais `isEstimated: true` et `isQuantum: false` sont deux états distincts — `isEstimated` (fallback total) n'est pas `isQuantum: false` (fallback legacy Gemini partiel). Le guard porte sur `isQuantum`, pas `isEstimated`.

### Impact utilisateur

Si ALL Gemini scoring échoue (API down, clé expirée) : 4 variants affichent 7.0/7.1/7.2/7.3 avec `improvement_delta: 0`. L'utilisateur ne peut pas distinguer ces scores des vrais. Cas rare mais non détectable sans accès aux logs Dashboard.

### Fréquence

**Rare** — nécessite que quantum ET retry ET legacy scoring échouent tous. Cependant vérifiable en production via `console.warn("[Variant N] ⚠️ Scoring failed"` dans les logs Dashboard.

### Verdict

**PROVEN CODE — last resort, rare.** Impact limité par la rareté. Fix P1 : ajouter `isEstimated` à `SSEVariantData` + badge UI "Score estimé". Non bloquant launch mais dette observabilité.

---

## Axe D — variantScores Map gelée après refinement {#axe-d}

**Score : 2/10 🔴 CRITIQUE (bug prouvé)**  
**Classification : PROVEN BUG**

### Preuve code — unique appel à setVariantScores

```bash
$ grep -n "setVariantScores" src/hooks/useEnhancementGeneration.ts
96:  setVariantScores: React.Dispatch<...>
806:  ctx.setVariantScores(scoreMap)   ← UNIQUE appel dans tout le fichier
```

`setVariantScores` est appelé **exactement une fois**, dans le handler de complétion de génération initiale (ligne 806). Jamais dans le handler de complétion de refinement.

### Preuve code — handler refinement (lignes 1167-1178)

```ts
ctx.setEnhancedImages(prev => [...prev, {
  ...refinedVariant!,
  isRefinement: true,
  refinedFrom: variantIndex,
  ...
}]);
ctx.setRefinedVariants(prev => ({ ...prev, [variantIndex]: (prev[variantIndex] ?? 0) + 1 }));
ctx.setLastRefinementResult({ ... });
// ← AUCUN ctx.setVariantScores ici
```

### Impact par composant — table de cascade

| Composant | Lecture scores | Fallback variant.scores | Impact après refinement |
|-----------|---------------|------------------------|------------------------|
| `VariantCarousel.tsx:328` | `variantScores?.get(idx) \|\| variant.scores` | ✅ Oui | Affichage correct |
| `executeRefinement` ligne 958 | `ctx.variantScores.get(variantIndex)` | ✅ Oui (fix appliqué session) | Fix partiel — fallback ajouté |
| `bestVariantIndex` backend | `variantScoresCollector` (backend) | N/A | Backend calcule avant le refinement — **refined non inclus dans best-choice** |
| `Expert's Choice` frontend | `setBestVariantIndex(data.bestVariantIndex)` | N/A | `bestVariantIndex` SSE envoyé à la fin de génération initiale seulement — **refined jamais élu Expert's Choice** |
| `QuantumPanel` | `variantScores?.get(idx) \|\| variant.scores` | ✅ Oui | Affichage correct |
| `updatePayload.quantum_scores` ligne 782 | `tempImages.forEach(img => scoreMap.set(idx, img.scores))` | N/A | Appelé post-génération initiale seulement — **refined non sauvegardé en DB** |

### Confirmation : variantScoresCollector (backend)

enhance-image/index.ts:1712 :
```ts
const variantScoresCollector: Array<{ index: number; final_score: number; scores: ... }> = [];
```

enhance-image/index.ts:3352 :
```ts
variantScoresCollector.push({ index: i, final_score: scores.final_score || 0, scores });
```

Ce collector est utilisé UNIQUEMENT pendant la génération initiale (la boucle `for (let i = 0; i < iterations; i++)`). Le refinement est un call séparé — `variantScoresCollector` n'existe pas dans le scope refinement. `bestVariantIndex` est donc **structurellement aveugle aux variants raffinés**.

### Impact utilisateur

1. **Expert's Choice ne peut jamais pointer vers un variant raffiné** — même si le refined a le meilleur score de la session
2. **DB `quantum_scores`** ne contient pas les scores du refined variant
3. **`variantScores.get(refinedIdx)`** retourne `undefined` → tout composant sans fallback explose silencieusement

### Risque React — stale closure sur `ctx.enhancedImages.length`

Si l'index du nouveau variant est calculé comme `ctx.enhancedImages.length` dans la closure au moment du call, cet index peut être stale si plusieurs setEnhancedImages sont en flight. **Solution sûre : calculer `newVariantIndex` dans le callback `setEnhancedImages(prev => ...)` en utilisant `prev.length`.**

### Verdict

**PROVEN BUG — systématique.** Chaque refinement laisse `variantScores` stale. Fix P0 — index sûr via `prev.length` dans callback setState.

---

## Axe E — Cross-checks modules adjacents {#axe-e}

**Score : 6/10 🟠**

### E1 — Audit adjacent : isEnhanced guards manquants (Theme + Aesthetics)

Rapport AUDIT_SCORING_SUBCRITERIA_ENHANCED_2026-06-13.md (même session) :

| Issue | Fichier:ligne | Status |
|-------|--------------|--------|
| Depth/Bokeh : "realistic f-stop" pénalise IA synthetic | aiClient.ts:723 | 🔴 Non corrigé |
| Background Logic : "contextually coherent" ≠ qualité visuelle | aiClient.ts:717 | 🔴 Non corrigé |
| Visual Pop : standard absolu vs relatif | aiClient.ts:725 | 🟠 Sous-optimal |

**Ce rapport identifie la couche de scoring la plus directement actionnable** — 3 descriptions de critères qui pénalisent l'amélioration IA. Ces fixes sont synergiques avec la mission actuelle et doivent être inclus dans la même vague d'approbation.

### E2 — isQuantum dans la DB

useEnhancementGeneration.ts:779 :
```ts
isQuantum: img.scores.isQuantum ?? true,
```

`?? true` = en l'absence de la valeur, `isQuantum` est assumé `true` en DB. Cela signifie que des scores legacy-fallback sauvegardés peuvent être incorrectement marqués `isQuantum: true` dans `history.quantum_scores`. Le guard de refinement backend (ligne 649) qui bloque les `isQuantum: false` est donc partiellement contourné.

### E3 — `body.originalScore` provenance

Le delta initial dépend de `body.originalScore` (score analyze-image). Ce score n'est **pas re-vérifié côté backend** — il est accepté tel quel du payload frontend. Si le frontend envoie un `originalScore` erroné (ou null), `improvement_delta` sera faux. Faible risque (score validate at FE) mais worth noting.

### E4 — Loi 3 et scoring pipeline

PROMPT_UNIVERSAL_INSTRUCTIONS.md:2216 : "INTERDIT de modifier le pipeline de scoring (scoreImageSmart, scoreImageWithGemini)."

Cette loi s'applique à la **structure du pipeline** (chaîne d'appels, format de retour). Elle ne s'applique pas à :
- La modification des **descriptions de critères** dans le prompt Gemini (c'est la surface actionnable de l'Axe E1/AUDIT_SUBCRITERIA)
- La modification du **frontend state management** post-scoring (Axe D)
- L'ajout d'un **badge UI** basé sur `isQuantum` (Axe B)

**Interprétation stricte** : les fixes P0-A (variantScores) et P0-B (transparence) ne violent pas la Loi 3. Les fixes aiClient.ts (descriptions critères) touchent le contenu du prompt mais pas la structure pipeline — à valider avec l'utilisateur.

---

## Synthèse Globale — Scorecard {#synthese}

| Axe | Score | Status | Classification | Impact |
|-----|-------|--------|---------------|--------|
| A — Scoring initial sans original | 4/10 | 🔴 | PROVEN DESIGN LIMITATION | Systématique — biais delta inter-contextes |
| B — Fallback quantum→legacy silencieux | 3/10 | 🔴 | PROVEN CODE BEHAVIOR | Conditionnel — QuantumPanel montre du faux |
| C — isEstimated last-resort | 5/10 | 🟠 | PROVEN CODE (rare) | Rare — scores hardcodés 7.0-7.3 |
| D — variantScores Map gelée | 2/10 | 🔴 | PROVEN BUG | Systématique — Expert's Choice aveugle aux refined |
| E — Cross-checks (isEnhanced, DB, Loi 3) | 6/10 | 🟠 | SIGNAL multiple | Synergique avec AUDIT_SUBCRITERIA |

**Score moyen : 4/10 🔴 CRITIQUE**

### Comparaison avec audits précédents

| Rapport | Date | Score scoring | Note |
|---------|------|--------------|------|
| RAPPORT_QUANTUM_SCORING_AUDIT.md | 2026-04-14 | 9/10 (pipeline) | Audit pipeline architecture — scoring fonctionnel |
| AUDIT_SCORING_SUBCRITERIA | 2026-06-13 | 5/10 (prompt) | isEnhanced guards manquants Theme/Aesthetics |
| **Ce rapport** | **2026-06-13** | **4/10 (reliability)** | State management + transparence + design limitation |

L'audit 2026-04-14 notait "pipeline fonctionnel 9/10" — correct sur l'architecture. Les 4/10 actuels reflètent une couche différente : fiabilité du state, observabilité, et biais structurel dans les deltas.

---

## Plan 30 TO 3 {#plans}

*10+ plans simulés mentalement, réduits aux 3 avec meilleur ratio impact/risque/effort.*

### Option A — Chirurgicale Frontend : P0 immédiat (RECOMMANDÉE) ✅

**Principe :** Corriger le bug prouvé D (variantScores Map) + ajouter la transparence B (badge isQuantum) en touches frontales minimes.

**Modifications :**

**A1 — variantScores Map (useEnhancementGeneration.ts) :**
```ts
// Dans le handler refinement, juste après setEnhancedImages
ctx.setEnhancedImages(prev => {
  const newVariantIndex = prev.length;  // index sûr via prev
  if (refinedVariant!.scores) {
    ctx.setVariantScores(scores => new Map([
      ...scores,
      [newVariantIndex, refinedVariant!.scores as VariantScoreData]
    ]));
  }
  return [...prev, { ...refinedVariant!, isRefinement: true, refinedFrom: variantIndex, ... }];
});
```

**A2 — Badge isQuantum (VariantCarousel.tsx) :**
```tsx
{variantData?.quantum && openQuantumPanel === idx && (
  <div>
    <p>✦ 16-criteria quantum detail</p>
    {variantData?.isQuantum === false && (
      <span className="text-xs text-amber-500">⚠️ Estimated (Gemini fallback)</span>
    )}
  </div>
)}
```

**A3 — isEstimated dans SSEVariantData (enhancement.ts) :**
Ajouter `isEstimated?: boolean` à `SSEVariantData` pour permettre future distinction UI.

**Fichiers :** `src/hooks/useEnhancementGeneration.ts`, `src/components/VariantCarousel.tsx`, `src/types/enhancement.ts`  
**Lignes touchées :** ~1174, ~502, ~339  
**Score Impact/Risque/Maintenabilité : 9/2/9**  
**Effort :** ~45 min  
**Rollback :** Revert 3 fichiers frontend — aucun impact backend, aucune migration DB

---

### Option B — Structurelle : P0+P1 combinés

**Principe :** Option A + correction des descriptions Depth/Bokeh, Background Logic, Visual Pop dans `aiClient.ts` (AUDIT_SUBCRITERIA P0.1-P0.3).

**Modifications supplémentaires :**
- `aiClient.ts:717` — Background Logic guard isEnhanced
- `aiClient.ts:723` — Depth/Bokeh guard isEnhanced  
- `aiClient.ts:725` — Visual Pop guard isEnhanced

**Score Impact/Risque/Maintenabilité : 9/4/8**  
**Effort :** ~1h30  
**Note :** `aiClient.ts` est un God Module (4481 lignes) — modifications Range uniquement (±30 lignes). Loi 3 s'applique au pipeline, pas aux descriptions de critères. Valider avec utilisateur.

---

### Option C — Observabilité pure

**Principe :** Ne rien changer à la logique. Ajouter uniquement des marqueurs de scoring source dans l'UI et les logs.

**Modifications :**
- `SSEVariantData` : ajouter `score_source: "quantum" | "legacy_fallback" | "estimated"`
- `VariantCarousel` : badge discret sur QuantumPanel
- `useEnhancementGeneration.ts` : ne pas update `variantScores` — juste loguer

**Score Impact/Risque/Maintenabilité : 5/1/9**  
**Effort :** ~30 min  
**Verdict rejeté :** Ne corrige pas le bug D (variantScores stale). Expert's Choice reste aveugle. Observabilité sans correction = half-measure.

---

### Pourquoi Option A est recommandée

| Critère | A | B | C |
|---------|---|---|---|
| Corrige bug D (variantScores) | ✅ | ✅ | ❌ |
| Corrige opacité B (badge) | ✅ | ✅ | ✅ |
| Touche God Module (aiClient) | ❌ | ⚠️ | ❌ |
| Expert's Choice voit les refined | ✅ | ✅ | ❌ |
| Risque scoring regression | Nul | Faible | Nul |
| Nécessite approbation élargie | Non | Oui | Non |

**A est un subset isolable de B.** Si l'utilisateur approuve ensuite les aiClient changes (Axe E1/AUDIT_SUBCRITERIA), ils s'appliquent dessus sans conflict.

---

## Matrice Pareto {#pareto}

### P0 — Urgent (< 1h)

| # | Action | Fichier:ligne | Effort | Impact | Classification |
|---|--------|--------------|--------|--------|---------------|
| P0-A | variantScores update après refinement | `useEnhancementGeneration.ts:1174` | 20 min | Expert's Choice inclut refined | PROVEN BUG |
| P0-B | Badge `isQuantum: false` dans QuantumPanel | `VariantCarousel.tsx:502` | 15 min | User sait quand scores synthétiques | PROVEN OPACITÉ |
| P0-C | Ajouter `isEstimated?` dans SSEVariantData | `enhancement.ts:339` | 5 min | Prépare futur badge isEstimated | OBSERVABILITÉ |

### P1 — Sprint suivant (< 2h — nécessite approbation séparée)

| # | Action | Fichier:ligne | Effort | Impact |
|---|--------|--------------|--------|--------|
| P1.1 | Guard isEnhanced Depth/Bokeh | `aiClient.ts:723` | 15 min | +0.125 score final moyen |
| P1.2 | Guard isEnhanced Background Logic | `aiClient.ts:717` | 15 min | +0.05-0.10 |
| P1.3 | Guard isEnhanced Visual Pop | `aiClient.ts:725` | 10 min | +0.05 |
| P1.4 | Badge `isEstimated` visible | `VariantCarousel.tsx` | 20 min | Complète P0-C |

### P2 — Vague future (architecture scoring)

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| P2.1 | Option B — Injecter before-scores dans scoring Gemini (Axe A fix structurel) | 3-4h | Delta truly relative |
| P2.2 | Recalibrer `analysis-image` et `enhance-image` sur le même prompt scoring | 2h | Calibration croisée |
| P2.3 | Validation bench automatisée (20 images, 3 runs) | 3h | Mesure objective des gains |

---

## MISSION STATUS

```
Rapport d'audit :        ✅ Produit (Phase 1.5 terminée)
Planification 30→3 :     ✅ Terminée (Phase 2)
Autorisation P0 :        ⏳ En attente
Autorisation P1 :        ⏳ En attente (séparée — touche aiClient.ts)
Implémentation autorisée : ❌ Non

Prochaine action possible : Approbation P0 (A + B + C) par l'utilisateur
Split recommandé :
  P0-A/B/C : useEnhancementGeneration.ts + VariantCarousel.tsx + enhancement.ts (frontend only)
  P1.1-1.3 : aiClient.ts — approbation séparée requise (God Module + Loi 3 interprétation)
```

---

*Rapport produit par Claude (Lead Architect) | 2026-06-13 | READ-ONLY — Phase 1.5 + Phase 2 livrées*  
*Audits adjacents : AUDIT_SCORING_SUBCRITERIA_ENHANCED_2026-06-13.md (P1.1-1.3)*
