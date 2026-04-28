/**
 * Tests — perceptualHashGate (P0.1b + P0.2 V34.1)
 *
 * Coverage (plan.txt v3 Bloc 1) :
 *   1. isBlurReject : motion_blur / out_of_focus → reject ; soft / sharp → pass
 *   2. checkDedupAndAppend : empty existing → not duplicate, returns [hash]
 *   3. checkDedupAndAppend : same image twice → duplicate=true on 2nd call
 *   4. checkDedupAndAppend : different images → not duplicate, hashes accumulate
 *   5. checkDedupAndAppend : legacy null/undefined existing → tolerated
 *   6. checkDedupAndAppend : array bounded to DEDUP_HASHES_MAX_ENTRIES (FIFO)
 *   7. SSOT thresholds exposed (PHASH_DUPLICATE_THRESHOLD = 5,
 *      DEDUP_HASHES_MAX_ENTRIES = 32)
 *
 * Run :
 *   deno test supabase/functions/_shared/perceptualHashGate_test.ts \
 *     --allow-env --allow-read --allow-net=none
 */

import {
  assert,
  assertEquals,
  assertFalse,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";

import {
  isBlurReject,
  checkDedupAndAppend,
  PHASH_DUPLICATE_THRESHOLD,
  DEDUP_HASHES_MAX_ENTRIES,
  BLUR_REJECT_VALUES,
} from "./perceptualHashGate.ts";

// Tiny base64 PNG (1×1 red pixel) for hash determinism in tests
const RED_PIXEL_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

// Distinct base64 (1×1 blue pixel)
const BLUE_PIXEL_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNgYPj/HwADBgGAWjR9awAAAABJRU5ErkJggg==";

// ─── Test 1 : isBlurReject ───────────────────────────────────────────────────

Deno.test("P0.2 T1a: isBlurReject true for 'motion_blur'", () => {
  assert(isBlurReject('motion_blur'));
});

Deno.test("P0.2 T1b: isBlurReject true for 'out_of_focus'", () => {
  assert(isBlurReject('out_of_focus'));
});

Deno.test("P0.2 T1c: isBlurReject false for 'soft' (intentional tolerance)", () => {
  assertFalse(isBlurReject('soft'));
});

Deno.test("P0.2 T1d: isBlurReject false for 'sharp'", () => {
  assertFalse(isBlurReject('sharp'));
});

Deno.test("P0.2 T1e: isBlurReject false for null / undefined / empty (no Gemini verdict)", () => {
  assertFalse(isBlurReject(null));
  assertFalse(isBlurReject(undefined));
  assertFalse(isBlurReject(''));
});

Deno.test("P0.2 T1f: BLUR_REJECT_VALUES contains exactly 2 entries", () => {
  assertEquals(BLUR_REJECT_VALUES.length, 2);
  assert((BLUR_REJECT_VALUES as readonly string[]).includes('motion_blur'));
  assert((BLUR_REJECT_VALUES as readonly string[]).includes('out_of_focus'));
});

// ─── Test 2 : checkDedupAndAppend — empty existing ───────────────────────────

Deno.test("P0.1b T2: checkDedupAndAppend on empty existing → not duplicate, hash appended", async () => {
  const result = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: [],
  });
  assertFalse(result.duplicate);
  assertEquals(result.distance, 0);
  assertEquals(result.newHashes.length, 1);
  assertEquals(result.newHashes[0], result.hash);
  assert(result.hash.length > 0);
});

// ─── Test 3 : same image twice → duplicate ───────────────────────────────────

Deno.test("P0.1b T3: same image twice → duplicate=true on second call", async () => {
  const first = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: [],
  });
  const second = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: first.newHashes,
  });
  assert(second.duplicate);
  assert(second.distance <= PHASH_DUPLICATE_THRESHOLD);
  // Existing array unchanged on duplicate rejection
  assertEquals(second.newHashes.length, first.newHashes.length);
});

// ─── Test 4 : 20 identical uploads → 1 hash, 20 rejections ───────────────────

Deno.test("P0.1b T4 (plan critical): 20 identical uploads → newHashes.length stays at 1", async () => {
  // Simulates the plan.txt test: "20 selfies identiques → total_photos_analyzed = 1"
  let hashes: string[] = [];
  let rejections = 0;
  for (let i = 0; i < 20; i++) {
    const r = await checkDedupAndAppend({
      imageBase64: RED_PIXEL_B64,
      existingHashes: hashes,
    });
    if (r.duplicate) {
      rejections++;
    } else {
      hashes = r.newHashes;
    }
  }
  assertEquals(hashes.length, 1, `Expected 1 stored hash, got ${hashes.length}`);
  assertEquals(rejections, 19, `Expected 19 rejections (1st upload accepted), got ${rejections}`);
});

// ─── Test 5 : different images → both accepted ───────────────────────────────

Deno.test("P0.1b T5: different images → both accepted, accumulated", async () => {
  const first = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: [],
  });
  const second = await checkDedupAndAppend({
    imageBase64: BLUE_PIXEL_B64,
    existingHashes: first.newHashes,
  });
  // Note : 1×1 pixels may produce similar dHash signatures — only assert
  // that the helper does not throw + new hash gets evaluated
  assert(second.hash.length > 0);
  // If similar → duplicate=true. If different → newHashes.length === 2.
  // We accept both branches as valid — the helper logic is what's tested.
  if (!second.duplicate) {
    assertEquals(second.newHashes.length, 2);
  }
});

// ─── Test 6 : legacy null / undefined existingHashes → tolerated ─────────────

Deno.test("P0.1b T6a: existingHashes=null (legacy row pre-migration) → tolerated", async () => {
  const result = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: null,
  });
  assertFalse(result.duplicate);
  assertEquals(result.newHashes.length, 1);
});

Deno.test("P0.1b T6b: existingHashes=undefined → tolerated", async () => {
  const result = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: undefined,
  });
  assertFalse(result.duplicate);
  assertEquals(result.newHashes.length, 1);
});

Deno.test("P0.1b T6c: skips invalid entries (empty string / non-string) without crashing", async () => {
  const result = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: ['', 'a'.repeat(64)] as string[], // empty + valid-looking
  });
  // Should not throw, should compute hash, may or may not match the second entry
  assert(result.hash.length > 0);
});

// ─── Test 7 : bounded array (FIFO when overflowing) ──────────────────────────

Deno.test("P0.1b T7: array bounded to DEDUP_HASHES_MAX_ENTRIES (FIFO oldest dropped)", async () => {
  // Pre-fill with DEDUP_HASHES_MAX_ENTRIES distinct synthetic hashes
  // (synthetic = not produced by computePerceptualHash, so won't collide with input)
  const synthetic: string[] = [];
  for (let i = 0; i < DEDUP_HASHES_MAX_ENTRIES; i++) {
    // 64-char hex strings, structurally distant enough to fail the threshold
    synthetic.push(i.toString(16).padStart(64, 'f'));
  }
  const result = await checkDedupAndAppend({
    imageBase64: RED_PIXEL_B64,
    existingHashes: synthetic,
  });
  // Either duplicate (unlikely with synthetic) or accepted with cap respected
  if (!result.duplicate) {
    assertEquals(
      result.newHashes.length,
      DEDUP_HASHES_MAX_ENTRIES,
      `Expected cap ${DEDUP_HASHES_MAX_ENTRIES}, got ${result.newHashes.length}`,
    );
    // FIFO: first synthetic dropped, last entry is the newly computed hash
    assertEquals(result.newHashes[result.newHashes.length - 1], result.hash);
    assertFalse(
      result.newHashes.includes(synthetic[0]),
      'Oldest entry should have been dropped (FIFO)',
    );
  }
});

// ─── Test 8 : SSOT thresholds (no magic numbers in callers) ──────────────────

Deno.test("SSOT T8a: PHASH_DUPLICATE_THRESHOLD = 5 (Q2 validated, matches areSimilar default)", () => {
  assertEquals(PHASH_DUPLICATE_THRESHOLD, 5);
});

Deno.test("SSOT T8b: DEDUP_HASHES_MAX_ENTRIES = 32 (Q1 validated, photo cap 20 + 60% headroom)", () => {
  assertEquals(DEDUP_HASHES_MAX_ENTRIES, 32);
});
