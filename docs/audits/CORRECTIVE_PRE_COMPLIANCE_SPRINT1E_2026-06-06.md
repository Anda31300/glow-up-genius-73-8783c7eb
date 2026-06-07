# CORRECTIVE PRE-COMPLIANCE — Sprint 1E Realignment
## Date: 2026-06-06 | Status: AWAITING USER VALIDATION — NO CODE YET

---

## 1. AUDIT-SOURCE VERIFICATION

### Currently modified files (unstaged, relative to HEAD)
| File | State | Active import? |
|------|-------|---------------|
| `src/components/landing/BackgroundEffect.tsx` | NEW (untracked) | ✅ Imported in HeroSection.tsx |
| `src/components/landing/TrustStrip.tsx` | NEW (untracked) | ✅ Imported in Index.tsx |
| `src/components/landing/UseCasesSection.tsx` | NEW (untracked) | ✅ Imported in Index.tsx |
| `src/components/HeroSection.tsx` | MODIFIED | ✅ Root of homepage |
| `src/pages/Index.tsx` | MODIFIED | ✅ Homepage root |
| `src/components/TrustFaqSection.tsx` | MODIFIED | ✅ Imported in Index.tsx |
| `src/lib/translations/en|fr|de|es|it|pt.ts` | MODIFIED | ✅ All active |

### BackgroundEffect scope
- Renders inside `<HeroSection>` as `absolute inset-0 z-0 hidden lg:block overflow-hidden`
- Bounded by the `<section className="relative ...">` in HeroSection.tsx ✅
- **NOT** on /auth, /plans, /upload, /history, /profile, /billing ✅
- **NOT** visible on mobile (`hidden lg:block`) ✅

### PricingTeaser status
- NOT implemented. Not present in any component. Sprint 1E scope only.

### Particles status
- No canvas/WebGL/Three.js particles library. BackgroundEffect uses pure DOM + rAF. ✅

---

## 2. LEGAL / COPY AUDIT

### Claim-by-claim table

| # | Claim | File | Where shown | Risk | Supported? | Recommended wording |
|---|-------|------|-------------|------|-----------|---------------------|
| C1 | "We comply with GDPR. Your data stays yours. No ads, no resale, no BS." | `en.ts:1859` (trust.tagline) | Below CTA (TrustBadge) on all pages | **HIGH** | Partial — "Your data stays yours" is overclaim when Supabase/Gemini/Replicate/Stripe process data. "No ads" unverified (no ad SDK). "no BS" informal. | "GDPR compliant · No data resale · No advertising" |
| C2 | "No training data" | `TrustStrip.tsx` fallback | Trust strip (desktop) | **MEDIUM** | Qualified — true by default; moderation queue is opt-in exception (added to FAQ a5 ✅). Badge doesn't mention the exception. | Keep as badge label. Exception is in FAQ a5 (acceptable). |
| C3 | "Private by design" | `TrustStrip.tsx` fallback | Trust strip (desktop) | **LOW** | Marketing language, no measurable claim. Acceptable. | Keep. |
| C4 | "GDPR compliant" | `TrustStrip.tsx` + FAQ | Trust strip + FAQ a9 | **LOW** | Verifiable: Supabase EU region, TLS 1.3, DPA chain. ✅ | Keep. |
| C5 | "TLS 1.3 encrypted" | `TrustStrip.tsx` fallback | Trust strip (desktop) | **LOW** | Supabase enforces TLS 1.3. ✅ | Keep. |
| C6 | "Under 60 seconds" | `TrustStrip.tsx` + FAQ | Trust strip + FAQ a8 | **LOW** | Typical generation time is 30-50s per variant. Edge cases can exceed 60s. | Acceptable as typical claim; add "typically" qualifier in FAQ if needed. |
| C7 | "10 free credits" | `en.ts` FAQ a3 | FAQ q3 | **LOW** | DB migration confirms DEFAULT = 10 ✅. Monetization v2 doc (12) is deferred. | Keep "10 free credits". |
| C8 | "Originals up to 90 days" | All 6 locale FAQ a1 | FAQ q1 | **LOW** | Based on retention policy intent. Must match actual Supabase storage policy. Flag if no storage policy doc exists. | ✅ Done in Sprint 1D. Verified acceptable. |
| C9 | FAQ a5 — moderation queue exception | All 6 locales | FAQ q5 | **LOW** | Exception framing is accurate ✅. | ✅ Done in Sprint 1D. |
| C10 | "No data resale" | `TrustFaqSection.tsx` badge | Trust badges column | **LOW** | True — no data broker partnerships. ✅ | ✅ Already updated. |

### Priority action (C1 only — C2–C10 OK)
- **trust.tagline**: replace in all 6 locales
  - Current: `'We comply with GDPR. Your data stays yours. No ads, no resale, no BS.'`
  - Proposed: `'GDPR compliant · No data resale · No advertising'`
  - Files: `en|fr|de|es|it|pt.ts` — key `trust.tagline`
  - TrustBadge.tsx component unchanged.

---

## 3. RUNTIME VISUAL FINDINGS (from screenshots)

### A. Score bubbles overlap text content (CRITICAL — all desktop viewports)
**Evidence**: 1366x768, 1440x900, Capture1440x900 — before score bubbles (5.3/10, 5.7/10, 5.1/10) are visually overlapping the hero title, subtitle, and benefit bullets.

**Root cause**: `bx: 0.06–0.23` (6–23% of full container width) positions the bubbles squarely in the left-column text zone. In a 2-column grid (`lg:grid-cols-2`), the left text column occupies 0–50% width. Bubbles at 6–23% = center of the title/subtitle block. Even though `z-0` keeps them behind text, the visual presence of floating scores next to/between text words creates illegibility.

### B. "Before"/"After" ambient text overlaps content (MEDIUM)
**Evidence**: 1440x900, 1920x1080 — "Before" ghost text at `left: 7%, top: 40%` lands exactly at the benefit bullets / subtitle level on most viewports. Creates visual noise.

### C. Background aesthetic mismatch (CRITICAL — vs design reference)
**Evidence**: 22_04_35.png shows FLOWING WAVE LINES in cream/coral/blue-grey. Current implementation shows RADIAL GRADIENT BLOBS. Completely different aesthetic character. Reference is elegant/luxury. Current is generic SaaS soft-bg.

### D. Bubble visual design mismatch (HIGH — vs design references)
**Evidence**: 22_12_49.png (before: round dark glass, specular highlight), 22_12_35.png (after: round coral glass), 22_12_42.png (transition: rounded-rect green glass). Current implementation uses simple monospace pill badges with flat background — no glassmorphism, no depth, no specular.

### E. Bubble logic is static, not dynamic (HIGH)
**Evidence**: code review. BEFORE_CONFIGS hardcodes 4 bubbles always shown. AFTER_CONFIGS hardcodes 3 after positions. Delta values are pre-set strings, not computed from actual before+gain math. Score coherence (lowest before → highest gain) is not implemented.

### F. Wand cursor scope too broad (MEDIUM)
**Evidence**: code review line 213 — `cx > 0.5` triggers wand on right half of VIEWPORT, not right half of COMPARISON IMAGE. The wand should only appear when hovering the right/After side of the HeroComparison image card, never on the background or text.

### G. Cursor glow blob still present (MEDIUM)
**Evidence**: code review lines 262–272 — 380px ellipse follows cursor. Instructions say "no blob following the cursor". The current pearly white glow is subtle but still a blob. Target: background itself reacts; no discrete element following cursor.

### H. Mobile/tablet — trust.tagline unsafe claim (LOW)
**Evidence**: 375x812 — "We comply with GDPR. Your data stays yours. No ads, no resale, no BS." visible below CTA.

### I. 1920x1080 — hero feels sparse / under-scaled (LOW)
**Evidence**: At 1920 wide, the `max-w-[1400px]` hero container leaves 260px margin each side. Inside, the left column text appears proportionally small (font clamp bottoms out before 1920-level visual weight).

### J. 768px tablet — mobile layout (KNOWN / ACCEPTABLE)
**Evidence**: 768x1024 shows MobileNav. `lg:` breakpoint is 1024px — tablet at 768px gets mobile layout. This is intentional architecture. No fix in scope unless tablet breakpoint is explicitly added.

### K. HeroComparison: mode buttons above image (MEDIUM)
**Evidence**: 1024x768, 1366x768 — category pills + mode toggle appear ABOVE the comparison image card. On desktop, the image is the primary visual; buttons above it create a hierarchy where controls precede the product. Instruction says "Evaluate: image above buttons if it improves clarity."

### L. HeroComparison card size inconsistency (MEDIUM)
**Evidence**: 1024x768 — card height is `clamp(300px, 40vh, 460px)`. At 768px viewport height = 307px (near minimum). The card appears notably smaller than the left column height. At 1920x1080 the card is larger but the left content doesn't scale proportionally.

---

## 4. ROOT-CAUSE ANALYSIS (grouped)

### RCA-1 — Bubble positions invade text content zone
**Cause**: Bubble `bx` coordinates use `%` of full container width. At desktop 2-column layout, left column = 0–50%. Bubbles at 6–23% = inside the text column.
**Scope**: BackgroundEffect.tsx
**Fix family**: Reposition bubbles to use the LEFT MARGIN/PADDING outside the text content box, OR use fractional positions relative to left-column width (e.g. max bx = 0.12 at narrow viewports, or anchor to absolute px from left).

### RCA-2 — Background = blobs, target = flowing waves
**Cause**: Current implementation uses 3 radial-gradient divs (warm/cool/veil). Reference is a SVG/CSS wave pattern with flowing lines.
**Scope**: BackgroundEffect.tsx gradient section
**Fix family**: Replace radial blobs with an SVG wave layer (2–3 bezier curves in cream/coral) + a very subtle base tint. Keep the animated cursor reaction as a soft highlight shift, not a discrete glow blob.

### RCA-3 — Bubble visual design = pills, target = glassmorphism
**Cause**: BUBBLE_STYLE uses `padding: '2px 7px', borderRadius: '20px'` = small pill badge. Reference uses round circles (40–48px diameter) and rounded rectangles with CSS `backdrop-filter: blur` + `box-shadow` specular.
**Scope**: BackgroundEffect.tsx BUBBLE_STYLE + element JSX
**Fix family**: Replace pill style with glassmorphism CSS: `backdrop-filter: blur(8px)`, semi-transparent background, `box-shadow` for depth/specular. Use `border-radius: 50%` for score bubbles, `border-radius: 16px` for transition bubbles. Size: 44–52px diameter for score, ~64×32px for transition.

### RCA-4 — Bubble logic = static config, target = dynamic/coherent
**Cause**: BEFORE_CONFIGS / AFTER_CONFIGS are static arrays. No random count, no score math.
**Scope**: BackgroundEffect.tsx config section + state logic
**Fix family**: On mount, randomly select N = 1–4 from BEFORE_CONFIGS. Compute AFTER scores as before[i] + gain[i]. Assign gains such that the lowest before score gets the highest gain (all after scores converge ±0.5). Transition bubble count = N active before bubbles.

### RCA-5 — Wand cursor fires on viewport half, not image half
**Cause**: `cx = e.clientX / window.innerWidth` — viewport-relative. Should be image-relative.
**Scope**: BackgroundEffect.tsx onMove handler line 213
**Fix family**: Compute `imageRect = heroComparisonElement.getBoundingClientRect()`. Trigger wand only when `e.clientX > imageRect.left + imageRect.width * 0.5`.

### RCA-6 — Cursor glow = discrete blob
**Cause**: 380px div with `radial-gradient` follows cursor via `transform`.
**Scope**: BackgroundEffect.tsx glowRef + JSX
**Fix family**: Remove glow div entirely. Cursor reaction = shift the overall gradient brightness/saturation slightly using CSS custom property on the container. Barely perceptible, no tracked object.

### RCA-7 — trust.tagline = unsafe language
**Cause**: en.ts `trust.tagline` contains "Your data stays yours" (overclaim), "no BS" (informal).
**Scope**: 6 locale files, trust.tagline key
**Fix family**: Replace with tighter copy (C1 above).

### RCA-8 — HeroComparison: buttons above image degrades desktop hierarchy
**Cause**: HeroComparison.tsx renders category pills then mode buttons then image card, top-to-bottom. On desktop, a product image should be the anchor, with controls secondary.
**Scope**: HeroComparison.tsx JSX ordering
**Fix family**: Reorder: image card first, controls below (with slight visual de-emphasis — smaller, more muted).

---

## 5. INTERACTIVE BACKGROUND CORRECTION DESIGN

### Final behavior spec

**Visual layer (static, no cursor):**
- Base: Very subtle warm-cream background (existing `bg-background` is fine, no change)
- Overlay: 2 flowing SVG wave paths (bezier curves) in:
  - Cream/off-white: `rgba(255,249,245,0.55)` — broad sweep from bottom-left to top-right
  - Soft coral: `hsl(340 78% 72% / 0.09)` — narrow sweep upper-right
- Wave opacity: max 0.15, nearly invisible but perceptible. NOT animated — static background texture.
- NO radial gradient blobs.

**Cursor reaction (desktop only, pointer:fine):**
- On mousemove: shift a CSS custom property `--gug-cx` (0–1) on the hero section.
- A ::before pseudo on the hero section (or a single static div) uses `--gug-cx` to rotate a very subtle hue/lightness shift. Effect: ~5% brightness change over the right zone, nothing visible following cursor.
- NO discrete element translating with cursor.
- Implementation: `heroEl.style.setProperty('--gug-cx', String(cx))` + CSS `background-position` shift or opacity modulation.

**Wand cursor (desktop, pointer:fine):**
- Only activate when: inside HeroSection Y bounds AND cursor is on right half of HeroComparison card (`clientX > imageRect.left + imageRect.width * 0.5`)
- Requires passing a ref or querying the image card element.
- Never on mobile, tablet, touch, or reduced-motion.

**Reduced-motion fallback:**
- CSS float animation disabled (`animationName: 'none'`)
- Physics loop not started
- Static bubbles only (initial positions, no movement)
- No cursor glow element

**Mobile fallback:**
- `hidden lg:block` on root div — entire BackgroundEffect absent on mobile ✅

**Performance strategy:**
- SVG waves: static (no rAF cost, just paint)
- Physics rAF: paused after 2000ms idle (already implemented ✅)
- Cursor gradient shift: CSS custom property — compositor-friendly, no layout
- ResizeObserver: single observer, throttled by rAF (already implemented ✅)

---

## 6. BUBBLE CORRECTION DESIGN

### Before bubbles (left side)
**Design:**
- Shape: round circle, `width: 44px, height: 44px, border-radius: 50%`
- Style: `background: rgba(28,28,30,0.18)`, `backdrop-filter: blur(10px) saturate(1.2)`, `border: 1px solid rgba(255,255,255,0.18)`, `box-shadow: inset 0 1px 0 rgba(255,255,255,0.25), 0 4px 12px rgba(0,0,0,0.12)`
- Typography: `font-size: 11px, font-weight: 600, color: rgba(255,255,255,0.90)`, centered
- Specular: `::after` pseudo or top-left inset shadow as highlight

**Positions (safe from text column):**
- At `lg:`, the text column occupies roughly the left 460px of a 1400px max-width hero. The bubbles must stay in the FAR left margin or tightly to the left edge of the comparison image zone.
- New safe zone: `bx` must stay ≤ 0.08 (within the thin left margin) OR use NEGATIVE left (–10px to –30px outside the text block — risky) OR BETTER: anchor bubbles to the LEFT EDGE of the HeroComparison card area.
- Alternative safe approach: anchor bubbles to the BOTTOM LEFT of the hero (by: 0.65–0.90), away from the title/subtitle zone (by: 0.15–0.55).
- Recommended: tighten positions to `bx: 0.02–0.06` (very far left), `by: 0.60–0.88` (lower half only) — keeping them in the margin strip outside meaningful content.

**Logic:**
- On mount: randomly show N = rand(1, 4) bubbles (JS random, seeded from session)
- Remaining (4-N) bubbles: `display: none`

**Score values:**
- Pre-defined low-score set: `[4.8, 5.2, 5.5, 5.9]` (stable, not random per-render)
- Active bubbles: `activeScores = beforePool.slice(0, N)`

### After bubbles (right side)
**Design:**
- Shape: same round circle 44px, coral glassmorphism
- Style: `background: hsl(340 78% 66% / 0.22)`, `backdrop-filter: blur(10px)`, `border: 1px solid hsl(340 78% 72% / 0.35)`, `box-shadow: inset 0 1px 0 rgba(255,255,255,0.3), 0 4px 16px hsl(340 78% 66% / 0.18)`
- Typography: `color: hsl(340 78% 96%)`, same size

**Logic:**
- Gain distribution: assign gains so that `sum(gains) / N ≈ 1.8` and lowest before-score gets highest gain, highest gets lowest.
  - Example: N=2, before=[4.8, 5.5] → gains=[+2.2, +1.5] → after=[7.0, 7.0]
  - Example: N=3, before=[4.8, 5.2, 5.5] → gains=[+2.4, +1.8, +1.3] → after=[7.2, 7.0, 6.8]
  - After scores always in range 6.5–8.5
- After bubbles opacity: `0` by default; fade in when cursor crosses right half of image (not viewport half)
- Positions: `lx: 0.82–0.94` (right edge near comparison image), `ly: 0.20–0.75`

### Transition bubbles (center crossing)
**Design:**
- Shape: rounded rectangle `width: 68px, height: 30px, border-radius: 14px`
- Green variant: `background: rgba(34,197,94,0.18)`, `border: 1px solid rgba(34,197,94,0.35)`, `color: rgb(21,128,61)`, specular
- Red variant: `background: rgba(239,68,68,0.14)`, `border: 1px solid rgba(239,68,68,0.28)`, `color: rgb(185,28,28)`, specular
- Typography: `font-size: 13px, font-weight: 700`

**Logic:**
- When cursor crosses center of image (not viewport center): `e.clientX > imageRect.left + imageRect.width * 0.5`
- Spawn N transition bubbles (N = active before count)
- Green on L→R crossing; Red on R→L crossing
- Values: computed deltas from the before→after gain map (not random strings)
- Appear near image center, fall down 60px, fade out over 0.9s
- Max 3 active simultaneously ✅

---

## 7. HOMEPAGE CORRECTION PLAN

### Hero left column — changes
| Element | Current | Required fix |
|---------|---------|-------------|
| Title font size | `clamp(1.5rem, 4.5vh, 3.75rem)` | OK at 1440. Consider `clamp(1.8rem, 3.5vw, 3.75rem)` for vw-responsive (less height-dependent) |
| Benefit bullets | ✅ Present | OK |
| LegalFooter | opacity-50, below CTA | OK but could be `hidden` on viewports below 1100px if it crowds |
| trust.tagline | Unsafe claim | Fix per C1 above — all 6 locales |

### Hero right column — HeroComparison layout
| Element | Current | Required fix |
|---------|---------|-------------|
| Category pills | Above image | Move BELOW image |
| Mode toggle | Above image | Move BELOW image |
| Order | controls → image | image → controls |
| Image card | `aspect-square` | Keep |
| Controls styling | Full-width centered | After move to bottom: left-aligned, slightly more compact |

This is a JSX reorder in `HeroComparison.tsx` only — no new logic.

### Background
- Remove: radial gradient blobs (3 divs at lines 250–260)
- Remove: cursor glow div (lines 262–272, glowRef)
- Remove: glowRef usages in onMove
- Add: static SVG wave layer inside BackgroundEffect root div
- Add: CSS custom property `--gug-cx` on mousemove (no moving element)

### Score bubbles
- Redesign: glassmorphism circles (see §6)
- Reposition: safe zone (see §6)
- Recode: dynamic N selection, coherent score math (see §6)

### Trust strip (TrustStrip.tsx)
- Current: clean horizontal strip. Slight issue: no separation from hero bottom.
- Fix: add `border-t` or a `mt-0` gap adjustment. Low priority.

### How It Works (HowItWorksSection.tsx)
- Current: "3 steps. Under 60 seconds." subtitle. Icons + step labels. Simple.
- Issues visible in screenshots: section header is centered at desktop, which feels disconnected from the left-aligned hero above.
- Fix: align title left on desktop (`lg:text-left`). Keep 3-column step grid.
- Scope: single className change in HowItWorksSection.tsx.

### Use Cases (UseCasesSection.tsx)
- Current: `grid-cols-2 lg:grid-cols-3`, padded cards, icons + text. Clean.
- No critical issue. Title already `lg:text-left`. Cards look OK.
- Minor: card descriptions in fallback English on non-EN locales (translation keys may be missing). Low priority.

### FAQ / Trust
- Sprint 1D legal corrections already applied ✅
- Only remaining: trust.tagline (C1)

---

## 8. GLOBAL RESPONSIVE CORRECTION PLAN

### Shared layout issues
| Issue | Pages affected | Fix |
|-------|---------------|-----|
| No shared public max-width container | `/`, `/auth`, `/plans`, `/before-after` | Verify each uses `max-w-[1400px] mx-auto` or equivalent |
| Mobile vertical spacing on hero | `375px, 430px` | Check `pt-2 pb-20` on HeroSection — acceptable; compare scroll depth |
| Tablet (768px) mobile-only layout | `/` | Known architecture limit. LG breakpoint = 1024px. No change unless tablet layout explicitly added. |
| 1920px hero sparse feeling | `/` | Add `max-w-[1600px]` at `2xl:` breakpoint, or increase font clamp ceiling |

### Public pages audit — required checks
| Page | Known risk | Action |
|------|-----------|--------|
| `/` (Index) | See above | Sprint 1E scope |
| `/auth` | No BackgroundEffect ✅ | Visual check only |
| `/plans` | No BackgroundEffect ✅ | Visual check only |
| `/before-after` | No BackgroundEffect ✅ | Visual check only |

### Private pages — lower priority
The instructions flag `/upload`, `/history`, `/profile`, `/billing`, `/characters` as audit targets but these have no known regressions from Sprint 1D (nothing was modified there). No changes needed unless visual review reveals layout breaks.

### Generation flow
`enhance-image` and `analyze-image` Supabase functions: UNTOUCHED. No change.

### Mobile spacing
- 375x812 screenshot: acceptable spacing. Hero fills screen, CTA visible, LegalFooter visible.
- 430x932: Not shown but likely similar to 375.
- 320x568: Not shown — potential issue with title wrapping. Flag for visual verification.

---

## 9. FILES LIKELY AFFECTED

**Sprint 1E implementation — authorized scope:**

| File | Change type |
|------|-------------|
| `src/components/landing/BackgroundEffect.tsx` | REWRITE SECTIONS: remove blobs, remove glow div, add SVG waves, redesign bubbles, dynamic logic, fix wand scope |
| `src/components/HeroComparison.tsx` | JSX REORDER: image card first, controls below |
| `src/lib/translations/en.ts` | trust.tagline update |
| `src/lib/translations/fr.ts` | trust.tagline update |
| `src/lib/translations/de.ts` | trust.tagline update |
| `src/lib/translations/es.ts` | trust.tagline update |
| `src/lib/translations/it.ts` | trust.tagline update |
| `src/lib/translations/pt.ts` | trust.tagline update |
| `src/components/HowItWorksSection.tsx` | 1 className change: `text-center → lg:text-left` on title |

**Potential — pending visual review:**
| File | Change type |
|------|-------------|
| `src/components/HeroSection.tsx` | Possibly: title font-size clamp adjustment (vw vs vh) |

**NOT in scope (do-not-touch confirmed):**
- Supabase functions (`supabase/functions/`)
- AI/scoring logic (`aiClient.ts`, `enhance-image/`, `analyze-image/`, `goldenMasterPrompt.ts`)
- Payment (`billing logic`, Stripe, RevenueCat)
- MobileNav.tsx
- `index.css` (no broad rewrite)
- History, Profile, Upload business logic
- Generation flow

---

## 10. DO-NOT-TOUCH CONFIRMATION

| Area | Status |
|------|--------|
| Supabase Edge Functions | ✅ UNTOUCHED |
| AI / generation / scoring / prompts | ✅ UNTOUCHED |
| Payment / Stripe / RevenueCat / Telegram | ✅ UNTOUCHED |
| Upload / history / profile / billing logic | ✅ UNTOUCHED |
| MobileNav.tsx | ✅ UNTOUCHED |
| `index.css` (no broad rewrite) | ✅ UNTOUCHED — no index.css changes planned |
| TRIAL_CREDITS = 120 | ✅ UNTOUCHED |
| DB migrations / SQL | ✅ UNTOUCHED |

---

## 11. VALIDATION PLAN

### Post-fix checklist — visual routes

| Route | 375px | 768px | 1024px | 1366px | 1440px | 1920px |
|-------|-------|-------|--------|--------|--------|--------|
| `/` homepage hero | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/auth` | ✓ | — | ✓ | — | ✓ | — |
| `/plans` | ✓ | — | ✓ | — | ✓ | — |

### Hero visual criteria (desktop: 1024, 1366, 1440, 1920)

| Criterion | Pass condition |
|-----------|---------------|
| No bubble overlaps title text | Bubbles visible only in bottom-left margin zone |
| Background = waves, not blobs | SVG wave lines visible, no radial gradient blobs |
| No cursor glow blob | Moving cursor produces no tracked element |
| Bubbles = glassmorphism | Round circles with blur + specular highlight visible |
| Before bubble count random | Each page reload: 1, 2, 3, or 4 bubbles appear |
| After scores coherent | After scores = before + gain; math adds up |
| Delta count = active before count | N before bubbles → N deltas on crossing |
| Wand cursor = image right side only | Wand cursor ONLY when hovering right half of comparison card |
| Wand absent on left side | Hovering left half of card → default cursor |
| Wand absent below hero | Scrolling down → cursor resets to default |
| trust.tagline = safe copy | No "Your data stays yours", no "no BS" visible |
| HeroComparison: image first | Image card is above mode/category controls |
| HowItWorks title left-aligned | "How It Works" aligned left at lg+ |
| No background on /auth, /plans | Zero BackgroundEffect elements on non-homepage routes |

### Mobile/tablet visual criteria (375, 768)
| Criterion | Pass condition |
|-----------|---------------|
| No BackgroundEffect on mobile | `hidden lg:block` = no bubbles, no waves visible on mobile |
| trust.tagline safe copy | Updated tagline visible below CTA |
| Layout not broken | No overflow, no cramped elements |

---

## 12. APPROVAL BOUNDARY

### CONFIRMED (Sprint 1D — already done)
- BackgroundEffect scope: `absolute inset-0` hero-bounded ✅
- Legal FAQ a1/a5/a6/a9 all 6 locales ✅
- Badge "No data resale" ✅
- Hero benefit bullets ✅
- LegalFooter opacity-50 ✅
- tsc: 0 errors ✅
- build: clean ✅

### NEWLY PROPOSED (Sprint 1E — requires your GO)

| Item | File | Risk | Effort |
|------|------|------|--------|
| **P1** Background: replace blobs with SVG waves, remove cursor glow | BackgroundEffect.tsx | LOW | S |
| **P2** Bubbles: glassmorphism redesign (shape + CSS) | BackgroundEffect.tsx | LOW | S |
| **P3** Bubbles: dynamic N selection (random 1–4) + coherent score math | BackgroundEffect.tsx | LOW | M |
| **P4** Bubbles: reposition to safe zone (no text overlap) | BackgroundEffect.tsx | LOW | S |
| **P5** Wand cursor: restrict to image right half (image-relative cx) | BackgroundEffect.tsx | LOW | S |
| **P6** HeroComparison: JSX reorder — image first, controls below | HeroComparison.tsx | LOW | S |
| **P7** trust.tagline: replace with safe copy (6 locales) | en/fr/de/es/it/pt.ts | LOW | S |
| **P8** HowItWorks: title left-align at lg+ | HowItWorksSection.tsx | LOW | XS |

### RISKY / REQUIRES SEPARATE VALIDATION BEFORE CODING
| Item | Risk reason |
|------|-------------|
| HeroSection title font-size clamp (vh→vw) | Font size changes can affect layout across all desktop viewports |
| Tablet layout (768–1023px) 2-column add | New breakpoint = risk of regressions at 768–1023px |
| 1920px max-width increase | Could shift desktop layout for all pages sharing the container |

### EXPLICITLY OUT OF SCOPE (deferred)
- Credits 10→12 migration (Monetization v2)
- PricingTeaser section
- Character mode landing improvements
- Tablet-specific layout

---

**STOP — No code. No commit. No deploy. No push.**

Waiting for explicit GO on P1–P8 (individually or as a batch).
