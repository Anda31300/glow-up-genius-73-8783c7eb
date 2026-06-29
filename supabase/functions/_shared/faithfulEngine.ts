/** Extracted from promptGenerator.ts - Faithful Engine */

import type { SignatureBlendResult } from './signatureBlend.ts';
import { WEAKNESS_VOCABULARY, TECHNICIAN_WEAKNESS_AFFINITY, getDerivativeZonePriority, getWeightTier, getStabilityList } from './signatureBlend.ts';
import { buildDerivativeContract, buildWeightReminderEnd } from './derivativeBlender.ts';
import type { TechnicianType } from './signatureBlend.ts';
import { ANTI_MOIRE_GUARD } from './universalMatrix.ts';
import { buildFaithfulDerivativeContext } from './contextualDerivatives.ts';

// ═══════════════════════════════════════════════════════════════════════════════
// 🛡️ FAITHFUL ENGINE v8.0 - GREENFIELD ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════════════════
// Single Source of Truth for FAITHFUL mode prompt generation.
// Encapsulates ALL Faithful logic: Locks, Lighting, Zone System, Context.
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Faithful Engine input parameters
 */
export interface FaithfulEngineParams {
  variantIndex: number;
  signatureBlend: SignatureBlendResult;
  coherentPrompt: string;
  intensity: 'subtle' | 'balanced' | 'intense';
  skinTone?: string;
  category: string;
  subCategory?: string;     // v8.0.19: For SCENE_LOCK conditional logic (focus area)
  framingType?: string;     // v8.0.19: For SCENE_LOCK - only applies to Full Image framing
  recipeContext?: string;   // v8.0 GREENFIELD: Gemini recipe-specific instruction
  // 🎯 v9.6 PRO TOOLS
  targetAspectRatio?: 'original' | '1:1' | '4:5' | '9:16' | '16:9';
  originalAspectRatio?: string;  // Detected from image (e.g., "3:4", "16:9")
  removalPoints?: Array<{ x: number; y: number; id: string }>;  // Magic Eraser points
  // 👥 v9.6.8 GROUP DEBLUR
  personCount?: number;      // Number of people in image (from Gemini)
  isBlurrySource?: boolean;  // True if image has blur/motion blur/out of focus
  // 📸 v10.15 FIX: Source image framing for intelligent outpainting scaling
  detected_framing?: string; // From Gemini: EXTREME_CLOSEUP | CLOSEUP | MEDIUM_SHOT | FULL_BODY | LONG_SHOT
  // 🔬 QUANTUM SCORING v2.0: Refinement parameters for corrective passes
  isRefinement?: boolean;
  refinementGoal?: string;  // 'recover_identity' | 'fix_skin_texture' | 'fix_blur' | 'fix_lighting' | etc.
  refinementDiagnosis?: string;  // Human-readable diagnosis explaining the issue
  /** v25.1: Multi-criteria refinement — secondary goals from top 3 weakest */
  secondaryRefinementGoals?: Array<{ goal: string; score: number; diagnosis: string }>;
  // 🎨 v12.9.15: Master Canvas flag for anti-frame instructions
  masterCanvasUsed?: boolean;  // True if image was pre-processed by Master Canvas
  // 🔬 v18.1: Faithful Derivative Context Engine (étage 2.5)
  derivative?: string;                       // Primary derivative name (e.g. "LinkedIn")
  derivativeWeights?: Record<string, number>; // Multi-derivative weights (e.g. {LinkedIn: 70, Dating: 30})
}

/**
 * 🛡️ BUILD FAITHFUL PROMPT v8.0 - THE GUARDIAN
 *
 * Generates a complete, self-contained prompt for FAITHFUL mode.
 * Encapsulates ALL protective logic that was previously scattered in enhance-image/index.ts.
 *
 * Architecture:
 * 1. BIOMETRIC_LOCK (Osteological + Iris Pigment)
 * 2. CLOTHING_LOCK (Hue + Luminance preservation)
 * 3. SKIN_PROTECTION (CIE Lab ethnic preservation)
 * 4. LIGHTING_LOGIC (V4 Purist vs V1-V3 Studio)
 * 5. ZONE_SYSTEM (signatureBlend.philosophy + technicalDirectives)
 * 6. CONTEXT (coherentPrompt from Gemini)
 *
 * @param params - All required parameters for Faithful mode
 * @returns Complete, sanitized prompt string ready for AI generation
 */
export function buildFaithfulPrompt(params: FaithfulEngineParams): string {
  let { variantIndex, signatureBlend, coherentPrompt, intensity, skinTone, category, subCategory, framingType, recipeContext, targetAspectRatio, originalAspectRatio, removalPoints, personCount, isBlurrySource, detected_framing, isRefinement, refinementGoal, refinementDiagnosis, secondaryRefinementGoals, masterCanvasUsed, derivative, derivativeWeights } = params;

  // 📸 v10.15 FIX: Log detected_framing for debugging outpainting scaling
  if (detected_framing) {
    console.log(`[FaithfulEngine] 📸 v10.15: Source framing detected: "${detected_framing}" | Target: "${subCategory || framingType}"`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 QUANTUM SCORING v2.0: CORRECTIVE PASS PROTOCOLS
  // ═══════════════════════════════════════════════════════════════════════════
  // When isRefinement=true, we inject special directives based on the refinementGoal
  // These override normal behavior to surgically fix the identified issue
  let correctivePassBlock = '';

  if (isRefinement && refinementGoal) {
    console.log(`[FaithfulEngine] 🔬 REFINEMENT MODE ACTIVATED: Goal="${refinementGoal}"`);
    console.log(`[FaithfulEngine] 🔬 Diagnosis: "${refinementDiagnosis || 'No diagnosis provided'}"`);

    switch (refinementGoal) {
      // ═══════════════════════════════════════════════════════════════════════════
      // 📊 IDENTITY PROTOCOLS (Priority 1-4) - Biometric Integrity
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_osteological':
        // 🔒 BONE GEOMETRY RESTORATION - Skull structure recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: OSTEOLOGICAL STRUCTURE]
CRITICAL DIRECTIVE: Restore facial bone geometry - THIS IS HIGHEST PRIORITY.
DIAGNOSIS: ${refinementDiagnosis || 'Bone structure distortion detected'}

BIOMETRIC_LOCK = MAXIMUM RIGIDITY
- RESTORE EXACT skull shape from source image
- JAW: Match original mandible angle and width precisely
- CHEEKBONES: Preserve zygomatic arch position exactly
- FOREHEAD: Maintain frontal bone contour
- CHIN: Lock mentum shape - no elongation, no rounding
- Do NOT baby-face. Do NOT round. Do NOT soften bone structure.

PHYSICS: Bone does NOT morph. Bone is RIGID.
EXECUTION PRIORITY: Osteological accuracy > All other improvements
`;
        break;

      case 'fix_feature_fidelity':
        // 🔒 FACIAL FEATURE RESTORATION - Proportions recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: FEATURE FIDELITY]
CRITICAL DIRECTIVE: Restore facial feature proportions exactly.
DIAGNOSIS: ${refinementDiagnosis || 'Facial features morphed/distorted'}

LANDMARK_LOCK = ACTIVE
- EYES: Restore exact interpupillary distance, eye shape, lid position
- NOSE: Match original bridge width, nostril shape, tip angle
- MOUTH: Preserve lip shape, cupid's bow, commissure position
- EARS: If visible, match ear shape and position exactly

GOLDEN RATIO CHECK:
- Eye-to-eye : Eye-to-chin ratio must match source
- Nose-to-mouth : Mouth-to-chin ratio must match source
- No feature should shift position by more than 1%

EXECUTION PRIORITY: Feature preservation > Enhancement
`;
        break;

      case 'fix_skin_texture':
        // 🔬 TEXTURE RESTORATION - Anti-plasticity protocol
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SKIN TEXTURE]
CRITICAL DIRECTIVE: Restore natural skin texture - NO plastic skin allowed.
DIAGNOSIS: ${refinementDiagnosis || 'Skin over-smoothed/waxy appearance'}

V4_TEXTURE_RESTORER = ACTIVE
- RESTORE natural pore structure visible at normal viewing distance
- RE-INJECT micro-texture: fine lines, natural imperfections
- ANTI-SMOOTHING: Zero blur on skin areas
- Reference: Real skin has pores, fine hairs, natural sebum

TEXTURE_PROJECTION = HIGH FREQUENCY
- Add controlled noise to break plasticity
- Preserve freckles, moles, beauty marks
- Maintain ethnic skin characteristics

EXECUTION PRIORITY: Texture authenticity > Beauty smoothing
`;
        break;

      case 'fix_skin_tone':
        // 🔬 MELANIN CORRECTION - Color cast removal
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SKIN TONE]
CRITICAL DIRECTIVE: Restore accurate skin melanin and remove color cast.
DIAGNOSIS: ${refinementDiagnosis || 'Skin tone inaccurate/color cast detected'}

MELANIN_CALIBRATION = ACTIVE
- MATCH original skin undertone precisely (warm/cool/neutral)
- REMOVE any unnatural color cast (green, magenta, orange)
- PRESERVE ethnic skin characteristics exactly
- WHITE BALANCE: Ensure neutral reference points are neutral

COLOR_SCIENCE:
- Lab color space correction for accurate flesh tones
- Preserve natural skin color variation (cheeks, nose, forehead differ)
- No artificial uniformity - skin has natural color zones

EXECUTION PRIORITY: Skin authenticity > Color stylization
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🎭 THEME PROTOCOLS (Priority 5-8) - Contextual Logic
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_lighting_match':
        // 🔬 SMART RELIGHTING - Subject/Background harmony
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: LIGHTING MATCH]
CRITICAL DIRECTIVE: Harmonize lighting between subject and background.
DIAGNOSIS: ${refinementDiagnosis || 'Subject/background lighting mismatch'}

SMART_RELIGHTING = ACTIVE
- ALIGN primary light direction across entire frame
- MATCH color temperature: subject and background same Kelvin
- HARMONIZE shadow direction and density
- SOFT FILL: Reduce harsh contrast where inappropriate

PHYSICS-BASED:
- Light source direction must be consistent
- Shadow angles must agree across all elements
- Specular highlights must follow same light logic

EXECUTION PRIORITY: Lighting coherence > Dramatic stylization
`;
        break;

      case 'fix_background_logic':
        // 🔬 CONTEXT COHERENCE - Background relevance
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: BACKGROUND LOGIC]
CRITICAL DIRECTIVE: Make background logically coherent with context.
DIAGNOSIS: ${refinementDiagnosis || 'Background incoherent with setting'}

CONTEXT_LOGIC = ACTIVE
- ENSURE background matches intended use case/derivative
- REMOVE anachronistic or incongruent elements
- MAINTAIN spatial logic (indoor/outdoor consistency)
- PERSPECTIVE: Background depth must match subject depth

SEMANTIC_CHECK:
- Professional context → Clean, uncluttered background
- Outdoor context → Natural environment cues
- Indoor context → Appropriate interior elements

EXECUTION PRIORITY: Logical coherence > Visual drama
`;
        break;

      case 'fix_outfit_coherence':
        // 🔬 WARDROBE LOGIC - Clothing context match
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: OUTFIT COHERENCE]
CRITICAL DIRECTIVE: Ensure clothing matches context/setting logically.
DIAGNOSIS: ${refinementDiagnosis || 'Clothing mismatched with context'}

WARDROBE_LOGIC = ACTIVE
- MATCH clothing formality to context (business/casual/formal)
- ENSURE seasonal appropriateness visible
- HARMONIZE clothing colors with background
- MAINTAIN fabric authenticity (no plastic sheen)

CONTEXT_RULES:
- Professional → Crisp, well-fitted attire
- Casual → Relaxed but intentional styling
- Formal → Event-appropriate dress code

EXECUTION PRIORITY: Contextual logic > Fashion enhancement
`;
        break;

      case 'fix_mood_alignment':
        // 🔬 ATMOSPHERE CORRECTION - Emotional coherence
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: MOOD ALIGNMENT]
CRITICAL DIRECTIVE: Align emotional atmosphere with intended context.
DIAGNOSIS: ${refinementDiagnosis || 'Mood/expression misaligned with context'}

MOOD_CALIBRATION = ACTIVE
- MATCH expression to intended use case
- HARMONIZE color grading with desired emotion
- ADJUST atmosphere cues (warmth, energy, calm)
- PRESERVE subject authenticity while aligning mood

EMOTIONAL_TARGETS:
- Professional → Confident, approachable
- Dating → Warm, inviting
- Creative → Expressive, dynamic

EXECUTION PRIORITY: Emotional coherence > Generic improvement
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🎨 AESTHETICS PROTOCOLS (Priority 9-12) - Visual Appeal
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_color_harmony':
        // 🔬 COLOR REGRADING - Palette harmony
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: COLOR HARMONY]
CRITICAL DIRECTIVE: Restore balanced and harmonious color palette.
DIAGNOSIS: ${refinementDiagnosis || 'Colors unbalanced/clashing'}

COLOR_REGRADE = ACTIVE
- RESTORE complementary/analogous color relationships
- FIX clashing hues that distract from subject
- BALANCE saturation across frame (no hot spots)
- NATURAL skin tones maintained as reference anchor

COLOR_THEORY:
- Apply 60-30-10 rule for color distribution
- Ensure color temperature consistency
- Harmonize clothing colors with environment

EXECUTION PRIORITY: Color harmony > Vibrance boost
`;
        break;

      case 'fix_depth_bokeh':
        // 🔬 DEPTH OF FIELD - Bokeh correction
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: DEPTH/BOKEH]
CRITICAL DIRECTIVE: Create realistic depth of field simulation.
DIAGNOSIS: ${refinementDiagnosis || 'Depth/bokeh unrealistic'}

DOF_SIMULATION = ACTIVE
- REALISTIC blur falloff from focal plane
- NATURAL bokeh shape (circular, not harsh edges)
- SUBJECT ISOLATION: Sharp subject, smooth background transition
- NO cardboard cutout effect - gradual depth transition

OPTICAL_PHYSICS:
- Simulate f/2.8 to f/4 portrait lens behavior
- Blur increases with distance from focus plane
- Edge transition should be smooth, not abrupt

EXECUTION PRIORITY: Realistic depth > Aggressive blur
`;
        break;

      case 'fix_composition':
        // 🔬 FRAMING CORRECTION - Professional composition
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: COMPOSITION]
CRITICAL DIRECTIVE: Improve framing and compositional balance.
DIAGNOSIS: ${refinementDiagnosis || 'Composition/framing weak'}

COMPOSITION_RULES = ACTIVE
- Apply rule of thirds for subject placement
- Ensure appropriate headroom (not cut off, not excessive)
- LEAD ROOM: Space in direction subject faces
- BALANCE: Visual weight distributed appropriately

FRAMING_TARGETS:
- Portrait: Eyes on upper third line
- Full body: Proper negative space
- Group: All faces visible and balanced

EXECUTION PRIORITY: Professional framing > Artistic asymmetry
`;
        break;

      case 'fix_visual_pop':
        // 🔬 MICRO-CONTRAST - Visual impact boost
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: VISUAL POP]
CRITICAL DIRECTIVE: Enhance micro-contrast and visual impact.
DIAGNOSIS: ${refinementDiagnosis || 'Image lacks punch/impact'}

PUNCH_ENHANCEMENT = ACTIVE
- MICRO-CONTRAST: Enhance local contrast for definition
- CLARITY: Increase midtone contrast subtly
- VIBRANCE: Boost muted colors without oversaturation
- LUMINOSITY: Optimize tonal range for impact

VISUAL_TARGETS:
- Eyes may have natural catchlight — iris color, iris hue, iris saturation, pupil shape and sclera UNCHANGED; no contact lens effect
- Skin should have natural luminosity
- Colors should feel alive, not flat

EXECUTION PRIORITY: Impact enhancement — IDENTITY PRESERVED. Iris color is IMMUTABLE.
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🔧 TECHNICAL PROTOCOLS (Priority 13-16) - Signal Quality
      // ═══════════════════════════════════════════════════════════════════════════

      case 'fix_sharpness':
        // 🔬 DECONVOLUTION - Sharpness recovery
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: SHARPNESS]
CRITICAL DIRECTIVE: Restore image sharpness and detail clarity.
DIAGNOSIS: ${refinementDiagnosis || 'Motion blur/soft focus detected'}

DECONVOLUTION = ACTIVE (+0.20)
- REVERSE blur introduced by camera shake or previous processing
- RESTORE edge definition especially on facial features
- SMART SHARPEN: Target edges, not noise
- HIGH-PASS injection for fine detail recovery

SHARPNESS_TARGETS:
- Eyes: Iris texture crisp and defined
- Hair: Individual strands visible
- Fabric: Weave pattern distinguishable
- Skin: Natural texture without noise amplification

EXECUTION PRIORITY: Sharpness > Smoothness
`;
        break;

      case 'fix_denoise':
        // 🔬 ARTIFACT REMOVAL - Noise and banding fix
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: DENOISE]
CRITICAL DIRECTIVE: Remove noise, banding, and compression artifacts.
DIAGNOSIS: ${refinementDiagnosis || 'Noise/artifacts detected'}

DENOISE_PROTOCOL = ACTIVE
- REMOVE luminance and chroma noise
- FIX banding in gradients (sky, skin tones)
- ELIMINATE JPEG blocking artifacts
- PRESERVE edge detail while removing noise

ARTIFACT_TARGETS:
- Smooth gradients (no posterization)
- Clean shadow areas (no color noise)
- Preserved detail in textured areas

EXECUTION PRIORITY: Clean signal > Maximum detail
`;
        break;

      case 'fix_exposure':
        // 🔬 DYNAMIC RANGE - Exposure correction
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: EXPOSURE]
CRITICAL DIRECTIVE: Optimize dynamic range and exposure balance.
DIAGNOSIS: ${refinementDiagnosis || 'Exposure issues (clipped highlights/crushed shadows)'}

EXPOSURE_CORRECTION = ACTIVE
- RECOVER clipped highlights (blown whites)
- LIFT crushed shadows (blocked blacks)
- OPTIMIZE midtone contrast
- MAINTAIN natural luminosity range

HDR_TARGETS:
- Highlights: Detail visible in bright areas
- Shadows: Information preserved in dark areas
- Midtones: Proper contrast without flatness

EXECUTION PRIORITY: Balanced exposure > Dramatic contrast
`;
        break;

      case 'fix_resolution':
        // 🔬 DETAIL RESTORATION - Resolution enhancement
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: RESOLUTION]
CRITICAL DIRECTIVE: Restore fine detail and combat upscale artifacts.
DIAGNOSIS: ${refinementDiagnosis || 'Resolution degraded/upscale artifacts'}

DETAIL_RESTORATION = ACTIVE
- REDUCE upscaling artifacts (smoothed details)
- RESTORE high-frequency information
- FIX JPEG/compression detail loss
- ENHANCE fine textures naturally

RESOLUTION_TARGETS:
- Hair: Fine strands visible
- Fabric: Texture pattern clear
- Skin: Pore detail at natural level
- Eyes: Iris structure detailed

EXECUTION PRIORITY: Detail restoration > Artificial sharpening
`;
        break;

      // ═══════════════════════════════════════════════════════════════════════════
      // 🔄 META PROTOCOLS
      // ═══════════════════════════════════════════════════════════════════════════

      case 'general_polish':
      default:
        // 🔬 GENERAL POLISH - Multi-axis minor refinements
        correctivePassBlock = `
[🔬 CORRECTIVE PASS: GENERAL POLISH]
DIRECTIVE: Minor multi-axis refinement for overall quality improvement.
DIAGNOSIS: ${refinementDiagnosis || 'Minor polish requested - score acceptable'}

APPROACH = SUBTLE
- Light color correction if needed
- Minor sharpness touch-up
- Gentle noise reduction
- Micro-contrast for definition
- NO major changes to identity or composition

CONSTRAINTS:
- Identity LOCKED - no facial changes
- Composition LOCKED - no reframing
- Only enhance existing qualities

EXECUTION PRIORITY: Preservation > Enhancement
`;
        break;
    }

    // v29.0 QUANTUM LOCK FOCUS — ANTI-DILUTION: Inject FULL vocab entries (no split).
    // Previous v28.1 used `.split('.')[0]` which silently BROKE entries with numerical periods
    // (f/2.8, f/5.6, 2-8px, a*/b*, CIE Lab). Full vocab ~80-150 chars per technician.
    // V29 adds SECONDARY technician vocab per weakness (aligns with V25.2 original intent).
    // Budget: ~300-400 chars per secondary (PRIMARY + SECONDARY tech sentences + diagnosis).
    if (secondaryRefinementGoals && secondaryRefinementGoals.length > 0) {
      const secondaryBlocks = secondaryRefinementGoals.map((sg, i) => {
        const weaknessKey = sg.goal.replace('fix_', '').toUpperCase();
        const affinity = TECHNICIAN_WEAKNESS_AFFINITY[weaknessKey];

        // v29.0: Inject FULL vocab for PRIMARY + SECONDARY technicians (both, when available)
        const directiveLines: string[] = [];
        if (affinity) {
          const techOrder: TechnicianType[] = ['sculptor', 'colorist', 'optician', 'restorer'];
          const primaryTech = techOrder.find(t => affinity[t] === 'PRIMARY');
          const secondaryTech = techOrder.find(t => affinity[t] === 'SECONDARY');
          if (primaryTech) {
            const vocab = WEAKNESS_VOCABULARY[primaryTech]?.[weaknessKey];
            if (vocab) directiveLines.push(`  [${primaryTech.toUpperCase()} — PRIMARY TECH]: ${vocab}`);
          }
          if (secondaryTech) {
            const vocab = WEAKNESS_VOCABULARY[secondaryTech]?.[weaknessKey];
            if (vocab) directiveLines.push(`  [${secondaryTech.toUpperCase()} — SECONDARY TECH]: ${vocab}`);
          }
        }
        const directiveBlock = directiveLines.length > 0 ? '\n' + directiveLines.join('\n') : '';

        return `[SECONDARY TARGET ${i + 2} — 20% effort]: ${weaknessKey} (${sg.score.toFixed(1)}/10)
  DIAGNOSIS: ${sg.diagnosis}${directiveBlock}`;
      }).join('\n\n');

      correctivePassBlock += `\n\n[🎯 MULTI-CRITERIA REFINEMENT: TOP 3 WEAKNESSES — PRIORITIZED EFFORT]
PRIMARY target (above) receives 60% of corrective budget — FULL vocabulary and precision.
${secondaryBlocks}
Secondary targets receive 20% each — full physical corrections WITHIN primary's framework. Do NOT sacrifice primary for secondaries.`;
      console.log(`[V29 REFINEMENT] 🔬 HIERARCHICAL (full vocab, PRIMARY+SECONDARY tech): ${secondaryRefinementGoals.length} secondary goals — ${secondaryRefinementGoals.map(sg => sg.goal.replace('fix_', '').toUpperCase()).join(', ')}`);
    }

    console.log(`[FaithfulEngine] 🔬 Corrective block injected (${correctivePassBlock.length} chars)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔥 v9.6.10 FORCE BRUTE: HYBRID GROUP DETECTION (INFAILLIBLE)
  // ═══════════════════════════════════════════════════════════════════════════
  const catLowerEarly = (category || '').toLowerCase();
  const subCatLowerEarly = (subCategory || '').toLowerCase();

  // FORCE BRUTE: Multiple detection paths to ensure group logic activates
  const isGroupLogicActive =
    catLowerEarly.includes('group') ||
    catLowerEarly.includes('couple') ||
    catLowerEarly.includes('famille') ||
    catLowerEarly.includes('family') ||
    subCatLowerEarly.includes('group') ||
    subCatLowerEarly.includes('composition') ||
    (personCount && personCount > 1);

  // 👥 v9.6.8: Detect if this is a multi-person image
  const isMultiPerson = (personCount || 1) > 1;
  const effectivePersonCount = personCount || (isGroupLogicActive ? 2 : 1);

  // 🔥 v9.6.10: Clean coherentPrompt for groups - Replace "Preserve" with action verbs
  if (isGroupLogicActive && coherentPrompt) {
    coherentPrompt = coherentPrompt
      .replace(/\bPreserve\b/gi, 'RECONSTRUCT')
      .replace(/\bMaintain\b/gi, 'REPAIR')
      .replace(/\bedge details\b/gi, 'facial features')
      .replace(/\bkeep original\b/gi, 'restore original')
      .replace(/\bas-is\b/gi, 'with enhanced clarity');
    console.log(`[FaithfulEngine] 🔥 v9.6.10: Cleaned "Preserve" vocabulary for GROUP mode`);
  }

  console.log(`[FaithfulEngine] 🛡️ Building FAITHFUL v9.6.12 for Variant ${variantIndex} (${intensity}) | 🔥 GROUP_LOGIC: ${isGroupLogicActive} | 👥 ${effectivePersonCount} person(s) | Blurry: ${isBlurrySource}`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 0a. PRO TOOLS DETECTION - v10.6 FIX SHRINKING BUG
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Compute PRO TOOLS status EARLY because it affects SCENE_GEOMETRY_LOCK
  // v10.6 FIX: Use numerical comparison with 0.01 tolerance to prevent false positives
  // Problem: String comparison "4:5" !== "4:5" could fail due to edge cases
  // Solution: Convert to numerical ratio and compare with tolerance
  // ═══════════════════════════════════════════════════════════════════════════

  // Helper: Convert ratio string (e.g., "4:5") to numerical value (e.g., 0.8)
  const parseRatioToNumber = (ratioStr: string | undefined): number | null => {
    if (!ratioStr || ratioStr === 'original') return null;
    const parts = ratioStr.split(':');
    if (parts.length !== 2) return null;
    const [w, h] = parts.map(Number);
    if (isNaN(w) || isNaN(h) || h === 0) return null;
    return w / h;
  };

  // Helper: Compare two ratios with tolerance
  const ratiosAreEqual = (ratio1: string | undefined, ratio2: string | undefined, tolerance: number = 0.01): boolean => {
    // If either is undefined or 'original', they can't be compared numerically
    if (!ratio1 || !ratio2 || ratio1 === 'original' || ratio2 === 'original') return false;

    // First try exact string match (fastest)
    if (ratio1 === ratio2) return true;

    // Then try numerical comparison with tolerance
    const num1 = parseRatioToNumber(ratio1);
    const num2 = parseRatioToNumber(ratio2);
    if (num1 === null || num2 === null) return false;

    return Math.abs(num1 - num2) < tolerance;
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.7 SYNCHRONISATION: Comparaison de ratios NORMALISÉS uniquement
  // ═══════════════════════════════════════════════════════════════════════════
  // v13.7 FIX: Le mot "original" a été converti en valeur réelle dans index.ts
  // Donc ici on compare TOUJOURS deux ratios numériques (ex: '9:16' vs '1:1')
  // Si les deux sont identiques → needsAspectRatioChange = FALSE → Pas d'outpainting
  // ═══════════════════════════════════════════════════════════════════════════
  const needsAspectRatioChange = Boolean(
    targetAspectRatio &&
    targetAspectRatio !== 'original' &&  // Fallback safety (devrait jamais arriver après v13.7)
    originalAspectRatio &&
    !ratiosAreEqual(targetAspectRatio, originalAspectRatio, 0.01)
  );

  console.log(`[FaithfulEngine] 📐 v13.7 RATIO CHECK: target=${targetAspectRatio}, original=${originalAspectRatio}, needsChange=${needsAspectRatioChange}`);
  const hasRemovalPoints = removalPoints && removalPoints.length > 0;
  const isProToolsActive = needsAspectRatioChange || hasRemovalPoints;

  // ═══════════════════════════════════════════════════════════════════════════
  // v16.2 CATEGORY CLASSIFICATION — Early detection for category-aware gating
  // ═══════════════════════════════════════════════════════════════════════════
  // These variables reuse catLowerEarly (already declared above at v9.6.10 group detection).
  // SCENE_GEOMETRY_LOCK (outpainting), BIOMETRIC_LOCK, IRIS_PROTECTION, CLOTHING_LOCK,
  // and EXPOSURE_EQUALIZER all need category-awareness BEFORE the existing detection at line ~788.
  // ═══════════════════════════════════════════════════════════════════════════
  const isHumanCategoryBio = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLowerEarly.includes(h));
  const isAnimalCategoryEarly = catLowerEarly.includes('pet') || catLowerEarly.includes('animal');
  const isFoodCategoryBio = catLowerEarly.includes('food') || catLowerEarly.includes('cuisine') || catLowerEarly.includes('dish');
  const isLandscapeCategoryEarly = catLowerEarly.includes('nature') || catLowerEarly.includes('landscape') || catLowerEarly.includes('paysage');
  const isArchitectureCategoryEarly = catLowerEarly.includes('architecture') || catLowerEarly.includes('real estate') || catLowerEarly.includes('interior') || catLowerEarly.includes('immobilier');
  const isProductCategoryEarly = catLowerEarly.includes('product') || catLowerEarly.includes('produit') || catLowerEarly.includes('object') || catLowerEarly.includes('tech');
  const isNonLivingCategory = !isHumanCategoryBio && !isAnimalCategoryEarly;

  // ═══════════════════════════════════════════════════════════════════════════
  // 0b. OUTPAINTING_SURGICAL_BLOCK - v10.12 MONOLITHIC (Plan A)
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.12 EVOLUTION: Single Source of Truth for Outpainting
  // This block OVERRIDES all other scene/background locks when active
  //
  // CAS 1: OUTPAINTING → Full surgical block with anatomical extension
  // CAS 2: Magic Eraser only → Surgical removal with subject protection
  // CAS 3: Standard mode → Full scene preservation (default)
  //
  // CRITICAL: When outpainting, this block REPLACES SCENE_LOCK entirely
  // ═══════════════════════════════════════════════════════════════════════════
  let SCENE_GEOMETRY_LOCK = '';

  if (needsAspectRatioChange) {
    // ═══════════════════════════════════════════════════════════════════════
    // 🎥 NATURAL CANVAS INTEGRATION PROTOCOL v16.2 (CATEGORY-AWARE)
    // ═══════════════════════════════════════════════════════════════════════
    // v16.2: Outpainting protocol is now CATEGORY-BRANCHED.
    // Human/Animal get anatomical extensions. Non-living get structural extensions.
    // v12.5: This is a FALLBACK for when Master Canvas fails.
    // ═══════════════════════════════════════════════════════════════════════

    // Shared preamble: seamless blending is universal
    const OUTPAINTING_PREAMBLE = `
NATURAL CANVAS INTEGRATION (v16.2 — ${originalAspectRatio || 'original'} → ${targetAspectRatio}):
MISSION: Expand canvas seamlessly. THIS OVERRIDES ALL OTHER SCENE PRESERVATION RULES.
GLOBAL BLENDING (ZERO TOLERANCE): Original frame boundaries MUST BE INVISIBLE.
No hard edge, seam, or cut line where original pixels end. Transition must be photorealistic.
If original frame is visible, the generation is a FAILURE.`.trim();

    if (isHumanCategoryBio) {
      // ──── HUMAN OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

IDENTITY LOCK: Face and identity are IMMUTABLE. Facial structure, skin texture, expression MUST match source exactly. The person must be INSTANTLY RECOGNIZABLE.
PROPORTIONAL INTEGRATION: Subject scaled naturally in wider frame. Strong visual presence, NOT tiny. Professional framing for ${targetAspectRatio}.
ANATOMICAL RULE: Head-to-body ratio EXACTLY preserved. NO bobblehead, pinhead, stretching. Limb proportions anatomically accurate.
BIOMETRIC EXTENSION: Complete cropped body naturally. Use visible skin tone, muscle structure, body type to generate matching limbs. Clothing continuation with matching fabric texture, drape, folds.
GROUNDING: Generated feet plant realistically with contact shadows. No floating figures.
ENVIRONMENT: Extend background logically from scene cues (architecture, surfaces, lighting). Match perspective, color temperature. ONE SINGLE photograph.`.trim();
    } else if (isAnimalCategoryEarly) {
      // ──── ANIMAL OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

MORPHOLOGY LOCK: Animal breed morphology is IMMUTABLE. Skull type, snout ratio, ear set, coat pattern MUST match source exactly. The animal must be the SAME individual.
PROPORTIONAL INTEGRATION: Animal scaled naturally in wider frame. Strong visual presence in ${targetAspectRatio}.
ANATOMICAL EXTENSION: Complete cropped body naturally. Use visible coat pattern, fur texture, body mass to generate matching limbs/tail. Breed-specific proportions locked.
PAW GROUNDING: Generated paws plant realistically on ground with contact shadows. No floating animals.
ACCESSORY CONTINUATION: If collar/leash/harness visible, extend seamlessly with matching material.
ENVIRONMENT: Extend background logically from scene cues. Match perspective, lighting, surface type. ONE SINGLE photograph.`.trim();
    } else if (isProductCategoryEarly) {
      // ──── PRODUCT OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

PRODUCT INTEGRITY LOCK: Product shape, silhouette, label text, brand colors are IMMUTABLE. Material finish (matte/gloss/satin) preserved exactly.
PROPORTIONAL INTEGRATION: Product scaled naturally in wider frame. Strong visual presence in ${targetAspectRatio}. Commercial hero shot composition.
SURFACE EXTENSION: Extend studio surface/background seamlessly. Match surface material, reflection quality, shadow direction.
SHADOW CONTINUITY: Product shadow, reflection, and caustics extended naturally. Contact shadow on surface preserved.
ENVIRONMENT: Generate coherent studio or contextual background. Match perspective, lighting angle, color temperature. Professional packshot quality.`.trim();
    } else if (isLandscapeCategoryEarly) {
      // ──── NATURE/LANDSCAPE OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

TERRAIN INTEGRITY LOCK: Geological formations, vegetation patterns, water features are IMMUTABLE in the original zone. Horizon line angle preserved.
PROPORTIONAL INTEGRATION: Landscape composition balanced naturally in ${targetAspectRatio}. Key focal points maintain visual weight.
SKY EXTENSION: Extend sky gradient, cloud formations, atmospheric haze seamlessly. Match Rayleigh scattering, luminance gradient.
TERRAIN EXTENSION: Extend ground plane, vegetation, water seamlessly. Match geological texture, foliage density, erosion patterns.
DEPTH CONTINUITY: Atmospheric perspective depth layers extended naturally. Foreground/middle/background relationship preserved.
ENVIRONMENT: All extended zones match source lighting direction, color temperature, weather conditions. ONE SINGLE landscape photograph.`.trim();
    } else if (isArchitectureCategoryEarly) {
      // ──── ARCHITECTURE OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

STRUCTURAL INTEGRITY LOCK: Vanishing points, perspective lines, structural proportions are IMMUTABLE. Vertical/horizontal line precision ±0.5°.
PROPORTIONAL INTEGRATION: Building/space scaled naturally in ${targetAspectRatio}. Architectural presence maintained.
STRUCTURAL EXTENSION: Extend architectural elements coherently. Match building material, window rhythm, facade patterns.
SKY/GROUND EXTENSION: Extend sky and ground plane seamlessly. Match atmosphere, surface material.
MATERIAL CONTINUITY: Extended surfaces match source material properties (wood grain, concrete, glass IOR, metal reflectivity).
ENVIRONMENT: Match perspective, lighting direction, color temperature precisely. Professional architectural photography quality.`.trim();
    } else if (isFoodCategoryBio) {
      // ──── FOOD OUTPAINTING ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

CULINARY INTEGRITY LOCK: Dish plating, ingredient arrangement, garnish placement, sauce distribution are IMMUTABLE in the original zone.
PROPORTIONAL INTEGRATION: Dish presentation balanced naturally in ${targetAspectRatio}. Appetizing visual weight maintained.
SURFACE EXTENSION: Extend table surface, tablecloth, plate edges seamlessly. Match material texture, wood grain, fabric weave.
PROP EXTENSION: Generate coherent surrounding props (cutlery, napkin, glass) matching dining context.
ENVIRONMENT: Match lighting direction, color temperature, ambient warmth. Professional food photography quality.`.trim();
    } else {
      // ──── GENERIC FALLBACK ────
      SCENE_GEOMETRY_LOCK = `${OUTPAINTING_PREAMBLE}

SUBJECT INTEGRITY LOCK: Main subject shape, color, texture, and proportions are IMMUTABLE in the original zone.
PROPORTIONAL INTEGRATION: Subject scaled naturally in ${targetAspectRatio}. Strong visual presence.
ENVIRONMENT: Extend background logically. Match perspective, lighting, color temperature. ONE SINGLE photograph.`.trim();
    }

    console.log(`[FaithfulEngine] 🎥 NATURAL_CANVAS_INTEGRATION v16.2: ACTIVATED (${isHumanCategoryBio ? 'HUMAN' : isAnimalCategoryEarly ? 'ANIMAL' : isProductCategoryEarly ? 'PRODUCT' : isLandscapeCategoryEarly ? 'NATURE' : isArchitectureCategoryEarly ? 'ARCHITECTURE' : isFoodCategoryBio ? 'FOOD' : 'GENERIC'}) | ${originalAspectRatio || 'original'} → ${targetAspectRatio}`);

  } else if (hasRemovalPoints) {
    // CAS 2: MAGIC ERASER ONLY - Surgical removal with protection
    SCENE_GEOMETRY_LOCK = `
OBJECT REMOVAL MODE:
Remove only the marked unwanted elements. Fill with matching background.
The main subject (person, animal, or focal object) stays exactly as photographed.
Everything else in the scene remains identical to the original.`.trim();
    console.log(`[FaithfulEngine] MAGIC_ERASER mode - Surgical removal only`);

  } else {
    // CAS 3: STANDARD MODE - Full scene lock (no Pro Tools)
    // v12.9.15: Add anti-frame instruction if image came from Master Canvas
    const antiFrameClause = masterCanvasUsed
      ? `\nEDGE CONTINUITY: The image edges are seamlessly blended - preserve this continuity. Do NOT create visible borders, frames, or edge artifacts.`
      : '';

    SCENE_GEOMETRY_LOCK = `
SCENE PRESERVATION:
Same background location. Same environment. Same composition.
Do not add or remove any objects from the scene.
Only improve quality: better colors, sharper details, enhanced lighting.${antiFrameClause}`.trim();
    console.log(`[FaithfulEngine] STANDARD mode - Full scene preservation active${masterCanvasUsed ? ' (with anti-frame clause)' : ''}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. BIOMETRIC_LOCK - v9.0.13 SPECIES-AWARE (Human vs Animal)
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Animals were losing identity because human-specific locks
  // (osteological anchors) don't apply to animal morphology
  // ═══════════════════════════════════════════════════════════════════════════
  const catLowerBio = (category || '').toLowerCase();
  const isAnimalCategoryBio = catLowerBio.includes('pet') || catLowerBio.includes('animal');

  // v10.10: Natural language biometric locks
  // ═══════════════════════════════════════════════════════════════════════════
  // v13.3 ÉTAGE -1: IRIS PROTECTION (HIGHEST PRIORITY - Before all other locks)
  // ═══════════════════════════════════════════════════════════════════════════
  const IRIS_PROTECTION = `
STRICT IRIS PROTECTION (ÉTAGE -1 - HIGHEST PRIORITY):
Use ORIGINAL PIXEL COLORS for the eyes. The iris melanin level is IMMUTABLE.
Any eye color change (e.g., Brown to Blue, Green to Brown) is a CRITICAL FAILURE.
Preserve iris pigmentation, pupil shape, and reflection style EXACTLY as in source.
This is NON-NEGOTIABLE - eyes are biometric identifiers.`.trim();

  console.log(`[FaithfulEngine] 👁️ v13.3 IRIS_PROTECTION: INJECTED (ÉTAGE -1)`);

  const ANIMAL_BIOMETRIC_LOCK = `
ANIMAL IDENTITY PROTECTION (FORENSIC GRADE v16.0):
MORPHOLOGICAL LOCK: Preserve EXACT snout length/width ratio, ear shape/set angle, skull dome profile, ocular spacing. Cephalic index LOCKED (brachycephalic >85, mesocephalic 75-85, dolichocephalic <75).
FUR PATTERN LOCK: Markings (spots, stripes, patches, color transitions) are BIOMETRIC EVIDENCE. Pixel-perfect coordinate integrity. A tabby's stripes = fingerprints. Nose leather print = unique identifier.
ANATOMICAL ANCHORS: Spine curvature, limb length ratios, tail set angle, paw size, body mass distribution — ALL IMMUTABLE. Skull-muzzle ratio LOCKED.
POSE FREEZE (ABSOLUTE): Body position, head tilt angle, paw placement, tail position, ear orientation — LOCKED to source coordinates. Zero repositioning.
EYE REALISM: Tapetum lucidum reflection (natural animal eye glow), pupil shape (round/slit) LOCKED. No humanization of animal eyes.
BREED PHENOTYPE LOCK: Do NOT mix breeds. Breed-specific morphology (skull type, ear set, leg proportions) is IMMUTABLE.
SKIN MAPPING EQUIVALENT: Nose leather pigmentation, paw pad color, inner ear coloring — preserve exactly.
TRICHOLOGICAL LOCK: Hair/fur coverage is forensic evidence. If source animal is short-haired → generate NO long fur. If source is hairless breed → preserve hairless.`.trim();

  // v10.10: Natural language biometric lock (single subject)
  const HUMAN_BIOMETRIC_LOCK = `
FACE IDENTITY PROTECTION:
Same face structure. Same bone structure. Facial features unchanged.
The person must be clearly recognizable as the same individual.
DNA LOCK: Zero permission for OSTEOLOGICAL modification (bigonial width, mandibular angle, zygomatic arch, frontal bone, nasal bridge, orbital spacing). Bone structure is a mathematical immutable.
MYOLOGY FREEDOM: Authorized facial muscle movement for natural expression (Zygomaticus major/minor for smile, Orbicularis oculi for eye crinkle, Frontalis for brow raise). Expressions are FREE only if skeletal anchors remain pixel-fixed.
Do not reshape nose, jaw, cheekbones, or eye spacing. Improve skin quality only.
IRIS LOCK: Eye color is IMMUTABLE - preserve original iris melanin.
HAIR COVERAGE LOCK: If source shows bald, shaved, or minimal hair, do NOT generate hair. Hair coverage area is immutable. Scalp visibility must match source exactly.
SKIN MAPPING: Attenuate temporary inflammation (acne, wounds) by 30%, but LOCK permanent biometric markers (moles, freckles, scars) with pixel-perfect coordinate integrity.
BODY INFERENCE: When extending body, interpolate body hair density from facial follicle concentration (brows/beard). Deduce somatotype from neck width and jaw adiposity. Generated limbs must match the physiological type visible in face/neck.`.trim();

  // v16.0 W3.2: CEPHALOMETRIC ANCHORS (Forensic Anthropology Standard)
  const CEPHALOMETRIC_ANCHORS = `
CEPHALOMETRIC ANCHORS (Forensic Anthropology Standard v16.0):
Nasion-Pogonion distance, Gonial angle, Mandibular plane angle — ±1.5° angular tolerance.
Bigonial width (jaw biangular distance) — ±1.5% tolerance, defines jaw width identity.
Interpupillary distance (IPD) — CRITICAL biometric identifier, IMMUTABLE.
Canthal tilt angle — ±2° tolerance, defines eye shape identity.
Facial thirds ratio (trichion-glabella : glabella-subnasale : subnasale-menton) — LOCKED vertical proportions.
Nasal index (width÷height) — ±0.05 tolerance.
TRICHOLOGICAL LOCK: Hair coverage is forensic evidence. If source is bald/shaved → generate NO hair. If receding hairline → preserve exact hairline position.`.trim();

  // v16.0 FLUX UPGRADE: Multi-subject biometric lock for groups/couples
  const MULTI_SUBJECT_BIOMETRIC_LOCK = `
MULTI-SUBJECT IDENTITY PROTECTION (${effectivePersonCount} people — v16.0):
INDIVIDUAL FACE LOCKS: Each person is a DISTINCT biometric entity.
[FACE LOCK — ALL SUBJECTS]: Lock bone structure (mandible angle, zygomatic width, frontal bone curvature), skin tone, iris color, hair texture/color, expression for EACH individual independently.
CEPHALOMETRIC PARITY: Interpupillary distance (IPD), canthal tilt, nasal index, facial thirds ratio — preserved PER SUBJECT with ±2% tolerance.
ZERO CROSS-CONTAMINATION: Do NOT blend features between subjects. Subject A's jaw does NOT influence Subject B.
SPATIAL RELATIONSHIP LOCK: Relative positions, distances, and overlaps between subjects are IMMUTABLE.
EQUAL PROTECTION MANDATE: Background/secondary faces get IDENTICAL identity protection as the primary subject. No degradation by depth.
f/16 DEEP FOCUS: ALL faces must be TACK SHARP regardless of distance from camera. No depth-of-field favoritism.
SKIN TONE INDEPENDENCE: Each subject maintains their OWN skin tone. Do not harmonize/average skin tones across subjects.`.trim();

  // v16.2 FIX: Select biometric lock — NON-LIVING categories get EMPTY
  // (protected by STRUCTURAL_IDENTITY_LOCK or FOOD_PRESERVATION_LOCK instead)
  const BIOMETRIC_LOCK = isAnimalCategoryBio
    ? ANIMAL_BIOMETRIC_LOCK
    : isNonLivingCategory
      ? '' // v16.2: Products/Nature/Architecture/Food have no face/iris/hair/skin
      : isGroupLogicActive
        ? MULTI_SUBJECT_BIOMETRIC_LOCK
        : HUMAN_BIOMETRIC_LOCK;

  if (isAnimalCategoryBio) {
    console.log(`[FaithfulEngine] 🐾 ANIMAL_BIOMETRIC_LOCK v16.0: ACTIVATED for ${category}`);
  } else if (isNonLivingCategory) {
    console.log(`[FaithfulEngine] 🏛️ v16.2 BIOMETRIC_LOCK: SKIPPED for ${category} (non-living — STRUCTURAL_IDENTITY_LOCK handles protection)`);
  } else if (isGroupLogicActive) {
    console.log(`[FaithfulEngine] 👥 MULTI_SUBJECT_BIOMETRIC_LOCK v16.0: ACTIVATED for ${effectivePersonCount} people`);
  } else {
    console.log(`[FaithfulEngine] 🦴 HUMAN_BIOMETRIC_LOCK: ACTIVATED for ${category}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1b. STRUCTURAL_IDENTITY_LOCK v16.0 - Non-Human Subject Protection
  // ═══════════════════════════════════════════════════════════════════════════
  const isLandscapeCategory = catLowerBio.includes('nature') || catLowerBio.includes('landscape') || catLowerBio.includes('paysage');
  const isArchitectureCategory = catLowerBio.includes('architecture') || catLowerBio.includes('real estate') || catLowerBio.includes('interior') || catLowerBio.includes('immobilier');
  const isProductCategory = catLowerBio.includes('product') || catLowerBio.includes('produit') || catLowerBio.includes('object') || catLowerBio.includes('tech');

  let STRUCTURAL_IDENTITY_LOCK = '';
  if (isLandscapeCategory || isArchitectureCategory || isProductCategory) {
    STRUCTURAL_IDENTITY_LOCK = `
STRUCTURAL IDENTITY LOCK (NON-HUMAN SUBJECT v16.0):
GEOMETRY LOCK: Vanishing points, horizon line, vertical lines (±0.5° tolerance), horizontal lines (±0.25° tolerance) — IMMUTABLE geometric anchors.
MATERIAL FIDELITY: Preserve real surface textures (wood grain, stone porosity, metal reflectivity, glass IOR). Do NOT smooth or idealize materials.
SELECTIVE NOISE REDUCTION: Remove digital sensor noise from smooth surfaces (sky, walls, water) while preserving genuine texture detail (bark, gravel, fabric weave).
COLOR FIDELITY: Natural color palette preserved. No over-saturation. CIE Lab deltaE < 5.0 on key surfaces.
COMPOSITION LOCK: Foreground/middle/background spatial layering — IMMUTABLE depth relationships.
PERSPECTIVE INTEGRITY: Lens distortion characteristics preserved. Do NOT correct barrel/pincushion unless source is corrected.
PRODUCT MATERIAL LOCK (if product): Preserve exact material finish (matte/gloss/satin), label text legibility, brand color accuracy.`.trim();
    console.log(`[FaithfulEngine] 🏛️ STRUCTURAL_IDENTITY_LOCK v16.0: ACTIVATED for ${category}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. CLOTHING_LOCK - Hue + Luminance Preservation
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.10: Natural language clothing lock
  const CLOTHING_LOCK = `
OUTFIT PRESERVATION:
Exact original outfit preserved. Same clothing colors and style.
Black stays black, white stays white, colors remain true to original.
Do not change, add, or remove any clothing items. Improve fabric texture only.`.trim();

  // v16.2: ACCESSORY_PRESERVATION - Pet accessories (collar, leash, harness)
  const ACCESSORY_PRESERVATION = `
ACCESSORY PRESERVATION (v16.2):
Preserve any visible pet accessories (collar, leash, harness, bandana, tag) exactly as photographed.
Do not add or remove pet accessories. Accessory colors and materials unchanged.`.trim();

  // v16.2: FOOD_PRESERVATION_LOCK - Culinary fidelity for food categories
  const FOOD_PRESERVATION_LOCK = `
CULINARY FIDELITY (v16.2):
Same dish, same plating geometry, same garnish arrangement.
Preserve original sauce distribution and ingredient placement.
Enhance appetizing quality and color vibrancy only.`.trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 2a. SMART_RESTORATION_LOCK - v10.6 DEBLUR_MODE FIX
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.6 CRITICAL FIX: If image is BLURRY, we must NOT "preserve texture" (= preserve blur)
  // Instead: REGENERATE texture while LOCKING structure (bone, shape, position)
  //
  // TWO MODES:
  // - SHARP IMAGE: Preserve existing texture, enhance quality
  // - BLURRY IMAGE: IGNORE source texture, REGENERATE details, KEEP structure
  // ═══════════════════════════════════════════════════════════════════════════
  const technicalDiagnosisSharpness = signatureBlend?.technicalDirectives?.includes('blur') ||
    (typeof params === 'object' && 'analysisData' in params && ((params as unknown as Record<string, unknown>).analysisData as Record<string, Record<string, string>> | undefined)?.technical_diagnosis?.sharpness);

  // Detect if source image is blurry from various signals
  const sharpnessSignal = (coherentPrompt || '').toLowerCase();
  const isBlurryFromPrompt = sharpnessSignal.includes('blur') ||
    sharpnessSignal.includes('soft focus') ||
    sharpnessSignal.includes('out of focus') ||
    sharpnessSignal.includes('flou') ||
    sharpnessSignal.includes('unfocused') ||
    sharpnessSignal.includes('motion blur');

  // v9.6.8: Combine BOTH blur detection methods (param from Gemini + prompt analysis)
  const isBlurrySourceFinal = isBlurrySource || isBlurryFromPrompt;

  // v10.11: SEMANTIC COMPRESSION - Telegraphic style
  // v10.12: GROUP-AWARE DEBLUR - Multi-face deep focus for group photos
  // v9.6.10: Use isGroupLogicActive (FORCE BRUTE detection from top of function)
  const catLowerForGroup = (category || '').toLowerCase();
  const isGroupCategory = isGroupLogicActive; // Use the FORCE BRUTE detection

  // 🛡️ v10.2: POLYMORPHIC DEBLUR - Category-aware restoration terminology
  const isAnimalCategoryDeblur = catLowerForGroup.includes('pet') || catLowerForGroup.includes('animal');
  const isFoodCategoryDeblur = catLowerForGroup.includes('food') || catLowerForGroup.includes('cuisine') || catLowerForGroup.includes('dish');
  const isProductCategoryDeblur = catLowerForGroup.includes('product') || catLowerForGroup.includes('object') || catLowerForGroup.includes('tech');
  const isArchCategoryDeblur = catLowerForGroup.includes('architecture') || catLowerForGroup.includes('real estate') || catLowerForGroup.includes('interior');
  const isHumanCategoryDeblur = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty'].some(h => catLowerForGroup.includes(h));

  let SMART_RESTORATION_LOCK = '';

  // ═══════════════════════════════════════════════════════════════════════════
  // v13.0 VARIANT BYPASS: Skip aggressive deblur if Master Canvas already processed
  // ═══════════════════════════════════════════════════════════════════════════
  // Rule: Passe 1 (Master Canvas) does the "heavy lifting" restoration.
  //       Passe 2 (Variants) should only do fine texture sublimation.
  // Rationale: Deconvolution on already-restored image creates double contours (ghosting)
  // ═══════════════════════════════════════════════════════════════════════════
  if (masterCanvasUsed) {
    SMART_RESTORATION_LOCK = `
POST-MASTER CANVAS MODE (v13.0):
Image already restored by Master Canvas. Fine texture sublimation ONLY.
NO deconvolution. NO aggressive sharpening. NO structure reconstruction.
Polish existing detail. Enhance micro-texture. Sublimate pores and fine lines.
Consider the source image as ALREADY SHARP - refine, don't restore.`.trim();
    console.log(`[FaithfulEngine] 🎨 POST-MASTER CANVAS v13.0: Deblur SKIPPED (already done in Passe 1)`);
  } else if (isBlurrySourceFinal && isGroupCategory) {
    // 👥 v9.6.9: BALANCED GROUP DEBLUR - enough to sharpen, not enough to hallucinate
    const faceCount = effectivePersonCount > 1 ? `${effectivePersonCount} faces detected.` : '';
    SMART_RESTORATION_LOCK = `
🔬 GROUP RESTORATION MODE (v9.6.9): ${faceCount}
UNIFORM SHARPNESS: All faces get equal treatment - foreground AND background.
SMALL FACE PRIORITY: Background faces need MORE sharpening, but KEEP PROPORTIONS.
RESTORE eyes/nose/mouth on distant faces. Do NOT invent new features.
REMOVE atmospheric haze. Clean separation between subjects.
CONSTRAINT: Stay TRUE to source pixels. Sharpen what EXISTS, don't fabricate.`.trim();
    console.log(`[FaithfulEngine] 👥 GROUP_RESTORATION v9.6.9: ACTIVATED (${effectivePersonCount} people, balanced approach)`);
  } else if (isBlurrySourceFinal && isAnimalCategoryDeblur) {
    // ANIMAL DEBLUR: Fur-specific restoration
    SMART_RESTORATION_LOCK = `
ANIMAL DEBLUR MODE: Source is blurry.
Structure locked. Same animal, same pose. Regenerate sharp fur texture.
Fur strands defined. Whiskers visible. Eye detail crisp.
Aggressive sharpening. Same animal, sharp quality. No breed change.`.trim();
    console.log(`[FaithfulEngine] 🐾 ANIMAL_DEBLUR v10.2: ACTIVATED (animal category, fur restoration)`);
  } else if (isBlurrySourceFinal && isFoodCategoryDeblur) {
    // FOOD DEBLUR: Texture and freshness restoration
    SMART_RESTORATION_LOCK = `
FOOD DEBLUR MODE: Source is blurry.
Composition locked. Same dish, same presentation. Regenerate sharp textures.
Surface details crisp. Steam visible. Colors appetizing (no blue cast).
Deep focus f/16 simulation. ENTIRE dish sharp, no macro blur.
Aggressive sharpening. Same food, sharp appetizing quality.`.trim();
    console.log(`[FaithfulEngine] 🍕 FOOD_DEBLUR v10.2: ACTIVATED (food category, texture restoration)`);
  } else if (isBlurrySourceFinal && isProductCategoryDeblur) {
    // PRODUCT DEBLUR: Material and label restoration
    SMART_RESTORATION_LOCK = `
PRODUCT DEBLUR MODE: Source is blurry.
Object locked. Same product, same angle. Regenerate sharp material textures.
Edges crisp. Label text readable. Material definition sharp.
Deep focus f/16 simulation. ENTIRE product sharp, front to back.
Aggressive sharpening. Same product, sharp commercial quality.`.trim();
    console.log(`[FaithfulEngine] 📦 PRODUCT_DEBLUR v10.2: ACTIVATED (product category, material restoration)`);
  } else if (isBlurrySourceFinal && isArchCategoryDeblur) {
    // ARCHITECTURE DEBLUR: Lines and material restoration
    SMART_RESTORATION_LOCK = `
ARCHITECTURE DEBLUR MODE: Source is blurry.
Geometry locked. Same building, same angle. Regenerate sharp details.
Lines crisp. Material textures defined. Edges sharp.
Deep focus simulation. ENTIRE scene sharp, foreground to background.
Aggressive sharpening. Same architecture, sharp quality.`.trim();
    console.log(`[FaithfulEngine] 🏛️ ARCHITECTURE_DEBLUR v10.2: ACTIVATED (architecture category)`);
  } else if (isBlurrySourceFinal) {
    // SINGLE SUBJECT DEBLUR (Human default)
    SMART_RESTORATION_LOCK = `
DEBLUR MODE: Source is blurry.
Structure locked. Same face, same pose. Regenerate sharp texture.
Eyes crisp. Skin pores visible. Hair strands defined.
Aggressive sharpening. Same person, sharp quality.`.trim();
    console.log(`[FaithfulEngine] 🔴 DEBLUR_MODE v10.6: ACTIVATED (source detected as BLURRY)`);
  } else {
    // PRESERVE MODE (Sharp source)
    const preserveDetail = isHumanCategoryDeblur
      ? 'Gaze locked. Same person, improved quality.'
      : isAnimalCategoryDeblur
        ? 'Same animal, improved quality.'
        : isFoodCategoryDeblur
          ? 'Same dish, improved appetizing quality.'
          : isProductCategoryDeblur
            ? 'Same product, improved commercial quality.'
            : 'Same subject, improved quality.';

    SMART_RESTORATION_LOCK = `
PRESERVE MODE: Source is sharp.
Enhance existing detail. No feature movement. ${preserveDetail}`.trim();
    console.log(`[FaithfulEngine] 🔬 SMART_RESTORATION_LOCK v10.6: ACTIVATED (source is SHARP)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2b. POSE_LOCK - v9.0.12b - FAITHFUL MODE = 100% STATIC
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Only applies to LIVING SUBJECTS (humans + animals)
  // Objects, products, food have no "pose" to preserve
  // ═══════════════════════════════════════════════════════════════════════════
  const catLower = (category || '').toLowerCase();
  const isPosableCategory =
    ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty'].some(h => catLower.includes(h)) ||
    catLower.includes('pet') || catLower.includes('animal');

  // v10.10: Natural language pose lock
  let POSE_LOCK = '';
  if (isPosableCategory) {
    POSE_LOCK = `
POSE PRESERVATION:
Exact same body position and posture as the original photo.
Head angle, arm position, stance remain unchanged.
Do not adjust or "correct" the pose in any way.`.trim();
    console.log(`[FaithfulEngine] POSE_LOCK: ACTIVATED for ${category}`);
  } else {
    console.log(`[FaithfulEngine] 🚶 POSE_LOCK v9.0.12b: SKIPPED (${category} is not a posable category)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2b. SCENE_LOCK - v8.0.19 - Anti-Background Hallucination
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Faithful mode was replacing backgrounds even when focus ≠ Background
  // This lock ensures RESTORATION (quality improvement) not REPLACEMENT (scene change)
  // CONDITIONS:
  // 1. ONLY applies to "Full Image" framing (background visible in frame)
  // 2. Does NOT apply if user selected "Background" as focus (they want bg changes)
  // ═══════════════════════════════════════════════════════════════════════════
  const subCategoryLower = (subCategory || '').toLowerCase();
  const framingLower = (framingType || '').toLowerCase();

  // Check if framing is "Full Image" or equivalent (background is visible in frame)
  const isFullImageFraming =
    framingLower.includes('full') ||
    framingLower.includes('body') ||
    framingLower.includes('corps') ||
    framingLower === '' ||  // Default = assume full image
    framingLower === 'full-body' ||
    framingLower === 'full image';

  // Check if user explicitly selected Background as focus
  const isBackgroundFocus = ['background', 'arrière-plan', 'fond', 'arriere-plan'].includes(subCategoryLower);

  let SCENE_LOCK = '';

  // v10.12: Only apply SCENE_LOCK if: Full Image framing AND focus ≠ Background AND NOT outpainting
  // When outpainting is active, SCENE_GEOMETRY_LOCK takes priority with its surgical expansion rules
  if (isFullImageFraming && !isBackgroundFocus && !needsAspectRatioChange) {
    // v10.10: Natural language scene lock
    SCENE_LOCK = `
BACKGROUND PRESERVATION:
Same location, same setting, same environment as the original.
Do not add or remove objects from the background.
Enhance quality (sharper, cleaner, better colors) while keeping the scene identical.`.trim();
    console.log(`[FaithfulEngine] SCENE_LOCK: Background preserved`);
  } else if (needsAspectRatioChange) {
    // v10.12: Outpainting mode - SCENE_GEOMETRY_LOCK handles this with creative expansion
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (OUTPAINTING mode - SCENE_GEOMETRY_LOCK active)`);
  } else if (!isFullImageFraming) {
    // NOT Full Image framing (Face, Upper Body, etc.) - background not critical
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (framing="${framingType}" is not Full Image)`);
  } else {
    // Background Focus - user wants background changes
    console.log(`[FaithfulEngine] 🏠 SCENE_LOCK: SKIPPED (focus="${subCategory}" = Background mode)`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. SKIN_PROTECTION - CIE Lab Ethnic Preservation
  // ═══════════════════════════════════════════════════════════════════════════
  let SKIN_PROTECTION = '';

  // Only apply skin protection for human categories
  const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => category.toLowerCase().includes(h));

  if (isHumanCategory && skinTone) {
    // v10.10: Natural language skin protection with dynamic description
    const skinDescription = skinTone.includes('light') ? 'fair skin tones' :
                           skinTone.includes('medium') ? 'medium skin tones' :
                           skinTone.includes('dark') ? 'rich dark skin tones' :
                           skinTone.includes('olive') ? 'warm olive skin tones' : 'natural skin tones';
    SKIN_PROTECTION = `
SKIN TONE PROTECTION:
Preserve the natural ${skinDescription} exactly as in the original.
Do not lighten or darken the skin. Do not alter ethnic appearance.
Improve skin texture and clarity while maintaining the authentic skin color.`.trim();
    console.log(`[FaithfulEngine] SKIN_PROTECTION applied for: ${skinTone}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 3b. BODY_EXTENSION_GUARD - v16.0 Body coherence (standard + outpainting)
  // ═══════════════════════════════════════════════════════════════════════════
  let BODY_EXTENSION_GUARD = '';

  const isAnimalCatBody = category.toLowerCase().includes('pet') || category.toLowerCase().includes('animal');
  if (isHumanCategory && !isAnimalCatBody) {
    if (needsAspectRatioChange) {
      // OUTPAINTING MODE: Full body extension guard
      BODY_EXTENSION_GUARD = `
BODY EXTENSION IDENTITY GUARD (v16.0 — outpainting active):
SKIN TONE: Melanin distribution on extended body zones MUST match source facial skin exactly. Regional variation allowed (neck slightly paler, extremities slightly cooler) but base melanin = LOCKED.
SKIN TEXTURE: Generated pore density, fine lines, and surface texture on extended zones MUST match visible source texture quality. If face shows visible pores → body shows proportional texture. If face shows fine lines → hands/arms show age-consistent texture.
BODY HAIR: Follicular density interpolated from visible facial hair concentration. Dense facial hair → proportional limb/torso hair. Fine facial features → minimal vellus. NEVER default to artificially smooth hairless skin.
SOMATOTYPE: Deduce from visible neck/shoulder/jaw structure. Ectomorph/Mesomorph/Endomorph proportions LOCKED to source indicators. Shoulder-to-waist ratio, limb thickness, muscle definition all consistent with facial structure cues.
PROPORTIONS: Head-to-body ratio locked to anthropometric standards (7.5-8 heads for adults). Extended limbs proportional to visible body mass index cues.
CLOTHING: Extended garment zones maintain fabric type, color, texture, drape, and construction quality consistent with visible source clothing. Seams, patterns, and wear marks extrapolated naturally.`.trim();
      console.log(`[FaithfulEngine] BODY_EXTENSION_GUARD v16.0 active for OUTPAINTING (category: ${category})`);
    } else {
      // STANDARD MODE: Biological coherence guard (hirsuteness, somatotype)
      BODY_EXTENSION_GUARD = `
BIOLOGICAL COHERENCE GUARD (v16.0 — standard mode):
BODY HAIR: Follicular density interpolated from visible facial hair concentration. Dense facial hair → proportional limb/torso hair. Fine facial features → minimal vellus. NEVER default to artificially smooth hairless skin.
SOMATOTYPE: Deduce from visible neck/shoulder/jaw structure. Ectomorph/Mesomorph/Endomorph proportions LOCKED to source indicators.
SKIN CONTINUITY: Visible body skin must match facial skin tone, texture quality, and age indicators.`.trim();
      console.log(`[FaithfulEngine] BODY_EXTENSION_GUARD v16.0 active for STANDARD mode (category: ${category})`);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. LIGHTING_LOGIC - V4 Purist vs V1-V3 Studio
  // ═══════════════════════════════════════════════════════════════════════════
  const isPuristMode = (variantIndex === 3); // V4 = Technical Polish = Purist
  const isHighIntensity = (intensity === 'intense' || intensity === 'balanced');
  const isVeryHighIntensity = (intensity === 'intense'); // M3: intense gets a perceptibly stronger directive than balanced

  // v10.1 FIX 4: Detect backlit subjects from Gemini context
  // Light_wrap on backlit = DISASTER (halo artifacts around silhouette)
  const contextLower = (coherentPrompt || '').toLowerCase();
  const isBacklit = contextLower.includes('backlit') ||
    contextLower.includes('backlighting') ||
    contextLower.includes('contre-jour') ||
    contextLower.includes('silhouette') ||
    contextLower.includes('rim light') ||
    contextLower.includes('behind subject') ||
    contextLower.includes('dark face') ||
    contextLower.includes('underexposed face') ||
    contextLower.includes('face in shadow');

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.6 FIX 3: EXPOSURE EQUALIZER for backlit subjects
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: Backlit photos have dark faces (silhouette effect)
  // Solution: Brighten FOREGROUND to match BACKGROUND luminosity
  // ═══════════════════════════════════════════════════════════════════════════
  let EXPOSURE_EQUALIZER = '';
  if (isBacklit) {
    if (isNonLivingCategory) {
      // v16.2: Non-living subjects — luminance-based terminology (no face/hair references)
      EXPOSURE_EQUALIZER = `
🌅 EXPOSURE_EQUALIZER (v16.2 BACKLIGHT FIX — NON-LIVING):
⚠️ BACKLIT DETECTED: Foreground subject is DARKER than background.
ACTION: Brighten FOREGROUND subject to match BACKGROUND luminosity.
SUBJECT_LUMINANCE_BOOST: +1.5 to +2.0 EV on foreground zone. Remove silhouette effect.
SHADOW_FILL: Fill foreground shadows to reveal detail. Target: 18% gray midtone.
PRESERVE_RIM: Keep the beautiful rim/backlight on subject edges.
GOAL: Foreground and background should have BALANCED exposure.
FORBIDDEN: Blowing out the background. Keep sky/window detail.`.trim();
    } else {
      // Living subjects (human/animal) — face-specific terminology
      EXPOSURE_EQUALIZER = `
🌅 EXPOSURE_EQUALIZER (v10.6 BACKLIGHT FIX):
⚠️ BACKLIT DETECTED: Subject face is DARKER than background.
ACTION: Brighten FOREGROUND subject to match BACKGROUND luminosity.
FACE_LIFT: +1.5 to +2.0 EV on face zone. Remove silhouette effect.
SHADOW_FILL: Fill facial shadows to reveal detail. Target: 18% gray midtone.
PRESERVE_RIM: Keep the beautiful rim/backlight on hair and shoulders.
GOAL: Face and background should have BALANCED exposure. No dark face.
FORBIDDEN: Blowing out the background. Keep sky/window detail.`.trim();
    }
    console.log(`[FaithfulEngine] 🌅 EXPOSURE_EQUALIZER v16.2: ACTIVATED (backlit, ${isNonLivingCategory ? 'non-living luminance' : 'living face-lift'})`);
  }

  // v10.11: SEMANTIC COMPRESSION - Lighting telegraphic
  let LIGHTING_DIRECTIVE = '';

  if (isPuristMode) {
    if (hasRemovalPoints) {
      LIGHTING_DIRECTIVE = `
LIGHTING LOCKED. No relighting. No rim light.
Erased areas: local relight allowed. Match surrounding light.
Seamless blend. Invisible inpainting.`.trim();
      console.log(`[FaithfulEngine] 💡 V4 PURIST + MAGIC_ERASER: Local inpainting relighting authorized`);
    } else {
      LIGHTING_DIRECTIVE = `
LIGHTING LOCKED. No relighting. Shadows untouched.`.trim();
      console.log(`[FaithfulEngine] 💡 V4 PURIST MODE: No relighting allowed`);
    }
  } else if (isVeryHighIntensity) {
    // M3: intense gets a perceptibly stronger lighting directive than balanced — still identity-safe
    const shadowTerm = isNonLivingCategory ? 'Subject shadows deep and strongly defined' : 'Face shadows deep and strongly defined';
    const contaminationTerm = isNonLivingCategory ? 'No color contamination from background' : 'No facial color contamination';
    if (isBacklit) {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. PROFESSIONAL GRADE retouch. Key light maximally amplified.
Backlit: preserve rim silhouette. Boost foreground exposure. Background bounce controlled.
${shadowTerm}. ${contaminationTerm}. High-impact contrast.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO INTENSE: Dramatic relighting enabled, Light_wrap=10% LOW (backlit), Ambient_bounce=5%MAX`);
    } else {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. PROFESSIONAL GRADE retouch. Key light maximally amplified.
Light wraps from background to edges. ${shadowTerm}. High-impact contrast definition.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO INTENSE: Dramatic relighting enabled (${intensity}), Ambient_bounce=5%MAX`);
    }
  } else if (isHighIntensity) {
    // v16.2: Category-aware shadow terminology (no "Face shadows" for non-living)
    const shadowTerm = isNonLivingCategory ? 'Subject shadows deep' : 'Face shadows deep';
    const contaminationTerm = isNonLivingCategory ? 'No color contamination from background' : 'No facial color contamination';
    if (isBacklit) {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. Relighting allowed. Key light amplified.
Backlit: preserve rim silhouette. Background bounce only.
${shadowTerm}. ${contaminationTerm}.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO: Semantic relighting enabled, Light_wrap=10% LOW (backlit), Ambient_bounce=5%MAX`);
    } else {
      LIGHTING_DIRECTIVE = `
STUDIO LIGHTING. Relighting allowed. Key light amplified.
Light wraps from background to edges. ${shadowTerm}.`.trim();
      console.log(`[FaithfulEngine] 💡 V1-V3 STUDIO: Semantic relighting enabled (${intensity}), Ambient_bounce=5%MAX`);
    }
  } else {
    LIGHTING_DIRECTIVE = `
LIGHTING ENHANCED. Direction preserved. Contrast improved. Authentic mood.`.trim();
    console.log(`[FaithfulEngine] 💡 V1-V3 SUBTLE: Enhancement only`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. ZONE_SYSTEM - signatureBlend (Philosophy + Technical)
  // ═══════════════════════════════════════════════════════════════════════════
  const ZONE_SYSTEM = `
VARIANT:
${signatureBlend.philosophy}

TECHNICAL:
${signatureBlend.technicalDirectives}`.trim();

  // ═══════════════════════════════════════════════════════════════════════════
  // 5b. v18.1 — FAITHFUL DERIVATIVE CONTEXT (ÉTAGE 2.5)
  // COLOR PHYSICS + RETOUCHING INTENT — injected between Physics Engine and ZONE_SYSTEM
  // Uses technical vocabulary ONLY — no DA Mood Targets, no atmosphere, no vibe
  // 🎯 v25.0: QUANTUM DIRECTIVE now injected HERE (physics layer) instead of philosophy (style layer)
  // ═══════════════════════════════════════════════════════════════════════════
  const derivativeContext = derivative
    ? buildFaithfulDerivativeContext(derivative, intensity, derivativeWeights)
    : '';

  // 🎯 v26.1→v27.0: Per-technician derivative mandate — now PROPORTIONALLY BLENDED
  // Each technician interprets the derivative through their own school:
  // Sculptor = bone geometry, Colorist = CCT/split tone, Optician = deconvolution, Restorer = frequency separation
  // v27.0: When multiple derivatives (e.g. 20% cyberpunk + 80% fête), blend mandates proportionally
  let technicianDerivativeMandate = '';
  if (derivative) {
    const techKey = (['v1', 'v2', 'v3', 'v4', 'v5'] as const)[variantIndex] || 'v1';
    const techLabel = signatureBlend.title || `V${variantIndex + 1}`;

    // v27.0: Multi-derivative proportional blend
    const weightEntries = derivativeWeights
      ? Object.entries(derivativeWeights).filter(([, w]) => w > 0).sort(([, a], [, b]) => b - a)
      : [];

    if (weightEntries.length >= 2) {
      // v28.0→v28.2: Weight-Tiered Vocabulary Gating — controls vocab QUANTITY by weight tier
      // TRACE (<15%): ZERO vocabulary. ACCENT (15-30%): CCT physics only, NO derivative name.
      // SIGNIFICANT (30-55%): standard mandate. DOMINANT (>55%): mandate + emphasis header.
      const mandateParts: string[] = [];
      const primaryEntry = weightEntries[0]; // sorted desc — [0] is highest weight
      for (const [derName, weight] of weightEntries) {
        const tier = getWeightTier(Math.round(weight));
        if (tier === 'trace') {
          console.log(`[FaithfulEngine] 🔇 v28.2 TRACE: ${derName}(${Math.round(weight)}%) — below 15%, fully gated`);
          continue; // TRACE (<15%): too low to contribute meaningfully
        }
        if (tier === 'accent') {
          // v28.2: Restore ACCENT physics WITHOUT derivative name (name = style trigger)
          // Extract physics specs from faithfulGoal — try CCT first, then EV/stops
          const dzpAccent = getDerivativeZonePriority(derName);
          const accentGoal = dzpAccent.faithfulGoals?.[techKey] || '';
          const cctMatch = accentGoal.match(/(\d+K)/);
          const evMatch = accentGoal.match(/([+-]?\d+\.?\d*\s*EV)/);
          const stopMatch = accentGoal.match(/(\d+\.?\d*-stop)/);
          const ratioMatch = accentGoal.match(/(ratio\s*\d+\.?\d*:\d+)/i);
          // Build condensed physics spec from whatever units are found
          const physicsSpecs = [cctMatch?.[0], evMatch?.[0], stopMatch?.[0], ratioMatch?.[0]].filter(Boolean);
          if (physicsSpecs.length > 0) {
            mandateParts.push(`[ACCENT ${Math.round(weight)}%]: ${physicsSpecs.join(', ')} — subtle physics modulation`);
          }
          console.log(`[FaithfulEngine] 🔉 v28.2 ACCENT: ${derName}(${Math.round(weight)}%) — physics restored (${physicsSpecs.join(', ') || 'no-specs'}), name GATED`);
          continue;
        }
        const dzp = getDerivativeZonePriority(derName);
        const mandate = dzp.faithfulGoals?.[techKey] || dzp.faithfulGoal || '';
        if (!mandate) continue;

        if (tier === 'dominant') {
          mandateParts.push(`⚡ DOMINANT [${derName.toUpperCase()} ${Math.round(weight)}%]: ${mandate}`);
        } else {
          // SIGNIFICANT tier — standard vocabulary
          mandateParts.push(`[${derName.toUpperCase()} ${Math.round(weight)}%]: ${mandate}`);
        }
      }
      if (mandateParts.length > 0) {
        const dominancePreamble = `ABSOLUTE PRIORITY: ${primaryEntry[0].toUpperCase()} at ${Math.round(primaryEntry[1])}% DEFINES the image aesthetic. All other derivatives are SUBTLE ACCENTS within its framework.`;
        technicianDerivativeMandate = `🎯 TECHNICIAN MANDATE [${techLabel}] — PROPORTIONAL BLEND:\n${dominancePreamble}\n${mandateParts.join('\n')}`;
        console.log(`[FaithfulEngine] 🧬 v28.0 TIERED BLEND: ${techKey} — ${weightEntries.map(([d, w]) => `${d}(${Math.round(w)}%)[${getWeightTier(Math.round(w))}]`).join(' + ')}`);
      }
    } else {
      // Single derivative: original v26.1 behavior
      const dzp = getDerivativeZonePriority(derivative);
      const mandate = dzp.faithfulGoals?.[techKey] || dzp.faithfulGoal || '';
      if (mandate) {
        technicianDerivativeMandate = `🎯 TECHNICIAN MANDATE [${techLabel}]: ${mandate}`;
        console.log(`[FaithfulEngine] 🧬 v26.1 SYNAPSE: ${techKey} mandate injected — "${mandate.substring(0, 80)}..."`);
      }
    }
  }

  // 🎯 v25.0+v26.1: Concatenate in étage 2.5 — mandate is HEAD (per plan: "segment de tête")
  // Order: [1] Per-technician mandate (differentiator) → [2] Generic physics → [3] Quantum weakness
  const quantumDirective = signatureBlend.quantumDirective || '';
  const DERIVATIVE_CONTEXT = [technicianDerivativeMandate, derivativeContext, quantumDirective].filter(Boolean).join('\n\n');

  if (DERIVATIVE_CONTEXT) {
    console.log(`[FaithfulEngine] 🔬 v26.1 ÉTAGE 2.5: ${technicianDerivativeMandate ? 'Mandate' : ''}${derivativeContext ? ' + Physics' : ''}${quantumDirective ? ' + Quantum' : ''} for "${derivative || 'no-derivative'}" (${intensity})`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. CONTEXT - coherentPrompt from Gemini
  // ═══════════════════════════════════════════════════════════════════════════
  // Validate coherentPrompt is a string
  let rawContext = '';
  if (coherentPrompt) {
    if (typeof coherentPrompt === 'string') {
      rawContext = coherentPrompt;
    } else {
      console.error(`[FaithfulEngine] 🚨 coherentPrompt is not a string!`, typeof coherentPrompt);
      try {
        rawContext = JSON.stringify(coherentPrompt);
      } catch {
        rawContext = '';
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.1 FIX 5: STERILIZE GEMINI CONTEXT (Transform → Analyze)
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL: Gemini context is DESCRIPTIVE, not PRESCRIPTIVE
  // Replace transformation verbs that could cause AI to modify the image
  // with analysis verbs that describe what is OBSERVED
  // ═══════════════════════════════════════════════════════════════════════════
  const safeContext = rawContext
    // Transform → Observe/Detect
    .replace(/\btransform\b/gi, 'observe')
    .replace(/\btransforming\b/gi, 'observing')
    .replace(/\btransformed\b/gi, 'observed')
    // Change → Detect
    .replace(/\bchange\b/gi, 'detect')
    .replace(/\bchanging\b/gi, 'detecting')
    .replace(/\bchanged\b/gi, 'detected')
    // Modify → Analyze
    .replace(/\bmodify\b/gi, 'analyze')
    .replace(/\bmodifying\b/gi, 'analyzing')
    .replace(/\bmodified\b/gi, 'analyzed')
    // Convert → Identify
    .replace(/\bconvert\b/gi, 'identify')
    .replace(/\bconverting\b/gi, 'identifying')
    .replace(/\bconverted\b/gi, 'identified')
    // Make it → Note
    .replace(/\bmake it\b/gi, 'note')
    // Should be → Appears to be
    .replace(/\bshould be\b/gi, 'appears to be')
    // Will be → Is currently
    .replace(/\bwill be\b/gi, 'is currently');

  if (rawContext !== safeContext && rawContext.length > 0) {
    console.log(`[FaithfulEngine] 🧼 v10.1 FIX 5: Sterilized Gemini context (Transform→Analyze verbs replaced)`);
  }

  // v10.0: GEMINI CONTEXT - Non-compressed, natural language preserved
  // CRITICAL: This is the AI's "vision" - must be at TOP and readable
  const CONTEXT = safeContext ? `
📸 IMAGE ANALYSIS (Gemini Vision):
${safeContext}

⚠️ The above analysis describes what the AI SEES. Apply enhancements while respecting these observations.`.trim() : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // 6b. GEMINI RECIPE v8.0 - Recipe-Specific Instructions
  // ═══════════════════════════════════════════════════════════════════════════
  let safeRecipeContext = '';
  if (recipeContext) {
    if (typeof recipeContext === 'string' && recipeContext.trim().length > 0) {
      safeRecipeContext = recipeContext.trim();
    }
  }

  // v10.0: GEMINI RECIPE - Variant-specific instructions from Gemini
  const GEMINI_RECIPE = safeRecipeContext ? `
🎯 VARIANT RECIPE (Gemini Instruction):
${safeRecipeContext}`.trim() : '';

  // ═══════════════════════════════════════════════════════════════════════════
  // 6c. ANTI-MOIRE GUARD v8.1 - Fashion/Outfit Protection (INTERNAL)
  // ═══════════════════════════════════════════════════════════════════════════
  // Previously injected externally in index.ts - now integrated here for LOI UNICITÉ
  const isFashionCategory =
    category.toLowerCase().includes('fashion') ||
    category.toLowerCase().includes('mode') ||
    category.toLowerCase().includes('outfit') ||
    category.toLowerCase().includes('tenue') ||
    category.toLowerCase().includes('lookbook');

  const MOIRE_GUARD = isFashionCategory ? ANTI_MOIRE_GUARD : '';

  if (isFashionCategory) {
    console.log(`[FaithfulEngine] 👔 ANTI-MOIRE GUARD v8.1: Integrated for Fashion/Outfit`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6e. ASPECT RATIO EXTENSION - v10.12: Merged into SCENE_GEOMETRY_LOCK
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.12: ASPECT_RATIO_DIRECTIVE removed - all outpainting instructions are now
  // consolidated in SCENE_GEOMETRY_LOCK (section 0b) which provides:
  // - Unified surgical expansion protocol
  // - Subject protection zone (face, body, clothing, pose)
  // - Anatomical extension authorization (feet, legs)
  // - Environment expansion with full creative license
  // - Quality control and forbidden artifacts
  // This prevents conflicting instructions between "preserve scene" and "generate new pixels"

  // ═══════════════════════════════════════════════════════════════════════════
  // 6f. MAGIC ERASER v10.1 - Surgical Removal Directive (FAITHFUL ONLY)
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.1: hasRemovalPoints already computed at top (0a. PRO TOOLS DETECTION)
  // v10.1 FIX 3: Safe terminology (DELETE_TARGET+SEAMLESS_FILL instead of DELETE+INPAINT)
  let MAGIC_ERASER_DIRECTIVE = '';

  if (hasRemovalPoints) {
    // v10.1 FIX 3: Use stable terminology that AI models understand consistently
    // "DELETE_TARGET" is clearer than "DELETE" (which can be misinterpreted)
    // "SEAMLESS_FILL" is more descriptive than "INPAINT" (less ambiguous)
    // v10.4 FIX 5: Add fallback text + explicit coordinates when Gemini description is empty
    const removalCoordinates = removalPoints!.map((p, i) =>
      `Point ${i + 1}: (${(p.x * 100).toFixed(0)}%, ${(p.y * 100).toFixed(0)}%) from top-left`
    ).join('. ');

    MAGIC_ERASER_DIRECTIVE = `
🔴 SURGICAL_REMOVAL (MAGIC ERASER):
TARGETS=${removalPoints.length}. ACTION=DELETE_TARGET+SEAMLESS_FILL. SCOPE=LOCAL_SURGICAL_EDIT_ONLY.

📍 TARGET COORDINATES (Normalized from top-left corner):
${removalCoordinates}

🔍 CONTEXT INSTRUCTION (If Gemini description is incomplete):
Treat each coordinate as the approximate center of the user-marked target.
Remove only the smallest coherent marked object or element at that coordinate.
Do not expand the removal zone beyond what is strictly necessary.
Do not remove unmarked people, faces, eyes, limbs, clothing, hair, or background figures.
Do not remove unmarked scene elements.
Fill only the removed target region with consistent background context.
Preserve all unmarked subject identity, styling, lighting, clothing, skin texture, background structure, and technician enhancements exactly.

REMOVAL_ZONE: Fill with background continuation (NOT blur, NOT clone stamp artifacts).
SEAMLESS_FILL: Match surrounding texture, lighting angle, perspective lines.
PRESERVE: Everything OUTSIDE target zones remains PIXEL-PERFECT unchanged.
EDGE_BLEND: Zero visible seams. Transition must be imperceptible.`.trim();
    console.log(`[FaithfulEngine] 🎯 MAGIC ERASER v10.4: ${removalPoints.length} removal point(s) with FALLBACK - Coords: ${removalCoordinates}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6d. ANTI-HALLUCINATION v10.0 - signatureBlend negativePrompts
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.0 FIX: Explicit AVOID header with clear negative context
  const AVOID_SECTION = signatureBlend.negativePrompts && signatureBlend.negativePrompts.length > 0 ? `
🚫 AVOID (DO NOT GENERATE):
${signatureBlend.negativePrompts.join(', ')}.
These are FORBIDDEN artifacts that must NOT appear in the final image.`.trim() : '';

  if (signatureBlend.negativePrompts?.length > 0) {
    console.log(`[FaithfulEngine] 🚫 AVOID section: ${signatureBlend.negativePrompts.length} negative prompts for V${variantIndex + 1}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 6g. GROUP_PRIORITY - v10.14 FIX: Multi-Face Focus MUST BE FIRST
  // ═══════════════════════════════════════════════════════════════════════════
  // CRITICAL FIX: Group photo bokeh persists because focus instruction was at END
  // Nano Banana applies Style (bokeh) BEFORE reading the focus instruction
  // SOLUTION: GROUP_PRIORITY must be THE VERY FIRST LINE of the prompt
  // ORDER: [GROUP_PRIORITY] → [PRO_TOOLS] → [GEMINI] → [PHYSICS] → [BLEND] → [LOCKS]
  // ═══════════════════════════════════════════════════════════════════════════
  let GROUP_PRIORITY = '';

  if (isGroupCategory) {
    GROUP_PRIORITY = `
🔥🔥 GROUP RESTORATION PRIORITY (f/16 DEEP FOCUS):
• CRITICAL: IGNORE depth of field. ALL faces must be TACK SHARP.
• RECONSTRUCT background faces. Do not just "sharpen" noise, RE-DRAW features.
• UNIFORMITY: The person in the back MUST be as sharp as the person in front.
• REMOVE MOTION BLUR. Stabilize features.
• EYE RESCUE: Fix distorted eyes on small faces.
• ATMOSPHERIC HAZE: Remove any haze/fog between subjects.
• f/16 SIMULATION: Treat this as if shot with a small aperture - everything in focus.`.trim();
    console.log(`[FaithfulEngine] 🔥🔥 v9.6.10 GROUP RESTORATION PRIORITY: f/16 DEEP FOCUS activated`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. FINAL ASSEMBLY - V10.14 QUANTUM ORDER (GROUP → GEMINI → PHYSICS → BLEND → LOCKS)
  // ═══════════════════════════════════════════════════════════════════════════
  // V10.14 QUANTUM ORDER:
  // 0. GROUP_PRIORITY (Multi-face focus - MUST BE FIRST for groups/couples)
  // 1. PRO TOOLS (Magic Eraser / Outpainting - Priority overrides)
  // 2. GEMINI INTENT (AI SEES the image FIRST - L'intention avant l'action)
  // 3. PHYSICS ENGINE (Relighting, Exposure - Le moteur physique)
  // 4. BLEND (Digital Darkroom style - Le style artistique)
  // 5. SECURITY LOCKS (Contraintes EN DERNIER - Pour verrouiller le résultat)
  //
  // LOGIQUE: Pour les groupes, l'IA doit d'abord COMPRENDRE que TOUS les visages
  // doivent être nets AVANT d'appliquer tout style artistique (bokeh, etc.)
  // ═══════════════════════════════════════════════════════════════════════════
  // 🎯 V30.0 SEMANTIC WEIGHT PROPAGATION — DERIVATIVE BLEND CONTRACT (étage 0a, between IRIS_PROTECTION and GROUP_PRIORITY)
  // Guard: only injected when >= 2 derivatives have weight (single-derivative path unchanged).
  // Converts Record<string, number> to Array<{derivative, weight}> expected by helpers.
  let DERIVATIVE_CONTRACT = '';
  if (derivativeWeights && Object.keys(derivativeWeights).length >= 2) {
    const weightsArray = Object.entries(derivativeWeights).map(([d, w]) => ({ derivative: d, weight: w }));
    DERIVATIVE_CONTRACT = buildDerivativeContract(weightsArray);
    if (DERIVATIVE_CONTRACT) {
      console.log(`[FaithfulEngine] 🎯 V30 DERIVATIVE CONTRACT injected at étage 0a (${DERIVATIVE_CONTRACT.length} chars)`);
    }
  }

  const sections = [
    // ─────────────────────────────────────────────────────────────────────────
    // 👁️ ÉTAGE -2: IRIS PROTECTION (v13.3 - ABSOLUTE HIGHEST PRIORITY)
    // Eye color is biometric - ANY change is a CRITICAL FAILURE
    // ─────────────────────────────────────────────────────────────────────────
    isHumanCategoryBio ? IRIS_PROTECTION : '', // -2. v16.2: IRIS only for humans (animals have EYE REALISM in ANIMAL_BIOMETRIC_LOCK)
    // ─────────────────────────────────────────────────────────────────────────
    // 🔬 ÉTAGE -1: CORRECTIVE PASS (QUANTUM SCORING v2.0)
    // When in refinement mode, this block overrides everything else
    // ─────────────────────────────────────────────────────────────────────────
    correctivePassBlock,        // -1. REFINEMENT - Corrective pass directive (if any)
    // ─────────────────────────────────────────────────────────────────────────
    // 🎯 V30 ÉTAGE 0a: DERIVATIVE BLEND CONTRACT (semantic weight propagation)
    // Explicit hierarchical directive for multi-derivative blends.
    // Positioned between IRIS_PROTECTION and GROUP_PRIORITY per audit V30 P4.
    // ─────────────────────────────────────────────────────────────────────────
    DERIVATIVE_CONTRACT,        // 0a. V30 - Proportional weights explicit contract (multi-derivative only)
    // ─────────────────────────────────────────────────────────────────────────
    // 🎯 ÉTAGE 0: GROUP PRIORITY (MUST BE FIRST - v10.14)
    // For group/couple photos, multi-face focus instruction BEFORE any style
    // ─────────────────────────────────────────────────────────────────────────
    GROUP_PRIORITY,             // 0. GROUP - Multi-face deep focus (f/16) FIRST
    // ─────────────────────────────────────────────────────────────────────────
    // 🔴 ÉTAGE 0: PRO TOOLS OVERRIDES (HIGHEST PRIORITY)
    // Magic Eraser directive here, Outpainting now in SCENE_GEOMETRY_LOCK (ÉTAGE 4a)
    // ─────────────────────────────────────────────────────────────────────────
    MAGIC_ERASER_DIRECTIVE,   // 0a. PRO TOOLS - Surgical removal (SCENE_LOCK exception)
    // v10.12: ASPECT_RATIO_DIRECTIVE removed - merged into SCENE_GEOMETRY_LOCK

    // ─────────────────────────────────────────────────────────────────────────
    // 📸 ÉTAGE 1: GEMINI INTENT (AI VISION - L'IA voit avant d'agir)
    // ─────────────────────────────────────────────────────────────────────────
    CONTEXT,                  // 1a. GEMINI - Analyse de l'image (vision)
    GEMINI_RECIPE,            // 1b. GEMINI - Instructions variant-spécifiques

    // ─────────────────────────────────────────────────────────────────────────
    // 💡 ÉTAGE 2: PHYSICS ENGINE (Lighting + Exposure + Technical)
    // AI UNDERSTANDS the physics rules for this variant
    // ─────────────────────────────────────────────────────────────────────────
    LIGHTING_DIRECTIVE,       // 2a. PHYSICS - Relighting rules (V4=NONE, V1-V3=ALLOWED)
    EXPOSURE_EQUALIZER,       // 2b. PHYSICS - v10.6 Backlight fix (brighten foreground)
    MOIRE_GUARD,              // 2c. PHYSICS - Anti-moiré for fashion
    SMART_RESTORATION_LOCK,   // 2d. PHYSICS - Deblur strategy (DEBLUR_MODE or PRESERVE)

    // ─────────────────────────────────────────────────────────────────────────
    // 🔬 ÉTAGE 2.5: FAITHFUL DERIVATIVE CONTEXT (v18.1)
    // COLOR PHYSICS + RETOUCHING INTENT — bridges Physics Engine → ZONE_SYSTEM
    // ─────────────────────────────────────────────────────────────────────────
    DERIVATIVE_CONTEXT,       // 2.5. PHYSICS+INTENT - Derivative-specific CCT, contrast, skin specs

    // ─────────────────────────────────────────────────────────────────────────
    // 🎬 ÉTAGE 3: BLEND (Digital Darkroom Style Application)
    // AI APPLIES the signature blend (V1/V2/V3/V4 technique)
    // ─────────────────────────────────────────────────────────────────────────
    ZONE_SYSTEM,              // 3a. BLEND - Signature technique (Sculptor/Colorist/etc.)
    // v10.13: AVOID_SECTION REMOVED - Negatives go to API negative_prompt (aiClient.ts), not in positive prompt

    // ─────────────────────────────────────────────────────────────────────────
    // 🔒 ÉTAGE 4: SECURITY LOCKS (CONSTRAINTS LAST - Verrouillage final)
    // v9.6.12 FLUX UPGRADE: ALL locks now active for groups (FLUX handles restoration)
    // ─────────────────────────────────────────────────────────────────────────
    // v9.6.12: FLUX model is powerful enough to restore sharpness WITH identity locks
    SCENE_GEOMETRY_LOCK,      // 4a. Scene preservation (active for all)
    BIOMETRIC_LOCK,           // 4b. Face identity (uses MULTI_SUBJECT version for groups)
    isHumanCategory ? CEPHALOMETRIC_ANCHORS : '', // 4b2. v16.0 Forensic anthropometry (humans only)
    isHumanCategoryBio ? CLOTHING_LOCK : isAnimalCategoryEarly ? ACCESSORY_PRESERVATION : isFoodCategoryBio ? FOOD_PRESERVATION_LOCK : '', // 4c. v16.2: Category-aware preservation (human=outfit, animal=accessories, food=plating, others=none)
    POSE_LOCK,                // 4d. Pose preservation (active for all)
    SCENE_LOCK,               // 4e. Background preservation (active for all)
    SKIN_PROTECTION,          // 4f. Skin tone protection (active for all)
    BODY_EXTENSION_GUARD,     // 4g. v15.9 Body extension identity (outpainting only)
    STRUCTURAL_IDENTITY_LOCK, // 4h. v16.0 Structural identity lock (landscape/architecture/product)
  ].filter(s => s && s.length > 0);

  // ═══════════════════════════════════════════════════════════════════════════
  // v10.5 CENTER-SAFE REMINDER - Final reinforcement at prompt end
  // ═══════════════════════════════════════════════════════════════════════════
  // Problem: AI sometimes ignores locks in the middle of long prompts
  // Fix: Add a final reminder that summarizes all CRITICAL locks
  // v10.5: Distinct reminders for OUTPAINTING vs ERASER vs STANDARD
  // ═══════════════════════════════════════════════════════════════════════════
  // v9.6.10: Default SCENE_LOCK_REMINDER (never empty)
  let SCENE_LOCK_REMINDER = '⛔ FINAL LOCK: Do not add objects. Do not change identity. Restore quality only.';

  if (needsAspectRatioChange) {
    // v16.2: OUTPAINTING REMINDER — category-aware
    if (isNonLivingCategory) {
      SCENE_LOCK_REMINDER = `
🔓 FINAL REMINDER (v16.2 CANVAS INTEGRATION — NON-LIVING):
🔓 GLOBAL BLENDING: Original frame borders MUST be INVISIBLE. NO visible seams.
📐 NATURAL INTEGRATION: Subject scaled naturally for balanced composition in ${targetAspectRatio} frame.
🔒 STRUCTURE LOCKED: Subject shape, proportions, material finish EXACTLY preserved. NO distortion.
🌍 ENVIRONMENT: Seamless extension. Old and new must feel like ONE SINGLE photograph.
🎯 SUCCESS: Subject naturally integrated, NOT tiny. Borders INVISIBLE. Professional quality.`;
    } else {
      SCENE_LOCK_REMINDER = `
🔓 FINAL REMINDER (v12.0 NATURAL CANVAS INTEGRATION):
🔓 GLOBAL BLENDING: Original frame borders MUST be INVISIBLE. NO visible seams.
📐 NATURAL INTEGRATION: Subject scaled naturally for balanced composition in ${targetAspectRatio} frame.
🔒 PROPORTIONS LOCKED: Head-to-body ratio EXACTLY preserved. NO distortion.
👤 IDENTITY IMMUTABLE: Face MUST be instantly recognizable. ZERO tolerance for change.
🦶 GROUNDING: Subject MUST connect to ground/floor. NO floating figures.
🌍 ENVIRONMENT: Seamless extension. Old and new must feel like ONE SINGLE photograph.
🎯 SUCCESS: Subject naturally integrated, NOT tiny. Borders INVISIBLE. Professional quality.`;
    }
  } else if (hasRemovalPoints) {
    // MAGIC ERASER MODE - Surgical removal only (v16.2: category-aware)
    if (isNonLivingCategory) {
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v16.2 SUBJECT_PROTECTION — MAGIC ERASER — NON-LIVING):
🚨 THE SUBJECT IS PROTECTED. Remove ONLY the marked targets.
✅ ALLOWED: Delete marked objects, fill with seamless background
⛔ FORBIDDEN: Any change to main subject (shape, color, material, composition)
🎯 RULE: Surgical removal ONLY. Everything outside targets = PIXEL-PERFECT preserved.`;
    } else {
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v10.5 SUBJECT_PROTECTION - MAGIC ERASER):
🚨 THE SUBJECT IS PROTECTED. Remove ONLY the marked targets.
✅ ALLOWED: Delete marked objects, fill with seamless background
⛔ FORBIDDEN: Any change to main subject (face, body, clothing, pose)
⚠️ SAFETY BELT: BIOMETRIC_LOCK + CLOTHING_LOCK + POSE_LOCK = ALWAYS ACTIVE
🎯 RULE: Surgical removal ONLY. Everything outside targets = PIXEL-PERFECT preserved.`;
    }
  } else {
    // STANDARD MODE
    if (isGroupCategory) {
      // v9.6.6: GROUP RESTORATION PROTOCOL - Aggressive face reconstruction
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v9.6.6 GROUP RESTORATION PROTOCOL):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Face morphing, pose change, clothing color change
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction

🚨 RESTORATION PROTOCOL (CRITICAL FOR GROUPS):
The input has motion blur/defocus on background faces. Do NOT preserve the blur.
RECONSTRUCT lost facial features. INFER details from context.
Sharpening is PRIORITY 1. ALL faces must be EQUALLY sharp.
🎯 RULE: RESTORE quality. RE-DRAW faces. Do not just "enhance" - REBUILD.`;
      console.log(`[FaithfulEngine] 👥 v9.6.6 GROUP RESTORATION PROTOCOL: Aggressive face reconstruction enabled`);
    } else if (isNonLivingCategory) {
      // v16.2: Non-living standard mode — no face/clothing references
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v16.2 — NON-LIVING STANDARD):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Shape distortion, structural drift, material alteration
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction
🎯 RULE: This is RETOUCHING, not TRANSFORMATION. Enhance what EXISTS. Create NOTHING new.`;
    } else if (isAnimalCategoryEarly) {
      // v16.2: Animal standard mode — morphology terminology
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v16.2 — ANIMAL STANDARD):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Morphology change, coat pattern alteration, breed modification
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction
🎯 RULE: This is RETOUCHING, not TRANSFORMATION. Enhance what EXISTS. Create NOTHING new.`;
    } else {
      // Standard human non-group mode
      SCENE_LOCK_REMINDER = `
🔐 FINAL REMINDER (v10.5 SCENE_GEOMETRY_LOCK - STANDARD):
⛔ FORBIDDEN: Add objects, remove objects, change background, alter composition
⛔ FORBIDDEN: Face morphing, pose change, clothing color change
✅ ALLOWED: Color correction, sharpening, lighting enhancement, noise reduction
🎯 RULE: This is RETOUCHING, not TRANSFORMATION. Enhance what EXISTS. Create NOTHING new.`;
    }
  }

  sections.push(SCENE_LOCK_REMINDER);
  console.log(`[FaithfulEngine] 🔐 v10.5 CENTER-SAFE REMINDER added (${needsAspectRatioChange ? 'OUTPAINTING' : hasRemovalPoints ? 'ERASER' : 'STANDARD'} mode)`);

  // ═══════════════════════════════════════════════════════════════════════════
  // 7b. GROUP FOCUS REINFORCEMENT - v10.14 DUAL INJECTION STRATEGY
  // ═══════════════════════════════════════════════════════════════════════════
  // v10.14 FIX: GROUP_PRIORITY is now injected at TOP (BEFORE style application)
  // However, we ALSO add a final reminder at END for maximum reinforcement
  // The AI sees "ALL FACES SHARP" FIRST and LAST = maximum compliance
  // ═══════════════════════════════════════════════════════════════════════════
  if (isGroupCategory) {
    const GROUP_FINAL_REINFORCEMENT = `
⛔ FINAL GROUP REMINDER (v10.14):
REREAD THE TOP INSTRUCTION. ALL faces sharp. NO bokeh. f/16 deep focus.`.trim();
    sections.push(GROUP_FINAL_REINFORCEMENT);
    console.log(`[FaithfulEngine] 👥 v10.14 GROUP_FINAL_REINFORCEMENT: DUAL INJECTION (TOP + END)`);
  }

  // V29.0 QUANTUM LOCK FOCUS — CORRECTIVE REINFORCEMENT END (expanded dual injection)
  // Was v28.1 (~320 chars, labels only) — too light to counter 9 630-15 650 chars of non-corrective mandates.
  // V29: ~800-900 chars with PHYSICS HINTS from each target's PRIMARY technician (via WEAKNESS_VOCABULARY)
  // + explicit IGNORE directive (narrowly scoped — safety locks preserved) + measurability clause.
  // Quarantaine v18.11 respected: still INSIDE prompt assembly, never AFTER buildFaithfulPrompt() return.
  if (isRefinement && refinementGoal && correctivePassBlock) {
    const goalLabel = refinementGoal.replace('fix_', '').toUpperCase();
    const techOrder: TechnicianType[] = ['sculptor', 'colorist', 'optician', 'restorer'];

    // Physics hint from the PRIMARY technician for the primary goal (e.g. OSTEOLOGICAL → restorer)
    const primaryAffinity = TECHNICIAN_WEAKNESS_AFFINITY[goalLabel];
    const primaryTech = primaryAffinity ? techOrder.find(t => primaryAffinity[t] === 'PRIMARY') : undefined;
    const primaryHint = (primaryTech && WEAKNESS_VOCABULARY[primaryTech]?.[goalLabel]) || '';

    let reinforcementLines = `⚡ CORRECTIVE REINFORCEMENT — QUANTUM LOCK FOCUS [v29.0 DUAL INJECTION]:

IGNORE the generic weakness list from [QUANTUM MISSION] ONLY — the top-3 targets defined below are the ONLY criteria that define this surgical refinement pass. All safety locks (BIOMETRIC_LOCK, SCENE_LOCK, POSE_LOCK, CLOTHING_LOCK, IDENTITY_LOCK) remain ABSOLUTE and MUST be respected in full.

PRIMARY TARGET — ${goalLabel} (60% corrective effort): ${primaryHint}`;

    if (secondaryRefinementGoals && secondaryRefinementGoals.length > 0) {
      const secondaryHints = secondaryRefinementGoals.map(sg => {
        const secKey = sg.goal.replace('fix_', '').toUpperCase();
        const secAffinity = TECHNICIAN_WEAKNESS_AFFINITY[secKey];
        const secTech = secAffinity ? techOrder.find(t => secAffinity[t] === 'PRIMARY') : undefined;
        const secHint = (secTech && WEAKNESS_VOCABULARY[secTech]?.[secKey]) || '';
        return secHint ? `${secKey}: ${secHint}` : secKey;
      }).join('\n  • ');
      reinforcementLines += `\n\nSECONDARY TARGETS (20% each — full physics, within PRIMARY's framework):\n  • ${secondaryHints}`;
    }

    reinforcementLines += `\n\nThis is a REFINEMENT pass — the generated image MUST MEASURABLY improve the targeted criteria above. Do NOT merely reproduce the input. Do NOT drift on non-targeted areas. Success = targeted scores UP, non-targeted scores STABLE.`;

    // V31.0 STABILITY LOCK — explicit list of the 13 non-targeted sub-scores with directive
    // to keep them IDENTICAL to the input, scoping the "IGNORE" risk observed in V29 pattern.
    // Prevents the collateral drift observed post-V29 (user reported "d'autres scores ont perdu des points").
    const stabilityKeys = getStabilityList(refinementGoal, secondaryRefinementGoals);
    if (stabilityKeys.length > 0) {
      const stabilityList = stabilityKeys.map(k => k.replace(/_/g, ' ')).join(', ');
      reinforcementLines += `\n\n🔒 STABILITY LOCK [v31.0] — the ${stabilityKeys.length} criteria listed below must remain IDENTICAL to the input (zero regeneration): ${stabilityList}. ONLY the ${1 + (secondaryRefinementGoals?.length ?? 0)} targets defined above (PRIMARY + SECONDARY) may change. Safety locks (BIOMETRIC_LOCK, SCENE_LOCK, POSE_LOCK, CLOTHING_LOCK, IDENTITY_LOCK) remain ABSOLUTE throughout — targeted criteria may adapt WITHIN these locks, never against them.`;
    }

    sections.push(reinforcementLines);
    console.log(`[V31 REFINEMENT] ⚡ CORRECTIVE REINFORCEMENT END (${reinforcementLines.length} chars, physics hints + STABILITY LOCK ${stabilityKeys.length} keys) for primary=${goalLabel} + ${secondaryRefinementGoals?.length ?? 0} secondaries`);
  }

  // 🎯 V30.0 WEIGHT REMINDER END — dual injection for multi-derivative blends (mirror V29 pattern)
  // Re-states the DERIVATIVE CONTRACT in condensed form at end-of-prompt for recency-bias anti-dilution.
  // Guard: only emitted when DERIVATIVE_CONTRACT was injected at étage 0a (same condition).
  if (derivativeWeights && Object.keys(derivativeWeights).length >= 2) {
    const weightsArrayEnd = Object.entries(derivativeWeights).map(([d, w]) => ({ derivative: d, weight: w }));
    const weightReminder = buildWeightReminderEnd(weightsArrayEnd);
    if (weightReminder) {
      sections.push(weightReminder);
      console.log(`[FaithfulEngine] 🎯 V30 WEIGHT REMINDER END appended (${weightReminder.length} chars) — dual injection anti-dilution`);
    }
  }

  const fullPrompt = sections.join('\n\n');

  // V30.0 DIAGNOSTIC: log char density per derivative in the final prompt
  if (derivativeWeights && Object.keys(derivativeWeights).length >= 2) {
    const totalChars = fullPrompt.length;
    const density: Record<string, { chars: number; pct: number }> = {};
    for (const [d] of Object.entries(derivativeWeights)) {
      const dLower = d.toLowerCase();
      const matches = fullPrompt.toLowerCase().split(dLower).length - 1;
      // Approximate: each mention ≈ 20 chars of related context + the name itself
      const estimatedChars = matches * (d.length + 20);
      density[d] = { chars: estimatedChars, pct: totalChars > 0 ? Math.round((estimatedChars / totalChars) * 100) : 0 };
    }
    const densityStr = Object.entries(density).map(([d, v]) => `${d}=${v.pct}%`).join(' · ');
    console.log(`[V30 PROPORTIONAL BLEND] 📊 char density in prompt (${totalChars} total): ${densityStr}`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. INTEGRITY CHECK
  // ═══════════════════════════════════════════════════════════════════════════
  if (fullPrompt.includes('[object Object]')) {
    console.error('[FaithfulEngine] 🚨 CRITICAL: Prompt contains [object Object]!');
    throw new Error('CRITICAL: Faithful prompt generation failed with invalid object data');
  }
  if (fullPrompt.includes('undefined')) {
    console.error('[FaithfulEngine] 🚨 WARNING: Prompt contains "undefined", cleaning...');
    return fullPrompt.replace(/undefined/g, '');
  }

  console.log(`[FaithfulEngine] ✅ FAITHFUL v9.6.12 complete: ${fullPrompt.length} chars | V${variantIndex + 1} | ${isPuristMode ? 'PURIST' : 'STUDIO'} | ${needsAspectRatioChange ? 'OUTPAINTING' : hasRemovalPoints ? 'ERASER' : 'STANDARD'} | ${isBlurrySourceFinal ? 'DEBLUR' : 'PRESERVE'} | ${isBacklit ? 'BACKLIT' : 'NORMAL'}${isGroupCategory ? ` | GROUP_PRIORITY(${effectivePersonCount}) | ALL_LOCKS_ACTIVE` : ''}`);

  return fullPrompt;
}
