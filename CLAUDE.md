# Glow Up Genius — Project Instructions

## TOKEN-SHIELD PROTOCOL (PRIORITY RULE — EVERY ACTION, NO EXCEPTION)

**Always use the Token-Shield protocol: Grep before read, use sub-agents for exploration, and use Line Range for large files.**

Three pillars — enforced on every tool call:
1. **Grep+Range** — Never `Read` a file >300 lines raw. `Grep` first → `Read` with `offset`/`limit` (±30 lines)
2. **Sub-Agents** — Use `Task(Explore)` for broad codebase searches instead of sequential reads in main context
3. **Bash Batching** — Combine multiple info-gathering commands in a single `rtk` bash call instead of N separate tool calls

## AUTO-PROTOCOL — START OF SESSION (EVERY SESSION, NO EXCEPTION)

At the start of EVERY session and EVERY task on this project, automatically apply the
glow-up-protocol skill. No user request needed. This means:

0. ACTIVATE TOKEN SHIELD (Phase -1) — `rtk` on ALL bash, grep-before-read on files >300 lines, range reading only
1. READ `instructions.txt` for current mission directives
2. READ `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` (apply A-to-Z, every phase, every rule) before any code
3. Apply 30 TO 3 methodology for all significant decisions
4. Double-confirm before touching Creative or Faithful modes
5. Verify file cascade after every change
6. Update architecture doc after every commit

**The full protocol is in `.claude/skills/glow-up-protocol/SKILL.md`**

## AUTO-PROTOCOL — END OF SESSION (EVERY SESSION, NO EXCEPTION)

Before the final commit of any session with significant work, ALWAYS run this checklist.
No user request needed. This is non-negotiable, including micro-sessions:

### STEP 1 — TypeScript
```bash
node_modules/.bin/tsc --noEmit   # fallback if rtk npx tsc fails
```
Zero errors required.

### STEP 2 — Mission Coverage Matrix self-check
Ask: did this session touch all relevant dimensions?
(Backend↔Frontend, DB, Security, i18n, UX, Performance, Skill Capture, Anticipation...)
If a NEW dimension was discovered → add it to the matrix in glow-up-protocol/SKILL.md immediately.

### STEP 3 — Skill utility review (answer these 3 questions explicitly in output)
- Which 1-3 skills had measurable impact this session? How exactly?
- Any skill activated without adding value? (flag for description update)
- Any skill that slowed/misled? → fix it now

### STEP 4 — Autonomous skill enrichment + creation
WITHOUT WAITING FOR USER REQUEST — this is non-negotiable:
1. **INVOKE skill-creator** (via Skill tool) to apply Step 6 (Iterate) to all skills used this session
2. For each skill invoked: re-read its SKILL.md → new pattern / edge case / "never do this" found? → UPDATE the file immediately
3. Did this session produce a domain/pattern not covered by ANY skill? → CREATE a new skill (Pareto filter: recurs ≥3 sessions AND saves >30 min)
4. **INVOKE proactive-skill-capture** checklist to confirm nothing was missed
5. Confirm explicitly in output: "skill-creator enrichissement OK / skill créé: [name] / aucun changement nécessaire"

### STEP 5 — Update MEMORY.md with session learnings

### STEP 6 — Commit

## RTK — MANDATORY ON ALL BASH COMMANDS

Always prefix bash commands with `rtk`. Full RTK reference is in `~/.claude/CLAUDE.md` (global).
Savings table is in `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` Phase -1.

## TypeScript Baseline

```bash
rtk npx tsc --noEmit   # or: node_modules/.bin/tsc --noEmit
```

Zero errors required before any commit.

## Architecture

- Backend: Supabase Edge Functions (Deno) at `supabase/functions/`
- Frontend: React + TypeScript at `src/`
- Shared: `supabase/functions/_shared/`
- Key files: `aiClient.ts`, `enhance-image/index.ts`, `universalMatrix.ts`, `types/gemini.ts`
- Golden Master Prompt: `_shared/goldenMasterPrompt.ts`
- Oracle knowledge: `_shared/oracleKnowledge.ts`

## Lois Fondamentales (detail in PROMPT_UNIVERSAL_INSTRUCTIONS.md)

- **Zero Deconstruction** — No `+=`, no engine deconstruction, conformite obligatoire (v9.1.0)
- **Souverainete Replicate** — FLUX, Master Canvas, Upscaling stay on Replicate
- **Integrite SSE & Scoring** — Never touch SSE format, scoring pipeline, circuit breakers
- **Approbation Explicite** — Present plan, wait for approval, THEN code
- **Rigueur d'Execution** — One file at a time, tsc after each, no deviation without re-validation