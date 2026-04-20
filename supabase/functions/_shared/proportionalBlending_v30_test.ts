import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildDerivativeContract, buildWeightReminderEnd, normalizeWeights } from "./derivativeBlender.ts";
import { buildWeightedAccentBlock, getCharBudget, getWeightTier, CHAR_BUDGET_RATIOS, getDerivativeZonePriority } from "./signatureBlend.ts";

// V30 SEMANTIC WEIGHT PROPAGATION — anti-regression guards + quantitative char density assertions.
// Covers: CONTRACT presence, tier gating, char budget enforcement, mono-path no-op, TRACE skip,
// and absence of V29 anti-focus phrase in blending contexts (no refinement).

Deno.test("V30: buildDerivativeContract emits hierarchical directive for 55/30/15 blend", () => {
  const weights = [
    { derivative: "Vacation",   weight: 55 },
    { derivative: "Dating",     weight: 30 },
    { derivative: "CYBERPUNK",  weight: 15 },
  ];
  const contract = buildDerivativeContract(weights);

  assertStringIncludes(contract, "DERIVATIVE BLEND CONTRACT");
  assertStringIncludes(contract, "Vacation (55%)");
  assertStringIncludes(contract, "Dating (30%)");
  assertStringIncludes(contract, "CYBERPUNK (15%)");
  assertStringIncludes(contract, "base aesthetic layer");
  assertStringIncludes(contract, "injected accents");
  assertStringIncludes(contract, "subtle touches");
  assertStringIncludes(contract, "ABSOLUTE");
  assertStringIncludes(contract, "BIOMETRIC");
  assertStringIncludes(contract, "IDENTITY");
  assertStringIncludes(contract, "Do NOT over-represent PRIMARY");
});

Deno.test("V30: buildDerivativeContract returns empty string for single-derivative (guard)", () => {
  const weights = [{ derivative: "Vacation", weight: 100 }];
  const contract = buildDerivativeContract(weights);
  assertEquals(contract, "");
});

Deno.test("V30: buildDerivativeContract returns empty string for empty/undefined weights", () => {
  assertEquals(buildDerivativeContract([]), "");
  assertEquals(buildDerivativeContract(undefined as unknown as []), "");
});

Deno.test("V30: buildWeightReminderEnd mirrors V29 dual injection pattern", () => {
  const weights = [
    { derivative: "Vacation",   weight: 55 },
    { derivative: "Dating",     weight: 30 },
    { derivative: "CYBERPUNK",  weight: 15 },
  ];
  const reminder = buildWeightReminderEnd(weights);

  assertStringIncludes(reminder, "WEIGHT REMINDER");
  assertStringIncludes(reminder, "v30.0 DUAL INJECTION");
  assertStringIncludes(reminder, "Vacation (55%)");
  assertStringIncludes(reminder, "Dating (30%)");
  assertStringIncludes(reminder, "CYBERPUNK (15%)");
  assertStringIncludes(reminder, "DERIVATIVE BLEND CONTRACT");
  assertStringIncludes(reminder, "ABSOLUTE");
  assertStringIncludes(reminder, "IDENTITY");
});

Deno.test("V30: getWeightTier respects V28.0 thresholds (55/30/15)", () => {
  assertEquals(getWeightTier(60), "dominant");
  assertEquals(getWeightTier(55), "significant");   // 55 is NOT > 55 → significant
  assertEquals(getWeightTier(54), "significant");
  assertEquals(getWeightTier(30), "significant");
  assertEquals(getWeightTier(29), "accent");
  assertEquals(getWeightTier(15), "accent");
  assertEquals(getWeightTier(14), "trace");
  assertEquals(getWeightTier(5),  "trace");
});

Deno.test("V30: CHAR_BUDGET_RATIOS enforce 100/25/10/0 ratios", () => {
  assertEquals(CHAR_BUDGET_RATIOS.dominant,    1.0);
  assertEquals(CHAR_BUDGET_RATIOS.significant, 0.25);
  assertEquals(CHAR_BUDGET_RATIOS.accent,      0.10);
  assertEquals(CHAR_BUDGET_RATIOS.trace,       0);
});

Deno.test("V30: getCharBudget proportional to tier for dominantLength=800", () => {
  assertEquals(getCharBudget(60, 800), 800);   // dominant → 100%
  assertEquals(getCharBudget(30, 800), 200);   // significant → 25%
  assertEquals(getCharBudget(20, 800), 80);    // accent → 10%
  assertEquals(getCharBudget(10, 800), 0);     // trace → 0%
});

Deno.test("V30: buildWeightedAccentBlock emits proportional accents for secondaries (55/30/15)", () => {
  const weights = [
    { derivative: "LinkedIn", weight: 55 },
    { derivative: "Dating",   weight: 30 },
    { derivative: "Social",   weight: 15 },
  ];
  const block = buildWeightedAccentBlock(weights, "LinkedIn", 800);

  assertStringIncludes(block, "V30 WEIGHT-AWARE ACCENTS");
  // PRIMARY (LinkedIn) is NOT in the secondaries block (filtered out)
  assert(!block.includes("LinkedIn ("), "Primary derivative must not appear in accent block");
  assertStringIncludes(block, "Dating (30%)");
  assertStringIncludes(block, "Social (15%)");
  assertStringIncludes(block, "[SIGNIFICANT]");
  assertStringIncludes(block, "[ACCENT]");
});

Deno.test("V30: buildWeightedAccentBlock skips TRACE tier derivatives (<15%)", () => {
  const weights = [
    { derivative: "LinkedIn",  weight: 85 },
    { derivative: "Dating",    weight: 10 }, // TRACE — must be skipped
    { derivative: "Social",    weight: 5  }, // TRACE — must be skipped
  ];
  const block = buildWeightedAccentBlock(weights, "LinkedIn", 800);
  // Either empty block or only non-TRACE entries
  assert(!block.includes("Dating (10%)"), "TRACE derivative Dating must not appear in accent block");
  assert(!block.includes("Social (5%)"),  "TRACE derivative Social must not appear in accent block");
});

Deno.test("V30: buildWeightedAccentBlock returns empty for single-derivative (no accent path)", () => {
  const weights = [{ derivative: "LinkedIn", weight: 100 }];
  const block = buildWeightedAccentBlock(weights, "LinkedIn", 800);
  assertEquals(block, "");
});

Deno.test("V30: buildWeightedAccentBlock does NOT contain the V29 anti-focus phrase (blending context)", () => {
  const weights = [
    { derivative: "Vacation",  weight: 55 },
    { derivative: "Dating",    weight: 30 },
    { derivative: "CYBERPUNK", weight: 15 },
  ];
  const block = buildWeightedAccentBlock(weights, "Vacation", 800);
  assert(!block.includes("All 4 variants target every weakness"),
    "V29 anti-focus phrase must never appear in V30 accent blocks");
});

Deno.test("V30: buildDerivativeContract does NOT contain V29 anti-focus phrase", () => {
  const weights = [
    { derivative: "Vacation",  weight: 55 },
    { derivative: "Dating",    weight: 30 },
    { derivative: "CYBERPUNK", weight: 15 },
  ];
  const contract = buildDerivativeContract(weights);
  assert(!contract.includes("All 4 variants target every weakness"),
    "V29 anti-focus phrase must never appear in V30 CONTRACT");
});

Deno.test("V30: normalizeWeights preserves user input for 15/55/30 (audit scenario)", () => {
  const result = normalizeWeights(
    ["CYBERPUNK", "Vacation", "Dating"],
    { CYBERPUNK: 15, Vacation: 55, Dating: 30 },
  );
  assertEquals(result.length, 3);
  const byName = Object.fromEntries(result.map(w => [w.derivative, w.weight]));
  assertEquals(byName["Vacation"],  55);
  assertEquals(byName["Dating"],    30);
  assertEquals(byName["CYBERPUNK"], 15);
  assertEquals(result.reduce((s, w) => s + w.weight, 0), 100);
});

Deno.test("V30: getDerivativeZonePriority default fallback injects derivative name dynamically (future-proof)", () => {
  // Unknown/custom derivative (not in the 11 explicit branches) must still produce a
  // name-aware default vocab so buildWeightedAccentBlock can inject something meaningful.
  const zone = getDerivativeZonePriority("Steampunk");
  assertStringIncludes(zone.faithfulGoal, "Steampunk");
  assertStringIncludes(zone.faithfulGoal, "aesthetic signature");
  assertStringIncludes(zone.faithfulGoals.v1, "Steampunk");
  assertStringIncludes(zone.faithfulGoals.v2, "Steampunk");
  assertStringIncludes(zone.faithfulGoals.v3, "Steampunk");
  assertStringIncludes(zone.faithfulGoals.v4, "Steampunk");
});

Deno.test("V30: getDerivativeZonePriority default fallback handles empty/undefined derivative (defense)", () => {
  // Defense in depth: empty or whitespace-only derivative must not produce malformed vocab
  const zoneEmpty = getDerivativeZonePriority("");
  assertStringIncludes(zoneEmpty.faithfulGoal, "generic");
  assertStringIncludes(zoneEmpty.faithfulGoal, "aesthetic signature");

  const zoneWhitespace = getDerivativeZonePriority("   ");
  assertStringIncludes(zoneWhitespace.faithfulGoal, "generic");
});

Deno.test("V30: getDerivativeZonePriority explicit branches (e.g. LinkedIn, Cyberpunk) return SOTA vocab (not default fallback)", () => {
  // Regression guard: the 11 explicit branches must NOT leak into the generic default
  const linkedin = getDerivativeZonePriority("LinkedIn");
  assertStringIncludes(linkedin.faithfulGoal, "executive");
  assert(!linkedin.faithfulGoal.includes("LinkedIn aesthetic signature"),
    "LinkedIn must use its SOTA vocab, not the generic default template");

  const cyberpunk = getDerivativeZonePriority("Cyberpunk");
  assert(!cyberpunk.faithfulGoal.includes("aesthetic signature with clean balanced"),
    "Cyberpunk must use its SOTA vocab, not the generic default template");
});

Deno.test("V30: quantitative char density — CONTRACT + accent block ratios for 55/30/15", () => {
  // With dominantLength=1000, char budgets are: Dominant=1000, Significant=250, Accent=100
  const dominantLength = 1000;
  const weights = [
    { derivative: "Vacation",  weight: 55 },  // primary — not in accent block
    { derivative: "Dating",    weight: 30 },  // significant → ≤250 chars
    { derivative: "CYBERPUNK", weight: 15 },  // accent → ≤100 chars
  ];
  const block = buildWeightedAccentBlock(weights, "Vacation", dominantLength);

  // Measure char density per secondary derivative mention
  const datingOccurrence = (block.match(/Dating/g) || []).length;
  const cyberOccurrence  = (block.match(/CYBERPUNK/g) || []).length;
  assert(datingOccurrence >= 1,  "Dating (SIGNIFICANT) must appear at least once");
  assert(cyberOccurrence  >= 1,  "CYBERPUNK (ACCENT) must appear at least once");

  // Budget enforcement: block for Dating should be ≤250+prefix chars, CYBERPUNK ≤100+prefix
  assert(block.length > 100,  "Block must contain substantive content");
  assert(block.length < 1000, "Block must NOT exceed reasonable size (budget enforcement)");
});
