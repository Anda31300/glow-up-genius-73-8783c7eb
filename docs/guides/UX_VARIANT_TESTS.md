# UX A/B/C Variant Testing Plan

**Test Type:** Homepage Explanatory Text Restoration
**Objective:** Find optimal mobile UX for restoring process/feature explanations
**Constraint:** Must fit within 375×812 px mobile viewport (no scroll)
**Success Metrics:** CTA click-through rate, time to first upload, bounce rate

---

## 🎯 Test Hypothesis

**H0 (Null):** Hiding explanatory texts on mobile has no impact on user conversion
**H1 (Alternative):** Restoring explanatory texts in mobile-friendly format increases conversion by providing clarity on app functionality

**Expected Outcome:** Variant with clear, concise process explanation will have +5-10% higher CTA click-through rate than control

---

## 📊 Test Variants

### Control: Current Implementation (No Changes)

**Variant ID:** `CONTROL`
**Description:** Current homepage without mobile explanatory texts

**Mobile Content:**
```
✅ Badge: "AI Enhancement Engine"
✅ Title: "Transform Any Photo with AI"
✅ Subtitle: "Get your photo score, then enhance it with AI automatically."
✅ CTA Primary: "Enhance Your Photo"
✅ CTA Secondary: "See Before & After"
❌ Process Steps: Hidden
❌ Features Grid: Hidden
```

**Estimated Height:** ~728px
**Scroll Required:** No ✅

**Pros:**
- ✅ Clean, minimal design
- ✅ Fast load, no scroll
- ✅ Clear CTAs

**Cons:**
- ❌ No process explanation for first-time users
- ❌ Less context about what happens after upload
- ❌ May increase bounce rate from confused users

**Target Metrics:**
- CTA CTR: Baseline
- Time to upload: Baseline
- Bounce rate: Baseline

---

## 🅰️ Variant A: Minimalist Process Line

**Variant ID:** `A_MINIMALIST_LINE`
**Hypothesis:** Ultra-compact single-line process increases clarity without adding friction

**Additional Content:**
```tsx
<div className="flex md:hidden items-center justify-center gap-1.5 text-[10px] text-muted-foreground mt-3 px-2 flex-wrap">
  <span className="font-medium text-primary">Quick:</span>
  <span>Upload</span>
  <span className="text-primary">→</span>
  <span>AI Rates</span>
  <span className="text-primary">→</span>
  <span>4 Variants</span>
  <span className="text-primary">→</span>
  <span>Download Best</span>
</div>
```

**Estimated Height:** ~748px (+20px vs Control)
**Scroll Required:** No ✅

**UX Rationale:**
- Provides immediate process understanding
- "Quick:" prefix emphasizes speed
- Minimal vertical space impact
- Scannable format

**Translation Keys Needed:**
```typescript
hero: {
  quickProcess: {
    label: 'Quick',        // EN
    upload: 'Upload',      // Reuse hero.steps.upload
    aiRates: 'AI Rates',   // New
    variants: '4 Variants', // Reuse hero.steps.variants
    download: 'Download Best' // New
  }
}
```

**Expected Impact:**
- CTA CTR: +5-7% (clearer value prop)
- Time to upload: -10% (less hesitation)
- Bounce rate: -3% (better understanding)

**Trade-offs:**
- ⚠️ Very small text (10px) may be hard to read for some
- ⚠️ Adds slight visual clutter

**Implementation Complexity:** ⭐⭐ (Easy)

---

## 🅱️ Variant B: Collapsible "How It Works"

**Variant ID:** `B_COLLAPSIBLE_EXPAND`
**Hypothesis:** User-controlled disclosure provides clarity on demand without forcing content on all users

**Additional Content:**
```tsx
const [showProcess, setShowProcess] = useState(false);

<div className="md:hidden mt-4 w-full max-w-sm mx-auto">
  <button
    className="text-sm text-primary flex items-center gap-1 mx-auto hover:underline transition-all"
    onClick={() => setShowProcess(!showProcess)}
  >
    <span>{t('hero.howItWorks')}</span>
    <ChevronDown className={`w-3 h-3 transition-transform ${showProcess ? 'rotate-180' : ''}`} />
  </button>

  {showProcess && (
    <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/10 space-y-2 animate-in slide-in-from-top">
      {/* Process steps */}
      <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground flex-wrap">
        <span className="bg-primary/10 px-2 py-0.5 rounded">1. {t('hero.steps.upload')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">2. {t('hero.steps.analyze')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">3. {t('hero.steps.variants')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">4. {t('hero.steps.validation')}</span>
      </div>

      {/* Feature highlights */}
      <div className="grid grid-cols-2 gap-2 text-[10px] mt-2">
        <div className="flex items-start gap-1">
          <Sparkles className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
          <span className="text-muted-foreground">{t('hero.features.analysis.title')}</span>
        </div>
        <div className="flex items-start gap-1">
          <Zap className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
          <span className="text-muted-foreground">{t('hero.features.magic.title')}</span>
        </div>
      </div>
    </div>
  )}
</div>
```

**Estimated Height (Collapsed):** ~752px (+24px vs Control)
**Estimated Height (Expanded):** ~848px (+120px vs Control)
**Scroll Required:** No when collapsed ✅, Yes when expanded ⚠️

**UX Rationale:**
- User agency (control over information density)
- Progressive disclosure pattern (industry standard)
- Accommodates both casual and curious users
- Expandable section can show rich process + features

**Translation Keys Needed:**
```typescript
hero: {
  howItWorks: 'How it works',  // EN: "How it works"
                               // FR: "Comment ça marche"
                               // ES: "Cómo funciona"
                               // DE: "So funktioniert es"
                               // PT: "Como funciona"
                               // IT: "Come funziona"
}
```

**Expected Impact:**
- CTA CTR: +8-10% (best balance of clarity & choice)
- Time to upload: -5% (curious users get clarity)
- Bounce rate: -5% (reduces confusion)
- Expansion rate: 30-40% of users (indicates interest)

**Trade-offs:**
- ⚠️ Requires user action (not immediately visible)
- ⚠️ Slightly more complex implementation (state management)
- ⚠️ When expanded, causes scroll (but user-initiated)

**Implementation Complexity:** ⭐⭐⭐ (Medium)

---

## 🅲 Variant C: Animated Feature Carousel

**Variant ID:** `C_ANIMATED_CAROUSEL`
**Hypothesis:** Rotating feature highlights catch attention and showcase multiple benefits without space penalty

**Additional Content:**
```tsx
<div className="md:hidden h-5 overflow-hidden mt-3">
  <div className="animate-carousel-slide space-y-5">
    <p className="text-xs text-muted-foreground text-center h-5 flex items-center justify-center gap-1">
      <span className="inline-block">📸 Upload</span>
      <ArrowRight className="w-3 h-3 inline-block" />
      <span className="inline-block">🤖 AI Rates</span>
      <ArrowRight className="w-3 h-3 inline-block" />
      <span className="inline-block">✨ Download Best</span>
    </p>
    <p className="text-xs text-muted-foreground text-center h-5 flex items-center justify-center">
      🎯 <strong className="text-primary mx-1">Photo Scoring</strong> on 0-10 scale
    </p>
    <p className="text-xs text-muted-foreground text-center h-5 flex items-center justify-center">
      ⚡ <strong className="text-primary mx-1">4 AI Variants</strong> to choose from
    </p>
    <p className="text-xs text-muted-foreground text-center h-5 flex items-center justify-center">
      📊 <strong className="text-primary mx-1">Before & After</strong> comparison
    </p>
  </div>
</div>

<style>
@keyframes carousel-slide {
  0%, 25% { transform: translateY(0); }
  33%, 58% { transform: translateY(-25%); }
  66%, 91% { transform: translateY(-50%); }
  100% { transform: translateY(-75%); }
}
.animate-carousel-slide {
  animation: carousel-slide 12s ease-in-out infinite;
}
</style>
```

**Estimated Height:** ~748px (+20px vs Control, fixed)
**Scroll Required:** No ✅

**UX Rationale:**
- Eye-catching motion draws attention
- Showcases 4 different value propositions
- Fixed height (no layout shift)
- Cycles every 3 seconds (readable pace)

**Translation Keys Needed:**
```typescript
hero: {
  carouselMessages: [
    {
      emoji: '📸🤖✨',
      text: 'Upload → AI Rates → Download Best'
    },
    {
      emoji: '🎯',
      highlight: 'Photo Scoring',
      text: 'on 0-10 scale'
    },
    {
      emoji: '⚡',
      highlight: '4 AI Variants',
      text: 'to choose from'
    },
    {
      emoji: '📊',
      highlight: 'Before & After',
      text: 'comparison'
    }
  ]
}
```

**Expected Impact:**
- CTA CTR: +6-9% (engaging animation increases awareness)
- Time to upload: -8% (clear process shown)
- Bounce rate: -4% (dynamic content holds attention)
- Dwell time: +15% (users watch animation)

**Trade-offs:**
- ⚠️ Animation may distract from CTAs
- ⚠️ Users can't control timing (shows 3s per message)
- ⚠️ Accessibility concern (motion sensitivity)
- ⚠️ Requires custom CSS animation

**Accessibility Note:**
Must respect `prefers-reduced-motion` media query:
```css
@media (prefers-reduced-motion: reduce) {
  .animate-carousel-slide {
    animation: none;
    transform: translateY(0); /* Show first message only */
  }
}
```

**Implementation Complexity:** ⭐⭐⭐⭐ (Medium-Hard)

---

## 📊 Variant Comparison Matrix

| Metric | Control | Variant A | Variant B | Variant C |
|--------|---------|-----------|-----------|-----------|
| **Height** | 728px | 748px | 752px (collapsed) | 748px |
| **Scroll** | No | No | No (collapsed) | No |
| **Content Visibility** | None | Immediate | On-demand | Rotating (12s cycle) |
| **User Control** | N/A | N/A | Full | None (auto) |
| **Implementation** | ⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Expected CTR Lift** | Baseline | +5-7% | +8-10% | +6-9% |
| **Accessibility** | ✅ | ✅ | ✅ | ⚠️ (motion) |
| **Mobile-Friendly** | ✅ | ✅ | ✅ | ✅ |

---

## 🧪 Test Plan

### Test Setup

**Traffic Split:** 25% / 25% / 25% / 25%
- 25% Control
- 25% Variant A
- 25% Variant B
- 25% Variant C

**Minimum Sample Size:** 400 sessions per variant (1600 total)
**Test Duration:** 7-14 days (until statistical significance)
**Significance Level:** α = 0.05 (95% confidence)

**Primary Metrics:**
1. **CTA Click-Through Rate** (Primary Success Metric)
   - Clicks on "Enhance Your Photo" / Total visitors
   - Target: +5% minimum lift

2. **Time to First Upload** (Engagement Metric)
   - Seconds from page load to first upload
   - Target: -10% (faster decision)

3. **Bounce Rate** (Retention Metric)
   - Sessions with < 10s dwell time
   - Target: -3-5% (better retention)

**Secondary Metrics:**
1. Expansion rate (Variant B only)
2. Full animation view rate (Variant C only)
3. Scroll depth
4. Session duration

**Segmentation:**
- New vs Returning users
- Mobile device type (iOS vs Android)
- Language (EN, FR, ES, DE, PT, IT)

---

### Implementation Strategy

**Phase 1: Feature Flag Setup**
```typescript
// Add to config or feature flag service
export const UX_VARIANT_HERO = {
  CONTROL: 'control',
  A_MINIMALIST: 'a_minimalist_line',
  B_COLLAPSIBLE: 'b_collapsible_expand',
  C_CAROUSEL: 'c_animated_carousel',
};

// Assign variant based on user ID hash
const getVariant = (userId: string) => {
  const hash = hashUserId(userId);
  if (hash % 4 === 0) return UX_VARIANT_HERO.CONTROL;
  if (hash % 4 === 1) return UX_VARIANT_HERO.A_MINIMALIST;
  if (hash % 4 === 2) return UX_VARIANT_HERO.B_COLLAPSIBLE;
  return UX_VARIANT_HERO.C_CAROUSEL;
};
```

**Phase 2: Component Implementation**
```tsx
// HeroSection.tsx
const variant = getVariant(userId);

return (
  <section>
    {/* ... existing hero content ... */}

    {/* Variant-specific content */}
    {variant === UX_VARIANT_HERO.A_MINIMALIST && (
      <MinimalistProcessLine />
    )}

    {variant === UX_VARIANT_HERO.B_COLLAPSIBLE && (
      <CollapsibleHowItWorks />
    )}

    {variant === UX_VARIANT_HERO.C_CAROUSEL && (
      <AnimatedFeatureCarousel />
    )}
  </section>
);
```

**Phase 3: Analytics Tracking**
```typescript
// Track variant assignment
analytics.track('hero_variant_assigned', {
  variant,
  userId,
  timestamp: Date.now(),
});

// Track interactions
analytics.track('hero_cta_clicked', { variant });
analytics.track('how_it_works_expanded', { variant }); // Variant B only
analytics.track('carousel_message_viewed', { variant, message }); // Variant C only
```

---

### Decision Criteria

**Auto-Select Winner:**
```typescript
// After 1600 sessions (400 per variant)
if (variant.ctr > control.ctr * 1.05 && pValue < 0.05) {
  // Winner detected: +5% lift with 95% confidence
  setDefaultVariant(variant);
  analytics.track('ab_test_winner', { variant });
}
```

**Manual Review Triggers:**
- No clear winner after 14 days
- Multiple variants perform similarly
- Unexpected user behavior patterns

**Rollback Triggers:**
- CTA CTR decreases > 3%
- Bounce rate increases > 5%
- User complaints about mobile UX
- Technical errors or performance issues

---

## 🎯 Recommendation

### Immediate Implementation (No A/B Test)

**If you need immediate results:**
→ Implement **Variant B (Collapsible)** directly

**Rationale:**
1. ✅ Best balance of UX quality and mobile constraints
2. ✅ User-controlled (respects user agency)
3. ✅ Industry-standard pattern (familiar UX)
4. ✅ Highest expected CTR lift (+8-10%)
5. ✅ No risk when collapsed (same as Control)

### Full A/B Test (Optimal)

**If you have time/resources for testing:**
→ Run all 4 variants (Control + A + B + C)

**Rationale:**
1. 📊 Data-driven decision
2. 🎯 Discover unexpected winner
3. 📈 Optimize for specific user segments
4. 🔬 Learn user preferences

---

## 📋 Implementation Checklist

### Pre-Launch
- [ ] Create feature flag system
- [ ] Implement all variant components
- [ ] Add translation keys for all variants
- [ ] Set up analytics tracking
- [ ] Configure traffic split (25/25/25/25)
- [ ] Test all variants on 375×812 px mobile
- [ ] Verify no scroll in collapsed states
- [ ] Accessibility audit (screen readers, motion)

### During Test
- [ ] Monitor metrics daily
- [ ] Check for statistical significance
- [ ] Watch for technical errors
- [ ] Segment analysis (new vs returning)
- [ ] User feedback collection

### Post-Test
- [ ] Calculate winner (CTR lift + p-value)
- [ ] Roll out winning variant to 100%
- [ ] Remove losing variant code
- [ ] Document findings
- [ ] Plan next iteration

---

## 📁 Related Files

- `RESTORATION_ANALYSIS.md` - Investigation results
- `RESTORATION_PROPOSALS.md` - Detailed restoration approaches
- `src/components/HeroSection.tsx` - Component to modify
- `src/lib/translations.ts` - Add translation keys

---

## 📝 Expected Outcomes

### Best Case Scenario
- Variant B wins with +10% CTR lift
- Bounce rate decreases by 5%
- Time to upload decreases by 10%
- User feedback positive
- → **Permanent implementation of Variant B**

### Moderate Case
- Variant A or C wins with +5-7% CTR lift
- Slight improvements across metrics
- → **Implement winner, continue optimizing**

### Null Result
- No significant difference between variants
- → **Keep Control, investigate other UX improvements**

---

**Ready to begin testing?** Choose implementation strategy:
1. ⚡ **Fast Track:** Implement Variant B directly (recommended)
2. 🧪 **Full Test:** Run A/B/C test for optimal results
