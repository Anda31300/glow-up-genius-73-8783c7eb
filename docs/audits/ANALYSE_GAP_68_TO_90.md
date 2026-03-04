# ANALYSE DU GAP 68/100 → 90/100
## Pourquoi on n'est pas a 90 et comment y arriver

**Date:** 2026-03-04
**Score actuel honnete:** ~68/100
**Score cible:** 90/100
**Delta a combler:** +22 points

---

## 1. POURQUOI ON EST A 68 ET PAS A 90

### La verite sur l'estimation "~90" de Plan A

Le Plan A "Surgical Precision" (2026-02-26) estimait 63→90 sur les 37 axes. Cette estimation etait **optimiste** pour 3 raisons :

1. **Migrations non deployees** : A4 (Seeds), A5 (CoherentPrompt), A11 (Theme sync) necessitent une migration SQL (`20260228_a4_a5_seeds_prompts_theme.sql`). Si cette migration n'est pas appliquee en prod, ces features sont **mortes**.

2. **Wiring incomplet** : Plusieurs features sont codees backend mais PAS CONNECTEES frontend :
   - BU3 Auto-Pilot : backend 90%, frontend 10% → les utilisateurs ne voient RIEN
   - A2 Character Lock : profil charge dans enhance-image, mais le Settings UI et la persistance cross-session sont-ils reellement fonctionnels ?
   - A7 Perceived Speed : stageLabel passe en SSE, mais le frontend les affiche-t-il correctement partout ?

3. **Axes structurels intouches** : Certains axes demandent un travail d'architecture lourd que Plan A n'a pas aborde :
   - Axe N (Themes) a 22/100 — les CSS vars existent mais les composants utilisent Tailwind hardcode
   - Axe 10 (Determinisme) a 50/100 — seeds codes mais hash toujours 1KB/500KB
   - Axe 5 (Master Canvas) a 66/100 — zone-based strength toujours partiel

### Ce qu'on a REELLEMENT fait depuis l'audit v2

| Session | Travail | Impact |
|---------|---------|--------|
| Plan A "Surgical Precision" (02-26) | A1-A13, 5 vagues | +15-20 pts theoriques |
| Biometric God v15.9 (03-03) | 346 parasites nettoyes, Forensic Suffix, Sanitizer conditionnel | +5-8 pts (axes 4, 7, 13, 15) |
| Identity Surgeon v16.0 (03-03) | Body inference, pose diversity, decontamination | +3-5 pts (axes 7, 15) |
| Session actuelle (03-04) | i18n W1-W4, FLUX/Accessoires | +5 pts (axes M, 7, 8) |

**Total realiste : 56 (base) + ~12 (audit v2) + ~20 (Plan A + Biometric + Identity) + ~5 (aujourd'hui) ≈ 68**

---

## 2. RECALCUL HONNETE — 37 AXES AU 2026-03-04

### Groupe A — Architecture & Code Quality

| Axe | Nom | Score audit v2 | + Plan A | + Biometric/Identity | + Aujourd'hui | **Score actuel** | Pour 90 |
|-----|-----|:--------------:|:--------:|:--------------------:|:-------------:|:----------------:|:-------:|
| A | Architecture Backend | 86 | +2 (A10 memo) | — | — | **88** | 90 |
| B | Type Safety | 73 | +2 (SSOT) | — | — | **75** | 90 |
| C | Connectivity | 87 | +2 | — | — | **89** | 90 |
| D | Coherence Systeme | 85 | +3 | +2 (forensic align) | +2 (accessoire align) | **90** | ✅ |
| E | Dead Code | 78 | +2 | — | — | **80** | 90 |

**Groupe A actuel : ~84/100** — Bien mais B et E en dessous de 90.

### Groupe B — Pipeline IA & Techniques FLUX

| Axe | Nom | Score v2 | + Plan A | + Biometric | + Aujourd'hui | **Actuel** | Pour 90 | GAP |
|-----|-----|:--------:|:--------:|:-----------:|:-------------:|:----------:|:-------:|:---:|
| 1 | Pipeline Analysis | 65 | +5 | — | — | **70** | 90 | -20 |
| 2 | Generation | 65 | +8 (A6 fallback) | — | — | **73** | 90 | -17 |
| 3 | Scoring Quantum | 78 | +2 | — | — | **80** | 90 | -10 |
| 4 | Prompts Engineering | 85 | +2 | +5 (forensic) | +3 (accessoires) | **90** | ✅ | 0 |
| 5 | Master Canvas | 66 | +4 | — | — | **70** | 90 | -20 |
| 6 | Oracle / Feedback | 62 | +3 | — | — | **65** | 90 | -25 |
| 7 | Fidelite Prompt-to-Pixel | 58 | +5 | +10 (Biometric God) | +5 (FLUX strength) | **78** | 90 | -12 |
| 8 | Calibration Matrix | 70 | +3 | — | +5 (FLUX recalib) | **78** | 90 | -12 |
| 9 | Degradation Gracieuse | 62 | +10 (A6) | — | — | **72** | 90 | -18 |
| 10 | Determinisme | 50 | +10 (A4 seeds) | — | — | **60** | 90 | -30 |
| 11 | Integrite Cross-Flow | 60 | +5 (A5) | — | — | **65** | 90 | -25 |
| 12 | Latence & Perf Percue | 60 | +8 (A7) | — | — | **68** | 90 | -22 |
| 13 | Precision Semantique | 78 | +2 | +8 (Biometric) | — | **88** | 90 | -2 |
| 14 | Perceived Speed UX | 58 | +8 (A7) | — | — | **66** | 90 | -24 |
| 15 | Character Lock | 25 | +15 (A2) | +10 (body inference) | — | **50** | 90 | -40 |
| 16 | Upscaling | 40 | +10 (A1 ESRGAN) | — | — | **50** | 90 | -40 |
| 17 | Auto-Pilot | 38 | +5 (A3, partiel) | — | — | **43** | 90 | -47 |

**Groupe B actuel : ~69/100** — C'est le groupe le plus faible. Axes 15, 16, 17 = catastrophiques.

### Groupe C — Securite, Performance, UX

| Axe | Nom | Score v2 | + Plan A | + Sessions | **Actuel** | Pour 90 | GAP |
|-----|-----|:--------:|:--------:|:----------:|:----------:|:-------:|:---:|
| F | Securite | 70 | +5 | — | **75** | 90 | -15 |
| G | UI/UX | 60 | +5 (A3, A8) | — | **65** | 90 | -25 |
| H | Backend↔Backend | 72 | +3 | +3 (forensic) | **78** | 90 | -12 |
| I | Frontend↔Backend | 70 | +3 | — | **73** | 90 | -17 |
| J | Frontend↔Frontend | 55 | +5 (A10) | — | **60** | 90 | -30 |
| K | Performance | 58 | +8 (A10) | — | **66** | 90 | -24 |
| L | Accessibilite | 53 | +8 (A8) | +2 (i18n) | **63** | 90 | -27 |
| M | i18n | 45 | +5 (A9) | +30 (W1-W4) | **80** | 90 | -10 |
| N | Themes | 22 | +5 (A11) | — | **27** | 90 | -63 |

**Groupe C actuel : ~65/100** — Axe N est un gouffre. L, J, G aussi.

---

## 3. RADIOGRAPHIE DES TROUS — TOP 15 PAR GAP

| Rang | Axe | Nom | Actuel | GAP | Categorie du probleme |
|:----:|-----|-----|:------:|:---:|----------------------|
| 1 | N | Themes | 27 | **-63** | Architecture lourde — CSS vars non connectees |
| 2 | 17 | Auto-Pilot | 43 | **-47** | Frontend wiring manquant (BU3) |
| 3 | 15 | Character Lock | 50 | **-40** | Cross-session profil incomplet |
| 4 | 16 | Upscaling | 50 | **-40** | ESRGAN integration incomplete |
| 5 | 10 | Determinisme | 60 | **-30** | Seeds codes mais hash insuffisant |
| 6 | J | Frontend↔Frontend | 60 | **-30** | God component residuel, state fragmentation |
| 7 | L | Accessibilite | 63 | **-27** | ARIA partiel, keyboard nav, screen reader |
| 8 | 6 | Oracle / Feedback | 65 | **-25** | Fonctionnel mais boucle feedback incomplete |
| 9 | G | UI/UX | 65 | **-25** | Polish manquant, micro-interactions |
| 10 | 14 | Perceived Speed UX | 66 | **-24** | Stages affichees mais UX skeleton partielle |
| 11 | K | Performance | 66 | **-24** | Bundle size, lazy loading partiel |
| 12 | 12 | Latence | 68 | **-22** | Timeout harmonization, cache |
| 13 | 1 | Pipeline Analysis | 70 | **-20** | Robustesse, validation input |
| 14 | 5 | Master Canvas | 70 | **-20** | Zone-based strength, edge blend |
| 15 | 9 | Degradation | 72 | **-18** | Ultra-fallback code mais coverage partielle |

---

## 4. STRATEGIE 68 → 90 : CE QU'IL FAUT FAIRE

### La mathematique
Score actuel = 68 (moyenne ponderee 37 axes).
Pour atteindre 90, il faut remonter ~22 points en moyenne.
Mais tous les axes ne pesent pas pareil — les axes "gouffre" (N=27, 17=43, 15=50, 16=50) tirent la moyenne vers le bas de facon disproportionnee.

**Strategie optimale : Remonter les pires axes en priorite (impact/effort maximum)**

---

### VAGUE S1 — "WIRE THE GAP" (les features DEJA codees mais non connectees)
**Effort: MOYEN | Impact: +8-10 pts globaux | Duree estimee: 1 session**

Ces features EXISTENT deja dans le code mais ne sont PAS fonctionnelles pour l'utilisateur :

#### S1.1 — Auto-Pilot Frontend Wiring (Axe 17 : 43→80)
**Le plus gros gain possible pour le moins d'effort.**
- Backend COMPLET (90%)
- AutoPilotBanner.tsx EXISTE
- VariantCarousel props DECLAREES
- **IL MANQUE** : EnhancementFlow wiring (state + SSE handler + onGenerateRemaining callback + re-deduction credits)
- Impact : +37 pts sur axe 17 → +2-3 pts globaux

#### S1.2 — Seeds & CoherentPrompt Deployment (Axes 10, 11 : 60→80 / 65→80)
- Code A4/A5 COMPLET
- Migration SQL EXISTE (`20260228_a4_a5_seeds_prompts_theme.sql`)
- **IL MANQUE** : Verifier que la migration est deployee en prod. Si non → la deployer
- Impact : +20 pts axe 10, +15 pts axe 11

#### S1.3 — Character Lock Verification (Axe 15 : 50→70)
- A2 charge le profil dans enhance-image
- Biometric God ajoute les garde-fous
- **IL MANQUE** : Verifier que le Settings UI persiste le profil cross-session ET que le profil est effectivement utilise dans le prompt final
- Risque : si la migration n'est pas deployee, rien ne marche

#### S1.4 — ESRGAN Integration Completion (Axe 16 : 50→75)
- A1 ajoute retry logic + HD badge
- callRealEsrganUpscale EXISTE avec retry 408/504/429/500+
- **IL MANQUE** : Verifier que l'upscaling est effectivement appele dans le flow, que le badge HD s'affiche, et que le fallback (pas d'upscaling) fonctionne

**Gain estime S1 : 68→76 (+8 pts)**

---

### VAGUE S2 — "POLISH & ROBUSTESSE" (quick wins sur axes moyens)
**Effort: FAIBLE-MOYEN | Impact: +6-8 pts | Duree estimee: 1 session**

#### S2.1 — Perceived Speed & Latence (Axes 12, 14 : 66-68→82)
- Ajouter des skeleton loaders plus granulaires sur la page Enhance
- Verifier que les stageLabels SSE (A7) sont affiches dans GenerationProgressView
- Ajouter un cache Supabase pour les donnees history (eviter re-fetch)
- Progress bar deterministe pendant scoring (au lieu de spinner generique)

#### S2.2 — Accessibilite Push (Axe L : 63→82)
- Completer les aria-labels sur TOUS les boutons d'action
- Keyboard navigation complete sur VariantCarousel (arrow keys, Enter pour selectionner)
- Focus trap dans les dialogs (BeforeAfterSlider, SuccessConfirmationDialog)
- Contrast ratio audit (WCAG AA minimum)
- Screen reader friendly: role="status" sur les scores, live regions sur les etapes

#### S2.3 — i18n Finalisation (Axe M : 80→90)
- Migrer les ~70 strings admin restantes (pages Admin, AdminDiagnostics, AdminOracle)
- Ou au minimum marquer les pages admin comme "en-only" avec un badge langue
- Verifier qu'aucune string user-facing n'est restee hardcodee (grep exhaustif)

#### S2.4 — UI/UX Polish (Axe G : 65→80)
- Micro-animations sur les transitions de score (count-up animation)
- Toast notifications coherentes (succes=vert, erreur=rouge, info=bleu)
- Empty states sur toutes les listes (history vide, variants vides)
- Confirmation dialog avant les actions destructives (supprimer historique)

#### S2.5 — Performance (Axe K : 66→80)
- Audit bundle size : verifier que les chunks sont bien splits (translations deja fait)
- Lazy load des composants lourds (AnalyticalBlocksDisplay, ScoreBreakdown)
- Image optimization : verifier que les images sont servies en WebP quand possible
- Debounce les sliders et inputs frequents

**Gain estime S2 : 76→83 (+7 pts)**

---

### VAGUE S3 — "DEEP PIPELINE" (axes techniques IA)
**Effort: ELEVE | Impact: +5-7 pts | Duree estimee: 1-2 sessions**

#### S3.1 — BU1 Naturalness Guard (Axes 7, 13 : 78-88→90)
Le plan correctif BU1 de l'audit est toujours NON APPLIQUE :
- Activer `detectOverProcessingWithGemini()` post-variant (existe, jamais appelee)
- Plafonner blur boost compound a +0.15
- Ajouter negatives anti-AI : 'over-sharpened edges', 'synthetic skin texture', 'AI-generated appearance'
- Preserver termes naturels en Creative (ambient_occlusion, subsurface_scattering)
→ C'est la derniere couche manquante pour que Biometric God atteigne son plein potentiel

#### S3.2 — Master Canvas Zone Completion (Axe 5 : 70→85)
- Zone-based strength (subject zone vs extension zone) est "partiel"
- Completer le gradient de transition 30px pour le outpainting
- Edge blend par categorie (deja dans EDGE_BLEND_MAP mais pas toujours applique)

#### S3.3 — Generation Robustesse (Axes 2, 9 : 72-73→85)
- Verifier que le ultra-fallback A6 (static recipes, -0.10 strength) fonctionne en cascade
- Ajouter circuit breaker si Replicate API down (fallback vers message utilisateur + refund auto)
- Rate limiter per-user pour eviter les abus de generation

#### S3.4 — Oracle Boucle Complete (Axe 6 : 65→80)
- L'Oracle fonctionne (BU5 corrige) mais la boucle de feedback est incomplete
- Verifier que les fixes Oracle (A/B/C) s'appliquent reellement aux generations suivantes
- Ajouter un historique des fixes appliques visible pour l'admin

**Gain estime S3 : 83→88 (+5 pts)**

---

### VAGUE S4 — "ARCHITECTURE UX" (les axes structurels lourds)
**Effort: ELEVE | Impact: +2-4 pts | Duree estimee: 1-2 sessions**

#### S4.1 — Themes "Theme Bridge" (Axe N : 27→60)
- C'est l'axe le plus bas (27/100) mais aussi le plus lourd a corriger
- Le probleme : CSS vars existent dans ThemeContext mais les composants utilisent Tailwind hardcode
- Option pragmatique : migrer les 10 composants les plus visibles de Tailwind → CSS vars
- P4 Kinetics : ajouter selecteur animation par section
- **ATTENTION** : cet axe seul pese peu dans la moyenne (1/37) → ne pas y passer trop de temps si l'objectif est 90

#### S4.2 — Frontend Architecture (Axe J : 60→75)
- Le God Component EnhancementFlow a 54+ useState — c'est un probleme structurel
- Quick win : extraire 2-3 custom hooks supplementaires (useVariantSelection, useAutoModeSelection)
- Pas un refactoring complet — juste decomposer les blocs logiques les plus denses

#### S4.3 — Securite Finale (Axe F : 75→85)
- Audit OWASP des inputs utilisateur (XSS sur les noms de fichiers uploaded?)
- Verifier que les rate limiters Supabase sont actifs
- CORS stricte, CSP headers (deja en partie fait)

#### S4.4 — Type Safety & Backend (Axes B, H : 75-78→85)
- Audit des `any` restants dans le codebase
- Verifier que les interfaces Gemini matchent exactement les reponses reelles
- Ajouter des Zod schemas pour la validation des reponses API

**Gain estime S4 : 88→90 (+2 pts)**

---

## 5. TABLEAU RECAPITULATIF — ROADMAP 68→90

| Vague | Nom | Effort | Impact Global | Score Apres |
|:-----:|-----|:------:|:-------------:|:-----------:|
| S1 | Wire the Gap | Moyen | +8 pts | **~76** |
| S2 | Polish & Robustesse | Faible-Moyen | +7 pts | **~83** |
| S3 | Deep Pipeline | Eleve | +5 pts | **~88** |
| S4 | Architecture UX | Eleve | +2 pts | **~90** |

### Priorite par rapport effort/impact

```
GAIN/EFFORT MAXIMUM (faire en premier):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
S1.1 Auto-Pilot wiring     → +37 pts sur 1 axe, code deja la
S1.2 Seeds deployment       → +20 pts sur 1 axe, migration existante
S2.3 i18n admin finalise    → +10 pts sur 1 axe, pattern deja maitrise
S2.2 Accessibilite push     → +19 pts sur 1 axe, travail mecanique

GAIN MOYEN / EFFORT MOYEN:
━━━━━━━━━━━━━━━━━━━━━━━━━
S2.1 Perceived Speed        → +16 pts sur 2 axes
S2.4 UI/UX Polish           → +15 pts sur 1 axe
S3.1 BU1 Naturalness Guard  → +12 pts sur 2 axes, impact qualite visible
S1.4 ESRGAN completion      → +25 pts sur 1 axe

GAIN FAIBLE / EFFORT ELEVE (faire en dernier):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
S4.1 Themes refactoring     → gros effort, 1 seul axe a 27
S4.2 Frontend architecture  → refactoring God Component
```

---

## 6. CE QU'ON A FAIT AUJOURD'HUI = ETAPES INTERMEDIAIRES

Pour repondre directement a ta question : **oui, le travail d'aujourd'hui etait intermediaire mais strategiquement necessaire.**

### i18n (W1-W4) = Prerequis pour axes M, L, G
- Sans i18n, l'axe M bloquait a 45 → impossible d'atteindre 90 global
- Le pattern est maintenant maitrise (135 cles, 6 langues) → finaliser les admin strings sera rapide
- L'accessibilite (L) depend aussi de l'i18n (aria-labels traduits)

### FLUX/Accessoires = Correction de regression
- Les contradictions entre sources auraient continue a generer des artefacts visuels
- Sans harmonisation, chaque generation creative aurait produit des accessoires indesirables
- C'etait un bug utilisateur actif → correction prioritaire

### Ce qu'on AURAIT PU faire a la place pour aller plus vite vers 90 :
1. **S1.1 Auto-Pilot wiring** — le gain le plus rapide (+37 pts sur 1 axe)
2. **S1.2 Seeds deployment** — verification + migration = +20 pts
3. **S3.1 BU1 Naturalness Guard** — correction du bug le plus critique

Mais la correction FLUX/Accessoires etait un bug actif que tu avais rapporte → c'etait la bonne priorite.

---

## 7. RECOMMANDATION POUR LA PROCHAINE SESSION

**Faire S1 + S2 en 1 session = 68→83 (+15 pts)**

C'est 80% du chemin vers 90, avec un effort raisonnable, parce qu'on CONNECTE des choses qui existent deja au lieu de coder du neuf.

Les axes les plus rentables a attaquer :
1. Auto-Pilot wiring (S1.1) — le code est LA, il faut juste le connecter
2. Verification deployments (S1.2, S1.3, S1.4) — verifier que ce qu'on a code tourne en prod
3. Accessibilite + Performance + i18n admin (S2) — travail mecanique, pattern connu

S3 et S4 viendront apres pour les derniers +7 pts vers 90.
