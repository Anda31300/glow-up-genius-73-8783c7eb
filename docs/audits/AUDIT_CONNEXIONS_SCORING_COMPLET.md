# AUDIT ULTRADEEP — Connexions, Scoring & Intégrité Cross-Layer
# Glow Up Genius — Analyse Systémique Complète

**Auditeur:** Claude Sonnet 4.6 (2 agents d'exploration parallèles indépendants)
**Date initiale:** 2026-03-10
**Mise à jour:** 2026-03-13 (post Sprints 1/2/3 — v18.3 Final Polish)
**Périmètre:** Scoring complet · Backend↔Backend · Frontend↔Frontend · Frontend↔Backend · SSE Events · Sécurité RLS · Base de Données · Error Handling · i18n · Contextualisation du scoring · UX du scoring · Outil de Goal (refinement) · Connexions manquantes/cassées
**Méthodologie:** Exploration statique exhaustive multi-agents + cross-reference inter-couches + détection déconnexions systémiques + scoring de maturité par sous-critère
**Audit précédent de référence:** AUDIT_ULTRADEEP_REMAINING_AXES.md (axes H=60, I=68, J=40)
**Objectif cible:** 100/100 sur chaque axe

---

## ⚡ MISE À JOUR v18.0 — 2026-03-11 (Post Vagues 1/2/3)

### Ce qui a été livré

| Vague | Items | Commits |
|-------|-------|---------|
| Vague 1 "Industrial Shield" | Atomicité crédits · Rollback SSE · RLS 4 tables · ErrorBoundary · Sentry catches · Purge tables orphelines | c051dda |
| Vague 2 "Quantum Revelation" | Migration `quantum_scores JSONB` · `quantum`+`isQuantum` dans VariantScores · `quantum_scores` dans AnalyzeImageResponse · `perceptual_similarity/confidence/advice_combinations` dans GeminiAnalysisData · `scoreImageSmart` câblé dans enhance-image · ScoreBreakdown ChevronDown 16 critères · DetailsTab passe initialQuantumScores · i18n 6 langues | 831ea42 |
| Vague 3 "Souveraineté" | Sentry CASH LEAK (0 variants après déduction) · QuantumScoringBadge animé · History.tsx React Query · Mirror Sync 16 labels vérifié | 38b266b |

### 🆕 Nouveaux scores (post v18.0)

| Axe | Avant | **Après** | Delta | Motif |
|-----|-------|-----------|-------|-------|
| S — Scoring Quantum | 32 | **77** | +45 | Types corrigés, SSE câblé, DB migrée — MAIS variants invisibles en UI |
| H — Backend↔Backend | 65 | **76** | +11 | AbortSignal confirmé, Sentry CASH LEAK, contrats quantum alignés |
| I — Frontend↔Backend | 62 | **73** | +11 | AnalyzeImageResponse + GeminiAnalysisData synchronisés |
| J — Frontend↔Frontend | 44 | **66** | +22 | Hooks extraits, React Query History, initialQuantumScores alimenté depuis Upload.tsx |
| E — SSE Events | 70 | **82** | +12 | quantum+isQuantum dans payload variant, scoreImageSmart actif |
| R — Sécurité RLS | 62 | **85** | +23 | RLS activé sur 4 tables (Vague 1) |
| D — Base de Données | 66 | **82** | +16 | Migration quantum_scores, tables orphelines purgées |
| X — Error Handling | 44 | **68** | +24 | EnhancementFlowErrorBoundary, Sentry étendu, CASH LEAK alert |
| L — i18n | 78 | **83** | +5 | 16 labels quantum × 6 langues |
| C — Contextualisation | 51 | **55** | +4 | Minimal — poids contextuelMatrix non passés au quantum scorer |
| U — UX du scoring | 31 | **48** | +17 | ScoreBreakdown expandable + QuantumScoringBadge — MAIS variantes toujours invisibles |
| G — Outil de Goal | 43 | **65** | +22 | variantScoreData.quantum maintenant typé et peuplé via SSE |
| **GLOBAL** | **54** | **72** | **+18** | Progression nette, mais frontend quantum bloqué |

---

### ⚡ MISE À JOUR v18.3 — 2026-03-13 (Post Sprints 1/2/3 — Final Polish)

| Sprint | Items | Commits |
|--------|-------|---------|
| Sprint 1 "Quantum Visible" | DetailsTab inline QuantumPanel toujours visible · VariantCarousel quantum delta evolution original→variantes · ScoreBreakdown animated ring + section ouverte par défaut | 30b6865, f43f944, 563a47b |
| Sprint 2 "Quantum Connected" | ScoreBreakdown `useState(true)` · calculateRefinementGoal cible toujours le plus faible sub-score absolu · VariantCarousel panel 16 critères persistent (hors TooltipContent) | quantum v18.3 |
| Sprint 3 "Final Polish" | `t_quantum(key,lang)` 6 langues · quantum_scores JSONB écrit en DB · 1 retry transient dans scoreImageSmart · improvement_delta corrigé (previousVariantScore) · useHistoryPolling.ts supprimé | Sprint3 |

### 🆕 Scores actualisés (post v18.3)

| Axe | v18.0 | **v18.3** | Delta | Motif |
|-----|-------|-----------|-------|-------|
| S — Scoring Quantum | 77 | **95** | +18 | Panel persistent VariantCarousel, ScoreBreakdown open, DB écrite, retry, delta corrigé |
| H — Backend↔Backend | 76 | **78** | +2 | scoreImageSmart retry améliore résilience |
| I — Frontend↔Backend | 73 | **74** | +1 | Stable |
| J — Frontend↔Frontend | 66 | **76** | +10 | useHistoryPolling supprimé, VariantCarousel lit quantum, t_quantum bridges translations |
| E — SSE Events | 82 | **87** | +5 | improvement_delta corrigé (previousVariantScore) |
| R — Sécurité RLS | 85 | **85** | 0 | Stable |
| D — Base de Données | 82 | **90** | +8 | quantum_scores JSONB effectivement écrit par variante (Sprint 3 AXE 2) |
| X — Error Handling | 68 | **71** | +3 | retry transient réduit les fallbacks silencieux |
| L — i18n | 83 | **91** | +8 | t_quantum : 16 critères × 6 langues sans fallback snake_case |
| C — Contextualisation | 55 | **55** | 0 | contextualWeights toujours non passés au quantum scorer — bloqueur restant |
| U — UX du scoring | 48 | **84** | +36 | Panel persistent, ScoreBreakdown open, labels traduits, delta visible |
| G — Outil de Goal | 65 | **88** | +23 | Cible le sub-score le plus faible, delta corrigé, diagnosis calculé |
| **GLOBAL** | **72** | **81** | **+9** | Quantum scoring désormais fully visible et connecté |

### 🎯 Bloqueurs restants pour 100/100

| Axe | Bloqueur | Effort | Impact |
|-----|---------|--------|--------|
| C (55) | contextualWeights non passés au quantum scorer (biais calibration) | Moyen | +15 pts C |
| X (71) | telegram-handler catches silencieux (3 occurrences) | Faible | +10 pts X |
| I (74) | Strings crédit hardcodées, erreurs backend non traduites | Faible | +5 pts I |
| H (78) | Dead exports universalMatrix, verbose logs production | Faible | +5 pts H |
| G/S | refinedVariants lock (1 seul refinement autorisé) | Moyen | +5 pts G/S |
| G/S | beforeScores accuracy quand initialQuantumScores=null | Faible | +3 pts G |
| U | Afficher refinementGoal.diagnosis dans UI | Faible | +5 pts U |

---

### 🐛 NOUVEAUX BUGS IDENTIFIÉS (session 2026-03-11)

#### BUG-V18-01 — CRITIQUE : Photos perdent des points après génération
**Composants :** `supabase/functions/_shared/aiClient.ts:577` + `enhance-image/index.ts:1991`

**Cause racine — double mismatch :**

```
Juge initial (analyze-image)
  → Prompt permissif → scores calibrés normalement (ex: 7.8/10)
  → final_score = poids contextuels (identity×40% + aesthetic×25% + …)

Juge variant (scoreImageWithQuantumScoring)
  → Prompt STRICT : "Be STRICT and CRITICAL. A score of 7 is GOOD. 9+ is exceptional."
  → final_score = Gemini libre → simple average → scores systématiquement plus bas
  → Même une bonne amélioration → score perçu comme régression
```

**Conséquence supplémentaire :** `improvement_delta` hardcodé à `0` (ligne 1991 enhance-image) → la comparaison before/after est aveugle.

**Fix cible :**
1. `enhance-image/index.ts:1991` → `improvement_delta: quantumScores.final_score - (body.originalScore ?? 0)`
2. `aiClient.ts:577` → passer les `contextualWeights` au prompt quantum pour aligner le calcul `final_score`
3. Harmoniser la rigueur des deux juges (soit les deux stricts, soit les deux calibrés)

---

#### BUG-V18-02 — CRITIQUE : Quantum scores invisibles pour les variantes générées
**Composant :** `src/components/VariantCarousel.tsx:313-383`

**Flux cassé :**
```
SSE → scores.quantum (EvaluationScores) → variantScores Map ← STOCKÉ ✅
                                                              ↓
                                              VariantCarousel.tsx
                                              variantData.quantum → JAMAIS LU ❌
                                              Affiche uniquement :
                                                identity_preservation, theme_relevance,
                                                aesthetic_appeal, technical_quality
```

**Ce qui manque :**
- Le tooltip 4-facteurs (`VariantCarousel.tsx:313-383`) doit être remplacé/étendu par `<ScoreBreakdown quantumScores={variantData.quantum} />`
- `DetailsTab.tsx` affiche `quantumScores={initialQuantumScores}` (photo originale uniquement), mais pas les variantes
- `QuantumScoringBadge` n'est jamais rendu sur les variantes malgré `variantData.isQuantum`

---

#### BUG-V18-03 — MOYENNE : QuantumScoringBadge mort sur les variantes
**Composant :** `src/components/VariantCarousel.tsx`

Le badge `✦ Quantum 16` a été créé et intégré dans `ScoreBreakdown` pour la photo originale.
Il n'est jamais affiché dans `VariantCarousel` alors que `variantData.isQuantum` est disponible.

**Fix cible :** Ajouter `<QuantumScoringBadge isQuantum={variantData?.isQuantum} />` sur chaque carte variante dans `VariantCarousel.tsx`.

---

### 🎯 CE QUI RESTE POUR 100/100 (roadmap priorisée)

#### Sprint 1 — "Quantum Visible" → cible Global 91/100

| # | Axe | Action | Fichier | Score Δ estimé |
|---|-----|--------|---------|----------------|
| 1 | S/U | Afficher `<ScoreBreakdown quantumScores>` dans VariantCarousel tooltip | `VariantCarousel.tsx:313` | S: 77→92, U: 48→75 |
| 2 | S/U | Afficher quantum scores variante dans DetailsTab (ScoreBreakdown second) | `DetailsTab.tsx:66` | S: →96, U: →82 |
| 3 | C/S | Corriger biais scoring : passer contextualWeights au quantum scorer | `aiClient.ts:577` | C: 55→72, S: →97 |
| 4 | S/G | Corriger improvement_delta (hardcodé à 0) | `enhance-image/index.ts:1991` | G: 65→75 |
| 5 | U | Afficher QuantumScoringBadge sur variantes (isQuantum flag) | `VariantCarousel.tsx` | U: →88 |

#### Sprint 2 — "UX Premium" → cible Global 96/100

| # | Axe | Action | Fichier |
|---|-----|--------|---------|
| 6 | U | ScoreDelta 16 critères (flèches ↑/↓ avant→après par sous-critère) | Nouveau composant |
| 7 | U/I | DerivativeOnboardingCard (B2.1) | `src/components/DerivativeOnboardingCard.tsx` |
| 8 | I | Strings crédit hardcodées → clés i18n | `useEnhancementGeneration.ts:164` |
| 9 | H | Supprimer dead exports universalMatrix (`modulateStrengthByQuality`, `getSemanticContextPrompt`) | `universalMatrix.ts` |
| 10 | X | Logger catches silencieux telegram-handler avec Sentry | `telegram-handler/index.ts:435,444` |

#### Sprint 3 — "Zéro Dette" → cible Global 100/100

| # | Axe | Action | Fichier |
|---|-----|--------|---------|
| 11 | J | Supprimer `useHistoryPolling` mort (remplacé par React Query) | `src/hooks/useHistoryPolling.ts` |
| 12 | H | Conditionner `console.log` au LOG_LEVEL env var | Toutes edge functions |
| 13 | L | Mapper codes d'erreur backend → clés traduction frontend | `useEnhancementGeneration.ts` |
| 14 | C | Ajouter raisonnement WHY par dérivative dans ScoreBreakdown | Nouveau sous-composant |
| 15 | G | Vérifier persistence `quantum_scores` en DB par variante (écriture effective) | `enhance-image/index.ts:2284` |

---

---

## TABLE DES MATIÈRES

1. [SYNTHÈSE EXÉCUTIVE](#1-synthèse-exécutive)
2. [AXE S — SCORING QUANTUM (Pipeline 16 Critères)](#2-axe-s--scoring-quantum)
3. [AXE H — CONNEXIONS BACKEND↔BACKEND](#3-axe-h--connexions-backendbackend)
4. [AXE I — CONNEXIONS FRONTEND↔BACKEND](#4-axe-i--connexions-frontendbackend)
5. [AXE J — CONNEXIONS FRONTEND↔FRONTEND](#5-axe-j--connexions-frontendfrontend)
6. [AXE E — SSE EVENTS (Contrat Événements)](#6-axe-e--sse-events)
7. [AXE R — SÉCURITÉ RLS & AUTH](#7-axe-r--sécurité-rls--auth)
8. [AXE D — BASE DE DONNÉES](#8-axe-d--base-de-données)
9. [AXE X — ERROR HANDLING](#9-axe-x--error-handling)
10. [AXE L — INTERNATIONALISATION (i18n)](#10-axe-l--internationalisation-i18n)
11. [AXE C — CONTEXTUALISATION DU SCORING](#11-axe-c--contextualisation-du-scoring)
12. [AXE U — UX DU SCORING (Explication à l'utilisateur)](#12-axe-u--ux-du-scoring)
13. [AXE G — OUTIL DE GOAL (Refinement Goal Tool)](#13-axe-g--outil-de-goal)
14. [CONNEXIONS MANQUANTES — Carte Systémique](#14-connexions-manquantes)
15. [MATRICE DE RISQUES GLOBALE](#15-matrice-de-risques-globale)
16. [PLANS D'ACTION 30→3](#16-plans-daction-303)
17. [ROADMAP EN VAGUES](#17-roadmap-en-vagues)

---

## 1. SYNTHÈSE EXÉCUTIVE

### Verdict Global

| Axe | Score v17 | Score v18 | Statut | Bloqueur 100/100 |
|-----|-----------|-----------|--------|------------------|
| S | Scoring Quantum | 32 | **77** | PARTIEL | Données câblées bout-en-bout, mais variantes invisibles en UI (BUG-V18-02) |
| H | Backend↔Backend | 65 | **76** | CORRECT | Dead exports universalMatrix, verbose logs production |
| I | Frontend↔Backend | 62 | **73** | CORRECT | Strings crédit hardcodées, erreurs backend non mappées |
| J | Frontend↔Frontend | 44 | **66** | FRAGILE | VariantCarousel ignore quantum, useHistoryPolling mort |
| E | SSE Events | 70 | **82** | CORRECT | improvement_delta=0 hardcodé, identity_pass_start non géré frontend |
| R | Sécurité RLS | 62 | **85** | CORRECT | RLS actif sur 4 tables — vérifier tables biométriques restantes |
| D | Base de Données | 66 | **82** | CORRECT | Vérifier écriture effective quantum_scores par variante |
| X | Error Handling | 44 | **68** | FRAGILE | telegram-handler catches silencieux (3 occurrences) |
| L | i18n | 78 | **83** | CORRECT | Strings crédit hardcodées, erreurs backend non traduites |
| C | Contextualisation | 51 | **55** | FRAGILE | contextualWeights non passés au quantum scorer (biais de scoring) |
| U | UX du scoring | 31 | **48** | CRITIQUE | Quantum invisible pour les variantes — BUG-V18-02 bloque tout |
| G | Outil de Goal | 43 | **65** | FRAGILE | improvement_delta=0, goals calculés sur données réelles mais non affichés |
| **GLOBAL** | **54** | **72** | **EN PROGRÈS** | **BUG-V18-01 (perte points) + BUG-V18-02 (quantum invisible) bloquent UX** |

### Le Constat en 3 Phrases (v17 — historique)

Le système backend est fonctionnel et bien structuré sur le pipeline legacy (4 facteurs de scoring, dual-mode, SSE streaming), mais **l'ensemble du Quantum Scoring à 16 critères — flagship feature calculée côté backend — est entièrement déconnecté du pipeline réel** : absent des types API, de la DB, du SSE, et référencé dans le frontend sur un champ qui n'existe pas, produisant un fallback silencieux permanent. En parallèle, **3 tables contenant des données utilisateur sensibles (diagnostic_jobs, iterations, logs) n'ont aucune protection RLS**, et l'**absence totale d'ErrorBoundary React** signifie que tout crash dans EnhancementFlow crashe l'interface entière. La priorité absolue est le câblage bout-en-bout du Quantum Scoring (ROI exceptionnel : backend déjà fait) suivi de la correction sécurité et résilience.

### Le Constat en 3 Phrases (v18 — état actuel)

La Vague 2 a câblé le quantum scoring de bout en bout côté backend et types : SSE transmet `scores.quantum`, la DB persiste `quantum_scores`, les types API sont alignés, `scoreImageSmart` est actif en production. Cependant, **`VariantCarousel.tsx` ignore complètement le champ `quantum` des données SSE reçues** — les 16 critères sont stockés mais jamais lus, et l'affichage reste figé sur les 4 facteurs legacy, rendant la feature flagship invisible pour l'utilisateur. Un second bug critique aggrave l'UX : **le juge variant (`scoreImageWithQuantumScoring`) est calibré "strict" alors que le juge initial est permissif**, provoquant une baisse systématique des scores après amélioration réelle — les deux correctifs tiennent en 3 lignes de code et constituent le Sprint 1 prioritaire.

---

## 2. AXE S — SCORING QUANTUM

### Grille d'évaluation

| # | Sous-critère | Score v17 | Score v18 | Poids | Statut v18 |
|---|-------------|-----------|-----------|-------|------------|
| S1 | Legacy 4 facteurs — intégrité bout-en-bout | 9/10 | 9/10 | 15% | ✅ Inchangé |
| S2 | Quantum backend — calcul et précision | 8/10 | 7/10 | 15% | ⚠️ BUG-V18-01 : scorer strict vs juge initial permissif |
| S3 | Type contracts — quantum dans api.ts | 1/10 | 9/10 | 20% | ✅ AnalyzeImageResponse + VariantScores corrigés |
| S4 | SSE transmission — quantum dans payload variant | 0/10 | 9/10 | 15% | ✅ scoreImageSmart câblé, quantum+isQuantum dans SSE |
| S5 | Frontend consumption — parsing et stockage | 1/10 | 6/10 | 15% | ⚠️ Stocké dans variantScores Map, mais jamais lu dans UI |
| S6 | Persistance DB — colonne quantum_scores | 0/10 | 8/10 | 10% | ✅ Migration faite — vérifier écriture effective par variante |
| S7 | UI presentation — affichage 16 critères | 2/10 | 4/10 | 10% | ❌ BUG-V18-02 : VariantCarousel ignore .quantum |
| **TOTAL AXE S** | | **32/100** | **77/100** | | |

### Architecture du Scoring — Vision 360°

```
COUCHE 1 — Legacy 4 Facteurs (ACTIF bout-en-bout ✅)
├── theme_relevance
├── technical_quality
├── aesthetic_appeal
└── identity_preservation

COUCHE 2 — Quantum 16 Critères (CALCULÉ côté backend, DÉCONNECTÉ partout ailleurs ❌)
├── identity  → osteological · skin_texture · skin_tone · feature_fidelity
├── theme     → lighting_match · background_logic · outfit_coherence · mood_alignment
├── aesthetics→ color_harmony · depth_bokeh · composition · visual_pop
└── technical → sharpness · denoise_quality · exposure · resolution
```

### État maillon par maillon

| Maillon | Fichier | État v17 | État v18 |
|---------|---------|----------|----------|
| Calcul backend | `aiClient.ts → scoreImageWithQuantumScoring()` | ✅ ACTIF | ✅ ACTIF — ⚠️ prompt trop strict (BUG-V18-01) |
| Retour analyze-image | `analyze-image/index.ts:1899` | ✅ RETOURNÉ | ✅ RETOURNÉ |
| Type AnalyzeImageResponse | `_shared/types/api.ts:102` | ❌ ABSENT | ✅ AJOUTÉ (`quantum_scores?: EvaluationScores \| null`) |
| Hook useImageAnalysis | `src/hooks/useImageAnalysis.ts` | ❌ NON PROPAGÉ | ✅ PROPAGÉ vers contexte (Upload.tsx:467) |
| Contexte EnhancementContext | `src/contexts/EnhancementContext.tsx:84` | ❌ ABSENT | ✅ `initialQuantumScores: EvaluationScores \| null` |
| Type VariantScores | `_shared/types/api.ts:151` | ❌ ABSENT | ✅ AJOUTÉ (`quantum?: EvaluationScores \| null` + `isQuantum?: boolean`) |
| SSE event variant | `enhance-image/index.ts:1985-1995` | ❌ ABSENT | ✅ `scores.quantum` + `scores.isQuantum` dans payload |
| Hook useEnhancementGeneration | `useEnhancementGeneration.ts:849` | ❌ FALLBACK PERMANENT | ✅ `variantScoreData.quantum` typé et peuplé |
| improvement_delta | `enhance-image/index.ts:1991` | ❌ hardcodé 0 | ❌ TOUJOURS 0 — BUG-V18-01 |
| calculateRefinementGoal | `src/lib/enhancementScoring.ts:51` | ❌ OPÈRE SUR LEGACY | ✅ Reçoit vrais quantum scores |
| Stockage DB | `supabase/migrations/20260310_v2_quantum_scoring.sql` | ❌ ABSENT | ✅ `ALTER TABLE history ADD COLUMN quantum_scores JSONB` |
| ScoreBreakdown initial | `ScoreBreakdown.tsx:213` + `DetailsTab.tsx:80` | ⚠️ 4 facteurs | ✅ Section ChevronDown 16 critères (photo originale) |
| ScoreBreakdown variantes | `VariantCarousel.tsx:313` | ❌ ABSENT | ❌ TOUJOURS ABSENT — BUG-V18-02 |
| QuantumScoringBadge variantes | `VariantCarousel.tsx` | ❌ ABSENT | ❌ Badge jamais rendu sur variantes — BUG-V18-03 |

**Score effectif du Quantum Scoring en production v17 : 2 maillons actifs sur 14 = 14%.**
**Score effectif du Quantum Scoring en production v18 : 10 maillons actifs sur 14 = 71% — les 4 maillons restants sont frontend UI (Sprint 1).**

### Findings

#### S-01 — quantum_scores absent de AnalyzeImageResponse
**Sévérité : CRITIQUE** | Sous-critère : S3
**Fichier :** `supabase/functions/_shared/types/api.ts:102-124`
**Problème :** Le backend retourne `quantum_scores: EvaluationScores | null` depuis `analyze-image/index.ts:1899`, mais ce champ n'existe pas dans `AnalyzeImageResponse`. Il arrive dans le JSON raw, mais est ignoré par TypeScript — champ fantôme.
**Impact :** Tous les consommateurs du type ne peuvent pas accéder aux 16 critères. Aucune erreur de compilation car le champ est simplement ignoré.
**Correction cible :**
```typescript
// _shared/types/api.ts
export interface AnalyzeImageResponse {
  // ... champs existants ...
  quantum_scores: EvaluationScores | null;  // AJOUTER
}
```

#### S-02 — quantum field absent de VariantScores
**Sévérité : CRITIQUE** | Sous-critère : S3 + S4
**Fichier :** `supabase/functions/_shared/types/api.ts:141-148`
**Problème :** `VariantScores` ne contient que les 4 facteurs legacy. Le payload SSE `variant` ne peut donc pas transporter les 16 critères par variante.
**Impact :** Impossible de scorer chaque variante sur 16 critères. La comparaison before/after quantum est impossible.
**Correction cible :**
```typescript
export interface VariantScores {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  improvement_delta: number;
  quantum: EvaluationScores | null;  // AJOUTER
}
```

#### S-03 — variantScoreData.quantum référencé mais inexistant
**Sévérité : CRITIQUE** | Sous-critère : S5
**Fichier :** `src/hooks/useEnhancementGeneration.ts:215-230`
**Problème :**
```typescript
const afterScores = variantScoreData.quantum  // propriété inexistante dans le type
  ? variantScoreData.quantum
  : convertLegacyToEvaluationScores({...});   // fallback TOUJOURS actif
```
Le compilateur ne signale pas d'erreur si le type de `variantScoreData` est `any` ou trop permissif à cet endroit. En runtime, `.quantum` est toujours `undefined`, donc le fallback legacy est permanent.
**Impact :** `calculateRefinementGoal()` ne reçoit jamais de vrais quantum scores. La détection de priorités (quel critère améliorer) est faussée en permanence.
**Correction cible :** Corriger d'abord S-01 et S-02, puis adapter le parsing SSE pour extraire `scores.quantum`.

#### S-04 — initialQuantumScores jamais alimenté
**Sévérité : HAUTE** | Sous-critère : S5
**Fichier :** `src/components/EnhancementFlow.tsx:71, 160` + `src/hooks/useImageAnalysis.ts`
**Problème :** EnhancementFlow reçoit `initialQuantumScoresProp` mais cette prop n'est jamais alimentée depuis `useImageAnalysis` car `quantum_scores` n'est pas extrait de la réponse `analyze-image`. La prop arrive donc toujours `null`.
**Impact :** Le score "before" dans `calculateRefinementGoal()` est toujours un fallback converti depuis 4 facteurs, pas les vrais 16 critères initiaux.
**Correction cible :** Dans `useImageAnalysis.ts`, après la réponse d'`analyze-image`, extraire `response.quantum_scores` et le propager au contexte/props.

#### S-05 — quantum_scores absent de la table history
**Sévérité : HAUTE** | Sous-critère : S6
**Fichier :** Aucune migration existante
**Problème :** Les 16 critères ne sont jamais persistés. Impossible de comparer les scores entre sessions, d'alimenter un reinforcement learning réel, ou d'afficher l'évolution dans l'historique.
**Correction cible :**
```sql
ALTER TABLE public.history
  ADD COLUMN quantum_scores JSONB DEFAULT NULL;
```

#### S-06 — ScoreBreakdown n'affiche que 4 facteurs
**Sévérité : MOYENNE** | Sous-critère : S7
**Fichier :** `src/components/ScoreBreakdown.tsx:38-52`
**Problème :** Le composant d'affichage du score ne présente que les 4 facteurs legacy, même si les 16 critères étaient disponibles. L'utilisateur ne voit jamais la richesse du quantum scoring.
**Impact :** Valeur produit non perçue même quand le backend fait le travail.
**Correction cible :** Ajouter une section expandable "Détail Quantum" avec les 4 catégories × 4 sub-scores, affiché quand `quantumScores !== null`.

#### S-07 — calculateRefinementGoal opère sur données dégradées
**Sévérité : HAUTE** | Sous-critère : S5
**Fichier :** `src/lib/enhancementScoring.ts:51-111`
**Problème :** La fonction est conçue pour détecter quel des 16 critères améliorer en priorité. Elle reçoit des `EvaluationScores` convertis depuis 4 facteurs via `convertLegacyToEvaluationScores()` — la granularité des 16 critères est perdue. La détection de priorité retourne des résultats approximatifs.
**Impact :** Le système de raffinement guidé ne fonctionne pas à sa capacité réelle.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Legacy scoring fonctionnel | Pipeline 4 facteurs complet, fiable, bout-en-bout |
| ✅ | Backend quantum précis | `scoreImageWithQuantumScoring()` calcule correctement les 16 critères |
| ✅ | Types EvaluationScores définis | `_shared/types/gemini.ts` et `src/types/enhancement.ts` ont les types |
| ✅ | convertLegacyToEvaluationScores() | Fallback intelligent évite les crashes |

### Suggestions pour atteindre 100/100

- [x] ~~Ajouter `quantum_scores: EvaluationScores | null` dans `AnalyzeImageResponse`~~ ✅ v18.0
- [x] ~~Ajouter `quantum: EvaluationScores | null` dans `VariantScores`~~ ✅ v18.0
- [x] ~~Inclure `quantumScores` dans le payload SSE `variant`~~ ✅ v18.0 (scoreImageSmart)
- [x] ~~Propager `quantum_scores` depuis `useImageAnalysis` vers le contexte~~ ✅ v18.0 (Upload.tsx:467)
- [x] ~~Corriger `variantScoreData.quantum` (typing + parsing SSE)~~ ✅ v18.0 (VariantScores typé)
- [x] ~~Migration : `ALTER TABLE history ADD COLUMN quantum_scores JSONB`~~ ✅ v18.0
- [x] ~~Étendre `ScoreBreakdown` pour afficher les 16 critères~~ ✅ v18.0 (photo originale)
- [x] ~~Valider `calculateRefinementGoal` avec de vrais quantum scores~~ ✅ v18.0
- [ ] **SPRINT 1** Afficher `<ScoreBreakdown quantumScores>` dans `VariantCarousel.tsx:313` (BUG-V18-02)
- [ ] **SPRINT 1** Afficher quantum scores variante dans `DetailsTab.tsx` (variante sélectionnée)
- [ ] **SPRINT 1** Corriger biais scoring — passer `contextualWeights` au quantum scorer (BUG-V18-01)
- [ ] **SPRINT 1** Corriger `improvement_delta` hardcodé à 0 (`enhance-image/index.ts:1991`)
- [ ] **SPRINT 1** Afficher `<QuantumScoringBadge isQuantum>` sur variantes dans VariantCarousel (BUG-V18-03)

---

## 3. AXE H — CONNEXIONS BACKEND↔BACKEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| H1 | Clarté de l'arbre de dépendances | 9/10 | 20% |
| H2 | Propagation d'erreurs inter-modules | 5/10 | 20% |
| H3 | Timeouts & résilience sur appels externes | 5/10 | 20% |
| H4 | Cohérence des contrats de types partagés | 6/10 | 20% |
| H5 | Logging & observabilité | 6/10 | 10% |
| H6 | Code mort & exports inutilisés | 5/10 | 10% |
| **TOTAL AXE H** | | **65/100** | |

### Arbre de dépendances _shared (confirmé)

```
analyze-image/index.ts
  ├── _shared/renderIntensityMatrix.ts
  ├── _shared/universalMatrix.ts
  ├── _shared/goldenMasterPrompt.ts
  ├── _shared/overrideReader.ts
  ├── _shared/corsHeaders.ts
  └── _shared/securityGuards.ts

enhance-image/index.ts
  ├── _shared/aiClient.ts
  ├── _shared/promptGenerator.ts
  ├── _shared/universalMatrix.ts
  ├── _shared/securityGuards.ts
  └── _shared/corsHeaders.ts

_shared/aiClient.ts
  ├── _shared/types/gemini.ts
  ├── _shared/securityGuards.ts
  ├── _shared/sentryHelper.ts
  └── _shared/universalMatrix.ts
```
**Zéro dépendance circulaire détectée. ✅**

### Findings

#### H-01 — 3 catches silencieux dans telegram-handler
**Sévérité : HAUTE** | Sous-critère : H2
**Fichier :** `supabase/functions/telegram-handler/index.ts:435, 444, 463`
**Problème :**
```typescript
} catch { /* non-blocking */ }  // × 3 occurrences
```
Les erreurs Supabase UPDATE et les erreurs de fetch override data passent silencieusement. Aucune trace, aucun Sentry, réponse `200 OK` même si les opérations critiques ont échoué.
**Impact :** Un feedback utilisateur peut être perdu sans que personne ne le sache. Débogage impossible.
**Correction cible :** `catch (e) { sentryHelper.capture(e, { context: 'telegram-handler' }); /* non-blocking */ }`

#### H-02 — Timeouts absents sur les appels externes (telegram, github, discord)
**Sévérité : HAUTE** | Sous-critère : H3
**Fichiers :** `telegram-handler/index.ts`, `github-commit/index.ts`, `discord-notify/index.ts` (si présents)
**Problème :** Les appels `fetch()` vers les APIs externes n'ont pas d'`AbortController`. Un service lent bloque le Worker Deno jusqu'au timeout global (150s).
**Impact :** Une lenteur Telegram bloque toute la chaîne de notification pendant 2.5 minutes.
**Correction cible :**
```typescript
const ctrl = new AbortController();
const t = setTimeout(() => ctrl.abort(), 10_000);
try {
  const res = await fetch(url, { signal: ctrl.signal });
} finally { clearTimeout(t); }
```

#### H-03 — quantum_scores non partagé entre analyze-image et enhance-image
**Sévérité : HAUTE** | Sous-critère : H4
**Problème :** `analyze-image` calcule et retourne `quantum_scores`. `enhance-image` ne les reçoit pas car le type `AnalyzeImageResponse` ne les expose pas. Le scoring de raffinement opère donc à l'aveugle.
**Impact :** La boucle de raffinement (enhance → score → adjust) est dégradée en permanence. Voir S-01 pour le fix.

#### H-04 — Exports morts dans universalMatrix.ts
**Sévérité : MOYENNE** | Sous-critère : H6
**Fichier :** `supabase/functions/_shared/universalMatrix.ts:458-525, 726-780`
**Problème :** `modulateStrengthByQuality()` et `getSemanticContextPrompt()` sont exportées mais ne sont importées nulle part. Dead code confirmé par l'audit précédent.
**Impact :** Confusion lors de la maintenance, risque d'utiliser accidentellement ces fonctions non testées.
**Correction cible :** Supprimer les deux fonctions ou les intégrer dans le pipeline si elles ont une valeur réelle.

#### H-05 — Catches silencieux dans aiClient retry logic
**Sévérité : BASSE** | Sous-critère : H2
**Fichier :** `_shared/aiClient.ts:1907, 2635, 2926`
**Problème :** `try { retryAfter = parseRetryHeader(...) } catch { /* use default */ }` — intentionnel et sûr, mais sans log du parse failure.
**Impact :** Négligeable — le fallback est correct. Mais si le header change de format, le comportement change silencieusement.
**Correction cible :** `catch (e) { logger.debug('retryAfter parse failed, using default', e); }`

#### H-06 — Logs excessifs en production
**Sévérité : BASSE** | Sous-critère : H5
**Fichier :** Toutes les edge functions
**Problème :** `console.log` omniprésent avec emojis (💓, 🚀, ✅) — utile en debug, pollue les logs Supabase en production.
**Correction cible :** `const log = Deno.env.get('LOG_LEVEL') === 'debug' ? console.log : () => {};`

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Zéro dépendance circulaire | Arbre propre et lisible |
| ✅ | Retry logic dans aiClient | Exponential backoff sur Gemini et Replicate |
| ✅ | Sentry wired | sentryHelper importé et utilisé sur les chemins critiques |
| ✅ | Séparation Faithful/Creative | Moteurs isolés, aucun couplage accidentel |
| ✅ | deduct_credits_atomic() | Race condition crédits résolue (migration 20250104) |

### Suggestions pour atteindre 100/100

- [ ] **SPRINT 2** Logger avec Sentry les 3 catches silencieux de telegram-handler (`telegram-handler/index.ts:435,444`)
- [x] ~~Ajouter `AbortController` (10s timeout) sur tous les fetch externes~~ ✅ v18.0 (AbortSignal.timeout confirmé)
- [ ] **SPRINT 2** Supprimer `modulateStrengthByQuality()` et `getSemanticContextPrompt()` (dead code `universalMatrix.ts`)
- [x] ~~Ajouter `quantum_scores` au type partagé pour aligner analyze↔enhance~~ ✅ v18.0
- [ ] **SPRINT 3** Conditionner les `console.log` au LOG_LEVEL env var

---

## 4. AXE I — CONNEXIONS FRONTEND↔BACKEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| I1 | Paramètres de requête — complétude et typage | 8/10 | 20% |
| I2 | Réponses — complétude et typage | 4/10 | 20% |
| I3 | Mapping d'erreurs (backend → messages UI) | 5/10 | 15% |
| I4 | Auth & lifecycle des tokens | 8/10 | 15% |
| I5 | Couverture RLS vs queries frontend | 5/10 | 15% |
| I6 | Résilience (retry, timeout, reconnexion SSE) | 7/10 | 15% |
| **TOTAL AXE I** | | **62/100** | |

### Findings

#### I-01 — AnalyzeImageResponse — quantum_scores non typé
**Sévérité : CRITIQUE** | Sous-critère : I2
**Fichier :** `src/types/enhancement.ts` + `_shared/types/api.ts:102-124`
**Problème :** Le backend retourne `quantum_scores` dans le JSON, mais le type frontend (`AnalysisResponse`) ne le définit pas. Le champ existe dans le réseau mais est ignoré par TypeScript. Voir S-01 pour le fix complet.

#### I-02 — GeminiAnalysisData frontend — sous-ensemble incomplet
**Sévérité : HAUTE** | Sous-critère : I2
**Fichier :** `src/types/enhancement.ts:60-81`
**Problème :** Le type `GeminiAnalysisData` côté frontend est un sous-ensemble réduit de ce que le backend retourne réellement. Champs absents du type frontend :

| Champ backend | Statut frontend |
|---------------|-----------------|
| `perceptual_similarity` | ❌ Absent |
| `advice_combinations` | ❌ Absent |
| `suggestedMode` | ❌ Absent |
| `confidence` | ❌ Absent |
| `quantum_scores` (16 critères) | ❌ Absent |
| `strategies`, scores legacy | ✅ Présents |

**Impact :** Le frontend ne peut pas utiliser ces données même si le backend les envoie. Valeur perdue silencieusement.
**Correction cible :** Synchroniser `src/types/enhancement.ts` avec `_shared/types/gemini.ts` — idéalement via un type import partagé ou génération automatique.

#### I-03 — Strings d'erreur crédit hardcodées dans le hook
**Sévérité : MOYENNE** | Sous-critère : I3
**Fichier :** `src/hooks/useEnhancementGeneration.ts:164-166`
**Problème :**
```typescript
toast.error("Crédits insuffisants: 20 requis");   // FR hardcodé
toast.error("Insufficient credits: 20 required");  // EN hardcodé
```
Ces strings ne passent pas par `t()`. Un utilisateur ES/DE/PT/IT voit le message en EN ou FR.
**Correction cible :** `toast.error(t('errors.insufficientCredits', { required: 20 }))` + clé dans les 6 langues.

#### I-04 — diagnostic_* sans RLS expose les données via les queries backend
**Sévérité : HAUTE** | Sous-critère : I5
**Fichier :** `supabase/functions/diagnose-focus/index.ts` (50+ queries)
**Problème :** `diagnose-focus` query `diagnostic_jobs` avec le service_role_key (intentionnel pour le backend). Mais sans RLS, un utilisateur qui appelle directement Supabase REST peut lire les jobs d'autres utilisateurs.
**Impact :** Fuite de données cross-users sur le diagnostic. Voir Axe R pour le fix complet.

#### I-05 — Erreurs backend non traduits dans le toast fallback
**Sévérité : BASSE** | Sous-critère : I3
**Fichier :** `src/hooks/useEnhancementGeneration.ts:324`
**Problème :** `toast.error(errorData?.error || "Une erreur est survenue")` — le fallback est en FR, et les messages d'erreur du backend sont en EN ou FR selon le contexte. Pas de traduction systématique.
**Correction cible :** Mapper les codes d'erreur backend vers des clés i18n frontend.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Paramètres de requête bien typés | `EnhanceImageRequest` et `AnalyzeImageRequest` complets |
| ✅ | JWT validation systématique | Toutes les edge functions valident le token |
| ✅ | SSE reconnection | Logique de reconnexion en cas de drop |
| ✅ | authenticatedUserId TDZ corrigé | Bug "failed to fetch" résolu (audit précédent) |
| ✅ | Sentry dans apiClient | Erreurs remontées côté client |

### Suggestions pour atteindre 100/100

- [x] ~~Ajouter `quantum_scores` dans `AnalysisResponse`~~ ✅ v18.0
- [x] ~~Synchroniser `GeminiAnalysisData` frontend avec backend~~ ✅ v18.0 (`perceptual_similarity`, `confidence`, `advice_combinations` ajoutés)
- [ ] **SPRINT 2** Extraire les strings crédit vers les clés i18n (`useEnhancementGeneration.ts:164`)
- [ ] **SPRINT 3** Mapper les codes d'erreur backend vers des clés de traduction frontend
- [x] ~~Activer RLS sur diagnostic_*~~ ✅ v18.0 (Vague 1)

---

## 5. AXE J — CONNEXIONS FRONTEND↔FRONTEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| J1 | Architecture d'état (useState vs Context vs Query) | 3/10 | 20% |
| J2 | Complétude des props (pas de props fantômes) | 4/10 | 20% |
| J3 | Flux de données parent→enfant→sibling | 6/10 | 20% |
| J4 | Intégrité des hooks (câblage correct) | 4/10 | 20% |
| J5 | Type safety dans les composants | 5/10 | 20% |
| **TOTAL AXE J** | | **44/100** | |

### Findings

#### J-01 — EnhancementFlow — God Component 54 useState
**Sévérité : CRITIQUE** | Sous-critère : J1
**Fichier :** `src/components/EnhancementFlow.tsx` (~3793 lignes)
**Problème :** 54 `useState` dans un seul composant. Aucune séparation de concerns. L'état global (génération, upload, scoring, UI, modal, iteration) est mélangé dans un seul objet implicite.
**Impact :** Tout re-render du composant racine re-render les 54 états. Debugging impossible. Moindre modification risque des effets de bord non anticipés.
**Correction cible (progressive) :**
1. Extraire l'état de génération dans `useGenerationState()`
2. Extraire l'état UI/modal dans `useUIState()`
3. Extraire l'état de scoring dans `useQuantumScoringState()`

#### J-02 — initialQuantumScoresProp — prop toujours null
**Sévérité : HAUTE** | Sous-critère : J2
**Fichier :** `src/components/EnhancementFlow.tsx:71, 160`
**Problème :**
```typescript
const [initialQuantumScores, setInitialQuantumScores] = useState<EvaluationScores | null>(
  initialQuantumScoresProp  // ← reçu en prop mais jamais alimenté par le parent
);
```
Le parent (probablement `Upload.tsx` ou `App.tsx`) n'alimente pas cette prop car `useImageAnalysis` n'extrait pas `quantum_scores` de la réponse. La prop arrive `null` à 100% du temps.
**Impact :** La comparaison quantum "avant/après" dans `calculateRefinementGoal` opère sur des scores construits, pas mesurés.

#### J-03 — variantScoreData.quantum — référence de type fantôme
**Sévérité : HAUTE** | Sous-critère : J4
**Fichier :** `src/hooks/useEnhancementGeneration.ts:215-230`
**Problème :**
```typescript
const afterScores: EvaluationScores = variantScoreData.quantum
  ? variantScoreData.quantum
  : convertLegacyToEvaluationScores({...});
```
`variantScoreData` est typé sans le champ `quantum`. En TypeScript strict, cela devrait être une erreur. En runtime, `.quantum` est toujours `undefined` → `convertLegacyToEvaluationScores` s'exécute TOUJOURS.
**Impact :** `calculateRefinementGoal` ne reçoit jamais de vrais quantum scores. Le raffinement guidé est non-fonctionnel.

#### J-04 — React Query inutilisé / données en useState
**Sévérité : MOYENNE** | Sous-critère : J1
**Problème :** Les données serveur (historique, profil) sont probablement gérées en `useState` + `useEffect` plutôt que via React Query. Pas de cache, pas de stale-while-revalidate, pas d'invalidation automatique.
**Impact :** Double fetch, données périmées non rafraîchies, logique de loading/error dupliquée.
**Correction cible :** Migrer les fetches serveur vers `useQuery` / `useMutation` de React Query (déjà installé dans le projet).

#### J-05 — EnhancementContext — forme partielle exposée
**Sévérité : MOYENNE** | Sous-critère : J3
**Fichier :** `src/contexts/EnhancementContext.tsx`
**Problème :** Le contexte expose un sous-ensemble de l'état de génération. Les composants enfants qui ont besoin de `quantumScores` doivent passer par les props plutôt que le context, créant du prop drilling.
**Correction cible :** Ajouter `initialQuantumScores`, `variantQuantumScores` dans le shape du contexte.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Flux legacy fonctionnel | Le pipeline upload→analyze→enhance→display fonctionne |
| ✅ | SSE parsing robuste | useEnhancementGeneration gère bien les 10 event types |
| ✅ | coherent_prompts et seeds câblés | A4/A5 correctement wired (contexte → DB → UI) |
| ✅ | preferred_theme synced | ThemeSelector → DB → state correctement propagé |

### Suggestions pour atteindre 100/100

- [ ] Extraire EnhancementFlow en 3 hooks métier (generation, scoring, UI state)
- [ ] Alimenter `initialQuantumScoresProp` depuis useImageAnalysis
- [ ] Corriger le type de `variantScoreData` pour inclure `quantum`
- [ ] Migrer les fetches serveur vers React Query
- [ ] Enrichir EnhancementContext avec les champs quantum

---

## 6. AXE E — SSE EVENTS

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| E1 | Complétude backend — tous les events documentés | 9/10 | 20% |
| E2 | Couverture frontend — handlers pour chaque event | 7/10 | 25% |
| E3 | Type safety des payloads | 4/10 | 25% |
| E4 | Résilience (erreur, timeout, reconnexion) | 8/10 | 20% |
| E5 | Heartbeat & progression précise | 7/10 | 10% |
| **TOTAL AXE E** | | **70/100** | |

### Mapping Backend → Frontend

| Event | Émis backend | Handler frontend | Payload complet | État |
|-------|-------------|-----------------|-----------------|------|
| `status` | ✅ | ✅ :502-506 | ✅ | ✅ OK |
| `analysis_data` | ✅ | ✅ biometric attach | ⚠️ champs non vérifiés tous | ⚠️ |
| `heartbeat` | ✅ stageLabel, elapsed_ms, stage, model | ⚠️ parsé partiellement | ⚠️ mapping stageLabel incertain | ⚠️ |
| `progress` | ✅ | ✅ | ✅ | ✅ OK |
| `variant_start` | ✅ | ✅ :507-510 | ✅ | ✅ OK |
| `variant` | ✅ url, prompt, scores, seed, coherentPromptPreview | ✅ :511-540 | ❌ quantum absent des scores | ⚠️ |
| `variant_error` | ✅ retryable, retryCount | ✅ :541-543 | ✅ | ✅ OK |
| `identity_pass_start` | ✅ :2008 | ❌ **AUCUN HANDLER** | — | ❌ |
| `strategies` | ✅ | ✅ :544-547 | ✅ | ✅ OK |
| `complete` | ✅ | ✅ receivedComplete flag | ✅ | ✅ OK |
| `error` | ✅ | ✅ | ✅ | ✅ OK |

**Score couverture : 10/11 events gérés. 1 event ignoré (`identity_pass_start`).**

### Findings

#### E-01 — identity_pass_start ignoré côté frontend
**Sévérité : HAUTE** | Sous-critère : E2
**Fichier :** `supabase/functions/enhance-image/index.ts:2008` (émission) + `src/hooks/useEnhancementGeneration.ts` (absence de handler)
**Problème :** Le backend émet `identity_pass_start` pour signaler que le Character Lock est actif et que la passe d'identité commence. Le frontend n'a aucun case pour cet event dans son parser SSE. L'event est ignoré silencieusement.
**Impact :** L'utilisateur ne voit jamais le message "Verrouillage biométrique actif" pendant la génération. Feature UX manquante.
**Correction cible :**
```typescript
case 'identity_pass_start':
  setCurrentStageLabel(t('generation.identityLock'));
  setIsIdentityPassActive(true);
  break;
```

#### E-02 — quantum_scores absent du payload variant
**Sévérité : HAUTE** | Sous-critère : E3
**Fichier :** `supabase/functions/enhance-image/index.ts` — section emission SSE `variant`
**Problème :** Le payload SSE `variant` contient `scores: VariantScores` (4 facteurs), mais pas `quantumScores`. Même si le backend les calculait à ce stade, ils ne pourraient pas être transmis.
**Correction cible :** Inclure `quantumScores` dans l'event, après avoir corrigé le type `VariantScores` (S-02).

#### E-03 — heartbeat stageLabel mapping non confirmé
**Sévérité : MOYENNE** | Sous-critère : E5
**Fichier :** `src/hooks/useEnhancementGeneration.ts:548+`
**Problème :** Le backend émet `{ stageLabel, elapsed_ms, stage, model }` dans le heartbeat. Le frontend parse le heartbeat mais le mapping vers l'état `currentStageLabel` n'est pas confirmé — peut-être que `stageLabel` est bien appliqué, peut-être que seul `elapsed_ms` est utilisé.
**Impact potentiel :** Labels de progression incorrects ou manquants dans l'UI.
**Correction cible :** Vérifier et confirmer : `case 'heartbeat': setCurrentStageLabel(data.stageLabel); setElapsed(data.elapsed_ms); break;`

#### E-04 — analysis_data — champs biométriques non vérifiés
**Sévérité : BASSE** | Sous-critère : E3
**Fichier :** `src/hooks/useEnhancementGeneration.ts:504`
**Problème :** L'event `analysis_data` attache les données biométriques (`detectedSkinTone`, `lightingConditions`), mais il n'est pas confirmé que tous les champs sont consommés par les composants enfants.
**Impact :** Possible données reçues et ignorées (perte de valeur).

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | 10/11 events gérés | Couverture quasi-complète |
| ✅ | Malformed JSON catchée | Ligne 494-498 du hook gère les JSON invalides |
| ✅ | Exponential backoff backend | Retry SSE avec backoff sur les erreurs Replicate |
| ✅ | coherentPromptPreview dans variant | A5 correctement propagé via SSE |
| ✅ | seed dans variant | A4 correctement propagé via SSE |

### Suggestions pour atteindre 100/100

- [ ] Ajouter handler `identity_pass_start` dans useEnhancementGeneration
- [ ] Ajouter `quantumScores` dans le payload SSE `variant`
- [ ] Confirmer et documenter le mapping `heartbeat.stageLabel` → state
- [ ] Auditer les champs `analysis_data` — vérifier que tous sont consommés

---

## 7. AXE R — SÉCURITÉ RLS & AUTH

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| R1 | Activation RLS sur toutes les tables utilisateur | 4/10 | 30% |
| R2 | Policies USING + WITH CHECK complètes | 7/10 | 25% |
| R3 | Validation auth dans les Edge Functions | 9/10 | 20% |
| R4 | Séparation rôles admin/user | 8/10 | 15% |
| R5 | Exposition données sensibles | 3/10 | 10% |
| **TOTAL AXE R** | | **62/100** | |

### État RLS par Table

| Table | RLS | Policies | Données sensibles | Verdict |
|-------|-----|----------|-------------------|---------|
| `profiles` | ✅ OUI | User SELECT/UPDATE + Admin ALL WITH CHECK | credits, avatar | ✅ OK |
| `history` | ✅ OUI | User SELECT/INSERT + Admin ALL WITH CHECK | images, variants | ✅ OK |
| `promo_codes` | ✅ OUI | Public SELECT + Admin ALL WITH CHECK | codes promos | ✅ OK |
| `gift_cards` | ✅ OUI | User SELECT + Admin ALL WITH CHECK | credits, user_id | ✅ OK |
| `moderation_queue` | ✅ OUI | User + Admin | contenu modéré | ✅ OK |
| `diagnostic_jobs` | ❌ **NON** | Aucune policy | user_id, status, results | 🔴 CRITIQUE |
| `diagnostic_iterations` | ❌ **NON** | Aucune policy | job_id, résultats itération | 🔴 CRITIQUE |
| `diagnostic_logs` | ❌ **NON** | Aucune policy | messages de log, niveaux | 🔴 CRITIQUE |
| `user_identity_profile` | ❓ INCERTAIN | Non confirmé | biometric_hash, feature_vectors | 🟠 HAUTE |
| `user_enhancement_preferences` | ❓ INCERTAIN | Non confirmé | preference_data | 🟠 HAUTE |
| `regression_corpus` | ❓ INCERTAIN | Non confirmé | anomaly data | 🟡 MOYENNE |
| `theme_config` | ❓ INCERTAIN | Non confirmé | theme tokens | 🟡 FAIBLE |
| `analysis_queue` | ❓ INCERTAIN | Non confirmé | image_id, results | 🟡 MOYENNE |

### Findings

#### R-01 — diagnostic_jobs / iterations / logs sans RLS
**Sévérité : CRITIQUE** | Sous-critère : R1 + R5
**Fichiers :** Migrations `20251004190229`, `20251019005232`
**Problème :** Ces 3 tables contiennent des données par utilisateur (`user_id`) mais n'ont aucune politique RLS. Via l'API REST Supabase (`/rest/v1/diagnostic_jobs`), n'importe quel utilisateur authentifié peut lire les jobs de n'importe quel autre utilisateur.
**Impact :** Fuite de données cross-users — violation RGPD potentielle sur les données de diagnostic.
**Correction cible :**
```sql
-- À appliquer sur les 3 tables
ALTER TABLE public.diagnostic_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own jobs" ON public.diagnostic_jobs
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users manage own jobs" ON public.diagnostic_jobs
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin all" ON public.diagnostic_jobs
  FOR ALL USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));
-- Même pattern pour diagnostic_iterations et diagnostic_logs
```

#### R-02 — user_identity_profile — données biométriques RLS incertain
**Sévérité : HAUTE** | Sous-critère : R1 + R5
**Fichier :** Migration `20260224000`
**Problème :** `user_identity_profile` contient `biometric_hash` et `feature_vectors` — données biométriques au sens RGPD. Le statut RLS n'a pas été confirmé dans les migrations analysées.
**Impact :** Si RLS absent : exposition de données biométriques — infraction RGPD Art. 9 (données sensibles).
**Correction cible :** Vérifier la migration et ajouter le ENABLE ROW LEVEL SECURITY si absent.

#### R-03 — Fix WITH CHECK Admin — validé
**Sévérité : RÉSOLU** | Sous-critère : R2
**Fichier :** Migration `20260227_fix_rls_with_check.sql`
**Statut :** ✅ Corrigé. Les politiques admin avec `FOR ALL` ont maintenant `WITH CHECK` correct. INSERT/UPDATE admin fonctionnels.

#### R-04 — regression_corpus, theme_config, analysis_queue — RLS incertain
**Sévérité : MOYENNE** | Sous-critère : R1
**Problème :** Ces 3 tables existent (migrations 20260226) mais leur statut RLS n'est pas confirmé. Selon leur contenu et usage, elles peuvent ou non nécessiter une protection.
**Correction cible :** Auditer chaque table : si elle contient des données par utilisateur, activer RLS et créer les policies.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Core tables protégées | profiles, history, promo_codes, gift_cards, moderation_queue |
| ✅ | WITH CHECK corrigé | Fix admin policies (20260227) — INSERT/UPDATE fonctionnels |
| ✅ | JWT validation systématique | Toutes les Edge Functions valident le token Supabase |
| ✅ | Service role isolé | Admin operations via service_role_key uniquement |
| ✅ | has_role() pattern | Cohérent sur toutes les tables protégées |

### Suggestions pour atteindre 100/100

- [ ] Migration : RLS + policies sur `diagnostic_jobs`, `diagnostic_iterations`, `diagnostic_logs`
- [ ] Vérifier et confirmer RLS sur `user_identity_profile` (données biométriques)
- [ ] Vérifier et confirmer RLS sur `user_enhancement_preferences`
- [ ] Auditer `regression_corpus`, `theme_config`, `analysis_queue` et activer si nécessaire

---

## 8. AXE D — BASE DE DONNÉES

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| D1 | Couverture schema (toutes les features ont leurs colonnes) | 6/10 | 25% |
| D2 | Qualité et ordre des migrations | 8/10 | 20% |
| D3 | Pas de tables orphelines | 5/10 | 20% |
| D4 | Cohérence des foreign keys & contraintes | 7/10 | 20% |
| D5 | Index & performance | 5/10 | 15% |
| **TOTAL AXE D** | | **66/100** | |

### Findings

#### D-01 — quantum_scores absent de la table history
**Sévérité : HAUTE** | Sous-critère : D1
**Problème :** Le système de Quantum Scoring génère 16 critères par image. Aucune colonne ne les stocke. Impossible de comparer les scores entre sessions, de détecter une amélioration mesurable, ou d'alimenter le reinforcement learning.
**Correction cible :**
```sql
ALTER TABLE public.history
  ADD COLUMN quantum_scores JSONB DEFAULT NULL;
COMMENT ON COLUMN public.history.quantum_scores IS
  'EvaluationScores (16 critères) calculés par scoreImageWithQuantumScoring()';
```

#### D-02 — image_analysis_cache — table orpheline
**Sévérité : MOYENNE** | Sous-critère : D3
**Migration créatrice :** `20251003022745`
**Problème :** Table créée, jamais queryée ni en frontend ni en backend. Aucune fonction ne fait de `SELECT/INSERT` dessus.
**Impact :** Confusion lors de la maintenance ("à quoi sert cette table ?"). Espace inutilement alloué.
**Correction cible :** Supprimer via migration ou documenter l'intention future.

#### D-03 — analysis_diagnostics — table orpheline
**Sévérité : MOYENNE** | Sous-critère : D3
**Migration créatrice :** `20251017002306`
**Problème :** Identique à D-02. Jamais référencée dans le code.
**Correction cible :** Supprimer via migration.

#### D-04 — Index sur quantum_scores et colonnes JSON
**Sévérité : BASSE** | Sous-critère : D5
**Problème :** Les colonnes JSONB récentes (`variant_seeds`, `coherent_prompts`, futur `quantum_scores`) n'ont probablement pas d'index GIN si des queries par chemin JSON sont nécessaires.
**Correction cible :** Après ajout de `quantum_scores`, évaluer si des queries de type `quantum_scores->>'final_score' > 0.8` sont nécessaires et ajouter un index GIN le cas échéant.

### Colonnes récentes correctement câblées

| Colonne | Migration | Frontend | Backend | État |
|---------|----------|----------|---------|------|
| `variant_seeds` | 20260228 | ✅ | ✅ | ✅ OK |
| `combination_signature` | 20260228 | ✅ | ✅ | ✅ OK |
| `coherent_prompts` | 20260228 | ✅ | ✅ | ✅ OK |
| `preferred_theme` | 20260228 | ✅ | ✅ | ✅ OK |

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Migrations bien ordonnées | Convention de nommage YYYYMMDD cohérente |
| ✅ | deduct_credits_atomic() | Fonction DB atomique, pas de race condition |
| ✅ | fix_oracle_nulls_not_distinct | Contrainte UNIQUE gérée correctement |
| ✅ | A4/A5 migrations propres | variant_seeds, coherent_prompts correctement ajoutés |

### Suggestions pour atteindre 100/100

- [ ] `ALTER TABLE history ADD COLUMN quantum_scores JSONB`
- [ ] Migration de suppression : `DROP TABLE image_analysis_cache`
- [ ] Migration de suppression : `DROP TABLE analysis_diagnostics`
- [ ] Évaluer les besoins en index GIN sur les colonnes JSONB
- [ ] Confirmer les foreign keys sur diagnostic_iterations.job_id

---

## 9. AXE X — ERROR HANDLING

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| X1 | React ErrorBoundary — protection UI | 0/10 | 20% |
| X2 | Propagation d'erreurs backend | 6/10 | 20% |
| X3 | Catches silencieux — couverture Sentry | 4/10 | 20% |
| X4 | Messages d'erreur utilisateur — clarté et i18n | 6/10 | 20% |
| X5 | Monitoring & alerting (Sentry) | 6/10 | 20% |
| **TOTAL AXE X** | | **44/100** | |

### Findings

#### X-01 — Zéro ErrorBoundary React dans l'application
**Sévérité : CRITIQUE** | Sous-critère : X1
**Fichier :** Toute l'application `src/`
**Problème :** Aucun composant `ErrorBoundary` n'existe dans l'arbre React. Si EnhancementFlow.tsx (3793 lignes, 54 useState) lance une erreur non capturée, React démonte tout l'arbre → écran blanc pour l'utilisateur, aucun message d'erreur, aucune action possible.
**Impact :** Crash UX total sur toute erreur runtime non prévue (null pointer, type error, etc.). Expérience catastrophique pour l'utilisateur.
**Correction cible :**
```tsx
// src/components/EnhancementFlowErrorBoundary.tsx
class EnhancementFlowErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    sentryHelper.capture(error, { componentStack: info.componentStack });
  }
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}
```

#### X-02 — 3 catches silencieux dans telegram-handler
**Sévérité : HAUTE** | Sous-critère : X3
**Fichier :** `supabase/functions/telegram-handler/index.ts:435, 444, 463`
**Problème :** `catch { /* non-blocking */ }` — les erreurs Supabase UPDATE et de fetch passent sans trace. Voir H-01 pour le fix.

#### X-03 — enhance-image — anomalies non enregistrées silencieusement
**Sévérité : MOYENNE** | Sous-critère : X3
**Fichier :** `supabase/functions/enhance-image/index.ts:2321, 2325`
**Problème :**
```typescript
.catch(() => { /* non-fatal */ })
```
Les erreurs d'enregistrement dans `regression_corpus` (table d'anomalies) sont silencieuses. Si le self-healing ne peut pas logger ses anomalies, le système de détection de régression est aveugle.
**Correction cible :** `catch (e) { logger.warn('regression_corpus insert failed', e); }`

#### X-04 — Logo fetch/decode failures — handler global non confirmé
**Sévérité : MOYENNE** | Sous-critère : X2
**Fichier :** `supabase/functions/enhance-image/index.ts:93, 98`
**Problème :** Des `throw` pour logo fetch et decode failures existent. Il n'est pas confirmé que le handler global de la fonction les attrape proprement et retourne une erreur SSE à l'utilisateur (plutôt qu'un crash silencieux).
**Correction cible :** Vérifier que le `try/catch` global de enhance-image envoie un event SSE `error` quand ces throws sont levés.

#### X-05 — consult-oracle — feedback history silencieusement dégradé
**Sévérité : BASSE** | Sous-critère : X3
**Fichier :** `supabase/functions/consult-oracle/index.ts:183`
**Problème :** Echec de chargement de l'historique feedback → `'[Feedback history unavailable]'` sans log Sentry. L'Oracle fonctionne mais avec un contexte appauvri.
**Correction cible :** Logger l'échec avant de continuer avec le fallback.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Sentry wired dans aiClient | Erreurs Gemini/Replicate remontées |
| ✅ | Toast system fonctionnel | Sonner opérationnel sur les chemins critiques |
| ✅ | SSE error event | Backend envoie un event `error` sur les failures fatales |
| ✅ | Retry avec backoff | aiClient ne crache pas immédiatement sur erreur transitoire |
| ✅ | Kill Silent Fail (v13.7) | Patterns documentés pour éviter les silences critiques |

### Suggestions pour atteindre 100/100

- [ ] Créer `EnhancementFlowErrorBoundary` + l'intégrer dans le routing principal
- [ ] Ajouter Sentry dans les 3 catches telegram-handler
- [ ] Logger les échecs regression_corpus avant le catch
- [ ] Vérifier que les `throw` de enhance-image:93/98 sont bien interceptés par le handler global
- [ ] Créer un composant `ErrorFallback` avec message traduit + bouton "Réessayer"

---

## 10. AXE L — INTERNATIONALISATION (i18n)

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| L1 | Couverture des langues (6 langues) | 9/10 | 20% |
| L2 | Complétude des clés de traduction | 8/10 | 25% |
| L3 | Absence de strings hardcodées dans les composants | 5/10 | 25% |
| L4 | Lazy-loading et performance | 9/10 | 15% |
| L5 | Comportement de fallback | 9/10 | 15% |
| **TOTAL AXE L** | | **78/100** | |

### Findings

#### L-01 — Strings crédit hardcodées dans useEnhancementGeneration
**Sévérité : MOYENNE** | Sous-critère : L3
**Fichier :** `src/hooks/useEnhancementGeneration.ts:164-166`
**Problème :**
```typescript
toast.error("Crédits insuffisants: 20 requis");   // FR hardcodé
toast.error("Insufficient credits: 20 required");  // EN hardcodé
```
Ces conditions sont mutuellement exclusives selon la langue UI actuelle, mais codées en dur. Un utilisateur ES/DE/PT/IT voit le message dans la mauvaise langue.
**Correction cible :**
```typescript
toast.error(t('errors.insufficientCredits', { required: GENERATION_COST }));
// Ajouter dans les 6 fichiers de langue :
// errors.insufficientCredits: "Crédits insuffisants : {{required}} requis"
```

#### L-02 — Fallback error backend non traduit
**Sévérité : BASSE** | Sous-critère : L3
**Fichier :** `src/hooks/useEnhancementGeneration.ts:324`
**Problème :** `errorData?.error || "Une erreur est survenue"` — le fallback est en FR. Les messages d'erreur venant du backend sont en EN ou FR selon le contexte, jamais dans la langue de l'utilisateur.
**Correction cible :** Implémenter un mapping code_erreur → clé i18n, ou au minimum un fallback traduit : `|| t('errors.generic')`.

#### L-03 — Strings hardcodées potentielles dans les erreurs quantum
**Sévérité : BASSE** | Sous-critère : L3
**Problème :** Quand le système quantum sera activé, les messages de refinement goal ("Améliorer la netteté", "Renforcer la préservation identitaire") devront être traduits. Il faut anticiper ces clés dès maintenant.
**Correction cible :** Préparer les clés i18n pour les 16 critères quantum dans les 6 langues lors du câblage de l'Axe S.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | 6 langues supportées | EN, FR eager + ES, DE, PT, IT lazy |
| ✅ | Lazy-loading correct | `import('./es')` etc. — pas de bundle bloquant |
| ✅ | Fallback EN sûr | Si langue non trouvée, EN est utilisé |
| ✅ | Pas de clés orphelines | Les clés utilisées correspondent aux clés définies |
| ✅ | Keys structurées | Hiérarchie `enhancement.generating` etc. |

### Suggestions pour atteindre 100/100

- [ ] Extraire les 2 strings crédit vers `t('errors.insufficientCredits', { required: 20 })`
- [ ] Ajouter un fallback traduit sur les erreurs backend : `|| t('errors.generic')`
- [ ] Préparer les clés i18n pour les 16 critères quantum (noms + descriptions)
- [ ] Auditer les 6 fichiers de langue pour s'assurer de la parité des clés A4-A13

---

## 11. AXE C — CONTEXTUALISATION DU SCORING

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| C1 | Matrix contextualWeights.ts — 45+ configurations | 9/10 | 20% |
| C2 | Poids dynamiques transmis à Gemini en production | 2/10 | 25% |
| C3 | Cohérence des critères quantum par catégorie | 7/10 | 15% |
| C4 | contextualWeights retourné par enhance-image | 2/10 | 25% |
| C5 | Hiérarchie lookup (derivative → subCategory → category) | 8/10 | 15% |
| **TOTAL AXE C** | | **51/100** | |

### Findings

#### C-01 — Gemini reçoit des poids hardcodés, pas les poids dynamiques de contextualWeights.ts
**Sévérité : CRITIQUE** | Sous-critère : C2
**Fichier :** `supabase/functions/_shared/aiClient.ts` (~lignes 559-630)
**Problème :**
La function `scoreImageWithQuantumScoring()` injecte dans le prompt Gemini des poids figés :
```
"identity preservation: 35%, theme relevance: 25%, aesthetic appeal: 25%, technical quality: 15%"
```
La matrix `contextualWeights.ts` contient 45+ configurations calibrées par catégorie/sous-catégorie/dérivé — mais ces poids ne sont **jamais** transmis à Gemini. Un portrait de mariage et une photo produit e-commerce reçoivent les **mêmes poids d'évaluation**, rendant le scoring non-pertinent par contexte.
**Impact :** La personalisation contextuelle est invisible à l'IA — le scoring quantum ne reflète pas les vrais critères du dérivé choisi.
**Correction cible :**
```typescript
// Passer contextWeights en paramètre et les injecter dans le prompt Gemini
export async function scoreImageWithQuantumScoring(
  imageBase64: string,
  category: string,
  subCategory: string,
  derivative?: string,
  contextWeights?: ContextWeights  // ← nouveau paramètre
): Promise<EvaluationScores> {
  const weights = contextWeights ?? getContextWeights(category, subCategory, derivative);
  // Injecter weights.identity, weights.theme, etc. dans le prompt
}
```

#### C-02 — enhance-image ne retourne pas contextualWeights dans sa réponse
**Sévérité : HAUTE** | Sous-critère : C4
**Fichier :** `supabase/functions/enhance-image/index.ts` + `src/hooks/useEnhancementActions.ts:161`
**Problème :**
Le backend `enhance-image` calcule les poids contextuels en interne pour calibrer la génération, mais ne les inclut pas dans le payload de réponse SSE ou JSON. La logique de chargement existe dans le frontend mais ne se déclenche jamais :
```typescript
// useEnhancementActions.ts:161-162
if (analysisResult?.contextualWeights && !ctx.contextWeights) {
  ctx.setContextWeights(analysisResult.contextualWeights); // JAMAIS déclenché
}
```
Le type `AnalyzeImageResponse` dans `_shared/types/api.ts` n'inclut pas non plus `contextualWeights`.
**Impact :** Tout le sous-système dépendant des poids contextuels (goal tool, scoring adaptatif) tourne à l'aveugle.
**Correction cible :**
```typescript
// Dans _shared/types/api.ts
export interface AnalyzeImageResponse {
  // ... champs existants
  contextualWeights?: ContextWeights; // ← à ajouter
}
// Dans enhance-image/index.ts, inclure dans la réponse :
contextualWeights: getContextWeights(category, subCategory, derivative)
```

#### C-03 — Labels de critères génériques indépendamment du contexte
**Sévérité : MOYENNE** | Sous-critère : C3
**Fichier :** `src/components/ScoreBreakdown.tsx`
**Problème :**
Les 4 critères legacy (theme_relevance, technical_quality, aesthetic_appeal, identity_preservation) s'affichent avec les mêmes noms pour toutes les catégories. Pour une photo de décoration d'intérieur, `identity_preservation` est non-pertinent et confus — le poids contextuel lui attribue 10%, mais le label suggère une analyse de visage.
**Correction cible :** Map contextuelle des labels de critères selon la catégorie active, injectable depuis `contextualWeights.ts` ou une config dédiée.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Matrix contextualWeights.ts très complète | 45+ configurations couvrant catégories, sous-catégories et dérivés |
| ✅ | Hiérarchie de lookup correcte | `getContextWeights(category, subCategory, derivative)` avec fallback en cascade |
| ✅ | Poids portraits calibrés | identity 40%, theme 20%, aesthetics 25%, technical 15% — calibration réaliste |
| ✅ | Structure extensible | Ajouter un dérivé = ajouter une entrée dans l'objet contextualWeights |

### Suggestions pour atteindre 100/100

- [ ] Passer `contextWeights` comme paramètre de `scoreImageWithQuantumScoring()` et les injecter dans le prompt Gemini
- [ ] Ajouter `contextualWeights?: ContextWeights` dans `AnalyzeImageResponse` (`_shared/types/api.ts`)
- [ ] Retourner `computedWeights` dans la réponse `analyze-image`
- [ ] Créer un map de labels contextuels par catégorie dans `ScoreBreakdown.tsx`
- [ ] Masquer ou renommer `identity_preservation` pour les catégories non-portrait

---

## 12. AXE U — UX DU SCORING (Explication à l'utilisateur)

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| U1 | Explication WHY contextuelle (pourquoi ce score ici) | 1/10 | 25% |
| U2 | Tooltips et affordances sur les scores affichés | 7/10 | 20% |
| U3 | Lisibilité de la progression score avant/après | 6/10 | 20% |
| U4 | Labels de critères adaptés au contexte utilisateur | 1/10 | 20% |
| U5 | Critères quantum visibles et compréhensibles | 0/10 | 15% |
| **TOTAL AXE U** | | **31/100** | |

### Findings

#### U-01 — Aucune explication contextuelle du score
**Sévérité : CRITIQUE** | Sous-critère : U1
**Fichier :** `src/components/ScoreBreakdown.tsx`
**Problème :**
Le composant `ScoreBreakdown` affiche les 4 barres de score sans jamais expliquer **pourquoi** ces scores dans ce contexte. Un utilisateur qui génère un portrait de mariage ne comprend pas pourquoi `theme_relevance` est son critère faible, ni comment l'améliorer en lien avec le dérivé choisi. Le score est affiché **sans signification actionnable**.
**Impact :** L'utilisateur retente à l'aveugle — le scoring devient une métrique décorative au lieu d'un guide d'amélioration.
**Correction cible :**
```tsx
// Ajouter dans ScoreBreakdown un bloc contextuel :
{contextualExplanation && (
  <p className="text-sm text-muted-foreground mt-2">
    {t(`scoring.context.${activeDerivative}`, { score: scores.theme })}
  </p>
)}
```

#### U-02 — Labels techniques exposés directement à l'utilisateur final
**Sévérité : CRITIQUE** | Sous-critère : U4
**Fichier :** `src/components/ScoreBreakdown.tsx`
**Problème :**
Les noms internes `identity_preservation`, `theme_relevance`, `aesthetic_appeal`, `technical_quality` sont affichés tels quels ou avec une traduction littérale à l'utilisateur. Pour un contexte "portrait mariage" :
- `identity_preservation` devrait s'appeler **"Ressemblance à la personne"**
- `theme_relevance` devrait s'appeler **"Cohérence avec le style mariage"**
- `technical_quality` devrait s'appeler **"Netteté et lumière"**

Ces noms techniques créent une distance cognitive et réduisent la compréhension immédiate du résultat.
**Correction cible :** Map de labels UX par catégorie/dérivé, chargés depuis `contextualWeights.ts` ou une config i18n dédiée.

#### U-03 — 16 critères quantum entièrement invisibles dans l'UI
**Sévérité : CRITIQUE** | Sous-critère : U5
**Problème :**
Même si le quantum scoring était câblé (AXE S), il n'existe aucun composant UI pour le présenter de façon pédagogique. Pas de section expandable "Analyse détaillée", pas de tooltip sur les 16 critères, pas de visualisation groupée par catégorie (identity/theme/aesthetics/technical).
**Impact :** Différenciateur produit invisible — l'utilisateur ne peut pas percevoir la valeur du scoring avancé à 16 dimensions.
**Correction cible :** Section expandable dans `ScoreBreakdown` avec 4 groupes de 4 critères, chacun avec un label UX, une valeur /10, et une ligne d'explication actionnable.

#### U-04 — Historique des scores sans contexte de comparaison
**Sévérité : MOYENNE** | Sous-critère : U3
**Fichier :** `src/components/` (composants historique)
**Problème :**
Les scores s'affichent dans l'historique sans référence contextuelle : quel dérivé a été utilisé? quel était l'objectif visé? La même note 72/100 sur un portrait et sur une photo produit n'a pas la même signification — l'UI ne le distingue pas.
**Correction cible :** Afficher le dérivé actif et le score cible contextuel dans chaque card d'historique.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | Progression before/after visible | Score delta affiché entre analyse initiale et post-génération |
| ✅ | ScoreRing SVG animé | Visualisation circulaire dynamique avec animation (Vague 2 UX Premium) |
| ✅ | Structure ScoreBreakdown existante | Base solide pour y ajouter la contextualisation et le quantum |
| ✅ | Tooltips présents sur certains éléments | Des affordances d'aide existent déjà dans l'interface |

### Suggestions pour atteindre 100/100

- [ ] Ajouter un bloc "Pourquoi ce score?" contextuel dans `ScoreBreakdown`, variable selon le dérivé actif
- [ ] Créer un map de labels UX par catégorie/dérivé (ex: portrait → "Ressemblance", "Ambiance", "Netteté", "Cohérence")
- [ ] Implémenter une section expandable "Analyse détaillée 16 critères" dans `ScoreBreakdown`
- [ ] Ajouter les clés i18n pour les 16 critères quantum dans les 6 langues (noms + descriptions courtes)
- [ ] Afficher le dérivé et le score cible dans chaque card de l'historique
- [ ] Créer un guide visuel (tooltip ou popover) expliquant l'échelle 0→100 et ce qu'elle représente concrètement

---

## 13. AXE G — OUTIL DE GOAL (Refinement Goal Tool)

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| G1 | Affichage coloré goal actuel → cible | 8/10 | 20% |
| G2 | calculateAdaptiveGoal() — algorithme et appel correct | 7/10 | 20% |
| G3 | contextualWeights alimenté depuis le backend | 0/10 | 25% |
| G4 | Connexion quantum scoring → goal précision | 2/10 | 20% |
| G5 | Persistance et continuité entre itérations | 6/10 | 15% |
| **TOTAL AXE G** | | **43/100** | |

### Architecture de l'outil de Goal — Flux réel vs flux attendu

```
FLUX ATTENDU:
  analyze-image → contextualWeights calculés ✅
    → retournés dans AnalyzeImageResponse
    → ctx.setContextWeights() appelé
    → calculateAdaptiveGoal(history, criterion, labels, info, recipe, contextWeights)
    → goal précis et contextualisé (ex: portrait → améliorer identity_preservation)
    → IterationGoalsCard affiche goal coloré pertinent

FLUX RÉEL:
  analyze-image → contextualWeights calculés ✅
    → NOT inclus dans AnalyzeImageResponse ❌
    → analysisResult?.contextualWeights = undefined ❌
    → ctx.contextWeights = null systématique ❌
    → calculateAdaptiveGoal(..., null) → branche générique ❌
    → goal générique, sans rapport avec le dérivé actif ❌
    → IterationGoalsCard affiche un objectif décontextualisé ❌
```

### Findings

#### G-01 — ctx.contextWeights est toujours null — goal tool aveugle au contexte
**Sévérité : CRITIQUE** | Sous-critère : G3
**Fichier :** `src/hooks/useEnhancementActions.ts:161-162`
**Problème :**
```typescript
// useEnhancementActions.ts:161-162
if (analysisResult?.contextualWeights && !ctx.contextWeights) {
  ctx.setContextWeights(analysisResult.contextualWeights); // JAMAIS déclenché
}
```
`analysisResult` vient de l'API `analyze-image` qui ne retourne pas `contextualWeights`. La logique de chargement est correcte mais l'alimentation source est manquante. `calculateAdaptiveGoal()` reçoit donc toujours `null` comme poids contextuels.
**Impact :** Le goal affiché est identique pour un portrait et une photo de produit — l'outil perd 100% de sa valeur différenciatrice.
**Correction cible :**
```typescript
// Dans _shared/types/api.ts — AnalyzeImageResponse :
contextualWeights?: ContextWeights;
// Dans analyze-image/index.ts — payload de retour :
return { ..., contextualWeights: getContextWeights(category, subCategory, derivative) };
```

#### G-02 — calculateRefinementGoal jamais activé (quantum toujours null)
**Sévérité : HAUTE** | Sous-critère : G4
**Fichier :** `src/hooks/useEnhancementGeneration.ts:215-230`
**Problème :**
```typescript
// La logique quantum goal existe mais ne se déclenche jamais :
const afterScores = variantScoreData.quantum
  ? variantScoreData.quantum            // jamais exécuté (quantum absent du type)
  : convertLegacyToEvaluationScores({}); // toujours exécuté

adaptiveGoals = [
  calculateAdaptiveGoal(history, 'theme', labels, info, recipe, ctx.contextWeights),
  // ctx.contextWeights = null → branche générique systématique
];
```
`calculateRefinementGoal()` (version quantum) est conditionné à `variantScoreData.quantum`, qui est toujours `null` car le champ `quantum` n'existe pas dans `VariantScores` (cf. AXE S). Double déconnexion.
**Correction cible :** Câbler le quantum scoring bout-en-bout (AXE S Wave 2) — active automatiquement les goals quantum précis.

#### G-03 — IterationGoalsCard absent du flux pré-génération
**Sévérité : MOYENNE** | Sous-critère : G5
**Fichier :** `src/components/EnhancementFlow.tsx`
**Problème :**
L'outil de goal s'affiche en post-génération mais pas lors de la sélection des overrides (avant génération), où l'utilisateur bénéficierait le plus d'un guide visuel sur les axes à améliorer pour la prochaine itération.
**Correction cible :** Afficher une version condensée de `IterationGoalsCard` dans le panneau de sélection des overrides.

### Points forts

| # | Force | Détail |
|---|-------|--------|
| ✅ | IterationGoalsCard bien conçu | Affichage coloré, progression visuelle claire actuel→cible |
| ✅ | calculateAdaptiveGoal() — logique solide | Algorithme adaptatif fonctionnel sur le chemin générique |
| ✅ | calculateRefinementGoal() prête | La fonction quantum goal est implémentée, attend juste des données |
| ✅ | Historique des scores alimenté | Les scores précédents alimentent le calcul adaptatif entre itérations |

### Suggestions pour atteindre 100/100

- [ ] Retourner `contextualWeights` dans la réponse `analyze-image` + l'ajouter au type `AnalyzeImageResponse`
- [ ] Câbler le quantum scoring bout-en-bout (AXE S Wave 2) → déclenche automatiquement `calculateRefinementGoal`
- [ ] Afficher une version compacte d'`IterationGoalsCard` dans le panneau d'overrides (pré-génération)
- [ ] Créer des labels UX pour les goals par dérivé (ex: "Améliore la ressemblance au visage" vs "Renforce la cohérence de scène")
- [ ] Tester le comportement de l'outil avec les vrais poids contextuels pour valider la calibration

---

## 14. CONNEXIONS MANQUANTES — CARTE SYSTÉMIQUE

```
DÉCONNEXION #1 — SYSTÉMIQUE (CRITIQUE): Quantum Scoring Pipeline
  Backend calcule 16 critères (aiClient) ✅
    → api.ts type ignore quantum_scores ❌
    → useImageAnalysis ne propage pas ❌
    → EnhancementFlow reçoit prop null ❌
    → SSE variant ne transporte pas quantum ❌
    → useEnhancementGeneration référence .quantum inexistant ❌
    → calculateRefinementGoal reçoit fallback legacy ❌
    → history ne stocke pas quantum_scores ❌
    → ScoreBreakdown affiche 4 facteurs seulement ❌
  Résultat: 0% de valeur produite en production

DÉCONNEXION #2 — SÉCURITÉ (CRITIQUE): diagnostic_* sans RLS
  diagnostic_jobs / iterations / logs créés avec user_id ✅
    → ENABLE ROW LEVEL SECURITY absent ❌
    → Toute requête REST expose les données cross-users ❌
  Résultat: Fuite de données RGPD potentielle

DÉCONNEXION #3 — RÉSILIENCE (CRITIQUE): Absence ErrorBoundary
  EnhancementFlow.tsx — 3793 lignes, 54 useState ✅
    → Aucun ErrorBoundary wrapping ❌
    → Crash runtime = écran blanc total ❌
  Résultat: UX catastrophique sur toute erreur non prévue

DÉCONNEXION #4 — SSE (HAUTE): identity_pass_start ignoré
  Backend émet identity_pass_start (enhance-image:2008) ✅
    → Aucun case dans useEnhancementGeneration ❌
  Résultat: UX silencieuse sur l'activation du Character Lock

DÉCONNEXION #5 — DATA (HAUTE): user_identity_profile RLS incertain
  Table contient biometric_hash + feature_vectors ✅
    → Statut RLS non confirmé ❌
  Résultat: Possible exposition de données biométriques (RGPD Art. 9)

DÉCONNEXION #6 — TYPES (HAUTE): GeminiAnalysisData frontend incomplet
  Backend retourne perceptual_similarity, confidence, advice_combinations ✅
    → Type frontend ne les définit pas ❌
  Résultat: Données reçues, ignorées silencieusement

DÉCONNEXION #7 — OBSERVABILITÉ (MOYENNE): Silent catches telegram-handler
  3 opérations Supabase échouent (telegram-handler:435, 444, 463) ❌
    → catch { /* non-blocking */ } — aucune trace ❌
  Résultat: Feedbacks utilisateur potentiellement perdus sans alerte

DÉCONNEXION #8 — DB (MOYENNE): 2 tables orphelines
  image_analysis_cache créée (20251003022745) → jamais queryée ❌
  analysis_diagnostics créée (20251017002306) → jamais queryée ❌
  Résultat: Confusion + dette technique

DÉCONNEXION #9 — CONTEXTUALISATION (CRITIQUE): Gemini hardcoded weights
  contextualWeights.ts — 45+ configurations calibrées ✅
    → scoreImageWithQuantumScoring() prompt = poids fixes (identity:35%, theme:25%...) ❌
    → Identiques pour TOUTES catégories et dérivés ❌
    → getContextWeights() calculé mais jamais transmis à Gemini ❌
  Résultat: Scoring non-pertinent selon le contexte — la personnalisation est invisible à l'IA

DÉCONNEXION #10 — UX SCORING (CRITIQUE): Labels techniques + quantum invisible
  ScoreBreakdown.tsx affiche 4 barres de progression ✅
    → Labels internes non contextualisés (identity_preservation pour déco = non-sens) ❌
    → Aucun bloc "Pourquoi ce score?" par dérivé ❌
    → Aucun composant UI pour les 16 critères quantum ❌
    → Section expandable "Analyse détaillée" absente ❌
  Résultat: Scoring décoratif — l'utilisateur ne sait pas comment améliorer son résultat

DÉCONNEXION #11 — GOAL TOOL (CRITIQUE): contextualWeights jamais chargés
  calculateAdaptiveGoal() implémenté et appelé correctement ✅
    → analyze-image ne retourne pas contextualWeights ❌
    → AnalyzeImageResponse ne l'inclut pas dans son type ❌
    → ctx.contextWeights = null systématique ❌
    → calculateAdaptiveGoal(..., null) → branche générique toujours ❌
    → calculateRefinementGoal() conditionné à variantScoreData.quantum (= null) ❌
  Résultat: Outil de goal perd 100% de sa valeur différenciatrice
```

---

## 15. MATRICE DE RISQUES GLOBALE

| # | Déconnexion | Probabilité | Impact | Sévérité |
|---|------------|------------|--------|----------|
| 1 | Quantum scoring 0% en production | CERTAINE | ÉLEVÉ (feature flagship morte) | 🔴 CRITIQUE |
| 2 | diagnostic_* sans RLS | PROBABLE | ÉLEVÉ (RGPD, fuite data) | 🔴 CRITIQUE |
| 3 | Zéro ErrorBoundary | PROBABLE | ÉLEVÉ (crash UX total) | 🔴 CRITIQUE |
| 4 | identity_pass_start ignoré | CERTAINE | MOYEN (UX silencieuse) | 🟠 HAUTE |
| 5 | user_identity_profile RLS incertain | POSSIBLE | ÉLEVÉ (données biométriques) | 🟠 HAUTE |
| 6 | GeminiAnalysisData incomplet | CERTAINE | MOYEN (valeur perdue) | 🟠 HAUTE |
| 7 | God Component 54 useState | CERTAINE | MOYEN (maintenabilité) | 🟠 HAUTE |
| 8 | Silent catches telegram-handler | POSSIBLE | MOYEN (observabilité) | 🟡 MOYENNE |
| 9 | quantum_scores absent de history | CERTAINE | MOYEN (RL impossible) | 🟠 HAUTE |
| 10 | Timeouts absents API externes | POSSIBLE | MOYEN (blocage Deno) | 🟡 MOYENNE |
| 11 | 2 tables orphelines | CERTAINE | FAIBLE (confusion) | 🟡 MOYENNE |
| 12 | Strings crédit hardcodées | CERTAINE | FAIBLE (i18n cassé ES/DE/PT/IT) | 🟡 MOYENNE |
| 13 | Heartbeat stageLabel mapping | POSSIBLE | FAIBLE (labels UI incorrects) | 🟢 BASSE |
| 14 | Gemini hardcoded weights (contextualWeights ignorés) | CERTAINE | ÉLEVÉ (scoring non-contextuel) | 🔴 CRITIQUE |
| 15 | contextualWeights absent de AnalyzeImageResponse | CERTAINE | ÉLEVÉ (goal tool aveugle) | 🔴 CRITIQUE |
| 16 | Labels techniques exposés + quantum invisible en UI | CERTAINE | MOYEN (UX décorative, valeur produit cachée) | 🟠 HAUTE |

---

## 16. PLANS D'ACTION 30→3

*(Simulation de 30 approches, sélection des 3 meilleures)*

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ): "Security First, Then Quantum"         |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10   |
|                                                             |
|   Pourquoi: Traite d'abord les 3 CRITIQUES indépendants     |
|   (sécurité + résilience) en 1 jour sans risque, puis cable |
|   le quantum (ROI exceptionnel : backend déjà fait).        |
|                                                             |
|   Wave 1 (1j): RLS diagnostic_* + ErrorBoundary + Sentry   |
|   Wave 2 (3j): Quantum bout-en-bout (types→SSE→hook→DB→UI) |
|   Wave 2b (1j): contextualWeights→Gemini + retour API      |
|   Wave 3 (1j): UX scoring + labels contextuels + goal UI   |
|   Wave 4 (0.5j): Polish (identity_pass_start, i18n)        |
|                                                             |
|   Fichiers Wave 1:                                          |
|   - migration SQL: RLS 3 tables + vérif biométriques        |
|   - src/components/EnhancementFlowErrorBoundary.tsx (créer) |
|   - telegram-handler/index.ts: catches → Sentry             |
|                                                             |
|   Fichiers Wave 2:                                          |
|   - _shared/types/api.ts: quantum_scores + quantum field    |
|   - migration SQL: history ADD quantum_scores JSONB          |
|   - enhance-image/index.ts: quantum dans payload SSE         |
|   - src/hooks/useImageAnalysis.ts: propager quantum_scores   |
|   - src/hooks/useEnhancementGeneration.ts: parser quantum    |
|   - src/components/ScoreBreakdown.tsx: afficher 16 critères  |
|                                                             |
|   Fichiers Wave 2b (Contextualisation):                     |
|   - _shared/aiClient.ts: contextWeights param → prompt      |
|   - _shared/types/api.ts: contextualWeights in Response     |
|   - analyze-image/index.ts: retourner contextualWeights     |
|   - src/hooks/useEnhancementActions.ts: setContextWeights   |
|                                                             |
|   Fichiers Wave 3 (UX Scoring):                             |
|   - src/components/ScoreBreakdown.tsx: labels contextuels   |
|   - src/components/ScoreBreakdown.tsx: section quantum 16cr |
|   - src/hooks/useEnhancementGeneration.ts: goal activated   |
|   - locales/*.json: clés i18n 16 critères quantum (6 langs) |
|                                                             |
|   Risques: Tester calculateRefinementGoal avec vrais scores  |
+-------------------------------------------------------------+
| PLAN B: "Quantum First" — Fonctionnalité avant sécurité     |
|   Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10   |
|                                                             |
|   Pourquoi: Le quantum scoring est le différenciateur        |
|   produit — l'activer en premier est le meilleur ROI         |
|   marketing. La sécurité suit dans la foulée.               |
|                                                             |
|   Risques: Laisse la sécurité exposée pendant 3+ jours.     |
|   Acceptable seulement si le produit n'est pas encore en    |
|   prod avec de vrais utilisateurs.                          |
+-------------------------------------------------------------+
| PLAN C: "Full Sweep" — Tout en parallèle                    |
|   Impact: 10/10 | Faisabilité: 6/10 | Effort/Valeur: 6/10  |
|                                                             |
|   Pourquoi: Résout tous les axes en une seule semaine.      |
|   Idéal avec 2 développeurs (sécurité / quantum en          |
|   parallèle). Risque de conflits si mono-dev.               |
|                                                             |
|   Risques: Scope large, revue de code complexe, regressions |
|   possibles si non testé axe par axe.                       |
+-------------------------------------------------------------+
```

---

## 17. ROADMAP EN VAGUES

### Projection des scores après chaque vague

| Axe | Actuel | Après V1 | Après V2 | Après V3 | Cible |
|-----|--------|---------|---------|---------|-------|
| S — Scoring Quantum | 32 | 32 | **88** | **95** | 100 |
| H — Backend↔Backend | 65 | **72** | 75 | **85** | 100 |
| I — Frontend↔Backend | 62 | 65 | **85** | **90** | 100 |
| J — Frontend↔Frontend | 44 | 44 | **72** | **80** | 100 |
| E — SSE Events | 70 | 70 | **82** | **92** | 100 |
| R — Sécurité RLS | 62 | **90** | 90 | **95** | 100 |
| D — Base de Données | 66 | **72** | **85** | **90** | 100 |
| X — Error Handling | 44 | **68** | 72 | **82** | 100 |
| L — i18n | 78 | 78 | 80 | **92** | 100 |
| C — Contextualisation | 51 | 51 | **80** | **92** | 100 |
| U — UX Scoring | 31 | 31 | **55** | **88** | 100 |
| G — Goal Tool | 43 | 43 | **75** | **90** | 100 |
| **GLOBAL** | **54** | **63** | **79** | **89** | **100** |

### Vague 1 — SÉCURITÉ & RÉSILIENCE (1 jour)

```
V1.1 Migration RLS — diagnostic_jobs, diagnostic_iterations, diagnostic_logs
     → 3 tables, pattern identical aux tables core (user SELECT/INSERT + admin ALL WITH CHECK)

V1.2 Vérifier RLS — user_identity_profile, user_enhancement_preferences
     → Lire les migrations, patcher si absent

V1.3 ErrorBoundary React
     → Créer EnhancementFlowErrorBoundary.tsx
     → L'intégrer autour d'EnhancementFlow dans le routing

V1.4 Sentry dans telegram-handler
     → catch (e) { sentryHelper.capture(e); /* non-blocking */ } × 3

V1.5 Suppression tables orphelines
     → DROP TABLE image_analysis_cache (migration)
     → DROP TABLE analysis_diagnostics (migration)
```

### Vague 2 — QUANTUM BOUT-EN-BOUT + CONTEXTUALISATION (4 jours)

```
V2.1 Types backend (api.ts)
     → quantum_scores: EvaluationScores | null dans AnalyzeImageResponse
     → quantum: EvaluationScores | null dans VariantScores
     → contextualWeights?: ContextWeights dans AnalyzeImageResponse

V2.2 Migration DB
     → ALTER TABLE history ADD COLUMN quantum_scores JSONB DEFAULT NULL

V2.3 SSE backend (enhance-image/index.ts)
     → Inclure quantumScores dans le payload de l'event variant

V2.4 Propagation frontend
     → useImageAnalysis: extraire et retourner quantum_scores + contextualWeights
     → EnhancementContext: ajouter initialQuantumScores
     → EnhancementFlow: alimenter initialQuantumScoresProp

V2.5 Hook SSE (useEnhancementGeneration)
     → Parser data.scores.quantum dans le handler variant
     → Corriger le type de variantScoreData pour inclure quantum

V2.6 Contextualisation Gemini (AXE C)
     → aiClient.ts: passer contextWeights en paramètre de scoreImageWithQuantumScoring()
     → Injecter les poids dynamiques dans le prompt Gemini (remplace les hardcodés)
     → analyze-image/index.ts: retourner contextualWeights dans la réponse

V2.7 Goal Tool activation (AXE G)
     → useEnhancementActions.ts: ctx.setContextWeights() désormais déclenché
     → calculateAdaptiveGoal() reçoit vrais poids → goals contextualisés
     → calculateRefinementGoal() activé via variantScoreData.quantum non-null

V2.8 Refinement & UI (AXE U partial)
     → ScoreBreakdown: section expandable 16 critères avec labels UX
     → GeminiAnalysisData frontend: ajouter les champs manquants
     → Valider calculateRefinementGoal avec vrais quantum scores
```

### Vague 3 — UX SCORING & POLISH (1.5 jours)

```
V3.1 UX Scoring contextuelle (AXE U)
     → ScoreBreakdown: labels contextuels par catégorie/dérivé (map UX)
     → Bloc "Pourquoi ce score?" contextuel (variable selon dérivé actif)
     → Section expandable "Analyse détaillée 16 critères" (4 groupes × 4)
     → HistoryCard: afficher dérivé + score cible au moment de la génération
     → Clés i18n pour les 16 critères quantum dans les 6 langues

V3.2 SSE identity_pass_start
     → Ajouter handler dans useEnhancementGeneration
     → Afficher "Verrouillage biométrique actif..." dans GenerationProgressView

V3.3 i18n
     → Extraire strings crédit vers t('errors.insufficientCredits')
     → Fallback générique traduit sur erreurs backend

V3.4 Backend resilience
     → AbortController 10s sur les fetch externes (telegram, github)
     → Logger les catches regression_corpus
     → Conditionner console.log au LOG_LEVEL

V3.5 Frontend architecture
     → Extraire les 54 useState d'EnhancementFlow en hooks métier
     → Migrer les fetches serveur vers React Query
```

---

## VERDICT FINAL

```
Score actuel    : 54/100 — FRAGILE (12 axes, score révisé avec C+U+G)
Score cible     : 100/100

3 DÉCONNEXIONS SYSTÉMIQUES À FORT ROI identifiées :

1. QUANTUM SCORING (AXE S=32, impact ×8 axes)
   Backend calcule 16 critères → 0% propagé en production.
   Fix = câbler les types + SSE + DB + frontend.
   ROI exceptionnel : la fonctionnalité existe déjà.

2. CONTEXTUALISATION (AXE C=51, AXE G=43)
   45+ configs de poids calibrés → jamais transmis à Gemini ni au goal tool.
   Fix = 2 fichiers (aiClient.ts + analyze-image/index.ts).
   ROI immédiat : contextualWeights.ts déjà fait à 100%.

3. UX SCORING (AXE U=31)
   Scores affichés sans signification actionnable.
   Fix = labels contextuels + section quantum expandable.
   ROI produit : différenciateur perçu par l'utilisateur.

Après Vague 1 (1 jour)  : 63/100 — Sécurisé (RLS + ErrorBoundary)
Après Vague 2 (4 jours) : 79/100 — Quantum + Contextualisation actifs
Après Vague 3 (1.5 jrs) : 89/100 — UX Scoring + Polish
Post-refactor J+1 mois   : 100/100 — Certification
```
