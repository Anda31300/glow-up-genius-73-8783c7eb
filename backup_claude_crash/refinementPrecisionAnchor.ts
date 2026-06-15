// ═══════════════════════════════════════════════════════════════════════════
// P0 — REFINEMENT PRECISION ANCHOR (v32.1)
// ═══════════════════════════════════════════════════════════════════════════
// Root cause H+J fix: faithfulEngine's STABILITY LOCK says "IDENTICAL" without
// knowing the actual sub-score value it is protecting. granularDiagnostic has
// all 16 current sub-scores but they never reach the prompt.
//
// This utility builds a compact anchor block injected AFTER buildFaithfulPrompt()
// and BEFORE the Fusion Bridge (v18.11 quarantine preserved):
//
//   PRIMARY TARGET:    mandatory focus — aim for meaningful improvement
//   SECONDARY TARGETS: optional — improve only if achievable without harming primary or parent strengths
//   STABILITY FLOORS:  protect strong criteria (score >= 7.0) with a soft floor (current - 0.3)
//                      — not a hard freeze, allows minimal local adjustment for the primary target
//
// v32.1 corrections vs v32.0:
//   - Primary / secondary targets separated (primary = mandatory, secondary = optional)
//   - Stability floors softened: floor = current - 0.3, wording uses "preserve around"
//   - Floor threshold: only criteria scoring >= 7.0 are protected (weak criteria excluded)
//   - Hard "zero regression tolerated" wording removed
//
// Additive only — faithfulEngine, signatureBlend, sacred files untouched.
// ═══════════════════════════════════════════════════════════════════════════

import { ALL_SUBSCORE_KEYS } from './signatureBlend.ts';

// Mirrors the COMPARATIVE_GOAL_MAP in enhance-image/index.ts (P1 block)
// and the goalToSubKey() logic from signatureBlend.ts getStabilityList().
const GOAL_TO_MAPPING: Record<string, { cat: string; sub: string; label: string }> = {
  fix_osteological:     { cat: 'identity',   sub: 'osteological',    label: 'Osteological Accuracy' },
  fix_feature_fidelity: { cat: 'identity',   sub: 'feature_fidelity', label: 'Feature Fidelity' },
  fix_skin_texture:     { cat: 'identity',   sub: 'skin_texture',     label: 'Skin Texture' },
  fix_skin_tone:        { cat: 'identity',   sub: 'skin_tone',        label: 'Skin Tone' },
  fix_lighting_match:   { cat: 'theme',      sub: 'lighting_match',   label: 'Lighting Match' },
  fix_background_logic: { cat: 'theme',      sub: 'background_logic', label: 'Background Logic' },
  fix_outfit_coherence: { cat: 'theme',      sub: 'outfit_coherence', label: 'Outfit Coherence' },
  fix_mood_alignment:   { cat: 'theme',      sub: 'mood_alignment',   label: 'Mood Alignment' },
  fix_color_harmony:    { cat: 'aesthetics', sub: 'color_harmony',    label: 'Color Harmony' },
  fix_depth_bokeh:      { cat: 'aesthetics', sub: 'depth_bokeh',      label: 'Depth & Bokeh' },
  fix_composition:      { cat: 'aesthetics', sub: 'composition',      label: 'Composition' },
  fix_visual_pop:       { cat: 'aesthetics', sub: 'visual_pop',       label: 'Visual Pop' },
  fix_sharpness:        { cat: 'technical',  sub: 'sharpness',        label: 'Sharpness' },
  fix_denoise:          { cat: 'technical',  sub: 'denoise_quality',  label: 'Denoise Quality' },
  fix_exposure:         { cat: 'technical',  sub: 'exposure',         label: 'Exposure' },
  fix_resolution:       { cat: 'technical',  sub: 'resolution',       label: 'Resolution' },
};

const SUBKEY_TO_CAT: Record<string, string> = {
  osteological: 'identity', feature_fidelity: 'identity', skin_texture: 'identity', skin_tone: 'identity',
  lighting_match: 'theme',  background_logic: 'theme',    outfit_coherence: 'theme', mood_alignment: 'theme',
  color_harmony: 'aesthetics', depth_bokeh: 'aesthetics', composition: 'aesthetics', visual_pop: 'aesthetics',
  sharpness: 'technical',   denoise_quality: 'technical', exposure: 'technical',    resolution: 'technical',
};

const SUBKEY_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.values(GOAL_TO_MAPPING).map(m => [m.sub, m.label])
);

// Only protect criteria that are already reasonably strong.
// Weak criteria are not "parent strengths" worth protecting.
const FLOOR_STRENGTH_THRESHOLD = 7.0;

// Soft tolerance: allow minimal local adjustment to reach the primary target.
// Prevents the hard "never change anything else" failure mode.
const FLOOR_TOLERANCE = 0.3;

// Target improvement goal = current + increment, capped at 9.0.
const TARGET_GOAL_INCREMENT = 1.0;

type GranularDiagnostic = Record<string, { score?: number; subScores?: Record<string, number> } | undefined>;

function getSubScore(diag: GranularDiagnostic, cat: string, sub: string): number | undefined {
  const val = diag[cat]?.subScores?.[sub];
  return typeof val === 'number' ? val : undefined;
}

/**
 * P0 v32.1 — Build a compact surgical anchor block for faithful refinement prompts.
 *
 * Appended after buildFaithfulPrompt() and before the Fusion Bridge.
 * Returns '' if granularDiagnostic is absent or no usable sub-scores found.
 *
 * Behavior:
 *   - Primary target: mandatory focus, strong improvement language
 *   - Secondary targets: optional, opportunistic, "improve toward" language
 *   - Stability floors: only strong criteria (>= 7.0), soft floor (current - 0.3)
 *   - No hard freeze, no "never change" constraints
 */
export function buildRefinementPrecisionAnchor(
  refinementGoal: string,
  secondaryGoals: Array<{ goal: string; score: number; diagnosis: string }> | null | undefined,
  granularDiagnostic: unknown,
): string {
  if (!granularDiagnostic || typeof granularDiagnostic !== 'object') return '';
  const diag = granularDiagnostic as GranularDiagnostic;

  const primaryMapping = GOAL_TO_MAPPING[refinementGoal];
  if (!primaryMapping) return '';

  // ── PRIMARY TARGET ──────────────────────────────────────────────────────
  const primaryScore = getSubScore(diag, primaryMapping.cat, primaryMapping.sub);
  if (primaryScore === undefined) return '';
  const primaryGoal = Math.min(9.0, parseFloat((primaryScore + TARGET_GOAL_INCREMENT).toFixed(1)));
  const primaryLine = `  • ${primaryMapping.label}: ${primaryScore.toFixed(1)}/10 → aim for meaningful improvement toward ≥${primaryGoal.toFixed(1)}`;

  // ── SECONDARY TARGETS ───────────────────────────────────────────────────
  const targetSubKeys = new Set([primaryMapping.sub]);
  const secondaryLines: string[] = [];

  for (const sg of secondaryGoals ?? []) {
    const m = GOAL_TO_MAPPING[sg.goal];
    if (!m) continue;
    targetSubKeys.add(m.sub);
    const current = getSubScore(diag, m.cat, m.sub);
    if (current === undefined) continue;
    const goal = Math.min(9.0, parseFloat((current + TARGET_GOAL_INCREMENT).toFixed(1)));
    secondaryLines.push(`  • ${m.label}: ${current.toFixed(1)}/10 → improve toward ≥${goal.toFixed(1)}`);
  }

  // ── STABILITY FLOORS ────────────────────────────────────────────────────
  // Only protect criteria that are already strong (>= FLOOR_STRENGTH_THRESHOLD).
  // Floor = current - FLOOR_TOLERANCE to allow minimal local adjustment.
  const floorLines: string[] = [];

  for (const sub of ALL_SUBSCORE_KEYS) {
    if (targetSubKeys.has(sub)) continue;
    const cat = SUBKEY_TO_CAT[sub];
    if (!cat) continue;
    const current = getSubScore(diag, cat, sub);
    if (current === undefined || current < FLOOR_STRENGTH_THRESHOLD) continue;
    const floor = parseFloat(Math.max(0, current - FLOOR_TOLERANCE).toFixed(1));
    const label = SUBKEY_TO_LABEL[sub] ?? sub;
    floorLines.push(`  • ${label}: ${current.toFixed(1)}/10 → preserve around ≥${floor.toFixed(1)}`);
  }

  // ── ASSEMBLE ─────────────────────────────────────────────────────────────
  const parts: string[] = ['📍 REFINEMENT PRECISION ANCHOR [v32.1]'];

  parts.push(`PRIMARY TARGET — mandatory focus:\n${primaryLine}`);

  if (secondaryLines.length > 0) {
    parts.push(
      `SECONDARY TARGETS — optional, only if achievable without harming the primary target or parent strengths:\n${secondaryLines.join('\n')}`
    );
  }

  if (floorLines.length > 0) {
    parts.push(
      `STABILITY FLOORS — preserve parent strengths while allowing minimal local adjustment if required to improve the primary target:\n${floorLines.join('\n')}`
    );
  }

  parts.push('FAILURE CONDITION: primary target showing zero improvement suggests the pass was not surgical enough.');

  return parts.join('\n\n');
}
