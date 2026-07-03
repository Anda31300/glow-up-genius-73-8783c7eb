# VERIFICATION — Master Canvas Final Variant Tier Hotfix (C2)

**Date** : 2026-07-03
**Mission** : P0 Master Canvas Final Variant Strength / Tier Hotfix
**Plan approuvé** : C2 — mode-aware cap floor (C1A/C1B/C3 rejetés sur preuve)
**Audits sources** : POST-MASTER-CANVAS VARIANT PASS AUDIT (2026-07-03) + `docs/audits/FORENSIC_REGRESSION_AUDIT_FAITHFUL_2026-07-03.md`
**Hotfix précédent lié** : `333fc45f` (pré-passe MC, M2+M1) — déployé, insuffisant seul (verdict visuel runtime inchangé)

## 1. Résumé de mission
Après Master Canvas, `MASTER_CANVAS_MAX_STRENGTH` (0.42 NANO / 0.35 FLUX) écrasait `finalStrength` pour tous les techniciens et tous les modes → le contrat d'intensité passait de `[MAGNITUDE TIER]: strong` (0.58 faithful intense NANO, `universalMatrix:646`) à `standard` (seuil strong = 0.52, `aiClient buildIntensityContract`). Intense devenait textuellement équivalent à Balanced sur les jobs MC — cause principale du ressenti « techniciens manuels faibles avec MC ».

## 2. Root cause (PROVEN BY CODE)
- Cap appliqué à la boucle variant, technicien-agnostique, MC-gated (`enhance-image:3306`), sans échappatoire (deblur bypass force le cap même sur source floue ; outpainting neutralisé après MC).
- `strength` est un paramètre **textuel-only** sur toute la surface provider atteignable : Replicate nano-banana `prompt_strength_supported=false` (`generationProvider:109`), FAL nano-banana « no strength field » (`falAdapter:31`), Gemini « dead as a provider param » (`aiClient:3424`). L'unique consommateur mécanique (`generateWithFalFluxI2I`) a zéro appelant (code mort).
- Le cap n'apportait donc **aucune protection mécanique d'edge blending** — son seul effet réel était de dégrader le tier textuel.

## 3. Fix implémenté (C2)
`supabase/functions/enhance-image/index.ts`, bloc MASTER CANVAS STRENGTH REDUCTION (~:3300-3325), un seul hunk (+15/−3) :
- `MASTER_CANVAS_STRONG_TIER_FLOOR = 0.52`
- `mcCapEffective = intensityMode === 'intense' ? Math.max(MASTER_CANVAS_MAX_STRENGTH, MASTER_CANVAS_STRONG_TIER_FLOOR) : MASTER_CANVAS_MAX_STRENGTH`
- `mcCapEffective` utilisé dans la condition, l'assignation et le log.

## 4. Effets
| Mode (NANO faithful) | Avant | Après |
|---|---|---|
| Intense | 0.58 → 0.42 → tier standard | 0.58 → **0.52 → tier strong** |
| Balanced | 0.48 → 0.42 → standard | inchangé |
| Subtle | 0.38 (cap no-op) | inchangé |
| Intense FLUX (banana-pro) | 0.50 → 0.35 | 0.50 (cap no-op — identique au non-MC) |

## 5. Garanties
- Non-MC : inchangé (bloc gated `requiresMasterCanvas`).
- Edge continuity : protections réelles intactes (blending alpha pixel de la pré-passe + clause EDGE CONTINUITY `faithfulEngine:741-743` + anti-dark-frame) ; le cap numérique n'a jamais protégé mécaniquement les bords (§2).
- R1 / A1 / mandats techniciens / Focus Mandates / Restorer / scoring / billing : non touchés.
- Auto vs manuel : routage identique conservé ; le fix bénéficie aux deux (cap technicien-agnostique).
- `clampOverride` (tunable Telegram) conservé pour `MASTER_CANVAS_MAX_STRENGTH`.

## 6. Validations
- `tsc --noEmit` : exit 0, zéro erreur.
- **Deno unavailable locally — Deno validation left to CI** (`deno check` + `deno test` au déploiement).

## 7. Plan de validation runtime
1. Même image problématique + ratio déclenchant MC + technicien manuel + Intense → logs attendus : `MASTER CANVAS STRENGTH CAP: 0.58 → 0.52` puis contrat `[MAGNITUDE TIER]: strong`.
2. Contre-test balanced (cap 0.42, tier standard, inchangé) et non-MC intense (aucun log de cap).
3. Verdict visuel : Intense manuel après MC doit retrouver puissance et différenciation technicienne.

## 8. Rollback
Commit dédié, hunk unique → `git revert <sha>` (redéploiement CI propre, aucune migration).

## 9. Couplage documenté
La constante 0.52 duplique le seuil `strong` de `buildIntensityContract` (`aiClient:3320`) — si les seuils de tier changent un jour, re-synchroniser (commenté dans le code).
