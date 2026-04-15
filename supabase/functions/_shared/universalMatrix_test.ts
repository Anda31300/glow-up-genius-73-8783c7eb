import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { getModeIntensityConfig, getPhysicsBoosters, getModelStrength } from "./universalMatrix.ts";

// ========================================
// getModeIntensityConfig
// ========================================

Deno.test("getModeIntensityConfig - faithful/subtle → 0.38, no geometry, no staging", () => {
  const c = getModeIntensityConfig('faithful', 'subtle');
  assertEquals(c.strength, 0.38);
  assertEquals(c.allowGeometryCorrection, false);
  assertEquals(c.allowStaging, false);
  assertEquals(c.stagingLimit, 0);
  assertEquals(c.allowBackgroundReplace, false);
});

Deno.test("getModeIntensityConfig - faithful/balanced → 0.48", () => {
  const c = getModeIntensityConfig('faithful', 'balanced');
  assertEquals(c.strength, 0.48);
  assertEquals(c.allowGeometryCorrection, false);
});

Deno.test("getModeIntensityConfig - faithful/intense → 0.58", () => {
  const c = getModeIntensityConfig('faithful', 'intense');
  assertEquals(c.strength, 0.58);
  assertEquals(c.allowGeometryCorrection, false);
});

Deno.test("getModeIntensityConfig - creative/subtle → 0.40, staging=1", () => {
  const c = getModeIntensityConfig('creative', 'subtle');
  assertEquals(c.strength, 0.40);
  assertEquals(c.allowStaging, true);
  assertEquals(c.stagingLimit, 1);
});

Deno.test("getModeIntensityConfig - creative/balanced → 0.60, staging=2", () => {
  const c = getModeIntensityConfig('creative', 'balanced');
  assertEquals(c.strength, 0.60);
  assertEquals(c.stagingLimit, 2);
});

Deno.test("getModeIntensityConfig - creative/intense → 0.72, geometry allowed, staging=5", () => {
  const c = getModeIntensityConfig('creative', 'intense');
  assertEquals(c.strength, 0.72);
  assertEquals(c.allowGeometryCorrection, true);
  assertEquals(c.stagingLimit, 5);
});

Deno.test("getModeIntensityConfig - faithful with background focus enables replacement", () => {
  const c = getModeIntensityConfig('faithful', 'intense', 'Background');
  assertEquals(c.allowBackgroundReplace, true);
});

Deno.test("getModeIntensityConfig - faithful with French 'Arrière-plan' enables replacement", () => {
  const c = getModeIntensityConfig('faithful', 'intense', 'Arrière-plan');
  assertEquals(c.allowBackgroundReplace, true);
});

Deno.test("getModeIntensityConfig - faithful without background focus keeps replacement off", () => {
  const c = getModeIntensityConfig('faithful', 'intense', 'Face');
  assertEquals(c.allowBackgroundReplace, false);
});

Deno.test("getModeIntensityConfig - faithful philosophy includes BIOMETRIC text", () => {
  const c = getModeIntensityConfig('faithful', 'subtle');
  assertStringIncludes(c.philosophyInjection, "OSTEOLOGICAL");
});

// ========================================
// getPhysicsBoosters
// ========================================

Deno.test("getPhysicsBoosters - EXTREME_CLOSEUP → Macro Lens Physics", () => {
  const b = getPhysicsBoosters('EXTREME_CLOSEUP');
  assertStringIncludes(b.opticsOrder, "Macro Lens");
  assertEquals(b.vocabularyPositive.length > 0, true);
  assertEquals(b.vocabularyForbidden.some(v => v.includes("Smooth skin")), true);
});

Deno.test("getPhysicsBoosters - CLOSEUP → same as extreme closeup", () => {
  const b = getPhysicsBoosters('CLOSEUP');
  assertStringIncludes(b.opticsOrder, "Macro Lens");
});

Deno.test("getPhysicsBoosters - MEDIUM_SHOT → Balanced Focus", () => {
  const b = getPhysicsBoosters('MEDIUM_SHOT');
  assertStringIncludes(b.opticsOrder, "Balanced Focus");
});

Deno.test("getPhysicsBoosters - FULL_BODY → Sharp Focus & High Optical Resolution", () => {
  const b = getPhysicsBoosters('FULL_BODY');
  assertStringIncludes(b.opticsOrder, "Sharp Focus");
  assertEquals(b.vocabularyForbidden.some(v => v.includes("Pores")), true);
});

Deno.test("getPhysicsBoosters - LONG_SHOT → same as FULL_BODY", () => {
  const b = getPhysicsBoosters('LONG_SHOT');
  assertStringIncludes(b.opticsOrder, "Sharp Focus");
});

Deno.test("getPhysicsBoosters - undefined → fallback Balanced Optical", () => {
  const b = getPhysicsBoosters(undefined);
  assertStringIncludes(b.opticsOrder, "Balanced");
});

// ========================================
// getModelStrength
// ========================================

Deno.test("getModelStrength - banana/faithful/subtle → 0.38", () => {
  assertEquals(getModelStrength('banana', 'faithful', 'subtle'), 0.38);
});

Deno.test("getModelStrength - banana/creative/intense → 0.68 (v23.1 biometric reduction)", () => {
  assertEquals(getModelStrength('banana', 'creative', 'intense'), 0.68);
});

Deno.test("getModelStrength - banana/creative/balanced → 0.62 (v23.1 biometric reduction)", () => {
  assertEquals(getModelStrength('banana', 'creative', 'balanced'), 0.62);
});

Deno.test("getModelStrength - banana-pro/faithful/subtle → 0.30", () => {
  assertEquals(getModelStrength('banana-pro', 'faithful', 'subtle'), 0.30);
});

Deno.test("getModelStrength - banana-pro/faithful/intense → 0.50", () => {
  assertEquals(getModelStrength('banana-pro', 'faithful', 'intense'), 0.50);
});

Deno.test("getModelStrength - banana-pro/creative/intense → 0.63 (v23.1 recalibration)", () => {
  assertEquals(getModelStrength('banana-pro', 'creative', 'intense'), 0.63);
});
