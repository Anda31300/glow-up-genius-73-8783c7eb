/**
 * V32.10 — Frontend sourceMode helpers (Plan A v3 Minimal)
 *
 * Pure functions for the architectural separation. Mirrors backend
 * `supabase/functions/_shared/sourceModeGating.ts` for the FE side.
 *
 * Used by :
 *   - useEnhancementGeneration.ts — body propagation (sourceMode + conditional characterId)
 *   - Upload.tsx — localStorage migration (synergy → character_training)
 *
 * Loi Zero Deconstruction : pure additive module.
 */

export const FE_SOURCE_MODES = ['image', 'character', 'character_training'] as const;
export type FESourceMode = typeof FE_SOURCE_MODES[number];

export const FE_LEGACY_SYNERGY = 'synergy' as const;

/**
 * Migrates a raw sourceMode value (e.g., from localStorage cache) to the V32.10
 * canonical names. Used in Upload.tsx at mount to clean stale cached state.
 *
 * - 'synergy' → 'character_training' (rename V32.10)
 * - valid FESourceMode → returned as-is
 * - any other value → 'image' (safe default — no character exposure)
 */
export function migrateLegacySourceMode(raw: string | null | undefined): FESourceMode {
  if (!raw) return 'image';
  if (raw === FE_LEGACY_SYNERGY) return 'character_training';
  if ((FE_SOURCE_MODES as readonly string[]).includes(raw)) return raw as FESourceMode;
  return 'image';
}

/**
 * Builds the sourceMode-specific extension to the enhance-image request body.
 *
 * Rules :
 *   - sourceMode is ALWAYS included (so backend can gate properly)
 *   - characterId(s) ONLY included when sourceMode === 'character' (security
 *     boundary: image mode must NOT propagate characterId, even if state holds
 *     one — prevents accidental cross-mode leak)
 *   - Multi-select (v35.5): characterIds[] takes priority over characterId scalar.
 *     Backend cap enforced here (slice 0-3) AND backend-side (defense in depth).
 *
 * Returns a partial body object to spread into the main requestBodyObj.
 */
export function buildSourceModePayload(input: {
  sourceMode: FESourceMode;
  characterId?: string | null;        // backward compat — single character
  characterIds?: string[] | null;     // v35.5 multi-character (max 3)
}): { sourceMode: FESourceMode; characterId?: string; characterIds?: string[] } {
  if (input.sourceMode !== 'character') return { sourceMode: input.sourceMode };
  // Multi-character path (v35.5)
  if (input.characterIds && input.characterIds.length > 0) {
    const ids = input.characterIds.slice(0, 3);
    return ids.length === 1
      ? { sourceMode: input.sourceMode, characterId: ids[0] }  // single → scalar for compat
      : { sourceMode: input.sourceMode, characterIds: ids };
  }
  // Single character — backward compat
  if (input.characterId) {
    return { sourceMode: input.sourceMode, characterId: input.characterId };
  }
  return { sourceMode: input.sourceMode };
}

/**
 * Should the UI offer Faithful mode for the given sourceMode?
 *
 * Faithful is unavailable in 'character' mode (no source image to restore —
 * only a reference photo as anchor). Image and Character Training both allow
 * faithful. T2.3 UX edge case.
 */
export function isFaithfulAvailableForSourceMode(sourceMode: FESourceMode): boolean {
  return sourceMode !== 'character';
}
