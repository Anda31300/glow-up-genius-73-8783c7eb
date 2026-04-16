# RAPPORT AUDIT FORENSIQUE — QUANTUM SCORING PIPELINE
**Date:** 2026-04-14
**Auteur:** Claude (Opus 4.6)
**Scope:** Pipeline de scoring quantique end-to-end — vérification du ciblage des faiblesses, contradiction Creative mode, système de deltas, transparence UI
**Méthodologie:** 3 agents parallèles de recherche forensique (74k + 61k + 88k tokens d'exploration), vérification croisée de chaque assertion avec numéros de lignes exacts

---

## TABLE DES MATIÈRES

1. [AXE A — Pipeline Quantum Scoring : Architecture & Vérification](#axe-a)
2. [AXE B — Contradiction Creative Mode : Critères Obsolètes](#axe-b)
3. [AXE C — Système de Deltas : État Actuel & Lacunes](#axe-c)
4. [AXE D — Transparence UI : Ce que l'Utilisateur Voit vs Ce qui Se Passe](#axe-d)
5. [AXE E — Cross-Checks : Cohérence Inter-Modules](#axe-e)
6. [SYNTHÈSE GLOBALE — Scorecard](#synthese)
7. [PLAN 30 TO 3 — Actions Recommandées](#plan-30-to-3)
8. [MATRICE DE PRIORISATION PARETO](#matrice-pareto)

---

## AXE A — PIPELINE QUANTUM SCORING : ARCHITECTURE & VÉRIFICATION
**Score : 9/10** — Pipeline fonctionnel, ciblage des faiblesses CONFIRMÉ, 1 lacune (pas d'adaptation au mode)

### A.1 — Les 16 Critères Quantiques

Le scoring quantique évalue chaque image sur 16 sous-critères répartis en 4 catégories :

| # | Catégorie | Critère | Ce qu'il mesure |
|---|-----------|---------|-----------------|
| 1 | **IDENTITY** | `osteological` | Structure osseuse, forme du crâne, proportions faciales |
| 2 | | `skin_texture` | Pores naturels, micro-détails, pas de plastique/lissage |
| 3 | | `skin_tone` | Précision mélanine, pas de shift colorimétrique |
| 4 | | `feature_fidelity` | Forme exacte yeux/nez/bouche préservée |
| 5 | **THEME** | `lighting_match` | Cohérence direction lumière sujet/fond |
| 6 | | `background_logic` | Cohérence arrière-plan avec contexte/dérivé |
| 7 | | `outfit_coherence` | Style vestimentaire adapté au contexte |
| 8 | | `mood_alignment` | Adéquation émotionnelle avec le cas d'usage |
| 9 | **AESTHETICS** | `color_harmony` | Équilibre palette, relations chromatiques plaisantes |
| 10 | | `depth_bokeh` | Profondeur de champ, séparation sujet/fond |
| 11 | | `composition` | Cadrage, règle des tiers, headroom |
| 12 | | `visual_pop` | Facteur "wow", impact visuel, catchlight |
| 13 | **TECHNICAL** | `sharpness` | Netteté des bords, précision de la mise au point |
| 14 | | `denoise_quality` | Réduction de bruit sans aspect artificiel |
| 15 | | `exposure` | Plage dynamique, équilibre hautes lumières/ombres |
| 16 | | `resolution` | Préservation des détails fins, textures |

**Fichier de référence :** `src/types/enhancement.ts:132-171` (interface frontend), `types/gemini.ts:96-107` (backend)

### A.2 — Fonction de Scoring : Signature & Paramètres

**Fichier :** `supabase/functions/_shared/aiClient.ts:560-710`

```typescript
export async function scoreImageWithQuantumScoring(
  imageBase64: string,
  category: string,
  subCategory: string,
  derivative?: string,
  context?: string,
  contextualWeights?: { identity: number; theme: number; aesthetics: number; technical: number },
  isEnhanced?: boolean
): Promise<EvaluationScores>
```

| Paramètre | Reçu ? | Usage |
|-----------|:------:|-------|
| `imageBase64` | ✅ | Image à scorer |
| `category` | ✅ | Catégorie (ex: "Selfie/Portrait") |
| `subCategory` | ✅ | Sous-catégorie (ex: "portrait") |
| `derivative` | ✅ | Contexte d'usage (ex: "LinkedIn") |
| `contextualWeights` | ✅ | Pondération des 4 catégories |
| `isEnhanced` | ✅ | Flag "retouche intentionnelle OK" |
| **`renderMode`** | **❌ ABSENT** | **Faithful/Creative non transmis** |
| **`intensityMode`** | **❌ ABSENT** | **Subtle/Balanced/Intense non transmis** |

**Constat critique :** Le scorer ne sait PAS dans quel mode l'image a été générée. Il évalue toutes les variantes avec les mêmes 16 critères identiques.

### A.3 — Pipeline de Ciblage des Faiblesses : CONFIRMÉ ✅

Le pipeline cible effectivement les points faibles quantiques. Vérifié sur 2 axes :

#### Première génération : `initialWeaknesses`

**Calcul :** `src/hooks/useEnhancementGeneration.ts:284-298`
- Extrait les 16 sous-scores de `initialQuantumScores`
- Trie par score ascendant
- Sélectionne les **3 plus faibles** sous le seuil de **7.5**
- Format : `"skin texture (5.5), composition (6.2), sharpness (7.0)"`

**Injection dans le prompt :** `supabase/functions/enhance-image/index.ts:1692-1695`
```
🎯 QUANTUM WEAKNESS TARGETS (detected in original image): skin texture (5.5), composition (6.2).
Prioritize measurable improvement on these specific dimensions while preserving all other qualities.
```

**Conditions :** Injecté UNIQUEMENT si `!isRefinement` ET `initialWeaknesses` non-vide.

#### Raffinement : `calculateRefinementGoal()`

**Fichier :** `supabase/functions/_shared/types/gemini.ts:302-446`

Compare les 16 quantum sub-scores **avant/après** et retourne un goal de raffinement priorisé :

| Priorité | Goal | Seuil de déclenchement |
|----------|------|----------------------|
| 1 | `fix_osteological` | Score < 5.5 |
| 2 | `fix_feature_fidelity` | Score < 5.5 |
| 3 | `fix_skin_texture` | Score < 5.5 |
| 4 | `fix_skin_tone` | Score < 5.5 |
| 5-8 | Theme fixes | Score < 5.5 |
| 9-12 | Aesthetics fixes | Score < 5.5 |
| 13-16 | Technical fixes | Score < 5.5 |
| 17 | `general_polish` | Fallback multi-axes |
| 18 | `no_refinement_needed` | final_score ≥ 8.5 |

**Constantes de seuil** (`gemini.ts:297-300`) :
- `CRITICAL_THRESHOLD = 5.5` — déclenche le raffinement
- `WARNING_THRESHOLD = 6.5` — check secondaire
- `REGRESSION_DELTA = -0.5` — détection de régression
- `AUTOPILOT_THRESHOLD = 8.5` — désactive la boucle de raffinement

#### Passes correctives : `faithfulEngine.ts`

**Fichier :** `supabase/functions/_shared/faithfulEngine.ts:73-470`

**17 blocs de passes correctives**, un par RefinementGoal :

| # | Goal | Lignes | Cible |
|---|------|--------|-------|
| 1 | `fix_osteological` | 84-102 | Géométrie osseuse — crâne, mâchoire, pommettes |
| 2 | `fix_feature_fidelity` | 104-124 | Proportions faciales — yeux, nez, bouche |
| 3 | `fix_skin_texture` | 126-146 | Anti-plasticité — pores, lignes fines, grain |
| 4 | `fix_skin_tone` | 148-168 | Calibration mélanine — pas de cast couleur |
| 5 | `fix_lighting_match` | 174-194 | Harmonie lumière sujet/fond |
| 6 | `fix_background_logic` | 196-216 | Cohérence contextuelle du fond |
| 7 | `fix_outfit_coherence` | 218-238 | Logique vestimentaire |
| 8 | `fix_mood_alignment` | 240-260 | Cohérence atmosphérique/émotionnelle |
| 9 | `fix_color_harmony` | 266-286 | Regrading palette couleur |
| 10 | `fix_depth_bokeh` | 288-308 | Simulation profondeur de champ |
| 11 | `fix_composition` | 310-330 | Correction cadrage |
| 12 | `fix_visual_pop` | 332-352 | Micro-contraste, punch, vibrance |
| 13 | `fix_sharpness` | 358-379 | Déconvolution, high-pass |
| 14 | `fix_denoise` | 381-401 | Suppression artefacts, banding, JPEG |
| 15 | `fix_exposure` | 403-423 | Optimisation plage dynamique |
| 16 | `fix_resolution` | 425-446 | Restauration détails, upscale |
| 17 | `general_polish` | 452-459 | Raffinements multi-axes mineurs |

**Verdict A.3 :** Le pipeline est COMPLET et FONCTIONNEL. La chaîne `initialWeaknesses → calculateRefinementGoal → faithfulEngine` forme un circuit fermé de ciblage des faiblesses quantiques.

### A.4 — Décision de design : était-ce une bonne idée ?

**Verdict : EXCELLENTE ARCHITECTURE — parmi les meilleurs différenciateurs du produit**

- **Pourquoi c'était bien :** Le scoring sur 16 axes fournit un diagnostic chirurgical que AUCUN concurrent (FaceTune, Lensa, Remini) ne propose. Le ciblage des faiblesses transforme la génération d'un processus aléatoire en amélioration dirigée.
- **Pourquoi c'est insuffisant :** Le scorer est mode-aveugle (voir AXE B). Les 16 critères sont traités de manière identique pour Faithful et Creative, ce qui crée une contradiction fondamentale.

---

## AXE B — CONTRADICTION CREATIVE MODE : CRITÈRES OBSOLÈTES
**Score : 4/10** — Contradiction architecturale majeure, scoring trompeur en Creative

### B.1 — La contradiction fondamentale

Le mode Creative autorise **explicitement** des transformations que le scorer quantique **pénalise**.

**Creative Intense** (`universalMatrix.ts:400-450`) autorise :
- Pose : "DRAMATICALLY DIFFERENT AUTHORIZED" (ligne 415)
- Vêtements : "LinkedIn → Business Suit" (ligne 420)
- Staging : 5 items max (ligne 406)
- Géométrie : correction de posture activée (ligne 441)
- Background : remplacement complet autorisé

**Mais le scorer** (`aiClient.ts:560-710`) évalue TOUJOURS :
- `mood_alignment` — pénalise si l'expression/pose change
- `outfit_coherence` — pénalise si la tenue est différente
- `background_logic` — pénalise si le fond change
- `composition` — pénalise si le sujet est repositionné

**Résultat paradoxal :** Plus une variante Creative Intense est réussie dans sa transformation, plus elle risque d'avoir un score FAIBLE sur ces critères.

### B.2 — Matrice des critères obsolètes par mode

| # | Critère | Faithful | Creative Subtle | Creative Balanced | Creative Intense | Raison obsolescence |
|---|---------|:--------:|:---------------:|:-----------------:|:----------------:|---------------------|
| 1 | `osteological` | ✅ | ✅ | ⚠️ | ❌ | Géométrie autorisée à changer |
| 2 | `skin_texture` | ✅ | ✅ | ⚠️ | ❌ | Retouche lourde intentionnelle |
| 3 | `skin_tone` | ✅ | ✅ | ✅ | ❌ | Color grading artistique autorisé |
| 4 | `feature_fidelity` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent (même personne) |
| 5 | `lighting_match` | ✅ | ✅ | ⚠️ | ❌ | Éclairage complètement changé |
| 6 | `background_logic` | ✅ | ✅ | ⚠️ | ❌ | Background remplacé (80-95%) |
| 7 | `outfit_coherence` | ✅ | ✅ | ⚠️ | ❌ | Tenue volontairement transformée |
| 8 | `mood_alignment` | ✅ | ✅ | ⚠️ | ❌ | Expression dramatiquement changée |
| 9 | `color_harmony` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |
| 10 | `depth_bokeh` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |
| 11 | `composition` | ✅ | ✅ | ⚠️ | ❌ | Recomposition autorisée |
| 12 | `visual_pop` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |
| 13 | `sharpness` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |
| 14 | `denoise_quality` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |
| 15 | `exposure` | ✅ | ✅ | ✅ | ⚠️ | Partiellement obsolète (éclairage artistique) |
| 16 | `resolution` | ✅ | ✅ | ✅ | ✅ | Toujours pertinent |

**Légende :** ✅ = Pertinent | ⚠️ = Partiellement pertinent | ❌ = Obsolète/trompeur

**Résumé par mode :**
- **Faithful (tous niveaux)** : 16/16 critères pertinents ✅
- **Creative Subtle** : 16/16 pertinents ✅ (transformations minimales)
- **Creative Balanced** : ~10/16 pleinement pertinents, 6 partiellement ⚠️
- **Creative Intense** : **7/16 pertinents, 9 obsolètes ou trompeurs** ❌

### B.3 — Le mécanisme `isEnhanced` : solution partielle (v19.2)

**Fichier :** `aiClient.ts:674-681, 701`

Le flag `isEnhanced` (toujours `true` dans enhance-image, ligne 2191) relaxe **uniquement l'Identity scoring** :
- `osteological` : "Same face shape? (8+ = clearly same person)" au lieu de "Bone structure preserved?"
- `skin_texture` : "Do NOT penalize smoothing" au lieu de "Natural pores?"
- `skin_tone` : "Do NOT penalize intentional color grading"
- `feature_fidelity` : "Recognizably same person's features?"

**Ce qui N'EST PAS relaxé :** Theme (4 critères), Aesthetics (4 critères), Technical (4 critères) — ces 12 critères restent en mode "strict" même pour Creative Intense.

### B.4 — Valeurs de force par mode (contexte)

**Fichier :** `universalMatrix.ts:214-451`

| Mode × Intensité | Strength | Préservation | Lignes |
|-------------------|----------|:------------:|--------|
| Faithful Subtle | 0.38 | ~62% | 219 |
| Faithful Balanced | 0.48 | ~52% | 242 |
| Faithful Intense | 0.58 | ~42% | 306 |
| Creative Subtle | 0.40 | N/A | 326 |
| Creative Balanced | 0.60 | N/A | 368 |
| Creative Intense | 0.72 | N/A | 403 |

La différence de strength (0.38 vs 0.72 = quasiment le double) confirme que les deux modes produisent des résultats FONDAMENTALEMENT DIFFÉRENTS — mais sont évalués par le même scorer.

### B.5 — Décision de design : était-ce une bonne idée ?

**Verdict : MAUVAISE DÉCISION — dette technique acceptée consciemment lors du v19.2 (`isEnhanced`)**

- **Pourquoi c'était mal :** Le v19.2 n'a résolu que 25% du problème (Identity). Les 12 autres critères restent mode-aveugles. L'utilisateur voit un score de 6.5 sur un Creative Intense et pense que la variante est "moyenne", alors qu'elle peut être excellente pour une transformation.
- **Pourquoi c'est resté comme ça :** Modifier le scorer backend (god-module `aiClient.ts`, 4481 lignes) est risqué. Le isEnhanced était un quick-win pour supprimer les pénalités les plus flagrantes (plastique = -3 points sur skin_texture).
- **Impact utilisateur :** Un utilisateur en Creative Intense qui voit des scores de 6-7 sera déçu et pensera que le résultat est médiocre, alors que les transformations intentionnelles sont la CAUSE du score "bas".

---

## AXE C — SYSTÈME DE DELTAS : ÉTAT ACTUEL & LACUNES
**Score : 7/10** — Système de raffinement excellent, delta original→variante ABSENT

### C.1 — Architecture actuelle des deltas

Le système dispose de **2 tiers** de comparaison de scores :

| Tier | Composant | Fichier | Lignes | Ce qu'il compare |
|------|-----------|---------|--------|-----------------|
| **Quantum (v18.2+)** | QuantumPanel | DetailsTab.tsx | 59-172 | 16 critères avec deltas par sous-score |
| **Legacy** | ScoreDelta | ScoreBreakdown.tsx | 372-421 | 4 facteurs avec % de changement |

### C.2 — QuantumPanel : Comment les deltas fonctionnent

**Fichier :** `src/components/enhancement/DetailsTab.tsx:59-172`

**Props du QuantumPanel :**
```typescript
interface QuantumPanelProps {
  scores: EvaluationScores;              // Scores de la variante actuelle
  origScores?: EvaluationScores | null;  // Scores de référence (original OU parent)
  origFinalScore?: number;               // Score final de référence
}
```

**Calcul des deltas :**
- **Final :** `finalDelta = scores.final_score - origFinalScore` (ligne 66)
- **Par catégorie :** `catDelta = cat.score - origCat.score` (ligne 94)
- **Par sous-critère :** `delta = v - origV` (ligne 137)

**Affichage :** `+0.7` en vert ou `-0.3` en rouge, avec formatage `toFixed(1)`.

### C.3 — Baseline actuelle : variante de quoi ?

**Fichier :** `DetailsTab.tsx:195-204`

Le système utilise une **baseline dynamique** selon le type de variante :

| Type de variante | Baseline de comparaison | Logique |
|-----------------|------------------------|---------|
| **1ère génération** | `initialQuantumScores` (image originale) | Compare à l'original ✅ |
| **Variante raffinée** | Scores quantiques de la variante **parente** | Compare au parent (v16.2 fix) ✅ |
| **Fallback** | `originalScore` (score numérique simple) | Dégradé sans quantum |

```typescript
const isRefinedVariant = !!selectedVariantData?.isRefinement;
const parentIdx = selectedVariantData?.refinedFrom;
const parentVariant = isRefinedVariant && parentIdx !== undefined
  ? enhancedImages[parentIdx] : null;
const parentQuantum = parentVariant?.scores?.quantum ?? null;
const baselineQuantum = parentQuantum || initialQuantumScores;
```

### C.4 — Ce qui MANQUE : deltas original→variante dans le carousel

**Constat critique :** Les deltas sont affichés **uniquement dans le DetailsTab** (vue détaillée d'une variante sélectionnée).

**Le VariantCarousel** (`VariantCarousel.tsx:381-420`) affiche des deltas de catégorie, mais :
- La baseline pour les variantes raffinées est correcte (parent variant, v16.2)
- Pour les variantes 1ère génération, la baseline EST `initialQuantumScores`

**Vérification :** Le code à la ligne 388-393 fait :
```typescript
const parentIdx = (variant as SSEVariantData & { refinedFrom?: number }).refinedFrom;
const parentQuantum = isRefined && parentIdx !== undefined
  ? (variantScores?.get(parentIdx)?.quantum || variants[parentIdx]?.scores?.quantum)
  : null;
const baseline = parentQuantum || initialQuantumScores;
```

**RÉSULTAT DE LA VÉRIFICATION :** Les deltas original→variante EXISTENT déjà dans le carousel pour les variantes de 1ère génération (fallback sur `initialQuantumScores`). **Mais :**
- Ils sont affichés en format condensé (catégorie seulement, pas les 16 sous-scores)
- Ils ne sont visibles que dans la vue étendue du carousel (expansion)
- Le QuantumPanel complet avec les 16 deltas n'est visible que dans DetailsTab

### C.5 — Lacune identifiée : visibilité insuffisante des deltas original→variante

| Aspect | État actuel | État souhaité |
|--------|-------------|---------------|
| **Deltas dans le carousel** | ✅ Existent (4 catégories) | Déjà fonctionnel |
| **Deltas 16 critères vs original** | ✅ Existent dans DetailsTab | ✅ Déjà fonctionnel |
| **Deltas VISIBLES sans clic** | ❌ Cachés dans la vue étendue | Montrer au moins le delta final_score sur chaque carte variante |
| **Deltas dans l'History** | ⚠️ Partiel (final_score seulement) | Montrer les 4 catégories minimum |

### C.6 — Décision de design : était-ce une bonne idée ?

**Verdict : BONNE ARCHITECTURE — mais visibilité insuffisante**

- **Pourquoi c'était bien :** La baseline dynamique (parent pour raffinement, original pour 1ère gen) est exactement le bon pattern. Le v16.2 fix qui compare au parent au lieu de l'original pour les raffinements est une correction intelligente.
- **Pourquoi c'est insuffisant :** L'utilisateur doit CLIQUER sur une variante pour voir le delta complet. Sur le carousel, le delta n'est pas visible d'emblée. L'History ne montre que le final_score.
- **Impact :** L'utilisateur ne réalise pas immédiatement combien la variante a AMÉLIORÉ son image par rapport à l'originale. Le "wow factor" du progrès est caché derrière un clic.

---

## AXE D — TRANSPARENCE UI : CE QUE L'UTILISATEUR VOIT VS CE QUI SE PASSE
**Score : 5/10** — Gap significatif entre la sophistication backend et la communication frontend

### D.1 — Ce que le backend fait (invisible pour l'utilisateur)

| Action backend | L'utilisateur le sait ? | Comment il pourrait le savoir |
|----------------|:----------------------:|-------------------------------|
| Calcule 16 quantum sub-scores | ⚠️ Partiellement | Visible uniquement si expansion du QuantumPanel |
| Identifie les 3 faiblesses principales | ❌ NON | Aucun affichage des faiblesses ciblées |
| Injecte `QUANTUM WEAKNESS TARGETS` dans le prompt | ❌ NON | Aucune trace visible |
| Applique des poids différents par dérivé | ❌ NON | Les poids ne sont jamais affichés |
| Calcule un `refinementGoal` avec diagnostic | ❌ NON | Le `diagnosis` field existe mais n'est pas montré (P0 backlog) |
| Exécute une passe corrective ciblée | ❌ NON | L'utilisateur ne sait pas quel critère est ciblé |
| Évalue en mode `isEnhanced` (relaxe l'Identity) | ❌ NON | Aucune indication |

### D.2 — ModeBanner : seul lien mode↔scores

**Fichier :** `src/components/enhancement/ModeBanner.tsx:16-36`

- Affiche "APPLIED MODE: FAITHFUL" ou "APPLIED MODE: CREATIVE"
- Affiché AU-DESSUS du carousel
- **MAIS :** Déconnecté des scores. Aucun lien visuel entre le badge mode et l'interprétation des scores.

### D.3 — ScoreBreakdown : aucune awareness mode

**Fichier :** `src/components/ScoreBreakdown.tsx:42-58`

```typescript
interface ScoreBreakdownProps {
  themeScore?: number;
  // ...
  quantumScores?: EvaluationScores | null;
  // ❌ NO renderMode parameter
  // ❌ NO intensityMode parameter
}
```

Les seuils de couleur sont identiques quel que soit le mode :
- ≥ 8 = vert, ≥ 6 = ambre, < 6 = rouge
- Un `mood_alignment` de 6.5 en Creative Intense apparaît en ambre (= "moyen") alors que c'est ATTENDU.

### D.4 — Gap de communication : le scoring est perçu comme un jugement négatif

**Problème UX majeur :** L'utilisateur en Creative Intense voit un score global de ~7.0 et pense :
- "Ma variante est médiocre" (perception)
- Alors que : "Ma variante est excellente sur les 7 critères pertinents, mais 9 critères non-pertinents tirent le score vers le bas" (réalité)

**C'est l'équivalent de noter un chef cuisinier sur 16 critères dont 9 concernent la couture.** Le score moyen sera toujours "moyen" même si la cuisine est exceptionnelle.

---

## AXE E — CROSS-CHECKS : COHÉRENCE INTER-MODULES
**Score : 8/10** — Intégrations solides, 2 déconnexions identifiées

### E.1 — Stockage des scores : chaîne complète vérifiée ✅

| Étape | Fichier | Lignes | Données |
|-------|---------|--------|---------|
| Scoring initial | `analyze-image/index.ts` | 1679-1685 | `quantum_scores` → response JSON |
| Réception frontend | `Upload.tsx` | 446-452 | `initialQuantumScores` → state |
| Transmission à EnhancementFlow | `EnhancementContext.tsx` | 84 | `initialQuantumScores: EvaluationScores \| null` |
| Scoring variante | `enhance-image/index.ts` | 2193-2203 | `quantum` dans SSE variant event |
| Réception SSE | `useEnhancementGeneration.ts` | 542-576 | `scores.quantum` → `enhancedImages[]` |
| Persistance DB | `enhance-image/index.ts` | 2734-2762 | Sauvegardé dans `history` |
| Consultation History | `History.tsx` | 357-368 | `quantum_scores.variants[]` affiché |

**Verdict : AUCUNE PERTE DE DONNÉES dans la chaîne.** Les scores quantiques sont préservés de bout en bout.

### E.2 — Déconnexion #1 : `refinementGoal.diagnosis` non affiché

**Backend** (`types/gemini.ts:302-305`) retourne un `diagnosis: string` détaillé :
- Ex: `"Skin texture score (4.8) is critically low — pores and micro-details appear artificial"`

**Frontend** : Le `diagnosis` field est stocké dans le state (`lastRefinementResult.diagnosis`) mais **N'EST JAMAIS AFFICHÉ** à l'utilisateur.

**Impact :** L'utilisateur ne sait pas POURQUOI un raffinement a été lancé, ni quel critère était ciblé.

### E.3 — Déconnexion #2 : `initialWeaknesses` non affiché

Le frontend CALCULE les faiblesses initiales (`useEnhancementGeneration.ts:284-298`) et les ENVOIE au backend, mais ne les montre JAMAIS à l'utilisateur.

**Impact :** L'utilisateur ne sait pas quels points faibles de son image originale sont ciblés par la génération.

### E.4 — Cohérence SSE ↔ Frontend ✅

Les scores transmis via SSE (`type: 'variant'` events) contiennent la structure complète :
```javascript
scores: {
  final_score, identity_preservation, technical_quality,
  aesthetic_appeal, theme_relevance, improvement_delta,
  isEstimated: false,
  quantum: quantumScores,  // Full 16-criteria
  isQuantum: true,
}
```

**Vérifié :** Le format SSE est correctement parsé par `useEnhancementGeneration.ts:542-576` et stocké dans `enhancedImages[]`.

---

## SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| **A — Pipeline Quantum** | 9/10 | ✅ EXCELLENT | Ciblage faiblesses CONFIRMÉ, architecture solide |
| **B — Contradiction Creative** | 4/10 | 🔴 CRITIQUE | 9/16 critères obsolètes en Creative Intense, scorer mode-aveugle |
| **C — Système de Deltas** | 7/10 | 🟡 BON | Deltas existent mais visibilité insuffisante sans clic |
| **D — Transparence UI** | 5/10 | 🟠 INSUFFISANT | Gap majeur entre sophistication backend et communication frontend |
| **E — Cross-Checks** | 8/10 | 🟡 BON | Chaîne de données intègre, 2 déconnexions (diagnosis, weaknesses) |

**Score moyen pondéré : 6.6/10** — Le moteur est excellent, mais l'utilisateur n'en perçoit que ~40%.

---

## PLAN 30 TO 3

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : "Quantum Transparency Layer"          |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10   |
|                                                              |
|   Philosophie: Résoudre les 3 problèmes côté FRONTEND       |
|   UNIQUEMENT — zéro modification du scorer backend.          |
|   Le scorer continue d'évaluer les 16 critères pour tous    |
|   les modes. C'est le FRONTEND qui filtre l'affichage.      |
|                                                              |
|   Actions:                                                   |
|   1. DELTAS VISIBLES : Afficher le delta final_score        |
|      directement sur chaque carte variante dans le carousel  |
|      (ex: "+1.2" en badge vert)                              |
|   2. CREATIVE MODE BADGE : Pour Creative Balanced, griser    |
|      les 6 critères partiellement obsolètes. Pour Creative   |
|      Intense, griser les 9 critères obsolètes avec badge     |
|      "Non applicable en mode Intense"                        |
|   3. FAIBLESSES CIBLÉES VISIBLES : Afficher les 2-3         |
|      faiblesses ciblées au lancement de la génération        |
|      (ex: "Ciblage: skin texture, composition"avo)              |
|   4. SCORE AJUSTÉ : Calculer un "score pertinent" qui        |
|      n'inclut que les critères applicables au mode choisi    |
|                                                              |
|   Fichiers: VariantCarousel.tsx, DetailsTab.tsx,             |
|     QuantumPanel (inline), EnhancementFlow.tsx               |
|   Risques: FAIBLE — UI only, aucun impact backend/scoring   |
+-------------------------------------------------------------+
| PLAN B : "Full Scorer Adaptation"                            |
|   Impact: 9/10 | Faisabilité: 5/10 | Effort/Valeur: 5/10   |
|                                                              |
|   Modifier aiClient.ts pour passer renderMode au scorer.     |
|   Repondérer les critères côté backend. Plus "correct"       |
|   architecturalement mais touche un god-module (4481 lignes) |
|   + risque ÉLEVÉ de régression Faithful. Nécessite un        |
|   re-calibrage complet du scoring.                           |
+-------------------------------------------------------------+
| PLAN C : "Minimal — Deltas Visibility Only"                  |
|   Impact: 5/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10   |
|                                                              |
|   Juste rendre les deltas plus visibles (badge sur carte     |
|   variante + faiblesses ciblées). Ne résout PAS la           |
|   contradiction Creative. Rapide mais incomplet.             |
+-------------------------------------------------------------+
```

---

## MATRICE DE PRIORISATION PARETO

### P0 — URGENT (prochaine session, < 3h total)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 1 | 🔴 Badge delta final_score sur chaque carte variante du carousel | 30min | TRÈS HAUT | VariantCarousel.tsx |
| 2 | 🔴 Afficher les faiblesses ciblées ("Targeting: skin texture, composition") avant génération | 30min | HAUT | EnhancementFlow.tsx |
| 3 | 🔴 Griser les critères obsolètes en Creative (Balanced: 6, Intense: 9) dans QuantumPanel | 1h | TRÈS HAUT | DetailsTab.tsx + prop `renderMode` |
| 4 | 🟠 Calculer et afficher un "score pertinent" excluant les critères non-applicables | 1h | TRÈS HAUT | DetailsTab.tsx |
| 5 | 🟠 Afficher `refinementGoal.diagnosis` lors du raffinement | 20min | HAUT | EnhancementFlow.tsx |

### P1 — SPRINT SUIVANT (< 4h total)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 6 | Passer `renderMode` + `intensityMode` comme props à ScoreBreakdown + QuantumPanel | 30min | MOYEN | ScoreBreakdown.tsx, DetailsTab.tsx |
| 7 | Adapter les seuils de couleur par mode (vert/ambre/rouge ajustés) | 1h | MOYEN | QuantumPanel inline dans DetailsTab |
| 8 | Afficher les poids dérivés appliqués (transparence scoring) | 1h | MOYEN | DetailsTab.tsx |
| 9 | Enrichir les deltas dans History (4 catégories au lieu de final_score seul) | 1h | MOYEN | History.tsx |
| 10 | Tooltip explicatif sur les critères grisés ("Ce critère n'est pas pertinent en mode Creative Intense car...") | 30min | MOYEN | DetailsTab.tsx |

### P2 — VAGUE FUTURE (quand pertinent)

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 11 | Passer `renderMode` au scorer backend (modification aiClient.ts) | 3h+ | HAUT mais risqué |
| 12 | Repondérer les critères par mode au niveau du scorer | 4h+ | HAUT mais risqué |
| 13 | Mode "Simple" vs "Expert" pour le scoring (toggle 4 critères / 16 critères) | 2h | MOYEN |
| 14 | Preview des faiblesses ciblées avec mini-visualisation (heatmap zones) | 4h+ | MOYEN |

---

---
---

# ADDENDUM — ANALYSE FORENSIQUE : REFINEMENT, IDENTITÉ & IMAGES FLOUES
**Date:** 2026-04-14 (même session)
**Méthodologie:** 3 agents parallèles supplémentaires (~220k tokens d'exploration) — refinement identity rebasing, blurry input handling, refinement loop mechanics

---

## TABLE DES MATIÈRES (ADDENDUM)

9. [AXE F — Mécanique du Refinement : Étape par Étape](#axe-f)
10. [AXE G — Rebasing Identité : Original vs Variante](#axe-g)
11. [AXE H — Le Paradoxe de l'Image Floue](#axe-h)
12. [AXE I — SMART_RESTORATION_LOCK : La Solution Actuelle](#axe-i)
13. [AXE J — Cross-Checks : Cohérence du Pipeline Complet](#axe-j)
14. [SYNTHÈSE ADDENDUM — Scorecard Étendue](#synthese-addendum)
15. [PLAN 30 TO 3 ÉTENDU](#plan-30-to-3-etendu)
16. [MATRICE PARETO ÉTENDUE](#matrice-pareto-etendue)

---

## AXE F — MÉCANIQUE DU REFINEMENT : ÉTAPE PAR ÉTAPE
**Score : 9/10** — Architecture solide, bien tracée, limitations connues

### F.1 — Flux complet du refinement

| Étape | Composant | Fichier | Lignes | Action |
|-------|-----------|---------|--------|--------|
| 1 | User click "Refine" | VariantCarousel.tsx | 521-546 | `onRefine(idx)` appelé |
| 2 | Handler wrapper | EnhancementFlow.tsx | 259-265 | `executeRefinement()` invoqué |
| 3 | Score comparison | useEnhancementGeneration.ts | 898-915 | `calculateRefinementGoal(before, after)` |
| 4 | Payload construction | useEnhancementGeneration.ts | 950-985 | Request body avec `isRefinement: true` |
| 5 | Backend intake | enhance-image/index.ts | 271-276 | Parse refinement flags |
| 6 | Strength override | enhance-image/index.ts | 1759-1810 | Goal-specific intensity mapping |
| 7 | Generation img2img | enhance-image/index.ts | 1990-2017 | Variante comme input, original comme ref |
| 8 | Identity pass | enhance-image/index.ts | 2251-2324 | Si `shouldReinforceIdentity=true` |
| 9 | Scoring | enhance-image/index.ts | 2183-2203 | `scoreImageSmart()` sur le résultat |
| 10 | SSE response | useEnhancementGeneration.ts | 1019-1029 | Réception + tracking parent-child |

### F.2 — Ce que le payload contient

```typescript
{
  imageBase64: variantBase64,           // IMAGE DE LA VARIANTE (pas l'original)
  originalImageBase64: originalBase64,  // ORIGINAL = ref identité uniquement
  isRefinement: true,
  refinementGoal: 'fix_skin_texture',   // 1 des 16 goals atomiques
  refinementDiagnosis: 'Skin texture score (4.8)...',
  granularDiagnostic: { identity, theme, aesthetics, technical }, // 16 scores
  shouldReinforceIdentity: true,        // Conditionnel
  renderMode: 'faithful',              // TOUJOURS faithful pour refinement
  enhancementMode: 'subtle',           // TOUJOURS subtle pour refinement
}
```

**Point critique :** Le refinement est TOUJOURS `faithful + subtle`, même si la variante originale a été générée en `creative + intense`. C'est intentionnel — le raffinement est chirurgical, pas transformatif.

### F.3 — Limites et conditions d'arrêt

| Condition | Seuil | Effet | Fichier:Ligne |
|-----------|-------|-------|---------------|
| Max cycles | 10 par variante | Bouton "Refine" désactivé | useEnhancementGeneration.ts:884 |
| Physics ceiling | `final_score ≥ 9.6` | Arrêt automatique | scoringConstants.ts:13 |
| No refinement needed | Aucun sub-score < 5.5, pas de régression | Arrêt avec toast success | useEnhancementGeneration.ts:919 |
| Coût | 0 crédits | Le refinement est GRATUIT | enhance-image/index.ts:452 |

### F.4 — Décision de design : était-ce une bonne idée ?

**Verdict : EXCELLENTE ARCHITECTURE**

- **Pourquoi c'est bien :** Le refinement gratuit encourage l'itération. Le mode `faithful+subtle` empêche les dérives. La limite de 10 cycles est raisonnable. Le tracking parent-child (`refinedFrom`) permet un arbre de généalogie.
- **Seule lacune :** Le refinement est **mono-goal** — il cible UN SEUL critère à la fois. Si 3 critères sont faibles, il faut 3 cycles de refinement séquentiels. Pas de refinement multi-critère.

---

## AXE G — REBASING IDENTITÉ : ORIGINAL VS VARIANTE
**Score : 8/10** — Logique correcte pour la 1ère gen et le refinement, avec un edge case non traité

### G.1 — Le mécanisme de comparaison

La question centrale : **QUAND on compare les scores, on compare PAR RAPPORT À QUOI ?**

```typescript
// useEnhancementGeneration.ts:910-913
const beforeScores: EvaluationScores = ctx.initialQuantumScores ?? afterScores;
const refinementResult = calculateRefinementGoal(beforeScores, afterScores);
```

| Situation | `before` (baseline) | `after` (mesuré) | Signification |
|-----------|--------------------|--------------------|---------------|
| **1ère génération** | `initialQuantumScores` (original) | Scores de la variante | "La variante a-t-elle amélioré l'original ?" |
| **Refinement N** | `initialQuantumScores` (original) | Scores de la variante raffinée | "La variante raffinée a-t-elle amélioré l'ORIGINAL ?" |
| **Fallback (pas de quantum initial)** | `afterScores` (la variante elle-même) | `afterScores` | Delta = 0 partout → cible le sub-score absolu le plus faible |

**Point crucial :** `beforeScores` est TOUJOURS l'original (quand quantum disponible). Même au 5ème raffinement, on compare TOUJOURS par rapport à l'image originale, pas par rapport au raffinement précédent.

### G.2 — Les 4 critères identité : rebasing sur l'original

Pour les goals identité (`fix_osteological`, `fix_feature_fidelity`, `fix_skin_texture`, `fix_skin_tone`), le système fait un **double rebasing** :

**Niveau 1 — Scoring :** `calculateRefinementGoal()` compare les scores identity de la variante aux scores identity de l'ORIGINAL (gemini.ts:311-348)

**Niveau 2 — Pixel :** L'Identity Pass utilise l'IMAGE ORIGINALE comme référence physique (enhance-image:2327-2329) :
```typescript
const referenceImageForIdentity = originalImageUrl
  ? originalImageUrl
  : (originalImageBase64 ? `data:image/jpeg;base64,${originalImageBase64}` : null);
```

**Avec des prompts chirurgicaux par goal** (enhance-image:2254-2315) :
- `fix_osteological` : "RESTORE EXACT skull geometry from reference"
- `fix_feature_fidelity` : "RESTORE EXACT facial proportions from reference"
- `fix_skin_texture` : "RESTORE natural pore structure from reference"
- `fix_skin_tone` : "MATCH original skin undertone precisely"

**Strength de l'Identity Pass :** 0.22 (vs 0.28 en single-shot) → plus chirurgical, moins transformatif.

### G.3 — Les 12 autres critères : PAS de rebasing sur l'original

Pour les goals non-identity (theme, aesthetics, technical), le refinement :
- Compare les SCORES par rapport à l'original (`beforeScores`)
- Mais utilise la VARIANTE comme image source pour la génération
- L'original n'est pas utilisé comme référence pixel

**C'est logiquement correct :** Pour `fix_composition` ou `fix_color_harmony`, on veut améliorer la VARIANTE, pas restaurer l'original. L'original avait peut-être une mauvaise composition qu'on a améliorée.

### G.4 — Edge case : refinements successifs et dérive identité

**Le problème théorique :**

```
Original → Variante V1 (identité 8.5) → Refinement R1 (fix_composition, identité 8.2)
→ Refinement R2 (fix_color_harmony, identité 7.9) → Refinement R3 (fix_sharpness, identité 7.5)
```

Chaque refinement non-identity peut **faire régresser l'identité** progressivement. Le système ne lance un `fix_identity` que si l'identité tombe sous 5.5 (CRITICAL_THRESHOLD).

**Le gap :** Entre 8.5 et 5.5, l'identité peut dériver SANS déclencher de correction. 3 points de marge = ~3-4 cycles de refinement où l'identité dégrade silencieusement.

**Mitigation actuelle :** L'Identity Pass avec `shouldReinforceIdentity` est conditionnel sur `refinementResult.needsOriginalReference`. Pour les goals non-identity, cette condition peut être `false` → pas d'Identity Pass → identité non-protégée.

### G.5 — Décision de design : était-ce une bonne idée ?

**Verdict : BONNE ARCHITECTURE AVEC UN EDGE CASE NON TRAITÉ**

- **Pourquoi c'est bien :** Le double rebasing (score + pixel) pour les goals identity est le pattern correct. Toujours comparer à l'original garantit une "North Star" stable.
- **Pourquoi c'est insuffisant :** La dérive identité progressive pendant les refinements non-identity n'a pas de garde-fou avant 5.5. Il faudrait soit un seuil plus haut (ex: 7.0), soit un Identity Pass systématique sur chaque refinement.
- **Impact utilisateur :** Un utilisateur qui fait 5-6 refinements sur la composition/couleur peut retrouver un visage légèrement différent sans comprendre pourquoi.

---

## AXE H — LE PARADOXE DE L'IMAGE FLOUE
**Score : 6/10** — Problème fondamental identifié, workaround pragmatique mais imparfait

### H.1 — Le paradoxe énoncé

> **"Restaurer l'identité depuis une image floue, c'est restaurer quelque chose qu'on ne peut pas voir."**

Si l'image originale est floue (sharpness = 3/10, resolution = 4/10) :

| Ce que le système DEMANDE | Ce qu'il a comme RÉFÉRENCE | Le résultat |
|---------------------------|---------------------------|-------------|
| "Restore EXACT skull geometry" | Image floue → géométrie approximative | Approximation, pas restauration |
| "Restore natural pore structure" | Image floue → pores invisibles | INVENTION de pores plausibles |
| "Match original skin undertone" | Image floue → tons imprécis | Estimation, pas correspondance |
| "Preserve exact eye shape" | Image floue → contours diffus | Interprétation, pas préservation |

### H.2 — Détection du flou dans le pipeline

Le système détecte explicitement le flou à **3 endroits** :

| Étape | Fichier | Lignes | Mécanisme |
|-------|---------|--------|-----------|
| 1. Analyse initiale | analyze-image/index.ts | 284-304 | `geminiDiagnosis.sharpness` ∈ {soft, motion_blur, out_of_focus} |
| 2. Pre-generation | enhance-image/index.ts | 1155-1172 | `earlyIsBlurry` — préserve les termes de sharpening dans le prompt |
| 3. Strength adaptation | enhance-image/index.ts | 1824-1842 | `BLUR_BOOST` +0.15, cap 0.65 |

### H.3 — La chaîne de traitement pour une image floue

```
IMAGE FLOUE (sharpness=3/10)
    ↓
1. analyze-image : Détecte blur → quantum_scores.technical.sharpness = 3.0
    ↓
2. Frontend : initialWeaknesses = ["sharpness (3.0)", "resolution (4.0)", ...]
    ↓
3. enhance-image : BLUR_BOOST +0.15 strength → plus de latitude pour reconstruire
    ↓
4. faithfulEngine : SMART_RESTORATION_LOCK activé → "IGNORE source texture, REGENERATE"
    ↓
5. Nano Banana/FLUX : Génère une variante PLUS NETTE que l'original
    ↓
6. ESRGAN : Upscale 2x/4x APRÈS génération (pas avant)
    ↓
7. Scoring : isEnhanced=true → "ne pénalise pas pour être différent du flou original"
    ↓
VARIANTE NETTE (sharpness=7-8/10) mais identité APPROXIMATIVE
```

**Point critique : AUCUN preprocessing de l'input.** L'image floue est envoyée TELLE QUELLE au modèle de génération. Il n'y a pas d'upscaling ou de denoising de l'input AVANT la génération.

### H.4 — ESRGAN : timing dans le pipeline

**ESRGAN est appliqué APRÈS la génération** (`enhance-image/index.ts:2045-2086`), PAS avant.

```typescript
// Phase 3 M6: ULTRA DETAIL PIPELINE (ESRGAN + Polish)
if (detailLevel !== 'standard' && generatedImageUrl) {
  const esrganScale = detailLevel === 'ultra' ? 4 : 2;
  const upscaledUrl = await callRealEsrganUpscale(generatedImageUrl, {
    scale: esrganScale as 2 | 4,
    faceEnhance: true  // GFPGAN — aide au deblur mais risque de changer la géométrie faciale
  });
}
```

**Conséquence :** L'ESRGAN aide la SORTIE, pas l'ENTRÉE. Le modèle de génération travaille avec l'image floue comme référence.

**GFPGAN warning** (`aiClient.ts:2456`) :
> "GFPGAN ACTIVE — face_enhance=true. Monitor identity_preservation scores for regression. GFPGAN helps deblur but may alter facial geometry."

### H.5 — Les cas limites du scoring quantique pour images floues

| Critère | Score original (flou) | Score variante (net) | Delta | Problème |
|---------|:---------------------:|:--------------------:|:-----:|----------|
| `sharpness` | 3.0 | 8.0 | +5.0 | ✅ Correct — amélioration réelle |
| `resolution` | 4.0 | 7.5 | +3.5 | ✅ Correct — amélioration réelle |
| `skin_texture` | 4.5 | 7.0 | +2.5 | ⚠️ Texture INVENTÉE, pas restaurée |
| `osteological` | 5.0 | 6.5 | +1.5 | ⚠️ Géométrie APPROXIMÉE, pas exacte |
| `feature_fidelity` | 5.5 | 7.0 | +1.5 | ⚠️ Proportions ESTIMÉES |

**Le problème sémantique :** Les scores montrent une amélioration (+), mais la "amélioration" identitaire est en réalité une **estimation** — le modèle a inventé des détails qu'il ne pouvait pas voir dans l'original.

### H.6 — Décision de design : était-ce une bonne idée ?

**Verdict : WORKAROUND PRAGMATIQUE — la meilleure option dans les contraintes actuelles, mais fondamentalement limité**

- **Pourquoi c'est le bon choix :** Refuser de traiter les images floues n'est pas une option produit. Le SMART_RESTORATION_LOCK est le meilleur compromis : on verrouille ce qu'on PEUT voir (géométrie grossière), on régénère ce qu'on NE PEUT PAS voir (texture).
- **Pourquoi c'est limité :** L'identité restaurée est une APPROXIMATION. Pour des images très floues, le modèle invente plus qu'il ne restaure. L'utilisateur ne le sait pas — il voit des scores d'amélioration qui masquent le fait que l'identité est estimée.
- **Ce qui manque :** Un avertissement clair à l'utilisateur quand l'image est floue : "Résultat approximatif — l'identité est estimée à partir d'une image de basse qualité".

---

## AXE I — SMART_RESTORATION_LOCK : LA SOLUTION ACTUELLE
**Score : 7/10** — Mécanisme bien pensé, 2 modes distincts, mais communication utilisateur absente

### I.1 — Localisation et philosophie

**Fichier :** `supabase/functions/_shared/faithfulEngine.ts:837-961`

```
v10.6 CRITICAL FIX: If image is BLURRY, we must NOT "preserve texture" (= preserve blur)
Instead: REGENERATE texture while LOCKING structure (bone, shape, position)

TWO MODES:
- SHARP IMAGE: Preserve existing texture, enhance quality
- BLURRY IMAGE: IGNORE source texture, REGENERATE details, KEEP structure
```

### I.2 — Les 2 modes de restauration

**Mode SHARP (image nette) — faithfulEngine.ts:~925** :
- Préserve la texture existante
- Améliore la qualité (sharpening, denoising)
- Garde les pores, grains, taches de rousseur EXACTEMENT comme l'original

**Mode DEBLUR (image floue) — faithfulEngine.ts:937-944** :
```
DEBLUR MODE: Source is blurry.
Structure locked. Same face, same pose. Regenerate sharp texture.
Eyes crisp. Skin pores visible. Hair strands defined.
Aggressive sharpening. Same person, sharp quality.
```

**Mode GROUP DEBLUR (groupe flou) — faithfulEngine.ts:891-901** :
```
GROUP RESTORATION MODE:
UNIFORM SHARPNESS: All faces get equal treatment - foreground AND background.
SMALL FACE PRIORITY: Background faces need MORE sharpening, but KEEP PROPORTIONS.
RESTORE eyes/nose/mouth on distant faces. Do NOT invent new features.
REMOVE atmospheric haze. Clean separation between subjects.
CONSTRAINT: Stay TRUE to source pixels. Sharpen what EXISTS, don't fabricate.
```

### I.3 — Détection du flou (double méthode)

```typescript
// faithfulEngine.ts:846-859
const isBlurryFromPrompt = sharpnessSignal.includes('blur') ||
  sharpnessSignal.includes('soft focus') ||
  sharpnessSignal.includes('out of focus') ||
  sharpnessSignal.includes('flou') ||
  sharpnessSignal.includes('motion blur');

// Combine BOTH blur detection methods
const isBlurrySourceFinal = isBlurrySource || isBlurryFromPrompt;
```

Deux sources de détection combinées :
1. **Paramètre Gemini** : `isBlurrySource` (de `technical_diagnosis.sharpness`)
2. **Analyse prompt** : `isBlurryFromPrompt` (mots-clés dans le prompt)

### I.4 — La contradiction sémantique

Le système dit simultanément :
- `faithfulEngine.ts` : "IGNORE source texture, REGENERATE sharp texture" ✅
- `enhance-image identity pass` : "RESTORE EXACT skull geometry from reference" ❌ (impossible si flou)

**Ces deux instructions se contredisent pour les images floues.** SMART_RESTORATION_LOCK dit d'ignorer la source, mais l'Identity Pass dit de restaurer exactement depuis la source.

**Résolution implicite :** La STRUCTURE est verrouillée (géométrie grossière visible même en flou), la TEXTURE est régénérée (inventée). Le modèle fait un compromis : il interprète "exact geometry" comme "best approximation from blurry source" et "natural texture" comme "plausible human skin at this resolution".

### I.5 — Décision de design : était-ce une bonne idée ?

**Verdict : BONNE IDÉE — mais la contradiction doit être documentée et communiquée**

- **Pourquoi c'est bien :** Le mode dual (sharp vs deblur) est le pattern correct. Préserver du flou serait catastrophique ("restaurer la médiocrité"). La séparation structure/texture est biologiquement saine (os = invariant, peau = adaptative — cf. Ostéologie vs Myologie du GUG DNA).
- **Ce qui manque :**
  1. Un prompt plus nuancé pour l'Identity Pass quand l'image est floue ("approximate geometry" au lieu de "exact geometry")
  2. Un indicateur UI quand le mode DEBLUR est activé
  3. Un score de confiance identité ("90% match" vs "60% approximation")

---

## AXE J — CROSS-CHECKS : COHÉRENCE DU PIPELINE COMPLET
**Score : 7.5/10** — Pipeline cohérent dans les cas normaux, 3 edge cases non traités

### J.1 — Flux normal (image nette) : VÉRIFIÉ ✅

```
Original (sharp) → Quantum scoring (16 critères) → initialWeaknesses (3 plus faibles)
→ Generation (ciblage faiblesses) → Scoring variante → calculateRefinementGoal(original, variante)
→ Refinement (goal-specific) → Identity Pass (original comme ref) → Re-scoring → OK
```

Tout est connecté, aucune donnée perdue. ✅

### J.2 — Flux image floue : 3 DÉCONNEXIONS identifiées

#### 🟠 DÉCONNEXION 1 : Pas de preprocessing de l'input
- L'image floue va DIRECTEMENT au modèle de génération
- ESRGAN n'est appliqué qu'en SORTIE
- **Fix potentiel :** Appliquer ESRGAN sur l'INPUT avant génération pour donner une meilleure référence au modèle

#### 🟠 DÉCONNEXION 2 : Identity Pass "exact" vs input "approximatif"
- L'Identity Pass demande "RESTORE EXACT skull geometry from reference"
- La référence est floue → le modèle ne peut qu'approximer
- **Fix potentiel :** Adapter le prompt Identity Pass quand `isBlurrySourceFinal=true` → "APPROXIMATE geometry" au lieu de "EXACT geometry"

#### 🟠 DÉCONNEXION 3 : Aucune communication utilisateur
- Le mode DEBLUR est activé silencieusement
- L'utilisateur ne sait pas que son image est détectée comme floue
- Il ne sait pas que l'identité est approximative, pas exacte
- **Fix potentiel :** Badge "Image floue détectée — résultats approximatifs" dans l'UI

### J.3 — Edge case : multi-refinement avec image floue

| Cycle | Input | Référence identité | Risque |
|-------|-------|--------------------|---------|
| Gen 1 | Original (flou) | initialWeaknesses | Identité approximée, texture inventée |
| Refine 1 | Variante V1 (nette) | Original (flou) | Identity Pass tente de "restaurer" depuis le flou |
| Refine 2 | Variante R1 | Original (flou) | Idem — référence toujours floue |
| Refine 3 | Variante R2 | Original (flou) | Chaque cycle réintroduit potentiellement des artefacts du flou |

**Le problème :** À chaque Identity Pass, le modèle regarde l'image floue et tente de faire correspondre. Mais la variante raffinée est NETTE — donc le modèle doit "dégrader" pour correspondre au flou, puis "améliorer" pour être net. C'est une oscillation contradictoire.

**Solution potentielle :** Après la 1ère génération réussie (identité validée par scoring > 7.0), utiliser la VARIANTE VALIDÉE comme nouvelle référence identité au lieu de l'original flou. Ceci stabiliserait les refinements successifs.

### J.4 — Edge case : Creative Intense + image floue

Ce cas combine DEUX problèmes :
1. Creative Intense transforme volontairement (pose, tenue, fond)
2. L'image originale est floue → identité approximative

**Résultat :** Le modèle doit simultanément (a) transformer la personne artistiquement ET (b) préserver une identité qu'il ne peut qu'approximer. C'est le cas le plus difficile du pipeline.

**État actuel :** Aucune gestion spécifique. Le SMART_RESTORATION_LOCK s'applique, mais Creative Intense a un strength de 0.72 qui écrase la plupart des protections identitaires.

---

## SYNTHÈSE ADDENDUM — SCORECARD ÉTENDUE

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| **F — Mécanique Refinement** | 9/10 | ✅ EXCELLENT | Flux complet, gratuit, bien tracé, limites saines |
| **G — Rebasing Identité** | 8/10 | 🟡 BON | Double rebasing correct, edge case dérive progressive non-gardé (seuil 5.5 trop bas) |
| **H — Paradoxe Image Floue** | 6/10 | 🟠 INSUFFISANT | Workaround pragmatique, identité ESTIMÉE pas RESTAURÉE, communication absente |
| **I — SMART_RESTORATION_LOCK** | 7/10 | 🟡 BON | Mécanisme solide, contradiction sémantique avec Identity Pass |
| **J — Cross-Checks Pipeline** | 7.5/10 | 🟡 BON | Flux normal OK, 3 déconnexions pour images floues |

**Score moyen addendum : 7.5/10**

**Score global rapport complet (Axes A-J) : 7.0/10**

| Domaine | Score | Axes |
|---------|-------|------|
| Pipeline scoring | 9/10 | A |
| Creative mode | 4/10 | B |
| Deltas UI | 7/10 | C |
| Transparence | 5/10 | D |
| Cross-checks scoring | 8/10 | E |
| Refinement mécanique | 9/10 | F |
| Rebasing identité | 8/10 | G |
| Images floues | 6/10 | H |
| SMART_RESTORATION_LOCK | 7/10 | I |
| Cross-checks pipeline | 7.5/10 | J |

---

## PLAN 30 TO 3 ÉTENDU

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : "Identity Shield + Blur Transparency" |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10   |
|                                                              |
|   1. IDENTITY DRIFT GUARD (Backend léger)                    |
|      - Ajouter un seuil WARNING_IDENTITY = 7.0 (au lieu     |
|        du CRITICAL_THRESHOLD = 5.5 actuel)                   |
|      - Si identité tombe sous 7.0 pendant un refinement     |
|        non-identity → forcer un Identity Pass sur le cycle   |
|        suivant                                               |
|                                                              |
|   2. BLUR TRANSPARENCY (Frontend)                            |
|      - Badge "Image de basse qualité détectée" quand         |
|        isBlurrySource=true                                   |
|      - Tooltip : "Les résultats sont des approximations      |
|        — pour une meilleure précision, utilisez une image    |
|        plus nette"                                           |
|                                                              |
|   3. ADAPTIVE IDENTITY PROMPT (Backend léger)                |
|      - Si isBlurrySource=true, adapter le prompt Identity    |
|        Pass : "APPROXIMATE geometry" au lieu de "EXACT"      |
|      - Ajouter : "Prioritize PLAUSIBLE human features        |
|        over exact pixel match"                               |
|                                                              |
|   Fichiers: faithfulEngine.ts, enhance-image/index.ts,       |
|     types/gemini.ts, EnhancementFlow.tsx                     |
|   Risques: Faible — seuils et prompts seulement              |
+-------------------------------------------------------------+
| PLAN B : "ESRGAN Pre-Processing"                             |
|   Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10   |
|                                                              |
|   Appliquer ESRGAN sur l'INPUT avant génération pour         |
|   fournir une meilleure référence. Plus correct mais :       |
|   - +1 appel API Replicate (~3s latence, ~$0.01)            |
|   - Risque GFPGAN : peut altérer la géométrie AVANT         |
|     même la génération                                       |
|   - Complexité : quel scale ? (2x risque artefacts, 4x      |
|     trop lent)                                               |
+-------------------------------------------------------------+
| PLAN C : "Validated Reference Rebasing"                      |
|   Impact: 7/10 | Faisabilité: 5/10 | Effort/Valeur: 4/10   |
|                                                              |
|   Après la 1ère génération, si identité > 7.0, utiliser      |
|   la VARIANTE VALIDÉE comme nouvelle référence identité      |
|   au lieu de l'original flou. Stabilise les refinements.     |
|   Mais : complexité accrue, perte de lien avec l'original,   |
|   régression possible si V1 avait une identité "estimée      |
|   mais fausse".                                              |
+-------------------------------------------------------------+
```

---

## MATRICE PARETO ÉTENDUE

### P0 — URGENT (prochaine session, < 2h)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 1 | 🔴 Identity Drift Guard : seuil WARNING_IDENTITY = 7.0, force Identity Pass si identité < 7.0 pendant refinement non-identity | 30min | TRÈS HAUT | types/gemini.ts + enhance-image/index.ts |
| 2 | 🔴 Badge "Image floue détectée" dans l'UI quand `isBlurrySource=true` | 30min | HAUT | EnhancementFlow.tsx |
| 3 | 🟠 Adapter prompt Identity Pass pour images floues : "APPROXIMATE" au lieu de "EXACT" | 20min | HAUT | enhance-image/index.ts:2254-2315 |

### P1 — SPRINT SUIVANT (< 3h)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 4 | Tooltip explicatif sur le badge "Image floue" avec conseil d'utiliser une photo plus nette | 20min | MOYEN | EnhancementFlow.tsx |
| 5 | Score de confiance identité visible dans QuantumPanel ("Confiance identité: ~90%" vs "~60%") | 1h | MOYEN | DetailsTab.tsx |
| 6 | Passer `isBlurrySource` dans le SSE variant event pour que le frontend en soit informé | 30min | MOYEN | enhance-image/index.ts + useEnhancementGeneration.ts |
| 7 | Refinement multi-critère : cibler les 2-3 faiblesses les plus critiques en 1 cycle | 2h | HAUT | types/gemini.ts + faithfulEngine.ts |

### P2 — VAGUE FUTURE

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 8 | ESRGAN pre-processing de l'input pour images floues | 2h+ | HAUT mais risqué |
| 9 | Validated Reference Rebasing (utiliser V1 comme ref après validation) | 3h+ | MOYEN |
| 10 | Scoring adaptatif : pondérer identity_confidence par la qualité de l'input | 2h | MOYEN |
| 11 | Mode "Restauration Photo" dédié pour images très dégradées | 4h+ | HAUT |

---

**Addendum réalisé le 2026-04-14**
**Auditeur : Claude Code (Opus 4.6) — 6 agents parallèles au total, ~440k tokens d'exploration forensique**
**Prochaine étape : Approbation utilisateur → exécution Plan A (P0) combiné avec Plan A du rapport principal**
