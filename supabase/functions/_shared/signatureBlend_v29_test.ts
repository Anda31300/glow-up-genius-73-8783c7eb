import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { buildQuantumDirective, type TechnicianType } from "./signatureBlend.ts";

// V29 QUANTUM LOCK FOCUS — Guards against regression of the refinement focus behavior.
// Before V29: buildQuantumDirective always appended "All 4 variants target every weakness..."
// which silently cancelled the user-chosen top-3 targeting.
// V29: when refinementTargets is provided, the phrase is replaced with a surgical focus directive.

const sampleWeaknesses = [
  { area: 'OSTEOLOGICAL', score: 4.2, severity: 'REPAIR' as const },
  { area: 'SKIN_TEXTURE',  score: 5.8, severity: 'PRIORITIZE' as const },
  { area: 'COLOR_HARMONY', score: 5.5, severity: 'PRIORITIZE' as const },
  { area: 'COMPOSITION',   score: 7.0, severity: 'REFINE' as const },  // NOT a target — should be filtered out
  { area: 'EXPOSURE',      score: 6.9, severity: 'REFINE' as const },  // NOT a target — should be filtered out
];

Deno.test("V29: buildQuantumDirective suppresses 'All 4 variants' phrase when refinement targets provided", () => {
  const techTypes: TechnicianType[] = ['sculptor', 'colorist', 'optician', 'restorer'];
  const targets = ['OSTEOLOGICAL', 'SKIN_TEXTURE', 'COLOR_HARMONY'];
  for (const t of techTypes) {
    const directive = buildQuantumDirective(sampleWeaknesses, t, targets);
    assert(!directive.includes('All 4 variants target every weakness'),
      `Technician ${t}: refinement directive must NOT contain the anti-focus phrase`);
  }
});

Deno.test("V29: buildQuantumDirective in refinement mode contains the FOCUS directive + safety locks preservation", () => {
  const directive = buildQuantumDirective(sampleWeaknesses, 'restorer', ['OSTEOLOGICAL', 'SKIN_TEXTURE', 'COLOR_HARMONY']);
  assertStringIncludes(directive, 'FOCUS:');
  assertStringIncludes(directive, 'surgical refinement pass');
  assertStringIncludes(directive, 'BIOMETRIC');
  assertStringIncludes(directive, 'SCENE');
  assertStringIncludes(directive, 'ABSOLUTE');
});

Deno.test("V29: buildQuantumDirective in refinement mode FILTERS OUT weaknesses not in targets", () => {
  const directive = buildQuantumDirective(sampleWeaknesses, 'optician', ['OSTEOLOGICAL', 'SKIN_TEXTURE', 'COLOR_HARMONY']);
  // COMPOSITION and EXPOSURE are NOT in targets → must be absent from directive
  assert(!directive.toLowerCase().includes('composition'), 'Non-targeted COMPOSITION must not appear');
  assert(!directive.toLowerCase().includes('exposure'), 'Non-targeted EXPOSURE must not appear');
});

Deno.test("V29: buildQuantumDirective WITHOUT refinementTargets uses variable-intensity directive (initial generation)", () => {
  // When not in refinement mode, the directive uses variable intensity language (Plan A — surgical intelligence restoration)
  const directive = buildQuantumDirective(sampleWeaknesses, 'sculptor');
  assertStringIncludes(directive, 'Apply with variable intensity');
  assertStringIncludes(directive, 'Preserve areas already scoring well');
  assert(!directive.includes('All 4 variants target every weakness'));
});

Deno.test("V29: buildQuantumDirective header reflects REFINEMENT FOCUS mode", () => {
  const directive = buildQuantumDirective(sampleWeaknesses, 'colorist', ['COLOR_HARMONY', 'SKIN_TONE', 'MOOD_ALIGNMENT']);
  assertStringIncludes(directive, 'REFINEMENT FOCUS');
  assertStringIncludes(directive, 'TOP-3 TARGETS');
});

Deno.test("V29: buildQuantumDirective synthesizes directive when weaknesses=[] but refinementTargets set", () => {
  // User refines a score that is above the extractor threshold — directive must still emit the focus
  const directive = buildQuantumDirective([], 'restorer', ['OSTEOLOGICAL', 'SKIN_TEXTURE', 'COLOR_HARMONY']);
  assertStringIncludes(directive, 'REFINEMENT FOCUS');
  assertStringIncludes(directive, 'FOCUS:');
  assert(!directive.includes('All 4 variants target every weakness'), 'Synth must not leak anti-focus phrase');
});

Deno.test("V29 classifyTargetOutcome constants align with thresholds", async () => {
  const { classifyTargetOutcome } = await import("./types/gemini.ts");
  assertEquals(classifyTargetOutcome(1.5), 'ACHIEVED');
  assertEquals(classifyTargetOutcome(0.5), 'IMPROVED');
  assertEquals(classifyTargetOutcome(0.1), 'STABLE');
  assertEquals(classifyTargetOutcome(-0.1), 'STABLE');
  assertEquals(classifyTargetOutcome(-0.5), 'REGRESSED');
  assertEquals(classifyTargetOutcome(1.01), 'ACHIEVED'); // boundary: strict > 1.0 → ACHIEVED (1.01 > 1.0 = true)
  assertEquals(classifyTargetOutcome(1.0), 'IMPROVED');  // boundary: exactly 1.0 is NOT > 1.0 → falls through to > 0.3 → IMPROVED
  assertEquals(classifyTargetOutcome(1.1), 'ACHIEVED');
});
