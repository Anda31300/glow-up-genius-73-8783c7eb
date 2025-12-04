/**
 * Test script for Phase 1.1 (Contextualized Theme) and Phase 1.2 (Stevens Progression)
 * Run: deno run --allow-all test-phases-1-1-and-1-2.ts
 */

import { getRenderIntensityWeights } from "./supabase/functions/_shared/renderIntensityMatrix.ts";

console.log("🧪 TESTING PHASE 1.1 & 1.2 IMPLEMENTATIONS\n");
console.log("=" .repeat(70));

// Test 1: Theme contextualization (Phase 1.1)
console.log("\n📊 TEST 1: THEME CONTEXTUALIZATION (Phase 1.1)");
console.log("-".repeat(70));

const testCases = [
  {
    name: "Nature + Wallpaper (Theme should be HIGH: ~16%)",
    context: {
      category: "Nature",
      subCategory: undefined,
      derivative: "Wallpaper",
      renderMode: "creative" as const,
      intensityMode: "balanced" as const
    }
  },
  {
    name: "Selfie/Portrait + LinkedIn (Theme should be LOW: ~6-8%)",
    context: {
      category: "Selfie/Portrait",
      subCategory: undefined,
      derivative: "LinkedIn",
      renderMode: "faithful" as const,
      intensityMode: "balanced" as const
    }
  },
  {
    name: "Food/Beverage + Restaurant Menu (Theme should be HIGH: ~15%)",
    context: {
      category: "Food/Beverage",
      subCategory: undefined,
      derivative: "Restaurant Menu",
      renderMode: "creative" as const,
      intensityMode: "intense" as const
    }
  }
];

for (const testCase of testCases) {
  console.log(`\n✅ ${testCase.name}`);
  const weights = getRenderIntensityWeights(testCase.context);
  console.log(`   P:${(weights.preservation*100).toFixed(1)}% A:${(weights.aesthetic*100).toFixed(1)}% T:${(weights.technical*100).toFixed(1)}% THEME:${(weights.theme*100).toFixed(1)}%`);

  // Validate sum = 1.0
  const sum = weights.preservation + weights.aesthetic + weights.technical + weights.theme;
  if (Math.abs(sum - 1.0) > 0.001) {
    console.error(`   ❌ ERROR: Sum=${sum.toFixed(4)} (should be 1.0)`);
  } else {
    console.log(`   ✓ Sum validated: ${sum.toFixed(4)}`);
  }
}

// Test 2: Stevens Progression (Phase 1.2)
console.log("\n\n📈 TEST 2: STEVENS' PERCEPTUAL PROGRESSION (Phase 1.2)");
console.log("-".repeat(70));

const intensityTests = [
  {
    category: "Selfie/Portrait",
    renderMode: "creative" as const
  },
  {
    category: "Nature",
    renderMode: "faithful" as const
  }
];

for (const test of intensityTests) {
  console.log(`\n✅ ${test.category} - ${test.renderMode.toUpperCase()}`);
  console.log("   Intensity progression (should be NON-LINEAR):");

  const subtle = getRenderIntensityWeights({ ...test, intensityMode: "subtle", subCategory: undefined, derivative: undefined });
  const balanced = getRenderIntensityWeights({ ...test, intensityMode: "balanced", subCategory: undefined, derivative: undefined });
  const intense = getRenderIntensityWeights({ ...test, intensityMode: "intense", subCategory: undefined, derivative: undefined });

  console.log(`   Subtle:   P:${(subtle.preservation*100).toFixed(1)}% A:${(subtle.aesthetic*100).toFixed(1)}%`);
  console.log(`   Balanced: P:${(balanced.preservation*100).toFixed(1)}% A:${(balanced.aesthetic*100).toFixed(1)}%`);
  console.log(`   Intense:  P:${(intense.preservation*100).toFixed(1)}% A:${(intense.aesthetic*100).toFixed(1)}%`);

  // Calculate deltas
  const delta1_P = balanced.preservation - subtle.preservation;
  const delta2_P = intense.preservation - balanced.preservation;
  const delta1_A = balanced.aesthetic - subtle.aesthetic;
  const delta2_A = intense.aesthetic - balanced.aesthetic;

  console.log(`\n   Preservation deltas: Δ1=${(delta1_P*100).toFixed(1)}pp, Δ2=${(delta2_P*100).toFixed(1)}pp`);
  console.log(`   Aesthetic deltas: Δ1=${(delta1_A*100).toFixed(1)}pp, Δ2=${(delta2_A*100).toFixed(1)}pp`);

  // Stevens' Law should produce decreasing deltas (non-linear)
  if (Math.abs(delta2_P) < Math.abs(delta1_P)) {
    console.log(`   ✓ NON-LINEAR progression detected (Preservation)`)
  } else {
    console.log(`   ⚠️  Linear progression (expected non-linear)`)
  }
}

console.log("\n\n" + "=".repeat(70));
console.log("🎉 TESTS COMPLETED\n");
