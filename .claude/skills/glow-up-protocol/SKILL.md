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

## Phase 0 — Mandatory Reading (BEFORE ANY CODE)

Read these files before starting any modification:
- `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` — anti-regression rules, past errors, checklists
- Relevant architecture files (GLOW_UP_SYSTEM_ARCHITECTURE if present)

**ABSOLUTE RULE**: Never start coding without reading first.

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

**goldenMasterPrompt.ts alert (v9.0.9):** Before any modification related to ANIMALS, POSES, or ACCESSORIES — read goldenMasterPrompt.ts lines 950-990. A downstream filter in enhance-image does NOT fix a bad upstream Gemini configuration.

**New entity protocol:** See `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` section "PROTOCOLE D'EXTENSION v8.0.3" for full file list when adding new categories or derivatives.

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
