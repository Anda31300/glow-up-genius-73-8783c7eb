-- ═══════════════════════════════════════════════════════════════════════
-- VAGUE 2 "QUANTUM REVELATION" — DB Schema for 16-criteria scoring
-- Glow Up Genius v18.0
-- 2026-03-10
-- ═══════════════════════════════════════════════════════════════════════

-- ───────────────────────────────────────────────────────────────────────
-- B1.2 — Add quantum_scores JSONB column to history table
-- Stores full EvaluationScores per variant (identity/theme/aesthetics/technical × 4 sub-scores)
-- Nullable: NULL for records generated before v18.0 or when scoring fails
-- ───────────────────────────────────────────────────────────────────────

ALTER TABLE public.history
  ADD COLUMN IF NOT EXISTS quantum_scores JSONB DEFAULT NULL;

COMMENT ON COLUMN public.history.quantum_scores IS
  'Full 16-criteria quantum scoring per variant (EvaluationScores JSON). '
  'Structure: { variants: [{ index, final_score, identity, theme, aesthetics, technical, isQuantum }] }. '
  'NULL for records generated before v18.0 or when AI scoring is unavailable.';
