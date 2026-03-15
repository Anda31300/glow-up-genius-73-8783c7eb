---
name: glow-up-ui-patterns
description: >
  Project-specific UI/UX patterns for Glow Up Genius. Covers the Piliers Bridge
  design system (font-heading, glass-card, coral tokens), dark mode premium rules,
  glassmorphism, animation standards, and component-level aesthetics. MANDATORY
  activation on ANY edit to: src/components/*.tsx, src/components/enhancement/*.tsx,
  VariantCarousel.tsx, ScoreBreakdown.tsx, DetailsTab.tsx, QuantumPanel.tsx,
  EnhancementFlow.tsx, or any Tailwind/CSS change. Also activates when adding
  useState/useEffect to a visual component — verify animation + dark mode compliance.
---

# Glow Up Genius — UI Patterns Reference

## Design System Foundation (Piliers Bridge v1.0)

### Typography Tokens
```css
font-heading   /* Headings — h1, dialog titles, prices */
font-body      /* Body text, labels */
```
- Use `font-heading` on: all `<h1>`, `AlertDialogTitle`, `ScoreBreakdown` section titles, Plans prices
- Never hardcode `font-sans` / `font-serif` — always use token names

### Color Tokens
```css
/* Dark mode near-black */
coral-dark: hsl(220 20% 5%)   /* ambient warm near-black */

/* Status colors */
bg-success  text-success  border-success
bg-warning  text-warning  border-warning
bg-info     text-info     border-info
bg-error    text-error    border-error
```
- Never hardcode `#FF...` hex values for brand colors — use tokens
- Coral color = `-10% saturation` in dark mode for premium feel

### Layout Tokens
```css
rounded-struct          /* Structure-aware border radius (via CSS var) */
var(--struct-radius)    /* Same token, raw access */
var(--layout-label-tracking)  /* Label letter spacing */
var(--layout-label-weight)    /* Label font weight */
```

## Glass / Blur System

### Standard Classes
```tsx
className="glass-card"           // glass panel (cards, dialogs, Settings)
className="glass-effect"         // lighter glass for score badges, overlays
className="backdrop-blur-sm"     // conditional — only on non-performance-critical elements
```

### Usage Rules
- `glass-card` on: EnhancementModeDialog, Settings panels, modal overlays
- `backdrop-blur` is conditional: `className={cn("...", !reducedMotion && "backdrop-blur-sm")}`
- Never add blur to items that re-render frequently (carousel items, score bars) — performance

### Ambient Orb (dark mode only)
```tsx
className="ambient-orb"   // decorative background orb
```
- Place behind hero sections, not in functional components

## Animation Standards

### Button Interactions
```tsx
className="btn-interactive"   // hover scale + press effect
className="btn-glow"          // subtle glow on hover (accent-colored elements)
```

### Card Entrance
```tsx
className="card-stagger"      // staggered fade-in for lists/grids
```

### Variant Reveal (3-phase)
- Phase 1: image fade in
- Phase 2: score badge slides up
- Phase 3: buttons fade in
- Pattern: `animate-fade-in` + CSS `animation-delay`

## Component Registry (Key Files)

| Component | File | Purpose |
|-----------|------|---------|
| ScoreBreakdown | `src/components/ScoreBreakdown.tsx` | 16-score quantum accordion (open by default) |
| VariantCarousel | `src/components/VariantCarousel.tsx` | Variant images + persistent quantum panel |
| DetailsTab | `src/components/enhancement/DetailsTab.tsx` | Deep score analysis + QuantumPanel |
| DualModeSelector | Uses design tokens (purged hardcoded) |
| EnhancementModeDialog | `glass-card` class |
| ScoreRing | SVG animé ring (v2.3) |

## Dark Mode Premium Rules

1. Background = `coral-dark` (NOT pure black `#000`)
2. Glass panels get `border border-border/30` (subtle, not visible)
3. Coral brand color at `-10% saturation` (less vivid in dark = premium)
4. Vignette acceptable on hero sections
5. Text: `text-foreground` (adaptive) — never hardcode `text-white` on regular content
6. `text-white` only for: overlaid text on images, badge text on colored backgrounds

## Spacing Checklist

- Touch targets: minimum `min-h-[44px] min-w-[44px]` on any interactive element
- Card padding: `p-4` standard, `p-3` compact, `px-3 py-2` for tight inline panels
- Score bars: `h-1.5` mini (quantum sub-scores), `h-2` standard, `h-3` prominent
- Gap between cards: `gap-3` standard grid, `gap-2` tight list

## Anti-Patterns (Never Do)

- Never hardcode `#coral` or specific hex — use tokens
- Never use `backdrop-blur` on elements inside scroll containers (iOS jank)
- Never use `overflow-hidden` on a parent with `backdrop-blur` child (clip bug)
- Never use `font-sans` directly — use `font-body` token
- Never set `border-radius: 8px` directly — use `rounded-struct` token
- Never add `text-muted-foreground` on colored badge backgrounds — use `text-white`

## Tailwind JIT Purge — Dynamic Color Classes (CRITICAL)

**Problem**: Dynamic Tailwind classes built via ternary/template literal are PURGED by JIT at build time.
```tsx
// ❌ WILL BE PURGED — class not in source → JIT removes it
const color = score > 80 ? 'bg-green-500' : 'bg-red-500';
<div className={color} />

// ❌ ALSO PURGED
<div className={`bg-${delta > 0 ? 'blue' : 'red'}-500`} />
```

**Fix**: Use inline styles with explicit hex values for dynamic colors.
```tsx
// ✅ SAFE — inline style always rendered
const fillColor = score > 80 ? '#22c55e' : score > 60 ? '#f59e0b' : '#ef4444';
<div style={{ background: fillColor }} />

// ✅ SAFE for delta overlays
const deltaColor = delta > 0 ? '#3b82f6' : '#f87171';
<div style={{ background: deltaColor, width: `${pct}%` }} />
```

**Project hex palette for data viz:**
- Green (good score): `#22c55e`
- Amber (medium score): `#f59e0b`
- Red (low score/loss): `#ef4444` or `#f87171`
- Blue (gain): `#3b82f6`
- Track (progress bar bg): `rgba(128,128,128,0.25)` — works on both light/dark, no Tailwind needed

**Exception**: Static hardcoded classes like `bg-green-500` (no variable) are safe — JIT sees the literal string.

## Realism / Identity Preservation in UI

Per MOT D'ORDRE (Vague Pre-4 audit):
- Score displays must show texture and imperfection scores (not just overall)
- Skin texture score ≠ smooth = GOOD. Skin texture = preserved = GOOD
- Never design UI to suggest "smoother = better" — preserve identity messaging
