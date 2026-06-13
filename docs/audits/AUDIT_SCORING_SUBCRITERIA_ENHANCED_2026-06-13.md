# AUDIT — Scoring Sub-Critères : Bridé sur images enhancées
**Date :** 2026-06-13  
**Auteur :** Claude (Lead Architect)  
**Scope :** `scoreImageWithQuantumScoring` — couverture `isEnhanced` sur les 16 sous-critères  
**Mode :** READ-ONLY → Phase 2 (plan) → STATE 4 (attente approbation)  
**Méthodologie :** Grep ciblé + Range reading aiClient.ts (God Module) + analyse d'un cas réel (5.6→7.2, delta attendu 7.7)

---

## TABLE DES MATIÈRES

1. [Axe 1 — Couverture isEnhanced par catégorie](#axe-1)
2. [Axe 2 — Descriptions sous-critères bridés (preuves)](#axe-2)
3. [Axe 3 — Structure des poids (portrait vs non-portrait)](#axe-3)
4. [Axe 4 — Cas réel : reconstruction de l'écart 7.2 → 7.7](#axe-4)
5. [Synthèse Globale — Scorecard](#synthese)
6. [Plan 30 TO 3](#plans)
7. [Matrice Pareto](#pareto)

---

## Axe 1 — Couverture `isEnhanced` par catégorie {#axe-1}

**Score : 4/10 🔴 CRITIQUE**

| Catégorie | Guard isEnhanced | Ligne | Verdict |
|---|---|---|---|
| Identity | ✅ Complet | 706-713 | "RECOGNIZABILITY ONLY, retouching ≠ flaw" |
| Theme | ❌ ABSENT | 715-719 | Background Logic pénalise les fonds changés par IA |
| Aesthetics | ❌ ABSENT | 721-725 | Depth/Bokeh pénalise le bokeh synthétique |
| Technical | ✅ Partiel | 727-731 | Objectif, bénéficie de l'amélioration |
| Note générique (ligne 733) | ⚠️ Partiel | 733 | "improvements should NOT lower the score" — trop vague |

**Analyse critique :** L'`isEnhanced` guard a été appliqué à Identity (logique : identité = chose la plus délicate à scorer sur un enhanced). Mais Theme et Aesthetics — qui représentent 0.40-0.47 du score final — n'ont reçu aucune instruction enhanced-specific. La note générique ligne 733 dit "improvements EXPECTED" mais ne redéfinit pas ce que Gemini doit mesurer pour Background Logic ou Depth/Bokeh.

**Impact utilisateur :** Sur un résultat intense visuellement impressionnant (fond transformé, bokeh synthétique ajouté), Gemini pénalise la transformation au lieu de la récompenser. L'utilisateur voit 7.0-7.2 là où il attendait 7.5-7.7.

---

## Axe 2 — Descriptions sous-critères bridés (preuves) {#axe-2}

**Score : 3/10 🔴 CRITIQUE**

### Depth/Bokeh

| Champ | Valeur | Fichier:ligne |
|---|---|---|
| JSON schema placeholder | `"depth_bokeh": <0-10 depth/separation>` | `aiClient.ts:676` |
| Description scoring (context 1) | `"Depth/Bokeh: Is subject-background separation good?"` | `aiClient.ts:723` |
| Description scoring (context 2) | `"Depth/Bokeh: Is depth of field realistic? (f-stop simulation, subject isolation)"` | `aiClient.ts:1115` |

**Problème :** "Realistic f-stop simulation" → Gemini évalue si le bokeh ressemble à de la vraie optique (f/1.4, 85mm). Le bokeh IA synthétique (gradient teal, blur uniforme) ne satisfait pas ce critère de photoréalisme. Un score de 6.5 sur une image où le fond est clairement séparé est la conséquence directe de cette formulation.

**Preuve cas réel :** Avant = ascenseur plat, zéro bokeh. Après = fond teal avec séparation sujet claire → score Depth/Bokeh : 6.5 (+0.5 seulement). Le critère "realistic" pénalise l'amélioration.

### Background Logic

| Champ | Valeur | Fichier:ligne |
|---|---|---|
| JSON schema placeholder | `"background_logic": <0-10 BG fits context>` | `aiClient.ts:666` |
| Description scoring (context 1) | `"Background Logic: Does background make sense for [the context]?"` | `aiClient.ts:717` |
| Description scoring (context 2) | `"Background Logic: Is setting coherent? (indoor/outdoor consistency)"` | `aiClient.ts:1107` |

**Problème :** "Does background make sense for [the context]?" → contexte = l'usage prévu (ex: selfie décontracté). Gemini compare le fond IA (teal atmosphérique) au contexte original (couloir/ascenseur). Résultat : le fond transformé est "incohérent" avec le contexte d'origine → Background Logic = 6.0.

**Preuve cas réel :** L'après-image a un fond teal esthétiquement réussi, mais non "contextually coherent" avec le setting original (ascenseur). Résultat bridé à 6.0 alors que 7.0 serait justifié si on évaluait "qualité visuelle du nouveau fond".

### Visual Pop

| Champ | Valeur | Fichier:ligne |
|---|---|---|
| Description scoring | `"Visual Pop: Does it grab attention, scroll-stopping?"` | `aiClient.ts:725` |

**Analyse :** Plus transformation-friendly que les deux précédents ("wow factor", "scroll-stopping"). Mais Gemini compare l'impact à un standard absolu ("est-ce scroll-stopping en soi ?") plutôt que relatif ("est-ce plus scroll-stopping qu'avant ?"). Pour un résultat intense, 7.0 est conservateur si la transformation est frappante.

---

## Axe 3 — Structure des poids (portrait vs non-portrait) {#axe-3}

**Score : 7/10 🟡 BON**

```typescript
// aiClient.ts:611-616 — fallback quand contextualWeights non fourni
const weights = contextualWeights ?? {
  identity:   isPortraitContext ? 0.40 : 0.25,
  theme:      isPortraitContext ? 0.15 : 0.20,
  aesthetics: 0.25,                              // ← TOUJOURS 0.25 (hardcodé)
  technical:  isPortraitContext ? 0.20 : 0.30,
};
```

**Observations :**
- Aesthetics est hardcodé à 0.25 dans les deux contextes — ni portrait ni non-portrait ne l'ajuste
- Lorsque `contextualWeights` est fourni (via contextualWeights.ts), cette valeur est remplacée
- contextualWeights.ts utilise `aesthetic` (sans 's') : valeurs 0.17-0.32 selon dérivé

**Impact sur l'écart 7.2→7.7 :** Avec aesthetics=0.25, chaque +0.5 en catégorie aesthetics = +0.125 sur le score final seulement. Le levier le plus puissant est **Identity (0.40)** — chaque +0.5 = +0.20 sur le score final.

---

## Axe 4 — Reconstruction de l'écart 7.2 → 7.7 {#axe-4}

**Score : — (factuel)**

Cas réel : portrait selfie, intense mode. Scores affichés :

| Catégorie | Score actuel | Poids portrait | Contribution |
|---|---|---|---|
| Identity | 7.5 | 0.40 | 3.00 |
| Theme | 6.5 | 0.15 | 0.975 |
| Aesthetics | 7.0 | 0.25 | 1.75 |
| Technical | 7.5 | 0.20 | 1.50 |
| **Final** | **7.2** | | **7.225** |

**Pour atteindre 7.7 :**

| Scénario | Correctifs nécessaires | Score résultant |
|---|---|---|
| Depth/Bokeh 6.5→7.5 seul | Aesthetics 7.0→7.5, +0.125 | 7.35 |
| Depth+Visual_pop 7.5, BG Logic 7.0 | Aesthetics 7.5, Theme 7.0, +0.20 | 7.42 |
| + Identity Skin Tone 7.5→8.0 | Identity 7.5→8.0, +0.20 | 7.62 |
| + Identity Bone 8.0 déjà là, Feature Fidelity 7.5→8.0 | Identity 8.0 | 7.70 ✓ |

**Conclusion :** L'écart 7.2→7.7 est atteignable par la combinaison (1) débridage Aesthetics +0.175 et (2) recalibrage Identity isEnhanced +0.15-0.20. Ce n'est pas un seul critère bridé — c'est un pattern systémique sur les catégories non couvertes par `isEnhanced`.

---

## Synthèse Globale — Scorecard {#synthese}

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| Couverture isEnhanced | 4/10 | 🔴 | Theme et Aesthetics sans guard |
| Descriptions Depth/Bokeh | 3/10 | 🔴 | "Realistic f-stop" pénalise IA synthetic |
| Description Background Logic | 3/10 | 🔴 | Cohérence contextuelle ≠ qualité visuelle |
| Description Visual Pop | 6/10 | 🟠 | Pas horrible mais absolu vs relatif |
| Structure des poids | 7/10 | 🟡 | Cohérent mais aesthetics 0.25 hardcodé |
| Calibration rubrique (R1) | 7/10 | 🟡 | Ancre 7.0 correcte mais note générique insuffisante |

**Score global : 5/10 🟠 INSUFFISANT**

**Delta vs audit précédent :** R1 a amélioré la calibration générale (plafond 7.5 → ancre 7.0). Mais la couverture isEnhanced sur Theme/Aesthetics est un gap préexistant non adressé par R1.

---

## Plan 30 TO 3 {#plans}

### Option A — Chirurgicale (RECOMMANDÉE) ✅

**Principe :** Ajouter guards `isEnhanced` ciblés sur les 3 critères bridés. Même structure que l'guard Identity existant — extension additive, zéro suppression.

**Modifications :**

1. `aiClient.ts:717` — Background Logic :
   ```
   Avant : "Background Logic: Does background make sense for [the context]?"
   Après : isEnhanced 
     ? "Background Logic: For an ENHANCED image, score the QUALITY of the result background (atmospheric, coherent, visually pleasing = 7+). Do NOT penalize AI-changed backgrounds — the transformation is intentional."
     : "Background Logic: Does background make sense for [the context]?"
   ```

2. `aiClient.ts:723` — Depth/Bokeh :
   ```
   Avant : "Depth/Bokeh: Is subject-background separation good?"
   Après : isEnhanced
     ? "Depth/Bokeh: Did the enhancement IMPROVE subject-background separation vs a typical phone photo? AI-generated depth effects (gradient blur, background softening) are intentional and count. 7+ = clear improvement, 8+ = compelling depth."
     : "Depth/Bokeh: Is subject-background separation good?"
   ```

3. `aiClient.ts:725` — Visual Pop :
   ```
   Avant : "Visual Pop: Does it grab attention, scroll-stopping?"
   Après : isEnhanced
     ? "Visual Pop: Is this MORE eye-catching than the original unretouched version? Intentional vibrancy, contrast boost, atmospheric color are expected improvements. 7+ = clearly more striking."
     : "Visual Pop: Does it grab attention, scroll-stopping?"
   ```

**Fichiers :** `aiClient.ts` (3 lignes modifiées)  
**Score Impact/Risque/Maintenabilité : 9/8/9**  
**Effort :** ~30 min. Zéro régression sur before-images (guard off). Backward compat parfait.

---

### Option B — Structurelle

**Principe :** Injecter le score before-image dans le payload de scoring after-image. Gemini reçoit : "BEFORE SCORES: identity=6.5, aesthetics=5.5, technical=4.5" et score de manière relative.

**Impact :** Scoring truly transformation-relative. Permet des scores dynamiques (une image de départ très mauvaise → gain amplifié).

**Risque :** Nécessite de passer before-scores jusqu'à `scoreImageWithQuantumScoring` (changement signature + cascade FE→BE→aiClient). Surface large. Risque régression scoring non-enhanced.

**Score Impact/Risque/Maintenabilité : 9/5/6**  
**Effort :** ~3h. 4-6 fichiers modifiés.

---

### Option C — Anchoring Explicite

**Principe :** Ajouter dans la `systemInstruction` (avant les critères) une table d'ancrage pour images enhancées : "For Depth/Bokeh when enhanced: 6=flat background, 7=visible separation, 8=compelling bokeh effect."

**Impact :** Recalibre sans modifier la sémantique des critères. Complète A sans le remplacer.

**Risque :** Peut créer des tensions avec les descriptions de critères existantes si les anchors contradisent. Doit être testé.

**Score Impact/Risque/Maintenabilité : 7/6/7**  
**Effort :** ~45 min.

---

## Matrice Pareto {#pareto}

### P0 — Urgent (< 1h)

| # | Action | Fichier:ligne | Effort | Impact |
|---|---|---|---|---|
| P0.1 | Guard isEnhanced sur Depth/Bokeh | `aiClient.ts:723` | 15 min | +0.125 score final |
| P0.2 | Guard isEnhanced sur Background Logic | `aiClient.ts:717` | 15 min | +0.05-0.10 score final |
| P0.3 | Guard isEnhanced sur Visual Pop | `aiClient.ts:725` | 10 min | +0.05 score final |

### P1 — Sprint suivant (< 3h)

| # | Action | Fichier | Effort | Impact |
|---|---|---|---|---|
| P1.1 | Anchoring table dans systemInstruction | `aiClient.ts:625-632` | 45 min | Complémente P0 |
| P1.2 | isEnhanced guard sur Identity Skin Tone (wording "intentional grading") | `aiClient.ts:709` | 20 min | +0.05-0.10 |

### P2 — Vague future

| # | Action | Effort | Impact |
|---|---|---|---|
| P2.1 | Option B — Before-scores injection | 3h | Scoring pleinement relatif |
| P2.2 | Validation automatisée du scoring (bench 20 images) | 2h | Mesure objective du gain R2 |

---

**MISSION STATUS**

```
Planification terminée :     ✅
Autorisation utilisateur :   ⏳ En attente
Implémentation autorisée :   ❌ Non

Prochaine action possible : Approbation Plan A (P0.1 + P0.2 + P0.3) par l'utilisateur
```

---

*Rapport produit par Claude (Lead Architect) | 2026-06-13 | READ-ONLY → Phase 2 livré*
