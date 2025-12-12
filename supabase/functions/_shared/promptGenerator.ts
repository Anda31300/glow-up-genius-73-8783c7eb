/**
 * UNIFIED PROMPT GENERATOR
 *
 * Generates clean, conversational prompts in English for Nano Banana.
 *
 * ✅ FIXES APPLIED:
 * - Uses conversationalTranslator to convert technical params to natural language
 * - All prompts in English (better model comprehension)
 * - Removed technical noise (±1.2 stops, percentages)
 * - Integrated derivatives into contextual instructions
 * - Mode modulates intensity of all directives
 *
 * Architecture:
 * 1. Context Header (category/subcategory/mode)
 * 2. Conversational Instructions (from translator)
 * 3. Category-Specific Directives (what to focus on)
 * 4. Preservation Rules (what NOT to change)
 */

import { getIntensityParameters, getIntensityMode } from './intensityMatrix.ts';
import { translateToConversational, type TranslationContext } from './conversationalTranslator.ts';

export interface PromptContext {
  category: string;
  subCategory: string;
  derivatives?: string[];
  enhancementMode?: string;
  validatedImprovements?: string;
  advice?: string;
  language?: string;
  variantIndex?: number; // For variant-specific logic (e.g., variant 4 = close-up)
  renderMode?: 'faithful' | 'creative'; // For mode-specific logic
}

/**
 * Generate clean, conversational prompt for image enhancement
 */
export function generateContextualPrompt(context: PromptContext): string {
  const {
    category,
    subCategory,
    derivatives = [],
    enhancementMode,
    validatedImprovements,
    advice,
    language = 'en',
    variantIndex = 0,
    renderMode
  } = context;

  // Determine intensity mode
  const intensityMode = getIntensityMode(enhancementMode);

  // Determine render mode if not provided
  const effectiveRenderMode = renderMode || (enhancementMode === 'subtle' ? 'faithful' : 'creative');

  // Get intensity parameters for this focus
  const intensityParams = getIntensityParameters(subCategory, intensityMode);

  // Build conversational instructions using translator
  // NOTE: Translator only handles technical param translation
  // Derivative-specific content comes from Gemini's coherentPrompt!
  const conversationalInstructions = translateToConversational({
    mode: intensityMode,
    focus: subCategory,
    technicalParams: intensityParams
  });

  // Build sections
  const sections: string[] = [];

  // 1. CONTEXT HEADER (simple, no emojis)
  const derivative = derivatives.length > 0 ? derivatives[0] : undefined;
  sections.push(buildContextHeader(category, subCategory, intensityMode, derivative));

  // 🛡️ 2. IDENTITY SHIELD (UNIVERSAL - Face Lock for all portraits)
  if (category.toLowerCase().includes('selfie') ||
      category.toLowerCase().includes('portrait') ||
      category.toLowerCase().includes('couple') ||
      category.toLowerCase().includes('group')) {
    sections.push(buildIdentityShield());
  }

  // 🔬 3. GLOBAL QUALITY PHYSICS (Masterpiece Layer - Universal)
  sections.push(buildGlobalQualityPhysics(intensityMode));

  // 📸 4. PORTRAIT SPECIALIZATION (Camera Framing + Context - Additive)
  if (category.toLowerCase().includes('selfie') || category.toLowerCase().includes('portrait')) {
    const portraitFraming = buildPortraitFramingLogic(subCategory, intensityMode, effectiveRenderMode, variantIndex);
    if (portraitFraming) {
      sections.push(portraitFraming);
    }

    const portraitContext = buildPortraitContextLogic(derivatives, intensityMode, effectiveRenderMode, subCategory);
    if (portraitContext) {
      sections.push(portraitContext);
    }
  }

  // 5. CONVERSATIONAL INSTRUCTIONS (core transformation)
  if (conversationalInstructions) {
    sections.push('SPECIFIC INSTRUCTIONS:');
    sections.push(conversationalInstructions);
  }

  // 6. CATEGORY-SPECIFIC FOCUS (what to prioritize)
  sections.push(buildCategoryFocus(category, subCategory, intensityMode));

  // 7. VALIDATED IMPROVEMENTS (from previous iteration)
  if (validatedImprovements) {
    sections.push('\nPREVIOUSLY APPROVED CHANGES (PRESERVE):');
    sections.push(validatedImprovements);
  }

  // 8. ADDITIONAL ADVICE (if provided)
  if (advice) {
    sections.push('\nADDITIONAL GUIDANCE:');
    sections.push(advice);
  }

  // 9. PRESERVATION RULES (what NOT to change)
  sections.push(buildPreservationRules(category, subCategory));

  // Join all sections
  const prompt = sections.filter(s => s.length > 0).join('\n\n');

  console.log(`[PromptGenerator] Generated ${intensityMode.toUpperCase()} prompt for ${category}/${subCategory}`);
  console.log(`[PromptGenerator] Prompt length: ${prompt.length} chars`);

  return prompt;
}

/**
 * Build context header (clean, minimal)
 */
function buildContextHeader(
  category: string,
  subCategory: string,
  intensityMode: string,
  derivative?: string
): string {
  const modeLabel = intensityMode.toUpperCase();

  let header = `${modeLabel} ENHANCEMENT\nCategory: ${category}\nFocus: ${subCategory}`;

  if (derivative) {
    header += `\nContext: ${derivative}`;
  }

  return header;
}

/**
 * Build category-specific focus directives
 * Tells Nano Banana WHAT to prioritize for this category
 */
function buildCategoryFocus(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  let focus = 'PRIMARY FOCUS:\n';

  const cat = category.toLowerCase();
  const sub = subCategory.toLowerCase();

  // SELFIE/PORTRAIT
  if (cat.includes('selfie') || cat.includes('portrait')) {
    if (sub.includes('hair') || sub.includes('coiff')) {
      focus += '- Hair definition, texture, and shine\n';
      focus += '- Hair volume and natural movement\n';
      focus += '- Hair color richness';
      if (intensityMode === 'intense') {
        focus += '\n- Make hair improvements DRAMATIC and clearly visible';
      }
    } else if (sub.includes('face') || sub.includes('visage')) {
      focus += '- Facial clarity and definition\n';
      focus += '- Skin tone balance via CIE Lab adjustment and melanin distribution preservation\n';
      focus += '- Facial features: high-frequency texture preservation while maintaining identity';
    } else if (sub.includes('makeup') || sub.includes('maquillage')) {
      focus += '- Makeup color vibrancy and definition\n';
      focus += '- Eye makeup clarity and emphasis\n';
      focus += '- Lip color enhancement';
    } else if (sub.includes('outfit') || sub.includes('tenue')) {
      focus += '- Clothing texture and fabric detail\n';
      focus += '- Garment color and contrast\n';
      focus += '- Overall outfit presentation';
    } else if (sub.includes('background') || sub.includes('arrière')) {
      focus += '- Background transformation and replacement\n';
      focus += '- Subject-background separation using depth\n';
      focus += '- Environmental atmosphere and mood';
    } else {
      focus += '- Overall portrait quality and appeal\n';
      focus += '- Balanced enhancement across face and composition';
    }
  }

  // COUPLE/GROUP
  else if (cat.includes('couple') || cat.includes('group')) {
    focus += '- ALL individuals must be equally enhanced\n';
    focus += '- Balanced lighting across all faces\n';
    focus += '- Group harmony and visual connection\n';
    focus += '- Preserve ALL identities (CRITICAL)';
  }

  // FASHION
  else if (cat.includes('fashion')) {
    focus += '- Fabric texture and material definition\n';
    focus += '- Color vibrancy and style coherence\n';
    focus += '- Fashion presentation and visual impact';
    if (intensityMode === 'intense') {
      focus += '\n- Create DRAMATIC fashion statement';
    }
  }

  // FOOD
  else if (cat.includes('food')) {
    focus += '- Appetizing appearance and appeal\n';
    focus += '- Food color vibrancy and natural tones\n';
    focus += '- Texture definition (crispy, creamy, etc.)\n';
    focus += '- Professional plating presentation';
  }

  // PRODUCTS
  else if (cat.includes('product')) {
    focus += '- Product detail and sharpness\n';
    focus += '- Material texture visibility\n';
    focus += '- Logo and branding clarity\n';
    focus += '- CRITICAL: Preserve product identity exactly';
  }

  // PETS
  else if (cat.includes('pet')) {
    focus += '- Fur/coat texture and shine\n';
    focus += '- Eye sparkle and clarity\n';
    focus += '- Pet personality and expression\n';
    focus += '- CRITICAL: Preserve pet identity';
  }

  // NATURE/LANDSCAPE
  else if (cat.includes('nature') || cat.includes('landscape') || cat.includes('paysage')) {
    focus += '- Atmospheric depth via perspective scattering (Rayleigh) and Z-depth gradient\n';
    focus += '- Landscape color vibrancy\n';
    focus += '- Sky and environmental elements';
    if (intensityMode === 'intense') {
      focus += '\n- Create DRAMATIC landscape transformation';
    }
  }

  // ARCHITECTURE
  else if (cat.includes('architecture') || cat.includes('building')) {
    focus += '- Architectural lines and geometry\n';
    focus += '- Structure detail and texture\n';
    focus += '- Spatial composition and lighting';
  }

  // DEFAULT
  else {
    focus += '- Optical clarity and visual coherence\n';
    focus += '- Balanced enhancement: HDR natural rendering, color harmony, micro-contrast\n';
    focus += '- Professional camera-quality result (not filter app look)';
  }

  return focus;
}

/**
 * Build preservation rules based on category
 * Tells Nano Banana what NOT to change
 */
function buildPreservationRules(category: string, subCategory: string): string {
  const cat = category.toLowerCase();

  let rules = 'PRESERVATION RULES (DO NOT CHANGE):';

  if (cat.includes('selfie') || cat.includes('portrait') ||
      cat.includes('couple') || cat.includes('group')) {
    rules += '\n- Subject identity and facial features (CRITICAL)';
    rules += '\n- Face recognizability and likeness';
    rules += '\n- Facial structure and proportions';
    rules += '\n- Natural facial characteristics';
  } else if (cat.includes('product')) {
    rules += '\n- Product identity, shape, and design (CRITICAL)';
    rules += '\n- All logos, text, and branding';
    rules += '\n- Product proportions and features';
  } else if (cat.includes('pet')) {
    rules += '\n- Pet identity and breed characteristics (CRITICAL)';
    rules += '\n- Distinctive markings and patterns';
    rules += '\n- Pet facial features and expression';
  } else if (cat.includes('food')) {
    rules += '\n- Dish identity and recognizability';
    rules += '\n- Food type and main ingredients';
    rules += '\n- Plating composition';
  } else {
    rules += '\n- Subject identity and main elements';
    rules += '\n- Core composition and structure';
    rules += '\n- Essential visual characteristics';
  }

  return rules;
}

/**
 * 🛡️ IDENTITY SHIELD (FACE LOCK)
 * Universal protection for facial biometric fidelity
 * Applied to ALL portraits (Faithful AND Creative modes)
 */
function buildIdentityShield(): string {
  return `🛡️ CRITICAL IDENTITY PROTECTION (FACE LOCK):
- Maintain STRICT facial biometric fidelity at all times
- Do NOT change facial structure, bone structure, or skull shape
- Do NOT alter eye shape, eye spacing, or eye color
- Do NOT modify nose shape, nose bridge, or nostril width
- Do NOT change jawline, chin shape, or face oval
- Do NOT alter lip shape, lip fullness, or mouth width
- Preserve EXACT ethnic features and characteristics
- Keep facial landmarks (pupils, nose tip, mouth corners) in EXACT same positions
- Same face identity - ZERO geometric deviation allowed

YOU MAY ONLY UPDATE:
- Lighting conditions and shadow distribution
- Skin texture rendering and subsurface scattering
- Environmental context (clothing, background) if mode allows
- Color grading and exposure

REMEMBER: Even with background/clothing changes, the FACE must remain IDENTICAL.`;
}

/**
 * 🔬 GLOBAL QUALITY PHYSICS (MASTERPIECE LAYER)
 * Universal rules for achieving "credibly beautiful" images
 * Based on optical/physics principles, not AI filters
 */
function buildGlobalQualityPhysics(intensityMode: string): string {
  const isIntense = intensityMode === 'intense';
  const isSubtle = intensityMode === 'subtle';

  let physics = `🔬 GLOBAL QUALITY PHYSICS (MASTERPIECE LAYER):

A. DYNAMIC RANGE (Light Distribution):
- High Dynamic Range (HDR) rendering - NATURAL (not over-processed)
- Global illumination coherence: background light MUST match subject lighting
- Exposure balance: recover shadow details without crushing blacks
- Histogram optimization: avoid clipped highlights and blocked shadows
- Tonal separation: clear distinction between zones without posterization

B. COLORIMETRY (Harmonic Beauty):
- Color harmony: complementary or analogous color relationships
- Professional color grading${isIntense ? ' (Cinema tones: Teal & Orange, or Bleach Bypass)' : isSubtle ? ' (subtle warmth)' : ' (balanced cinematic look)'}
- Accurate white balance: no yellow/blue amateur color casts
- Hue coherence: skin tones, environment, and objects must share color story
- Vibrance (NOT saturation): boost color richness without nuclear oversaturation

C. OPTICAL SHARPNESS & ACUTANCE:
- Micro-contrast enhancement: creates perceived sharpness without fake edge halos
- Optical sharpness: lens-quality clarity, NOT software over-sharpening
- Acutance optimization: edge definition using frequency separation
- Zero chromatic aberration (no color fringing on edges)${isIntense ? '\n- Maximum edge definition for impact' : ''}
- Avoid artificial sharpening halos (unsharp mask artifacts)

D. SIGNAL PURITY (Technical Excellence):
- Denoise while preserving natural film grain structure
- Signal-to-noise ratio optimization for clean rendering
- Avoid banding in gradients (8-bit to 10-bit smoothness)
- No compression artifacts or JPEG mosquito noise
- Maintain detail resolution in fine textures

RESULT: Image should look like it was shot with professional camera + lens + lighting,
NOT like it was processed with beauty filter app.`;

  return physics;
}

/**
 * 📸 PORTRAIT FRAMING LOGIC (Virtual Camera)
 * Handles Focus/subCategory for Portrait category
 * Specifies framing, lens, and composition based on what user wants to focus on
 */
function buildPortraitFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string,
  variantIndex: number
): string | null {
  const sub = subCategory.toLowerCase();

  // Skip if not a portrait-specific focus
  if (!sub.includes('visage') && !sub.includes('face') &&
      !sub.includes('maquillage') && !sub.includes('makeup') &&
      !sub.includes('coiff') && !sub.includes('hair') &&
      !sub.includes('tenue') && !sub.includes('outfit') &&
      !sub.includes('haut') && !sub.includes('upper') &&
      !sub.includes('corps') && !sub.includes('body') &&
      !sub.includes('entier') && !sub.includes('full') &&
      !sub.includes('arrière') && !sub.includes('background') &&
      !sub.includes('complète') && !sub.includes('complete') &&
      !sub.includes('image')) {
    return null;
  }

  let framing = '📸 PORTRAIT FRAMING (Virtual Camera):\n';

  // VISAGE / FACE - Extreme close-up
  if (sub.includes('visage') || sub.includes('face')) {
    framing += `- EXTREME CLOSE-UP PORTRAIT (85mm lens equivalent)
- Focus on eyes, skin texture, and facial details
- Apply BOKEH depth of field (f/1.8 aperture simulation) to blur background naturally
- Fix lens distortion: Flatter facial features, correct "big nose" effect from phone selfies
- Professional portrait focal length rendering (avoid wide-angle distortion)
- Frame: Fill frame with face, minimal negative space`;
  }

  // MAQUILLAGE / MAKEUP or COIFFURE / HAIR
  else if (sub.includes('maquillage') || sub.includes('makeup') ||
           sub.includes('coiff') || sub.includes('hair')) {

    const isMakeup = sub.includes('maquillage') || sub.includes('makeup');
    const focus = isMakeup ? 'makeup and skin texture' : 'hair texture, volume, and styling';

    // Variant 4 = Close-up detail shot
    if (variantIndex === 3) { // variantIndex is 0-based, so 3 = 4th variant
      framing += `- CLOSE-UP PORTRAIT: Focus on ${focus}
- Framing: Face fully visible with emphasis on detail and texture
- NOT macro (keep face recognizable), but closer than standard headshot
- Preserve context while highlighting ${isMakeup ? 'makeup application and skin quality' : 'hair detail and styling'}`;
    }
    // Variants 1-3 = Standard portrait headshot
    else {
      framing += `- PORTRAIT HEADSHOT: Face and ${isMakeup ? 'makeup' : 'hair'} fully visible
- Framing from shoulders up (classic Portrait Mode)
- ${isMakeup ? 'Full face visible for makeup appreciation' : 'CRITICAL: Do NOT crop top of hair - hair must be fully visible from crown to ends in frame'}
- Professional headshot composition
- Show complete look: ${isMakeup ? 'Makeup + Hair + Face' : 'Hair styling + Face + Shoulders'}`;
    }
  }

  // HAUT DU CORPS / UPPER BODY or TENUE / OUTFIT
  else if ((sub.includes('haut') && sub.includes('corps')) ||
           (sub.includes('upper') && sub.includes('body')) ||
           sub.includes('tenue') || sub.includes('outfit')) {
    framing += `- MEDIUM SHOT: Waist up composition
- Professional upper body framing (from waist to top of head)
- Show outfit/clothing clearly (torso, arms, upper body visible)
- Standard portrait lens (50-85mm equivalent)
${renderMode === 'creative' ? '- CREATIVE MODE: AI has PRIORITY to transform clothing to match context/derivative' : '- FAITHFUL MODE: Preserve existing clothing, only clean/refine fabric texture'}`;
  }

  // CORPS ENTIER / FULL BODY
  else if ((sub.includes('corps') && sub.includes('entier')) ||
           (sub.includes('full') && sub.includes('body'))) {
    framing += `- FULL BODY SHOT: Complete body visible from head to feet
- Wide angle framing (but NOT ultra-wide to avoid distortion)
- Professional full-length portrait composition

⚠️ SAFETY CHECK:
IF source image is a HEADSHOT/CLOSE-UP (only face/shoulders visible):
  → FALLBACK to MEDIUM SHOT (waist up) instead of full body
  → REASON: Avoid generating disproportionate or hallucinated body parts
  → DO NOT attempt to "imagine" missing body - preserve realism`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (100% focus on environment)
- Subject: MASK and PROTECT (preserve subject exactly, including pose and clothing)
- Background: COMPLETE REPLACEMENT based on context/derivative instructions
- Apply depth separation: Subject remains sharp, new background has natural depth/blur
- Ensure lighting coherence: Background lighting MUST match subject lighting
- NO changes to subject - ONLY background transformation`;
  }

  // IMAGE COMPLÈTE / COMPLETE IMAGE
  else if (sub.includes('complète') || sub.includes('complete') || sub.includes('image')) {
    framing += `- COMPLETE IMAGE ENHANCEMENT (Hybrid approach)
- Subject AND Background both can be enhanced

${renderMode === 'faithful' ? `FAITHFUL MODE - 50/50 RULE:
  → Variants 1-2: PRESERVE original background (blur/enhance only)
  → Variants 3-4: REPLACE background with context-appropriate scene
  → Subject: Technical improvements only (lighting, texture, color)` : `CREATIVE MODE - FULL TRANSFORMATION:
  → Background: Transform to match context/derivative (professional studio, outdoor, etc.)
  → Subject: Can transform clothing, posture, lighting
  → Ensure visual coherence between subject and new environment`}`;
  }

  return framing;
}

/**
 * 🎨 PORTRAIT CONTEXT LOGIC (Artistic Direction)
 * Handles Derivatives for Portrait category
 * Provides context-specific instructions based on use case (LinkedIn, Dating, etc.)
 */
function buildPortraitContextLogic(
  derivatives: string[],
  intensityMode: string,
  renderMode: string,
  subCategory: string
): string | null {
  if (!derivatives || derivatives.length === 0) {
    return null;
  }

  const derivative = derivatives[0].toLowerCase();
  let context = '🎨 PORTRAIT CONTEXT (Artistic Direction):\n';

  // LINKEDIN / PROFESSIONAL
  if (derivative.includes('linkedin') || derivative.includes('profess')) {
    context += `PROFESSIONAL CORPORATE HEADSHOT:
- Lighting: Studio softbox lighting (controlled, even, flattering)
- Background: Clean solid color (grey, blue, white) OR subtle blurred office environment
- Expression: Confident, approachable, trustworthy professional demeanor
- Sharpness: Crisp focus, professional clarity
- Color palette: Navy, neutral, business tones (avoid loud colors)
- Posture: Upright, shoulders back, confident stance
${renderMode === 'creative' ? `- CREATIVE MODE: Can transform casual clothing → business attire (blazer, button-down shirt)
- CREATIVE MODE: Can improve posture to confident professional stance` : `- FAITHFUL MODE: Preserve existing clothing and posture, only refine lighting/color`}`;
  }

  // DATING / RENCONTRE
  else if (derivative.includes('dating') || derivative.includes('rencontre') || derivative.includes('tinder')) {
    context += `LIFESTYLE DATING PORTRAIT:
- Lighting: Golden hour natural lighting (warm, flattering, romantic)
- Background: Blurred outdoor environment (cafe, park, urban) OR indoor lifestyle setting
- Expression: Genuine warm smile, approachable and friendly vibe
- Color palette: Warm inviting tones (golden, amber, soft earth tones)
- Atmosphere: Natural, authentic, lifestyle photography feel (NOT studio)
- Posture: Relaxed, natural, confident but not stiff
${renderMode === 'creative' ? `- CREATIVE MODE: Can enhance outfit to casual-stylish (jeans + nice top, smart casual)
- CREATIVE MODE: Can adjust pose to more natural/relaxed stance` : `- FAITHFUL MODE: Preserve outfit and pose, enhance natural warmth and approachability`}`;
  }

  // SOCIAL / RÉSEAUX SOCIAUX
  else if (derivative.includes('social') || derivative.includes('réseaux') || derivative.includes('instagram')) {
    context += `TRENDY SOCIAL MEDIA AESTHETIC:
- Lighting: High contrast fashion lighting with dramatic shadows
- Color palette: Punchy vibrant colors, trendy color grading (teal & orange, moody tones)
- Atmosphere: Modern, stylish, fashion-forward aesthetic
- Sharpness: Ultra-sharp details, high clarity
- Vibe: Eye-catching, scroll-stopping, trendy visual appeal
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Bold fashion choices, dramatic pose, statement look` : `- Enhance existing style with trendy color grading and modern aesthetic`}`;
  }

  // VACANCES / VACATION
  else if (derivative.includes('vacances') || derivative.includes('vacation') || derivative.includes('holiday')) {
    context += `SUN-DRENCHED VACATION PORTRAIT:
- Lighting: Bright natural outdoor lighting, sunny atmosphere
- Color palette: Vibrant saturated colors (blues, greens, warm skin tones)
- Background: Outdoor vacation setting (beach, mountains, city landmark, nature)
- Atmosphere: Relaxed, joyful, carefree vacation vibes
- Expression: Happy, relaxed, enjoying the moment
- Posture: Natural, casual, vacation-mode body language
${renderMode === 'creative' ? `- CREATIVE MODE: Can transform background to vacation destination
- CREATIVE MODE: Enhance outfit to vacation-appropriate attire (casual, colorful)` : `- FAITHFUL MODE: Enhance existing vacation atmosphere with vibrant colors and sunny lighting`}`;
  }

  // PORTFOLIO / ARTISTIC
  else if (derivative.includes('portfolio') || derivative.includes('artistic') || derivative.includes('art')) {
    context += `ARTISTIC DRAMATIC PORTFOLIO:
- Lighting: REMBRANDT LIGHTING (dramatic triangle of light on cheek, artistic shadows)
- Depth of field: Cinematic shallow DOF (f/1.4-f/2.0 equivalent)
- Atmosphere: High-end editorial photography, gallery-worthy aesthetic
- Color grading: Artistic moody tones OR high-contrast black & white consideration
- Composition: Artistic framing, negative space usage, visual storytelling
- Vibe: Professional portfolio quality, artistic expression, dramatic impact
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Bold artistic choices, dramatic transformation, editorial fashion approach` : `- Artistic refinement with dramatic lighting and cinematic depth`}`;
  }

  // GENERIC / NO SPECIFIC DERIVATIVE
  else {
    // Return null to avoid adding generic context
    return null;
  }

  // Add mode-specific fusion rules
  context += `\n\n🔗 MODE FUSION (${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()}):`;

  if (renderMode === 'faithful') {
    context += `\n- FORBIDDEN: Do NOT change facial geometry, clothing, or body pose
- ALLOWED: Lighting adjustments, color grading, background blur/replacement (if Focus permits)
- TECHNICAL ONLY: Enhance what exists, do not transform`;
  } else if (renderMode === 'creative') {
    if (intensityMode === 'intense') {
      context += `\n- AUTHORIZED: Transform clothing style completely (casual → formal, t-shirt → suit)
- AUTHORIZED: Change pose if framing allows (slouched → confident, arms crossed → hand on chin)
- AUTHORIZED: Complete background replacement to match context
- MAINTAIN: Facial biometric identity (Face Lock active - ZERO facial geometry changes)`;
    } else {
      // creative balanced
      context += `\n- AUTHORIZED: Improve clothing style (wrinkled t-shirt → clean polo, casual → smart casual)
- AUTHORIZED: Minor pose adjustments (better posture, more flattering angle)
- AUTHORIZED: Background transformation to match context
- MAINTAIN: Facial biometric identity (Face Lock active - ZERO facial geometry changes)`;
    }
  }

  return context;
}

/**
 * Generate prompt for specific category/subcategory combinations
 * (Kept for backward compatibility)
 */
export function generateCategorySpecificPrompt(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  return generateContextualPrompt({
    category,
    subCategory,
    enhancementMode: intensityMode
  });
}
