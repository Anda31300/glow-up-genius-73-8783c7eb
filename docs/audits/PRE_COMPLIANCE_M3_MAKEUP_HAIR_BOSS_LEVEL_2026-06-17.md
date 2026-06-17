# PRE-COMPLIANCE REPORT — M3 Makeup + Hair Surgical Mandate Boss-Level Upgrade

**Date :** 2026-06-17
**Mode :** READ-ONLY — aucun code modifié
**Scope :** `enhance-image/index.ts` — `makeupByIntensity` + `hairByIntensity` uniquement
**Basé sur :** MASTER AUDIT M3 + code evidence (audit 2026-06-16)

---

## 1. Executive Verdict

**Ready for implementation.**

Les 24 strings de remplacement proposées ci-dessous sont complètes, distinctes, testables. Aucune logique runtime ne sera modifiée. Aucun fichier sacré impliqué. Le diff attendu est 100% wording dans un seul fichier non-sacré.

Condition unique : user approval des 24 strings avant tout code.

---

## 2. Tactical 30→3

### 30 options simulées (axe risque d'implémentation)

```
1.  Full rewrite des 24 strings — boss roles + spatial selectivity + guards partout
2.  Minimal surgery — retirer uniquement les mots dangereux, garder le reste intact
3.  Hybrid — rewrite complet intensity-calibré selon le niveau de risque par string
4.  Ajouter boss role comme PREFIX avant le texte actuel (texte actuel conservé)
5.  Remplacer MANDATORY prefix par le boss role directement (sans MANDATORY)
6.  Ajouter trailing "Selectively applied..." à tous les 24 strings sans rien changer d'autre
7.  Réparer uniquement les 2 strings les plus dangereuses (Hair SCULPTOR intense + RESTORER intense)
8.  Réparer uniquement les 4 strings intense Makeup (Makeup COLORIST + SCULPTOR principalement)
9.  Rewrite des 8 intense seulement — garder balanced et subtle intacts
10. Ajouter named role à tous les 24 mais laisser le corps de chaque string unchanged
11. Retirer uniquement "Dodge & Burn" de toutes les strings et remplacer
12. Remplacer chaque "all" par "where beneficial" sans autre changement
13. Rewrite dans un style Midjourney telegraphic (ultra-compact, 15 mots max par string)
14. Rewrite dans un style long descriptif (5 phrases, 80+ mots par string)
15. Hybrid ciblé — préserver les bonnes strings (Hair COLORIST, Makeup RESTORER balanced), rewrite danger/weakness
16. Ajouter une ligne guard finale commune à tous les 24 (identité, hairline, couleur)
17. Boss role en parenthèse descriptive à côté du MANDATORY sans toucher le corps
18. Rewrite uniquement SCULPTOR + RESTORER (les deux techniciens avec risque le plus élevé)
19. Corriger uniquement Hair strings (laisser Makeup intact)
20. Corriger uniquement Makeup strings (laisser Hair intact)
21. Rewrite avec focus sur "what NOT to do" (prohibitions first, actions second)
22. Format question-réponse ("Is there flatness? Lift it. Is it fine? Leave it.")
23. Rewrite intense + subtle (les deux niveaux problématiques), garder balanced as-is
24. Ajouter "Zone by zone: assess, then apply where the benefit is clear." au début de chaque mandate
25. Structure "boss role → action → spatial qualifier → guard" dans tous les 24
26. 1 phrase ultra-compacte avec boss role embedded (trop court pour les guards)
27. 5 phrases élaborées par string avec philosophie complète du technicien (trop verbose)
28. Ajouter qualificateur "faithful mode: 70% restraint" — interdit (logique conditionnelle)
29. Appliquer uniquement doctrine A4 à Focus Mandates (trailing "Selectively applied") sans rien changer
30. Rollback — supprimer Focus Mandates makeup/hair, déléguer à goldenMasterPrompt uniquement
```

**Éliminations :**
- 5 : casse la cohérence avec M1 (Background/Full Image gardent MANDATORY)
- 13/26 : trop court pour inclure les guards d'identité nécessaires
- 14/27 : trop verbose pour la position terminale du prompt (dilue le signal focus)
- 21/22 : mauvais registre pour image gen — les modèles répondent aux instructions positives
- 28 : introduit une logique conditionnelle — interdit par scope
- 30 : perd le signal positionnel maximal (LAST in prompt)
- 7/8/9/19/20 : couverture partielle — laisse des strings problématiques actives

### Top 3

```
+-------------------------------------------------------------+
| OPTION 3 (SÉLECTIONNÉ): Hybrid rewrite calibré par risque  |
|   Impact: 9/10 | Séc: 9/10 | Fidélité: 10/10              |
|   Intense: rewrite complet (boss role + spatial + guard)    |
|   Balanced: update léger (boss role + retrait dangereux)    |
|   Subtle: enrichissement (technician identity + role)       |
|   Surface: 24 strings, editing intensity variable par niveau|
+-------------------------------------------------------------+
| OPTION 1: Full rewrite uniforme de tous les 24              |
|   Impact: 9/10 | Séc: 8/10 | Fidélité: 8/10               |
|   Moins précis — balanced/subtle n'ont pas les mêmes gaps   |
|   que intense. Même effort partout = sur-correction des OK  |
+-------------------------------------------------------------+
| OPTION 2: Minimal surgery (mots dangereux seulement)        |
|   Impact: 5/10 | Séc: 10/10 | Fidélité: 10/10             |
|   Corrige le risque immédiat mais ne crée pas de boss-level |
|   Subtle restent trop minces, identity guards toujours abs. |
+-------------------------------------------------------------+
```

**Approche retenue : Hybrid rewrite (Option 3)**

- **Intense** : rewrite complet — boss role nommé + spatial qualifier + guard inline.
- **Balanced** : update modéré — boss role ajouté, mots dangereux retirés, body preservé où déjà sain.
- **Subtle** : enrichissement — boss role + 2-3 phrases pour distinguer les 4 techniciens.

---

## 3. Implementation Scope

```
Fichier cible    : supabase/functions/enhance-image/index.ts
Zones cibles     : makeupByIntensity (~lignes 2631–2650) + hairByIntensity (~lignes 2654–2673)
Changements      : 24 strings remplacées
Logique runtime  : 0 changement
Types TypeScript : 0 changement
Imports          : 0
Fonctions        : 0
Tests            : 0
Fichiers sacrés  : 0
Deploy           : Non (étape suivante séparée)
Strategic Derog  : Non requise
```

---

## 4. Current Dangerous Wording to Remove

| Fragment | Localisation | Raison |
|---|---|---|
| `Full coverage foundation` | Makeup SCULPTOR intense | Trigger d'application globale aveugle |
| `all cosmetic zones` | Makeup COLORIST intense | "All" = global sans zone awareness |
| `Sharpen all makeup edges` | Makeup OPTICIAN intense | "All" = over-application de netteté |
| `Chromatic harmony across all cosmetic zones` | Makeup COLORIST intense | Double problème : "all" × global |
| `Dramatic color impact` | Makeup COLORIST intense | Intensité non conditionnelle |
| `visible Dodge & Burn contouring` | Makeup SCULPTOR intense | Jargon darkroom + signal non-spatial |
| `Very visible restyling` | Hair SCULPTOR intense | **Mot le plus dangereux** — implique changement de coupe |
| `Restore and restyle hair texture` | Hair RESTORER intense | "Restyle" = risque changement structurel |
| `Every fiber visible at 100% crop` | Hair OPTICIAN intense | Jargon darkroom + over-sharpening |
| `sub-strand refraction density` | Hair OPTICIAN intense | Jargon trop technique, non-visuel |
| `follicle-level occlusion` | Hair OPTICIAN intense | Jargon trop technique, non-visuel |
| `Kajiya-Kay rendering` | Hair RESTORER intense | Jargon renderer non-interprétable par FLUX |
| `Minimal volume adjustment — slight dimensional enhancement only` | Hair SCULPTOR subtle | 1 phrase, zéro identité de technicien |
| `Subtle shine enhancement only — no color shift` | Hair COLORIST subtle | 7 mots, pas de boss identity |
| `Slight fiber tip sharpening — minimal flyaway definition` | Hair OPTICIAN subtle | 7 mots, pas de boss identity |
| `Minimal contour refinement — imperceptible highlight placement. Makeup architecture invisible to untrained eye` | Makeup SCULPTOR subtle | 14 mots sans identité de technicien |

---

## 5. Proposed Exact Replacement Strings — Makeup

> **Reading key :** `[KEPT]` = phrase conservée de l'original · `[NEW]` = élément ajouté · `[FIXED]` = mot dangereux retiré et remplacé

| Intensity | Technician | Exact replacement string | What it fixes | Risk |
|---|---|---|---|---|
| **intense** | SCULPTOR | `MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — sculpt visible cosmetic depth through luminosity where facial structure appears flat or undefined. Accentuate cheekbone light, jaw shadow depth, nose bridge clarity — only where definition is visually lacking. Coverage calibrated to the existing skin base, not applied globally. Preserve original skin tone, natural texture, and facial identity.` | Removes "Full coverage foundation" [FIXED] · adds spatial qualifier [NEW] · adds identity guard [NEW] · adds named role [NEW] | Faible |
| **intense** | COLORIST | `MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — apply a rich, harmonious makeup palette where cosmetic color is clearly beneficial. Deep eyeshadow depth, saturated lip pigment, warm blush gradient — each undertone-compatible with the existing skin. No skin tone override. Preserve natural facial identity while making cosmetic color unmistakably present.` | Removes "all cosmetic zones" [FIXED] · removes "Dramatic color impact" [FIXED] · adds undertone guard [NEW] · adds named role [NEW] | Faible |
| **intense** | OPTICIAN | `MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — define makeup boundaries with sharp natural clarity where edges appear soft or undefined. Crisp eyeliner, clean lash definition, shaped brow arch, precise lip line. Apply definition only where cosmetic edges genuinely benefit from sharpening. Preserve all naturally soft facial zones.` | Removes "Sharpen all makeup edges" [FIXED] · adds spatial qualifier "where edges appear soft or undefined" [NEW] · adds named role [NEW] | Faible |
| **intense** | RESTORER | `MANDATORY MAKEUP: SKIN CANVAS RESTORER — refine the cosmetic base where foundation appears uneven, heavy, or artificial. Real cosmetic matter on real skin — not digital paint. Smooth pigment integration, natural surface polish, pore-preserving cosmetic finish. Preserve skin identity and original tone.` | Keeps "Real cosmetic matter on real skin, not digital paint" [KEPT] · adds spatial qualifier [NEW] · adds named role [NEW] | Très faible |
| **balanced** | SCULPTOR | `MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — apply moderate cosmetic luminosity where facial zones benefit from gentle lift. Soft cheekbone highlight, light nose shadow, subtle jawline clarity. Visible but natural — no geometry change, no skin tone shift. Preserve all already-balanced facial zones.` | Removes implicit "Dodge & Burn" [FIXED] · adds named role [NEW] · adds "no geometry change" guard [NEW] · adds "preserve already-balanced" [NEW] | Très faible |
| **balanced** | COLORIST | `MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — enhance cosmetic color with visible, natural harmony. Soft eyeshadow warmth, natural lip pigment, light blush warmth — undertone-compatible throughout. No dramatic shift. Preserve original skin tone and natural beauty identity.` | Body preserved [KEPT] · adds named role [NEW] · adds undertone/preservation guard [NEW] | Très faible |
| **balanced** | OPTICIAN | `MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — clean and define makeup edges to a polished natural state. Defined eyeliner, groomed mascara, shaped brows. Sharpen only where blur is visible. Precise without harshness — preserve all naturally soft facial features.` | Body preserved [KEPT] · adds named role [NEW] · adds spatial qualifier "where blur is visible" [NEW] | Très faible |
| **balanced** | RESTORER | `MANDATORY MAKEUP: SKIN CANVAS RESTORER — improve the cosmetic base to a natural, even finish where texture appears uneven. Seamless foundation blend, balanced coverage. Makeup appears as genuine skin enhancement, not applied product. Preserve natural pore texture and original skin identity.` | Keeps "genuine skin enhancement, not applied product" [KEPT] · adds named role [NEW] · adds spatial qualifier [NEW] | Très faible |
| **subtle** | SCULPTOR | `MANDATORY MAKEUP: LIGHT CONTOUR ARCHITECT — apply the lightest cosmetic luminosity touch where a hint of highlight or shadow would improve natural presence. Imperceptible placement, invisible to the untrained eye. Preserve all existing facial zones and natural appearance.` | Keeps "imperceptible" + "invisible to untrained eye" [KEPT] · adds named role [NEW] · enriches technician identity [NEW] | Très faible |
| **subtle** | COLORIST | `MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — refine cosmetic color at the most imperceptible level. Slight lip warmth, minimal blush if clearly absent. No pigment shift. Enhancement should feel entirely natural, as though the subject is at their most radiant.` | Adds named role [NEW] · enriches from 1 sentence to 4 [NEW] · adds "if clearly absent" qualifier [NEW] | Très faible |
| **subtle** | OPTICIAN | `MANDATORY MAKEUP: EDGE PRECISION MAKEUP ARTIST — add the lightest definition where makeup edges appear softened or ungroomed. Minimal lash presence, light brow grooming only. No visible edge sharpening. Preserve all natural softness and facial character.` | Adds named role [NEW] · enriches from 1 sentence to 4 [NEW] · adds "where softened or ungroomed" qualifier [NEW] | Très faible |
| **subtle** | RESTORER | `MANDATORY MAKEUP: SKIN CANVAS RESTORER — preserve and refine existing cosmetic texture at the subtlest level. Smooth only where the skin base appears uneven. Zero visible addition. Cosmetic surface remains fully natural, only imperceptibly more refined.` | Keeps "Preserve and refine" + "Zero visible addition" concept [KEPT] · adds named role [NEW] · enriches technician identity [NEW] | Très faible |

---

## 6. Proposed Exact Replacement Strings — Hair

| Intensity | Technician | Exact replacement string | What it fixes | Risk |
|---|---|---|---|---|
| **intense** | SCULPTOR | `MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — build visible dimensional hair volume where flatness or lack of structure is clearly evident. Lift silhouette through layered light and shadow depth, create fuller hair presence. Preserve the original haircut shape, hair length, and hairline position. No structural hairstyle change. No wig effect.` | Removes "Very visible restyling" [FIXED] · removes "Dodge & Burn" [FIXED] · adds haircut/hairline guard [NEW] · adds "No wig effect" [NEW] · adds named role [NEW] | Faible |
| **intense** | COLORIST | `MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — maximize hair tonal richness and natural shine where color appears dull or flat. Deepen highlight-lowlight variation and amplify luminous warmth. Preserve exact original hair color — no hue shift, no base tone change. Hair reads as the same color, visibly richer.` | Keeps "Preserve exact original hair color" [KEPT] · adds named role [NEW] · adds "no hue shift, no base tone change" explicit guard [NEW] | Très faible |
| **intense** | OPTICIAN | `MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — clarify hair-to-background edge definition and strand separation where softness or blur is evident. Clean hair outline, natural strand visibility, controlled flyaway edges. No artificial halo on hair boundary. Preserve original haircut, hair color, and natural texture character.` | Removes "Every fiber at 100% crop" [FIXED] · removes "follicle-level occlusion / sub-strand refraction density" [FIXED] · adds "No artificial halo" guard [NEW] · adds named role [NEW] | Faible |
| **intense** | RESTORER | `MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — repair hair texture where frizz, dryness, breakage, or flatness are clearly visible. Tame flyaways, restore natural smoothness, reduce damaged strand appearance. Very visible improvement on degraded zones only. Preserve original haircut, hairline, and hair identity. No structural restyle.` | Removes "Restore and restyle" [FIXED] · removes "Kajiya-Kay" [FIXED] · anchors "Very visible improvement" to "degraded zones only" [NEW] · adds haircut/identity guard [NEW] · adds named role [NEW] | Faible |
| **balanced** | SCULPTOR | `MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — improve hair volume and dimensional light depth where natural flatness is visible. Add layered depth and soft silhouette lift. Preserve the original haircut shape, hair length, and hairline. No style replacement, no structural change.` | Body preserved [KEPT] · adds named role [NEW] · adds identity guards [NEW] | Très faible |
| **balanced** | COLORIST | `MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — enhance natural hair shine and tonal depth for a healthy, luminous appearance. Balanced highlight-lowlight warmth. Preserve exact original hair color — natural enhancement only, no hue shift.` | Keeps "Preserve original color" [KEPT] · adds named role [NEW] · makes color protection explicit [NEW] | Très faible |
| **balanced** | OPTICIAN | `MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — improve visible strand definition and hair-to-background clarity to a clean, natural state. Moderate flyaway control, natural strand readability. Visible but not artificial. Preserve original color, haircut, and natural texture.` | Body preserved [KEPT] · adds named role [NEW] · replaces "strand sharpening" with "strand readability" [FIXED] | Très faible |
| **balanced** | RESTORER | `MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — restore natural hair texture to a smooth, healthy appearance where frizz or dullness is visible. Moderate strand smoothing and flyaway taming. Visible improvement while preserving the original haircut, hair color, and natural character.` | Body preserved [KEPT] · adds named role [NEW] · adds "original haircut, hair color" guard [NEW] | Très faible |
| **subtle** | SCULPTOR | `MANDATORY HAIRSTYLE: VOLUME ARCHITECTURE ARTIST — add the slightest dimensional lift where hair appears notably flat. Imperceptible volume enhancement only. Preserve original haircut shape, hair length, and hairline exactly. No visible style change.` | Replaces 1-sentence stub [FIXED] · adds named role [NEW] · adds haircut/hairline guard [NEW] · enriches technician identity | Très faible |
| **subtle** | COLORIST | `MANDATORY HAIRSTYLE: TONAL SHINE DIRECTOR — add subtle luminosity where hair appears slightly dull. No color shift, no tone change. Shine enhancement only — hair should look the same color, slightly more alive.` | Replaces 7-word stub [FIXED] · adds named role [NEW] · keeps no-color-shift doctrine [KEPT] · enriches | Très faible |
| **subtle** | OPTICIAN | `MANDATORY HAIRSTYLE: STRAND CLARITY SPECIALIST — lightly clarify soft hair edges and small flyaways where blur is noticeable. Minimal definition only. Preserve natural strand character, haircut, and color with no stylized finish.` | Replaces 7-word stub [FIXED] · adds named role [NEW] · adds "where blur is noticeable" [NEW] · adds preservation guard [NEW] | Très faible |
| **subtle** | RESTORER | `MANDATORY HAIRSTYLE: HAIR TEXTURE RESTORER — apply minimal texture refinement where dryness or frizz is clearly present. Light surface smoothing only. Preserve all natural hair character — no structural change, no restyle.` | Keeps "natural strand character" concept [KEPT] · adds named role [NEW] · adds "no restyle" explicit guard [NEW] · enriches | Très faible |

---

## 7. Strings to Preserve Partially or Exactly

| Phrase | Source | Status | Location dans les nouvelles strings |
|---|---|---|---|
| `Real cosmetic matter on real skin — not digital paint` | Makeup RESTORER intense original | **PRESERVED EXACTLY** | Makeup intense RESTORER |
| `Makeup appears as genuine skin enhancement, not applied product` | Makeup RESTORER balanced original | **PRESERVED EXACTLY** | Makeup balanced RESTORER |
| `Preserve exact original hair color` | Hair COLORIST intense original | **PRESERVED EXACTLY** | Hair intense COLORIST |
| `Preserve original color` | Hair COLORIST balanced original | **PRESERVED (expanded)** → "Preserve exact original hair color — natural enhancement only, no hue shift" | Hair balanced COLORIST |
| `no color shift` | Hair COLORIST subtle original | **PRESERVED (expanded)** → "No color shift, no tone change." | Hair subtle COLORIST |
| `imperceptible`, `invisible to the untrained eye` | Makeup SCULPTOR subtle original | **PRESERVED** | Makeup subtle SCULPTOR |
| `natural strand character` | Hair RESTORER subtle original | **PRESERVED** | Hair subtle RESTORER |
| `precise without harshness` | Makeup OPTICIAN balanced original | **PRESERVED** | Makeup balanced OPTICIAN |
| `visible but not artificial` | Hair OPTICIAN balanced original | **PRESERVED** | Hair balanced OPTICIAN |

---

## 8. Forbidden Regression Checks

Greps à exécuter après implémentation — résultat attendu : **0 matches** dans les zones makeup/hair.

```bash
# Mots dangereux — doivent disparaître
rtk grep "Full coverage foundation" supabase/functions/enhance-image/index.ts
rtk grep "all cosmetic zones" supabase/functions/enhance-image/index.ts
rtk grep "Sharpen all makeup edges" supabase/functions/enhance-image/index.ts
rtk grep "Very visible restyling" supabase/functions/enhance-image/index.ts
rtk grep "Restore and restyle hair texture" supabase/functions/enhance-image/index.ts
rtk grep "Every fiber visible at 100" supabase/functions/enhance-image/index.ts
rtk grep "sub-strand refraction density" supabase/functions/enhance-image/index.ts
rtk grep "Kajiya-Kay" supabase/functions/enhance-image/index.ts
rtk grep "follicle-level occlusion" supabase/functions/enhance-image/index.ts
rtk grep "restyle hair" supabase/functions/enhance-image/index.ts
rtk grep "Chromatic harmony across all" supabase/functions/enhance-image/index.ts

# Protection Plan A — doivent rester intacts dans signatureBlend.ts
rtk grep "Apply with variable intensity" supabase/functions/_shared/signatureBlend.ts
rtk grep "Selectively applied: strong where weak" supabase/functions/_shared/signatureBlend.ts
rtk grep "where depth is lacking" supabase/functions/_shared/signatureBlend.ts
rtk grep "visually flat facial zones" supabase/functions/_shared/signatureBlend.ts

# Protection M1 — doivent rester intacts dans enhance-image/index.ts
rtk grep "LIGHT SEPARATION ARCHITECT" supabase/functions/enhance-image/index.ts
rtk grep "REMBRANDT PORTRAITIST" supabase/functions/enhance-image/index.ts
rtk grep "NATURAL ALCHEMIST" supabase/functions/enhance-image/index.ts
```

---

## 9. Presence Checks After Future Implementation

Greps à exécuter après implémentation — résultat attendu : **≥1 match** pour chaque.

```bash
# Boss roles Makeup — 3 occurrences chacun (subtle/balanced/intense)
rtk grep "LIGHT CONTOUR ARCHITECT" supabase/functions/enhance-image/index.ts
rtk grep "COSMETIC PALETTE DIRECTOR" supabase/functions/enhance-image/index.ts
rtk grep "EDGE PRECISION MAKEUP ARTIST" supabase/functions/enhance-image/index.ts
rtk grep "SKIN CANVAS RESTORER" supabase/functions/enhance-image/index.ts

# Boss roles Hair — 3 occurrences chacun
rtk grep "VOLUME ARCHITECTURE ARTIST" supabase/functions/enhance-image/index.ts
rtk grep "TONAL SHINE DIRECTOR" supabase/functions/enhance-image/index.ts
rtk grep "STRAND CLARITY SPECIALIST" supabase/functions/enhance-image/index.ts
rtk grep "HAIR TEXTURE RESTORER" supabase/functions/enhance-image/index.ts

# Identity guards critiques
rtk grep "Preserve exact original hair color" supabase/functions/enhance-image/index.ts
rtk grep "Real cosmetic matter on real skin" supabase/functions/enhance-image/index.ts
rtk grep "No wig effect" supabase/functions/enhance-image/index.ts
rtk grep "No structural restyle" supabase/functions/enhance-image/index.ts
rtk grep "No structural hairstyle change" supabase/functions/enhance-image/index.ts
rtk grep "Preserve original haircut" supabase/functions/enhance-image/index.ts
rtk grep "hairline position" supabase/functions/enhance-image/index.ts
rtk grep "no hue shift" supabase/functions/enhance-image/index.ts
```

---

## 10. Risk Analysis

| Risque | Source | Mitigation dans les nouvelles strings | Niveau résiduel |
|---|---|---|---|
| **Identity drift (skin tone)** | "Full coverage foundation" | "Coverage calibrated to the existing skin base, not applied globally" + "Preserve original skin tone" | Très faible |
| **Gender ambiguity (makeup on male)** | Gender guard uniquement dans goldenMasterPrompt | Non résolu dans ce scope (fichier sacré hors scope). goldenMasterPrompt reste la défense principale. | Moyen (résiduel, inchangé) |
| **Hairline drift** | "restyling" dans SCULPTOR intense | "Preserve the original haircut shape, hair length, and hairline position" | Très faible |
| **Haircut drift** | "restyling / restyle" dans SCULPTOR + RESTORER intense | "No structural hairstyle change" + "No structural restyle" | Très faible |
| **Wig effect** | "Very visible restyling with Dodge & Burn volume architecture" | "No wig effect" dans SCULPTOR intense | Très faible |
| **Hair color shift** | Risque de dérive si TONAL SHINE DIRECTOR mal interprété | "no hue shift, no base tone change" + "Preserve exact original hair color" | Très faible |
| **Over-softening (subtle trop faible)** | Subtle variants étaient 7-12 mots | Enrichis à 3-4 phrases avec technician identity. "Imperceptible", "Minimal", "Subtlest level" préservés. | Faible |
| **Over-sharpening hair (OPTICIAN intense)** | "Every fiber at 100% crop" + jargon | "natural strand visibility, controlled flyaway edges. No artificial halo" | Très faible |
| **Plastic skin / artificial makeup (SCULPTOR intense)** | "Full coverage foundation" + "Dodge & Burn" | "Coverage calibrated to existing skin base" + "natural texture" guard | Très faible |
| **Too-aggressive intense variants** | "dramatic" + "all" non conditionnels | Remplacés par "where clearly beneficial / visible / lacking" | Très faible |
| **Regression Plan A** | M3 dans enhance-image, Plan A dans signatureBlend | Zéro intersection — fichiers séparés | Nul |
| **Regression M1 Background/Full Image** | Même fichier, sections séparées | backgroundByIntensity + fullImageByIntensity non touchées. Logic `else if` sépare les cas. | Nul |

---

## 11. What Must Not Be Changed

```
✅ Plan A A1 (signatureBlend.ts:1541) — "Apply with variable intensity..."
✅ Plan A A2 (signatureBlend.ts:1331) — "where depth is lacking..."
✅ Plan A A3 (signatureBlend.ts:1334) — "on visually flat facial zones..."
✅ Plan A A4 (signatureBlend.ts:1860) — "Selectively applied: strong where weak..."
✅ M1 Background mandates (enhance-image/index.ts ~2677–2698)
✅ M1 Full Image mandates (enhance-image/index.ts ~2700–2722)
✅ M2-A RuntimeDiag BLOCK 4 log (ligne 2744–2748)
✅ Focus Mandate final position in prompt (après Fusion Bridge)
✅ fusionIsMakeupFocus / fusionIsHairFocus detection logic
✅ intensityMap fallback logic
✅ ZERO CONSTRAINTS toggle (sculptorZero / restorerZero)
✅ goldenMasterPrompt.ts — hair rules (lignes 691–723) — color FORBIDDEN
✅ goldenMasterPrompt.ts — makeup rules (lignes 725–767) — gender check
✅ faithfulEngine.ts — BIOMETRIC_FORTRESS / TRICHOLOGICAL_LOCK / HAIR_COVERAGE_LOCK
✅ faithfulEngine.ts — SMART_RESTORATION_LOCK / DEPTH_MASKING
✅ signatureBlend.ts — WEAKNESS_VOCABULARY (Plan A A2/A3)
✅ signatureBlend.ts — buildPuristBlend philosophy (Plan A A4)
✅ Fusion Bridge structure (🔗 TECHNICIAN FUSION)
```

---

## 12. Implementation Readiness

**Ready for Implementation**

Conditions satisfaites :
- 24 strings exactes proposées et validables
- 0 fichier sacré impliqué
- 0 logique runtime modifiée
- Forbidden regression checks définis (greps post-impl)
- Presence checks définis (greps post-impl)
- Strings dangereuses listées avec leurs remplacements exacts
- Strings à préserver identifiées et conservées dans les nouvelles versions

Seule condition bloquante avant code : **approbation utilisateur des 24 strings**.

---

## 13. Mission Status

```
MISSION STATUS

M3 Pre-Compliance          : Completed ✅
24 Replacement Strings     : Proposed ✅
Tactical 30→3              : Completed ✅
Forbidden regression checks: Defined ✅
Presence checks            : Defined ✅
Sacred files involved      : 0
Strategic Derogation       : Not required
Implementation             : Not started
Commit                     : Not started
Waiting for user review / GO
```
