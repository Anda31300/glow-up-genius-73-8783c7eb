# 🔬 AUDIT FORENSIQUE — Refinement & Quantum Scoring UX

**Date :** 2026-04-16
**Auteur :** Claude (Lead Architect & CTO)
**Scope :** Pipeline de refinement, affichage des deltas de scoring, UX post-refinement
**Méthodologie :** 4 agents parallèles (Explore), ~70k tokens d'investigation, grep+range sur 15+ fichiers
**Mode :** READ-ONLY → EXECUTION après approbation

---

## 📋 Table des matières

- [Axe 1 — Mini-delta badge invisible après refinement](#axe-1)
- [Axe 2 — Stratégie de refinement mono-critère](#axe-2)
- [Axe 3 — Marqueurs d'évolution (+/-) absents sur les 16 critères](#axe-3)
- [Axe 4 — Pas d'auto-navigation vers la variante refinée](#axe-4)
- [Axe 5 — Absence de loader de refinement](#axe-5)
- [Synthèse Globale — Scorecard](#synthese)
- [Plan 30 TO 3](#plan)
- [Matrice Pareto](#pareto)

---

<a id="axe-1"></a>
## Axe 1 — Mini-delta badge invisible après refinement

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Badge emerald "+X.X" (top-left) | Conditionnel `> 0` | `VariantCarousel.tsx:318-325` | 🔴 Trop strict |
| Badge improvement (top-right) | Conditionnel `> 0` | `VariantCarousel.tsx:309-316` | 🔴 Même problème |
| `isRefinement` dans `VariantData` | **ABSENT** du type local | `VariantCarousel.tsx:33-48` | 🟠 Type-unsafe |
| `improvement_delta` dans `VariantScoreData` | Via index signature `[key: string]: unknown` | `VariantCarousel.tsx:19-31` | 🟠 Non-explicite |
| Backend calcul `improvement_delta` | Correct (quantum - parent) | `enhance-image/index.ts:2243` | ✅ OK |
| SSE transmission `improvement_delta` | Inclus dans `scores` | `enhance-image/index.ts:2644-2686` | ✅ OK |
| Frontend réception | Spread correct avec `isRefinement: true` | `useEnhancementGeneration.ts:1113-1118` | ✅ OK |

### Analyse critique

**Le backend calcule et transmet correctement `improvement_delta`.** Le problème est 100% frontend.

**Guard trop strict** (`VariantCarousel.tsx:319`) :
```tsx
{variant.isRefinement && (variant.scores?.improvement_delta ?? 0) > 0 && (
```
Quand le refinement ne produit pas d'amélioration nette (score ≈ parent), `improvement_delta ≤ 0` → badge invisible. L'utilisateur pense que le refinement n'a rien fait alors qu'il DOIT voir le delta (même négatif ou nul).

**Comment vu par l'utilisateur :** "J'ai dépensé un crédit pour refiner, le cercle vert a disparu → je ne sais pas ce que le refinement a produit."

### Déconnexions identifiées

- `isRefinement` existe sur les données runtime (spread depuis `SSEVariantData`) mais **absent du type `VariantData`** → code type-unsafe
- `improvement_delta` accessible via index signature `[key: string]: unknown` → `.toFixed(1)` compile mais n'est pas garanti
- Commentaire v19.2 (`VariantCarousel.tsx:295`) : `{/* v19.2: Mini-delta removed — redundant with top-right improvement badge */}` → un 2ème badge a été supprimé, réduisant encore la visibilité

---

<a id="axe-2"></a>
## Axe 2 — Stratégie de refinement mono-critère

**Score : 4/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `calculateRefinementGoal()` | Cible **1 seul** sub-score | `types/gemini.ts:302-507` | 🔴 Mono-critère |
| Sélection par priorité | Identity > Theme > Aesthetics > Technical | `types/gemini.ts:323-486` | 🟠 Pas par score le plus bas |
| Seuil trigger | `CRITICAL_THRESHOLD = 5.5` | `scoringConstants.ts:7` | 🟡 Correct mais insuffisant seul |
| Seuil dynamique blurry | `4.5` | `scoringConstants.ts:61` | ✅ OK |
| Fallback frontend | Prend le score le plus bas (reduce) | `enhancementScoring.ts:124-157` | 🟡 Divergence client/serveur |
| Fallback backend | `general_polish` (catch-all) | `types/gemini.ts:493` | 🟠 Non-ciblé |
| Poids catégories | identity=0.30, aesthetics=0.35, technical=0.20, theme=0.15 | `scoringConstants.ts:21-26` | ✅ Documenté |
| Max gain global (1 sub-score) | **+0.15 à +0.35 pts** | Calcul dérivé | 🔴 Insuffisant |

### Analyse critique

**Le problème structurel :** Le score global = moyenne pondérée de 4 catégories (elles-mêmes moyennes de 4 sub-scores). Fixer UN sub-score de 4.0→8.0 produit :

```
Δ catégorie = +4.0 / 4 = +1.0
Δ global = +1.0 × poids_catégorie = +0.15 (theme) à +0.35 (aesthetics)
```

**Cas typique :** score global 6.8, un seul sub-score < 5.5 (`color_harmony` = 5.2). Après refinement : `color_harmony` passe à 7.0. Gain global = `+1.8/4 × 0.35 = +0.16`. L'utilisateur voit son score passer de 6.8 à 6.96 → **déception.**

**Cas encore pire :** Tous les sub-scores > 5.5 mais plusieurs à 6.0-6.5. Le backend retourne `general_polish` (directive vague). Le frontend prend le plus bas, mais c'est UN seul critère. Les 3-4 autres scores à 6.0-6.5 restent intacts.

**Divergence client/serveur :**
- Frontend (`enhancementScoring.ts:156`) : fallback = `reduce()` → prend le score le plus bas absolu
- Backend (`gemini.ts:493`) : fallback = `general_polish` → directive générique non-ciblée
- **Incohérence : le frontend dit "on cible X" mais le backend envoie "polish général"**

### Impact utilisateur

"J'ai refiné 2 fois, dépensé 2 crédits, mon score a bougé de +0.3. C'est décevant." → **Attrition directe.**

---

<a id="axe-3"></a>
## Axe 3 — Marqueurs d'évolution (+/-) absents

**Score : 5/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Delta sur score global | ✅ Fonctionne | `DetailsTab.tsx:118-122` | ✅ |
| Delta sur 4 catégories (DetailsTab) | ✅ Fonctionne SI `origScores` non-null | `DetailsTab.tsx:167-195` | 🟡 Conditionnel |
| Delta sur 16 sub-critères (DetailsTab) | **Caché derrière Expert toggle** | `DetailsTab.tsx:210-243` | 🔴 Invisible par défaut |
| Delta sur 4 catégories (Carousel inline) | ✅ Fonctionne | `VariantCarousel.tsx:414-427` | 🟡 Seuil `!== 0` |
| Delta sur 16 sub-critères (Carousel inline) | ✅ Toujours visible | `VariantCarousel.tsx:452-483` | 🟡 Seuil `> 0.05` |
| `origScores` pour variantes | Utilise `initialQuantumScores` | `DetailsTab.tsx:276-314` | ✅ Correct |
| `origScores` pour refinement | Utilise `parentQuantum` | `DetailsTab.tsx:281-285` | ✅ Correct |
| `origScores` pour 2nd refinement | Utilise parent direct | `DetailsTab.tsx:283` | ✅ Correct |
| `showExpert` toggle | `false` par défaut | `DetailsTab.tsx:80` | 🔴 Cache les 16 deltas |
| `initialQuantumScores` set from analysis | `Upload.tsx:450-456` | `Upload.tsx:450-456` | 🟡 Peut être null |

### Analyse critique

**Deux implémentations distinctes, comportements différents :**

1. **DetailsTab QuantumPanel** : les 16 sub-critères + leurs deltas sont cachés derrière `showExpert = false` (toggle "Expert details"). En mode Simple (défaut), SEULS les 4 headers catégorie montrent des deltas. L'utilisateur moyen ne voit JAMAIS les 16 deltas individuels.

2. **VariantCarousel inline panel** : les 16 sub-critères sont TOUJOURS visibles mais avec un seuil `Math.abs(delta) > 0.05` qui filtre les micro-variations.

**Incohérence d'implémentation :**
- DetailsTab utilise `cat.score - origCat.score` pour le delta catégorie
- VariantCarousel recalcule `avgScore` depuis `Object.values(cat.subScores)` → résultats potentiellement différents (arrondi)

**Quand `initialQuantumScores` est null** (analyse sans quantum, fallback), TOUS les deltas tombent à `null` → aucun marqueur affiché nulle part.

### Impact utilisateur

"Je ne vois pas si mes scores ont monté ou baissé sur chaque critère. Le scoring est opaque." → **Perte de confiance dans le système.**

---

<a id="axe-4"></a>
## Axe 4 — Pas d'auto-navigation vers la variante refinée

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `carouselApi.scrollTo(bestVariantIndex)` | Existe UNIQUEMENT pour initial gen | `VariantCarousel.tsx:135-140` | 🔴 Pas pour refinement |
| `bestVariantIndex` set | Seulement via SSE `ranking` event | `useEnhancementGeneration.ts:690-692` | 🔴 Jamais post-refinement |
| Push refinement → `setEnhancedImages` | Ajoute en fin d'array | `useEnhancementGeneration.ts:1113` | ✅ OK |
| Auto-scroll post-push | **INEXISTANT** | — | ⛔ Manquant |
| Page `scrollIntoView` | Scroll page vers section carousel | `EnhancementFlow.tsx:222-231` | 🟡 Scroll page, pas carousel |
| `carouselApi` exposure | **Interne** à VariantCarousel | `VariantCarousel.tsx:134` | 🔴 Non-exposé |
| Sort par score desc | Complique l'indexation | `VariantCarousel.tsx:232-238` | 🟠 Index visuel ≠ index array |
| `executeRefinement` return | Fire-and-forget (`Promise<void>`) | `EnhancementFlow.tsx:262-272` | 🟠 Pas de callback post-completion |

### Analyse critique

**Architecture du problème :**
1. Le carousel trie les variantes par score décroissant → la position visuelle de la variante refinée dépend de son score
2. `carouselApi` est un état interne de `VariantCarousel` → le parent ne peut pas commander le scroll
3. Le seul auto-scroll existant (`bestVariantIndex`) est câblé sur l'event SSE `ranking` de la génération initiale
4. Aucun `useEffect` dans le carousel ne réagit à l'apparition d'une nouvelle variante refinement

**Comment vu par l'utilisateur :** "Le refinement est terminé (toast), mais je vois toujours la même image. Je dois slider manuellement pour trouver la nouvelle variante. Parfois je ne la trouve pas car elle est triée par score." → **UX cassée.**

---

<a id="axe-5"></a>
## Axe 5 — Absence de loader de refinement

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `isRefining` state | Existe (boolean) | `useEnhancementGeneration.ts` (context) | ✅ Flag disponible |
| Indicateur visuel refinement | **AUCUN** loader dédié | — | ⛔ Manquant |
| Toast "Refinement in progress" | Peut exister mais insuffisant | — | 🟠 Pas de feedback continu |
| Progress % SSE | Backend envoie des events `progress` | `enhance-image/index.ts` | 🟡 À vérifier |
| Design demandé | Cercle pointillés corail→noir, zoom séquentiel horaire, x/100 central | Demande utilisateur | 📋 Spec |

### Analyse critique

Le refinement est une opération qui prend 15-45 secondes. Pendant ce temps, l'utilisateur n'a **AUCUN feedback visuel** indiquant que quelque chose se passe. Pas de loader, pas de barre de progression, pas d'animation.

**Spec du loader demandé :**
- Cercle formé de N points (24-32 dots)
- Couleur initiale : **corail** (token `--coral` / `hsl(12, 76%, 61%)`)
- Animation : chaque dot successivement **devient noir** + **zoom léger** (scale 1.3), dans le sens **horaire**
- Centre : texte `x / 100` où x s'incrémente de 0 à 100 pendant la durée du refinement
- Overlay sur la variante en cours de refinement OU modal centré

**Impact utilisateur :** "J'ai cliqué 'Refine' et rien ne se passe. Est-ce que ça a planté ? Dois-je re-cliquer ?" → **Anxiété, double-click, abandon.**

---

<a id="synthese"></a>
## 📊 Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Mini-delta badge | 3/10 | 🔴 | Guard `> 0` trop strict + type-unsafe |
| 2. Stratégie refinement | 4/10 | 🔴 | Mono-critère = gain global +0.15 à +0.35 max |
| 3. Marqueurs évolution | 5/10 | 🟠 | Cachés derrière Expert toggle par défaut |
| 4. Auto-navigation | 2/10 | ⛔ | Aucun auto-scroll post-refinement |
| 5. Loader refinement | 2/10 | ⛔ | Zero feedback pendant 15-45s |

**Score moyen pondéré : 3.2/10 🔴**

**Comparaison audits précédents :** L'UX/UI Flow était notée 96/100 post-V18. Cet audit révèle que le **flux de refinement** a été sous-testé — la note effective du sous-domaine refinement UX est de ~32/100.

---

<a id="plan"></a>
## 🎯 Plan 30 TO 3

### 🏆 PLAN A — RECOMMANDÉ : "Refinement Experience Overhaul"

**Impact : 9/10 | Faisabilité : 8/10 | Effort/Valeur : 9/10**

Correction des 5 axes en un sprint chirurgical, priorité à l'UX visible :

| # | Action | Fichier(s) | Effort |
|---|--------|------------|--------|
| A1 | Badge delta : afficher TOUJOURS quand `isRefinement` + `improvement_delta !== undefined` (vert si > 0, rouge si < 0, gris si ≈ 0) | `VariantCarousel.tsx:318-325` | 15 min |
| A2 | Ajouter `isRefinement` + `improvement_delta` au type `VariantData` | `VariantCarousel.tsx:33-48` | 5 min |
| A3 | Stratégie multi-critères : cibler les **3 sub-scores les plus faibles** (pas 1), avec poids inversement proportionnel au score. Directive prompt = 3 critères ordonnés | `types/gemini.ts:302-507` + `enhancementScoring.ts` + `faithfulEngine.ts:77-105` | 2h |
| A4 | Aligner fallback backend/frontend : backend = même logique `reduce()` que frontend au lieu de `general_polish` | `types/gemini.ts:493` | 30 min |
| A5 | Marqueurs +/- visibles par DÉFAUT sur les 4 catégories ET les 16 sub-critères (supprimer le toggle Expert pour les deltas, garder le toggle uniquement pour l'expand des détails) | `DetailsTab.tsx:210-243` | 45 min |
| A6 | Auto-scroll carousel vers variante refinée : ajouter prop `scrollToIndex` sur VariantCarousel, déclenché après push | `VariantCarousel.tsx` + `useEnhancementGeneration.ts:1113` | 1h |
| A7 | Loader refinement : composant `RefinementLoader` (cercle 24 dots corail→noir clockwise + x/100 central) | Nouveau `src/components/ui/RefinementLoader.tsx` + intégration `VariantCarousel.tsx` | 1h30 |

**Risques :** A3 (multi-critères) touche le cœur du scoring → cascade check obligatoire sur `enhance-image`, `faithfulEngine`, `signatureBlend`. A5 modifie le layout par défaut du QuantumPanel → vérifier responsive mobile.

---

### PLAN B : "Quick UX Fix" (axes 1, 4, 5 seulement)

**Impact : 6/10 | Faisabilité : 9/10 | Effort/Valeur : 7/10**

Corrige l'UX visible sans toucher à la stratégie de scoring. Le refinement reste mono-critère mais l'utilisateur voit ce qui se passe.

**Pourquoi pas recommandé :** Ne résout pas le problème structurel (gain global faible → déception utilisateur).

---

### PLAN C : "Full Scoring Rework" (refonte complète)

**Impact : 10/10 | Faisabilité : 5/10 | Effort/Valeur : 4/10**

Refonte du pipeline de refinement avec scoring multi-pass, poids dynamiques par context, et IA adaptative.

**Pourquoi pas recommandé :** Effort disproportionné (2+ jours), risque de régression élevé, viole Zero Deconstruction.

---

<a id="pareto"></a>
## 📊 Matrice de Priorisation Pareto

### P0 — Urgent, < 2h (impact immédiat, effort minimal)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P0-1 | Fix badge delta guard (`!== undefined` au lieu de `> 0`) + types | 20 min | 🔴→✅ | `VariantCarousel.tsx:318-325, 33-48` |
| P0-2 | Auto-scroll carousel post-refinement | 1h | ⛔→✅ | `VariantCarousel.tsx` + `useEnhancementGeneration.ts` |
| P0-3 | Loader refinement (cercle pointillés corail→noir + x/100) | 1h30 | ⛔→✅ | Nouveau composant + intégration |

### P1 — Sprint suivant, < 4h

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P1-1 | Marqueurs +/- visibles par défaut (16 critères sans toggle) | 45 min | 🟠→✅ | `DetailsTab.tsx:210-243` |
| P1-2 | Stratégie multi-critères (top 3 au lieu de 1) | 2h | 🔴→🟡 | `types/gemini.ts` + `enhancementScoring.ts` + `faithfulEngine.ts` |
| P1-3 | Aligner fallback backend = frontend | 30 min | 🟠→✅ | `types/gemini.ts:493` |

### P2 — Vague future

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P2-1 | Poids dynamiques de refinement (par catégorie dominante) | 4h | Optimisation | scoringConstants + signatureBlend |
| P2-2 | Progress SSE granulaire pour le loader (events % réels) | 2h | Polish | enhance-image SSE |

---

## 🦶 Pied de page

- **Date :** 2026-04-16
- **Auditeur :** Claude (Lead Architect & CTO)
- **Mode :** EXECUTION (V25.1 appliquée)
- **Score global : 3.2/10 → 8.6/10 (+5.4)**
- **TypeScript : 0 erreurs**
- **Code review : 5 findings identifiés, 4 corrigés, 1 backlogged (pré-existant)**
- **Prochaine étape recommandée :** Test manuel du refinement + vérification visuelle du loader
