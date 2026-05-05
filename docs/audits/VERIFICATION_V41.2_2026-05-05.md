# VERIFICATION V41.2 — History Polish (plan2.txt alignment)
**Date:** 2026-05-05 | **Auditeur:** Claude Sonnet 4.6 | **Mode:** POST-RESOLUTION

---

## Scope
Sprint V41.2 — polish post-migration V41.1R sur `src/pages/History.tsx` + 6 fichiers i18n.  
Plan de référence : plan2.txt (préférence utilisateur explicite).

---

## Scorecard Before → After

| Axe | Score avant | Score après | Delta | Preuve |
|-----|------------|-------------|-------|--------|
| Maintenabilité SELECT | 5/10 — inline string dupliquée x2 | 9/10 — constante unique `HISTORY_SELECT` | +4 | History.tsx:26, 138, 178 |
| UX quantum badge | 5/10 — texte long "unavailable" seulement | 9/10 — badge "Analyse détaillée" / "Détails limités" dans header | +4 | History.tsx:585-594 |
| Debuggabilité erreur | 3/10 — aucun log structuré | 9/10 — `console.group('[HISTORY QUERY ERROR]')` DEV-only | +6 | History.tsx:221-231 |
| i18n couverture | 8/10 — clés manquantes | 10/10 — 6/6 fichiers à jour | +2 | en/fr/de/es/it/pt.ts |

---

## Items résolus avec preuve

| Item | Preuve | Status |
|------|--------|--------|
| `HISTORY_SELECT` constant | `History.tsx:26` — définition; `:138` + `:178` — usage | ✅ EFFECTIF |
| Inline SELECT dupliqué supprimé | Grep: 0 occurrence de l'ancienne string inline | ✅ EFFECTIF |
| `Sparkles` importé | `History.tsx:9` — dans lucide-react import | ✅ EFFECTIF |
| Badge `quantumAvailable` | `History.tsx:588` — `t('history.quantumAvailable')` | ✅ EFFECTIF |
| Badge `quantumUnavailableShort` | `History.tsx:592` — `t('history.quantumUnavailableShort')` | ✅ EFFECTIF |
| DEV logging useEffect | `History.tsx:221-231` — `console.group('[HISTORY QUERY ERROR]')` | ✅ EFFECTIF |
| i18n `quantumAvailable` 6 langues | en:507, fr:500, de:459, es:431, it:436, pt:436 | ✅ EFFECTIF |
| i18n `quantumUnavailableShort` 6 langues | en:508, fr:501, de:460, es:432, it:437, pt:437 | ✅ EFFECTIF |
| MEMORY.md supabase@2.98.1 | MEMORY.md — section "Supabase CLI — Critical Lessons" | ✅ EFFECTIF |
| MEMORY.md schema drift lesson | MEMORY.md — "Schema Drift Rule" | ✅ EFFECTIF |

---

## Items NON résolus

Aucun — tous les items du plan2.txt ont été implémentés.

---

## Régressions vérifiées

| Check | Résultat |
|-------|---------|
| `selectVariant` micro-query `:270` intact (non remplacé par HISTORY_SELECT) | ✅ PASS |
| `quantumUnavailable` long texte `:672` intact | ✅ PASS |
| `historyQueryKey` export `:24` intact | ✅ PASS |
| Namespace `history:` unique (1/fichier × 6 fichiers) | ✅ PASS |
| Badge placement dans flex header (HistoryStatusBadge → quantum badge → score pill) | ✅ PASS |
| TSC `--noEmit` | ✅ 0 erreur |

---

## Checklist conflits (Phase 3)

- [x] SSE → N/A
- [x] Mutation état → Zéro (ajouts uniquement)
- [x] `calculateRefinementGoal()` → N/A
- [x] UI 3 vues → N/A (History uniquement, pas carousel/DetailsTab)
- [x] i18n 6 langues → ✅
- [x] Backend → N/A (frontend only)
- [x] Suppression code → Zéro (inline strings → 1 constant)

---

## Write path — confirmation finale

`enhance-image/index.ts:3779` — `supabase.from('history').update({ quantum_scores: { variants: quantumVariants } })`  
Exécuté AVANT l'événement SSE `complete`. Les nouvelles sessions AURONT `quantum_scores` non-null → badge "Analyse détaillée" s'affichera.

---

## Matrice Pareto résiduelle

| Priorité | Item | Effort | Impact |
|----------|------|--------|--------|
| P2 | Schema drift CI test (`i18n_coverage.test.ts`) | 30 min | Prévient futur 42703 |
| P2 | Sentry webhook 400/42703 (plan.txt IDÉE 6) | 1h | Alerte instantanée régression schéma |
| P2 | Test synthetic history session generator | 2h | Couverture null/non-null quantum_scores |

---

*Auditeur: Claude Sonnet 4.6 | Mode: POST-RESOLUTION | Prochaine étape: V42 ou mission suivante*
