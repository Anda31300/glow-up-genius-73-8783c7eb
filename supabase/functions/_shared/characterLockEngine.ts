/**
 * characterLockEngine — Single Source of Truth (SSOT) for Character Lock logic.
 *
 * Used by analyze-image (learning) and enhance-image (injection).
 * Enforces multi-character architecture (Plan A v1.2 — C2 LOT 1).
 *
 * Resolves audit findings from AUDIT_CHARACTER_LOCK_REALITY_2026-04-26.md :
 *   - AXE 1 : majority-vote algorithm (window=5) replaces last-write-wins
 *   - AXE 3 : universal Anti-Drift (skin_tone extended + gender + age)
 *   - AXE 5 : threshold confidence > 0.3 enforced on both analyze AND enhance
 *   - AXE 9 : pivot from user_identity_profile (mono) to characters (multi)
 *   - AXE 10 : reference photo URL exposed for B.2 generation
 *   - EUREKA E2/E5 : consecutive_drift_blocks counter with auto-disable + reset
 *
 * Zero Deconstruction guarantees :
 *   - Backward compat : if no characterId provided, falls back to default character
 *     via ensure_default_character() helper (created in C1 patch)
 *   - faithfulEngine.ts NOT modified (QUARANTAINE v18.11)
 *   - creativeEngine.ts NOT modified
 *   - Biometric Scope Controller NOT modified
 *   - Legacy table user_identity_profile preserved (read-only deprecated)
 */

// ─── Constants ──────────────────────────────────────────────────────────────

/** Memory window for majority-vote learning (kept aligned with C1 schema). */
export const MEMORY_WINDOW = 5;

/** Threshold confidence above which Character Lock activates (AXE 5 alignment). */
export const CONFIDENCE_ACTIVATION_THRESHOLD = 0.3;

/**
 * V32.8 Persona Sovereignty — saturation soft-cap (RGPD Art. 5(1)(c)).
 * Once total_photos_analyzed >= SATURATION_PHOTOS, the engine stops persisting
 * new markers/photos for this character. The character is still used for
 * generation but no longer learns.
 * Mirrors src/lib/characterLockLevels.ts SATURATION_PHOTOS — KEEP IN SYNC.
 */
export const SATURATION_PHOTOS = 20;

/** Anti-Drift counters thresholds (EUREKA E2 + E5). */
export const DRIFT_AUTO_DISABLE_THRESHOLD = 3; // E2 : auto-disable temporaire
export const DRIFT_RESET_THRESHOLD = 5;        // E5 : reset profil complet

/**
 * RADICAL_PAIRS_SKIN — extended from 4 to 8 pairs (audit AXE 3 P0.4).
 * Blocks bidirectional radical skin tone changes (e.g. very_light <-> dark).
 */
export const RADICAL_PAIRS_SKIN: ReadonlyArray<readonly [string, string]> = [
  ['very_light', 'dark'],
  ['very_light', 'very_dark'],
  ['light', 'very_dark'],
  ['light', 'dark'],
  ['medium', 'very_light'],
  ['medium', 'very_dark'],
  ['dark', 'very_light'],
  ['very_dark', 'light'],
] as const;

/**
 * GENDER_FLIP_BLOCKED — universal Anti-Drift gender (AXE 3 P0.2).
 * Total flip male<->female is always blocked (no gradient).
 */
export const GENDER_FLIP_BLOCKED: ReadonlyArray<readonly [string, string]> = [
  ['male', 'female'],
  ['female', 'male'],
] as const;

/**
 * AGE_RADICAL_GAPS — Anti-Drift age (AXE 3 P0.3).
 * Categories ordered by maturity. A gap > 2 categories is considered radical.
 */
const AGE_ORDER = ['child', 'teen', 'young_adult', 'adult', 'senior'] as const;
const AGE_GAP_MAX = 2;

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CharacterMarkers {
  detected_skin_tone?: string | null;
  detected_gender?: string | null;
  detected_age_group?: string | null;
}

export interface RecentDetection {
  skin: string | null;
  gender: string | null;
  age: string | null;
  ts: string; // ISO 8601
}

export interface CharacterRow extends CharacterMarkers {
  id: string;
  user_id: string;
  name: string;
  is_default: boolean;
  recent_detections?: RecentDetection[] | null;
  reference_photo_url?: string | null;
  reference_photo_storage_path?: string | null;
  style_reference_url?: string | null;
  style_reference_prompt?: string | null;
  total_photos_analyzed: number;
  confidence_score: number;
  quality_score: number;
  consecutive_drift_blocks: number;
  character_lock_enabled: boolean;
  gdpr_consent_given: boolean;
  // V32.8 Persona Sovereignty — JSONB columns added by migration 20260428.
  markers_jsonb?: Record<string, unknown> | null;
  style_matrix?: Record<string, unknown> | null;
  reference_photos?: Array<Record<string, unknown>> | null;
  quality_metrics?: Record<string, unknown> | null;
}

export interface AntiDriftResult {
  blocked: boolean;
  reason?: 'skin_radical' | 'gender_flip' | 'age_radical_gap';
  fromValue?: string;
  toValue?: string;
}

export interface MajorityVoteResult {
  resolved: {
    skin: string | null;
    gender: string | null;
    age: string | null;
  };
  appliedSource: 'majority' | 'gemini' | 'profile_fallback';
  /** Updated rolling window (last MEMORY_WINDOW entries). */
  newRecentDetections: RecentDetection[];
}

// ─── Anti-Drift universal (AXE 3) ───────────────────────────────────────────

const isRadicalPair = (
  a: string | null | undefined,
  b: string | null | undefined,
  pairs: ReadonlyArray<readonly [string, string]>,
): boolean => {
  if (!a || !b) return false;
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
};

const ageIndex = (age: string | null | undefined): number => {
  if (!age) return -1;
  return AGE_ORDER.indexOf(age as typeof AGE_ORDER[number]);
};

/**
 * checkAntiDrift — evaluates whether a Gemini detection should be blocked.
 * Returns { blocked: false } if the new detection is acceptable,
 * or { blocked: true, reason } if it represents a radical drift.
 */
export function checkAntiDrift(
  current: CharacterMarkers,
  detected: CharacterMarkers,
): AntiDriftResult {
  // 1. Skin tone radical pair check
  if (
    detected.detected_skin_tone && current.detected_skin_tone &&
    isRadicalPair(current.detected_skin_tone, detected.detected_skin_tone, RADICAL_PAIRS_SKIN)
  ) {
    return {
      blocked: true,
      reason: 'skin_radical',
      fromValue: current.detected_skin_tone,
      toValue: detected.detected_skin_tone,
    };
  }

  // 2. Gender flip check (P0.2 — was 0% covered before)
  if (
    detected.detected_gender && current.detected_gender &&
    isRadicalPair(current.detected_gender, detected.detected_gender, GENDER_FLIP_BLOCKED)
  ) {
    return {
      blocked: true,
      reason: 'gender_flip',
      fromValue: current.detected_gender,
      toValue: detected.detected_gender,
    };
  }

  // 3. Age radical gap check (P0.3 — was 0% covered before)
  if (detected.detected_age_group && current.detected_age_group) {
    const fromIdx = ageIndex(current.detected_age_group);
    const toIdx = ageIndex(detected.detected_age_group);
    if (fromIdx >= 0 && toIdx >= 0 && Math.abs(toIdx - fromIdx) > AGE_GAP_MAX) {
      return {
        blocked: true,
        reason: 'age_radical_gap',
        fromValue: current.detected_age_group,
        toValue: detected.detected_age_group,
      };
    }
  }

  return { blocked: false };
}

// ─── Majority-vote learning algorithm (AXE 1) ───────────────────────────────

const mostFrequent = <T>(values: Array<T | null | undefined>): T | null => {
  const counts = new Map<T, number>();
  for (const v of values) {
    if (v === null || v === undefined) continue;
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  if (counts.size === 0) return null;
  let best: T | null = null;
  let bestCount = 0;
  for (const [val, c] of counts.entries()) {
    if (c > bestCount) {
      best = val;
      bestCount = c;
    }
  }
  return best;
};

/**
 * applyMajorityVote — replaces last-write-wins with proper majority voting on window=5.
 *
 * Algorithm :
 *   1. Append new Gemini detection to the rolling window (max 5 entries)
 *   2. For each marker (skin/gender/age), compute the most frequent value across the window
 *   3. If the majority value differs from the new Gemini detection, prefer majority (= stable)
 *   4. Below MEMORY_WINDOW entries (n<5), fall back to detected value (insufficient data)
 *
 * Resolves audit AXE 1 : "the commented promise of weighted average is now true".
 */
export function applyMajorityVote(
  current: CharacterMarkers,
  detected: CharacterMarkers,
  recentDetections: RecentDetection[] | null | undefined,
): MajorityVoteResult {
  const now = new Date().toISOString();

  const window: RecentDetection[] = Array.isArray(recentDetections) ? recentDetections.slice() : [];
  const newEntry: RecentDetection = {
    skin: detected.detected_skin_tone ?? null,
    gender: detected.detected_gender ?? null,
    age: detected.detected_age_group ?? null,
    ts: now,
  };
  window.push(newEntry);
  while (window.length > MEMORY_WINDOW) window.shift();

  if (window.length < MEMORY_WINDOW) {
    return {
      resolved: {
        skin: detected.detected_skin_tone ?? current.detected_skin_tone ?? null,
        gender: detected.detected_gender ?? current.detected_gender ?? null,
        age: detected.detected_age_group ?? current.detected_age_group ?? null,
      },
      appliedSource: window.length === 0 ? 'profile_fallback' : 'gemini',
      newRecentDetections: window,
    };
  }

  const skinMajority = mostFrequent(window.map((d) => d.skin));
  const genderMajority = mostFrequent(window.map((d) => d.gender));
  const ageMajority = mostFrequent(window.map((d) => d.age));

  return {
    resolved: {
      skin: skinMajority ?? detected.detected_skin_tone ?? current.detected_skin_tone ?? null,
      gender: genderMajority ?? detected.detected_gender ?? current.detected_gender ?? null,
      age: ageMajority ?? detected.detected_age_group ?? current.detected_age_group ?? null,
    },
    appliedSource: 'majority',
    newRecentDetections: window,
  };
}

// ─── Confidence score computation ───────────────────────────────────────────

/**
 * computeConfidence — V32.8 Persona Sovereignty linear formula.
 * confidence = min(1, n × 0.05). Saturates at n=20 (SATURATION_PHOTOS).
 *
 * Reaches 0.3 at n=6 (analyze activation), 0.4 at n=8 (Niveau Opérationnel),
 * 0.75 at n=15 (Niveau Solide unlock generation), 1.0 at n=20 (Niveau Expert
 * + soft-cap saturation enforced).
 *
 * Replaces the v1 plateau formula `min(1, max(1/n, 1/MEMORY_WINDOW) × n × 0.2)`
 * which trapped the user at 0.20 for n=1..5 (cognitive trap, audit AXE A).
 */
export function computeConfidence(totalPhotos: number): number {
  const n = Math.max(0, totalPhotos);
  return Math.min(1, n * 0.05);
}

/**
 * V32.8 Persona Sovereignty — soft-cap saturation check.
 * Returns true when the character has reached SATURATION_PHOTOS and the engine
 * MUST stop persisting new markers/photos (RGPD Art. 5(1)(c) data minimization).
 */
export function isSaturated(totalPhotos: number): boolean {
  return totalPhotos >= SATURATION_PHOTOS;
}

// ─── Character loading with fallback chain ──────────────────────────────────

/**
 * Minimal supabase client surface used by this engine — kept loose to allow
 * both the real @supabase/supabase-js client and test mocks.
 */
interface SupabaseLike {
  from(table: string): {
    select(columns: string): {
      eq(col: string, val: unknown): {
        eq?(col: string, val: unknown): unknown;
        maybeSingle?(): Promise<{ data: unknown; error: { message: string } | null }>;
        single?(): Promise<{ data: unknown; error: { message: string } | null }>;
      };
    };
    update(values: Record<string, unknown>): {
      eq(col: string, val: unknown): Promise<{ error: { message: string } | null }>;
    };
  };
  rpc?(fn: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }>;
}

/**
 * loadCharacter — resolves a character row by id OR falls back to default for the user.
 *
 * Resolution order :
 *   1. If characterId provided → SELECT WHERE id = characterId AND user_id = userId (RLS-safe)
 *   2. Else → SELECT default character (is_default = true) for the user
 *   3. If no default exists yet → returns null (caller should call ensure_default_character RPC
 *      or fall back to legacy user_identity_profile)
 */
export async function loadCharacter(
  supabase: SupabaseLike,
  userId: string,
  characterId?: string | null,
): Promise<CharacterRow | null> {
  try {
    const baseQuery = supabase
      .from('characters')
      .select('id, user_id, name, is_default, detected_skin_tone, detected_gender, detected_age_group, recent_detections, reference_photo_url, reference_photo_storage_path, style_reference_url, style_reference_prompt, total_photos_analyzed, confidence_score, quality_score, consecutive_drift_blocks, character_lock_enabled, gdpr_consent_given, markers_jsonb, style_matrix, reference_photos, quality_metrics');

    let result: { data: unknown; error: { message: string } | null } | null = null;

    if (characterId) {
      const q = baseQuery.eq('id', characterId);
      const q2 = q.eq?.('user_id', userId);
      const final = q2 ?? q;
      const single = (final as { maybeSingle?: () => Promise<{ data: unknown; error: { message: string } | null }> }).maybeSingle;
      if (single) result = await single.call(final);
    } else {
      const q = baseQuery.eq('user_id', userId);
      const q2 = q.eq?.('is_default', true);
      const final = q2 ?? q;
      const single = (final as { maybeSingle?: () => Promise<{ data: unknown; error: { message: string } | null }> }).maybeSingle;
      if (single) result = await single.call(final);
    }

    if (!result || result.error || !result.data) return null;
    return result.data as CharacterRow;
  } catch (err) {
    console.warn('[characterLockEngine] loadCharacter failed:', err instanceof Error ? err.message : String(err));
    return null;
  }
}

// ─── Update character after analysis ────────────────────────────────────────

export interface UpdateAfterAnalysisInput {
  character: CharacterRow;
  geminiDetection: CharacterMarkers;
  /**
   * V32.10 — extracted phenotypic / cephalometric / distinctive_marks /
   * body_morphology from the latest Gemini analysis. Optional : when not
   * provided, only legacy markers (skin/gender/age) are updated, preserving
   * backward compat with C2 LOT 1 callers.
   */
  freshMarkersJsonb?: Record<string, unknown> | null;
}

export interface UpdateAfterAnalysisResult {
  /** Resolved values to UPDATE in DB (post-Anti-Drift + post-majority-vote). */
  resolvedMarkers: {
    detected_skin_tone: string | null;
    detected_gender: string | null;
    detected_age_group: string | null;
  };
  newRecentDetections: RecentDetection[];
  newTotalPhotos: number;
  newConfidence: number;
  newConsecutiveDriftBlocks: number;
  /** True if EUREKA E2 should fire (auto-disable temporaire). */
  shouldAutoDisable: boolean;
  /** True if EUREKA E5 should fire (full reset). */
  shouldReset: boolean;
  driftResult: AntiDriftResult;
  /** For caller logging / SSE event. */
  appliedSource: MajorityVoteResult['appliedSource'];
  /**
   * V32.8 Persona Sovereignty — soft-cap flag (RGPD Art. 5(1)(c)).
   * When true, the engine has reached SATURATION_PHOTOS and the caller MUST
   * skip all DB writes / Storage uploads. The character is still usable for
   * generation but no longer learns. `persistCharacterUpdate` honors this flag.
   */
  saturated: boolean;
  /**
   * V32.8 Persona Sovereignty — explicit signal that the caller can skip
   * persistence even when result is computed (e.g. soft-cap reached).
   */
  persistUpdate: boolean;
  /**
   * V32.10 — merged markers_jsonb to write to DB. Combines existing
   * persisted markers with the freshly-extracted ones (last-write-wins
   * per scalar field, distinctive_marks union). Null when not human or
   * no fresh markers provided.
   */
  newMarkersJsonb?: Record<string, unknown> | null;
}

/**
 * computeUpdateAfterAnalysis — pure function that computes the new state.
 * The DB write is left to the caller for transaction control.
 *
 * Flow :
 *   1. Anti-Drift check : if blocked, increment consecutive_drift_blocks counter
 *      and KEEP current markers (do not adopt the radical change)
 *   2. If allowed, apply majority-vote on the rolling window
 *   3. Reset consecutive_drift_blocks to 0 on successful update
 *   4. EUREKA E2 : if counter > DRIFT_AUTO_DISABLE_THRESHOLD → flag shouldAutoDisable
 *   5. EUREKA E5 : if counter > DRIFT_RESET_THRESHOLD → flag shouldReset
 */
export function computeUpdateAfterAnalysis(
  input: UpdateAfterAnalysisInput,
): UpdateAfterAnalysisResult {
  const { character, geminiDetection, freshMarkersJsonb } = input;

  // V32.10 — merge freshly-extracted persona markers with previously
  // persisted markers_jsonb. Strategy : last-write-wins per scalar field +
  // distinctive_marks union by (type+region+precision). Future iteration
  // can add majority-vote per dim over a 5-window.
  const mergedMarkersJsonb: Record<string, unknown> | null = (() => {
    const existing = character.markers_jsonb as Record<string, unknown> | null | undefined;
    if (!freshMarkersJsonb) return existing ?? null;
    const fresh = freshMarkersJsonb;
    const existingMarks = (existing?.distinctive_marks ?? []) as Array<Record<string, unknown>>;
    const freshMarks = (fresh.distinctive_marks ?? []) as Array<Record<string, unknown>>;
    const seen = new Set<string>();
    const mergedMarks: Array<Record<string, unknown>> = [];
    for (const m of [...existingMarks, ...freshMarks]) {
      const pos = (m.position ?? {}) as Record<string, unknown>;
      const key = `${m.type ?? ''}|${pos.region ?? ''}|${pos.precision ?? ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      mergedMarks.push(m);
      if (mergedMarks.length >= 10) break;
    }
    return {
      phenotypic: fresh.phenotypic ?? existing?.phenotypic ?? null,
      cephalometric: fresh.cephalometric ?? existing?.cephalometric ?? null,
      distinctive_marks: mergedMarks,
      body_morphology: fresh.body_morphology ?? existing?.body_morphology ?? null,
    };
  })();

  // V32.8 Persona Sovereignty — soft-cap data minimization (RGPD Art. 5(1)(c)).
  // Once the character has reached SATURATION_PHOTOS, the engine stops persisting
  // any new biometric data. The character continues to be USED for generation
  // (its existing markers + reference photos are read normally), but no new
  // learning happens. This is the data-minimization-by-design principle.
  if (isSaturated(character.total_photos_analyzed ?? 0)) {
    const noopDrift = checkAntiDrift(character, geminiDetection);
    return {
      resolvedMarkers: {
        detected_skin_tone: character.detected_skin_tone ?? null,
        detected_gender: character.detected_gender ?? null,
        detected_age_group: character.detected_age_group ?? null,
      },
      newRecentDetections: character.recent_detections ?? [],
      newTotalPhotos: character.total_photos_analyzed,
      newConfidence: 1.0,
      newConsecutiveDriftBlocks: character.consecutive_drift_blocks ?? 0,
      shouldAutoDisable: false,
      shouldReset: false,
      driftResult: noopDrift,
      appliedSource: 'profile_fallback',
      saturated: true,
      persistUpdate: false,
      newMarkersJsonb: mergedMarkersJsonb, // saturated: keep merged for read consistency but persistUpdate=false skips write
    };
  }

  const driftResult = checkAntiDrift(character, geminiDetection);

  if (driftResult.blocked) {
    const newCounter = (character.consecutive_drift_blocks ?? 0) + 1;
    return {
      resolvedMarkers: {
        detected_skin_tone: character.detected_skin_tone ?? null,
        detected_gender: character.detected_gender ?? null,
        detected_age_group: character.detected_age_group ?? null,
      },
      newRecentDetections: character.recent_detections ?? [],
      newTotalPhotos: character.total_photos_analyzed,
      newConfidence: character.confidence_score,
      newConsecutiveDriftBlocks: newCounter,
      shouldAutoDisable: newCounter >= DRIFT_AUTO_DISABLE_THRESHOLD,
      shouldReset: newCounter >= DRIFT_RESET_THRESHOLD,
      driftResult,
      appliedSource: 'profile_fallback',
      saturated: false,
      persistUpdate: true, // drift counter must be persisted
      newMarkersJsonb: character.markers_jsonb as Record<string, unknown> | null ?? null, // drift blocked: keep existing markers
    };
  }

  const vote = applyMajorityVote(character, geminiDetection, character.recent_detections);
  const newTotal = (character.total_photos_analyzed ?? 0) + 1;

  return {
    resolvedMarkers: {
      detected_skin_tone: vote.resolved.skin,
      detected_gender: vote.resolved.gender,
      detected_age_group: vote.resolved.age,
    },
    newRecentDetections: vote.newRecentDetections,
    newTotalPhotos: newTotal,
    newConfidence: computeConfidence(newTotal),
    newConsecutiveDriftBlocks: 0, // reset on successful non-blocked update
    shouldAutoDisable: false,
    shouldReset: false,
    driftResult,
    appliedSource: vote.appliedSource,
    saturated: false,
    persistUpdate: true,
    newMarkersJsonb: mergedMarkersJsonb, // V32.10 — write merged markers (last-write-wins + dedup)
  };
}

// ─── DB write helper ────────────────────────────────────────────────────────

export async function persistCharacterUpdate(
  supabase: SupabaseLike,
  characterId: string,
  result: UpdateAfterAnalysisResult,
): Promise<{ ok: boolean; error?: string }> {
  // V32.8 Persona Sovereignty — soft-cap honoré : si saturé OU persistUpdate=false,
  // on n'écrit RIEN en DB (data minimization RGPD Art. 5(1)(c)).
  if (result.saturated || !result.persistUpdate) {
    console.log(`[CharacterLock] 🔒 Saturated or no-persist — skipping DB write for character ${characterId}`);
    return { ok: true };
  }

  try {
    const updates: Record<string, unknown> = {
      detected_skin_tone: result.resolvedMarkers.detected_skin_tone,
      detected_gender: result.resolvedMarkers.detected_gender,
      detected_age_group: result.resolvedMarkers.detected_age_group,
      recent_detections: result.newRecentDetections,
      total_photos_analyzed: result.newTotalPhotos,
      confidence_score: result.newConfidence,
      consecutive_drift_blocks: result.newConsecutiveDriftBlocks,
    };

    // V32.10 — write the merged markers_jsonb (phenotypic / cephalometric /
    // distinctive_marks / body_morphology). Only when fresh markers were
    // provided AND the merger produced a non-null result. Closes the gap
    // V32.8 left open : the column was created but never populated.
    if (result.newMarkersJsonb !== undefined && result.newMarkersJsonb !== null) {
      updates.markers_jsonb = result.newMarkersJsonb;
    }

    // EUREKA E2 : auto-disable temporaire si counter > seuil
    if (result.shouldAutoDisable) {
      updates.character_lock_enabled = false;
    }

    // EUREKA E5 : reset complet si counter > seuil reset
    if (result.shouldReset) {
      updates.detected_skin_tone = null;
      updates.detected_gender = null;
      updates.detected_age_group = null;
      updates.recent_detections = [];
      updates.total_photos_analyzed = 0;
      updates.confidence_score = 0;
      updates.consecutive_drift_blocks = 0;
    }

    const { error } = await supabase
      .from('characters')
      .update(updates)
      .eq('id', characterId);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
