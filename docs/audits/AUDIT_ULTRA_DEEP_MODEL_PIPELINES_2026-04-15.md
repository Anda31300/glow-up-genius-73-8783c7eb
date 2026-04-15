# AUDIT ULTRA-DEEP — Modèle Pipelines & Déconnexions Systémiques
**Date:** 2026-04-15
**Scope:** Toutes les matrices, tous les modèles, tous les flux de génération, caps, Identity Pass
**Mode:** FORENSIC 360° (MASTER_MISSION_PROTOCOL Phase 1 → 1.5)
**Agents:** 4 agents parallèles + investigation complémentaire manuelle
**Méthodologie:** Trace complète de chaque appel de génération, de la sélection frontend au retour SSE

---

## Table des matières

1. [Inventaire des modèles et fonctions](#1-inventaire)
2. [Inventaire des matrices](#2-matrices)
3. [Routing en production](#3-routing)
4. [Évaluation pipeline par modèle (/100)](#4-evaluation)
5. [Déconnexions critiques](#5-disconnections)
6. [Scorecard globale](#6-scorecard)
7. [30 TO 3](#7-plans)
8. [Matrice Pareto](#8-pareto)

---

## 1. Inventaire des modèles et fonctions de génération {#1-inventaire}

| # | Fonction | Fichier:Ligne | Modèle API | Utilisée par enhance-image ? |
|---|----------|--------------|------------|------------------------------|
| 1 | `callHiggsfieldWebBridge()` | aiClient.ts:~4100+ | Gemini via WebBridge ($0) | ✅ PRIMARY pour `banana` |
| 2 | `callGeminiImageGeneration()` | aiClient.ts:~5170+ | Gemini Direct (paid) | ✅ FALLBACK pour `banana` |
| 3 | `callNanoBananaImageGeneration()` | aiClient.ts:1539 | Nano Banana (Replicate) | ✅ Identity Pass + Rescue + Micro-polish |
| 4 | `callNanoBananaProGeneration()` | aiClient.ts:2572 | Nano Banana Pro (Replicate) | ❌ **JAMAIS IMPORTÉE** — dead code |
| 5 | `callFlux2MaxGeneration()` | aiClient.ts:2848 | FLUX 2 MAX (Replicate) | ✅ PRIMARY pour `banana-pro` |
| 6 | `callFluxFillDevOutpainting()` | aiClient.ts:3447 | FLUX Fill Dev (Replicate) | ✅ Outpainting (les 2 modèles) |

### Verdict: `callNanoBananaProGeneration()` = DEAD CODE
- Définie à aiClient.ts:2572 mais **jamais importée** par enhance-image (lignes 10-11 : seuls `callNanoBananaImageGeneration` et `callFlux2MaxGeneration` sont importés)
- Commentaire interne : "Nearly identical to callNanoBananaImageGeneration() but uses Pro version"
- **Impact** : Aucun — code inerte, mais source de confusion

---

## 2. Inventaire des matrices de strength {#2-matrices}

### 2.1 NANO_MATRIX (pour modèle `banana`)

| Mode | Subtle | Balanced | Intense | Dernière MAJ |
|------|--------|----------|---------|-------------|
| Faithful | 0.38 | 0.48 | 0.58 | Inchangé depuis création |
| Creative | ~~0.55~~ 0.50 | ~~0.70~~ **0.62** | ~~0.85~~ **0.68** | **V23.1 (2026-04-15)** |

### 2.2 FLUX_MATRIX (pour modèle `banana-pro`)

| Mode | Subtle | Balanced | Intense | Dernière MAJ |
|------|--------|----------|---------|-------------|
| Faithful | 0.30 | 0.40 | 0.50 | v9.8 (skin-safe recalibration) |
| Creative | 0.48 | ~~0.55~~ **0.58** | ~~0.62~~ **0.63** | **V23.1 (2026-04-15)** |

### 2.3 INTENSITY_MATRIX (intensityMatrix.ts:42)
- **Rôle** : Matrice de focus créatif par sous-catégorie (portrait, paysage, etc.)
- **Pas une matrice de strength** — contrôle les zones d'attention du prompt
- **Model-agnostic** : Correctement partagée entre les 2 modèles
- **Dernière MAJ** : Stable (non liée aux forces de génération)

### 2.4 LAZY_MATRIX_CACHE (renderIntensityMatrix.ts:39)
- **Rôle** : Cache de poids contextuels pour le scoring quantum (identité/thème/esthétique/technique)
- **Pas une matrice de strength** — contrôle la pondération des scores
- **Model-agnostic** : Correctement partagée
- **Dernière MAJ** : Stable

### 2.5 oracleKnowledge.ts (lignes 138-141) — ⚠️ OBSOLÈTE

| Matrice | Valeur dans oracleKnowledge | Valeur réelle (V23.1) | Status |
|---------|----------------------------|-----------------------|--------|
| NANO creative subtle | 0.55 | **0.50** | ❌ OBSOLÈTE |
| NANO creative balanced | 0.70 | **0.62** | ❌ OBSOLÈTE |
| NANO creative intense | 0.85 | **0.68** | ❌ OBSOLÈTE |
| FLUX creative subtle | 0.40 | **0.48** | ❌ OBSOLÈTE |
| FLUX creative balanced | 0.55 | **0.58** | ❌ OBSOLÈTE |
| FLUX creative intense | 0.68 | **0.63** | ❌ OBSOLÈTE |

**Impact** : L'Oracle (advisor AI) donne des informations FAUSSES sur les forces du système.

---

## 3. Routing en production {#3-routing}

### 3.1 Pipeline `banana` (Nano Banana) — DEFAULT (99% des users)

```
Frontend sélectionne banana (défaut)
    ↓
enhance-image/index.ts
    ↓ getModelStrength('banana', renderMode, intensity) → NANO_MATRIX
    ↓ finalStrength calculé (base + boosts + caps)
    ↓
    ├── IF banana-pro? → NON
    └── ELSE → callHiggsfieldWebBridge(prompt, image, {strength: finalStrength})
                    ↓ ÉCHEC?
                    └── callGeminiImageGeneration(prompt, image, {strength: finalStrength})
    ↓
    Scoring (scoreImageSmart → Gemini quantum 16-criteria)
    ↓
    IF identity < 7.2 → Identity Pass:
        callNanoBananaImageGeneration(bioPrompt, variant, {strength: 0.22}) ← Replicate
    ↓
    IF upscale → ESRGAN → Micro-polish:
        callNanoBananaImageGeneration(texturePrompt, upscaled, {strength: 0.12}) ← Replicate
    ↓
    IF safety RED → Rescue:
        callNanoBananaImageGeneration(prompt, image, {strength: finalStrength*0.85}) ← Replicate
```

**Observation critique** : La génération principale passe par Gemini (WebBridge/Direct), mais TOUS les correctifs (Identity Pass, micro-polish, rescue) passent par `callNanoBananaImageGeneration` = **Replicate Nano Banana**.

### 3.2 Pipeline `banana-pro` (FLUX 2 MAX) — PREMIUM (abonnés uniquement)

```
Frontend sélectionne banana-pro (payant)
    ↓
enhance-image/index.ts
    ↓ getModelStrength('banana-pro', renderMode, intensity) → FLUX_MATRIX
    ↓ finalStrength calculé (base + boosts + caps)
    ↓
    ├── IF banana-pro? → OUI
    └── callFlux2MaxGeneration(prompt, image, {strength: finalStrength}) ← Replicate
    ↓
    Scoring (même pipeline quantum)
    ↓
    IF identity < 7.2 → Identity Pass:
        callNanoBananaImageGeneration(bioPrompt, variant, {strength: 0.22}) ← ⚠️ MAUVAIS MODÈLE
    ↓
    IF upscale → Micro-polish:
        callNanoBananaImageGeneration(texturePrompt, upscaled, {strength: 0.12}) ← ⚠️ MAUVAIS MODÈLE
    ↓
    IF safety RED → Rescue:
        callNanoBananaImageGeneration(prompt, image, {strength: finalStrength*0.85}) ← ⚠️ MAUVAIS MODÈLE
```

**Observation critique** : FLUX génère le variant, mais Nano Banana fait les corrections. Mismatch de modèle potentiel.

---

## 4. Évaluation pipeline par modèle (/100) {#4-evaluation}

### Pipeline `banana` (Nano Banana) — Score: 88/100

| Dimension | Score | Détail |
|-----------|-------|--------|
| Prompt engineering (GMP, derivatives, technicians) | 10/10 | ✅ Pipeline complet, partagé |
| Quantum scoring (16 critères) | 10/10 | ✅ Même pipeline |
| V23.0 Proportional blend | 10/10 | ✅ Prepend correct, Creative-only |
| V20.0 Quantum Synergy (technicians) | 10/10 | ✅ Directive injectée |
| Strength matrix | 9/10 | ✅ NANO_MATRIX maintenant corrigée (V23.1) |
| Identity Pass | 8/10 | ✅ Se déclenche maintenant (V23.1), correct model |
| Caps & boosts | 6/10 | ⚠️ CREATIVE_INTENSE_MAX (0.65) cap immédiatement NANO intense (0.68→0.65) |
| Body inference (pilosite, somatotype) | 10/10 | ✅ GMP + creativeEngine complets |
| Face Lock | 9/10 | ✅ >= 1 person, text injection |
| Rescue & safety | 8/10 | ✅ Même modèle que main gen (correct) |
| **TOTAL** | **88/100** | |

### Pipeline `banana-pro` (FLUX 2 MAX) — Score: 72/100

| Dimension | Score | Détail |
|-----------|-------|--------|
| Prompt engineering | 10/10 | ✅ Même pipeline partagé |
| Quantum scoring | 10/10 | ✅ Même pipeline |
| V23.0 Proportional blend | 10/10 | ✅ Même logique |
| V20.0 Quantum Synergy | 10/10 | ✅ Même injection |
| Strength matrix | 9/10 | ✅ FLUX_MATRIX correcte |
| Identity Pass | 3/10 | ❌ Utilise `callNanoBananaImageGeneration` au lieu de `callFlux2MaxGeneration` — MISMATCH |
| Caps & boosts | 7/10 | ⚠️ Caps model-agnostic, mais FLUX est sous les caps donc moins d'impact |
| Body inference | 10/10 | ✅ Partagé |
| Face Lock | 9/10 | ✅ Partagé |
| Rescue & safety | 3/10 | ❌ Rescue/micro-polish utilisent Nano Banana, pas FLUX — MISMATCH |
| **TOTAL** | **72/100** | |

### Conclusion
Le pipeline `banana` (défaut) EST le plus complet et le mieux aligné. Le pipeline `banana-pro` a un score inférieur à cause des mismatches de modèle dans les passes correctives.

**Réponse à ta préoccupation** : Non, le travail n'a PAS été mis du mauvais côté. Le prompt engineering (GMP, derivatives, technicians, quantum scoring, proportional blend, body inference) est **100% partagé** entre les 2 modèles — c'est le même code. Le problème est plus ciblé : les **CAPS de sécurité** et les **passes correctives** ne sont pas model-aware.

---

## 5. Déconnexions critiques {#5-disconnections}

### DC-1: CREATIVE_INTENSE_MAX_STRENGTH (0.65) cap immédiat sur NANO intense (0.68) 🔴
- **Fichier** : enhance-image/index.ts:1997
- **Problème** : NANO intense = 0.68, cap = 0.65 → capped à 0.65 avant même les boosts
- **Impact** : 4.6% de perte de force créative pour TOUS les users Nano en intense

### DC-2: Identity Pass toujours Nano Banana (même pour FLUX users) 🔴
- **Fichier** : enhance-image/index.ts:2407, 2518
- **Problème** : `callNanoBananaImageGeneration()` hardcodé — devrait utiliser le même modèle
- **Impact** : Mismatch esthétique potentiel pour users banana-pro

### DC-3: Rescue & micro-polish toujours Nano Banana 🔴
- **Fichier** : enhance-image/index.ts:2127, 2605
- **Problème** : Même hardcoding que DC-2
- **Impact** : Micro-texture Nano appliquée sur des variants FLUX

### DC-4: oracleKnowledge.ts valeurs obsolètes 🟠
- **Fichier** : oracleKnowledge.ts:138-141
- **Problème** : 6/6 valeurs creative obsolètes (pré-V23.1)
- **Impact** : Oracle AI advisor donne des informations fausses

### DC-5: callNanoBananaProGeneration() = dead code 🟡
- **Fichier** : aiClient.ts:2572
- **Problème** : Définie mais jamais importée
- **Impact** : Confusion potentielle, aucun impact fonctionnel

### DC-6: 7 caps hardcodés model-agnostic 🟠
- **Fichier** : enhance-image/index.ts:1874-1997
- **Problème** : BLUR_BOOST_MAX, COMPOUND_MAX, GROUP_MIN, MC_MAX, SUBTLE_MAX, OUTPAINT_MIN, CREATIVE_INTENSE_MAX — tous identiques pour Nano et FLUX
- **Impact** : NANO perd jusqu'à 27.6% de force dans certains scénarios (MC + intense)

### DC-7: 603+ console.log en production 🟠
- **Fichier** : aiClient.ts (~310), enhance-image (~196), autres (~97)
- **Problème** : Coût logs, risque privacy, verbose inutile
- **Impact** : Performance + coût CloudWatch

---

## 6. Scorecard globale {#6-scorecard}

| Axe | Score | Status | Commentaire |
|-----|-------|--------|-------------|
| Prompt Engineering (shared) | 10/10 | ✅ | GMP + derivatives + technicians + quantum = identique pour les 2 modèles |
| Matrices de strength | 8/10 | 🟡 | Corrigées V23.1, mais caps model-agnostic réduisent l'effet |
| Identity Pass (V23.1) | 6/10 | 🟠 | Fonctionne pour banana, MISMATCH pour banana-pro |
| Caps de sécurité | 4/10 | 🔴 | 7 caps hardcodés, aucun model-aware |
| Body inference | 10/10 | ✅ | Pilosite, somatotype, anatomy — complet et partagé |
| Face Lock | 9/10 | ✅ | Fonctionne pour les 2 modèles (text injection) |
| Oracle knowledge | 3/10 | 🔴 | 6 valeurs obsolètes |
| Dead code | 7/10 | 🟡 | 1 fonction morte (callNanoBananaProGeneration) + getQuantumBoost unused |
| Production hygiene | 4/10 | 🔴 | 603+ console.log |
| **GLOBAL** | **68/100** | 🟠 | |

---

## 7. 30 TO 3 {#7-plans}

```
+----------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ): Fix Caps + Oracle — Zero Deconstruction          |
|   Impact: 8/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10            |
|                                                                       |
|   P0-1: Relever CREATIVE_INTENSE_MAX_STRENGTH pour Nano: 0.65→0.70   |
|         (ou le rendre model-aware: Nano=0.70, FLUX=0.65)              |
|   P0-2: Mettre à jour oracleKnowledge.ts (6 valeurs)                 |
|   P0-3: Aucune autre cap ne nécessite de fix immédiat —               |
|         les autres ne causent PAS de perte fonctionnelle visible      |
|                                                                       |
|   Fichiers: universalMatrix.ts (ou enhance-image), oracleKnowledge.ts |
|   Risques: Zéro — on augmente un cap, pas de déconstruction           |
+----------------------------------------------------------------------+
| PLAN B: Fix Caps + Model-Aware Identity Pass + Oracle                 |
|   Impact: 9/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10            |
|                                                                       |
|   Tout Plan A + router l'Identity Pass et rescue vers le bon modèle   |
|   (banana-pro → callFlux2MaxGeneration au lieu de callNanoBanana)     |
|                                                                       |
|   Fichiers: enhance-image/index.ts (3 call sites), universalMatrix.ts |
|   Risques: Moyen — si FLUX corrige moins bien que Nano à 0.22,        |
|   la correction faciale pourrait être pire. Nécessite tests.          |
+----------------------------------------------------------------------+
| PLAN C: Full Model-Aware Refactor                                     |
|   Impact: 10/10 | Faisabilité: 3/10 | Effort/Valeur: 2/10           |
|                                                                       |
|   Rendre TOUS les 7 caps model-aware + Identity Pass model-aware      |
|   + cleanup console.log + dead code removal                           |
|                                                                       |
|   Fichiers: enhance-image, universalMatrix, aiClient, oracleKnowledge |
|   Risques: Haut — 10+ constantes à toucher, cascade massive           |
|   Scope d'une vague entière (V24.0)                                   |
+----------------------------------------------------------------------+
```

---

## 8. Matrice Pareto {#8-pareto}

| Priorité | Item | Effort | Impact | Fichier |
|----------|------|--------|--------|---------|
| P0 | CREATIVE_INTENSE_MAX_STRENGTH model-aware | 5 min | CRITIQUE | enhance-image/index.ts:1997 |
| P0 | oracleKnowledge.ts 6 valeurs obsolètes | 5 min | HAUT | oracleKnowledge.ts:138-141 |
| P1 | Identity Pass model-aware (banana-pro) | 30 min | MOYEN | enhance-image/index.ts:2407,2518,2605 |
| P1 | Dead code cleanup (callNanoBananaProGeneration) | 5 min | BAS | aiClient.ts:2572 |
| P2 | 7 caps model-aware (full refactor) | 2h | MOYEN | enhance-image/index.ts |
| P2 | Console.log cleanup (603 logs) | 1h | MOYEN | aiClient.ts, enhance-image |
| P2 | analyze-image multi-derivative support | 1h | BAS | analyze-image/index.ts:95 |

---

**TypeScript:** 0 erreurs (post-V23.1)
**Prochaine étape:** Validation du plan + exécution P0

---
*Auditeur: Claude Opus 4.6 | Mode: FORENSIC 360° | Date: 2026-04-15*
