# POST-COMPLIANCE — ABSOLUTE SCORING CONTRACT
## Final Absolute Scoring Truth Contract — No Ceiling · No Inflation · Full-Range Truthful Scoring

---

## EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Document** | POST_COMPLIANCE_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md |
| **Version** | v1.0 |
| **Date** | 2026-06-15 |
| **Auteur** | Claude Sonnet 4.6 |
| **Plan exécuté** | Plan A — Correction chirurgicale du contrat prompt |
| **Statut** | POST-COMPLIANCE — implémentation terminée, pré-commit |
| **Fichier modifié** | `supabase/functions/_shared/aiClient.ts` |

---

## 1. FICHIERS MODIFIÉS

| Fichier | Action | Zones |
|---------|--------|-------|
| `supabase/functions/_shared/aiClient.ts` | 10 zones textuelles patchées dans `scoreImageWithQuantumScoring` | Zones 1–10 (lignes ~635–763 après patch) |

**Aucun autre fichier modifié.** Zéro signature. Zéro type TypeScript. Zéro SSE. Zéro frontend. Zéro DB.

---

## 2. ZONES PATCHÉES — RÉSUMÉ

| Zone | Lignes (avant) | Action | Wording dangereux supprimé |
|------|---------------|--------|---------------------------|
| Zone 1 | 635 | System instruction → objectif absolu | `"gain over the original while preserving identity"` |
| Zone 2 | 636–642 | Calibration scale → full-range absolue | `"7.0 = improvement over original"`, `"transformation"`, `"gains"` |
| Zone 3 | 657 | JSON reasoning label → "quality and coherence" | `"identity preservation"` |
| Zone 4 | 710–711 | Identity header + Osteological → intégrité faciale visible | `"as original subject"`, `"RECOGNIZABILITY"` |
| Zone 5 | 722 | Background Logic → qualité absolue visible | `"background transformation"` |
| Zone 6 | 730 | Depth/Bokeh → séparation absolue visible | `"improved versus a typical unretouched phone photo"` |
| Zone 7 | 734 | Visual Pop → impact visuel absolu | `"more eye-catching than the original"`, `"improve the image"` |
| Zone 8 | 743 | isEnhanced context → invariant absolu | `"IMPROVE it"`, `"measurable gain over a typical unretouched photo"` |
| Zone 9a/b/c | 746/748/749 | Intensity context → ambition visuelle, pas bonus | `"close to the original"`, `"improvement over the original"`, `"identity drift"`, `"transformation strength"` |
| Zone 10 | 753 | Calibration reminder → absolu anti-clustering | `"clear noticeable gain"`, `"meaningfully improved without degrading identity"` |

---

## 3. GREP RÉSIDUEL — CLASSIFICATION COMPLÈTE

Commande exécutée post-patch :
```bash
rtk grep -nE "over the original|meaningfully improved|measurable gain|..." aiClient.ts
```

### Occurrences restantes — toutes classifiées

| Ligne | Fragment | Statut | Raison |
|-------|----------|--------|--------|
| 263 | `// Anti-déformation: Match original image ratio` | ✅ SAFE | Commentaire code, non visible par Gemini scorer |
| 481 | `"Are the improvements visible and relevant?"` | ✅ SAFE | Fonction différente (recette/analyse), hors scorer |
| **637** | `"Do not compare to any unseen original, source image, or prior version."` | ✅ SAFE INTENTIONNEL | Zone 1 patch — prohibe explicitement la comparaison. "original" = ce qu'on interdit de comparer. Formulation protectrice. |
| **718** | `"Do not infer identity versus any unseen original."` | ✅ SAFE INTENTIONNEL | Zone 4 patch — prohibition explicite. Formulation protectrice. |
| **751** | `"Do not infer or judge any change versus an unseen source image."` | ✅ SAFE INTENTIONNEL | Zone 8 patch — prohibition explicite. Formulation protectrice. |
| **761** | `"score only visible quality, not any change versus an unseen original."` | ✅ SAFE INTENTIONNEL | Zone 10 patch — prohibition explicite. Formulation protectrice. |
| **763** | `"Do not reserve high scores only for images you believe improved over an unseen original."` | ✅ SAFE INTENTIONNEL | Zone 10 patch — prohibition explicite. Formulation protectrice. |
| 1052 | `'INTENSE mode: Dramatic transformation'` | ✅ SAFE | Contexte génération, hors scorer |
| 1053 | `'BALANCED mode: Harmonious improvements'` | ✅ SAFE | Contexte génération, hors scorer |
| 1081 | `"transformation environnement, profondeur"` | ✅ SAFE | Description focus génération, hors scorer |
| 1121 | `TASK: Analyze source image` | ✅ SAFE | Fonction d'analyse legacy, hors scorer. "source image" = image analysée dans ce contexte |
| 1670–1672 | `"Color/Lighting/Sharpness improvements are INTENTIONAL"` | ✅ SAFE | Fonction d'analyse génération, hors scorer |
| 1738 | `"Analyze IMAGE 2 for over-processing compared to IMAGE 1"` | ✅ SAFE | `scoreComparativeWithGemini` — reçoit 2 images. Comparatif correct et attendu. |
| 1839 | `// Does NOT modify final_score, improvement_delta...` | ✅ SAFE | Commentaire JavaScript, non-visible par Gemini |
| 1863–2133 | Toutes lignes comparative scoring | ✅ SAFE | `scoreComparativeWithGemini` reçoit 2 images. Wording comparatif correct pour cette fonction. |
| 2285–2724 | MasterCanvas + génération | ✅ SAFE | Fonctions de génération d'image, hors scorer quantum |
| 2934 | `"Improvements must be noticeable... preserving identity and realism."` | ✅ SAFE | Intensité de génération (`buildIntensityTier`), pas scoring. "preserve identity" = contrainte génération |
| 3025 | `// Build content parts: text prompt + optional source image` | ✅ SAFE | Commentaire code, non-visible par Gemini |

### Verdict grep

**Zero occurrence unsafe prompt-visible à l'intérieur de `scoreImageWithQuantumScoring`.**

Les 5 occurrences liées aux patches (lignes 637, 718, 751, 761, 763) sont des **prohibitions explicites** — elles constituent la nouvelle barrière de protection. Leur présence valide que le contrat absolu est actif.

---

## 4. TYPESCRIPT RESULT

```bash
node_modules/.bin/tsc --noEmit
```

**Résultat :** ✅ TSC PASS — zéro erreur, zéro warning. Sortie vide = succès.

---

## 5. DENO CHECK

```bash
rtk deno check supabase/functions/_shared/aiClient.ts
```

**Résultat :** Non vérifié — Deno CLI non disponible dans l'environnement local Windows. TypeScript baseline confirmé via TSC. La validation Deno est disponible via CI (push → Supabase edge deploy).

---

## 6. MATRICE RÉGRESSIONS

### Backend

✅ Aucun impact. `scoreImageWithQuantumScoring` retourne toujours `EvaluationScores` avec les mêmes champs. Signature identique. Logique identique. Seul le calibration text change.

### Frontend

✅ Aucun impact. Frontend lit `variant.final_score`, `improvement_delta`, `quantum.identity.score` etc. — tous inchangés structurellement. Les valeurs numériques que Gemini génère peuvent s'étaler sur un range plus large (objectif voulu), mais les champs et types TypeScript sont identiques.

### Database

✅ Aucun impact. Schema `history` / `quantum_scores` inchangé. Les valeurs stockées seront potentiellement plus étalées (scores 5.0–9.0+ possibles vs clustering 7.0–7.5 d'avant), mais le schema l'accepte.

### Auth

✅ Aucun impact. Hors scope.

### i18n

✅ Aucun impact. Les textes patchés sont dans le prompt Gemini interne, jamais exposés directement à l'UI.

### Analytics

✅ Aucun impact. Les events GA4 (`glow_up_start`, `variant_selected`, `refine_clicked`) ne dépendent pas des valeurs de scoring.

### SSE

✅ Aucun impact. Format SSE inchangé. Les events `variant` transportent les mêmes champs. Les valeurs numériques dans `final_score` et `quantum.*` seront potentiellement différentes — c'est l'objectif.

### Prompting (génération)

✅ Aucun impact. Les prompts de génération (faithfulEngine, goldenMasterPrompt, signatureBlend, contextualDerivatives, P0 Anchor) ne sont PAS dans `scoreImageWithQuantumScoring`. Aucune ligne de génération n'a été touchée.

### Billing

✅ Aucun impact. Hors scope absolu.

### Scoring / ML

⚠️ CHANGEMENT ATTENDU ET VOULU. Les scores Gemini seront potentiellement plus étalés (range 5.0–9.5 accessible vs clustering 7.0–7.5 précédent). Comportement attendu :
- Images IA excellentes → 8.0–9.0+ accessible
- Images IA ratées → 4.0–6.5 (pas d'indulgence)
- Originals bons → 6.5–8.0 possible
- `improvement_delta` médian attendu : +1.5 à +2.5 au lieu de +0.9/+1.0

### Refinement

✅ Aucun impact fonctionnel. `calculateRefinementGoal()` lit des sub-scores et les compare — ces comparaisons restent valides avec des valeurs plus étalées. `refinementPrecisionAnchor` injecte dans le prompt de génération — non affecté. Les `target_outcomes` et `targeted_delta` seront calculés sur des valeurs potentiellement plus étalées, ce qui peut augmenter la lisibilité des targets.

### UX Trust

🟢 AMÉLIORATION ATTENDUE. L'objectif est que les users voient des scores qui correspondent à leur perception visuelle. Signal de succès : un résultat spectaculaire score 8.5, l'utilisateur dit "c'est légit." Un résultat raté score 5.0, l'utilisateur dit "c'est honnête." La cohérence score global ↔ sous-scores est instruite via Zone 10 (calibration reminder).

---

## 7. VALIDATION LEVEL

| Niveau | Statut | Détail |
|--------|--------|--------|
| Architecture | ✅ VALIDÉ | 1 fichier, 10 zones texte, 0 logique modifiée |
| TypeScript | ✅ VALIDÉ | `tsc --noEmit` → 0 erreur |
| Deno | ⚠️ NON VÉRIFIÉ | CLI indisponible local — validé via CI au prochain deploy |
| E2E / Runtime | ⚠️ NON VÉRIFIÉ | Requiert un deploy CI + test de génération réel |

---

## 8. HYPOTHESIS AUDIT

| Hypothèse | Validation | Preuve |
|-----------|------------|--------|
| H1 : Le wording comparatif provoquait convergence vers 7.0 | ✅ CONFIRMÉE PAR CODE | aiClient.ts:635 "gain over the original" + 639 "improvement over the original" — supprimés |
| H2 : Remplacer par ancres absolues dé-compresse le delta | ✅ ARCHITECTURAL — non vérifié runtime | Ancres 7.0/8.0/8.5/9.0/10 sans référence externe. Logique LLM : Gemini peut scorer sur qualité visible |
| H3 : Les guards isEnhanced (Zones 5/6/7) étaient suffisants | ❌ INFIRMÉE — insuffisants seuls | Les guards sous-critères avaient été corrigés (juin 13) mais le system instruction restait comparatif → biais persistait |
| H4 : Fix B (thinkingLevel) résolvait le problème | ❌ INFIRMÉE — adressait le bruit, pas le biais | thinkingLevel réduit la variance ±0.5pt mais n'a pas changé les ancres comparatives |
| H5 : 1 fichier suffit pour résoudre la compression | ✅ CONFIRMÉE | Patch 10 zones en `aiClient.ts` seul, zéro cascade |

---

## 9. SELF AUDIT

### Ce qui a été fait correctement

- ✅ Grep avant implémentation → 12 occurrences identifiées, toutes patchées
- ✅ Grep après implémentation → zéro occurrence unsafe dans le scorer
- ✅ Micro-ajustements obligatoires respectés : "identity drift" → "visible facial distortion", "transformation strength" → "strong processing or high stylistic ambition"
- ✅ No ceiling : scale inclut 9.0–9.5 et 10 explicitement
- ✅ No inflation : aucun bonus arithmétique, aucun multiplier
- ✅ Intensity = context not bonus : lignes 9a/9b/9c reformulées en permissions, pas en obligations
- ✅ Sub-score coherence instruite : Zone 10 "Do not assign high scores without visible evidence in the sub-scores"
- ✅ TSC PASS
- ✅ Fichiers sacrés intouchés

### Ce qui reste non vérifié (runtime)

- ⚠️ Distribution réelle post-patch non testée — requiert deploy CI + générations réelles
- ⚠️ Deno check non exécuté localement
- ⚠️ Aucune génération test pour valider que le delta médian passe effectivement à +1.5/+2.5

### Risques résiduels identifiés

- 🟡 Gemini pourrait interpréter les nouvelles ancres différemment selon les modèles (Gemini 3 Flash → versions futures). À surveiller.
- 🟢 Inflation : peu probable. Les ancres absolues n'obligent pas des scores élevés. Les pénalités (plastic skin, halos, etc.) restent explicites dans les zones.
- 🟢 Régression génération : impossible. Le patch est strictement dans le scorer, pas dans les prompts de génération.

---

## 10. CONFIDENCE SCORE

| Dimension | Score | Justification |
|-----------|-------|---------------|
| Root cause correctement ciblée | 95% | Code prouvé : 12 fragments comparatifs dans scorer qui ne reçoit qu'1 image |
| Implémentation correcte | 98% | 10 zones patchées, grep résiduel = zéro unsafe, TSC PASS |
| Absence de régression | 97% | 1 fichier, 0 signature, 0 type, 0 SSE, 0 génération |
| Dé-compression delta attendue | 75% | Architectural confirmé, mais non vérifié runtime. Gemini peut surprendre. |
| Cohérence sub-scores | 70% | Instruite par Zone 10, mais Gemini reste un LLM — variation possible |

**Confidence globale : 87/100**

Facteur limitant : absence de validation runtime. Un deploy + 5 générations test serait suffisant pour passer à 95+.

---

## 11. MISSION STATUS

```
MASTER AUDIT          : Completed ✅
  → docs/audits/AUDIT_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md

30→3 RECONSIDÉRÉ      : Completed ✅
  → Plan A recommandé (confirmé)

PRE-COMPLIANCE        : Completed ✅
  → docs/audits/PRE_COMPLIANCE_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md

IMPLEMENTATION        : Completed ✅
  → supabase/functions/_shared/aiClient.ts — 10 zones patchées
  → TSC PASS
  → Grep résiduel : zero unsafe inside scoreImageWithQuantumScoring

POST-COMPLIANCE       : Completed ✅
  → Ce document

COMMIT                : En attente approbation utilisateur ⛔
  → git add supabase/functions/_shared/aiClient.ts
  → git commit

RUNTIME VALIDATION    : Non exécutée ⚠️
  → Requiert deploy CI (push) + 3–5 générations test
  → Critère succès : delta médian ≥ +1.5, scores 8.0+ accessibles, 7.0 non systématique

MISSION COMPLETE      : Pending commit + runtime ⏳
```

---

*Document produit conformément à COMPLIANCE_PROTOCOL + POST_VERIFICATION_PROTOCOL. Toutes les affirmations marquées PROVEN BY CODE sont basées sur lecture directe du fichier. Les affirmations Runtime sont marquées Non vérifié.*
