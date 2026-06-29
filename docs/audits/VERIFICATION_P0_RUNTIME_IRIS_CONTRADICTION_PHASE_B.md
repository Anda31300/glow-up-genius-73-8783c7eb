# VERIFICATION — P0 Runtime Iris Contradiction — Phase B Micro-Fix

**Date:** 2026-06-29
**Scope:** Inject `depthMaskingDirective` (SCULPTOR) + `depthMaskingV2` (COLORIST) into `technicalDirectives`
**Root cause addressed:** Dead code — both variables computed but never referenced in return statements
**Source audit:** `docs/audits/AUDIT_P0_RUNTIME_IRIS_CONTRADICTION_PHASE_A.md`

---

## 1. Pre-Fix Proof — technicalDirectives Reaches the Model

**Confirmed at `faithfulEngine.ts:1244-1251`:**

```ts
// 5. ZONE_SYSTEM - signatureBlend (Philosophy + Technical)
const ZONE_SYSTEM = `
VARIANT:
${signatureBlend.philosophy}

TECHNICAL:
${signatureBlend.technicalDirectives}`.trim();
```

`technicalDirectives` is part of `ZONE_SYSTEM` which is assembled into the final faithful prompt. **Fix A is correct: injection into `technicalDirectives` reaches the model.**

---

## 2. Fixes Applied

### Fix B.3-WIRE — COLORIST `depthMaskingV2` injected into `technicalDirectives`

**File:** `supabase/functions/_shared/signatureBlend.ts:2058`

**Before:**
```
...${renderMode !== 'faithful' ? `${qualityGoal}` : faithfulGoal}`,
```
(depthMaskingV2 computed at line 2033 but never referenced — dead code)

**After:**
```
...${renderMode !== 'faithful' ? `${qualityGoal}` : faithfulGoal}${renderMode === 'faithful' && isHumanCategory ? '\n' + depthMaskingV2 : ''}`,
```

**Text injected (human + Faithful mode):**
```
DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND SUBJECT
(skin, clothes, eyes, iris, pupils, sclera) protected from split toning and color shifts.
No contact lens effect. No iris hue or saturation change.
CLOTHING_LOCK: No tint on outfit. Black suits=TRUE_BLACK. Navy=NAVY.
```

**Gate conditions:**
- `renderMode === 'faithful'` ✅ — Creative mode unaffected
- `isHumanCategory` ✅ — Non-human categories unaffected

---

### Fix B.4-WIRE — SCULPTOR `depthMaskingDirective` injected into `technicalDirectives`

**File:** `supabase/functions/_shared/signatureBlend.ts:1863`

**Before:**
```
Full dynamic range. ${...faithfulGoal}`,
```
(depthMaskingDirective computed at line 1835 but never referenced — dead code)

**After:**
```
Full dynamic range. ${...faithfulGoal}${renderMode === 'faithful' && isHumanCategory ? '\n' + depthMaskingDirective : ''}`,
```

**Text injected (human + Faithful mode):**
```
DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY (max X% influence). FOREGROUND SUBJECT
(skin, face, clothes, eyes, iris, pupils, sclera) protected from global tint.
No iris hue or saturation shift. No contact lens effect.
CLOTHING_LOCK: Original garment hue/luminance LOCKED. No warm cast on clothes.
🛡️ FACE_CONTRAST_PROTECTION: Shadows on face MUST remain deep/neutral.
Face contrast = SACRED.
```

**Gate conditions:**
- `renderMode === 'faithful'` ✅ — Creative mode unaffected
- `isHumanCategory` ✅ — Non-human categories unaffected

---

## 3. Golden/Warmth Language Pairing Verification

The ZONE_SYSTEM block now contains both the warmth/amber language AND the iris carve-out in the same assembled text:

### COLORIST ZONE_SYSTEM (Faithful + human + DEEP_WARM profile):

```
VARIANT:
COLORIST: Cinematic color grading.
[tintTag] Teal shadows. Skin protected, neutral. Golden amber highlights.
Subject locked. Background graded. Professional contrast.
Selectively applied: strong where weak, minimal where already successful.

TECHNICAL:
V2: Split toning mastery.
Warm palette, golden.
Vibrant colors.
[faithfulGoal]
DEPTH_MASKING: Apply teal/color grading to BACKGROUND ONLY. Keep FOREGROUND SUBJECT
(skin, clothes, eyes, iris, pupils, sclera) protected from split toning and color shifts.
No contact lens effect. No iris hue or saturation change.
CLOTHING_LOCK: No tint on outfit. Black suits=TRUE_BLACK. Navy=NAVY.
```

**"Golden amber highlights." is now paired with:**
- `(skin, clothes, eyes, iris, pupils, sclera) protected` ✅
- `No contact lens effect` ✅
- `No iris hue or saturation change` ✅

### SCULPTOR ZONE_SYSTEM (Faithful + human + warmthValue > 8):

```
VARIANT:
SCULPTOR: Light and shadow dimension.
Golden warmth. [tintTag]
[shadowTag] Midtones lifted. Highlights protected.
[sculptTag]
[skinTag] Subject colors locked. Background only.
Selectively applied: strong where weak, minimal where already successful.

TECHNICAL:
V1: Dodge and burn mastery.
[blackPoint]
Full dynamic range. [faithfulGoal]
DEPTH_MASKING: Apply warmth/tint to BACKGROUND ONLY. FOREGROUND SUBJECT
(skin, face, clothes, eyes, iris, pupils, sclera) protected from global tint.
No iris hue or saturation shift. No contact lens effect.
CLOTHING_LOCK: ...
🛡️ FACE_CONTRAST_PROTECTION: ...
```

**"Golden warmth." is now paired with:**
- `(skin, face, clothes, eyes, iris, pupils, sclera) protected` ✅
- `No iris hue or saturation shift` ✅
- `No contact lens effect` ✅

---

## 4. Regression Check

| Area | Status |
|------|--------|
| Creative mode | ✅ Gate `renderMode === 'faithful'` — DEPTH_MASKING not injected in Creative |
| Non-human categories | ✅ Gate `isHumanCategory` — DEPTH_MASKING not injected for products/animals/food |
| OPTICIAN | ✅ Untouched — already has IRIS IDENTITY LOCK in philosophy |
| RESTORER | ✅ Untouched — no color/warmth ops, P1 backlog |
| negativePrompts | ✅ Unchanged — B.2/B.4 terms still present |
| effectiveBlendIndex routing | ✅ Unchanged — B.1 fix intact |
| fix_visual_pop | ✅ Unchanged — B.5 iris-safe text intact |
| EYE_ENHANCEMENT_REGEX | ✅ Unchanged — B.8 strip intact |
| Fallback portrait | ✅ Unchanged — B.6 iris guard intact |

---

## 5. TypeScript Validation

```
node_modules/.bin/tsc --noEmit → 0 errors ✅
```

---

## 6. Variable Reference Audit (Dead Code Eliminated)

| Variable | Before | After |
|----------|--------|-------|
| `depthMaskingV2` (COLORIST) | Defined at line 2033 — 0 references | Defined at 2033, referenced at 2058 ✅ |
| `depthMaskingDirective` (SCULPTOR) | Defined at line 1835 — 0 references | Defined at 1835, referenced at 1863 ✅ |

---

## 7. Staged File

```
supabase/functions/_shared/signatureBlend.ts
```
Only file changed. 2 lines modified (one per technician return).

---

## 8. Remaining VERIFIED CODE RISKS (P1 — not blocking this fix)

1. **EYE_ENHANCEMENT_REGEX** — does not catch "eye color harmony", "soft eye color harmony", "eyelid color" from precomputedStrategies
2. **MANDATORY MAKEUP + Makeup Focus** — "soft eye color harmony" / "eyelid color where applicable" at final prompt position without iris guard
3. **RESTORER** — no iris negative terms (frequency separation — low risk)
4. **IRIS_PROTECTION [1]** — lacks "contact lens" explicit wording

These are P1 and do not block this commit.

---

## 9. Verdict

```
COMMIT COMPLETE — DEPLOY REQUIRED
```
