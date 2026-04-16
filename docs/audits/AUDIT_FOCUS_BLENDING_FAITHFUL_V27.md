# AUDIT FORENSIQUE — Focus Intelligence & Derivative Blending (Faithful + Creative)

**Date**: 2026-04-16
**Auteur**: Claude (Opus 4.6) — 4 agents parallèles + cross-check
**Scope**: Makeup/Haircut/Background focus handling in faithful mode + derivative weight blending accuracy
**Méthodologie**: 4 agents parallèles (makeup pipeline, haircut pipeline, derivative blending, creative comparison) + manual cross-check
**Mode**: READ-ONLY (diagnostic)

---

## Table des matières

1. [Makeup Focus — Pipeline Faithful](#1-makeup)
2. [Haircut Focus — Pipeline Faithful](#2-haircut)
3. [Background Focus — Pipeline Faithful](#3-background)
4. [Derivative Weight Blending — Proportionnalité](#4-blending)
5. [Cross-Check Inter-Modules](#5-cross-check)
6. [Synthèse Globale — Scorecard](#6-scorecard)
7. [Plan 30 TO 3](#7-plan)
8. [Matrice Pareto](#8-pareto)

---

## 1. Makeup Focus — Pipeline Faithful {#1-makeup}

### Score: 5/10 🟠

### Ce qui FONCTIONNE :

| Couche | Status | Preuve |
|--------|--------|--------|
| UI: Focus "Maquillage" sélectionnable | ✅ | faithfulFocusRules.ts:13 — `selfie: [0, 5]` inclut index 5 |
| Gemini Analysis: `isMakeupFocus` détecté | ✅ | goldenMasterPrompt.ts:650 — `sub.includes('maquillage') \|\| sub.includes('makeup')` |
| buildFaithfulMatrix: Rules makeup | ✅ | goldenMasterPrompt.ts:718-756 — Gender-gated, 3 intensity levels |
| coherentPrompt: Contient directives makeup | ✅ | Gemini reçoit "Very visible, very elegant makeup" et génère instructions |

### Ce qui NE FONCTIONNE PAS :

| Couche | Status | Preuve | Impact |
|--------|--------|--------|--------|
| **CREATIVE_LEAK_REGEX** | ❌ DESTRUCTIF | enhance-image:1166 — Strips `Add elegant visible makeup`, `bold artistic full-face makeup` | Les directives makeup générées par Gemini sont **supprimées** du coherentPrompt en faithful mode |
| **faithfulEngine** | ❌ ABSENT | Aucune mention de makeup/maquillage dans faithfulEngine.ts | Le prompt faithful n'a AUCUNE intelligence makeup-spécifique |
| **signatureBlend** | ❌ ABSENT | 0 matches pour makeup/maquillage/cosmetic | Les 4 techniciens n'ont AUCUN vocabulaire cosmétique |

### Diagnostic

**Le parcours actuel** :
1. L'utilisateur choisit focus "Maquillage" ✅
2. Gemini analyse et génère `coherentPrompt` avec "Add elegant visible makeup" ✅
3. `CREATIVE_LEAK_REGEX` **SUPPRIME** la directive makeup du coherentPrompt ❌
4. faithfulEngine ne contient aucune intelligence makeup → le modèle IA ne reçoit RIEN de spécifique ❌

**Root cause** : `CREATIVE_LEAK_REGEX` a été conçu pour empêcher les fuites Creative→Faithful (v9.8.1). Mais il est trop agressif : il supprime AUSSI les directives makeup légitimes quand l'utilisateur a EXPLICITEMENT choisi le focus Maquillage. Le regex ne vérifie pas le `subCategory` avant de stripper.

**Impact utilisateur** : L'utilisateur choisit "Maquillage", mais reçoit 4 variantes sans aucun travail de maquillage visible — car la seule couche qui en parlait (coherentPrompt) a été nettoyée.

---

## 2. Haircut Focus — Pipeline Faithful {#2-haircut}

### Score: 1/10 🔴

### Ce qui FONCTIONNE (backend) :

| Couche | Status | Preuve |
|--------|--------|--------|
| buildFaithfulMatrix: Rules hair | ✅ | goldenMasterPrompt.ts:686-708 — 3 intensity levels, color always FORBIDDEN |
| framingLogic: Hair-specific framing | ✅ | `framingLogic.ts` gère hair focus pour le cadrage |
| TRICHOLOGICAL_LOCK | ✅ | faithfulEngine.ts:~803 — Guards hair coverage (bald/hairline) |

### Ce qui NE FONCTIONNE PAS :

| Couche | Status | Preuve | Impact |
|--------|--------|--------|--------|
| **UI: Focus "Coiffure" BLOQUÉ** | ❌ BLOQUANT | faithfulFocusRules.ts:13 — `selfie: [0, 5]` — index 6 (Coiffure) absent | L'utilisateur NE PEUT PAS sélectionner Coiffure en faithful mode |
| **isFocusValidForFaithful()** | ❌ ABSENT | faithfulFocusRules.ts:54-72 — Aucun check pour index 6 "Coiffure" | Même si l'index était ajouté, la validation ne reconnaît pas les labels Coiffure |
| **faithfulEngine** | ❌ ABSENT | 0 matches pour coiffure/haircut/hairstyle hors TRICHOLOGICAL_LOCK | Aucune intelligence de styling capillaire |

### Diagnostic

**Le parcours actuel** :
1. L'utilisateur ouvre Faithful + Selfie ✅
2. Focus "Coiffure" est **grisé** dans l'UI ❌ — ARRÊT TOTAL
3. buildFaithfulMatrix a des règles hair complètes (3 intensités) mais elles sont **inatteignables**

**Root cause** : `FAITHFUL_ALLOWED_FOCUS` pour selfie est `[0, 5]` — seuls "Image complète" et "Maquillage" sont permis. Index 6 ("Coiffure") n'a jamais été ajouté. De plus, `isFocusValidForFaithful()` n'a pas de branche de validation pour les labels Coiffure (contrairement à Makeup qui a `MAKEUP_EQUIVALENTS`).

**Impact utilisateur** : Impossible de demander un travail capillaire en faithful mode, alors que le backend est prêt.

---

## 3. Background Focus — Pipeline Faithful {#3-background}

### Score: 8/10 🟡

### Ce qui FONCTIONNE :

| Couche | Status | Preuve |
|--------|--------|--------|
| UI: Background toujours disponible | ✅ | faithfulFocusRules.ts:57-59 — `BACKGROUND_EQUIVALENTS` check dynamique |
| faithfulEngine: Background-specific | ✅ | `subCategory` check pour background déclenche prompt spécialisé |
| contextualDerivatives: `generateFaithfulBackgroundFocusPrompt()` | ✅ | Prompt dédié par dérivé pour faithful + background |

### Ce qui POURRAIT ÊTRE AMÉLIORÉ :

| Couche | Status | Impact |
|--------|--------|--------|
| Technician specialization pour background | 🟡 PARTIEL | Les 4 techniciens ne différencient pas leur approche du background |
| Derivative-weighted background | 🟡 PARTIEL | Background focus n'utilise pas les weights des dérivés |

**Verdict** : Background fonctionne. Améliorations mineures possibles mais non prioritaires.

---

## 4. Derivative Weight Blending — Proportionnalité {#4-blending}

### Score: 5/10 🟠

### Ce qui FONCTIONNE :

| Couche | Per-weight? | Preuve | Verdict |
|--------|-------------|--------|---------|
| Frontend → Backend transmission | ✅ | derivativeWeights envoyé intact via SSE | CORRECT |
| Étage 2.5 Physics (buildFaithfulDerivativeContext) | ✅ | contextualDerivatives.ts:3358-3373 — `PROPORTIONAL BLEND: cyberpunk (20%)... + party (80%)...` | PROPORTIONNEL |
| Creative derivativeBlender | ✅ | derivativeBlender.ts:633-687 — 5 dimensions proportionnelles, HSL interpolation | PROPORTIONNEL |

### Ce qui NE FONCTIONNE PAS :

| Couche | Per-weight? | Preuve | Impact |
|--------|-------------|--------|--------|
| **Technician Mandate (v26.1)** | ❌ PRIMARY ONLY | faithfulEngine.ts:1245-1248 — `getDerivativeZonePriority(derivative)` — `derivative` = PRIMARY | Le mandat SOTA (étage 2.5 HEAD) utilise 100% le dérivé primaire, ignore le secondaire |
| **Fusion Bridge CCT** | ❌ PRIMARY ONLY | enhance-image:1651-1652 — `.reduce((a,b) => a.weight > b.weight ? a : b).derivative` | Le CCT et la mission Fusion Bridge = dérivé primaire uniquement |
| **Fusion Bridge goalTag** | ❌ PRIMARY ONLY | enhance-image:1655 — `getDerivativeZonePriority(der)` — `der` = primary derivative | Le goalTag per-technician est dérivé uniquement du primary |

### Diagnostic

**Exemple concret — 20% cyberpunk + 80% fête :**

```
Étage 2.5 Physics:   "cyberpunk (20%): 7500K...  + fête (80%): 4500K..."  ✅ PROPORTIONNEL
Étage 2.5 Mandate:   "Lock CCT 5200K neutral daylight. Split tone..."     ❌ 100% FÊTE (primary)
Fusion Bridge:        "Execute fête retouching: 4940K..."                  ❌ 100% FÊTE (primary)
```

L'utilisateur choisit 20%/80%, mais seule la couche physics (1 couche sur 3) respecte cette proportion. Les 2 autres couches (mandate + fusion bridge) font comme si c'était 0%/100%.

**Root cause V26.1** : L'injection du technicianDerivativeMandate (faithfulEngine.ts:1245) reçoit `derivative` (= primary, résolu en amont) au lieu de consulter `derivativeWeights` pour un blend.

**Root cause Fusion Bridge** : Le code (enhance-image:1651-1652) fait un `reduce` pour prendre le derivative avec le `weight > b.weight` — c'est un "winner takes all", pas un blend.

**Impact Creative** : Creative mode n'est PAS affecté — `blendDerivatives()` dans derivativeBlender.ts fait un vrai blend proportionnel sur 5 dimensions. Mais ce système n'est pas utilisé en faithful.

---

## 5. Cross-Check Inter-Modules {#5-cross-check}

| Connexion | État | Preuve |
|-----------|------|--------|
| faithfulFocusRules → UI (Coiffure) | ❌ **BLOQUÉ** | Index 6 absent de FAITHFUL_ALLOWED_FOCUS |
| faithfulFocusRules → UI (Maquillage) | ✅ CONNECTED | Index 5 présent |
| faithfulFocusRules → UI (Background) | ✅ CONNECTED | BACKGROUND_EQUIVALENTS dynamique |
| buildFaithfulMatrix → coherentPrompt (hair) | ✅ CONNECTED | goldenMasterPrompt.ts:686-708 |
| buildFaithfulMatrix → coherentPrompt (makeup) | ✅ CONNECTED | goldenMasterPrompt.ts:718-756 |
| coherentPrompt → faithfulEngine (makeup) | ❌ **DÉTRUIT** | CREATIVE_LEAK_REGEX strip les directives makeup |
| coherentPrompt → faithfulEngine (hair) | 🟡 PARTIEL | TRICHOLOGICAL_LOCK préserve coverage, pas styling |
| derivativeWeights → étage 2.5 physics | ✅ PROPORTIONNEL | buildFaithfulDerivativeContext proportional blend |
| derivativeWeights → étage 2.5 mandate | ❌ **PRIMARY ONLY** | getDerivativeZonePriority(derivative) — 1 seul |
| derivativeWeights → Fusion Bridge | ❌ **PRIMARY ONLY** | .reduce winner-takes-all |

---

## 6. Synthèse Globale — Scorecard {#6-scorecard}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| Makeup Focus (UI→Backend) | 5/10 | 🟠 | UI OK, Gemini OK, CREATIVE_LEAK_REGEX détruit la directive |
| Haircut Focus (UI→Backend) | 1/10 | 🔴 | UI bloqué (index 6 absent), backend prêt mais inaccessible |
| Background Focus | 8/10 | 🟡 | Fonctionnel, améliorations mineures possibles |
| Derivative Blending (étage 2.5) | 5/10 | 🟠 | Physics proportionnel, mandate + fusion = primary only |
| Derivative Blending (Creative) | 9/10 | ✅ | derivativeBlender.ts proportionnel sur 5 dimensions |
| **GLOBAL** | **4.7/10** | **🔴** | 2 focus cassés, blending 1/3 proportionnel |

**Score moyen pondéré** : 4.7/10 (pondération : makeup ×2, haircut ×2, blending ×3, background ×1)

---

## 7. Plan 30 TO 3 {#7-plan}

### PLAN A (RECOMMANDÉ) — Injection Chirurgicale Multi-Axes

**Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10**

**Principe** : 4 corrections chirurgicales, ZERO restructuration. Chaque axe est indépendant.

**Modifications** :

#### Axe 1 — Haircut Focus UI Unlock
- `faithfulFocusRules.ts:13` — Ajouter index 6 : `selfie: [0, 5, 6]`
- `faithfulFocusRules.ts:54-72` — Ajouter branche validation pour `HAIRSTYLE_EQUIVALENTS` (comme MAKEUP_EQUIVALENTS)
- **Effort** : ~10 min, 1 fichier, ~15 lignes

#### Axe 2 — CREATIVE_LEAK_REGEX Focus-Aware
- `enhance-image/index.ts:1166` — Conditionner le strip makeup uniquement quand `subCategory` n'est PAS makeup/maquillage
- **Pattern** : `if (!isMakeupFocus) { recipeCoherentPrompt = recipeCoherentPrompt.replace(CREATIVE_LEAK_REGEX, ''); }`
- **Effort** : ~15 min, 1 fichier, ~10 lignes

#### Axe 3 — Technician Mandate Multi-Derivative Weighted
- `faithfulEngine.ts:1244-1253` — Itérer sur `derivativeWeights`, construire un blend proportionnel des mandates
- **Pattern** : Pour 20% cyberpunk + 80% fête → `"[CYBERPUNK 20%]: Lock 7500K... [FÊTE 80%]: Lock 4500K..."`
- **Effort** : ~25 min, 1 fichier, ~30 lignes

#### Axe 4 — Fusion Bridge Weighted CCT + goalTag
- `enhance-image/index.ts:1650-1672` — Remplacer le "winner takes all" par un weighted average du CCT + concatenation des goalTags
- **Pattern** : CCT = `sum(weight_i * cct_i)` ; goalTag = concat des top 2 goals avec %
- **Effort** : ~20 min, 1 fichier, ~25 lignes

**Risques** :
- Axe 2 : Faux négatif possible si Gemini utilise d'autres formulations que "Add elegant visible makeup" → le regex pourrait ne pas couvrir 100% des cas. Mais la correction élimine le BLOCAGE actuel.
- Axe 3 : Prompt légèrement plus long (+1-2 lignes pour 2 dérivés) — impact négligeable
- Axe 4 : CCT weighted average pourrait donner des valeurs intermédiaires (ex: 5600K) qui ne correspondent à aucun dérivé — mais c'est physiquement correct (mélange de températures de couleur)

**Pourquoi recommandé** : 4 corrections indépendantes, chacune chirurgicale. Respecte Zero Deconstruction. Aucun moteur existant n'est touché — on connecte ce qui est déconnecté et on ouvre ce qui est fermé.

---

### PLAN B — Makeup/Hair Engine Layer dans faithfulEngine

**Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10**

**Principe** : Créer un étage dédié dans faithfulEngine pour makeup et hair, avec vocabulaire SOTA per-technician.

**Modifications** :
1. `faithfulEngine.ts` — Nouvel étage 2.7 "COSMETIC CONTEXT" entre DERIVATIVE_CONTEXT et ZONE_SYSTEM
2. `signatureBlend.ts` — Ajouter vocabulaire cosmétique per-technician (Sculptor=contour, Colorist=pigment, etc.)
3. `faithfulFocusRules.ts` — Unlock Coiffure (même que Plan A)
4. `enhance-image/index.ts` — Fix CREATIVE_LEAK_REGEX (même que Plan A)

**Risques** :
- Nouvel étage = modification structurelle du pipeline 8 étages → plus de surface de bug
- Vocabulaire cosmétique ≠ vocabulaire photographique — risque de conflit avec TRICHOLOGICAL_LOCK et BIOMETRIC_FORTRESS
- Surcharge du prompt (+5-10 lignes) si makeup + derivative + quantum en simultané

**Non recommandé** : Crée un nouveau moteur alors que les directives Gemini (coherentPrompt) suffiraient si le CREATIVE_LEAK_REGEX ne les détruisait pas. La complexité ajoutée n'est pas justifiée.

---

### PLAN C — Backport derivativeBlender.ts en Faithful

**Impact: 7/10 | Faisabilité: 4/10 | Effort/Valeur: 3/10**

**Principe** : Adapter `derivativeBlender.ts` (Creative mode) pour faithful mode : 5 dimensions proportionnelles, HSL interpolation.

**Modifications** :
1. `derivativeBlender.ts` — Ajouter mode faithful avec vocabulaire technique (actuellement Creative-only)
2. `faithfulEngine.ts` — Remplacer buildFaithfulDerivativeContext par blendDerivatives faithful
3. `enhance-image/index.ts` — Brancher le blender faithful au lieu du système actuel

**Risques** :
- Refonte massive (derivativeBlender est Creative-native, vocabulaire artistique vs technique)
- Conflit avec étage 2.5 existant (2 systèmes de blending en parallèle)
- Viole Zero Deconstruction (remplace un moteur existant)

**Non recommandé** : Effort disproportionné. Le blend proportionnel de l'étage 2.5 physics fonctionne déjà. Il suffit de brancher les autres couches (mandate + fusion bridge) de la même manière — pas de backport complet nécessaire.

---

## 8. Matrice de Priorisation Pareto {#8-pareto}

| Priorité | Item | Effort | Impact | Fichier |
|----------|------|--------|--------|---------|
| **P0** | Unlock Coiffure (index 6 + validation) | 10 min | 9/10 | faithfulFocusRules.ts |
| **P0** | Fix CREATIVE_LEAK_REGEX (focus-aware) | 15 min | 9/10 | enhance-image/index.ts:1166 |
| **P1** | Technician Mandate weighted blend | 25 min | 8/10 | faithfulEngine.ts:1244-1253 |
| **P1** | Fusion Bridge weighted CCT + goalTag | 20 min | 7/10 | enhance-image/index.ts:1650-1672 |
| P2 | Background technician specialization | 30 min | 3/10 | faithfulEngine.ts |

**Effort total Plan A** : ~70 min | **Impact total** : 33/40

---

**Auditeur** : Claude (Opus 4.6)
**Mode** : READ-ONLY
**Prochaine étape** : Validation du Plan A par l'utilisateur → Exécution séquentielle (P0 → P1)
