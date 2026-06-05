# Glow Up Genius — Project Instructions

## PROTOCOL HIERARCHY — HIÉRARCHIE DOCUMENTAIRE OFFICIELLE

En cas de conflit entre documents, l'ordre d'autorité est :

```
1. CLAUDE.md
   Orchestrateur de session.
   Définit l'ordre de chargement des documents.
   Ne contient pas les règles métier détaillées.

2. MASTER_MISSION_PROTOCOL.md
   Gouverne l'analyse, l'audit et la planification.
   S'applique avant toute implémentation.

3. docs/architecture/STRATEGIC_VALIDATION_PROTOCOL.md
   Gouverne la priorisation, l'impact business, le coût d'opportunité, la validation des hypothèses.
   S'applique APRÈS audit/planification, AVANT toute exécution.

4. docs/architecture/COMPLIANCE_PROTOCOL.md
   Gouverne l'exécution, la modification du code et les validations.
   S'applique dès qu'une implémentation est envisagée (décision stratégique déjà prise).

5. docs/architecture/POST_VERIFICATION_PROTOCOL.md
   Gouverne la validation APRÈS exécution (post-resolution, launch readiness).
   S'applique automatiquement après chaque batch de corrections.

6. docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md
   Contraintes d'architecture, prompt engineering et règles transverses.

7. MEMORY.md
   Contexte projet persistant.
   Ne peut pas contredire les protocoles supérieurs.

8. Documentation d'architecture
   Référence métier et technique.

9. Mission utilisateur
   Doit respecter tous les niveaux supérieurs.
```

**Principe de domaine :** toute déclaration "prime sur tout" dans un document
s'entend comme "prime sur tout **dans son domaine de responsabilité**" —
jamais comme annulation de l'autorité des protocoles de rang supérieur.

### 🔒 AUTHORITY LOCK — bootstrap vs domain (définitif)

**BOOTSTRAP AUTHORITY — CLAUDE.md est l'autorité suprême UNIQUEMENT sur :**
- le chargement des protocoles (quels fichiers, dans quel ordre)
- la hiérarchie de résolution des conflits
- le workflow global de session

CLAUDE.md ne contient JAMAIS de règles métier détaillées — il les référence.

**DOMAIN AUTHORITY — chaque protocole spécialisé est souverain dans son domaine :**
- `MASTER_MISSION_PROTOCOL.md` → analyse, audit, planification (30→3, Phase 2.5)
- `STRATEGIC_VALIDATION_PROTOCOL.md` → priorisation, impact business, coût d'opportunité, validation hypothèses
- `COMPLIANCE_PROTOCOL.md` → exécution, modification du code, validation pendant exécution
- `POST_VERIFICATION_PROTOCOL.md` → validation après correction, launch readiness
- autres protocoles → leur domaine respectif

**Résolution de conflit (ordre strict) :**
1. Identifier le domaine concerné
2. Le protocole du domaine gagne (CLAUDE.md s'y soumet sur le fond)
3. CLAUDE.md ne reprend jamais les règles métier détaillées — seulement le routage

> **CLAUDE.md = orchestrateur mince (kernel). Les protocoles = modules souverains.**
> CLAUDE.md est lu en premier (bootstrap) mais délègue toute autorité métier.

---

## TOKEN-SHIELD PROTOCOL (PRIORITY RULE — EVERY ACTION, NO EXCEPTION)

**Always use the Token-Shield protocol: Grep before read, use sub-agents for exploration, and use Line Range for large files.**

Three pillars — enforced on every tool call:
1. **Grep+Range** — Never `Read` a file >300 lines raw. `Grep` first → `Read` with `offset`/`limit` (±30 lines)
2. **Sub-Agents** — Use `Task(Explore)` for broad codebase searches instead of sequential reads in main context
3. **Bash Batching** — Combine multiple info-gathering commands in a single `rtk` bash call instead of N separate tool calls

### God-Module Registry (NEVER read in full)

| File | Lines | Rule |
|------|-------|------|
| `_shared/aiClient.ts` | 4481 | Grep+Range ±30 lines ONLY |
| `enhance-image/index.ts` | 2957 | Grep+Range ±30 lines ONLY |
| `_shared/goldenMasterPrompt.ts` | 1780 | Grep+Range ±30 lines ONLY |
| `_shared/universalMatrix.ts` | 752 | Grep+Range ±30 lines ONLY |

## AUTO-PROTOCOL — START OF SESSION (EVERY SESSION, NO EXCEPTION)

### SESSION START — 5 étapes obligatoires dans cet ordre

1. **Lire `MASTER_MISSION_PROTOCOL.md`** — directives de mission, DNA rules, 30 TO 3, Phase 2.5
2. **Lire `docs/architecture/COMPLIANCE_PROTOCOL.md`** — workflow PRE/POST-COMPLIANCE, RÈGLE DE VÉRACITÉ, SIGNAL ≠ VIOLATION
3. **Lire `MEMORY.md`** (si présent) — historique des bugs résolus, leçons, contexte projet
4. **Lire les documents d'architecture référencés** — `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` (A-to-Z), audits récents
5. **Activer TOKEN SHIELD (Phase -1)** — `rtk` sur TOUS les bash, grep-before-read sur fichiers >300 lignes, range reading uniquement

### Workflow de session (après SESSION START)

```
Mission reçue
↓
DOCUMENT INGESTION REPORT   (si nouveau document — COMPLIANCE_PROTOCOL Phase 1)
↓
Audit                       (MASTER_MISSION_PROTOCOL Phase 1/1.5)
↓
30→3 Planning               (MASTER_MISSION_PROTOCOL Phase 2)
↓
STRATEGIC VALIDATION        (STRATEGIC_VALIDATION_PROTOCOL — 7 étapes)
  Hypothesis · Evidence · Opportunity Cost · Business Impact Score
  · Launch Classification · Kill Test · Strategic Recommendation
  → Build Now/Soon → continuer
  → Build Later/Do Not Build → reporter, STOP
↓
── STATE 4 : WAITING USER VALIDATION ──
↓
PRE-COMPLIANCE              (COMPLIANCE_PROTOCOL Phase 2)
↓
USER VALIDATION CHECK       (autorisation explicite requise)
↓
Implémentation              (COMPLIANCE_PROTOCOL Phase 3)
↓
POST-COMPLIANCE             (COMPLIANCE_PROTOCOL Phase 4)
↓
VALIDATION LEVEL            (COMPLIANCE_PROTOCOL Phase 4b)
↓
HYPOTHESIS AUDIT            (COMPLIANCE_PROTOCOL Phase 4c)
↓
SELF AUDIT                  (COMPLIANCE_PROTOCOL Phase 5)
↓
CONFIDENCE SCORE            (COMPLIANCE_PROTOCOL Phase 5b)
↓
── POST VERIFICATION GATE (obligatoire après tout batch de corrections) ──
↓
POST VERIFICATION           (POST_VERIFICATION_PROTOCOL — 4 agents + conflict detection)
↓
LAUNCH READINESS ASSESSMENT (POST_VERIFICATION_PROTOCOL Étape 5 — 3 scores)
↓
VERIFICATION REPORT         (docs/audits/VERIFICATION_[SCOPE].md)
↓
MISSION COMPLETE            (uniquement si Execution + Verification + Readiness + Report ✅)
```

**INTERDICTION ABSOLUE :**
- Passer de Planning → Implémentation sans STATE 4 + USER VALIDATION CHECK.
- Déclarer une mission `Completed ✅` sans POST VERIFICATION + LAUNCH READINESS + VERIFICATION REPORT.

Aucune étape ne peut être sautée. Aucun code avant PRE-COMPLIANCE. Aucune tâche terminée sans POST-COMPLIANCE.

**Skill glow-up-protocol :** `.claude/skills/glow-up-protocol/SKILL.md` — appliquer automatiquement.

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

> **→ Règle de validation détenue par `COMPLIANCE_PROTOCOL.md` (Validation Bash) et `POST_VERIFICATION_PROTOCOL.md` (Agent Type-Safety).**
> Rappel orchestrateur : `tsc --noEmit` zéro erreur avant tout commit. La règle détaillée vit dans les protocoles de domaine.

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

<!-- rtk-instructions v2 -->
# RTK (Rust Token Killer) - Token-Optimized Commands

## Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

**Important**: Even in command chains with `&&`, use `rtk`:
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

## RTK Commands by Workflow

### Build & Compile (80-90% savings)
```bash
rtk cargo build         # Cargo build output
rtk cargo check         # Cargo check output
rtk cargo clippy        # Clippy warnings grouped by file (80%)
rtk tsc                 # TypeScript errors grouped by file/code (83%)
rtk lint                # ESLint/Biome violations grouped (84%)
rtk prettier --check    # Files needing format only (70%)
rtk next build          # Next.js build with route metrics (87%)
```

### Test (90-99% savings)
```bash
rtk cargo test          # Cargo test failures only (90%)
rtk vitest run          # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk test <cmd>          # Generic test wrapper - failures only
```

### Git (59-80% savings)
```bash
rtk git status          # Compact status
rtk git log             # Compact log (works with all git flags)
rtk git diff            # Compact diff (80%)
rtk git show            # Compact show (80%)
rtk git add             # Ultra-compact confirmations (59%)
rtk git commit          # Ultra-compact confirmations (59%)
rtk git push            # Ultra-compact confirmations
rtk git pull            # Ultra-compact confirmations
rtk git branch          # Compact branch list
rtk git fetch           # Compact fetch
rtk git stash           # Compact stash
rtk git worktree        # Compact worktree
```

Note: Git passthrough works for ALL subcommands, even those not explicitly listed.

### GitHub (26-87% savings)
```bash
rtk gh pr view <num>    # Compact PR view (87%)
rtk gh pr checks        # Compact PR checks (79%)
rtk gh run list         # Compact workflow runs (82%)
rtk gh issue list       # Compact issue list (80%)
rtk gh api              # Compact API responses (26%)
```

### JavaScript/TypeScript Tooling (70-90% savings)
```bash
rtk pnpm list           # Compact dependency tree (70%)
rtk pnpm outdated       # Compact outdated packages (80%)
rtk pnpm install        # Compact install output (90%)
rtk npm run <script>    # Compact npm script output
rtk npx <cmd>           # Compact npx command output
rtk prisma              # Prisma without ASCII art (88%)
```

### Files & Search (60-75% savings)
```bash
rtk ls <path>           # Tree format, compact (65%)
rtk read <file>         # Code reading with filtering (60%)
rtk grep <pattern>      # Search grouped by file (75%)
rtk find <pattern>      # Find grouped by directory (70%)
```

### Analysis & Debug (70-90% savings)
```bash
rtk err <cmd>           # Filter errors only from any command
rtk log <file>          # Deduplicated logs with counts
rtk json <file>         # JSON structure without values
rtk deps                # Dependency overview
rtk env                 # Environment variables compact
rtk summary <cmd>       # Smart summary of command output
rtk diff                # Ultra-compact diffs
```

### Infrastructure (85% savings)
```bash
rtk docker ps           # Compact container list
rtk docker images       # Compact image list
rtk docker logs <c>     # Deduplicated logs
rtk kubectl get         # Compact resource list
rtk kubectl logs        # Deduplicated pod logs
```

### Network (65-70% savings)
```bash
rtk curl <url>          # Compact HTTP responses (70%)
rtk wget <url>          # Compact download output (65%)
```

### Meta Commands
```bash
rtk gain                # View token savings statistics
rtk gain --history      # View command history with savings
rtk discover            # Analyze Claude Code sessions for missed RTK usage
rtk proxy <cmd>         # Run command without filtering (for debugging)
rtk init                # Add RTK instructions to CLAUDE.md
rtk init --global       # Add RTK to ~/.claude/CLAUDE.md
```

## Token Savings Overview

| Category | Commands | Typical Savings |
|----------|----------|-----------------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | next, tsc, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Files | ls, read, grep, find | 60-75% |
| Infrastructure | docker, kubectl | 85% |
| Network | curl, wget | 65-70% |

Overall average: **60-90% token reduction** on common development operations.
<!-- /rtk-instructions -->

## graphify

This project has a graphify knowledge graph at graphify-out/.

Rules:
- Before answering architecture or codebase questions,read graphify-out/GRAPH_REPORT.md for god nodes and community structure
- If graphify-out/wiki/index.md exists, navigate it instead of reading raw files
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost)

## Context Navigation
When you need to understand the codebase, docs, or any files in this project:
1. ALWAYS query the knowledge graph first: `/graphify query "your question"`
2. Only read raw files if I explicitly say "read the file" or "look at the raw file"
3. Use `graphify-out/wiki/index.md` as your navigation entrypoint for browsing structure
