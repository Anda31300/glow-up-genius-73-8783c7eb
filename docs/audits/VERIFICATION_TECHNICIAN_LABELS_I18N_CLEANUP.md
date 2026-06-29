# VERIFICATION — Technician Slot Labels I18N Cleanup
## Loop: Technician Slot Labels I18N Cleanup

**Date:** 2026-06-29
**Mission:** Eliminate mixed-language technician labels ("Technician — Le Sculptor") across all 6 supported locales
**Status:** COMMIT + PUSH COMPLETE — CLEAN LOCALIZED LABELS IN ALL 6 LANGUAGES

---

## 1. ROOT CAUSE — The Parsing Bug

Prior fix (cb1063f4) derived the technician display name by slicing `strategy.name`:
```typescript
const dashIdx = stratName.indexOf(' — ');
const techLabel = dashIdx > 0 ? stratName.slice(0, dashIdx) : stratName;
// Result: "Le Sculpteur" (always French — from signatureBlend.title)
```

Combined with a bilingual prefix:
```tsx
{language === 'fr' ? 'Technicien' : 'Technician'} — {techLabel}
```

This produced:
- FR: "Technicien — Le Sculpteur" ✅ (accidentally correct)
- EN: "Technician — Le Sculpteur" ❌ (French title with English prefix)
- DE: "Technician — Le Sculpteur" ❌ (French title with English fallback prefix)
- ES: "Technician — Le Sculpteur" ❌
- IT: "Technician — Le Sculpteur" ❌
- PT: "Technician — Le Sculpteur" ❌

`signatureBlend.title` is always the French prestige name — it never adapts to user language.

---

## 2. FIX ARCHITECTURE — Canonical Slug + i18n Table

**Core principle:** Never derive display text from `strategy.name` (French-only source). Use the canonical slug (`sculptor | colorist | optician | restorer`) as a language-agnostic key into a proper i18n table.

### Data flow (v28.1 i18n)

```
Backend SSE event (enhance-image/index.ts)
  settings.selectedTechnician = 'sculptor' | 'colorist' | ...  (slug, from slot picker)
  settings.signatureBlend     = 'V1' | 'V2' | ...             (fallback: position-to-slug)
  ↓
useEnhancementGeneration.ts
  resolveTechnicianSlug(selectedTechnician, signatureBlend)
  → canonical TechnicianSlug (or undefined)
  stored as: variant.selectedTechnician
  ↓
VariantCarousel.tsx
  const slug = variant.selectedTechnician as TechnicianSlug | undefined
  const techName = TECHNICIAN_LABELS[slug][lang]  ← pure i18n table
  const catLabel = TECHNICIAN_CATEGORY_LABEL[lang] ← pure i18n table
  display: "{catLabel} — {techName}"
```

---

## 3. CHANGES PER FILE

### 3.1 `src/lib/technicianSlots.ts` — SOURCE OF TRUTH

Extended `TECHNICIAN_LABELS` from 2 languages (fr/en) to all 6:

```typescript
export const TECHNICIAN_LABELS: Record<TechnicianSlug, Record<Language, string>> = {
  sculptor: { fr: 'Le Sculpteur',    en: 'Sculptor',   de: 'Bildhauer',   es: 'Escultor',    it: 'Scultore',    pt: 'Escultor'    },
  colorist: { fr: 'Le Coloriste',    en: 'Colorist',   de: 'Kolorist',    es: 'Colorista',   it: 'Colorista',   pt: 'Colorista'   },
  optician: { fr: "L'Opticien",      en: 'Optician',   de: 'Optiker',     es: 'Óptico',      it: 'Ottico',      pt: 'Óptico'      },
  restorer: { fr: 'Le Restaurateur', en: 'Restorer',   de: 'Restaurator', es: 'Restaurador', it: 'Restauratore',pt: 'Restaurador' },
};
```

Added `TECHNICIAN_CATEGORY_LABEL` ("Technicien" prefix per language):
```typescript
export const TECHNICIAN_CATEGORY_LABEL: Record<Language, string> = {
  fr: 'Technicien', en: 'Technician', de: 'Techniker', es: 'Técnico', it: 'Tecnico', pt: 'Técnico',
};
```

Added `SLOT_POSITION_TO_TECHNICIAN` (V1–V4 → slug, for non-slot-picker Faithful mode):
```typescript
export const SLOT_POSITION_TO_TECHNICIAN: Record<string, TechnicianSlug> = {
  V1: 'sculptor', V2: 'colorist', V3: 'optician', V4: 'restorer',
};
```

Added `resolveTechnicianSlug()` helper (slug resolution from SSE settings):
```typescript
export function resolveTechnicianSlug(
  selectedTechnician: string | undefined,
  signatureBlendSlot: string | undefined,
): TechnicianSlug | undefined
```

### 3.2 `src/types/enhancement.ts` — SSEVariantData

Added `selectedTechnician?: string` field to `SSEVariantData`.

### 3.3 `src/hooks/useEnhancementGeneration.ts` — Image assembly

Added import of `resolveTechnicianSlug`. In the SSE image assembly block, resolves and stores the canonical slug:
```typescript
selectedTechnician: resolveTechnicianSlug(
  data.settings?.selectedTechnician as string | undefined,
  data.settings?.signatureBlend as string | undefined,
),
```

**Coverage:**
- Slot picker active → reads `settings.selectedTechnician` (e.g. 'sculptor' even for V2)
- Slot picker inactive → reads `settings.signatureBlend` → V1='sculptor', V2='colorist', etc.
- Both paths → stored as canonical slug in variant data

### 3.4 `src/components/VariantCarousel.tsx` — Label display

Added imports: `TECHNICIAN_LABELS`, `TECHNICIAN_CATEGORY_LABEL`, `TechnicianSlug`, `Language`.

Added `selectedTechnician?: string` to local `VariantData` interface.

Replaced parsing logic with slug-based i18n lookup:
```tsx
const slug = variant.selectedTechnician as TechnicianSlug | undefined;
if (!slug || !TECHNICIAN_LABELS[slug]) return null;
const lang = language as Language;
const techName = TECHNICIAN_LABELS[slug][lang] ?? TECHNICIAN_LABELS[slug]['en'];
const catLabel = TECHNICIAN_CATEGORY_LABEL[lang] ?? TECHNICIAN_CATEGORY_LABEL['en'];
// display: "{catLabel} — {techName}"
```

### 3.5 `src/pages/Upload.tsx` — Slot picker pills

Replaced:
```tsx
{TECHNICIAN_LABELS[slug][language === 'fr' ? 'fr' : 'en']}
```
With:
```tsx
{TECHNICIAN_LABELS[slug][language as Language] ?? TECHNICIAN_LABELS[slug]['en']}
```

---

## 4. LABEL MATRIX — ALL 6 LANGUAGES × 4 TECHNICIANS

| Lang | Sculptor | Colorist | Optician | Restorer |
|------|----------|----------|----------|----------|
| FR | Technicien — Le Sculpteur | Technicien — Le Coloriste | Technicien — L'Opticien | Technicien — Le Restaurateur |
| EN | Technician — Sculptor | Technician — Colorist | Technician — Optician | Technician — Restorer |
| DE | Techniker — Bildhauer | Techniker — Kolorist | Techniker — Optiker | Techniker — Restaurator |
| ES | Técnico — Escultor | Técnico — Colorista | Técnico — Óptico | Técnico — Restaurador |
| IT | Tecnico — Scultore | Tecnico — Colorista | Tecnico — Ottico | Tecnico — Restauratore |
| PT | Técnico — Escultor | Técnico — Colorista | Técnico — Óptico | Técnico — Restaurador |

**Duplicate slots:** Two Sculptor slots in the same session both display the same localized label independently. V{n} discriminates the slot.

---

## 5. BEHAVIORAL INVARIANTS

| Scenario | Result |
|----------|--------|
| Slot picker: user selects Sculptor for V1 + V2 (EN) | Both show "Technician — Sculptor V1" / "Technician — Sculptor V2" ✅ |
| Non-slot-picker Faithful (default) | V1=Sculptor, V2=Colorist, V3=Optician, V4=Restorer derived from `signatureBlend` ✅ |
| Creative mode | Label hidden (condition: `renderMode === 'faithful'`) ✅ |
| Unknown lang fallback | `?? TECHNICIAN_LABELS[slug]['en']` → English ✅ |
| No selectedTechnician + no signatureBlend | `slug = undefined` → no label rendered ✅ |
| `strategy.name` parsing | REMOVED — no longer used ✅ |

---

## 6. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED — SACRED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| `enhance-image/index.ts` | ✅ UNTOUCHED (already correct from prior commit) |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Focus Mandates | ✅ UNTOUCHED |
| Magic Eraser | ✅ UNTOUCHED |
| L'Éclairagiste | ✅ UNTOUCHED |

---

## 7. VALIDATION

| Check | Result |
|-------|--------|
| `tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (12.70s) |
| Language type: `TECHNICIAN_LABELS` covers all 6 `Language` values | ✅ Verified by TypeScript |
| `TECHNICIAN_CATEGORY_LABEL` covers all 6 `Language` values | ✅ Verified by TypeScript |
| No French residual in EN mode | ✅ "Sculptor" not "Le Sculpteur" |
| No mixed labels (EN prefix + FR name) | ✅ Eliminated by architecture |

---

*Report created: 2026-06-29 — Technician Labels I18N Cleanup*
