# 🔬 AUDIT FORENSIQUE — Quantum Lock Focus : Pipeline Refinement × Scoring (Top-3 Weakest)

**Date :** 2026-04-20
**Auteur :** Claude (Lead Architect & CTO — Opus 4.7 1M)
**Scope :** Pipeline complet de refinement (targeting → prompt → génération → scoring → UI). Vérification forensique de la plainte utilisateur : *« le refinement claim cibler les 3 sub-scores les plus faibles, mais en pratique d'autres détails gagnent/perdent des points »*.
**Méthodologie :**
- 3 agents parallèles (Explore) + lectures ciblées Grep+Range (±30 lignes) — ~180k tokens d'exploration
- Rétrospective forensique des résolutions claim-as-resolved : V20.0, V25.0, V25.1, V25.2, V26.1, V27.0, V28.0, V28.1
- Cross-check avec 2 audits antérieurs (`AUDIT_REFINEMENT_QUANTUM_SCORING_2026-04-16.md`, `AUDIT_QUANTUM_SCORING_REFINEMENT_2026-04-16.md`) + 2 rapports de vérification (`VERIFICATION_V25_2_REFINEMENT_POLISH.md`, `VERIFICATION_V28_PROPORTIONAL_BLENDING_REFINEMENT.md`)
- Graphify query sur les nodes : `calculateRefinementGoal`, `extractWeaknessProfile`, `buildQuantumDirective`, `scoreImageSmart`, `correctivePassBlock`, `improvement_delta`
- Token Shield appliqué : grep-before-read sur god-modules (aiClient 4481L, enhance-image 3246L, faithfulEngine 1719L, signatureBlend 2449L, goldenMasterPrompt 1780L)

**Mode :** READ-ONLY — aucune modification code effectuée. Plan de résolution proposé à la fin, en attente de validation.

---

## 📋 Table des Matières

- [Axe 1 — Dilution structurelle du corrective block dans le prompt](#axe-1)
- [Axe 2 — `buildQuantumDirective()` : sabotage silencieux du top-3 focus](#axe-2)
- [Axe 3 — Scoring post-refinement aveugle à l'intention de targeting](#axe-3)
- [Axe 4 — Deltas secondaires perdus côté frontend](#axe-4)
- [Axe 5 — Transparence pré-refinement + switch silencieux Creative→Faithful](#axe-5)
- [Axe 6 — Condensation abusive du vocabulaire secondaire (régression V25.2)](#axe-6)
- [Synthèse Globale — Scorecard](#synthese)
- [Rétrospective : les résolutions V25.2 / V28.1 étaient-elles bonnes ?](#retro)
- [Plan 30 TO 3](#plan)
- [Matrice de Priorisation Pareto (P0 / P1 / P2)](#pareto)
- [Pied de Page](#footer)

---

<a id="axe-1"></a>
## Axe 1 — Dilution structurelle du corrective block dans le prompt

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `correctivePassBlock` assemblé (16 cases primary) | ≈ 800-900 chars par goal | `faithfulEngine.ts:85-483` | ✅ Dense, SOTA |
| Secondary blocks (multi-criteria 20%/20%) | ≈ 150-250 chars par secondary (x2) | `faithfulEngine.ts:487-514` | 🔴 Condensé à 1 phrase |
| CORRECTIVE REINFORCEMENT END (v28.1 dual injection) | ≈ 320 chars | `faithfulEngine.ts:1686-1700` | 🟠 Sous-dimensionné |
| **Sous-total corrective** | **≈ 1 570 chars** | — | — |
| Sections non-correctives (21 étages identifiés) | ≈ 9 630 → 15 650 chars | `faithfulEngine.ts:1509-1702` | 🔴 6× plus que corrective |
| BIOMETRIC_LOCK (étage 4b) | 800-1 200 chars | `faithfulEngine.ts` | Verrou identité prioritaire |
| CONTEXT + GEMINI_RECIPE (étages 1a+1b) | 1 100-1 800 chars | `faithfulEngine.ts` | Vision prend l'ascendant |
| DERIVATIVE_CONTEXT + quantumDirective (étage 2.5) | 400-700 chars | `faithfulEngine.ts:1312` | Injection contradictoire (cf. Axe 2) |
| ZONE_SYSTEM (étage 3) | 600-1 000 chars | `faithfulEngine.ts` | Technicien signature |
| **Prompt total typique** | **≈ 11 200 → 17 220 chars** | — | — |
| **Ratio corrective / total** | **9 → 14 %** | — | 🔴 **SMOKING GUN** |

### Analyse critique

**Ce qui est bien fait :**
- Le corrective block est positionné en **étage -1** (priorité maximale logique) — `faithfulEngine.ts:1519`
- Chaque goal primaire a un bloc SOTA riche : BIOMETRIC_LOCK, LANDMARK_LOCK, V4_TEXTURE_RESTORER, DECONVOLUTION, OPTICAL_PHYSICS, f/2.8→f/4 DOF... Vocabulaire physique réel (Preuve : `faithfulEngine.ts:92-110` pour `osteological`, `296-316` pour `depth_bokeh`, `366-387` pour `sharpness`)
- V28.1 a ajouté une **dual injection END** (`faithfulEngine.ts:1686-1700`) pour re-activer la priorité en fin de prompt — principe sain (effet de récence)

**Pourquoi c'est insuffisant :**
- La primauté logique de l'étage -1 est **annihilée par le volume** : 1 570 chars de corrective face à 9 630-15 650 chars de mandats concurrents. Le signal corrective est **noyé** dans le bruit structurel
- Les modèles image-gen (Nano Banana, FLUX) traitent un prompt comme un **champ sémantique pondéré par densité** — pas comme une pile ordonnée. L'étage -1 perd son privilège quand il est 6-10× moins dense que le reste
- Le REINFORCEMENT END (320 chars) est **trop léger** pour contrer la gravité des étages 4a-4h (verrous scene/biometric/pose/skin/body) qui totalisent 2 500-4 200 chars juste avant
- **V28.1 a renforcé la bonne idée (dual injection) mais avec un budget char insuffisant** — fix partiel

### Impact utilisateur (concret)

> *« J'ai refiné pour fixer mon osteological (4.2/10). Le résultat montre osteological +0.8 mais composition -0.5 et color_harmony -0.3. Le delta global affiché est +0.1. J'ai l'impression que le refinement cherche à me faire une image générale "meilleure" au lieu de vraiment cibler ce que j'ai demandé. »*

**Traduction technique :** Le modèle image-gen, saturé par 15K chars de mandats génériques, traite le corrective comme un signal parmi d'autres → il optimise localement sur les verrous dominants (biometric, scene) et laisse dériver les critères non-verrouillés (composition, color_harmony).

### Déconnexions identifiées

- `faithfulEngine.ts:1519` place correctivePassBlock en tête de `sections` array, mais rien ne garantit son **poids sémantique** face aux 20 autres sections — pas de balise de priorité explicite (`[CRITICAL OVERRIDE]`, `[ABSOLUTE TOP PRIORITY]`)
- La dual injection END (`faithfulEngine.ts:1686-1700`) contient uniquement **le libellé** des goals, pas leurs directives physiques → le modèle se souvient *qu'il fallait fixer X* mais pas *comment*

### Cross-check

- **Backend ↔ Frontend :** Les targets partent correctement (FE envoie `refinementGoal` + `secondaryRefinementGoals` — `useEnhancementGeneration.ts:995-1014` → BE reçoit — `enhance-image/index.ts:279-281`). Le problème n'est **pas** à cette interface
- **Prompt layering :** V26.1 avait déplacé `faithfulGoals[techKey]` en HEAD de l'étage 2.5 DERIVATIVE_CONTEXT — bon. Mais ce pattern n'a pas été répliqué pour `correctivePassBlock` (qui reste au même endroit, étage -1)
- **Quarantaine v18.11 respectée :** Aucun texte ajouté après `buildFaithfulPrompt()` return (ligne 3431 de `enhance-image`). Seule la dual injection END est **à l'intérieur** du prompt assembly — OK

---

<a id="axe-2"></a>
## Axe 2 — `buildQuantumDirective()` : sabotage silencieux du top-3 focus

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `extractWeaknessProfile()` examine les 16 critères | Actif — tire de quantum_scores | `signatureBlend.ts:1167-1246` | ✅ Logique correcte en isolation |
| `buildQuantumDirective()` sort par **TECHNICIAN AFFINITY** (pas par refinement goal) | Actif | `signatureBlend.ts:1371-1419` | 🔴 Logique parallèle, pas refinement-aware |
| Directive générée dit : *« All 4 variants target every weakness »* | Phrase hardcodée ligne 1417 | `signatureBlend.ts:1417` | ⛔ **ANNULE le top-3 focus** |
| quantumDirective injecté dans DERIVATIVE_CONTEXT étage 2.5 | Actif en refinement **ET** initial gen | `faithfulEngine.ts:1312` | 🔴 Pas guardé par `isRefinement` |
| Pas de garde `if (isRefinement) { ... mode refinement-focused ... }` | Absent | `signatureBlend.ts:1371-1419` | ⛔ Trou architectural |

### Analyse critique

**Ce qui est bien fait :**
- `extractWeaknessProfile()` + `buildQuantumDirective()` ont été créés en V20.0 pour donner de l'intelligence **à la génération initiale** (4 variants, pas de targeting explicite → le directive liste les weaknesses vues par Gemini pour que chaque technicien sache où pousser)
- L'affinity matrix (16 critères × 4 techniciens PRIMARY/SECONDARY/SUPPORT/AWARE — `signatureBlend.ts` via `TECHNICIAN_WEAKNESS_AFFINITY`) est une architecture élégante pour la génération initiale
- V25.0 avait corrigé un bug critique (`sub_scores` vs `subScores` — casing) qui rendait tout ça aveugle → le fix est appliqué et effectif

**Pourquoi c'est insuffisant :**
- **Contradiction logique fatale** : en refinement, le frontend a **explicitement sélectionné top-3**. Le backend doit honorer ce choix, pas le diluer. Or `buildQuantumDirective()` ne sait **rien** du `refinementGoal` / `secondaryRefinementGoals` — elle liste les weaknesses **depuis son propre scan** des quantum_scores et appose la phrase *« All 4 variants target every weakness »* (signatureBlend.ts:1417)
- **Résultat concret** : l'utilisateur cible 3 weaknesses. Le prompt se termine avec une directive qui dit *« concentre-toi sur TOUTES les weaknesses »*. Les deux signaux se contredisent dans le même prompt → le modèle, pragmatique, fait un compromis → **dérive sur les non-ciblées**
- V20.0 était pensée **pour la génération initiale** (4 variants). Son application **sans discrimination** en refinement est un **oubli d'architecture** — pas un bug de code, un bug de couplage

### Impact utilisateur

> *« Le refinement n'améliore pas vraiment ce que je veux — on dirait qu'il essaie d'améliorer un peu tout. »*

**Traduction technique :** Le modèle reçoit deux ordres contradictoires dans le même prompt : (a) *focus sur top-3* (corrective étage -1 + REINFORCEMENT END), (b) *target every weakness* (quantumDirective étage 2.5). Le modèle moyenne → tu obtiens l'effet (b) perçu.

### Déconnexions identifiées

- **Aucun guard `isRefinement`** dans `buildQuantumDirective()` → elle fonctionne exactement pareil en refinement qu'en initial gen
- `signatureBlend.ts:1417` : la phrase *« All 4 variants target every weakness. YOUR technique is the differentiator. »* est **écrite en dur** → même si le directive était refinement-aware, cette phrase reste

### Cross-check

- **V25.0 fix (casing)** : vérifié encore effectif → `signatureBlend.ts` utilise bien `subScores` camelCase (pas de régression)
- **V20.0 architecture** : l'affinity matrix reste utile **en initial gen**. Le fix ne doit **pas** la supprimer — seulement la **condenser en mode refinement** pour pointer uniquement le top-3
- **Zéro Déconstruction respecté** : la résolution proposée (Axe 2.R, voir Plan 30 TO 3) sera additive : `if (isRefinement && refinementGoal) { buildRefinementFocusedDirective(primary, secondaries) } else { buildQuantumDirective(...) }` — deux branches, aucune suppression

---

<a id="axe-3"></a>
## Axe 3 — Scoring post-refinement aveugle à l'intention de targeting

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `scoreImageSmart()` signature | Ne reçoit PAS `refinementGoal` ni `secondaryGoals` | `aiClient.ts:786-796` | ⛔ API blind |
| Appel scoring post-refinement | Zéro contexte targeting passé | `enhance-image/index.ts:2365-2372` | ⛔ Smoking gun |
| Paramètres passés à `scoreImageSmart` | imageBase64, category, subCategory, derivative, recipeDescription, bodyContextualWeights, isEnhanced | `enhance-image/index.ts:2365-2372` | Aucune trace du goal |
| Calcul `improvement_delta` | `quantumScores.final_score - previousVariantScore` (delta GLOBAL) | `enhance-image/index.ts:2380` | 🔴 Pas per-critère |
| Per-critère deltas en SSE | Nested dans `quantum: quantumScores` — utilisable FE si calculé, mais non pré-calculé | `enhance-image/index.ts:2374-2384` | 🟠 Données dispo, pas agrégées |
| Frontend `DetailsTab` per-critère delta | Affiche les 16 deltas MAIS **sans highlight** du target | `DetailsTab.tsx:165-248` | 🟠 Info noyée |
| Backend mirror `calculateRefinementGoal()` | Utilisé pour NEXT refinement planning, PAS pour mesurer success | `types/gemini.ts:302-356` | ✅ Use-case correct mais pas de success metric |
| Mécanisme « success weighted by target » | **AUCUN** | — | ⛔ Inexistant |

### Analyse critique

**Ce qui est bien fait :**
- Les scores détaillés (16 sub-scores) **sont calculés** et transmis dans `quantum: quantumScores` → la donnée existe
- `improvement_delta` est correctement calculé en tant que delta global → c'est *un* chiffre valable, pas un bug

**Pourquoi c'est insuffisant — c'est LA cause racine de la plainte utilisateur :**
- **Le juge ne sait pas quoi juger en priorité.** `scoreImageSmart()` reçoit l'image raffinée comme une **image fraîche**, pas comme un raffinement ciblé. Elle retourne un score global comme si rien n'avait été ciblé
- **Delta global = bruit statistique en refinement** : un refinement bien mené sur `osteological` peut produire :
  - `osteological` : 4.2 → 6.8 (+2.6) ✅ *cible atteinte*
  - `composition` : 7.8 → 7.2 (-0.6) 🟡 *dérive collatérale*
  - `color_harmony` : 7.1 → 6.9 (-0.2) 🟡 *dérive collatérale*
  - Autres 13 critères : bruit ±0.1 à ±0.3
  - **Final score delta ≈ (2.6 × 0.25) + (-0.6 × 0.35) + (-0.2 × 0.35) = -0.10** → l'utilisateur voit **un delta négatif** malgré une cible **brillamment atteinte**
- Le frontend affiche les 16 deltas à parts égales → l'utilisateur doit faire l'agrégation mentale *« ok mais j'avais demandé osteological, donc ça a marché »* — la majorité ne fera pas cette gymnastique

### Impact utilisateur

> *« Le score global est resté pareil ou a baissé après le refinement, et pourtant je vois des changements. J'ai l'impression que le refinement bouge des trucs au hasard. »*

**Traduction technique :** Perception absolument correcte. Tant que `improvement_delta` agrège tout uniformément, un refinement réussi sur le target peut être masqué par des micro-régressions collatérales amplifiées par le poids catégoriel.

### Déconnexions identifiées

- **API `scoreImageSmart` blinde** : `aiClient.ts:786-796` ne prend aucun paramètre refinement. Fix = ajouter paramètres optionnels (additif, zéro déconstruction)
- **Pas de `targeted_delta` dans la réponse SSE** : `enhance-image/index.ts:2380` calcule seulement `improvement_delta` (global). Fix = calculer ET transmettre :
  - `improvement_delta` (global, garde actuel — backward compat)
  - `targeted_delta` (NEW — moyenne pondérée des 3 sub-scores ciblés)
  - `per_criterion_deltas: { osteological: +2.6, composition: -0.6, ... }` (NEW — pour UI richesse)

### Cross-check

- **Backend `gemini.ts:calculateRefinementGoal`** (`types/gemini.ts:302`) est le **mirror** du frontend. Tous les 2 identifient top-3. Mais **aucun des 2** n'est branché au scoring success → c'est l'anomalie structurelle
- **Graphify** confirme : `scoreImageSmart` et `calculateRefinementGoal` vivent dans des communautés différentes (community 2 vs 108 et 3) sans edge direct → isolation confirmée par la structure du graphe

---

<a id="axe-4"></a>
## Axe 4 — Deltas secondaires perdus côté frontend

**Score : 4/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `criterionDelta` calculé pour PRIMARY goal | `refinedSub - prevSub` pour le primary uniquement | `useEnhancementGeneration.ts:1102-1122` | 🔴 Primary only |
| `criterionDelta` pour SECONDARIES | **Non calculé, non stocké, non affiché** | — | ⛔ Perdu |
| `lastRefinementResult.delta` en state React | Reçoit `criterionDelta` (primary seul) | `useEnhancementGeneration.ts:1121` | 🟠 Simple scalar |
| Badge post-refinement (Carousel) | Affiche `improvement_delta` global | `VariantCarousel.tsx:318-325` | ✅ Visible post-V25.1 |
| Toast refinement result | Affiche *« {category} → {sub} (+X.X) »* pour primary | `VariantCarousel.tsx:225-229` | 🔴 Secondaries muets |
| Panel « 🎯 Ciblages IA » | Liste primary + 2 secondaries (noms) SANS leurs deltas | `VariantCarousel.tsx:440-453` | 🟠 Info partielle |
| DetailsTab per-critère deltas | Affiche 16 deltas mixés (pas de highlight target) | `DetailsTab.tsx:210-243` | 🟠 Target perdu dans la masse |

### Analyse critique

**Ce qui est bien fait :**
- La donnée existe côté backend (quantum sub-scores pre/post sont accessibles)
- `VariantCarousel.tsx:440-453` montre les 3 targets textuellement — la **promesse UX** est en place

**Pourquoi c'est insuffisant :**
- L'utilisateur voit *« Ciblages IA : osteological, skin_texture, color_harmony »* mais ne sait jamais lesquels ont **effectivement progressé** et de combien. La promesse UX est une **demi-promesse**
- Le toast ne montre que le primary → si le primary a +0.3 mais les 2 secondaires ont -0.1 et +0.8, l'utilisateur reçoit une info tronquée
- Le code pour calculer les 3 deltas est **quasi-identique** à celui qui calcule le primary (`useEnhancementGeneration.ts:1102-1122`) — gap d'implémentation, pas de limitation technique

### Impact utilisateur

> *« L'app me dit qu'elle vise 3 trucs, mais elle ne me dit pas si elle les a atteints. »*

**Traduction technique :** Perception juste. Les secondaires ont été élevés au rang de "targets officiels" côté UI (v25.2 "Ciblages IA" panel) mais la boucle de feedback n'a pas suivi.

### Déconnexions identifiées

- `useEnhancementGeneration.ts:1102-1122` : loop primary only. Fix = generaliser sur `[primary, ...secondaries]` (3 items max) — additif, zéro régression
- Type `RefinementResult` en `types/enhancement.ts` : `delta?: number` → à étendre en `deltas?: { primary: number; secondaries: Array<{ goal: string; delta: number }> }` (ou compat-additive `deltas?: Record<string, number>`)

### Cross-check

- **UI flow** : Carousel affiche 3 targets (OK depuis v25.2) → DetailsTab affiche 16 deltas (OK depuis v25.1). Mais il **manque la passerelle** qui dit *« de ces 16, 3 étaient des targets »* → fix visuel simple (highlight/badge sur les 3 targets dans DetailsTab)
- **Zéro Déconstruction** : aucune suppression nécessaire, uniquement extension du code existant

---

<a id="axe-5"></a>
## Axe 5 — Transparence pré-refinement + switch silencieux Creative→Faithful

**Score : 5/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Tooltip bouton « Refine » | *« Refine this variant »* — pas d'annonce des targets | `VariantCarousel.tsx:622-631` | 🔴 Opacité pré-click |
| Annonce top-3 AVANT de cliquer | **Inexistante** | — | 🔴 Missing |
| `renderMode` forcé à 'faithful' dans refinement body | `renderMode: 'faithful'` en dur | `useEnhancementGeneration.ts:998` | 🟠 Choix implicite |
| User en Creative mode | `calculateRefinementGoal()` filtre `skin_tone`/`skin_texture` (catastrophic only) | `enhancementScoring.ts:64, 147-150` | ✅ Logique correcte |
| Info visible à l'utilisateur du switch | **Aucune** — badge "Creative" reste affiché | — | 🔴 Confusion potentielle |
| Limitation à 2 refinements par variant | `refinedVariants[idx] >= 2` | `VariantCarousel.tsx:624` | ✅ Guard credits correct |

### Analyse critique

**Ce qui est bien fait :**
- Le forcing `renderMode: 'faithful'` en refinement a une **justification technique valable** : refinement = chirurgie précise = faithful engine (précision géométrique, pas de drift créatif). C'est cohérent avec la philosophie Biometric Sovereignty
- Le limit `refinedVariants[idx] >= 2` évite le spam de crédits

**Pourquoi c'est insuffisant :**
- **Pré-refinement muet** : l'utilisateur clique "Refine" sans savoir **sur quoi** le système va se concentrer. Combinée avec l'Axe 3 (scoring blind), cette opacité aggrave la perception "aléatoire"
- **Switch Creative→Faithful invisible** : utilisateur en Creative mode (avec ses tolérances stylistiques skin_tone/skin_texture) clique "Refine". Sans son savoir, le backend passe en mode Faithful (tolérances ignorées côté prompt, bien que le frontend filtre déjà). Si le résultat est plus "clean/less creative" que la variante originale, il ne comprend pas pourquoi
- La limitation à 2 refinements est correcte mais **pas expliquée** — un info-badge *« 2/2 refinements used »* manque

### Impact utilisateur

> *« Je clique refine, je ne sais pas ce que ça va changer, ni pourquoi le résultat est plus "sage" que ma variante Creative d'origine. »*

### Déconnexions identifiées

- UI promise ≠ UI reveal : la promesse *« 3 targets »* existe **post-click** (panel "Ciblages IA"), jamais **pré-click**
- Le badge *« Creative mode »* reste affiché pendant le refinement alors que le pipeline est effectivement en Faithful

### Cross-check

- **Logique backend** : saine et défendable (faithful pour précision)
- **Logique frontend** : opaque, d'où la plainte

---

<a id="axe-6"></a>
## Axe 6 — Condensation abusive du vocabulaire secondaire (régression V25.2)

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| V25.2 claim (MEMORY.md + VERIFICATION) | *« SOTA condensé via WEAKNESS_VOCABULARY + TECHNICIAN_WEAKNESS_AFFINITY — PRIMARY+SECONDARY technicians per weakness, condensed 5-8 lines each »* | `VERIFICATION_V25_2_REFINEMENT_POLISH.md` | Promesse claim-as-resolved |
| Réalité code : truncation | `vocab.split('.')[0]` — **premier phrase uniquement** | `faithfulEngine.ts` secondary block | 🔴 Régression silencieuse |
| Longueur réelle par secondary | 150-250 chars (1 ligne + diagnosis + 1 phrase vocab) | `faithfulEngine.ts:487-514` | 🔴 Pas 5-8 lignes |
| WEAKNESS_VOCABULARY entrée complète (ex. sculpter/osteological) | ≈ 200-400 chars (3-5 phrases techniques) | `signatureBlend.ts:1266+` | Riche si utilisé entièrement |
| Impact sur budget 60/20/20 (V28.1 claim) | Primary 68% / 2 secondaries combinés 16-20% | Mesure réelle | 🟠 Presque bon mais disproportion |

### Analyse critique

**Rétrospective critique :** V25.2 a annoncé *« Secondary goals reçoivent WEAKNESS_VOCABULARY 5-8 lignes/goal »*. Le rapport `VERIFICATION_V25_2_REFINEMENT_POLISH.md` a marqué cet item **✅ RÉSOLU** avec preuve ligne `faithfulEngine.ts:485-520`. **Le rapport a été optimiste.** La lecture précise du code révèle `.split('.')[0]` — on injecte **la première phrase seulement**.

**Pourquoi c'est passé inaperçu :**
- Le rapport a comparé le **nombre de lignes markdown** du bloc generator (qui EST long, ~35 lignes de code) avec l'**output effectif** (1 phrase par secondary) — confusion syntaxe vs sémantique
- Les tests (si existants) vérifient que `secondaryBlock` est non-vide, pas que le vocabulaire est complet

**Pourquoi c'est important maintenant :**
- Combiné avec l'Axe 1 (dilution structurelle), la faiblesse du signal secondaire **amplifie** la plainte utilisateur
- Retirer le `.split('.')[0]` fait passer chaque secondary de ~150 chars à ~350 chars → gain de signal **3×** sans modification structurelle

### Déconnexions identifiées

- Claim rapport V25.2 ≠ réalité code — il faut **corriger les deux** (supprimer la truncation, mettre à jour la doc)

---

<a id="synthese"></a>
## 📊 Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Dilution prompt (corrective <14%) | 3/10 | 🔴 | Corrective noyé dans 6-10× plus de mandats concurrents |
| 2. `buildQuantumDirective` ANNULE le focus | 2/10 | ⛔ | *« All 4 variants target every weakness »* contredit top-3 |
| 3. Scoring aveugle au targeting | 2/10 | ⛔ | `improvement_delta` = global — Smoking gun de la plainte |
| 4. Deltas secondaires perdus UI | 4/10 | 🔴 | Promesse 3 targets, feedback 1 target |
| 5. Transparence pré-refinement + switch Creative→Faithful | 5/10 | 🟠 | Tooltip générique, mode switch invisible |
| 6. Vocabulaire secondaire tronqué (régression V25.2) | 3/10 | 🔴 | `.split('.')[0]` réduit 5 phrases à 1 |

**Score moyen pondéré : 3.2 / 10 🔴 CRITIQUE**

**Mise en perspective (vs audits précédents) :**
- `AUDIT_REFINEMENT_QUANTUM_SCORING_2026-04-16.md` claim 3.2 → 8.6 post-V25.1 → **en réalité ≈ 5.5** (Axes 1, 2, 3, 6 non résolus)
- `VERIFICATION_V25_2_REFINEMENT_POLISH.md` claim 3.3 → 8.7 → **optimisme biasé** (Axe 6 mal vérifié, Axes 1-3 hors scope)
- `VERIFICATION_V28_PROPORTIONAL_BLENDING_REFINEMENT.md` claim refinement efficacité 3.0 → 8.0 → **partiellement valide** (strength elevation OK, dual injection END OK, mais dilution totale pas adressée)

**Le gap** : les audits précédents ont résolu des **symptômes** (badge invisible, loader manquant, auto-scroll, threshold filter). Les **causes racines structurelles** (dilution, quantumDirective anti-focus, scoring blind) n'avaient jamais été ciblées.

---

<a id="retro"></a>
## 🔁 Rétrospective : Les résolutions V25.2 / V28.1 étaient-elles bonnes ?

| Résolution claim | Réalité code | Verdict rétrospectif |
|------------------|--------------|---------------------|
| V25.1 : top-3 absolute (no threshold) | ✅ Vérifié (`enhancementScoring.ts:159-161`) | **BONNE** |
| V25.1 : `secondaryRefinementGoals` FE→BE flow | ✅ Vérifié chain | **BONNE** |
| V25.1 : Auto-scroll carousel refinement | ✅ Double rAF actif | **BONNE** |
| V25.1 : RefinementLoader 24 dots | ✅ Composant existant + branché | **BONNE** |
| V25.1 : Badge delta visible si `isRefinement` seul | ✅ Guard relaxé | **BONNE** |
| V25.2 : Vocabulaire secondaire 5-8 lignes | 🔴 **FAUX** — truncation `.split('.')[0]` | **DISCUTABLE** (fix incomplet masqué par vérification optimiste) |
| V25.2 : Panel "Ciblages IA" transparence | ✅ Affiché post-refinement (primary + 2 secondaries) | **BONNE mais demi-promesse** (Axe 4) |
| V25.2 : `showExpert=true` par défaut DetailsTab | ✅ Vérifié | **BONNE** |
| V26.1 : faithfulGoals[techKey] HEAD étage 2.5 | ✅ Vérifié | **BONNE** |
| V28.0 : Weight-Tiered Vocabulary Gating (TRACE/ACCENT/SIG/DOM) | ✅ Implémenté | **BONNE** (améliore blending multi-derivative) |
| V28.1 : Strength elevation subtle→balanced, balanced→intense | ✅ Vérifié (`enhance-image/index.ts:1917-1959`) | **BONNE** |
| V28.1 : Dual injection HEAD + END | ✅ Implémenté mais **END sous-dimensionné** (320 chars) | **PARTIELLE** |
| V28.1 : Hierarchy 60/20/20 dans secondaryBlocks | 🟠 Label OK, densité réelle 68/16/16 (secondaries trop condensées) | **PARTIELLE** (cf. Axe 6) |

**Conclusion rétrospective :** Les résolutions V25-V28 étaient **toutes orientées dans la bonne direction**. Aucune n'était une mauvaise idée. Mais plusieurs ont été **vérifiées avec trop d'optimisme** (Axe 6) ou ont traité des symptômes plutôt que des causes racines (Axes 1-3 intouchés). Le chantier **n'est pas à reprendre** — il est à **compléter**.

---

<a id="plan"></a>
## 🎯 Plan 30 TO 3

### 🏆 PLAN A — RECOMMANDÉ : « Quantum Lock Focus » (additive, zéro déconstruction)

**Impact : 9.5/10 | Faisabilité : 9/10 | Effort-Valeur : 9/10 | Risque : 2/10**

Sprint chirurgical qui adresse les 4 causes racines + les 2 axes UX, en 100% additif. Aucun moteur touché, aucune suppression, aucune mode deconstruction. Compatible Quarantaine v18.11.

| # | Action | Fichier(s) | Effort | Couche adressée |
|---|--------|------------|--------|-----------------|
| A1 | **Retirer `.split('.')[0]`** dans secondary vocabulary — injecter WEAKNESS_VOCABULARY complet par secondary (3-5 phrases) | `faithfulEngine.ts:~500` | 10 min | Axe 6 (dilution secondary) |
| A2 | **Guard `isRefinement` dans `buildQuantumDirective()`** : si refinement + goal set → retourner directive **focus-only** (primary + secondaries), supprimer phrase *« All 4 variants target every weakness »*. Sinon → comportement V20.0 actuel | `signatureBlend.ts:1371-1419` | 30 min | Axe 2 (anti-focus) |
| A3 | **Expand CORRECTIVE REINFORCEMENT END** de 320 → 700-900 chars : lister primary goal + goalLabel + top-2 secondaries avec 1 phrase physique chacune + directive *« IGNORE previous generic weakness scan — ONLY these 3 matter »* | `faithfulEngine.ts:1686-1700` | 30 min | Axes 1 & 2 (dilution + focus) |
| A4 | **Forward `refinementGoal` + `secondaryRefinementGoals` à `scoreImageSmart`** (paramètres optionnels additifs — pas de breaking change) | `aiClient.ts:786-796` + `enhance-image/index.ts:2365-2372` | 20 min | Axe 3 (scoring blind) |
| A5 | **Ajouter `targeted_delta` + `per_criterion_deltas` dans scores SSE** (additif, backward compat) : `improvement_delta` reste global, `targeted_delta` = moyenne pondérée des 3 sub-scores ciblés | `enhance-image/index.ts:2374-2384` | 30 min | Axe 3 (scoring blind) |
| A6 | **Calcul per-criterion delta pour les 3 targets côté FE** (généraliser `criterionDelta` en `criterionDeltas: Array<{ goal, delta }>`) | `useEnhancementGeneration.ts:1102-1122` | 20 min | Axe 4 (deltas secondaires) |
| A7 | **Toast refinement enrichi** : afficher 3 deltas au lieu de 1 (primary en gras + 2 secondaries en taille réduite) | `VariantCarousel.tsx:225-229` | 20 min | Axe 4 (feedback UI) |
| A8 | **Highlight des 3 targets dans DetailsTab** : badge 🎯 sur les sub-criteria ciblés (sans modifier la logique des 16 deltas) | `DetailsTab.tsx:210-243` | 30 min | Axe 4 (feedback UI) |
| A9 | **Tooltip pré-refinement informatif** : *« Will focus on: {primary}, {sec1}, {sec2} »* dans le hover du bouton Refine | `VariantCarousel.tsx:622-631` | 15 min | Axe 5 (transparence pré-click) |
| A10 | **Banner visible pendant refinement** : *« Surgical mode active »* si user était en Creative | `RefinementLoader.tsx` (existant) | 15 min | Axe 5 (mode switch) |

**Total effort : ~3h30**

**Fichiers impactés (10) :** `faithfulEngine.ts`, `signatureBlend.ts`, `aiClient.ts`, `enhance-image/index.ts`, `useEnhancementGeneration.ts`, `VariantCarousel.tsx`, `DetailsTab.tsx`, `RefinementLoader.tsx`, `types/enhancement.ts`, `types/gemini.ts` (mirror types)

**Risques & mitigations :**
- A2 (buildQuantumDirective guard) : risque de casser la génération initiale si le guard est inversé → **mitigation** : le guard est `if (isRefinement && refinementGoal) { refinement path } else { existing V20.0 path }` — initial gen intouchée (100% additif)
- A4/A5 (scoring API extension) : risque de casser le `scoreImageSmart` test → **mitigation** : paramètres optionnels avec default `undefined`, comportement backward compat garanti
- A3 (REINFORCEMENT char expansion) : risque d'augmenter légèrement la latence prompt → **négligeable** (+500 chars sur 14K = +3.5%)
- **Quarantaine v18.11** : aucun changement à `buildFaithfulPrompt()` return ni à `buildContextPreamble()` — respectée intégralement
- **Creative mode** : aucune modification — respectée
- **Faithful mode core engine** : modifications uniquement dans les **blocks générés AVANT assembly** (corrective block, quantum directive, REINFORCEMENT) — pas dans le pipeline `buildFaithfulPrompt` final

**Pourquoi ce plan est recommandé :**
1. Adresse **toutes les causes racines identifiées** (pas seulement les symptômes)
2. 100% additif — respecte Zero Déconstruction
3. Backward compat strict — aucun breaking change
4. Effort modeste (~3h30) pour impact massif (6 axes résolus)
5. Testable deno test + validation manuelle en 1 cycle
6. Aligne la **réalité code** avec les **claims** UX (fin des demi-promesses)

---

### PLAN B : « Bridge Patch Minimal » (seulement Axes 3 + 4)

**Impact : 6/10 | Faisabilité : 10/10 | Effort-Valeur : 7/10 | Risque : 1/10**

Fait uniquement A4 + A5 + A6 + A7 + A8 (scoring awareness + per-criterion delta UI). Ignore Axes 1, 2, 6 (dilution, quantumDirective, truncation).

**Pourquoi pas recommandé :** Traite la **perception** (l'utilisateur voit enfin *« osteological +1.2 »*) mais laisse la **réalité technique** diluée → les deltas réels restent sous-optimaux, juste mieux présentés. Solution cosmétique.

---

### PLAN C : « Full Structural Refactor » (move corrective to étage 0)

**Impact : 10/10 | Faisabilité : 5/10 | Effort-Valeur : 5/10 | Risque : 7/10**

Refonte du layering prompt : promouvoir `correctivePassBlock` en **étage 0** (au-dessus de GROUP_PRIORITY), réduire/déplacer les verrous concurrents.

**Pourquoi pas recommandé :** Viole Zero Déconstruction (déplace des étages, risque de casser pose/scene/biometric locks). Effort 8h+, risque de régression élevé sur modes Faithful. **À réserver pour V30+ si Plan A s'avère insuffisant.**

---

<a id="pareto"></a>
## 📊 Matrice de Priorisation Pareto

### P0 — Urgent, < 2h (Impact maximal / Effort minimal)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P0-1 | Retirer `.split('.')[0]` dans secondary vocabulary | 10 min | 🔴→✅ (3× signal secondary) | `faithfulEngine.ts:~500` | 6 |
| P0-2 | Guard `isRefinement` dans `buildQuantumDirective()` + suppression phrase anti-focus | 30 min | ⛔→✅ (fin contradiction) | `signatureBlend.ts:1371-1419` | 2 |
| P0-3 | Forward `refinementGoal` + secondaryGoals à `scoreImageSmart` | 20 min | ⛔→🟡 (prépare A5) | `aiClient.ts:786-796` + `enhance-image:2365-2372` | 3 |
| P0-4 | Ajouter `targeted_delta` + `per_criterion_deltas` dans SSE scores | 30 min | ⛔→✅ (user voit la vérité) | `enhance-image/index.ts:2374-2384` | 3 |
| P0-5 | Expand CORRECTIVE REINFORCEMENT END à 700-900 chars | 30 min | 🔴→✅ (anti-dilution) | `faithfulEngine.ts:1686-1700` | 1 & 2 |

**Total P0 : ~2h. Résout les 3 causes racines (Axes 1, 2, 3) + régression V25.2 (Axe 6).**

### P1 — Sprint suivant, < 4h (UX feedback)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P1-1 | Calcul per-criterion delta pour les 3 targets (FE) | 20 min | 🔴→✅ | `useEnhancementGeneration.ts:1102-1122` | 4 |
| P1-2 | Toast refinement enrichi (3 deltas au lieu de 1) | 20 min | 🔴→✅ | `VariantCarousel.tsx:225-229` | 4 |
| P1-3 | Highlight des 3 targets dans DetailsTab | 30 min | 🟠→✅ | `DetailsTab.tsx:210-243` | 4 |
| P1-4 | Tooltip pré-refinement *« Will focus on: X, Y, Z »* | 15 min | 🔴→✅ | `VariantCarousel.tsx:622-631` | 5 |
| P1-5 | Banner « Surgical mode active » pendant refinement si user en Creative | 15 min | 🟠→✅ | `RefinementLoader.tsx` | 5 |
| P1-6 | Update `RefinementResult` type (deltas: Array<{goal, delta}>) + mirror backend `types/gemini.ts` | 20 min | Type-safety | `types/enhancement.ts` + `types/gemini.ts` | 4 |

**Total P1 : ~2h. Ferme toutes les demi-promesses UX.**

### P2 — Vague future

| # | Action | Effort | Impact | Fichier | Note |
|---|--------|--------|--------|---------|------|
| P2-1 | Honor `renderMode` Creative dans refinement (pas de switch silencieux vers Faithful) | 3h | Moyen | `useEnhancementGeneration.ts:998` + faithfulEngine params | Nécessite double-confirm Creative mode |
| P2-2 | i18n "Will focus on" + "Surgical mode" en 6 langues | 1h | UX poli | `translations/index.ts` | — |
| P2-3 | Mettre à jour MEMORY.md + PROMPT_UNIVERSAL_INSTRUCTIONS.md v2.5.3 post-V29 | 30 min | Doc integrity | MEMORY.md, PROMPT_UNIVERSAL_INSTRUCTIONS.md | — |
| P2-4 | Corriger `VERIFICATION_V25_2_REFINEMENT_POLISH.md` (item 3 "5-8 lignes" faussement résolu) | 15 min | Truth integrity | `docs/audits/VERIFICATION_V25_2_*.md` | — |
| P2-5 | Deno test couvrant refinement-aware scoring path | 2h | Régression prevention | tests backend | — |
| P2-6 | Oracle knowledge update (V29 philosophy) | 30 min | Doc | `oracleKnowledge.ts` | — |

---

<a id="footer"></a>
## 🦶 Pied de Page

- **Date :** 2026-04-20
- **Auditeur :** Claude (Lead Architect & CTO — Opus 4.7 1M context)
- **Mode :** READ-ONLY (aucune modification code effectuée — plan en attente de validation utilisateur)
- **Score global avant :** 3.2 / 10 🔴 CRITIQUE
- **Score global visé post-Plan A :** 9.0 / 10 ✅ EXCELLENT (+5.8)
- **Protocole respecté :** MASTER_MISSION_PROTOCOL v16.5 — Phase 0 ancrage ✅, Phase 1 audit forensique 360° ✅, Phase 1.5 rapport formel ✅
- **Lois de fer respectées :** Zero Déconstruction ✅ | Loi Unicité ✅ | Souveraineté Biométrique ✅ | Vocabulaire SOTA ✅ | Quarantaine v18.11 ✅
- **Cross-checks effectués :**
  - Frontend ↔ Backend (FE envoie top-3, BE reçoit, scoring les ignore → **trouvé Axe 3**)
  - Backend ↔ Backend (`signatureBlend` + `faithfulEngine` + `aiClient` — **trouvé Axe 2**)
  - Engine ↔ Prompt (densité char mesurée — **trouvé Axe 1**)
  - Promise UI ↔ Reality UI (3 targets affichés, 1 delta mesuré — **trouvé Axe 4**)
  - Mode UI ↔ Mode backend (Creative affiché, Faithful exécuté — **trouvé Axe 5**)
  - Claim rapport ↔ Réalité code (V25.2 vocabulaire 5-8 lignes réclamé / 1 phrase réel — **trouvé Axe 6**)
- **Prochaine étape recommandée :** Validation Plan A par l'utilisateur → exécution P0 (≤2h, 5 items chirurgicaux) → vérification Deno tests + tsc --noEmit → exécution P1 (≤2h, 6 items UX) → commit unique `feat(v29.0): Quantum Lock Focus` → mise à jour MEMORY.md + PROMPT_UNIVERSAL_INSTRUCTIONS.md → validation manuelle par test réel de refinement sur variant faible (score < 6)

**Signature :** *« Les résolutions V25-V28 étaient toutes orientées dans la bonne direction. Ce rapport ne les déconstruit pas — il les complète. V29 ferme la boucle Quantum Lock Focus : ce que le frontend promet, le backend l'exécute, et le scoring le mesure. »*
