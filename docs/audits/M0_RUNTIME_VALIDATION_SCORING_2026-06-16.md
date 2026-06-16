# M0 RUNTIME VALIDATION — Scoring Plan A + A.2.1

**Date :** 2026-06-16
**Mode :** Validation runtime uniquement — aucun code modifié
**Scope :** Plan A (absolute scoring contract) + Plan A.2.1 (context isolation)

---

## 1. Code Pre-Check

### Plan A — Absolute Single-Image Scoring Contract (`aiClient.ts`)

| Check | Ligne | Contenu | Statut |
|---|---|---|---|
| Ancre "absolute visible quality" | 635 | `"Evaluate the absolute visible quality of this image with professional impartiality."` | ✅ |
| Interdit comparaison | 636-637 | `"Score only what is observable in the provided image. Do not compare to any unseen original, source image, or prior version."` | ✅ |
| Full range sans clustering | 638 | `"Be calibrated, evidence-based, and willing to use the full range without clustering around 7."` | ✅ |
| Anchors 6.0→10 bien définis | 640-648 | Scale complète 1-3/4-5/6.0/7.0/7.5/8.0/8.5/9.0-9.5/10 avec descripteurs | ✅ |
| Anti-cluster explicite | 650 | `"Do not cluster around 7.0. Score freely based on visible evidence."` | ✅ |
| CALIBRATION REMINDER | 761-763 | `"absolute single-image scoring — score only visible quality, not any change versus an unseen original. [...] Do not cluster around 7.0."` | ✅ |
| Grep "gain over the original" | — | 0 résultat | ✅ |
| Grep "measurable gain" | — | 0 résultat | ✅ |
| Grep "improvement over" (contexte scorer) | — | 0 résultat | ✅ |

**Plan A : CONFIRMED IN CODE**

### Plan A.2.1 — Context Isolation (`enhance-image/index.ts`)

| Check | Ligne | Contenu | Statut |
|---|---|---|---|
| 1er appel `scoreImageSmart` — 5e param | 3276 | `undefined` | ✅ |
| 2e appel `scoreImageSmart` (retry path) — 5e param | 3927 | `undefined` | ✅ |
| `recipeDescription` utilisé pour génération (ligne 2447) | 2447 | `recipeContext: recipeDescription` → buildCreativeEngine only | ✅ |
| `recipeDescription` utilisé pour SSE (ligne 4043) | 4043 | `description: recipeDescription` → SSE payload | ✅ |
| `recipeDescription` jamais passé au scorer | — | grep confirme 0 passage à scoreImageSmart | ✅ |

**Plan A.2.1 : CONFIRMED IN CODE**

### TypeScript baseline

```
node_modules/.bin/tsc --noEmit → exit 0, zero errors
```

**TSC : CLEAN ✅**

---

## 2. Deployment / CI Status

| Item | Status |
|---|---|
| Commit Plan A (`58c4cbae`) | Pushed to `main` — visible en tête de `git log` |
| Commit Plan A.2.1 (`49af4e8e`) | Pushed to `main` — top du log |
| CI auto-deploy | Chaque push à `main` redéploie les edge functions (pattern documenté en MEMORY.md) |
| Deploy confirmé manuellement | ❓ NON VÉRIFIÉ — nécessite contrôle Supabase dashboard ou logs CI |

**Statut attendu : DEPLOYED** (commits en tête de main + CI auto-deploy actif). Mais confirmation manuelle requise depuis le Supabase dashboard.

---

## 3. Runtime Test Table

**Non exécutable depuis ce contexte.** Tableau à remplir manuellement lors du test :

| # | Label | Mode | Intensity | Category | Derivative | Focus | Original score | Enhanced final score | Delta | Visual judgment | User agrees? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | Photo téléphone 1 — typique | faithful | balanced | — | — | full image | — | — | — | — | — |
| T2 | Photo téléphone 2 — typique | faithful | intense | — | — | full image | — | — | — | — | — |
| T3 | Photo téléphone 3 — typique | creative | intense | — | — | — | — | — | — | — | — |
| T4 | Cas fort visuellement | faithful | intense | portrait | LinkedIn | makeup | — | — | ≥+1.5 attendu | — | — |
| T5 | Cas raté / waxy | creative | intense | — | — | — | — | — | Doit rester ≤6.5 | — | — |

Sous-scores à relever pour T4 (cas diagnostic principal) :
```
identity.score / osteological / skin_texture / skin_tone / face_symmetry
theme.score / derivative_alignment / mood / lifestyle_fit / context_coherence
aesthetics.score / visual_pop / color_harmony / composition / depth_bokeh
technical.score / exposure / sharpness / noise / denoise_quality
final_score
improvement_delta
```

---

## 4. Score Distribution Observations

**Pas encore exécutable.** Indicateurs à observer lors des tests :

- ☑ Originals téléphone : attendu 5.0–6.8 (pas d'inflation)
- ☑ Enhanced excellent : doit pouvoir atteindre 8.0–9.0
- ☑ Anti-clustering : pas de série "7.1 / 7.2 / 7.0 / 7.1" pour des images visuellement différentes
- ☑ Cas raté : score ≤6.5 (pas d'inflation)

---

## 5. Delta Observations

**Pas encore exécutable.** Critère de validation principale :

```
AVANT Plan A (comportement documenté) : delta max ~+1.3
APRÈS Plan A : si enhanced mérite +2.0–+3.0 visuellement → delta doit le refléter
```

Signal d'alarme si : toutes les comparaisons before/after restent dans ±1.3 malgré des transformations visuellement fortes.

---

## 6. Sub-Score Coherence Audit

**Pas encore exécutable.** Checklist à appliquer sur les résultats :

```
□ final_score = (identity.score × wId) + (theme.score × wTh) + ... (calcul vérifié manuellement)
□ Chaque sous-score aligné avec son parent (osteological ≤ identity.score × ~1.2)
□ Un score visual_pop fort accompagné d'un aesthetics fort
□ Un skin_texture bas → identity.score basse
□ Aucun sous-score à 7.0 exactement sur 16 critères (signe de défaut)
```

---

## 7. Pass / Fail Decision

**EN ATTENTE DE RUNTIME DATA**

Code pre-check : **PASSED** — tout le code est conforme, TSC clean, commits déployés.
Runtime : **NOT EXECUTED** — test manuel requis par l'utilisateur.

---

## 8. If Failed — Suspected Remaining Causes

Si après test runtime le scoring reste compressé, hypothèses dans l'ordre de probabilité :

| Hypothèse | Probabilité | Signal |
|---|---|---|
| **Deploy non effectif** — CI n'a pas redéployé les edge functions | Faible (CI auto) | Vérifier dashboard Supabase → Functions → deploy timestamp |
| **Cache scorer Gemini** — contexte résiduel dans window in-flight | Faible | Redéployer manuellement via `supabase functions deploy` |
| **Prompt assemblé différemment** — param 5 `undefined` arrive mais Gemini reçoit encore du contexte via autre chemin | Moyen | Logger le prompt complet envoyé à Gemini scorer |
| **Ancrage ignoré par Gemini** — le modèle ignore les instructions de calibration | Possible | Tester avec instructions de calibration encore plus fortes (hors scope M0) |
| **`isEnhanced: true`** agit comme comparatif implicite | Faible | Vérifier comment `isEnhanced` est utilisé dans le prompt scorer |

---

## 9. If Passed — GO / NO-GO for M1

Si runtime confirme :
- Originals : 5.0–6.8 ✅
- Enhanced excellents : ≥8.0 possible ✅
- Delta décompressé : cas fort ≥+1.5 ✅
- Cohérence sous-scores : pas de clustering ✅

**→ GO M1** (Focus mandates background + full_image)

---

## 10. Mission Status

```
M0 SCORING RUNTIME STATUS

Code Pre-check        : PASSED ✅
Runtime Test          : NOT EXECUTED — requires manual test
Scoring Compression   : UNKNOWN — code is correct but runtime unconfirmed
Launch Risk           : MEDIUM (unknown until runtime)
Next Step             : Runtime test required before GO M1

Pre-Compliance M1     : BLOCKED pending M0 runtime
Implementation M1-M5  : BLOCKED pending M0 runtime
```
