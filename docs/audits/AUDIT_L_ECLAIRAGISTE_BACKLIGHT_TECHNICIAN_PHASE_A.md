# AUDIT — L'ÉCLAIRAGISTE — Backlight / Difficult Lighting Faithful Technician
## Phase A — Evidence-Gated Architecture Audit

**Date:** 2026-06-29
**Mission authority:** `Instructions3.txt` (Phase A Only)
**Agents:** 4 parallel (signatureBlend, faithfulEngine+enhance-image, Frontend+Types+analyze-image, Blueprint)
**Status:** PHASE A COMPLETE — NO CODE CHANGES
**Blueprint version audited:** v1.1 (+ v1.2 Magic Eraser + v1.3 Master Canvas)

---

## Classification Legend

- **PROVEN CURRENT ARCHITECTURE** — confirmed via code read, exact line cited
- **VERIFIED IMPLEMENTATION REQUIREMENT** — Blueprint-mandated, confirmed missing
- **VERIFIED RISK** — Code path exists, risk confirmed
- **EVIDENCE GAP** — Cannot confirm without additional runtime data
- **NOT ROOT CAUSE / NOT REQUIRED** — Explicitly verified as not needed
- **STRATEGIC DECISION REQUIRED** — Architecture choice required from user

---

## 1. Executive Verdict

The current system **CAN support L'Éclairagiste as a 5th selectable Faithful technician** without deconstructing any existing technician. The Slot Picker architecture is already designed for N-technician replacement — adding a 5th dropdown option requires no changes to the 4-output generation loop.

**Architecture readiness:** The extension pattern is well-defined and consistent. Every touchpoint has a clear analog in the existing 4-technician implementation.

**Implementation surface:** 25 changes across 4 files (3 backend + 1 frontend type file). No changes needed to analyze-image, scoring pipeline, or any SSE/circuit-breaker code.

**Highest risk:** The `Math.min(3, variantIndex)` clamp in `signatureBlend.ts:1648` silently discards any index ≥ 4. This is the single most critical change and will cause silent fallback to Sculptor if missed.

**Recommended architecture:** Plan A — Add L'Éclairagiste as a Slot Picker dropdown option. Users replace any of the 4 default slots with it. 4-output system unchanged. No new variant count, no "5 variants" UX change.

---

## 2. Current Architecture Map

### 2.1 Four Existing Technicians

| Index | TECHID | Slug | vKey | Builder | Display Name | Subtitle |
|-------|--------|------|------|---------|--------------|----------|
| 0 | SCULPTOR | sculptor | v1 | buildSculptorBlend() | Le Sculpteur | Volume & Relief |
| 1 | COLORIST | colorist | v2 | buildColoristBlend() | Le Coloriste | Cinéma |
| 2 | OPTICIAN | optician | v3 | buildOpticianBlend() | L'Opticien | Clarté HD |
| 3 | RESTORER | restorer | v4 | buildRestorerBlend() | Le Restaurateur | Correction Pure |

**Classification:** PROVEN CURRENT ARCHITECTURE — `signatureBlend.ts:68-73, 1666-1681`

### 2.2 Technician Routing Chain

```
User Slot Picker selection (frontend)
  ↓ technicianSlots: [{slotIndex: 0, technician: 'sculptor'}, ...]
enhance-image/index.ts
  ↓ TECHNICIAN_TO_BLEND_MAP['sculptor'] = 0 → effectiveBlendIndex
  ↓ getSignatureBlend(effectiveBlendIndex, ...)
signatureBlend.ts
  ↓ Math.min(3, blendIndex) clamp [CRITICAL]
  ↓ switch(blendIndex) { case 0: buildSculptorBlend() ... }
  ↓ → SignatureBlendResult { philosophy, technicalDirectives, negativePrompts, ... }
faithfulEngine.ts
  ↓ techKey = ['v1','v2','v3','v4'][variantIndex]
  ↓ ZONE_SYSTEM = philosophy + technicalDirectives
  ↓ faithfulGoals[techKey] → DERIVATIVE_CONTEXT étage 2.5
enhance-image/index.ts
  ↓ techKeyMap[philosophy.split(':')[0]] → fusionByTech[techId]
  ↓ Focus Mandate: makeupByIntensity/hairByIntensity/backgroundByIntensity/fullImageByIntensity
  → Final faithful prompt
```

**Classification:** PROVEN CURRENT ARCHITECTURE — `enhance-image:381-391, 2431-2436`; `faithfulEngine:1269`

### 2.3 Slot Picker Validation in enhance-image

```typescript
// enhance-image/index.ts:387
slotIndex >= 0 && slotIndex <= 3   // position in 4-variant loop
typeof technician === 'string' && technician in TECHNICIAN_TO_BLEND_MAP
```

**Key finding:** `slotIndex` (0-3) and `effectiveBlendIndex` (0-3 currently) are SEPARATE concepts. Slot index = position in output array. Blend index = technician personality. Adding L'Éclairagiste changes blend index range to 0-4 without changing slot index range.

**Classification:** PROVEN CURRENT ARCHITECTURE

---

## 3. Blueprint Compliance Map

### 3.1 25 Prompt Positions — Technician-Controlled

Per Blueprint Section 1:

| Position | Block | File | Status for 5th technician |
|----------|-------|------|--------------------------|
| [12] | DERIVATIVE_CONTEXT (étage 2.5) | faithfulEngine.ts | Needs `faithfulGoals.v5` for all 12 derivatives |
| [13] | ZONE_SYSTEM (philosophy + technicalDirectives) | faithfulEngine.ts | Needs new buildEclairagisteBlend() |
| [24] | Fusion Bridge | enhance-image/index.ts | Needs fusionByTech[TECHID] entry |
| [25] | Focus Mandate | enhance-image/index.ts | Needs 4 focuses × 3 intensities = 12 entries |

**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

### 3.2 Three Sources — Never Empty

| Source | Guarantee | Current state for 5th | Required |
|--------|-----------|----------------------|---------|
| Source 1: faithfulGoals[v5] | All 12 derivatives + fallback | MISSING — type has v1-v4 only | Add v5 to type + 12 entries |
| Source 2: Fusion Bridge (techKeyMap + fusionByTech) | TECHID in map + philosophy prefix match | MISSING — 4 entries only | Add TECHID entry to both |
| Source 3: Focus Mandate (4×3 = 12) | backgroundByIntensity + fullImageByIntensity + makeup + hair | MISSING — 4 technicians only | Add TECHID × 3 × 4 = 12 |

**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

### 3.3 Four Mandatory Components

| Component | Position | Requirement | L'Éclairagiste spec |
|-----------|----------|-------------|---------------------|
| Philosophy | [13] ZONE_SYSTEM | "TECHID: [tagline]. [school 2-3 phrases]" | "LUMINIST: Subject-light recovery. ..." |
| Math values | [13] ZONE_SYSTEM | Intensity-scaled numeric params | EV_LIFT, HIGHLIGHT_COMPRESS, SHADOW_LIFT |
| faithfulGoal | [12] + [24] | 12 derivatives × v5, perceptual unique | Drafted in Section 8 |
| Focus Mandate | [25] | 4×3 = 12 entries, spatial intelligence | Drafted in Section 9 |

**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

---

## 4. Slot Picker / UI Feasibility

### 4.1 Frontend TechnicianSlug Type

**File:** `src/lib/technicianSlots.ts:3`
```typescript
export type TechnicianSlug = 'sculptor' | 'colorist' | 'optician' | 'restorer';
// → must add: | 'eclairagiste'
```
**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

### 4.2 TECHNICIAN_TO_INDEX Map (Frontend)

**File:** `src/lib/technicianSlots.ts:10-15`
```typescript
// TECHNICIAN_TO_INDEX: maps slug → display index (for ordering in dropdown)
// → must add: eclairagiste: 4
```
**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

### 4.3 TECHNICIAN_LABELS (Multilingual)

**File:** `src/lib/technicianSlots.ts:20-25`
- Must add `eclairagiste` key with 6 language entries (fr, en, de, es, it, pt)

**Classification:** VERIFIED IMPLEMENTATION REQUIREMENT

### 4.4 DEFAULT_SLOT_TECHNICIANS

**File:** `src/lib/technicianSlots.ts:17`
```typescript
export const DEFAULT_SLOT_TECHNICIANS: TechnicianSlug[] = ['sculptor', 'colorist', 'optician', 'restorer'];
```
**Decision:** This array controls the 4 DEFAULT pre-selected technicians. L'Éclairagiste is an OPTIONAL 5th choice — user replaces a default slot. DEFAULT_SLOT_TECHNICIANS can STAY AS 4 ENTRIES. No UX change to defaults.

**Classification:** NOT ROOT CAUSE / NOT REQUIRED (for Plan A)

### 4.5 Math.min(4, count) Cap in Frontend

**File:** `src/lib/technicianSlots.ts:46`
```typescript
Math.max(1, Math.min(4, count))  // caps variant count at 4
```
**Plan A decision:** This stays as `Math.min(4, ...)` — we keep 4-output system. L'Éclairagiste replaces a slot, not adds a 5th.

**Classification:** NOT ROOT CAUSE / NOT REQUIRED (for Plan A)

### 4.6 VariantCarousel Rendering

**File:** `src/components/VariantCarousel.tsx`
- Renders variants based on `variants` array length — **no hardcoded [0,1,2,3]**
- Technician name displayed from `TECHNICIAN_LABELS[slug][language]` — **name-based, not positional**
- `selectedTechnician?: string` in VariantData — already flexible

**Classification:** NOT ROOT CAUSE / NOT REQUIRED — no changes needed in VariantCarousel

### 4.7 EnhancementFlow Slot Picker Render

**File:** `src/components/EnhancementFlow.tsx:704-740`
- Renders pills for each slot using `Object.keys(TECHNICIAN_LABELS)` — **automatically includes new slug once added to TECHNICIAN_LABELS**
- `buildDefaultSlots(4)` — stays 4, L'Éclairagiste is a non-default option

**Classification:** NOT ROOT CAUSE / NOT REQUIRED — adding eclairagiste to TECHNICIAN_LABELS auto-includes it in the dropdown

### 4.8 Translation Text ("4 variants")

**Files:** `src/lib/translations/en.ts:48,60` + `fr.ts:48,55` (all 6 locales)
- "4 Expert AI Retouching Agents" / "4 Variantes" / "4 agents experts"
- **Plan A:** Since default system remains 4-output, these strings do NOT need to change.

**Classification:** NOT ROOT CAUSE / NOT REQUIRED (for Plan A)

---

## 5. Backend Implementation Map

### 5.1 signatureBlend.ts — Critical Touchpoints

**File:** `supabase/functions/_shared/signatureBlend.ts`

| Line | Current | Change Required | Severity |
|------|---------|----------------|---------|
| 1158 | `TechnicianType = 'sculptor'\|'colorist'\|'optician'\|'restorer'` | Add `\| 'eclairagiste'` | **CRITICAL** |
| 1648 | `Math.min(3, variantIndex)` | Change to `Math.min(4, variantIndex)` | **CRITICAL** |
| 1666-1681 | switch cases 0-3 only | Add `case 4: result = buildEclairagisteBlend(...)` | **CRITICAL** |
| 68-73 | SIGNATURE_BLEND_TITLES {0,1,2,3} | Add entry `4: { title: "L'Éclairagiste", subtitle: 'Contre-Jour' }` | HIGH |
| 1700-1702 | VARIANT_TECHNICIAN_MAP {0,1,2,3} | Add `4: 'eclairagiste'` | HIGH |
| 118-123 | faithfulGoals type: {v1,v2,v3,v4} | Add `v5?: string` | HIGH |
| ~811-904 | 12 derivative entries in getDerivativeZonePriority() | Add `v5: string` to each faithfulGoals block | HIGH |
| 1309-1326 | TECHNICIAN_WEAKNESS_AFFINITY (16 rows × 4 cols) | Add `eclairagiste` AffinityLevel to all 16 rows | MEDIUM |
| 1329-1402 | WEAKNESS_VOCABULARY (4 objects) | Add `eclairagiste` object with 16 phrases | MEDIUM |
| 1405-1410 | EXCELLENCE_DIRECTIVES (4 entries) | Add `eclairagiste` excellence phrase | MEDIUM |
| NEW | buildEclairagisteBlend() | New function (mirrors buildRestorerBlend signature) | **CRITICAL** |

### 5.2 faithfulEngine.ts — Critical Touchpoints

**File:** `supabase/functions/_shared/faithfulEngine.ts`

| Line | Current | Change Required | Severity |
|------|---------|----------------|---------|
| 1269 | `['v1','v2','v3','v4'][variantIndex] \|\| 'v1'` | Add `'v5'` → `['v1','v2','v3','v4','v5']` | **CRITICAL** |
| 1139 | `isPuristMode = (variantIndex === 3)` | L'Éclairagiste at index 4 is NOT purist — no change needed | NOT REQUIRED |

**Note on isPuristMode:** L'Éclairagiste NEEDS relighting/exposure latitude — it is NOT a zero-relighting technician. The existing `variantIndex === 3` guard correctly excludes only Restorer (V4). No change.

### 5.3 enhance-image/index.ts — Critical Touchpoints

**File:** `supabase/functions/enhance-image/index.ts`

| Line | Current | Change Required | Severity |
|------|---------|----------------|---------|
| 381 | TECHNICIAN_TO_BLEND_MAP 4 entries | Add `eclairagiste: 4` | **CRITICAL** |
| 387 | `slotIndex <= 3` slot validation | NO CHANGE — slot positions stay 0-3 | NOT REQUIRED |
| 390 | `.slice(0, 4)` slot limit | NO CHANGE — still 4 output slots | NOT REQUIRED |
| 2664-2665 | techKeyMap {SCULPTOR:'v1',...} + type `'v1'\|...\|'v4'` | Add `LUMINIST: 'v5'` + type `\| 'v5'` | **CRITICAL** |
| 2838-2846 | fusionByTech {SCULPTOR, COLORIST, OPTICIAN, RESTORER} | Add `LUMINIST: "Execute..."` entry | **CRITICAL** |
| 2733-2752 | makeupByIntensity 4 technicians × 3 intensities | Add LUMINIST × 3 (intense/balanced/subtle) | HIGH |
| 2756-2775 | hairByIntensity 4 technicians × 3 intensities | Add LUMINIST × 3 | HIGH |
| (existing) | backgroundByIntensity (Blueprint v1.1 block) | Add LUMINIST × 3 to EXISTING block | HIGH |
| (existing) | fullImageByIntensity (Blueprint v1.1 block) | Add LUMINIST × 3 to EXISTING block | HIGH |
| 4334-4341 | technical_focus ternary (indices 0/1/2/default) | Add explicit `effectiveBlendIndex === 4` case | MEDIUM |
| (existing) | requestedVariants <= 4, variant loop i<4 | NO CHANGE — 4-output system maintained | NOT REQUIRED |

---

## 6. Prompt Architecture Map

L'Éclairagiste speaks through positions [12], [13], [24], [25] exactly as all other technicians.

### 6.1 Position [12] — DERIVATIVE_CONTEXT (étage 2.5)

**Injection point:** `faithfulEngine.ts:1293, 1307, 1325`

Via `dzp.faithfulGoals?.v5` (new v5 key) and `faithfulEngine.ts:1269` techKey resolution.

After adding `'v5'` to the array, `techKey = 'v5'` when `effectiveBlendIndex === 4`.

**Content:** 12 derivative-specific faithfulGoals (see Section 8).

### 6.2 Position [13] — ZONE_SYSTEM (philosophy + technicalDirectives)

**Injection point:** `faithfulEngine.ts:1244-1251` ZONE_SYSTEM assembly.

The `signatureBlend.philosophy` and `signatureBlend.technicalDirectives` come from `buildEclairagisteBlend()`.

**Philosophy format (mandatory):**
```
LUMINIST: Subject-light recovery.
Luminance separation mastery — face at reading exposure, background believable.
Shadow lift with texture integrity. Highlight containment without gray.
Selectively applied: strong where underexposed, minimal where already balanced.
```

**TechnicalDirectives format:**
```
V5: Exposure rescue mastery.
Subject/background EV separation. Natural shadow lift +[EV_LIFT].
Highlight compression −[HIGHLIGHT_COMPRESS]. No HDR dramatization.
${faithfulGoal}${isHumanCategory && renderMode === 'faithful' ? '\n' + depthMaskingEclairagiste : ''}
```

Where `depthMaskingEclairagiste`:
```
DEPTH_MASKING: Luminance correction applies to SUBJECT FOREGROUND and BACKGROUND SEPARATELY.
FOREGROUND SUBJECT (skin, face, clothes, eyes, iris, pupils, sclera) — hue/saturation UNCHANGED
during EV recovery. No global color cast. No iris brightening beyond natural catchlight.
IRIS_EXPOSURE_LOCK: Iris hue, saturation, melanin level IMMUTABLE. No contact lens effect.
BACKGROUND: Highlight containment separate from subject correction.
```

### 6.3 Position [24] — Fusion Bridge

**Injection point:** `enhance-image/index.ts:2838-2846` fusionByTech.

```typescript
LUMINIST: `Execute ${derLabel} retouching: ${cctValue}K, subject-light separation and EV recovery.${goalTag} Face readable, background believable. No HDR. Iris color UNCHANGED.`,
```

### 6.4 Position [25] — Focus Mandate

**Injection point:** `enhance-image/index.ts:2733-2775` makeupByIntensity, hairByIntensity, backgroundByIntensity, fullImageByIntensity.

Content drafted in Section 9.

---

## 7. Technician Identity Proposal

### 7.1 Three Name Candidates

**Candidate 1 — LUMINIST / eclairagiste / L'Éclairagiste**

| Field | Value |
|-------|-------|
| TECHID (philosophy prefix + techKeyMap key) | `LUMINIST` |
| TypeScript slug (TechnicianType + TechnicianSlug) | `'eclairagiste'` |
| Display name (FR) | `"L'Éclairagiste"` |
| Subtitle | `"Contre-Jour"` |

Pros: TECHID = evocative English craft term (consistent with SCULPTOR/COLORIST/OPTICIAN/RESTORER). Display = French brand identity. Slug = phonetic French. No accent in TECHID (ANSI-safe). Unique — no collision with existing concepts.

Cons: TECHID (LUMINIST) ≠ display (L'Éclairagiste) ≠ slug (eclairagiste) — three different identifiers. Slightly more to remember in code.

**Candidate 2 — ECLAIRAGISTE / eclairagiste / L'Éclairagiste**

| Field | Value |
|-------|-------|
| TECHID | `ECLAIRAGISTE` |
| Slug | `'eclairagiste'` |
| Display name | `"L'Éclairagiste"` |
| Subtitle | `"Contre-Jour"` |

Pros: TECHID = slug = display (French all the way, accent dropped in TECHID for safety). Simplest to look up in grep.

Cons: TECHID breaks English-word convention. ECLAIRAGISTE is unusual in an English codebase. Harder to type.

**Candidate 3 — RELIGHTER / relighter / L'Éclairagiste**

| Field | Value |
|-------|-------|
| TECHID | `RELIGHTER` |
| Slug | `'relighter'` |
| Display name | `"L'Éclairagiste"` |
| Subtitle | `"Contre-Jour"` |

Pros: Short, English, intuitive.

Cons: Conflicts with the existing `LIGHTING_DIRECTIVE / EXPOSURE_EQUALIZER` blocks already in faithfulEngine which handle relighting globally. Could create confusion in prompt debugging. Also `relighter` sounds like a sub-operation, not a master technician.

**RECOMMENDATION: Candidate 1 — LUMINIST**

LUMINIST follows the existing English-TECHID convention exactly (SCULPTOR/COLORIST/OPTICIAN/RESTORER are all English words). It is evocative (luminist = a painter of light, a master of luminance), unique, and ANSI-safe. The display name L'Éclairagiste preserves French brand identity.

### 7.2 Unique Visual Territory

| Dimension | SCULPTOR | COLORIST | OPTICIAN | RESTORER | **L'ÉCLAIRAGISTE (LUMINIST)** |
|-----------|----------|----------|----------|----------|------------------------------|
| Core operation | 3D light/shadow sculpting | Color grading / split toning | Sharpness / micro-contrast | Frequency separation / texture | **Subject/background exposure separation** |
| Input | Well-lit faces needing dimension | Any photo needing cinematic color | Any photo needing optical clarity | Damaged / texture-lost photos | **Backlit / underexposed / harsh-contrast photos** |
| Key transform | Dodge & burn, depth | CCT, saturation, tone curves | Deconvolution, edge acuity | Texture layers, denoise | **EV lift on face, highlight compression on background** |
| What it does NOT do | Recover underexposed subject | Separate subject from blown background | Fix exposure recovery | Recover subject readability | Create color grades, sharpen, add 3D volume |

L'Éclairagiste's exclusive competence:
- **Backlight compression** — separate subject EV from overexposed background
- **Natural shadow lift** — lift dark faces without plastic skin or false color
- **Highlight containment** — bring blown backgrounds into range without gray output
- **Subject readability restoration** — "recover the person from bad light"
- **Scene realism preservation** — no fake HDR, no artificial rim glow

### 7.3 Signature Technique

Physics signature: **EV differential separation** — applying different luminance correction curves to subject foreground vs background, without contaminating either with the other's correction. Face receives +EV lift; blown background receives −EV compression; transition zone managed naturally.

Mathematical values (intensity-scaled):
- subtle: EV_LIFT +0.4 | HIGHLIGHT_COMPRESS 0.15 | SHADOW_LIFT 0.10
- balanced: EV_LIFT +0.8 | HIGHLIGHT_COMPRESS 0.30 | SHADOW_LIFT 0.20
- intense: EV_LIFT +1.2 | HIGHLIGHT_COMPRESS 0.45 | SHADOW_LIFT 0.35

### 7.4 Intensity Ladder

| Intensity | Description | What it does |
|-----------|-------------|-------------|
| subtle | Natural correction only | +0.4EV face lift, minimal background correction. Scene barely touched — natural look preserved. |
| balanced | Professional exposure rescue | +0.8EV face readable, background highlight managed. Realistic restoration. This is the reference output. |
| intense | Strong rescue while still natural | +1.2EV deep shadow recovery, background highlight contained. Face fully readable. No HDR. No fake light. |

### 7.5 Focus-Specific Identity

| Focus | L'Éclairagiste behavior |
|-------|------------------------|
| full_image | Primary mode: expose entire scene — face + background — with luminance separation |
| makeup | Reveal cosmetic detail lost in shadow. Eyelid/lip readable. Iris color UNCHANGED. |
| hairstyle | Recover hair strand definition from backlit silhouette. No false rim glow. Natural color. |
| background | Contain blown sky/window/exterior. Bring background to believable range without gray. Subject unaffected. |

---

## 8. 12 Derivative faithfulGoals Draft (v5)

Format: 1-2 visual phrases, unique perceptual objective, no duplication of Philosophy content.

| Derivative | faithfulGoals.v5 |
|-----------|----------------|
| portrait_classique | "Face luminance at +0.8EV above shadowed baseline. Skin tone and iris hue preserved exactly during EV recovery. Background believable." |
| linkedin | "Professional subject readability: shadow lift +0.6EV, neutral background containment. No exposure-induced color cast. Skin tone authentic." |
| editorial | "Foreground subject rescued from harsh backlight 2 stops. Texture and geometry preserved during recovery. Scene still dramatic — no flattening." |
| dating_app | "Natural face readability from window or outdoor backlight. Skin tone warm and authentic. Eyes original color. No artificial brightness artifact." |
| mariage | "Outdoor backlight softened — bridal and subject details legible. Dress highlights contained. Sky believable. Scene romantic but real." |
| candid | "Available-light subject revealed naturally. Scene ambient preserved. Shadow lift selective — mood of location unchanged." |
| naturel | "Minimal rescue: face at +0.4EV only where genuinely underexposed. Background character preserved. Nothing dramatized." |
| sportif | "Action subject readable from harsh backlight or stadium glare. Contrast compressed without crushing shadows. Color neutrality maintained." |
| beaute_pro | "Beauty-grade face at reference exposure. Skin tone exact — no warmth artifact from EV correction. No fill-light halo. Background managed separately." |
| magazine | "High-contrast scene compressed to publishable luminance range. Skin tones accurate. Highlight containment clean — no burned-out clipping." |
| creative_art | "Lighting signature preserved: backlight rim retained as artistic element where intentional. Shadow lift selective — mood maintained, not destroyed." |
| commercial | "Product-in-scene: subject exposure corrected, brand and garment colors accurate. Background clean without gray cast from over-correction." |

---

## 9. 4 Focuses × 3 Intensities Focus Mandate Draft

**Required format:** "MANDATORY [FOCUS]: [dense visual directive, 1-3 phrases]"
**Blueprint rule:** Must follow Selective Application Doctrine — no unconditional full-image application.

### 9.1 full_image × 3 intensities

**intense:**
"MANDATORY FULL IMAGE: Strong exposure rescue — face +1.2EV lift where underexposed, highlight compression on background where blown. Subject/background EV separation maximum. Natural dynamic range — no HDR tone mapping. Preserve zones already well-exposed."

**balanced:**
"MANDATORY FULL IMAGE: Professional exposure correction — face readable at +0.8EV, background contained where overexposed. Selective luminance separation. Skin hue and iris color preserved exactly."

**subtle:**
"MANDATORY FULL IMAGE: Gentle luminance normalization — face +0.4EV lift only where genuinely dark. Minimal background correction. No color cast introduced. Preserve areas already at natural exposure."

### 9.2 makeup × 3 intensities

**intense:**
"MANDATORY MAKEUP: Reveal cosmetic detail lost in shadow — lift eyelid, lip and cheek illumination where underexposed. Iris color, iris hue, iris saturation UNCHANGED. No contact lens effect. Cosmetic zone only — no face geometry change."

**balanced:**
"MANDATORY MAKEUP: Face visibility for cosmetic read — moderate shadow lift on cosmetic zones where genuinely dark. Iris color and sclera UNCHANGED. Eyelid exposure only — iris exposure LOCKED."

**subtle:**
"MANDATORY MAKEUP: Minimal face luminance recovery — cosmetic zones visible only where truly lost in darkness. Iris color immutable. No global face brightening."

### 9.3 hairstyle × 3 intensities

**intense:**
"MANDATORY HAIRSTYLE: Recover hair strand definition from backlit silhouette — lift strand detail where lost in darkness. Natural lift only — no artificial rim glow, no halo. Hair hue and saturation preserved exactly."

**balanced:**
"MANDATORY HAIRSTYLE: Reveal hair structure lost in harsh backlight. Natural shadow lift on hair mass where underexposed. Color authenticity preserved. No synthetic rim light."

**subtle:**
"MANDATORY HAIRSTYLE: Gentle fill on hair where detail is genuinely lost to shadow. Minimal exposure change. Hair color unchanged. Scene believable."

### 9.4 background × 3 intensities

**intense:**
"MANDATORY BACKGROUND: Contain blown background — reduce overexposure 1.5–2EV on sky, window, exterior where truly blown. Preserve atmospheric believability. No gray output. Subject/background luminance transition natural."

**balanced:**
"MANDATORY BACKGROUND: Balance background luminance — reduce overexposure where distracting to subject readability. Maintain scene realism and depth."

**subtle:**
"MANDATORY BACKGROUND: Minimal background correction — only truly blown areas reduced. Background character and mood preserved. No flattening."

---

## 10. Weakness Affinity Proposal

**Rule:** Max 3 PRIMARY per technician. AffinityLevel values: PRIMARY | SECONDARY | SUPPORT | AWARE.

**L'Éclairagiste PRIMARY criteria (3 max):**
1. **EXPOSURE** — Core specialty: EV recovery of underexposed subjects
2. **LIGHTING_MATCH** — Scene lighting context (backlight, window, harsh shadows)
3. **BACKGROUND_LOGIC** — Subject/background separation and believability

**Classification:** STRATEGIC DECISION REQUIRED — user validates these 3 PRIMARY choices before Phase B.

### Full 16-row Affinity Table (eclairagiste column added)

| Criterion | sculptor | colorist | optician | restorer | **eclairagiste** |
|-----------|----------|----------|----------|----------|-----------------|
| LIGHTING_MATCH | PRIMARY | SECONDARY | SUPPORT | AWARE | **PRIMARY** |
| DEPTH_BOKEH | PRIMARY | AWARE | SECONDARY | AWARE | SECONDARY |
| EXPOSURE | SECONDARY | AWARE | SUPPORT | AWARE | **PRIMARY** |
| VISUAL_POP | PRIMARY | SECONDARY | PRIMARY | AWARE | SECONDARY |
| COLOR_HARMONY | SUPPORT | PRIMARY | SUPPORT | AWARE | SUPPORT |
| MOOD_ALIGNMENT | SECONDARY | PRIMARY | SECONDARY | SECONDARY | SUPPORT |
| SKIN_TONE | SECONDARY | SECONDARY | AWARE | PRIMARY | SECONDARY |
| SHARPNESS | SUPPORT | AWARE | PRIMARY | SECONDARY | AWARE |
| RESOLUTION | AWARE | AWARE | SECONDARY | SECONDARY | AWARE |
| COMPOSITION | AWARE | AWARE | AWARE | AWARE | AWARE |
| DENOISE | SUPPORT | AWARE | SECONDARY | PRIMARY | SUPPORT |
| SKIN_TEXTURE | SECONDARY | AWARE | SUPPORT | PRIMARY | SUPPORT |
| OSTEOLOGICAL | AWARE | AWARE | AWARE | SECONDARY | AWARE |
| FEATURE_FIDELITY | AWARE | SECONDARY | SECONDARY | AWARE | SECONDARY |
| OUTFIT_COHERENCE | AWARE | SECONDARY | AWARE | AWARE | SUPPORT |
| BACKGROUND_LOGIC | SECONDARY | SECONDARY | SUPPORT | AWARE | **PRIMARY** |

---

## 11. Weakness Vocabulary Draft

**Format:** 5–8 words max per phrase. Visual language. No darkroom terminology.

| Criterion | LUMINIST (L'Éclairagiste) phrase |
|-----------|--------------------------------|
| LIGHTING_MATCH | "Compress backlight, recover subject readability naturally" |
| DEPTH_BOKEH | "Separate subject EV from blown background" |
| EXPOSURE | "Lift underexposed face, contain highlights naturally" |
| VISUAL_POP | "Restore face clarity from darkness and shadow" |
| COLOR_HARMONY | "Natural color recovery, no false warmth artifact" |
| MOOD_ALIGNMENT | "Scene realism, no HDR dramatization or halos" |
| SKIN_TONE | "Preserve skin hue during shadow lift" |
| SHARPNESS | "Maintain edge definition through exposure recovery" |
| RESOLUTION | "Recover detail lost in deep underexposure" |
| COMPOSITION | "Subject separation, background believable" |
| DENOISE | "Shadow lift without amplifying luminance noise" |
| SKIN_TEXTURE | "Natural texture, no waxy shadow-lift artifact" |
| OSTEOLOGICAL | "Face geometry locked during luminance recovery" |
| FEATURE_FIDELITY | "Iris, lip, hair hue unchanged through correction" |
| OUTFIT_COHERENCE | "Garment color natural, not gamma-shifted" |
| BACKGROUND_LOGIC | "Background tone believable, not gray or blown" |

---

## 12. negativePrompts / Biometric Guardrail Draft

### 12.1 Mandatory iris terms (Blueprint Section 14.1 — 6 required)

```typescript
'eye color change',      // mandatory
'iris color shift',      // mandatory
'colored contacts',      // mandatory
'contact lenses',        // mandatory
'unnatural eye color',   // mandatory
'iris tinting',          // mandatory
```

### 12.2 L'Éclairagiste-specific additions

```typescript
// HDR prevention (core anti-pattern for this technician)
'HDR effect', 'fake HDR', 'tone mapping HDR', 'dramatic HDR',
'hyper-contrast', 'local tone mapping', 'over-processed exposure',

// Iris/eye during exposure correction (EV recovery = highest iris risk)
'golden eyes', 'amber eyes', 'fantasy iris', 'glowing iris',
'brightened iris', 'artificial iris glow', 'synthetic limbal ring',

// Face overexposure artifacts
'overexposed skin', 'burned face highlights', 'blown skin',

// Skin texture during shadow lift
'waxy skin', 'plastic skin', 'airbrushed skin', 'smooth shadow lift',

// Artificial separation artifacts
'artificial rim light', 'halo effect', 'fake backlight rim',
'synthetic rim glow', 'fake light ring',

// Background quality
'gray sky', 'crushed background', 'black background output',

// Color cast from EV correction
'warm color cast', 'orange tint from exposure', 'golden tint', 'blue shadows',

// Skin tone
'recolored skin', 'fake tan from recovery', 'skin color shift',
```

### 12.3 Combined negativePrompts array

```typescript
negativePrompts: [
  ...DIGITAL_DARKROOM_NEGATIVES,
  // Blueprint-mandatory iris (6)
  'eye color change', 'iris color shift', 'colored contacts',
  'contact lenses', 'unnatural eye color', 'iris tinting',
  // Luminist HDR prevention
  'HDR effect', 'fake HDR', 'tone mapping HDR', 'dramatic HDR', 'hyper-contrast',
  // Luminist iris extension
  'golden eyes', 'glowing iris', 'brightened iris', 'artificial iris glow',
  'synthetic limbal ring',
  // Luminist artifact prevention
  'overexposed skin', 'waxy skin', 'artificial rim light', 'halo effect',
  'fake backlight rim', 'gray sky output', 'warm color cast', 'golden tint',
  // Conditional (isHumanCategory)
  ...(isHumanCategory ? ['recolored skin', 'fake tan from recovery', 'skin color shift'] : []),
]
```

---

## 13. Magic Eraser Compatibility

**Classification:** NOT ROOT CAUSE / NOT REQUIRED — compatibility is automatic via global guards.

**Verification against Blueprint Section 12 (5 invariants):**

| Invariant | Requirement | L'Éclairagiste status |
|-----------|-------------|----------------------|
| ME-1 | Fusion Bridge outer guard: `if (renderMode === 'faithful' && signatureBlend)` | Inherited — no new guard needed |
| ME-2 | eraserZoneQualifier stays in Fusion Bridge BEFORE TECHNICIAN FUSION | Inherited — append is global |
| ME-3 | `!hasVariantEraserActive` in Biometric Fortress | Inherited — bypass is global |
| ME-4 | FAITHFUL ERASER ANTI-PERSON GUARD after creative guard | Inherited — global block |
| ME-5 | `hasVariantEraserActive` defined before Biometric Fortress | Inherited — no change |

**Focus Mandate wording rules (per Blueprint Section 12):**

All 12 Focus Mandate entries drafted in Section 9 comply:
- ✅ Conditional targeting ("where underexposed", "where genuinely dark", "where truly lost")
- ✅ No mention of eraser zone, fill zone, removal area
- ✅ No "apply to the whole image without exception"
- ✅ Spatial qualification on all mandates

**Fusion Bridge wording rule:**
- ✅ No mention of eraser/fill zone in fusionByTech[LUMINIST]
- ✅ Uses `eraserZoneQualifier` via global append (not technician-specific)

---

## 14. Master Canvas Compatibility

**Classification:** NOT ROOT CAUSE / NOT REQUIRED — compatibility is automatic via global guards.

**Verification against Blueprint Section 13 (2 invariants):**

| Invariant | Requirement | L'Éclairagiste status |
|-----------|-------------|----------------------|
| MC-1 | Fusion Bridge outer guard: exactly `if (renderMode === 'faithful' && signatureBlend)` — NO requiresMasterCanvas guard | LUMINIST uses same outer if — inherited automatically |
| MC-2 | `deblurNeedsHigherStrength = isBlurry && !requiresMasterCanvas` | Global — not technician-specific, inherited |

**L'Éclairagiste on Master Canvas images:**
- MC activates when aspect ratio change needed (before variant generation)
- L'Éclairagiste receives composite image (post-MC) — EV recovery applies naturally on outpainted composite
- No double-correction risk — MASTER_CANVAS_MAX_STRENGTH cap applies globally
- `requiresMasterCanvas = true` does NOT suppress L'Éclairagiste's Fusion Bridge (MC-1 invariant)

---

## 15. Risks and Anti-Patterns

### 15.1 Core Risk — HDR look

**Risk:** EV lift + highlight compression = HDR tone mapping if not constrained.
**Mitigation:** negativePrompts (`HDR effect`, `fake HDR`, `tone mapping HDR`), philosophy wording ("No HDR dramatization"), Focus Mandates have "no HDR tone mapping" rider.
**Classification:** VERIFIED RISK — must be addressed in vocabulary and negative prompts

### 15.2 Waxy Skin Risk

**Risk:** Shadow lifting on faces can introduce smooth, plastic-looking skin if the correction flattens micro-texture.
**Mitigation:** negativePrompts (`waxy skin`, `smooth shadow lift`), WEAKNESS_VOCABULARY SKIN_TEXTURE: "Natural texture, no waxy shadow-lift artifact", `depthMaskingEclairagiste` with FOREGROUND SUBJECT protection.
**Classification:** VERIFIED RISK — addressed in draft

### 15.3 Iris EV Brightening Risk

**Risk:** Exposure recovery can brighten the iris uniformly, producing "glowing eyes" or "brightened iris" effect — a different failure mode than color grading iris mutation.
**Mitigation:** `IRIS_EXPOSURE_LOCK` in technicalDirectives, negativePrompts (`brightened iris`, `artificial iris glow`, `glowing iris`), `IRIS_PROTECTION [1]` (universal).
**Classification:** VERIFIED RISK — this is L'Éclairagiste's unique iris risk vs Colorist

### 15.4 Warm Color Cast from EV Correction

**Risk:** Shadow lifting can introduce warm cast (orange/yellow tinge) on skin and background if not neutralized.
**Mitigation:** negativePrompts (`warm color cast`, `orange tint from exposure`, `golden tint`), faithfulGoals explicitly state "no false warmth artifact" and "no exposure-induced color cast".
**Classification:** VERIFIED RISK

### 15.5 Background Gray Risk

**Risk:** Highlight compression on blown backgrounds can produce gray, desaturated, flat backgrounds.
**Mitigation:** negativePrompts (`gray sky output`), Focus Mandates background: "No gray output. Background believable."
**Classification:** VERIFIED RISK

### 15.6 Colorist 2.0 Risk

**Risk:** L'Éclairagiste must NOT become a color-grading technician. Distinction: it recovers luminance without color grading.
**Mitigation:** No tinting, no CCT manipulation of subject, no split toning. Philosophy language: "Subject-light recovery." not "cinematic correction."
**Classification:** VERIFIED RISK — must be enforced in vocabulary and Focus Mandates

### 15.7 Duplicate-Sculptor Risk

**Risk:** Shadow lifting and highlight control overlap with Sculptor's dodge & burn territory.
**Mitigation:** L'Éclairagiste focuses on scene-level EV separation (subject vs background). Sculptor focuses on face-level 3D dimensionality. Different physics: EV differential vs dodge & burn. Philosophy must make this explicit.
**Classification:** VERIFIED RISK — addressed in identity design (Section 7.2)

### 15.8 Silent Fallback Risk (most critical implementation risk)

**Risk:** If Math.min(3, variantIndex) at signatureBlend.ts:1648 is not changed, effectiveBlendIndex=4 is silently clamped to 3 (Restorer). No error thrown. User selects Éclairagiste, gets Restorer behavior.
**Mitigation:** This is the first change in Phase B implementation plan. Grep verification mandatory post-implementation.
**Classification:** VERIFIED RISK — critical path

---

## 16. 30-to-3 Architecture Selection

**30 candidate architectures evaluated:**

1. True 5th selectable technician in Slot Picker (4-output, user replaces slot)
2. True 5th parallel variant (5 outputs always)
3. Auto-recommend when `lighting_conditions === 'backlit'` (existing field, no analyze-image change)
4. Auto-swap Colorist for Éclairagiste when backlit
5. Auto-swap Sculptor for Éclairagiste when backlit
6. Hidden fallback, invisible to user
7. Focus mode only (not a technician)
8. Derivative modifier on Sculptor
9. Derivative modifier on Colorist
10. Derivative modifier on Optician
11. Sub-mode of Restorer (low-risk but loses identity)
12. Backend-only first, UI later
13. Recommendation badge only, no backend
14. Creative mode only (defeats the purpose)
15. Faithful "bonus" extra variant (5th output in corner)
16. 5 default outputs always
17. Optional 5th slot toggle (new "+" button in Slot Picker)
18. Smart auto-swap based on quantum.exposure score < 5.0
19. Smart auto-swap based on theme.lighting_match < 5.0
20. Completely separate endpoint
21. Library function called internally
22. Separate "Rescue" tab in UI
23. Refinement-only mode (only after initial 4)
24. Premium-tier technician (separate credits)
25. A/B test between Colorist and Éclairagiste for backlit
26. Conditional swap based on combined score (exposure + lighting_match)
27. Two-phase: Analysis recommends, user confirms in new UI screen
28. Gradual rollout (25% users)
29. Slot Picker option + recommendation badge (Plan C below)
30. No-code: tune Sculptor's existing backlight handling instead

---

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) — Slot Picker Option, 4-output inchangé |
|   Impact: 9/10 | Risque: 5/10 | UX: 9/10                   |
|   Blueprint: 10/10 | Launch: 10/10                          |
|                                                             |
|   L'Éclairagiste est ajouté au dropdown du Slot Picker.     |
|   L'utilisateur peut remplacer N'IMPORTE QUEL des 4 slots   |
|   par L'Éclairagiste. Système 4 outputs inchangé.           |
|                                                             |
|   Changements: signatureBlend.ts, faithfulEngine.ts,        |
|   enhance-image.ts, src/lib/technicianSlots.ts.             |
|   Pas de requestedVariants, pas de loop change, pas de      |
|   "5 variants" UX.                                          |
|                                                             |
|   Pourquoi recommandé: Minimal changement frontend, aucun   |
|   changement au comptage de variants, Blueprint-compliant   |
|   100%. Extension naturelle du pattern existant.            |
|                                                             |
|   Risques: Math.min(3,...) silently clamps si oublié.       |
|   techKeyMap type TypeScript doit accepter 'v5'.            |
+-------------------------------------------------------------+
| PLAN B — Slot Picker + Badge recommandation "Contre-Jour"   |
|   Impact: 10/10 | Risque: 5.5/10 | UX: 10/10               |
|   Blueprint: 10/10 | Launch: 9/10                           |
|                                                             |
|   Identique à Plan A + badge "★ Recommandé" visible quand   |
|   analyze-image retourne lighting_conditions === 'backlit'. |
|   Pas de changement à analyze-image — champ déjà existant.  |
|                                                             |
|   Changements: identiques Plan A +                          |
|   src/components/EnhancementFlow.tsx (badge UI, conditionnel|
|   sur analysisData.lighting_conditions === 'backlit').      |
|                                                             |
|   Pourquoi Plan B > Plan A: Meilleure découvrabilité.       |
|   L'utilisateur ne sait pas que leur photo est à contre-jour|
|   avant que le système le détecte. Le badge guide.          |
|                                                             |
|   Risque additionnel: petite logique frontend               |
|   (conditionnelle sur analysisData.lighting_conditions).    |
+-------------------------------------------------------------+
| PLAN C — Vrai 5ème variant parallèle (5 outputs)            |
|   Impact: 10/10 | Risque: 8/10 | UX: 7/10                  |
|   Blueprint: 10/10 | Launch: 6/10                           |
|                                                             |
|   L'Éclairagiste génère un 5ème variant en plus des 4.      |
|   requestedVariants max → 5, loop i < 5, slice(0, 5),       |
|   "5 variants" dans tous les textes i18n (6 langues).       |
|                                                             |
|   Changements: tous ceux de Plan A +                        |
|   requestedVariants cap, variant loop, i18n "4" → "5" ×6,  |
|   buildDefaultSlots(5), DEFAULT_SLOT_TECHNICIANS 5 entries. |
|                                                             |
|   Pourquoi Plan C n'est pas recommandé:                     |
|   5 outputs = surface UX significativement plus grande.     |
|   Regression risk élevé sur loop, SSE, progress, credits.  |
|   i18n × 6 langues = chaque "4" doit devenir "5" ou dynamic.|
|   Pas de gain fonctionnel par rapport à Plan A pour         |
|   l'utilisateur moyen (qui veut 1-2 variantes).             |
+-------------------------------------------------------------+
```

**Final recommendation: Plan A for launch, Plan B as optional Phase B+ enhancement.**

---

## 17. Recommended Phase B Implementation Plan

**Order is mandatory** — each step unblocks the next. TypeScript compile required after each file.

### Step 1 — signatureBlend.ts — Core Extension (FILE 1/4)

```
1.1  TechnicianType union: add | 'eclairagiste'
1.2  SIGNATURE_BLEND_TITLES: add entry 4 { title: "L'Éclairagiste", subtitle: 'Contre-Jour' }
1.3  VARIANT_TECHNICIAN_MAP: add 4: 'eclairagiste'
1.4  Math.min(3, variantIndex) → Math.min(4, variantIndex)  [CRITICAL]
1.5  faithfulGoals type: add v5?: string
1.6  getDerivativeZonePriority(): add v5 entry to all 12 derivative faithfulGoals blocks
1.7  TECHNICIAN_WEAKNESS_AFFINITY: add eclairagiste column to all 16 rows
1.8  WEAKNESS_VOCABULARY: add eclairagiste object with 16 phrases
1.9  EXCELLENCE_DIRECTIVES: add eclairagiste entry
1.10 Create buildEclairagisteBlend() function (mirrors buildRestorerBlend signature)
1.11 switch case 4: buildEclairagisteBlend() call  [CRITICAL]
→ tsc --noEmit: 0 errors required before Step 2
```

### Step 2 — faithfulEngine.ts — techKey Extension (FILE 2/4)

```
2.1  ['v1','v2','v3','v4'] array → ['v1','v2','v3','v4','v5']  [CRITICAL]
→ tsc --noEmit: 0 errors required before Step 3
```

### Step 3 — enhance-image/index.ts — Integration (FILE 3/4)

```
3.1  TECHNICIAN_TO_BLEND_MAP: add eclairagiste: 4  [CRITICAL]
3.2  techKeyMap: type add | 'v5', value add LUMINIST: 'v5'  [CRITICAL]
3.3  fusionByTech: add LUMINIST entry
3.4  makeupByIntensity: add LUMINIST in intense/balanced/subtle
3.5  hairByIntensity: add LUMINIST in intense/balanced/subtle
3.6  backgroundByIntensity (EXISTING block): add LUMINIST × 3
3.7  fullImageByIntensity (EXISTING block): add LUMINIST × 3
3.8  technical_focus ternary: add explicit effectiveBlendIndex === 4 case
→ tsc --noEmit: 0 errors required before Step 4
```

### Step 4 — technicianSlots.ts — Frontend (FILE 4/4)

```
4.1  TechnicianSlug type: add | 'eclairagiste'
4.2  TECHNICIAN_TO_INDEX map: add eclairagiste: 4
4.3  TECHNICIAN_LABELS: add eclairagiste entries × 6 languages (fr/en/de/es/it/pt)
→ tsc --noEmit (frontend): 0 errors required
```

### Step 5 — Blueprint Section 14 Compliance Check

```
5.1  Verify negativePrompts includes 6 mandatory iris terms
5.2  Verify DEPTH_MASKING injected for isHumanCategory && renderMode === 'faithful'
5.3  Verify philosophy starts exactly with "LUMINIST: " (colon + space)
5.4  Verify techKeyMap key matches philosophy.split(':')[0] exactly
5.5  Verify Slot Picker validation: slotIndex <= 3 unchanged (position, not blend index)
5.6  Grep for all 16 WEAKNESS_AFFINITY rows — eclairagiste present in all
5.7  Grep for all 12 derivative faithfulGoals — v5 present in all
5.8  Grep for focusMandate fallback — LUMINIST present in all 4 focus types × 3 intensities
```

---

## 18. Exact Allowed Files for Phase B

```
1. supabase/functions/_shared/signatureBlend.ts
2. supabase/functions/_shared/faithfulEngine.ts
3. supabase/functions/enhance-image/index.ts
4. src/lib/technicianSlots.ts
```

**If Plan B (recommendation badge) is also approved:**
```
5. src/components/EnhancementFlow.tsx  (badge conditional only)
```

---

## 19. Exact Forbidden Files for Phase B

```
FORBIDDEN — do not touch:
- supabase/functions/analyze-image/index.ts
- supabase/functions/_shared/aiClient.ts
- supabase/functions/_shared/goldenMasterPrompt.ts
- supabase/functions/_shared/universalMatrix.ts
- supabase/functions/_shared/contextualDerivatives.ts
- supabase/functions/_shared/faithfulFocusRules.ts
- supabase/functions/_shared/types/gemini.ts
- supabase/functions/_shared/scoringConstants.ts
- supabase/functions/_shared/signatureBlend.ts lines outside technician extension zones
- src/components/VariantCarousel.tsx
- src/components/EnhancementFlow.tsx (Plan A — allowed for Plan B badge only)
- src/lib/translations/*.ts ("4 variants" text — stays unchanged in Plan A)
- src/types/enhancement.ts
- src/lib/enhancementScoring.ts
- Any test file except adding new LUMINIST coverage
- Any CI/CD, schema migration, or Supabase config file
- package.json, package-lock.json
```

---

## 20. Verification Plan

### 20.1 TypeScript Baseline

```bash
# After Step 1:
node_modules/.bin/tsc --noEmit  # 0 errors required
# After each subsequent step:
node_modules/.bin/tsc --noEmit  # 0 errors required
```

### 20.2 Grep Verification Checklist

```bash
# TECHID presence — all 4 required integration points
rtk grep "LUMINIST" supabase/functions/enhance-image/index.ts
# Must appear in: techKeyMap, fusionByTech, makeupByIntensity×3, hairByIntensity×3,
# backgroundByIntensity×3, fullImageByIntensity×3 — minimum 12 hits

# Slug presence — all backend maps
rtk grep "eclairagiste" supabase/functions/_shared/signatureBlend.ts
# Must appear in: TechnicianType, VARIANT_TECHNICIAN_MAP, TECHNICIAN_WEAKNESS_AFFINITY×16,
# WEAKNESS_VOCABULARY, EXCELLENCE_DIRECTIVES — minimum 20 hits

# Critical clamp fix
rtk grep "Math.min(4, variantIndex)" supabase/functions/_shared/signatureBlend.ts
# Must return 1 result — confirms clamp extended

# v5 in faithfulEngine techKey array
rtk grep "'v5'" supabase/functions/_shared/faithfulEngine.ts
# Must return ≥1 result

# v5 in all 12 derivative faithfulGoals
rtk grep "v5:" supabase/functions/_shared/signatureBlend.ts
# Must return 12 results (one per derivative)

# Blueprint Selective Application wording
rtk grep "Selectively applied" supabase/functions/_shared/signatureBlend.ts
# Must return ≥5 results (4 existing + 1 new LUMINIST)

# Iris protection
rtk grep "iris" supabase/functions/_shared/signatureBlend.ts
# Must include LUMINIST negativePrompts entries

# Frontend slug
rtk grep "eclairagiste" src/lib/technicianSlots.ts
# Must appear in: TechnicianSlug, TECHNICIAN_TO_INDEX, TECHNICIAN_LABELS×6
```

### 20.3 Runtime Validation Tests (post-deploy)

Per Blueprint Section 14.7:

1. **Slot Picker routing test:** Assign LUMINIST to slot 0 → verify log shows `effectiveBlendIndex=4` for V1
2. **Iris preservation test:** Portrait with distinctive colored eyes → run L'Éclairagiste → iris color unchanged
3. **technical_focus truth test:** Faithful mode + LUMINIST slot → `technical_focus` in SSE must NOT be Gemini recipe[i].technical_focus → must be `['exposure_recovery', 'shadow_lift', 'highlight_containment']` (or equivalent)
4. **Backlit portrait test:** Upload true backlit photo → LUMINIST variant → face readable, background believable, no HDR, no iris mutation
5. **Slot doublon test:** V1=LUMINIST, V2=LUMINIST, V3=SCULPTOR → both V1 and V2 show LUMINIST mandate in logs
6. **Focus Mandate test (makeup):** Makeup focus + LUMINIST → `MANDATORY MAKEUP:` in Fusion Bridge block, iris protection wording present
7. **Focus Mandate test (background):** Background focus + LUMINIST → `MANDATORY BACKGROUND:` with highlight containment wording

### 20.4 Deno Backend Tests

```bash
# After Phase B — must run via CI (deno not available locally)
deno test supabase/functions/_shared/ --allow-env --allow-read --allow-net
# Expected: all existing tests pass, new LUMINIST coverage added
```

---

## 21. Final STATE 4 Verdict

### Summary of Phase A Findings

**Architecture extensibility:** CONFIRMED — The system is designed for N-technician extension via the Slot Picker pattern. Adding a 5th technician follows the established extension template without deconstructing existing technicians.

**Required changes:** 25 changes across 4 files. All follow existing patterns with direct analogs in the 4 existing technicians.

**Critical path:** `Math.min(3, variantIndex)` clamp (signatureBlend.ts:1648) + `['v1','v2','v3','v4']` array (faithfulEngine.ts:1269) + `TECHNICIAN_TO_BLEND_MAP` (enhance-image:381). These 3 form the critical path — all must be extended for the technician to function.

**Non-required changes:** analyze-image, scoring pipeline, SSE format, circuit breakers, credit system, requestedVariants, variant loop count, i18n "4 variants" text, VariantCarousel, EnhancementFlow default slot count.

**L'Éclairagiste design:** Unique visual territory confirmed — no overlap with existing 4 technicians. Subject/background EV separation is exclusive to this technician. HDR, waxy skin, iris brightening risks addressed in negativePrompts and vocabulary.

**Blueprint compliance:** Full compliance achieved per checklist sections 3-14. 3 sources active. 4 components designed. Selective Application Doctrine applied. Section 14 biometric guardrails drafted. Magic Eraser and Master Canvas auto-compatible.

**Recommended architecture:** Plan A (Slot Picker option, 4-output maintained). Plan B (recommendation badge using existing `lighting_conditions === 'backlit'` field) deferred to user decision.

**TECHID recommendation:** `LUMINIST` — consistent with SCULPTOR/COLORIST/OPTICIAN/RESTORER English convention. Evocative, ANSI-safe, unique.

### One open strategic decision

**STRATEGIC DECISION REQUIRED:** Which 3 PRIMARY criteria for LUMINIST in TECHNICIAN_WEAKNESS_AFFINITY?

This audit proposes: EXPOSURE + LIGHTING_MATCH + BACKGROUND_LOGIC.

Alternative: EXPOSURE + LIGHTING_MATCH + VISUAL_POP (if subject readability > background believability as primary).

User validation of the 3 PRIMARY choices is required before Phase B begins (Blueprint rule: max 3 PRIMARY per technician — choice impacts quantum directive targeting).

---

```
STATE 4 — READY FOR USER VALIDATION:
L'ÉCLAIRAGISTE / LUMINIST PHASE B PLAN APPROVED FOR REVIEW

Pending user decisions:
  D1. Confirm TECHID: LUMINIST (or choose ECLAIRAGISTE / RELIGHTER)
  D2. Confirm 3 PRIMARY criteria: EXPOSURE + LIGHTING_MATCH + BACKGROUND_LOGIC (or alternative)
  D3. Confirm architecture: Plan A only (Slot Picker option) or Plan A + Plan B (badge)
  D4. Approve Phase B implementation plan (Steps 1-5 above)

No code changes until D1-D4 validated.
```
