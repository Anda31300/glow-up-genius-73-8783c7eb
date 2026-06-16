# PRE-COMPLIANCE — ABSOLUTE SCORING CONTRACT
## Final Absolute Scoring Truth Contract — No Ceiling · No Inflation · Full-Range Truthful Scoring

---

## EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Document** | PRE_COMPLIANCE_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md |
| **Version** | v1.0 |
| **Date** | 2026-06-15 |
| **Auteur** | Claude Sonnet 4.6 |
| **Plan validé** | Plan A — Correction chirurgicale du contrat prompt |
| **Audit source** | AUDIT_ABSOLUTE_SCORING_CONTRACT_2026-06-15.md |
| **Statut** | PRE-COMPLIANCE — aucun code touché, approbation requise |
| **Fichier unique** | `supabase/functions/_shared/aiClient.ts` |
| **Fichiers sacrés** | faithfulEngine · characterLockEngine · personaEngine · goldenMasterPrompt · signatureBlend · contextualDerivatives · universalMatrix · scoringConstants · types/gemini — INTOUCHABLES |

---

## TABLE DES MATIÈRES

1. [Invariant Central](#1-invariant-central)
2. [Grep Résiduel — Classification Complète](#2-grep-résiduel)
3. [10 Zones de Patch Identifiées](#3-10-zones-de-patch)
4. [Contrat No Ceiling · No Inflation](#4-no-ceiling-no-inflation)
5. [Contrat Intensity/Mode = Context, Not Bonus](#5-intensity-context-not-bonus)
6. [Contrat Global Score ↔ 16 Sub-Scores Coherence](#6-sub-score-coherence)
7. [Fichiers impactés / non impactés](#7-fichiers-impactes)
8. [Risques de violation](#8-risques)
9. [Régressions potentielles](#9-regressions)
10. [Plan de protection](#10-plan-de-protection)
11. [Validation de faisabilité](#11-faisabilite)
12. [Plan d'implémentation preview](#12-implementation-preview)
13. [Runtime validation plan](#13-runtime-validation)
14. [Mission Status](#14-mission-status)

---

<a name="1-invariant-central"></a>
## 1. INVARIANT CENTRAL — Single-Image Scoring Contract

### Règle primaire (non négociable)

> `scoreImageWithQuantumScoring` reçoit une seule image. Tant qu'une seule image est envoyée à Gemini, aucune instruction visible par Gemini dans ce scorer ne doit lui demander de juger un gain, une amélioration, une transformation, une préservation d'identité, ou une dégradation par rapport à un original absent.

### Wording interdit dans le scope scorer (lignes 629–754)

| Fragment interdit | Raison |
|-------------------|--------|
| `"gain over the original"` | Comparatif — original absent |
| `"improvement over the original"` | Comparatif — original absent |
| `"measurable gain over a typical unretouched photo"` | Comparatif par rapport à une image mentale abstraite |
| `"meaningfully improved"` | Implication de comparaison |
| `"before/after transformation"` | Comparatif structurel |
| `"preserving identity vs original"` | Original absent |
| `"degrading identity"` | Comparaison implicite vs original |
| `"better than the original"` | Comparatif direct |
| `"more eye-catching than the original"` | Comparatif direct |
| `"does not improve the result"` | Comparatif implicite |
| `"close to the original"` | Comparatif structurel |
| `"clear improvement over the original"` | Comparatif direct |

### Wording autorisé (replacement targets)

Le scorer ne doit évaluer que :

> the absolute visible quality of the provided image.

---

<a name="2-grep-résiduel"></a>
## 2. GREP RÉSIDUEL — Classification Complète

Commande exécutée (READ-ONLY) :
```bash
rtk grep -nE "over the original|meaningfully improved|measurable gain|..." aiClient.ts
```

### Occurrences INSIDE `scoreImageWithQuantumScoring` (lignes 629–754) — UNSAFE, MUST PATCH

| Ligne | Fragment | Verdict |
|-------|----------|---------|
| 635 | `"Goal: Does the enhancement provide a measurable objective gain over the original while preserving identity?"` | 🔴 UNSAFE — objectif comparatif, patch Zone 1 |
| 639 | `"7.0: Professional result — clear, noticeable improvement over the original"` | 🔴 UNSAFE — ancre comparative, patch Zone 2 |
| 640 | `"8.0: Excellent, portfolio-grade enhancement — significant visible transformation"` | 🔴 UNSAFE — "transformation" implicite comparatif, patch Zone 2 |
| 641 | `"9+: Exceptional / near-flawless, measurable gains across all dimensions"` | 🔴 UNSAFE — "gains" comparatif, patch Zone 2 |
| 711 | `"Same face shape/proportions as original subject? (8+ = clearly same person)"` | 🟡 AMBIGU — "original subject" peut être lu comme "original photo", patch Zone 4 |
| 730 | `"score whether subject-background separation improved versus a typical unretouched phone photo"` | 🔴 UNSAFE — comparatif, patch Zone 6 |
| 734 | `"score whether the result is more eye-catching than the original while remaining realistic"` | 🔴 UNSAFE — comparatif direct "than the original", patch Zone 7 |
| 743 | `"The goal was to IMPROVE it. Score whether it achieves a measurable gain over a typical unretouched photo"` | 🔴 UNSAFE — comparatif, patch Zone 8 |
| 746 | `"clearly improve the image"`, `"transformation that does not improve the result"` | 🔴 UNSAFE — comparatif implicite, patch Zone 9a |
| 748 | `"remain close to the original"`, `"Reward small but clean improvements"` | 🔴 UNSAFE — "close to original" comparatif, patch Zone 9b |
| 749 | `"Reward clear improvement over the original"` | 🔴 UNSAFE — comparatif direct, patch Zone 9c |
| 753 | `"7.0 = Professional result (clear noticeable gain). Evaluate whether the enhancement meaningfully improved without degrading identity."` | 🔴 UNSAFE — comparatif double, patch Zone 10 |

**Total : 12 occurrences unsafe dans le scorer. Toutes dans les lignes 629–754.**

### Occurrences OUTSIDE scorer — SAFE, NE PAS TOUCHER

| Ligne | Contexte | Verdict |
|-------|----------|---------|
| 263 | `// Anti-déformation: Match original image ratio` | ✅ SAFE — commentaire de code, hors prompt |
| 481 | `"Are the improvements visible and relevant?"` | ✅ SAFE — analyse initiale d'image, fonction différente |
| 1041-1042 | `'INTENSE mode: Dramatic transformation'` | ✅ SAFE — génération, pas scoring |
| 1070 | `background (environment transformation)` | ✅ SAFE — description catégorie, pas scoring |
| 1659-1661 | `"Color/Lighting/Sharpness improvements are INTENTIONAL"` | ✅ SAFE — function différente |
| 1727+ | Toutes lignes comparative scoring | ✅ SAFE — `scoreComparativeWithGemini` REÇOIT 2 IMAGES, comparatif correct |
| 1828+ | Toutes lignes comparative scoring | ✅ SAFE — `scoreComparativeWithGemini`, 2 images, hors scope |

---

<a name="3-10-zones-de-patch"></a>
## 3. DIX ZONES DE PATCH IDENTIFIÉES

Toutes dans `_shared/aiClient.ts`, toutes dans la fonction `scoreImageWithQuantumScoring` (lignes 629–754).

---

### ZONE 1 — System instruction : objectif (ligne 635)

**Avant :**
```
Evaluate with professional impartiality. Goal: Does the enhancement provide a measurable objective gain over the original while preserving identity?
```

**Après :**
```
Evaluate the absolute visible quality of this image with professional impartiality.
Score only what is observable in the provided image.
Do not compare to any unseen original, source image, or prior version.
Be calibrated, evidence-based, and willing to use the full range without clustering around 7.
```

**Justification :** Supprime l'objectif comparatif impossible. Ancre l'évaluation sur la qualité visible absolue. Interdit explicitement la référence à une image absente. Adresse la tendance de clustering à 7.0.

---

### ZONE 2 — Calibration scale (lignes 636–642)

**Avant :**
```
- 1-3: Poor quality, major issues visible
- 4-5: Below average, noticeable problems
- 6-7: Good quality, acceptable for publishing
- 7.0: Professional result — clear, noticeable improvement over the original
- 8.0: Excellent, portfolio-grade enhancement — significant visible transformation
- 9+: Exceptional / near-flawless, measurable gains across all dimensions
Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.
```

**Après :**
```
Use the full 1–10 range based only on visible quality:
- 1–3: Poor — severe visible defects such as heavy blur, clipping, broken anatomy, heavy AI artifacts, or unusable visual quality
- 4–5: Below average — noticeable issues such as soft focus, harsh or flat lighting, distracting noise, awkward composition, fake-looking textures, or obvious overprocessing
- 6.0: Acceptable — usable and publishable casually; no catastrophic flaws but limited polish or technical refinement
- 7.0: Good / polished — visually appealing, coherent, clean, above casual snapshot level, solid execution across most visible criteria
- 7.5: Strong polished quality — high visual appeal, clean execution, natural-looking details, limited visible defects
- 8.0: Professional-looking quality — compelling, well-executed, strong across most criteria, minimal visible flaws
- 8.5: Excellent quality — premium visual execution, memorable impact, high coherence, very few visible weaknesses
- 9.0–9.5: Exceptional quality — outstanding, highly polished, excellent across nearly all visible criteria
- 10: Near-perfect — extremely rare; award only when the image is essentially flawless across all visible criteria
Use 0.5 increments. Default to 5.0 if you cannot assess a criterion.
Do not cluster around 7.0. Score freely based on visible evidence.
```

**Justification :** Toutes les ancres sont maintenant absolues. Aucune référence à "over the original", "gain", "transformation". L'échelle couvre 1–10 sans plafond artificiel. 8.5/9.0/9.5 sont accessibles. 7.0 a une définition claire ("polished, above snapshot") et n'est plus la valeur refuge. La directive anti-clustering est explicite.

---

### ZONE 3 — JSON schema : reasoning identity (ligne 657)

**Avant :**
```
"reasoning": "<1-2 sentences explaining identity preservation>",
```

**Après :**
```
"reasoning": "<1-2 sentences explaining identity quality and coherence>",
```

**Justification :** "Identity preservation" implique comparison vs original. "Identity quality and coherence" évalue l'image présente uniquement. Changement d'une phrase dans le format JSON.

---

### ZONE 4 — Identity header + Osteological isEnhanced (lignes 710–711)

**Avant :**
```
⚠️ ENHANCED IMAGE — identity = RECOGNIZABILITY ONLY. Intentional retouching (skin smoothing, color grading, lighting) is NOT a flaw.
- Osteological: Same face shape/proportions as original subject? (8+ = clearly same person)
```

**Après :**
```
⚠️ PROCESSED IMAGE — identity = INTERNAL COHERENCE. Intentional retouching (skin smoothing, color grading, lighting) is NOT a flaw.
- Osteological: Does the face have natural, consistent proportions without visible deformations? (8+ = clearly realistic, well-proportioned human face)
```

**Justification :** "Same face shape/proportions as original subject" implique une comparaison avec une image source absente. Le scorer n'a aucun moyen de savoir à quoi ressemblait "the original subject". Le remplacement évalue la cohérence interne et le naturalisme du visage visible. "ENHANCED IMAGE" → "PROCESSED IMAGE" est plus neutre (le scorer traite aussi des originaux).

---

### ZONE 5 — Background Logic isEnhanced (ligne 722)

**Avant :**
```
For an ENHANCED image, score the quality and coherence of the resulting background. Do not penalize intentional background transformation when it looks visually coherent, premium, and consistent with the subject. Still penalize distracting, fake, incoherent, or low-quality backgrounds.
```

**Après :**
```
Score the visual quality and coherence of the background as it appears in this image. A background that looks premium, coherent, and consistent with the subject is rewarded. Do not penalize creative or artistically transformed backgrounds when they look visually coherent and intentional. Still penalize distracting, fake, incoherent, or low-quality backgrounds.
```

**Justification :** Suppression du mot "transformation" (comparatif implicite). Focus sur la qualité visible du fond tel qu'il est dans l'image fournie. L'invariant "pas de comparaison vs original" est respecté.

---

### ZONE 6 — Depth/Bokeh isEnhanced (ligne 730)

**Avant :**
```
For an ENHANCED image, score whether subject-background separation improved versus a typical unretouched phone photo. Intentional background softening or depth effects can count when they look coherent and premium. Still penalize artificial halos, cutout edges, fake blur, or depth errors.
```

**Après :**
```
Score the quality and naturalness of subject-background separation and depth rendering as visible in this image. Well-executed depth separation — whether optical or digitally enhanced — is rewarded when it looks coherent, natural, and premium. Still penalize artificial halos, cutout edges, fake blur, or depth errors.
```

**Justification :** Supprime "improved versus a typical unretouched phone photo" — comparatif impossible à satisfaire sans image référence. Remplace par une évaluation absolue de la qualité de séparation sujet/fond visible.

---

### ZONE 7 — Visual Pop isEnhanced (ligne 734)

**Avant :**
```
For an ENHANCED image, score whether the result is more eye-catching than the original while remaining realistic and tasteful. Intentional vibrancy, contrast, and atmospheric color can count when they improve the image. Still penalize oversaturation, artificial glow, harsh contrast, or cheap-looking edits.
```

**Après :**
```
Score the visual impact, vibrancy, and compelling quality of the image as it appears. Bold, attractive color, contrast, and atmospheric qualities are rewarded when they look coherent, realistic, and tasteful. Still penalize oversaturation, artificial glow, harsh contrast, or cheap-looking overprocessing.
```

**Justification :** Supprime "more eye-catching than the original" (comparatif direct vs original absent) et "when they improve the image" (comparatif implicite). Remplace par une évaluation absolue de l'impact visuel et de la cohérence.

---

### ZONE 8 — isEnhanced context block (ligne 743)

**Avant :**
```
📸 ENHANCED IMAGE CONTEXT: This is a professionally retouched/enhanced version of an original photo. The goal was to IMPROVE it. Score whether it achieves a measurable gain over a typical unretouched photo. Improvements like skin smoothing, color grading, lighting enhancement, sharpening are EXPECTED and should NOT lower the score.
```

**Après :**
```
📸 IMAGE CONTEXT: This image may be an original photo or a processed/retouched image. Score only the visible quality of the provided image. Do not infer or judge any improvement versus an unseen source image. Do not reward or punish the image because it appears processed — judge execution quality only. Processing such as skin smoothing, color grading, lighting enhancement, or sharpening is not penalized when executed cleanly and naturally.
```

**Justification :** Conforme à la spec utilisateur (section 6.3). Supprime "The goal was to IMPROVE it" et "measurable gain over a typical unretouched photo". Installe explicitement l'invariant "no comparison to unseen source". Préserve la règle de non-pénalisation du retouching intentionnel.

---

### ZONE 9a — Intensity INTENSE (ligne 746)

**Avant :**
```
Evaluate whether the result successfully fulfills an INTENSE enhancement request. Stronger transformation, bolder lighting, color, background changes, and higher visual impact are expected and can be rewarded when they clearly improve the image while remaining coherent, premium, realistic, and identity-safe. Do not penalize transformation strength by itself, but still penalize identity drift, plastic skin, fake artifacts, incoherent lighting, cheap-looking edits, or transformation that does not improve the result.
```

**Après :**
```
The user requested INTENSE enhancement — this image is expected to show strong visual impact, bold creative processing, and high production value. Reward strong, coherent visual execution — bold lighting, color, depth, and atmospheric quality — when it looks genuine, premium, and realistic. Do not penalize high transformation strength by itself. Do penalize identity drift (unrecognizable or distorted face), plastic or waxy skin, heavy AI artifacts, incoherent lighting, or cheap-looking overprocessing. High visual polish in an intense image can score 8.0+ when execution is genuinely excellent.
```

**Justification :** Supprime "clearly improve the image" et "transformation that does not improve the result" (comparatifs vs source absente). Remplace par des critères de qualité absolus : cohérence, réalisme, polish. Affirme explicitement que 8.0+ est accessible pour une exécution excellente (anti-clustering).

---

### ZONE 9b — Intensity SUBTLE (ligne 748)

**Avant :**
```
Evaluate whether the result successfully fulfills a SUBTLE enhancement request. The result should remain close to the original, discreet, natural, and low-intervention. Reward small but clean improvements. Penalize obvious retouching, dramatic background changes, strong color grading, visible AI transformation, or edits that exceed a subtle request.
```

**Après :**
```
The user requested SUBTLE enhancement — this image is expected to look natural, discreet, and minimal in visible intervention. Reward clean, natural-looking execution with limited visible processing. A subtle but premium result can score 7.5+ when it is genuinely clean, natural, and well-executed. Penalize obvious retouching artifacts, dramatic background changes, strong color grading, visible AI processing, or any overprocessing that makes the image look artificial or excessive.
```

**Justification :** Supprime "remain close to the original" (comparatif structurel) et "small but clean improvements" (implique comparaison). Remplace par critères d'aspect visible : naturel, discret, propre. Affirme que 7.5+ est accessible pour une subtilité bien exécutée.

---

### ZONE 9c — Intensity BALANCED (ligne 749)

**Avant :**
```
Evaluate whether the result successfully fulfills a BALANCED enhancement request. The result should show visible, polished, natural improvement without feeling excessive. Reward clear improvement over the original. Penalize underpowered changes, but also penalize excessive transformation, artificial backgrounds, or edits that feel stronger than a balanced enhancement should produce.
```

**Après :**
```
The user requested BALANCED enhancement — this image is expected to show visible, polished, natural-looking quality without feeling excessive. Reward clean, well-executed visual quality with coherent lighting, color, and detail. Penalize flat or underpowered-looking execution as well as excessive transformation, artificial backgrounds, or heavy overprocessing that makes the image look unnatural.
```

**Justification :** Supprime "Reward clear improvement over the original" (comparatif direct) et "underpowered changes" (comparatif relatif). Remplace par des critères de qualité absolus : polished, coherent, natural. Conserve la pénalisation de l'excessif.

---

### ZONE 10 — Calibration reminder (ligne 753)

**Avant :**
```
CALIBRATION REMINDER: 7.0 = Professional result (clear noticeable gain). 8.0 = Portfolio-grade. 9+ = Near-flawless. Evaluate whether the enhancement meaningfully improved without degrading identity. Score accurately and impartially.
```

**Après :**
```
CALIBRATION REMINDER: This is absolute single-image scoring — score only visible quality, not improvement over any unseen original.
5.0 = ordinary, usable phone-photo quality. 6.5 = solid casual image with decent execution. 7.0 = good, polished, clearly above snapshot level. 7.5 = strong polished quality. 8.5 = excellent premium-quality image. 9.5 = exceptional and rare.
Do not cluster around 7.0. Do not reserve high scores only for proven improvement over an original you cannot see. Do not assign high scores without visible evidence in the sub-scores.
Score accurately and impartially.
```

**Justification :** Conforme à la spec utilisateur (section 6.5). Supprime "clear noticeable gain" et "Evaluate whether the enhancement meaningfully improved without degrading identity" (double comparatif). Installe explicitement l'invariant absolu. Ancres non comparatives. Directive anti-clustering renforcée. Lien explicite entre le score global et les sous-scores.

---

<a name="4-no-ceiling-no-inflation"></a>
## 4. CONTRAT NO CEILING · NO INFLATION

### Ce que ce patch fait

- Supprime les wording comparatifs qui compressaient la convergence à 7.0–7.5
- Remplace par des ancres absolues qui permettent à Gemini de scorer 8.0–9.5 basé sur **qualité visible réelle**
- Interdit explicitement la comparaison avec un original absent

### Ce que ce patch NE fait PAS

- ❌ Ne booste pas les scores de manière arithmétique
- ❌ N'ajoute pas de bonus par intensité
- ❌ Ne plafonne pas à 8.5
- ❌ N'impose pas de minimum aux images enhanced
- ❌ Ne force pas les variants à scorer plus haut que les originaux
- ❌ Ne corrige pas les scores post-hoc

### Résultat attendu

```
Originals (téléphone ordinaire) : peuvent rester à 5.0–6.5 (ancre absolue exacte)
Originals (bonne qualité)        : peuvent atteindre 7.0–8.0 (si vraiment bons)
Enhanced standard                : peuvent atteindre 7.5–8.5 (si exécution excellente)
Enhanced intense exceptionnel    : peuvent atteindre 8.5–9.5 (si vraiment spectaculaire)
Enhanced raté / overprocessed    : restent à 4.0–6.0 (plastic, halos, déformation)
```

Score Gemini = vérité visible. Pas de manipulation artificielle.

---

<a name="5-intensity-context-not-bonus"></a>
## 5. CONTRAT INTENSITY/MODE = CONTEXT, NOT BONUS

### Règle

L'intensité (subtle/balanced/intense) est passée à `scoreImageWithQuantumScoring` comme contexte d'ambition visuelle. Ce n'est jamais un bonus arithmétique.

### Application dans les patches

Les Zones 9a/9b/9c reformulent l'intensité comme :
- Description de l'image attendue ("ce type d'image est censé avoir...")
- Critères de qualité absolus pour évaluer l'exécution
- Permission explicite d'atteindre des scores élevés si l'exécution est excellente

**Ce qui est interdit :**
- Dire à Gemini "intense → donne un score plus élevé"
- Dire à Gemini "subtle → abaisse le score"
- Conditionner le score global sur l'étiquette de mode

**Ce qui est autorisé :**
- "Un résultat intense excellent peut scorer 8.0+" → permission, pas obligation
- "Un résultat subtil premium peut scorer 7.5+" → permission, pas obligation
- Pénaliser un résultat intense raté, un résultat subtil overprocessed

---

<a name="6-sub-score-coherence"></a>
## 6. CONTRAT GLOBAL SCORE ↔ 16 SUB-SCORES COHERENCE

### Contexte

Le calibration reminder actuel dit "Score accurately and impartially" mais ne précise pas la relation entre score global et sous-scores. La nouvelle Zone 10 ajoute :

```
Do not assign high scores without visible evidence in the sub-scores.
```

### Règle de cohérence (incluse dans Zone 10)

- Final score 8.5+ → sous-scores majoritairement forts (pas de contradiction majeure)
- Final score 9+ → quasi tous les sous-scores visibles forts
- Final score 7.0 → "polished, above snapshot" — pas la valeur refuge par défaut
- Final score bas → sous-scores doivent refléter les défauts visibles

### Ce qui N'EST PAS modifié

- La formule de calcul du final_score reste identique : `(identity × wId/100) + (theme × wTh/100) + (aesthetics × wAe/100) + (technical × wTe/100)`
- Les poids `wId/wTh/wAe/wTe` ne changent pas
- Gemini calcule toujours ses propres sous-scores puis le score global
- Aucun post-hoc override

La cohérence est garantie par la clarté du contrat prompt — pas par une manipulation algorithmique.

---

<a name="7-fichiers-impactes"></a>
## 7. FICHIERS IMPACTÉS / NON IMPACTÉS

### Fichier unique à modifier

| Fichier | Action | Scope |
|---------|--------|-------|
| `supabase/functions/_shared/aiClient.ts` | 10 zones de texte dans `scoreImageWithQuantumScoring` (lignes 629–754) | Texte de prompt uniquement |

### Explicitement NON impactés

| Fichier | Raison |
|---------|--------|
| `types/gemini.ts` | Schema `EvaluationScores` inchangé — mêmes champs, mêmes types |
| `scoringConstants.ts` | Constantes frontend (CRITICAL_THRESHOLD, REFINEMENT_CEILING) inchangées |
| `enhance-image/index.ts` | Logique de scoring inchangée — `scoreImageSmart` appelé de la même façon |
| `analyze-image/index.ts` | Même appel `scoreImageWithQuantumScoring`, mêmes paramètres |
| `faithfulEngine.ts` | Prompt de génération, hors scope |
| `characterLockEngine.ts` | Hors scope |
| `personaEngine.ts` | Hors scope |
| `goldenMasterPrompt.ts` | Prompt de génération, hors scope |
| `signatureBlend.ts` | Orchestration génération, hors scope |
| `contextualDerivatives.ts` | Dérivés génération, hors scope |
| `universalMatrix.ts` | Matrice génération, hors scope |
| SSE contracts | Format payload inchangé |
| DB schema | Aucune modification |
| billing / credits / refunds | Hors scope absolu |
| Frontend UI | Lit les mêmes champs SSE — aucun changement nécessaire |
| `refinementPrecisionAnchor.ts` | P0 Anchor v32.3 injecte dans le prompt de GÉNÉRATION, pas dans le scorer |

---

<a name="8-risques"></a>
## 8. RISQUES DE VIOLATION À COUVRIR

| Risque | Probabilité | Mitigation |
|--------|-------------|------------|
| **Score inflation** : tous les variants grimpent à 8+ | LOW | Les ancres absolues n'obligent pas des scores élevés. Une image ratée restera basse. Le scorer pénalise toujours plastic/halos/déformation. |
| **Under-correction** : du wording comparatif résiduel subsiste | LOW | Grep après implémentation — 12 occurrences identifiées, toutes patchées dans 10 zones. Classification complète section 2. |
| **Overcorrection** : Gemini donne 8+ sur toutes les images | LOW | Les ancres incluent : "7.5 = strong polished quality, 8.0 = professional-looking, 8.5 = excellent" — Gemini doit voir les sous-critères solides pour monter. |
| **7.0 clustering résiduel** : Gemini continue à converger | LOW-MEDIUM | Deux directives anti-clustering explicites (Zone 2 et Zone 10). Directive "Do not cluster around 7.0" dans la calibration scale. |
| **New ceiling 8.5** : patch accidentellement plafonne | LOW | Zone 2 inclut 9.0–9.5 et 10 comme niveaux accessibles. Zone 9a dit "peut scorer 8.0+" sans cap. |
| **Identity wording résiduel** : "as original subject" | LOW | Zone 4 supprime "original subject" → "natural, consistent proportions". |
| **Intense bias automatique** : scorer donne bonus pour le label | LOW | Zones 9a/9b/9c reformulent en permissions ("peut atteindre 8.0+") pas en obligations. |
| **Intense under-scoring** : fort polish bloqué à 7 | LOW | Zone 9a dit explicitement "peut scorer 8.0+ when execution is genuinely excellent". |
| **Sub-score/global inconsistency** : score global non cohérent | LOW | Zone 10 ajoute "Do not assign high scores without visible evidence in the sub-scores." |
| **Fallback scoring unaffected** | AUCUN | Le fallback (isEstimated:true, final_score:7.0) est dans enhance-image:3243, hors scope. Comportement inchangé. |
| **Delta améliore mais runtime incertain** | MEDIUM | Delta non validé sans test réel. La validation runtime est planifiée post-compliance (section 13). |

---

<a name="9-regressions"></a>
## 9. RÉGRESSIONS POTENTIELLES

### Backend

✅ Aucun impact attendu. `scoreImageWithQuantumScoring` retourne toujours `EvaluationScores`. Signature identique. Logique identique. Seul le calibration text change.

### Frontend

✅ Aucun impact attendu. Frontend lit `variant.final_score`, `improvement_delta`, `quantum.identity.score`, etc. — tous inchangés structurellement. Les valeurs numériques que Gemini génère peuvent changer (c'est l'objectif), mais les champs et types restent identiques.

### Database

✅ Aucun impact attendu. Schema `history` / `quantum_scores` ne change pas. Les valeurs stockées seront potentiellement différentes (scores plus étalés), mais le schema l'accepte.

### Auth

✅ Aucun impact. Hors scope.

### i18n

✅ Aucun impact. Les textes patchés sont dans le prompt Gemini interne, jamais visibles utilisateur directement.

### Analytics

✅ Aucun impact. Les events GA4 (`glow_up_start`, `variant_selected`, `refine_clicked`) ne dépendent pas des valeurs de scoring.

### SSE

✅ Aucun impact. Format SSE inchangé. Les events `variant` transporteront les mêmes champs avec potentiellement des valeurs numériques différentes.

### Prompting (génération)

✅ Aucun impact. Le patch est dans le prompt du SCORER (Gemini évaluant une image). Il ne touche pas les prompts de GÉNÉRATION (faithfulEngine, goldenMasterPrompt, signatureBlend, P0 Anchor).

### Billing

✅ Aucun impact. Hors scope absolu.

### Scoring / ML

⚠️ CHANGEMENT ATTENDU ET VOULU. Les scores numériques générés par Gemini vont potentiellement s'étaler sur un range plus large (5.0–9.5 au lieu de 6.5–7.5). C'est l'objectif. La régression à surveiller : scores sur les images dégradées/échouées ne doivent pas monter.

### Refinement

✅ Aucun impact sur la logique refinement. `calculateRefinementGoal()` lit des sub-scores et les compare — ces comparaisons resteront valides avec des valeurs plus étalées. `refinementPrecisionAnchor` injecte dans le prompt de génération — non affecté.

### UX Trust

⚠️ AMÉLIORATION ATTENDUE. L'objectif est que les users voient des scores qui correspondent à ce qu'ils observent visuellement. Si un résultat est spectaculaire et score 8.5, l'utilisateur dit "c'est juste". Si un résultat est raté et score 5.0, l'utilisateur dit "c'est honnête". Régression à surveiller : si des images clairement excellentes restent à 7.0 malgré le patch, c'est un signal que du wording comparatif résiduel subsiste.

---

<a name="10-plan-de-protection"></a>
## 10. PLAN DE PROTECTION

### 10.1 Grep AVANT modification (déjà exécuté, READ-ONLY)

```bash
rtk grep -nE "over the original|meaningfully improved|measurable gain|clear noticeable gain|improvement over|improved|improve|gain|gains|transformation|before.after|before/after|source image|original photo|original image|preserving identity|preserve identity|degrading identity|degrade identity|More eye-catching than the original|typical unretouched|better than|compared to|versus|vs\." supabase/functions/_shared/aiClient.ts
```

Résultats classifiés en section 2. 12 occurrences unsafe identifiées, toutes dans scorer lignes 629–754.

### 10.2 Modifier uniquement le texte du prompt dans `scoreImageWithQuantumScoring`

Ce qui NE change PAS :
- logique conditionnelle (`isEnhanced`, `intensity`, `isPortraitContext`)
- poids et formule de calcul
- structure JSON schema (sauf 1 label reasoning)
- paramètres de l'API Gemini (temperature, thinkingLevel, maxOutputTokens)
- signature de la fonction
- format du payload

Ce qui change :
- Le contenu textuel du `systemInstruction` (Zone 1 + Zone 2)
- Le contenu textuel du `userPrompt` (Zones 3–10)

### 10.3 Grep APRÈS implémentation (à exécuter en post-implementation)

Même commande qu'en 10.1. Chaque occurrence restante doit être classifiée :
- **safe** : hors scorer, hors prompt visible (commentaire, function différente, `scoreComparativeWithGemini`)
- **unsafe** : dans scorer, prompt-visible, comparative → doit être patchée

Critère de succès : zéro occurrence unsafe INSIDE `scoreImageWithQuantumScoring` (lignes 629–754).

### 10.4 Validation TypeScript post-implementation

```bash
node_modules/.bin/tsc --noEmit
```

Zéro erreur requise. Ce patch ne modifie aucun type TypeScript — le TSC devrait passer sans friction. Si erreur, inspecter immédiatement avant commit.

### 10.5 Deno check (optionnel mais recommandé)

```bash
deno check supabase/functions/_shared/aiClient.ts
```

Valide la syntaxe Deno côté edge function.

---

<a name="11-faisabilite"></a>
## 11. VALIDATION DE FAISABILITÉ

### Pourquoi ce patch est faisable comme one-file patch

| Facteur | Statut |
|---------|--------|
| La fonction envoie déjà 1 seule image | ✅ Confirmé par code |
| Le output schema (JSON) ne change pas | ✅ Champs identiques |
| Les poids et formule ne changent pas | ✅ Formule identique |
| Le système a déjà un comparative scoring séparé | ✅ `scoreComparativeWithGemini` — hors scope |
| Les types TypeScript `EvaluationScores` restent identiques | ✅ Aucune interface modifiée |
| SSE/UI lisent les mêmes champs | ✅ Mêmes champs SSE |
| Intensity/mode reste contexte, pas logique arithmétique | ✅ Conditionnel de texte inchangé |
| Final score généré par Gemini, pas manipulé post-hoc | ✅ Aucun override post-scoring |
| Patch réversible par git revert | ✅ Un seul fichier |

### Risque résiduel

**Non nul mais très faible :** Gemini peut interpréter différemment les nouvelles ancres et produire une distribution de scores légèrement différente de ce qui est attendu. C'est précisément ce qu'on veut. Le risque résiduel est que Gemini interprète mal les nouvelles ancres (ex: commence à scorer des images banales à 8.5). Ce risque est couvert par le runtime validation plan (section 13).

---

<a name="12-implementation-preview"></a>
## 12. PLAN D'IMPLÉMENTATION PREVIEW (hors scope Pre-Compliance)

Ordre d'exécution recommandé :

1. **Patch Zone 1** (ligne 635) — objectif system instruction → absolu
2. **Patch Zone 2** (lignes 636–642) — calibration scale → absolue full-range
3. **Patch Zone 3** (ligne 657) — JSON schema reasoning "identity preservation" → "identity quality"
4. **Patch Zone 4** (lignes 710–711) — Identity header + Osteological → sans "original subject"
5. **Patch Zone 5** (ligne 722) — Background Logic → qualité visible absolue
6. **Patch Zone 6** (ligne 730) — Depth/Bokeh → qualité séparation absolue
7. **Patch Zone 7** (ligne 734) — Visual Pop → impact visuel absolu
8. **Patch Zone 8** (ligne 743) — isEnhanced context block → invariant absolu
9. **Patch Zone 9a/9b/9c** (lignes 746, 748, 749) — intensity context → context, not bonus
10. **Patch Zone 10** (ligne 753) — calibration reminder → absolu anti-clustering
11. **Grep résiduel** — vérification post-patch
12. **TypeScript check** — `node_modules/.bin/tsc --noEmit`
13. **Préparer Post-Compliance**

**Aucun autre fichier. Aucune autre logique.**

---

<a name="13-runtime-validation"></a>
## 13. RUNTIME VALIDATION PLAN (post-compliance / post-deploy)

### Jeu de test minimum (5 catégories)

| Catégorie | N | Attendu |
|-----------|---|---------|
| Photos originales banales (téléphone) | 3 | Score 5.0–6.5 — pas d'inflation |
| Bonnes photos originales | 3 | Score 6.5–8.0 possible si vraiment bons |
| Outputs intenses visuellement remarquables | 3 | Score 8.0–9.0+ accessible si exécution excellente |
| Outputs ratés / overprocessed / waxy | 3 | Score 4.0–6.5 — pas d'indulgence |
| Outputs subtils premium | 2 | Score 7.5+ possible si execution propre et naturelle |

### Critères de succès

✅ Les meilleurs outputs obtiennent 8.0+ quand ils le méritent visuellement  
✅ Les originaux bons ne sont pas sous-scorés (ancre 6.5+ possible)  
✅ Les outputs ratés restent bas (pas d'inflation générale)  
✅ Le delta médian passe de ~+1.0 à ~+1.5/+2.0 minimum  
✅ Des deltas +2.5/+3.0 apparaissent pour les transformations spectaculaires  
✅ Aucun cluster systématique à 7.0  
✅ Les sous-scores sont cohérents avec le score global (vérifiable dans QuantumPanel)

### Signal d'échec

❌ Tous les enhanced scores montent à 8.5+ indépendamment de la qualité → inflation  
❌ Les outputs ratés montent à 7.5+ → insensibilité aux défauts  
❌ Gemini ne donne toujours pas plus de 7.5 sur des résultats visuellement excellents → wording résiduel  
❌ Le score global est incohérent avec les sous-scores → scoring non calibré  

### Note

La validation runtime NE peut PAS être effectuée sans un déploiement sur l'edge function Supabase (push → CI auto-deploy). Elle est planifiée APRÈS commit et approbation utilisateur, PAS pendant cette session.

---

<a name="14-mission-status"></a>
## 14. MISSION STATUS

```
PRE-COMPLIANCE : Completée ✅
  - Invariant central défini
  - 12 occurrences unsafe identifiées, classifiées, patchées (10 zones)
  - Contrat No Ceiling · No Inflation établi
  - Contrat Intensity/Mode = Context défini
  - Contrat Sub-Score Coherence défini
  - Fichiers impactés/non-impactés classifiés
  - Risques de violation couverts
  - Régressions analysées
  - Plan de protection défini
  - Faisabilité validée
  - Implementation preview préparée
  - Runtime validation plan défini

IMPLEMENTATION : Non démarrée ⛔
  Attente du GO explicite utilisateur avant toute modification de code.

POST-COMPLIANCE : Non démarrée ⛔
  Disponible après implémentation validée.
```

---

*Document produit en mode PRE-COMPLIANCE, aucune ligne de code modifiée. Toutes les affirmations sont soit PROVEN BY CODE (basées sur lecture directe des fichiers), soit classifiées STRONG HYPOTHESIS ou Non vérifié conformément au COMPLIANCE_PROTOCOL.*
