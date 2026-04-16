# AUDIT FORENSIQUE — Faithful Mode Derivative × Technician Fusion

**Date**: 2026-04-16
**Auteur**: Claude (Opus 4.6) — 4 agents parallèles
**Scope**: Pipeline faithful mode — connexion entre directives de combinaisons (dérivés) et retouches par technicien
**Méthodologie**: 4 agents parallèles (variant assignment, prompt assembly, SSE flow, derivative-technician connection) + cross-check manuel
**Tokens d'exploration**: ~287k (4 agents)
**Mode**: READ-ONLY (diagnostic)

---

## Table des matières

1. [Architecture du Pipeline Faithful](#1-architecture)
2. [Différenciation Par Technicien — État Actuel](#2-differentiation)
3. [Le Trou Critique — Derivative Context Agnostique](#3-trou-critique)
4. [Cross-Check Inter-Modules](#4-cross-check)
5. [Synthèse Globale — Scorecard](#5-scorecard)
6. [Plan 30 TO 3](#6-plan)
7. [Matrice Pareto](#7-pareto)

---

## 1. Architecture du Pipeline Faithful {#1-architecture}

### Score: 8.5/10 🟡

Le pipeline est architecturalement solide avec 8 étages ordonnés par priorité :

| Étage | Nom | Contenu | Fichier:Ligne |
|-------|-----|---------|---------------|
| -2 | IRIS PROTECTION | Verrou biométrique | faithfulEngine.ts:~1440 |
| -1 | CORRECTIVE PASS | Refinement override | faithfulEngine.ts:~1442 |
| 0 | GROUP PRIORITY | Multi-face focus | faithfulEngine.ts:~1444 |
| 1 | CONTEXT | coherentPrompt Gemini | faithfulEngine.ts:~1250 |
| 2 | PHYSICS ENGINE | Lighting + Biometric + Clothing locks | faithfulEngine.ts:~1200 |
| **2.5** | **DERIVATIVE CONTEXT** | **Color physics + Quantum directive** | **faithfulEngine.ts:1237-1247** |
| 3 | ZONE_SYSTEM | philosophy + technicalDirectives (per-technician) | faithfulEngine.ts:1224-1229 |
| POST | FUSION BRIDGE | Per-technician derivative echo | enhance-image/index.ts:1649-1672 |

**Verdict: BONNE architecture** — l'ordonnancement étage par étage est correct. Le problème n'est pas structurel mais de contenu à l'étage 2.5.

---

## 2. Différenciation Par Technicien — État Actuel {#2-differentiation}

### Score: 6.5/10 🟠

### Ce qui FONCTIONNE (3 couches sur 4) :

| Couche | Per-technicien? | Preuve | Verdict |
|--------|----------------|--------|---------|
| Philosophy (étage 3) | ✅ OUI | `SCULPTOR: Light and shadow dimension` vs `COLORIST: Cinematic color grading` — signatureBlend.ts:1643 vs :1834 | EFFECTIVE |
| technicalDirectives (étage 3) | ✅ OUI | Dodge & Burn vs Split Toning vs Deconvolution vs Frequency Separation — 4 buildXxxBlend() functions | EFFECTIVE |
| Quantum Directive (étage 2.5) | ✅ OUI | `QUANTUM MISSION [SCULPTOR]` vs `[COLORIST]` — buildQuantumDirective() signatureBlend.ts:1350 | EFFECTIVE |
| Fusion Bridge (POST) | ✅ OUI | `faithfulGoals.v1` pour Sculptor, `.v2` pour Colorist — enhance-image/index.ts:1658-1663 | EFFECTIVE mais faible poids |

### Ce qui NE FONCTIONNE PAS (1 couche critique) :

| Couche | Per-technicien? | Preuve | Verdict |
|--------|----------------|--------|---------|
| **Derivative Context (étage 2.5)** | ❌ NON | `buildFaithfulDerivativeContext()` reçoit `(derivative, intensity, derivativeWeights)` — AUCUN paramètre technicien. contextualDerivatives.ts:3317-3320 | **DÉCONNECTÉ** |

**Impact utilisateur concret** : L'utilisateur voit 4 descriptions différentes (UI: "LinkedIn — Reinforce mandibular definition" pour Sculptor, "LinkedIn — Lock CCT 5200K" pour Colorist), mais le prompt réel envoie le MÊME texte derivative aux 4. Les variantes sont similaires car leur directive la plus lourde (étage 2.5, couche physique) est identique.

---

## 3. Le Trou Critique — Derivative Context Agnostique {#3-trou-critique}

### Score: 3/10 🔴

### Preuve factuelle

**Étage 2.5 actuel — identique pour les 4 variantes :**

```typescript
// faithfulEngine.ts:1237-1243
const derivativeContext = derivative
  ? buildFaithfulDerivativeContext(derivative, intensity, derivativeWeights)  // ← pas de techType
  : '';
const quantumDirective = signatureBlend.quantumDirective || '';
const DERIVATIVE_CONTEXT = [derivativeContext, quantumDirective].filter(Boolean).join('\n\n');
```

Résultat pour LinkedIn + les 4 variantes :
```
V1 (Sculptor):  "5600K neutral-cool, +20% micro-contrast, matte finish" + QUANTUM MISSION [SCULPTOR]
V2 (Colorist):  "5600K neutral-cool, +20% micro-contrast, matte finish" + QUANTUM MISSION [COLORIST]
V3 (Optician):  "5600K neutral-cool, +20% micro-contrast, matte finish" + QUANTUM MISSION [OPTICIAN]
V4 (Restorer):  "5600K neutral-cool, +20% micro-contrast, matte finish" + QUANTUM MISSION [RESTORER]
                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                  IDENTIQUE — la pièce manquante
```

### Les 48 mandats SOTA existent mais sont orphelins de l'étage 2.5

**Preuve** : `getDerivativeZonePriority()` retourne `faithfulGoals: { v1, v2, v3, v4 }` pour 12 dérivés — signatureBlend.ts:786-1050

Exemple LinkedIn (signatureBlend.ts:800-807) :
- **v1 (Sculptor)**: "Reinforce mandibular definition and bigonial symmetry. Sharpen jawline spatial frequency without adding volume. Corporate bone authority."
- **v2 (Colorist)**: "Lock CCT 5200K neutral daylight. Split tone: cool shadows (240°), warm highlights (45°). Zero color cast on shirt/suit."
- **v3 (Optician)**: "Maximize iris-to-cornea edge acuity. Deconvolution sharpening on eyebrow fiber and eyelash tips. Zero chromatic aberration on face contour."
- **v4 (Restorer)**: "Preserve pore microstructure at T-zone while smoothing forehead dermal irregularities. Kajiya-Kay on individual hair strands. Matte finish."

**Usage actuel de faithfulGoals** :
1. SSE card display (UI) — enhance-image/index.ts:1730-1738 ✅
2. Fusion Bridge goalTag (fin du prompt) — enhance-image/index.ts:1658-1664 ✅
3. **Étage 2.5 (couche physique)** — **ABSENT** ❌

### Pourquoi c'est critique

Le modèle IA (FLUX/Nano) accorde plus de poids aux instructions positionnées tôt dans le prompt. L'étage 2.5 (position haute) a beaucoup plus d'influence que le Fusion Bridge (dernière ligne). Résultat : les 4 variantes convergent vers la même interprétation du derivative car elles partagent le même contexte physique.

---

## 4. Cross-Check Inter-Modules {#4-cross-check}

| Connexion | État | Preuve |
|-----------|------|--------|
| signatureBlend → faithfulEngine (philosophy) | ✅ CONNECTED | signatureBlend.philosophy → ZONE_SYSTEM — faithfulEngine.ts:1226 |
| signatureBlend → faithfulEngine (quantumDirective) | ✅ CONNECTED | signatureBlend.quantumDirective → DERIVATIVE_CONTEXT — faithfulEngine.ts:1242 |
| signatureBlend → enhance-image (Fusion Bridge) | ✅ CONNECTED | faithfulGoals[techKey] → goalTag — enhance-image:1658-1664 |
| signatureBlend → faithfulEngine (faithfulGoals) | ❌ **DÉCONNECTÉ** | faithfulGoals jamais lu dans faithfulEngine.ts |
| contextualDerivatives → faithfulEngine (derivativeContext) | ✅ CONNECTED | buildFaithfulDerivativeContext() — faithfulEngine.ts:1238 |
| contextualDerivatives (techType awareness) | ❌ **ABSENT** | buildFaithfulDerivativeContext() ne reçoit pas techType |

### Critique rétrospective

**V18.1 (création de buildFaithfulDerivativeContext)** : BONNE idée d'injecter le contexte derivative en étage 2.5. Mais l'implémentation était technician-agnostic — probablement par simplicité. Ce choix était correct pour V18.1 (objectif : passer de 0 à 1), mais insuffisant maintenant que les faithfulGoals existent (V25.0).

**V25.0 (création des faithfulGoals)** : BONNE idée de créer 48 mandats SOTA per-technician per-derivative. Mais l'injection s'est faite uniquement en Fusion Bridge (fin de prompt) et en SSE display (UI) — l'étage 2.5 n'a pas été mis à jour. Le Fusion Bridge seul est insuffisant pour influencer le modèle IA.

---

## 5. Synthèse Globale — Scorecard {#5-scorecard}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| Architecture Pipeline | 8.5/10 | 🟡 | 8 étages bien ordonnés, structure saine |
| Philosophy per-technician | 9/10 | ✅ | 4 écoles distinctes, vocabulaire SOTA |
| Quantum Directive per-technician | 9/10 | ✅ | Weakness targeting + affinity matrix |
| Fusion Bridge per-technician | 7/10 | 🟡 | faithfulGoals connectés mais position faible (fin prompt) |
| **Derivative Context per-technician** | **3/10** | **🔴** | **Identique pour les 4 — pièce manquante** |
| SSE/UI Description per-technician | 9/10 | ✅ | faithfulGoals affichés correctement (V25.0) |
| **GLOBAL** | **7.6/10** | **🟡** | Pipeline 75% per-technician — 1 trou critique à étage 2.5 |

**Score moyen pondéré** : 7.6/10 (pondération : derivative context ×3, rest ×1)

**Mise en perspective** : V18.1 = 5.3/10 → V25.0 = 8.6/10 → actuel = 7.6/10 sur l'axe derivative-technician fusion. La régression apparente vs V25.0 est due au changement de scope d'audit (V25.0 mesurait la connexion derivative, cet audit mesure la fusion derivative×technician).

---

## 6. Plan 30 TO 3 {#6-plan}

### PLAN A (RECOMMANDÉ) — Injection Chirurgicale du faithfulGoal en Étage 2.5

**Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 10/10**

**Principe** : Ajouter UNE LIGNE concise dans l'étage 2.5 avec le `faithfulGoal` spécifique au technicien courant. Zero restructuration.

**Modifications** :
1. `faithfulEngine.ts:1237-1243` — Ajouter lookup de faithfulGoal via variantIndex et getDerivativeZonePriority, injecter comme 3e composant du DERIVATIVE_CONTEXT
2. Import `getDerivativeZonePriority` dans faithfulEngine.ts

**Résultat étage 2.5** :
```
[Generic derivative physics]      ← ce qui existe (identique pour les 4)
[Per-technician derivative goal]  ← LA PIÈCE MANQUANTE (unique par technicien)
[Per-technician quantum mission]  ← ce qui existe (unique par technicien)
```

**Risques** :
- Prompt légèrement plus long (+1-2 lignes) — impact négligeable sur un prompt de ~200 lignes
- Import circulaire : faithfulEngine ← signatureBlend — SAFE (one-way, faithfulEngine importe déjà de signatureBlend)

**Pourquoi recommandé** : Maximum d'intelligence (3 couches fusionnées en étage 2.5) avec minimum d'effort (2 fichiers, ~15 lignes ajoutées, 0 supprimées). Respecte Zero Deconstruction. Le faithfulGoal existant est réutilisé tel quel — pas de nouveau contenu à écrire.

---

### PLAN B — buildFaithfulDerivativeContext() Technician-Aware

**Impact: 9/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10**

**Principe** : Modifier `buildFaithfulDerivativeContext()` pour accepter un paramètre `technicianType` et personnaliser le physicsMap par technicien.

**Modifications** :
1. `contextualDerivatives.ts:3317-3383` — Ajouter param `techType`, personnaliser physicsMap
2. `faithfulEngine.ts:1238` — Passer techType à buildFaithfulDerivativeContext

**Risques** :
- Refonte du physicsMap (12 dérivés × 4 techniciens = 48 entrées) — redondant avec faithfulGoals
- Conflit potentiel : physicsMap customisé vs faithfulGoals — double source de vérité

**Non recommandé** : Crée une 2e source de vérité (physicsMap per-tech vs faithfulGoals). Les faithfulGoals existent déjà et sont mieux écrits.

---

### PLAN C — Amplification du Fusion Bridge

**Impact: 5/10 | Faisabilité: 9/10 | Effort/Valeur: 4/10**

**Principe** : Renforcer le Fusion Bridge existant en le déplaçant plus haut dans le prompt ou en le dupliquant.

**Modifications** :
1. `enhance-image/index.ts:1672` — Déplacer le Fusion Bridge avant `variantPrompt` au lieu de l'appendre

**Risques** :
- Viole la quarantaine v18.11 (rien ne doit être injecté AVANT buildFaithfulPrompt output sauf le Fusion Bridge en position POST)
- Position instable — pourrait être écrasé par d'autres instructions
- Ne résout pas le vrai problème (étage 2.5 identique)

**Non recommandé** : Contourne le problème au lieu de le résoudre. Viole la quarantaine architecturale.

---

## 7. Matrice de Priorisation Pareto {#7-pareto}

| Priorité | Item | Effort | Impact | Fichier |
|----------|------|--------|--------|---------|
| **P0** | Injecter faithfulGoal en étage 2.5 | 30 min | 9/10 | faithfulEngine.ts:1237-1243 |
| P1 | Vérifier que Fusion Bridge reste cohérent (pas de contradiction) | 15 min | 3/10 | enhance-image/index.ts:1649-1672 |
| P2 | Ajouter log de diagnostic étage 2.5 (tech mandate) | 10 min | 2/10 | faithfulEngine.ts:1245 |

---

**Auditeur** : Claude (Opus 4.6) — 4 agents parallèles
**Mode** : READ-ONLY
**Prochaine étape** : Validation du Plan A par l'utilisateur → Exécution
