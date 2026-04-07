# Sprint History — Glow Up Genius (Archive)

> Archived from MEMORY.md on 2026-04-07. Reference only — not loaded in AI context.

## Session State (2026-02-26)
- **Plan A "Surgical Precision" COMPLETE**: All 5 waves (W1-W5) implemented
- tsc = 0 errors, vitest = 150/150 pass, vite build = OK

## Vague v18 (Sprint 1 "Quantum Visible") — DONE
- DetailsTab v18.2: inline QuantumPanel always visible for variants (commit 30b6865)
- VariantCarousel: quantum delta evolution original → all variants (commit f43f944)
- ScoreBreakdown: animated ring + quantum section (commit 563a47b)
- improvement_delta: real calculation `quantumScores.final_score - (body.originalScore ?? 0)` (enhance-image:1994)

## Sprint 2 "Quantum Connected" — DONE (2026-03-13)
- ScoreBreakdown accordion: `useState(true)` — 16 criteria visible by default
- calculateRefinementGoal: always targets weakest absolute sub-score
- VariantCarousel: persistent quantum 16-criteria panel added below image (out of TooltipContent)

## v18.12 — Guard + qualityGoal Purge + Multi-Refinement — DONE (2026-03-15)
- **P0-1**: Guard Fusion Bridge — `&& (!removalPoints?.length) && !masterCanvasUsed` → Magic Eraser + Master Canvas réparés
- **P0-2**: `signatureBlend.ts` renderMode propagé dans 4 builders → `qualityGoal=''` si faithful → IRIS protection restaurée
- **P1-1+P1-2**: Multi-cycle refinement (cap 2→10, arret score>=9.6), beforeScores=afterScores si pas de quantum initial
- **P1-3**: `technicalDirectives` dans SSE strategy payload → section "Expertise Appliquée" dans DetailsTab
- Audit doc créé: `docs/architecture/AUDIT_ETAT_ACTUEL_VS_CIBLE_v18.11.md` (score global 74→86/100 post-P0)
- **Pattern clé**: signatureBlend.qualityGoal = chemin résiduel qui bypasse la Quarantaine v18.11 → renderMode doit être propagé jusqu'au builder pour neutraliser

## Sprint I "Faithful Quarantine" v18.11 — DONE (2026-03-15)
- **Root cause**: v18.5+ injected DA Mood Targets (contextualStr) + contextPreamble AFTER faithful engine → model prioritized aesthetic descriptions over precision locks → scores DROPPED
- **RÈGLE D'OR**: Last words of faithful prompt = precision locks, NOT mood descriptions
- **Fix (2 files)**: enhance-image/index.ts faithful branch → ONLY Fusion Bridge injected; contextualDerivatives.ts buildContextPreamble → guard `if(renderMode==='faithful') return ''`
- **Creative mode**: unchanged (full contextual deployment — preamble + DA Mood Targets)
- **Fusion Bridge format**: `"Execute [derivative] mood through [technician method]. [negative constraint]."`
- Commit: `7703464`

## Sprint H + v18.9 + v18.10 — DONE (2026-03-15)
- Sprint H: barnacles purge from framingLogic.ts + SSS to sanitizer whitelist
- v18.9: `recipeContext: ''` purges creative pollution from faithful engine
- v18.9: SSE strategy.name = `signatureBlend.title` in faithful mode
- v18.10: `resolveNegativeConflicts()` — filters technician negatives conflicting with derivative mood
- v18.10: `technicianNegativePrompts` wired to Nano Banana via aiClient.ts
- v18.10: SSEVariantData.strategy field added + wired in useEnhancementGeneration.ts
- v18.10: SafetyGuardrails fix — `imageBase64ForScoring` hoisted to avoid URL-as-Base64 Gemini 400

## Sprint 3 "Final Polish" — DONE (2026-03-13)
- **AXE 1 [i18n]**: `t_quantum(key, lang)` function — proper 6-language labels for quantum scores
- **AXE 2 [DB]**: quantum_scores JSONB saved to history on generation complete
- **AXE 3 [UX]**: 1 silent retry in `scoreImageSmart` on transient errors before legacy fallback
- **AXE 3 delta fix**: `improvement_delta` during refinement uses `previousVariantScore` instead of `originalScore`
- **CLEANUP**: Deleted dead code `src/hooks/useHistoryPolling.ts`

## Sprint "Convergence Souveraine" — DONE (2026-03-15)
- **AXE S**: `isPortraitContext` regex fixed — added `couple|group` → identity weight 0.40 for couples
- **AXE H**: `oracleKnowledge.ts:134` GROUP_MIN_STRENGTH updated 0.65 → 0.42
- **AXE G**: `convertLegacyToEvaluationScores` — added ±0.1-0.3 synthetic variation
- **AXE I**: quantum_scores saved per-variant to history DB BEFORE complete event
- **AXE C**: `contextualDerivatives.ts` CONNECTED to pipeline
- **AXE X**: Nano Banana retry on AbortError/timeout/503/502 with exponential backoff
- **AXE J**: EnhancementContext already complete (v15.4 V3.2) — confirmed
- **AXE R**: corsHeaders.ts already has all 5 security headers — confirmed

## Sprint F "Derivatives Depth" Plan A — DONE (2026-03-15)
- **Axe F1**: `buildContextPreamble()` — bridges weather/time_of_day/scene_type to derivative prompts
- **Axe F2**: `getBackgroundInstruction()` — derivative-specific location pools (8 categories, 8-10 locations each)
- **Axe F3**: `generateFaithfulModePrompt()` — per-derivative atmosphere signature
- **Axe F4**: ScoringModeToggle descriptions updated in all 6 languages
- **v18.6 Gap 1**: `generateFaithfulModePrompt` upgraded to Color Science (DA Mood Targets)
- **v18.6 Gap 2**: `buildContextPreamble` adds `renderMode` param
- **v18.7 Environmental Brain**: time_of_day/weather as physical directives, Thermal Check, Gender Intelligence
- **v18.6 Gap 3**: `CategorySelector` — inline dynamic hint (Faithful vs Creative) in 6 languages

## Sprint H "Signal 4K Pur" — DONE (2026-03-15)
- Barnacle purge from framingLogic.ts (duplicate Lighting/Sharpness lines)
- `subsurface scattering` moved to sanitizer whitelist (vital skin physics)

## v18.8 Semantic Fusion — DONE (2026-03-15)
- Root cause: Sprint F injected Kelvin/% values AFTER 4 blend methods → contradictory instructions
- Fix: `buildContextPreamble` = ADDITIVE layer, `generateFaithfulModePrompt` = DA Mood Targets only (no Kelvin/%)
- Architecture rule: Sculptor/Colorist/Optician/Restorer = HOW. `generateFaithfulModePrompt` = WHAT.

## v18.7 UI Fixes — DONE (2026-03-15)
- Quantum bars: inline styles (hex) replacing dynamic Tailwind classes (JIT purge fix)
- Expert's Choice: badge-only (compact overlay)
- Refinement SSE buffer: `sseBuffer` accumulation fix for TCP chunking

## v18.9 Faithful Engine Purge — DONE (2026-03-15)
- Root cause: `callGeminiVisionForAnalysis` called with `intensityMode` not `renderMode`
- Fix: `recipeContext: ''` in faithful mode + strategy uses `signatureBlend.title/philosophy`

## Critical Bugs Found & Fixed (historical)
- `enhance-image/index.ts`: `authenticatedUserId` TDZ causing "failed to fetch"
- `enhance-image/index.ts`: OUTPAINTING paradox — fixed with `userRequestedOriginal`
- `EnhancementModeDialog.tsx`: User preferences auto-loaded 'creative' even for 'subtle' mode
- `consult-oracle` + `telegram-handler`: Model deprecated → `gemini-2.5-flash`
- Gift cards/promo codes: RLS policies missing WITH CHECK for INSERT
- Sanitizer stripped 3D terms in Creative mode

## Audit Scores Timeline
- Post-UX V2 "Prestige Layer": ~82/100
- Post-Sprint 1 "Quantum Visible": ~91/100
- Post-Sprint 2+3: ~97/100 (estimate)
- Post-"Convergence Souveraine": ~92/100
- Post-Sprint A + Audit Derivatives: ~88/100 (recalibrage honnête)
- Post-Sprint F + v18.7 UI: ~93/100
- Post-v18.12: 92/100 (C:89 D:93 E:93 A:94 B:85 F:96)
- Post-v18.13: ~96/100

## Skills Built/Updated (2026-03-13)
- `photo-research` — CC0 methodology
- `feature-connectivity-audit` — 7-checkpoint data flow audit
- `proactive-skill-capture` — meta-skill: automatic skill creation
- `glow-up-ui-patterns` (NEW) — Piliers Bridge tokens, glass-card, dark mode rules
- `glow-up-protocol` updated — Zero Deconstruction + 13-dim Mission Coverage Matrix
