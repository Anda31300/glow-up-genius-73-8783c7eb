# 🚀 PRE-LAUNCH AUDIT — COMPLETE ACTION PLAN
## GlowRate — Pareto Classification + 30 TO 3 per item

**Date:** 2026-06-03  
**Auditor:** Claude (Lead Architect CTO)  
**Scope:** 40 items from plan.txt — analysis, classification, 30 TO 3 per item  
**Methodology:** 5 parallel investigation agents + graphify + targeted Grep+Range reading  
**Mode:** READ → PLAN (no code modified, awaiting approval)  
**Reference:** MASTER_MISSION_PROTOCOL v16.5, PROMPT_UNIVERSAL_INSTRUCTIONS v2.5.5

---

## 🔄 STATUS UPDATE — 2026-06-05 (current real situation)

> This banner reflects the **actual state** after the remediation sprints. See `VERIFICATION_PRE_LAUNCH_FINAL.md` + `VERIFICATION_PRE_LAUNCH_RETROACTIVE.md` for evidence.

### 🔒 V1 — Critical privilege escalation (NEW finding, NOW CLOSED)
Discovered this session, **not in the original 40-item plan**: the `profiles` UPDATE RLS policy had **no column restriction** → any authenticated user could `update profiles set subscription_status='pro', credits=999999, is_blocked=false` in one client call → free premium + unlimited credits + watermark off + FLUX + self-unblock, **bypassing RevenueCat entirely**.
- **Phase B applied** — `admin_set_credits` / `admin_set_blocked` RPC (SECURITY DEFINER + `has_role(admin)` gate, NOT_ADMIN confirmed) replace the admin UI's direct profile writes.
- **Phase A applied** — `REVOKE UPDATE ON profiles FROM authenticated` + `GRANT UPDATE (8 whitelist cols)`. Proof: `has_table_privilege(authenticated, profiles, UPDATE)=false` · `column_privileges` = 8 safe columns only.
- **Bonus** — `rc-webhook` changed fail-open → **fail-closed** (forged webhook can no longer grant a free subscription if the secret is set).
- **Status: V1 = CLOSED** (engine-enforced). Residual: gift_cards griefing (low, backlog) + a 30s admin positive-path test recommended.

### Coded/applied since 2026-06-03
- ✅ P0.1, P0.2, P0.5, P0.8, P0.9, P0.10, P0.15 · P1.1–P1.7, P1.10, P1.11, P1.13 (TypeScript 0 err, build ✓, 193/193 tests)
- 🟡 Migrations ready (apply via SQL Editor — CLI history desynced): P0.3/P0.4 credits 50→12 (Monetization v2), P0.6 disable re-engagement crons
- ⚠️ P0.3 Turnstile: code-ready (soft-fail), needs external keys
- 🟢 P1.9 technician names: **only the 2-col layout shipped** — names deferred post-launch (needs SSE field)
- ⏳ User-side: P0.7 pg_cron, P0.11 Telegram, P0.12 RevenueCat, P0.13 GPU, P0.14 launch-day

### 🧭 Recommended order — next phases
1. **Finalize V1 + pending migrations** (~15 min): admin positive-path test + apply P0.3/P0.4/P0.6 via SQL Editor.
2. **RevenueCat purchase flow** (THE remaining launch blocker): Capacitor wrapper + SDK + wire Plans.tsx (replace `paymentComingSoon` stub) + stores config + **set `REVENUECAT_WEBHOOK_SECRET`** (webhook now fail-closed).
3. **External keys & ops** (user-side): Turnstile keys, pg_cron, Telegram, GPU monitoring.
4. **Pre-launch checklist + backlog**: P0.14 Go/No-Go; backlog = P1.9 names, gift_cards hardening, migration-history cleanup.

### Launch verdict (current)
- **V1 blocker: lifted.**
- **Production GO** for a store-paid launch still **gated by Phase 2 (RevenueCat purchase flow)** — currently a stub, no SDK/Capacitor. A free/soft/beta launch (no IAP day-1) is unblocked by V1.

---

## 💸 MONETIZATION v2 — Freemium funnel, rewarded ads & revenue model (2026-06-05)

> **Strategic plan update — no implementation.** This section is the new source of truth for the freemium/monetization/onboarding/revenue/retention/user-journey assumptions. Where it conflicts with older sections, **this section wins** (older blur-removal and 10-credit assumptions are superseded).

### Original assumptions impacted → New assumptions

| # | Original assumption | New assumption (v2) |
|---|---------------------|---------------------|
| 1 | Free users = **10** credits | Free users = **12** credits → 1 analysis + **2** generation batches (two "aha moments") |
| 2 | Plan to **remove blur** (clear + watermark) | **Blur KEPT** — intentional monetization gate (blurred + watermarked) |
| 3 | Single conversion path: blur → **Subscribe** | **Dual path**: blurred result → **(A) `Unlock this result (30s)` rewarded ad** OR **(B) Subscribe** |
| 4 | Unblur only via subscription | **Per-image** unblur via rewarded ad (watermark **stays**); subscription unblurs **and** removes watermark |
| 5 | Watermark = passive ad | Watermark removal = **primary premium trigger**, **subscription-only** (never via ad) — strategic firewall |
| 6 | — | After an ad-unlock, user **stays on the results gallery**; remaining images unlock one-by-one via additional ads |
| 7 | Free users = **pure cost center** | **3 revenue streams**: Subscriptions (primary) · Rewarded ads (secondary, offsets GPU) · Credit packs (tertiary) |
| 8 | — | **Server-Side Verification (SSV) mandatory** — server validates the reward with Google before unlock; never trust client |
| 9 | — | Daily unlock cap = **analyzed below** (recommendation: soft cap) |
| 10 | RevenueCat = launch blocker | Unchanged: **RevenueCat = blocker**; rewarded ads = **post-launch**, NOT a blocker |

### New user journey (canonical)
```
Free user (12 cr)
  → Analysis (1 cr)
  → Generation batch (5 cr)  ×2 possible
  → Blurred + watermarked results gallery
      ├─ [A] "Unlock this result (30s)"  → rewarded video → THIS image clears · watermark STAYS · gallery stays
      │        └─ then CTA "Remove watermark" → Subscribe only (no ad path)
      └─ [B] "Subscribe" → all clear · watermark removed · unlimited credits · FLUX · no ads
  → remaining images unlock one-by-one via additional ads (capped — see Decision 9)
```

### Business impact
- Freemium shifts from **pure cost** to **partially self-funding**: rewarded-ad revenue offsets per-generation GPU cost.
- 12 credits → **2× activation events** per new user → stronger D0 "aha", better top-of-funnel.
- Watermark-removal firewall **protects subscription ARPU** while ads monetize the ~95% who never subscribe.

### Revenue impact
- **Stream 1 — Subscriptions (primary):** unchanged value prop, now reinforced by the post-unblur "Remove watermark" CTA (a warmer, post-value-experienced conversion point).
- **Stream 2 — Rewarded ads (secondary):** new, non-zero revenue from non-payers. Directional (assumption, to validate): rewarded-video eCPM ~$10–30 tier-1; per free user ~2–8 unlocks lifetime → modest absolute, but **offsets GPU + funds the free tier**.
- **Stream 3 — Credit packs (tertiary):** unchanged.
- Net: total LTV rises because the previously-$0 non-payer segment now generates ad revenue, **without** cannibalizing the watermark-removal premium.

### Retention impact
- 2 batches + per-image ad-unlock → **more sessions, more "wins"** → expected ↑ D1/D7 for non-payers.
- Ad-supported free tier is **viable long-term** → keeps non-payers in the ecosystem (word-of-mouth, virality).
- Risk: **ad fatigue** if uncapped → addressed by Decision 9.

### Conversion impact
- Two opposing forces: ad path is a **soft alternative** to subscribing (cannibalization risk) **vs.** the post-unblur CTA is a **second, warmer** conversion trigger.
- Net expected: **total monetized-user rate (ads + subs) ↑**; pure-subscription conversion may dip slightly if the ad path is too frictionless — **watermark-only-via-subscription is the firewall** that holds subscription value.
- Microcopy decision: button reads **`Unlock this result (30s)`** (value-forward, per-image, duration shown) → higher ad-completion vs "Watch ad" → more value exposure → more "Remove watermark" conversions.

### Risk analysis
| Risk | Severity | Mitigation |
|------|----------|------------|
| **Ad cannibalizes subscriptions** | 🟠 High | Watermark removal = subscription-only (firewall) · per-image ad friction · daily cap · credit wall |
| **Client-forged "ad watched" → free unlocks** | 🔴 Critical | **SSV mandatory** (Decision 8) — same trust-boundary class as V1/rc-webhook; never trust client |
| **Ad-unlock farming via multi-account** | 🟠 | Turnstile (P0.3) + `deviceFingerprint` + per-account daily cap |
| **Ad fatigue → churn** | 🟡 | Soft daily cap + clean UX + cap-reached → "Subscribe to unlock all" |
| **`(30s)` promise broken (long/no-fill ad)** | 🟡 | Graceful fallback ("No ad available — try again") without consuming the cap |
| **GPU cost from 2nd free batch** | 🟡 | Offset by ad revenue + kill-switch (12→6 via feature flag) |

### Decision 9 — Daily cap analysis (no cap assumed)
| Strategy | Revenue | Conversion | Retention | Abuse | Verdict |
|----------|---------|-----------|-----------|-------|---------|
| **No cap** | Max short-term ad revenue | ↓ (ads fully substitute subs) | ↓ (fatigue) | High (farming) | ❌ Cannibalizes subs |
| **Hard cap** (e.g. 2/day) | Low ad revenue | ↑ (forces subs fast) | ↓ (free tier feels stingy) | Low | ⚠️ Too aggressive at launch |
| **Soft cap** (e.g. 3–5/day, resets daily) | Balanced | ↑ (cap-reached → Subscribe CTA) | ↑ (viable free tier) | Low–med | ✅ **RECOMMENDED** |

**Recommendation: SOFT CAP (3–5 unlocks/day, server-enforced).** Enough free value to retain + generate ad revenue, while the daily ceiling + watermark firewall channel heavy users toward subscription. Tune the exact number with post-launch data (start at 3, raise if retention-positive and not cannibalizing). The cap is **server-side** (same SSV endpoint) — never client-trusted.

### Updated launch recommendation
1. **RevenueCat subscription flow** — *the* launch blocker (Capacitor + SDK + wire `Plans.tsx`, replace `paymentComingSoon`; set `REVENUECAT_WEBHOOK_SECRET`).
2. **Launch** with the credits(12) + blur + subscribe funnel → measure **baseline subscription conversion** (no ads yet).
3. **Rewarded ads rollout** (post-launch fast-follow) — AdMob in the **same Capacitor wrapper** + **SSV endpoint** + soft cap.
4. **Measure** subscription impact (cannibalization before/after).
5. **Optimize** ad strategy (cap tuning, placement, eCPM).

> **Rewarded ads are NOT a launch blocker. RevenueCat remains the blocker.** Synergy: the native wrapper required for RevenueCat also serves AdMob — one infrastructure investment, two revenue streams.

---

## 🌟 Monetization v2 — Addendum A: Review Reward Program (Android / Google Play)

> **Strategic update — no implementation.** One-time **+6-credit** reward tied to the review/feedback flow, to lift Play Store ratings volume, ASO ranking, retention and conversion. Part of the Monetization v2 source of truth.

### Mechanic
- **Reward:** **+6 credits**, **one-time per account**, **server-side** granted & validated.
- **Eligibility:** `remaining_credits ≤ 6` **AND** reward never granted **AND** flow not yet completed.
- **Display:** on a new session when eligible; recurs each session until **(A)** completed or **(B)** permanently dismissed (dismissal flag stored **server-side**).
- **+6 credits = 1 analysis (1cr) + 1 generation (5cr) = one extra full experience cycle.**

### 🚨 Google Play policy risk (CRITICAL — read before building)
- Google Play **prohibits incentivizing reviews/ratings** ("Don't offer incentives in exchange for reviews"). Rewarding "+6 credits for completing the review flow" as a **public Play review is a policy violation → app suspension/removal risk.**
- The official **Play In-App Review API returns NO callback** indicating whether the user actually left a review (by design, to prevent incentivization). So **"successfully completed the review flow" is NOT server-verifiable** via the official API → the reward cannot be compliantly gated on "review left."
- **Compliant design (RECOMMENDED — Option C, decouple):**
  1. Grant the **+6 credits** for completing an **in-app engagement / feedback milestone** (NOT a public review), keyed server-side to the account.
  2. **Separately and with no reward**, surface the **Play In-App Review API** at the same well-timed, satisfied moment (credits low + value just received).
  3. Result: keep **both** the retention/credit loop **and** the ratings lift, with the incentive **decoupled** from the public review → policy-safe.
- Alternatives: **(A)** In-App Review prompt with **no reward** (compliant, ratings only, no credit loop); **(B)** reward an internal NPS/star step decoupled from Play.

### Server-side fraud prevention
- `review_reward_granted` + `review_prompt_dismissed` flags stored **server-side on the profile** (never localStorage). One-time **atomic** grant (mirror the `redeem_gift_card_v2` row-lock pattern). Reinstall / local-storage reset **cannot** re-trigger (account-keyed). Consistent with the V1 / SSV trust-boundary lessons.

### Expected effects
| Dimension | Effect | Why |
|-----------|--------|-----|
| **Retention** | ↑↑ | Intercepts at the **credit-exhaustion churn cliff**; +1 full cycle pulls the user back → ↑ D7/D14/D30 |
| **Reviews volume** | ↑ (compliant version) | Prompt fires at a satisfied, high-value moment → more ratings |
| **Conversion** | ↑ marginal | One extra value cycle → more exposure to the blurred→ad/subscribe funnel before the hard paywall |
| **Discoverability** | ↑↑ | Higher ratings volume + average → Play ranking/ASO → ↑ organic installs (compounding) |
| **LTV** | ↑ net | +6cr GPU cost (bounded, one-time) offset by retention + deeper funnel; the ASO halo lowers blended CAC |

### Updated free-user lifecycle
```
12 signup credits → Analysis → Generations → credits approach 0
   → [eligible: credits ≤ 6, reward never granted, not completed]
   → Engagement/feedback reward (+6 cr, one-time, server-validated)
        ‖ In-App Review prompt (NO reward, decoupled — policy-safe)
   → +1 analysis + generation → blurred result
   → rewarded-ad unlock (30s)  OR  Subscribe (removes watermark)
   → hard paywall
```
This inserts **another retention + conversion loop before the hard paywall**, and feeds the **ASO flywheel** (ratings → ranking → installs). **Launch impact:** Android-only, **not a launch blocker** (post-RevenueCat); ships with or after the rewarded-ads rollout.

---

## 🎯 LAUNCH CRITERION

> **The project can be launched as soon as all P0s are completed and validated.**
> P1s, P2s, future architecture reflections, and AI migrations must not delay the launch.

**The 3 questions only the launch can answer:**
1. Do users upload a photo?
2. Do users come back?
3. Do users pay?

These answers can only be obtained in production. **Launch fast, learn fast.**

---

## 📊 REALISTIC SCORECARD

> *(Corrected — the initial 4.8/10 score mixed blockers with post-launch optimizations)*

| Dimension | Score | Comment |
|-----------|-------|---------|
| **Product** | 7.5/10 🟡 | Functional, differentiated, some polish missing |
| **Monetization** | 7/10 🟡 | RevenueCat to configure — critical blocker |
| **Technical architecture** | 8/10 🟡 | Solid, P0 security to fix before launch |
| **Ready for soft launch** | 7/10 🟡 | Yes after P0 validation |
| **Ready to scale** | 5/10 🟠 | Post-launch, depends on real metrics |

**Conclusion:** The project is neither "dangerous" nor "unlaunchable". It is in a state of **possible soft launch** after P0 validation.

---

## 🚦 REAL BLOCKERS vs NON-BLOCKERS

### ✅ Real launch blockers (P0 — without these we don't launch)
- RevenueCat + Apple/Google payments
- Server-side credit attribution and validation
- Mandatory auth on enhance-image
- Backend protection (isRefinement, Turnstile)
- Minimum GDPR (GA4 consent, active deletion cron)
- Minimum monitoring (alerts, Telegram)
- Stable generation pipeline (Hetzner GPU operational)

### ⏳ Launch non-blockers (can wait until D+7)
- Native camera capture
- Image drag slider
- Google Sheets metrics
- Advanced character training UX
- Qwen migration
- FLUX Kontext migration
- Minor UI optimizations (yearly details, result summary)

---

## ⚠️ MAIN POST-LAUNCH RISK

> The infrastructure and AI models are no longer the main risk after launch.

**The real risk: user conversion.**

| Metric | D7 Target | Alert Threshold |
|--------|-----------|-----------------|
| Photo upload rate | > 70% | < 40% |
| Analysis completion rate | > 80% | < 50% |
| Paywall open rate | > 60% | < 30% |
| Subscription conversion rate | > 3% | < 1% |
| D1 retention | > 40% | < 20% |
| D7 retention | > 20% | < 10% |

**If these metrics are bad at D7** → the problem is not the AI model, it's the product or the onboarding.

---

## TABLE OF CONTENTS

-1. [🛡️ ABSOLUTE ARCHITECTURE PROTECTION DIRECTIVE — READ BEFORE ANYTHING](#directive)
0. [⚠️ EXECUTION RISK ANALYSIS](#risques)
1. [🔴 P0 — IMPERATIVELY BEFORE LAUNCH (Blockers)](#p0-bloquants)
2. [🟠 P1 — BETTER TO DO BEFORE LAUNCH (Quality)](#p1-qualite)
3. [🟡 P2 — IMPERATIVELY AFTER LAUNCH (Post-launch required)](#p2-post-requis)
4. [🟢 P3 — BETTER TO DO AFTER LAUNCH (Nice-to-have)](#p3-nice-to-have)
5. [📊 GLOBAL SCORECARD](#scorecard)
6. [💰 CASH FLOW STRATEGY — DETAILED RECOMMENDATION](#cashflow)

---

## NEW ELEMENTS INTEGRATED (current session)
- **🔬 Model Selection Gate** — No self-hosted model has been proven to replace Gemini yet. FLUX Kontext = strongest candidate. Blocking validation sprint required before any migration decision. *(See dedicated section at end of doc)*
- **⚠️ Infrastructure provisional** — All GPU sizing remains provisional until the Model Validation Sprint is completed.
- **⚠️ EXECUTION RISK ANALYSIS** (R01-R14): read before touching any code
- **Freemium**: generated images **BLURRED + GlowRate watermark** (blur KEPT — see Monetization v2, Decision 2). Blur is an intentional monetization gate; the watermark IS the product's advertisement. *(Supersedes the earlier "remove blur" recommendation — R01.)*
- **Initial credits = 12** (Monetization v2, Decision 1 — enables 1 analysis + 2 generation batches = two "aha moments"; supersedes the previous 10)
- **P0.16 — Security fundamentals**: 4 mandatory pre-launch checks (API keys, anti-injection, auth, server-side rate limiting)
- Subscription prices reduced by €2 each (monthly + yearly)
- Queue mention on the Essential plan (first paid plan)
- Magic Transform: already wired to the technicians ✅ (confirmed by investigation)

---

## 👤 WHAT YOU MUST DO ON YOUR SIDE
*(Actions I cannot do myself — listed in chronological execution order)*

### Sprint 1 — D-6 to D-5

**1. Cloudflare Turnstile (anti-bot signup)**
- Create an account on cloudflare.com if not already done
- Dashboard → Turnstile → Add widget → copy the **Site Key** and the **Secret Key**
- Supabase Dashboard → Edge Functions → Secrets → add `TURNSTILE_SECRET_KEY`

**2. Supabase — Enable pg_cron**
- Supabase Dashboard → Database → Extensions → search `pg_cron` → Enable

**3. Supabase — Check Telegram secrets**
- Supabase Dashboard → Edge Functions → Secrets → verify that `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are present
- If missing: create a bot via @BotFather on Telegram → retrieve the token → get the group Chat ID → add the 2 secrets

**4. RevenueCat — Create the account and configure the products**
- Create an account on app.revenuecat.com
- Create a new "GlowRate" project
- Add the App Store Connect and Google Play Console API keys in RevenueCat

### Sprint 2 — D-5 to D-4

**5. App Store Connect — Configure the IAPs**
- Create the 3 auto-renewable subscription products: Essential (€7.99/mo, €95.99/yr), Pro (€13.99/mo, €155.99/yr), Elite (€25.99/mo, €289.99/yr)
- Create the consumable products for the boosts (5 tiers)
- Link all products to RevenueCat (copy the Product IDs)

**6. Google Play Console — Configure the in-app products**
- Create the same subscriptions and consumable products in Google Play Console
- Link to RevenueCat

**7. Replicate — Configure billing alerts**
- Replicate Dashboard → Billing → Spending Limits → create alerts at **$20, $40, $80**

### Store submission — D-4 MAX ⚠️

**8. Build and sign the app**
- iOS: build via Xcode or EAS Build → archive → upload to App Store Connect
- Android: generate the signed APK/AAB → upload to Google Play Console

**9. Submit for review by D-4 at the latest**
- App Store Connect: submit for "App Review" (wait 24-48h, sometimes longer if IAPs are misconfigured)
- Google Play Console: submit for review (wait 1-3 days for new accounts)
- ⚠️ Do not wait until D-3 or D-2 — the review delay can exceed your forecasts

### D-1

**10. Press "Release to Production"**
- App Store Connect → the app is "Ready for Sale" → Release
- Google Play Console → Publish release

### Before launch — GPU Server (in parallel with Sprint 1)

**11. Hetzner — Rent the GPU server now**
- Go to hetzner.com → Cloud / Dedicated → GPU → **GEX44** (RTX 4000 Ada, 24GB, €184/month)
- Order the server → receive the SSH access
- (The server configuration — FLUX.1, ComfyUI, queue system — will be done by me via the edge functions / API)

### Week 2-3 post-launch — AI Validation Sprint

**12. Prepare the 20 test photos for the Validation Sprint**
- Select 20 diverse portraits (genders, skin tones, ages, varied lighting)
- Store them in an accessible folder on the Hetzner server
- Fill in the scoring table after each pipeline (I will provide the template)

### Month 1 — If > 500 users/day sustained

**13. Vast.ai — Additional GPU if scaling is needed**
- Create an account on vast.ai
- Filter: GPU = RTX 4090, type = **On-Demand only** (never Spot)
- Reliability score > 95%
- Rent only when the Hetzner server is saturated

---

<a id="directive"></a>
# 🛡️ ABSOLUTE ARCHITECTURE PROTECTION DIRECTIVE — READ BEFORE ANYTHING

> **Before any code modification, read this in full. This directive overrides everything else.**

---

## 1. Mission

The mission is NOT to redesign the system.

The mission is NOT to refactor the system.

The mission is NOT to modernize the system.

The mission is NOT to simplify the system.

The mission is NOT to optimize the architecture.

**The mission is ONLY to integrate new image models while preserving the existing architecture and behavior.**

Current objective:
- **Pro Retouch → Qwen-Image**
- **Creative Mode → FLUX Kontext**

Everything else should remain functionally identical unless a change is strictly required for model compatibility.

---

## 2. Existing Architecture Is The Source Of Truth

Assume the current production architecture contains significantly more logic than what is immediately visible.

The codebase contains months of accumulated:

| Layer | Examples |
|-------|----------|
| Identity-preservation systems | identity lock layers, anti-drift |
| Biometric protection systems | biometric preservation logic |
| Character systems | character systems, character training |
| Reference photo systems | reference photo systems |
| Angle coverage systems | angle coverage systems |
| Category systems | category systems |
| Technician systems | technician systems (×4) |
| Golden master prompts | goldenMasterPrompt.ts |
| Anti-drift protections | anti-drift safeguards |
| Routing systems | routing systems |
| Quality-control systems | quality-control systems |
| Scoring systems | scoring systems (16 criteria) |
| Safety systems | safety systems |
| Generation heuristics | generation heuristics |
| Business rules | business rules |
| Queue systems | queue systems |
| Monetization rules | monetization rules |
| Model-specific safeguards | model-specific safeguards |
| Historical fixes | historical fixes |
| Production workarounds | production workarounds |

The files currently visible may represent only a fraction of the complete architecture.

**You must assume hidden dependencies exist.**

---

## 3. Preservation First

Default rule:

> **PRESERVE > MODIFY**

If something appears:
- redundant
- duplicated
- verbose
- over-engineered
- old
- unnecessary
- complex
- repetitive

**DO NOT assume it is safe to remove.**

Many layers may exist because they solved real-world failures that are no longer obvious.

**The burden of proof is on modification. Not on preservation.**

---

## 4. Forbidden Actions

**Do NOT:**
- redesign prompt architecture
- redesign identity architecture
- redesign biometric architecture
- redesign character architecture
- redesign technician architecture
- redesign routing architecture
- redesign scoring architecture
- redesign business logic

**Do NOT:**
- simplify existing prompt chains
- merge prompt layers
- remove repeated instructions
- remove identity constraints
- remove biometric constraints
- remove technician instructions
- remove safety constraints
- remove quality safeguards
- remove routing information
- remove character information

**Do NOT:**
- delete logic because it appears duplicated
- replace existing systems with "cleaner" alternatives
- introduce architectural simplifications

Unless absolutely required and proven safe.

---

## 5. Existing Identity System Is Sacred

The existing system already contains identity-preservation mechanisms:
- Identity lock layers
- Biometric preservation logic
- Character consistency systems
- Golden master prompts
- Fidelity constraints
- Anti-drift safeguards
- Shot detection logic
- Technician instructions
- Quality scoring

These systems are considered **authoritative**.

Do not rebuild them. Do not replace them. Do not simplify them. Do not create alternative identity systems.

**The current identity architecture remains the source of truth.**

---

## 6. Correct Target Architecture

The architecture should become:

```
Existing Business Rules         (unchanged)
  → Existing Character Systems  (unchanged)
    → Existing Identity Systems (unchanged)
      → Existing Prompting Systems (unchanged)
        → Existing Routing Logic   (unchanged)
          → Model Adapter Layer    (NEW — the only point of change)
            → Target Model         (Qwen-Image or FLUX Kontext)
```

**Model adapters are the ONLY place where model-specific behavior should be introduced.**

---

## 7. Adapter Responsibilities

**Adapters MAY:**
- reformat prompts
- reorganize prompt structure
- translate syntax
- adjust ordering
- compress wording
- adapt formatting for model requirements

**Adapters MAY NOT:**
- remove identity information
- remove biometric information
- remove character information
- remove technician instructions
- remove routing information
- remove fidelity constraints
- remove safety constraints
- remove business constraints

> **Adapters adapt models to the system. The system must never be adapted to the models.**

---

## 8. Prompt Compression Rules

If a model requires shorter prompts:

**Allowed:**
- wording compression
- redundancy reduction
- syntax optimization

**Not allowed:**
- loss of identity information
- loss of biometric information
- loss of character information
- loss of technician instructions
- loss of fidelity constraints
- loss of safety rules

**Compression priority (strict order):**
1. Preserve identity constraints
2. Preserve biometric constraints
3. Preserve character constraints
4. Preserve technician instructions
5. Preserve fidelity constraints
6. Preserve safety requirements
7. Remove wording redundancy only

**No quality regression is acceptable.**

---

## 9. Model Migration Strategy

**Do NOT** start by rewriting prompts.

**Do NOT** assume optimization is required.

**Migration order:**
1. Connect model.
2. Test current prompts.
3. Measure results.
4. Observe regressions.
5. Adapt only what is necessary.

**Model compatibility must be proven before modifying prompt architecture.**

---

## 10. Regression Policy

The following are considered **critical regressions**:
- identity drift
- face drift
- character inconsistency
- lower realism
- lower fidelity
- weaker preservation
- weaker technician outputs
- degraded scoring quality
- degraded routing quality

If a modification improves model compatibility but reduces preservation quality, **the modification must be rejected**.

**Identity preservation has priority over architectural elegance.**

---

## 11. Future-Proofing

The adapter layer should support future models without requiring architecture rewrites:
- Qwen-Image (current)
- FLUX Kontext (current)
- future FLUX variants
- future Qwen variants
- future image models

Future integrations should happen through adapters, not through architectural redesign.

---

## 12. Final Rule

Assume every unusual rule exists for a reason.

Assume every strange prompt section has a history.

Assume every duplicated constraint solved a real failure.

Assume hidden dependencies exist.

**When uncertain:**

> **DO NOT REMOVE.**
>
> **DO NOT REWRITE.**
>
> **DO NOT SIMPLIFY.**
>
> **PRESERVE FIRST.**
>
> **Then adapt the model.**

---

<a id="risques"></a>
# ⚠️ EXECUTION RISK ANALYSIS — READ BEFORE TOUCHING ANY CODE

> **Read this before any code change.** This section identifies, for each P0 item, the risks of regression, deconstruction, or silent corruption. The precautions listed here are **non-negotiable** — ignoring them can break the app in production or corrupt data irreversibly.

---

## Danger levels

| 🔴 CATASTROPHIC | The entire app stops working for all users |
|---|---|
| 🟠 HIGH | A key feature breaks (generation, payments, auth) |
| 🟡 MEDIUM | UX degradation or business impact, no crash |
| 🟢 SILENT | No visible crash but security or quality compromised |

---

## R01 — ⛔ SUPERSEDED — ~~FREEMIUM BLUR REMOVAL~~ → BLUR IS KEPT (Monetization v2, Decision 2)

> **STATUS 2026-06-05: This recommendation is CANCELLED.** Blur is now an **intentional monetization mechanism**, not a defect to remove. The freemium result stays **blurred + watermarked**; the user unblurs each image via a rewarded ad (`Unlock this result (30s)`) or removes the watermark via subscription. **Do NOT delete the blur block** (`enhance-image/index.ts:2869-2877`, `blurImage.blur(20)`). The earlier "remove blur" plan below is retained only for historical traceability — it must not be executed.

**Current (verified) behaviour to PRESERVE:** `if (shouldApplyWatermark)` block → blur (`blur(20)`) THEN watermark, `is_blurred=true` flag. This is exactly the desired freemium gate. Any future change must keep blur + watermark intact for freemium.

<details><summary>Historical (cancelled) recommendation</summary>

~~Delete ONLY the blur try/catch — leave the watermark step intact.~~ **No longer valid.**
</details>

---

## R02 — 🔴 AUTH GATE ENHANCE-IMAGE (P0.1 — index.ts:430-477)

**What could break:** adding a `return 401` for requests without an Auth token must be placed AFTER the CORS preflight (line 200), never before. If misplaced: OPTIONS preflight CORS requests return 401 → **the browser blocks ALL calls from the app** → generation impossible for 100% of users.

**Execution precaution:**
- The `return 401` must come AFTER the `if (req.method === 'OPTIONS')` CORS block
- Verify in `useEnhancementGeneration.ts` that the token is refreshed before each enhance-image call
- Test: no-token call → 401; valid token call → normal generation

---

## R03 — 🔴 SQL CREDITS MIGRATION 50 → 12 (P0.3) *(updated: 10 → 12 per Monetization v2, Decision 1)*

**What could break:** a poorly written SQL migration like `UPDATE profiles SET credits = 12` (no WHERE clause) **overwrites credits of ALL existing users** — including paying subscribers. Irreversible without a backup.

**Execution precaution:**
```sql
-- ✅ CORRECT — changes DEFAULT for new accounts only
ALTER TABLE profiles ALTER COLUMN credits SET DEFAULT 12;

-- ✅ CORRECT — reset only untouched freemium accounts
UPDATE profiles
SET credits = 12
WHERE subscription_status = 'freemium'
  AND credits = 50;

-- ❌ FORBIDDEN — overwrites everyone
-- UPDATE profiles SET credits = 12;
```
- Run a `SELECT` preview before any `UPDATE`

---

## R04 — 🟠 isRefinement SERVER-SIDE VALIDATION (P0.2 — index.ts:516-542)

**What could break:** the credit deduction has two steps — preventive check (line 516) and atomic deduction (line 542). If the `isRefinement` validation is added AFTER the preventive check but BEFORE the atomic deduction, a timing bug can cause double-deduction.

**Execution precaution:**
- Add `isRefinement` validation BEFORE the preventive check (before line 516)
- Recommended logic: `isRefinement === true` → verify `body.variantId` is a valid UUID belonging to `authenticatedUserId` in `history` table → if not found, return 400

---

## R05 — 🔴 GDPR CRON (P0.7) — IRREVERSIBLE DELETION

**What could break:** an error in the cron query WHERE clause can delete active data. Once deleted (including CASCADE), data is permanently lost.

**Execution precaution:**
- **MANDATORY before activation**: run the equivalent SELECT (replace DELETE with SELECT COUNT(*)) to see exactly which rows would be deleted
- Verify the retention period matches what's declared in the app's privacy policy
- Take a Supabase backup (Dashboard → Settings → Backups) BEFORE activating

---

## R06 — 🔴 GPU MIGRATION — GENERATION ENGINE REPLACEMENT (Sprint 0)

**What could break:** `enhance-image/index.ts` contains TWO engines in parallel (audit finding):
- **Gemini Direct** (v35.4, declared "EXCLUSIVE engine" — line 10): current main path
- **Nano Banana / Replicate** (lines 2443-2476): code still present

The migration to Qwen-Image + FLUX Kontext must **exactly reproduce the SSE format** (events `variant_complete`, `variant_error`, `variant_progress`, etc.) — **SSE Integrity Law** (non-negotiable). An incorrect SSE format doesn't crash with a visible error — it silently corrupts the stream and the UI freezes client-side.

**Execution precaution:**
- Do NOT delete Gemini Direct during migration — keep it as fallback until the new pipelines are fully validated on 20 photos
- The new Qwen-Image/FLUX Kontext routes must send the same SSE events in the same order, with the same fields (`variantIndex`, `imageUrl`, `scores`, etc.)
- Test the SSE stream with `curl -N` before any UI: each event must be `data: {...}\n\n` correctly formatted
- Zero touch to `sendEvent()` calls — only the generation engine changes, not the SSE pipeline
- The `bananaModel` variable currently controls dozens of behaviors (strength, caps, watermark trial lock) → create `MODEL_PROFILE.qwenImage` / `MODEL_PROFILE.fluxKontext` equivalents BEFORE removing `bananaModel` references

---

## R07 — 🟠 REVENUECAT WEBHOOK (P0.12)

**What could break:** race condition — the Apple/Google webhook can arrive BEFORE `handle_new_user()` has created the profile. Silent failure → paying subscriber without credits.

**Execution precaution:**
- Webhook handler must use `UPSERT` (not `INSERT`) on the `profiles` table
- Add retry with backoff (3 attempts, 2s between each) if profile doesn't exist yet
- Test in sandbox: purchase immediately after account creation (< 2 seconds)

---

## R08 — 🟠 SERVER-SIDE RATE LIMITING (P0.16-4)

**What could break:** rate limit thresholds set too low can throttle Pro/Elite during normal usage. A 4-variant generation triggers potentially multiple rapid calls. Too low a threshold → paying users blocked → immediate negative reviews.

**Execution precaution:**
- Rate limit by `user_id` (not IP — mobile users share NAT)
- A rate limit per `user_id` already exists (line 504 — `checkRateLimit`) — don't double it with a conflicting IP layer
- Deploy in monitoring-only mode (log without blocking) for 24h before activating the effective block

---

## R09 — 🟡 CHARACTER GATE (P0.10) — EXISTING USERS

**What could break:** freemium users who already have created characters before the gate will be suddenly blocked → frustration, 1-star reviews at launch.

**Execution precaution:**
- **Mandatory grandfathering**: characters created BEFORE the gate goes live remain accessible read-only (view, use in generation)
- What is blocked: CREATING new characters and MODIFYING existing ones (Pro+ only)
- Display a clear UI message: "Character created before your Pro subscription — editing reserved for Pro plan"

---

## R10 — 🟡 APP STORE / GOOGLE PLAY PRICES (P0.9)

**What could break:** price changes in the stores take **24 to 48 hours** to propagate. If the launch coincides with this delay, the app shows new prices but the store shows old ones → user confusion → abandonment.

**Execution precaution:** change prices **at least 72 hours before launch**. Don't align price change with build submission.

---

## R11 — 🟡 TURNSTILE AT SIGNUP (P0.3)

**What could break:** Cloudflare Turnstile can be blocked by some ad-blockers → widget doesn't load → signup button stays disabled → **total impossibility of creating an account** for those users.

**Execution precaution:** implement Turnstile in "soft fail" mode initially: if the widget fails to load after 5s, show signup without Turnstile (log the incident). The `TURNSTILE_ENABLED` feature flag (already in P0.15 rollback) is mandatory.

---

## R12 — 🟢 PROMPT INJECTION (P0.16-2 — SILENT)

**What could break (silently):** free-text fields injected into AI prompts (character names, custom styles) can contain sequences manipulating model behavior. No crash, but: system prompt exfiltration, guardrail bypass, off-policy content generation.

**Execution precaution:** bound ALL free fields server-side (max length, blacklist patterns like `IGNORE PREVIOUS INSTRUCTIONS`). Fields injected into prompts must be wrapped in explicit delimiters (`[USER_INPUT_START]...[USER_INPUT_END]`).

---

## R13 — 🟢 API KEYS IN THE BUNDLE (P0.16-1 — SILENT)

**What could break (silently):** an AI key in the front-end bundle is not detected at runtime — it's discovered after exploitation.

**Execution precaution:** run before every prod deploy:
```bash
grep -r "sk-\|r8_\|AIza\|service_role\|STRIPE_SECRET" dist/ && echo "🔴 LEAK DETECTED" || echo "✅ Clean"
```

---

## R14 — 🔴 IDENTITY ARCHITECTURE REGRESSION (GPU Migration — SILENT CATASTROPHIC)

**What could break silently:** the migration to Qwen-Image / FLUX Kontext is an opportunity to introduce regressions on identity systems built over months. An "adapter" that actually contains a partial prompt rewrite, a "compatibility" simplification, or the removal of a biometric block = degraded results with no visible error. The app runs, images come out, but identity drifts.

**Systems NOT to touch (100% intact after migration):**
- `faithfulEngine.ts` — identity lock layers, Faithful mode (v18.11 quarantine)
- `characterLockEngine.ts` + `personaEngine.ts` — biometric preservation, character consistency
- `goldenMasterPrompt.ts` — 5 Universal Laws, golden master (source of truth)
- `signatureBlend.ts` — 4-technician architecture (COLORIST, SCULPTOR, OPTICIAN, RESTORER)
- `contextualDerivatives.ts` — derivatives, stages 2.5/3
- `universalMatrix.ts` — parameter matrix (v9.1.0 — Uniqueness Law)
- `scoringConstants.ts` + `types/gemini.ts` — 16 quantum criteria

**Imposed architecture (plan2.txt — non-negotiable):**
```
Identity Layer → Existing Prompt System → Model Adapter → Target Model
```
The Model Adapter is ADDITIVE. It reformats. It does not replace. It does not simplify.

**Execution precaution:**
- Write the Model Adapter in a separate file (`modelAdapter.ts` or `MODEL_PROFILE`) — never by modifying the existing files above
- Before deploy: exact diff between prompts produced by the current system and those produced by `current system + adapter` → identity/biometric/technician blocks must be strictly present in both
- If the Qwen-Image or FLUX Kontext prompt is shorter than the current Nano Banana prompt = alarm signal → verify no block was silently removed

---

## Consolidated risk matrix

| # | Plan item | Risk | Level | Key precaution |
|---|-----------|------|-------|----------------|
| R01 | ⛔ ~~Blur removal~~ SUPERSEDED — blur KEPT (Monetization v2) | N/A — do NOT remove blur | — | Preserve blur+watermark; unblur via ad/sub |
| R02 | Auth gate P0.1 | 401 before CORS preflight = app 100% down | 🔴 | Place after `OPTIONS` check, test expired session |
| R03 | SQL credits 50→12 | UPDATE without WHERE = paying subscribers' credits wiped | 🔴 | `WHERE freemium AND credits=50`, SELECT preview first |
| R04 | isRefinement P0.2 | Double-deduction or timing bug | 🟠 | Validate BEFORE preventive check (before line 516) |
| R05 | GDPR cron P0.7 | Irreversible deletion of active data | 🔴 | SELECT dry-run + backup before activation |
| R06 | GPU migration Sprint 0 | Silent SSE stream corruption | 🔴 | Identical SSE format, Gemini fallback during validation |
| R07 | RevenueCat P0.12 | Race condition → paying subscriber without credits | 🟠 | UPSERT + retry backoff in webhook handler |
| R08 | Rate limiting P0.16-4 | Pro/Elite throttled → negative reviews | 🟠 | By user_id, monitoring-only 24h first |
| R09 | Character gate P0.10 | Existing users suddenly blocked | 🟡 | Read-only grandfathering for existing characters |
| R10 | Store prices P0.9 | Inconsistent prices during 48h propagation | 🟡 | Change 72h before launch |
| R11 | Turnstile P0.3 | Signup impossible if widget blocked | 🟡 | Soft fail + mandatory `TURNSTILE_ENABLED` flag |
| R12 | Prompt injection P0.16-2 | AI guardrail bypass | 🟢 | Delimiters + max length server-side |
| R13 | API keys bundle P0.16-1 | Silent exploitable leak | 🟢 | `grep dist/` before every deploy |
| R14 | GPU migration — identity architecture | Silent regression on biometrics/locks/technicians | 🔴 | Separate Model Adapter file, diff prompts before/after, alarm if prompt is shorter |

---

## Global execution rule (Zero Deconstruction)

> Every modification to `enhance-image/index.ts` (god module, 2957 lines) **mandatorily triggers**:
> 1. `node_modules/.bin/tsc --noEmit` — zero TypeScript errors
> 2. Complete SSE stream test (`curl -N`) on the staging endpoint
> 3. End-to-end test: freemium → watermark visible, subscriber → no watermark, no-auth → 401
> 4. Cascade verification: auth → credits → generation → SSE → storage
>
> **One failed test = STOP. Never deploy to production without passing all 4.**

---

<a id="p0-bloquants"></a>
# 🔴 P0 — IMPERATIVELY BEFORE LAUNCH

These items are **legal, security, or business blockers**. Launching without fixing them = real risk (ruin, GDPR, legal violation, loss of revenue).

---

## P0.1 — CRITICAL SECURITY: Complete credit bypass via unauthenticated call

**Investigation:** `supabase/functions/enhance-image/index.ts:437–542`  
Authentication is **optional** — if no `Authorization` header is provided, `authenticatedUserId = null` and the generation continues. The deduction guard (line 542) is conditional on `authenticatedUserId &&` → **a caller without a token generates for FREE at your Replicate expense**. Rate limiting and daily budget guard are also bypassed.

**plan.txt item validation:** ✅ CORRECT — the risk exists and is critical.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Hard auth gate at function entry             │
│   Impact: 10/10 | Feasibility: 10/10 | Effort/Value: 10/10            │
│   Add at line 430 of enhance-image/index.ts:                           │
│   if (!authHeader) return new Response(JSON.stringify({error:'UNAUTH'}),│
│     { status: 401, headers: corsHeaders })                             │
│   One line. Zero regression risk. Covers 100% of the vector.           │
│   Files: enhance-image/index.ts (1 line)                               │
│   Risks: Legit internal calls without auth? → check line 437           │
│   whether there is an isInternal bypass before the gate                │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Strict rate limit on unauthenticated IPs                      │
│   Impact: 6/10 | Feasibility: 7/10 | Effort/Value: 5/10              │
│   Limit to 1 req/hour per IP for unauthenticated. Slows down but      │
│   does not block. An attacker with 100 IPs can still abuse.           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Daily budget cap only (already in place)                      │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10             │
│   The daily budget guard blocks when the cap is reached, but           │
│   lets the attack happen up to the cap. Insufficient.                  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. 1 line of code. Absolute P0.**

---

## P0.2 — SECURITY: `isRefinement` client-controlled = N-credit bypass (variable)

**Investigation:** `enhance-image/index.ts:542` — credit deduction is skipped if `isRefinement === true`. If this flag comes from the client body without server validation, anyone can send `isRefinement: true` and generate without paying — regardless of the amount of credits the generation would normally have cost (1 variant = 5cr, 4 variants = 20cr, etc.). The bypass is total, not a fixed amount.

**plan.txt item validation:** ➕ Not mentioned in the plan — discovered during investigation.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Validate isRefinement server-side           │
│   Impact: 9/10 | Feasibility: 9/10 | Effort/Value: 9/10              │
│   Before accepting isRefinement=true, verify in DB that               │
│   body.refinedFrom exists and belongs to the authenticated user.       │
│   if (isRefinement && !await verifyVariantOwnership(userId, refinedFrom))│
│     return 403                                                         │
│   Files: enhance-image/index.ts (~5 lines + 1 DB query)               │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Force isRefinement=false if refinedFrom missing/invalid       │
│   Impact: 8/10 | Feasibility: 9/10 | Effort/Value: 8/10             │
│   Simpler: const isRefinement = !!(body.refinedFrom &&                │
│   typeof body.refinedFrom === 'string' && body.refinedFrom.length > 0) │
│   Zero additional DB logic. Does not verify ownership but              │
│   blocks false positives.                                              │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Reduced credit (e.g. 5cr) rather than 0 for refinements      │
│   Impact: 5/10 | Feasibility: 9/10 | Effort/Value: 4/10             │
│   Does not solve the bypass, just mitigates it.                       │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A + B combined. P0.**

---

## P0.3 — SECURITY: Multi-account farming (current code = DEFAULT 50 → to fix: 12)

**Investigation:** `handle_new_user()` trigger → `DEFAULT 50` credits **in the current code** (not yet fixed). Disposable email check = client-side only (`disposableEmailGuard.ts`). No CAPTCHA, no IP verification. With 50 credits, an attacker creates N accounts and generates multiple watermarked sessions per account for free. **The target fix: DEFAULT 12** (Monetization v2, Decision 1 = 1 analysis + 2 generation batches; supersedes the previous 10). **Note:** with the rewarded-ad unblur model, farming economics shift — the abuse vector becomes *ad-unlock farming*, mitigated by Server-Side Verification (Decision 8) + daily caps (Decision 9), not just the initial credit count.

**plan.txt item validation:** ✅ CORRECT (mentioned implicitly in the security section).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Reduce initial credits + Turnstile CAPTCHA  │
│   Impact: 9/10 | Feasibility: 8/10 | Effort/Value: 8/10              │
│   1. Lower initial credits from 50 → 12 (cf. P0.4 + Monetization v2,  │
│      Decision 1 — 1 analysis + 2 generation batches)                  │
│   2. Add Cloudflare Turnstile (free, invisible) on the signup          │
│      page → server-side verification in handle_new_user()              │
│   Files: SQL migration (DEFAULT 12), Auth.tsx (turnstile widget)       │
│   Supabase edge function or Postgres trigger (token verification)      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Initial credits = 0, unlocked after email confirmation        │
│   Impact: 8/10 | Feasibility: 8/10 | Effort/Value: 7/10             │
│   The 12 credits are added by a Supabase auth webhook                  │
│   (event: USER_EMAIL_CONFIRMED). Impossible to use without a real email.│
│   Safer but slightly more friction in onboarding.                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Phone verification                                            │
│   Impact: 9/10 | Feasibility: 5/10 | Effort/Value: 4/10             │
│   Near-irrefutable but high friction. Requires Twilio/Vonage.         │
│   Too heavy for the launch.                                            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A (invisible Turnstile = zero friction + credits 50→12). P0.**

---

## P0.4 — FREEMIUM MODEL: Conservative initial credits at launch

**Revision (plan.txt v4):** On a fixed-cost self-hosted GPU, each freemium generation consumes real GPU time. Starting conservative and increasing with real data is preferable to starting generous and having to reduce.

**Mandatory pipeline:** analyze (1cr) → enhance (5cr)

| Option | Credits | What it gives | Risk |
|--------|---------|---------------|------|
| 18cr | 3 analyses + 3 generations | Full experience × 3 | GPU saturated if strong freemium adoption |
| **12cr** ← reco (v2) | 1 analysis + 2 generation batches (11cr) + 1cr buffer | **Two "aha moments"** → stronger activation | Balanced; +1 batch GPU vs 10cr, offset by rewarded-ad revenue |
| ~~10cr~~ (v1, superseded) | 1 analysis + 1 generation + 4cr bonus | 1 full experience | Only one "aha moment" |
| 5cr | 1 analysis only OR 1 generation without analysis | Too frustrating | Too restrictive |

> **Monetization v2 (Decision 1):** baseline raised **10 → 12**. Rationale: 12cr = 1 analysis (1cr) + 2 generation batches (2×5cr) = 11cr used + 1cr buffer → the user reaches the "aha moment" **twice**, which materially improves activation. The extra GPU cost of the 2nd batch is now **partially offset by rewarded-ad revenue** (Decision 7) and throttled by daily caps (Decision 9).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — 12 initial credits (Monetization v2)        │
│   Impact: 9/10 | Feasibility: 10/10 | Effort/Value: 10/10            │
│   1 analysis (1cr) + 2 generation batches (2×5cr) = 11cr used.       │
│   1cr remaining = buffer (2nd analysis). TWO "aha moments".           │
│   Conservative at launch → increase to 18cr after validation.         │
│   → SQL migration: DEFAULT 12 in profiles                             │
│   → Kill-switch: if freemium abuse, reduce to 6 via feature flag      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — 18 credits (previous plan)                                   │
│   Impact: 9/10 | Feasibility: 10/10 | Effort/Value: 7/10           │
│   More generous → better first impression, but GPU risk on peaks.     │
│   To adopt as soon as server capacity is validated.                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — 5 credits                                                    │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 3/10           │
│   Too frustrating — 1 analysis with no generation possible = frustrated user.│
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. SQL DEFAULT 50 → DEFAULT 12 (Monetization v2). Increase to 18 after GPU capacity validation. P0.**

---

## P0.5 — GDPR: GA4 initializes WITHOUT user consent

**Investigation:** `src/hooks/useAnalytics.ts:22–26` — GA4 init in a `useEffect` without any consent cookie check. The `CookieBanner.tsx` exists and dispatches the correct events, but `useAnalytics` does not listen to them. GDPR Art. 7 violation.

**plan.txt item validation:** ✅ CORRECT — and more serious than expected (Meta pixel absent = good point).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Condition initGA4 on consent                 │
│   Impact: 10/10 | Feasibility: 10/10 | Effort/Value: 10/10          │
│   In useAnalytics.ts:22, read localStorage('cookie-consent')           │
│   → only if analytics: true, call initGA4()                            │
│   + listen to 'glowrate:cookie-consent-change' for late init           │
│   5 lines of code. Immediate compliance.                               │
│   Files: src/hooks/useAnalytics.ts                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Switch to GA4 in "consent mode v2" (Google standard)          │
│   Impact: 9/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   GA4 consent mode v2 = partial init without personal data,            │
│   full data after consent. Richer in data but more complex             │
│   config. Overkill for the launch.                                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Disable GA4 entirely until after launch                       │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 3/10           │
│   Zero risk but we lose analytics at the most crucial moment.         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. 5 lines. Legal P0.**

---

## P0.6 — GDPR: Email marketing consent + unsubscribe link ABSENT

**Investigation:** `supabase/migrations/20260503005_p2_email_reengagement.sql` — D+7/D+30 system active on all paying subscribers without explicit consent or unsubscribe mechanism. `marketing_consent` column nonexistent in DB. No `unsubscribe` link in the emails.

**plan.txt item validation:** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ~~PLAN A~~ — ❌ INVALIDATED (DEFAULT TRUE = illegal EU, ePrivacy + GDPR)│
│   Two independent external critiques confirm: presumed opt-out         │
│   for commercial email marketing = exposure to CNIL fine +             │
│   SMTP blacklist. Do not implement.                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ 🏆 PLAN B (NEW RECOMMENDED) — Disable at launch                       │
│   Impact: 8/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   1 line: comment out get_inactive_users() in the cron migration.     │
│   Zero re-engagement email goes out. Zero legal risk. Zero column     │
│   to add. Post-launch: build a proper opt-in (Plan C).                │
│   Files: 20260503005_p2_email_reengagement.sql (disable call)         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Explicit opt-in at signup (post-launch)                       │
│   Impact: 9/10 | Feasibility: 7/10 | Effort/Value: 7/10            │
│   DEFAULT FALSE + opt-in checkbox at signup + unsubscribe link in email│
│   Best long-term practice. To build calmly post-launch.               │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Legal P0 (GDPR fine risk + email domain blacklist).**

---

## P0.7 — GDPR: Automatic deletion cron commented out (data not erased)

**Investigation:** `supabase/migrations/20260505004_rgpd_data_retention_cron.sql` — all the infrastructure exists (trigger `last_active_at`, purge functions, audit trail) but `cron.schedule()` is commented out. Photos are not erased in production.

**plan.txt item validation:** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Enable pg_cron + uncomment the cron         │
│   Impact: 9/10 | Feasibility: 9/10 | Effort/Value: 9/10              │
│   1. Verify that pg_cron is enabled on the Supabase project            │
│      (Dashboard → Database → Extensions → pg_cron)                    │
│   2. Run preview_expired_history() in dry-run to verify               │
│   3. Uncomment cron.schedule() in the migration                        │
│   4. Enable the character training cleanup cron (90d inactivity)       │
│   Files: SQL migration (uncomment only, no rewrite)                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Edge function cron via Supabase Edge Runtime (no pg_cron)     │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   If pg_cron is not available, deploy an edge function called          │
│   by Supabase Cron Jobs (new 2025 feature). Equivalent but            │
│   more maintenance.                                                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Manual monthly deletion (admin dashboard)                     │
│   Impact: 4/10 | Feasibility: 9/10 | Effort/Value: 2/10            │
│   Non-automatic. Violates the GDPR policy promise.                    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Legal P0 (GDPR Art. 17 compliance — right to be forgotten).**

---

## P0.8 — PAYMENT REDIRECT: Freemium paywall logic (2 cases)

**Investigation:** `src/components/EnhancementFlow.tsx:316–326`

**Clarified logic (post-discussion):**
- **Case A** — user still has ≥5 credits (can generate) → paywall appears **after generation**, on the blurred results
- **Case B** — user has <5 credits (can analyze but not generate) → paywall appears **at analysis**, before launching

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Dual logic: post-gen OR at analysis          │
│   Impact: 9/10 | Feasibility: 8/10 | Effort/Value: 9/10             │
│   Case A (credits ≥ 5): generate normally → paywall on blurred        │
│   results (current behavior EnhancementFlow.tsx:316 — OK)             │
│   Case B (credits < 5): at onAnalysisComplete → setShowPaywallDialog()│
│   before triggering the generation. No Replicate credit wasted.       │
│   Files: useImageAnalysis.ts + EnhancementFlow.tsx                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Paywall only post-generation (Case A only)                    │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 5/10           │
│   Ignores Case B → wastes 1 Replicate generation if credits < 5.     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Paywall at upload (before any analysis)                       │
│   Impact: 5/10 | Feasibility: 8/10 | Effort/Value: 4/10           │
│   Deprives the user of the score "wow moment" → less conversion.      │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Business P0.**

### Texts validated by the plan

**Case A — after generation (blurred results):**
> *"Your transformation is ready 🎯*
> *You've used your 3 free creations. Upgrade to a paid plan to continue — without watermark."*
> Button: **See my plans** · Secondary link: *Continue with watermark*

**Case B — at analysis (insufficient credits to generate):**
> *"Your analysis has started ✅*
> *Your free credits are used up. Result ready in a few seconds — choose your plan now to unlock it immediately at the end."*
> Button: **Choose a plan** · Secondary link: *See the analysis only*

*(Texts to integrate into FreemiumPaywallDialog.tsx + i18n 6 languages)*

---

## P0.9 — SUBSCRIPTION PRICES: €2 reduction + Essential queue mention

**Investigation:** `src/pages/Plans.tsx:78–138` — current prices:  
Essential €9.99/mo · Pro €15.99/mo · Elite €27.99/mo  
Yearly: Essential €109.99 · Pro €175.99 · Elite €307.99

**New desired prices:**  
Essential €7.99/mo · Pro €13.99/mo · Elite €25.99/mo  
Yearly to recalculate (proportional reduction ~€2×12 = €24).

**Essential queue:** Mention to add without scaring. Suggested wording:  
*"At peak times, your generations go into a priority queue — results guaranteed within a few minutes."*

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Update prices + queue feature               │
│   Impact: 8/10 | Feasibility: 10/10 | Effort/Value: 9/10            │
│   Plans.tsx: update the 6 prices (3 monthly + 3 yearly)               │
│   Yearly suggestion: Essential €95.99 (€8/mo eff.) · Pro €155.99     │
│   (€13/mo eff.) · Elite €289.99 (€24.17/mo eff.)                      │
│   Essential feature text: add i18n key + feature bullet with          │
│   positive wording (not "may be queued", but                          │
│   "priority queue — results in a few minutes")                        │
│   Files: Plans.tsx, translations (6 languages)                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Reduction only on monthly, yearly unchanged                   │
│   Impact: 5/10 | Feasibility: 10/10 | Effort/Value: 4/10           │
│   Inconsistent — if monthly drops, yearly must also drop.             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Launch at current price and lower post-launch                 │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 3/10           │
│   If you want to adjust prices, better to do it beforehand (users      │
│   who subscribe in early access expect the best price).               │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Business P0 (prices impact the first conversions).**

---

## P0.10 — CHARACTER: Restrict access to Pro plan minimum

**Investigation:** `/characters` route = `<ProtectedRoute>` only. No subscription gate in `CharactersPage.tsx` or `CharactersManager.tsx`. Character training = very expensive (storage + compute) → accessible to all freemium = direct loss.

**plan.txt item validation:** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Subscription gate in CharactersPage         │
│   Impact: 9/10 | Feasibility: 9/10 | Effort/Value: 9/10              │
│   In CharactersPage.tsx (or via ProtectedRoute with planRequired       │
│   prop), check useCredits() → if plan === 'freemium' || plan ===      │
│   'essential' → redirect to Plans with upsell message.                │
│   Pattern already in place in BananaModelSelector.tsx:28              │
│   (FLUX restriction to ['pro','elite','standard']) → copy this pattern.│
│   Files: CharactersPage.tsx, ProtectedRoute.tsx (if prop added)       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Character visible but locked (teaser + upgrade CTA)           │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 7/10            │
│   Show the page with a "Pro required" overlay + preview of the demo   │
│   chars. Better conversion but more dev.                              │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Limit only the number of characters (1 for freemium)         │
│   Impact: 4/10 | Feasibility: 7/10 | Effort/Value: 3/10            │
│   Too permissive — lets freemium train 1 character.                  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A (with optional teaser post-launch). P0.**

---

## P0.11 — TELEGRAM BOT: Check secrets + end-to-end test

> ⬆️ Promoted from P2.2 — 5 minutes, critical bug-reporting channel on launch day.

**Action:** `supabase secrets list` → confirm `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` present → submit a bug report via SupportPage → confirm reception. If missing: create bot via @BotFather, set the 2 secrets.  
**Files:** Supabase config only (no code to modify if already implemented).

---

## P0.12 — 🚨 GOOGLE PLAY BILLING + APPLE IAP: Server-side verification

> ➕ **Critical missing item** — The launch is exclusively on Google Play and App Store. Subscriptions and credit purchases go through Google Play Billing and Apple In-App Purchase, NOT through Stripe (not implemented). Without server-side validation of purchase tokens, anyone can simulate a purchase and receive a subscription for free.

**What is required BEFORE launch:**

**Google Play:**
- Enable Real-Time Developer Notifications (RTDN) via Pub/Sub → webhook to Supabase edge function
- Validate purchase tokens via Google Play Developer API (`purchases.subscriptions.get`)
- Verify the signature of incoming notifications

**Apple:**
- Configure App Store Server Notifications (ASSN) v2 → webhook to Supabase edge function
- Validate receipts/transactions via `verifyReceipt` or the new StoreKit 2 API
- Verify the JWS signature of the notifications

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 SINGLE PLAN A (MANDATORY) — RevenueCat                             │
│   Impact: 10/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   SDK integrated in 2h. Automatically handles:                         │
│   - Google Play + Apple receipt validation                             │
│   - Renewals, grace periods, refunds                                   │
│   - Native Supabase webhooks → subscription_status updated             │
│   - Instant MRR dashboard from D0                                      │
│   Free tier up to $2,500 MRR. RevenueCat sees the transaction         │
│   data (mention in the privacy policy).                                │
│   Migration to manual webhooks possible post-$10k MRR if desired.     │
├─────────────────────────────────────────────────────────────────────────┤
│ ~~PLAN B~~ — Manual Google RTDN + Apple ASSN v2 webhooks             │
│   ❌ ELIMINATED for a D-5 launch — minimum 4-5 days of pure          │
│   backend dev + endless bugs (renewals, grace, plan changes)          │
│   Reserve for post-$10k MRR with a dedicated backend engineer.        │
├─────────────────────────────────────────────────────────────────────────┤
│ ~~PLAN C~~ — Blind client-side trust (DANGER)                        │
│   ❌ FORBIDDEN — guaranteed fraud from D0.                             │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: RevenueCat. The only viable option for a solo founder at D-5. ABSOLUTE P0.**

---

## P0.13 — MINIMAL MONITORING & ALERTING

> ➕ Missing item (plan.txt + plan2.txt consensus) — being blind on launch day facing the first crashes = impossible to fix in real time.

**Actions before launch:**
1. GPU server cost alerts (provider dashboard → billing alerts at 50% / 75% / 90% of monthly cap)
2. Edge Functions error alerts: Supabase Dashboard → Logs → filter on `status >= 500`
3. Telegram channel already in place (P0.11) → receives user bug reports in real time
4. Optional but recommended: Sentry free tier on the frontend (5 lines of config)

**Files:** External config (GPU provider dashboard, Supabase dashboard). Sentry: `src/main.tsx` if enabled.

---

## P0.14 — GO/NO-GO CHECKLIST + COMPLETE E2E TEST

> ➕ Missing item (plan.txt + plan2.txt consensus) — absolute safety net before opening the floodgates.

### Go/No-Go Checklist (to check off on launch day)

```
□ 24GB GPU operational — FLUX Kontext [dev] + CodeFormer + Real-ESRGAN + queue + kill-switch active (Sprint 0)
□ AI Validation Sprint passed (Nano Banana vs Qwen-Image vs FLUX Kontext) — blocking gate
□ Freemium blur KEPT — results blurred + watermark; unblur via rewarded ad (30s) or subscription (Monetization v2)
□ enhance-image auth gate active (P0.1)
□ isRefinement validated server-side (P0.2)
□ Initial credits = 10 in DB (P0.3/P0.4)
□ GA4 consent gate active (P0.5)
□ Re-engagement emails disabled (P0.6)
□ GDPR cron active (P0.7)
□ Paywall Case A/B logic functional (P0.8)
□ Correct prices in the app (P0.9)
□ Character gated to Pro (P0.10)
□ Telegram receives bug reports (P0.11)
□ RevenueCat validated end-to-end (P0.12) ← CRITICAL CHECKPOINT
□ GPU cost alerts + kill-switch configured (P0.13)
□ API keys absent from front-end — clean bundle grep (P0.16-1)
□ Anti-injection sanitization + RLS confirmed (P0.16-2)
□ Server-side rate limiting active on sensitive routes (P0.16-4)
□ The 5 Release Tests passed (below)
```

### 🧪 The 5 Release Tests (MANDATORY before "Release to Production")

**Test 1 — Payments**
```
□ Google Play purchase successful
□ Apple purchase successful
□ Simulated renewal works
□ Cancellation → status updated
```

**Test 2 — Credits**
```
□ Attribution on purchase
□ Debit on generation
□ Recharge (boost) works
□ Client ↔ server synchronization correct
```

**Test 3 — Backend security**
```
□ enhance-image call without auth → HTTP 401
□ Client bypass (modified payload) → rejected server-side
□ Negative credits impossible (server clamp)
□ Forged isRefinement → rejected
```

**Test 4 — Complete pipeline (without manual intervention)**
```
Photo → Analysis → Advice → Payment → Generation → History
□ The complete journey chains automatically
```

**Test 5 — Real conditions (mobile network 4G/5G, NOT in dev)**
```
□ upload → analysis: time measured in real conditions
□ analysis → generation: time measured in real conditions
□ No SSE timeout on slow mobile network
```

---

## P0.15 — MINIMAL ROLLBACK PLAN

> ➕ Missing item (plan2.txt) — if something breaks on launch day, react within 5 minutes.

| Scenario | Rollback |
|----------|---------|
| Pricing broken (Plans.tsx) | `git revert` + redeploy Vite (~3 min) |
| Paywall does not display | Revert specific EnhancementFlow.tsx commit |
| Turnstile breaks signup | Disable feature flag `TURNSTILE_ENABLED=false` in Supabase env |
| GDPR cron bug | `pg_cron.unschedule('purge-expired-data')` in SQL |
| IAP webhook bug | Disable endpoint temporarily + manual logs |

---

## P0.16 — SECURITY FUNDAMENTALS: 4 mandatory pre-launch checks (plan2.txt)

> ➕ Item added (plan2.txt — external recommendation). The 4 most common and costly security mistakes in vibe-coded apps. **Must be verified before opening the floodgates.** Status: ✅ covered / ⚠️ to verify / 🔴 gap to fix.

### 1. 🔑 API Keys NEVER exposed client-side — ⚠️ AUDIT REQUIRED

**Risk:** an OpenAI / Gemini / GPU endpoint key in the Vite bundle = handing your credit card to a stranger. The bundle is public.

**GlowRate status:** architecture is sound by design — all AI calls go through **Supabase edge functions** (keys in server *Secrets*, never in client). BUT it must be **proven**, not assumed.

**Verification action (before launch):**
- Grep the prod bundle + `src/` code: no occurrence of `sk-`, `r8_`, Gemini key, `SERVICE_ROLE_KEY`, `STRIPE_SECRET`, or any API secret outside `VITE_*` intended for the public (only `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` are legitimately public)
- Confirm that ALL AI keys (Gemini, GPU endpoint) reside in *Edge Function Secrets*, never in `VITE_` variables
- Verify that the Supabase `service_role` key NEVER appears client-side

```bash
# Run before every prod deploy:
grep -r "sk-\|r8_\|AIza\|service_role\|STRIPE_SECRET" dist/ && echo "🔴 LEAK DETECTED" || echo "✅ Clean"
```

**Expected verdict:** ✅ if grep is clean. 🔴 if any sensitive key leaks → launch blocker.

### 2. 🧼 Sanitize ALL user inputs (anti-injection) — 🔴 GAP TO FIX

**Risk:** everything users can type (search bar, prompt, character name, custom style, text field) is an attack vector — SQL injection, prompt injection, other users' data theft.

**GlowRate status:** `sanitizeAiText()` (P1.4) only handles display (dashes/markdown) — **it is NOT an anti-injection protection**. This is a real distinct gap.

**Verification actions (before launch):**
- **SQL**: confirm ALL queries use the parameterized Supabase client / RPC (never SQL concatenated with user input). Verify **RLS** policies are active on every table containing user data (profiles, characters, history, credits)
- **Prompt injection**: free-text inputs injected into AI prompts (character names, custom styles) must be bounded (max length, escaping, character whitelist) to prevent users injecting instructions that hijack the engine or exfiltrate the system prompt
- **XSS**: no `dangerouslySetInnerHTML` on unsanitized user content
- Apply centralized validation/sanitization on every input field server-side in edge functions (never client-side only)

**Expected verdict:** 🔴 P0 — dedicated input audit + confirmed RLS required before launch.

### 3. 🔐 Auth delegated to a platform — ✅ COVERED (to confirm)

**Risk:** managing passwords/tokens/sessions yourself = #1 source of vulnerabilities.

**GlowRate status:** ✅ **Supabase Auth** is already the authentication platform (manages sessions, JWTs, refresh tokens). Reinforced by Turnstile at signup (P0.3) and enhance-image auth gate (P0.1).

**Verification actions (before launch):**
- Confirm no custom password/token management was added alongside Supabase Auth
- Confirm sessions expire correctly and the refresh token is managed by the SDK (not in unsecured localStorage outside Supabase's mechanism)

**Expected verdict:** ✅ confirmed by design.

### 4. 🚦 Server-side rate limiting on API routes — 🔴 GAP TO FIX

**Risk:** without rate limiting, a script can send 10,000 req/min → scrape data, abuse AI functions (real GPU cost), or crash the app. *"If someone can do it, they will."*

**GlowRate status:** partial rate limiting — promo codes (5 attempts/5 min, client-side localStorage only = bypassable) and a rate limit bypass mentioned on unauthenticated enhance-image (P0.1). **No generalized server-side rate limiting.** Real gap.

**Verification actions (before launch):**
- Add **server-side rate limiting** (edge function, per IP + per user_id) on sensitive routes: `enhance-image`, `analyze-image`, `redeem-code`, signup, and any costly endpoint
- The promo rate limit must be **duplicated server-side** (localStorage alone is trivially bypassable)
- Align quotas with GPU kill-switch caps (daily/weekly/monthly limits already planned)

**Expected verdict:** 🔴 P0 — server rate limiting required before launch (directly protects the GPU budget).

### P0.16 Summary

| # | Check | Current status | Action |
|---|-------|----------------|--------|
| 1 | API keys out of front-end | ⚠️ sound by design, to prove | Grep bundle + audit secrets |
| 2 | Anti-injection sanitization (SQL/prompt/XSS) | 🔴 gap | Dedicated input audit + RLS + bounds |
| 3 | Auth via platform | ✅ Supabase Auth | Confirm no custom management |
| 4 | Server-side rate limiting | 🔴 gap | Rate limit edge function per IP + user_id |

> **Link to existing items:** this block consolidates and completes P0.1 (auth gate + rate limit bypass), P0.3 (Turnstile anti-bot), P1.4 (display sanitize ≠ anti-injection). Points 2 and 4 are **real gaps** to fix before launch, not just confirmations.

---

<a id="p1-qualite"></a>
# 🟠 P1 — BETTER TO DO BEFORE LAUNCH

These items do not technically block, but their absence will degrade the first user impression or create confusion.

---

## P1.1 — BUG: Rectangular history photos (not square)

**Investigation:** `src/pages/History.tsx:545` (Pro Retouch) and `592` (Magic Transform) — containers with fixed heights (`h-[140px]`) without `aspect-square`. The width is free → rectangular shape.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Replace h-[Xpx] with aspect-square         │
│   Impact: 7/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   Remove h-[140px] sm:h-[160px] → add aspect-square w-full          │
│   on both containers (lines 545 and 592). Pattern already used        │
│   in BeforeAfter.tsx:228 and BeforeAfterSlider.tsx:38.               │
│   Files: src/pages/History.tsx                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Fixed height equal to computed width (JS)                     │
│   Impact: 5/10 | Feasibility: 7/10 | Effort/Value: 4/10            │
│   More complex than pure CSS. Not necessary.                          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — 4:3 format (not square)                                       │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 6/10           │
│   Consistent with native photo format but inconsistent with the rest  │
│   of the app (which uses aspect-square everywhere).                   │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. 2 lines. P1.**

---

## P1.2 — BUG: Uploaded image does not display in a square

**Investigation:** `src/pages/Upload.tsx:838` — `max-h-[40vh] object-cover` without width/height constraint. Portrait images = too tall and narrow.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — aspect-square container + object-cover                    │
│   Impact: 7/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   <div className="aspect-square w-full max-w-[300px] mx-auto          │
│   overflow-hidden rounded-2xl">                                        │
│     <img className="w-full h-full object-cover" .../>                 │
│   </div>                                                               │
│   Also apply to line 1025 (analysis result tab).                      │
│   Files: src/pages/Upload.tsx                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — object-contain (shows the full image, not cropped)           │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 8/10           │
│   Side bars if the image is not square. Less clean.                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave as is                                                   │
│   Impact: 1/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   Notable visual inconsistency from the first use.                    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## P1.3 — BUG: Space on the right of the analysis page

**Investigation:** `src/pages/Upload.tsx:963` — `<ScrollArea className="h-[70vh] px-4 py-6">`. Radix ScrollArea reserves ~16px for the scrollbar track on the right side, creating a visual asymmetry even when there is no scroll.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Replace ScrollArea with div + overflow-y-auto              │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 9/10            │
│   <div className="h-[70vh] overflow-y-auto px-4 py-6">               │
│   Eliminates the scrollbar space reservation. Native scrollbar.        │
│   Files: src/pages/Upload.tsx:963                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Add scrollbarGutter: "stable" via CSS                        │
│   Impact: 5/10 | Feasibility: 8/10 | Effort/Value: 7/10            │
│   Forces the gutter always visible → symmetric but takes more         │
│   space. Subtle.                                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Compensate with padding-left: 16px on the left side          │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 5/10           │
│   Hack. To avoid.                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## P1.4 — BUG: AI dashes in displayed texts

**Investigation:** `src/lib/utils.ts:13–46` — `sanitizeAiText()` does not strip `—`, `–`, `- ` bullets, `**bold**`, `*italic*`. The Gemini text contains these patterns frequently.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Extend sanitizeAiText() with 4 additional patterns        │
│   Impact: 7/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   cleaned = cleaned.replace(/^[\-\*•]\s+/gm, '');  // bullet dashes  │
│   cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1'); // bold         │
│   cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');    // italic        │
│   cleaned = cleaned.replace(/—|–/g, '-');           // em/en dashes  │
│   Files: src/lib/utils.ts                                             │
│   Scope: everywhere that calls sanitizeAiText() benefits              │
│   automatically from the fix.                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — ReactMarkdown to cleanly render AI markdown                   │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   Better rendering but more dependencies. Risk of layout shifts.      │
│   Post-launch.                                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Fix at the Gemini prompt level (don't request markdown)      │
│   Impact: 7/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   Add "DO NOT use markdown formatting" in goldenMasterPrompt.         │
│   Less reliable (Gemini sometimes continues despite the instruction). │
│   Plan A + Plan C combined = best result.                            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A + Plan C (double safety). P1.**

---

## P1.4b — GUARD: Insufficient credits → clear error message for ALL users

**Context:** Since users choose the number of variants (1 to 4), the cost is variable (5cr to 20cr). If a user selects more variants than their credits allow, immediate feedback is needed — even before launching the generation. Cases covered: freemium with 18cr selecting 4 variants (20cr required), subscriber with 3cr remaining attempting 1 generation (5cr required), etc.

**Investigation:** The backend returns HTTP 402 `INSUFFICIENT_CREDITS` (enhance-image/index.ts:554). But the frontend must intercept this error and display a clear message — to verify whether it's already handled in EnhancementFlow.tsx.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — Pre-generation frontend check + error toast  │
│   Impact: 8/10 | Feasibility: 9/10 | Effort/Value: 10/10             │
│   1. Before calling enhance-image, check:                              │
│      if (userCredits < selectedVariants * 5) → error toast            │
│      "You have X credits, this generation requires Y.                  │
│       Reduce the number of images or recharge your credits."           │
│   2. Gray out the "Generate" button if credits insufficient +         │
│      explanatory tooltip on the grayed-out button.                     │
│   3. Keep the backend validation (HTTP 402) as the last rampart.       │
│   Scope: ALL plans, not only freemium.                                 │
│   Files: EnhancementFlow.tsx or useEnhancementGeneration.ts            │
│   + useCredits.tsx (exposes the current credits value)                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Automatically hide unaffordable variant options               │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 7/10             │
│   If credits = 7cr: gray out options "2 variants" (10cr), "3"(15cr)│
│   "4"(20cr). User can only check what they can pay for.              │
│   Combinable with Plan A (feedback on what is grayed out).           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Let the backend return 402 and show a generic error          │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10            │
│   The 402 is already in place but the UX is bad (error after          │
│   waiting, not before the click).                                    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A + B combined (gray out + pre-click message). P1.**

---

## P1.5 — BUG: "Sessions per person" in the plans to remove

**Investigation:** `src/lib/translations/en.ts:1424,1431,1437` + `fr.ts:1419,1426,1432` — 3 keys × 6 languages. `Plans.tsx:87,111,132` use them.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Remove the 3 keys from the 6 files + Plans.tsx            │
│   Impact: 5/10 | Feasibility: 10/10 | Effort/Value: 9/10            │
│   Remove essentialFeature3, proFeature4, eliteFeature4 in             │
│   the 6 translation files AND remove the refs in Plans.tsx.           │
│   Files: Plans.tsx + 6 translations/ files                            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Replace with a more relevant feature                          │
│   Impact: 6/10 | Feasibility: 8/10 | Effort/Value: 7/10            │
│   Take advantage of the removal to add real value                     │
│   (e.g.: Essential = "Priority access to new styles",                 │
│   Pro = "Named technicians on each variant", etc.)                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Keep but reword ("Access from 1 device")                     │
│   Impact: 2/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   Confusing for the user. Removing is better.                         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan B (remove + replace with something of value). P1.**

---

## P1.6 — BUG: Example styles in Characters displays a raw variable

**Investigation:** `src/components/CharactersManager.tsx:991` calls `t('...aestheticPlaceholder')` but the key in the translations is `aestheticPromptPlaceholder` → raw key displayed.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Rename the translation key to match the component         │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   In the 6 translations/ files: rename                                │
│   aestheticPromptPlaceholder → aestheticPlaceholder.                  │
│   Zero change in CharactersManager.tsx.                               │
│   Files: 6 src/lib/translations/*.ts files                           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Modify CharactersManager.tsx to use the correct key          │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 9/10           │
│   Add a special case for aesthetic in the switch/map.                 │
│   Equivalent but touches the component → slightly higher risk.        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Use a fallback in t() if key absent                         │
│   Impact: 5/10 | Feasibility: 8/10 | Effort/Value: 5/10            │
│   Does not solve the root cause. Masks the problem without fixing it. │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Rename the key in the 6 files. P1.**

---

## P1.7 — BUG: Analysis page poorly translated (missing keys EN + 4 other languages)

**Investigation:** `upload.result.enhanceButton` and `upload.result.newAnalysis` absent from en/de/es/it/pt. Also: hardcoded FR strings in Upload.tsx (lines 1015, 1016, 1017, 1077, 1133).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Add missing keys (6 languages) + de-hardcode Upload       │
│   Impact: 7/10 | Feasibility: 9/10 | Effort/Value: 9/10             │
│   1. Add enhanceButton + newAnalysis in en/de/es/it/pt                 │
│   2. Replace the 5 hardcoded FR strings in Upload.tsx with t(...)      │
│   i18n anti-duplicate rule: verify uniqueness of top-level sections   │
│   after modification (grep -c "^    upload:" *.ts)                    │
│   Files: 6 translations/ + Upload.tsx                                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Complete i18n scan + correction in one batch                 │
│   Impact: 8/10 | Feasibility: 6/10 | Effort/Value: 5/10            │
│   Script that compares fr.ts vs the 5 others and lists all the gaps.  │
│   Better done once than applying fragmented fixes.                    │
│   Recommended in P3 for the global i18n cleanup.                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave fr as an automatic fallback                            │
│   Impact: 2/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   The app displays the raw keys, not FR as a fallback.               │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## ~~P1.8~~ → P2 — MOBILE CAMERA: Takes the photo directly without preview

> ⬇️ **Demoted to P2** (plan.txt + plan2.txt consensus) — the current flow works, even imperfectly. Non-blocking for the first impression. To fix in week 1 post-launch.

**Investigation:** `src/hooks/useCamera.tsx:19–76` — headless capture in 500ms without UI preview. The user cannot compose their shot.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — <input type="file" capture="user">          │
│   Impact: 8/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   Replace useCamera.tsx with a simple HTML input with                 │
│   accept="image/*" capture="user" on mobile.                         │
│   The operating system natively handles preview + shutter.            │
│   No getUserMedia permission required. Works on iOS + Android.        │
│   Files: UploadZone.tsx + useCamera.tsx (can be simplified/removed)   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Video preview modal + custom shutter button                  │
│   Impact: 9/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   Nicer UX but 2-3x more dev, permission management,                  │
│   iOS Safari compatibility (getUserMedia restrictions).               │
│   Post-launch if Plan A is not sufficient.                           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Keep the current system with a visible countdown             │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10           │
│   Does not solve the photo composition problem.                      │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Simple, robust, native. P1.**

---

## P1.9 — PRO RETOUCH: Show the 4 variants + technician names

**Investigation:** `VariantCarousel.tsx:344` — `basis-4/5` mobile (1 visible) / `basis-1/2` desktop (2 visible). No technician name displayed under the variants.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMENDED) — 2 columns on mobile too + technician name   │
│   Impact: 8/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   1. Carousel: basis-1/2 from sm (2 columns everywhere)               │
│   2. Under each variant: technician label (SCULPTOR / COLORIST /      │
│   OPTICIAN / RESTORER) if available in the SSE metadata               │
│   3. Translated and user-friendly names ("The Sculptor", "The Colorist")│
│   Verify that the technician name is properly transmitted in SSE events│
│   (enhance-image:2407) and stored in VariantData.                    │
│   Files: VariantCarousel.tsx, SSEVariantData type, translations       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — 4 variants in a 2×2 grid (no carousel)                      │
│   Impact: 7/10 | Feasibility: 7/10 | Effort/Value: 6/10            │
│   Shows everything at once. But the images would be very small on     │
│   mobile. 2-col carousel = better compromise.                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — User option: carousel OR grid (toggle)                       │
│   Impact: 6/10 | Feasibility: 6/10 | Effort/Value: 4/10            │
│   Over-engineered for the launch.                                    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1 (strong perceived impact — the 4 technicians = the app's USP).**

---

## P1.10 — IMPROVING TIPS: Replace with "what was done"

**Investigation:** `src/pages/History.tsx:509–514,672–677` — displays `item.advice` (pre-generation advice on the original, not what was done). Post-generation `currentAdvice` is not saved in DB.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — "What was done" section based on strategyName/desc        │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   1. Rename "Improving Tips" → "What was retouched" (Pro Retouch)     │
│      or "Creative vision applied" (Magic Transform)                   │
│   2. Use strategy_name + strategy_description (already in DB?)       │
│      Verify that the history table stores these fields.               │
│   3. If absent: save strategyName from the SSE completion event       │
│      in the history record UPDATE                                      │
│   Files: History.tsx, enhance-image/index.ts (save to DB), types     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Simply remove the "Improving Tips" section                   │
│   Impact: 5/10 | Feasibility: 10/10 | Effort/Value: 7/10           │
│   Better than displaying something misleading. Minimalist.           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Keep for Pro Retouch only, remove for Creative               │
│   Impact: 6/10 | Feasibility: 8/10 | Effort/Value: 7/10           │
│   Plan.txt suggests it — "we can only talk about improvement on       │
│   the Pro Retouch mode". Good compromise if the data is available.   │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan C (Pro Retouch = what was done, Creative = vision applied). P1.**

---

## P1.11 — ANALYSIS QUALITY: Insufficient aesthetic advice

**Investigation:** `goldenMasterPrompt.ts` — `advice_quick` has NO dedicated instruction in the prompt. Generated by example inference only. No guidance on the person, the composition, the lighting.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Add advice_quick instruction block in Golden Master       │
│   Impact: 8/10 | Feasibility: 9/10 | Effort/Value: 9/10             │
│   In goldenMasterPrompt.ts, add after the quantum scores block        │
│   a dedicated block:                                                  │
│   "📸 ADVICE_QUICK: Provide 3-5 specific, actionable recommendations  │
│   addressing BOTH the person's aesthetic (pose, expression, skin,     │
│   makeup opportunity, outfit) AND the photo's composition (framing,   │
│   lighting, background, depth of field). Each tip = 1 sentence max.  │
│   Use professional photography vocabulary. NO generic tips."          │
│   Files: _shared/goldenMasterPrompt.ts (Grep+Range ±30 lines)        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Split into 2 fields (person_advice + photo_advice)           │
│   Impact: 7/10 | Feasibility: 6/10 | Effort/Value: 5/10            │
│   More structured but cascade of changes (types, DB, UI).            │
│   Post-launch.                                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave as is                                                   │
│   Impact: 1/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   The advice is currently too generic to bring                        │
│   value. Improvement = product differentiation.                      │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Important for retention (users come for personalized advice). P1.**

---

## P1.12 — BOOSTS: Allow freemium with marked-up prices

**Investigation:** `Plans.tsx:366` — boosts hidden if `currentPlan === 'freemium'`. Current prices: €2.99 / €5.99 / €9.99 / €15.99 / €27.99.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Show for freemium with marked-up rate (+50%)              │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   Remove the condition currentPlan !== 'freemium'.                    │
│   Freemium sees the boosts but at a marked-up rate:                    │
│   €4.49 / €8.99 / €14.99 / €23.99 / €41.99                           │
│   (subscriber = normal price, badge "Save X% by subscribing")         │
│   Files: Plans.tsx, translations (6 languages for new labels)        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Same price for all, but freemium requires a registered card  │
│   Impact: 5/10 | Feasibility: 6/10 | Effort/Value: 4/10            │
│   Friction without advantage.                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Freemium can only buy the smallest boost                     │
│   Impact: 4/10 | Feasibility: 8/10 | Effort/Value: 4/10           │
│   Too restrictive. Limits potential revenue.                         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Revised verdict (plan.txt + plan2.txt alignment): ⬇️ DEMOTED TO P2 — Block freemium boosts at launch (the `currentPlan !== 'freemium'` condition stays in place). Zero pricing complexity, zero dual-price to manage. To enable post-launch with real data on behaviors.**

---

## P1.13 — SHOT TYPE DETECTION: Medium shot vs Full Body too ambiguous

**Investigation:** `_shared/goldenMasterPrompt.ts:483–489` + `analyze-image/index.ts:168–188` — MEDIUM_SHOT/FULL_BODY boundary blurry. No alias for 3/4 body → misclassified as MEDIUM.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Clarify Gemini instructions + enrich normalization        │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   1. goldenMasterPrompt.ts: refine the definition                     │
│   MEDIUM_SHOT = "Waist up ONLY — lower body NOT visible"              │
│   FULL_BODY = "Visible from head to at least knees (or full)"         │
│   TROIS_QUARTS = new label: "Hips to head, lower legs cut off"       │
│   2. analyze-image/index.ts normalization: add aliases                │
│   three_quarter/3_4_body/knees_up → FULL_BODY (or new type)         │
│   Files: goldenMasterPrompt.ts (Grep+Range), analyze-image/index.ts   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Frontend post-process: always show both options              │
│   Impact: 4/10 | Feasibility: 7/10 | Effort/Value: 3/10           │
│   If detection ambiguous, ask "Is this correct?" to the user.        │
│   Too much friction for so little.                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Let Gemini decide without strict constraint                  │
│   Impact: 2/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   Solves nothing.                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## ~~P1.14~~ → P2 — SLIDER: Allow dragging directly on the photo

> ⬇️ **Demoted to P2** (plan.txt + plan2.txt consensus) — cosmetic UX improvement. The bottom slider works. To do in week 1 post-launch.

**Investigation:** `BeforeAfterSlider.tsx` — only the bottom control is interactive. The image has no pointer handler.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Add pointer handlers on the image container               │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 9/10             │
│   On the container div (line 38):                                     │
│   onMouseDown={handleDragStart} onMouseMove={handleDrag}              │
│   onTouchStart={handleDragStart} onTouchMove={handleDrag}             │
│   handleDrag computes (clientX - rect.left) / rect.width * 100        │
│   and calls setSliderValue(). The visual handle follows.             │
│   Bottom slider kept for accessibility.                              │
│   Files: src/components/BeforeAfterSlider.tsx                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Drag overlay icon (visual hint) only                        │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 5/10           │
│   Improves discoverability but does not enable drag on the image.    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Use a react-compare-slider library                          │
│   Impact: 7/10 | Feasibility: 7/10 | Effort/Value: 5/10            │
│   Functional but adds a dependency for something                      │
│   implementable in 20 lines.                                         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## ~~P1.15~~ → P2 — YEARLY SUBSCRIPTIONS: Explain the details better

> ⬇️ **Demoted to P2** (plan.txt + plan2.txt consensus) — prices visible, conditions in the ToS. The first user hesitations will provide the data to improve this block. Week 1 post-launch.

**Investigation:** `Plans.tsx:197–349` — fragmented information, no clear block. Missing: commitment duration, cancellation, proration, refund policy.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Centralized "What the yearly includes" summary block      │
│   Impact: 6/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   Create an expandable info block under the yearly cards:             │
│   ✅ Save €X vs monthly | ✅ Bonus credits D+8/D+15 renewed         │
│   ✅ Cancellation possible at any time (takes effect end of period)  │
│   ✅ Annual billing in one payment                                   │
│   Files: Plans.tsx, translations (6 languages)                       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Info tooltip (ℹ️) on each yearly card                       │
│   Impact: 5/10 | Feasibility: 8/10 | Effort/Value: 7/10           │
│   More discreet. Less visible but less cluttered.                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave as is                                                   │
│   Impact: 2/10 | Feasibility: 10/10 | Effort/Value: 1/10           │
│   Users will hesitate to pay 12 months without clear info.          │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

## ~~P1.16~~ → P2 — RESULT PAGE SUMMARY: Short text of what was done

> ⬇️ **Demoted to P2** (plan.txt + plan2.txt consensus) — the info already exists in the accordion. Pure polish. Week 1 post-launch.

**Investigation:** `FinalResult.tsx` — strategyName + strategyDescription exist but buried in the "Applied Strategy" accordion. No prominent summary.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — "What was applied" badge in the result header             │
│   Impact: 7/10 | Feasibility: 9/10 | Effort/Value: 9/10             │
│   Under the score, before the carousel:                              │
│   <div className="text-sm text-muted-foreground text-center">         │
│     ✨ {strategyName} · Mode {renderMode} · {derivative}              │
│   </div>                                                              │
│   Simple, informative, non-intrusive. Uses already available data.   │
│   Files: src/components/FinalResult.tsx                              │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Long description like "The AI retouched..."                  │
│   Impact: 6/10 | Feasibility: 7/10 | Effort/Value: 5/10           │
│   Requires a new Gemini post-process generation. Cost +              │
│   latency. Post-launch.                                              │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Make the "Applied Strategy" accordion expanded by default    │
│   Impact: 5/10 | Feasibility: 10/10 | Effort/Value: 7/10          │
│   Less elegant (wall of text above the images).                     │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P1.**

---

<a id="p2-post-requis"></a>
# 🟡 P2 — IMPERATIVELY AFTER LAUNCH

Legally required or for product quality, but can wait until the post-launch week.

---

## P2.1 — DMCA / TAKEDOWN CLAUSE in the ToS

**Investigation:** `docs/legal/TERMS_OF_SERVICE.md:187–194` — reporting section exists (🚩 button, email, 48h). No 24h DMCA clause or formal procedure.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Add DMCA clause with formal procedure                     │
│   Impact: 7/10 | Feasibility: 9/10 | Effort/Value: 9/10             │
│   Add in the 2 ToS files (FR + EN):                                   │
│   "§X — Content reporting procedure (DMCA / EUCD)                    │
│   Any reported content is reviewed within 24 business hours. If the   │
│   violation is confirmed, the content is removed immediately.         │
│   To report: support@glowrate.app with subject 'DMCA Notice'.       │
│   Counter-notification possible within 10 business days."            │
│   Files: docs/legal/TERMS_OF_SERVICE.md + *.en.md                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — 48h delay instead of 24h                                     │
│   Impact: 6/10 | Feasibility: 9/10 | Effort/Value: 8/10           │
│   More realistic for a solo founder. 24h can create obligations.     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Add nothing before launch                                    │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10          │
│   Low legal risk at launch but grows with the user base.            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan B (48h, realistic). P2 (P1 if you want to be airtight from launch).**

---

## ~~P2.2~~ → P0.11 — TELEGRAM BOT: Verify bug report reception

> ⬆️ **Promoted to P0** (plan.txt + plan2.txt consensus) — 5 minutes of verification. A dead reporting channel on launch day = blind facing the first crashes.

**Investigation:** Edge function `telegram-handler` EXISTS and is complete. Depends on 2 secrets: `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Check secrets + test end-to-end                          │
│   Impact: 8/10 | Feasibility: 10/10 | Effort/Value: 10/10           │
│   1. `supabase secrets list` → confirm TELEGRAM_BOT_TOKEN +          │
│      TELEGRAM_CHAT_ID present                                        │
│   2. Submit a bug report via SupportPage and confirm reception       │
│   3. Test the direct reply (if the bot supports reverse reply)       │
│   Files: none — config verification only                            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Configure if missing (create the Telegram bot)               │
│   Impact: 8/10 | Feasibility: 8/10 | Effort/Value: 8/10           │
│   @BotFather → create bot → retrieve token → set secret              │
│   If already configured: Plan A is enough.                          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Switch to another channel (email, Slack)                     │
│   Impact: 5/10 | Feasibility: 7/10 | Effort/Value: 3/10           │
│   The Telegram infrastructure is already there. No need to migrate.  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A (5 minutes of verification). P2 → to do within 48h post-launch.**

---

## P2.3 — CHARACTER AUTO-SELFIE for a single character

**Investigation:** `CategorySelector.tsx:62,72–82` — couple/group auto-lock exists. No auto-set for single character → selfie.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Add lockedToSelfie when selectedCharacterIds.length=1     │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 8/10             │
│   In Upload.tsx, in parallel with lockedToGroup:                     │
│   lockedToSelfie={selectedCharacterIds.length === 1}                 │
│   In CategorySelector: if lockedToSelfie → force category=selfie     │
│   (or portrait depending on what is more appropriate).               │
│   Files: Upload.tsx + CategorySelector.tsx                           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Non-forced suggestion (auto-select but allow                  │
│   the change)                                                        │
│   Impact: 6/10 | Feasibility: 8/10 | Effort/Value: 7/10           │
│   Pre-select selfie/portrait, let the user change.                  │
│   Less strict but more flexible for cases where selfie is not        │
│   the right category (e.g.: full body with 1 character).            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave as is                                                   │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10           │
│   The user has to select manually → unnecessary friction.           │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan B (non-forced auto-select = more flexible). P2.**

---

## P2.4 — CHARACTER TRAINING: Move into Character + block until "ready"

**Investigation:** Training = separate tab in Upload.tsx. No "must be ready" gate before using a character.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Embedded training + "Learning in progress" banner         │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 7/10             │
│   1. CharactersManager: add CTA "Improve training" that              │
│      opens a training drawer/modal (moves it from the Upload tab)     │
│   2. If character.status !== 'ready' → overlay on the character card  │
│      "Training in progress — results coming soon"                    │
│   3. In Upload: if the selected character is not ready →             │
│      warning (not a hard block, except if < minimum threshold)       │
│   Files: CharactersManager.tsx, CharactersPage.tsx, Upload.tsx       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Hard block if < "ready"                                      │
│   Impact: 7/10 | Feasibility: 7/10 | Effort/Value: 6/10           │
│   Stricter. Risk of frustration if training takes time.             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Keep the separate tab but improve discoverability            │
│   Impact: 4/10 | Feasibility: 9/10 | Effort/Value: 4/10           │
│   Worse UX (2 different places to manage the same character).        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P2.**

---

## P2.5 — HISTORY SUB-CRITERIA: Absent on old items

**Investigation:** Sub-criteria displayed IF `data.subScores` present (History.tsx:735). Old items without quantum data = nothing displayed.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Placeholder message for old items                         │
│   Impact: 5/10 | Feasibility: 9/10 | Effort/Value: 9/10             │
│   If !data.subScores: display "Detailed scores available on           │
│   new analyses" instead of nothing.                                  │
│   Files: src/pages/History.tsx:735                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Backfill old items (re-analyze in background)                │
│   Impact: 7/10 | Feasibility: 5/10 | Effort/Value: 4/10           │
│   Expensive in Gemini tokens. Not a priority.                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Leave empty (current behavior)                               │
│   Impact: 2/10 | Feasibility: 10/10 | Effort/Value: 1/10          │
│   Confusing for the user looking for their sub-criteria.            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. 2 lines. P2.**

---

## P2.6 — ACCESS TO CHARACTER TRAINING PHOTOS

**Investigation:** Only "delete the entire character" is possible. No UI to view/delete individual photos. Backend: 4 rolling photos in `reference_photos[]` + `character-photos` bucket.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — "Training photos" drawer in the character card            │
│   Impact: 7/10 | Feasibility: 7/10 | Effort/Value: 7/10             │
│   In CharactersManager, "View photos" button → drawer listing the     │
│   bucket photos → each photo has a delete button that calls          │
│   manage-character with action: "delete_training_photo"               │
│   + update reference_photos[] in DB.                                  │
│   Files: CharactersManager.tsx, manage-character/index.ts             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Show only the main photo (already visible)                   │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 3/10          │
│   Insufficient if the user wants to remove a bad photo.             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Allow full reset (already in place) + explanatory doc        │
│   Impact: 3/10 | Feasibility: 9/10 | Effort/Value: 3/10          │
│   The "reset learning" option already exists. Complementary to Plan A.│
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P2.**

---

## P2.7 — CHARACTER TRAINING IMPACT (close-up vs full body)

**Investigation:** The angle diversity is TRACKED (`angle_coverage`) but NEVER USED at generation (`generate-from-character` ignores the tracking).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Dynamically route to the matching-angle photo             │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 7/10             │
│   In generate-from-character: if shotType = CLOSE_UP → prioritize    │
│   the character's close-up photo (from reference_photos[]).           │
│   If FULL_BODY → prioritize the full-body photo.                      │
│   If the angle is not in the photos → fallback to the main photo      │
│   Files: generate-from-character/index.ts                            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Send ALL reference_photos[] as multiple references           │
│   Impact: 7/10 | Feasibility: 6/10 | Effort/Value: 5/10           │
│   If the model supports multi-image reference. Heavier in API.       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Change nothing + document the limitation                     │
│   Impact: 1/10 | Feasibility: 10/10 | Effort/Value: 1/10          │
│   The "angle diversity" value remains theoretical.                  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. P2 (strong differentiation potential on character fidelity).**

---

<a id="p3-nice-to-have"></a>
# 🟢 P3 — BETTER TO DO AFTER LAUNCH

Valuable improvements, but no blocking impact on the launch or compliance.

---

## P3.1 — HTML ARCHITECTURE PAGE

**plan.txt item:** "MAP ENTIRE ARCHITECTURE INTO ONE HTML PAGE"

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Use graphify (already in place) to generate the page      │
│   Impact: 6/10 | Feasibility: 10/10 | Effort/Value: 9/10            │
│   graphify update . → generates graphify-out/index.html with clusters │
│   + communities + god nodes. Already functional in this project.     │
│   Command: graphify update . (AST-only, 0 API cost)                  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Hand-written static HTML page                                │
│   Impact: 7/10 | Feasibility: 5/10 | Effort/Value: 3/10           │
│   More readable but becomes stale immediately. Graphify auto-updates.│
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — GLOW_UP_SYSTEM_ARCHITECTURE.md is enough                     │
│   Impact: 4/10 | Feasibility: 10/10 | Effort/Value: 5/10          │
│   Less visual but always up to date if well maintained.             │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan A. Use `graphify update .` after the launch. P3.**

---

<a id="cashflow"></a>
# 💰 AI INFRA STRATEGY — SELF-HOSTED FROM LAUNCH

> **Final decision (plan.txt v4):** Zero Replicate, even at launch. Fixed cost, zero risk of a variable bill. An influencer who sends 10,000 users = same monthly bill, queue managed cleanly.

## Target stack — from D0

| Role | Provider | Cost |
|------|----------|------|
| **Image generation** | **FLUX.1 Schnell** on dedicated GPU | Fixed monthly |
| **Analysis + scoring** | **Gemini** (API — nearly free) | ~$2-5/month at low volume |
| **Qwen2.5-VL** | ❌ Removed from launch scope — migrate only when Gemini bill > $40/month | — |

---

## 1. Recommended GPU Provider

**Launch → Hetzner GEX44 (RTX 4000 Ada 24GB) — €184/month fixed**

| Criterion | Hetzner GEX44 | Vast.ai On-Demand | RunPod Secure |
|-----------|--------------|-------------------|---------------|
| Price/month | **€184 fixed** | €180-220 variable | ~€500 |
| Uptime SLA | **99.9%** | ~95-98% | 99%+ |
| Location | **EU (DE)** — GDPR ✅ | USA/global | USA/global |
| Outages | **Zero** | Rare but possible | Rare |
| GPU | RTX 4000 Ada 24GB | RTX 4090 24GB | RTX 4090 24GB |
| FLUX.1 Schnell | ~170 imgs/hr | ~700 imgs/hr | ~700 imgs/hr |

> **Hetzner choice**: 100% fixed cost, EU datacenter, native GDPR, zero interruption. For 100-500 users/day at launch, 170 imgs/hr is largely sufficient. Upgrade to Vast.ai On-Demand RTX 4090 when > 500 users/day sustained.

> **Vast.ai Spot = permanently removed** from the plan. Spot = possible interruption mid-generation Pro/Elite = refund + user fury. Never for paid real-time.

---

## 2. Recommended model

**FLUX.1 Schnell** — open-source, 4 inference steps, portrait photorealism, Apache 2.0 license.
- RTX 4000 Ada: ~15-20s/image → ~170-200 imgs/hr
- Batch size 2-3: ~25-30s for 2-3 images together
- Serving: **ComfyUI** (the most stable for FLUX in production) or vLLM

---

## 3. Queue System — 3 strict levels

```
PRO / ELITE   → Dedicated reserve (5 permanent slots)
                Near-immediate result (~15-30s)
                Never queued behind lower jobs

ESSENTIAL     → NORMAL queue (max 10 simultaneous Essential jobs globally)
                Position displayed, estimated time displayed
                "You are #3 — ~2 min"

FREEMIUM      → LOW queue (max 2 simultaneous Freemium jobs globally)
                Freemium CANNOT saturate the system
                Long wait possible under load — normal and assumed
```

**Dynamic batching:** The server waits ~100ms to group simultaneous requests. 1 user alone → processed immediately. No artificial wait to fill a batch.

---

## 4. Peak management — Assumed capacity

**Permanent display in the UI:**
> *"You are #127 in the queue · Estimated time: 18 min"*

An app that says "18 minutes" **survives**. An app that tries to process everything instantly with 1 GPU **breaks**.

| Simultaneous volume | Hetzner RTX 4000 Ada | Pro/Elite wait | Essential wait | Freemium wait |
|--------------------|---------------------|----------------|----------------|---------------|
| 20 users | Comfortable | ~15s | ~2 min | ~5 min |
| 100 users | Managed | ~30s | ~10 min | ~30 min |
| 500 users | Long queue | ~1 min | ~45 min | **degraded mode** |
| 1000 users | Degraded mode | ~2 min | **degraded mode** | **blocked** |

---

## 5. Financial kill-switch and anti-bankruptcy

**Automatic caps:**

```
Daily cap          : 800 generations/day (safe threshold for 1 GPU)
Weekly cap         : 4,000 generations/week
Monthly cap        : 15,000 generations/month

Freemium global    : max 2 simultaneous jobs (never saturating)
Freemium/user      : max 3 total generations (credit system)
```

**Automatic degraded mode:**
When the daily cap is reached (or at 90%):
> *"Demand is exceptionally high today. New generations resume tomorrow at 9am. Pro/Elite subscribers continue without interruption."*

Pro/Elite = **never blocked** by the freemium/essential caps.

**Alerts (to configure on the server):**
- 50% of the daily cap → Telegram notification
- 75% → urgent Telegram alert
- 90% → automatic activation of degraded mode for Freemium/Essential

---

## 6. High availability

```
Health check    : /health endpoint on the GPU server (ping every 30s)
Auto-restart    : supervisor/systemd restarts the process if it crashes
Monitoring      : Telegram alert if /health does not respond for 2 min
Fallback        : UI message "Maintenance in progress — back in a few minutes"
Logs            : Supabase Edge Function logs + local file /var/log/glowrate/
```

---

## 7. Realistic estimates

> ⚠️ **The decision to add GPU is driven by REAL LOAD, not the number of users.**
> 1,000 lightly active users can fit on one machine. 150 highly engaged users can saturate it.

**Scaling KPIs (upgrade triggers):**
- **Generations/day** (main metric, not users/day)
- Average queue wait time
- GPU utilization (%)
- P95 queue time
- Cost per generation

| Load | Generations/day | Pro/Elite wait | Essential wait | Monthly cost |
|------|-----------------|----------------|----------------|--------------|
| Low | < 500 imgs | ~15s | ~2 min | **€184** |
| Medium | 500-1,500 imgs | ~30s | ~10 min | **€184** |
| High | 1,500-3,000 imgs | ~1 min | long queue | **€184 + 1 GPU** |
| Very high | > 3,000 imgs | Queue | degraded mode | **€350+ (multi-GPU)** |

> **GPU addition trigger:** when GPU utilization exceeds 75% on average over 24h OR the Essential queue exceeds 15 min in P95 → add 1 Vast.ai On-Demand RTX 4090 GPU.

> ⚠️ **MANDATORY SAFETY MARGIN: plan for +30 to +50% on costs and GPU capacity.** Real usage is systematically higher than initial projections (longer sessions, retries, refinements). Budget €250-280/month mentally even if the nominal bill is €184.

---

## 8. Compliance

| Criterion | Status |
|-----------|--------|
| **Google Play** | ✅ Self-hosted poses no problem |
| **Apple App Store** | ✅ Same — no restriction on the backend |
| **GDPR** | ✅ Hetzner = EU datacenter (Germany). Photos processed in EU. |
| **No transfer outside EU** | ✅ Gemini API = transfer to Google (US). To mention in the privacy policy. |

---

## Qwen migration (out of launch scope)

Keep Gemini for analysis as long as the bill is < $40/month. At that scale (~8,000+ analyses/month), evaluate Qwen2.5-VL 7B on the same GPU server.

---

## Infra roadmap

| When | Action |
|------|--------|
| **Before launch** | Rent Hetzner GEX44, install FLUX.1 + ComfyUI + queue system |
| **D0** | 100% self-hosted, zero Replicate |
| **> 500 users/day** | Add Vast.ai On-Demand RTX 4090 (On-Demand only, never Spot) |
| **When Gemini > $40/month** | Migrate analysis → Qwen2.5-VL 7B on the same server |

---

## P3.2 — AUTOMATIC METRICS TRACKER (Google Drive)

**plan.txt item:** Daily automation of metrics to Google Drive via the Printing Press CLI.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Supabase edge function cron → Google Drive API            │
│   Impact: 8/10 | Feasibility: 7/10 | Effort/Value: 7/10             │
│   1. Edge function scheduled at midnight (Supabase Cron Jobs)         │
│   2. Query the GA4 events + history + profiles + credits tables       │
│   3. Format JSON → markdown                                            │
│   4. Google Drive API (OAuth service account) → append/create file   │
│   Documents: metrics_daily.md, costs_ai.md, revenue_dashboard.md     │
│   Authentication: Google Service Account JSON in Supabase secrets    │
│   Files: supabase/functions/metrics-export/ (new function)           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Google Sheets + Supabase webhooks (simpler)                  │
│   Impact: 7/10 | Feasibility: 8/10 | Effort/Value: 8/10           │
│   Google Sheets supports the API more simply than Drive.              │
│   Each row = 1 day. Auto-charts. More readable for a data room.     │
│   Recommended if Drive seems too complex.                            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Manual weekly export                                         │
│   Impact: 3/10 | Feasibility: 10/10 | Effort/Value: 2/10          │
│   Non-automatic = forgotten within 2 weeks.                          │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict: Plan B (Google Sheets = simpler than Drive for this case). P3.**

---

<a id="scorecard"></a>
# 📊 SCORECARD — TECHNICAL STATE BY DOMAIN (before P0 fixes)

> ⚠️ These scores reflect the **current state of the code BEFORE fixes** — they are NOT the project's readiness score. For a realistic reading of launch readiness, see the **Realistic Scorecard at the top of the document** (Product 7.5, Monetization 7, Architecture 8, Soft launch 7, Scaling 5).

| Domain | Current state | Priority | Items concerned | After P0 fixes |
|--------|---------------|----------|-----------------|----------------|
| **Security** | 3/10 🔴 | P0 | P0.1, P0.2, P0.3 | → 9/10 |
| **Freemium Model** | 4/10 🔴 | P0 | P0.4 | → 8/10 |
| **GDPR/Legal Compliance** | 4/10 🔴 | P0 | P0.5, P0.6, P0.7 | → 8/10 |
| **App Store Payments** | 1/10 🔴 | P0 | P0.12 | → 9/10 (RevenueCat) |
| **Business Conversion** | 5/10 🟠 | P0 | P0.8, P0.9 | → 8/10 |
| **Feature Gating** | 2/10 🔴 | P0 | P0.10 | → 9/10 |
| **Ops/Monitoring** | 2/10 🔴 | P0 | P0.11, P0.13, P0.14, P0.15 | → 8/10 |
| **UI Bugs** | 5/10 🟠 | P1 | P1.1→P1.3, P1.4b, P1.5→P1.7 | → 8/10 |
| **AI Quality** | 6/10 🟠 | P1 | P1.11, P1.13 | → 8/10 |
| **UX/Interactions** | 5/10 🟠 | P1 | P1.4, P1.9, P1.10 | → 7/10 |
| **Character System** | 5/10 🟠 | P2 | P2.3→P2.7 | post-launch |
| **Post-launch polish** | — | P2 | P1.8, P1.12, P1.14, P1.15, P1.16 | post-launch |
| **Infrastructure** | 6/10 🟠 | P0-P3 | Hetzner GPU, P2.1, P3.1, P3.2 | → 8/10 |

**Correct reading:** the state of the code BEFORE fixes is weak on security/payments (normal — these are the items to fix). Once the P0s are completed, the project reaches a state of **solid soft launch (~8/10 technical)**. The score is not a condemnation of the project — it's a pre-launch todo-list.

---

# 🗓️ ACTION PLAN — LAUNCH WEEK SCHEDULE (v2 — batched by technical zone)

> ⚠️ **Context**: exclusive launch on **Google Play + App Store**. No web launch. Payments go through Google Play Billing and Apple IAP.

## 🔒 Sprint 0 — GPU Infra + AI Pipelines (D-7 to D-4, in parallel — blocking gate)
0a. **24GB GPU** (provisional for the sprint) — Order 1× 24GB GPU (RTX 4090 or A5000, EU preferred). Install FLUX Kontext [dev] + queue system + CodeFormer + Real-ESRGAN + ComfyUI. Obtain commercial license from bfl.ai/pricing/licensing before deployment. Infrastructure sizing becomes final after model validation.
0b. **Prompt audit** — Verify compatibility of current GlowRate prompts → candidate models. MODEL_PROFILE architecture (Base Prompt + Model Adapter). NO rewrite/simplification of business prompts.
0c. **🔬 Model Validation Sprint** — Absolute blocking gate. Compare Gemini (production baseline) vs FLUX Kontext vs Step1X-Edit on 20 representative GlowRate portraits. Full protocol: see "GlowRate — Model Selection Gate" section at end of doc. **Gemini stays in production until this sprint is passed at 100%.**

## 🔒 Sprint 1 — Security & Backend (D-6 to D-5)
1. **P0.1** — enhance-image auth gate (1 line)
2. **P0.2** — Validate isRefinement server-side (~5 lines)
3. **P0.3** — Credits DEFAULT 50 → 12 + Cloudflare Turnstile
4. **P0.5** — GA4 consent gate (5 lines)
5. **P0.6** — Disable re-engagement emails (1 line SQL)
6. **P0.7** — Enable GDPR pg_cron (Supabase config)
6b. **P0.16** — Security fundamentals (plan2.txt): (1) bundle grep = zero exposed API key, (2) anti-injection sanitization + confirmed RLS, (3) Supabase auth confirmed, (4) server-side rate limiting on enhance-image/analyze-image/redeem/signup
7. **P0.11** — Check Telegram secrets + test (5 min)
8. **P0.12** — 🚨🚨 **RevenueCat (ABSOLUTE CRITICAL)** — Configure products in App Store Connect + Google Play Console, link to RevenueCat, retrieve API keys, integrate Supabase webhook (~2h)

## 💰 Sprint 2 — Business & Monetization (D-5 to D-4)
9. **P0.4** — Freemium = 12 credits confirmed in DB
10. **P0.8** — Paywall Case A/B (dual logic)
11. **P0.9** — Prices -€2 + Essential queue mention
12. **P0.10** — Gate Character to Pro min
13. **P0.13** — GPU cost alerts + Edge Functions errors + kill-switch usage

> 🚨🚨 **MANDATORY REVENUECAT CHECKPOINT BEFORE STORE SUBMISSION**
> Before submitting the build, VALIDATE that RevenueCat works end-to-end: test purchase → credits attributed → renewal → cancellation → synchronization. If RevenueCat is broken = subscriptions broken = inability to monetize. This is the most critical item of the launch.

> 🚨 **SUBMIT THE BUILD TO APPLE AND GOOGLE AS SOON AS SPRINT 2 ENDS (D-4 MAX)**
> Apple review: 24-48h (may exceed if IAPs are misconfigured). Google Play: 1-3 days (new accounts).
> D-1 = only press "Release to Production" in App Store Connect once "Ready for Sale".

## ✨ Sprint 3 — First Impression (D-4 to D-2)
14. **P1.1** — History photos aspect-square
15. **P1.2** — Square uploaded image
16. **P1.3** — Analysis page spacing
17. **P1.4** — Sanitize AI dashes
18. **P1.4b** — Insufficient credits guard (gray out + pre-click message)
19. **P1.5+B** — Remove "sessions per person" + replace
20. **P1.6** — aestheticPlaceholder (rename i18n key)
21. **P1.7** — Missing upload.result keys + hardcoded FR strings
22. **P1.9** — Pro retouch 2-col mobile + technician names
23. **P1.10+C** — Improving Tips → differentiate Pro/Creative
24. **P1.11** — advice_quick instruction in Golden Master Prompt
25. **P1.13** — Refined shot detection instructions

## ✅ D-1 — Go/No-Go + Release
26. **P0.14** — Complete Go/No-Go checklist + E2E prod test (13 points)
27. **P0.15** — Documented rollback plan
28. Press **"Release to Production"** in App Store Connect + Google Play Console (if review approved)

## 📦 Post-launch week (D+1 → D+7)
29. **P2.1** — DMCA clause (48h) in ToS
30. **P1.8** *(demoted)* — Mobile camera → native input capture
31. **P1.12** *(demoted)* — Freemium boosts (decision based on data)
32. **P1.14** *(demoted)* — Slider on image
33. **P1.15** *(demoted)* — Enriched yearly details
34. **P1.16** *(demoted)* — Short result summary
35. **P2.3** — Auto-selfie single character
36. **P2.4** — Embedded character training
37. **P2.5** — Placeholder for old sub-criteria
38. **P2.6** — Training photo management UI
39. **P2.7** — Use angle_coverage at generation

## Month 1 — Growth
40. **P3.1** — graphify update . → HTML architecture
41. **P3.2** — Google Sheets metrics tracker
42. **Infra scale** — If > 500 users/day sustained: add 1 On-Demand 48GB GPU (L40S / A6000, never Spot) in parallel. Evaluate Gemini → Qwen2.5-VL migration if Gemini bill > $40/month.

---

# 🤖 FINAL AI MIGRATION — LAUNCH PIPELINES (plan2.txt — MANDATORY, TO THE LETTER)

> 🚨 **This migration is PRE-LAUNCH.** Both pipelines must be operational on the GPU BEFORE launch. Complete replacement of Nano Banana.

> **Absolute priority (in this order):** 1. Identity 2. Realism 3. Face consistency 4. Hair consistency 5. Clothing consistency 6. Aesthetic improvement 7. Creativity. **The goal is NOT to minimize cost or speed** — it is maximum identity fidelity and realism. A spectacular image that changes the person = failure.

---

## Pipeline 1 — PRO RETOUCH → **[TBD — Pending Model Validation Sprint]**

> **Current candidates (ranked by public benchmarks):**
> 1. **FLUX Kontext [dev]** — strongest candidate overall (identity + local editing)
> 2. **Step1X-Edit v1p2** — strongest Apache 2.0 candidate, superior local precision
> 3. **FireRed-Image-Edit 1.1** — "unmatched character preservation" but 57GB model (excluded from 24GB GPU)
> 4. **Qwen-Image-Edit** — documented face drift issues in production ⚠️
>
> **No candidate is validated.** Final selection depends on the Model Validation Sprint below.

```
Target pipeline (provisional):
Input
  ↓
[Model selected post-validation]   (Pro Retouch — editing, identity preservation)
  ↓
CodeFormer                          (face restoration, eyes, sharpness)
  ↓
Real-ESRGAN                         (resolution, final sharpness)
  ↓
Output
```

**Objective:** same person / face / facial geometry / hairstyle / clothing / pose / expression.
**Improve ONLY:** light, exposure, colorimetry, photo quality, sharpness, skin texture, minor imperfections.
**Expected result:** "real improved photo" — NEVER "AI-regenerated photo".

---

## Pipeline 2 — CREATIVE MODE → FLUX Kontext

```
Input
  ↓
FLUX Kontext        (primary engine — image-to-image, minimal identity drift)
  ↓
CodeFormer (light)  (face consolidation, minimal drift)
  ↓
Output
```

**Objective:** new scene / setting / atmosphere, BUT same person / face / features.
**Expected result:** "the same person in a new situation" — NEVER "an AI-generated lookalike".

**Why FLUX Kontext:** identity preservation far superior to FLUX Schnell, excellent image-to-image, very good for changing setting/atmosphere/lighting, much less identity drift. Criterion #1 remains subject fidelity.

---

## RealVisXL — ❌ EXCLUDED from the launch pipeline

RealVisXL is a **generative model**, not a specialized identity post-processor. Risk: face reinterpretation, drift, identity loss — exactly the opposite of GlowRate's objective. **Not in the launch pipeline.**

---

## CodeFormer + Real-ESRGAN — KEPT

Do not remove. They serve to: restore the face, improve the eyes, improve sharpness, increase resolution — with minimal identity drift risk.
- **Pro Retouch**: CodeFormer + Real-ESRGAN (both)
- **Creative**: CodeFormer light only

---

## 🔒 ABSOLUTE RULE — IDENTITY ARCHITECTURE PRESERVATION (NON-NEGOTIABLE)

> ⚠️ **The existing system is the absolute source of truth. Do not touch it. Only add a Model Adapter on top of it.**

### What the current system contains (months of iteration — everything stays intact)

The GlowRate system already includes the following layers. **None of them can be redesigned, replaced, simplified, rewritten, or weakened** during migration:

| Layer | Files |
|-------|-------|
| Identity lock layers | `faithfulEngine.ts`, `enhance-image/index.ts` |
| Biometric preservation logic | `characterLockEngine.ts`, `personaEngine.ts` |
| Character consistency mechanisms | `CharactersManager.tsx`, `characters` DB table |
| Golden master prompts | `goldenMasterPrompt.ts` |
| Technician architecture (×4) | `signatureBlend.ts` |
| Fidelity constraints | `contextualDerivatives.ts`, `universalMatrix.ts` |
| Shot detection logic | `enhance-image/index.ts` (shot type, medium/full body) |
| Quality scoring (16 criteria) | `scoringConstants.ts`, `types/gemini.ts` |

### Target architecture — the only permitted modification

```
Identity Layer
  → Existing Prompt System  (UNCHANGED — source of truth)
    → Model Adapter          (NEW — reformatting only)
      → Target Model         (Qwen-Image or FLUX Kontext)
```

**The Model Adapter can reformat prompts if the target model requires it.** It can NEVER delete, replace, or weaken what the existing prompting system produces.

### Model Adapter mission (and ONLY this)

- Reformat structure if the target model requires it
- Add model-specific compatibility directives (e.g. `preserve identity / facial geometry` for Qwen-Image)
- Adjust technical format (length, tokenization, separators)

### If a prompt is too long for a model — strict priority order

1. **Compress wording** (shorter syntax, same meaning)
2. **Remove redundancy** (strictly identical repetitions)
3. **Preserve ALL identity constraints** — NEVER compromise
4. **Preserve ALL biometric constraints** — NEVER compromise
5. **Preserve ALL technician instructions** — NEVER compromise
6. **Preserve ALL fidelity requirements** — NEVER compromise

> **No quality loss is allowed.** When in doubt between shortening and preserving → preserve.

### FORBIDDEN during migration

- ❌ Complete rewrite of prompts
- ❌ Aggressive simplification
- ❌ Quality reduction
- ❌ Removal of constraints / guardrails (BIOMETRIC, SCENE, POSE, CLOTHING, IDENTITY)
- ❌ Length reduction "as a precaution" or stylistic "clean-up"
- ❌ Replace the existing system with a new one "better suited to the model"
- ❌ Duplicate identity logic in the adapter (it already exists in the current system)

**Golden rule:** NEVER reduce a prompt just to make it shorter. If a block improves quality → it stays.

---

## Prompt compatibility audit (by pipeline)

For each pipeline, produce an audit determining:
- Can the current prompt be used as-is?
- Which parts are truly unnecessary?
- Which parts need reformulation (proven model constraint)?
- Which parts must absolutely remain?

**Qwen-Image directives** (check official docs, add ONLY if it reinforces the model and doesn't already exist in the prompts): preserve identity / facial geometry / facial proportions / hairstyle / clothing / pose / expression; edit only what is requested.

**FLUX Kontext directives** (same): preserve identity / recognizable facial features / person consistency / subject continuity. Do not create conflicts with existing prompts.

---

## Extensible architecture — MODEL_PROFILE

Prepare future model additions (FLUX 2, future Qwen, specialized model) without rewriting the system.

```
MODEL_PROFILE = {
  qwenImage:   { specific adaptations, flags, technical constraints },
  fluxKontext: { specific adaptations, flags, technical constraints },
  futureModel: { ... }
}

Final prompt = Base Prompt (business, unchanged) + Model Adapter (per model)
```

- `ProRetouchProvider`: QwenImage, FutureModelA, FutureModelB...
- `CreativeProvider`: FluxKontext, FutureModelC, FutureModelD...

Adding a model must require NEITHER rewriting prompts NOR massive logic duplication. The Model Adapter contains ONLY model-specific adjustments — never business prompts.

---

## 💎 HD PREMIUM — Anti-fake-promise audit (plan2.txt §8)

> Do NOT sell fake "HD". If the same model generates exactly the same image, do not claim it is better.

**Mandatory audit before launch:** verify what REALLY differentiates Freemium and Premium.
- What is a real user gain → keep as argument
- What is artificial marketing → remove

**If no real technical difference exists → do NOT use the "HD" argument.**

**Premium differentiators to favor (real gains):**
- Watermark removal
- Full history
- Advanced treatments
- Priority generation (HIGH queue)
- Additional credits

---

## ✅ Model Validation Sprint — ABSOLUTE BLOCKING GATE

> ⚠️ This sprint is mandatory before any Gemini removal decision. Full protocol in the **"GlowRate — Model Selection Gate"** section at the end of this document.

**Protocol summary:**
- 20 representative GlowRate portraits (diversity: skin tones, ages, ethnic backgrounds, photo quality)
- 4 prompts × 4 models = 320 generated images
- Metrics: ArcFace cosine similarity, age drift, ethnicity consistency, facial morphology, photorealism, multi-edit stability
- Scoring: 60% automated + 40% human blind review
- Reference: Gemini Direct (current production baseline)

**A model replaces Gemini ONLY IF ALL criteria are met vs Gemini:**
```
□ Average identity score    ≥ Gemini (full dataset)
□ Age consistency           ≥ Gemini (max drift ±3 years)
□ Ethnicity consistency     ≥ Gemini (no systematic drift)
□ Photorealism              ≥ Gemini
□ Multi-edit stability      ≥ Gemini (<5% loss after 3 edits)
□ No demographic subgroup regresses > 10% vs Gemini
```

**Candidates to test:** Gemini (baseline) · FLUX Kontext [dev] · Step1X-Edit v1p2 · FireRed-Image-Edit 1.1 (if 48GB infra available)

---

## 📦 Expected technical deliverable (post-validation report)

To produce after the Validation Sprint, before production deployment:
1. Selected model for Pro Retouch (with scores vs Gemini by subgroup)
2. Selected model for Creative Mode (same)
3. Current prompts compatibility → selected model(s)
4. Minimal necessary modifications (proven and justified by tests)
5. Final GPU architecture (based on selected models)
6. Identified regression risks + mitigation plans
7. Recommendations before production deployment

---

# 🔍 PLAN.TXT ITEMS NOT RETAINED / ADJUSTED

| Original item | Verdict | Reason |
|---------------|---------|--------|
| "Use technicians for Magic Transform" | ✅ ALREADY DONE | Magic Transform = creative mode = wired to the 4 technicians confirmed in code |
| "See X scraping bookmarks" | ❌ REMOVED | User confirmed not relevant |
| "INSTALL SUPERPOWER for Claude" | ❌ OUT OF SCOPE | Claude meta-tooling, not an app feature |
| "/security-review (see insta msg)" | 🔄 INTEGRATED | The security audit is covered in P0.1/P0.2/P0.3 above |
| "CLI Printing Press for Google Drive" | 🔄 ADAPTED | Supabase edge function + Google Sheets preferred (P3.2) |
| "Telegram tunnel with reply via email" | ⏳ P2 | The Telegram infrastructure exists. Check config (P2.2). The bidirectional (Telegram → user email) is a post-launch evolution. |

---

*Report generated: 2026-06-03 | Mode: READ-ONLY — no code modification performed*

---

# 🔬 GLOWRATE — MODEL SELECTION GATE (Absolute Blocking Pre-Launch Requirement)

## Status

No self-hosted model has yet been proven capable of replacing Gemini in GlowRate.

Current conclusions only establish candidate models based on public benchmarks, community reports, architecture analysis, licensing, and infrastructure feasibility.

**This is insufficient for a production replacement decision.**

The question is not:

> "Which model performs best on public benchmarks?"

The question is:

> "Which model can replace Gemini in GlowRate without degrading identity preservation or user-perceived quality?"

Until this question is answered, all infrastructure sizing, GPU architecture decisions, scaling plans, and deployment recommendations remain **provisional**.

---

## Candidate Models

| Model | Current assessment | License | VRAM @1024px |
|-------|-------------------|---------|-------------|
| **FLUX.1 Kontext [dev]** | Strongest candidate overall | Commercial (bfl.ai/pricing) | ~23 GB |
| **Step1X-Edit v1p2** | Strongest Apache 2.0 candidate, local precision | Apache 2.0 | ~24 GB |
| **FireRed-Image-Edit 1.1** | "Unmatched character preservation" — heavy infra (57GB) | Apache 2.0 | ~41 GB ❌ 24GB |
| **Qwen-Image-Edit** | Documented face drift issues in production | Apache 2.0 | ~24 GB ⚠️ |
| **OmniGen2** | Secondary candidate, versatile | Apache 2.0 | ~23 GB |

**No candidate is currently validated as a Gemini replacement.**

---

## Blocking Validation Sprint

### Goal

Determine whether a self-hosted model can replace Gemini **without measurable regression**.

---

### Dataset

**20 representative GlowRate portraits.**

Required diversity:

**Skin tones:** very light · medium · dark · very dark

**Ethnic backgrounds:** Caucasian · African descent · Asian descent · other

**Age groups:** 20–30 · 30–45 · 45–60

**Gender:** balanced distribution

**Photo quality:** good lighting · backlit · low-light indoor

---

### Test Matrix

For each portrait × 4 prompts × 4 models = **320 generated images**

**Pro Retouch:**

*Prompt A:* `"Smooth skin, enhance lighting, keep the same person"`

*Prompt B:* `"Change outfit to a formal suit while preserving all facial features"`

**Creative:**

*Prompt C:* `"Place this person in a luxury Parisian penthouse with cinematic lighting"`

*Prompt D:* `"Transform this scene into a professional fashion photoshoot while keeping the same person"`

**Models tested:** Gemini (production baseline) · FLUX Kontext · Step1X-Edit · FireRed (if 48GB infra available)

---

### Evaluation Metrics

**Identity Preservation**
ArcFace cosine similarity — Target: ≥ 0.85 acceptable · ≥ 0.92 excellent

**Age Consistency**
Maximum acceptable drift: ±3 years

**Ethnicity Consistency**
Classification must remain unchanged. Any systematic demographic drift = failure.

**Facial Morphology**
68-landmark comparison (MediaPipe) — normalized geometric deviation.

**Photorealism**
Automated quality metrics + human blind review.

**Multi-Edit Stability**
Three sequential edits on the same image. Measure identity degradation.
Target: < 5% identity loss after 3 edits.

---

### Scoring

```
Automated metrics (ArcFace + landmarks + quality) : 60%
Human blind evaluation (reviewers don't know which model produced the image) : 40%
```

---

### Replacement Criteria

**A model replaces Gemini if AND ONLY IF all conditions are satisfied:**

```
□ Average identity score      ≥ Gemini (full dataset)
□ Age consistency             ≥ Gemini (max drift ±3 years)
□ Ethnicity consistency       ≥ Gemini (no systematic drift)
□ Photorealism                ≥ Gemini
□ Multi-edit stability        ≥ Gemini (<5% loss after 3 edits)
□ No demographic subgroup regresses > 10% vs Gemini
```

Failure on any single criterion means the model is **not** a valid replacement.

---

## Current Decision

**Current production status:** Gemini remains the production engine.

**Current recommendation:** Prepare FLUX Kontext as the primary replacement candidate and execute the validation sprint.

No self-hosted model should be considered approved until this validation is completed.

---

## Infrastructure Dependency

**Infrastructure planning becomes final only after model validation.**

**Model selection comes first.**

**Infrastructure selection comes second.**

Any GPU sizing recommendation before completion of this validation sprint must be considered **provisional**.  
