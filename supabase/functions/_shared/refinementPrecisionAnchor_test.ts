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

// v32.3 top-6 for fix_depth_bokeh + [fix_exposure, fix_skin_texture]:
// Targets excluded: depth_bokeh, exposure, skin_texture
// Eligible (score >= 7.0): lighting_match(7.8), composition(7.8), outfit_coherence(7.6),
//   feature_fidelity(7.5), mood_alignment(7.4), background_logic(7.3), denoise_quality(7.3),
//   osteological(7.2), color_harmony(7.2), skin_tone(7.1), sharpness(7.0)
// Top 6 sorted desc (stable): lighting_match, composition, outfit_coherence,
//   feature_fidelity, mood_alignment, background_logic

Deno.test("P0 v32.3 — 8-section structure: visual first + score anchors + max-6 floors", () => {
  const result = buildRefinementPrecisionAnchor(
    'fix_depth_bokeh',
    [
      { goal: 'fix_exposure',     score: 6.1, diagnosis: 'exposure needs improvement' },
      { goal: 'fix_skin_texture', score: 5.8, diagnosis: 'skin texture needs improvement' },
    ],
    MOCK_DIAGNOSTIC,
  );

  assert(result.length > 0, 'anchor must not be empty');
  assertStringIncludes(result, 'REFINEMENT PRECISION ANCHOR [v32.3]');

  // 1. Surgical edit brief
  assertStringIncludes(result, 'SURGICAL EDIT BRIEF — highest priority');
  assertStringIncludes(result, 'targeted refinement, not a full regeneration');

  // 2. Primary visual target — no score, visual language
  assertStringIncludes(result, 'PRIMARY VISUAL TARGET');
  assertStringIncludes(result, 'Depth & Bokeh — slightly increase subject-background separation');

  // 3. Secondary visual targets
  assertStringIncludes(result, 'SECONDARY VISUAL TARGETS');
  assertStringIncludes(result, 'Exposure — gently improve brightness');
  assertStringIncludes(result, 'Skin Texture — subtly improve skin realism');

  // 4. Global preservation rules — always present
  assertStringIncludes(result, 'GLOBAL PRESERVATION RULES — apply regardless of targets');
  assertStringIncludes(result, 'Preserve face identity, recognizable features, and facial structure');
  assertStringIncludes(result, 'Preserve pose, crop, and composition');
  assertStringIncludes(result, 'Preserve overall mood and parent aesthetic direction');

  // 5. Preserve existing strengths — top 6, provider-friendly visual labels (not scoring labels)
  assertStringIncludes(result, 'PRESERVE EXISTING STRENGTHS — top strengths to protect');
  assertStringIncludes(result, 'Keep lighting direction and scene lighting stable');  // lighting_match 7.8
  assertStringIncludes(result, 'Keep crop, framing, and composition stable');         // composition 7.8
  assertStringIncludes(result, 'Keep clothing consistency stable');                   // outfit_coherence 7.6
  // color_harmony (7.2) is 8th → NOT in top 6 → must not appear in preserve section
  const preserveSection = result.split('PRESERVE EXISTING STRENGTHS')[1]?.split('SCORE ANCHORS')[0] ?? '';
  assert(!preserveSection.includes('Color Harmony'), 'color_harmony(7.2) is 8th — must not appear in top-6 preserve section');
  assert(!preserveSection.includes('color palette and tone harmony'), 'color_harmony must not appear — visual label excluded too');

  // 6. Score anchors — targets only, no floors here
  assertStringIncludes(result, 'SCORE ANCHORS — internal guidance');
  assertStringIncludes(result, 'Depth & Bokeh: 6.2/10 → aim for meaningful improvement toward ≥7.2');
  assertStringIncludes(result, 'Exposure: 6.1/10 → improve toward ≥7.1');
  assertStringIncludes(result, 'Skin Texture: 5.8/10 → improve toward ≥6.8');
  // Floors must NOT be inside SCORE ANCHORS
  const scoreAnchorSection = result.split('SCORE ANCHORS')[1]?.split('SOFT STABILITY FLOORS')[0] ?? '';
  assert(!scoreAnchorSection.includes('preserve around'), 'floors must not be inside SCORE ANCHORS section');

  // 7. Soft stability floors — top 6 by score, formal labels + numbers
  assertStringIncludes(result, 'SOFT STABILITY FLOORS — top strengths with score anchors');
  const floorSection = result.split('SOFT STABILITY FLOORS')[1]?.split('FAILURE CONDITION')[0] ?? '';
  // Top 2 by score
  assertStringIncludes(floorSection, 'Lighting Match: 7.8/10 → preserve around ≥7.5');
  assertStringIncludes(floorSection, 'Composition: 7.8/10 → preserve around ≥7.5');
  // visual_pop(6.5) and resolution(6.8) excluded by threshold
  assert(!floorSection.includes('Visual Pop'), 'visual_pop(6.5) below threshold — must not appear in floors');
  assert(!floorSection.includes('Resolution'), 'resolution(6.8) below threshold — must not appear in floors');
  // color_harmony(7.2) is 8th — not in top 6
  assert(!floorSection.includes('Color Harmony:'), 'color_harmony(7.2) is 8th — must not appear in top-6 floors');
  // Target sub-keys must not appear as floor entries
  assert(!floorSection.includes('Depth & Bokeh:'), 'targeted criterion must not appear in floors');
  assert(!floorSection.includes('Exposure:'), 'targeted criterion must not appear in floors');
  // Floor count = exactly 6
  const floorBullets = (floorSection.match(/• /g) ?? []).length;
  assertEquals(floorBullets, 6, 'exactly 6 stability floors (capped)');

  // 8. Failure condition
  assertStringIncludes(result, 'FAILURE CONDITION');
});

// v32.3: floor = current - 0.3 (soft tolerance preserved)
Deno.test("P0 v32.3 — stability floor = current - 0.3 (soft tolerance)", () => {
  const result = buildRefinementPrecisionAnchor('fix_color_harmony', null, MOCK_DIAGNOSTIC);
  const floorSection = result.split('SOFT STABILITY FLOORS')[1]?.split('FAILURE CONDITION')[0] ?? '';
  // composition: 7.8 → floor 7.5
  assertStringIncludes(floorSection, 'Composition: 7.8/10 → preserve around ≥7.5');
  // lighting_match: 7.8 → floor 7.5
  assertStringIncludes(floorSection, 'Lighting Match: 7.8/10 → preserve around ≥7.5');
  // visual_pop(6.5) never in floors
  assert(!floorSection.includes('Visual Pop'), 'visual_pop(6.5) must not appear in stability floors');
});

Deno.test("P0 v32.3 — null granularDiagnostic returns empty string", () => {
  assertEquals(buildRefinementPrecisionAnchor('fix_depth_bokeh', null, null), '');
});

Deno.test("P0 v32.3 — undefined granularDiagnostic returns empty string", () => {
  assertEquals(buildRefinementPrecisionAnchor('fix_depth_bokeh', null, undefined), '');
});

Deno.test("P0 v32.3 — unknown refinementGoal returns empty string", () => {
  assertEquals(buildRefinementPrecisionAnchor('fix_unknown_criterion', null, MOCK_DIAGNOSTIC), '');
});

Deno.test("P0 v32.3 — goal +1.0 capped at 9.0", () => {
  const highDiagnostic = {
    ...MOCK_DIAGNOSTIC,
    aesthetics: {
      score: 8.5,
      subScores: { color_harmony: 7.2, depth_bokeh: 8.5, composition: 7.8, visual_pop: 6.5 },
    },
  };
  const result = buildRefinementPrecisionAnchor('fix_depth_bokeh', null, highDiagnostic);
  assertStringIncludes(result, 'Depth & Bokeh: 8.5/10 → aim for meaningful improvement toward ≥9.0');
  assert(!result.includes('≥9.5'), 'goal must be capped at 9.0');
});

Deno.test("P0 v32.3 — fix_denoise maps to denoise_quality, visual instruction present, excluded from floors", () => {
  const result = buildRefinementPrecisionAnchor('fix_denoise', null, MOCK_DIAGNOSTIC);
  // Primary score anchor
  assertStringIncludes(result, 'Denoise Quality: 7.3/10 → aim for meaningful improvement toward ≥8.3');
  // Visual instruction
  assertStringIncludes(result, 'PRIMARY VISUAL TARGET');
  assertStringIncludes(result, 'Denoise Quality — reduce noise and grain naturally');
  // denoise_quality excluded from soft floors (it is the target)
  const floorSection = result.split('SOFT STABILITY FLOORS')[1]?.split('FAILURE CONDITION')[0] ?? '';
  assert(!floorSection.includes('Denoise Quality'), 'denoise must not appear in floors when targeted');
});

// v32.3: single target → top 6 floors (capped from 11 eligible)
// fix_visual_pop: 11 eligible criteria (score >= 7.0, visual_pop excluded as target)
// Top 6: lighting_match(7.8), composition(7.8), outfit_coherence(7.6),
//         feature_fidelity(7.5), mood_alignment(7.4), background_logic(7.3)
Deno.test("P0 v32.3 — single primary target produces exactly 6 stability floors (cap enforced)", () => {
  const result = buildRefinementPrecisionAnchor('fix_visual_pop', null, MOCK_DIAGNOSTIC);
  const floorSection = result.split('SOFT STABILITY FLOORS')[1]?.split('FAILURE CONDITION')[0] ?? '';
  const bulletCount = (floorSection.match(/• /g) ?? []).length;
  assertEquals(bulletCount, 6, 'MAX_STABILITY_FLOORS = 6 enforced even when 11 criteria are eligible');
});

// v32.3: global preservation rules always present, even with null secondaryGoals
Deno.test("P0 v32.3 — global preservation rules always present regardless of score threshold", () => {
  const result = buildRefinementPrecisionAnchor('fix_sharpness', null, MOCK_DIAGNOSTIC);
  assertStringIncludes(result, 'GLOBAL PRESERVATION RULES — apply regardless of targets');
  assertStringIncludes(result, 'Preserve face identity, recognizable features, and facial structure');
  assertStringIncludes(result, 'Preserve pose, crop, and composition');
  assertStringIncludes(result, 'Preserve background coherence and scene logic');
  assertStringIncludes(result, 'Preserve lighting direction and color palette');
  assertStringIncludes(result, 'Preserve overall mood and parent aesthetic direction');
});
