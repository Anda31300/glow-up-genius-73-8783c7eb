# VERIFICATION POST-RÉSOLUTION — V35.1 lighting_style + atmosphere_style + as-never + Step 5c
**Date :** 2026-04-28  
**Agents :** 3 parallèles (Audit-Source partiel / Regression+Type-Safety / Cross-Module)  
**Commits couverts :** V35.1a (lighting+atmosphere+as-never) + V35.1b (negative_anchors Step 5c)

---

## Scorecard Before → After

| Axe | V35.0 | V35.1 | Delta |
|---|---|---|---|
| AXE 1 — Data Model | 3.5/10 | 8/10 | +4.5 — 4/4 nouvelles dimensions couvertes |
| AXE 2 — Override Engine | 5.5/10 | 8/10 | +2.5 — strip 5b couvre lighting+atmosphere+mood+pose, 5c couvre negative_anchors |
| AXE 6 — Negative Anchors | 5/10 | 8/10 | +3 — Step 5c : strip vocab dérivé + negative_prompt (double path) |
| AXE 5 — Frontend UI | 3.5/10 | 7.5/10 | +4 — 4 nouveaux champs, showUrl correct |
| **GLOBAL estimé** | **5.1/10** | **~7.6/10** | **+2.5** |

---

## Agent 2 — Regression + Type-Safety (12/12)

| # | Check | Verdict |
|---|---|---|
| 1 | DOMAIN_TO_BLEND_DIM mood/pose V35.0 intact | ✅ |
| 2 | Step 5 (stripTerms) fires indépendamment | ✅ |
| 3 | Step 5b — 4 entrées lighting/atmosphere/mood/pose | ✅ |
| 4 | Step 5c gate `expandedNegative.length > 0` | ✅ |
| 5 | Faithful mode gate en première position | ✅ |
| 6 | TAIL — 10 bullets total (6 originaux + 2 V35.0 + 2 V35.1) | ✅ |
| 7 | `markers_jsonb as never` non modifié (intentionnel) | ✅ |
| 8 | Original 6 dims avec showUrl=true | ✅ |
| 9 | domainHasContent — 11 clés exhaustives | ✅ TYPE-SAFE |
| 10 | DOMAIN_TO_BLEND_DIM lighting+'lighting', atmosphere+'atmosphere' valides | ✅ TYPE-SAFE |
| 11 | StyleMatrix import statique + cast `as StyleMatrix \| null` correct | ✅ TYPE-SAFE |
| 12 | Step 5c type safety — même pattern que Step 5 | ✅ TYPE-SAFE |

---

## Agent 3 — Cross-Module (12/12)

| # | Flow | Verdict |
|---|---|---|
| 1 | FE form — STYLE_DIMS inclut lighting_style et atmosphere_style | ✅ |
| 2 | savePersona — 2 champs dans styleMatrix → DB | ✅ |
| 3 | openPersonaStudio — hydratation avec `?? ""` fallback | ✅ |
| 4 | applyPersonaOverride Step 1 — personaLighting + personaAtmosphere lus | ✅ |
| 5 | Step 5b — getDimensionVocab strip pour lighting et atmosphere | ✅ |
| 6 | TAIL — bullets LIGHTING IS et ATMOSPHERE IS émis | ✅ |
| 7 | expandedNegative peuplé via SYNONYM_MAP | ✅ |
| 8 | Step 5c — strip word-boundary sur modifiedPrompt | ✅ |
| 9 | Double path : strip positif ET negative_prompt simultanément | ✅ |
| 10 | Edge case negative_anchors vides → Step 5c no-op | ✅ |
| 11 | StyleMatrix import ligne 47 + 2 occurrences cast corrigées | ✅ |
| 12 | markers_jsonb `as never` non touché sur ses 2 occurrences | ✅ |

### Bug trouvé et corrigé pendant la vérification

**Step 5b — regex manquait les word-boundary anchors `\b`**  
`personaOverride.ts:604` — Step 5b utilisait `new RegExp(escaped, 'gi')` sans `\b`, contrairement à Step 5 (ligne 583) et Step 5c (ligne 618). Risque de faux positifs sur sous-chaînes.  
Fix appliqué immédiatement : `new RegExp(\`\\\\b${escaped}\\\\b\`, 'gi')`. tsc ✅.

---

## Checklist Conflits (Étape 3 MASTER_MISSION_PROTOCOL)

- [x] Nouveaux champs SSE → N/A
- [x] Mutations état existant → additions uniquement ✅
- [x] Scoring → N/A
- [x] UI → showUrl correct pour 4 dims, defaults true pour 6 originaux ✅
- [x] i18n → 6 langues × 4 nouvelles clés ✅
- [x] Backend SSE → non impacté ✅
- [x] Suppressions → aucune ✅

---

## Backlog restant

| Item | Priorité | Effort |
|---|---|---|
| P0.5 Banner UI baseline character | P1 | 1h |
| P1.1-P1.8 pipeline training enrichi (migrations, jauges UI) | P1 | 16h total |
| P0.VIS test visuel manuel (user action) | Validation | 15min |

*Date : 2026-04-28 | Auditeur : Claude Sonnet 4.6 | Mode : POST-RESOLUTION*
