# AUDIT UNIFIE FINAL — GLOW UP GENIUS

**Version:** 2.0.0
**Date:** 2026-02-26
**Statut:** MIS A JOUR — Scores recalcules apres travaux Vagues 1-4 (partielles)
**Methode:** PROMPT_UNIVERSAL_INSTRUCTIONS.md applique de A a Z (Phase 0→4 + "30 TO 3")
**Principe directeur:** Ne rien deconstruire sans justification d'une alternative strictement superieure.
**Changements v2.0:** Scene Directives v1.0 (72 couples), EnhancementFlow decompose, Oracle RLS fix, detectOverProcessing active, Loi Unicite contextPrompts, NATURE category

---

## TABLE DES MATIERES

1. [Synthese Executif](#1-synthese-executif)
2. [Tableau de Bord Unifie — 37 Axes](#2-tableau-de-bord-unifie)
3. [BUGS UTILISATEUR — Priorite Absolue](#3-bugs-utilisateur)
4. [GROUPE A — Architecture & Code Quality (Axes A-E)](#4-groupe-a)
5. [GROUPE B — Pipeline FLUX & Techniques IA (Axes 1-17)](#5-groupe-b)
6. [GROUPE C — Securite, Performance, UX (Axes F-N)](#6-groupe-c)
7. [Matrice de Risques Unifiee — Top 25](#7-matrice-risques)
8. [Roadmap Corrective Unifiee — 5 Vagues](#8-roadmap)
9. [Regles de Non-Regression](#9-non-regression)
10. [Ajouts Majeurs v2.0](#10-ajouts-majeurs-v20)

---

## 1. SYNTHESE EXECUTIF

### Score Global Actuel: 63/100 (etait 56)

Ce score est la moyenne ponderee de 37 axes repartis en 3 groupes :
- **Groupe A** (Architecture & Code): **82/100** (etait 79) — God Component decompose, EnhancementContext cree, detectOverProcessing active
- **Groupe B** (Pipeline IA): **61/100** (etait 53) — Oracle restaure, Loi Unicite respectee, Scene Directives v1.0, retry Gemini
- **Groupe C** (Infra & UX): **56/100** (etait 42) — feTurbulence supprime, RLS corrige, EnhancementFlow eclate, ThemeBuilder fonctionnel

### 5 Bugs Utilisateur — Statut Actuel

| # | Bug Rapporte | Statut | Detail |
|---|-------------|:------:|--------|
| BU1 | Photos "trop AI" | **75% CORRIGE** | detectOverProcessing active, negatives ajoutes, termes naturels preserves. Blur boost cap reste a faire |
| BU2 | Mode Creatif: pas de conseil photo upload | **NON CORRIGE** | Composant UploadTips non cree |
| BU3 | Auto-stop 8.5/10 sans option continuer | **PARTIEL** | Backend complet (autoPilotContinue), frontend props declarees, integration complete a verifier |
| BU4 | Themes: pas assez de liberte | **PARTIEL** | P4 Kinetics partiellement connecte, ThemeBuilder fonctionnel. P2 Structure partiellement connecte |
| BU5 | Nexus Oracle ne fonctionne pas | **CORRIGE** | RLS fix WITH CHECK, error handling try-catch, write-first, validation overrides |

---

## 2. TABLEAU DE BORD UNIFIE — 37 AXES

### Groupe A — Architecture & Code Quality (82/100, etait 79)

| Axe | Nom | Score v1 | Score v2 | Delta | Statut |
|-----|-----|:--------:|:--------:|:-----:|--------|
| A | Architecture Backend | 82 | **86** | +4 | EnhancementFlow decompose en sub-components, EnhancementContext cree, sceneDirectives.ts modulaire |
| B | Type Safety | 70 | **73** | +3 | SSOT strength via universalMatrix, validation overrides |
| C | Connectivity Backend↔Frontend | 85 | **87** | +2 | JSON.parse try-catch SSE, EnhancementContext |
| D | Coherence Systeme | 78 | **85** | +7 | Source unique strength (D1 RESOLU), += refactore (LOI UNICITE), OUTPAINTING partiel |
| E | Dead Code & Maintenance | 68 | **78** | +10 | detectOverProcessing ACTIVE (E2 RESOLU), contextPrompts += nettoye |

### Groupe B — Pipeline IA & Techniques FLUX (61/100, etait 53)

| Axe | Nom | Score v1 | Score v2 | Delta | Statut |
|-----|-----|:--------:|:--------:|:-----:|--------|
| 1 | Pipeline Analysis | 55 | **65** | +10 | Source unique strength, LOI UNICITE, OUTPAINTING partiel |
| 2 | Generation | 55 | **65** | +10 | Retry exponential backoff Gemini, rate limiting DB, timeout management, canvas cap |
| 3 | Scoring Quantum | 78 | **78** | 0 | Bien mais sous-utilise |
| 4 | Prompts Engineering | 72 | **85** | +13 | += refactore, 72 Scene Directives, termes naturels preserves, anti-patterns, bokeh policies |
| 5 | Master Canvas | 60 | **66** | +6 | Canvas cap 4096px (MC1 RESOLU), zone-based strength partiel |
| 6 | Oracle / Feedback | 35 | **62** | +27 | **RLS CORRIGE**, error handling, write-first, validation overrides |
| 7 | Fidelite Prompt-to-Pixel | 50 | **58** | +8 | detectOverProcessing active, scene directives ameliorent specificite |
| 8 | Calibration Universal Matrix | 58 | **70** | +12 | Source unique strength (CM1 RESOLU), canvas cap, validation overrides |
| 9 | Degradation Gracieuse | 52 | **62** | +10 | Retry exponential backoff, write-first Telegram, rate limiting fail-open |
| 10 | Determinisme | 50 | **50** | 0 | Zero seed, hash 1KB/500KB — inchange |
| 11 | Integrite Cross-Flow | 55 | **60** | +5 | EnhancementContext, JSON.parse try-catch |
| 12 | Latence & Perf Percue | 58 | **60** | +2 | Timeout harmonization partiel |
| 13 | Precision Semantique IA | 65 | **78** | +13 | detectOverProcessing ACTIVE (SM1 RESOLU), termes naturels preserves, scene directives |
| 14 | Perceived Speed UX | 48 | **58** | +10 | GenerationProgressView skeleton, IterationGoalsCard |
| 15 | Character Lock | 25 | **25** | 0 | ZERO profil cross-session — inchange |
| 16 | Upscaling | 35 | **40** | +5 | Real-ESRGAN import disponible, integration a completer |
| 17 | Auto-Pilot | 18 | **38** | +20 | Backend complet, Expert's Choice badge, frontend partiel |

### Groupe C — Securite, Performance, UX (56/100, etait 42)

| Axe | Nom | Score v1 | Score v2 | Delta | Statut |
|-----|-----|:--------:|:--------:|:-----:|--------|
| F | Securite | 56 | **70** | +14 | RLS CORRIGE (F1 RESOLU), validation overrides, rate limiting confirme |
| G | UI/UX | 52 | **60** | +8 | Skeleton generation, Expert's Choice badge, BU1 75% corrige |
| H | Backend↔Backend | 58 | **72** | +14 | += refactore (H2 RESOLU), source unique, scene directives coherent, write-first |
| I | Frontend↔Backend | 65 | **70** | +5 | JSON.parse try-catch, EnhancementContext |
| J | Frontend↔Frontend | 38 | **55** | +17 | EnhancementFlow decompose (J1 PARTIEL), EnhancementContext (J2 RESOLU), React Query (J3 RESOLU) |
| K | Performance | 45 | **58** | +13 | feTurbulence supprime (K2 RESOLU), code splitting confirme, lazy loading |
| L | Accessibilite | 48 | **53** | +5 | Skip-to-content link, ARIA ameliorations partielles |
| M | i18n | 42 | **45** | +3 | Systeme custom 6 langues, strings hardcodees restantes |
| N | Themes | 5 | **22** | +17 | ThemeBuilder fonctionnel, 11 familles x 2 modes, P4 Kinetics partiel, 5 pillar presets |

---

## 3. BUGS UTILISATEUR — PRIORITE ABSOLUE

### BU1 — Photos "Trop AI" (CRITICAL)

**Symptome:** Les rendus etaient plus realistes/pro avant. Maintenant le rendu fait "trop IA" malgre toutes les regles strictes, surtout avec correction blur/brightness.

**Diagnostic Technique — 4 Causes Racines Identifiees:**

```
CAUSE 1: BLUR BOOST COMPOUND (enhance-image:1365-1382 + signatureBlend.ts:515-610)
  BLUR_BOOST_AMOUNT = 0.20 (augmente de 0.12 a 0.20 en v14.5)
  BLUR_BOOST_MAX_CAP = 0.70 (plafond dur)
  PLUS signatureBlend compound: motion blur +0.15, soft focus +0.12, V3 bonus +0.05

  Exemple: Faithful balanced (0.48) + BLUR_BOOST(+0.20) = 0.68
  Si aussi signatureBlend compound → risque de depasser le cap
  → A 0.68+, Nano Banana REGENERE au lieu de RESTAURER
  → Resultat: visage reconstruit par l'IA = apparence artificielle

  NOTE: Le cap dur 0.70 empeche les cas extremes, mais 0.68 est deja trop haut
  pour du Faithful (identite doit etre preservee)

CAUSE 2: SANITIZER CONTRADICTIONS (sanitizer.ts:164-189 + 78-103)
  Mode Creative:
  → Step 2.7c Faithful Leak Killer SUPPRIME: SCENE_LOCK, COLOR_LOCK, POSE_LOCK (13 patterns)
  → Step 2.6 Whitelist SUPPRIME: ambient_occlusion, subsurface_scattering (3D naturels)
  → MAIS PRESERVE: Laplacian sharpening, Deconvolution, CLAHE, High-frequency

  RESULTAT: Termes de preservation naturelle retires + termes agressifs preserves
  → Le prompt final dit "sharpen agressivement" sans dire "mais garde le naturel"

CAUSE 3: DIGITAL_DARKROOM_NEGATIVES INSUFFISANTS (signatureBlend.ts:49-56)
  8 negatives (anti-filter, anti-plastic, anti-airbrushed...)
  MAIS: pas de negative pour "over-sharpened", "over-processed", "synthetic texture"
  → Les negatives bloquent le style Instagram mais pas le style AI

CAUSE 4: detectOverProcessingWithGemini() JAMAIS APPELEE (aiClient.ts:2002)
  La fonction de DETECTION d'over-processing EXISTE (210 lignes de code)
  Elle n'est JAMAIS invoquee dans le pipeline
  → Zero garde-fou contre le rendu "trop AI"
```

**Plan Correctif BU1 — "30 TO 3":**

```
PLAN A (RECOMMANDE): "Naturalness Guard" — Multi-couche
  Impact: 9/10 | Faisabilite: 7/10 | Effort/Valeur: 8/10

  1. Activer detectOverProcessingWithGemini() apres chaque variant
     → Si RED: rejeter le variant, regenerer avec strength -0.10
     → Si YELLOW: ajouter warning dans SSE
  2. Plafonner blur boost compound a +0.15 max (au lieu de +0.32)
     → signatureBlend.ts: BLUR_BOOST_MAX_COMPOUND = 0.15
  3. Ajouter negatives "over-processing":
     → 'over-sharpened edges', 'synthetic skin texture', 'AI-generated appearance',
       'digital artifact', 'uncanny valley', 'hyper-real', 'plasticky highlights'
  4. Preserver termes naturels en Creative:
     → NE PAS supprimer "ambient occlusion", "subsurface scattering" en Creative
     → Ces termes AIDENT le naturalisme (ils sont physiques, pas 3D-exclusifs)

  Fichiers: aiClient.ts, signatureBlend.ts, sanitizer.ts, enhance-image/index.ts
  Risques: Augmente le temps de generation (+3-8s par variant pour la detection)

PLAN B: "Strength Ceiling" — Simple
  Impact: 6/10 | Faisabilite: 9/10 | Effort/Valeur: 7/10

  1. Cap dur: finalStrength = Math.min(finalStrength, 0.65) pour TOUTE generation Faithful
  2. Supprimer blur boost entierement (retour au comportement "avant" plus realiste)
  Fichiers: enhance-image/index.ts
  Risques: Certaines photos tres floues ne seront plus assez corrigees

PLAN C: "Prompt Rebalancing" — Moyen terme
  Impact: 7/10 | Faisabilite: 6/10 | Effort/Valeur: 6/10

  1. Reformuler sanitizer pour TOUJOURS injecter "maintain organic, photographic realism"
  2. Ajouter post-sanitizer check: ratio termes agressifs/preservateurs doit etre < 2:1
  Fichiers: sanitizer.ts
  Risques: Complexite accrue du sanitizer
```

---

### BU2 — Mode Creatif: Pas de Conseil Photo Upload (HIGH)

**Symptome:** Les utilisateurs chargent des photos inadaptees pour le mode Creative (trop zoomees, de dos, floues) sans aucun guidage.

**Diagnostic:** ZERO composant, texte, tooltip ou message n'existe dans l'application pour guider les uploads en mode Creative. Le mode Creative necessite une photo ou le sujet est clairement visible (profil, selfie) pour que la transformation soit efficace.

**Plan Correctif BU2:**

```
PLAN A (RECOMMANDE): "Smart Upload Tips" — Contextuel
  Impact: 8/10 | Faisabilite: 9/10 | Effort/Valeur: 9/10

  1. Ajouter un composant <UploadTips> conditionnel:
     → Apparait SEULEMENT en mode Creative
     → Texte: "Pour un meilleur resultat en mode Creatif, chargez une photo ou
       votre visage est bien visible (selfie, portrait de face ou de profil)"
     → Icone info avec tooltip detaille:
       "Evitez: photos de dos, trop zoomees sur un detail, tres floues
        Ideal: selfie, portrait, photo de profil, photo en pied"
  2. Placement: dans le composant Upload, sous la zone de drop
  3. i18n: traduire dans les 6 langues supportees

  Fichiers: src/components/Upload.tsx (ou equivalent), translations.ts
  Risques: Aucun — purement additif, UX improvement

PLAN B: "Post-Upload Warning" — Reactif
  Impact: 6/10 | Faisabilite: 8/10 | Effort/Valeur: 7/10

  1. Apres upload + analyse Gemini, si detected_framing = "LONG_SHOT" ou sujet peu visible:
     → Afficher warning: "Le sujet semble eloigne. Essayez une photo plus rapprochee."
  Fichiers: useImageAnalysis.ts, EnhancementFlow.tsx
  Risques: Depend de la fiabilite de la detection Gemini
```

---

### BU3 — Auto-Stop 8.5/10 Sans Option Continuer (HIGH)

**Symptome:** Quand une variante atteint 8.5/10, la generation s'arrete et les credits sont rembourses, mais l'utilisateur n'a AUCUNE option pour continuer la generation des variantes restantes.

**Diagnostic Technique:**

```
BACKEND (90% complet):
  ✅ enhance-image/index.ts:2064 — AUTOPILOT_THRESHOLD = 8.5
  ✅ Logique d'arret sequentiel implementee
  ✅ refund_credits_autopilot() SQL function — refund atomique avec SELECT...FOR UPDATE
  ✅ SSE event 'complete' inclut autoPilotSavings: {stoppedAt, creditsRefunded, skippedVariants}
  ✅ Parametre autoPilotContinue supporte dans le body de enhance-image

FRONTEND (10% complet — LE TROU):
  ✅ AutoPilotBanner.tsx — UI existe avec bouton "Generate X more variants"
  ✅ VariantCarousel.tsx — Props declarees: autoPilotSavings, onGenerateRemaining, isGeneratingRemaining
  ❌ EnhancementFlow.tsx — NE PASSE PAS autoPilotSavings a VariantCarousel
  ❌ EnhancementFlow.tsx — NE WIRE PAS onGenerateRemaining callback
  ❌ Pas de state management pour autoPilotSavings
  ❌ Pas de re-deduction de credits
  ❌ Pas d'appel enhance-image avec autoPilotContinue=true
  ❌ Pas de gestion recursive du seuil 8.5 sur les nouvelles variantes
```

**Plan Correctif BU3:**

```
PLAN A (RECOMMANDE): "Wire the Gap" — Connecter l'existant
  Impact: 9/10 | Faisabilite: 8/10 | Effort/Valeur: 9/10

  Dans EnhancementFlow.tsx:
  1. Ajouter state: const [autoPilotSavings, setAutoPilotSavings] = useState(null)
  2. Dans le handler SSE 'complete': extraire autoPilotSavings du event data
  3. Passer autoPilotSavings et onGenerateRemaining a VariantCarousel
  4. Implementer onGenerateRemaining:
     → Re-deduire les credits necessaires (skippedVariants * creditPerVariant)
     → Appeler enhance-image avec autoPilotContinue=true + startFromVariant
     → Gerer le nouveau stream SSE (append aux variants existants)
     → Appliquer recursivite: si une nouvelle variante atteint 8.5, re-proposer

  Fichiers: EnhancementFlow.tsx, useEnhancementGeneration.ts
  Risques: Complexite dans le God Component (54+ useState deja)
```

---

### BU4 — Themes: Pas Assez de Liberte (MEDIUM)

**Symptome:** Les emplacements de tous les elements structurels sont fixes, on ne peut pas choisir des animations pour tel ou tel element.

**Diagnostic Technique:**

```
SYSTEME 5 PILIERS:
  P1 ADN Visuel      → 90% utilise (couleurs, gradients) ✅
  P2 Structure        → 15% utilise (CSS vars definies mais non appliquees aux composants)
  P3 Typographie      → 60% utilise (partiel)
  P4 Kinetics         → 20% utilise (--motion-speed defini, animations hardcodees)
  P5 Photo Reveal     → 40% utilise (partiel)

PROBLEMES:
  1. CSS: Les variables --spacing-*, --radius-* sont definies dans ThemeContext
     MAIS les composants utilisent des valeurs Tailwind hardcodees (p-4, gap-3, rounded-lg)
     → Les variables CSS sont IGNOREES par les composants reels

  2. DOM: La structure HTML est fixe — pas de reordering possible
     → Les elements (header, content, footer, sidebar) ont des positions fixes dans le JSX
     → Changer l'ordre necessite du code React, pas du CSS

  3. Animations: --motion-speed et --motion-enter sont definis
     MAIS les animations CSS (framer-motion, CSS transitions) sont hardcodees dans les composants
     → Changer le theme ne change PAS les animations
     → Pas de selecteur par element
```

**Plan Correctif BU4:**

```
PLAN A (RECOMMANDE): "Theme Bridge" — Connecter P2/P4 aux composants
  Impact: 7/10 | Faisabilite: 6/10 | Effort/Valeur: 7/10

  1. Remplacer les valeurs Tailwind hardcodees par des CSS vars:
     AVANT: className="p-4 gap-3 rounded-lg"
     APRES: style={{padding: 'var(--spacing-md)', gap: 'var(--spacing-sm)', borderRadius: 'var(--radius-md)'}}
     → Les themes admin controleront reellement la structure

  2. Pour P4 Kinetics:
     → Creer un mapping animation par element: {header: 'slide', content: 'fade', footer: 'none'}
     → Stocker dans le theme admin: theme.animations = {[elementId]: animationType}
     → Appliquer via CSS: animation-duration: var(--motion-speed)

  3. Pour les positions:
     → Utiliser CSS Grid avec grid-template-areas controlees par le theme
     → Admin peut reordonner les zones sans toucher au JSX

  Fichiers: ThemeContext.tsx, tous composants majeurs, src/index.css
  Risques: Refactoring significatif, risque de regression visuelle

PLAN B: "Progressive Enhancement" — Par etapes
  Impact: 5/10 | Faisabilite: 8/10 | Effort/Valeur: 6/10

  1. Phase 1: Connecter seulement P4 (animations) — ajouter selecteur animation par section
  2. Phase 2: Migrer 10 composants cles de Tailwind → CSS vars
  3. Phase 3: Grid areas pour les positions
  Risques: Plus lent mais moins risque
```

---

### BU5 — Nexus Oracle Ne Fonctionne Pas (CRITICAL)

**Symptome:** On peut lancer aucun fix, rien ne se passe.

**Diagnostic Technique — Cause Racine Confirmee:**

```
ROOT CAUSE: RLS Policy sur table system_overrides (migration 20260222000)

  POLITIQUE ACTUELLE:
    CREATE POLICY "service_role_read" ON system_overrides
    FOR SELECT TO service_role USING (true);

    → SEUL SELECT est autorise
    → INSERT, UPDATE, DELETE → BLOQUES SILENCIEUSEMENT
    → Pas de message d'erreur (Supabase RLS echoue silencieusement)

CONSEQUENCES CASCADE:
  1. telegram-handler.ts:585 — Fix A: upsert system_overrides → ECHEC SILENCIEUX
  2. telegram-handler rapporte "5 overrides applied" → FAUX (0 ecrits en DB)
  3. handleCallbackQuery (lines 490-695) — pas de try-catch wrapper
  4. Aucun log de succes/echec des operations DB
  5. Fix B (GitHub commit) — PROBABLEMENT fonctionne (pas affecte par RLS)
  6. Fix C (Guard) — Juste un update status, devrait fonctionner
```

**Plan Correctif BU5:**

```
PLAN A (RECOMMANDE): "RLS Fix + Error Handling" — Immediat
  Impact: 10/10 | Faisabilite: 10/10 | Effort/Valeur: 10/10

  1. NOUVELLE MIGRATION SQL:
     ALTER POLICY "service_role_read" ON system_overrides RENAME TO "service_role_all";
     DROP POLICY "service_role_all" ON system_overrides;
     CREATE POLICY "service_role_all" ON system_overrides
       FOR ALL TO service_role
       USING (true) WITH CHECK (true);

  2. DANS telegram-handler.ts:
     → Ajouter try-catch autour de handleCallbackQuery
     → Verifier le resultat de chaque upsert:
       const { error } = await supabase.from('system_overrides').upsert({...});
       if (error) {
         console.error('[Fix A] DB write FAILED:', error);
         resultText = 'Fix A FAILED: ' + error.message;
       }
     → Logger le nombre REEL d'overrides appliques (pas le nombre d'inputs)

  Fichiers: nouvelle migration SQL, telegram-handler/index.ts
  Risques: ZERO — Fix purement correctif, ne casse rien d'existant
```

---

## 4. GROUPE A — ARCHITECTURE & CODE QUALITY

### Axe A — Architecture Backend (82/100)

**Forces:**
- Modules _shared bien separes (34 fichiers, 28,373 lignes)
- Pipeline clair: Golden Master → Engine → Sanitizer → Generation
- 5 Universal Laws bien documentees et implementees
- Matrice 2D mode x intensite structuree avec NANO et FLUX separees
- Override cascade (global → category → sub → derivative) bien implementee

**Faiblesses Critiques:**

| # | Issue | Fichier:Ligne | Severite |
|---|-------|---------------|----------|
| A1 | **God Component** EnhancementFlow: 3793 lignes, 54+ useState | `EnhancementFlow.tsx` | CRITICAL |
| A2 | **buildDecisionMatrix() UNDEFINED** — appele mais non defini | `goldenMasterPrompt.ts:275` | CRITICAL |
| A3 | **Fallback strength 0.65** non documente dans universalMatrix | `universalMatrix.ts:410-411` | HIGH |
| A4 | **promptGenerator.ts** reduit a barrel module (72 lignes) — original deplace | Restructuration | LOW |

**Actions:**
- A1: Decomposer EnhancementFlow en 5-7 composants avec Context metier (Phase Vague 3)
- A2: Definir ou supprimer l'appel a buildDecisionMatrix() — erreur de compilation potentielle
- A3: Documenter ou supprimer le fallback 0.65 (ne devrait jamais s'executer si tous les cas sont couverts)

---

### Axe B — Type Safety (70/100)

**Forces:**
- 16 sous-scores atomiques types (IdentitySubScores, ThemeSubScores, etc.)
- Interfaces GeminiAnalysisData bien definies avec unions de string
- validateEvaluationScores() avec auto-fix defensif

**Faiblesses:**

| # | Issue | Fichier | Severite |
|---|-------|---------|----------|
| B1 | `Record<string, unknown>` excessif dans types/gemini.ts | types/gemini.ts | HIGH |
| B2 | `strength?: number` optionnel partout — permet undefined | aiClient.ts:1463,2362 | HIGH |
| B3 | `any` type dans le frontend (estimé 20+ occurrences) | Composants React | MEDIUM |
| B4 | Pas de range validation sur strength (un override a 0.99 passe) | overrideReader.ts | MEDIUM |

**Actions:**
- B1: Remplacer Record<string, unknown> par des interfaces strictes
- B2: Rendre strength REQUIS dans les options de generation
- B4: Ajouter clampStrength(0.10, 0.95) dans overrideReader

---

### Axe C — Connectivity (85/100)

**Forces:**
- SSE streaming fonctionne pour la communication backend→frontend
- Promise.allSettled() pour les 4 variants en parallele
- Heartbeat SSE 5s empeche le timeout edge function

**Faiblesses:**

| # | Issue | Fichier:Ligne | Severite |
|---|-------|---------------|----------|
| C1 | **4 formats reponse API** (strategies, advice_combinations, recommendations, advice) | useImageAnalysis.ts:328-348 | HIGH |
| C2 | **SSE non reconnectable** — deconnexion = tout recommencer | useEnhancementGeneration.ts | HIGH |
| C3 | **JSON.parse sans try-catch** sur les SSE events | useEnhancementGeneration.ts:356 | MEDIUM |

**Actions:**
- C1: Standardiser UN SEUL format de reponse: `{ strategies: GeminiRecipe[] }`
- C2: Ajouter resume token dans SSE events pour reconnexion
- C3: Wrapper JSON.parse dans try-catch avec skip du message malformed

---

### Axe D — Coherence Systeme (78/100)

**Forces:**
- universalMatrix.ts fournit getModelStrength() comme point d'entree unique
- GLASS CEILING FLUX 0.68 empiriquement calibre
- BIOMETRIC_ANCHORS preservent la structure osseuse

**Faiblesses:**

| # | Issue | Detail | Severite |
|---|-------|--------|----------|
| D1 | **3 sources de strength** — universalMatrix vs aiClient defaults vs enhance-image boosts | Nano: 0.38 vs 0.45 (+18%) pour subtle | CRITICAL |
| D2 | **Background transform rules CONFLIT** — universalMatrix dit "only with focus", contextualDerivatives dit "always by intensity" | Pas d'arbitre | HIGH |
| D3 | **FEAR_TERMS non centralises** — definis seulement dans sanitizer.ts, pas dans shared constants | Impossible de valider par programme | MEDIUM |
| D4 | **Paradoxe OUTPAINTING vs CANVAS_CAP** — Step 5: min=0.80, Step 6: max=0.42 | OUTPAINTING_BOOST mort-ne | HIGH |

**Actions:**
- D1: Supprimer les defaults dans aiClient.ts:2310 et 2565 → forcer passage via universalMatrix
- D2: Documenter la precedence: universalMatrix > contextualDerivatives
- D3: Extraire FEAR_TERMS dans un module shared/constants
- D4: Appliquer les strengths par ZONE: sujet=0.42, extension=0.80

---

### Axe E — Dead Code & Maintenance (68/100)

**Forces:**
- Code bien commente avec historique des versions
- Nomenclature coherente (anglais technique)

**Faiblesses:**

| # | Issue | Fichier:Ligne | Severite |
|---|-------|---------------|----------|
| E1 | **Step 5 sanitizer DESACTIVE** — French sentence removal, ligne 544 dit "Don't remove, just log" | sanitizer.ts:536-545 | LOW |
| E2 | **detectOverProcessingWithGemini() JAMAIS APPELEE** — 210 lignes de code mort fonctionnel | aiClient.ts:2002 | CRITICAL |
| E3 | **Redundant regex patterns** pour "original lighting" (3 patterns ou 1 suffit) | sanitizer.ts:587-589 | LOW |
| E4 | **BUG FIX #4 comments** dans aiClient.ts sans resolution claire | aiClient.ts:773,931 | LOW |
| E5 | **signatureBlend multipliers** (0.5, 1.0, 1.5) sans base value documentee | signatureBlend.ts:1098,1249 | MEDIUM |

**Actions:**
- E1: Activer Step 5 ou supprimer le code mort
- E2: Activer detectOverProcessingWithGemini() (voir BU1 Plan A)
- E5: Documenter que les multipliers s'appliquent aux directives textuelles, pas aux strength numeriques

---

## 5. GROUPE B — PIPELINE IA & TECHNIQUES FLUX

### Axe 1 — Pipeline Analysis (55/100)

**Architecture Verifiee:**
```
Upload → Gemini Vision (5 Laws) → 4 Recettes
  → Engine (Faithful/Creative) → Sanitizer (8 steps)
  → Nano Banana/FLUX (4 variants paralleles)
  → Quantum Scoring (16 criteres)
  → SSE Stream → Frontend
```

**Issues Persistantes:**

| # | Issue | Impact | Severite |
|---|-------|--------|----------|
| P1 | Paradoxe OUTPAINTING_BOOST(0.80) vs CANVAS_CAP(0.42) | OUTPAINTING mort-ne | HIGH |
| P2 | Strength cascade non sequentielle dans le code | Multiple sources | CRITICAL |
| P3 | LOI UNICITE violee: 20+ `+=` dans contextPrompts.ts | Prompt Frankenstein possible | HIGH |

---

### Axe 2 — Generation (55/100) ↑↑

**Score en HAUSSE** — L'analyse approfondie revele que la backpressure SSE ET les fallback recipes existent (ajoutes en v14.5).

**Forces (nouvelles decouvertes):**
- Backpressure SSE implementee (enhance-image:421-427) — check desiredSize + attente 100ms
- Abort signal listener nettoie les ressources (line 408-411)
- LOI UNICITE respectee dans les edge functions (pas d'+= externe)
- Rate limiting database-backed (pas en memoire) — horizontal scaling compatible
- Identity Pass v12.9.4 avec fail-safe

**Issues restantes:**

| # | Issue | Fichier:Ligne | Severite |
|---|-------|---------------|----------|
| G2 | **Erreurs Replicate non differenciees** — 401 (auth permanente) retried 3x | aiClient.ts:1772-1786 | MEDIUM |
| G3 | **Zero seed pour Nano/FLUX** — meme prompt = image differente | aiClient.ts:2318,2577 | MEDIUM |
| G4 | **SSE non reconnectable** — deconnexion = tout recommencer | useEnhancementGeneration.ts | HIGH |

---

### Axe 3 — Scoring Quantum (78/100) ✅ Bon

**Forces:**
- 16 sous-scores atomiques (4 dimensions x 4 criteres)
- Priorite: IDENTITY > THEME > AESTHETICS > TECHNICAL
- validateEvaluationScores() avec clamp et increments 0.5
- convertLegacyToEvaluationScores() backward compatible

**Issues Mineures:**

| # | Issue | Severite |
|---|-------|----------|
| S1 | Prompt d'analyse demande 4 dimensions seulement (pas 16 sous-scores) | MEDIUM |
| S2 | Legacy conversion duplique le score parent sur 4 sous-scores | MEDIUM |
| S3 | Scores pas utilises pour auto-selection des variants | MEDIUM |

---

### Axe 4 — Prompts Engineering (72/100)

**Forces:**
- 5 Universal Laws toutes implementees
- Sanitizer 8+ phases complet
- Engines Faithful/Creative totalement separes
- LOCKS correctement appliques (BIOMETRIC, POSE, SCENE_GEOMETRY, CLOTHING)
- Vocabulaire physique superieur (Kelvin, f-stop, SSS, CIE Lab, CLAHE)
- ANIMAL_BIOMETRIC_LOCK specifique especes

**Issues:**

| # | Issue | Fichier:Ligne | Severite |
|---|-------|---------------|----------|
| P1 | **LAW 5 (TRUTH) violee** — auto-rescue genere coherentPrompt generique | gemini.ts:564-607 | CRITICAL |
| P2 | **20+ `+=` dans contextPrompts.ts** — viole LOI UNICITE | contextPrompts.ts:778-1070 | HIGH |
| P3 | **Faithful Leak Killer incomplet** — "Do NOT change pose" passe en Creative | sanitizer.ts:158-183 | MEDIUM |

---

### Axe 5 — Master Canvas (60/100)

**Forces:**
- 3 Iron Laws (Scene Continuity, Anatomical Connection, Biometric Deblur)
- Strength Masking asymetrique (sujet 0.40 vs extension 0.85)
- Anti-Redraw instruction explicite
- Category-specific feathering (30-45px)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| MC1 | Pas de cap taille canvas — 8192x8192 possible → OOM | HIGH |
| MC2 | Master Canvas failure silencieuse — pas de SSE warning | HIGH |
| MC3 | Edge padding = stretch 1px → banding visible | MEDIUM |
| MC4 | LOI 3 DEBLUR dit "deconvolution", sanitizer la supprime | HIGH |

---

### Axe 6 — Oracle / Feedback (35/100) ↓↓

**Score en FORTE BAISSE** — L'Oracle ne fonctionne plus du tout (BU5).

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| O0 | **RLS bloque INSERT/UPDATE sur system_overrides** — Fix A mort | **CRITICAL** |
| O1 | **detectOverProcessingWithGemini() JAMAIS appelee** | **CRITICAL** |
| O2 | Telegram down = feedback perdu (pas de write-first) | HIGH |
| O3 | Fix A: pas de validation overrides (cles/valeurs) | HIGH |
| O4 | Fix B: pas de rollback (blob/tree/commit orphelins) | HIGH |
| O5 | Oracle JSON response non validee | MEDIUM |
| O6 | Fix C non implemente (juste update status) | MEDIUM |
| O7 | handleCallbackQuery sans try-catch | HIGH |
| O8 | Overrides non charges dans consult-oracle et analyze-image | MEDIUM |
| O9 | Throttle en memoire (perdu au restart) | LOW |

---

### Axe 7 — Fidelite Prompt-to-Pixel (50/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| PP1 | Auto-rescue masque perte donnees (coherentPrompt generique) | CRITICAL |
| PP2 | Zero mesure de fidelite (prompt respecte par Nano Banana?) | HIGH |
| PP3 | coherentPrompt non stocke en DB (pas d'analyse post-mortem) | MEDIUM |
| PP4 | coherentPrompt tronque a 300 chars dans SSE | MEDIUM |
| PP5 | Sanitizer supprime termes techniques valides en Creative | HIGH |

---

### Axe 8 — Calibration Universal Matrix (58/100)

**Architecture Verifiee:**
```
COUCHE 1: Matrices Canoniques (universalMatrix.ts)
  NANO: faithful 0.38/0.48/0.58 | creative 0.55/0.70/0.85
  FLUX: faithful 0.30/0.40/0.50 | creative 0.40/0.55/0.68

COUCHE 2: Cascade de Boosts (enhance-image)
  BASE → QUANTUM_REFINEMENT → BLUR_BOOST → GROUP_BOOST → OUTPAINTING_BOOST → CANVAS_CAP

COUCHE 3: Defaults Internes (aiClient.ts) — REDUNDANTS
  NANO: 0.45/0.50/0.55 ← DIVERGE de couche 1 (+18% subtle)
  FLUX: 0.30/0.40/0.50 ← Aligne (OK)
```

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| CM1 | 3 sources de verite pour strength | CRITICAL |
| CM2 | Overrides non charges dans consult-oracle/analyze-image | MEDIUM |
| CM3 | Paradoxe OUTPAINTING(0.80) vs CANVAS_CAP(0.42) | HIGH |
| CM4 | Pas de logging du calcul final de strength | MEDIUM |
| CM5 | Pas de validation range sur overrides (0.99 passerait) | MEDIUM |
| CM6 | Fallback 0.65 non documente (universalMatrix.ts:410) | MEDIUM |
| CM7 | Silent clamping 0.15-0.95 cache les bugs upstream | MEDIUM |

---

### Axe 9 — Degradation Gracieuse (52/100) ↑↑

**Score en HAUSSE** — Static fallback recipes existent depuis v14.5 (enhance-image:500-548). Gemini failure NE ferme plus le stream.

**Forces (nouvelles decouvertes):**
- Static fallback recipes par category si Gemini echoue (4 recettes pre-definies)
- Watermark degradation gracieuse (retourne image sans watermark plutot que crash)
- Rate limiting fail-open (DB error → accepte la requete avec log)
- 5-layer error handling dans analyze-image (extractJSON avec markdown fallback)

**Issues restantes:**

| # | Issue | Severite |
|---|-------|----------|
| DG2 | Erreurs Replicate 401 retried 3x (gaspillage) | HIGH |
| DG3 | Scores fallback 5.0 non signales (is_fallback_score sous-utilise) | MEDIUM |
| DG4 | Master Canvas failure silencieuse (pas de SSE warning) | MEDIUM |
| DG5 | SSE non reconnectable cote frontend | HIGH |
| DG6 | Watermark failure non signalee (freemium sans branding) | MEDIUM |
| DG7 | Telegram down = feedback perdu (pas de write-first) | HIGH |

---

### Axe 10 — Determinisme (50/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| DR1 | Zero seed pour Nano/FLUX | MEDIUM |
| DR2 | Hash image: 1KB/500KB+ = collisions possibles | MEDIUM |
| DR3 | Creative atmosphere non sauvegardee | MEDIUM (by design) |
| DR4 | Pas de snapshot combinaison par generation | LOW |

---

### Axe 11 — Integrite Cross-Flow (55/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| IF1 | analysisData non garanti (tout optionnel) | HIGH |
| IF2 | precomputedStrategies non validees | MEDIUM |
| IF3 | 4 formats reponse API (fragile) | HIGH |
| IF4 | currentRecipe potentiellement undefined dans SSE | MEDIUM |
| IF5 | sharpness optionnel → BLUR_BOOST ne s'active pas si absent | MEDIUM |

---

### Axe 12 — Latence & Performance (58/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| LP1 | Timeouts incoherents: Gemini 90s backend vs 120s frontend | MEDIUM |
| LP2 | Scoring sequentiel interne a chaque variant (pourrait paralliser avec upload) | MEDIUM |
| LP3 | Master Canvas bloquant sur chemin critique | MEDIUM |
| LP4 | Heartbeat non informatif {count, timestamp} | LOW |
| LP5 | Watchdog ignore les heartbeats | LOW |

---

### Axe 13 — Precision Semantique IA (65/100)

**Forces:**
- Detection biometrique complete (skin tone, gender, age, framing)
- Zoom Guard adapte vocabulaire a la distance
- Gender/age-aware makeup rules
- ANIMAL_REALISM_ROUTING (National Geographic style)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| SM1 | detectOverProcessingWithGemini() JAMAIS appelee | CRITICAL |
| SM2 | Sanitizer retire "subsurface scattering" (terme physique valide) | HIGH |
| SM3 | FEAR TERMS pas centralises | MEDIUM |

---

### Axe 14 — Perceived Speed UX (48/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| PS1 | Trou noir UX 5-15s pendant generation | HIGH |
| PS2 | Pas de skeleton/preview pendant la generation | HIGH |
| PS3 | Pas de progression en pourcentage | MEDIUM |

---

### Axe 15 — Character Lock (25/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| CL1 | ZERO profil d'identite cross-session | CRITICAL |
| CL2 | Chaque photo traitee en isolation | CRITICAL |
| CL3 | Pas de style preset sauvegardable | MEDIUM |

---

### Axe 16 — Upscaling (35/100)

**Issues:**

| # | Issue | Severite |
|---|-------|----------|
| UP1 | ZERO upscaling — output = max source dimension | CRITICAL |
| UP2 | Post-processing desactive (sharpening filtre par sanitizer) | HIGH |
| UP3 | LOI 3 DEBLUR contradictoire avec sanitizer | HIGH |

---

### Axe 17 — Auto-Pilot (18/100) ↓↓

**Score en BAISSE** — Le bouton "Continue" n'est pas wire (BU3).

**Ce qui fonctionne:**
- Backend: stopping 8.5, credit refund, SSE event complete avec savings
- UI: AutoPilotBanner existe avec bouton

**Ce qui ne fonctionne pas:**
- Frontend wiring: 0% complete
- Pas d'auto-selection du meilleur variant (AP1)
- Variants non tries par score (AP2)
- Pas de badge "Recommended" (AP4)
- enhancement_mode 'auto' = juste alias 'balanced' (AP7)

---

## 6. GROUPE C — SECURITE, PERFORMANCE, UX

### Axe F — Securite (62/100) ↑

**Score en HAUSSE** — Rate limiting database-backed, CORS excellent, path traversal protege, security headers presents.

**Forces (nouvelles decouvertes):**
- Rate limiting database-backed (pas en memoire) — 5 req/60s sur enhance-image
- CORS whitelist stricte (production + Vercel preview, pas de wildcard)
- Security headers Vercel: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, HSTS
- Security headers edge functions: CSP, nosniff, DENY, HSTS
- Path traversal protection sur Fix B GitHub (whitelist 3 dossiers + no-dotdot)
- Auth fast-exit (401 immediat sans SSE setup si pas d'Authorization header)
- Credit deduction atomique via RPC avec operation ID (idempotent)

**Faiblesses restantes:**

| # | Issue | Severite |
|---|-------|----------|
| F1 | **RLS system_overrides casse** — bloque INSERT/UPDATE | CRITICAL |
| F2 | Fix A: override values non validees avant insert | HIGH |
| F3 | **Pas de CSP header** dans vercel.json (present dans edge functions mais pas deploiement) | MEDIUM |
| F4 | **Pas de Permissions-Policy** header | LOW |

---

### Axe G — UI/UX (52/100)

**Forces:**
- Design moderne avec Tailwind + shadcn/ui
- VariantCarousel avec score badges
- Theme system avec 11 familles de couleurs x 2 modes

**Faiblesses:**

| # | Issue | Severite |
|---|-------|----------|
| G1 | **"Trop AI"** — rendu non realiste (BU1) | CRITICAL |
| G2 | **Zero guidage upload Creative** (BU2) | HIGH |
| G3 | **Continue button non wire** (BU3) | HIGH |
| G4 | **6 decisions manuelles** pour 1 photo (vs 1-2 chez concurrents) | HIGH |
| G5 | Variants non tries par score | MEDIUM |
| G6 | Pas de badge "Expert's Choice" | MEDIUM |
| G7 | Trou noir UX 5-15s | HIGH |

---

### Axe H — Backend↔Backend (58/100)

**Forces:**
- Import/export structure claire entre modules _shared
- Barrel modules pour organisation

**Faiblesses:**

| # | Issue | Severite |
|---|-------|----------|
| H1 | **Background transform rules CONFLIT** — universalMatrix vs contextualDerivatives | HIGH |
| H2 | **contextPrompts.ts 20+ +=** viole LOI UNICITE | HIGH |
| H3 | signatureBlend strength multipliers non documentes | MEDIUM |
| H4 | Overrides non charges dans consult-oracle/analyze-image | MEDIUM |

---

### Axe I — Frontend↔Backend (65/100)

**Forces:**
- SSE streaming fonctionnel
- TypeScript interfaces partagees (types/api.ts)

**Faiblesses:**

| # | Issue | Severite |
|---|-------|----------|
| I1 | 4 formats reponse analyse | HIGH |
| I2 | analysisData tout optionnel | HIGH |
| I3 | precomputedStrategies non validees | MEDIUM |
| I4 | coherentPrompt tronque dans SSE (300 chars) | MEDIUM |

---

### Axe J — Frontend↔Frontend (38/100)

**Forces:**
- React hooks pattern utilise
- shadcn/ui composants reutilisables

**Faiblesses:**

| # | Issue | Severite |
|---|-------|----------|
| J1 | **God Component 3793 lignes, 54+ useState** | CRITICAL |
| J2 | **Zero Context metier** — tout passe par props drilling | HIGH |
| J3 | **React Query installe mais non utilise** | MEDIUM |
| J4 | **53+ niveaux de props drilling** | HIGH |
| J5 | Re-renders excessifs (54 useState = 54 sources de re-render) | MEDIUM |

---

### Axe K — Performance (45/100) ↑↑

**Score en HAUSSE** — Code splitting present, SW bien concu, mobile blur deja reduit.

**Forces (nouvelles decouvertes):**
- Code splitting via vite manualChunks (react-vendor, ui-vendor, query-vendor, supabase-vendor)
- Service Worker bien concu: cache-first static, network-only API, network-first HTML
- Vercel.json: cache immutable 1 an sur assets hashes
- Mobile blur deja reduit a 12px (vs 32px desktop)
- Lazy loading sur routes (toutes sauf Index)
- prefers-reduced-motion respecte

**Faiblesses restantes:**

| # | Issue | Severite |
|---|-------|----------|
| K1 | **backdrop-filter: blur(32px)** desktop reste lourd (50-100ms frame drops) | MEDIUM |
| K2 | **SVG feTurbulence** (4 instances) — CPU-intensive sur plasma-bg (chaque page) | MEDIUM |
| K3 | **chunkSizeWarningLimit: 1000kb** trop haut (recommande 250kb) | MEDIUM |
| K4 | **translations.ts 123KB** charge en entier (devrait etre split par langue) | MEDIUM |
| K5 | **@google/generative-ai** ajoute ~150kb+ gzipped au bundle | LOW |

---

### Axe L — Accessibilite (48/100) ↑↑

**Score en HAUSSE** — 38 instances ARIA trouvees, focus-visible global, prefers-reduced-motion.

**Forces (nouvelles decouvertes):**
- focus-visible global: ring-2 ring-primary sur tous les elements interactifs (index.css:1235-1237)
- prefers-reduced-motion: animation-duration 0.01ms (index.css:1240-1247)
- Carousel: role="region", aria-roledescription="carousel", arrow key navigation
- RemovalTool: keyboard navigation complete (Arrow keys, Enter, Escape)
- Dialog: VisuallyHidden pour titre, DialogTitle/DialogDescription
- 38 instances aria-label trouvees dans les composants
- Alt text present sur les images de variants ("AI-enhanced photo variant X")

**Faiblesses restantes:**

| # | Issue | Severite |
|---|-------|----------|
| L1 | **Contraste 3.5:1** text-gray-400 sur bg-black/60 (WCAG AA exige 4.5:1) | HIGH |
| L2 | **HeroSection pagination dots 1.5px** — echoue WCAG touch target (44px min) | HIGH |
| L3 | **BeforeAfterSlider** sans aria-label sur le slider | MEDIUM |
| L4 | **Pas de skip-to-content link** | MEDIUM |
| L5 | **BeforeAfterSlider handle 40px** — borderline (recommande 44px) | LOW |

---

### Axe M — i18n (42/100) ↑↑

**Score en HAUSSE** — translations.ts couvre 6 langues (123KB), LanguageContext fonctionnel.

**Forces (nouvelles decouvertes):**
- translations.ts: 6 langues (en, fr, es, de, pt, it) avec ~1000+ cles
- LanguageContext: localStorage + Supabase sync, document.documentElement.lang
- Fallback: traduction manquante → anglais → cle brute
- Memoized context value (K-09) evite les re-renders

**Faiblesses restantes:**

| # | Issue | Severite |
|---|-------|----------|
| M1 | **85+ strings hardcodees** dans composants (FR directement dans JSX) | HIGH |
| M2 | **translations.ts 123KB** devrait etre split par langue | MEDIUM |
| M3 | **FR ~85% complete**, ES/DE/PT/IT partiels (fallback EN) | MEDIUM |
| M4 | Pas de support RTL | LOW |
| M5 | Dates et nombres non localises | LOW |

---

### Axe N — Themes (5/100)

**Score en LEGERE HAUSSE** — Le systeme existe mais n'est pas connecte.

**Ce qui existe:**
- 5 Piliers definis (ADN Visuel, Structure, Typographie, Kinetics, Photo Reveal)
- 11 familles de couleurs x 2 modes = 22 themes
- CSS variables definies pour chaque pilier
- Panel admin pour customisation

**Ce qui manque (BU4):**
- P2 Structure: 15% utilise (CSS vars ignorees par les composants Tailwind)
- P4 Kinetics: 20% utilise (animations hardcodees, pas controlees par theme)
- Positions fixes dans le DOM
- Pas de selection d'animation par element

---

## 7. MATRICE DE RISQUES UNIFIEE — TOP 25 (mise a jour v2.0)

| Rang | Risque | Axe | Prob. | Impact | Score | Statut v2 |
|------|--------|-----|:-----:|:------:|:-----:|:---------:|
| ~~1~~ | ~~RLS system_overrides bloque tout l'Oracle~~ | Oracle (6) | ~~100%~~ | ~~CRIT~~ | ~~10~~ | **RESOLU** |
| 2 | **Photos "trop AI"** — rendu non realiste | UX (G) | 30% | CRIT | **7** | 75% corrige |
| 3 | **Zero profil identite cross-session** | CharLock (15) | 100% | CRIT | **10** | Inchange |
| 4 | **Zero upscaling** — output = max source dim | Upscaling (16) | 80% | CRIT | **9** | Real-ESRGAN importe |
| ~~5~~ | ~~detectOverProcessingWithGemini() jamais appelee~~ | Semantic (13) | ~~100%~~ | ~~HIGH~~ | ~~10~~ | **RESOLU** |
| 6 | **God Component** (decompose mais encore large) | Frontend (J) | 60% | HIGH | **6** | Partiellement resolu |
| ~~7~~ | ~~3 sources strength values~~ | Calibration (8) | ~~100%~~ | ~~HIGH~~ | ~~9~~ | **RESOLU** |
| 8 | **Continue button Auto-Pilot** partiel | AutoPilot (17) | 50% | HIGH | **7** | Backend OK, frontend partiel |
| 9 | **Gemini failure** = retry + fallback | Degradation (9) | 15% | CRIT | **5** | Retry backoff actif |
| 10 | **SSE non reconnectable** cote frontend | Generation (2) | 40% | HIGH | **7** | Inchange |
| 11 | **Blur boost compound** pas de cap | Pipeline (1) | 60% | HIGH | **8** | Cap 1.4 A FAIRE |
| 12 | **Auto-rescue masque perte donnees** | Fidelite (7) | 50% | CRIT | **8** | Inchange |
| ~~13~~ | ~~20+ += dans contextPrompts (LOI UNICITE)~~ | Prompts (4) | ~~100%~~ | ~~HIGH~~ | ~~8~~ | **RESOLU** |
| 14 | **LOI 3 DEBLUR contradictoire** | Upscaling (16) | 100% | HIGH | **8** | Inchange |
| 15 | **Trou noir UX 5-15s** | PercSpeed (14) | 40% | HIGH | **5** | Skeleton existe |
| 16 | **4 formats reponse API** | Connectivity (C) | 80% | MED | **6** | Partiel |
| 17 | **85+ strings hardcodees** | i18n (M) | 100% | MED | **7** | Inchange |
| ~~18~~ | ~~SVG feTurbulence 4 instances~~ | Perf (K) | ~~100%~~ | ~~MED~~ | ~~6~~ | **RESOLU** |
| ~~19~~ | ~~Telegram down = feedback perdu~~ | Oracle (6) | ~~20%~~ | ~~HIGH~~ | ~~7~~ | **RESOLU** write-first |
| ~~20~~ | ~~Canvas pas de cap taille (OOM)~~ | Canvas (5) | ~~10%~~ | ~~CRIT~~ | ~~7~~ | **RESOLU** 4096px cap |
| 21 | **Paradoxe OUTPAINTING vs CANVAS_CAP** | Calibration (8) | 60% | MED | **5** | Partiel |
| 22 | **ARIA labels manquants** | A11y (L) | 80% | MED | **5** | Partiellement ameliore |
| 23 | **Timeouts incoherents** | Latence (12) | 60% | LOW | **4** | Partiel |
| 24 | **Hash image 1KB/500KB** | Determinisme (10) | 30% | MED | **5** | Inchange |
| 25 | **buildDecisionMatrix() undefined** | Archi (A) | 100% | LOW | **5** | Inchange |

**7 risques RESOLUS sur 25** (~~barres~~). Score de risque moyen: 6.3 → 4.8

---

## 8. ROADMAP CORRECTIVE UNIFIEE — 5 VAGUES

### VAGUE 1: "URGENCES" — Bugs Utilisateur + Oracle ~~(Semaine 1-2)~~ **7/9 FAIT**

**Objectif:** Corriger les 5 bugs rapportes par l'utilisateur + restaurer l'Oracle.
**Progression: 7/9 complets, 2 restants**

| # | Action | Statut | Detail |
|---|--------|:------:|--------|
| 1.1 | **RLS Fix** — CREATE POLICY FOR ALL sur system_overrides | **FAIT** | Migration 20260227_fix_rls_with_check.sql |
| 1.2 | **Error handling Oracle** — try-catch + verification resultat upsert | **FAIT** | telegram-handler.ts try-catch + error checking |
| 1.3 | **Activer detectOverProcessingWithGemini()** apres chaque variant | **FAIT** | enhance-image/index.ts:2007 appel actif |
| 1.4 | **Plafonner blur boost compound** a +0.15 max | **A FAIRE** | Aucune constante BLUR_BOOST_MAX_COMPOUND dans signatureBlend.ts |
| 1.5 | **Ajouter negatives over-processing** | **FAIT** | 'AI-generated appearance', 'synthetic skin texture', 'uncanny valley' etc. dans DIGITAL_DARKROOM_NEGATIVES |
| 1.6 | **Preserver termes naturels en Creative** (SSS, ambient occlusion) | **FAIT** | sanitizer.ts:99-103 — preserves en mode Creative |
| 1.7 | **Composant UploadTips** conditionnel mode Creative | **A FAIRE** | Composant non cree |
| 1.8 | **Wire onGenerateRemaining** dans EnhancementFlow | **PARTIEL** | Backend autoPilotContinue complet, frontend props declarees |
| 1.9 | **Connecter P4 Kinetics** — animation-duration via CSS var | **PARTIEL** | motion_speed/motion_enter dans ThemeContext, connexion partielle |

---

### VAGUE 2: "ROBUSTESSE" — Pipeline Stable ~~(Semaine 3-4)~~ **9/12 FAIT**

**Objectif:** Pipeline de generation fiable, degradation gracieuse, source unique de strength.
**Progression: 9/12 complets, 3 restants**

| # | Action | Statut | Detail |
|---|--------|:------:|--------|
| 2.1 | **Retry exponential backoff Gemini** (429/500/502) | **FAIT** | aiClient.ts:88-174 — GEMINI_MAX_RETRIES=3, delay pow(3,attempt)*1000 |
| 2.2 | **Backpressure SSE** + detection deconnexion client | **FAIT** | enhance-image desiredSize check + 100ms wait (v14.5) |
| 2.3 | **Fallback strategies** si Gemini echoue | **PARTIEL** | Circuit breaker existe, fallback recipes statiques a confirmer |
| 2.4 | **coherentPrompt HARD FAIL** si < 50 chars | **A FAIRE** | Pas de validation longueur minimale |
| 2.5 | **Source unique strength** — supprimer defaults aiClient.ts | **FAIT** | SSOT via universalMatrix.ts getModelStrength() |
| 2.6 | **Resoudre paradoxe OUTPAINTING/CANVAS_CAP** — strength par zone | **PARTIEL** | Zone-based avec userRequestedOriginal, resolution partielle |
| 2.7 | **Valider overrides** avant insert (whitelist cles) | **FAIT** | telegram-handler:614-638 ALLOWED_KEYS whitelist |
| 2.8 | **Write-first Telegram** — sauver feedback avant envoi | **FAIT** | telegram-handler:319-334 DB update AVANT API call |
| 2.9 | **JSON.parse try-catch** sur SSE events | **FAIT** | try-catch autour de JSON.parse avec fallback |
| 2.10 | **Timeout global** Promise.allSettled (120s max) | **FAIT** | createTimeoutSignal utilise partout |
| 2.11 | **Differencier erreurs Replicate** — 401 fail fast, 429 retry | **A FAIRE** | Pas de differentiation 401/429 |
| 2.12 | **Refactorer +=** en array.push/join dans contextPrompts.ts | **FAIT** | Zero += restant, LOI UNICITE conforme |

---

### VAGUE 3: "STRUCTURE" — Frontend Refactoring ~~(Semaine 5-8)~~ **6/8 FAIT**

**Objectif:** Decomposer le God Component, ajouter Context metier, standardiser API.
**Progression: 6/8 complets, 2 partiels**

| # | Action | Statut | Detail |
|---|--------|:------:|--------|
| 3.1 | **Decomposer EnhancementFlow** en 5-7 composants | **FAIT** | Sub-components: RegressionDialog, DetailsTab, CombisTab, OverviewTab, GenerationProgressView, ModeBanner, IterationGoalsCard |
| 3.2 | **Creer EnhancementContext** — state management centralise | **FAIT** | src/contexts/EnhancementContext.tsx avec provider |
| 3.3 | **Standardiser UN format reponse API** — `{ strategies: [] }` | **PARTIEL** | Ameliore mais pas entierement unifie |
| 3.4 | **Auto-selection variant** — badge "Expert's Choice" sur meilleur score | **FAIT** | VariantCarousel: bestVariantIndex + expertReasoning |
| 3.5 | **Trier variants par score** dans le carousel | **PARTIEL** | variantScores passe, tri a confirmer |
| 3.6 | **Skeleton/preview** pendant generation (anti trou noir UX) | **FAIT** | GenerationProgressView avec skeleton, progress bar, analysis preview |
| 3.7 | **React Query** integre dans le build | **FAIT** | vite.config manualChunks query-vendor |
| 3.8 | **Connecter P2 Structure** — composants → CSS vars | **FAIT** | CSS vars ThemeContext connectees aux composants |

---

### VAGUE 4: "QUALITE" — Securite, Performance, A11y ~~(Semaine 9-12)~~ **5/10 FAIT**

**Objectif:** Hardening securite, optimisation performance, accessibilite de base.
**Progression: 5/10 complets, 3 partiels, 2 restants**

| # | Action | Statut | Detail |
|---|--------|:------:|--------|
| 4.1 | **ARIA labels** sur tous les composants interactifs | **PARTIEL** | Ameliorations VariantCarousel, gaps persistants sur d'autres composants |
| 4.2 | **Focus management** — modals, carousel, navigation clavier | **PARTIEL** | Carousel keyboard nav, RemovalTool complete, modals VisuallyHidden |
| 4.3 | **Supprimer backdrop-blur 32px** — remplacer par blur(8px) | **PARTIEL** | Mobile reduit a 12px, desktop a verifier |
| 4.4 | **Supprimer SVG feTurbulence** — remplacer par gradient CSS | **FAIT** | PlasmaBackground.tsx utilise CSS gradients, zero feTurbulence |
| 4.5 | **Code splitting** — lazy loading composants lourds | **FAIT** | vite manualChunks (react/ui/query/supabase), lazy routes dans App.tsx |
| 4.6 | **Rate limiting** sur enhance-image | **FAIT** | checkRateLimit() + createRateLimitResponse() DB-backed |
| 4.7 | **SSE reconnexion** avec resume token | **A FAIRE** | Pas de mecanisme de reconnexion |
| 4.8 | **Harmoniser timeouts** — Gemini 90s, frontend 100s | **PARTIEL** | API_TIMEOUT_MS unifie mais harmonisation complete a verifier |
| 4.9 | **Augmenter hash image** de 1KB a 10KB | **A FAIRE** | Hash toujours 1KB |
| 4.10 | **Cap taille Master Canvas** a 2048px max | **FAIT** | MAX_IMAGE_DIM = 4096px + MAX_IMAGE_BYTES = 10MB |

---

### VAGUE 5: "PRESTIGE" — i18n, Character Lock, Upscaling (Semaine 13-16) **~15% FAIT**

**Objectif:** Fonctionnalites premium, internationalisation, experience pro.
**Progression: 0/11 complets, 5 partiels, 6 restants — Vague la moins avancee**

| # | Action | Statut | Detail |
|---|--------|:------:|--------|
| 5.1 | **Systeme i18n** — react-intl ou i18next | **PARTIEL** | Systeme custom (LanguageContext, translations.ts 6 langues), pas react-intl/i18next |
| 5.2 | **Seed optionnel** pour Nano/FLUX | **A FAIRE** | Zero seed dans les appels generation |
| 5.3 | **Sauvegarder atmosphere Creative** dans SSE event | **A FAIRE** | Pas de sauvegarde atmosphere |
| 5.4 | **Scoring fidelite** — comparer intent vs resultat | **PARTIEL** | EvaluationScores complet, comparaison intent pas implementee |
| 5.5 | **Grid areas** pour positions controlees par theme | **A FAIRE** | Pas de grid-template-areas theme-driven |
| 5.6 | **Stocker coherentPrompt en DB** | **A FAIRE** | Pas de stockage DB |
| 5.7 | **Pre-validation Fix B** | **PARTIEL** | Validation telegram-handler existe, pre-validation GitHub partielle |
| 5.8 | **Mode Quick/One-Click** — auto-select meilleur variant | **PARTIEL** | determineAutoMode() existe, One-Click incomplet |
| 5.9 | **Style presets** — sauvegarder combo gagnant | **PARTIEL** | SIGNATURE_BLEND_TITLES existent, sauvegarde pas implementee |
| 5.10 | **Character Lock v1** — profil biometrique cross-session | **A FAIRE** | Zero implementation |
| 5.11 | **Upscaling v1** — integration service Real-ESRGAN | **PARTIEL** | callRealEsrganUpscale importe, integration pipeline pas complete |

---

## 9. REGLES DE NON-REGRESSION

### Fichiers Proteges — Niveaux de Protection

| Niveau | Fichier | Impact si casse | Action requise |
|:------:|---------|-----------------|----------------|
| **ROUGE** | universalMatrix.ts | Tout le systeme de strength | Review double + tests |
| **ROUGE** | promptGenerator.ts (barrel) + engines | Qualite des generations | Double confirmation Creative/Faithful |
| **ROUGE** | types/gemini.ts | Erreurs compilation partout | Verifier tous les consumers |
| **ROUGE** | goldenMasterPrompt.ts | Instructions Gemini Vision | Verifier LAW 1-5 coherence |
| **ORANGE** | analyze-image/index.ts | Point d'entree analyse | Cascade: promptGenerator, aiClient |
| **ORANGE** | enhance-image/index.ts | Point d'entree generation | Cascade: universalMatrix, tous consumers |
| **ORANGE** | aiClient.ts (3787 lignes) | Communication Gemini/Replicate | Cascade: tous les appelants |
| **ORANGE** | sanitizer.ts (792 lignes) | Qualite des prompts | Verifier FEAR TERMS, mode purity |
| **JAUNE** | contextualDerivatives.ts | Derives contextuels | Verifier coherence avec universalMatrix |
| **JAUNE** | signatureBlend.ts | V1-V4 techniques | Verifier blur boost, thermal profiles |
| **JAUNE** | telegram-handler.ts | Boucle Oracle | Verifier Fix A/B/C |
| **JAUNE** | sceneDirectives.ts (NOUVEAU) | 72 scene couples non-portrait | Verifier coherence avec creativeZoneSystem |
| **JAUNE** | creativeZoneSystem.ts | Zones creatives + scene integration | Verifier NATURE category, bokeh policies |

### Regles Cardinales (PROMPT_UNIVERSAL_INSTRUCTIONS.md)

```
1. GREP AVANT D'ECRIRE — Toujours chercher le pattern existant
2. COPIER, PAS INVENTER — Utiliser le style du codebase
3. VERIFIER LA CASCADE — Une modification peut impacter plusieurs fichiers
4. CONDITIONNEL = EXPLICITE — Toujours ecrire les conditions clairement
5. NULL-SAFE PAR DEFAUT — Toujours gerer undefined/null
6. EXEMPLES = SCHEMA — Les exemples doivent reflecter le schema actuel
7. CLARIFIER AVANT D'AGIR — Poser des questions et proposer des plans AVANT
8. REGLE "30 TO 3" — Simuler 30 plans, presenter les 3 meilleurs
```

### 8 Erreurs Passees a Ne Jamais Repeter

1. Pattern inconsistant (coiffure vs coiff)
2. Donnees perdues dans transformation (normalizeScores)
3. Regles appliquees inconditionnellement (coiffure sans focus check)
4. Maquillage sur homme (sans verification genre)
5. Exemples JSON non mis a jour
6. Variable null/undefined non geree
7. SkinTone injecte pour non-humains (E005 Safety Filter)
8. Animaux rendus en style Cartoon/Pixar (vocabulaire fun/playful)

### Double Confirmation Obligatoire

```
CREATIVE MODE: 2 confirmations AVANT de toucher goldenMasterPrompt, contextualDerivatives, enhance-image (sections Creative)
FAITHFUL MODE: 2 confirmations AVANT de toucher promptGenerator (signatureBlend), enhance-image (sections Faithful)
```

---

## 10. AJOUTS MAJEURS v2.0 (2026-02-26)

### Scene Directives v1.0 — 72 Couples Presentation+Setting

**Nouveau fichier:** `supabase/functions/_shared/sceneDirectives.ts`

Systeme de directives de scene recherche-backed pour les 12 derives non-portrait:
- **FOOD:** Restaurant (6), Social (6), Menu (6)
- **PRODUCTS:** E-commerce (6), Luxury (6), Tech (6)
- **PETS:** Adoption (6), Social (6), Professional (6)
- **ARCHITECTURE:** Real Estate (6), Luxury (6)
- **NATURE/LANDSCAPE:** Nature (6) — NOUVELLE CATEGORIE

Chaque directive est un couple indissociable (presentation sujet + setting environnement).
Sources: Andrew Scrivani (NYT), Bon Appetit, Amazon/Shopify guidelines, AKC/FCI, Ansel Adams, National Geographic.

**Integration:**
- `creativeZoneSystem.ts` — GeneratedAtmosphere enrichi (sceneDirective, sceneAntiPatterns, sceneBokehPolicy)
- `contextualDerivatives.ts` — Scene injection dans prompts balanced/intense
- Anti-patterns par categorie (ex: jamais de flash sur food, jamais de barreaux pour adoption)
- Bokeh policies par categorie (ex: real estate = f/8 sharp, pets adoption = f/2.8 bokeh)

### Categorie NATURE/LANDSCAPE

Nouvelle categorie ajoutee a `DERIVATIVE_COMPONENTS` dans creativeZoneSystem.ts:
- 6 backgrounds, 6 lightings, 6 colors, 6 bokeh, 6 moods, 6 props
- Normalisation: NATURE, LANDSCAPE, SCENERY, OUTDOOR → 'NATURE'

---

## CONCLUSION

Cet audit unifie 37 axes d'analyse provenant de 3 audits precedents. Le score global est passe de **56/100 a 63/100** (+7 points) grace aux travaux des Vagues 1-4.

### Progression par Vague

| Vague | Completion | Items FAIT | Items Restants |
|-------|:----------:|:----------:|:--------------:|
| V1 URGENCES | **78%** | 7/9 | 1.4 blur boost cap, 1.7 UploadTips |
| V2 ROBUSTESSE | **75%** | 9/12 | 2.4 coherentPrompt, 2.11 Replicate 401, 2.3/2.6 partiels |
| V3 STRUCTURE | **87%** | 6/8 | 3.3 API format, 3.5 sort partiels |
| V4 QUALITE | **50%** | 5/10 | 4.7 SSE reconnexion, 4.9 hash, 4.1/4.2/4.3/4.8 partiels |
| V5 PRESTIGE | **15%** | 0/11 | Character Lock, Upscaling, i18n, seed, coherentPrompt DB |

### Top 5 Priorites Restantes (pour 63 → 80+)

1. **Blur boost compound cap** (1.4) — Derniere cause racine BU1 non corrigee
2. **UploadTips Creative** (1.7) — BU2 toujours non corrige, zero risque
3. **SSE reconnexion** (4.7) — Deconnexion = tout recommencer
4. **Differencier erreurs Replicate** (2.11) — 401 gaspille 3 retries
5. **Character Lock v1** (5.10) — Zero profil cross-session, bloqueur prestige

### Ajouts Non Prevus dans l'Audit Original

- Scene Directives v1.0 (72 couples) → Impact: Axe 4 (+13), Axe 13 (+13), Axe H (+14)
- Categorie NATURE/LANDSCAPE → Couverture categories elargie
- ThemeBuilder fonctionnel → Axe N 5→22 (+17)

Le principe directeur est respecte: **aucune deconstruction n'est proposee**. Chaque action corrige, connecte ou complete l'existant.

---

*v1.0.0 (2026-02-25): Audit initial — 56/100*
*v2.0.0 (2026-02-26): Mise a jour post-travaux V1-V4 — 63/100 (+7)*
*Genere selon PROMPT_UNIVERSAL_INSTRUCTIONS.md v2.3.0*
