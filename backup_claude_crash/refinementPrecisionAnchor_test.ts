// deno test supabase/functions/_shared/refinementPrecisionAnchor_test.ts
import { assertEquals, assertStringIncludes, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildRefinementPrecisionAnchor } from "./refinementPrecisionAnchor.ts";

// Minimal granularDiagnostic matching the frontend contract
const MOCK_DIAGNOSTIC = {
  identity: {
    score: 7.0,
    subScores: { osteological: 7.2, feature_fidelity: 7.5, skin_texture: 5.8, skin_tone: 7.1 },
  },
  theme: {
    score: 7.5,
    subScores: { lighting_match: 7.8, background_logic: 7.3, outfit_coherence: 7.6, mood_alignment: 7.4 },
  },
  aesthetics: {
    score: 6.5,
    subScores: { color_harmony: 7.2, depth_bokeh: 6.2, composition: 7.8, visual_pop: 6.5 },
  },
  technical: {
    score: 6.5,
    subScores: { sharpness: 7.0, denoise_quality: 7.3, exposure: 6.1, resolution: 6.8 },
  },
};

// v32.1: 3 targets (1 primary + 2 secondary) + 11 stability floors (criteria >= 7.0 only)
// visual_pop(6.5) and resolution(6.8) are excluded — below 7.0 threshold
Deno.test("P0 v32.1 — 3 targets: PRIMARY mandatory + SECONDARY optional + 11 stability floors", () => {
  const result = buildRefinementPrecisionAnchor(
    'fix_depth_bokeh',
    [
      { goal: 'fix_exposure',     score: 6.1, diagnosis: 'exposure needs improvement' },
      { goal: 'fix_skin_texture', score: 5.8, diagnosis: 'skin texture needs improvement' },
    ],
    MOCK_DIAGNOSTIC,
  );

  assert(result.length > 0, 'anchor must not be empty');
  assertStringIncludes(result, 'REFINEMENT PRECISION ANCHOR [v32.1]');

  // PRIMARY TARGET section
  assertStringIncludes(result, 'PRIMARY TARGET — mandatory focus');
  assertStringIncludes(result, 'Depth & Bokeh: 6.2/10 → aim for meaningful improvement toward ≥7.2');

  // SECONDARY TARGETS section
  assertStringIncludes(result, 'SECONDARY TARGETS — optional');
  assertStringIncludes(result, 'Exposure: 6.1/10 → improve toward ≥7.1');
  assertStringIncludes(result, 'Skin Texture: 5.8/10 → improve toward ≥6.8');

  // STABILITY FLOORS — floor = current - 0.3
  assertStringIncludes(result, 'STABILITY FLOORS — preserve parent strengths');
  assertStringIncludes(result, 'Color Harmony: 7.2/10 → preserve around ≥6.9');

  // visual_pop (6.5) is below threshold — must NOT appear in stability floors
  const floorsSection = result.split('STABILITY FLOORS')[1] ?? '';
  assert(!floorsSection.includes('Visual Pop'), 'visual_pop below 7.0 threshold — must not appear in stability floors');
  assert(!floorsSection.includes('Resolution'), 'resolution(6.8) below 7.0 threshold — must not appear in stability floors');

  // Failure condition (singular)
  assertStringIncludes(result, 'FAILURE CONDITION');

  // Target sub-keys must NOT appear in the stability floors section
  assert(!floorsSection.includes('Depth & Bokeh'), 'targeted criterion must not appear in stability floors');
  assert(!floorsSection.includes('Exposure:'), 'targeted criterion must not appear in stability floors');
  assert(!floorsSection.includes('Skin Texture:'), 'targeted criterion must not appear in stability floors');
});

// v32.1: floor = current - 0.3 (soft tolerance), NOT exact current value
Deno.test("P0 v32.1 — stability floor = current - 0.3 (soft tolerance)", () => {
  const result = buildRefinementPrecisionAnchor(
    'fix_color_harmony',
    null,
    MOCK_DIAGNOSTIC,
  );
  // composition: 7.8 → floor = 7.8 - 0.3 = 7.5
  assertStringIncludes(result, 'Composition: 7.8/10 → preserve around ≥7.5');
  // lighting_match: 7.8 → floor = 7.5
  assertStringIncludes(result, 'Lighting Match: 7.8/10 → preserve around ≥7.5');
  // visual_pop (6.5) is below 7.0 — must not appear
  assert(!result.includes('Visual Pop'), 'visual_pop(6.5) must not appear in stability floors (below threshold)');
});

Deno.test("P0 v32.1 — null granularDiagnostic returns empty string", () => {
  const result = buildRefinementPrecisionAnchor('fix_depth_bokeh', null, null);
  assertEquals(result, '');
});

Deno.test("P0 v32.1 — undefined granularDiagnostic returns empty string", () => {
  const result = buildRefinementPrecisionAnchor('fix_depth_bokeh', null, undefined);
  assertEquals(result, '');
});

Deno.test("P0 v32.1 — unknown refinementGoal returns empty string", () => {
  const result = buildRefinementPrecisionAnchor('fix_unknown_criterion', null, MOCK_DIAGNOSTIC);
  assertEquals(result, '');
});

Deno.test("P0 v32.1 — goal +1.0 capped at 9.0 in PRIMARY TARGET", () => {
  const highDiagnostic = {
    ...MOCK_DIAGNOSTIC,
    aesthetics: {
      score: 8.5,
      subScores: { color_harmony: 7.2, depth_bokeh: 8.5, composition: 7.8, visual_pop: 6.5 },
    },
  };
  const result = buildRefinementPrecisionAnchor('fix_depth_bokeh', null, highDiagnostic);
  // 8.5 + 1.0 = 9.5 → capped to 9.0
  assertStringIncludes(result, 'Depth & Bokeh: 8.5/10 → aim for meaningful improvement toward ≥9.0');
  assert(!result.includes('≥9.5'), 'goal must be capped at 9.0');
});

Deno.test("P0 v32.1 — fix_denoise maps to denoise_quality sub-key correctly", () => {
  const result = buildRefinementPrecisionAnchor('fix_denoise', null, MOCK_DIAGNOSTIC);
  // denoise_quality: 7.3 → primary target, aim language
  assertStringIncludes(result, 'Denoise Quality: 7.3/10 → aim for meaningful improvement toward ≥8.3');
  // denoise_quality must NOT appear in stability floors
  const floorsSection = result.split('STABILITY FLOORS')[1] ?? '';
  assert(!floorsSection.includes('Denoise Quality'), 'denoise must not appear in stability floors when targeted');
});

// v32.1: only criteria >= 7.0 appear in floors
// fix_visual_pop target: 6.5. Non-target criteria >= 7.0 in MOCK_DIAGNOSTIC:
//   osteological(7.2), feature_fidelity(7.5), skin_tone(7.1), lighting_match(7.8),
//   background_logic(7.3), outfit_coherence(7.6), mood_alignment(7.4), color_harmony(7.2),
//   composition(7.8), sharpness(7.0), denoise_quality(7.3) → 11 floors
//   Excluded: skin_texture(5.8), depth_bokeh(6.2), exposure(6.1), resolution(6.8) — all below 7.0
Deno.test("P0 v32.1 — single primary target produces 11 stability floors (score >= 7.0 only)", () => {
  const result = buildRefinementPrecisionAnchor('fix_visual_pop', null, MOCK_DIAGNOSTIC);
  const floorsSection = result.split('STABILITY FLOORS')[1] ?? '';
  const bulletCount = (floorsSection.match(/• /g) ?? []).length;
  assertEquals(bulletCount, 11, 'single target with 7.0 threshold → 11 floors in MOCK_DIAGNOSTIC');
});
