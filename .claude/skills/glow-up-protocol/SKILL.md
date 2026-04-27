---
name: glow-up-protocol
description: >
  This skill enforces the Glow Up Genius anti-regression universal protocol on every session and
  every mission on this project. It should be activated automatically at the start of any work on
  the Glow Up Genius codebase, without explicit user request. It applies the PROMPT_UNIVERSAL_INSTRUCTIONS
  methodology at every appropriate moment: Phase 0 mandatory reading before any code, Phase 0.5
  proactive clarification and 30 TO 3 plan proposals, double-confirmation for Creative/Faithful
  modes, file cascade verification, post-commit architecture doc update, and final verification
  checklist. This skill governs ALL technical tasks — bug fixes, features, refactors, audits,
  new categories/derivatives, schema changes — without exception.
---

# Glow Up Genius — Universal Anti-Regression Protocol

Full reference: `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md`

## When This Skill Is Active

Always — on every session and every task on this project. No explicit invocation required.

---

## Phase -1 — TOKEN SHIELD (BEFORE EVERYTHING — NON-NEGOTIABLE)

**Activated automatically at session start. No user request needed. Zero exception.**

### RTK Mandatory
- **Every bash command** prefixed with `rtk` — including chained commands (`rtk git add . && rtk git commit`)
- No bare `git`, `ls`, `grep`, `npm`, `npx`, `tsc`, `curl` — always `rtk`

### File Reading Protocol (anti-bloat)
- **Files >300 lines**: FORBIDDEN to read without a targeted `Grep` first
- After grep → `Read` with `offset` + `limit` (±30 lines around target)
- **Never** read 1000+ lines for a 10-line modification
- Phase 0 mandatory files are the ONLY exception (PROMPT_UNIVERSAL_INSTRUCTIONS.md — read first 200 lines max)

### The 3 Pillars (Token-Shield Core)

| Pillar | Rule | When |
|--------|------|------|
| **Grep+Range** | `Grep` target → `Read` with `offset`/`limit` (±30 lines) | Every file >300 lines |
| **Sub-Agents** | `Task(Explore)` for broad searches | Any search requiring >3 queries |
| **Bash Batching** | Combine N info commands into 1 `rtk` bash call | When ≥3 independent pieces of info needed |

### Context Economy Enforcement
- **Grep before Read** — always locate the exact zone first
- **Range reading** — always use `offset`/`limit` params after targeting
- **Bash batching** — when needing multiple independent facts (file sizes, line counts, env vars), combine into one `rtk` bash call with `&&` instead of N separate tool calls
- **5-line research summaries** — external docs summarized in ≤5 lines before applying
- **Map access** — consult architecture docs to locate modules BEFORE blind directory exploration
- **Subagents for exploration** — use Task tool (Explore type) for broad searches instead of sequential reads
- **No duplicate reads** — never re-read a file already in context window

### God-Module Registry (NEVER read in full — Grep+Range ONLY)

| File | Lines | Max Read Window |
|------|-------|-----------------|
| `_shared/aiClient.ts` | 4481 | ±30 lines around grep match |
| `enhance-image/index.ts` | 2957 | ±30 lines around grep match |
| `_shared/goldenMasterPrompt.ts` | 1780 | ±30 lines around grep match |
| `_shared/universalMatrix.ts` | 752 | ±30 lines around grep match |

**Root cause of 122k token blowout**: 3 Explore agents each read aiClient.ts (4481 lines) + enhance-image/index.ts (2957 lines) in full = ~90k tokens wasted. NEVER AGAIN.

### Verification
- Run `rtk gain` after every significant block of actions to track savings
- Target: >50% token reduction vs raw commands

---

## Phase 0 — Mandatory Reading (BEFORE ANY CODE)

Read these files before starting any modification:
- `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` (first 200 lines) — anti-regression rules, past errors, checklists
- `instructions.txt` — current mission axes and specific directives
- Relevant architecture files (GLOW_UP_SYSTEM_ARCHITECTURE if present)

**ABSOLUTE RULE**: Never start coding without reading first.
**ABSOLUTE RULE**: Apply PROMPT_UNIVERSAL_INSTRUCTIONS.md from A to Z — every phase, every checklist, every rule. Not partially, not "the important parts" — ALL of it.

---

## Phase 0.5 — Proactive Clarification

Before implementing:
- Identify all conflicts and ambiguities in the request
- Ask clarifying questions BEFORE guessing intent
- Propose minimum 2 plans using **30 TO 3 methodology**
- Mark the RECOMMENDED plan clearly
- Wait for user validation before proceeding

---

## 30 TO 3 — Decision Methodology

Simulate 30 mental plans, evaluate on Impact / Feasibility / Effort-Value, present only the 3 best:

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDE): [Title]                                |
|   Impact: X/10 | Faisabilite: X/10 | Effort/Valeur: X/10   |
|   Pourquoi: [1-2 phrases]                                   |
|   Fichiers: [impacted files]                                |
|   Risques: [possible regressions]                           |
+-------------------------------------------------------------+
| PLAN B: [Title]                                             |
|   Impact: X/10 | Faisabilite: X/10 | Effort/Valeur: X/10   |
+-------------------------------------------------------------+
| PLAN C: [Title]                                             |
|   Impact: X/10 | Faisabilite: X/10 | Effort/Valeur: X/10   |
+-------------------------------------------------------------+
```

**Required for:** new waves, architecture decisions, critical bugs, refactoring, choosing between approaches.
**Not required for:** typo fixes, missing imports, tasks fully specified by user.

---

## Development Checklist (Phase 1-3)

Before writing code:
- Grep for existing pattern FIRST, copy the style, never reinvent
- Identify all connected files (cascade map below)
- Use SAME variable names as codebase (`sub`, `isHairFocus`, etc.)
- When adding a field: update `normalizeScores()` + ALL JSON examples + TypeScript interfaces
- Null-safety: `(variable || '').toLowerCase()` — choose one pattern per file, no mixing
- Conditional rules: always check focus, gender, mode BEFORE applying a rule

---

## Double Confirmation — Creative & Faithful Modes

Before touching ANYTHING affecting Creative mode:
1. Ask: "Je vais modifier [X] qui affecte Creative mode. Es-tu sur?" -> WAIT FOR ANSWER
2. Ask: "Confirmation finale: cela peut impacter les noms dynamiques. On y va?" -> WAIT FOR ANSWER
3. Only then: proceed with EXTREME caution

Before touching ANYTHING affecting Faithful mode:
1. Ask: "Je vais modifier [X] qui affecte Faithful mode. Es-tu sur?" -> WAIT FOR ANSWER
2. Ask: "Confirmation finale: cela peut impacter le PRO RETOUCHING. On y va?" -> WAIT FOR ANSWER
3. Only then: proceed with EXTREME caution

**RED-level protected files (review mandatory):**
- `_shared/universalMatrix.ts`
- `_shared/promptGenerator.ts`
- `_shared/types/gemini.ts`

**Absolute bans:**
- Never modify Creative/Faithful without the 2 confirmations
- Never add forced structures (ex: "4 RECIPE STRUCTURE")
- Never copy patterns from one mode to the other without validation
- **NEVER append text after `buildFaithfulPrompt()` output except the Fusion Bridge** — anything appended is read LAST by the image gen model and overrides precision locks. DA Mood Targets, contextPreamble, weather/time directives are Creative-only tools. (v18.11 lesson: caused score regression across ALL faithful variants)

**RÈGLE D'OR — Prompt Ordering (Faithful Mode):**
Last words of faithful prompt MUST be precision locks (ZONE_SYSTEM / TECHNICIAN_FUSION), not mood descriptions.
- SAFE to append: `🔗 TECHNICIAN FUSION [X]: Execute [derivative] mood through [technique]. [constraint].`
- FORBIDDEN after faithful engine: DA Mood Targets, contextPreamble, vibe/atmosphere descriptions
- `buildContextPreamble` = Creative-only. Enforce with guard: `if(renderMode==='faithful') return ''`

---

## Continuous Questioning Rule

Ask questions throughout — not just before coding:
- BEFORE coding: ambiguities, architecture choices
- DURING development: unexpected blockers, undocumented dependencies
- DURING audits: detected inconsistencies, conflicting rules
- BETWEEN completion and audit: validate correction plan before implementing

Anti-patterns to avoid:
- Guessing user intent
- Making important decisions silently
- Continuing despite doubt "because it'll probably be fine"
- Reporting a problem only at the end when discovered mid-way

---

## File Cascade Map

**If modifying `analyze-image/index.ts`:** check promptGenerator.ts, universalMatrix.ts, aiClient.ts, types/gemini.ts

**If modifying `promptGenerator.ts`:** check analyze-image, enhance-image, contextualDerivatives.ts, **goldenMasterPrompt.ts (MANDATORY)**

**If modifying a JSON schema:** check normalizeScores(), ALL JSON examples (FR + EN), TypeScript interfaces, validateGeminiRecipes()

**If modifying `enhance-image/index.ts`:** check universalMatrix.ts, all consumers
- v27.0: CREATIVE_LEAK_REGEX split into CREATIVE_MODE_REGEX (always) + COSMETIC_LEAK_REGEX (conditional on `!isMakeupFocus && !isHairFocus`). When adding new cosmetic terms to strip, add to COSMETIC_LEAK_REGEX only.
- v27.0: Fusion Bridge uses proportional weighted CCT + blended goalTags when multi-derivative. Single derivative = original v18.1 behavior.
- v28.0: `derivative` param at line 1579 now uses PRIMARY (from V27.2 reduce()), not `derivatives[0]` (arbitrary order).
- v28.0: Weight-Tiered Vocabulary Gating — all proportional blocks gated by `getWeightTier()` from signatureBlend.ts. TRACE (<15%) = no vocab. ACCENT (15-30%) = condensed. SIGNIFICANT (30-55%) = standard. DOMINANT (>55%) = emphasis.
- v28.2: ACCENT tier RESTORED with physics-only extraction (CCT, EV, stops, ratios) — derivative NAME stays gated. Over-correction anti-pattern: never kill physics specs when fixing style-trigger issues.
- v28.2: SSE description uses `derivative` (PRIMARY by weight) not `derivatives?.[0]`. Condensed `recipeCoherentPrompt` (first sentence, max 120 chars) appended to card description.

**goldenMasterPrompt.ts alert (v9.0.9):** Before any modification related to ANIMALS, POSES, or ACCESSORIES — read goldenMasterPrompt.ts lines 950-990. A downstream filter in enhance-image does NOT fix a bad upstream Gemini configuration.

**New entity protocol:** See `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` section "PROTOCOLE D'EXTENSION v8.0.3" for full file list when adding new categories or derivatives.

**If modifying `contextualDerivatives.ts` derivatives:**
- `getBackgroundInstruction()` — derivative-specific location pools (8 categories). Adding a new derivative → add a new `if` branch with 5-10 specific locations.
- `generateFaithfulModePrompt()` — per-derivative atmosphere signature (DA Mood Targets — Creative only, quarantined from faithful).
- `buildFaithfulDerivativeContext()` — v18.1 étage 2.5: physics-based CCT + contrast + skin specs. New derivative → add entry to `physicsMap` Record. Uses TECHNICAL vocabulary only (Kelvin, %, optical terms).
- `buildContextPreamble()` — exported function called from enhance-image. Returns '' for faithful (v18.11 QUARANTINE — SACRED). Creative-only: weather/time_of_day/scene_type.
- `generateFaithfulBackgroundFocusPrompt()` — special case: Faithful + "Arrière-plan" focus. New derivative → add `backgroundSuggestion` branch.

**If modifying `faithfulEngine.ts`:**
- `FaithfulEngineParams` interface — includes `derivative` + `derivativeWeights` (v18.1) + `secondaryRefinementGoals` (v25.1)
- `buildFaithfulPrompt()` — 7+ étages prompt assembly. Étage 2.5 (DERIVATIVE_CONTEXT + QUANTUM_DIRECTIVE) between SMART_RESTORATION_LOCK and ZONE_SYSTEM.
- **NEVER append mood vocabulary after ZONE_SYSTEM** — only Fusion Bridge is safe to append
- v26.1→v27.0: Étage 2.5 DERIVATIVE_CONTEXT = `[technicianDerivativeMandate, derivativeContext, quantumDirective]` — mandate is HEAD segment
- v27.0: technicianDerivativeMandate is now PROPORTIONALLY BLENDED when multi-derivative (iterates derivativeWeights, format: `[DERIV_A X%]: mandate\n[DERIV_B Y%]: mandate`). Single derivative = original v26.1 behavior.
- v25.2: Secondary goals use `WEAKNESS_VOCABULARY` + `TECHNICIAN_WEAKNESS_AFFINITY` from signatureBlend.ts (PRIMARY+SECONDARY technicians per weakness, condensed 5-8 lines each)
- Multi-criteria refinement: `secondaryRefinementGoals` injected after primary corrective pass block with EQUAL EFFORT MANDATE
- v28.2: ACCENT tier RESTORED in faithfulEngine — multi-unit regex extracts CCT/EV/stops/ratios from faithfulGoals WITHOUT derivative name. TRACE stays fully gated. Over-correction anti-pattern: physics specs have ZERO style-hijacking power, never gate them with style terms.

**If modifying `enhancementScoring.ts`:**
- `calculateRefinementGoal()` — frontend SSOT for refinement targeting. Returns `RefinementResult` with `secondaryGoals` (v25.2: top 3 weakest, NO threshold filter — absolute targeting)
- Mirror changes in backend `types/gemini.ts:calculateRefinementGoal()` — FE/BE must stay aligned
- Imports from `scoringConstants.ts` — verify constant names match

**If modifying `VariantCarousel.tsx`:**
- Mini-delta badges (v25.1 restored) — `improvement_delta` from `VariantScoreData`
- Auto-scroll logic uses sorted position (score desc) — visual index ≠ array index
- `RefinementLoader` overlay — `isRefining` prop controls activation
- Types: `isRefinement`, `refinedFrom`, `refinementGoal` on `VariantData`

**If modifying `enhance-image/index.ts` Identity Pass:**
- Refinement Identity Pass (lines ~2318-2396): per-goal corrective prompts (fix_osteological, fix_feature_fidelity, fix_skin_texture, fix_skin_tone)
- v18.1: `refinementFaceAnchors` (face_descriptions) appended to all Identity Pass prompts
- v26.2: BODY COHERENCE LOCK (somatotype/pilosité/muscle definition) appended after face anchors
- v28.3: `referenceImageForIdentity` now has fallback chain: originalImageUrl → originalImageBase64 → image (body.imageBase64). Before v28.3, refinement with null originalImageBase64 silently skipped Identity Pass.
- Biometric Fortress (v23.1, lines ~2483-2537): initial generation corrective pass, also has v26.2 BODY COHERENCE LOCK
- v28.3: bioPrompt includes DNA LOCK + MYOLOGY FREEDOM + bigonial width in CEPHALOMETRIC ANCHORS

**If modifying `faithfulEngine.ts` HUMAN_BIOMETRIC_LOCK:**
- v28.3: DNA LOCK (osteological immutable) + MYOLOGY FREEDOM (expression authorized if skeletal anchors pixel-fixed). Bigonial width added to CEPHALOMETRIC_ANCHORS.

**If modifying `faithfulFocusRules.ts`:**
- `FAITHFUL_ALLOWED_FOCUS` — Record of category → allowed focus indices. Adding a new focus → add index + EQUIVALENTS array + isFocusValidForFaithful branch.
- v27.0: selfie = `[0, 5, 6]` (Full Image, Makeup, Hairstyle). Background always added dynamically.
- `isFocusValidForFaithful()` — Multi-language equivalents checked per focus type. New focus → add EQUIVALENTS const + if-branch in the function.
- `getAllowedFocusLabels()` — Generates UI badge labels from indices. Auto-includes new indices via subCategories[index].

**If modifying `goldenMasterPrompt.ts` buildFaithfulMatrix():**
- Hair rules (lines ~686-710): 3 intensity levels, color ALWAYS FORBIDDEN. v27.0: SOTA vocabulary (follicle occlusion, strand refraction) graduated by intensity.
- Makeup rules (lines ~718-756): Gender-gated (female, confidence ≥ 0.80, not child), 3 intensity levels. v27.0: SOTA vocabulary (pigment layer suspension, dermis blending) graduated by intensity.
- Adding new focus → add new rules block with intensity gradation + SOTA physics terms + negative guard for non-focus case.

**If modifying `signatureBlend.ts` derivatives:**
- `getDerivativeZonePriority()` — 12 derivative entries with numerical params + `faithfulGoals: {v1, v2, v3, v4}`. New derivative → add full entry including faithfulGoals.
- v26.1: faithfulGoals[techKey] injected as HEAD of étage 2.5 DERIVATIVE_CONTEXT via faithfulEngine.ts
- `faithfulGoal` (singular) is also injected in technicalDirectives (4 locations) via `dzp.faithfulGoal` — update ALL 4 if pattern changes.

---

## Post-Commit — Mandatory Update

After EACH commit, update the architecture doc:
- Increment version (e.g. v2.4.2 -> v2.4.3)
- Add section describing changes
- Document new patterns introduced
- Add location markers (file + approximate line numbers) for all modifications

---

## Final Verification Template

Before validating any modification, confirm YES to each item:
```
- Pattern aligned with existing codebase?
- All connected files checked?
- Data transfer complete (normalizeScores)?
- JSON examples updated?
- Conditional rules respected (focus, gender, mode)?
- Gender check applied where applicable?
- Null-safety implemented?
- TypeScript compiles: npx tsc --noEmit (or deno check for Supabase functions)
- Deno tests pass: `deno test` in supabase/functions/ — failing tests block ALL backend deployment (v24.0 lesson: 3 test failures silently blocked deployment for entire sprint)
- No unused variables/imports?
- Test manual if applicable?
- Final grep to verify no file was forgotten?
```

---

## Context Economy Rule (MANDATORY — every session)

Apply automatically on every task, without user request:

1. **GREP BEFORE READ** — forbidden to read_file on any file >300 lines without a grep first. Use grep to locate the target line, then read ±30 lines around it. Exception: Phase 0 mandatory files.
2. **RANGE READING** — after grep, always use read_file with start_line + end_line. Never read dead code or useless imports outside the action zone.
3. **RTK ON ALL CONSOLE COMMANDS** — prefix every bash command with `rtk` (rtk git, rtk tsc, rtk vitest, rtk grep, etc.). No bare commands. Do not ask the user to confirm things you can verify yourself in 1 read.
4. **EXTERNAL RESEARCH = 5-LINE SUMMARY** — if external docs needed (Sentry, Supabase, Replicate, GitHub...), summarize findings in ≤5 lines BEFORE applying to code.
5. **MAP ACCESS** — consult ARCHITECTURE.md / PROMPT_UNIVERSAL_INSTRUCTIONS.md to locate modules BEFORE blindly exploring directories. Never run multiple successive read/glob on the same directory if the architecture map already answers the question.

---

## The 9 Golden Rules

1. GREP BEFORE WRITING — always find the existing pattern first
2. COPY, DON'T INVENT — use the codebase style
3. VERIFY THE CASCADE — one change can impact multiple files
4. CONDITIONAL = EXPLICIT — always write conditions clearly
5. NULL-SAFE BY DEFAULT — always handle undefined/null
6. EXAMPLES = SCHEMA — examples must always reflect current schema
7. CLARIFY BEFORE ACTING — propose plans before coding
8. 30 TO 3 — apply systematically for all significant decisions
9. CONTEXT ECONOMY — (1) grep before read on files >300 lines, (2) range reading with start/end line, (3) rtk always, (4) 5-line research summaries, (5) map access before blind exploration
10. CASING MATCH — When reading object properties, ALWAYS verify the exact casing in the TypeScript interface (`types/gemini.ts` for scores). `sub_scores` ≠ `subScores` — this caused V20.0 quantum synergy to be 100% blind for weeks (v25.0 lesson)

---

## LOI APPROBATION EXPLICITE (v9.2.0)

**Any action not explicitly requested by the user but triggered by a skill must be:**
1. Clearly described in a dedicated section ("Action non demandée — proposition")
2. Justified (which skill triggered it and why)
3. Presented BEFORE execution — never execute silently
4. Filtered by Pareto: only surface if 20% effort → 80% felt impact. Drop the rest.

**Examples requiring explicit approval:**
- Detecting a UI issue during a backend task → propose, don't fix silently
- A skill suggesting an audit mid-session → present the findings, wait for "go ahead"
- Refactoring noticed while fixing a bug → surface the issue, don't touch it

**Pareto Filter (applies to all suggestions):**
- High impact = user sees/feels the difference in <1 session
- Low effort = implementable in <2 hours OR pure code (no migration, no risk)
- If BOTH conditions are not met → add to backlog, don't interrupt current mission

---

## LOI ABSOLUE — Zero Deconstruction (v9.1.0)

**NEVER deconstruct existing engines. Only connect what's missing and optimize what exists.**

- No `+=` operator on existing data structures
- No engine deconstruction (universalMatrix, promptGenerator, goldenMasterPrompt)
- No redesigning data flows — just connect existing ones
- No moving logic between layers without explicit user approval
- When fixing a bug: open what's closed, connect what's disconnected, pass what's dropped
- When a feature "doesn't work": use `feature-connectivity-audit` skill FIRST

---

## Mission Coverage Matrix (MANDATORY on every significant task)

On every mission, cover ALL of these dimensions before validating:

| Dimension | What to Check |
|-----------|--------------|
| Backend<>Frontend | Data generated? Transmitted in SSE/API? Received and stored in state? |
| Frontend<>Frontend | Prop drilling complete? Context values propagated? State synced? |
| Backend<>Backend | DB saves complete? Cross-function data passing correct? |
| Security | RLS policies? Auth checks? No exposed secrets? Input validated? |
| Intuitiveness | User can find the feature without instructions? No hidden toggles? |
| Intelligence | System uses all available data to make smart decisions? No hardcoded fallbacks? |
| Aesthetics | Colors consistent with design tokens? Typography correct? Spacing harmonious? |
| UX | Mobile touch targets? Error states handled? Loading states? Accessibility? |
| Multi-platform | Works on mobile, tablet, desktop? Social media format constraints respected? |
| Performance | No unnecessary re-renders? Heavy ops memoized? Bundle size not bloated? |
| i18n | All new strings in all 6 languages? No hardcoded French/English? |
| Anticipation | Conflicts between new code and existing engines? Risk of deconstruction? Missing connections? |
| Skill Capture | New patterns found? -> Create/update skill before end of session |

**MATRIX IS A LIVING DOCUMENT — AUTO-FEED RULE:**
When a mission or deep research reveals a dimension not listed above → add it immediately to this matrix without waiting for user request. Two research types are particularly fertile for discovering new dimensions:
- **Expert/technical research** (official docs, engineering blogs, RFC/specs): surfaces architecture, platform constraints, accessibility standards
- **Competitive research** (see below): surfaces UX patterns, business metrics, onboarding flows, dimensions where we might be behind

Pareto filter applies: only add if it will recur AND saves significant coverage in ≥3 future missions.

**COMPETITIVE RESEARCH RULE:**
When relevant to a mission — especially before a new wave or when evaluating UX quality:
- Identify the 3-5 most similar products (photo AI, portrait enhancement, social media beauty tools)
- Target only dimensions where we might be behind: onboarding, score explanation UX, mobile touch, error recovery, history management
- Use App Store reviews + ProductHunt teardowns + engineering blogs — not generic blog posts
- Summarize in ≤5 lines before applying. Automatically feed new dimensions into this matrix.
- We likely lead on result quality — benchmark on UX and product experience, not output.

---

## End-of-Session Protocol

After every session with significant work — **MANDATORY, including micro-sessions**:
1. Run `rtk npx tsc --noEmit` — zero errors required
2. Check Mission Coverage Matrix — any dimension missed?
3. **Skill utility review (MANDATORY — answer these 3 questions explicitly):**
   - Which 1-3 skills had measurable impact this session? How exactly (saved time, prevented error, guided decision)?
   - Were any skills activated without adding value? (flag for description refinement)
   - Did any skill slow down or mislead? → fix it immediately
4. **Skill enrichment + creation check (OBLIGATOIRE — pas optionnel) :**
   - Relire chaque skill utilisé cette session
   - Pour chacun : y a-t-il un nouveau pattern, edge case, workaround, ou "never do this" appris? → mettre à jour AVANT le commit final
   - Y a-t-il un nouveau domaine/méthodologie/pattern émergé cette session qui n'est couvert par AUCUN skill existant? → créer un nouveau skill si filtre Pareto validé
   - Dans les deux cas : appliquer `proactive-skill-capture` checklist complète
   - Confirmer explicitement "enrichissement OK / nouveau skill créé / aucun changement nécessaire" avant de passer à l'étape suivante
5. Update MEMORY.md with session learnings
6. Commit with descriptive message

---

## Post-Resolution Verification Pattern (V32.10 lesson — MANDATORY for any architectural change)

After completing a sprint with multi-file changes (≥3 files OR FE↔BE contract change OR rename touching types/i18n), apply MASTER_MISSION_PROTOCOL Étape 1 with **4 PARALLEL AGENTS** (not sequential, not 1) :

| Agent | Mission | What it catches |
|---|---|---|
| **Audit-Source** | Verify each task item is EFFECTIVELY in code (file:line evidence, grep) | Missing implementations, claims-without-proof |
| **Regression** | Verify no existing functionality broken (cascade check) | Side effects, breaking changes to legacy paths |
| **Type-Safety** | tsc --noEmit + verify new interfaces/types coherent with existing | Drift, unused fields, optional vs required |
| **Cross-Module** | Verify inter-module connections (SSE, props, state, DB queries, FE↔BE wiring) | **Latent bugs where one agent claims OK but the other side never receives the data** |

**Why mandatory** : a single Audit-Source agent verifies the BACKEND change is in place but NOT that the FRONTEND actually sends the new field. The Cross-Module agent runs the inter-side connection check that catches gaps invisible to the per-module audit.

**V32.10 incident** : Phase 3.8 (analyze-image extraction gating) was verified EFFECTIF by Audit-Source agent. Cross-Module agent then discovered `useImageAnalysis.ts` was NOT propagating `sourceMode` to backend → extraction would always silently skip in production. Single-agent verification would have shipped the bug.

**Trigger** : ANY task with ≥3 modified files OR rename touching FE+BE+i18n OR new type contract. NEVER skip — sequential agents miss what parallel agents catch.

**Reference implementation** : `docs/audits/VERIFICATION_PHASE_3_PLAN_A_V3_2026-04-27.md` (5 agents, 3 waves, caught 1 critical + 1 medium privacy issue).
