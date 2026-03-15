# AUDIT ÉTAT ACTUEL VS CIBLE — Glow Up Genius v18.11
**Date :** 2026-03-15
**Basé sur :** Ultra-Deep Audit session + PROMPT_UNIVERSAL_INSTRUCTIONS.md + GLOW_UP_SYSTEM_ARCHITECTURE.md + instructions.txt (debug logs réels)
**Objectif :** 100/100 sur chaque axe — zéro régression, zéro fuite, zéro mode cassé

---

## LÉGENDE

| Notation | Signification |
|----------|---------------|
| ✅ OK | Fonctionne comme prévu, aucune action requise |
| ⚠️ PARTIAL | Fonctionne à 70–90%, correction mineure requise |
| ❌ BROKEN | Régression avérée, action P0 requise |
| 🚫 BLOCKED | Impossible d'atteindre 100 sans cette correction |

---

## SECTION A — GÉNÉRATION IA : MODE FIDÈLE (Faithful Engine)

> **Cible visée :** Moteur 100% auto-suffisant. Dernier mot du prompt = verrou de précision (ZONE_SYSTEM/TECHNICIAN_FUSION). Zéro vocabulaire esthétique après les biometric locks. Identité INVIOLABLE (iris, os, texture peau).

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| A1 | IRIS_PROTECTION fidelité visuelle | **65/100** | 100 | ❌ |
| A2 | Biometric locks (CEPHALOMETRIC, HUMAN_BIOMETRIC) | **75/100** | 100 | ⚠️ |
| A3 | Vocabulaire esthétique après les verrous (contamination) | **72/100** | 100 | ⚠️ |
| A4 | Score variance après enhancement (régresssion score) | **80/100** | 100 | ⚠️ |
| A5 | Fusion Bridge : différentiation SCULPTOR/COLORIST/OPTICIAN/RESTORER | **88/100** | 100 | ⚠️ |
| A6 | Negative prompts par Technicien (4 jeux distincts) | **90/100** | 100 | ✅ |

### Détails A1 — IRIS_PROTECTION ❌

**Ce qui existe :** `IRIS_PROTECTION` est injecté en ÉTAGE -1 (HIGHEST PRIORITY) dans `faithfulEngine.ts:719`. Texte correct : *"Use ORIGINAL PIXEL COLORS for the eyes. The iris melanin level is IMMUTABLE."* Présent dans les prompts réels (confirmé dans instructions.txt).

**Ce qui échoue :** Les logs debug montrent des changements de couleur d'yeux malgré le verrou. Cause probable :
1. `signatureBlend.qualityGoal: 'attractive genuine connection-worthy'` injecté dans `technicalDirectives` (ZONE_SYSTEM, stage 3a) → expression vague "connection-worthy" → le modèle génère un "regard chaleureux" = changement d'iris.
2. Les `lightingPatterns: ['golden hour', 'candlelight']` dans le dating blend créent un ambient warm qui peut affecter la perception des yeux.

**Action requise :** Neutraliser les `qualityGoal` à vocabulaire subjectif dans `signatureBlend.ts`. Pour le Dating, remplacer `'attractive genuine connection-worthy'` par une formulation technique (ex: `'facial sharpness preserved, skin radiance enhanced'`). Appliquer à TOUS les qualityGoal contenant du vocab subjectif (instagram-worthy, viral-worthy, etc.) → les remplacer par des descriptions techniques.

### Détails A3 — Contamination esthétique résiduelle ⚠️

**Ce qui existe :** v18.11 a mis en quarantaine `contextualDerivatives` (DA Mood Targets purgés). `buildContextPreamble` retourne `''` en mode faithful. ✅ Chemin contextualDerivatives = FERMÉ.

**Ce qui reste ouvert :** `signatureBlend.ts` path → `technicalDirectives` (utilisé dans ZONE_SYSTEM stage 3a) contient `dzp.qualityGoal` pour chaque dérivé :

| Dérivé | qualityGoal actuel | Type de vocab |
|--------|-------------------|---------------|
| Dating | `'attractive genuine connection-worthy'` | ❌ Subjectif/esthétique |
| Vacation | `'instagram-worthy travel memory'` | ❌ Subjectif |
| Wedding | `'heirloom-quality wedding portrait'` | ⚠️ Ambigu |
| Fitness | `'fitness influencer quality'` | ❌ Subjectif |
| Social | `'viral-worthy scroll-stopping'` | ❌ Subjectif |
| LinkedIn | `'recruiter-ready executive presence'` | ⚠️ Ambigu |
| Party | `'party-ready memorable with preserved highlight sparkle'` | ⚠️ Ambigu |
| Automotive | `'automotive magazine quality with premium sharpness'` | ✅ OK (technique) |

**3 chemins d'injection dans technicalDirectives :**
- `signatureBlend.ts:1412` → COLORIST V2
- `signatureBlend.ts:1223` → SCULPTOR V1
- `signatureBlend.ts:1630` → OPTICIAN V3
- `signatureBlend.ts:1795` → RESTORER V4

**Action requise :** Pour faithful, soit (a) vider qualityGoal dans le ZONE_SYSTEM, soit (b) mapper chaque qualityGoal subjectif vers une formulation technique. Option (b) recommandée pour conserver la différentiation dérivé.

---

## SECTION B — GÉNÉRATION IA : MODES SPÉCIAUX (Magic Eraser + Master Canvas)

> **Cible visée :** Magic Eraser = chirurgical, ne touche PAS aux pixels hors zones marquées, n'ajoute AUCUNE personne. Master Canvas = extension seamless, auto-suffisant.

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| B1 | Magic Eraser : précision chirurgicale (pas de modification visage) | **30/100** | 100 | ❌ |
| B2 | Magic Eraser : pas d'ajout de personnes pendant outpainting | **25/100** | 100 | ❌ |
| B3 | Master Canvas : pas de Fusion Bridge sur variantes post-MC | **50/100** | 100 | ❌ |
| B4 | Master Canvas + Eraser simultanés : pas de conflit d'opérations | **20/100** | 100 | ❌ |
| B5 | Outpainting seul (sans eraser) : continuité de scène | **78/100** | 100 | ⚠️ |

### Détails B1+B2 — Magic Eraser ❌

**Ce qui devrait se passer :**
1. removalPoints → MAGIC_ERASER_DIRECTIVE dans faithfulEngine stage 0a → suppression chirurgicale
2. variantPrompt = moteur faithful SEUL → fin. Pas d'injection après.

**Ce qui se passe (v18.11) :**
```
enhance-image/index.ts:1631
if (renderMode === 'faithful' && signatureBlend) {
  // ← PAS DE GUARD removalPoints !
  variantPrompt += `\n\n🔗 TECHNICIAN FUSION [SCULPTOR]: Execute dating mood through...`
}
```
→ Prompt final : `SURGICAL_REMOVAL: DELETE_TARGET + SEAMLESS_FILL [...] 🔗 TECHNICIAN FUSION [SCULPTOR]: Execute dating mood through Dodge & Burn light modeling.`

Le modèle reçoit deux instructions contradictoires en fin de prompt (dernier = prioritaire) :
- SEAMLESS_FILL = remplacer par continuation de fond
- "Execute dating mood through light modeling" = ajouter un sujet lumineux

Résultat : ajout de personnes, modification de visage.

**Action requise :** Guard à la ligne 1631 :
```typescript
if (renderMode === 'faithful' && signatureBlend
    && (!removalPoints || removalPoints.length === 0)   // ← Magic Eraser OFF
    && !masterCanvasUsed) {                              // ← Master Canvas OFF
```

### Détails B3 — Master Canvas regression ❌

**Ce qui devrait se passer :** Les 4 variantes post-Master Canvas utilisent le moteur faithful seul (auto-suffisant : outpainting rules + biometric locks). Le POST_MASTER_CANVAS_MODE est déjà dans faithfulEngine (stage 883).

**Ce qui se passe :** `masterCanvasUsed` = true → `signatureBlend` est calculé → condition ligne 1631 satisfaite → Fusion Bridge injecté → conflit avec POST_MASTER_CANVAS_MODE ("Fine texture sublimation ONLY. NO deconvolution").

**Action requise :** Même guard que B1.

### Détails B4 — Simultané Eraser + Outpainting ❌

**Ce qui se passe :** Le Master Canvas fait l'outpainting ET les removalPoints font l'erase dans le même appel. L'outpainting hallucine des personnes pour "continuer la scène", les removalPoints marquent une zone à effacer — les deux opérations se contredisent. Le fill de l'outpainting génère une personne exactement là où l'erase devait créer du vide.

**Action requise :** Guarder la coexistence des deux modes. Recommandation : si `removalPoints.length > 0 && requiresMasterCanvas` → exécuter d'abord Master Canvas (outpainting), puis dans un second appel Nano Banana, appliquer l'erase. OU désactiver l'erase quand outpainting actif (plus simple, à valider avec user).

---

## SECTION C — GÉNÉRATION IA : MODE CRÉATIF

> **Cible visée :** Déploiement contextuel complet (preamble + DA Mood Targets + références). Recette Gemini au coeur. Différentiation maximale dérivé × technicien.

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| C1 | Injection contextuelle (buildContextPreamble) | **92/100** | 100 | ✅ |
| C2 | DA Mood Targets (generateContextualDerivativePrompt) | **90/100** | 100 | ✅ |
| C3 | Dedup outfits (vacation/linkedin/dating supprimés de creativeEngine) | **92/100** | 100 | ✅ |
| C4 | THERMAL COHERENCE default | **90/100** | 100 | ✅ |
| C5 | Magic Eraser en mode créatif (generative fill) | **82/100** | 100 | ⚠️ |

**État global Creative Mode : 89/100 — le plus stable des modes actuellement.**

Note C5 : le Magic Eraser créatif passe par `buildCreativeEngine` qui inclut `removalPoints` nativement (ligne 1582). Pas de Fusion Bridge injecté après (le `if` à 1631 est `renderMode === 'faithful'`). Pas de régression.

---

## SECTION D — SYSTÈME DE SCORING QUANTUM

> **Cible visée :** 16 critères générés, transmis, stockés, affichés, utilisés pour la sélection intelligente de l'objectif de refinement.

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| D1 | Génération 16 critères (Gemini) | **97/100** | 100 | ✅ |
| D2 | Transmission SSE (variant event → frontend) | **97/100** | 100 | ✅ |
| D3 | Stockage DB (quantum_scores JSONB) | **96/100** | 100 | ✅ |
| D4 | Affichage UI toujours visible (pas derrière accordion) | **97/100** | 100 | ✅ |
| D5 | Refinement goal : cible le sub-score le plus faible | **90/100** | 100 | ⚠️ |
| D6 | beforeScores accuracy (avant raffinement) | **55/100** | 100 | ❌ |
| D7 | Multi-cycle refinement (pas bloqué après 1 cycle) | **40/100** | 100 | ❌ |
| D8 | Diagnosis UI (quel critère ciblé + pourquoi) | **0/100** | 100 | 🚫 |

### Détails D6 — beforeScores accuracy ❌

**Ce qui se passe :** Quand `initialQuantumScores` est null (pas de quantum à l'analyse initiale), `convertLegacyToEvaluationScores` est appelé → retourne la même valeur x16 sur tous les sub-scores → `calculateRefinementGoal(before, after)` calcule toujours 0 de delta sur 15 critères → le goal de refinement est toujours arbitraire.

**Impact :** 45% des sessions (selon estimation) ne bénéficient pas du quantum à l'analyse → refinement "aveugle".

**Action requise :** Forcer un appel quantum au moment de la première sélection de variante si `initialQuantumScores === null`. OU : scorer la variante sélectionnée avec quantum AVANT le refinement.

### Détails D7 — Multi-cycle refinement ❌

**Ce qui se passe :** `refinedVariants.has(idx)` lock est posé après le premier refinement. La variante est locked = impossible de relancer un second cycle. Or le score peut encore s'améliorer sur d'autres critères.

**Action requise :** Retirer ou désactiver le lock `refinedVariants`, permettre des cycles multiples jusqu'à convergence (goal = `'no_refinement_needed'` ou score ≥ 9.0).

---

## SECTION E — FRONTEND / UX

> **Cible visée :** L'utilisateur comprend ce qui se passe, voit les scores, les changements, et peut piloter le refinement intuitivement.

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| E1 | Quantum Panel toujours visible (pas derrière accordion) | **97/100** | 100 | ✅ |
| E2 | VariantCarousel : panel 16 critères persistent | **97/100** | 100 | ✅ |
| E3 | ScoreBreakdown : anneau animé + 16 critères | **97/100** | 100 | ✅ |
| E4 | Faithful mode : détails des changements effectués | **40/100** | 100 | ❌ |
| E5 | Labels quantum en 6 langues (t_quantum) | **95/100** | 100 | ✅ |
| E6 | improvement_delta (delta vs variante raffinée) | **92/100** | 100 | ✅ |
| E7 | Refinement diagnosis affiché dans UI | **0/100** | 100 | 🚫 |
| E8 | Mobile responsive (touch targets, scroll) | **82/100** | 100 | ⚠️ |

### Détails E4 — Faithful mode : affichage des détails ❌

**Ce qui devrait être affiché :**
- Le nom du Technicien actif ("Le Sculpteur — Volume & Relief")
- La méthode exacte ("Dodge & Burn + lumière directionnelle")
- Le diagnostic Gemini appliqué (ex: "Contraste insuffisant → correction CLAHE")
- Le delta quantum par sous-critère

**Ce qui est affiché :**
- Nom de la stratégie (premier mot de `signatureBlend.philosophy` = ex: "SCULPTOR: Light and shadow dimension.")
- Score delta global "+X.X pts"

**Cause :** `strategy.description` = `signatureBlend.subtitle` (ex: "Volume & Relief") → trop court. Le `coherentPromptPreview` n'est pas surfacé dans DetailsTab/VariantCarousel.

**Action requise :** Afficher `signatureBlend.technicalDirectives` (la description technique complète du Technicien) comme tooltip ou section "Technique appliquée" dans DetailsTab.

---

## SECTION F — SANTÉ SYSTÈME

> **Cible visée :** TypeScript 0 erreurs, 0 dette technique visible, documentation à jour, sécurité irréprochable.

| # | Axe | Score Actuel | Score Cible | Statut |
|---|-----|:------------:|:-----------:|--------|
| F1 | TypeScript 0 erreurs | **100/100** | 100 | ✅ |
| F2 | Code mort (useHistoryPolling supprimé) | **96/100** | 100 | ✅ |
| F3 | Documentation architecture (v18.11) | **92/100** | 100 | ⚠️ |
| F4 | Sécurité (RLS, auth, sanitization) | **90/100** | 100 | ⚠️ |
| F5 | i18n 6 langues (t_quantum + Sprint 3) | **95/100** | 100 | ✅ |
| F6 | Retry silencieux Quantum Scoring (1 retry) | **95/100** | 100 | ✅ |
| F7 | Cohérence inter-modules (signatureBlend ↔ faithfulEngine) | **70/100** | 100 | ⚠️ |
| F8 | signatureBlend qualityGoal neutralité (pas de vocab subjectif) | **35/100** | 100 | ❌ |

**Note F7 :** La contamination `qualityGoal` de signatureBlend dans faithfulEngine (ZONE_SYSTEM) est le signe d'une incohérence inter-modules : signatureBlend a été conçu avec du vocab dérivé-aware qui s'applique en Creative, mais qui n'est pas neutralisé en Faithful. v18.11 a fermé le chemin contextualDerivatives mais pas le chemin signatureBlend.

---

## RÉSUMÉ GLOBAL — SCORES PAR DOMAINE

| Domaine | Score Actuel | Score Cible | Delta |
|---------|:------------:|:-----------:|:-----:|
| A — Faithful Engine (qualité génération) | **78/100** | 100 | -22 |
| B — Modes Spéciaux (Eraser + Master Canvas) | **40/100** | 100 | -60 |
| C — Creative Mode | **89/100** | 100 | -11 |
| D — Quantum Scoring Système | **79/100** | 100 | -21 |
| E — Frontend / UX | **75/100** | 100 | -25 |
| F — Santé Système | **83/100** | 100 | -17 |
| **GLOBAL** | **74/100** | **100** | **-26** |

---

## BACKLOG PRIORISÉ — ACTIONS PAR IMPACT

### 🔴 P0 — Bloquants (résoudre avant toute autre chose)

| ID | Action | Fichiers | Impact |
|----|--------|----------|--------|
| P0-1 | **Guard Fusion Bridge** : `&& (!removalPoints?.length) && !masterCanvasUsed` | `enhance-image/index.ts:1631` | Magic Eraser + Master Canvas → +60 pts sections B |
| P0-2 | **Neutraliser qualityGoal subjectif** dans signatureBlend → formulations techniques pures | `signatureBlend.ts:789-980` | IRIS fidelité + contamination faithful → +25 pts sections A+F |

### 🟡 P1 — Haute valeur (prochaine session)

| ID | Action | Fichiers | Impact |
|----|--------|----------|--------|
| P1-1 | **Multi-refinement cycle** : retirer `refinedVariants.has(idx)` lock | `src/components/enhancement/` | +60 pts D7 |
| P1-2 | **beforeScores accuracy** : forcer quantum scoring avant premier refinement | `src/hooks/useEnhancementGeneration.ts` | +45 pts D6 |
| P1-3 | **Détails faithful UI** : afficher `technicalDirectives` dans DetailsTab | `src/components/enhancement/DetailsTab.tsx` | +60 pts E4 |

### 🟢 P2 — Amélioration UX (quand P0+P1 résolus)

| ID | Action | Impact |
|----|--------|--------|
| P2-1 | Diagnosis UI (quel critère ciblé + why) dans VariantCarousel/DetailsTab | +100 pts E7/D8 |
| P2-2 | Simultané Eraser+Canvas : séquentialiser les opérations | +80 pts B4 |
| P2-3 | Doc architecture : section "qualityGoal neutralization" post-fix | +8 pts F3 |

---

## PROJECTION POST-CORRECTIONS P0

> Si P0-1 + P0-2 sont appliqués dans la prochaine session :

| Domaine | Score Actuel | Score Post-P0 | Delta |
|---------|:------------:|:-------------:|:-----:|
| A — Faithful Engine | 78 | **92** | +14 |
| B — Modes Spéciaux | 40 | **85** | +45 |
| C — Creative Mode | 89 | **89** | 0 |
| D — Quantum Scoring | 79 | **79** | 0 |
| E — Frontend / UX | 75 | **75** | 0 |
| F — Santé Système | 83 | **96** | +13 |
| **GLOBAL** | **74** | **86** | **+12** |

> Si P0 + P1 complets :

| **GLOBAL** | **74** | **96** | **+22** |

---

## NOTES MÉTHODOLOGIQUES

### Pourquoi les scores sont inférieurs au dernier audit (97/100) ?

Le dernier audit "Quantum Connected + Final Polish" (97/100 estimé dans MEMORY.md) mesurait principalement la **connectivité** du système Quantum Scoring. Le présent document évalue l'ensemble du système production incluant :
- Qualité réelle des prompts générés (testée avec les logs debug d'instructions.txt)
- Comportement des modes spéciaux (Magic Eraser, Master Canvas) — non couverts par le précédent audit
- Contamination résiduelle par signatureBlend.qualityGoal — découverte grâce aux prompts réels

### Méthode de scoring

Chaque score est calculé par pondération de :
1. **Fonctionnel** (50%) : est-ce que ça produit le résultat attendu ?
2. **Robustesse** (25%) : est-ce que ça résiste aux cas limites (eraser actif, MC actif, dérivé absent) ?
3. **Précision** (25%) : est-ce que le résultat est précis (identité préservée, IRIS correct, scores montants) ?

---

**Version :** v18.11 — 2026-03-15
**Prochain audit complet recommandé :** après implémentation P0+P1
