// ═══════════════════════════════════════════════════════════════════════════
// P0 — REFINEMENT PRECISION ANCHOR (v32.3)
// ═══════════════════════════════════════════════════════════════════════════
// Root cause H+J fix: faithfulEngine's STABILITY LOCK says "IDENTICAL" without
// knowing the actual sub-score value. granularDiagnostic has all 16 current
// sub-scores but none of those values reach the prompt.
//
// v32.3 — FLUX/Kontext hybrid, 8-section structure:
//   1. SURGICAL EDIT BRIEF         — concise framing, no scores
//   2. PRIMARY VISUAL TARGET       — concrete visual instruction, no scores
//   3. SECONDARY VISUAL TARGETS    — optional, visual language
//   4. GLOBAL PRESERVATION RULES   — always present, score-independent
//   5. PRESERVE EXISTING STRENGTHS — top 6 by score, provider-friendly labels
//   6. SCORE ANCHORS               — primary + secondary targets (numeric)
//   7. SOFT STABILITY FLOORS       — top 6 by score, formal labels + numeric floors
//   8. FAILURE CONDITION
//
// v32.3 changes vs v32.2:
//   - Stability floors capped to MAX_STABILITY_FLOORS = 6 (sort desc, take top 6)
//   - PRESERVE section uses provider-friendly visual labels, not scoring labels
//   - GLOBAL PRESERVATION RULES section: always-on, score-independent invariants
//   - SCORE ANCHORS and SOFT STABILITY FLOORS are now separate blocks
//   - SURGICAL EDIT BRIEF shortened (GLOBAL PRESERVATION RULES covers specifics)
//
// v32.1 semantics preserved:
//   - Primary = mandatory, secondary = optional
//   - Floor = current - 0.3 (soft tolerance)
//   - Floor threshold: score >= 7.0 only
//
// Additive only — faithfulEngine, signatureBlend, sacred files untouched.
// Injection: after buildFaithfulPrompt(), before Fusion Bridge (v18.11 quarantine).
// ═══════════════════════════════════════════════════════════════════════════

import { ALL_SUBSCORE_KEYS } from './signatureBlend.ts';

// Mirrors COMPARATIVE_GOAL_MAP in enhance-image/index.ts and getStabilityList() in signatureBlend.ts.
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

// Provider-friendly visual labels for the PRESERVE EXISTING STRENGTHS section.
// Describes each quality in terms an image editing model can act on directly —
// distinct from the formal scoring labels used in SCORE ANCHORS / SOFT STABILITY FLOORS.
const SUBKEY_TO_VISUAL_LABEL: Record<string, string> = {
  osteological:    'facial structure and facial proportions',
  feature_fidelity:'recognizable facial features',
  skin_texture:    'natural skin texture and realism',
  skin_tone:       'natural skin tone',
  lighting_match:  'lighting direction and scene lighting',
  background_logic:'background coherence and scene logic',
  outfit_coherence:'clothing consistency',
  mood_alignment:  'mood and atmosphere',
  color_harmony:   'color palette and tone harmony',
  depth_bokeh:     'depth and subject-background separation',
  composition:     'crop, framing, and composition',
  visual_pop:      'visual presence and contrast',
  sharpness:       'natural subject clarity',
  denoise_quality: 'clean natural detail without plastic smoothing',
  exposure:        'exposure and brightness balance',
  resolution:      'fine detail and resolution',
};

// Concrete visual editing instructions per goal — readable without scores.
// Used in the visual sections for FLUX Kontext and diffusion editors.
const GOAL_TO_VISUAL_INSTRUCTION: Record<string, string> = {
  fix_osteological:     'keep bone structure, jaw line, and skull proportions exactly as in the parent image; do not alter facial geometry',
  fix_feature_fidelity: 'preserve facial feature accuracy — eyes, nose, mouth, ears — exactly as in the parent image; no identity drift',
  fix_skin_texture:     'subtly improve skin realism and texture consistency without plastic smoothing, identity drift, or facial structure changes',
  fix_skin_tone:        'correct skin color balance and consistency while preserving the original lighting direction and facial features',
  fix_lighting_match:   'align light direction and intensity with the scene environment; keep shadows realistic and proportional to the subject',
  fix_background_logic: 'improve background coherence with the subject — depth, environment perspective, and object placement consistency',
  fix_outfit_coherence: 'improve clothing detail realism and consistency with the scene light and perspective; no style change',
  fix_mood_alignment:   'align emotional tone and atmosphere with the intended mood without changing the color palette or composition',
  fix_color_harmony:    'slightly harmonize color temperature and tones while preserving the existing palette, style, and mood direction',
  fix_depth_bokeh:      'slightly increase subject-background separation with natural lens depth and realistic bokeh; keep the subject sharp and the composition unchanged',
  fix_composition:      'refine framing, balance, and visual flow without repositioning the subject or cropping key elements',
  fix_visual_pop:       'increase local contrast and subject presence subtly without oversaturation, global restying, or mood change',
  fix_sharpness:        'improve perceived sharpness on the subject naturally without halos, oversharpening artifacts, or artificial texture',
  fix_denoise:          'reduce noise and grain naturally while preserving fine detail and texture; avoid plastic smoothing or blurring',
  fix_exposure:         'gently improve brightness, face readability, and exposure balance without flattening shadows or changing the mood',
  fix_resolution:       'increase fine detail and perceived resolution on the subject without generating artificial texture or edge halos',
};

// Always-present global invariants — these preservation rules apply regardless of score threshold.
// Never depends on granularDiagnostic; always injected.
const GLOBAL_PRESERVATION_RULES =
  `GLOBAL PRESERVATION RULES — apply regardless of targets:\n` +
  `  • Preserve face identity, recognizable features, and facial structure.\n` +
  `  • Preserve pose, crop, and composition.\n` +
  `  • Preserve background coherence and scene logic.\n` +
  `  • Preserve lighting direction and color palette.\n` +
  `  • Preserve overall mood and parent aesthetic direction.`;

// Only protect criteria that are already reasonably strong.
const FLOOR_STRENGTH_THRESHOLD = 7.0;

// Soft tolerance: allow minimal local adjustment to reach the primary target.
const FLOOR_TOLERANCE = 0.3;

// Target improvement goal = current + increment, capped at 9.0.
const TARGET_GOAL_INCREMENT = 1.0;

// Cap stability floors and preserve entries to keep the anchor concise for diffusion providers.
const MAX_STABILITY_FLOORS = 6;

type GranularDiagnostic = Record<string, { score?: number; subScores?: Record<string, number> } | undefined>;

function getSubScore(diag: GranularDiagnostic, cat: string, sub: string): number | undefined {
  const val = diag[cat]?.subScores?.[sub];
  return typeof val === 'number' ? val : undefined;
}

/**
 * P0 v32.3 — Build a hybrid visual + score anchor block for faithful refinement prompts.
 *
 * Appended after buildFaithfulPrompt() and before the Fusion Bridge.
 * Returns '' if granularDiagnostic is absent or no usable sub-scores found.
 *
 * Section order:
 *   1. SURGICAL EDIT BRIEF        — no scores, visual framing
 *   2. PRIMARY VISUAL TARGET      — concrete instruction for primary goal
 *   3. SECONDARY VISUAL TARGETS   — optional, visual language
 *   4. GLOBAL PRESERVATION RULES  — always present, score-independent
 *   5. PRESERVE EXISTING STRENGTHS — top 6 by score, provider-friendly labels
 *   6. SCORE ANCHORS              — primary + secondary targets only
 *   7. SOFT STABILITY FLOORS      — top 6 by score, formal labels + numbers
 *   8. FAILURE CONDITION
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

  // ── PRIMARY ──────────────────────────────────────────────────────────────
  const primaryScore = getSubScore(diag, primaryMapping.cat, primaryMapping.sub);
  if (primaryScore === undefined) return '';

  const primaryGoal = Math.min(9.0, parseFloat((primaryScore + TARGET_GOAL_INCREMENT).toFixed(1)));
  const primaryVisualInstruction = GOAL_TO_VISUAL_INSTRUCTION[refinementGoal] ?? primaryMapping.label;

  // ── SECONDARIES ──────────────────────────────────────────────────────────
  const targetSubKeys = new Set([primaryMapping.sub]);
  const secondaryVisualLines: string[] = [];
  const secondaryScoreLines: string[] = [];

  for (const sg of secondaryGoals ?? []) {
    const m = GOAL_TO_MAPPING[sg.goal];
    if (!m) continue;
    targetSubKeys.add(m.sub);
    const current = getSubScore(diag, m.cat, m.sub);
    if (current === undefined) continue;
    const goal = Math.min(9.0, parseFloat((current + TARGET_GOAL_INCREMENT).toFixed(1)));
    secondaryVisualLines.push(`  • ${m.label} — ${GOAL_TO_VISUAL_INSTRUCTION[sg.goal] ?? m.label}`);
    secondaryScoreLines.push(`  • ${m.label}: ${current.toFixed(1)}/10 → improve toward ≥${goal.toFixed(1)}`);
  }

  // ── STABILITY FLOORS: collect, sort, cap ──────────────────────────────────
  // Only protect criteria scoring >= threshold and not targeted.
  // Sort by score descending (stable: preserves ALL_SUBSCORE_KEYS order for ties).
  // Cap at MAX_STABILITY_FLOORS to keep the anchor concise.
  const eligibleFloors: Array<{
    sub: string; label: string; visualLabel: string; current: number; floor: number;
  }> = [];

  for (const sub of ALL_SUBSCORE_KEYS) {
    if (targetSubKeys.has(sub)) continue;
    const cat = SUBKEY_TO_CAT[sub];
    if (!cat) continue;
    const current = getSubScore(diag, cat, sub);
    if (current === undefined || current < FLOOR_STRENGTH_THRESHOLD) continue;
    const floor = parseFloat(Math.max(0, current - FLOOR_TOLERANCE).toFixed(1));
    eligibleFloors.push({
      sub,
      label: SUBKEY_TO_LABEL[sub] ?? sub,
      visualLabel: SUBKEY_TO_VISUAL_LABEL[sub] ?? sub,
      current,
      floor,
    });
  }

  eligibleFloors.sort((a, b) => b.current - a.current);
  const topFloors = eligibleFloors.slice(0, MAX_STABILITY_FLOORS);

  const preserveLines = topFloors.map(f => `  • Keep ${f.visualLabel} stable.`);
  const floorLines = topFloors.map(
    f => `  • ${f.label}: ${f.current.toFixed(1)}/10 → preserve around ≥${f.floor.toFixed(1)}`
  );

  // ── ASSEMBLE ──────────────────────────────────────────────────────────────
  const parts: string[] = ['📍 REFINEMENT PRECISION ANCHOR [v32.3]'];

  // 1. Surgical edit brief — visual-first, no scores
  parts.push(
    `SURGICAL EDIT BRIEF — highest priority:\n` +
    `This is a targeted refinement, not a full regeneration.\n` +
    `Improve only the primary weakness below.\n` +
    `Make the smallest visual change necessary to reach the primary target.\n` +
    `Do not globally restyle the image.`
  );

  // 2. Primary visual target
  parts.push(`PRIMARY VISUAL TARGET:\n  • ${primaryMapping.label} — ${primaryVisualInstruction}`);

  // 3. Secondary visual targets (optional)
  if (secondaryVisualLines.length > 0) {
    parts.push(
      `SECONDARY VISUAL TARGETS — optional, improve only if safe for the primary target and parent strengths:\n` +
      secondaryVisualLines.join('\n')
    );
  }

  // 4. Global preservation rules (always present, score-independent)
  parts.push(GLOBAL_PRESERVATION_RULES);

  // 5. Preserve existing strengths (top 6, provider-friendly visual labels)
  if (preserveLines.length > 0) {
    parts.push(`PRESERVE EXISTING STRENGTHS — top strengths to protect:\n${preserveLines.join('\n')}`);
  }

  // 6. Score anchors — primary + secondary targets (no floors here)
  const scoreAnchorParts: string[] = [
    'SCORE ANCHORS — internal guidance:',
    `Primary target:\n  • ${primaryMapping.label}: ${primaryScore.toFixed(1)}/10 → aim for meaningful improvement toward ≥${primaryGoal.toFixed(1)}`,
  ];
  if (secondaryScoreLines.length > 0) {
    scoreAnchorParts.push(`Secondary targets (apply only if safe):\n${secondaryScoreLines.join('\n')}`);
  }
  parts.push(scoreAnchorParts.join('\n\n'));

  // 7. Soft stability floors (top 6, formal labels + numeric floors)
  if (floorLines.length > 0) {
    parts.push(
      `SOFT STABILITY FLOORS — top strengths with score anchors (current − 0.3 tolerance):\n` +
      floorLines.join('\n')
    );
  }

  // 8. Failure condition
  parts.push('FAILURE CONDITION: primary target showing zero improvement suggests the pass was not surgical enough.');

  return parts.join('\n\n');
}
