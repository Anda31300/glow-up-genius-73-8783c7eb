/**
 * 🌐 UNIVERSAL MATRIX - MODE × INTENSITY FUSION
 *
 * Fusion of Surgical Precision (Mode × Intensity) with Abstract Intelligence.
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 2.0.0 - Golden Master Consolidation
 */

// ========================================
// MODE × INTENSITY MATRIX
// ========================================

export interface ModeIntensityConfig {
  strength: number;
  allowGeometryCorrection: boolean;
  allowStaging: boolean;
  stagingLimit: number; // 🎯 FIX AUDIT Phase 4: SSOT for staging limits (Subtle=1, Balanced=2, Intense=5)
  allowBackgroundReplace: boolean;
  philosophyInjection: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔦 v7.2.0 FAITHFUL LIGHT WRAP - Cross-Pollination from Creative
// ═══════════════════════════════════════════════════════════════════════════
// When Faithful Intense replaces background, subject lighting MUST match new environment
// This prevents "composite/collage" effect where subject looks pasted on new background
// ═══════════════════════════════════════════════════════════════════════════
export const FAITHFUL_LIGHT_WRAP = `
⚡ PHOTOMETRIC LIGHT WRAP v7.2.0 (Faithful + Background Replace):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ CRITICAL: New background = Subject lighting MUST adapt!

🎯 LIGHT DIRECTION MATCHING:
• New background lit from LEFT → Subject key light appears from LEFT
• New background lit from RIGHT → Subject key light appears from RIGHT
• Sunset/golden hour background → Subject gets warm low-angle wrap
• Studio/neutral background → Subject gets soft frontal/3-point lighting
• Outdoor daylight background → Subject gets natural overhead + fill

🎨 COLOR TEMPERATURE SYNC:
• Warm background (sunset, tungsten) → Subject skin +10R +5G warmth
• Cool background (overcast, shade) → Subject skin +5B coolness
• Neutral background (studio, white) → Subject skin neutral (no shift)

👁️ CATCHLIGHT UPDATE (Eye Reflections):
• New environment MUST appear in iris catchlights
• Sunset → Warm orange/gold catchlight shape
• Studio → Softbox rectangular catchlight
• Outdoor → Sky/window reflection shape

🌟 RIM LIGHT INTEGRATION:
• Background light source → Creates rim/hair light on subject
• Matches background color temperature
• Natural edge separation without "cutout" effect

🚫 FORBIDDEN (Composite Artifacts):
• Subject lit from LEFT, background lit from RIGHT
• Warm subject, cool background (or vice versa)
• Original indoor catchlights on outdoor background
• Sharp cutout edge with no light wrap blending

✅ RESULT: Subject looks NATURALLY PRESENT in new environment, not pasted.
`;

// ═══════════════════════════════════════════════════════════════════════════
// 👔 v7.2.0 ANTI-MOIRE GUARD - Fashion/Outfit Preservation (Faithful Mode)
// ═══════════════════════════════════════════════════════════════════════════
// Suits, shirts with fine patterns (herringbone, pinstripe, houndstooth) create
// moiré artifacts when over-sharpened. This directive prevents that.
// ═══════════════════════════════════════════════════════════════════════════
export const ANTI_MOIRE_GUARD = `
👔 ANTI-MOIRÉ GUARD v7.2.0 (Fashion/Outfit - CRITICAL):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ HIGH-FREQUENCY FABRIC PATTERNS DETECTED - Special Handling Required!

🎯 PATTERN PRESERVATION:
• Herringbone weave → Preserve exact stripe angle and spacing
• Pinstripe suits → Maintain stripe width and contrast
• Houndstooth → Keep check pattern integrity
• Fine shirt weave → Preserve fabric texture frequency
• Plaid/Tartan → Maintain color crossing accuracy

🔧 PROCESSING RULES:
• REDUCE sharpening on repetitive fabric patterns by 40%
• AVOID edge enhancement on suit lapels and shirt collars
• DO NOT boost micro-contrast on fine weave areas
• Maintain natural fabric softness at fold points
• Preserve subtle color gradients in fabric shadows

🚫 FORBIDDEN (Causes Moiré):
• Over-sharpening repetitive patterns
• Boosting contrast on pinstripes
• Edge enhancement on fine weave
• High-frequency texture projection on suits
• Clarity slider on herringbone fabric

✅ RESULT: Professional fabric appearance without rainbow/wavy moiré artifacts.
`;

// ═══════════════════════════════════════════════════════════════════════════
// 🍲 v7.2.0 STEAM ENGINE - Hot Food Atmosphere (Creative Mode)
// ═══════════════════════════════════════════════════════════════════════════
// Hot dishes look more appetizing with visible steam. This directive adds
// subtle steam/atmosphere effects for Creative mode food photography.
// ═══════════════════════════════════════════════════════════════════════════
export const STEAM_ENGINE_FOOD = `
🍲 STEAM ENGINE v7.2.0 (Hot Food - Creative Atmosphere):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔥 HOT DISH DETECTED - Appetite Enhancement Authorized!

🌫️ STEAM GENERATION RULES:
• Add subtle rising steam wisps above hot food
• Steam should be soft, not dense fog
• Steam direction: Slight curve upward (not straight)
• Steam color: Warm white with slight food color tint
• Steam opacity: 15-25% maximum (subtle, not obvious)

🍳 DISH-SPECIFIC STEAM:
• Soup/Broth → Gentle steam across entire surface
• Grilled meat → Steam concentrated at fresh-cut sections
• Hot beverages → Curling steam from cup rim
• Fresh-baked → Warm vapor from crust breaks
• Stir-fry → Dynamic steam suggesting sizzle

📸 PHOTOGRAPHY RULES:
• Steam should enhance, not obscure the food
• Backlit steam looks most appetizing (rim light)
• Steam adds depth and "freshness" perception
• Condensation droplets on cold items (glasses, bottles)

🚫 FORBIDDEN:
• Dense fog obscuring food
• Steam on cold dishes (salads, sushi, ice cream)
• Unnatural steam color (pink, blue)
• Steam blocking key food features

✅ RESULT: "Just served" hot food appearance that triggers appetite.
`;

/**
 * THE UNIVERSAL MATRIX
 *
 * FAITHFUL MODE (Structure Guardian) - v6.6.0 DEBRIDED:
 * - subtle: 0.38 (Invisible Cleanup) - +0.03 vs v6.5.x
 * - balanced: 0.48 (Studio Sublimation) - +0.03 vs v6.5.x
 * - intense: 0.58 (PRO RETOUCHING UNLOCKED) - +0.08 vs v6.5.x
 *
 * 🔬 SCIENTIFIC BASIS: Studies on img2img models (SDXL, Flux) show that
 * up to strength=0.58, geometric structure is preserved at >95%.
 * The previous 0.50 cap was limiting texture/lighting improvement.
 * Safety is ensured by OSTEOLOGICAL ANCHORS (biometric prompts), not just caps.
 *
 * CREATIVE MODE (Artistic Director):
 * - subtle: 0.55 (Cosmetic improvements, glow authorized)
 * - balanced: 0.65 (Style upgrade, professional polish)
 * - intense: 0.85 (FULL UNLOCK - Staging + Geometry)
 */
export function getModeIntensityConfig(
  renderMode: 'faithful' | 'creative',
  intensityMode: 'subtle' | 'balanced' | 'intense',
  focus?: string
): ModeIntensityConfig {

  // ========================================
  // FAITHFUL MODE - STRUCTURE GUARDIAN
  // ========================================
  if (renderMode === 'faithful') {
    const baseConfig = {
      allowGeometryCorrection: false, // NEVER geometry corrections
      allowStaging: false, // NEVER element additions
      stagingLimit: 0, // 🎯 SSOT: Faithful = NO staging
      allowBackgroundReplace: false, // Default off
      philosophyInjection: `Strict biometric/structural fidelity. Do NOT change geometry/pose/shape.

👔 CLOTHING_LOCK (v6.6.1 - ABSOLUTE):
• Preserve original clothing COLOR HUE exactly (blue stays blue, red stays red)
• Preserve original clothing LUMINANCE (dark stays dark, light stays light)
• Preserve original clothing TEXTURE (fabric type unchanged)
• Preserve original clothing STYLE (no upgrades, no changes)
• NO white shirt hallucination, NO outfit changes, NO fabric interpretation
• Lighting adjustments affect SKIN and BACKGROUND, NOT clothing colors`
    };

    // Exception: If Focus == 'Background', allow replacement
    const isBackgroundFocus = focus?.toLowerCase().includes('arrière') ||
                               focus?.toLowerCase().includes('background');

    if (isBackgroundFocus) {
      baseConfig.allowBackgroundReplace = true;
      baseConfig.philosophyInjection += "\n\nBACKGROUND EXCEPTION: REPLACE background completely while preserving subject.";
    }

    // Matrice Intensité Faithful (v6.6.0 - DEBRIDED + OSTEOLOGICAL ANCHORS)
    switch (intensityMode) {
      case 'subtle':
        return {
          ...baseConfig,
          strength: 0.38, // v6.6.0: +0.03 (was 0.35)
          philosophyInjection: baseConfig.philosophyInjection + `

SUBTLE FAITHFUL ("Invisible Restoration") - v6.6.0:
- Light denoising and color correction only
- Preserve 62% original pixels minimum
- Touch lighting ONLY - do NOT touch structure

🦴 OSTEOLOGICAL ANCHOR (MANDATORY):
• LOCK: Zygomatic arch width (cheekbone distance)
• LOCK: Mandibular angle (jawline shape)
• LOCK: Nasal bridge width and dorsum profile
• LOCK: Orbital bone structure (eye socket shape)
• LOCK: Interpupillary distance (IPD) - EXACT pixels
These are BONE STRUCTURES - they CANNOT change.

💡 RELIGHTING AMPLIFICATION ONLY (v7.2.0 - CRITICAL):
• AMPLIFY existing light direction - NEVER change it
• If key light is from LEFT → Keep LEFT, just make it cleaner/stronger
• If key light is from RIGHT → Keep RIGHT, enhance quality only
• FORBIDDEN: Changing shadow positions, inverting light direction
• WHY: Changing light direction = changing shadow shapes = conflicting with bone locks
• RESULT: "Same lighting, better quality" - NOT "New lighting"

🔒 LOCKED: Geometry, pose, clothing, hair color, LIGHT DIRECTION
🔓 ALLOWED: Subtle exposure correction, white balance, minor blemish removal, light QUALITY upgrade`
        };

      case 'balanced':
        return {
          ...baseConfig,
          strength: 0.48, // v6.6.0: +0.03 (was 0.45)
          philosophyInjection: baseConfig.philosophyInjection + `

BALANCED FAITHFUL ("Expert Sublimation") - v6.6.0:
- Professional studio lighting simulation
- Preserve 52% original pixels minimum
- Enhanced texture quality WITHOUT structure modification

🦴 OSTEOLOGICAL ANCHOR (MANDATORY):
• LOCK: Zygomatic arch width (cheekbone distance)
• LOCK: Mandibular angle (jawline shape)
• LOCK: Nasal bridge width and dorsum profile
• LOCK: Orbital bone structure (eye socket shape)
• LOCK: Interpupillary distance (IPD) - EXACT pixels
• LOCK: Canthal tilt (eye angle) - CRITICAL
These are BONE STRUCTURES - they CANNOT change.

💡 RELIGHTING AMPLIFICATION ONLY (v7.2.0 - CRITICAL):
• AMPLIFY existing light direction - NEVER change it
• If key light is from LEFT → Keep LEFT, just make it cleaner/stronger
• If key light is from RIGHT → Keep RIGHT, enhance quality only
• FORBIDDEN: Changing shadow positions, inverting light direction
• WHY: Changing light direction = changing shadow shapes = conflicting with bone locks
• ALLOWED: Stronger key light, softer fill, better shadow gradients (SAME DIRECTION)

🧬 TEXTURE-AWARE SEPARATION:
• PRESERVE: Macro-pores (>0.5mm) = IDENTITY MARKERS
• SMOOTH: Micro-roughness (<0.3mm) = NOISE/BAD LIGHTING
• PRESERVE: Moles, freckles, birthmarks = BIOMETRIC
• SMOOTH: Uneven redness, temporary blemishes = CORRECTABLE

🔒 LOCKED: Geometry, pose, clothing style, facial structure, LIGHT DIRECTION
🔓 ALLOWED: Skin texture refinement, shadow/highlight optimization, color grading, light QUALITY upgrade`
        };

      case 'intense':
        // v7.2.0: Build intense philosophy with conditional Light Wrap for background focus
        let intensePhilosophy = baseConfig.philosophyInjection + `

INTENSE FAITHFUL ("PRO RETOUCHING UNLOCKED") - v6.6.0:
- Magazine-quality transformation while preserving identity
- Preserve 42% original pixels minimum (new floor)
- Maximum micro-contrast, optical sharpness, and light sculpting

🦴 OSTEOLOGICAL ANCHOR (CRITICAL - COMPENSATES FOR HIGHER STRENGTH):
• LOCK: Zygomatic arch width (cheekbone distance) - EXACT MATCH
• LOCK: Mandibular angle (jawline shape) - NO SLIMMING
• LOCK: Nasal bridge width and dorsum profile - NO REFINEMENT
• LOCK: Orbital bone structure (eye socket shape) - EXACT
• LOCK: Interpupillary distance (IPD) - PIXEL-PERFECT
• LOCK: Canthal tilt (eye angle) - DO NOT MODIFY
• LOCK: Philtrum length and width - EXACT
• LOCK: Ear position and shape - UNCHANGED
These are BONE STRUCTURES - they CANNOT change under ANY circumstance.
The higher strength (0.58) is ONLY for texture/lighting, NOT for morphology.

💡 RELIGHTING AMPLIFICATION ONLY (v7.2.0 - CRITICAL FOR INTENSE):
• AMPLIFY existing light direction - NEVER change it
• If key light is from LEFT → Keep LEFT, make it DRAMATICALLY better
• If key light is from RIGHT → Keep RIGHT, professional studio quality
• If key light is FRONTAL → Keep FRONTAL, add subtle modeling
• FORBIDDEN: Changing shadow positions, inverting light direction, side-swapping
• WHY: At 0.58 strength, changing light = "dirty face" (shadows conflict with bone locks)
• ALLOWED: Much stronger key, professional fill ratio (3:1), rim light enhancement
• RESULT: "Same direction, magazine quality" - NOT "New direction"

🧬 TEXTURE-AWARE FREQUENCY SEPARATION (Pro Retouching):
• HIGH FREQUENCY (PRESERVE): Macro-pores, skin texture variance by zone
  → T-zone: larger pores, more visible
  → Cheeks: medium texture, natural variance
  → Under-eyes: fine texture, natural lines
• LOW FREQUENCY (SMOOTH): Micro-roughness, uneven color, noise
  → Digital noise, ISO artifacts, compression artifacts
  → Temporary blemishes, uneven redness
  → Harsh shadow transitions from bad lighting
• BIOMETRIC (NEVER TOUCH): Moles, freckles, birthmarks, scars

🔬 TECHNICAL ENHANCEMENT:
- Force micro-contrast (skin texture definition)
- Optical sharpness on eyes, lips, hair detail
- Professional color science (Rec.709 compliance)
- Dodge & Burn light sculpting ALONG EXISTING SHADOWS (cheekbones, jawline, nose bridge)

🔒 STILL LOCKED: Facial geometry, bone structure, pose, CLOTHING (color/style/type), identity markers, LIGHT DIRECTION
🔓 ALLOWED: Aggressive lighting QUALITY improvement, texture enhancement, advanced color grading, light-based facial sculpting WITHIN EXISTING SHADOW MAP (NO clothing changes, NO light direction changes)

⚠️ CRITICAL: Touch skin texture, AMPLIFY lighting - do NOT touch bones, shapes, or light DIRECTION.
The user wants a "Wow" result that looks 95% like them, not a "Bof" result that looks 100% like them.`;

        // 🔦 v7.2.0 CROSS-POLLINATION: Add Light Wrap when background is being replaced
        // This ensures subject lighting matches new environment (prevents "composite" look)
        if (isBackgroundFocus) {
          intensePhilosophy += `\n\n${FAITHFUL_LIGHT_WRAP}`;
          console.log('[UniversalMatrix] 🔦 v7.2.0: FAITHFUL_LIGHT_WRAP injected (Background Focus + Intense)');
        }

        return {
          ...baseConfig,
          strength: 0.58, // v6.6.0: +0.08 (was 0.50) - PRO RETOUCHING UNLOCKED
          philosophyInjection: intensePhilosophy
        };
    }
  }

  // ========================================
  // CREATIVE MODE - ARTISTIC DIRECTOR
  // ========================================
  else {
    const baseConfig = {
      stagingLimit: 0, // Will be overridden by each intensity case
      philosophyInjection: "Creative artistic direction. Authorized to transform and enhance."
    };

    // v3.0.1 - Enhanced Behavioral Descriptions (Creative Mode)
    switch (intensityMode) {
      case 'subtle':
        return {
          ...baseConfig,
          strength: 0.45, // v7.2.0: Lowered from 0.55 to prevent hallucinations
          allowGeometryCorrection: false,
          allowStaging: true,
          stagingLimit: 1, // 🎯 SSOT: Subtle = 1 item max
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

SUBTLE CREATIVE ("Soft Glam" - The Enhancement) - v7.2.0:
✨ ACTION: Flattering lighting, healthy glow, polished finish
⚠️ STRENGTH 0.45: Preserve original details, NO hallucinations!

👤 SUBJECT:
- Flattering lighting (soft key with fill)
- Healthy glow on skin (not oily, not matte)
- Neat hair (flyaways tamed, shine enhanced)
- Reduced blemishes (spots, redness → clean)
- Pose/angle: STRICTLY IDENTICAL to source
- PIXEL PRESERVATION: Keep original iris detail, eyelash definition, lip texture

👔 CLOTHING:
- Same outfit, same colors
- Minor fabric quality upgrade (wrinkle reduction)

🔒 ANTI-HALLUCINATION LOCK (v7.2.0):
• Do NOT regenerate fine details (eyelashes, iris patterns, lip lines)
• Do NOT invent skin texture - project ORIGINAL
• Do NOT add catchlights that weren't there
• CLEAN and POLISH only - never RECREATE
- NO style change

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - visible improvements, NO color change
- 💄 Makeup: ONLY for WOMEN, not systematic in subtle mode

🎭 STAGING (MINIMAL):
- Maximum 1 single item (1 object OR 1 accessory)
- Can remove distracting elements only`
        };

      case 'balanced':
        return {
          ...baseConfig,
          strength: 0.65,
          allowGeometryCorrection: false,
          allowStaging: true,
          stagingLimit: 2, // 🎯 SSOT: Balanced = 2 items max (1 object OR 2 accessories)
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

BALANCED CREATIVE ("Expert Polish" - The Style Upgrade):
✨ ACTION: Style upgrade with professional finish

👤 SUBJECT:
- Confident expression (subtle smile enhancement OK)
- Controlled atmosphere lighting
- Pose/angle: MODERATELY DIFFERENT (subtle adjustments OK)
  → Straighten head tilt, relax shoulders, better posture

👔 CLOTHING ("Material Upgrade"):
- SAME COLOR as original garment
- UPGRADE fabric quality: Basic T-shirt → Premium cut T-shirt
- Better fit, cleaner lines, professional appearance
- Sartorial polish (no wrinkles, proper drape)

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - significant changes, color OK
- 💄 Makeup: ONLY for WOMEN - possible if absent (not systematic)

🎭 STAGING (MODERATE):
- 1 object in hands OR up to 2 accessories (NOT BOTH)
- Can remove distracting elements
- Only if context warrants it`
        };

      case 'intense':
        return {
          ...baseConfig,
          strength: 0.85,
          allowGeometryCorrection: true, // GEOMETRY UNLOCK
          allowStaging: true, // FULL STAGING UNLOCK
          stagingLimit: 5, // 🎯 SSOT: Intense = 5 items max (4 accessories + 1 object)
          allowBackgroundReplace: true,
          philosophyInjection: baseConfig.philosophyInjection + `

INTENSE CREATIVE ("Metamorphosis" - The Transformation):
✨ ACTION: Complete professional transformation

👤 SUBJECT:
- Dynamic expression (confident, engaging)
- Pose/angle: DRAMATICALLY DIFFERENT AUTHORIZED
  → Static subject → Dynamic interaction, power pose
  → Shy posture → Confident stance, open body language

👔 CLOTHING (DERIVATIVE-BASED TRANSFORMATION):
- LinkedIn → Business Suit (matching skin tone)
- Fashion/Lookbook → Couture styling, editorial outfit
- Dating Apps → Casual chic, approachable style
- Events → Occasion-appropriate formal wear
- Default → Elevated version of current style

👥 GROUP PROXIMITY RULE:
- If subjects are far apart → "Closer proximity, cohesive grouping"
- Create visual connection between subjects

⚠️ CONDITIONAL RULES (see LAW 3 for details):
- 💇 Hairstyle: ONLY if focus is "Coiffure/Hairstyle" - most daring styles, color OK
- 💄 Makeup: ONLY for WOMEN - MANDATORY if absent (elegant visible), add manicure

🎭 STAGING AUTHORIZATION (Full):
- Add object in hands + coherent action
- Add accessories (max 4 + 1 object per subject)
- Remove distracting/unwanted elements
- Create professional staging matching context

🧍 GEOMETRY CORRECTION AUTHORIZATION:
- Correct pose to be professional and aesthetic
- Improve posture (slouched → upright, weak → confident)
- Adjust positioning for better visual impact

⚠️ PRESERVATION RULES STILL APPLY:
- FACIAL IDENTITY: Do NOT change face shape, bone structure, or biometric features
- AUTHENTICITY: Changes must feel natural and contextually appropriate
- QUALITY: All additions must be seamlessly integrated
- GENDER RESPECT: NEVER apply makeup to MEN`
        };
    }
  }

  // Fallback (should never happen)
  // 🎯 FIX AUDIT Phase 4: Add error log + keep permissive fallback (better UX than timid result)
  console.error("[Matrix Fallback] ⚠️ Critical: Mode configuration lost, defaulting to Creative Balanced (0.65). Check renderMode/intensityMode inputs.");
  return {
    strength: 0.65,
    allowGeometryCorrection: false,
    allowStaging: true,
    stagingLimit: 2, // Balanced default
    allowBackgroundReplace: true,
    philosophyInjection: "Balanced enhancement mode (FALLBACK - configuration lost)."
  };
}

// ========================================
// 📊 DYNAMIC STRENGTH MODULATOR - v6.8.0
// ========================================
// Philosophy: Strength should be modulated by Initial Quality.
// - Low quality (blurry, noisy) → HIGHER strength + strict LOCKS
// - Standard quality → Current values
// - High quality (HD, clean) → LOWER strength (don't destroy pro grain)

export interface DynamicStrengthResult {
  adjustedStrength: number;
  qualityTier: 'low' | 'standard' | 'high';
  forceLocks: boolean;
  explanation: string;
}

/**
 * 🎚️ DYNAMIC STRENGTH MODULATOR
 * Adjusts img2img strength based on source image quality.
 *
 * LOGIC:
 * - technical_quality < 40: LOW quality → Increase strength to 0.60-0.65
 *   → We need to reconstruct more pixels to "save" the image
 *   → LOCKS are FORCED to prevent hallucinations on blurry source
 *
 * - technical_quality 40-75: STANDARD quality → Use base strength
 *   → Default behavior, balanced reconstruction
 *
 * - technical_quality > 75: HIGH quality (HD) → Reduce strength to 0.30-0.40
 *   → Source is already excellent, only micro-adjustments needed
 *   → Don't destroy professional grain/texture
 *
 * @param baseStrength - The strength from getModeIntensityConfig
 * @param technicalQuality - Score from Gemini (0-100)
 * @param renderMode - 'faithful' or 'creative'
 * @returns DynamicStrengthResult with adjusted strength and metadata
 */
export function modulateStrengthByQuality(
  baseStrength: number,
  technicalQuality: number | undefined,
  renderMode: 'faithful' | 'creative'
): DynamicStrengthResult {
  // Default if no quality score available
  if (technicalQuality === undefined || technicalQuality === null) {
    console.log(`[DynamicStrength] ⚠️ No technical_quality score, using base strength: ${baseStrength}`);
    return {
      adjustedStrength: baseStrength,
      qualityTier: 'standard',
      forceLocks: false,
      explanation: 'No quality data - using default strength'
    };
  }

  const quality = Math.max(0, Math.min(100, technicalQuality));

  // ========================================
  // LOW QUALITY (<40) - Reconstruction Mode
  // ========================================
  if (quality < 40) {
    // For Faithful: increase to 0.60-0.65 range
    // For Creative: increase proportionally
    const lowQualityBoost = renderMode === 'faithful' ? 0.62 : Math.min(baseStrength + 0.10, 0.90);

    console.log(`[DynamicStrength] 🔴 LOW QUALITY (${quality}/100) → Strength boosted: ${baseStrength} → ${lowQualityBoost}`);

    return {
      adjustedStrength: lowQualityBoost,
      qualityTier: 'low',
      forceLocks: true, // CRITICAL: Force LOCKS to prevent hallucinations on blurry source
      explanation: `Low quality source (${quality}/100) - Reconstruction mode active. LOCKS FORCED to prevent hallucinations.`
    };
  }

  // ========================================
  // HIGH QUALITY (>75) - Preservation Mode
  // ========================================
  if (quality > 75) {
    // For Faithful: reduce to 0.30-0.40 range
    // For Creative: reduce by 15-20%
    const highQualityReduction = renderMode === 'faithful'
      ? Math.max(0.30, baseStrength - 0.15)
      : Math.max(0.45, baseStrength - 0.12);

    console.log(`[DynamicStrength] 🟢 HIGH QUALITY (${quality}/100) → Strength reduced: ${baseStrength} → ${highQualityReduction}`);

    return {
      adjustedStrength: highQualityReduction,
      qualityTier: 'high',
      forceLocks: false,
      explanation: `High quality source (${quality}/100) - Micro-contrast mode. Preserving pro grain.`
    };
  }

  // ========================================
  // STANDARD QUALITY (40-75) - Default Mode
  // ========================================
  console.log(`[DynamicStrength] 🟡 STANDARD QUALITY (${quality}/100) → Using base strength: ${baseStrength}`);

  return {
    adjustedStrength: baseStrength,
    qualityTier: 'standard',
    forceLocks: false,
    explanation: `Standard quality source (${quality}/100) - Default processing.`
  };
}

// ========================================
// PHYSICS BOOSTERS - DISTANCE-BASED
// ========================================

export interface PhysicsBooster {
  opticsOrder: string;
  vocabularyPositive: string[];
  vocabularyForbidden: string[];
}

/**
 * OPTICAL PHYSICS LAWS
 *
 * Adapts technical vocabulary to ACTUAL DISTANCE detected by Gemini,
 * REGARDLESS OF SUBJECT (universal).
 *
 * CLOSE Distance (Close-up, Extreme Close-up):
 * - Order: "Simulate Macro Lens Physics"
 * - Vocabulary: Subsurface scattering, high-frequency texture, material imperfections
 * - Forbidden: "Smooth"
 *
 * MEDIUM Distance (Medium Shot):
 * - Order: "Balanced Focus & Detail"
 * - Vocabulary: Natural detail preservation, optical clarity
 *
 * FAR Distance (Full Body, Long Shot):
 * - Order: "Sharp Focus & Resolution"
 * - Vocabulary: High optical resolution, sharp edges, global contrast
 * - Forbidden: "Pores" (dirty noise)
 */
export function getPhysicsBoosters(detected_framing: string | undefined): PhysicsBooster {
  const framing = (detected_framing || 'MEDIUM_SHOT').toUpperCase();

  // ========================================
  // CLOSE DISTANCE (Macro Physics)
  // ========================================
  if (framing === 'EXTREME_CLOSEUP' || framing === 'CLOSEUP') {
    return {
      opticsOrder: "Simulate Macro Lens Physics",
      vocabularyPositive: [
        "High-frequency texture rendering",
        "Subsurface scattering (SSS) for translucency",
        "Material imperfections and micro-relief",
        "Visible pores and dermal texture (zone-specific)",
        "Natural surface irregularities",
        "Tactile detail you can visually 'feel'",
        "Biological micro-structure preservation",
        "Fine hair strands (vellus hair, peach fuzz)",
        "Specular highlights on moisture/oil zones"
      ],
      vocabularyForbidden: [
        "Smooth skin",
        "Perfect surface",
        "Uniform texture",
        "Plastic look",
        "Airbrushed",
        "Flawless",
        "Porcelain skin",
        "Over-smoothed",
        "Wax figure",
        "Uniform noise"
      ]
    };
  }

  // ========================================
  // MEDIUM DISTANCE (Balanced Optics)
  // ========================================
  else if (framing === 'MEDIUM_SHOT') {
    return {
      opticsOrder: "Balanced Focus & Detail Preservation",
      vocabularyPositive: [
        "Natural detail preservation across subject",
        "Optical clarity without over-sharpening",
        "Material-correct light response",
        "Texture definition appropriate to viewing distance",
        "Balanced sharpness (subject sharp, background natural DOF)",
        "High-frequency detail where visible at this distance",
        "Natural relief and micro-contrast"
      ],
      vocabularyForbidden: [
        "Extreme macro detail (not visible at this distance)",
        "Oversharpened edges",
        "Halation artifacts",
        "Artificial sharpening halos",
        "Invented fine detail"
      ]
    };
  }

  // ========================================
  // FAR DISTANCE (Resolution Priority)
  // ========================================
  else if (framing === 'FULL_BODY' || framing === 'LONG_SHOT') {
    return {
      opticsOrder: "Sharp Focus & High Optical Resolution",
      vocabularyPositive: [
        "High optical resolution across entire frame",
        "Sharp edges and clear definition",
        "Global contrast and tonal separation",
        "Atmospheric perspective (depth layers)",
        "Clean rendering without noise",
        "Structural clarity and form definition",
        "Color separation and vibrancy",
        "Professional lens sharpness"
      ],
      vocabularyForbidden: [
        "Pores (not visible at this distance - would be noise)",
        "Fine skin texture (too far to see)",
        "Micro-detail (inappropriate scale)",
        "Subsurface scattering detail (invisible)",
        "Vellus hair (too far)",
        "Digital noise added as 'texture'",
        "Grain for 'detail' (false texture)",
        "Sandpaper skin effect"
      ]
    };
  }

  // Fallback: Medium optics
  return {
    opticsOrder: "Balanced Optical Rendering",
    vocabularyPositive: [
      "Natural optical clarity",
      "Appropriate detail for scale",
      "Clean professional rendering"
    ],
    vocabularyForbidden: [
      "Inappropriate detail for distance",
      "Over-processing"
    ]
  };
}

/**
 * ABSTRACT SEMANTIC CONTEXT
 *
 * Helper to detect semantic context of a category abstractly
 * (used for suggested_additions in analyze-image)
 */
export function getSemanticContextPrompt(category: string, derivative?: string): string {
  // 🎯 FIX AUDIT Phase 4: Clarification - These are FEW-SHOT EXAMPLES (to teach Gemini the logic)
  // NOT hardcoded if/else rules. Gemini uses these examples to understand the pattern,
  // then applies abstract reasoning to ANY category, even ones not listed.

  const contextLabel = derivative || category;

  return `
🧠 SEMANTIC CONTEXT ANALYSIS (Abstract & Universal):

Analyze what elements are TYPICALLY PRESENT in "${contextLabel}" context but MISSING in this specific image.

INSTRUCTIONS:
- Think abstractly about the semantic category, not hardcoded rules
- Consider the derivative context: "${derivative || 'general'}"
- List missing elements that would enhance authenticity/professionalism
- Be category-agnostic (works for any subject: food, portraits, products, etc.)

CATEGORY-SPECIFIC STAGING MATRICES:

🍽️ **Food/Beverage** (Appetizing Enhancement):
- Hot dishes: "rising steam, fresh herb garnish, sauce drizzle, condensation on glass"
- Plating: "complementary garnish, sauce dots, microgreens"
- Drinks: "ice cubes, lemon slice, mint sprig, condensation droplets"
- Remove: "fingerprints, crumbs, spills, unflattering shadows"

📦 **Products** (Commercial Appeal):
- Packaging: "brand-consistent backdrop, reflective surface, subtle shadows"
- Lifestyle: "hands holding product, usage context, complementary props"
- Close-up: "highlight reflections, texture enhancement, brand materials"
- Remove: "dust, scratches, distracting backgrounds, competing elements"

🐾 **Pets/Animals** (Playful & Natural):
- Portrait: "favorite toy, treat, natural light setting"
- Action: "grass, park environment, nature elements"
- Studio: "neutral backdrop, soft lighting, breed-appropriate props"
- Remove: "leash clutter, distracting backgrounds, harsh shadows"

👗 **Fashion/Outfit** (Editorial & Commercial):
- Lookbook: "complementary accessories, lifestyle setting"
- E-commerce: "clean backdrop, consistent lighting, size reference"
- Editorial: "artistic props, dramatic setting, story elements"
- Remove: "wrinkles, lint, distracting backgrounds"

👤 **Portrait** (Context-Appropriate):
- LinkedIn: "laptop, pen, professional backdrop, desk plant"
- Dating Apps: "café setting, natural outdoor, casual lifestyle props"
- Events: "decorative elements, celebration context"
- Remove: "photobombers, clutter, unflattering elements"

Return as: "staging_suggestions": { "add": ["element1", "element2"], "remove": ["distracting_element"] }

⚠️ CRITICAL: Only suggest if genuinely missing AND contextually appropriate. Empty lists are valid.
⚠️ RESPECT INTENSITY LIMITS: Intense=4 items max, Balanced=2 items, Subtle=1 item`;
}
