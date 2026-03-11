# RAPPORT DE SESSION — 2026-03-11
# Glow Up Genius v18.0 — Post-Vagues 1/2/3 Ultra Deep Audit

**Auditeur :** Claude Sonnet 4.6
**Date :** 2026-03-11
**Méthodologie :** Exploration AST + cross-reference flux SSE → hooks → composants + analyse causale bugs UI
**Périmètre :** Vagues 1, 2, 3 exécutées + état réel du frontend quantum scoring

---

## 1. CE QUI A ÉTÉ FAIT (VAGUES 1/2/3)

### Vague 1 — "Industrial Shield" ✅
| Item | Commit | Status |
|------|--------|--------|
| Atomicité crédits (SELECT FOR UPDATE → `deduct_credits_atomic`) | c051dda | ✅ |
| Rollback SSE si 0 variant réussi (`refund_credits_sse_failure`) | c051dda | ✅ |
| RLS policies sur tables sensibles | c051dda | ✅ |
| `EnhancementFlowErrorBoundary.tsx` | c051dda | ✅ |
| Sentry connecté aux catches silencieux | c051dda | ✅ |
| Purge tables orphelines (`image_analysis_cache`, `analysis_diagnostics`) | c051dda | ✅ |

### Vague 2 — "Quantum Revelation" ✅ (backend) / ⚠️ (frontend incomplet)
| Item | Commit | Status |
|------|--------|--------|
| `quantum_scores JSONB` dans table `history` (migration) | 831ea42 | ✅ |
| `quantum_scores` dans `AnalyzeImageResponse` (api.ts) | 831ea42 | ✅ |
| `quantum` + `isQuantum` dans `VariantScores` (api.ts) | 831ea42 | ✅ |
| `perceptual_similarity`, `confidence`, `advice_combinations` dans `GeminiAnalysisData` | 831ea42 | ✅ |
| `scoreImageSmart` câblé dans `enhance-image` (16 critères dans SSE) | 831ea42 | ✅ |
| `ScoreBreakdown.tsx` section dépliable ChevronDown 16 critères | 831ea42 | ✅ |
| `DetailsTab.tsx` passe `initialQuantumScores` à ScoreBreakdown | 831ea42 | ✅ |
| i18n 16 labels × 6 langues | 831ea42 | ✅ |
| **Quantum scores variantes visibles dans VariantCarousel** | — | ❌ MANQUANT |
| **Quantum breakdown affiché après génération** | — | ❌ MANQUANT |

### Vague 3 — "Souveraineté & Performance" ✅ (partiel)
| Item | Commit | Status |
|------|--------|--------|
| Sentry CASH LEAK alert si 0 variants générés | 38b266b | ✅ |
| `QuantumScoringBadge.tsx` créé et intégré dans ScoreBreakdown | 38b266b | ✅ |
| `History.tsx` migré vers React Query (cache 30s) | 38b266b | ✅ |
| Mirror Sync 16 labels vérifié (brainWakeUp ↔ scoreImageSmart ↔ calculateRefinementGoal) | 38b266b | ✅ |
| `DerivativeOnboardingCard` | — | ❌ MANQUANT |

---

## 2. BUG CRITIQUE — LES PHOTOS PERDENT DES POINTS APRÈS GÉNÉRATION

### Cause racine identifiée : Double mismatch de rigueur

**A) Le juge initial (analyze-image) vs le juge variant (scoreImageSmart) ne jouent pas les mêmes règles :**

```
analyze-image → Gemini ("Provide scores 0-10 for theme, technical, aesthetic, identity")
    → Prompt non-strict → scores généralement généreux (ex: 7.8/10)

scoreImageSmart → scoreImageWithQuantumScoring
    → Prompt EXPLICITEMENT strict : "Be STRICT and CRITICAL. A score of 7 is good. A score of 9+ is exceptional."
    → Même bonne photo → scores plus bas (ex: 6.5/10)
```

**B) Calcul du `final_score` incohérent :**

```
Analyse initiale :
    final_score = weighted (identity×40% + aesthetic×25% + technical×20% + theme×15%)
    → 8.0 × 0.40 + 7.5 × 0.25 + 7.8 × 0.20 + 7.2 × 0.15 = 7.79

Quantum scoring variant :
    final_score = Gemini calcule librement "weighted average" sans connaître les poids
    → résultat typique : moyenne simple ≈ 7.0-7.3
```

**C) `improvement_delta` toujours 0 :**

```typescript
// enhance-image/index.ts ligne 1991
improvement_delta: 0,  // ← hardcodé, jamais calculé
```

### Impact UX
- L'utilisateur voit son score baisser après une amélioration réelle → perte de confiance
- `RegressionDialog` se déclenche injustement
- Le système confond "scoring strict" avec "régression"

### Fix requis
1. Passer le `originalScore` au `scoreImageSmart` pour calculer `improvement_delta` réel
2. Aligner la rigueur : soit les deux juges sont stricts, soit les deux sont calibrés
3. Utiliser les `contextualWeights` dans le calcul du `final_score` quantum

---

## 3. BUG CRITIQUE — QUANTUM SCORING INVISIBLE EN FRONTEND

### Flux actuel (cassé)

```
SSE event: { type: 'variant', scores: { final_score, ..., quantum: EvaluationScores, isQuantum: true } }
    ↓
useEnhancementGeneration.ts ~l.511
    ctx.setEnhancedImages([...prev, { url, scores }])  ← quantum stocké ici
    ctx.setVariantScores(map.set(i, data.scores))     ← et ici
    ↓
VariantCarousel.tsx:165
    const variantData = variantScores?.get(idx)
    ↓
    Tooltip (lignes 313-383) : affiche UNIQUEMENT
        identity_preservation, theme_relevance, aesthetic_appeal, technical_quality
        variantData.quantum → JAMAIS UTILISÉ ❌
    ↓
DetailsTab.tsx
    quantumScores={initialQuantumScores}  ← seulement la photo originale, pas les variantes ❌
```

### Ce qui est manquant concrètement
1. **VariantCarousel** : aucun affichage des 16 sous-critères par variante
2. **DetailsTab** : n'affiche pas les quantum scores des variantes générées (seulement l'original)
3. **QuantumScoringBadge** : seulement visible dans ScoreBreakdown de l'original, jamais sur les variantes
4. **ScoreDelta** : ne compare pas original → variante en 16 critères

---

## 4. SCORES ACTUELS PAR DOMAINE (sur 100)

| Domaine | Score précédent | Score actuel | Delta | Pourquoi |
|---------|----------------|--------------|-------|---------|
| Vision & Architecture | 93 | 95 | +2 | Quantum Scoring architecture complète |
| Architecture Backend | 85 | 89 | +4 | scoreImageSmart, atomicité crédits, Sentry CASH LEAK |
| Type Safety & Contrats | 72 | 82 | +10 | quantum dans VariantScores, GeminiAnalysisData complété |
| Connectivité des Flux | 88 | 84 | -4 | SSE transmet quantum mais frontend l'ignore → flux cassé |
| Cohérence Inter-Modules | 80 | 78 | -2 | Double standard de rigueur scoring (juge initial ≠ juge variant) |
| Code Mort & Dette | 70 | 72 | +2 | React Query History, hooks extractés |
| Sécurité | 90 | 92 | +2 | RLS, atomicité, Sentry |
| Qualité Code | 78 | 80 | +2 | EnhancementFlow encore 559 lignes mais mieux structuré |
| Documentation | 91 | 91 | 0 | Pas mis à jour cette session |
| Infrastructure & Résilience | 82 | 88 | +6 | CASH LEAK alert, AbortController confirmé |
| **Frontend & UX** | **75** | **62** | **-13** | Quantum invisible, photos perdent des points, badge inutilisé |
| **SCORE GLOBAL** | **82** | **83** | **+1** | Gains backend annulés par dette frontend quantum |

---

## 5. CE QUI RESTE POUR ATTEINDRE 100/100

### P0 — Critique (bloquant UX)

#### P0.1 — Afficher quantum scores dans VariantCarousel
**Fichier :** `src/components/VariantCarousel.tsx`
**Action :** Remplacer le tooltip 4-facteurs par un `ScoreBreakdown` léger avec `quantumScores={variantData.quantum}`
**Résultat :** L'utilisateur voit les 16 critères par variante

#### P0.2 — Afficher quantum scores des variantes dans DetailsTab
**Fichier :** `src/components/enhancement/DetailsTab.tsx`
**Action :** Ajouter un `ScoreBreakdown` pour la variante sélectionnée avec `quantumScores` de `variantScores.get(selectedVariantIndex)?.quantum`
**Résultat :** Comparaison avant/après en 16 critères

#### P0.3 — Corriger le biais de scoring (photos qui perdent des points)
**Fichier :** `supabase/functions/enhance-image/index.ts` + `supabase/functions/_shared/aiClient.ts`
**Action :**
  1. Calibrer `scoreImageWithQuantumScoring` avec les mêmes poids contextuels que l'analyse initiale
  2. Passer `originalScore` pour calculer `improvement_delta` réel (pas 0)
  3. Option : normaliser les deux juges sur la même échelle stricte
**Résultat :** Les scores variant ↑ sont réels, RegressionDialog ne se déclenche plus injustement

### P1 — Important (UX premium)

#### P1.1 — QuantumScoringBadge sur les variantes
**Fichier :** `src/components/VariantCarousel.tsx`
**Action :** Afficher `<QuantumScoringBadge isQuantum={variantData?.isQuantum} />` sur chaque carte variante
**Résultat :** Preuve visuelle "analysée par un laboratoire" sur chaque variante

#### P1.2 — ScoreDelta 16 critères (avant → après)
**Fichier :** `src/components/ScoreBreakdown.tsx` (ou nouveau composant)
**Action :** Afficher des flèches ↑/↓ sur chaque des 16 sous-critères entre original et variante
**Résultat :** L'utilisateur comprend exactement ce qui a amélioré

#### P1.3 — DerivativeOnboardingCard (B2.1)
**Fichier :** `src/components/DerivativeOnboardingCard.tsx` à créer
**Action :** Card éducative qui apparaît au premier usage d'une dérivative, explique les 16 critères

#### P1.4 — Persister quantum_scores dans history par variante
**Fichier :** `supabase/functions/enhance-image/index.ts`
**Vérification :** Le champ `quantum_scores JSONB` existe en DB (migration v18.0), vérifier qu'il est bien écrit lors du save

### P2 — Optimisation

#### P2.1 — Aligner `improvement_delta` dans le SSE
**Fichier :** `enhance-image/index.ts:1991`
**Fix :** `improvement_delta: quantumScores.final_score - originalScore`

#### P2.2 — Tests visuels QuantumScoringBadge
**Fichier :** `src/components/__tests__/QuantumScoringBadge.test.tsx` à créer
**Action :** Test render avec `isQuantum=true` et `isQuantum=false`

#### P2.3 — useHistoryPolling est mort (non utilisé)
**Fichier :** `src/hooks/useHistoryPolling.ts`
**Action :** Supprimer ou remplacer par `useQuery` (déjà utilisé dans History.tsx)

---

## 6. ROADMAP PRIORITAIRE VERS 100/100

```
SPRINT 1 — "Quantum Visible" (P0 uniquement)
├── P0.1 VariantCarousel quantum tooltip → ScoreBreakdown léger
├── P0.2 DetailsTab variante quantum scores
└── P0.3 Fix scoring biais (improvement_delta + calibration)
    → Projeté : Frontend UX 62 → 88, Connectivité 84 → 93, Global 83 → 91

SPRINT 2 — "Premium Experience" (P1)
├── P1.1 QuantumScoringBadge sur variantes
├── P1.2 ScoreDelta 16 critères avant/après
├── P1.3 DerivativeOnboardingCard
└── P1.4 Vérifier persistence quantum_scores en DB
    → Projeté : Frontend UX 88 → 95, Global 91 → 96

SPRINT 3 — "Zero Dette" (P2)
├── P2.1 improvement_delta réel
├── P2.2 Tests QuantumScoringBadge
└── P2.3 Supprimer useHistoryPolling mort
    → Projeté : Global 96 → 100
```

---

## 7. FICHIERS CLÉS À MODIFIER (Sprint 1)

| Fichier | Ligne cible | Modification |
|---------|-------------|--------------|
| `src/components/VariantCarousel.tsx` | ~313 (tooltip) | Remplacer 4 barres legacy par `ScoreBreakdown` avec `quantumScores` |
| `src/components/enhancement/DetailsTab.tsx` | ~66 (ScoreBreakdown original) | Ajouter un second `ScoreBreakdown` pour la variante sélectionnée |
| `supabase/functions/enhance-image/index.ts` | ~1991 | `improvement_delta: quantumScores.final_score - (body.originalScore ?? 0)` |
| `supabase/functions/_shared/aiClient.ts` | ~577 (scoring system prompt) | Ajouter les contextualWeights au prompt de scoring |

---

*Rapport généré par Claude Sonnet 4.6 — 2026-03-11*
*Prochaine révision attendue après Sprint 1*
