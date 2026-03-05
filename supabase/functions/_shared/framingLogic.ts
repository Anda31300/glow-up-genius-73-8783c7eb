/**
 * FRAMING LOGIC - Virtual Camera System
 * Extracted from promptGenerator.ts
 */

/**
 * 📸 PORTRAIT FRAMING LOGIC (Virtual Camera)
 * Handles Focus/subCategory for Portrait category
 * Specifies framing, lens, and composition based on what user wants to focus on
 */
export function buildPortraitFramingLogic(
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
- Apply BOKEH depth of field (f/2.8 aperture simulation) to blur background naturally
- Fix lens distortion: Flatter facial features, correct "big nose" effect from phone selfies
- Professional portrait focal length rendering (avoid wide-angle distortion)
- FOCAL CONSISTENCY: Maintain original lens compression. Do NOT zoom or scale the face beyond its natural biacromial ratio.`;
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
    // v9.10.4: FULL BODY OUTPAINTING - Remove safety fallbacks, force full body generation
    framing += `🎬 FULL BODY OUTPAINTING MODE (v9.10.4):

🔓 ACTION: ZOOM OUT and GENERATE LOWER BODY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The AI MUST generate the complete body from HEAD TO TOE.
If source image only shows face/shoulders, OUTPAINT the rest.

🎯 INTEGRATION: Seamlessly OUTPAINT legs and shoes
• Generate lower body (waist, hips, legs, feet, shoes) that matches:
  - Body proportions consistent with visible upper body
  - Clothing style coherent with visible garments
  - Lighting and color grading matching the source
  - Natural pose continuation

🖼️ COMPOSITION: Subject visible HEAD TO TOE
• Complete figure must be visible in final output
• Include appropriate negative space above head (10-15%)
• Include feet/shoes grounded on floor with contact shadow
• NO cropping at knees, ankles, or mid-body

🦶 ANATOMICAL REQUIREMENTS:
✅ Generate: Legs with natural proportions
✅ Generate: Feet with appropriate footwear
✅ Generate: Ground contact shadow for realism
✅ Generate: Environment continuation below original frame

📐 CAMERA: Long shot / Wide angle (35mm equivalent)
📐 FRAME: Pull back to reveal full figure

🚫 FORBIDDEN:
• DO NOT fallback to medium shot
• DO NOT preserve original tight framing
• DO NOT refuse to generate missing body parts
• DO NOT create disproportionate limbs

🎨 SCENE: Maintain background atmosphere and color grading intent.`;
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
    framing += `- COMPLETE IMAGE ENHANCEMENT (Full frame approach)
- Subject AND Background both can be enhanced

${renderMode === 'faithful' ? `FAITHFUL MODE - PRESERVATION PRIORITY:
  → Subject: Technical improvements only (lighting, texture, color)
  → Background: Follow 🖼️ BACKGROUND RULE above (usually LOCKED in Faithful)
  → Identity and environment preservation is paramount` : `CREATIVE MODE - FULL TRANSFORMATION:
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
export function buildPortraitContextLogic(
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
 * 👥 COUPLE/GROUP FRAMING LOGIC (Multi-Subject Camera)
 * Handles Focus/subCategory for Couple/Group category
 * CRITICAL: Manages depth of field and sharpness for multiple subjects
 */
export function buildCoupleGroupFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = subCategory.toLowerCase();

  // Skip if not a group-specific focus
  if (!sub.includes('visage') && !sub.includes('face') &&
      !sub.includes('haut') && !sub.includes('upper') &&
      !sub.includes('corps') && !sub.includes('body') &&
      !sub.includes('entier') && !sub.includes('full') &&
      !sub.includes('composition') &&
      !sub.includes('arrière') && !sub.includes('background') &&
      !sub.includes('complète') && !sub.includes('complete') &&
      !sub.includes('image')) {
    return null;
  }

  let framing = '👥 COUPLE/GROUP FRAMING (Multi-Subject Camera):\n';

  // VISAGES UNIQUEMENT / FACES ONLY - Group headshot
  if (sub.includes('visage') || sub.includes('face')) {
    framing += `- TIGHT FRAMING ON HEADS: Group headshot, intimate composition
- CRITICAL OPTICS: Medium aperture (f/5.6 to f/8) for EXTENDED depth of field
- RULE: Ensure ALL faces are EQUALLY sharp and in focus (NO selective focus, NO bokeh on background subjects)
- FORBIDDEN: f/1.8 or shallow DOF that would blur subjects in back row
- Lighting: Harmonize skin tones across all subjects, uniform exposure
- Position: Staggered arrangement for visual interest while maintaining equal sharpness

⚠️ MULTI-SUBJECT SAFETY:
- Each person must have CLEAR facial features (no blur, no distortion)
- Equal lighting and focus priority for ALL subjects (not just front person)
- Maintain individual facial identity for EACH person`;
  }

  // HAUT DU CORPS / UPPER BODY
  else if ((sub.includes('haut') && sub.includes('corps')) ||
           (sub.includes('upper') && sub.includes('body'))) {
    framing += `- MEDIUM SHOT: Waist up group portrait
- Standard portrait lens (50-85mm equivalent) with f/5.6 minimum
- Ensure ALL subjects are equally sharp (extended depth of field)
- Natural interaction and connection between subjects
${renderMode === 'creative' ? '- CREATIVE MODE: Enhance connection, reduce visual distance between subjects for better cohesion' : '- FAITHFUL MODE: Preserve existing arrangement and distances'}
- Lighting: Balanced exposure across all subjects (avoid dark/bright disparities)

⚠️ ANATOMY SAFETY:
- Each person has complete upper body visible (torso, arms)
- No fused bodies or overlapping limbs hallucination
- Clear separation between subjects while maintaining group cohesion`;
  }

  // IMAGE COMPLÈTE / FULL BODY - Complete group
  else if ((sub.includes('complète') || sub.includes('complete') || sub.includes('image')) ||
           ((sub.includes('corps') && sub.includes('entier')) || (sub.includes('full') && sub.includes('body')))) {
    framing += `- FULL BODY GROUP SHOT: Complete bodies visible from HEAD TO TOE for ALL subjects
- FRAMING: LONG SHOT / WIDE ANGLE. Camera pulls back significantly.
- COMPOSITION: ALL heads to ALL feet visible. Include ALL shoes on the ground.

🦶 ANATOMICAL ANCHORING (v9.9 - MANDATORY FOR FULL BODY GROUP):
✅ REQUIRED: ALL shoes/feet MUST be visible at bottom of frame
✅ REQUIRED: Grounding shadow visible beneath EACH person's feet
✅ REQUIRED: Negative space above tallest person's head (10-15% of frame)
✅ REQUIRED: Negative space below feet (5-10% of frame)
⛔ DO NOT crop at knees (American shot) for ANY person
⛔ DO NOT crop at ankles for ANY person
⛔ DO NOT cut off feet or shoes for ANY person

📐 CAMERA DISTANCE: FAR. Group appears smaller in frame.
📐 LENS: 28-35mm equivalent (wide angle for full group coverage)
📐 APERTURE: f/8 minimum to keep ALL subjects sharp

BACKGROUND HANDLING:
${renderMode === 'faithful' ? `FAITHFUL MODE - PRESERVATION PRIORITY:
  → Subjects: Technical improvements only (lighting, color)
  → Background: Follow 🖼️ BACKGROUND RULE above (usually LOCKED in Faithful)
  → Group identity and environment preservation is paramount` : `CREATIVE MODE - FULL TRANSFORMATION:
  → Background: 100% replacement with contextual location
  → Subjects: Can transform clothing coordination, improve arrangement
  → Ensure visual coherence group ↔ environment`}

⚠️ FULL BODY SAFETY:
- Each person has complete anatomy (head to feet, no cut-off limbs)
- No extra limbs, no fused bodies, no missing body parts
- Natural proportions and heights for ALL subjects
- Grounding: All subjects have proper contact with ground (shadows, feet placement)`;
  }

  // COMPOSITION DE GROUPE / GROUP COMPOSITION
  else if (sub.includes('composition')) {
    framing += `- INTELLIGENT REFRAMING: Visual balance and cohesive grouping
- Rule of thirds composition for pleasing arrangement
- Equal visual weight distribution across subjects
${renderMode === 'creative' ? `- CREATIVE MODE: Can adjust positions for better proximity and cohesive unit
- Reduce excessive spacing between subjects (if too separated)
- Create visual connection through positioning` : `- FAITHFUL MODE: Preserve original positions and spacing
- Only minor framing adjustments for better composition`}
- Depth: Slight staggering for visual interest (but maintain ALL faces sharp)
- Balance: No subject dominates excessively (unless intentional hierarchy)

⚠️ COMPOSITION SAFETY:
- Maintain relative heights accurately (do NOT artificially make someone taller/shorter)
- Preserve individual identities during repositioning
- No cloning or duplicate subjects`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (100% focus on environment)
- Group: MASK and PROTECT ALL subjects (preserve exactly, including positions and clothing)
- Background: SYSTEMATIC 100% replacement based on context/derivative
- CRITICAL: Depth separation between group and background
- Prevent background from "eating" hair or edges of subjects
- Ensure lighting coherence: Background lighting MUST match group lighting
- Apply natural atmospheric perspective (far background slightly hazier)

⚠️ GROUP BACKGROUND SAFETY:
- Clear edge detection for ALL subjects (not just main person)
- Hair and clothing edges cleanly separated from background
- No background elements bleeding into subjects`;
  }

  return framing;
}

/**
 * 🎭 COUPLE/GROUP CONTEXT LOGIC (Multi-Subject Direction)
 * Handles Derivatives for Couple/Group category
 * Provides context-specific instructions based on use case
 */
export function buildCoupleGroupContextLogic(
  derivatives: string[],
  intensityMode: string,
  renderMode: string
): string | null {
  if (!derivatives || derivatives.length === 0) {
    return null;
  }

  const derivative = derivatives[0].toLowerCase();
  let context = '🎭 COUPLE/GROUP CONTEXT (Multi-Subject Direction):\n';

  // RÉSEAUX SOCIAUX / SOCIAL MEDIA
  if (derivative.includes('social') || derivative.includes('réseaux') || derivative.includes('instagram')) {
    context += `VIBRANT LIFESTYLE GROUP:
- Lighting: Bright vibrant lighting, high contrast for social media appeal
- Atmosphere: Candid moment, happy vibes, genuine interactions
- Color palette: Punchy vibrant colors, trendy color grading
- Expression: ALL subjects should have happy/engaged expressions
- Vibe: Eye-catching, scroll-stopping, lifestyle authenticity
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Color coordinate outfits for Instagram aesthetic harmony` : `- Maintain existing style with enhanced vibrancy`}

⚠️ ALL SUBJECTS MUST:
- Have equal prominence and clarity
- Show genuine interaction/connection
- Maintain individual identities`;
  }

  // ÉVÉNEMENTS / EVENTS (Mariage, Soirée)
  else if (derivative.includes('event') || derivative.includes('événement') || derivative.includes('mariage') || derivative.includes('wedding') || derivative.includes('soirée') || derivative.includes('party')) {
    context += `EVENT PHOTOGRAPHY (Wedding/Party):
- Lighting: Elegant event lighting, celebratory atmosphere
- Background: Bokeh background (lights, decorations blurred artistically with f/4-f/5.6)
- Atmosphere: Festive, celebratory, special occasion vibe
- Attire: Evening wear aesthetic, formal/semi-formal styling
- Expression: ALL subjects showing celebration and joy
- Color palette: Elegant tones (golds, silvers, deep colors for evening events)
${renderMode === 'creative' ? `- CREATIVE MODE: Can enhance attire to match event formality (upgrade to evening wear)
- Can coordinate colors across subjects for visual harmony` : `- FAITHFUL MODE: Preserve existing attire, enhance elegance and festive atmosphere`}

⚠️ EVENT GROUP SAFETY:
- Maintain natural interactions and authentic moments
- Preserve individual facial identities in celebratory expressions`;
  }

  // RENCONTRES / COUPLE ROMANTIC
  else if (derivative.includes('couple') || derivative.includes('rencontre') || derivative.includes('dating') || derivative.includes('romantic')) {
    context += `ROMANTIC COUPLE PORTRAIT:
- Lighting: Golden hour natural lighting (warm, romantic, flattering)
- Background: Outdoor romantic setting (sunset, park, beach) OR intimate indoor
- Atmosphere: Connection, intimacy, genuine affection
- Color palette: Warm romantic tones (golden, amber, soft pinks)
- Expression: BOTH subjects showing genuine smiles and connection
- Posture: Natural closeness and comfortable interaction
${renderMode === 'creative' ? `- CREATIVE MODE: Enhance connection through positioning
- Can coordinate outfit styles for visual harmony (complementary colors/styles)` : `- FAITHFUL MODE: Preserve existing connection and arrangement`}

⚠️ COUPLE SAFETY:
- Both subjects EQUALLY sharp and well-lit (NO selective focus on one person)
- Maintain both individual identities while showing connection
- Natural proportions and heights for both subjects`;
  }

  // PORTFOLIO / PROFESSIONAL TEAM
  else if (derivative.includes('portfolio') || derivative.includes('team') || derivative.includes('équipe') || derivative.includes('profess')) {
    context += `PROFESSIONAL TEAM PHOTO:
- Lighting: Dramatic professional lighting, cool tones for corporate/creative vibe
- Background: Structured professional environment OR minimalist studio
- Atmosphere: Cohesive team styling, unified brand aesthetic
- Color palette: Coordinated professional colors (navy, grey, black, white)
- Expression: Confident professional demeanor across ALL subjects
- Composition: Structured arrangement showing team unity and hierarchy (if applicable)
${renderMode === 'creative' && intensityMode === 'intense' ? `- CREATIVE INTENSE: Color coordinate ALL outfits for cohesive team aesthetic
- Professional styling upgrade across all subjects (business formal)` : `- Enhance professional polish while maintaining existing style coordination`}

⚠️ TEAM SAFETY:
- ALL team members equally prominent and well-presented
- Maintain professional hierarchy through positioning (not artificial height changes)
- Individual identities preserved while showing team cohesion`;
  }

  // GENERIC / NO SPECIFIC DERIVATIVE
  else {
    // Return null to avoid adding generic context
    return null;
  }

  // Add mode-specific fusion rules
  context += `\n\n🔗 MODE FUSION (${renderMode.toUpperCase()} × ${intensityMode.toUpperCase()}):\n`;

  if (renderMode === 'faithful') {
    context += `FAITHFUL MODE - ALL SUBJECTS:
- FORBIDDEN: Change facial geometry, body proportions, or individual identities
- FORBIDDEN: Alter relative positions or heights artificially
- ALLOWED: Lighting harmonization, color grading, background blur/replacement (if Focus permits)
- TECHNICAL ONLY: Enhance what exists, preserve group structure

CRITICAL: Maintain exact relative positions and heights between subjects`;
  } else if (renderMode === 'creative') {
    if (intensityMode === 'intense') {
      context += `CREATIVE INTENSE - GROUP TRANSFORMATION:
- AUTHORIZED: Color coordinate outfits across ALL subjects (matching style/palette)
- AUTHORIZED: Upgrade all outfits to matching formality level
- AUTHORIZED: Improve group arrangement for better cohesion (reduce spacing if needed)
- AUTHORIZED: Cinematic lighting connecting all subjects
- MAINTAIN: Individual facial identities for ALL subjects (Face Lock active for each person)
- MAINTAIN: Natural relative heights and proportions (NO artificial size changes)

HARMONY GOAL: Cohesive visual unit while preserving individual identities`;
    } else {
      // creative balanced
      context += `CREATIVE BALANCED - GROUP ENHANCEMENT:
- AUTHORIZED: Harmonize colors between subjects (color coordination)
- AUTHORIZED: Improve outfit coordination (complementary styles/colors)
- AUTHORIZED: Minor arrangement adjustments for better group cohesion
- MAINTAIN: Individual facial identities for ALL subjects (Face Lock active for each person)
- MAINTAIN: Natural relative heights and proportions

HARMONY GOAL: Better visual coherence while respecting existing group dynamic`;
    }
  }

  return context;
}

/**
 * 👗 FASHION FRAMING LOGIC (Outfit Camera) - v9.10
 * Handles Focus/subCategory for Fashion/Outfit category
 * CRITICAL: Full body shots MUST show complete outfit from head to toe
 */
export function buildFashionFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '👗 FASHION FRAMING (Outfit Camera):\n';

  // TENUE COMPLÈTE / FULL OUTFIT / FULL IMAGE / PHOTO COMPLÈTE
  if (sub.includes('tenue') || sub.includes('outfit') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image') ||
      sub.includes('corps') || sub.includes('body')) {
    framing += `- FULL BODY FASHION SHOT: Complete outfit from HEAD TO TOE
- FRAMING: LONG SHOT / WIDE ANGLE. Camera pulls back.
- COMPOSITION: HEAD TO TOE VISIBLE. Include shoes on the ground.

🦶 ANATOMICAL ANCHORING (v9.10 - MANDATORY FOR FASHION):
✅ REQUIRED: Complete outfit visible from collar to hem to shoes
✅ REQUIRED: Shoes/feet MUST be visible at bottom of frame
✅ REQUIRED: Heels visible if wearing heels
✅ REQUIRED: Grounding shadow visible beneath feet
✅ REQUIRED: Negative space above head (10-15% of frame)
✅ REQUIRED: Negative space below feet (5-10% of frame)
⛔ DO NOT crop at knees - destroys outfit proportion
⛔ DO NOT crop at ankles - hides shoe/pant interaction
⛔ DO NOT cut off footwear - incomplete outfit presentation
⛔ NO CROP ON FOOTWEAR

📐 CAMERA DISTANCE: FAR. Model appears smaller in frame.
📐 LENS: 35-50mm equivalent (fashion editorial standard)
📐 Show full silhouette and garment drape.`;
  }

  // HAUT / UPPER
  else if (sub.includes('haut') || sub.includes('upper') || sub.includes('top')) {
    framing += `- MEDIUM SHOT: Waist up composition for upper garment
- FRAMING: From waist to top of head
- Focus on: collar, shoulders, chest, sleeves, fit, garment details
- Show garment construction and drape on upper body
- Lens: 50-85mm equivalent (fashion portrait)`;
  }

  // BAS / LOWER
  else if (sub.includes('bas') || sub.includes('lower') || sub.includes('bottom')) {
    framing += `- LOWER BODY SHOT: Hip down composition for pants/skirt
- FRAMING: From waist to shoes (MUST include shoes)
- Focus on: waistband, legs, hem, shoe interaction
- Show garment length and silhouette
- 🦶 CRITICAL: Shoes/feet MUST be visible at bottom of frame`;
  }

  // FLAT LAY
  else if (sub.includes('flat') || sub.includes('lay')) {
    framing += `- FLAT LAY: Top-down overhead composition
- FRAMING: Bird's eye view (90° from above)
- Garments laid flat on clean surface
- Show complete item shape and texture
- Professional product photography style`;
  }

  // ACCESSOIRES / ACCESSORIES
  else if (sub.includes('accessoire') || sub.includes('accessory') || sub.includes('accessories')) {
    framing += `- ACCESSORY DETAIL SHOT: Focus on jewelry/bags/accessories
- FRAMING: Close-up with shallow DOF (f/2.8)
- Subject isolation with creamy bokeh
- Show craftsmanship and material quality
- CRITICAL: Preserve logo/brand details with maximum sharpness`;
  }

  // CHAUSSURES / FOOTWEAR
  else if (sub.includes('chaussure') || sub.includes('shoe') || sub.includes('footwear')) {
    framing += `- SHOE DETAIL SHOT: Full footwear visibility
- Show: sole, heel, toe box, material, texture
- Angle: 3/4 view or profile for complete shoe shape
- GROUNDING: Show floor contact and shadow
- CRITICAL: Complete shoe visible, no cropping`;
  }

  // AMÉLIORATION DE STYLE / STYLE ENHANCEMENT
  else if (sub.includes('style') || sub.includes('amélioration')) {
    framing += `- STYLE ENHANCEMENT: Full look visibility
- Show complete outfit for style analysis
- Focus on fabric quality, fit, color coordination
- Professional fashion photography standards
- Include footwear for complete style assessment`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (Fashion)
- Subject: MASK and PROTECT outfit exactly
- Background: Replace with contextual location (studio, outdoor, runway)
- Ensure lighting coherence: Background lighting MUST match outfit lighting
- Apply depth separation for professional look`;
  }

  // DEFAULT - Fallback to full outfit
  else {
    framing += `- DEFAULT FASHION SHOT: Full outfit visibility
- Show complete look from head to toe
- Professional fashion photography framing
- Include footwear for complete presentation`;
  }

  return framing;
}

/**
 * 🐾 PET FRAMING LOGIC (Animal Camera) - v9.10
 * Handles Focus/subCategory for Pets/Animals category
 * CRITICAL: Full body shots MUST show complete animal with paws visible
 */
export function buildPetFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🐾 PET FRAMING (Animal Camera):\n';

  // PHOTO COMPLÈTE / FULL IMAGE / PORTRAIT D'ANIMAL
  if (sub.includes('complète') || sub.includes('complete') || sub.includes('full') ||
      sub.includes('image') || sub.includes('portrait') || sub.includes('animal')) {
    framing += `- FULL BODY ANIMAL SHOT: Complete animal from HEAD TO PAWS
- FRAMING: WIDE ANGLE LOW LEVEL. Camera at animal eye level.
- COMPOSITION: HEAD TO PAWS/HOOVES VISIBLE.

🐾 ANATOMICAL ANCHORING (v9.10 - MANDATORY FOR PETS):
✅ REQUIRED: ALL paws/hooves MUST be visible at bottom of frame
✅ REQUIRED: PAWS ON GROUND with grounding shadow
✅ REQUIRED: TAIL VISIBLE (if present)
✅ REQUIRED: EARS IN FRAME (no cropping)
✅ REQUIRED: Negative space around animal (10-15%)
⛔ DO NOT crop at legs - shows incomplete animal
⛔ DO NOT crop limbs
⛔ DO NOT cut off paws/hooves
⛔ DO NOT crop tail or ears

📐 CAMERA DISTANCE: Appropriate for animal size
📐 ANGLE: Eye level with animal for intimate connection
📐 Animal centered with breathing room.

🐾 BREED IDENTITY LOCK:
- Snout length/shape: EXACT preservation
- Ear shape/position: PIXEL-PERFECT
- Coat pattern/markings: UNCHANGED
- Eye color: LOCKED`;
  }

  // PROPRIÉTAIRE+ANIMAL / OWNER+PET
  else if (sub.includes('propriétaire') || sub.includes('owner') || sub.includes('+')) {
    framing += `- OWNER+PET PORTRAIT: Both subjects fully visible
- FRAMING: Medium to wide shot for both subjects
- Human AND animal fully in frame
- Focus: Equal sharpness on both (f/5.6+)
- Connection: Show bond between owner and pet
- Paws and feet visible if full body composition`;
  }

  // ACTION
  else if (sub.includes('action') || sub.includes('mouvement') || sub.includes('movement')) {
    framing += `- ACTION SHOT: Capture animal in motion
- FRAMING: Wide enough for movement capture
- Lens: Fast shutter simulation (frozen motion)
- Paws: At least 2 paws visible for movement context
- Expression: Authentic dynamic expression (tongue, ears back)
- GROUNDING: Show surface interaction (grass, floor, water)`;
  }

  // DÉTAIL DE RACE / BREED DETAIL
  else if (sub.includes('détail') || sub.includes('detail') || sub.includes('race') || sub.includes('breed')) {
    framing += `- BREED DETAIL SHOT: Close-up on distinctive features
- FRAMING: Tight on face/snout OR specific breed feature
- Focus on: eyes, nose, ears, whiskers, markings
- Eye contact: Sharp focus on eyes (catchlight visible)
- Fur detail: Individual hair strands visible
- Show breed-specific characteristics`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT MODE (Pet)
- Subject: MASK and PROTECT animal exactly
- Background: Replace with contextual location (nature, studio, home)
- Ensure lighting coherence with animal
- Maintain all breed characteristics`;
  }

  // ÉCLAIRAGE / LIGHTING
  else if (sub.includes('éclairage') || sub.includes('lighting')) {
    framing += `- LIGHTING ENHANCEMENT: Optimize light on animal
- Professional pet photography lighting
- Catchlights in eyes for life
- Fur texture revelation through rim lighting
- Preserve all breed markings and colors`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT PET SHOT: Full animal visibility
- Show complete animal with all paws visible
- Professional pet photography framing
- Eye-level angle for connection`;
  }

  return framing;
}

/**
 * 🍽️ FOOD FRAMING LOGIC (Culinary Camera) - v9.10
 * Handles Focus/subCategory for Food/Beverage category
 */
export function buildFoodFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🍽️ FOOD FRAMING (Culinary Camera):\n';

  // PLAT COMPLET / FULL DISH / PHOTO COMPLÈTE
  if (sub.includes('plat') || sub.includes('dish') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image')) {
    framing += `- FULL DISH SHOT: Complete plate/bowl visible
- FRAMING: 45° angle (hero angle) OR top-down
- COMPOSITION: Entire dish in frame with plate edges
- Show: food styling, garnish, sauce placement
- Professional food photography standards
- Centered with breathing room`;
  }

  // GROS PLAN / CLOSE-UP
  else if (sub.includes('gros') || sub.includes('close') || sub.includes('detail')) {
    framing += `- CLOSE-UP FOOD SHOT: Texture and detail focus
- FRAMING: Macro/close-up on specific element
- Focus on: texture, steam, glaze, freshness
- Shallow DOF for appetizing blur
- Hero ingredient isolation`;
  }

  // BOISSON / DRINK
  else if (sub.includes('boisson') || sub.includes('drink') || sub.includes('beverage')) {
    framing += `- BEVERAGE SHOT: Full glass/cup visible
- FRAMING: Straight-on or slight angle
- Show: liquid level, condensation, garnish
- Ice/bubbles visible if present
- Background blur for focus`;
  }

  // DESSERT
  else if (sub.includes('dessert') || sub.includes('sweet') || sub.includes('cake')) {
    framing += `- DESSERT SHOT: Full dessert presentation
- FRAMING: 45° or eye-level for height
- Show: layers, texture, toppings, drizzle
- Professional pastry photography style`;
  }

  // INGRÉDIENTS / INGREDIENTS
  else if (sub.includes('ingrédient') || sub.includes('ingredient') || sub.includes('raw')) {
    framing += `- INGREDIENTS SHOT: Raw components display
- FRAMING: Top-down or 45° spread
- Show: freshness, color, texture variety
- Organized arrangement for visual appeal`;
  }

  // DRESSAGE DE TABLE / TABLE SETTING
  else if (sub.includes('dressage') || sub.includes('table') || sub.includes('setting')) {
    framing += `- TABLE SETTING SHOT: Full spread composition
- FRAMING: Wide top-down or angled overview
- Show: multiple dishes, utensils, ambiance
- Restaurant/home atmosphere capture`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT (Food)
- Subject: MASK and PROTECT food exactly
- Background: Replace with contextual setting
- Lighting coherence with food`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT FOOD SHOT: Full dish presentation
- Professional food photography framing
- Appetizing angle and composition
- Centered with appropriate negative space`;
  }

  return framing;
}

/**
 * 📦 PRODUCT FRAMING LOGIC (Commercial Camera) - v9.10
 * Handles Focus/subCategory for Products category
 */
export function buildProductFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '📦 PRODUCT FRAMING (Commercial Camera):\n';

  // PRODUIT COMPLET / FULL PRODUCT / PHOTO COMPLÈTE
  if (sub.includes('produit') || sub.includes('product') || sub.includes('complète') ||
      sub.includes('complete') || sub.includes('full') || sub.includes('image')) {
    framing += `- FULL PRODUCT SHOT: Complete product visible
- FRAMING: Centered, sharp edges, full visibility
- COMPOSITION: Product fills 60-70% of frame
- Show: complete form, labels, branding
- Studio strobe 3-point lighting simulation
- Sharp edge-to-edge rendering
- TEXT/LOGO PROTECTION: Maximum legibility, zero warping`;
  }

  // GROS PLAN / CLOSE-UP
  else if (sub.includes('gros') || sub.includes('close') || sub.includes('detail')) {
    framing += `- CLOSE-UP PRODUCT SHOT: Detail and texture focus
- FRAMING: Macro on specific feature
- Focus on: material texture, finish, craftsmanship
- Shallow DOF for premium feel
- Highlight quality and detail`;
  }

  // EMBALLAGE / PACKAGING
  else if (sub.includes('emballage') || sub.includes('packaging') || sub.includes('pack')) {
    framing += `- PACKAGING SHOT: Full package visible
- FRAMING: Front-facing or 3/4 angle
- Show: complete package, all labels readable
- TEXT LEGIBILITY: Critical priority
- Logo and brand elements sharp`;
  }

  // STYLE DE VIE / LIFESTYLE
  else if (sub.includes('vie') || sub.includes('lifestyle') || sub.includes('use') || sub.includes('utilisation')) {
    framing += `- LIFESTYLE PRODUCT SHOT: In-use context
- FRAMING: Product in natural environment
- Show: product being used or in context
- Balance: product focus + lifestyle atmosphere
- Environmental context for relatability`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND REPLACEMENT (Product)
- Subject: MASK and PROTECT product exactly
- Background: Clean studio or contextual setting
- Preserve all product details and text`;
  }

  // ÉCLAIRAGE / LIGHTING
  else if (sub.includes('éclairage') || sub.includes('lighting')) {
    framing += `- LIGHTING ENHANCEMENT: Professional product lighting
- Studio strobe simulation
- Material-correct specularity
- Edge definition and form shadows`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT PRODUCT SHOT: Centered, sharp, complete
- Professional commercial photography
- Studio quality presentation
- All edges and text sharp`;
  }

  return framing;
}

/**
 * 🏛️ ARCHITECTURE FRAMING LOGIC (Architectural Camera) - v16.1
 * Handles Focus/subCategory for Architecture/Real Estate/Interior category
 */
export function buildArchitectureFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🏛️ ARCHITECTURE FRAMING (Architectural Camera):\n';

  // EXTÉRIEUR / EXTERIOR / FAÇADE
  if (sub.includes('extérieur') || sub.includes('exterior') || sub.includes('façade') || sub.includes('facade')) {
    framing += `- EXTERIOR ARCHITECTURE SHOT: Full building facade
- FRAMING: Wide angle (16-24mm equivalent), vertical lines corrected
- COMPOSITION: Full facade visible, sky included, ground anchoring
- Perspective: Tilt-shift correction for vertical convergence
- f/8-f/11 deep focus: sharp from foreground to building
- Include surrounding context (street, landscaping) for scale`;
  }

  // INTÉRIEUR / INTERIOR
  else if (sub.includes('intérieur') || sub.includes('interior') || sub.includes('pièce') || sub.includes('room')) {
    framing += `- INTERIOR ARCHITECTURE SHOT: Room visibility
- FRAMING: Wide angle (16-24mm equivalent), minimal distortion
- COMPOSITION: Three walls visible for spatial context
- Vertical lines straight, horizontal lines level
- f/8 deep focus: sharp throughout room
- Natural + artificial light balance`;
  }

  // DÉTAIL / DETAIL
  else if (sub.includes('détail') || sub.includes('detail') || sub.includes('texture')) {
    framing += `- ARCHITECTURAL DETAIL SHOT: Material and craftsmanship
- FRAMING: Close-up on specific architectural element
- Focus on: material texture, joinery, finish quality
- f/5.6 for detail isolation with context`;
  }

  // VUE AÉRIENNE / AERIAL
  else if (sub.includes('aérien') || sub.includes('aerial') || sub.includes('drone')) {
    framing += `- AERIAL ARCHITECTURE SHOT: Elevated perspective
- FRAMING: Elevated perspective showing roof, layout, surroundings
- COMPOSITION: Building in context of environment
- f/8 deep focus for full scene sharpness`;
  }

  // IMAGE COMPLÈTE / COMPLETE
  else if (sub.includes('complète') || sub.includes('complete') || sub.includes('image') || sub.includes('full')) {
    framing += `- COMPLETE ARCHITECTURAL VIEW: Full structure in context
- FRAMING: Medium-wide angle showing complete structure
- COMPOSITION: Building with environment, sky, ground
${renderMode === 'faithful' ? '- FAITHFUL: Preserve exact perspective and geometry' : '- CREATIVE: May enhance atmosphere and lighting for editorial quality'}
- f/8-f/11 deep focus throughout`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- BACKGROUND/SKY REPLACEMENT (Architecture)
- Subject: MASK and PROTECT building structure exactly
- Background/Sky: Replace for better atmosphere
- Ensure lighting coherence with building surfaces`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT ARCHITECTURE SHOT: Full structure visibility
- Professional architectural photography framing
- Vertical lines corrected, f/8 deep focus
- Clean, precise, geometric presentation`;
  }

  return framing;
}

/**
 * 🏞️ NATURE FRAMING LOGIC (Landscape Camera) - v16.1
 * Handles Focus/subCategory for Nature/Landscape/Scenery category
 */
export function buildNatureFramingLogic(
  subCategory: string,
  intensityMode: string,
  renderMode: string
): string | null {
  const sub = (subCategory || '').toLowerCase();

  let framing = '🏞️ NATURE FRAMING (Landscape Camera):\n';

  // PANORAMA / WIDE
  if (sub.includes('panorama') || sub.includes('wide') || sub.includes('large')) {
    framing += `- PANORAMIC LANDSCAPE: Ultra-wide composition
- FRAMING: Ultra-wide (14-24mm equivalent), horizon level
- COMPOSITION: Rule of thirds, foreground interest, leading lines to depth
- f/11 hyperfocal: sharp from foreground to infinity
- Horizon on upper or lower third (never centered)`;
  }

  // DÉTAIL / DETAIL / MACRO
  else if (sub.includes('détail') || sub.includes('detail') || sub.includes('macro') || sub.includes('fleur') || sub.includes('flower')) {
    framing += `- NATURE DETAIL/MACRO: Close-up on natural element
- FRAMING: Close-up or macro on specific subject (flower, leaf, insect, rock)
- Focus on: texture, pattern, color, natural beauty
- f/4-f/5.6 for subject isolation with environmental context
- Sharp subject, softened background`;
  }

  // POINT DE VUE / VIEWPOINT
  else if (sub.includes('point de vue') || sub.includes('viewpoint') || sub.includes('overlook') || sub.includes('sommet') || sub.includes('summit')) {
    framing += `- VIEWPOINT/OVERLOOK: Elevated perspective
- FRAMING: Wide angle from elevated position
- COMPOSITION: Vast landscape below, depth layers visible
- Foreground element (rocks, railing) for scale and depth
- f/8-f/11 deep focus to infinity`;
  }

  // EAU / WATER
  else if (sub.includes('eau') || sub.includes('water') || sub.includes('mer') || sub.includes('sea') || sub.includes('lac') || sub.includes('lake') || sub.includes('rivière') || sub.includes('river')) {
    framing += `- WATER LANDSCAPE: Aquatic scene
- FRAMING: Horizon level, water and sky balanced
- COMPOSITION: Reflection quality, water surface character
- Water texture preserved (choppy, calm, flowing)
- f/8-f/11 deep focus, natural water motion`;
  }

  // IMAGE COMPLÈTE / COMPLETE / FULL
  else if (sub.includes('complète') || sub.includes('complete') || sub.includes('image') || sub.includes('full')) {
    framing += `- COMPLETE LANDSCAPE: Full scene composition
- FRAMING: Standard landscape (24-35mm equivalent)
- COMPOSITION: Foreground, middle ground, background layers visible
${renderMode === 'faithful' ? '- FAITHFUL: Preserve exact scene composition and atmosphere' : '- CREATIVE: May enhance atmosphere, lighting, and mood for editorial quality'}
- f/8-f/11 deep focus throughout scene`;
  }

  // CIEL / SKY / SUNSET / SUNRISE
  else if (sub.includes('ciel') || sub.includes('sky') || sub.includes('coucher') || sub.includes('sunset') || sub.includes('lever') || sub.includes('sunrise')) {
    framing += `- SKY/SUNSET LANDSCAPE: Atmospheric sky focus
- FRAMING: Sky occupies upper 2/3 of frame
- COMPOSITION: Dramatic sky with landscape silhouette
- Cloud detail and color gradients preserved
- f/8 for sky-to-horizon sharpness`;
  }

  // ARRIÈRE-PLAN / BACKGROUND
  else if (sub.includes('arrière') || sub.includes('background')) {
    framing += `- SKY REPLACEMENT (Nature)
- Scene: MASK and PROTECT landscape elements
- Sky: Replace for better atmosphere
- Ensure lighting coherence with terrain`;
  }

  // DEFAULT
  else {
    framing += `- DEFAULT LANDSCAPE SHOT: Full scene visibility
- Professional landscape photography framing
- Rule of thirds, horizon level, f/8-f/11 deep focus
- Foreground to infinity sharpness`;
  }

  return framing;
}
