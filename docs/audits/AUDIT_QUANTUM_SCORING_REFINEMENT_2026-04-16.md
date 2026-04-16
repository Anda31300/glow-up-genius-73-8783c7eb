# AUDIT FORENSIQUE — Quantum Scoring & Refinement Pipeline

**Date**: 2026-04-16
**Auteur**: Claude (Opus 4.6)
**Scope**: Quantum scoring display, refinement badge, top-3 weakness targeting effectiveness
**Methodologie**: 4 agents paralleles + investigation manuelle ciblée (~260k tokens d'exploration)
**Mode**: READ-ONLY (audit uniquement, pas d'execution)

---

## Table des Matières

1. [Axe A — Blue Circle Refinement Badge](#axe-a)
2. [Axe B — Top-3 Weakness Targeting Pipeline](#axe-b)
3. [Axe C — Refinement Prompt Effectiveness](#axe-c)
4. [Axe D — SSE Data Flow & State Management](#axe-d)
5. [Synthèse Globale — Scorecard](#scorecard)
6. [Plan 30 TO 3](#plan)
7. [Matrice Pareto](#pareto)

---

<a name="axe-a"></a>
## Axe A — Blue Circle Refinement Badge 🔴 4/10

### Inventaire Factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Badge render logic | ✅ Code présent | VariantCarousel.tsx:332-342 | 3 conditions: `isRefinement && improvement_delta !== undefined && !== 0` |
| Backend delta calculation | ✅ Correct | enhance-image/index.ts:2245 | `quantumScores.final_score - previousVariantScore` |
| SSE transmission | ✅ Delta inclus | enhance-image/index.ts:2650 | `scores: scores` inclut `improvement_delta` |
| Frontend injection | ✅ isRefinement set | useEnhancementGeneration.ts:1114-1119 | Spread + `isRefinement: true` |
| Fallback scores | 🔴 **NO improvement_delta** | enhance-image/index.ts:2204-2211 | Si scoring échoue → `improvement_delta` = **undefined** → badge invisible |
| CSS overflow | ⚠️ CarouselContent | carousel.tsx:139 | `overflow-hidden` mais badge dans les limites |

### Analyse Critique

**Le code est complet et correct dans TOUTES les couches.** L'implémentation est propre:
- Backend calcule `improvement_delta` (line 2245) correctement
- SSE transmet les scores (line 2650) avec `quantum` et `improvement_delta`
- Frontend injecte `isRefinement: true` (line 1116) sur le variant raffiné
- Badge rend conditionnellement (line 333) avec 3 conditions

**MAIS 3 causes probables d'invisibilité:**

1. **Scoring failure silencieux** (P0 — plus probable):
   Si `scoreImageSmart()` throw (timeout Gemini, quota API, image corrompue), le catch à line 2251-2253 utilise les fallback scores (line 2204-2211) qui n'incluent PAS `improvement_delta` ni `quantum`. Le badge a besoin de `improvement_delta !== undefined` → INVISIBLE.

2. **Delta = 0.0 après arrondi 0.5** (P1):
   `clamp()` dans `validateEvaluationScores` arrondit au 0.5 le plus proche. Si parent = 7.5 et raffiné = 7.5 après arrondi → `improvement_delta = 0.0` → badge condition `!== 0` → INVISIBLE.

3. **Confusion UX — position dans le carousel** (P2):
   Le variant raffiné est AJOUTÉ en fin de liste (`prev => [...prev, refinedVariant]`). Le carousel trie par score (line 262-277). Si le variant raffiné a un meilleur score, il monte dans le tri. Mais l'utilisateur pourrait ne pas le repérer parmi les 4 variants + 1 raffiné.

### Impact Utilisateur

L'utilisateur paie 1 crédit pour le refinement → le variant raffiné apparaît → AUCUN feedback visuel sur l'amélioration obtenue. L'utilisateur doit COMPARER MENTALEMENT les scores pour évaluer le gain. **C'est un échec UX critique pour une feature payante.**

### Cross-check

- Frontend tsc --noEmit: PASS ✅
- VariantScoreData.improvement_delta: Type `number | undefined` ✅
- SSEVariantData.isRefinement: Type `boolean | undefined` ✅
- calculateRefinementGoal → executeRefinement → setEnhancedImages: Chain complète ✅

---

<a name="axe-b"></a>
## Axe B — Top-3 Weakness Targeting Pipeline 🟡 6/10

### Inventaire Factuel

| Étape | Élément | Fichier:ligne | Status |
|-------|---------|---------------|--------|
| 1. Identification | `calculateRefinementGoal()` sort + slice(0,3) | enhancementScoring.ts:156-166 | ✅ Top 3 identifiés |
| 2. Filtre seuil | `AUTOPILOT_THRESHOLD = 8.5` | scoringConstants.ts:12 | 🟠 Filtre agressif |
| 3. Transmission | `secondaryRefinementGoals` dans body | useEnhancementGeneration.ts:1003 | ✅ Envoyé au backend |
| 4. Réception | `body.secondaryRefinementGoals` | enhance-image/index.ts:281 | ✅ Reçu |
| 5. Primary prompt | 16 blocs chirurgicaux (15-20 lignes) | faithfulEngine.ts:85-481 | ✅ Très détaillé |
| 6. Secondary prompt | 1 ligne générique par goal | faithfulEngine.ts:484-490 | 🔴 Sous-détaillé |
| 7. Intensity mapping | ONLY primary goal → intensity | enhance-image/index.ts:1797-1837 | 🔴 Secondaires ignorés |
| 8. Quantum directive | Per-technician vocabulary | signatureBlend.ts:1350-1398 | ✅ Spécialisé |

### Analyse Critique — Disproportion Primary vs Secondary

**Le problème central est la DISPROPORTION entre primary et secondary goals.**

**Primary goal** (1 seul) reçoit:
- 15-20 lignes de prompt chirurgical avec vocabulaire physique SOTA
- Override d'intensité (subtle/balanced/intense selon le type)
- ÉTAGE -1 (priorité maximale dans la pile de prompt)
- Vocabulaire per-technician via quantum directive

**Secondary goals** (2 max) reçoivent:
- 1 SEULE ligne générique: `[SECONDARY TARGET 2]: SKIN_TEXTURE (6.2/10) — Skin over-smoothed`
- PAS d'override d'intensité
- Instruction floue: "Apply corrective measures to ALL targets. Primary 50%, secondary 25% each."

**Conséquence**: Le modèle d'image reçoit un signal FORT pour la faiblesse primaire et des signaux FAIBLES pour les secondaires. Résultat: la faiblesse primaire s'améliore, les secondaires restent inchangées.

### Filtre AUTOPILOT_THRESHOLD = 8.5

```typescript
// enhancementScoring.ts:160
const secondaryGoals = sorted.slice(1, 3)
  .filter(c => c.score < AUTOPILOT_THRESHOLD)  // 🚩 Seulement < 8.5
```

**Problème**: Si les scores 2e et 3e plus faibles sont 8.6 et 8.7, `secondaryGoals` = [] (vide). Seul le primary (potentiellement 5.0) est ciblé.

**Impact**: Pour un variant avec Identity=7.0, Theme=8.6, Aesthetics=8.7, Technical=8.8 → le refinement ne cible QUE l'identité. Les 3 secondaires sont silencieusement abandonnés.

### Evidence POUR l'efficacité

| Preuve | Détail |
|--------|--------|
| 16 blocs chirurgicaux | Chaque weakness type a un prompt dédié (85-481 in faithfulEngine.ts) |
| ÉTAGE -1 | Corrective pass = priorité maximale avant physics/style |
| Quantum directive | Per-technician vocabulary avec affinity matrix (signatureBlend.ts:1246-1339) |
| V25.0 fix | Quantum scores maintenant lus correctement (camelCase fix) |
| Dual signal | Corrective pass + quantum directive = 2 vecteurs indépendants |

### Evidence CONTRE l'efficacité

| Preuve | Détail |
|--------|--------|
| 1 ligne vs 20 lignes | Secondary goals = 1/20e de la spécificité du primary |
| Pas d'intensity override | Secondaires héritent l'intensité du primary |
| Seuil 8.5 | Scores bordeline (8.0-8.5) ne deviennent jamais secondaires si un score est < 8.0 |
| Pas de feedback loop | Aucune vérification post-refinement que les secondaires ont été adressés |
| Pas de visibilité UI | L'utilisateur ne voit JAMAIS quels goals secondaires sont ciblés |

---

<a name="axe-c"></a>
## Axe C — Refinement Prompt Effectiveness 🟡 7/10

### Architecture du Prompt Refinement

```
ÉTAGE -2: IRIS_PROTECTION (biometric lock)
ÉTAGE -1: correctivePassBlock ← REFINEMENT PRIMARY (15-20 lines)
                                 + SECONDARY (1 line each)
ÉTAGE 0:  GROUP_PRIORITY
ÉTAGE 1:  GEMINI_INTENT (recipe from analysis)
ÉTAGE 2:  PHYSICS ENGINE (lighting, exposure, moire)
ÉTAGE 2.5: DERIVATIVE_CONTEXT + QUANTUM DIRECTIVE (per-technician)
ÉTAGE 3:  ZONE_SYSTEM (signature blend technique)
ÉTAGE 4+: Security locks
```

### Analyse Critique

**Bien fait:**
- Le corrective pass est à ÉTAGE -1 = première chose lue par le modèle → priorité maximale
- Chaque goal (16 total) a un vocabulaire physique SOTA spécifique:
  - `fix_osteological`: "BIOMETRIC_LOCK = MAXIMUM RIGIDITY" + "JAW: Match original mandible angle"
  - `fix_skin_texture`: "V4_TEXTURE_RESTORER = ACTIVE" + "TEXTURE_PROJECTION = HIGH FREQUENCY"
  - `fix_sharpness`: "Apply f/5.6 optical deconvolution" (via quantum directive)
- Le `refinementDiagnosis` (texte libre du frontend) est injecté dans le prompt → contexte spécifique

**Insuffisant:**
- Le refinement force TOUJOURS `renderMode: 'faithful'` et `enhancementMode: 'subtle'` (enhance-image/index.ts:997-998). Même si l'utilisateur était en Creative mode.
- Les secondary goals n'ont PAS de prompt chirurgical dédié — ils sont résumés en 1 ligne
- Aucun mécanisme d'itération: si le primary goal n'est pas résolu après 1 refinement, l'utilisateur doit re-cliquer manuellement

### Verdicts par sous-composant

| Composant | Score | Justification |
|-----------|-------|---------------|
| Corrective pass block (primary) | 9/10 | 16 blocs SOTA, vocabulaire physique, priorité maximale |
| Quantum directive (per-technician) | 8/10 | 4 vocabulaires spécialisés, affinity matrix, v25.0 fixed |
| Secondary goals | 3/10 | 1 ligne générique, pas d'intensity, pas de prompt dédié |
| Intensity mapping | 5/10 | Primary drive only, secondaires ignorés |
| Mode override | 6/10 | faithful+subtle forcé — correct pour surgical but questionable for Creative users |

---

<a name="axe-d"></a>
## Axe D — SSE Data Flow & State Management 🟡 7/10

### Flux Complet (séquence)

```
User clicks "Refine" on variant #2 (score 7.8)
  ↓
calculateRefinementGoal(afterScores, afterScores, renderMode)
  → { goal: 'fix_osteological', diagnosis: '...', secondaryGoals: [...] }
  ↓
POST /functions/enhance-image {
  isRefinement: true,
  refinementGoal: 'fix_osteological',
  previousVariantScore: 7.8,
  secondaryRefinementGoals: [...]
}
  ↓ BACKEND
  ↓
Generate 1 variant (single iteration for refinement)
  ↓
Score: 8.1 (quantum-16)
  ↓
improvement_delta: 8.1 - 7.8 = +0.3
  ↓
SSE: { type: 'variant', scores: { ..., improvement_delta: 0.3, quantum: {...} } }
  ↓ FRONTEND
  ↓
refinedVariant = SSE data
  ↓
ctx.setEnhancedImages(prev => [...prev, {
  ...refinedVariant!,
  isRefinement: true,          ← injected
  refinedFrom: 2,              ← injected
  refinementGoal: 'fix_osteological' ← injected
}])
  ↓ UI RENDERS
  ↓
Badge: variant.isRefinement=true && variant.scores.improvement_delta=0.3 && !== 0
  → Blue circle: "+0.3"
```

### Gaps identifiés

| Gap | Détail | Impact | Fichier:ligne |
|-----|--------|--------|---------------|
| **G1**: Backend ne send pas isRefinement/refinedFrom | Frontend les injecte manuellement | Si le SSE handler standard traite le message → ces champs sont perdus | enhance-image/index.ts:2645 |
| **G2**: Fallback scores sans improvement_delta | Si scoring échoue → improvement_delta undefined → badge invisible | Badge invisible pour refinement si scoring fail | enhance-image/index.ts:2204-2211 |
| **G3**: Double calcul du delta | Backend: `improvement_delta` in scores. Frontend: `improvementDelta = newFinal - prevFinal` | Deux sources de vérité indépendantes | enhance-image/index.ts:2245 vs useEnhancementGeneration.ts:1074 |
| **G4**: Pas de persistence du criterion delta | `lastRefinementResult.delta` (criterion-level) est en state React uniquement | Perdu au refresh | useEnhancementGeneration.ts:1121 |
| **G5**: Refined variant index | `variantIndex: 0` dans SSE (backend) vs position dans l'array (frontend) | Index mismatch potentiel dans le scoring Map | enhance-image/index.ts:2647 |

---

<a name="scorecard"></a>
## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire Clé |
|-----|-------|--------|-----------------|
| A — Blue Circle Badge | 4/10 | 🔴 | Code complet mais 3 causes d'invisibilité non traitées |
| B — Top-3 Weakness Targeting | 6/10 | 🟡 | Primary excellent, secondaries sous-utilisés |
| C — Prompt Effectiveness | 7/10 | 🟡 | Architecture solide, secondary gaps |
| D — SSE Flow | 7/10 | 🟡 | Flux fonctionnel, 5 gaps identifiés |
| **GLOBAL** | **6.0/10** | **🟠** | — |

**Mise en perspective**: V25.0 a corrigé la cécité quantum (sub_scores vs subScores). V25.1 a ajouté le multi-criteria top-3. Mais l'implémentation des secondaires est restée superficielle.

---

<a name="plan"></a>
## Plan 30 TO 3

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ): Hardening Badge + Secondary Amplification |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort-Valeur: 9/10    |
|   Pourquoi: Fix le P0 (badge invisible) + améliore P1        |
|     (secondaires inefficaces) en une seule passe              |
|   Fichiers:                                                   |
|     1. enhance-image/index.ts (~2204): fallback improvement_delta |
|     2. faithfulEngine.ts (~484): secondary prompt amplification|
|     3. VariantCarousel.tsx (~333): badge fallback display      |
|   Risques: Prompts plus longs → latence API marginalement +   |
+-------------------------------------------------------------+
| PLAN B: Badge Fix Only (Minimal)                              |
|   Impact: 5/10 | Faisabilité: 10/10 | Effort-Valeur: 6/10   |
|   Pourquoi: Fix UNIQUEMENT le badge, ne touche pas les       |
|     secondaires. Rapide mais n'améliore pas le refinement.    |
|   Fichiers: enhance-image/index.ts, VariantCarousel.tsx       |
|   Risques: Aucun (changements minimal)                        |
+-------------------------------------------------------------+
| PLAN C: Full Rearchitecture (Multi-Pass Refinement)           |
|   Impact: 10/10 | Faisabilité: 5/10 | Effort-Valeur: 4/10   |
|   Pourquoi: Refinement multi-pass automatique (3 passes, 1    |
|     par weakness). Résultat optimal mais coût x3 et complexe. |
|   Fichiers: useEnhancementGeneration.ts, enhance-image, UI    |
|   Risques: 3x crédits, 3x latence, complexité d'état         |
+-------------------------------------------------------------+
```

---

<a name="pareto"></a>
## Matrice de Priorisation Pareto

### P0 — Urgent (< 2h)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| 1 | **Fallback `improvement_delta` dans scores fallback** — ajouter `improvement_delta: 0` dans les fallback scores pour que le badge condition `!== undefined` passe (même si delta = 0, l'utilisateur voit "±0") | 5min | Badge fiabilisé | enhance-image/index.ts:2204-2211 |
| 2 | **Badge fallback pour delta = 0** — quand `isRefinement=true` et `improvement_delta === 0`, afficher "(=)" en gris au lieu de rien | 5min | UX complète | VariantCarousel.tsx:333 |
| 3 | **Log diagnostic refinement delta** — ajouter console.log dans le frontend affichant `improvement_delta` reçu via SSE | 5min | Debug facilité | useEnhancementGeneration.ts:~1060 |

### P1 — Sprint suivant (< 4h)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| 4 | **Amplifier secondary goals prompt** — utiliser `WEAKNESS_VOCABULARY` de signatureBlend.ts pour générer 3-5 lignes de prompt chirurgical par secondary goal (au lieu de 1 ligne) | 1h | Efficacité refinement x2 | faithfulEngine.ts:484-490 |
| 5 | **Baisser le seuil secondary** — `AUTOPILOT_THRESHOLD` (8.5) → `REFINEMENT_SECONDARY_THRESHOLD` (7.5) ou supprimer le filtre | 10min | Plus de targets couverts | enhancementScoring.ts:160 |
| 6 | **Afficher secondary goals dans l'UI** — montrer les 3 targets dans le quantum panel | 30min | Transparence utilisateur | VariantCarousel.tsx |
| 7 | **Auto-scroll au variant raffiné** — après refinement, scroller le carousel vers le nouveau variant | 20min | UX discoverability | VariantCarousel.tsx |

### P2 — Vague future

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| 8 | Intensity override par secondary goal | 2h | Marginal | enhance-image/index.ts |
| 9 | Post-refinement feedback loop (vérifier si secondaires ont été adressés) | 3h | Moyen | useEnhancementGeneration.ts |
| 10 | Multi-pass refinement automatique | 8h | Élevé mais coûteux | Architecture complète |

---

## Pied de Page

**Date**: 2026-04-16
**Auditeur**: Claude (Opus 4.6)
**Mode**: READ-ONLY
**Prochaine étape**: Validation du Plan A par l'utilisateur → exécution des P0 (#1-3) puis P1 (#4-7)
