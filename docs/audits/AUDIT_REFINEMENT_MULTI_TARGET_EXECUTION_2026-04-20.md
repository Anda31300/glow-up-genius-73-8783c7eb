# 🔬 AUDIT FORENSIQUE — Multi-Target Refinement Execution Gap (V29 post-deploy)

**Date :** 2026-04-20 (après deploy V29 + V30)
**Auteur :** Claude (Lead Architect & CTO — Opus 4.7 1M)
**Scope :** Pourquoi le refinement V29 ne résout qu'1 target sur 3 en pratique, avec dérive des critères non-ciblés + affichage frontend *« Technical → Sharpness »* mono-target.
**Méthodologie :**
- 2 agents parallèles (Forensic BE multi-target + FE display audit) — ~140k tokens
- Graphify queries (nodes: `Biometric Restoration Identity Pass`, `Identity Drift Guard`, `Secondary Refinement Goals Receive Weak Prompting`, community 34 refinement)
- Lecture rétrospective de `AUDIT_QUANTUM_LOCK_FOCUS_2026-04-20.md` + `VERIFICATION_V29_*.md` + MEMORY.md V29
- Token Shield respecté : grep+range ±30 sur tous god-modules
- Rapport utilisateur concret : 1/3 targets résolu + collateral drift + UI *« Technical → Sharpness »*

**Mode :** READ-ONLY — aucune modification code. Plan proposé en fin de rapport, validation obligatoire avant exécution.

---

## 📋 Table des Matières

- [Axe BE-1 — Dilution char budget secondaires dans le prompt](#axe-be1)
- [Axe BE-2 — Strength mapping LOCKED au PRIMARY uniquement](#axe-be2)
- [Axe BE-3 — Identity Pass couvre 4/16 goals — les 12 autres sont sans pass dédié](#axe-be3)
- [Axe BE-4 — DEADLOCK safety locks vs refinement pour non-targeted](#axe-be4)
- [Axe BE-5 — Absence de feedback loop (retry si targeted_delta échec)](#axe-be5)
- [Axe BE-6 — Architecture single-pass pour 3 targets concurrents](#axe-be6)
- [Axe FE-1 — Diagnosis banner VariantCarousel = MONO-target (root cause UI)](#axe-fe1)
- [Axe FE-2 — FinalResult card mono-target display](#axe-fe2)
- [Axe FE-3 — `lastRefinementResult` state est single-goal (design flaw)](#axe-fe3)
- [Synthèse Globale — Scorecard](#synthese)
- [Rétrospective V29 — bonne idée, exécution incomplète](#retro)
- [Plan 30 TO 3](#plan)
- [Matrice Pareto](#pareto)
- [Pied de Page](#footer)

---

<a id="axe-be1"></a>
## Axe BE-1 — Dilution char budget secondaires dans le prompt

**Score : 5/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | Char count | Position | Verdict |
|---------|-----------|----------|---------|
| `correctivePassBlock` PRIMARY (16-ligne block) | ~700 chars | étage -1 | ✅ OK |
| Secondary blocks (2 goals, v29 full vocab PRIMARY+SECONDARY tech) | ~450-500 chars | inside primary block | 🟠 Condensé |
| CORRECTIVE REINFORCEMENT END (v29 DUAL INJECTION) | ~1164 chars | étage 7a | ✅ OK mais primary-biased |
| **Total targeting** | **~2314 chars** | — | — |
| Non-corrective (locks + physics + ZONE + context) | ~11 686 chars | étages 0-5 | ⛔ 5× plus gros |
| **Prompt total typique** | **~14 000 chars** | — | — |
| **Ratio targeting / total** | **16.5 %** | — | 🟠 Mieux que V29-prior (9-14%) mais encore insuffisant |

### Analyse critique

**Ce qui est bien fait :**
- V29 a augmenté le ratio targeting de 9-14% à 16.5% (REINFORCEMENT END expanded + secondaries full vocab sans `.split`)
- Le dual injection (étage -1 + 7a) garantit la présence du primary en tête ET en fin
- Safety locks + IDENTITY explicit dans REINFORCEMENT END

**Pourquoi c'est insuffisant :**
- Le REINFORCEMENT END est **primary-biased** : primary reçoit *« PRIMARY TARGET — {goal} (60% corrective effort): {primary physics hint full} »* tandis que secondaries obtiennent juste *« SECONDARY TARGETS (20% each): {key}: {vocab} | ... »* — moins dense, moins appelé à l'action
- 60/20/20 hierarchy : mathématiquement le primary a 3× plus de budget que chaque secondary
- Le modèle image traite le prompt par **densité pondérée** — les 11.7K chars de locks/physics/zone **dominent** le signal corrective de 2.3K chars par un facteur 5:1

### Impact utilisateur (concret)

> *« Le refinement améliore UN seul target, les 2 autres ne bougent pas ou regressent. »* — exactement ce que produit la dilution 60/20/20 combinée à la domination non-corrective.

### Cross-check

- V29 REINFORCEMENT END = ~1164 chars (vérifié MEMORY V29 + log `[V29 REFINEMENT] ⚡ CORRECTIVE REINFORCEMENT END (1045 chars)`)
- Le ratio 16.5% est bien au-dessus des 9-14% pré-V29 — V29 a moved the needle, pas résolu le problème fondamental

---

<a id="axe-be2"></a>
## Axe BE-2 — Strength mapping LOCKED au PRIMARY uniquement

**Score : 2/10 ⛔ CASSÉ (root cause majeur)**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Strength override condition | `if (isRefinement && refinementGoal)` — PRIMARY only | `enhance-image/index.ts:1927` | ⛔ Ignore secondaries |
| 16 branches de strength mapping | Chacune basée sur le primary refinementGoal | `enhance-image/index.ts:1939-1970` | Correct individuellement |
| Identity primary → balanced 0.40 (NANO) / 0.40 (FLUX) | Fix_osteological/feature_fidelity/skin_texture/skin_tone | Line 1939-1943 | Trop faible pour aesthetics secondaries |
| Aesthetics primary → intense 0.70 (NANO) / 0.50 (FLUX) | Fix_color_harmony/depth_bokeh/composition/visual_pop | Line 1949-1953 | OK |
| Mixed refinement (identity + aesthetics) | Strength = identity PRIMARY uniquement | — | ⛔ Secondaries starved |

### Analyse critique

**Scénario concret (cas utilisateur probable) :**
- Primary : fix_osteological (identity) → strength 0.40 (balanced, safe zone)
- Secondary 1 : fix_composition (aesthetics) — nécessite 0.70 pour être visible
- Secondary 2 : fix_color_harmony (aesthetics) — nécessite 0.70 pour être visible

**Ce qui se passe :** le modèle reçoit 0.40 strength unique pour les 3. L'osteological peut bouger (petit changement + identity pass à 0.22). Composition + color_harmony **sont sous-dosés** — à 0.40 strength, un modèle img2img modifie peu la composition globale. **Conséquence directe : secondaries invisibles, primary bouge.**

**Pourquoi c'est le root cause #1 :**
- V29 a correctement envoyé les 3 targets au backend
- V29 a correctement injecté les 3 dans le prompt
- Mais le **paramètre numérique `strength` img2img** n'a PAS de mécanisme multi-goal
- Même avec le prompt parfait, la strength décide du budget de transformation REEL

### Déconnexions identifiées

- `enhance-image/index.ts:1927-1980` switch pattern sur refinementGoal primary — `secondaryRefinementGoals` JAMAIS consulté pour ajuster strength
- Pas de fonction `selectStrengthForMultiTarget(primary, secondaries)` existante

### Cross-check

- MEMORY V28.1 : *« Strength elevation subtle→balanced (identity), balanced→intense (aesthetics) »* — vrai pour primary only
- Bloque aussi l'efficacité de V29 : un prompt V29 parfait avec strength mal adaptée = générations faibles

---

<a id="axe-be3"></a>
## Axe BE-3 — Identity Pass couvre 4/16 goals — les 12 autres sans pass dédié

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Catégorie | Goals | Pass dédié ? | Fichier:ligne |
|-----------|-------|--------------|---------------|
| IDENTITY (4) | fix_osteological, fix_feature_fidelity, fix_skin_texture, fix_skin_tone | ✅ Identity Pass (img2img 0.22 strength) | `enhance-image/index.ts:2318-2475` |
| THEME (4) | fix_lighting_match, fix_background_logic, fix_outfit_coherence, fix_mood_alignment | ⛔ Aucun | — |
| AESTHETICS (4) | fix_color_harmony, fix_depth_bokeh, fix_composition, fix_visual_pop | ⛔ Aucun | — |
| TECHNICAL (4) | fix_sharpness, fix_denoise, fix_exposure, fix_resolution | ⛔ Aucun | — |

### Analyse critique

**Identity Pass :** génération img2img avec face_descriptions + osteological anchors + strength 0.22 — **chirurgical**. Fonctionne.

**Les 12 autres goals :** reçoivent UNIQUEMENT le prompt engineering (faithfulEngine correctivePassBlock) — **pas de génération dédiée**. Ils dépendent entièrement du pass principal img2img (strength 0.40-0.70) pour bouger.

**Conséquence :** un refinement avec primary=identity + secondaries=aesthetics fait :
1. Pass principal img2img avec strength 0.40 (primary=identity) → primary bouge un peu, secondaries stagnent
2. Identity Pass avec strength 0.22 → primary (identity) consolidé
3. Secondaries aesthetics : rien de dédié → final_score secondaries inchangé

**Pourquoi c'est critique :** Les 12 goals non-identity sont sous-représentés au niveau EXÉCUTION. Même avec un prompt V29 parfait, ils n'ont pas d'itération de correction ciblée.

### Déconnexions identifiées

- `enhance-image/index.ts:2452-2459` switch pattern dans Identity Pass filtre sur les 4 identity goals uniquement
- Pas d'équivalent `AestheticsPass()`, `ThemePass()`, `TechnicalPass()`

---

<a id="axe-be4"></a>
## Axe BE-4 — DEADLOCK safety locks vs refinement pour non-targeted

**Score : 4/10 🔴 CRITIQUE**

### Inventaire factuel

| Sub-score | Safety lock existant | Verdict en refinement |
|-----------|----------------------|----------------------|
| osteological, feature_fidelity, skin_texture, skin_tone | BIOMETRIC_LOCK | ✅ Locked (identity protected) |
| outfit_coherence | CLOTHING_LOCK | ✅ Locked |
| background_logic (partiellement) | SCENE_LOCK | 🟡 Position/objets, pas cohérence |
| (face pose) | POSE_LOCK | ✅ Locked |
| lighting_match | Aucun | ⛔ Free to drift |
| color_harmony | Aucun (palette globale) | ⛔ Free to drift |
| depth_bokeh | Aucun | ⛔ Free to drift |
| **composition** | SCENE_LOCK dit *« preserve »* | ⛔ **DEADLOCK** si c'est un target |
| visual_pop | Aucun | ⛔ Free to drift |
| sharpness, denoise, exposure, resolution | Aucun | ⛔ Free to drift |
| mood_alignment | Aucun | ⛔ Free to drift |

### Analyse critique

**Double problème identifié :**

1. **Non-targeted FREE to drift** : quand le modèle regénère à strength 0.40-0.70, les sub-scores sans lock explicite peuvent dériver. Le modèle n'a aucune instruction pour les STABILISER → variance naturelle de génération → dérive observée par l'utilisateur.

2. **Deadlock refinement × lock** : si composition est un target (`fix_composition`), SCENE_LOCK lui dit *« preserve composition »* tandis que le corrective block dit *« improve composition »*. Le modèle reçoit 2 instructions contradictoires → compromis = pas d'amélioration notable.

### Impact utilisateur

> *« D'autres scores ont perdu des points »* — exactement l'effet du free-to-drift sur non-targeted + deadlock sur certains targets.

### Déconnexions identifiées

- Pas de directive explicite *« STABILITY LOCK : critères non-targeted DOIVENT rester identiques »* dans le prompt
- Pas de désactivation conditionnelle des safety locks qui contredisent un refinement goal

---

<a id="axe-be5"></a>
## Axe BE-5 — Absence de feedback loop (retry si targeted_delta échec)

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne |
|---------|------|---------------|
| `targeted_delta` computed post-scoring | ✅ V29 | `enhance-image/index.ts:2476` |
| `target_outcomes` avec status ACHIEVED/IMPROVED/STABLE/REGRESSED | ✅ V29 | `enhance-image/index.ts:2460-2474` |
| Retry si `targetedDelta < 0` | ⛔ **INEXISTANT** | grep "retry" = 0 hit |
| Retry si status majoritaire REGRESSED | ⛔ **INEXISTANT** | — |
| Warning user si refinement échec | ⛔ Aucun | — |

### Analyse critique

**V29 mesure correctement** que le refinement a échoué (1 cible ACHIEVED + 2 REGRESSED = `targetedDelta ≈ 0` ou négatif). **Mais aucune action n'est prise** : le variant raffiné est accepté silencieusement, coûte 1 crédit, et l'utilisateur voit un résultat décevant.

### Impact utilisateur

Paie un crédit, obtient une dégradation globale, aucun signal.

---

<a id="axe-be6"></a>
## Axe BE-6 — Architecture single-pass pour 3 targets concurrents

**Score : 3/10 🔴 CRITIQUE (architectural)**

### Inventaire factuel

| Élément | État | Preuve |
|---------|------|--------|
| Single `buildFaithfulPrompt()` appelé par variant | ✅ | Standard |
| Pass img2img unique avec strength primary | ✅ | Axe BE-2 |
| Iteration per-target | ⛔ | grep "for.*refinement|while.*refinement|multiPass" = 0 hit |
| Composition de plusieurs passes | ⛔ | Seul Identity Pass existe, pas composable |

### Analyse critique

**L'architecture actuelle force le modèle à résoudre 3 corrections concurrentes dans UNE génération.** Les modèles image (Nano Banana, FLUX) ont une **attention limitée** — ils optimisent vers UNE image cohérente, pas vers N corrections indépendantes. Quand on leur demande 3 choses simultanément, ils :
1. Se concentrent majoritairement sur le signal le plus fort (primary, via strength + position + volume)
2. Touchent superficiellement les autres
3. Laissent dériver les non-signalés

**Verdict architectural :** même avec un prompt V29 parfait, single-pass ≠ multi-target. Il faut soit **séquentialiser** (1 pass par target), soit **accepter les limites** (1 target significative + 2 touches légères).

---

<a id="axe-fe1"></a>
## Axe FE-1 — Diagnosis banner VariantCarousel = MONO-target (root cause UI)

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Banner format | `${t_quantum(catKey, lang)} → ${t_quantum(subKey, lang)}${delta}` | `VariantCarousel.tsx:225-230` | ⛔ MONO |
| Source data | `lastRefinementResult.goal` (string unique) | `EnhancementFlow.tsx:163-165` | ⛔ Design flaw state |
| `target_outcomes` array (V29/V30) disponible | Oui dans `selectedVariantData.scores.target_outcomes` | — | ✅ Mais NON consommé par banner |

### Analyse critique

**C'est ici que l'utilisateur voit *« Technical → Sharpness »*.** Le banner a été écrit pré-V29 (v18.13) et affiche seulement le goal primary. V29 a ajouté toutes les infrastructures pour multi-target (toast, DetailsTab badges, Ciblages IA panel) mais **a oublié de mettre à jour ce banner inline**.

### Impact utilisateur (exact de la plainte)

> *« Technical → Sharpness ; ça nous donne l'impression qu'on a qu'une seule target d'amelioration »*

**Traduction technique :** le banner lit la source monolithique `lastRefinementResult.goal` au lieu de la source riche `target_outcomes[]`. Le multi-target est PARTOUT AILLEURS mais pas dans ce display saillant.

### Déconnexions identifiées

- `VariantCarousel.tsx:225-230` consomme `lastRefinementResult.goal` uniquement
- Le toast V29 (`useEnhancementGeneration.ts:1137-1147`) consomme `target_outcomes` correctement → pattern à reproduire ici

---

<a id="axe-fe2"></a>
## Axe FE-2 — FinalResult card mono-target display

**Score : 4/10 🔴 CRITIQUE**

### Inventaire factuel

| Élément | État | Fichier:ligne |
|---------|------|---------------|
| FinalResult card refinement display | `${refinementGoal}` prop unique | `FinalResult.tsx:155-162` |
| Target outcomes transmitted | Non | — |

### Analyse critique

Sur l'écran final (écran sharing/download), l'utilisateur voit `refinementGoal` — encore mono-target. Alors que la même page pourrait montrer *« ce refinement a amélioré X (+1.2), Y (+0.3), Z (-0.1) »*.

### Impact utilisateur

Renforce l'illusion mono-target jusqu'à la fin du flow.

---

<a id="axe-fe3"></a>
## Axe FE-3 — `lastRefinementResult` state est single-goal (design flaw)

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

```typescript
// EnhancementFlow.tsx:163-165
const [lastRefinementResult, setLastRefinementResult] = useState<{
  goal: RefinementGoal;  // ← SINGLE
  diagnosis: string;
  success: boolean;
  delta?: number;
} | null>(null);
```

### Analyse critique

Le state shallow `lastRefinementResult` n'a pas de champ `secondaryGoals` ni `targetOutcomes`. Conséquence : tous les composants qui lisent ce state (dont le banner FE-1) sont FORCÉS de rester mono-target. L'upgrade nécessite d'étendre le state + brancher les consumers.

### Déconnexions identifiées

- `useEnhancementGeneration.ts:1122` : `ctx.setLastRefinementResult({ ...refinementResult, success: true, delta: criterionDelta })` — pourrait passer `targetOutcomes` mais ne le fait pas

---

<a id="synthese"></a>
## 📊 Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| BE-1. Dilution char budget | 5/10 | 🟠 | 16.5% targeting — mieux qu'avant mais insuffisant |
| **BE-2. Strength mapping PRIMARY-only** | **2/10** | **⛔** | **Root cause majeur — secondaries starved** |
| BE-3. Identity Pass couvre 4/16 goals | 3/10 | 🔴 | 12 goals sans pass dédié (theme/aesthetics/technical) |
| BE-4. DEADLOCK safety locks × refinement | 4/10 | 🔴 | Non-targeted free-to-drift + composition locked |
| BE-5. Absence retry/feedback loop | 3/10 | 🔴 | targetedDelta mesuré mais jamais actionné |
| BE-6. Architecture single-pass | 3/10 | 🔴 | Limite fondamentale des modèles img-gen |
| **FE-1. Banner MONO-target (« Technical → Sharpness »)** | **2/10** | **⛔** | **Root cause UI plaint user** |
| FE-2. FinalResult card mono | 4/10 | 🔴 | Renforce illusion mono jusqu'au final |
| FE-3. `lastRefinementResult` state design | 3/10 | 🔴 | Single-goal shape empêche upgrade |

**Score moyen pondéré : 3.2/10 🔴 CRITIQUE**

**Mise en perspective vs V29 :**
- V29 audit avait score 3.2/10 → visé 9.0/10
- Verification V29 claim 13/13 ✅ — **VRAI au niveau INTENT TRANSMISSION**
- Cet audit révèle : V29 a oublié l'EXECUTION LAYER + un banner UI legacy
- **Gap non-adressé par V29** : single-pass ≠ multi-target au niveau modèle img-gen + banner FE legacy

---

<a id="retro"></a>
## 🔁 Rétrospective V29 — bonne idée, exécution incomplète

| Claim V29 | Réalité post-deploy | Verdict |
|-----------|---------------------|---------|
| Forward refinementGoal + secondaryGoals vers scoreImageSmart | ✅ Effectif | **BONNE** |
| Per-criterion deltas + target_outcomes dans SSE | ✅ Effectif | **BONNE** |
| Toast enrichi 3 deltas | ✅ Effectif | **BONNE** |
| DetailsTab 🎯 badges | ✅ Effectif | **BONNE** |
| Tooltip pré-refine 3 targets | ✅ Effectif | **BONNE** |
| Ciblages IA panel 3 targets | ✅ Effectif | **BONNE** |
| REINFORCEMENT END physics hints primary + secondaries | ✅ Effectif | **BONNE mais primary-biased** |
| Strength multi-goal aware | ❌ **NON ADRESSÉ** | **GAP CRITIQUE** |
| Per-goal pass (aesthetics/theme/technical) | ❌ **NON ADRESSÉ** | **GAP** |
| Feedback loop retry | ❌ **NON ADRESSÉ** | **GAP** |
| Banner diagnostique multi-target | ❌ **NON ADRESSÉ** (banner legacy intouché) | **GAP UI** |
| FinalResult multi-target | ❌ **NON ADRESSÉ** | **GAP UI** |
| `lastRefinementResult` state extended | ❌ **NON ADRESSÉ** | **GAP STATE** |

**Conclusion rétrospective :** V29 a correctement traité la **couche INTENT + DISPLAY partiel**. V29 a **oublié** la couche **EXECUTION** (strength, passes dédiés, retry) + **2 composants UI legacy** (banner + FinalResult). Le chantier n'est pas à reprendre — il est à **compléter** avec V31 « Multi-Target Execution Fidelity ».

---

<a id="plan"></a>
## 🎯 Plan 30 TO 3

### 🏆 PLAN A — RECOMMANDÉ : « Multi-Target Execution Fidelity » (V31.0)

**Impact : 9/10 | Faisabilité : 8/10 | Effort-Valeur : 9/10 | Risque : 3/10**

Sprint focalisé qui complète V29 sur les 3 gaps BE critiques + les 3 gaps FE. 100% additif, Zero Déconstruction, pas de refonte architecturale.

| # | Action | Fichier:ligne | Effort | Axe |
|---|--------|---------------|--------|-----|
| A1 | **Per-goal strength selection** : helper `selectMultiGoalStrength(primary, secondaries, model)` qui retourne MAX des strengths requises parmi les 3 goals. Si 1 goal=identity (0.40) + 2 goals=aesthetics (0.70), retourne 0.70 | `enhance-image/index.ts:1927-1980` (refactor switch pour accepter array) | 1h | BE-2 |
| A2 | **STABILITY LOCK directive** dans REINFORCEMENT END : liste explicite des sub-scores NON ciblés avec directive *« STABILITY LOCK — these criteria must remain IDENTICAL to the input, do NOT regenerate them: {list of 13 non-targeted keys} »* | `faithfulEngine.ts:1692-1726` (extend REINFORCEMENT END) | 45 min | BE-4 |
| A3 | **Warning user si refinement régresse** : si `targetedDelta < 0` ou majorité REGRESSED, ajouter `refinement_warning` dans SSE + toast frontend *« Refinement produced mixed results — consider trying again or different mode »* | `enhance-image/index.ts:2476-2490` + `useEnhancementGeneration.ts:1137-1150` | 45 min | BE-5 |
| A4 | **Extend `lastRefinementResult` state** pour inclure `targetOutcomes?: TargetOutcome[]` + `secondaryGoals?: Array` | `EnhancementFlow.tsx:163-165` + `useEnhancementGeneration.ts:1122` | 20 min | FE-3 |
| A5 | **Diagnostic banner multi-target** : réécrire `VariantCarousel.tsx:225-230` pour consommer `target_outcomes` avec format V29-like *« Refined: 🎯 osteological +1.2 · ✅ skin_texture +0.3 · ⚠️ color_harmony -0.2 »* — fallback au format V28 mono si target_outcomes absent | `VariantCarousel.tsx:210-253` | 45 min | FE-1 |
| A6 | **FinalResult multi-target display** : ajouter un mini-panel « Cibles raffinées » listant primary + 2 secondaries avec leurs deltas/status | `FinalResult.tsx:155-180` | 30 min | FE-2 |
| A7 | **i18n 6 langues** pour `refinementWarning` string | `translations/*.ts` | 20 min | UX |
| A8 | **Deno tests V31** : 5 assertions anti-régression (per-goal strength selection, STABILITY LOCK directive présence, warning trigger conditions, banner data contract) | `_shared/multiTargetExecution_v31_test.ts` | 45 min | Anti-régression |

**Total effort : ~5h**

**Fichiers impactés (9) :** `enhance-image/index.ts`, `faithfulEngine.ts`, `EnhancementFlow.tsx`, `useEnhancementGeneration.ts`, `VariantCarousel.tsx`, `FinalResult.tsx`, 6× `translations/*.ts`, nouveau test Deno

**Risques & mitigations :**
- A1 (per-goal strength) : passer de 0.40 à 0.70 pour identity+aesthetics peut dégrader légèrement l'identity → mitigé par le fait que Identity Pass (0.22) reste en place APRÈS le main pass. Safety intact.
- A2 (STABILITY LOCK) : risque que le modèle interprète *« do NOT regenerate »* trop strictement et bloque AUSSI les targets. Mitigé par wording clair distinguant targeted vs non-targeted.
- A5/A6 (FE banner/card) : pattern V29 multi-delta déjà éprouvé (toast). Réplication simple.

**Pourquoi ce plan est recommandé :**
1. Adresse les 3 gaps BE critiques (strength, stability lock, warning) + 3 gaps FE (banner, card, state)
2. 100% additif — aucun engine touché structurellement
3. Pas de refactor architectural (pas de sequential multi-pass — reporté P2)
4. Effort modeste (~5h) pour impact massif (6 axes adressés)
5. Pattern éprouvé : mirror V29 REINFORCEMENT END + V29 multi-delta toast

---

### PLAN B — « Minimal FE Fix » (seulement FE-1 + FE-2 + FE-3)

**Impact : 4/10 | Faisabilité : 10/10 | Effort-Valeur : 5/10 | Risque : 0/10**

Fait uniquement le banner + FinalResult + state extension. Ignore les 6 gaps BE.

**Pourquoi pas recommandé :** L'utilisateur verrait *« 3 targets »* dans l'UI mais la réalité RESTE 1/3 résolu. C'est cosmétique, pire que rien car confirme la mauvaise perception avec des chiffres exacts *« 1 ACHIEVED + 2 REGRESSED »*.

---

### PLAN C — « Sequential Multi-Pass Refinement » (refonte architecturale)

**Impact : 10/10 | Faisabilité : 4/10 | Effort-Valeur : 5/10 | Risque : 8/10**

Refonte BE : au lieu d'un pass unique pour 3 targets, faire 3 passes séquentiels (pass 1 = primary full strength, pass 2 = secondary1 sur output pass 1, pass 3 = secondary2 sur output pass 2). Chaque pass = 1 générateur = 1 crédit.

**Pourquoi pas recommandé en P1 :**
- Coût : 3× crédits par refinement → UX cassée ou nécessite pricing refonte
- Latence : 3× 30s = 90s par refinement → UX dégradée
- Complexité : nouvelle orchestration, SSE multi-event, risk régression haute
- Hors Zero Déconstruction (refonte pipeline refinement)

**À garder en P2** si Plan A échoue empiriquement à résoudre le problème.

---

<a id="pareto"></a>
## 📊 Matrice de Priorisation Pareto

### P0 — Urgent, < 2h (root causes)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P0-1 | Per-goal strength selection (MAX strength across all 3 goals) | 1h | ⛔→✅ | `enhance-image/index.ts:1927-1980` | BE-2 |
| P0-2 | Banner multi-target reconstruction avec `target_outcomes` | 45 min | ⛔→✅ | `VariantCarousel.tsx:225-230` | FE-1 |
| P0-3 | Extend `lastRefinementResult` state avec `targetOutcomes` | 20 min | 🔴→✅ | `EnhancementFlow.tsx:163-165` + `useEnhancementGeneration.ts:1122` | FE-3 |

**Total P0 : ~2h. Résout les 2 root causes (BE-2 strength + FE-1 banner) + prérequis FE-3.**

### P1 — Sprint suivant, < 4h (enrichissement)

| # | Action | Effort | Impact | Fichier | Axe |
|---|--------|--------|--------|---------|-----|
| P1-1 | STABILITY LOCK directive dans REINFORCEMENT END | 45 min | 🔴→✅ | `faithfulEngine.ts:1692-1726` | BE-4 |
| P1-2 | Warning user si refinement régresse | 45 min | 🔴→✅ | `enhance-image` + `useEnhancementGeneration` | BE-5 |
| P1-3 | FinalResult multi-target display | 30 min | 🔴→✅ | `FinalResult.tsx:155-180` | FE-2 |
| P1-4 | i18n 6 langues warning | 20 min | UX | `translations/*.ts` | UX |
| P1-5 | Deno test V31 (5 assertions) | 45 min | Anti-régression | nouveau test | — |

**Total P1 : ~3h. Ferme les gaps secondaires + anti-régression.**

### P2 — Vague future (architecture + polish)

| # | Action | Effort | Impact | Note |
|---|--------|--------|--------|------|
| P2-1 | Sequential multi-pass refinement (3 passes séquentiels) | 8h+ | Élevé mais coûteux | À activer si Plan A insuffisant empiriquement |
| P2-2 | Per-goal passes (AestheticsPass, ThemePass, TechnicalPass) similaires à Identity Pass | 6h | Moyen | Composable avec P2-1 |
| P2-3 | Feedback loop avec retry automatique si targetedDelta < 0 | 3h | Moyen | Nécessite logique de budget crédits |
| P2-4 | Fine-grained deadlock resolution (désactiver SCENE_LOCK composition si composition=target) | 2h | Moyen | Complexe, safety delicate |

---

<a id="footer"></a>
## 🦶 Pied de Page

- **Date :** 2026-04-20 (post-deploy V29 + V30)
- **Auditeur :** Claude (Lead Architect & CTO — Opus 4.7 1M context)
- **Mode :** READ-ONLY — aucune modification code effectuée
- **Score global AVANT :** 3.2 / 10 🔴 CRITIQUE
- **Score global visé post-Plan A :** 8.8 / 10 ✅ BON (+5.6)
- **Protocole respecté :** MASTER_MISSION_PROTOCOL v16.5 A→Z
- **Lois de fer respectées :** Zero Déconstruction ✅ | Loi Unicité ✅ | Souveraineté Biométrique ✅ | Vocabulaire SOTA ✅ | Quarantaine v18.11 ✅
- **Cross-checks effectués :**
  - Frontend ↔ Backend (state shape + banner source — trouvé FE-3 + FE-1)
  - Backend ↔ Backend (strength mapping + Identity Pass + safety locks — trouvé BE-2 + BE-3 + BE-4)
  - Architecture ↔ Exécution (single-pass limite — trouvé BE-6)
  - Metric ↔ Action (targeted_delta mesuré vs feedback — trouvé BE-5)
  - Claim V29 ↔ Réalité deploy (V29 ✅ intent/display partial, ❌ execution/banner — documenté rétrospective)
- **Prochaine étape recommandée :** Validation Plan A par l'utilisateur → exécution P0 (≤2h, 3 items root causes) → vérification tsc + deno → P1 (≤3h, 5 items enrichissement) → commit unique `feat(v31.0): Multi-Target Execution Fidelity` → verification post-resolution → push → test empirique avec refinement multi-target réel.

**Signature :** *« V29 a ouvert la bonne porte (intent + display partial). V31 ferme la boucle EXECUTION (strength multi-goal + stability lock + warning) et COMPLETE le DISPLAY (banner + card + state shape). Ce que l'utilisateur cible, le modèle exécute, et l'UI montre le bilan réel des 3 targets. »*
