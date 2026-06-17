# PRE-COMPLIANCE REPORT — M3.1 Makeup COLORIST Payoff Conflict Resolution

**Date :** 2026-06-17
**Mode :** READ-ONLY — aucun code modifié
**Scope :** `enhance-image/index.ts` — `makeupByIntensity.intense.COLORIST` + `makeupByIntensity.balanced.COLORIST` uniquement
**Basé sur :** MASTER AUDIT M3.1 + MASTER AUDIT GLOBAL M3.2 + confirmation runtime

---

## 1. Executive Verdict

**Ready for Implementation.**

Preuves code complètes. Strings cibles confirmées dans le fichier committé. Scope minimal (2 strings, 1 fichier non-sacré). Aucun obstacle à l'implémentation.

---

## 2. Code Evidence

### Current intense.COLORIST (index.ts:2634 — confirmé par grep)
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — apply a rich, harmonious makeup palette where cosmetic color is clearly beneficial. Deep eyeshadow depth, saturated lip pigment, warm blush gradient — each undertone-compatible with the existing skin. Skin tone stays unchanged. Natural facial identity preserved while cosmetic color becomes unmistakably present.
```

### Current balanced.COLORIST (index.ts:2640 — confirmé par grep)
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — enhance cosmetic color with visible, natural harmony. Soft eyeshadow warmth, natural lip pigment, light blush — each undertone-compatible with existing skin. Color enhancement stays subject-appropriate. Original skin tone and natural identity preserved.
```

### Current subtle.COLORIST (index.ts:2646 — confirmé par grep)
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — refine cosmetic color at the most imperceptible level. Slight lip warmth, minimal blush presence where clearly absent. Color stays subject-appropriate and entirely natural. Enhancement reads as the subject at their most radiant.
```
→ Correctement calibré. Aucun changement requis.

### Focus mandate injection path (index.ts:2739–2741)
```typescript
variantPrompt = `${variantPrompt}\n\n🔗 TECHNICIAN FUSION [${techId}]: ${fusionInstruction}`;
if (focusMandate) {
  variantPrompt = `${variantPrompt}\n\n⚡ FOCUS MANDATE [${techId}]: ${focusMandate}`;
}
```
→ Focus Mandate injecté en DERNIÈRE position — poids positionnel maximal confirmé.

### Mutual exclusivity (index.ts:2630–2699)
```typescript
if (fusionIsMakeupFocus) { ... }
else if (fusionIsHairFocus) { ... }
else if (fusionIsBackgroundFocus) { ... }
else if (fusionIsFullImageFocus) { ... }
```
→ Structure if/else if stricte. Un seul bloc peut s'activer par variant. Aucune collision possible.

### RuntimeDiag (index.ts:2747)
```typescript
console.log(`[Variant ${i}] [RuntimeDiag] FOCUS_MANDATE: renderMode="${renderMode}", subCategory="${subCategory}", intensity="${intensityMode}", techId="${techId}", active=${!!focusMandate}...`);
```
→ Log disponible pour vérifier l'injection en runtime.

---

## 3. Tactical 30→3

### 30 options tactiques (axe risque d'implémentation)

| # | Option | Strings | Risk |
|---|--------|---------|------|
| 1 | Patch intense.COLORIST seul | 1 | Très faible |
| 2 | Patch intense + balanced (M3.2 recommendation) | 2 | Très faible |
| 3 | Patch all 3 COLORIST strings | 3 | Faible |
| 4 | Utiliser exact strings proposés en M3.2 | 2 | Très faible |
| 5 | Variant intense plus agressif — supprimer "where the face supports it" | 2 | Faible |
| 6 | Variant intense plus doux — garder un conditionnel léger | 2 | Très faible |
| 7 | Balanced plus fort (closer to intense-light) | 2 | Faible |
| 8 | Balanced plus doux (juste retirer escape hatch) | 2 | Très faible |
| 9 | Structure payload-first / guards-last (inverse de la proposition) | 2 | Modéré |
| 10 | Structure guards-first / payoff-last (comme proposé) | 2 | Très faible |
| 11 | Ajouter "even if subject is not currently wearing makeup" | 2 | Faible |
| 12 | Ajouter "at minimum: lip color + blush" minimum explicite | 2 | Faible |
| 13 | Verbes "paint" / "place" au lieu de "add" | 2 | Très faible |
| 14 | "Apply" au lieu de "Treat this as" framing | 2 | Très faible |
| 15 | Garder framing "Treat this as real cosmetic product" (override identité) | 2 | Très faible |
| 16 | Supprimer eyeshadow du balanced (trop fort pour natural) | 2 | Faible |
| 17 | Garder eyeshadow balanced comme "soft eye color harmony" (calibré) | 2 | Très faible |
| 18 | Close intense avec "must be unmistakably visible" (haute autorité) | 2 | Très faible |
| 19 | Close balanced avec "visible cosmetic enhancement" (vs "natural identity") | 2 | Très faible |
| 20 | Framing négatif explicite "not a color grade" | 2 | Faible |
| 21 | Framing positif uniquement "real cosmetic product application" | 2 | Très faible |
| 22 | Supprimer "where the face supports it" (eyeshadow sans conditionnel) | 2 | Faible |
| 23 | Conserver "where the face supports it" uniquement pour eyeshadow (scoped guard) | 2 | Très faible |
| 24 | Modifier signatureBlend COLORIST philosophy | sacred | Très élevé |
| 25 | Modifier goldenMasterPrompt makeup matrix | sacred | Très élevé |
| 26 | Ajouter logic boost COLORIST × Makeup (logic change) | logique | Élevé |
| 27 | Reformuler balanced pour qu'il soit plus proche de subtle | 2 | Très faible |
| 28 | Utiliser exact strings de la proposition M3.2 sans modification | 2 | Très faible |
| 29 | Polish minimal de la proposition (cadence uniquement) | 2 | Très faible |
| 30 | Logs d'abord, implémentation différée | 0 | Nul |

### Top 3

**TACTICAL A — Patch intense + balanced avec les strings M3.2 exactement** *(RECOMMANDÉ)*
```
Scope: 2 strings | Risk: Très faible
Evidence: M3.1 + M3.2 audits complets, confirmation runtime
```
Guards FIRST, payload cosmétique en impératif direct, produits nommés concrètement, "real cosmetic product application" override identité color grading, close statement fort en position maximale.

Note : "where the face supports it" pour eyeshadow dans intense = conditionnel SCOPÉ (face visible), distinct de l'escape hatch global "where clearly beneficial". Conserver est correct.

**TACTICAL B — Patch intense seul**
```
Scope: 1 string | Risk: Très faible
Problème: balanced reste trop subtil — mode par défaut insuffisant
```
Non recommandé.

**TACTICAL C — Patch intense (sans "where the face supports it") + balanced (comme M3.2)**
```
Scope: 2 strings | Risk: Faible
Problème: supprimer le conditionnel eyeshadow augmente risque d'eyeshadow sur zones non-appropriées
```
Non recommandé.

**Décision finale : TACTICAL A**

---

## 4. Final Recommended Scope

| Item | Valeur |
|------|--------|
| **Fichier** | `supabase/functions/enhance-image/index.ts` |
| **Keys exactes** | `makeupByIntensity.intense.COLORIST` + `makeupByIntensity.balanced.COLORIST` |
| **Nombre de strings** | **2** |
| **Logique modifiée** | **Aucune** |
| **Fichiers sacrés** | **Untouched** |
| **Frontend** | **Untouched** |
| **Méthode** | 2 Edit calls ciblés (lignes 2634 et 2640) |

---

## 5. Final Exact Replacement Strings

### intense.COLORIST — REPLACEMENT (v2 → v3)

**Current :**
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — apply a rich, harmonious makeup palette where cosmetic color is clearly beneficial. Deep eyeshadow depth, saturated lip pigment, warm blush gradient — each undertone-compatible with the existing skin. Skin tone stays unchanged. Natural facial identity preserved while cosmetic color becomes unmistakably present.
```

**Replacement :**
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — skin tone stays unchanged and facial identity remains natural. Treat this as real cosmetic product application: add visible lipstick or tinted lip color, clearly visible cheek blush, and noticeable eyeshadow color where the face supports it. Colors stay undertone-compatible and subject-appropriate. Cosmetic color payoff must be unmistakably visible.
```

---

### balanced.COLORIST — REPLACEMENT (v2 → v3)

**Current :**
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — enhance cosmetic color with visible, natural harmony. Soft eyeshadow warmth, natural lip pigment, light blush — each undertone-compatible with existing skin. Color enhancement stays subject-appropriate. Original skin tone and natural identity preserved.
```

**Replacement :**
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — skin tone stays unchanged and facial identity remains natural. Apply real cosmetic color with natural but noticeable payoff: soft lip color, gentle visible blush, and soft eye color harmony where suitable. Colors stay undertone-compatible and subject-appropriate. Makeup reads as visible cosmetic enhancement.
```

---

### subtle.COLORIST — UNCHANGED ✅
```
MANDATORY MAKEUP: COSMETIC PALETTE DIRECTOR — refine cosmetic color at the most imperceptible level. Slight lip warmth, minimal blush presence where clearly absent. Color stays subject-appropriate and entirely natural. Enhancement reads as the subject at their most radiant.
```

---

## 6. Why These Strings Fix the Conflict

| Problème actuel | Correction appliquée |
|-----------------|---------------------|
| Escape hatch `where cosmetic color is clearly beneficial` | **Supprimé** — payload direct et inconditionnel |
| Abstract `saturated lip pigment` (color science) | **→** `visible lipstick or tinted lip color` (produit consommateur-visible) |
| Abstract `warm blush gradient` (tonal language) | **→** `clearly visible cheek blush` (produit cosmétique localisé) |
| Abstract `Deep eyeshadow depth` (depth/grade language) | **→** `noticeable eyeshadow color` (produit visible) |
| Guards en closing position (fin de string, poids dominant) | **Guards FIRST** — ouverture de la string |
| Payoff trop faible en close (`becomes unmistakably present`) | **→** `must be unmistakably visible` (impératif + position maximale) |
| `natural lip pigment` (ambigu = couleur existante) | **→** `soft lip color` (visible, non-ambigu) |
| `visible, natural harmony` (tone refinement) | **→** `natural but noticeable payoff` (cosmetic payoff explicite) |
| Close `natural identity preserved` domine | **→** `Makeup reads as visible cosmetic enhancement` |
| Identité COLORIST = color grading implicite | **Override positif** : "Treat this as real cosmetic product application" |

**Garde scoped conservée :** `where the face supports it` pour eyeshadow ≠ escape hatch global. Conditionnel scoped (face visible) — empêche l'eyeshadow sur zones non-appropriées sans permettre d'ignorer tout le makeup.

---

## 7. Protected Systems

| Système | Status M3.1 |
|---------|------------|
| SCULPTOR makeup strings (3) | ✅ UNTOUCHED |
| OPTICIAN makeup strings (3) | ✅ UNTOUCHED |
| RESTORER makeup strings (3) | ✅ UNTOUCHED |
| `makeupByIntensity.subtle.COLORIST` | ✅ UNTOUCHED |
| All 12 `hairByIntensity` strings | ✅ UNTOUCHED |
| All 12 `backgroundByIntensity` strings | ✅ UNTOUCHED |
| All 12 `fullImageByIntensity` strings | ✅ UNTOUCHED |
| Plan A — signatureBlend.ts (A1/A2/A3/A4) | ✅ UNTOUCHED |
| `goldenMasterPrompt.ts` | ✅ UNTOUCHED (sacred) |
| `faithfulEngine.ts` | ✅ UNTOUCHED (sacred) |
| `signatureBlend.ts` | ✅ UNTOUCHED (sacred) |
| `frontend/src/*` | ✅ UNTOUCHED |
| Provider routing | ✅ UNTOUCHED |
| Scoring / DB / billing / SSE | ✅ UNTOUCHED |
| RuntimeDiag FOCUS_MANDATE logs | ✅ UNTOUCHED |
| Fusion Bridge | ✅ UNTOUCHED |
| Focus detection logic (if/else if chain) | ✅ UNTOUCHED |
| ZERO CONSTRAINTS toggle | ✅ UNTOUCHED |
| Fallback logic (`intensityMap.COLORIST`) | ✅ UNTOUCHED |

---

## 8. Future Implementation Checks

```bash
# TypeScript
node_modules/.bin/tsc --noEmit
# Expected: exit 0, 0 errors

# Git whitespace
git diff --check
# Expected: exit 0

# Scope
git diff --name-only
# Expected: supabase/functions/enhance-image/index.ts ONLY

git diff --stat
# Expected: 2 insertions, 2 deletions

git status --short
# Expected: M enhance-image/index.ts, others unchanged

# Old strings absent
grep -c "where cosmetic color is clearly beneficial" supabase/functions/enhance-image/index.ts
# Expected: 0

grep -c "natural lip pigment" supabase/functions/enhance-image/index.ts
# Expected: 0

# New strings present
grep -c "real cosmetic product application" supabase/functions/enhance-image/index.ts
# Expected: 1

grep -c "natural but noticeable payoff" supabase/functions/enhance-image/index.ts
# Expected: 1

grep -c "Cosmetic color payoff must be unmistakably visible" supabase/functions/enhance-image/index.ts
# Expected: 1

grep -c "Makeup reads as visible cosmetic enhancement" supabase/functions/enhance-image/index.ts
# Expected: 1

# subtle.COLORIST unchanged
grep -c "most imperceptible level" supabase/functions/enhance-image/index.ts
# Expected: 1

# Protected systems intact
grep -c "LIGHT CONTOUR ARCHITECT" supabase/functions/enhance-image/index.ts
# Expected: 3

grep -c "LIGHT SEPARATION ARCHITECT" supabase/functions/enhance-image/index.ts
# Expected: 3

grep -c "REMBRANDT PORTRAITIST" supabase/functions/enhance-image/index.ts
# Expected: 3
```

---

## 9. Implementation Readiness

**Ready for Implementation ✅**

- Scope minimal (2 strings, 1 fichier, 0 logique)
- Preuves architecturales complètes (M3.1 + M3.2)
- Confirmation runtime du bug
- Strings proposées validées par audit
- Systèmes protégés confirmés intacts
- Aucun obstacle identifié

---

## 10. Mission Status

```
MISSION STATUS

M3.1 Pre-Compliance:   Completed ✅
Recommended patch:     2 strings ✅
Implementation:        Not started
Commit:                Not started
Waiting for user review / GO
```
