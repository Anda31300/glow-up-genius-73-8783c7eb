/**
 * Tests — Persona pipeline gating + extraction (V32.10 Plan A v3 Minimal)
 *
 * Coverage (audit T1.4) :
 *   1. parsePersonaFromAnalysis: valid persona profile → markers populated
 *   2. parsePersonaFromAnalysis: invalid enum values → null fields (anti-hallucination guard)
 *   3. parsePersonaFromAnalysis: malicious / out-of-bounds inputs → safely rejected
 *   4. mergeMarkersJsonb: distinctive_marks deduplicated by (type+region+precision)
 *   5. extractPersona gating: shouldExtractPersonaMarkers respects sourceMode + lock_enabled
 *
 * Run :
 *   deno test supabase/functions/_shared/persona_pipeline_gating_test.ts --allow-env --allow-read --allow-net=none
 */

import {
  assert,
  assertEquals,
  assertFalse,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";

import {
  parsePersonaFromAnalysis,
  mergeMarkersJsonb,
  type MarkersJsonb,
} from "./personaExtractor.ts";

import {
  shouldExtractPersonaMarkers,
} from "./sourceModeGating.ts";

// ─── Test 1: parsePersonaFromAnalysis valid persona → markers populated ─────

Deno.test("Persona T1: parsePersonaFromAnalysis valid persona profile → markers populated", () => {
  const raw = {
    persona_profile: {
      phenotypic: {
        face_shape: 'oval',
        eyes: { shape: 'almond', color_hex: '#3a5b2c' },
        nose: { shape: 'roman', width: 'medium', tip: 'rounded' },
        lips: { fullness: 'medium', shape: 'bow' },
        cheekbones: 'high',
        chin: { shape: 'pointed' },
        jawline: 'defined',
        skin: { fitzpatrick: 'III', ita: 45, undertone: 'warm' },
      },
      distinctive_marks: [
        { type: 'mole', position: { region: 'left_cheek', precision: 'center' }, size: 'small' },
      ],
    },
  };

  const result = parsePersonaFromAnalysis(raw);
  assert(result !== null);
  assert(result!.phenotypic !== null);
  assertEquals(result!.phenotypic?.face_shape, 'oval');
  assertEquals(result!.phenotypic?.skin?.fitzpatrick, 'III');
  assertEquals(result!.distinctive_marks?.length, 1);
  assertEquals(result!.distinctive_marks?.[0].type, 'mole');
});

Deno.test("Persona T1b: parsePersonaFromAnalysis returns null when persona_profile absent", () => {
  assertEquals(parsePersonaFromAnalysis(null), null);
  assertEquals(parsePersonaFromAnalysis({}), null);
  assertEquals(parsePersonaFromAnalysis({ persona_profile: null }), null);
  assertEquals(parsePersonaFromAnalysis({ other_field: 'value' }), null);
});

Deno.test("Persona T1c: parsePersonaFromAnalysis returns null when persona_profile is not an object", () => {
  assertEquals(parsePersonaFromAnalysis({ persona_profile: 'string' }), null);
  assertEquals(parsePersonaFromAnalysis({ persona_profile: 42 }), null);
  assertEquals(parsePersonaFromAnalysis('not an object'), null);
});

// ─── Test 2: invalid enums → null fields (anti-hallucination) ───────────────

Deno.test("Persona T2: invalid enum values → null fields (Gemini hallucination guard)", () => {
  const raw = {
    persona_profile: {
      phenotypic: {
        face_shape: 'BOGUS_SHAPE',          // invalid enum
        eyes: { shape: 'crystal', color_hex: 'not-hex' },  // invalid enum + invalid hex
        nose: { shape: 'bogus_nose', width: 'extra_wide', tip: 'square' },  // 3 invalid
        skin: { fitzpatrick: 'VII', ita: 'abc', undertone: 'rainbow' },  // out of enum + non-numeric ita
      },
    },
  };

  const result = parsePersonaFromAnalysis(raw);
  assert(result !== null);
  // phenotypic itself is parsed but every invalid enum becomes null
  const phen = result!.phenotypic;
  assertEquals(phen?.face_shape, null);
  assertEquals(phen?.eyes?.shape, null);
  assertEquals(phen?.eyes?.color_hex, null);
  assertEquals(phen?.nose?.shape, null);
  assertEquals(phen?.skin?.fitzpatrick, null);
  assertEquals(phen?.skin?.ita, null);  // non-numeric → rejected by pickBoundedNumber
  assertEquals(phen?.skin?.undertone, null);
});

// ─── Test 3: malicious / out-of-bounds inputs safely rejected ────────────────

Deno.test("Persona T3: out-of-bounds numeric values rejected (somatotype 1-7, ita 0-100)", () => {
  const raw = {
    persona_profile: {
      phenotypic: {
        skin: { fitzpatrick: 'III', ita: 150, undertone: 'warm' },  // ita > 100
      },
      body_morphology: {
        somatotype: { ectomorph: 99, mesomorph: -5, endomorph: 4 },  // out of 1-7
        shoulder_hip_ratio: 'balanced',
        build: 'athletic',
      },
    },
  };

  const result = parsePersonaFromAnalysis(raw);
  assert(result !== null);
  assertEquals(result!.phenotypic?.skin?.ita, null);  // out of 0-100 → null
  // body_morphology somatotype: each component must be in 1-7
  const body = result!.body_morphology;
  assert(body !== null);
  assertEquals(body!.somatotype?.ectomorph, null);
  assertEquals(body!.somatotype?.mesomorph, null);
  assertEquals(body!.somatotype?.endomorph, 4);  // valid
  assertEquals(body!.build, 'athletic');
});

Deno.test("Persona T3b: distinctive_marks capped at MAX_DISTINCTIVE_MARKS=10 (data minimization)", () => {
  const fakeMarks = Array.from({ length: 25 }, (_, i) => ({
    type: 'mole',
    position: { region: 'left_cheek', precision: i % 3 === 0 ? 'top' : (i % 3 === 1 ? 'center' : 'bottom') },
    size: 'small',
  }));
  const raw = {
    persona_profile: { distinctive_marks: fakeMarks },
  };

  const result = parsePersonaFromAnalysis(raw);
  assert(result !== null);
  assert((result!.distinctive_marks?.length ?? 0) <= 10);
});

Deno.test("Persona T3c: non-array distinctive_marks → empty list (defensive)", () => {
  const raw = {
    persona_profile: { distinctive_marks: 'not an array' },
  };
  const result = parsePersonaFromAnalysis(raw);
  assert(result !== null);
  assertEquals(result!.distinctive_marks?.length ?? 0, 0);
});

// ─── Test 4: mergeMarkersJsonb deduplication ────────────────────────────────

Deno.test("Persona T4: mergeMarkersJsonb deduplicates distinctive_marks by (type+region+precision)", () => {
  const existing: MarkersJsonb = {
    distinctive_marks: [
      { type: 'mole', position: { region: 'left_cheek', precision: 'center' }, size: 'small' },
      { type: 'scar', position: { region: 'forehead', precision: 'top' }, size: 'medium' },
    ],
  };
  const fresh: MarkersJsonb = {
    distinctive_marks: [
      { type: 'mole', position: { region: 'left_cheek', precision: 'center' }, size: 'small' },  // duplicate
      { type: 'freckle', position: { region: 'nose', precision: 'center' }, size: 'small' },     // new
    ],
  };

  const merged = mergeMarkersJsonb(existing, fresh);
  // Expect 3 unique entries (the duplicate mole collapsed)
  assertEquals(merged.distinctive_marks?.length, 3);
  const keys = (merged.distinctive_marks ?? []).map(m => `${m.type}|${m.position.region}|${m.position.precision}`);
  assertEquals(new Set(keys).size, 3);  // all unique
});

Deno.test("Persona T4b: mergeMarkersJsonb fresh=null → returns existing unchanged", () => {
  const existing: MarkersJsonb = {
    phenotypic: { face_shape: 'oval' },
    distinctive_marks: [{ type: 'mole', position: { region: 'left_cheek', precision: 'center' }, size: 'small' }],
  };
  const merged = mergeMarkersJsonb(existing, null);
  assertEquals(merged, existing);
});

Deno.test("Persona T4c: mergeMarkersJsonb fresh wins on scalar fields (last-write-wins per audit V32.10 strategy)", () => {
  const existing: MarkersJsonb = {
    phenotypic: { face_shape: 'oval' },
  };
  const fresh: MarkersJsonb = {
    phenotypic: { face_shape: 'square' },
  };
  const merged = mergeMarkersJsonb(existing, fresh);
  assertEquals(merged.phenotypic?.face_shape, 'square');
});

// ─── Test 5: extractPersona gating uses sourceMode + lock_enabled ────────────

Deno.test("Persona T5: extractPersona gating — only character + character_training, never image", () => {
  // The gate is shouldExtractPersonaMarkers from sourceModeGating.ts
  // Integrated into analyze-image/index.ts in Phase 3.8
  assertFalse(shouldExtractPersonaMarkers('image'));
  assert(shouldExtractPersonaMarkers('character'));
  assert(shouldExtractPersonaMarkers('character_training'));
});

Deno.test("Persona T5b: extractPersona skipped when character_lock_enabled=false (UX edge case T2.3)", () => {
  // Even in character_training mode, skip extraction if user toggled lock off
  assertFalse(shouldExtractPersonaMarkers('character_training', false));
  assertFalse(shouldExtractPersonaMarkers('character', false));
});
