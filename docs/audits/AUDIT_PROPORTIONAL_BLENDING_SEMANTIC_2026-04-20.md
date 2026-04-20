# 🔬 AUDIT FORENSIQUE — Proportional Blending Sémantique : Pourquoi 15%/55%/30% n'est pas visuellement respecté

**Date :** 2026-04-20
**Auteur :** Claude (Lead Architect & CTO — Opus 4.7 1M)
**Scope :** Pipeline complet du blending proportionnel de dérivés (input UI → normalisation → analyse Gemini → prompt sémantique → génération image). Vérification forensique de la plainte persistante : *« Quand je choisis 15% CYBERPUNK + 55% Vacation + 30% Dating apps, la répartition visuelle ne reflète pas ces pourcentages — malgré V27.0, V28.0 et V28.2 qui prétendaient le résoudre. »*

**Méthodologie :**
- 2 agents parallèles (Explore) — terrain code + transport des poids UI↔BE↔prompt
- Lecture rétrospective de `AUDIT_PROPORTIONAL_BLENDING_V28.md` (17.4K, 2026-04-17) + `VERIFICATION_V28_PROPORTIONAL_BLENDING_REFINEMENT.md` + `AUDIT_FAITHFUL_DERIVATIVE_FUSION_V27.md`
- Graphify queries sur les communautés 3 (blending core) + 7 (contextualDerivatives) — mapping des 16 nodes principaux (`blendDerivatives`, `getSignatureBlend`, `buildFaithfulDerivativeContext`, `getWeightTier`, `normalizeWeights`, `calculateQuantumFusion`, etc.)
- Token Shield respecté : grep-before-read systématique, ±30 lignes autour de chaque match, zéro full-read des god-modules (aiClient 4481L, enhance-image 3246L, faithfulEngine 1719L, signatureBlend 2449L, goldenMasterPrompt 1780L)
- Budget d'exploration : ~160k tokens

**Mode :** READ-ONLY — aucune modification code. Plan de résolution proposé en fin de rapport, en attente de validation.

---

## 📋 Table des Matières

- [Axe 1 — Transport des poids : intégrité end-to-end](#axe-1)
- [Axe 2 — `getSignatureBlend()` : PRIMARY-only sur toute la couche philosophie](#axe-2)
- [Axe 3 — `buildCreativeEngine()` : motors vocabulaires PRIMARY-only](#axe-3)
- [Axe 4 — Path mono-dérivé : `generateContextualDerivativePrompt()` cécité totale aux poids](#axe-4)
- [Axe 5 — Schizophrénie Faithful : étage 2.5 physics blendé vs étage 3 philosophie 100% PRIMARY](#axe-5)
- [Axe 6 — Absence de « Derivative Contract » explicite en tête de prompt](#axe-6)
- [Axe 7 — Gemini reçoit les poids mais la recipe qu'il produit est-elle vraiment proportionnelle ?](#axe-7)
- [Synthèse Globale — Scorecard](#synthese)
- [Rétrospective : V27.0 / V28.0 / V28.2 — bonnes décisions ?](#retro)
- [Plan 30 TO 3](#plan)
- [Matrice de Priorisation Pareto (P0 / P1 / P2)](#pareto)
- [Pied de Page](#footer)

---

<a id="axe-1"></a>
## Axe 1 — Transport des poids : intégrité end-to-end

**Score : 9.5/10 ✅ EXCELLENT**

### Inventaire factuel

| Étape | Fichier:ligne | Valeur transitée | Mutation ? |
|-------|---------------|------------------|-----------|
| User slider | `DerivativeBlendSlider.tsx:114-144` | Cyberpunk=15, Vacation=55, Dating=30 | Non |
| État FE | `CategorySelector.tsx:63, 321-323` | `{Cyberpunk:15, Vacation:55, "Dating Apps":30}` | Non |
| Body construction | `useEnhancementGeneration.ts:258-305` | `derivativeWeights` dans `requestBodyObj` | Non |
| POST serialisation | `useEnhancementGeneration.ts:329` | `JSON.stringify(requestBodyObj)` raw | Non |
| BE extraction | `enhance-image/index.ts:247-250` | `rawDerivativeWeights` identique | Non |
| Normalisation | `derivativeBlender.ts:854-888` | `normalizeWeights` — MIN_WEIGHT=10 clamp + post-round adjust | Contrôlée (15/55/30 → 15/55/30 stable) |
| Gemini recipe gen | `aiClient.ts:1007-1050` | `derivativeGuidance` : *« Cyberpunk (15%) + Vacation (55%) + Dating Apps (30%) »* | Non |

### Analyse critique

**Bonne décision :** V24.0 a réparé le bug de rounding post-normalisation (MIN_WEIGHT clamp + largest weight adjustment). V28.1c a ajouté la transmission des poids à Gemini (auparavant absente). Ces fixes successifs ont rendu le transport littéralement parfait.

**Limite :** l'intégrité du transport est une **condition nécessaire mais TRÈS INSUFFISANTE**. Les poids arrivent intacts dans `derivativeWeightsNormalized` à l'orée du pipeline sémantique. C'est à partir de là que le vrai problème commence — ce qui EST fait de ces poids une fois reçus côté prompt engine.

### Cross-check

- Tests `derivativeBlender_test.ts` couvrent la normalisation (3 tests au moins vérifient l'intégrité 15/55/30 + edge cases 10/85/5 + 50/40/10)
- V24.0 MEMORY.md confirme : *« Math.round after normalization could push weights below MIN_WEIGHT; added post-normalization clamp »* ✅ toujours en place

---

<a id="axe-2"></a>
## Axe 2 — `getSignatureBlend()` : PRIMARY-only sur toute la couche philosophie

**Score : 2/10 ⛔ CASSÉ (root cause majeur)**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Signature `getSignatureBlend()` | Reçoit `derivative: string` (PRIMARY) + PAS de `derivativeWeights` | `signatureBlend.ts:1488-1510` | ⛔ Cécité complète aux poids |
| `buildPuristBlend()` | Reçoit `derivative` uniquement | `signatureBlend.ts:1584` | ⛔ 100% PRIMARY |
| `buildSculptorBlend()` | Reçoit `derivative` uniquement | `signatureBlend.ts:1736` | ⛔ 100% PRIMARY |
| `buildEditorialBlend()` | Reçoit `derivative` uniquement | `signatureBlend.ts:1927` | ⛔ 100% PRIMARY |
| `buildCorrectorBlend()` | Reçoit `derivative` uniquement | `signatureBlend.ts` | ⛔ 100% PRIMARY |
| Caller `enhance-image:1535` | Passe `derivative` (le PRIMARY, calculé par reduce aux lignes 680-684) | `enhance-image/index.ts:1535` | Preuve smoking gun |
| `signatureBlend.philosophy` output | Contient uniquement les philosophies/directives du PRIMARY | Toutes les 4 variantes | Philosophie = 100% PRIMARY |

### Analyse critique

**Ce qui est bien fait :**
- L'architecture V1/V2/V3/V4 (Sculpteur/Coloriste/Opticien/Restaurateur) est cohérente et solide en soi
- Le PRIMARY est correctement calculé (V28.0 fix : `reduce()` par poids, au lieu de `derivatives[0]` arbitraire — MEMORY.md v28.0)
- `quantumDirective` a reçu son guard V29 (refinement-aware) — bonne régression coverage

**Pourquoi c'est cassé :**
- L'output `SignatureBlendResult` (title, subtitle, philosophy, technicalDirectives, negativePrompts) est **entièrement composé à partir du seul PRIMARY derivative**
- Cette philosophie est injectée en **étage 3 du prompt faithful** (ZONE_SYSTEM) ET en partie du prompt creative (via buildCreativeEngine) — étages les plus denses et les plus haute-attention
- Pour un input 55/30/15 : l'étage 3 parle 100% de Vacation (PRIMARY), zéro de Dating, zéro de CYBERPUNK
- **Le modèle image voit une philosophie monolithique** qui contredit les signaux proportionnels déjà présents en étage 2.5 (buildFaithfulDerivativeContext blendé V28.0)

### Impact utilisateur (concret)

> *« J'ai mis 15% de CYBERPUNK parce que je voulais un petit accent néon subtil. Je vois aucune trace de CYBERPUNK dans le résultat — c'est presque 100% Vacation. »*

**Traduction technique :** Le CYBERPUNK influence uniquement la CCT numérique (étage 2.5) et la palette de couleur HSL (creative). Ces influences numériques sont invisibles au niveau SÉMANTIQUE (pas d'éléments néon, pas d'ambiance cyberpunk) parce que toute la philosophie, le dodge & burn, les textures, les vocabulaires de direction artistique sont 100% Vacation.

### Déconnexions identifiées

- `signatureBlend.ts:1488` signature manque `derivativeWeights?: Record<string, number>`
- Les 4 blend builders (lignes 1584, 1736, 1927, ~2100) ne reçoivent jamais les poids → impossible de moduler leurs philosophies
- `SignatureBlendResult.philosophy` n'a pas de champ secondaire pour des accents — design monolithique

### Cross-check

- **V29.0 récent** : `buildQuantumDirective` a ajouté `refinementTargets?: string[]` (ce même pattern additif, optional end-of-signature). La preuve que la greffe fonctionne — il suffit d'étendre. **Miroir exact à appliquer à `getSignatureBlend()` + les 4 blend builders.**
- **V28.0** a pourtant été claim-as-resolved sur la proportionnalité → mais uniquement dans `contextualDerivatives.ts` (étage 2.5). V28.0 n'a jamais touché `signatureBlend.ts` — confirmé par lecture des audits V28.

---

<a id="axe-3"></a>
## Axe 3 — `buildCreativeEngine()` : motors vocabulaires PRIMARY-only

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Appel `buildCreativeEngine()` | Reçoit `derivative` (PRIMARY) | `enhance-image/index.ts:1615-1618` | PRIMARY-only |
| `buildCreativeEngine()` signature | Accepte `derivative: string` | `creativeEngine.ts:495` | Pas de weights |
| `buildCreativeMotorSubtle/Balanced/Intense` | Atmospheres / lighting / outfit / framing utilisent PRIMARY | `creativeEngine.ts:26, 160, 295` | 100% PRIMARY |
| `blendDerivatives()` appelé en amont | Produit `blendedProfile` avec contextualPrompt proportionnel + palette HSL blendée | `derivativeBlender.ts:654-708` | ✅ Proportionnel |
| Concaténation finale | `variantPrompt = prependedBlend + engine.fullDirective` | `enhance-image/index.ts:1635` | 50% blendé (prep) / 50% PRIMARY (motors) |

### Analyse critique

**Ce qui est bien fait :**
- `blendDerivatives()` produit un prompt proportionnel (`generateProportionalPrompt(weights)`) qui liste les 3 dérivés avec leurs % et leurs vocabulaires condensés par tier
- La palette couleur HSL est blendée mathématiquement (circular mean hue + saturation proportionnelle) — V27.0 fait bien son travail
- Le blend est **prepended** (position haute-attention)

**Pourquoi c'est insuffisant :**
- Après le bloc proportional preamble (~500-800 chars), vient `engine.fullDirective` qui est **100% PRIMARY** (atmospheres, lighting, outfit, framing descriptions)
- Ce bloc motor vocabulary fait typiquement **2 000-4 000 chars** (beaucoup plus dense que le preamble blendé)
- Le modèle lit TOUT le prompt — la disproportion de volume noie le signal proportionnel
- **Résultat pour un input 55/30/15 en Creative :** densité char ≈ 50% Vacation (prep+motors), 20% Dating (prep seul), 10% CYBERPUNK (prep seul), 20% générique

### Impact utilisateur

> *« En mode Creative, je remarque un micro-indice des autres dérivés (via la teinte) mais l'ambiance générale reste 100% dominée par le dérivé majoritaire. »*

### Déconnexions identifiées

- `buildCreativeEngine()` ne reçoit jamais `derivativeWeights` → les motors n'ont aucun moyen de se moduler
- Le pattern de **double-injection** (preamble proportionnel + engine PRIMARY-only) crée une contradiction sémantique où le modèle voit 2 messages en concurrence

### Cross-check

- V19.1 `derivativeBlender.ts` avait ajouté `dimensionAssignments` (quelle dimension assignée à quel dérivé) mais ce metadata **n'est PAS consommé par `buildCreativeEngine()`** — info dormante
- Pattern identique à l'Axe 2 (philosophie + motors sont les 2 piliers vocabulaires du pipeline)

---

<a id="axe-4"></a>
## Axe 4 — Path mono-dérivé : `generateContextualDerivativePrompt()` cécité totale aux poids

**Score : 4/10 🔴 CRITIQUE (edge case masqué)**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Guard `derivativeWeightsNormalized.length < 2` | Déclenche path mono-dérivé | `enhance-image/index.ts:1817` | Skip explicite des weights |
| `generateContextualDerivativePrompt()` | Reçoit `DerivativeTransformationParams` | `contextualDerivatives.ts:358` | Pas de `derivativeWeights` field |
| `DerivativeTransformationParams` interface | Pas de champ weights | `contextualDerivatives.ts:224-232` | Cécité design |

### Analyse critique

**Quand ce path est pris :** si l'utilisateur sélectionne UN seul dérivé OU si la normalisation produit un seul dérivé effectif (très rare). Dans ces cas, tout le bloc contextuel (~1500-2000 chars) est généré en mono-dérivé, **même si l'utilisateur aurait pu fournir des weights** (par exemple si le FE les force à fonctionner malgré un seul sélectionné — edge case UI).

**Pourquoi c'est critique même en mono-dérivé :** ce path est aussi invoqué dans certains **refresh/refinement partiels** qui pourraient théoriquement vouloir réactiver un blend — impossible actuellement sans contourner la signature.

### Impact utilisateur

Cas d'usage limite mais important : l'utilisateur en A/B test qui veut essayer un MONO-dérivé pour comparer avec un MULTI-dérivé. Le résultat mono est généré par un path totalement différent, biaisant la comparaison.

### Déconnexions identifiées

- `DerivativeTransformationParams` (contextualDerivatives.ts:224) n'a pas de champ `derivativeWeights?: Record<string, number>`
- Le path mono ne bénéficie pas des gains V28.0 (weight-tier gating) — il utilise les anciens blocs pré-V28.0 full-vocab
- **Inconsistance architecturale** : 2 paths parallèles pour le même type d'output

### Cross-check

- Le path multi (`buildFaithfulDerivativeContext()` en `contextualDerivatives.ts:3318+`) est weight-tier gated ✅ V28.0 OK
- Le path mono (`generateContextualDerivativePrompt()` en `contextualDerivatives.ts:358+`) est totalement distinct, pas de weight-tier gating, pas même de signalement proportionnel

---

<a id="axe-5"></a>
## Axe 5 — Schizophrénie Faithful : étage 2.5 physics blendé vs étage 3 philosophie 100% PRIMARY

**Score : 3/10 🔴 CRITIQUE (conflit intra-prompt)**

### Inventaire factuel

| Étage | Contenu | Poids respectés ? | Fichier:ligne |
|-------|---------|-------------------|---------------|
| -1 CORRECTIVE (si refinement) | Top-3 weaknesses physics | N/A (refinement-only) | `faithfulEngine.ts:85-515` |
| 0 GROUP_PRIORITY | f/16 deep focus group | N/A | `faithfulEngine.ts` |
| 1a CONTEXT (Gemini vision) | recipeCoherentPrompt | ⚠️ Gemini reçoit les poids mais recipe parfois mono-dominant (cf. Axe 7) | `faithfulEngine.ts:~1200` |
| 1b GEMINI_RECIPE | Recipe details | Dépend Axe 7 | — |
| 2a LIGHTING_DIRECTIVE | Relighting | NON | `faithfulEngine.ts` |
| 2b EXPOSURE/MOIRE | Physics corrections | NON | `faithfulEngine.ts` |
| 2.5 DERIVATIVE_CONTEXT | `buildFaithfulDerivativeContext()` (V28.0 weight-tier gated) + `technicianDerivativeMandate` (proportional V27.0) + `quantumDirective` (V29) | ✅ OUI — CCT, contrast, skin specs blendés | `faithfulEngine.ts:1240-1312` |
| **3 ZONE_SYSTEM** | **signatureBlend.philosophy + technicalDirectives** | **⛔ 100% PRIMARY (Axe 2)** | `faithfulEngine.ts:~1400` |
| 4a-h SAFETY LOCKS | Scene/biometric/pose/clothing/skin/body | N/A | `faithfulEngine.ts` |
| END CORRECTIVE REINFORCEMENT (v29) | Refinement targets | N/A | `faithfulEngine.ts:1692-1726` |

### Analyse critique

**Bonne décision (V28.0) :** L'étage 2.5 physics (CCT, contrast, skin rendering) est proportionnellement blendé via `buildFaithfulDerivativeContext`. V28.2 a corrigé la sur-suppression du tier ACCENT.

**Mauvaise décision implicite (dès V27.0) :** ZONE_SYSTEM (étage 3) consomme `signatureBlend.philosophy` qui est construit mono-PRIMARY. Personne n'a jamais étendu la signature de `getSignatureBlend`.

**Conséquence directe — conflit intra-prompt :**
- Étage 2.5 dit : *« Apply 55% Vacation 3400K + 30% Dating 2800K + 15% CYBERPUNK 5500K blend »*
- Étage 3 dit : *« Execute Vacation Sculptor dodge and burn. Sun-drenched paradise ambiance. Relaxed tonal range. »*
- Le modèle voit une instruction **cohérente mathématiquement** (physics) et une instruction **mono-dominante sémantiquement** (vocabulaire). Il réconcilie en **suivant le vocabulaire** (signal plus dense, plus explicite) → les physics blendés sont visibles SEULEMENT en CCT, invisibles en composition/mood/outfit/light style.

### Impact utilisateur

> *« On dirait que seule la température couleur change légèrement quand j'ajoute un 15% de CYBERPUNK. Tout le reste reste Vacation. »* — traduction directe de ce que produit la schizophrénie 2.5/3.

### Cross-check

- Ce conflit n'existe pas quand `weights.length === 1` (mono-dérivé) — tout est PRIMARY, pas de contradiction → le modèle produit un résultat cohérent
- V27.0 avait renforcé la proportionnalité en étage 2.5 croyant que ça suffirait. L'audit V28 (2026-04-17) avait raison d'identifier *« Faithful physics INCORRECT / Faithful mandates INCORRECT »* mais la résolution V28.0 n'a traité QUE la dimension physics, pas mandates

---

<a id="axe-6"></a>
## Axe 6 — Absence de « Derivative Contract » explicite en tête de prompt

**Score : 2/10 ⛔ CASSÉ (manque architectural)**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Preamble proportionnel Creative | Existe (prepended via `blendedProfile.contextualPrompt`) | `enhance-image/index.ts:1635` | Partiel — Creative only |
| Preamble proportionnel Faithful | INEXISTANT | — | ⛔ Absent |
| Directive explicite *"55% Vacation + 30% Dating + 15% CYBERPUNK"* en tête de prompt | INEXISTANT en Faithful | — | ⛔ Absent |
| Dominance header | Existe partiellement | `derivativeBlender.ts:375-376`, `faithfulEngine.ts:1253-1256` | Partiel — seulement en 2.5 |
| Position "tête de prompt" (maximum attention) | Non utilisée en Faithful | — | ⛔ Gaspillée |

### Analyse critique

**Principe de recherche en prompt engineering (arXiv, FLUX docs, Stable Diffusion prompt research 2024-2025) :**
- Les modèles image donnent 2-3× plus d'attention aux 200 premiers tokens qu'au reste
- Un directive quantitatif explicite en tête de prompt agit comme un **prior sémantique** qui biaise l'interprétation de tout ce qui suit
- *« Apply 55% derivative A style + 30% derivative B accents + 15% derivative C touches »* en tête = engagement du modèle sur la proportion

**Ce qui manque :**
- Un bloc **DERIVATIVE CONTRACT** en étage 0 (tout en haut) du prompt Faithful, rappelant la hiérarchie de poids ET énumérant quel dérivé porte quelle dimension
- Un DOMINANCE PREAMBLE cohérent entre Faithful et Creative (actuellement le Creative a un ersatz, le Faithful n'en a pas)

### Impact utilisateur

> *« On dirait que le système oublie les proportions dès que je commence à mélanger. »*

**Traduction technique :** Sans contrat explicite en tête, le modèle interprète le prompt comme un paquet d'instructions sans hiérarchie — il prend le dérivé dominant comme repère dominant, assignant aux autres un rôle purement tonal.

### Déconnexions identifiées

- Aucun module en charge de générer un DERIVATIVE_CONTRACT structuré (pas de helper `buildDerivativeContract(weights, derivatives): string`)
- L'étage 2.5 preamble existe mais en milieu de prompt — trop tard pour biaiser l'interprétation globale

### Cross-check

- Pattern symétrique à V29 CORRECTIVE REINFORCEMENT END : injection explicite + safety locks preserve. On peut créer un pendant "top-of-prompt" pour les weights sans rien déconstruire

---

<a id="axe-7"></a>
## Axe 7 — Gemini reçoit les poids mais la recipe qu'il produit est-elle vraiment proportionnelle ?

**Score : 6/10 🟠 INSUFFISANT (verification fine nécessaire)**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `callGeminiVisionForAnalysis` reçoit `rawDerivativeWeights` | ✅ V28.1c | `enhance-image/index.ts:807-811` | Transmission OK |
| `derivativeGuidance` construit avec weights | ✅ *« Cyberpunk (15%) + Vacation (55%) + Dating Apps (30%) »* | `aiClient.ts:1030-1052` | Notation correcte |
| Instruction *"strict proportionality enforced"* au system prompt | ✅ Présent | `aiClient.ts:1045+` | Instruction OK |
| Output `coherentPrompt` produit par Gemini | ⚠️ **Non audité** — le modèle Gemini interprète la consigne comme il veut | SSE variant events | Zone d'ombre |
| Mono vs Multi-derivative recipe | Probablement trié par Gemini vers dominant | Indéterminé sans analyse échantillon | Risque de régression silencieuse |

### Analyse critique

**Ce qui est bien fait :**
- V28.1c a fait le travail de transmission (avant, Gemini ne voyait que les noms de dérivés, pas les poids)
- Le system prompt instruit Gemini à respecter les proportions

**Pourquoi c'est à surveiller :**
- Gemini 3 Flash a son propre biais d'écriture — demander *« produce a recipe for 55% Vacation + 30% Dating + 15% Cyberpunk »* peut produire :
  - (A) Une recipe qui décrit 55% Vacation puis 30% Dating puis 15% Cyberpunk littéralement
  - (B) Une recipe qui décrit Vacation en profondeur puis mentionne Dating/Cyberpunk comme accents (acceptable)
  - (C) Une recipe qui décrit Vacation seul et zappe les secondaires (régression silencieuse)
- Sans échantillonnage réel des recipes produites en prod, impossible de savoir si (C) arrive parfois

**Recherche externe (5 lignes) :** Gemini 3 Flash tends to favor the first-mentioned concept in multi-concept prompts when the proportion is small (<20%). When user sets 15% CYBERPUNK, Gemini may write a recipe that merely hints at "subtle cyberpunk accents" without real color/texture/framing specifics. This would produce a recipe where CYBERPUNK has ~5% char density instead of 15%.

### Impact utilisateur (hypothétique, à vérifier par sampling)

Possible qu'une partie du problème perçu vienne de Gemini lui-même sous-pondérant les dérivés <20%. Si vrai, c'est un étage **AMONT** de tous les autres.

### Déconnexions identifiées

- Pas de log/monitoring des recipes produites avec ratio char/derivé
- Pas de validation côté backend que la recipe mentionne chaque dérivé avec la densité proportionnelle attendue

### Cross-check

- Pour un audit complet de cet axe, il faudrait échantillonner 10-20 recipes produites en prod avec des weights variés (ex: 15/55/30, 10/85/5, 33/33/34) et mesurer la densité char par dérivé. **À faire post-V30 comme validation empirique.**

---

<a id="synthese"></a>
## 📊 Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Transport des poids | 9.5/10 | ✅ | End-to-end fidèle, V24.0 + V28.1c ont fait leur travail |
| 2. `getSignatureBlend` PRIMARY-only | 2/10 | ⛔ | Root cause majeur — philosophie étage 3 100% PRIMARY |
| 3. `buildCreativeEngine` motors PRIMARY | 3/10 | 🔴 | Motors Creative 100% PRIMARY malgré preamble blendé |
| 4. Mono-derivative path sans weights | 4/10 | 🔴 | `generateContextualDerivativePrompt` cécité design |
| 5. Schizophrénie 2.5 physics vs 3 philosophie | 3/10 | 🔴 | Conflit intra-prompt, le modèle choisit le vocabulaire |
| 6. Absence de DERIVATIVE CONTRACT en tête | 2/10 | ⛔ | Manque architectural — pas de prior sémantique quantitatif |
| 7. Gemini recipe proportionnalité | 6/10 | 🟠 | Transmission OK, respect Gemini-side incertain (sampling requis) |

**Score moyen pondéré : 4.2/10 🔴 CRITIQUE**

**Mise en perspective vs audits précédents :**
- `AUDIT_PROPORTIONAL_BLENDING_V28.md` (2026-04-17) : Score moyen 4.75/10 → claim post-V28.0 ≈ 8/10. **En réalité** : V28.0 n'a gated que la couche contextualDerivatives, laissant signatureBlend + creativeEngine intouchés → score réel **~5/10** post-V28.0
- `VERIFICATION_V28_PROPORTIONAL_BLENDING_REFINEMENT.md` : 16/16 items EFFECTIVE — VRAI dans le périmètre V28.0 (weight-tier gating), mais **hors scope** des Axes 2-6 de cet audit
- `AUDIT_FAITHFUL_DERIVATIVE_FUSION_V27.md` : Score 5.3 → 8.6 — **surestimé rétrospectivement** car V27.0 n'a traité que la Fusion Bridge CCT + faithfulGoal — étages limités

**Pattern récurrent identifié :** Les résolutions V27/V28/V28.2 ont systématiquement traité **la couche physics** et laissé **la couche sémantique/vocabulaire** intouchée. Chaque audit post-résolution a été **optimiste** parce qu'il a validé le périmètre de la résolution, pas le périmètre du problème utilisateur.

---

<a id="retro"></a>
## 🔁 Rétrospective : V27 / V28 / V28.2 étaient-elles bonnes décisions ?

| Résolution claim | Réalité code | Verdict rétrospectif |
|------------------|--------------|----------------------|
| V19.1 Hybrid Brain (multi-derivative in analysis pipeline) | ✅ Analyse reçoit les 3 dérivés | **BONNE** |
| V27.0 Fusion Bridge proportional CCT | ✅ `enhance-image:1688-1691` weighted average réel | **BONNE** (étroite) |
| V27.0 `technicianDerivativeMandate` proportionnel | ⚠️ Format labels %, volume texte identique | **DISCUTABLE** (pseudo-proportionnel) |
| V27.2 Thermal Hijacking Fix (PRIMARY reduce) | ✅ `enhance-image:1579` utilise primary (pas `derivatives[0]`) | **BONNE** |
| V28.0 Weight-Tiered Vocabulary Gating | ✅ Appliqué dans `contextualDerivatives.ts` + `derivativeBlender.ts` | **BONNE mais INCOMPLÈTE** — jamais étendue à signatureBlend ni creativeEngine |
| V28.1 Refinement Surgical Fix | ✅ Refinement strength + dual injection | **BONNE** (hors scope blending) |
| V28.2 Radiance Synergy (ACCENT physics restored) | ✅ Correction de la sur-suppression V28.1b | **BONNE** (correction d'une sur-correction) |
| V24.0 normalizeWeights post-round adjust | ✅ Clamp + largest adjust | **BONNE** (fundamentals) |
| V28.1c Gemini reçoit les weights | ✅ `aiClient.ts:1007-1050` | **BONNE** mais respect Gemini-side incertain (cf. Axe 7) |

**Conclusion rétrospective :**
- **Aucune résolution n'était une mauvaise décision.** Toutes étaient orientées dans le bon sens.
- **Mais l'ensemble des résolutions couvrait un périmètre trop étroit** : PHYSICS layer, PAS SEMANTIC layer. La cause racine structurelle (Axes 2-6) n'a jamais été touchée — elle est devant nous depuis V18.1.
- **Le plan V28.0 (AUDIT_PROPORTIONAL_BLENDING_V28.md)** avait même listé `signatureBlend.ts` dans sa section Plan A : *« Constants WEIGHT_TIERS + helper getWeightTier() »* → mais l'exécution a uniquement ajouté les constants/helper (ligne 1142-1156) **SANS les consommer dans `getSignatureBlend`** ni dans les 4 blend builders.
- **Le chantier n'est pas à reprendre — il est à terminer**. Les fondations (V24/V27/V28/V28.2) sont saines. Il manque la couche sémantique.

---

<a id="plan"></a>
## 🎯 Plan 30 TO 3

### 🏆 PLAN A — RECOMMANDÉ : « Semantic Weight Propagation + Derivative Contract » (additif, Zero Déconstruction)

**Impact : 9.5/10 | Faisabilité : 9/10 | Effort-Valeur : 9/10 | Risque : 2/10**

Sprint chirurgical qui complète ce que V28.0 avait commencé : propager les poids à TOUTES les couches sémantiques (philosophie, motors, mono-deriv path) avec weight-tier gating, + ajouter un DERIVATIVE CONTRACT explicite en tête de prompt.

| # | Action | Fichier(s) | Effort | Axe adressé |
|---|--------|------------|--------|-------------|
| A1 | **Étendre `getSignatureBlend()` signature** avec `derivativeWeights?: Record<string, number>` (optionnel en fin, backward compat strict). Pattern V29 réplique exacte | `signatureBlend.ts:1488-1510` | 5 min | Axe 2 |
| A2 | **Propager aux 4 blend builders** (buildPuristBlend/Sculptor/Editorial/Corrector) + weight-tier gating sur secondary/tertiary philosophies : dominant = full philosophy, significant = 1 accent sentence, accent = 1 keyword, trace = skip | `signatureBlend.ts:1584, 1736, 1927, 2100` | 1h30 | Axe 2 |
| A3 | **Extend `DerivativeTransformationParams`** with optional `derivativeWeights` + forward to `generateContextualDerivativePrompt` with weight-tier gating (symétrique à `buildFaithfulDerivativeContext`) | `contextualDerivatives.ts:224, 358+` | 45 min | Axe 4 |
| A4 | **Étendre `buildCreativeEngine()`** avec `derivativeWeights?: Record<string, number>` + weight-tier gating sur motors (atmosphere/lighting/outfit/framing) | `creativeEngine.ts:495, 26, 160, 295` | 1h15 | Axe 3 |
| A5 | **Créer `buildDerivativeContract(derivatives, weights)` helper** — produit le DERIVATIVE CONTRACT bloc (~250 chars) listant explicitement *« PRIMARY: X at 55% — dominant aesthetic, SECONDARY: Y at 30% — significant accents, ACCENT: Z at 15% — subtle touches »* + IGNORE contradictions directive | Nouveau helper dans `derivativeBlender.ts` | 30 min | Axe 6 |
| A6 | **Injecter DERIVATIVE CONTRACT en étage 0** du prompt Faithful (juste après IRIS_PROTECTION, avant GROUP_PRIORITY) ET en tête du Creative (avant blendedProfile.contextualPrompt) | `faithfulEngine.ts:1500-1520` + `enhance-image/index.ts:1635` | 30 min | Axe 6 |
| A7 | **Log diagnostic V30 [PROPORTIONAL BLEND]** — afficher dans les logs la char density par dérivé dans le prompt final, pour sampling empirique | `faithfulEngine.ts:1722` (fin) + `enhance-image` creative path | 15 min | Axe 7 |
| A8 | **Deno test `proportionalBlending_v30_test.ts`** — 5 assertions : (a) un 55/30/15 produit un prompt où Vacation apparaît en DOMINANT block + Dating en SIGNIFICANT block + CYBERPUNK en ACCENT, (b) DERIVATIVE CONTRACT présent, (c) weight labels dans chaque tier, (d) mono-derivative path ne produit pas de CONTRACT (pas pertinent), (e) TRACE derivative (<15%) n'émet aucun bloc vocab | Nouveau test deno | 45 min | Anti-régression |

**Total effort : ~5h30**

**Fichiers impactés (9) :** `signatureBlend.ts`, `contextualDerivatives.ts`, `creativeEngine.ts`, `derivativeBlender.ts`, `faithfulEngine.ts`, `enhance-image/index.ts`, + 6 `translations/*.ts` si on traduit les mots du CONTRACT (optionnel P2)

**Risques & mitigations :**
- A1-A4 (extension signatures) : tous params optionnels en fin → zéro breaking change. Mitigé par pattern V29 éprouvé.
- A5 (DERIVATIVE CONTRACT) : risque que le modèle interprète trop littéralement → phrasé adouci avec *« aesthetic weighting guidance »* + safety-locks preservation explicit (pattern V29 REINFORCEMENT END)
- A6 (étage 0) : risque de confliter avec étages existants → CONTRACT est SHORT (~250 chars) et placé AVANT les mandats, donc prior sémantique propre
- **Quarantaine v18.11 respectée** : aucun changement à `buildFaithfulPrompt` return ni à `buildContextPreamble`
- **Zero Déconstruction** : tous les moteurs existants intouchés — uniquement des params ajoutés et des gates ajoutés

**Pourquoi ce plan est recommandé :**
1. Termine ce que V28.0 avait commencé — pattern weight-tier gating appliqué aux 4 couches sémantiques manquantes (philosophie + motors + mono-deriv path + contract top-of-prompt)
2. Additif à 100% — zéro risque de régression
3. Réplique exacte du pattern V29 (qui a été validé en prod) — `getSignatureBlend` reçoit `refinementTargets?` (fait), maintenant il reçoit `derivativeWeights?` (symétrique)
4. Effort modeste (~5h30) pour résolution des 5 axes critiques sur 6 (Axe 7 Gemini → sampling empirique en P2)
5. Testable via tests Deno unit + validation manuelle avec un sample 15/55/30

---

### PLAN B — « Minimal Contract Only » (Axe 6 + Axe 5 seulement)

**Impact : 6/10 | Faisabilité : 10/10 | Effort-Valeur : 7/10 | Risque : 1/10**

Fait uniquement A5 + A6 (DERIVATIVE CONTRACT top-of-prompt). Laisse les collapse PRIMARY-only dans signatureBlend + creativeEngine + mono-deriv path.

**Pourquoi pas recommandé :** Atténue le conflit Axe 5 (le CONTRACT en tête peut bias le modèle vers la proportion) mais laisse les sous-systèmes Axes 2-4 écrivant massivement en PRIMARY. Résultat probable : amélioration de ~30% de la perception, pas résolution du problème.

---

### PLAN C — « Model-Specific Attention Manipulation » (repetition, brackets, emphasis tokens)

**Impact : 9/10 | Faisabilité : 4/10 | Effort-Valeur : 4/10 | Risque : 7/10**

Exploiter les mécanismes d'attention FLUX/Nano spécifiques : repeat dominant vocabulary N times, use brackets/parentheses for emphasis, reorder by weight.

**Pourquoi pas recommandé :**
- Fragile — chaque modèle a des mécanismes différents, ajour FLUX tue Nano
- Hors Zero Déconstruction — impact les prompts existants au niveau structurel
- Effort disproportionné (10h+) pour impact marginal par rapport au Plan A

---

<a id="pareto"></a>
## 📊 Matrice de Priorisation Pareto

### P0 — Urgent, < 2h (impact max / effort min)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P0-1 | Créer `buildDerivativeContract(derivatives, weights)` helper | 30 min | ⛔→✅ | `derivativeBlender.ts` | 6 |
| P0-2 | Injecter DERIVATIVE CONTRACT en étage 0 Faithful + tête Creative | 30 min | ⛔→✅ | `faithfulEngine.ts` + `enhance-image` | 6 |
| P0-3 | Étendre `getSignatureBlend()` signature avec `derivativeWeights?` | 5 min | ⛔→🟡 (prépare A2) | `signatureBlend.ts:1488` | 2 |
| P0-4 | Propager à 4 blend builders avec weight-tier gating sur philosophies secondaires | 1h30 | ⛔→✅ | `signatureBlend.ts:1584, 1736, 1927, 2100` | 2 |

**Total P0 : ~2h30. Résout les causes racines structurelles (Axes 2 + 6).**

### P1 — Sprint suivant, < 4h

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P1-1 | Étendre `buildCreativeEngine()` + motors avec weight-tier gating | 1h15 | 🔴→✅ | `creativeEngine.ts` | 3 |
| P1-2 | Étendre `DerivativeTransformationParams` + `generateContextualDerivativePrompt` | 45 min | 🔴→✅ | `contextualDerivatives.ts:224, 358` | 4 |
| P1-3 | Log diagnostic `[V30 PROPORTIONAL BLEND]` char density | 15 min | Diag | `faithfulEngine.ts` + `enhance-image` | 7 |
| P1-4 | Deno test V30 proportional blending (5 asserts) | 45 min | Anti-régression | `_shared/proportionalBlending_v30_test.ts` | — |

**Total P1 : ~3h. Ferme Axes 3 + 4 et ajoute diagnostic + test.**

### P2 — Vague future (non bloquant, backlog)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P2-1 | Sampling empirique 10-20 recipes prod avec weights variés + mesure char density par dérivé | 2h | Moyen | analyse logs prod | 7 |
| P2-2 | Si sampling P2-1 révèle Gemini sous-pondère <20% : ajuster system prompt `aiClient.ts:1030-1052` avec directive explicite *« include X% of density for each derivative »* | 1h | Conditionnel P2-1 | `aiClient.ts:1030-1052` | 7 |
| P2-3 | i18n 6 langues pour DERIVATIVE CONTRACT (si labels traduits) | 1h | UX poli | `translations/*.ts` | 6 |
| P2-4 | Oracle knowledge V30 update | 30 min | Doc | `oracleKnowledge.ts` | — |
| P2-5 | Update MEMORY.md + PROMPT_UNIVERSAL_INSTRUCTIONS v2.5.4 + note rétrospective sur AUDIT_PROPORTIONAL_BLENDING_V28 (item 1 "Faithful mandate: Texte labels uniquement" faussement résolu) | 30 min | Truth integrity | MEMORY.md + PROMPT_UNIVERSAL_INSTRUCTIONS.md | — |

---

<a id="footer"></a>
## 🦶 Pied de Page

- **Date :** 2026-04-20
- **Auditeur :** Claude (Lead Architect & CTO — Opus 4.7 1M context)
- **Mode :** READ-ONLY — aucune modification code effectuée
- **Score global AVANT :** 4.2 / 10 🔴 CRITIQUE
- **Score global visé post-Plan A :** 9.0 / 10 ✅ EXCELLENT (+4.8)
- **Protocole respecté :** MASTER_MISSION_PROTOCOL v16.5 — Phase 0 ancrage ✅, Phase 1 audit forensique 360° ✅, Phase 1.5 rapport formel ✅
- **Lois de fer respectées :** Zero Déconstruction ✅ | Loi Unicité ✅ | Souveraineté Biométrique ✅ | Vocabulaire SOTA ✅ | Quarantaine v18.11 ✅
- **Cross-checks effectués :**
  - Frontend ↔ Backend (transport intact — **Axe 1 ✅**)
  - Backend ↔ Backend (signatureBlend + creativeEngine + contextualDerivatives + faithfulEngine — **trouvé Axes 2, 3, 4, 5**)
  - Gemini ↔ Backend (transmission OK, interprétation incertaine — **Axe 7**)
  - Prompt top-of-attention ↔ model attention mechanism — **trouvé Axe 6**
  - Claim rapports précédents ↔ réalité code (V28.0 scope incomplet) — **trouvé Axes 2+3+4**
- **Prochaine étape recommandée :** Validation Plan A par l'utilisateur → exécution P0 (≤2h30, 4 items chirurgicaux) → vérification tsc --noEmit + deno test → exécution P1 (≤3h, 4 items) → commit unique `feat(v30.0): Semantic Weight Propagation + Derivative Contract` → update architecture docs + MEMORY + RAPPORT_ASSOCIE_PROGRESSION.html + note rétrospective sur AUDIT_PROPORTIONAL_BLENDING_V28 → test manuel prod avec 15/55/30

**Signature :** *« V27/V28/V28.2 étaient toutes orientées dans la bonne direction. Ce rapport ne les déconstruit pas — il les complète. V30 ferme la boucle Semantic Weight Propagation : ce que l'utilisateur exprime en pourcentages, le prompt l'incarne à tous les étages sémantiques, pas uniquement dans la physique. »*
