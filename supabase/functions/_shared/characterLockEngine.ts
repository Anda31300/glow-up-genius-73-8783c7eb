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
  // P0.1a (V34.1) — Perceptual hash dedup column. Bounded to 32 entries by
  // application layer (DEDUP_HASHES_MAX_ENTRIES). Tolerated null/undefined for
  // legacy rows pre-migration 20260428_character_dedup_hashes_v1.
  dedup_hashes?: string[] | null;
  // P1.1 (V34.1) — Training metrics columns added by migration
  // 20260428_character_training_metrics_v1. All have DB-side DEFAULTs so
  // legacy rows behave the same as freshly-zeroed ones.
  training_readiness_score?: number | null;   // [0, 1] — quality + diversity
  angle_coverage?: Record<string, number> | null; // counts per detected_framing
  quality_avg?: number | null;                // [0, 10] — rolling sharpness mean
  last_used_at?: string | null;               // ISO 8601 — RGPD cleanup cron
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

// P0.6 (V34.1) — Numeric median (mirrors mostFrequent for numbers).
// Used by aggregateValue when all candidates are numbers (e.g. ITA, age years).
// Returns null if no valid numbers ; even-length arrays use the average of the
// two middle values (standard median definition).
const median = (values: Array<number | null | undefined>): number | null => {
  const filtered = values.filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v),
  );
  if (filtered.length === 0) return null;
  const sorted = [...filtered].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
};

// P0.6 (V34.1) — Field-level aggregation across a window of marker snapshots.
// Recursive : numbers → median, strings → majority vote, objects → recurse.
// Plain arrays (e.g. distinctive_marks) are aggregated by the existing
// union+dedup pass — this helper falls through to last-non-null for them.
// Anti-drift effect : a single outlier no longer overrides 4 consistent
// samples (drift exposure 37.5% → ~5%).
const aggregateValue = (values: unknown[]): unknown => {
  const nonNull = values.filter((v) => v !== null && v !== undefined);
  if (nonNull.length === 0) return null;

  const allNum = nonNull.every(
    (v) => typeof v === 'number' && Number.isFinite(v),
  );
  if (allNum) return median(nonNull as number[]);

  const allStr = nonNull.every((v) => typeof v === 'string');
  if (allStr) return mostFrequent(nonNull as string[]);

  const allBool = nonNull.every((v) => typeof v === 'boolean');
  if (allBool) return mostFrequent(nonNull as boolean[]);

  const allObj = nonNull.every(
    (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
  );
  if (allObj) {
    const keys = new Set<string>();
    for (const o of nonNull) {
      for (const k of Object.keys(o as Record<string, unknown>)) keys.add(k);
    }
    const merged: Record<string, unknown> = {};
    for (const k of keys) {
      merged[k] = aggregateValue(
        nonNull.map((o) => (o as Record<string, unknown>)[k]),
      );
    }
    return merged;
  }

  // Mixed types or arrays → take last non-null (preserves existing behavior).
  return nonNull[nonNull.length - 1];
};

// ─── P1.2 (V34.1) — Training metrics helpers ────────────────────────────────

/**
 * Map Gemini sharpness verdict to a 0..10 quality score.
 * 'sharp' is the canonical good value ; 'soft' is acceptable but lower ;
 * 'motion_blur' / 'out_of_focus' should already have been rejected upstream
 * by the P0.2 quality gate but are mapped to 0 defensively.
 */
export const SHARPNESS_QUALITY_MAP: Record<string, number> = {
  sharp: 10,
  soft: 6,
  motion_blur: 0,
  out_of_focus: 0,
};

export function sharpnessToScore(sharpness: string | null | undefined): number | null {
  if (!sharpness) return null;
  const score = SHARPNESS_QUALITY_MAP[sharpness];
  return typeof score === 'number' ? score : null;
}

/** Distinct framings considered for full diversity (1.0 coverage). */
export const TARGET_ANGLE_COUNT = 4;

/**
 * Combine quality_avg (0..10) + angle_coverage diversity into a [0, 1]
 * training readiness score.
 *
 *   readiness = 0.6 × (quality_avg / 10) + 0.4 × (unique_angles / TARGET_ANGLE_COUNT)
 *
 * Caps each component at 1 before weighting so users with > TARGET_ANGLE_COUNT
 * unique framings cannot push above 1.
 */
export function computeTrainingReadiness(
  qualityAvg: number,
  angleCoverage: Record<string, number> | null | undefined,
): number {
  const qualityClamped = Math.max(0, Math.min(10, qualityAvg)) / 10;
  const angles = angleCoverage ?? {};
  const uniqueAngles = Object.keys(angles).filter((k) => (angles[k] ?? 0) > 0).length;
  const diversity = Math.min(1, uniqueAngles / TARGET_ANGLE_COUNT);
  return Math.min(1, qualityClamped * 0.6 + diversity * 0.4);
}

/**
 * Update rolling quality average. Plain (n × oldAvg + newScore) / (n + 1) — no
 * windowed history (existing scalar pattern stays the same shape).
 */
export function updateRollingAverage(
  oldAvg: number,
  newSample: number,
  oldCount: number,
): number {
  if (oldCount <= 0) return newSample;
  return (oldAvg * oldCount + newSample) / (oldCount + 1);
}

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
      .select('id, user_id, name, is_default, detected_skin_tone, detected_gender, detected_age_group, recent_detections, reference_photo_url, reference_photo_storage_path, style_reference_url, style_reference_prompt, total_photos_analyzed, confidence_score, quality_score, consecutive_drift_blocks, character_lock_enabled, gdpr_consent_given, markers_jsonb, style_matrix, reference_photos, quality_metrics, dedup_hashes, training_readiness_score, angle_coverage, quality_avg, last_used_at');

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
  /**
   * P1.2 (V34.1) — Gemini sharpness verdict for the input photo. Mapped to a
   * numeric quality score and folded into the rolling quality_avg.
   * Values : 'sharp' | 'soft' | 'motion_blur' | 'out_of_focus' | undefined.
   * Optional : older callers omit it → metrics are skipped, no DB drift.
   */
  sharpness?: string | null;
  /**
   * P1.2 (V34.1) — Gemini detected_framing (e.g. 'CLOSEUP', 'MEDIUM_SHOT',
   * 'FULL_SHOT'). Used to increment angle_coverage counts so the UI can
   * recommend the missing angles ("add a 3/4 profile") in P1.7.
   */
  detectedFraming?: string | null;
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
  /**
   * P1.2 (V34.1) — rolling mean of accepted-photo sharpness scores (0..10).
   * Independent from total_photos_analyzed (which is upload completion).
   * Undefined → caller did not pass sharpness → no DB write for this field.
   */
  newQualityAvg?: number;
  /**
   * P1.2 (V34.1) — counts of detected_framing values across accepted photos.
   * Drives qualitative recommendations (P1.7) like "add a 3/4 profile".
   */
  newAngleCoverage?: Record<string, number>;
  /**
   * P1.2 (V34.1) — derived [0, 1] readiness combining quality_avg + angle
   * diversity. Distinct from confidence_score (which is upload completion).
   */
  newTrainingReadinessScore?: number;
  /**
   * P1.1 (V34.1) — touch last_used_at on every accepted training update.
   * Powers the RGPD cleanup cron (P1.9). ISO 8601 string.
   */
  newLastUsedAt?: string;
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
  const { character, geminiDetection, freshMarkersJsonb, sharpness, detectedFraming } = input;

  // V32.10 + P0.6 (V34.1) — merge freshly-extracted persona markers with
  // previously persisted markers_jsonb.
  // Strategy :
  //   - distinctive_marks   → union by (type+region+precision) [unchanged]
  //   - phenotypic / cephalometric / body_morphology :
  //       window not full (n<MEMORY_WINDOW=5) → last-write-wins (ramp-up)
  //       window full                          → field-level aggregation
  //                                              (median for numbers,
  //                                               majority vote for strings,
  //                                               recursive for nested objects)
  // Window is stored INSIDE markers_jsonb._history (no migration required).
  // Anti-drift gain : 1 outlier in 5 snapshots no longer flips the persona
  // (drift exposure 37.5% → ~5% per audit AUDIT_CHARACTER_TRAINING_PIPELINE).
  const mergedMarkersJsonb: Record<string, unknown> | null = (() => {
    const existing = character.markers_jsonb as Record<string, unknown> | null | undefined;
    if (!freshMarkersJsonb) return existing ?? null;
    const fresh = freshMarkersJsonb;

    // distinctive_marks : existing union+dedup (correct, NOT touched per plan v3)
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

    // P0.6 — Append fresh snapshot to rolling window (kept inside markers_jsonb).
    type MarkerSnapshot = {
      phenotypic: unknown;
      cephalometric: unknown;
      body_morphology: unknown;
      ts: string;
    };
    const rawHistory = (existing?._history as unknown);
    const existingHistory: MarkerSnapshot[] = Array.isArray(rawHistory)
      ? (rawHistory as MarkerSnapshot[]).slice()
      : [];
    const freshSnapshot: MarkerSnapshot = {
      phenotypic: fresh.phenotypic ?? null,
      cephalometric: fresh.cephalometric ?? null,
      body_morphology: fresh.body_morphology ?? null,
      ts: new Date().toISOString(),
    };
    existingHistory.push(freshSnapshot);
    while (existingHistory.length > MEMORY_WINDOW) existingHistory.shift();

    let resolvedPhenotypic: unknown;
    let resolvedCephalometric: unknown;
    let resolvedBodyMorphology: unknown;
    if (existingHistory.length < MEMORY_WINDOW) {
      // Ramp-up : preserve last-write-wins (existing behavior under MEMORY_WINDOW samples).
      resolvedPhenotypic = fresh.phenotypic ?? existing?.phenotypic ?? null;
      resolvedCephalometric = fresh.cephalometric ?? existing?.cephalometric ?? null;
      resolvedBodyMorphology = fresh.body_morphology ?? existing?.body_morphology ?? null;
    } else {
      // Window full : field-level aggregation kicks in.
      resolvedPhenotypic = aggregateValue(existingHistory.map((s) => s.phenotypic));
      resolvedCephalometric = aggregateValue(existingHistory.map((s) => s.cephalometric));
      resolvedBodyMorphology = aggregateValue(existingHistory.map((s) => s.body_morphology));
    }

    return {
      phenotypic: resolvedPhenotypic,
      cephalometric: resolvedCephalometric,
      distinctive_marks: mergedMarks,
      body_morphology: resolvedBodyMorphology,
      _history: existingHistory,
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

  // P1.2 (V34.1) — Training metrics : rolling quality_avg + angle_coverage +
  // derived training_readiness_score. Only updates when caller passed
  // sharpness/framing (analyze-image character_training mode). Older callers
  // omit them → metrics stay undefined → persist helper skips those fields.
  const oldCount = character.total_photos_analyzed ?? 0;
  const sharpnessScore = sharpnessToScore(sharpness);
  const newQualityAvg = sharpnessScore !== null
    ? updateRollingAverage(character.quality_avg ?? 0, sharpnessScore, oldCount)
    : undefined;

  let newAngleCoverage: Record<string, number> | undefined;
  if (detectedFraming) {
    const previous = (character.angle_coverage ?? {}) as Record<string, number>;
    newAngleCoverage = { ...previous };
    newAngleCoverage[detectedFraming] = (newAngleCoverage[detectedFraming] ?? 0) + 1;
  }

  const newTrainingReadinessScore =
    (newQualityAvg !== undefined || newAngleCoverage !== undefined)
      ? computeTrainingReadiness(
        newQualityAvg ?? character.quality_avg ?? 0,
        newAngleCoverage ?? character.angle_coverage ?? {},
      )
      : undefined;

  const newLastUsedAt = new Date().toISOString();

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
    newQualityAvg,
    newAngleCoverage,
    newTrainingReadinessScore,
    newLastUsedAt,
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

    // P1.2 (V34.1) — Persist training metrics. Each field is conditional on
    // the engine having computed it (older callers omit sharpness/framing →
    // these stay undefined → DB column keeps its previous value).
    if (result.newQualityAvg !== undefined) {
      updates.quality_avg = result.newQualityAvg;
    }
    if (result.newAngleCoverage !== undefined) {
      updates.angle_coverage = result.newAngleCoverage;
    }
    if (result.newTrainingReadinessScore !== undefined) {
      updates.training_readiness_score = result.newTrainingReadinessScore;
    }
    if (result.newLastUsedAt !== undefined) {
      updates.last_used_at = result.newLastUsedAt;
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
