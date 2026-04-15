import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { generateProportionalPrompt, normalizeWeights, type DerivativeWeight } from "./derivativeBlender.ts";

// ========================================
// generateProportionalPrompt
// ========================================

Deno.test("generateProportionalPrompt - 60/40 mix includes both derivatives and percentages", () => {
  const weights: DerivativeWeight[] = [
    { derivative: 'Dating', weight: 60 },
    { derivative: 'Vacation', weight: 40 },
  ];
  const result = generateProportionalPrompt(weights);

  // Must contain both derivative names
  assertEquals(result.includes('Dating'), true, 'Missing Dating in prompt');
  assertEquals(result.includes('Vacation'), true, 'Missing Vacation in prompt');

  // Must contain both percentages
  assertEquals(result.includes('60%'), true, 'Missing 60% in prompt');
  assertEquals(result.includes('40%'), true, 'Missing 40% in prompt');

  // Must contain all 5 dimension headers
  assertEquals(result.includes('ATMOSPHERE BLEND'), true, 'Missing ATMOSPHERE BLEND');
  assertEquals(result.includes('COLORS BLEND'), true, 'Missing COLORS BLEND');
  assertEquals(result.includes('OUTFIT BLEND'), true, 'Missing OUTFIT BLEND');
  assertEquals(result.includes('LIGHTING BLEND'), true, 'Missing LIGHTING BLEND');
  assertEquals(result.includes('FRAMING BLEND'), true, 'Missing FRAMING BLEND');
});

Deno.test("generateProportionalPrompt - single derivative returns empty (no blending needed)", () => {
  const weights: DerivativeWeight[] = [
    { derivative: 'LinkedIn', weight: 100 },
  ];
  const result = generateProportionalPrompt(weights);
  assertEquals(result, '', 'Single derivative should return empty string');
});

Deno.test("generateProportionalPrompt - triple mix includes all 3 derivatives proportionally", () => {
  const weights: DerivativeWeight[] = [
    { derivative: 'Dating', weight: 50 },
    { derivative: 'Vacation', weight: 30 },
    { derivative: 'LinkedIn', weight: 20 },
  ];
  const result = generateProportionalPrompt(weights);

  // All 3 derivatives present
  assertEquals(result.includes('Dating'), true, 'Missing Dating');
  assertEquals(result.includes('Vacation'), true, 'Missing Vacation');
  assertEquals(result.includes('LinkedIn'), true, 'Missing LinkedIn');

  // All 3 percentages present
  assertEquals(result.includes('50%'), true, 'Missing 50%');
  assertEquals(result.includes('30%'), true, 'Missing 30%');
  assertEquals(result.includes('20%'), true, 'Missing 20%');

  // Dominant derivative listed first in each dimension
  const lines = result.split('\n');
  for (const line of lines) {
    // First percentage in line should be 50% (highest weight)
    const firstPercent = line.match(/(\d+)%/);
    if (firstPercent) {
      assertEquals(firstPercent[1], '50', `Dominant derivative (50%) should appear first in: ${line}`);
    }
  }
});

Deno.test("generateProportionalPrompt - uses vocabulary not raw derivative names for descriptions", () => {
  const weights: DerivativeWeight[] = [
    { derivative: 'Dating', weight: 70 },
    { derivative: 'Cyberpunk', weight: 30 },
  ];
  const result = generateProportionalPrompt(weights);

  // Should contain actual vocabulary, not just "Dating atmosphere aesthetic"
  assertEquals(result.includes('romantic'), true, 'Dating atmosphere should use "romantic" vocabulary');
  assertEquals(result.includes('neon'), true, 'Cyberpunk should use "neon" vocabulary');
});

Deno.test("generateProportionalPrompt - FR derivative names resolve to EN vocabulary", () => {
  const weights: DerivativeWeight[] = [
    { derivative: 'Vacances', weight: 60 },
    { derivative: 'Mariage', weight: 40 },
  ];
  const result = generateProportionalPrompt(weights);

  // FR names should resolve to EN vocabulary
  assertEquals(result.includes('sun-drenched') || result.includes('paradise'), true, 'Vacances should resolve to vacation vocabulary');
  assertEquals(result.includes('ceremonial') || result.includes('wedding') || result.includes('dreamy'), true, 'Mariage should resolve to wedding vocabulary');
});

// ========================================
// normalizeWeights
// ========================================

Deno.test("normalizeWeights - equal distribution when no raw weights", () => {
  const result = normalizeWeights(['Dating', 'Vacation']);
  assertEquals(result.length, 2);
  assertEquals(result[0].weight + result[1].weight, 100);
});

Deno.test("normalizeWeights - respects minimum 10% per derivative", () => {
  const result = normalizeWeights(['Dating', 'Vacation', 'LinkedIn'], { Dating: 95, Vacation: 3, LinkedIn: 2 });
  for (const w of result) {
    assertEquals(w.weight >= 10, true, `${w.derivative} weight ${w.weight} is below minimum 10%`);
  }
});
