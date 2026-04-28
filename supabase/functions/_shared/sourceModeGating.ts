/**
 * V32.10 — sourceMode strict gating helpers (Plan A v3 Minimal)
 *
 * Pure functions for the architectural separation between Image / Character /
 * Character Training modes. Used by:
 *   - apiSchemas.ts (validateEnhanceRequest) — IDOR/spoofing guard at boundary
 *   - enhance-image/index.ts — character feature injection gating
 *   - analyze-image/index.ts — persona markers extraction gating
 *
 * Design rules (audit AUDIT_PERSONA_PIPELINE_PLUS_PLASTIC_SKIN_2026-04-27.md) :
 *   - Character features (CHARACTER LOCK + PERSONA IDENTITY + PERSONA STYLE
 *     MATRIX) inject ONLY when sourceMode === 'character'.
 *   - Persona markers extraction triggers in 'character' OR 'character_training'
 *     modes, AND only when character_lock_enabled !== false.
 *   - Legacy 'synergy' label is normalized to 'character_training' during the
 *     30-day dual-acceptance transition window (T1.3).
 *
 * Loi Zero Deconstruction: pure additive module, no mutation of existing
 * engines or output strings.
 */

export const SOURCE_MODES = ['image', 'character', 'character_training'] as const;
export type SourceMode = typeof SOURCE_MODES[number];

/**
 * Legacy alias: 'synergy' was the V32.x label. Renamed to 'character_training'
 * in V32.10. During the 30d transition window, dual-acceptance maps it.
 */
export const LEGACY_SYNERGY_ALIAS = 'synergy' as const;

/**
 * Normalize raw sourceMode input into a strict SourceMode value.
 * - undefined or unknown → 'image' (safe default — no character feature exposure)
 * - 'synergy' → 'character_training' (legacy migration, log deprecation upstream)
 * - valid SourceMode → returned as-is
 */
export function normalizeSourceMode(raw: string | undefined | null): SourceMode {
  if (!raw) return 'image';
  if (raw === LEGACY_SYNERGY_ALIAS) return 'character_training';
  if ((SOURCE_MODES as readonly string[]).includes(raw)) return raw as SourceMode;
  return 'image';
}

/**
 * Should the request inject character-bound prompt blocks
 * (CHARACTER LOCK, PERSONA IDENTITY, PERSONA STYLE MATRIX) into the generation prompt?
 *
 * Returns true ONLY when sourceMode === 'character'. Image mode and Character
 * Training mode never inject these blocks (training enriches markers but does
 * not use the character at generation time).
 */
export function shouldInjectCharacterFeatures(sourceMode: SourceMode): boolean {
  return sourceMode === 'character';
}

/**
 * Should the analyze-image pipeline extract persona markers from Gemini output?
 *
 * Returns true when:
 *   - sourceMode is 'character' OR 'character_training', AND
 *   - characterLockEnabled is not explicitly false (default true if undefined,
 *     respects user intent if they have toggled the lock off).
 *
 * Image mode never triggers extraction (cost + privacy).
 */
export function shouldExtractPersonaMarkers(
  sourceMode: SourceMode,
  characterLockEnabled: boolean | undefined = true,
): boolean {
  if (characterLockEnabled === false) return false;
  return sourceMode === 'character' || sourceMode === 'character_training';
}

/**
 * P0.0 (V34.1) — Should the analyze-image pipeline persist character training
 * updates (increment total_photos_analyzed, merge markers_jsonb, run anti-drift
 * resolution) ?
 *
 * Returns true ONLY when sourceMode === 'character_training'. In 'character'
 * mode (generation), the input photo scoring must NOT corrupt the training
 * counter or pollute the persisted persona profile. Image mode is excluded by
 * design (no character context).
 *
 * SSOT for the Bloc 1 Phase 3 fix : analyze-image/index.ts:1700 uses this
 * predicate instead of inlining the comparison, keeping the gating policy in
 * one auditable place.
 */
export function shouldPersistCharacterTrainingUpdate(sourceMode: SourceMode): boolean {
  return sourceMode === 'character_training';
}

/**
 * Validate the (sourceMode, characterId) pair at the API boundary.
 *
 * Threat model (T1.6):
 *   - Threat 2 — sourceMode spoofing: user sends sourceMode='character' without
 *     characterId → reject with 422 to prevent ambiguous server state.
 *   - Defense-in-depth IDOR: even if user forges a characterId for another
 *     user's character, loadCharacter()'s chained .eq('user_id', userId) at
 *     characterLockEngine.ts:346-347 returns null (verified by audit T1.6 #1).
 *
 * Returns { valid, error? }. Caller maps invalid → 422 + error message.
 */
export function validateSourceModeRequest(input: {
  sourceMode: SourceMode;
  characterId: string | null | undefined;
}): { valid: true } | { valid: false; error: string } {
  if (input.sourceMode === 'character' && !input.characterId) {
    return {
      valid: false,
      error: "sourceMode='character' requires a characterId in the request body",
    };
  }
  return { valid: true };
}
