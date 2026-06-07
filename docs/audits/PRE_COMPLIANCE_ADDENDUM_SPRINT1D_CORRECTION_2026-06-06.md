# PRE-COMPLIANCE ADDENDUM — Sprint 1D Correction Execution

**Date:** 2026-06-06
**Parent report:** `VERIFICATION_SPRINT1D_CORRECTION_PLAN_2026-06-06.md`
**Status:** Ready for user validation — no code yet

---

## BLOCKING POINT 1 — Credits: source of truth conflict

### Investigation complete — mismatch confirmed

| Source | Value | Type |
|--------|-------|------|
| `supabase/migrations/20260604002_p0_credits_default_10.sql` | **10** | Current live DB DEFAULT |
| `handle_new_user()` function | No credits insert | Relies on column DEFAULT — currently 10 |
| `src/lib/translations/en.ts:1428` | **10** | Plans.tsx display ("10 free credits (one-time)") |
| `src/lib/translations/en.ts:1432` | **10** | Plans.tsx freemium limits |
| `src/lib/translations/en.ts:1840` | **10** | FAQ answer to "How many free credits?" |
| `src/App.tsx:89` | **10** | JSON-LD offers.description: "Free tier with 10 credits" |
| `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` line 45–51 | **12** | Monetization v2 — "this section wins, older 10-credit assumptions superseded" |

### What happened

The pre-launch audit (`AUDIT_PRE_LAUNCH_2026-06-03_EN.md`) defined Monetization v2 with 12 credits as the new source of truth. However, the migration that was actually applied (`20260604002_p0_credits_default_10.sql`) set DEFAULT to **10**, with comment: *"Conservative launch value — upgradeable to 18 after GPU capacity validation."*

The 10→12 migration described in the audit was never executed. The 50→10 migration was applied instead.

**Result: the DB and all UI copy say 10. The strategic plan says 12. These are misaligned.**

### Locations to update if the decision is confirmed as 12

| File | Line | Current value | Target |
|------|------|---------------|--------|
| `src/lib/translations/en.ts` | 1428 | `'10 free credits (one-time)'` | `'12 free credits (one-time)'` |
| `src/lib/translations/en.ts` | 1432 | `'10 credits one-time'` | `'12 credits one-time'` |
| `src/lib/translations/en.ts` | 1840 | `'You start with 10 free credits...'` | `'You start with 12 free credits...'` |
| `src/App.tsx` | 89 | `'Free tier with 10 credits'` | `'Free tier with 12 credits'` |
| All 5 other locale files (fr/de/es/it/pt) | same keys | `10` | `12` |
| New SQL migration (backend — separate step) | — | `DEFAULT 10` | `DEFAULT 12` |

**Note:** The SQL migration (`ALTER TABLE profiles ALTER COLUMN credits SET DEFAULT 12` + `UPDATE WHERE freemium AND credits = 10`) is a backend operation, separate from this frontend sprint. The copy and the DB must be consistent at launch.

### Decision required from user before code

> **Question:** Is the launch value confirmed as 12 (Monetization v2 decision), or should the current value of 10 be kept?
>
> - If **12**: all copy + JSON-LD updated to 12. SQL migration needed before launch (separate task).
> - If **10**: keep all current copy as-is. Monetization v2 decision is deferred.
> - If **unsure**: copy stays at 10 (matches current live behavior). Flag for post-launch update.

**Implementation will not start until this is answered.**

---

## BLOCKING POINT 2 — Scoring bubbles V1: micro-repulsion included

### Decision: cursor repulsion IS included in V1

The left-side bubble physics are included in V1 as specified — lightweight faux-physics using rAF + refs, zero React state, zero dependency.

### Technical spec — left-side Before bubbles with cursor repulsion

**Bubble count:** 4 (fixed, not dynamic)

**Bubble positions (deterministic seed — no randomness):**

```
Bubble 0: baseX = 6vw,  baseY = 28vh
Bubble 1: baseX = 14vw, baseY = 55vh
Bubble 2: baseX = 22vw, baseY = 38vh
Bubble 3: baseX = 9vw,  baseY = 70vh
```

All confined to left zone: `x ∈ [4vw, 28vw]`, `y ∈ [15vh, 78vh]` — no overlap with HeroComparison (right column).

**Physics parameters (conservative — tested values):**

```
REPEL_RADIUS   = 150        // px — cursor must be within this to trigger repulsion
REPEL_STRENGTH = 0.28       // force coefficient per frame
SPRING         = 0.038      // restoring force toward base position
DAMPING        = 0.84       // velocity multiplier per frame (1 = no damping)
MAX_SPEED      = 6          // px/frame cap — prevents teleport on fast cursor
```

**Per-frame loop logic (plain JS, no library):**

```
for each bubble:
  dx = bubble.x - cursorX
  dy = bubble.y - cursorY
  dist = sqrt(dx*dx + dy*dy) || 1
  
  if dist < REPEL_RADIUS:
    force = REPEL_STRENGTH * (1 - dist / REPEL_RADIUS)
    bubble.vx += (dx / dist) * force
    bubble.vy += (dy / dist) * force
  
  // spring return
  bubble.vx += (bubble.baseX - bubble.x) * SPRING
  bubble.vy += (bubble.baseY - bubble.y) * SPRING
  
  // damping
  bubble.vx *= DAMPING
  bubble.vy *= DAMPING
  
  // speed cap
  speed = sqrt(vx² + vy²)
  if speed > MAX_SPEED:
    bubble.vx = (bubble.vx / speed) * MAX_SPEED
    bubble.vy = (bubble.vy / speed) * MAX_SPEED
  
  bubble.x += bubble.vx
  bubble.y += bubble.vy
  
  element.style.transform = `translate(${bubble.x - bubble.baseX}px, ${bubble.y - bubble.baseY}px)`
```

**Idle optimization:** if cursor hasn't moved for 2 000ms, pause rAF via a `clearTimeout` + `cancelAnimationFrame` pattern. Resume on next `mousemove`.

**Estimated code:** ~90 lines inside BackgroundEffect.tsx — self-contained, does not modify existing logic.

**Constraints respected:**

| Constraint | Status |
|-----------|--------|
| 4 bubbles max | ✅ |
| Same opacity for all bubbles | ✅ `opacity: 0.55` across all |
| Soft repulsion — damped | ✅ DAMPING = 0.84, SPRING return |
| No chaos | ✅ MAX_SPEED = 6px/frame |
| No video-game feel | ✅ force parameters are conservative |
| No physics library | ✅ pure arithmetic |
| No React state on mousemove | ✅ all state in `useRef` objects |
| rAF + refs only | ✅ |
| Full cleanup on unmount | ✅ `cancelAnimationFrame` in useEffect return |
| Disabled for prefers-reduced-motion | ✅ static CSS float fallback instead |
| Desktop hero only | ✅ behind `(pointer: fine)` check + `hidden lg:block` |

**Reduced-motion fallback:** bubbles are rendered statically (CSS `@keyframes` sinusoidal float, 5–7s loop, no cursor reaction). Same positions, same opacity. Provides ambient feel without motion.

---

## BLOCKING POINT 3 — Background hero-only: strict acceptance criteria

After Fix C1 (`fixed inset-0` → `absolute inset-0` inside HeroSection), all layers are naturally bounded by the HeroSection element. This is the structural guarantee.

**Acceptance criteria — each must be true before commit:**

### Visual containment

- [ ] Scroll past the hero to HowItWorks → **"Before" and "After" text are not visible**
- [ ] Scroll past the hero to UseCasesSection → **no background gradients visible from BackgroundEffect**
- [ ] Scroll past the hero to FAQ → **no glow, no text, no bubbles from BackgroundEffect**
- [ ] Score bubbles (Before + After + delta) → **not visible outside the hero bounding box**
- [ ] BackgroundEffect container has `overflow: hidden` or is naturally clipped by HeroSection height

### Cursor / wand

- [ ] Hover over HowItWorks right side → **wand cursor does NOT appear**
- [ ] Hover over FAQ right column → **wand cursor does NOT appear**
- [ ] Hover over UseCasesSection right side → **wand cursor does NOT appear**
- [ ] Navigate to `/auth` → **no wand cursor anywhere on page**
- [ ] Navigate to `/plans` → **no wand cursor anywhere on page**
- [ ] Navigate to `/upload` → **no wand cursor anywhere on page**

### Other routes

- [ ] `/auth` → **no background gradients, no bubbles, no effect**
- [ ] `/plans` → **no background gradients, no bubbles, no effect**
- [ ] `/upload` → **no background gradients, no bubbles, no effect**
- [ ] `/history` → **no background gradients, no bubbles, no effect**
- [ ] `/profile` → **no background gradients, no bubbles, no effect**
- [ ] `/billing` → **no background gradients, no bubbles, no effect**

### Interaction safety

- [ ] Decorative layers use `pointer-events: none` — clicks pass through to content below
- [ ] CTA button is fully clickable with no obstruction
- [ ] Hero text is selectable (BackgroundEffect does not intercept events)

---

## BLOCKING POINT 4 — Legal copy: final wording for execution

Claims 1–5 from the audit must be fixed. Below are the exact replacement strings, confirmed against the privacy policy.

### Trust badge (TrustFaqSection.tsx)

```
// REMOVE:
{ icon: Lock, label: 'No photo storage' }

// REPLACE WITH:
{ icon: Lock, label: 'No data resale' }
```

Supported by: privacy policy — no data monetization, never sells data.

### FAQ a1 — all 6 locales

```
// REMOVE (too absolute, factually false):
"No. Photos are processed in-memory and deleted immediately after enhancement. We never store your originals."

// REPLACE WITH:
"Standard uploads may be temporarily stored (up to 90 days after last use).
Enhanced results are kept for up to 365 days so you can revisit them.
Character reference photos are kept until you delete the character or your account.
You can clear your history at any time."
```

Note: this replaces both `faq.a1` and `faq.a6` — they now cover complementary aspects. `faq.a6` can be shortened to avoid duplication:

```
faq.a6 replacement:
"Original uploads up to 90 days · Enhanced results up to 365 days ·
Character reference photos until character/account deletion.
You control deletion at any time from Settings."
```

### FAQ a5 — all 6 locales

```
// REMOVE (missing exception):
"No. GlowRate never reuses your photos for model training or displays them publicly."

// REPLACE WITH:
"No. By default, GlowRate never uses your photos for AI model training or displays them publicly.
The only exception is if you explicitly choose to contribute to the moderation queue."
```

### FAQ a9 — all 6 locales

```
// REMOVE (inaccurate — "share" conflates processors with sales):
"We comply with GDPR. Your data is encrypted in transit (TLS 1.3) and at rest via Supabase. We never sell or share your data with third parties."

// REPLACE WITH:
"We comply with GDPR. Your data is encrypted in transit (TLS 1.3) and at rest.
We never sell your data. Authorized processing partners (AI analysis, image generation, payments)
operate under strict Data Processing Agreements."
```

### trust.strip.item2 — all 6 locales

```
// CURRENT (slightly ambiguous as absolute claim):
"No training data"

// KEEP AS-IS — acceptable as a short label. Low risk.
// Optional upgrade: "Never trains on your photos"
```

---

## EXACT FILES TOUCHED

| File | Block | Changes |
|------|-------|---------|
| `src/components/landing/BackgroundEffect.tsx` | 2+3 | Fix C1 (`fixed`→`absolute`), Fix C2 (wand y-bounds), Fix C3 (glow color), Fix C4 (gradient depth), Add score bubbles V1 (Before + After + delta layers + faux-physics) |
| `src/components/HeroSection.tsx` | 2+4 | Add `<BackgroundEffect />` render, add benefit micro-bullets, adjust LegalFooter weight |
| `src/pages/Index.tsx` | 2 | Remove `<BackgroundEffect />` import and render |
| `src/components/TrustFaqSection.tsx` | 1 | Badge label change, fallback string updates |
| `src/lib/translations/en.ts` | 1+(credits) | Rewrite a1, a5, a6, a9 + badge fallback + credits value if decision is 12 |
| `src/lib/translations/fr.ts` | 1+(credits) | Same |
| `src/lib/translations/de.ts` | 1+(credits) | Same |
| `src/lib/translations/es.ts` | 1+(credits) | Same |
| `src/lib/translations/it.ts` | 1+(credits) | Same |
| `src/lib/translations/pt.ts` | 1+(credits) | Same |
| `src/App.tsx` | credits | JSON-LD `offers.description` value if credits decision is 12 |
| `src/components/landing/TrustStrip.tsx` | 5 | Minor spacing/typography |
| `src/components/landing/UseCasesSection.tsx` | 6 | Card visual polish |

**Total: 13 files. Zero Supabase functions. Zero AI/scoring. Zero payment.**

---

## VALIDATION CHECKLIST (post-implementation, pre-commit)

### Mandatory — blocks commit

- [ ] Credits value confirmed by user (10 or 12) and consistently applied across all locations
- [ ] `node_modules/.bin/tsc --noEmit` → zero errors
- [ ] `npx vite build` → clean build
- [ ] Manual browser at 1440px: scroll to HowItWorks → no Before/After text visible
- [ ] Manual browser at 1440px: scroll to FAQ → no score bubbles visible
- [ ] Manual browser at 1440px: hover FAQ right → no wand cursor
- [ ] Manual browser at 1440px: navigate to /plans → no background effect

### Recommended

- [ ] Manual browser at 375px: mobile layout unchanged (no regressions)
- [ ] Manual browser at 1440px: hero left-side Before bubbles drift softly
- [ ] Manual browser at 1440px: cursor approaches left bubble → soft repulsion (no chaos)
- [ ] Manual browser at 1440px: cursor crosses midline → green delta bubbles appear, fall, disappear
- [ ] Manual browser at 1440px: cursor on right side → After score bubbles visible
- [ ] Manual browser at 1440px: pearly white glow follows cursor (not pink blob)
- [ ] Manual browser at 1440px: wand cursor only on right half of hero, not below hero

### Runtime visual report

Manual browser validation at localhost:5174 required by user before commit.

---

## SUMMARY — USER DECISION REQUIRED

| Point | Question | Blocks code start? |
|-------|----------|--------------------|
| Credits value | 10 (current DB) or 12 (Monetization v2 decision)? | **YES** |
| V1 bubble spec | Accepted as described above (4 bubbles, faux-physics, rAF+refs)? | Yes if rejected |
| Legal copy wording | New a1/a5/a6/a9 strings approved as written above? | Yes if changes needed |
| Hero-only criteria | Accepted as listed? | Yes if additions needed |

Once user confirms credits value + approves legal wording → implementation can start.

---

*Addendum complete — 2026-06-06*
*No code written. No commit. No deploy. No push.*
