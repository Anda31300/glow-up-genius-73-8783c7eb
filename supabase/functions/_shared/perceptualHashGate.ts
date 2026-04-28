/**
 * P0.1b + P0.2 (V34.1) — Character training preflight gate
 *
 * Pure preflight orchestration helpers for analyze-image. Decide whether a
 * photo qualifies to enter the training persistence pipeline. The lock engine
 * (`characterLockEngine.ts`) remains pure/sync and does NOT decide acceptance.
 *
 * Two responsibilities :
 *   1. Quality reject — Gemini sharpness ∈ {motion_blur, out_of_focus} → reject
 *   2. Duplicate reject — perceptual Hamming distance < threshold vs existing
 *
 * Design rules (plan v3) :
 *   - SSOT for thresholds (PHASH_DUPLICATE_THRESHOLD, DEDUP_HASHES_MAX_ENTRIES,
 *     BLUR_REJECT_VALUES) — no magic numbers in callers or tests
 *   - Pure helpers (deterministic given inputs) — easy to unit-test
 *   - `checkDedupAndAppend` is async only because `computePerceptualHash`
 *     uses crypto.subtle.digest fallback ; no DB I/O here
 *   - Legacy safety : existingHashes ?? [] tolerates null/undefined rows
 *
 * Loi Zero Déconstruction : pure additive module, no mutation of existing
 * engines or output strings.
 */

import { computePerceptualHash, hammingDistance } from "./perceptualHash.ts";

// ─── SSOT thresholds & constants ─────────────────────────────────────────────

/**
 * Maximum Hamming distance under which two perceptual hashes are considered
 * duplicates. 5 = matches the default of `areSimilar()` in perceptualHash.ts
 * and balances false-positive (cropping/recompression) vs false-negative
 * (genuine quasi-duplicates).
 */
export const PHASH_DUPLICATE_THRESHOLD = 5;

/**
 * Maximum entries kept in `characters.dedup_hashes`. Cap photo upload =20, so
 * 32 leaves a 60% headroom : if cap is raised in a future schema, the bound
 * does not need to be re-tuned. Older entries are dropped (FIFO via slice).
 */
export const DEDUP_HASHES_MAX_ENTRIES = 32;

/**
 * Gemini `technical_diagnosis.sharpness` values that trigger an immediate
 * training persistence reject. 'soft' is intentionally NOT included — it is
 * common in mobile uploads and would cause excessive false rejections.
 */
export const BLUR_REJECT_VALUES = ['motion_blur', 'out_of_focus'] as const;
export type BlurRejectValue = typeof BLUR_REJECT_VALUES[number];

// ─── Quality gate (P0.2) ─────────────────────────────────────────────────────

/**
 * Returns true if the Gemini sharpness verdict warrants a hard reject for
 * training persistence. Tolerates null/undefined (no verdict → not rejected).
 */
export function isBlurReject(sharpness: string | undefined | null): boolean {
  if (!sharpness) return false;
  return (BLUR_REJECT_VALUES as readonly string[]).includes(sharpness);
}

// ─── Dedup gate (P0.1b) ──────────────────────────────────────────────────────

export interface DedupCheckInput {
  imageBase64: string;
  existingHashes: readonly string[] | null | undefined;
}

export interface DedupCheckResult {
  /** true → input photo is a duplicate of one of `existingHashes` */
  duplicate: boolean;
  /** Hamming distance to the closest existing hash (0 if none, ∞-safe) */
  distance: number;
  /** Computed perceptual hash of the input image (always present) */
  hash: string;
  /** New bounded array to persist (unchanged if duplicate=true) */
  newHashes: string[];
}

/**
 * Compute the perceptual hash of `imageBase64`, compare against
 * `existingHashes`, and return a decision + the new bounded array to persist.
 *
 * Behavior :
 *   - Empty `existingHashes` (legacy row) → never duplicate, returns [hash]
 *   - First match below threshold → duplicate=true, no append
 *   - No match → append + slice to DEDUP_HASHES_MAX_ENTRIES (FIFO oldest dropped)
 */
export async function checkDedupAndAppend(input: DedupCheckInput): Promise<DedupCheckResult> {
  const hash = await computePerceptualHash(input.imageBase64);
  const existing = input.existingHashes ?? [];

  let minDistance = Infinity;
  for (const h of existing) {
    if (typeof h !== 'string' || h.length === 0) continue;
    const d = hammingDistance(hash, h);
    if (d < minDistance) minDistance = d;
    if (d <= PHASH_DUPLICATE_THRESHOLD) {
      return {
        duplicate: true,
        distance: d,
        hash,
        newHashes: [...existing], // unchanged on rejection
      };
    }
  }

  const appended = [...existing, hash];
  const bounded = appended.length > DEDUP_HASHES_MAX_ENTRIES
    ? appended.slice(-DEDUP_HASHES_MAX_ENTRIES)
    : appended;

  return {
    duplicate: false,
    distance: minDistance === Infinity ? 0 : minDistance,
    hash,
    newHashes: bounded,
  };
}
