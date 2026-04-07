---
name: proactive-skill-capture
description: >
  MANDATORY at the end of EVERY session on the Glow Up Genius project — no user request needed.
  This skill governs autonomous skill enrichment and creation: re-read each skill used, update
  with new patterns/edge cases/"never do this" lessons, and create new skills when a recurring
  pattern emerged that no existing skill covers (Pareto filter: recurs >=3 sessions AND saves
  >30 min). Also apply when any session produces a reusable methodology, domain knowledge, or
  debugging pattern worth preserving.
---

# Proactive Skill Capture — End-of-Session Checklist

## When This Skill Activates

Automatically at the END of every session on the Glow Up Genius project. No user request needed.
Also invoked explicitly by glow-up-protocol Step 4 and CLAUDE.md Step 4.4.

---

## Checklist (execute in order)

### 1. Inventory Skills Used This Session

List every skill that was activated (auto or manual) during this session:
```
Skills used: [skill-1, skill-2, ...]
```

### 2. Re-Read & Enrich Each Used Skill

For each skill in the inventory:
1. Re-read its SKILL.md completely
2. Ask: "Did this session reveal a new pattern, edge case, workaround, or 'never do this' for this skill?"
3. If YES: update the SKILL.md immediately with the new knowledge
4. If NO: confirm "no update needed for [skill-name]"

### 3. Detect Uncovered Patterns

Ask: "Did this session produce a domain, methodology, debugging pattern, or workflow NOT covered by ANY existing skill?"

Examples of capturable patterns:
- A multi-step debugging sequence that worked reliably
- A domain-specific knowledge base (API behavior, edge cases, platform quirks)
- A workflow pattern that recurs across sessions (e.g., migration methodology)
- A verification protocol that prevented regressions

### 4. Apply Pareto Filter Before Creating

A new skill is justified ONLY if:
- **Recurrence**: The pattern has appeared or would appear in >= 3 sessions
- **Impact**: Using the skill would save > 30 minutes per session (or prevent a critical error)

If BOTH conditions are NOT met: note the pattern in MEMORY.md under "Candidate Patterns" for future evaluation. Do not create the skill yet.

### 5. Create New Skill (if Pareto validated)

Use skill-creator Step 3-4:
1. Create directory in `.claude/skills/[skill-name]/`
2. Write SKILL.md with proper YAML frontmatter (name + description with activation triggers)
3. Include concrete examples from this session
4. Include "never do this" anti-patterns discovered

### 6. Confirm in Output

Always confirm explicitly before closing:
```
Skill capture report:
- Skills enriched: [list or "none"]
- New skill created: [name or "none"]
- Candidate patterns noted: [list or "none"]
```

---

## Anti-Patterns

```
NEVER create a skill for a one-time operation
NEVER create a skill without concrete examples from real sessions
NEVER update a skill without re-reading it first (stale edits cause conflicts)
NEVER skip this checklist "because the session was short" — micro-sessions still produce patterns
```

---

## Integration Points

- **glow-up-protocol** Step 4: invokes this checklist
- **CLAUDE.md** Step 4.4: references this skill by name
- **PROMPT_UNIVERSAL_INSTRUCTIONS.md** Phase POST-SESSION Step 4: references skill enrichment
