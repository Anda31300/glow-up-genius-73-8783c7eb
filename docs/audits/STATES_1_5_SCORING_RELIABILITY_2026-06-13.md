# STATES 1–5 — SCORING RELIABILITY OVERHAUL
**Date :** 2026-06-13  
**Mission :** SCORING RELIABILITY OVERHAUL — Initial Scoring + Refinement Score State + Fallback Transparency  
**Protocol :** COMPLIANCE_PROTOCOL v2.0 — READ-ONLY PHASE  
**Rapport source :** `docs/audits/AUDIT_SCORING_RELIABILITY_2026-06-13.md`

---

## STATE 1 — Evidence Inventory

| # | Issue | Classification | Fréquence | Launch Blocker |
|---|-------|---------------|-----------|---------------|
| A | Scoring initial sans image originale | **PROVEN DESIGN LIMITATION** | Systématique 100% | NO |
| B | Fallback quantum→legacy silencieux | **PROVEN CODE BEHAVIOR** | Conditionnel (Gemini flaky) | NO |
| C | isEstimated last-resort invisible | **PROVEN CODE (rare)** | Rare | NO |
| D | variantScores Map gelée après refinement | **PROVEN BUG** | Systématique 100% | **YES** |

---

### Issue A — Scoring initial sans image originale

**Classification : PROVEN DESIGN LIMITATION**

**Code evidence :**

| Fichier | Ligne | Preuve |
|---------|-------|--------|
| `aiClient.ts` | 592-601 | `scoreImageWithQuantumScoring(imageBase64, ...)` — pas d'image originale en paramètre |
| `aiClient.ts` | 441-453 | `scoreImageWithGemini(imageBase64, ...)` — idem |
| `enhance-image/index.ts` | ~3244 | Appel avec variant généré uniquement |
| `enhance-image/index.ts` | 3330 | `improvement_delta = quantumScore - body.originalScore` |

**Problème :** `body.originalScore` vient de `analyze-image` (prompt A, image réelle). `quantumScore` vient de `enhance-image` (prompt B, image IA). Ces deux scorers utilisent des **contextes incompatibles** — Gemini pénalise structurellement les images IA (artefacts synthétiques, skin plasticity, background génératif).

**User-facing impact :** Delta peut être négatif même quand l'image est visuellement meilleure. Crédibilité du delta metric altérée.

**Fréquence :** Systématique — 100% des générations initiales.

**Risk :** Modéré. Score non inflé mais delta biaisé inter-contextes.

**Fix complexity :** HAUTE — changement signature God Module (aiClient.ts 4481L), cascade FE→BE, Loi 3 à interpréter.

**Launch blocker : NO** — comportement existant, users adaptés.

---

### Issue B — Fallback quantum→legacy silencieux

**Classification : PROVEN CODE BEHAVIOR — opacité prouvée**

**Code evidence :**

| Fichier | Ligne | Preuve |
|---------|-------|--------|
| `aiClient.ts` | 831-872 | `scoreImageSmart` — try quantum → retry → **silent catch** → `convertLegacyToEvaluationScores` |
| enhancementScoring.ts | 15-57 | `convertLegacyToEvaluationScores` — 16 sous-critères SYNTHÉTIQUES (ex: `osteological = identity + 0.2`) |
| `enhancement.ts` | 339 | `isQuantum?: boolean` EXISTE dans `VariantScoreData` ✅ mais jamais utilisé en affichage |
| `VariantCarousel.tsx` | 497 | `{variantData?.quantum && ...}` — affiche QuantumPanel sans vérifier `isQuantum` ⚠️ |

**Flux complet :**
```
scoreImageSmart → isQuantum: false → scores synthétiques
  ↓
enhance-image SSE → scores: { ..., isQuantum: false }
  ↓
useEnhancementGeneration.ts → variant.scores.isQuantum = false (stocké ✅)
  ↓
VariantCarousel → {variantData?.quantum && <Panel>} — isQuantum jamais vérifié ⚠️
  ↓
User voit "✦ 16-criteria quantum detail" avec 16 scores SYNTHÉTIQUES
```

**User-facing impact :** L'utilisateur prend des décisions de refinement sur des sous-scores qui sont des formules fixes, pas des mesures Gemini réelles.

**Fréquence :** Conditionnelle — erreurs Gemini (429, 503, timeout) observées en prod.

**Risk :** MOYEN — confiance utilisateur dans le panel.

**Fix complexity :** BASSE — utiliser `isQuantum` (déjà propagé) pour badger le panel ≈ 5 lignes.

**Launch blocker : NO** — mais dette confiance utilisateur.

---

### Issue C — isEstimated last-resort invisible

**Classification : PROVEN CODE (rare)**

**Code evidence :**

| Fichier | Ligne | Preuve |
|---------|-------|--------|
| `enhance-image/index.ts` | 3214-3224 | `scores = { final_score: 7.0+i*0.1, isEstimated: true }` — fallback de dernier recours |
| `enhance-image/index.ts` | 3345 | `if (!scores.isEstimated) {` — utilisé backend pour conditionner l'upscale |
| `enhance-image/index.ts` | 3923 | `scores: scores` — `isEstimated` EST dans le payload SSE |
| `enhancement.ts` | 320-349 | `VariantScoreData` — **`isEstimated` ABSENT du type** ⚠️ |

**Conséquence :** TypeScript interdit `variant.scores?.isEstimated` → champ perdu au parsing → jamais affiché → utilisateur voit 4 scores 7.0/7.1/7.2/7.3 indistinguables des scores réels.

**Fréquence :** RARE — nécessite quantum + retry + legacy scoring tous en échec.

**Risk :** FAIBLE (rare) mais 100% opaque quand déclenché.

**Fix complexity :** BASSE — ajouter `isEstimated?: boolean` à `VariantScoreData` + badge UI conditionnel.

**Launch blocker : NO.**

---

### Issue D — variantScores Map gelée après refinement

**Classification : PROVEN BUG**

**Code evidence :**

```bash
$ grep -n "setVariantScores" src/hooks/useEnhancementGeneration.ts
96:   setVariantScores: React.Dispatch<...>       ← déclaration
806:  ctx.setVariantScores(scoreMap)               ← UNIQUE APPEL — génération initiale seulement
```

**Handler refinement complete (lignes 1167-1178) :**
```ts
ctx.setEnhancedImages(prev => [...prev, { ...refinedVariant!, isRefinement: true, ... }])
ctx.setRefinedVariants(prev => ...)
ctx.setLastRefinementResult(...)
// ← AUCUN ctx.setVariantScores ici
```

**Backend — variantScoresCollector (ligne 1712-3352) :**
```ts
const variantScoresCollector = [];  // boucle génération initiale uniquement
variantScoresCollector.push({ index: i, ... });
// → bestVariantIndex = max(variantScoresCollector)
// ← JAMAIS alimenté par les refinements (call séparé)
```

**DB quantum_scores (ligne 762-787) :**
```ts
const quantumVariants = tempImages.map((img, idx) => ...)  // tempImages = initiale seulement
updatePayload.quantum_scores = { variants: quantumVariants }
// ← Refined variant quantum_scores JAMAIS sauvegardés en DB
```

**Cascade des impacts :**

| Composant | Comportement actuel | Impact |
|-----------|--------------------|----|
| `VariantCarousel.tsx:328` | Fallback `variantScores?.get(idx) \|\| variant.scores` | ✅ Affichage OK grâce au fallback |
| `executeRefinement` | Fix partiel `??` appliqué en session précédente | ✅ Ne crashe plus |
| `bestVariantIndex` | Frozen sur initial gen — `setBestVariantIndex` jamais rappelé | ⚠️ Expert's Choice aveugle aux refined |
| DB `quantum_scores` | `tempImages` only — refined non inclus | ⚠️ Scores refined perdus en DB |

**Fréquence :** SYSTÉMATIQUE — chaque refinement.

**Risk :** HAUT — Expert's Choice est une feature clé de confiance.

**Launch blocker : YES.**

---

## STATE 2 — 30→3 Solution Planning

**10+ plans simulés, réduits aux 3 meilleurs :**

| Plan simulé | Éliminé car |
|-------------|-------------|
| Block legacy fallback scoring | Détruit l'observabilité sans améliorer la fiabilité |
| Dashboard log markers only | Observable devtools only — user invisible |
| Headroom-adjusted score gain | Score inflation — interdit par mission |
| Mode-aware fulfillment metric séparé | Hors scope scoring reliability |
| Delta confidence score | Redondant avec P0-B transparency |
| Recalibrate scoring prompt seul | Hors scope + touche prompting system |
| Change weights by mode | Hors scope |
| Do nothing until post-launch | D est launch blocker |
| Expose score_source metadata only | Option C (observabilité seule) — ne corrige pas D |

---

### ✅ Option A — RECOMMANDÉE : Fix D + Transparency B+C, frontend only

**Périmètre :** `useEnhancementGeneration.ts` + `VariantCarousel.tsx` + `enhancement.ts`

- **Impact :** Expert's Choice devient vrai score compétitif incluant refined. QuantumPanel distingue quantum vs synthétique.
- **Risk :** NUL — zéro touch backend, scoring, prompts, providers, sacred files.
- **Files touched :** 3 fichiers frontend uniquement.
- **Rollback :** Revert 3 fichiers — aucun effet backend.
- **Launch urgency :** P0 pour D (launch blocker), P0 pour B+C (trust).
- **Pourquoi sélectionnée :** Corrige le seul launch blocker (D) + ajoute transparence (B+C) en touches minimales chirurgicales sans risque de cascade.
- **Pourquoi alternatives pires :** Option B ajoute aiClient.ts (God Module + Loi 3) dans le même batch — risque de cascade inutile pour un P0.

---

### Option B — Option A + aiClient.ts isEnhanced guards (P1 batch séparé)

**Périmètre :** Option A + `aiClient.ts:717,723,725` (Background Logic, Depth/Bokeh, Visual Pop)

- **Impact :** +0.2 à +0.4 sur final_score pour images IA de haute qualité.
- **Risk :** FAIBLE — God Module Grep+Range, Loi 3 : descriptions critères ≠ structure pipeline.
- **Launch urgency :** P1 — amélioration, non bugfix.
- **Pourquoi non sélectionnée pour P0 :** Couplage de risques différents (state bug + prompt tuning) dans le même commit.

---

### Option C — Observabilité pure (rejetée)

**Périmètre :** Badges seulement, zéro fix D.

- **Rejetée car :** Ne corrige pas le launch blocker D. Expert's Choice reste aveugle aux refined. Half-measure.

---

## STATE 3 — Decision Boundary

```
P0-A : variantScores Map update après refinement + bestVariantIndex recompute + DB update refined
  Fichier   : useEnhancementGeneration.ts:~1167
  Nature    : BUGFIX — state management React + DB async
  Loi 3     : ✅ hors pipeline scoring
  Blocker   : YES → priorité maximale

P0-B : Badge isQuantum === false dans QuantumPanel
  Fichier   : VariantCarousel.tsx:~502
  Nature    : OBSERVABILITÉ — utilise isQuantum déjà propagé
  Loi 3     : ✅ hors pipeline

P0-C : Ajouter isEstimated? dans VariantScoreData
  Fichier   : enhancement.ts:~340
  Nature    : TYPE SAFETY + OBSERVABILITÉ future
  Loi 3     : ✅ hors pipeline

P1   : aiClient.ts isEnhanced guards (Depth/Bokeh, Background, Visual Pop)
  Fichier   : aiClient.ts:717,723,725
  Nature    : SCORING CALIBRATION
  Loi 3     : Interprétation à valider (descriptions critères ≠ structure pipeline)
  Approbation SÉPARÉE requise — pas dans le même commit que P0

P2   : Comparative scoring (original + generated simultané)
  Nature    : ARCHITECTURE MAJEURE
  Loi 3     : Signature change God Module
  Ne pas implémenter dans cette session
```

**Règle appliquée :** P0 et P1 ne peuvent pas être dans le même commit.

---

## STATE 4 — Architecture Validation

### Trace P0-A — variantScores Map + bestVariantIndex + DB

**Flux complet après refinement SSE complete (~line 1167) :**

```
refinedVariant.scores ← VariantScoreData (isQuantum, quantum, final_score, etc.)
│
├─ ÉTAPE 1 — Calculer newVariantIndex
│    const newVariantIndex = ctx.enhancedImages.length
│    → SAFE : refinement séquentiel, aucun setState concurrent sur enhancedImages
│
├─ ÉTAPE 2 — Appender le variant raffiné
│    ctx.setEnhancedImages(prev => [...prev, { ...refinedVariant!, isRefinement: true, ... }])
│
├─ ÉTAPE 3 — Mettre à jour variantScores Map
│    ctx.setVariantScores(prev => new Map([...prev, [newVariantIndex, refinedVariant.scores]]))
│    → executeRefinement peut maintenant lire les scores du variant raffiné ✅
│    → Carousel variantScores?.get(idx) résout correctement ✅
│
├─ ÉTAPE 4 — Recompute bestVariantIndex client-side
│    const updatedMap = new Map([...ctx.variantScores, [newVariantIndex, refinedVariant.scores]]);
│    let maxScore = -1, maxIdx = null;
│    updatedMap.forEach((s, idx) => {
│      const v = s.final_score ?? s.score ?? 0;
│      if (v > maxScore) { maxScore = v; maxIdx = idx; }
│    });
│    if (maxIdx !== null) ctx.setBestVariantIndex(maxIdx);
│    → Expert's Choice badge se déplace vers refined si score > initial ✅
│    → Auto-scroll carousel via useEffect([carouselApi, bestVariantIndex]) ✅
│
└─ ÉTAPE 5 — DB update async (non-bloquant)
     if (ctx.historyId && !ctx.historyId.startsWith('temp-') && refinedVariant.scores?.quantum)
       supabase.from('history').update({ quantum_scores: { variants: [...existing, refinedEntry] } })
     → Pattern identique ligne 784 — async, non-bloquant ✅
     → Additive — ne détruit pas les variants initiaux ✅
```

**Questions critiques :**

| Question | Réponse |
|----------|---------|
| Refined variants participent à best-choice après fix ? | ✅ OUI — bestVariantIndex recalculé client-side |
| Variants originaux (0..N-1) inchangés ? | ✅ OUI — Map spread préserve toutes les entrées |
| Carousel fallback encore fonctionnel ? | ✅ OUI — `variantScores?.get \|\| variant.scores` reste intact |
| Index safe (pas de stale closure) ? | ✅ OUI — `ctx.enhancedImages.length` calculé avant setState, refinement séquentiel |
| DB update peut corrompre les variants initiaux ? | ✅ NON — spread `[...existing, refinedEntry]` est additif |
| Auto-scroll indésirable si refined est meilleur ? | ⚠️ COMPORTEMENT ATTENDU — à documenter |

---

### Trace P0-B — Badge isQuantum (transparence fallback)

**Flux complet :**

```
aiClient.ts:831-872  scoreImageSmart → { scores, isQuantum: false }
  ↓
enhance-image:3333   isQuantum inclus dans scores object ✅
  ↓
enhance-image:3923   scores: scores dans SSE variant event ✅
  ↓
useEnhancementGeneration.ts (~592)
  data.scores stocké tel quel → variant.scores.isQuantum = false ✅
  VariantScoreData.isQuantum?: boolean EXISTS (enhancement.ts:339) ✅
  ↓
VariantCarousel.tsx:497
  {variantData?.quantum && openQuantumPanel === idx && (
    // isQuantum JAMAIS vérifié ici ⚠️
  )}
```

**Fix (5 lignes dans VariantCarousel.tsx:~502) :**
```tsx
{variantData?.quantum && openQuantumPanel === idx && (
  <div ...>
    <p>✦ 16-criteria quantum detail</p>
    {variantData?.isQuantum === false && (
      <span className="text-xs text-amber-400 flex items-center gap-1">
        ⚠️ Estimated scores (Gemini fallback)
      </span>
    )}
    ...
  </div>
)}
```

**Distinction UI possible ? ✅ YES** — `isQuantum` est propagé bout-en-bout depuis le backend.

---

### Trace P0-C — isEstimated dans SSEVariantData

**Flux actuel :**

```
enhance-image:3222   isEstimated: true → dans scores object
  ↓
enhance-image:3923   scores: scores → SSE payload (isEstimated PRÉSENT dans le JSON) ✅
  ↓
useEnhancementGeneration.ts
  data.scores stocké tel quel → isEstimated dans le runtime object ✅
  MAIS TypeScript: VariantScoreData n'a pas isEstimated ⚠️
  → accès variant.scores?.isEstimated = TypeScript error
```

**Fix (1 ligne dans enhancement.ts:~340) :**
```ts
isQuantum?: boolean;
isEstimated?: boolean;   // ← ajouter
improvement_delta?: number;
```

**Distinct de isQuantum :**

| Flag | Signification | Fréquence |
|------|--------------|-----------|
| `isQuantum: false` | Gemini a répondu mais en mode legacy (4 scores) | Conditionnel |
| `isEstimated: true` | TOUS les scorers ont échoué — valeurs hardcodées 7.0-7.3 | Rare |

---

### Trace P1 — Comparative scoring (AUDIT ONLY)

```
enhance-image  original image = body.image (base64 ou URL — toujours disponible) ✅
               generated image = genResult.imageBase64 (disponible après génération) ✅
  ↓
  Appel actuel  : scoreImageWithQuantumScoring(generated, ...)
  Appel proposé : scoreImageWithQuantumScoring(original, ...) + (generated, ...)
  ↓
  Coût token    : 2× les appels Gemini scoring = 8 calls pour 4 variants
  Latence       : +3-6s par variant (parallel possible mais charge Gemini)
  Privacy       : image originale déjà envoyée à Gemini via analyze-image (acceptable)
  Loi 3         : touche signature scoreImageWithQuantumScoring → CONFIRMATION REQUISE
  Rollback      : difficile (signature change God Module 4481L)
```

**Verdict P1 : AUDIT ONLY.** Ne pas implémenter dans cette passe.

---

## STATE 5 — PRE-COMPLIANCE (Phase 2)

```
Mission         : SCORING RELIABILITY OVERHAUL — P0 only
Selected fix(es): P0-A full + P0-B + P0-C
```

### Règles concernées

| Règle | Statut | Justification |
|-------|--------|---------------|
| Loi 3 — Zero Déconstruction | ✅ SAFE | Aucun touch pipeline scoring (`scoreImageSmart`, `scoreImageWithGemini`) |
| SIGNAL ≠ VIOLATION | ✅ | Issues A/B/C/D classifiées avec preuves code:ligne |
| Règle de Véracité | ✅ plan | `tsc --noEmit` prévu avant commit — Runtime ⚠️ Non vérifié |
| God Module Grep+Range | ✅ | `enhance-image/index.ts` et `aiClient.ts` NON TOUCHÉS |
| Sacred files | ✅ | `universalMatrix.ts`, `goldenMasterPrompt.ts`, `faithfulEngine.ts` NON TOUCHÉS |
| No scoring inflation | ✅ | Fix = state management + badge — aucune modification de valeur score |
| No implicit approval | ✅ | Implémentation bloquée ici jusqu'à approbation explicite |

### Fichiers impactés

| Fichier | Lignes cibles | Changement |
|---------|--------------|------------|
| `src/hooks/useEnhancementGeneration.ts` | ~1167-1190 | `setVariantScores` + `setBestVariantIndex` + DB update refined |
| `src/components/VariantCarousel.tsx` | ~497-512 | Badge `isQuantum === false` dans QuantumPanel |
| `src/types/enhancement.ts` | ~340 | Ajout `isEstimated?: boolean` dans `VariantScoreData` |

### Risk matrix

| Risque | Probabilité | Mitigation |
|--------|-------------|------------|
| Stale closure sur `newVariantIndex` | FAIBLE | Calculé avant setState, refinement séquentiel |
| `bestVariantIndex` auto-scroll indésirable | MOYEN | Comportement attendu et souhaitable — à documenter |
| DB update race condition | TRÈS FAIBLE | Pattern async non-bloquant — identique ligne 784 |
| Badge sur `isQuantum: false` légitime | FAIBLE | Conditionnel `=== false` strict, jamais sur `undefined` |
| TypeScript error nouveau champ | NUL | Champ optionnel `?` — non-breaking |

### Regression matrix

| Dimension | Risque | Verdict |
|-----------|--------|---------|
| Backend | Aucun touch | ✅ SAFE |
| Frontend — génération initiale | `setVariantScores` initial path inchangé | ✅ SAFE |
| Frontend — refinement | Ajout calls, aucune suppression | ✅ SAFE |
| Database | Update async additive | ✅ SAFE |
| SSE format | Non touché | ✅ SAFE |
| Prompting | Non touché | ✅ SAFE |
| Billing | Non touché | ✅ SAFE |
| Auth | Non touché | ✅ SAFE |
| i18n | Non touché | ✅ SAFE |

### Plan de protection

1. `node_modules/.bin/tsc --noEmit` — zéro erreur avant commit
2. Test manuel dev : générer 4 variants → refiner 1 → vérifier Expert's Choice badge se déplace vers le refined s'il a le meilleur score
3. Vérifier DB `history.quantum_scores.variants` contient l'entrée refined après refinement
4. Vérifier que QuantumPanel badge n'apparaît PAS sur les variants quantum normaux (isQuantum=true ou undefined)

### Rollback

Revert 3 fichiers frontend uniquement. Aucun effet backend. DB update additive — les entrées refined peuvent rester sans casser quoi que ce soit.

### Validation levels prévus

```
Architecture :  ✅ Validé (trace complète effectuée dans STATE 4)
TypeScript :    ⚠️ À valider (tsc --noEmit post-implémentation)
Build :         ⚠️ À valider (vite build)
Runtime :       ⚠️ Non vérifié (test manuel en dev)
E2E :           ⚠️ Non vérifié
Production :    ⚠️ Non vérifié (CI auto-deploy sur push main)
```

---

## EXECUTION AUTHORITY GATE

```
USER VALIDATION CHECK

Mission choisie              : SCORING RELIABILITY OVERHAUL P0
Validation explicite reçue   : NO ← EN ATTENTE

MISSION STATUS

Rapport Phase 1.5            : ✅ docs/audits/AUDIT_SCORING_RELIABILITY_2026-06-13.md
États 1–5                    : ✅ ce document
Planification terminée       : ✅
Architecture validée         : ✅
Autorisation P0              : ⏳ En attente
Autorisation P1 (séparée)   : ⏳ En attente
Implémentation autorisée     : ❌ Non

Choix à faire par l'utilisateur :
  1. Approuver P0-A full (variantScores + bestVariantIndex + DB update refined)
     ou P0-A minimal (variantScores seulement, sans bestVariantIndex ni DB)
  2. Approuver P0-B (badge isQuantum dans QuantumPanel)
  3. Approuver P0-C (isEstimated?: boolean dans VariantScoreData)
  4. Différer P1 (aiClient.ts guards) — approbation séparée requise dans une session distincte
```

---

*Document produit en phase READ-ONLY — aucun code écrit, aucun commit, aucun push.*  
*Rapport source : `docs/audits/AUDIT_SCORING_RELIABILITY_2026-06-13.md`*  
*Protocole appliqué : COMPLIANCE_PROTOCOL v2.0 + MASTER_MISSION_PROTOCOL Phase 1.5/2*
