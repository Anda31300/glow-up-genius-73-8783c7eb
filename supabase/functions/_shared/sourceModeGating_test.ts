/**
 * Tests — sourceModeGating (V32.10 Plan A v3 Minimal)
 *
 * Coverage (audit T1.4) :
 *   1. shouldInjectCharacterFeatures returns false for 'image' even with character active
 *   2. shouldInjectCharacterFeatures returns true for 'character'
 *   3. shouldExtractPersonaMarkers gates correctly across the 3 modes + lock_enabled flag
 *   4. validateSourceModeRequest rejects 'character' + missing characterId (IDOR/spoofing guard, T1.6 Threat 2)
 *   5. normalizeSourceMode maps legacy 'synergy' → 'character_training' (dual-acceptance T1.3)
 *
 * Run :
 *   deno test supabase/functions/_shared/sourceModeGating_test.ts --allow-env --allow-read --allow-net=none
 */

import {
  assert,
  assertEquals,
  assertFalse,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";

import {
  normalizeSourceMode,
  shouldInjectCharacterFeatures,
  shouldExtractPersonaMarkers,
  shouldPersistCharacterTrainingUpdate,
  validateSourceModeRequest,
  SOURCE_MODES,
  LEGACY_SYNERGY_ALIAS,
  type SourceMode,
} from "./sourceModeGating.ts";

// ─── Test 1: shouldInjectCharacterFeatures false for 'image' ─────────────────

Deno.test("T1: shouldInjectCharacterFeatures returns false for sourceMode='image' (Découverte #1 leak fix)", () => {
  assertFalse(shouldInjectCharacterFeatures('image'));
  // Even if a character is loaded in DB, Image mode must not receive CHARACTER LOCK / PERSONA blocks
  // The function only inspects sourceMode — gating is mode-driven, not state-driven
});

Deno.test("T1b: shouldInjectCharacterFeatures returns false for sourceMode='character_training'", () => {
  assertFalse(shouldInjectCharacterFeatures('character_training'));
  // Training mode enriches markers but does NOT inject the character at generation time
});

// ─── Test 2: shouldInjectCharacterFeatures true for 'character' ──────────────

Deno.test("T2: shouldInjectCharacterFeatures returns true for sourceMode='character'", () => {
  assert(shouldInjectCharacterFeatures('character'));
});

// ─── Test 3: shouldExtractPersonaMarkers gating across modes + lock_enabled ──

Deno.test("T3a: shouldExtractPersonaMarkers true for 'character' when lock_enabled=true (default)", () => {
  assert(shouldExtractPersonaMarkers('character', true));
  assert(shouldExtractPersonaMarkers('character')); // default lock_enabled=true
});

Deno.test("T3b: shouldExtractPersonaMarkers true for 'character_training' when lock_enabled=true", () => {
  assert(shouldExtractPersonaMarkers('character_training', true));
});

Deno.test("T3c: shouldExtractPersonaMarkers false for 'image' regardless of lock_enabled", () => {
  assertFalse(shouldExtractPersonaMarkers('image', true));
  assertFalse(shouldExtractPersonaMarkers('image', false));
});

Deno.test("T3d: shouldExtractPersonaMarkers false when lock_enabled=false (respect user intent — UX edge case T2.3)", () => {
  assertFalse(shouldExtractPersonaMarkers('character_training', false));
  assertFalse(shouldExtractPersonaMarkers('character', false));
});

// ─── Test 4: validateSourceModeRequest IDOR/spoofing guard ──────────────────

Deno.test("T4a: validateSourceModeRequest rejects sourceMode='character' + missing characterId (T1.6 Threat 2)", () => {
  const result = validateSourceModeRequest({ sourceMode: 'character', characterId: null });
  assertFalse(result.valid);
  if (!result.valid) {
    assert(result.error.includes('characterId'));
  }
});

Deno.test("T4b: validateSourceModeRequest rejects sourceMode='character' + undefined characterId", () => {
  const result = validateSourceModeRequest({ sourceMode: 'character', characterId: undefined });
  assertFalse(result.valid);
});

Deno.test("T4c: validateSourceModeRequest rejects sourceMode='character' + empty string characterId", () => {
  const result = validateSourceModeRequest({ sourceMode: 'character', characterId: '' });
  assertFalse(result.valid);
});

Deno.test("T4d: validateSourceModeRequest accepts sourceMode='character' + valid characterId", () => {
  const result = validateSourceModeRequest({
    sourceMode: 'character',
    characterId: 'abc-123-uuid',
  });
  assert(result.valid);
});

Deno.test("T4e: validateSourceModeRequest accepts sourceMode='image' regardless of characterId presence (image mode ignores characterId)", () => {
  const r1 = validateSourceModeRequest({ sourceMode: 'image', characterId: null });
  const r2 = validateSourceModeRequest({ sourceMode: 'image', characterId: 'some-id' });
  assert(r1.valid);
  assert(r2.valid);
});

Deno.test("T4f: validateSourceModeRequest accepts sourceMode='character_training' without characterId (training can be ad-hoc)", () => {
  const result = validateSourceModeRequest({ sourceMode: 'character_training', characterId: null });
  assert(result.valid);
});

// ─── Test 5: normalizeSourceMode legacy synergy mapping ─────────────────────

Deno.test("T5a: normalizeSourceMode maps 'synergy' → 'character_training' (dual-acceptance T1.3)", () => {
  assertEquals(normalizeSourceMode('synergy'), 'character_training');
  assertEquals(normalizeSourceMode(LEGACY_SYNERGY_ALIAS), 'character_training');
});

Deno.test("T5b: normalizeSourceMode preserves valid SourceMode values", () => {
  assertEquals(normalizeSourceMode('image'), 'image');
  assertEquals(normalizeSourceMode('character'), 'character');
  assertEquals(normalizeSourceMode('character_training'), 'character_training');
});

Deno.test("T5c: normalizeSourceMode defaults to 'image' for undefined/null/unknown (safe — no character exposure)", () => {
  assertEquals(normalizeSourceMode(undefined), 'image');
  assertEquals(normalizeSourceMode(null), 'image');
  assertEquals(normalizeSourceMode('bogus_mode'), 'image');
  assertEquals(normalizeSourceMode(''), 'image');
});

// ─── Test 6 (P0.0 V34.1): shouldPersistCharacterTrainingUpdate gating ──────

Deno.test("P0.0 T6a: shouldPersistCharacterTrainingUpdate true ONLY for 'character_training'", () => {
  assert(shouldPersistCharacterTrainingUpdate('character_training'));
});

Deno.test("P0.0 T6b: shouldPersistCharacterTrainingUpdate false for 'character' (generation must NOT increment counter)", () => {
  assertFalse(shouldPersistCharacterTrainingUpdate('character'));
});

Deno.test("P0.0 T6c: shouldPersistCharacterTrainingUpdate false for 'image' (no character context)", () => {
  assertFalse(shouldPersistCharacterTrainingUpdate('image'));
});

Deno.test("P0.0 T6d: shouldPersistCharacterTrainingUpdate covers all 3 SOURCE_MODES exhaustively", () => {
  // Future-proof: if a new SourceMode is added, this test forces a conscious decision
  const results = SOURCE_MODES.map((mode) => ({
    mode,
    persists: shouldPersistCharacterTrainingUpdate(mode),
  }));
  const persistingModes = results.filter((r) => r.persists).map((r) => r.mode);
  assertEquals(persistingModes.length, 1, `Exactly 1 mode must persist training updates, got: [${persistingModes.join(', ')}]`);
  assertEquals(persistingModes[0], 'character_training');
});

// ─── Type safety verification ────────────────────────────────────────────────

Deno.test("Type contract: SOURCE_MODES contains exactly 3 modes", () => {
  assertEquals(SOURCE_MODES.length, 3);
  assert(SOURCE_MODES.includes('image' as SourceMode));
  assert(SOURCE_MODES.includes('character' as SourceMode));
  assert(SOURCE_MODES.includes('character_training' as SourceMode));
});
