# UI DIRECTIVE EXPLANATION — VERIFICATION

**Date:** 2026-07-02
**Mission:** ADDENDUM SPRINT — Dynamic Directive UI Explanation (Combos tab)
**Base commit:** `eb1d067b` (D1 gating) · **Mini Pre-Compliance:** validated (frontend-only GO)
**Verdict:** ✅ **VERIFIED — FRONTEND-ONLY, ZERO GENERATION IMPACT**

---

## 1. Mission summary

Inside the existing Combos/advice tab (Faithful mode), each selected technician now shows a short premium explanation: what the analysis detected → what this technician will focus on and how. Display layer only — derived client-side from `result.quantum_scores` already present in the component scope. The Dynamic Directive Engine itself is not consulted; prompt injection remains structurally disabled (D1 unchanged).

## 2. Files changed (2 + this doc)

- **NEW** `src/lib/technicianExplanations.ts` — `getTechnicianExplanation()` + 6-language copy (pattern mirrors `TECHNICIAN_LABELS`)
- `src/pages/Upload.tsx` — 1 import + explanation line in the faithful branch of `TabsContent value="advice"` (13 lines: 10+/3−)

## 3. Proof frontend-only / 4. No backend touched

`git diff --stat` + `git status --porcelain=v1`: modified = `src/pages/Upload.tsx` (+ pre-existing `Capture.JPG`, never staged); untracked new = `src/lib/technicianExplanations.ts`. **Zero files under `supabase/functions/**`**, zero adapters, zero scoring/billing/Freemium files. No new network call, no SSE change, no API change — the helper reads data already delivered by the existing analysis response.

## 5. Proof no prompt injection

The helper is a pure display function. `promptInjectionPosition: 'none'` (signatureBlend.ts, literal type) and the D1 gating (`eb1d067b`) are untouched. Nothing the frontend sends to the backend changed (`technicianSlots` payload at Upload.tsx:597 untouched) → generation behavior byte-identical.

## 6. UI behavior summary

Per technician slot card: header row `V{n} — Technicien — {Name}` (unchanged) + one muted line below:
- Weakness detected → `"{issue} → {Name} {action}"` — issue chosen among user-facing families (**lighting, color, clarity, texture, presence, background**) by technician affinity (sculptor→presence/lighting, colorist→color, optician→clarity/presence, restorer→texture/clarity, eclairagiste→lighting/background), weakest-first.
- No internal labels can leak: sub-score keys (`skin_texture`, `lighting_match`…) and severity labels (`REPAIR`…) are mapped internally and never rendered.

## 7. Auto invariant confirmation

`auto` slot → generic line ("Auto will choose the most relevant retouching approach based on the analysis.") — never pretends to know the resolved technician pre-generation. B3 Card/Label Truth Invariant preserved (existing "Auto" name display unchanged).

## 8. Fallback behavior

- `quantum_scores` missing/malformed → generic signature line (null-safe defensive walk, unknown keys ignored, `Number.isFinite` guard).
- No sub-score ≤ 8.5 → excellence line: "The image is already strong. {tech} will refine its signature while preserving a natural result."

## 9. i18n coverage

All 6 languages (en/fr/es/de/it/pt) covered in `COPY: Record<Language, ExplanationCopy>` — 6 issue lines + 5 technician actions + auto + excellent + generic per language. `translations/*.ts` untouched (not required).

## 10. tsc result

`./node_modules/.bin/tsc.cmd --noEmit` → exit 0, zero errors. Dark-mode safe classes only (`text-muted-foreground`, `bg-muted/30`, `border` — semantic tokens).

## 11. Runtime visual validation plan

After deploy: run a Faithful analysis (portrait), open the Combos tab —
- each slot shows one 1-2 line explanation matching its technician school;
- an Auto slot shows the generic Auto line;
- a very strong image (all sub-scores > 8.5) shows the excellence line;
- switch language (fr/en/…) → copy follows;
- verify dark mode rendering;
- generate → results identical to pre-change behavior (no generation diff expected).

---

`UI DIRECTIVE EXPLANATION VERIFIED — FRONTEND-ONLY, ZERO GENERATION IMPACT`
