/**
 * Tests — characterLockEngine (C2 LOT 1)
 *
 * Couverture obligatoire (plan.txt Test C) :
 *   - 3 détections contradictoires → profil reste stable via mode majoritaire (window=5)
 *   - Anti-Drift universel (skin radical + gender flip + age gap)
 *   - Compteurs E2 (auto-disable) + E5 (reset)
 *   - computeConfidence aligned avec formule audit AXE 1
 *
 * Run : deno test supabase/functions/_shared/characterLockEngine_test.ts --allow-env --allow-read --allow-net=none
 */

import {
  assertEquals,
  assert,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";

import {
  applyMajorityVote,
  checkAntiDrift,
  computeConfidence,
  computeUpdateAfterAnalysis,
  sharpnessToScore,
  updateRollingAverage,
  computeTrainingReadiness,
  SHARPNESS_QUALITY_MAP,
  TARGET_ANGLE_COUNT,
  RADICAL_PAIRS_SKIN,
  GENDER_FLIP_BLOCKED,
  MEMORY_WINDOW,
  DRIFT_AUTO_DISABLE_THRESHOLD,
  DRIFT_RESET_THRESHOLD,
  CONFIDENCE_ACTIVATION_THRESHOLD,
  type CharacterRow,
  type RecentDetection,
} from "./characterLockEngine.ts";

// ─── Constants validation ───────────────────────────────────────────────────

Deno.test("MEMORY_WINDOW is 5 (aligned with audit AXE 1)", () => {
  assertEquals(MEMORY_WINDOW, 5);
});

Deno.test("CONFIDENCE_ACTIVATION_THRESHOLD is 0.3 (BE↔BE alignment)", () => {
  assertEquals(CONFIDENCE_ACTIVATION_THRESHOLD, 0.3);
});

Deno.test("RADICAL_PAIRS_SKIN extended to 8 pairs (was 4 in audit)", () => {
  assertEquals(RADICAL_PAIRS_SKIN.length, 8);
});

Deno.test("GENDER_FLIP_BLOCKED covers both directions", () => {
  assertEquals(GENDER_FLIP_BLOCKED.length, 2);
});

// ─── computeConfidence alignment with V32.8 linear formula ──────────────────
// V32.8 Persona Sovereignty (audit AXE A) — replaced the V1 plateau formula
// `min(1, max(1/n, 1/MEMORY_WINDOW) × n × 0.2)` with the simpler linear
// `min(1, n × 0.05)`. Saturation now at n=20 instead of n=25.

Deno.test("computeConfidence: n=0 → 0", () => {
  assertEquals(computeConfidence(0), 0);
});

Deno.test("computeConfidence: n=5 → 0.25 (V32.8 linear)", () => {
  const c = computeConfidence(5);
  assert(Math.abs(c - 0.25) < 0.001, `expected 0.25, got ${c}`);
});

Deno.test("computeConfidence: n=8 → 0.40 > 0.3 (passes activation threshold)", () => {
  const c = computeConfidence(8);
  assert(c > CONFIDENCE_ACTIVATION_THRESHOLD);
  assert(Math.abs(c - 0.4) < 0.001, `expected 0.40, got ${c}`);
});

Deno.test("computeConfidence: n=20 → 1.0 (V32.8 saturation point)", () => {
  assertEquals(computeConfidence(20), 1);
});

Deno.test("computeConfidence: n=25 → 1.0 (clamped past saturation)", () => {
  assertEquals(computeConfidence(25), 1);
});

// ─── Anti-Drift universal coverage ──────────────────────────────────────────

Deno.test("Anti-Drift skin: very_light → dark = blocked (radical pair)", () => {
  const r = checkAntiDrift(
    { detected_skin_tone: "very_light" },
    { detected_skin_tone: "dark" },
  );
  assertEquals(r.blocked, true);
  assertEquals(r.reason, "skin_radical");
});

Deno.test("Anti-Drift skin: medium → very_dark = blocked (extended pair)", () => {
  const r = checkAntiDrift(
    { detected_skin_tone: "medium" },
    { detected_skin_tone: "very_dark" },
  );
  assertEquals(r.blocked, true);
  assertEquals(r.reason, "skin_radical");
});

Deno.test("Anti-Drift skin: light → medium = allowed (1 step)", () => {
  const r = checkAntiDrift(
    { detected_skin_tone: "light" },
    { detected_skin_tone: "medium" },
  );
  assertEquals(r.blocked, false);
});

Deno.test("Anti-Drift gender: female → male = blocked (flip)", () => {
  const r = checkAntiDrift(
    { detected_gender: "female" },
    { detected_gender: "male" },
  );
  assertEquals(r.blocked, true);
  assertEquals(r.reason, "gender_flip");
});

Deno.test("Anti-Drift gender: same gender = allowed", () => {
  const r = checkAntiDrift(
    { detected_gender: "female" },
    { detected_gender: "female" },
  );
  assertEquals(r.blocked, false);
});

Deno.test("Anti-Drift age: child → senior = blocked (gap = 4 > 2)", () => {
  const r = checkAntiDrift(
    { detected_age_group: "child" },
    { detected_age_group: "senior" },
  );
  assertEquals(r.blocked, true);
  assertEquals(r.reason, "age_radical_gap");
});

Deno.test("Anti-Drift age: adult → senior = allowed (gap = 1)", () => {
  const r = checkAntiDrift(
    { detected_age_group: "adult" },
    { detected_age_group: "senior" },
  );
  assertEquals(r.blocked, false);
});

Deno.test("Anti-Drift age: teen → senior = blocked (gap = 3 > 2)", () => {
  const r = checkAntiDrift(
    { detected_age_group: "teen" },
    { detected_age_group: "senior" },
  );
  assertEquals(r.blocked, true);
  assertEquals(r.reason, "age_radical_gap");
});

// ─── Majority-vote algorithm (AXE 1 fix) ────────────────────────────────────

Deno.test("Majority-vote: under MEMORY_WINDOW (n<5) — falls back to detected", () => {
  const result = applyMajorityVote(
    { detected_skin_tone: "light", detected_gender: "female", detected_age_group: "adult" },
    { detected_skin_tone: "medium", detected_gender: "female", detected_age_group: "adult" },
    [
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-01T00:00:00Z" },
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-02T00:00:00Z" },
    ],
  );
  // Window after append = 3 entries < MEMORY_WINDOW → falls back to detected
  assertEquals(result.appliedSource, "gemini");
  assertEquals(result.resolved.skin, "medium");
});

Deno.test("Majority-vote: at MEMORY_WINDOW (n=5) — uses majority", () => {
  // 4 historical "light" + 1 new outlier "medium" → majority = "light"
  const result = applyMajorityVote(
    { detected_skin_tone: "light" },
    { detected_skin_tone: "medium" },
    [
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-01T00:00:00Z" },
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-02T00:00:00Z" },
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-03T00:00:00Z" },
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-04T00:00:00Z" },
    ],
  );
  assertEquals(result.appliedSource, "majority");
  assertEquals(result.resolved.skin, "light"); // outlier rejected
});

Deno.test("Majority-vote: rolling window truncates to MEMORY_WINDOW", () => {
  const recent: RecentDetection[] = Array.from({ length: 7 }, (_, i) => ({
    skin: "light",
    gender: "female",
    age: "adult",
    ts: `2026-01-0${i + 1}T00:00:00Z`,
  }));
  const result = applyMajorityVote(
    { detected_skin_tone: "light" },
    { detected_skin_tone: "medium" },
    recent,
  );
  // After append + truncation, window must be exactly MEMORY_WINDOW
  assertEquals(result.newRecentDetections.length, MEMORY_WINDOW);
});

// ─── Test C plan.txt — 3 contradictory detections → stable profile ──────────

Deno.test("PLAN.TXT TEST C: 3 contradictory detections — profile remains stable on majority", () => {
  // Setup: profile is "female adult medium" with 4 consistent historical detections.
  // Then 3 contradictory detections arrive in a row : "male senior dark".
  // Expected : Anti-Drift blocks the gender flip + skin radical + age radical gap
  // → profile STAYS "female adult medium" — confidence unchanged (no successful update).

  const baseHistory: RecentDetection[] = [
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-01T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-02T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-03T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-04T00:00:00Z" },
  ];

  let character: CharacterRow = {
    id: "test-char-1",
    user_id: "test-user-1",
    name: "Marie",
    is_default: true,
    detected_skin_tone: "medium",
    detected_gender: "female",
    detected_age_group: "adult",
    recent_detections: baseHistory,
    total_photos_analyzed: 4,
    confidence_score: 0.16,
    quality_score: 0,
    consecutive_drift_blocks: 0,
    character_lock_enabled: true,
    gdpr_consent_given: true,
  };

  // 3 contradictory detections in a row
  for (let i = 1; i <= 3; i++) {
    const result = computeUpdateAfterAnalysis({
      character,
      geminiDetection: {
        detected_skin_tone: "very_dark",
        detected_gender: "male",
        detected_age_group: "senior",
      },
    });

    // ASSERTION: Anti-Drift must block (skin_radical OR gender_flip OR age_radical_gap)
    assert(result.driftResult.blocked, `Contradictory detection #${i} must be blocked by Anti-Drift`);

    // ASSERTION: profile markers must NOT change
    assertEquals(result.resolvedMarkers.detected_skin_tone, "medium", `Skin must stay "medium" after contradictory detection #${i}`);
    assertEquals(result.resolvedMarkers.detected_gender, "female", `Gender must stay "female" after contradictory detection #${i}`);
    assertEquals(result.resolvedMarkers.detected_age_group, "adult", `Age must stay "adult" after contradictory detection #${i}`);

    // ASSERTION: total_photos_analyzed must NOT increment (blocked update doesn't count)
    assertEquals(result.newTotalPhotos, character.total_photos_analyzed, `Photos count must not increment on blocked detection #${i}`);

    // ASSERTION: consecutive_drift_blocks must increment
    assertEquals(result.newConsecutiveDriftBlocks, i, `Drift counter must reach ${i} after detection #${i}`);

    // EUREKA E2 (auto-disable at threshold 3)
    if (i >= DRIFT_AUTO_DISABLE_THRESHOLD) {
      assert(result.shouldAutoDisable, `EUREKA E2 must fire at counter=${i}`);
    }

    // EUREKA E5 (reset at threshold 5)
    if (i >= DRIFT_RESET_THRESHOLD) {
      assert(result.shouldReset, `EUREKA E5 must fire at counter=${i}`);
    }

    // Simulate persist
    character = {
      ...character,
      consecutive_drift_blocks: result.newConsecutiveDriftBlocks,
    };
  }
});

Deno.test("EUREKA E2 + E5: counters trigger at correct thresholds", () => {
  let character: CharacterRow = {
    id: "test-char-2",
    user_id: "test-user-2",
    name: "Test",
    is_default: false,
    detected_skin_tone: "light",
    detected_gender: "male",
    detected_age_group: "young_adult",
    recent_detections: [],
    total_photos_analyzed: 10,
    confidence_score: 0.4,
    quality_score: 0,
    consecutive_drift_blocks: 0,
    character_lock_enabled: true,
    gdpr_consent_given: true,
  };

  // 5 contradictory radicals in a row
  for (let i = 1; i <= 5; i++) {
    const r = computeUpdateAfterAnalysis({
      character,
      geminiDetection: { detected_skin_tone: "very_dark" }, // radical
    });
    assert(r.driftResult.blocked);
    if (i >= DRIFT_AUTO_DISABLE_THRESHOLD) assert(r.shouldAutoDisable);
    if (i >= DRIFT_RESET_THRESHOLD) assert(r.shouldReset);
    character = { ...character, consecutive_drift_blocks: r.newConsecutiveDriftBlocks };
  }
});

Deno.test("Successful (non-blocked) update resets consecutive_drift_blocks to 0", () => {
  const character: CharacterRow = {
    id: "test-char-3",
    user_id: "test-user-3",
    name: "Test",
    is_default: false,
    detected_skin_tone: "light",
    detected_gender: "female",
    detected_age_group: "adult",
    recent_detections: [
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-01T00:00:00Z" },
      { skin: "light", gender: "female", age: "adult", ts: "2026-01-02T00:00:00Z" },
    ],
    total_photos_analyzed: 2,
    confidence_score: 0.2,
    quality_score: 0,
    consecutive_drift_blocks: 2, // 2 prior blocks
    character_lock_enabled: true,
    gdpr_consent_given: true,
  };

  // Consistent detection — not blocked
  const r = computeUpdateAfterAnalysis({
    character,
    geminiDetection: {
      detected_skin_tone: "light",
      detected_gender: "female",
      detected_age_group: "adult",
    },
  });

  assertEquals(r.driftResult.blocked, false);
  assertEquals(r.newConsecutiveDriftBlocks, 0); // reset!
});

// ─── P0.6 (V34.1) — Markers aggregation : last-write-wins → median + majority ──

const baselinePhenotypic = {
  face_shape: 'oval',
  jawline: 'defined',
  skin: { fitzpatrick: 'III', ita: 30, undertone: 'warm' },
};

const outlierPhenotypic = {
  face_shape: 'square',
  jawline: 'soft',
  skin: { fitzpatrick: 'V', ita: 10, undertone: 'cool' },
};

const baseCharForMarkers = (history: Array<Record<string, unknown>> = []): CharacterRow => ({
  id: "test-markers",
  user_id: "test-user-markers",
  name: "Markers Test",
  is_default: true,
  detected_skin_tone: "medium",
  detected_gender: "female",
  detected_age_group: "adult",
  recent_detections: [
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-01T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-02T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-03T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-04T00:00:00Z" },
    { skin: "medium", gender: "female", age: "adult", ts: "2026-01-05T00:00:00Z" },
  ],
  total_photos_analyzed: 5,
  confidence_score: 0.25,
  quality_score: 0,
  consecutive_drift_blocks: 0,
  character_lock_enabled: true,
  gdpr_consent_given: true,
  markers_jsonb: history.length > 0 ? { _history: history } : null,
});

Deno.test("P0.6 T1 — Window not full (n<MEMORY_WINDOW): preserves last-write-wins (ramp-up)", () => {
  // Empty history → snapshot 1 of 5 → fresh wins
  const r = computeUpdateAfterAnalysis({
    character: baseCharForMarkers([]),
    geminiDetection: {
      detected_skin_tone: "medium",
      detected_gender: "female",
      detected_age_group: "adult",
    },
    freshMarkersJsonb: { phenotypic: baselinePhenotypic },
  });
  const merged = r.newMarkersJsonb as Record<string, unknown>;
  assertEquals(merged.phenotypic, baselinePhenotypic, "Ramp-up: fresh wins");
  const history = merged._history as Array<Record<string, unknown>>;
  assertEquals(history.length, 1, "History grows by 1");
});

Deno.test("P0.6 T2 (plan critical) — Window full + 1 outlier diluted (drift 37.5% → ~5%)", () => {
  // Pre-fill history with 4 baseline snapshots ; outlier becomes the 5th
  const fourBaseline = Array(4).fill(null).map((_, i) => ({
    phenotypic: baselinePhenotypic,
    cephalometric: null,
    body_morphology: null,
    ts: `2026-01-0${i + 1}T00:00:00Z`,
  }));
  const r = computeUpdateAfterAnalysis({
    character: baseCharForMarkers(fourBaseline),
    geminiDetection: {
      detected_skin_tone: "medium",
      detected_gender: "female",
      detected_age_group: "adult",
    },
    freshMarkersJsonb: { phenotypic: outlierPhenotypic }, // ← the outlier
  });
  const merged = r.newMarkersJsonb as Record<string, unknown>;
  const phen = merged.phenotypic as Record<string, unknown>;

  // P0.6 acceptance : majority vote on strings — baseline wins 4 vs outlier 1
  assertEquals(phen.face_shape, "oval", "Majority face_shape must be baseline (4/5)");
  assertEquals(phen.jawline, "defined", "Majority jawline must be baseline (4/5)");

  // P0.6 acceptance : median on numbers — 4× ITA=30 + 1× ITA=10 → median = 30
  const skin = phen.skin as Record<string, unknown>;
  assertEquals(skin.ita, 30, "Median ITA must be baseline (30, not outlier 10)");
  assertEquals(skin.fitzpatrick, "III", "Majority fitzpatrick must be baseline");
  assertEquals(skin.undertone, "warm", "Majority undertone must be baseline");

  // History must be capped at MEMORY_WINDOW
  const history = merged._history as Array<Record<string, unknown>>;
  assertEquals(history.length, MEMORY_WINDOW, `History must be capped at ${MEMORY_WINDOW}`);
});

Deno.test("P0.6 T3 — History bounded : oldest snapshot dropped (FIFO)", () => {
  // Pre-fill with MEMORY_WINDOW snapshots, marker A=oldest. Adding fresh A=youngest.
  const oldestMarker = { tag: "OLDEST" };
  const otherMarker = { tag: "RECENT" };
  const history = [
    { phenotypic: oldestMarker, cephalometric: null, body_morphology: null, ts: "2026-01-01" },
    { phenotypic: otherMarker, cephalometric: null, body_morphology: null, ts: "2026-01-02" },
    { phenotypic: otherMarker, cephalometric: null, body_morphology: null, ts: "2026-01-03" },
    { phenotypic: otherMarker, cephalometric: null, body_morphology: null, ts: "2026-01-04" },
    { phenotypic: otherMarker, cephalometric: null, body_morphology: null, ts: "2026-01-05" },
  ];
  const r = computeUpdateAfterAnalysis({
    character: baseCharForMarkers(history),
    geminiDetection: {
      detected_skin_tone: "medium",
      detected_gender: "female",
      detected_age_group: "adult",
    },
    freshMarkersJsonb: { phenotypic: { tag: "NEWEST" } },
  });
  const merged = r.newMarkersJsonb as Record<string, unknown>;
  const newHistory = merged._history as Array<Record<string, unknown>>;
  assertEquals(newHistory.length, MEMORY_WINDOW);
  // OLDEST must have been dropped
  const tags = newHistory.map((s) => (s.phenotypic as Record<string, unknown>).tag);
  assert(!tags.includes("OLDEST"), `Oldest snapshot must be dropped (FIFO). Got tags: ${tags.join(",")}`);
  assert(tags.includes("NEWEST"), `Newest snapshot must be in history. Got tags: ${tags.join(",")}`);
});

Deno.test("P0.6 T4 — distinctive_marks union+dedup unchanged (per plan v3 'NOT touched')", () => {
  const r = computeUpdateAfterAnalysis({
    character: {
      ...baseCharForMarkers([]),
      markers_jsonb: {
        distinctive_marks: [
          { type: 'mole', position: { region: 'left_cheek', precision: 'center' } },
        ],
      },
    },
    geminiDetection: {
      detected_skin_tone: "medium",
      detected_gender: "female",
      detected_age_group: "adult",
    },
    freshMarkersJsonb: {
      distinctive_marks: [
        { type: 'mole', position: { region: 'left_cheek', precision: 'center' } }, // duplicate
        { type: 'scar', position: { region: 'forehead', precision: 'left' } },     // new
      ],
    },
  });
  const merged = r.newMarkersJsonb as Record<string, unknown>;
  const marks = merged.distinctive_marks as Array<Record<string, unknown>>;
  assertEquals(marks.length, 2, "Union+dedup: 1 old + 1 new (duplicate removed)");
});

// ─── P1.8 — Training metrics (sharpnessToScore / updateRollingAverage / computeTrainingReadiness) ───

Deno.test("P1.8 sharpnessToScore — sharp → 10", () => {
  assertEquals(sharpnessToScore("sharp"), 10);
});

Deno.test("P1.8 sharpnessToScore — soft → 6", () => {
  assertEquals(sharpnessToScore("soft"), 6);
});

Deno.test("P1.8 sharpnessToScore — motion_blur → 0", () => {
  assertEquals(sharpnessToScore("motion_blur"), 0);
});

Deno.test("P1.8 sharpnessToScore — out_of_focus → 0", () => {
  assertEquals(sharpnessToScore("out_of_focus"), 0);
});

Deno.test("P1.8 sharpnessToScore — null → null", () => {
  assertEquals(sharpnessToScore(null), null);
});

Deno.test("P1.8 sharpnessToScore — undefined → null", () => {
  assertEquals(sharpnessToScore(undefined), null);
});

Deno.test("P1.8 sharpnessToScore — SHARPNESS_QUALITY_MAP covers 4 values", () => {
  assertEquals(Object.keys(SHARPNESS_QUALITY_MAP).length, 4);
});

Deno.test("P1.8 updateRollingAverage — first sample (oldCount=0) returns sample", () => {
  assertEquals(updateRollingAverage(0, 8, 0), 8);
});

Deno.test("P1.8 updateRollingAverage — standard case (avg=6, sample=10, n=4) → 6.8", () => {
  const result = updateRollingAverage(6, 10, 4);
  assertEquals(Math.round(result * 10) / 10, 6.8);
});

Deno.test("P1.8 updateRollingAverage — converges correctly over 3 samples", () => {
  let avg = updateRollingAverage(0, 10, 0); // 10
  avg = updateRollingAverage(avg, 6, 1);    // 8
  avg = updateRollingAverage(avg, 6, 2);    // 22/3 ≈ 7.33
  assertEquals(Math.round(avg * 100) / 100, 7.33);
});

Deno.test("P1.8 computeTrainingReadiness — perfect quality + 4 angles = 1.0", () => {
  const coverage = { CLOSEUP: 3, MEDIUM_SHOT: 2, FULL_SHOT: 2, THREE_QUARTER: 1 };
  assertEquals(computeTrainingReadiness(10, coverage), 1.0);
});

Deno.test("P1.8 computeTrainingReadiness — zero quality + 4 angles = 0.4", () => {
  const coverage = { CLOSEUP: 1, MEDIUM_SHOT: 1, FULL_SHOT: 1, THREE_QUARTER: 1 };
  assertEquals(computeTrainingReadiness(0, coverage), 0.4);
});

Deno.test("P1.8 computeTrainingReadiness — perfect quality + 0 angles = 0.6", () => {
  assertEquals(computeTrainingReadiness(10, {}), 0.6);
});

Deno.test("P1.8 computeTrainingReadiness — null coverage treated as empty", () => {
  assertEquals(computeTrainingReadiness(10, null), 0.6);
});

Deno.test("P1.8 computeTrainingReadiness — TARGET_ANGLE_COUNT is 4", () => {
  assertEquals(TARGET_ANGLE_COUNT, 4);
});

Deno.test("P1.8 computeTrainingReadiness — >4 unique angles still caps diversity at 1.0", () => {
  const coverage = { A: 1, B: 1, C: 1, D: 1, E: 1, F: 1 };
  assertEquals(computeTrainingReadiness(10, coverage), 1.0);
});

Deno.test("P1.8 computeUpdateAfterAnalysis — motion_blur sharpness degrades quality_avg (score=0)", () => {
  const base: CharacterRow = {
    id: 'c1', user_id: 'u1', name: 'Test', is_default: false,
    total_photos_analyzed: 4,
    confidence_score: 0.5,
    quality_score: 0,
    character_lock_enabled: true,
    gdpr_consent_given: true,
    quality_avg: 10,          // perfect average before motion_blur photo
    training_readiness_score: 0.9,
    angle_coverage: { CLOSEUP: 2 },
    dedup_hashes: [],
    consecutive_drift_blocks: 0,
    recent_detections: null,
    markers_jsonb: null,
    style_matrix: null,
    reference_photo_url: null,
    reference_photo_storage_path: null,
    reference_photos: [],
  };
  const r = computeUpdateAfterAnalysis({
    character: base,
    geminiDetection: { detected_skin_tone: 'medium', detected_gender: 'female', detected_age_group: 'adult' },
    sharpness: 'motion_blur',  // score = 0 → degrades avg
    detectedFraming: 'CLOSEUP',
  });
  // (10×4 + 0) / 5 = 8
  assert(r.newQualityAvg !== undefined, "newQualityAvg should be computed");
  assertEquals(Math.round((r.newQualityAvg ?? 0) * 10) / 10, 8.0);
});

Deno.test("P1.8 computeUpdateAfterAnalysis — undefined sharpness → newQualityAvg undefined (no DB write)", () => {
  const base: CharacterRow = {
    id: 'c2', user_id: 'u1', name: 'Test2', is_default: false,
    total_photos_analyzed: 3,
    confidence_score: 0.4,
    quality_score: 0,
    character_lock_enabled: true,
    gdpr_consent_given: true,
    quality_avg: 7,
    consecutive_drift_blocks: 0,
    recent_detections: null,
    markers_jsonb: null,
    style_matrix: null,
    reference_photo_url: null,
    reference_photo_storage_path: null,
    reference_photos: [],
  };
  const r = computeUpdateAfterAnalysis({
    character: base,
    geminiDetection: { detected_skin_tone: null, detected_gender: null, detected_age_group: null },
    // sharpness omitted → metrics not updated
  });
  assertEquals(r.newQualityAvg, undefined, "no sharpness → newQualityAvg undefined");
});
