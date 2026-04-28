-- ─────────────────────────────────────────────────────────────────────────────
-- P0.1a (V34.1) — Character training dedup_hashes column
--
-- Purpose : enable perceptual-hash deduplication of training photos so that
-- identical or quasi-identical uploads do not corrupt total_photos_analyzed
-- nor enrich markers_jsonb with redundant signal.
--
-- Promoted from P1.1 (Bloc 3) to P0.1a (Bloc 1) because P0.1b (perceptual
-- hash anti-doublon wiring) requires persistence between requests. Plan v3
-- explicitly authorizes this micro-promotion.
--
-- Design rules (Loi additif d'abord) :
--   - Single column, ADD IF NOT EXISTS (idempotent — safe to re-run)
--   - DEFAULT '{}' so existing rows are read-safe (legacy compat)
--   - text[] (Postgres array) — Hamming distance computed in app layer, not SQL
--   - Bounded in app layer to DEDUP_HASHES_MAX_ENTRIES = 32 (cap photo 20 + 60% headroom)
--   - No NOT NULL — null tolerated by readers via COALESCE / `?? []`
--
-- Loi Zero Déconstruction : pure additive, zero impact on existing reads/writes.
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE public.characters
  ADD COLUMN IF NOT EXISTS dedup_hashes text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.characters.dedup_hashes IS
  'Perceptual hashes (dHash, 64-char hex) of accepted training photos. Bounded to 32 entries by application layer (DEDUP_HASHES_MAX_ENTRIES). Used for duplicate rejection (Hamming < 5).';
