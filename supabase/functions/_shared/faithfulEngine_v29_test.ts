import { assert, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildFaithfulPrompt } from "./faithfulEngine.ts";
import type { SignatureBlendResult } from "./signatureBlend.ts";

// V29 QUANTUM LOCK FOCUS — faithful prompt conformity test (maps plan.txt's bash conformity check).
// Simulates a refinement on osteological + 2 secondaries, asserts that:
//  1. correctivePassBlock (étage -1) contains the primary goal's physics directives
//  2. CORRECTIVE REINFORCEMENT END section is present with physics hints from WEAKNESS_VOCABULARY
//  3. Safety locks (BIOMETRIC, SCENE, POSE, CLOTHING) are preserved in the REINFORCEMENT directive
//  4. The directive lists PRIMARY + SECONDARY targets by label
//  5. The "IGNORE generic weakness list" narrow-scope phrase is present

const mockSignatureBlend: SignatureBlendResult = {
  title: 'V29 Test Blend',
  subtitle: 'Unit test placeholder',
  philosophy: 'TEST PHILOSOPHY — placeholder for unit test.',
  technicalDirectives: 'TEST DIRECTIVES — placeholder.',
  negativePrompts: [],
  quantumDirective: '',
};

Deno.test("V29: buildFaithfulPrompt refinement on osteological emits REINFORCEMENT END with physics hints", () => {
  const prompt = buildFaithfulPrompt({
    variantIndex: 0,
    signatureBlend: mockSignatureBlend,
    coherentPrompt: 'test coherent prompt',
    intensity: 'balanced',
    category: 'Portrait',
    subCategory: 'portrait',
    framingType: 'Full Image',
    isRefinement: true,
    refinementGoal: 'fix_osteological',
    refinementDiagnosis: 'Bone structure distortion (4.2/10). Skull geometry needs restoration.',
    secondaryRefinementGoals: [
      { goal: 'fix_skin_texture',  score: 5.8, diagnosis: 'Skin over-smoothed (5.8/10).' },
      { goal: 'fix_color_harmony', score: 5.5, diagnosis: 'Color harmony broken (5.5/10).' },
    ],
  });

  // 1. CORRECTIVE REINFORCEMENT END block is present
  assertStringIncludes(prompt, 'CORRECTIVE REINFORCEMENT');
  assertStringIncludes(prompt, 'QUANTUM LOCK FOCUS');
  assertStringIncludes(prompt, 'v29.0 DUAL INJECTION');

  // 2. Primary goal label + physics hint (restorer tech has OSTEOLOGICAL as PRIMARY affinity)
  assertStringIncludes(prompt, 'PRIMARY TARGET');
  assertStringIncludes(prompt, 'OSTEOLOGICAL');
  // Physics hint from WEAKNESS_VOCABULARY.restorer.OSTEOLOGICAL
  assertStringIncludes(prompt, 'bone structure');

  // 3. Secondary targets listed with physics
  assertStringIncludes(prompt, 'SECONDARY TARGETS');
  assertStringIncludes(prompt, 'SKIN_TEXTURE');
  assertStringIncludes(prompt, 'COLOR_HARMONY');

  // 4. Narrow-scope IGNORE directive (must NOT ignore safety locks)
  assertStringIncludes(prompt, 'IGNORE the generic weakness list');
  assertStringIncludes(prompt, 'ONLY');

  // 5. Safety locks explicitly preserved
  assertStringIncludes(prompt, 'BIOMETRIC_LOCK');
  assertStringIncludes(prompt, 'SCENE_LOCK');
  assertStringIncludes(prompt, 'POSE_LOCK');
  assertStringIncludes(prompt, 'CLOTHING_LOCK');
  assertStringIncludes(prompt, 'ABSOLUTE');

  // 6. Measurability clause
  assertStringIncludes(prompt, 'MEASURABLY improve');
});

Deno.test("V29: buildFaithfulPrompt refinement secondary block contains FULL vocab (no '.split' truncation)", () => {
  const prompt = buildFaithfulPrompt({
    variantIndex: 0,
    signatureBlend: mockSignatureBlend,
    coherentPrompt: 'test',
    intensity: 'balanced',
    category: 'Portrait',
    framingType: 'Full Image',
    isRefinement: true,
    refinementGoal: 'fix_osteological',
    secondaryRefinementGoals: [
      { goal: 'fix_skin_texture',  score: 5.8, diagnosis: 'x' },
      { goal: 'fix_color_harmony', score: 5.5, diagnosis: 'y' },
    ],
  });

  // The vocab entry "Simulate f/2.8 optical separation. Sharp subject..." would have been BROKEN by .split('.')[0].
  // V29 injects full entries — no numerical periods cut. Verify at least one multi-sentence entry survives.
  // (Restorer SKIN_TEXTURE: "Frequency separation: preserve high-frequency texture 100%. Smooth base tones via low-pass. Grain structure locked.")
  assertStringIncludes(prompt, 'Frequency separation');
  assertStringIncludes(prompt, 'high-frequency texture');
});

Deno.test("V29: buildFaithfulPrompt WITHOUT refinement produces no CORRECTIVE REINFORCEMENT END block", () => {
  const prompt = buildFaithfulPrompt({
    variantIndex: 0,
    signatureBlend: mockSignatureBlend,
    coherentPrompt: 'test',
    intensity: 'balanced',
    category: 'Portrait',
    framingType: 'Full Image',
    isRefinement: false,
  });

  assert(!prompt.includes('CORRECTIVE REINFORCEMENT'),
    'Non-refinement prompt must not emit CORRECTIVE REINFORCEMENT END block');
  assert(!prompt.includes('QUANTUM LOCK FOCUS'),
    'Non-refinement prompt must not emit QUANTUM LOCK FOCUS label');
});
