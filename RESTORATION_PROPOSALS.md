# Homepage Text Restoration Proposals

**Status:** 🟡 Awaiting Validation
**Proposal Type:** `reconstructed_proposal: false` (original texts found, proposing mobile-friendly restoration methods)

---

## 📋 Overview

**Problem:**
- Process steps and features grid are hidden on mobile
- Hiding them removes valuable explanatory content
- But restoring them fully would cause mobile scroll (violates UX requirement)

**Solution:**
Create mobile-friendly restoration variants that preserve explanatory value while maintaining no-scroll UX.

---

## 🎯 Restoration Strategy

### Texts to Restore:

#### 1. Process Steps
**Original Content (found in translations):**
```
1. Upload → 2. Analyze → 3. 4 Variants → 4. Iterate → 5. Download
```

**Current Status:** Hidden on mobile (`hidden md:flex`)

#### 2. Features Grid
**Original Content (found in translations):**
```
- Photo Scoring (0-10): AI rates composition, lighting, and clarity
- 4 AI Variants: Get 4 enhanced versions—pick your favorite
- Before & After: Side-by-side comparison of your results
```

**Current Status:** Hidden on mobile (`hidden md:grid`)

---

## 💡 Restoration Proposals

### Proposal A: Minimalist Inline Process (Ultra-Compact)

**Concept:** Condense process steps into single line with minimal icons

**Implementation:**
```tsx
{/* Ultra-compact process - Mobile only */}
<div className="flex md:hidden items-center justify-center gap-1 text-[10px] text-muted-foreground mt-3 px-2">
  <span>Upload</span>
  <span>→</span>
  <span>AI Rates</span>
  <span>→</span>
  <span>4 Variants</span>
  <span>→</span>
  <span>Download</span>
</div>
```

**Estimated Height:** +20px
**Pros:**
- ✅ Minimal vertical space (fits within viewport)
- ✅ Preserves full process flow
- ✅ No scroll required

**Cons:**
- ⚠️ Very compact, may be hard to read for some users
- ⚠️ Loses some visual hierarchy

**Mobile Fit:** ✅ Yes (total ~748px < 812px)

---

### Proposal B: Collapsible "How It Works" Section

**Concept:** Add expandable accordion below CTAs

**Implementation:**
```tsx
{/* Mobile: Collapsible process explanation */}
<div className="md:hidden mt-4">
  <button
    className="text-sm text-primary flex items-center gap-1"
    onClick={() => setShowProcess(!showProcess)}
  >
    <span>How it works</span>
    <ChevronDown className={`w-3 h-3 transition-transform ${showProcess ? 'rotate-180' : ''}`} />
  </button>

  {showProcess && (
    <div className="mt-2 text-xs text-muted-foreground space-y-1">
      <div>1. Upload → 2. AI Analyzes → 3. Get 4 Variants → 4. Download Best</div>
    </div>
  )}
</div>
```

**Estimated Height (collapsed):** +24px
**Estimated Height (expanded):** +80px

**Pros:**
- ✅ User-controlled (no scroll by default)
- ✅ Full explanatory content available on demand
- ✅ Clean collapsed state

**Cons:**
- ⚠️ Requires user interaction to see content
- ⚠️ Additional component state

**Mobile Fit:** ✅ Yes collapsed, ⚠️ Expandable (scroll if user expands)

---

### Proposal C: Tooltip-Style Process Dots

**Concept:** Visual process indicator with tap-to-reveal details

**Implementation:**
```tsx
{/* Mobile: Process dots with tooltips */}
<div className="flex md:hidden items-center justify-center gap-2 mt-3">
  <div className="flex items-center gap-1">
    {[
      { step: 1, icon: Upload, label: 'Upload' },
      { step: 2, icon: Sparkles, label: 'Analyze' },
      { step: 3, icon: Grid, label: '4 Variants' },
      { step: 4, icon: Download, label: 'Download' }
    ].map(({ step, icon: Icon, label }) => (
      <div key={step} className="relative group">
        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Icon className="w-3 h-3 text-primary" />
        </div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[9px] whitespace-nowrap">
          {label}
        </div>
      </div>
    ))}
  </div>
</div>
```

**Estimated Height:** +28px

**Pros:**
- ✅ Visual and compact
- ✅ Modern UX pattern
- ✅ Fits within viewport

**Cons:**
- ⚠️ Requires hover/tap to see labels (less mobile-friendly)
- ⚠️ Additional imports needed

**Mobile Fit:** ✅ Yes (total ~756px < 812px)

---

### Proposal D: Animated Carousel Text (Auto-Rotating)

**Concept:** Single line that rotates through key features

**Implementation:**
```tsx
{/* Mobile: Auto-rotating feature text */}
<div className="md:hidden h-5 overflow-hidden mt-3">
  <div className="animate-slide-up">
    <p className="text-xs text-muted-foreground text-center h-5">📸 Upload → 🤖 AI Rates → ✨ 4 Variants</p>
    <p className="text-xs text-muted-foreground text-center h-5">🎯 AI Scoring (0-10 scale)</p>
    <p className="text-xs text-muted-foreground text-center h-5">⚡ 4 Enhanced Versions to Choose</p>
    <p className="text-xs text-muted-foreground text-center h-5">📊 Before & After Comparison</p>
  </div>
</div>
```

**Estimated Height:** +20px (fixed)

**Pros:**
- ✅ Minimal space usage
- ✅ Showcases multiple features over time
- ✅ Eye-catching animation

**Cons:**
- ⚠️ User can't control timing
- ⚠️ May distract from CTAs
- ⚠️ Requires custom animation

**Mobile Fit:** ✅ Yes (total ~748px < 812px)

---

### Proposal E: Sticky Footer Info Bar (Progressive Disclosure)

**Concept:** Add info bar above mobile nav with key feature

**Implementation:**
```tsx
{/* Add to Index.tsx above MobileNav */}
<div className="md:hidden fixed bottom-16 left-0 right-0 bg-primary/5 backdrop-blur-sm border-t border-primary/10 px-4 py-2 text-center z-30">
  <p className="text-xs text-muted-foreground">
    <span className="text-primary font-medium">3-step process:</span> Upload → AI Enhances → Download
  </p>
</div>
```

**Estimated Height:** +32px (doesn't affect hero viewport)

**Pros:**
- ✅ Always visible (sticky)
- ✅ Doesn't affect hero section layout
- ✅ Progressive disclosure pattern

**Cons:**
- ⚠️ Takes space from other pages
- ⚠️ May obscure content on other pages
- ⚠️ Requires changes outside HeroSection

**Mobile Fit:** ✅ Yes (doesn't impact hero height)

---

## 📊 Proposal Comparison Matrix

| Proposal | Height | UX Quality | Implementation | Mobile Fit | Recommended |
|----------|--------|------------|----------------|------------|-------------|
| A: Minimalist Inline | +20px | ⭐⭐⭐ | Easy | ✅ | ⭐⭐⭐⭐ |
| B: Collapsible | +24px | ⭐⭐⭐⭐ | Medium | ✅ | ⭐⭐⭐⭐⭐ |
| C: Tooltip Dots | +28px | ⭐⭐⭐ | Medium | ✅ | ⭐⭐⭐ |
| D: Carousel | +20px | ⭐⭐⭐⭐ | Hard | ✅ | ⭐⭐⭐⭐ |
| E: Sticky Footer | +0px | ⭐⭐⭐⭐ | Hard | ✅ | ⭐⭐⭐⭐ |

---

## 🎯 Recommended Approach

### **PRIMARY RECOMMENDATION: Proposal B (Collapsible)**

**Rationale:**
1. ✅ Best balance of UX quality and mobile constraints
2. ✅ User-controlled (respects user agency)
3. ✅ No scroll by default (meets requirement)
4. ✅ Full explanatory content available on tap
5. ✅ Familiar UX pattern (widely used in mobile apps)

**Implementation Priority:**
1. **Phase 1 (Immediate):** Proposal B - Collapsible "How It Works"
2. **Phase 2 (A/B Test):** Compare Proposal B vs Proposal A via UX_VARIANT_TESTS.md
3. **Phase 3 (Optimization):** Based on conversion data, refine winning variant

---

## 🔄 Restoration Plan

### Step 1: Implement Proposal B (Collapsible)

**Files to Modify:**
- `src/components/HeroSection.tsx` - Add collapsible section

**Code Changes:**
```tsx
// Add state
const [showProcess, setShowProcess] = useState(false);

// Add after CTA buttons div (line 54)
<div className="md:hidden mt-4 w-full max-w-sm mx-auto">
  <button
    className="text-sm text-primary flex items-center gap-1 mx-auto hover:underline"
    onClick={() => setShowProcess(!showProcess)}
  >
    <span>{t('hero.howItWorks')}</span>
    <ChevronDown className={`w-3 h-3 transition-transform ${showProcess ? 'rotate-180' : ''}`} />
  </button>

  {showProcess && (
    <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/10 space-y-2">
      <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground flex-wrap">
        <span className="bg-primary/10 px-2 py-0.5 rounded">1. {t('hero.steps.upload')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">2. {t('hero.steps.analyze')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">3. {t('hero.steps.variants')}</span>
        <ArrowRight className="w-2.5 h-2.5" />
        <span className="bg-primary/10 px-2 py-0.5 rounded">4. {t('hero.steps.validation')}</span>
      </div>
    </div>
  )}
</div>
```

**Translation Keys to Add:**
```typescript
hero: {
  // ... existing keys
  howItWorks: 'How it works',  // EN
  // FR: 'Comment ça marche'
  // ES: 'Cómo funciona'
  // DE: 'So funktioniert es'
  // PT: 'Como funciona'
  // IT: 'Come funziona'
}
```

### Step 2: Test Mobile Fit

**Viewport Test:** 375×812 px
- Hero content: ~600px
- Collapsible button: +24px
- **Total:** ~624px ✅ Fits within 812px

### Step 3: Validate

- [ ] Build passes (`npm run build`)
- [ ] Lint passes (`npm run lint`)
- [ ] Mobile screenshot shows no scroll
- [ ] Collapsible opens/closes correctly
- [ ] All 6 languages display correctly

---

## ⚠️ Important Notes

### What NOT to Restore:

1. **hero.titleLine2** - Per user requirement: "Supprimer définitivement toute référence à hero.titleLine2"
   - Status: ✅ Already removed, do not restore

### What to Keep Hidden on Mobile:

1. **Full Process Steps Grid** - Too tall for mobile viewport
2. **Full Features Grid (3 cards)** - Takes ~300px vertical space

### Translation Preservation:

All original translation keys are preserved:
- ✅ `hero.steps.*` - Process step labels
- ✅ `hero.features.*` - Feature card content
- ✅ No translation keys were deleted
- ✅ All 6 languages intact

---

## 📝 Next Steps

1. **Review Proposals** - User selects preferred restoration approach
2. **Implement Selected Proposal** - Make code changes
3. **Validate Mobile UX** - Test on 375×812 px viewport
4. **Run Build/Lint** - Ensure no errors
5. **Create Snapshots** - Before/after mobile screenshots
6. **A/B Test** - If desired, compare multiple variants (see UX_VARIANT_TESTS.md)

---

## 🔗 Related Files

- `RESTORATION_ANALYSIS.md` - Full investigation results
- `UX_VARIANT_TESTS.md` - A/B/C test variants for optimization
- `src/components/HeroSection.tsx` - Component to modify
- `src/lib/translations.ts` - Translation keys (preserved, no changes needed)

---

**Awaiting User Decision:** Which restoration proposal should be implemented?

**Recommended:** Proposal B (Collapsible "How It Works")
