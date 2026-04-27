/**
 * Tests — sourceModeFE (V32.10 Plan A v3 Minimal — frontend side)
 *
 * Coverage (audit T1.4) :
 *   1. migrateLegacySourceMode: 'synergy' → 'character_training' (dual-acceptance T1.3)
 *   2. migrateLegacySourceMode: defaults to 'image' for unknown / null / undefined
 *   3. buildSourceModePayload: sourceMode propagated, characterId gated by mode
 *   4. buildSourceModePayload: characterId NOT propagated when sourceMode=image (security)
 *   5. isFaithfulAvailableForSourceMode: faithful disabled for sourceMode=character (T2.3 UX edge case)
 */

import { describe, it, expect } from 'vitest';
import {
  migrateLegacySourceMode,
  buildSourceModePayload,
  isFaithfulAvailableForSourceMode,
  FE_SOURCE_MODES,
  FE_LEGACY_SYNERGY,
  type FESourceMode,
} from '../sourceModeFE';

describe('migrateLegacySourceMode (localStorage migration helper)', () => {
  it("maps legacy 'synergy' → 'character_training' (V32.10 rename)", () => {
    expect(migrateLegacySourceMode('synergy')).toBe('character_training');
    expect(migrateLegacySourceMode(FE_LEGACY_SYNERGY)).toBe('character_training');
  });

  it('preserves valid FESourceMode values as-is', () => {
    expect(migrateLegacySourceMode('image')).toBe('image');
    expect(migrateLegacySourceMode('character')).toBe('character');
    expect(migrateLegacySourceMode('character_training')).toBe('character_training');
  });

  it("defaults to 'image' for null / undefined / unknown values (safe — no character exposure)", () => {
    expect(migrateLegacySourceMode(null)).toBe('image');
    expect(migrateLegacySourceMode(undefined)).toBe('image');
    expect(migrateLegacySourceMode('')).toBe('image');
    expect(migrateLegacySourceMode('bogus_mode')).toBe('image');
    expect(migrateLegacySourceMode('CHARACTER')).toBe('image'); // case-sensitive — unknown
  });
});

describe('buildSourceModePayload (request body propagation)', () => {
  it('includes sourceMode in payload regardless of mode', () => {
    expect(buildSourceModePayload({ sourceMode: 'image', characterId: null })).toEqual({
      sourceMode: 'image',
    });
    expect(buildSourceModePayload({ sourceMode: 'character_training', characterId: null })).toEqual({
      sourceMode: 'character_training',
    });
  });

  it("includes characterId ONLY when sourceMode='character' AND characterId is non-empty", () => {
    expect(
      buildSourceModePayload({ sourceMode: 'character', characterId: 'char-uuid-123' }),
    ).toEqual({ sourceMode: 'character', characterId: 'char-uuid-123' });
  });

  it("does NOT include characterId when sourceMode='image' (security boundary — prevents cross-mode leak)", () => {
    const payload = buildSourceModePayload({ sourceMode: 'image', characterId: 'leaked-char-id' });
    expect(payload).toEqual({ sourceMode: 'image' });
    expect((payload as Record<string, unknown>).characterId).toBeUndefined();
  });

  it("does NOT include characterId when sourceMode='character_training' (training is photo-driven)", () => {
    const payload = buildSourceModePayload({
      sourceMode: 'character_training',
      characterId: 'char-id-ignored',
    });
    expect(payload).toEqual({ sourceMode: 'character_training' });
    expect((payload as Record<string, unknown>).characterId).toBeUndefined();
  });

  it("does NOT include characterId when sourceMode='character' but id is empty/null", () => {
    expect(buildSourceModePayload({ sourceMode: 'character', characterId: null })).toEqual({
      sourceMode: 'character',
    });
    expect(buildSourceModePayload({ sourceMode: 'character', characterId: '' })).toEqual({
      sourceMode: 'character',
    });
    expect(buildSourceModePayload({ sourceMode: 'character', characterId: undefined })).toEqual({
      sourceMode: 'character',
    });
  });
});

describe('isFaithfulAvailableForSourceMode (UX gate T2.3)', () => {
  it("returns false for sourceMode='character' (no source image to restore — Creative-only)", () => {
    expect(isFaithfulAvailableForSourceMode('character')).toBe(false);
  });

  it("returns true for sourceMode='image' and 'character_training'", () => {
    expect(isFaithfulAvailableForSourceMode('image')).toBe(true);
    expect(isFaithfulAvailableForSourceMode('character_training')).toBe(true);
  });
});

describe('Type contract', () => {
  it('FE_SOURCE_MODES contains exactly the 3 canonical modes', () => {
    expect(FE_SOURCE_MODES).toHaveLength(3);
    expect(FE_SOURCE_MODES).toContain('image' as FESourceMode);
    expect(FE_SOURCE_MODES).toContain('character' as FESourceMode);
    expect(FE_SOURCE_MODES).toContain('character_training' as FESourceMode);
  });
});
