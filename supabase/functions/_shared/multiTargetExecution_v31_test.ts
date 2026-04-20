import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { selectMultiGoalStrength } from "./universalMatrix.ts";
import { getStabilityList, ALL_SUBSCORE_KEYS } from "./signatureBlend.ts";

// V31.0 MULTI-TARGET EXECUTION FIDELITY — anti-regression guards covering:
//  1. MAX strength selection across 3 goals (model-aware)
//  2. getStabilityList: 13 non-targeted sub-score keys
//  3. Identity+Aesthetics scenario (plan.txt bash test equivalent: finalStrength=0.70 expected on NANO)
//  4. Mono-target edge case (no secondaries)
//  5. Fallback for unmapped goal (default balanced)

Deno.test("V31: selectMultiGoalStrength — NANO identity primary + aesthetics secondaries bumps to 0.58 (MAX)", () => {
  // User's audit scenario: primary=fix_osteological (identity → NANO faithful balanced = 0.48)
  // + secondaries=[fix_composition, fix_color_harmony] (aesthetics → NANO faithful intense = 0.58)
  // Expected MAX = 0.58 (from aesthetics) — allows secondaries to be visible (vs 0.48 pre-V31 primary-only).
  const result = selectMultiGoalStrength(
    'fix_osteological',
    [
      { goal: 'fix_composition',    score: 5.5, diagnosis: 'Composition drop' },
      { goal: 'fix_color_harmony',  score: 5.8, diagnosis: 'Color harmony broken' },
    ],
    'banana',
  );

  assertEquals(result.finalStrength, 0.58,
    'NANO identity+aesthetics multi-goal must select MAX=0.58 (aesthetics intense) not primary=0.48 (identity balanced)');
  assert(result.dominantGoal === 'fix_composition' || result.dominantGoal === 'fix_color_harmony',
    'Dominant goal must be one of the aesthetics secondaries (both at 0.58)');
  assertEquals(result.intensityBreakdown.length, 3, 'Breakdown must include all 3 goals');
});

Deno.test("V31: selectMultiGoalStrength — FLUX (banana-pro) uses FLUX table (intense=0.50)", () => {
  // FLUX aesthetics intense = 0.50 per MEMORY V24.0 (not 0.70 like NANO)
  const result = selectMultiGoalStrength(
    'fix_osteological',
    [{ goal: 'fix_composition', score: 5.5, diagnosis: 'Comp drop' }],
    'banana-pro',
  );
  assertEquals(result.finalStrength, 0.50,
    'FLUX identity+aesthetics MAX must be 0.50 (FLUX intense), NOT 0.70 (NANO intense) — model-aware correctness');
});

Deno.test("V31: selectMultiGoalStrength — mono-target (no secondaries) falls back to primary-only strength", () => {
  // No secondaries → MAX = primary's strength only. Backward compat with V28.1 behavior.
  // NANO faithful balanced = 0.48 per NANO_MATRIX (universalMatrix.ts:646).
  const result = selectMultiGoalStrength('fix_osteological', null, 'banana');
  assertEquals(result.finalStrength, 0.48,
    'Mono-target identity NANO must return 0.48 (NANO faithful balanced) — no regression vs V28.1 pipeline');
  assertEquals(result.intensityBreakdown.length, 1, 'Breakdown length = 1 when no secondaries');
  assertEquals(result.dominantGoal, 'fix_osteological');
});

Deno.test("V31: selectMultiGoalStrength — unmapped goal falls back to balanced (safe default)", () => {
  const result = selectMultiGoalStrength('fix_unknown_goal', null, 'banana');
  // Unmapped goal → balanced intensity → NANO faithful balanced = 0.48
  assertEquals(result.finalStrength, 0.48,
    'Unmapped goal must fall back to balanced (NANO faithful balanced = 0.48) — no crash, no silent 0');
});

Deno.test("V31: getStabilityList — 3 targeted (primary + 2 secondaries) returns 13 non-targeted keys", () => {
  const stability = getStabilityList(
    'fix_osteological',
    [
      { goal: 'fix_skin_texture',  score: 5.8, diagnosis: '' },
      { goal: 'fix_color_harmony', score: 5.5, diagnosis: '' },
    ],
  );

  assertEquals(stability.length, 13, 'Must return exactly 13 non-targeted keys (16 - 3)');

  // Targeted keys must NOT be in stability list
  assert(!stability.includes('osteological'),  'osteological is targeted — must be excluded');
  assert(!stability.includes('skin_texture'),  'skin_texture is targeted — must be excluded');
  assert(!stability.includes('color_harmony'), 'color_harmony is targeted — must be excluded');

  // Non-targeted keys MUST be present (sample check)
  assert(stability.includes('feature_fidelity'), 'feature_fidelity is non-targeted — must be present');
  assert(stability.includes('composition'),      'composition is non-targeted — must be present');
  assert(stability.includes('sharpness'),        'sharpness is non-targeted — must be present');
  assert(stability.includes('denoise_quality'),  'denoise_quality is non-targeted — must be present');
});

Deno.test("V31: getStabilityList — special case fix_denoise maps to denoise_quality correctly", () => {
  // fix_denoise is the only goal whose sub-key is NOT a simple prefix strip
  const stability = getStabilityList('fix_denoise', null);

  assert(!stability.includes('denoise_quality'), 'fix_denoise must map to denoise_quality, excluded from stability');
  assert(!stability.includes('denoise'),          'raw "denoise" must not appear (never was a valid sub-key)');
  assertEquals(stability.length, 15, 'One target only → 15 non-targeted keys');
});

Deno.test("V31: getStabilityList — mono-target (no secondaries) returns 15 keys", () => {
  const stability = getStabilityList('fix_osteological', null);
  assertEquals(stability.length, 15, 'Mono-target → 15 non-targeted (16 - 1)');
  assert(!stability.includes('osteological'),  'Primary target must be excluded');
});

Deno.test("V31: ALL_SUBSCORE_KEYS contains exactly 16 unique keys — SSOT invariant", () => {
  assertEquals(ALL_SUBSCORE_KEYS.length, 16, 'Must be exactly 16 sub-score keys');
  const unique = new Set(ALL_SUBSCORE_KEYS);
  assertEquals(unique.size, 16, 'All 16 keys must be unique — no duplicates');
  // Spot-check the 4 identity keys
  assert(unique.has('osteological') && unique.has('feature_fidelity') && unique.has('skin_texture') && unique.has('skin_tone'),
    'Identity 4 keys must be present');
});
