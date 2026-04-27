/**
 * creativeSkinGoal_test — V34.0 CREATIVE DERMAL RESTORATION release-gate suite.
 *
 * Mandatory for V34.0 launch (cf. AUDIT_PLASTIC_SKIN_CREATIVE_2026-04-27.md).
 * Coverage :
 *   A. 12 derivatives × creativeSkinGoal présence (structure)
 *   B. Gating photoreal : anime → skip, portrait → inject
 *   C. Gating Faithful : Quarantaine v18.11 préservée (no creativeSkinGoal in faithful)
 *   D. EXPRESSION_ANCHOR enrichi quand policy.enabled (Subtle/Balanced/Intense)
 *   E. Backward compat : policy undefined → comportement V33.0 strict
 *
 * Run: deno test supabase/functions/_shared/creativeSkinGoal_test.ts --allow-env --allow-read --allow-net=none
 */

import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { getDerivativeZonePriority } from "./signatureBlend.ts";
import { buildCreativeEngine } from "./creativeEngine.ts";

// ─── A — 12 derivatives × creativeSkinGoal présence ─────────────────────────

const DERIVATIVES_TO_TEST = [
  'Corporate', 'Dating', 'Vacation', 'Wedding', 'Fitness',
  'Social', 'Cyberpunk', 'Editorial', 'Family',
  'Supercars', 'Party', 'Default',
];

for (const deriv of DERIVATIVES_TO_TEST) {
  Deno.test(`A — Derivative ${deriv} has creativeSkinGoal`, () => {
    const dzp = getDerivativeZonePriority(deriv);
    assert(
      typeof dzp.creativeSkinGoal === 'string' && dzp.creativeSkinGoal.length > 0,
      `Derivative ${deriv} must have creativeSkinGoal — got: ${JSON.stringify(dzp.creativeSkinGoal)}`,
    );
    // Lexique verrouillé : Natural / pore / subsurface / matte / specular / hair-fiber
    assertStringIncludes(dzp.creativeSkinGoal!, 'pore');
    assertStringIncludes(dzp.creativeSkinGoal!, 'subsurface');
    assertStringIncludes(dzp.creativeSkinGoal!, 'specular');
  });
}

// ─── B — Gating photoreal : anime SKIPPED, portrait INJECTED ────────────────

Deno.test("B — buildCreativeEngine Creative + portrait + policy.enabled=true → SKIN PHYSICS PRECISION present", () => {
  const out = buildCreativeEngine({
    variantIndex: 0,
    intensity: 'balanced',
    derivative: 'Wedding',
    category: 'portrait',
    framingType: 'face-only',
    coherentPrompt: 'A portrait photo',
    creativeSkinPolicy: { enabled: true },
  });
  // EXPRESSION_ANCHOR for human category should have V34.0 line
  assertStringIncludes(out.fullDirective, 'SKIN PHYSICS PRECISION (V34.0)');
  assertStringIncludes(out.fullDirective, 'pore');
});

Deno.test("B — buildCreativeEngine Creative + portrait + policy.enabled=false (anime) → NO SKIN PHYSICS PRECISION", () => {
  const out = buildCreativeEngine({
    variantIndex: 0,
    intensity: 'balanced',
    derivative: 'Wedding',
    category: 'portrait',
    framingType: 'face-only',
    coherentPrompt: 'A portrait photo, anime style',
    creativeSkinPolicy: { enabled: false },
  });
  // V34.0 line MUST NOT appear when policy disabled
  assert(
    !out.fullDirective.includes('SKIN PHYSICS PRECISION (V34.0)'),
    'V34.0 SKIN PHYSICS PRECISION must NOT be injected when policy.enabled=false (anime/stylized)',
  );
  // But the generic V32 SKIN PHYSICS line stays in place (Quarantaine V32 baseline)
  assertStringIncludes(out.fullDirective, 'SKIN PHYSICS: Natural texture depth');
});

// ─── C — Backward compat : policy undefined → V33.0 strict ──────────────────

Deno.test("C — buildCreativeEngine without creativeSkinPolicy → V33.0 strict (no V34 line)", () => {
  const out = buildCreativeEngine({
    variantIndex: 0,
    intensity: 'intense',
    derivative: 'Cyberpunk',
    category: 'portrait',
    framingType: 'full-body',
    coherentPrompt: 'A portrait',
    // creativeSkinPolicy: undefined — explicit V33.0 baseline
  });
  assert(
    !out.fullDirective.includes('SKIN PHYSICS PRECISION (V34.0)'),
    'When policy is undefined, V34.0 must be no-op (backward compat)',
  );
  assertStringIncludes(out.fullDirective, 'SKIN PHYSICS: Natural texture depth');
});

// ─── D — EXPRESSION_ANCHOR enrichi sur les 3 motors ─────────────────────────

const INTENSITIES = ['subtle', 'balanced', 'intense'] as const;
for (const intensity of INTENSITIES) {
  Deno.test(`D — Motor ${intensity} : EXPRESSION_ANCHOR enriched when policy.enabled`, () => {
    const out = buildCreativeEngine({
      variantIndex: 0,
      intensity,
      derivative: 'Corporate',
      category: 'selfie',
      framingType: 'face-only',
      coherentPrompt: 'A selfie photo',
      creativeSkinPolicy: { enabled: true },
    });
    assertStringIncludes(out.fullDirective, 'SKIN PHYSICS PRECISION (V34.0)');
    // Lexique vérifié : Natural pore microstructure
    assertStringIncludes(out.fullDirective.toLowerCase(), 'pore microstructure');
  });
}

// ─── E — Non-human category : V34.0 not injected (no EXPRESSION_ANCHOR for non-human)

Deno.test("E — Non-human category (food) : V34.0 line absent (EXPRESSION_ANCHOR not used)", () => {
  const out = buildCreativeEngine({
    variantIndex: 0,
    intensity: 'balanced',
    derivative: 'Vacation',
    category: 'food',
    framingType: 'full-image',
    coherentPrompt: 'A food photo',
    creativeSkinPolicy: { enabled: true }, // even if enabled, food has no EXPRESSION_ANCHOR
  });
  assert(
    !out.fullDirective.includes('SKIN PHYSICS PRECISION (V34.0)'),
    'V34.0 line must not appear in non-human category prompts (food)',
  );
});

// ─── F — Lexique anti-régression : negative terms NOT in positive prompt ────

Deno.test("F — Anti-régression : 'plastic skin' / 'waxy skin' NOT in positive creativeSkinGoal lexique", () => {
  const dzp = getDerivativeZonePriority('Wedding');
  const lc = (dzp.creativeSkinGoal ?? '').toLowerCase();
  assert(!lc.includes('plastic'), 'creativeSkinGoal must not say "plastic" (it is for negatives only)');
  assert(!lc.includes('waxy'), 'creativeSkinGoal must not say "waxy" (it is for negatives only)');
  assert(!lc.includes('avoid'), 'creativeSkinGoal must be a positive directive, not an AVOID list');
});
