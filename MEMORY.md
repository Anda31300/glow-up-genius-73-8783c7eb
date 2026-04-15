# MEMORY.md — Glow Up Genius (v24.0)

> Lean brain buffer. Sprint history archived in `docs/archive/SPRINT_HISTORY.md`.

---

## CRITICAL WORKFLOW RULES (LOAD FIRST)

### 1. Double Confirmation Protocol
- **Creative mode**: Confirm derivative + mood target alignment BEFORE generation
- **Faithful mode**: Confirm precision locks are LAST words in prompt (never overridden by mood)

### 2. Nine Golden Rules
1. Zero Deconstruction — never touch original engines V1-V4
2. Replicate Sovereignty — FLUX, Master Canvas, Upscaling stay on Replicate
3. Faithful = precision locks LAST, no creative pollution
4. Creative = full contextual deployment (preamble + DA Mood Targets)
5. universalMatrix.ts = single source of truth for strengths
6. No `+=` operator (Loi Unicite v9.1.0)
7. SSE stream integrity — never touch SSE event format
8. Scoring pipeline integrity — never touch scoring logic
9. Character Lock only on human categories

### 3. Token Shield
- `rtk` prefix on ALL bash commands
- grep-before-read on files > 300 lines
- Range reading only (offset/limit)

---

## ARCHITECTURE SNAPSHOT

### Backend (Supabase Edge Functions — Deno)
| Function | File | Purpose |
|----------|------|---------|
| `enhance-image` | `supabase/functions/enhance-image/index.ts` | Main generation orchestrator + SSE |
| `consult-oracle` | `supabase/functions/consult-oracle/` | Gemini vision analysis |
| `telegram-handler` | `supabase/functions/telegram-handler/` | Telegram bot integration |

### Shared (`supabase/functions/_shared/`)
| File | Purpose |
|------|---------|
| `aiClient.ts` | API gateway: Replicate, Gemini, generation functions |
| `universalMatrix.ts` | SSOT strength matrix (model × renderMode × intensity) |
| `goldenMasterPrompt.ts` | Master prompt builder |
| `oracleKnowledge.ts` | Oracle scoring knowledge base |
| `signatureBlend.ts` | Derivative blend builder (renderMode-aware) |
| `contextualDerivatives.ts` | Context preamble + derivative atmosphere |
| `framingLogic.ts` | Composition framing logic |
| `types/gemini.ts` | Shared TypeScript types |
| `corsHeaders.ts` | CORS + security headers |
| `sanitizer.ts` | Prompt sanitization (mode-aware allowlist) |

### Frontend (React + TypeScript — `src/`)
| Component | Purpose |
|-----------|---------|
| `EnhancementFlow.tsx` | Main enhancement wizard |
| `VariantCarousel.tsx` | Variant display + quantum delta |
| `ScoreBreakdown.tsx` | Animated scoring ring + 16-criteria |
| `DetailsTab.tsx` | Inline QuantumPanel + technicalDirectives |
| `CategorySelector.tsx` | Category + derivative picker |

---

## 12 API FUNCTIONS AUDIT (v19.2)

| # | Function | Location | Status |
|---|----------|----------|--------|
| 1 | `callNanoBananaImageGeneration` | aiClient.ts:1522 | OK — Replicate, circuit breaker, 3 retries |
| 2 | ~~`callNanoBananaProGeneration`~~ | ~~aiClient.ts~~ | DELETED v24.0 — dead code (260 lines removed) |
| 3 | `callFlux2MaxGeneration` | aiClient.ts:2831 | OK — FLUX 2 MAX via Replicate |
| 4 | `callRealEsrganUpscale` | aiClient.ts:2441 | OK — Real-ESRGAN 2x/4x |
| 5 | `callGeminiVisionForAnalysis` | aiClient.ts | OK — Gemini 3 Flash |
| 6 | `callGeminiForScoring` | aiClient.ts | OK — 4-factor scoring |
| 7 | `getModelStrength` | universalMatrix.ts | OK — SSOT matrix |
| 8 | `buildGoldenMasterPrompt` | goldenMasterPrompt.ts | OK |
| 9 | `buildContextPreamble` | contextualDerivatives.ts | OK — renderMode guard |
| 10 | `generateFaithfulModePrompt` | contextualDerivatives.ts | OK — DA Mood Targets only |
| 11 | `resolveNegativeConflicts` | signatureBlend.ts | OK — v18.10 |
| 12 | `scoreImageSmart` | aiClient.ts | OK — 1 silent retry before fallback |

---

## RECENT FIXES (v23.1 → v24.0)

### v24.0 — Harmonic Synergy
- **Root cause**: 7 security caps were model-agnostic — FLUX deformed faces, NANO was too conservative
- **Fix**: All caps now model-aware via `bananaModel === 'banana-pro' ? FLUX_VALUE : NANO_VALUE`
- **Cleanup**: `callNanoBananaProGeneration` deleted (260 lines dead code), 28 console.log removed, 3 CI tests fixed

### v23.1 — Biometric Fortress
- **Root cause**: NANO/FLUX creative matrices too aggressive, Identity Pass dead code on initial gen, threshold too strict
- **Fix**: NANO creative recalibrated (balanced 0.70→0.62, intense 0.85→0.68), FLUX balanced 0.55→0.58, intense 0.62→0.63
- **Fix**: Identity Pass threshold 7.5→7.2, dead code fixed (`image` variable), isEstimated guard removed
- **Fix**: bioPrompt enriched with CEPHALOMETRIC ANCHORS + face_descriptions

### v19.2 — isEnhanced Mode Fix
- **Root cause**: isEnhanced flag penalized intentional retouching in scoring
- **Fix**: Scoring now respects isEnhanced context — no penalty for deliberate edits

### v19.1 — technicalDirectives Persistence
- **Root cause**: technicalDirectives from SSE lost during frontend state update
- **Fix**: SSE strategy payload correctly propagated to frontend state

### v19.1 — Master Canvas Guard
- **Root cause**: Erasure zone could target persons; dark-frame artifacts
- **Fix**: Anti-person guard in erasure zone + anti-dark-frame filter

---

## ROUTING MATRIX (v20 Higgsfield Migration)

| User Choice (frontend) | Backend Model | Destination (v20) |
|------------------------|--------------|-------------------|
| Nano Banana (`banana`) | `callHiggsfieldGeneration` | Higgsfield (`nano-banana-2-edit`), fallback → Replicate Nano Banana |
| FLUX 2 MAX (`banana-pro`) | `callFlux2MaxGeneration` | Replicate (UNCHANGED — Quality Lock) |
| Master Canvas | `prepareMasterCanvas` | Higgsfield Ghost Mask ($0), fallback → Replicate flux-fill-dev |
| Upscaling | `callRealEsrganUpscale` | Replicate Real-ESRGAN (unchanged) |

**NOTE**: There is NO "Nano Banana PRO" — `banana-pro` = FLUX 2 MAX. Only Nano Banana Standard migrates to Higgsfield.

---

## SESSION LOG

- **2026-04-15**: V23.1 Biometric Fortress + V24.0 Harmonic Synergy — matrix recalibration, model-aware security caps, Identity Pass fix, dead code cleanup, CI unblocked
- **2026-04-07**: Phase 7.3 AXE 1 — SPRINT_HISTORY.md archived, MEMORY.md restructured (114 lines)
- **2026-04-07**: Phase 7.3 AXE 2 — Higgsfield migration: callHiggsfieldGeneration() in aiClient.ts, routing matrix in enhance-image, smart fallback Higgsfield->Replicate + Sentry
- **2026-04-07**: PROMPT_UNIVERSAL_INSTRUCTIONS.md v11.0.0 — added Phase -1 (Token Shield), Lois Fondamentales (5 laws), Auto-Activation Skills table, Phase POST-SESSION (6 steps), Phase 0 load order clarification
- **2026-04-07**: Created proactive-skill-capture skill (was orphaned reference), optimized CLAUDE.md (removed 130-line RTK duplication)
- **2026-04-07**: ROUTING FIX — banana-pro = FLUX 2 MAX (NOT Nano Banana PRO). Only `banana` routes to Higgsfield. `callNanoBananaProGeneration()` is dead code.
- **2026-04-07**: Master Canvas stays on flux-fill-dev (Higgsfield API has no mask_image support for inpainting)
- **2026-04-07**: Token-Shield protocol anchored in CLAUDE.md (priority rule) + SKILL.md (3 Pillars table + Bash Batching strategy)
- **2026-04-07**: Phase 7.4 — GHOST MASK v15.8: Master Canvas migrated to Higgsfield ($0). Background-Inward Patching for eraser, Sovereign Overlay (40px feathering), Flux fallback. tsc clean.
