import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  validateEvaluationScores,
  validateGeminiRecipe,
  calculateRefinementGoal,
  convertLegacyToEvaluationScores,
  CRITICAL_THRESHOLD,
} from "./gemini.ts";
import type { EvaluationScores } from "./gemini.ts";

// ========================================
// validateEvaluationScores
// ========================================

Deno.test("validateEvaluationScores - null input returns defaults (5.0)", () => {
  const result = validateEvaluationScores(null);
  assertEquals(result.identity.score, 5.0);
  assertEquals(result.theme.score, 5.0);
  assertEquals(result.aesthetics.score, 5.0);
  assertEquals(result.technical.score, 5.0);
  assertEquals(result.final_score, 5.0);
});

Deno.test("validateEvaluationScores - undefined input returns defaults", () => {
  const result = validateEvaluationScores(undefined);
  assertEquals(result.identity.score, 5.0);
});

Deno.test("validateEvaluationScores - valid scores pass through", () => {
  const raw = {
    identity: { score: 8.0, reasoning: "Good", subScores: { osteological: 8.0, skin_texture: 7.5, skin_tone: 9.0, feature_fidelity: 8.0 } },
    theme: { score: 7.0, reasoning: "OK", subScores: { lighting_match: 7.0, background_logic: 7.0, outfit_coherence: 7.0, mood_alignment: 7.0 } },
    aesthetics: { score: 6.5, reasoning: "Fine", subScores: { color_harmony: 6.5, depth_bokeh: 6.5, composition: 6.5, visual_pop: 6.5 } },
    technical: { score: 7.5, reasoning: "Sharp", subScores: { sharpness: 7.5, denoise_quality: 7.5, exposure: 7.5, resolution: 7.5 } },
    final_score: 7.5,
  };
  const result = validateEvaluationScores(raw);
  assertEquals(result.identity.score, 8.0);
  assertEquals(result.final_score, 7.5);
  assertEquals(result.identity.reasoning, "Good");
});

Deno.test("validateEvaluationScores - clamps out-of-range scores to 0-10", () => {
  const raw = {
    identity: { score: 15 },
    theme: { score: -3 },
    final_score: 12,
  };
  const result = validateEvaluationScores(raw);
  assertEquals(result.identity.score, 10.0);
  assertEquals(result.theme.score, 0);
  assertEquals(result.final_score, 10.0);
});

Deno.test("validateEvaluationScores - NaN becomes 5.0", () => {
  const raw = {
    identity: { score: "not_a_number" },
    final_score: NaN,
  };
  const result = validateEvaluationScores(raw);
  assertEquals(result.identity.score, 5.0);
  assertEquals(result.final_score, 5.0);
});

Deno.test("validateEvaluationScores - rounds to 0.5 increments", () => {
  const raw = { identity: { score: 7.3 }, final_score: 7.7 };
  const result = validateEvaluationScores(raw);
  assertEquals(result.identity.score, 7.5);
  assertEquals(result.final_score, 7.5);
});

Deno.test("validateEvaluationScores - missing reasoning gets default", () => {
  const result = validateEvaluationScores({ identity: { score: 7 } });
  assertStringIncludes(result.identity.reasoning, "pending");
});

// ========================================
// convertLegacyToEvaluationScores
// ========================================

Deno.test("convertLegacyToEvaluationScores - distributes legacy scores to sub-scores", () => {
  const result = convertLegacyToEvaluationScores({
    theme_relevance: 7.0,
    technical_quality: 8.0,
    aesthetic_appeal: 6.5,
    identity_preservation: 9.0,
  });
  assertEquals(result.identity.score, 9.0);
  assertEquals(result.identity.subScores.osteological, 9.0);
  assertEquals(result.theme.score, 7.0);
  assertEquals(result.technical.subScores.sharpness, 8.0);
});

Deno.test("convertLegacyToEvaluationScores - uses final_score when present", () => {
  const result = convertLegacyToEvaluationScores({
    theme_relevance: 7.0,
    technical_quality: 8.0,
    aesthetic_appeal: 6.0,
    identity_preservation: 9.0,
    final_score: 8.5,
  });
  assertEquals(result.final_score, 8.5);
});

Deno.test("convertLegacyToEvaluationScores - calculates average when no final_score", () => {
  const result = convertLegacyToEvaluationScores({
    theme_relevance: 6.0,
    technical_quality: 8.0,
    aesthetic_appeal: 6.0,
    identity_preservation: 8.0,
  });
  assertEquals(result.final_score, 7.0); // (6+8+6+8)/4
});

Deno.test("convertLegacyToEvaluationScores - reasoning mentions legacy", () => {
  const result = convertLegacyToEvaluationScores({
    theme_relevance: 7, technical_quality: 7,
    aesthetic_appeal: 7, identity_preservation: 7,
  });
  assertStringIncludes(result.identity.reasoning, "legacy");
});

// ========================================
// calculateRefinementGoal
// ========================================

function makeScores(overrides: Partial<EvaluationScores> = {}): EvaluationScores {
  const base: EvaluationScores = {
    identity: { score: 8, reasoning: "", subScores: { osteological: 8, skin_texture: 8, skin_tone: 8, feature_fidelity: 8 } },
    theme: { score: 8, reasoning: "", subScores: { lighting_match: 8, background_logic: 8, outfit_coherence: 8, mood_alignment: 8 } },
    aesthetics: { score: 8, reasoning: "", subScores: { color_harmony: 8, depth_bokeh: 8, composition: 8, visual_pop: 8 } },
    technical: { score: 8, reasoning: "", subScores: { sharpness: 8, denoise_quality: 8, exposure: 8, resolution: 8 } },
    final_score: 8.0,
    ...overrides,
  };
  return base;
}

Deno.test("calculateRefinementGoal - low osteological → fix_osteological (priority 1)", () => {
  const before = makeScores();
  const after = makeScores({
    identity: { score: 4, reasoning: "", subScores: { osteological: 4.0, skin_texture: 8, skin_tone: 8, feature_fidelity: 8 } },
  });
  const result = calculateRefinementGoal(before, after);
  assertEquals(result.goal, "fix_osteological");
  assertEquals(result.priority, 1);
});

Deno.test("calculateRefinementGoal - low feature_fidelity → fix_feature_fidelity (priority 2)", () => {
  const before = makeScores();
  const after = makeScores({
    identity: { score: 5, reasoning: "", subScores: { osteological: 8, skin_texture: 8, skin_tone: 8, feature_fidelity: 4.0 } },
  });
  const result = calculateRefinementGoal(before, after);
  assertEquals(result.goal, "fix_feature_fidelity");
  assertEquals(result.priority, 2);
});

Deno.test("calculateRefinementGoal - low lighting_match → fix_lighting_match (priority 5)", () => {
  const before = makeScores();
  const after = makeScores({
    theme: { score: 5, reasoning: "", subScores: { lighting_match: 4.0, background_logic: 8, outfit_coherence: 8, mood_alignment: 8 } },
  });
  const result = calculateRefinementGoal(before, after);
  assertEquals(result.goal, "fix_lighting_match");
  assertEquals(result.priority, 5);
});

Deno.test("calculateRefinementGoal - identity issues take priority over theme issues", () => {
  const before = makeScores();
  const after = makeScores({
    identity: { score: 4, reasoning: "", subScores: { osteological: 4.0, skin_texture: 4.0, skin_tone: 4.0, feature_fidelity: 4.0 } },
    theme: { score: 4, reasoning: "", subScores: { lighting_match: 4.0, background_logic: 4.0, outfit_coherence: 4.0, mood_alignment: 4.0 } },
  });
  const result = calculateRefinementGoal(before, after);
  assertEquals(result.priority <= 4, true); // Identity priority range is 1-4
});

Deno.test("calculateRefinementGoal - high score → no_refinement_needed", () => {
  const before = makeScores({ final_score: 8.0 });
  const after = makeScores({ final_score: 9.0 });
  const result = calculateRefinementGoal(before, after);
  assertEquals(result.goal, "no_refinement_needed");
  assertEquals(result.priority, 18);
});

Deno.test("calculateRefinementGoal - diagnosis contains score value", () => {
  const before = makeScores();
  const after = makeScores({
    identity: { score: 4, reasoning: "", subScores: { osteological: 3.5, skin_texture: 8, skin_tone: 8, feature_fidelity: 8 } },
  });
  const result = calculateRefinementGoal(before, after);
  assertStringIncludes(result.diagnosis, "3.5");
});

// ========================================
// validateGeminiRecipe
// ========================================

Deno.test("validateGeminiRecipe - valid recipe passes through", () => {
  const recipe = {
    name: "Test Strategy",
    description: "A test description",
    coherentPrompt: "Enhance this photograph with professional lighting adjustments and color grading",
    technical_focus: ["lighting", "color"],
    strength_multiplier: 1.2,
    parameters: { temperature: 0.8 },
  };
  const result = validateGeminiRecipe(recipe);
  assertEquals(result.name, "Test Strategy");
  assertEquals(result.parameters.strength_multiplier, 1.2);
  assertStringIncludes(result.coherentPrompt, "Enhance");
});

Deno.test("validateGeminiRecipe - empty coherentPrompt triggers Smart-Rescue", () => {
  const recipe = {
    name: "Test",
    description: "A description",
    coherentPrompt: "",
    technical_focus: ["lighting"],
  };
  const result = validateGeminiRecipe(recipe);
  assertEquals(result.coherentPrompt.length > 10, true); // Smart-Rescue generated
});

Deno.test("validateGeminiRecipe - strength_multiplier clamped to range", () => {
  const tooLow = validateGeminiRecipe({ strength_multiplier: 0.1 });
  const tooHigh = validateGeminiRecipe({ strength_multiplier: 5.0 });
  assertEquals(tooLow.parameters.strength_multiplier >= 0.3, true);
  assertEquals(tooHigh.parameters.strength_multiplier <= 2.5, true);
});

Deno.test("validateGeminiRecipe - missing strength defaults to 1.0", () => {
  const result = validateGeminiRecipe({ name: "Test" });
  assertEquals(result.parameters.strength_multiplier, 1.0);
});

Deno.test("validateGeminiRecipe - empty object returns valid structure", () => {
  const result = validateGeminiRecipe({});
  assertEquals(typeof result.name, "string");
  assertEquals(typeof result.coherentPrompt, "string");
  assertEquals(typeof result.parameters.strength_multiplier, "number");
  assertEquals(Array.isArray(result.technical_focus), true);
});
