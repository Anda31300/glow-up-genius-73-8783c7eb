import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * FASHION SCENE ARCHETYPES v12.0
 * 10 derivatives x 6 archetypes = 60 complete coherent scenes
 *
 * FASHION-SPECIFIC RULES:
 * - Bokeh = RARE. Sharp environment by default. Only soft background when the archetype truly demands it.
 * - Realism, skin texture WITH imperfections preserved. No plastic skin, no over-smoothing.
 * - Textile texture fidelity is paramount: weave, drape, sheen must read correctly.
 * - Expression splits: Commercial (engaging, approachable) vs Editorial (intense, angular, enigmatic).
 * - Pose vocabulary: S-curve, contrapposto, fabric interaction, runway dynamics.
 */

export const FASHION_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════════
  // ECOMMERCE — Conversion-driven, product clarity, shoppable appeal
  // ═══════════════════════════════════════════════════════════════════════════
  ECOMMERCE: [
    {
      name: 'The Clean Catalog Shot',
      background: [
        'pure white seamless infinity cove with subtle floor shadow anchor',
        'light pearl-gray gradient backdrop with zero visual distraction',
        'clean studio white with faint horizon line separating floor from wall'
      ],
      lighting: [
        'dual softbox 45-degree setup at 5500K, ratio 1.5:1, even fabric illumination revealing all garment details',
        'overhead beauty dish with front V-flat bounce, fabric-flattering diffusion eliminating harsh shadows on textile',
        'commercial strip lights camera-left and camera-right for even wrap-around coverage on full outfit'
      ],
      shadows: [
        'soft contact shadow beneath shoes grounding the subject, no cast shadow on backdrop',
        'subtle floor gradient shadow providing depth without distraction, shadow density 15-20%',
        'minimal heel shadow only, crisp enough to anchor but never competing with garment detail'
      ],
      colors: [
        'strictly neutral backdrop preserving garment true color under D65 illuminant, zero color cast',
        'product-accurate color reproduction with white balance locked to 5500K daylight standard',
        'clean commercial palette letting the fabric and dye colors speak without environmental influence'
      ],
      bokeh: [
        'deep depth of field f/8 to f/11, entire outfit tack-sharp from collar to hem to shoes',
        'hyperfocal sharpness across full garment, background pure white with no discernible blur circles',
        'commercial clarity f/7.1, every stitch and texture detail rendered razor-sharp for zoom inspection'
      ],
      expression: [
        'confident approachable smile with relaxed brow and bright eyes, inviting the viewer to imagine wearing the garment',
        'neutral pleasant expression with slight closed-lip smile, commercial-friendly and universally appealing',
        'warm engaging direct gaze with natural relaxed jaw, projecting casual confidence'
      ],
      pose: [
        'straight-on T-pose variant with arms slightly away from body, garment fully visible front-facing, weight even on both feet',
        'classic three-quarter turn with near hand on hip showing sleeve and side seam construction, far arm relaxed',
        'slight contrapposto with weight on back leg, front foot angled, showing drape and silhouette naturally'
      ],
      action: [
        'static presentation pose, one hand adjusting collar or cuff to show garment interaction detail',
        'subtle weight shift mid-step creating natural fabric drape at hip and knee',
        'hand brushing hair behind ear while other arm hangs showing sleeve length and fit'
      ],
      retouching: [
        'garment-focused: remove lint and stray threads, correct fabric wrinkles only if unintentional, preserve natural textile weave texture',
        'skin: minimal frequency separation, preserve pores and natural texture, remove only temporary blemishes, never smooth skin to plastic',
        'color: ensure fabric dye accuracy matches physical swatch, correct any metamerism from studio lighting'
      ],
      styling: {
        subtle: 'garment hero with zero accessories, clean bare skin with invisible tinted moisturizer, hair neatly combed away from collar and neckline to avoid obscuring garment details',
        balanced: 'single complementary accessory — thin watch or small stud earrings — that does not compete with garment, clean polished no-makeup-makeup look with concealed blemishes and groomed brows, hair styled simply behind ears',
        intense: 'complete styled catalog look with coordinated belt visible at waist, simple bracelet, and small stud earrings all in matching metal tone, refined natural makeup with even skin and defined brows, hair professionally blow-dried and swept to one side to frame the garment neckline',
      },
      props: ['none — garment is the sole hero']
    },
    {
      name: 'The Styled Lifestyle Flat',
      background: [
        'minimal lifestyle setting with light oak console table and single potted succulent, off-white wall',
        'clean apartment entry with coat hooks and natural wood bench, muted warm-gray wall',
        'bright minimalist living space with linen curtains filtering soft window light'
      ],
      lighting: [
        'large window key light camera-right with sheer diffusion panel, ratio 2:1, natural but controlled warmth at 5200K',
        'soft key from 10 o\'clock position with foam-core bounce fill, simulating bright retail interior',
        'commercial overhead panel diffused through silk, supplemented by small reflector below chin level for fill'
      ],
      shadows: [
        'soft directional shadow falling camera-left at 30 degrees, suggesting natural window origin, density 20-25%',
        'open shadow with visible detail in all folds, no crushed blacks in garment creases',
        'gentle graduated shadow providing three-dimensionality to fabric drape without harsh edges'
      ],
      colors: [
        'warm neutral lifestyle palette with muted earth tones in background, garment colors preserved accurately',
        'subtle warm grade +3R +2G +0B giving aspirational glow without shifting fabric hues',
        'clean desaturated background tones allowing outfit to dominate the color story'
      ],
      bokeh: [
        'f/4.5 with background elements softened but still recognizable as lifestyle context, no blur circles',
        'environmental depth with props slightly soft, garment and model razor-sharp front to back',
        'sharp foreground-to-subject, background at f/5.6 rendering lifestyle elements as soft context not distraction'
      ],
      expression: [
        'relaxed genuine smile as if greeting a friend, eyes crinkled slightly at corners, natural warmth',
        'casual content expression with soft eye contact, suggesting comfortable daily wear confidence',
        'mid-laugh candid moment with natural squint lines, projecting approachable everyday style'
      ],
      pose: [
        'leaning slightly against wall or console with crossed ankles, one hand in pocket, showing outfit in relaxed daily context',
        'casual walk toward camera with slight arm swing, mid-stride, natural fabric movement at hem',
        'standing with weight shifted to one hip, bag slung over shoulder, hand loosely holding strap'
      ],
      action: [
        'reaching for keys on console table, body turned three-quarter showing side silhouette of outfit',
        'adjusting watch or bracelet on wrist, drawing attention to sleeve detail and accessory pairing',
        'stepping through doorway, one foot forward, coat or jacket open showing layered outfit beneath'
      ],
      retouching: [
        'lifestyle-clean: remove sensor dust and temporary skin blemishes, preserve outfit wrinkles that show natural wear',
        'skin texture fully preserved including fine lines and pores, only remove distracting temporary marks',
        'garment: true-to-life fabric rendering, do not over-smooth denim texture or cotton weave, correct flyaway threads only'
      ],
      styling: {
        subtle: 'garment enhanced with minimal lifestyle context, clean natural skin with light tinted moisturizer, hair casually tucked or loosely pulled back, no visible jewelry beyond what the outfit already includes',
        balanced: 'complementary everyday accessories — minimalist watch on wrist, small hoop earrings, thin layered necklace — clean fresh-faced makeup with even skin tone and soft lip tint, hair effortlessly styled with loose waves or natural texture',
        intense: 'full lifestyle-ready catalog styling with quality leather crossbody bag, layered bracelets and watch stack, coordinated earrings and delicate pendant necklace, polished natural makeup with defined brows and subtle bronzer for warmth, hair professionally styled in loose blow-out falling naturally around shoulders',
      },
      props: ['leather crossbody bag', 'minimalist watch', 'linen tote']
    },
    {
      name: 'The Detail Zoom Close-Up',
      background: [
        'tight crop on garment detail with out-of-focus body providing context, clean studio backdrop',
        'macro-style framing on fabric texture, stitching, or hardware with neutral surround',
        'close-up on collar, cuff, or waistband construction against soft neutral background'
      ],
      lighting: [
        'raking light at 15-degree angle to reveal textile surface texture, weave pattern, and stitching depth',
        'cross-lighting from two strip softboxes emphasizing three-dimensional fabric structure and button detail',
        'ring light at low power for even detail illumination, supplemented by focused snoot for texture accent'
      ],
      shadows: [
        'micro-shadows in fabric weave creating tactile depth, shadow-to-highlight ratio 2:1',
        'texture-defining shadows across stitching and seam lines, controlled direction from upper-left',
        'surface-level shadow detail revealing thread count and fabric quality indicators'
      ],
      colors: [
        'hyper-accurate fabric color at 100% fidelity, white balance precisely calibrated to illuminate true dye',
        'neutral surround allowing fabric swatch-level color accuracy for online purchase confidence',
        'detail-faithful color rendering showing subtle tonal variations in yarn and weave'
      ],
      bokeh: [
        'selective focus at f/2.8 on specific detail (button, zipper, label) with surrounding fabric gently falling off',
        'macro depth at f/4 keeping target detail zone sharp while body provides soft human-scale context',
        'tilt-shift effect isolating a band of sharpness across the construction detail being highlighted'
      ],
      expression: [
        'face not visible or secondary, expression irrelevant in this tight crop on garment detail',
        'partial jaw and neck visible providing human context, expression neutral and unfocused',
        'out-of-frame or edge-of-frame face with attention directed to the garment detail being showcased'
      ],
      pose: [
        'hand pulling fabric taut to show weave texture and stretch recovery, fingers demonstrating material quality',
        'arm bent at 90 degrees presenting cuff detail and button closure, wrist relaxed and natural',
        'torso turned to present shoulder seam and collar construction, chin tilted away from detail area'
      ],
      action: [
        'fingers pinching fabric between thumb and forefinger demonstrating weight and drape quality',
        'buttoning or unbuttoning a closure, frozen mid-action to show hardware and buttonhole craftsmanship',
        'pulling zipper halfway showing teeth alignment and pull tab design detail'
      ],
      retouching: [
        'zero smoothing on fabric texture — every thread and weave intersection must be pixel-sharp and authentic',
        'remove only actual manufacturing defects if present, preserve all intentional distressing and texture',
        'skin on hands: natural texture preserved, nails clean but not retouched to perfection'
      ],
      styling: {
        subtle: 'hands and visible skin completely clean and unadorned, nails short and neat with no polish, no rings or bracelets that could distract from the fabric detail being showcased',
        balanced: 'nails clean with clear coat, one simple thin ring if hand is in frame, wrist bare to avoid competing with cuff or sleeve detail, skin lightly moisturized for natural healthy appearance',
        intense: 'manicured nails with neutral tone polish complementing the garment color story, single quality ring on opposite hand from detail zone, clean cuticles, skin prepped with subtle highlighter on knuckles to catch the raking detail-light beautifully',
      },
      props: ['fabric swatch reference card (off-frame)', 'garment tag visible']
    },
    {
      name: 'The Size-Inclusive Fit Guide',
      background: [
        'clean mid-gray studio backdrop with measurement grid lines subtly visible on floor',
        'bright white infinity cove with consistent lighting for accurate fit representation across sizes',
        'neutral warm-beige studio wall with full-length framing for head-to-toe fit assessment'
      ],
      lighting: [
        'flat even commercial lighting from large overhead panel, zero hotspots, revealing true garment fit on body',
        'wrap-around softbox coverage ensuring no shadow pockets that could visually alter garment drape or sizing',
        'dual column strip lights with front fill panel, ratio 1.2:1, clinical but flattering accuracy'
      ],
      shadows: [
        'uniform minimal shadow, contact shadow at feet only, ensuring garment silhouette reads clearly',
        'nearly shadowless fill lighting preserving volume and shape without creating misleading contours',
        'controlled floor shadow providing grounding without any shadow on garment that could suggest fit issues'
      ],
      colors: [
        'neutral-accurate color environment, garment colors rendered to e-commerce swatch-match standard',
        'D50 balanced illumination for print-to-screen accuracy, fabric color within Delta-E 2.0 tolerance',
        'clean background ensuring the garment-to-skin color relationship reads naturally'
      ],
      bokeh: [
        'deep depth of field f/8 minimum, entire silhouette sharp for accurate fit assessment from every angle',
        'f/11 commercial sharpness, measurement-ready clarity from neckline through hem to footwear',
        'hyperfocal full-frame sharpness, zero selective focus — every seam and dart visible'
      ],
      expression: [
        'genuine confident smile with shoulders back and relaxed, projecting body-positive comfortable energy',
        'warm direct gaze with natural expression, self-assured and approachable regardless of size',
        'relaxed happy expression with authentic ease, zero tension in jaw or brow'
      ],
      pose: [
        'front-facing straight stance with arms slightly away from torso, showing fit at chest, waist, and hip',
        'three-quarter turn revealing side seam fit and back construction, near hand on waist',
        'back view with head turned over shoulder, showing back fit, shoulder seams, and hem alignment'
      ],
      action: [
        'slow spin captured at three-quarter, showing how garment moves and drapes during natural movement',
        'bending forward slightly to demonstrate stretch and recovery in fabric at stress points',
        'reaching up to show hem rise and armhole fit during typical daily movement'
      ],
      retouching: [
        'absolute zero body-shape retouching, preserve every natural contour, garment must show real fit on real body',
        'skin: natural texture with all real features, remove only temporary blemishes, never smooth or reshape',
        'garment: correct only unintentional manufacturing wrinkles, preserve all wear-induced fabric behavior'
      ],
      styling: {
        subtle: 'garment as sole focus, no accessories that could alter perceived fit at any size, clean minimal makeup showing natural healthy skin, hair pulled back in low ponytail or bun keeping neckline and shoulder seams fully visible',
        balanced: 'one small stud earring and thin necklace that do not interfere with neckline fit assessment, clean even-skin-tone makeup with concealer and soft brow definition, hair neatly styled away from shoulders so garment shoulder and chest fit reads clearly',
        intense: 'coordinated simple jewelry set — stud earrings, thin chain necklace, slim watch — all chosen to complement without altering visual silhouette at any size point, polished natural makeup with even skin tone and soft definition, hair professionally styled in sleek low bun showing full garment silhouette from neckline to hem',
      },
      props: ['none — body and garment are the complete story']
    },
    {
      name: 'The Ghost Mannequin Invisible Model',
      background: [
        'pure white studio backdrop for easy background removal and composite, consistent exposure edge-to-edge',
        'light neutral gray seamless providing clean extraction boundary for invisible-model compositing',
        'bright even white cyclorama with no visible floor-wall seam, optimized for automatic cutout'
      ],
      lighting: [
        'flat front lighting with dual overhead panels and floor reflector, eliminating all interior garment shadows for shape clarity',
        'three-point commercial setup specifically calibrated for invisible-model photography, revealing interior construction',
        'even wrap lighting at 5600K with minimal falloff, ensuring consistent exposure across outer shell and inner lining'
      ],
      shadows: [
        'zero cast shadow on backdrop for clean extraction, internal garment shadows only where construction creates natural depth',
        'minimal interior shadow showing collar stand height and armhole depth, no external shadows',
        'contact shadow only at base for grounding before removal, all shadow information comes from garment structure itself'
      ],
      colors: [
        'color-checker calibrated exposure ensuring 100% fabric accuracy across all channels for web presentation',
        'neutral-balanced lighting preserving exact fabric color for swatch-to-screen matching',
        'commercial color accuracy standard with gray-card reference frame for post-production correction'
      ],
      bokeh: [
        'f/11 maximum depth of field, every seam, dart, and construction detail razor-sharp for composite assembly',
        'deep focus f/9 to f/13, no selective blur, garment must be uniformly sharp for ghost-mannequin editing',
        'hyperfocal commercial sharpness ensuring inner neck label, collar fold, and hem are equally crisp'
      ],
      expression: [
        'no model visible — invisible mannequin technique, garment presented as self-supporting three-dimensional form',
        'mannequin removed in post, garment appears to float with natural three-dimensional shape preserved',
        'ghost model effect: garment retains human-worn shape and drape without any visible form inside'
      ],
      pose: [
        'mannequin positioned straight-on with arms at natural slight angle, creating realistic worn silhouette after removal',
        'front-view with collar popped and sleeves positioned to show interior construction when model is composited out',
        'flat-lay alternative: garment arranged on surface with careful folding to show design details and construction'
      ],
      action: [
        'static display with pinning on reverse side to create ideal drape and silhouette for the composite',
        'interior shot: garment turned partially inside-out to capture lining, label, and interior construction for composite layer',
        'hanger shot alternative: garment on premium wooden hanger showing natural gravity drape'
      ],
      retouching: [
        'composite assembly: outer shell plus inner-view merged seamlessly, mannequin fully removed, garment edges clean',
        'pin removal, mannequin arm and neck composited out, interior shadow painted to suggest three-dimensional depth',
        'fabric: zero texture smoothing, preserve every weave detail, ensure composite edges are seamless and natural'
      ],
      styling: {
        subtle: 'no accessories or styling — garment presented on invisible form completely unadorned, letting construction and shape speak alone',
        balanced: 'garment presented with one contextual pairing that shows intended wear: belt threaded through loops if designed for one, collar popped or folded as intended by designer, cuffs rolled once if casual piece',
        intense: 'full intended-wear presentation: belt buckled, pockets styled with subtle pocket square if blazer, collar and cuffs positioned in recommended wear-configuration, visible interior label and care tag arranged for brand identification in the composite shot',
      },
      props: ['invisible mannequin form', 'styling pins (removed in post)', 'premium wooden hanger']
    },
    {
      name: 'The 360-Degree Turntable View',
      background: [
        'motorized turntable on pure white cyclorama, consistent backdrop across all rotation angles',
        'clean white rotating platform with even lighting calibrated for 24-frame rotation sequence',
        'seamless light-gray studio with automated turntable, exposure locked across full 360-degree sweep'
      ],
      lighting: [
        'fixed three-point rig calibrated for consistent exposure at every rotation angle, no hot spots at any position',
        'overhead panel array with side fill cards, exposure variance under 0.3 stops across full rotation',
        'commercial ring of softboxes ensuring even illumination regardless of model orientation on turntable'
      ],
      shadows: [
        'consistent contact shadow rotating with subject, no directional shadow shift across rotation frames',
        'uniform minimal shadow at base, controlled to remain identical at every 15-degree rotation increment',
        'shadow-free backdrop with only natural self-shadowing on garment folds visible'
      ],
      colors: [
        'locked white balance at 5500K across all frames, fabric color consistency within Delta-E 1.0 between angles',
        'color-critical accuracy maintained at every rotation position, no color shift from lighting angle changes',
        'consistent neutral rendering ensuring viewers see accurate color from front, side, and back views'
      ],
      bokeh: [
        'f/8 locked across all frames, consistent depth of field at every rotation angle for smooth playback',
        'deep focus f/9, entire garment sharp at every angle, background consistently pure and even',
        'uniform commercial sharpness enabling frame-to-frame comparison of fit and construction from all angles'
      ],
      expression: [
        'neutral pleasant expression maintained across rotation, natural head position following body turn',
        'consistent gentle smile across all angles, gaze following natural rotation direction',
        'relaxed composed expression with chin level, providing consistent face reference across rotation sequence'
      ],
      pose: [
        'arms held slightly away from body at consistent position, feet planted on turntable marks for stable rotation',
        'relaxed standing pose with hands loosely at sides, weight even, maintaining identical posture through full rotation',
        'one hand on hip creating consistent arm position that reveals side seam and waist fit at all angles'
      ],
      action: [
        'stationary model on rotating platform, smooth mechanical rotation creating seamless 360 view',
        'model walking in place with subtle step matching turntable speed, natural fabric movement at each angle',
        'slow manual rotation with model maintaining fixed pose, capturing 24 frames for interactive spin viewer'
      ],
      retouching: [
        'frame-matched retouching ensuring consistent skin and garment appearance across all rotation positions',
        'remove turntable edge and platform marks, ensure seamless looping from 360-degree back to 0-degree frame',
        'garment consistency: lint and thread removal applied identically across all frames for smooth spin playback'
      ],
      styling: {
        subtle: 'garment on model with minimal styling, no accessories that could create inconsistent reflections across rotation frames, clean natural makeup, hair secured in sleek style that maintains shape at every angle',
        balanced: 'simple coordinated accessories — thin belt and small earrings — that read consistently across all 24 rotation frames, clean polished makeup, hair styled in controlled shape that looks intentional from every viewing angle',
        intense: 'complete outfit presentation with belt, visible shoes, and matching jewelry that photograph consistently at every rotation increment, refined even makeup that maintains visual consistency from front profile side and back views, hair in structured style — low chignon or slicked-back — ensuring identical silhouette across full 360-degree sweep',
      },
      props: ['rotating display turntable', 'foot-position marks (removed in post)']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // EDITORIAL — Magazine-quality, dramatic, artistic statement
  // ═══════════════════════════════════════════════════════════════════════════
  EDITORIAL: [
    {
      name: 'The Vogue Cover Story',
      background: [
        'grand marble-floored atrium with towering columns and diffused skylight, architectural gravitas',
        'palatial staircase with wrought-iron railing and draped velvet curtain, old-world magazine opulence',
        'minimalist gallery space with polished concrete floor and single monumental sculpture'
      ],
      lighting: [
        'dramatic key light from upper-right at 60 degrees through large silk, ratio 4:1, deep sculpting shadow on face and garment',
        'hard direct strobe with barn doors creating precise light rectangle on subject, rest of scene in controlled darkness',
        'overhead boom softbox with grid creating tight pool of light, Rembrandt triangle on cheek, editorial power lighting'
      ],
      shadows: [
        'deep dramatic shadows carving cheekbone and jawline, shadow density 70-80%, intentional and sculptural',
        'long cast shadow stretching behind subject on marble floor, creating graphic diagonal element in frame',
        'controlled deep shadow under brow ridge and across far side of face, fashion-editorial chiaroscuro'
      ],
      colors: [
        'rich desaturated palette with jewel-tone accent from garment against muted architectural gray and cream',
        'high-contrast editorial color with selective saturation on fabric only, skin tones warm but restrained',
        'monochromatic warm-neutral environment with single bold color pop from the featured garment piece'
      ],
      bokeh: [
        'f/4 with architectural columns falling to soft vertical lines, subject isolated but environment readable and grand',
        'sharp subject at f/5.6 with background architecture providing scale context, no distracting blur circles',
        'deep focus f/8 keeping architectural setting sharp and imposing, garment and location equally important in story'
      ],
      expression: [
        'intense unwavering gaze directly into lens, angular jaw set, lips parted 2mm, editorial power and mystique',
        'three-quarter face with eyes cutting to camera, brow slightly lowered, enigmatic and commanding presence',
        'chin elevated with distant focused stare past camera, regal bearing, magazine-cover gravitas'
      ],
      pose: [
        'elongated S-curve with one hand pressing against column, spine arched, creating dramatic diagonal body line',
        'seated on staircase step with knees drawn up, gown cascading down stairs, one hand on railing above',
        'strong contrapposto with weight on back leg, hip pushed laterally, coat draped off one shoulder dramatically'
      ],
      action: [
        'mid-stride power walk with coat billowing behind, fabric caught in motion, hair swept back from face',
        'dramatic fabric throw — hand releasing silk scarf creating arc of flowing material frozen mid-air',
        'turning sharply to look over shoulder, pleated skirt spinning outward, capturing rotational fabric movement'
      ],
      retouching: [
        'editorial skin: preserve all texture including pores, fine lines, and natural marks, frequency separation for color only, no geometry changes',
        'garment: enhance fabric sheen and texture through micro-contrast, maintain every weave detail, editorial polish without fakeness',
        'high-end: skin glow via luminosity masking, subtle dodge-and-burn on cheekbones and collar, zero plastic-skin effect'
      ],
      styling: {
        subtle: 'editorial minimalism — one architectural gold ear cuff as sole accessory, skin-focused makeup with even-tone base and filled brows, hair swept back clean from face to let bone structure and garment compete for attention against the grand marble setting',
        balanced: 'one statement designer cuff bracelet catching chandelier light, sculpted editorial makeup with strong contour-highlighted cheekbone and graphic cat-eye liner, hair in architectural updo exposing neck and earlobes to complement the palatial setting',
        intense: 'full Vogue-cover editorial styling — dramatic chandelier-style drop earrings echoing the architectural grandeur, bold sculptural necklace framing the collarbone, high-fashion makeup with sharp contoured cheeks and deep berry lip, avant-garde swept hair with volume and architectural lines mirroring the columns and staircase',
      },
      props: ['couture gown train', 'architectural column', 'silk scarf']
    },
    {
      name: 'The Industrial Noir',
      background: [
        'abandoned factory floor with steel beams and broken skylights, raw industrial decay with filtered shafts of light',
        'concrete loading dock with rusted chain hoist and corrugated metal walls, gritty urban industrial',
        'decommissioned power plant control room with analog dials and industrial piping, dark moody atmosphere'
      ],
      lighting: [
        'single hard spotlight from overhead creating tight circle of light in otherwise dark space, theatrical noir intensity',
        'shaft of daylight through broken roof creating dramatic slash of illumination across subject, dust particles visible',
        'two bare tungsten bulbs providing warm practical lighting with extreme falloff, 4:1 ratio minimum, noir contrast'
      ],
      shadows: [
        'deep pooling shadows across 70% of frame, subject emerging from darkness, shadow as primary design element',
        'hard-edged shadow from steel beam crossing subject diagonally, creating graphic light-dark pattern on face and body',
        'noir shadow gradient: face partially illuminated, body dissolving into rich darkness, only garment highlights visible'
      ],
      colors: [
        'desaturated industrial palette — rust, gunmetal, concrete gray — with garment as sole color accent in muted environment',
        'cross-processed teal-and-orange undertone evoking industrial film look, controlled and editorial not gimmicky',
        'near-monochrome with warm shadows and cool highlights, split-toning that emphasizes raw material and fabric texture'
      ],
      bokeh: [
        'f/2.8 with industrial background elements becoming soft shapes, steel beams as dark vertical blur, atmosphere visible',
        'sharp subject against softened machinery and pipes, environmental context preserved as atmospheric blur at f/3.5',
        'f/5.6 keeping industrial setting partially sharp to establish narrative, gritty textures in background still readable'
      ],
      expression: [
        'brooding intensity with narrowed eyes and clenched jaw, gaze slightly below camera level, raw editorial power',
        'defiant upward chin tilt with flat neutral mouth, staring through camera with confrontational editorial edge',
        'eyes closed or nearly closed in contemplative intensity, face lit from one side only, vulnerability meets strength'
      ],
      pose: [
        'leaning against rusted steel pillar with arms crossed, one boot propped on wall, urban-warrior editorial stance',
        'crouching on concrete floor, elbows on knees, leather jacket draping to ground, low-angle camera looking up',
        'standing in doorway backlit by exterior light, silhouette revealing garment shape, face catching edge fill from side'
      ],
      action: [
        'dragging chain along concrete floor while walking, industrial prop creating motion and narrative tension',
        'throwing leather jacket over shoulder while turning away from camera, caught mid-gesture, fabric movement frozen',
        'climbing industrial metal staircase, shot from below at 15-degree angle, boots and garment dominating frame'
      ],
      retouching: [
        'gritty editorial: preserve skin texture fully, enhance micro-contrast on face, add subtle grain matching ISO 800 film stock',
        'garment: boost leather sheen and textile contrast through careful curves, maintain raw industrial aesthetic in processing',
        'environment: do not clean up industrial setting, rust and grime are part of the story, enhance atmosphere through selective darkening'
      ],
      styling: {
        subtle: 'raw editorial minimalism — no visible jewelry, bare hands, stripped-back skin with matte base and strong filled brows only, hair pulled back tight or slicked wet to match the industrial severity of the abandoned factory setting',
        balanced: 'single heavy silver chain necklace or industrial-aesthetic cuff catching the hard spotlight, graphic dark smoky eye with sharp edges and bare lip, hair in deliberately undone textured style with industrial-grit edge — wet-look or oil-slicked back',
        intense: 'full industrial-noir editorial — stacked silver rings, heavy chain layered necklace, and oxidized metal ear pieces echoing the rusted factory elements, bold editorial makeup with dark smudged eye and strong architectural brow, avant-garde hair styled deliberately messy with structural pieces framing the face in the dramatic spotlight',
      },
      props: ['industrial chain', 'leather gloves', 'rusted steel beam']
    },
    {
      name: 'The Chromatic Gel Portrait',
      background: [
        'minimal dark studio void with colored light spill as the only background element, pure color-on-dark',
        'large format textured wall receiving saturated gel color wash, becoming a living color canvas',
        'reflective black acrylic floor creating mirror-image of colored lighting, doubling the chromatic impact'
      ],
      lighting: [
        'split lighting with magenta gel camera-left and cyan gel camera-right, neutral fill at 1/4 power, creating tri-tone face',
        'overhead tungsten key through warm amber gel with cold blue backlight rim, dual-temperature color contrast',
        'moving-head spot with rotating color wheel frozen on deep violet, combined with hard white key for color-neutral face detail'
      ],
      shadows: [
        'colored shadow spillover: blue shadow on warm side, warm shadow on cool side, creating painterly color mixing on skin and fabric',
        'deep core shadow between gel zones where colors fail to reach, creating rich black contrast between chromatic areas',
        'gradient shadow transition from one gel color to another across the body, garment acting as canvas for light painting'
      ],
      colors: [
        'saturated chromatic palette defined entirely by gel choice: magenta-cyan, amber-teal, or violet-gold complementary pairs',
        'garment color interacting with gel lighting creating unexpected fabric hues, editorial color surprise effect',
        'skin rendered with accurate underlying tone despite gel overlay, careful white-balance zone around face preserving humanity'
      ],
      bokeh: [
        'sharp everywhere at f/5.6, the colored light itself creates depth separation not lens blur, chromatic layering replaces bokeh',
        'deep focus f/8 with reflective floor doubling color geometry, entire scene sharp to maximize chromatic impact',
        'f/4 with background gel spill on wall softly out of focus, creating large smooth color field behind sharp subject'
      ],
      expression: [
        'eyes wide open catching colored light reflections in irises, slight parted lips, mesmerized by invisible light source',
        'fierce angular expression with sharp cheekbone catching gel transition line, face becoming a map of color and shadow',
        'serene closed-eye pose with face tilted toward warmer gel, skin glowing with absorbed color, meditative editorial beauty'
      ],
      pose: [
        'face turned into color transition zone, body straight-on, garment catching both gel colors creating split-tone outfit effect',
        'arms raised framing face, hands catching different gel colors, creating color-blocked arm composition around face',
        'profile silhouette against brighter gel side, rim of opposite color defining figure outline, high-impact graphic pose'
      ],
      action: [
        'slow hair movement caught mid-arc, individual strands separating into different colored gel zones like fiber-optic filaments',
        'hands running through wet-look styled hair, catching gel light on fingertips and knuckles, liquid color movement',
        'fabric toss creating translucent material caught between two gel sources, textile becoming a color filter in motion'
      ],
      retouching: [
        'preserve gel color accuracy on skin, do not neutralize the chromatic effect in retouching, the color IS the editorial concept',
        'skin texture enhanced through the color, pores and natural marks visible through gel overlay, hyper-real not hyper-smooth',
        'garment: maintain how fabric absorbs and reflects each gel color differently, textile color interaction is a key story element'
      ],
      styling: {
        subtle: 'minimal accessories to let chromatic gel light be the styling element itself, bare skin glowing with luminous dewy base that catches and reflects the color gels beautifully, wet-look slicked-back hair acting as a reflective surface for the colored light',
        balanced: 'one reflective metallic piece — chrome earring or mirror-finish bangle — that fractures and bounces the gel colors creating secondary light points, glossy editorial makeup with high-shine lip catching the gel colors, structured wet-look hair sculpted to create planes that reflect different gel hues at different angles',
        intense: 'full chromatic editorial — reflective jewelry on ears neck and wrists acting as miniature mirrors for the gel colors, bold graphic makeup using the gel colors as inspiration with matching lip and eye in complementary tones, hair styled in high-shine sculptural form with metallic accents or gel-color-matched hair pieces, the entire look designed to be a canvas for the colored light',
      },
      props: ['reflective acrylic floor panel', 'wet-look hair styling', 'sheer fabric for light filtering']
    },
    {
      name: 'The Architectural Geometry',
      background: [
        'brutalist concrete building facade with repeating geometric window grid, creating graphic pattern behind subject',
        'modernist museum exterior with sweeping curved white walls and sharp angular overhangs, sculptural architecture',
        'symmetrical corridor with converging perspective lines in marble or terrazzo, architectural vanishing point behind subject'
      ],
      lighting: [
        'harsh midday overhead sun creating graphic shadows from architectural overhangs onto subject, controlled by building geometry',
        'reflected light bouncing off white architectural surfaces creating soft enveloping ambient with sharp shadow from one structural element',
        'late-afternoon directional sunlight raking across textured concrete facade, warm-to-cool transition across the scene'
      ],
      shadows: [
        'architectural shadow grid from window frames or louvers casting geometric pattern across subject and garment, intentional graphic overlay',
        'deep building shadow creating sharp light-dark diagonal across frame, subject positioned at shadow boundary for maximum drama',
        'self-shadow from architectural overhang covering upper half of frame, subject lit only from waist down by reflected ground light'
      ],
      colors: [
        'architectural neutral palette — concrete gray, white marble, raw wood — with garment color as sole chromatic accent in frame',
        'warm golden concrete against cool sky blue, complementary color envelope created by architecture and weather, not gels',
        'high-contrast monochromatic environment with subtle warm-cool shift between sunlit and shaded architectural surfaces'
      ],
      bokeh: [
        'f/5.6 keeping architectural lines sharp and geometric, building pattern readable as intentional design element, not blurred away',
        'deep focus f/8 making architecture an equal co-star with garment, both subject and building rendered with full detail',
        'sharp environmental focus at f/7.1, perspective lines converging sharply behind subject, architecture framing the fashion narrative'
      ],
      expression: [
        'detached cool gaze past camera with minimal expression, face as geometric as the architecture, sharp jawline echoing building angles',
        'slight squint from bright architectural reflected light, natural and unposed, editorial authenticity in urban setting',
        'profile view aligned with architectural lines, nose and chin creating continuation of building geometry, face as design element'
      ],
      pose: [
        'standing centered in symmetrical corridor, body creating vertical axis in converging perspective lines, arms at architectural angles',
        'leaning against concrete wall with one foot flat on surface, body creating diagonal line contrasting with building verticals',
        'seated on architectural step or ledge, legs extended creating horizontal line against vertical building grid, geometric contrast'
      ],
      action: [
        'walking through architectural frame created by doorway or arch, caught mid-stride with garment interacting with wind tunnel effect',
        'ascending concrete staircase shot from below through geometric railing, each step revealing more of the outfit',
        'standing still as if placed by the architect, wind moving garment against the static backdrop of the building'
      ],
      retouching: [
        'maintain architectural texture: concrete grain, marble veining, terrazzo aggregate all sharp and present, building is co-star not backdrop',
        'skin: natural editorial with building light on face, preserve all texture, tan lines and freckles from outdoor light are part of the story',
        'garment against architecture: ensure fabric texture competes visually with building texture, both rendered at full micro-contrast detail'
      ],
      styling: {
        subtle: 'angular structured sunglasses echoing the building geometry as sole accessory, minimal matte makeup with sharp filled brows mirroring architectural lines, hair in clean geometric cut or sharp center-part falling naturally',
        balanced: 'geometric structured bag and angular sunglasses creating visual dialogue with the building forms, editorial makeup with precise graphic liner and strong contoured bone structure, hair in sharp blunt cut or sleek structured ponytail that echoes the architectural lines of the brutalist or modernist setting',
        intense: 'full architectural-editorial styling — angular metal jewelry with geometric shapes mirroring the building facade, structured oversized sunglasses, architectural clutch bag, graphic editorial makeup with sharp contour and bold geometric liner, hair in sculptural avant-garde shape with hard angles and clean edges that make the model an extension of the architecture',
      },
      props: ['sunglasses', 'structured bag echoing building geometry', 'architectural setting as primary prop']
    },
    {
      name: 'The Rain-Soaked Narrative',
      background: [
        'wet city street at dusk with reflected neon signs creating liquid color ribbons on pavement, urban cinematic atmosphere',
        'rain-streaked glass bus shelter with blurred city lights behind, subject sheltered under geometric roof structure',
        'empty rain-wet boulevard with parked cars reflecting streetlights, moody European-city-at-night editorial setting'
      ],
      lighting: [
        'practical city lights — neon, streetlamps, headlights — providing mixed-color-temperature ambient, supplemented by off-camera strobe through umbrella',
        'backlit rain creating luminous curtain of droplets behind subject, front fill from reflected wet-pavement bounce light',
        'single strobe through wet glass creating streaky diffused key light with raindrop shadow patterns on skin and fabric'
      ],
      shadows: [
        'wet-surface reflections creating inverted shadow-subject mirror on ground, doubling the composition vertically',
        'scattered multi-directional shadows from multiple city light sources, complex urban shadow play on face and garment',
        'deep shadow under umbrella or overhang with rim of backlit rain defining subject silhouette and garment edges'
      ],
      colors: [
        'desaturated rain palette with warm practical-light accents: amber streetlamp, blue neon, red taillight reflected on wet surfaces',
        'cool overall blue-gray rain atmosphere with isolated warm tones from city lighting, split-temperature editorial mood',
        'deep teal-and-amber complementary palette created by wet-weather city lighting, cinematic color grade without post-processing'
      ],
      bokeh: [
        'f/2 with city lights behind becoming large circular bokeh orbs, rain droplets as bright streaks, wet-city atmosphere at maximum',
        'f/2.8 with neon reflections on wet ground creating elongated color streaks, atmospheric depth supporting rain narrative',
        'sharp subject at f/3.5 with rain curtain behind creating natural soft layer, city beyond as warm colored blur'
      ],
      expression: [
        'eyes squinting slightly against rain with water droplets on eyelashes and brow, raw unguarded vulnerability in the elements',
        'defiant upward gaze into falling rain, water streaming down face, makeup running slightly, editorial beauty in imperfection',
        'looking down with rain-wet hair falling across face, contemplative mood, garment clinging to body showing silhouette in rain'
      ],
      pose: [
        'mid-stride splash through puddle, coat flying open, scarf trailing, caught in moment of urban-warrior rain confidence',
        'standing still in downpour with arms slightly out, palms up, head tilted back, surrendering to the rain editorial moment',
        'huddled in doorway with collar turned up, knees drawn, garment architecture visible in compressed protective pose'
      ],
      action: [
        'hailing a cab in rain, arm raised, trench coat sleeve pulling back to show watch, city lights streaking behind raised hand',
        'running across wet intersection with shopping bag, mid-leap over puddle, garment and hair frozen in dynamic rain motion',
        'opening umbrella, fabric canopy expanding outward, rain bouncing off newly deployed surface, shelter moment captured'
      ],
      retouching: [
        'preserve all water droplets on skin, garment, and hair — the rain IS the editorial story, do not dry the image in post',
        'enhance rain visibility through micro-contrast on individual droplets, ensure water reads as real rain not added effect',
        'skin: completely natural wet-skin texture, no smoothing, water rivulets and wet-hair clinging to face preserved authentically'
      ],
      styling: {
        subtle: 'rain-appropriate minimalism — no accessories that rain would damage, bare face with waterproof mascara only letting the water on skin become the beauty editorial, hair loose and naturally wet from rain becoming sculptural',
        balanced: 'water-resistant watch and simple metal earrings that catch the neon reflections in the rain, smudged waterproof eyeliner and dewy bare skin embracing the rain-soaked aesthetic, wet hair clinging to face and neck in editorial rain-portrait fashion',
        intense: 'full rain-narrative editorial — deliberately weathered accessories with rain-caught metal pieces reflecting neon puddle light, bold running-makeup effect as intentional editorial beauty statement with streaked mascara and smeared lip, wet hair dramatically plastered and sculpted by rain into angular shapes framing the face',
      },
      props: ['transparent umbrella', 'wet trench coat', 'reflective wet pavement']
    },
    {
      name: 'The Desert Isolation',
      background: [
        'endless sand dune field at golden hour with clean horizon line, garment silhouette against vast empty sky',
        'cracked dry lake bed with geometric surface pattern extending to distant mountain range, minimalist desert expanse',
        'red sandstone canyon wall with wind-carved texture providing monumental natural backdrop, warm earth tones'
      ],
      lighting: [
        'golden hour direct sunlight at 15 degrees above horizon, warm 3200K, long shadows, skin and fabric glowing with desert warmth',
        'harsh overhead desert sun at midday creating extreme contrast, intentional editorial severity, handled with reflector fill below',
        'blue-hour ambient after sunset with deep blue sky gradient, last warm light on horizon backlighting subject silhouette'
      ],
      shadows: [
        'enormously long shadow stretching across sand dune surface, elongated figure shadow as graphic design element in frame',
        'harsh midday shadow directly below with no fill, face lit from reflected sand bounce only, severe editorial contrast',
        'warm shadow side catching reflected amber from sand surface, creating dual-warm split lighting unique to desert environment'
      ],
      colors: [
        'earth-tone desert palette: sand gold, terracotta, sienna, deep blue sky — garment either harmonizing or boldly contrasting',
        'golden-warm overall cast from sand reflection enveloping subject, calibrated to preserve garment hue accuracy beneath warm overlay',
        'sunset gradient spectrum from deep orange at horizon through salmon to violet-blue overhead, full sky palette framing subject'
      ],
      bokeh: [
        'f/8 keeping sand texture and horizon sharp, vast empty landscape is the editorial statement, do not blur the desert away',
        'sharp deep focus f/11 with sand dune ripples creating leading lines to subject, entire environment in crisp detail',
        'f/5.6 with distant mountain range slightly soft, mid-ground sand texture sharp, subject razor-focused in environmental context'
      ],
      expression: [
        'squinting against desert light with hand shading brow, natural sun-weathered expression, raw editorial beauty in harsh environment',
        'wind-blown stoic gaze into distance past camera, hair streaming sideways, face catching full golden-hour light, solitary strength',
        'eyes closed face tilted to sun, warmth visible on skin, serene isolation expression, garment billowing in desert breeze'
      ],
      pose: [
        'standing atop dune ridge as silhouette, arms extended laterally, garment fabric catching wind like wings against gradient sky',
        'walking barefoot on cracked earth leaving footprints, dress hem dragging through dust, journey narrative in single frame',
        'seated on sand with legs folded, garment pooling around body, hands in sand, grounded intimate desert editorial moment'
      ],
      action: [
        'wind catching sheer fabric creating flag-like extension from body, material fully extended showing construction and transparency',
        'throwing sand into air creating golden particle cloud catching sunlight, garment dusted with fine desert powder',
        'running across dune with dress gathered in one hand, bare feet kicking sand spray, freedom and motion in desolate landscape'
      ],
      retouching: [
        'preserve sunburn, wind-chapped texture, sand on skin — desert environment effects ARE the editorial authenticity',
        'garment: sand particles on fabric are intentional texture, preserve wind-created drape and movement blur in flowing materials',
        'environment: maintain full sand texture and atmospheric haze, desert light quality should feel real not studio-faked'
      ],
      styling: {
        subtle: 'desert-stripped minimalism — wide-brim hat for sun protection as sole accessory, bare face with SPF-dewy skin glowing in golden hour, hair natural and wind-blown with sand dust visible in strands',
        balanced: 'one bold ethnic-inspired cuff bracelet and wide-brim hat creating desert-editorial silhouette, warm bronzed editorial makeup with sun-kissed skin and defined brows, hair loosely tousled by desert wind with deliberate sun-lightened texture',
        intense: 'full desert-editorial styling — layered ethnic-inspired jewelry with hammered gold earrings and stacked bangles catching golden-hour light, turquoise or amber stone accent pieces echoing earth tones, bold editorial sun-goddess makeup with strong bronzed contour and warm metallic eye, hair dramatically wind-swept and sun-textured styled into editorial desert-queen volume',
      },
      props: ['flowing sheer overlay fabric', 'wide-brim hat', 'bare feet with sand']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // LOOKBOOK — Brand-cohesive, seasonal, collection storytelling
  // ═══════════════════════════════════════════════════════════════════════════
  LOOKBOOK: [
    {
      name: 'The Seasonal Campaign Studio',
      background: [
        'brand-color seamless backdrop matching current season collection palette, set-dressed with curated props reflecting campaign theme',
        'custom-built studio set with painted flats in collection hero color, styled plinth and dried-floral arrangement',
        'textured limewash wall in muted seasonal tone — sage for spring, terracotta for autumn — with natural light simulation'
      ],
      lighting: [
        'controlled studio window simulation with large diffusion frame, 5200K, consistent across all looks for campaign cohesion',
        'softbox key at 45 degrees with matching fill ratio 2:1 locked for entire collection, ensuring visual consistency across 30+ looks',
        'beauty-dish overhead with subtle warm gel at 1/4 CTO, creating brand-specific warm glow consistent across all campaign shots'
      ],
      shadows: [
        'gentle directional shadow at consistent 30-degree angle camera-left across ALL looks, brand shadow signature for cohesion',
        'soft open shadow with luminous fill, no crushed blacks, shadow tone matching collection palette undertone',
        'controlled floor shadow at consistent density across all shots, ensuring uniform presentation in lookbook grid layout'
      ],
      colors: [
        'brand-mandated color palette with collection hero colors dominating environment, garment-to-background color story intentional',
        'seasonal palette — pastels for spring/summer, earth tones for autumn/winter — consistently graded across entire lookbook',
        'unified color temperature across all shots locked at 5200K with brand-specific grade applied in post for signature look'
      ],
      bokeh: [
        'f/5.6 consistent across all looks, styled set elements slightly soft but recognizable, garment sharp and dominant',
        'deep focus f/7.1 keeping brand environment visible and readable, set design is part of the collection narrative',
        'f/6.3 standard depth for entire lookbook, ensuring consistent background rendering in grid-layout presentation'
      ],
      expression: [
        'brand-aligned expression maintained across all looks: approachable warmth for accessible brands, cool editorial for premium positioning',
        'consistent slight smile with direct eye contact, projecting seasonal mood — light and airy for summer, contemplative for winter',
        'campaign-specific direction: same emotional register across all shots, model channeling the collection narrative consistently'
      ],
      pose: [
        'catalog-standard three-quarter with hand on hip showing waist and sleeve detail, replicated with variation across all looks',
        'walking pose with gentle arm swing, consistent stride length showing fabric movement, repeated with styling changes only',
        'signature brand pose repeated across collection with subtle variations: same foot position, different hand and head angles'
      ],
      action: [
        'reaching for styled prop on set (book, vase, cup) creating natural outfit interaction revealing construction detail',
        'adjusting belt or collar while looking off-camera, showing styling detail and garment function in natural moment',
        'mid-turn between two looks, showing outfit transition, connecting looks in the collection narrative sequence'
      ],
      retouching: [
        'campaign-grade skin: consistent retouching level across all looks, preserve natural texture, unify skin tone for cohesive grid',
        'garment: identical lint-removal and wrinkle correction standard across all shots, textile texture preserved, brand QC consistency',
        'grade: locked preset applied identically to all lookbook images, ensuring seamless collection presentation online and in print'
      ],
      styling: {
        subtle: 'natural effortless accessories consistent across all campaign shots — one delicate chain necklace and small earrings maintained identically look-to-look, fresh-faced dewy makeup with skin focus, hair in easy natural style that complements the seasonal campaign mood',
        balanced: 'curated brand-aligned accessories — layered fine necklaces, small hoop earrings, quality everyday watch — all consistent across campaign shots for visual cohesion, fresh polished makeup with even glowing skin and soft lip color, effortlessly styled hair with natural movement suited to the seasonal collection theme',
        intense: 'full lookbook-campaign styling with designer accessories coordinated to collection palette — statement earrings, layered bracelets, styled belt all brand-consistent across every look, polished aspirational makeup with defined features and seasonal lip color, salon-quality blown-out hair or structured style that elevates each look while maintaining grid-cohesion across the full collection',
      },
      props: ['seasonal dried flowers', 'ceramic vessel in collection color', 'brand-stamped stool or cube']
    },
    {
      name: 'The Urban Brand World',
      background: [
        'curated city block selected for brand alignment: brownstone facade for heritage brands, glass-and-steel for modern brands',
        'brand-adjacent neighborhood street with styled cafe exterior, matching brand lifestyle positioning and target demographic',
        'architectural bridge or walkway with geometric lines matching brand visual identity, urban landmark as brand statement'
      ],
      lighting: [
        'golden-hour location light 90 minutes before sunset, supplemented by reflector for consistent face light across on-location looks',
        'overcast soft ambient providing even brand-friendly illumination, no harsh shadows disrupting garment readability',
        'open shade under architectural overhang with bounce card fill, controlled outdoor light matching studio lookbook standard'
      ],
      shadows: [
        'natural outdoor shadow with soft edges, direction consistent across all street-shot looks via time-of-day scheduling',
        'architectural shadow providing graphic element without obscuring garment detail, building shadow as compositional frame',
        'diffused shadow from overcast sky, minimal direction, garment self-shadow only providing volume and drape information'
      ],
      colors: [
        'urban environment palette curated for brand compatibility: warm brick and green foliage for organic brands, cool steel and glass for tech-forward',
        'location color-graded in post to match studio lookbook shots, unified campaign feel between studio and location imagery',
        'outfit hero colors preserved against urban neutral backdrop, environmental color intentionally muted to support garment prominence'
      ],
      bokeh: [
        'f/4 with urban environment recognizable but secondary, city context supports brand narrative without competing for attention',
        'f/5.6 with street scene partially sharp, establishing brand world location while keeping garment as clear focal point',
        'sharp environmental context at f/7.1, city setting visible and intentional, brand-world immersion through location detail'
      ],
      expression: [
        'city-confident stride expression with easy direct smile, projecting brand lifestyle in urban context, relatable aspiration',
        'candid mid-conversation expression as if walking with a friend, natural and unstaged, brand-world authenticity',
        'cool composed urban gaze with subtle knowing expression, street-smart confidence matching brand positioning'
      ],
      pose: [
        'walking on city sidewalk with shopping bag, mid-stride, outfit shown in natural motion context, aspirational daily-life moment',
        'leaning against brownstone railing with coffee cup, crossed ankles, showing full outfit in relaxed urban-lifestyle pose',
        'standing at crosswalk waiting, hands in coat pockets, three-quarter view showing layered outfit construction'
      ],
      action: [
        'stepping off curb with coat caught in urban breeze, street-crossing moment showing garment in motion',
        'adjusting sunglasses while walking, showing bracelet and sleeve detail, natural accessory interaction in urban context',
        'opening boutique door with shopping bag, entering brand world, outfit shown in branded retail-lifestyle context'
      ],
      retouching: [
        'location-matched to studio standard: same skin retouching level, same garment correction standard as indoor lookbook shots',
        'environmental cleanup: remove distracting pedestrians, unsightly street elements, brand-inappropriate signage from background',
        'color grade: match location shots to studio campaign grade, unified look across all lookbook images regardless of setting'
      ],
      styling: {
        subtle: 'natural urban-lifestyle accessories — quality sunglasses pushed up on head, simple leather-strap watch, fresh no-makeup-makeup look with skin-first approach, hair in effortless city-ready style that moves naturally while walking',
        balanced: 'curated city-chic accessories — premium sunglasses, layered delicate necklaces, fine bracelet stack, quality crossbody bag — fresh urban makeup with even skin and soft defined features, hair in polished-but-effortless waves or sleek straight style suited for brand-world street shots',
        intense: 'full aspirational urban-lifestyle styling — designer sunglasses, quality watch, coordinated jewelry with statement earrings and layered chains, premium branded bag and leather belt visible, polished city-ready makeup with glowing skin and defined eyes, professionally styled hair that photographs beautifully in urban golden-hour light while maintaining the brand lifestyle narrative',
      },
      props: ['branded shopping bag', 'sunglasses', 'quality coffee cup']
    },
    {
      name: 'The Resort Collection Destination',
      background: [
        'Mediterranean whitewashed terrace with terracotta pots and deep blue sea horizon, resort-wear paradise setting',
        'tropical infinity pool edge with palm fronds framing upper corners, clear turquoise water and distant island',
        'desert resort courtyard with sandstone arches, bougainvillea cascade, and shaded lounge area'
      ],
      lighting: [
        'bright high-sun tropical light with large silk diffusion overhead, ratio 1.5:1, even resort-magazine illumination',
        'warm late-afternoon Mediterranean light at 30 degrees, warm golden quality, supplemented by white-card bounce fill',
        'filtered tropical canopy light through palm fronds creating dappled natural pattern on subject, resort-authentic'
      ],
      shadows: [
        'warm dappled shadow from overhead vegetation creating organic light-pattern on skin and fabric, resort editorial authenticity',
        'clean minimal shadow from high tropical sun with overhead diffusion, garment visible without deep shadow pockets',
        'architectural shadow from terrace overhang providing gradient light across subject, warm reflected fill from sun-lit ground'
      ],
      colors: [
        'warm Mediterranean palette: terracotta, white, cobalt blue, olive green — resort collection colors in natural habitat',
        'tropical saturated palette with preserved garment color fidelity: turquoise water, green palms framing without color-casting outfit',
        'sun-warmed earth tones with sky-blue accents, warm color temperature reflecting resort-luxury lifestyle and vacation aspiration'
      ],
      bokeh: [
        'f/4 with turquoise water and palm trees as soft-but-identifiable paradise context, travel-aspiration backdrop',
        'f/5.6 keeping Mediterranean architecture readable, resort setting is integral to collection storytelling',
        'sharp destination focus at f/7.1, the location IS the collection narrative, architecture and landscape in full detail'
      ],
      expression: [
        'sun-kissed relaxed smile with genuine warmth, slight squint from bright light, projecting vacation ease and luxury leisure',
        'looking over shoulder with wind-blown hair, easy laugh lines, effortless resort-glamour expression',
        'serene closed-eye sun-worship moment, face tilted up, natural warmth and relaxation radiating, resort-state-of-mind'
      ],
      pose: [
        'standing at terrace edge overlooking water, one hand on stone railing, wind catching resort dress, travel-magazine moment',
        'walking along pool edge barefoot, sarong wrap flowing, straw hat in hand, classic resort-collection editorial pose',
        'seated in lounge chair with legs extended, linen outfit shown in relaxed seated drape, vacation-lifestyle context'
      ],
      action: [
        'descending stone steps toward water with dress gathered in one hand, sandals in the other, resort-arrival moment',
        'reaching to touch bougainvillea on archway, stretching upward showing outfit line, floral-garden interaction',
        'tossing straw hat playfully, frozen mid-air, hair released into wind, joy-of-vacation editorial moment'
      ],
      retouching: [
        'sun-kissed skin: preserve tan lines, freckles, natural sun glow — resort authenticity requires real sun-exposed skin',
        'garment: maintain linen creases and resort-wear natural relaxed drape, do not over-press or over-perfect resort fabrics',
        'environment: preserve destination authenticity, enhance water color and sky only to match how eye perceives the actual location'
      ],
      styling: {
        subtle: 'natural resort effortlessness — wide-brim straw hat and simple leather sandals as sole accessories, bare sun-kissed skin with light SPF glow and no visible makeup, hair loose and naturally wind-tousled by Mediterranean breeze',
        balanced: 'curated resort accessories — oversized sunglasses, woven beach tote, delicate gold anklet and layered fine necklaces catching tropical light, fresh vacation makeup with bronzed glowing skin and waterproof mascara, effortlessly beachy hair with salt-spray texture and natural sun-lightened highlights',
        intense: 'full resort-collection lifestyle styling — designer oversized sunglasses, statement shell or coral earrings, layered gold chains and bracelets, quality woven tote, embellished sandals — polished resort-glamour makeup with sun-bronzed contour and glossy lip, hair in editorial beachy volume with blown-out waves and resort-magazine-ready texture',
      },
      props: ['wide-brim straw hat', 'woven beach tote', 'oversized sunglasses', 'tropical foliage']
    },
    {
      name: 'The Lifestyle Morning Routine',
      background: [
        'sunlit bedroom with white linen bedding and rattan headboard, warm morning light streaming through sheer curtains',
        'bright modern kitchen with marble countertop, espresso machine, and fresh flowers in ceramic vase, domestic luxury',
        'bathroom vanity area with large round mirror, natural stone surfaces, morning skincare products styled around subject'
      ],
      lighting: [
        'natural morning window light at 30-degree angle through sheer curtain, warm 4800K, ratio 2:1, intimate domestic warmth',
        'overhead pendant lamp supplementing window light for kitchen scene, mixed warm ambient, lifestyle-authentic mixed sources',
        'soft bathroom vanity mirror light bouncing off subject face, supplemented by window ambient, beauty-lighting in domestic context'
      ],
      shadows: [
        'soft morning window shadow creating gentle directional light-play across face and garment, warm shadow tones from reflected warm surfaces',
        'minimal natural shadow from overhead kitchen pendant, domestic lighting authenticity with no harsh studio-feel shadows',
        'mirror-bounced fill reducing shadow depth, creating flattering open-shadow domestic lighting in bathroom scene'
      ],
      colors: [
        'warm domestic palette: white linen, natural wood, green plants, warm morning light casting subtle golden tint on everything',
        'kitchen palette: marble white, brushed brass fixtures, terracotta or sage accents, fresh food colors providing pop',
        'clean neutral bathroom palette: natural stone, white ceramics, glass, garment colors in crisp contrast to clean environment'
      ],
      bokeh: [
        'f/3.5 with domestic background elements softened to lifestyle-blur, bedroom or kitchen identifiable but not distracting',
        'f/4.5 keeping lifestyle context readable, morning routine narrative told through visible but slightly-soft environment',
        'sharp domestic focus at f/6.3 showing styled interior detail, brand lifestyle world fully visible and aspirational'
      ],
      expression: [
        'sleepy-morning gentle smile, eyes slightly soft, pre-coffee warmth, intimate authentic domestic-moment expression',
        'mid-sip coffee expression with eyes looking over cup rim, cozy and genuine, relatable morning-routine editorial moment',
        'mirror-reflected self-check expression, natural and unselfconscious, applying lip product or adjusting hair casually'
      ],
      pose: [
        'perched on bed edge with knees drawn up in robe or loungewear, showing garment drape in relaxed seated domestic pose',
        'standing at kitchen counter with hip leaned against island, cup in both hands, casual weight shift showing outfit silhouette',
        'standing before bathroom mirror, reaching for product on shelf, showing outfit from behind with face visible in mirror reflection'
      ],
      action: [
        'pouring coffee from carafe into ceramic mug, one hand on counter, sleeve detail visible in functional daily-life gesture',
        'pulling on cardigan or jacket over base outfit, mid-dressing moment showing layering system for daily routine',
        'reaching overhead to open cabinet, showing hem rise and waist detail, natural daily movement revealing garment function'
      ],
      retouching: [
        'zero glamour retouching: morning skin as-is, pillow creases on skin, natural under-eye tones — domestic authenticity demands reality',
        'garment: preserve natural wrinkles from overnight drape, loungewear should look lived-in and comfortable not catalogue-pressed',
        'environment: maintain authentic domestic styling, do not over-perfect the interior, slight imperfection signals real life'
      ],
      styling: {
        subtle: 'authentic morning-routine zero-styling — bare face just-woken skin with natural under-eye tones visible, hair loosely gathered in messy bun or naturally bed-tousled, bare feet in comfortable house slippers, no jewelry except perhaps a ring never removed',
        balanced: 'curated morning-ease accessories — simple stud earrings put on as part of morning routine, delicate everyday necklace, natural morning-fresh makeup with concealer and tinted lip balm only, hair in effortless morning style — loose low ponytail or half-up — suggesting the early moments of getting ready',
        intense: 'full aspirational morning-lifestyle styling — quality dainty jewelry layered as if always worn, elegant house slippers, fresh morning makeup that looks naturally luminous with dewy skin and softly defined brows and lashes, hair in beautiful just-done morning blow-out or styled soft waves — the idealized aspirational morning-routine editorial that feels real but elevated',
      },
      props: ['ceramic coffee mug', 'fresh croissant on plate', 'morning newspaper or book', 'house slippers']
    },
    {
      name: 'The After-Dark Collection',
      background: [
        'upscale rooftop lounge with city skyline twinkling behind, dark ambient with warm practical lighting from candles and lamps',
        'intimate jazz bar interior with velvet banquette seating, warm amber lighting, and dark wood paneling creating evening luxury',
        'gallery opening event with white walls and art, mixed crowd as soft background, evening social-occasion setting'
      ],
      lighting: [
        'warm practical lighting from styled table candles and overhead pendant, supplemented by hidden off-camera strobe with CTO gel',
        'ambient evening interior light with single directional source from stage/bar area creating editorial evening contrast, 3500K warm',
        'mixed warm-cool evening lighting: warm interior amber ambience plus cool blue window light from twilight cityscape outside'
      ],
      shadows: [
        'deep evening shadow density 60-70%, face lit from single warm source, rest dissolving into luxurious darkness',
        'atmospheric shadow with visible detail in dark areas, garment texture readable even in evening low-light environment',
        'candlelight flickering shadow quality: soft-edged, warm, moving slightly, creating intimate evening atmosphere in still image'
      ],
      colors: [
        'evening palette: deep navy, charcoal, warm amber, candlelight gold — nighttime collection colors in native environment',
        'warm-shifted color temperature at 3200K reflecting actual evening interior lighting, garment colors shown in wear-context lighting',
        'rich desaturated evening tones with metallic accents catching available light: sequin, silk sheen, jewelry sparkle as color highlights'
      ],
      bokeh: [
        'f/2 with city skyline lights becoming soft warm orbs, atmospheric evening depth creating luxurious background glow',
        'f/2.8 with interior lighting fixtures and candles as warm circular bokeh elements, establishing evening ambience',
        'f/3.5 with social-event background becoming soft warm blur, people shapes softened to atmospheric social context'
      ],
      expression: [
        'confident evening expression with slightly lowered lids and knowing half-smile, suggesting nightlife sophistication and social ease',
        'mid-conversation laugh with head tilted back, catching warm overhead light on throat and collarbone, genuine evening joy',
        'sultry composed gaze over cocktail glass rim, evening editorial intensity, face half-lit by single warm source'
      ],
      pose: [
        'seated on velvet banquette with legs crossed, one arm draped along seat back, showing evening outfit in social-seating pose',
        'standing at bar with one elbow resting, body three-quarter turned to camera, cocktail in near hand, evening-out editorial',
        'walking through event space with coat over shoulders cape-style, confident evening arrival stride, mid-room power entrance'
      ],
      action: [
        'reaching for cocktail on bar, showing bracelet and sleeve detail under warm bar lighting, evening social-gesture moment',
        'applying lipstick using compact mirror in dim light, evening-ritual moment, showing outfit in intimate personal context',
        'descending exterior staircase toward event entrance, evening cityscape behind, arrival moment with garment in full view'
      ],
      retouching: [
        'evening skin: warm candlelight glow via luminosity masking, preserve all natural texture visible in low-light, no over-smoothing in darkness',
        'garment: enhance metallic and silk sheen response to evening lighting, maintain fabric detail visible in shadow areas through careful shadow-lift',
        'mood preservation: do not over-brighten evening images, the darkness is the narrative, garment must read within the evening context'
      ],
      styling: {
        subtle: 'understated evening accessories — one quality piece of jewelry catching candlelight, minimal evening makeup with even skin and defined eyes adapted to warm low-light conditions, hair in simple elegant style pulled back or falling naturally for evening context',
        balanced: 'curated evening-out accessories — statement earrings catching ambient bar light, delicate bracelet, quality evening clutch, refined evening makeup with smoky eye and warm-toned lip suited to candlelit jazz-bar atmosphere, hair in polished evening style with soft volume or sleek updo',
        intense: 'full after-dark collection styling — layered statement jewelry with earrings and necklace catching every candle flicker and city-light reflection, embellished evening clutch, cocktail ring visible on glass-holding hand, dramatic evening makeup with bold smoky eye and deep lip color that reads beautifully in warm ambient light, salon-sculpted evening hair with deliberate glamour volume or architectural updo befitting a rooftop lounge or gallery opening',
      },
      props: ['cocktail glass', 'evening clutch bag', 'statement jewelry', 'velvet seating']
    },
    {
      name: 'The Active Lifestyle Collection',
      background: [
        'outdoor park trail with dappled morning sunlight through tree canopy, natural green environment for active-wear collection',
        'modern yoga studio with floor-to-ceiling windows and warm wood floor, clean interior for performance-wear presentation',
        'coastal boardwalk with ocean horizon and morning mist, active-lifestyle setting for athleisure and sport-luxe pieces'
      ],
      lighting: [
        'natural outdoor morning light through tree canopy, dappled warm patches creating dynamic natural lighting on moving subject',
        'studio natural light from wall of windows, soft even illumination showing garment stretch and fabric technology in movement',
        'coastal morning light with ocean-reflected fill, bright clean illumination flattering to performance fabrics and skin'
      ],
      shadows: [
        'natural dappled tree shadow creating organic light-pattern adding visual energy to active scene, movement-enhancing',
        'minimal studio shadow from window wall, clean and even, allowing garment technical details to read clearly during movement',
        'coastal flat lighting with gentle directional shadow from sun angle, minimal but grounding'
      ],
      colors: [
        'natural green-and-earth outdoor palette with active-wear color pops: neon accents against forest green backdrop',
        'clean studio neutral with warm wood floor tones, allowing performance-fabric colors and patterns to dominate',
        'coastal blue-gray-white palette with sand warm accents, fresh active-lifestyle color environment'
      ],
      bokeh: [
        'f/4 with park foliage as soft-but-green active-context, nature environment readable as outdoor lifestyle setting',
        'sharp studio at f/5.6, clean interior visible showing aspirational workout environment, garment in clear focus',
        'f/5.6 with coastal horizon and boardwalk visible, outdoor context sharp enough to establish active-lifestyle narrative'
      ],
      expression: [
        'genuine mid-workout glow with bright eyes and open smile, natural perspiration sheen on skin, authentic active energy',
        'focused athletic expression during stretch or balance pose, concentrated brow, controlled breathing visible, performance mindset',
        'post-workout satisfied expression with hair pulled back, slight flush on cheeks, relaxed accomplished smile'
      ],
      pose: [
        'mid-lunge on trail with arms in running position, fabric stretch visible at knee and shoulder, dynamic athletic form',
        'yoga warrior-two pose on studio floor, showing outfit from multiple angles simultaneously, stability and extension',
        'boardwalk jog with knees high, hair bouncing, sports bra and legging shown in maximum-movement context'
      ],
      action: [
        'drinking from water bottle post-run, catching breath, jacket unzipped showing layered active-wear system beneath',
        'stretching hamstring on park bench, one leg extended, showing legging fabric stretch and recovery in functional context',
        'mid-jump frozen at apex, arms raised, outfit shown in full extension, demonstrating garment performance during peak activity'
      ],
      retouching: [
        'zero smoothing: sweat sheen, flushed skin, visible muscle definition all preserved — active authenticity demands real bodies working',
        'garment: show compression fabric behavior on real body, do not reshape body under garment, fabric stretch patterns are informative',
        'environment: preserve natural outdoor imperfections, trail dirt on shoes is authentic, studio floor wear-marks are real'
      ],
      styling: {
        subtle: 'functional active accessories only — quality sports watch or fitness tracker, wireless earbuds in ears, zero makeup letting natural perspiration glow be the beauty moment, hair in practical high ponytail or athletic braid keeping face clear during movement',
        balanced: 'curated athleisure accessories — stylish sports watch, matching headband or scrunchie in collection color, wireless earbuds, fresh minimal makeup with waterproof brow gel and tinted SPF creating a healthy active glow, hair in polished athletic style — sleek high ponytail or braided-back — that looks intentional and active-lifestyle aspirational',
        intense: 'full active-lifestyle collection styling — designer sports watch, coordinated color-matched headband and hair ties, layered athletic bracelets, premium running shoes as deliberate style statement, polished active-beauty makeup with waterproof bronzer and defined brows that withstand workout, professionally styled athletic hair in complex braid or volumized ponytail with collection-colored accessories woven through',
      },
      props: ['yoga mat', 'water bottle', 'wireless earbuds', 'running shoes']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // STREETWEAR — Urban authentic, culture-driven, raw energy
  // ═══════════════════════════════════════════════════════════════════════════
  STREETWEAR: [
    {
      name: 'The Concrete Jungle Raw',
      background: [
        'raw concrete overpass underside with exposed rebar and drainage stains, urban brutalism as cultural backdrop',
        'parking structure top level with city skyline visible through concrete pillars, open-air urban platform',
        'subway station platform with tile walls and fluorescent tubes, authentic public-transit urban setting'
      ],
      lighting: [
        'harsh overhead fluorescent mixed with daylight spilling in from stairwell, green-cast practical lighting unfiltered and raw',
        'direct flash on-camera for deliberate paparazzi aesthetic, flat frontal light with hard falloff behind subject',
        'natural overcast daylight filtering under overpass structure, flat even ambient with concrete-reflected cool fill'
      ],
      shadows: [
        'harsh fluorescent overhead shadow directly below with no fill, dark eye-socket shadow adding urban edge and intensity',
        'direct flash eliminating shadows except hard cast shadow directly behind subject on wall, aggressive flat-lit street aesthetic',
        'overcast flat shadow with minimal direction, concrete surface providing subtle cool bounce under chin and jaw'
      ],
      colors: [
        'urban desaturated concrete palette with garment as sole color bomb: neon green, hot pink, or brand-primary on gray',
        'fluorescent green color-cast from practical lighting left uncorrected for authentic underground aesthetic',
        'raw ungraded urban color: yellow sodium lights, blue daylight, gray concrete — mixed temperature kept as-is for authenticity'
      ],
      bokeh: [
        'deep focus f/8 with concrete environment razor-sharp, urban texture of walls and pavement is part of the cultural statement',
        'f/5.6 flash-lit subject against dark tunnel receding to vanishing point, depth visible and gritty, no romantic blur',
        'sharp environmental f/7.1, every crack in concrete and tag on wall visible, street context uncompromised'
      ],
      expression: [
        'dead-eyed flat stare directly into camera, zero smile, jaw set, streetwear-default no-expression as intentional cultural choice',
        'slight sneer with one eyebrow raised, confrontational street confidence, head tilted slightly back looking down at camera',
        'mouth slightly open mid-word as if interrupted during conversation, candid raw caught-in-the-moment urban authenticity'
      ],
      pose: [
        'wide stance with both hands in oversized hoodie pocket, shoulders forward creating hulking silhouette, street power stance',
        'squatting flat-footed on heels, arms resting on knees, classic street-culture squat showing sneakers and outfit layering',
        'leaning full-back against concrete wall, one foot flat on wall behind, head tilted, hands adjusting cap or chain'
      ],
      action: [
        'mid-skateboard push-off, back foot on tail, front foot on bolts, hoodie billowing, caught in authentic culture motion',
        'jumping down from concrete ledge, landing imminent, sneakers visible, oversized jacket catching air like urban parachute',
        'walking away from camera looking back over shoulder, hand on backpack strap, showing outfit from behind in departure shot'
      ],
      retouching: [
        'zero retouching aesthetic: acne, scars, tattoos all fully visible, skin absolutely unretouched, street credibility demands raw truth',
        'garment: do not clean, press, or perfect — creases, fading, wear-marks are intentional streetwear patina showing authentic use',
        'environment: graffiti, stickers, grime are cultural context, never clean the urban environment, it is the story'
      ],
      styling: {
        subtle: 'existing streetwear accessories left as-is and enhanced — snapback cap adjusted, existing chain necklace visible, zero makeup raw skin with all tattoos scars and acne fully visible, hair natural under cap or in raw unstyled state authentic to street culture',
        balanced: 'chunky silver chain necklace, snapback or beanie in brand-relevant color, fresh clean sneakers visible as cultural statement, clean skin with no heavy makeup just groomed brows and clean-lined facial hair if present, hair in street-culture style — buzz cut sharp edges or natural texture visible under cap',
        intense: 'full streetwear flex — heavy Cuban-link chain, branded snapback at angle, oversized backpack with visible brand patches, multiple silver rings, fresh-out-the-box sneakers detailed and clean, graphic or colored nails as urban style statement, bold groomed brows and sharp lineup or edge-up on haircut, hair styled in current street-culture trend',
      },
      props: ['skateboard', 'oversized backpack', 'chain necklace', 'snapback cap']
    },
    {
      name: 'The Neon District Night',
      background: [
        'narrow alley in neon-saturated district with red and blue signs reflecting off wet pavement, cyberpunk-real urban night',
        'convenience store exterior at night with fluorescent interior glow spilling onto sidewalk, mixed neon signage above',
        'street food market stall at night with warm tungsten bulbs and colored plastic awning, authentic night-market atmosphere'
      ],
      lighting: [
        'mixed neon practical lighting: red from sign camera-left, blue from sign camera-right, creating split-color street lighting',
        'harsh convenience-store fluorescent spilling out as key light, supplemented by warm street food vendor bulbs for color contrast',
        'overhead string lights and neon signs providing multi-source ambient, supplemented by subtle off-camera LED panel at low power'
      ],
      shadows: [
        'multi-directional colored shadows from competing neon sources, red shadow meets blue shadow creating purple in overlap zones',
        'harsh downward shadow from overhead practical lights, pooling at feet, neon reflections on wet ground creating upward fill',
        'deep urban night shadow with only neon-lit surfaces visible, 80% of scene in rich darkness with color highlights'
      ],
      colors: [
        'neon-saturated urban night palette: hot pink, electric blue, acid green from signage, reflected and multiplied on wet surfaces',
        'warm-cool clash from competing neon temperatures: tungsten food-stall warmth against cold fluorescent convenience-store blue',
        'RGB color mixing from multiple neon sources creating unexpected fashion-editorial color combinations on garment and skin'
      ],
      bokeh: [
        'f/1.8 with neon signs becoming large saturated color-blobs behind subject, maximum night-bokeh atmosphere for streetwear mood',
        'f/2.4 with wet pavement reflecting neon as elongated color streaks, urban-night depth maximized for cultural atmosphere',
        'f/3.5 with neon characters partially readable, establishing specific urban-district identity while maintaining atmospheric blur'
      ],
      expression: [
        'illuminated face from below by phone screen glow, eyes downcast in blue light, contemporary night-life candid-tech expression',
        'squinting against neon glare with colored light strips reflecting in eyes, urban-night adapted vision, street-wise alertness',
        'vaping exhale creating illuminated cloud catching neon colors, face partially obscured, mysterious night-urban editorial'
      ],
      pose: [
        'leaning on parked motorbike or bicycle under neon sign, one foot on pedal, urban-transport culture pose showing outfit in night context',
        'standing in convenience-store doorway, half-inside half-outside, split between warm interior and cool exterior night light',
        'walking through neon alley with hands in pockets, mid-stride, outfit catching different neon colors at different body zones'
      ],
      action: [
        'checking phone while walking, face lit by screen blue glow contrasting with warm neon ambient, contemporary urban-night gesture',
        'buying from street vendor, handing over cash, sleeve and bracelet detail visible under vendor tungsten light, authentic interaction',
        'running across wet street, sneakers splashing through neon-colored puddle, reflections exploding outward, urban night energy'
      ],
      retouching: [
        'preserve all neon color effects on skin exactly as captured, the multi-color lighting IS the aesthetic, do not neutralize or correct',
        'garment: show how fabric interacts with neon light — reflective materials catching color, matte fabrics absorbing it differently',
        'night noise: preserve some high-ISO grain for authentic night-street photography feel, do not over-denoise'
      ],
      styling: {
        subtle: 'existing streetwear accessories catching neon light — phone in hand as modern cultural accessory, reflective elements on existing outfit catching neon colors, bare skin with neon-glow as the beauty element, hair natural with colored neon reflections serving as styling',
        balanced: 'chunky chain catching and reflecting neon reds and blues, beanie or bucket hat in dark tone, fresh sneakers with reflective details glowing in neon light, clean skin with no heavy makeup letting the multi-colored neon serve as the face-lighting beauty treatment, hair with intentional wet-look or gel styling reflecting the night-market neon',
        intense: 'full neon-district night flex — heavy reflective chain multiplying neon colors across chest, branded cap, designer belt buckle catching convenience-store fluorescent, rings and bracelets creating points of neon light reflection across both hands, graphic neon-inspired nail art, bold defined brow with clean skin letting the urban night lighting paint the face, hair in sharp-edged street style with possible color-treated sections that interact with the neon environment',
      },
      props: ['smartphone', 'vape pen', 'convenience-store bag', 'bike or motorbike']
    },
    {
      name: 'The Basketball Court Culture',
      background: [
        'outdoor basketball court with chain-link fence and painted lines, afternoon sun creating long shadows across asphalt',
        'indoor gym court with polished wood floor and bleachers, overhead fluorescent banks and scoreboard visible',
        'street court adjacent to housing projects with concrete surface, backboard and rim as primary compositional element'
      ],
      lighting: [
        'harsh afternoon sun creating strong directional light and deep shadows on court surface, high-contrast outdoor sports lighting',
        'overhead gym fluorescents providing flat even illumination, practical sports-facility lighting unmodified and authentic',
        'late-afternoon golden light raking across court surface, long shadows from chain-link fence creating graphic pattern on ground'
      ],
      shadows: [
        'chain-link fence shadow creating diamond pattern across subject and court surface, graphic shadow overlay as design element',
        'overhead gym-light shadow directly below subject, dark and defined, standard sports-facility shadow character',
        'long shadow stretching across painted court lines, subject shadow and court-line geometry intersecting'
      ],
      colors: [
        'court-culture palette: asphalt black, painted-line white and red, chain-link silver, garment colors popping against urban sports setting',
        'gym-interior palette: polished wood amber, white wall, gray bleachers, with streetwear outfit providing all chromatic energy',
        'warm afternoon urban palette: golden concrete, orange-rust chain-link, faded court-paint, nostalgic sport-culture color story'
      ],
      bokeh: [
        'sharp at f/7.1, court lines and chain-link fence in full detail, basketball culture environment fully rendered and authentic',
        'f/5.6 with bleachers softened but recognizable, court floor sharp, gym context clear without distracting background detail',
        'deep focus f/8, backboard rim and net sharp overhead, street court environment fully documented as cultural setting'
      ],
      expression: [
        'post-game exhausted satisfaction, sweat visible, slight tired smile, authentic athletic-culture expression after pickup game',
        'competitive glare during face-off moment, jaw set, eyes locked forward, pre-game intensity in streetwear context',
        'cool-down relaxed expression sitting on court, water bottle in hand, casual and genuine sports-culture resting moment'
      ],
      pose: [
        'sitting on basketball, legs extended on court surface, leaning back on hands, showing outfit full-length in court-culture context',
        'one foot up on bench, lacing sneakers, body bent forward showing layered outfit construction from elevated angle',
        'standing at three-point line with ball on hip, free hand adjusting headband, classic court-culture portrait stance'
      ],
      action: [
        'mid-dribble between legs, ball frozen low, outfit shown in athletic-motion context demonstrating garment flexibility',
        'shooting three-pointer with full arm extension, jersey or hoodie rising to show layered waistband detail in athletic motion',
        'hanging on rim after dunk with legs swinging, extreme action showing outfit in maximum-athletic-extension moment'
      ],
      retouching: [
        'sweat fully preserved: sheen on forehead, damp collar, darkened fabric at chest — athletic authenticity non-negotiable',
        'garment: show real wear from court activity, knee-dust on pants, creased from movement, authentic sport-culture use evidence',
        'court environment: do not clean, cracks in concrete, faded paint, worn net are cultural patina, preserved as-is'
      ],
      styling: {
        subtle: 'court-culture essentials only — sports headband and existing sneakers as cultural-identity accessories, towel draped over shoulder, bare sweaty skin with no makeup as authentic post-game look, hair in natural athletic state — compressed under headband or naturally sweated',
        balanced: 'fresh basketball sneakers as deliberate cultural hero accessory, sports headband or wristbands in coordinated colors, chunky simple chain tucked into jersey visible at neckline, clean skin with sweat-sheen as natural athletic beauty, hair groomed in clean court-culture style with fresh edge-up or natural texture',
        intense: 'full basketball-culture streetwear flex — pristine statement sneakers as primary styling hero, branded sports headband, visible designer socks above shoe line, heavy chain layered over jersey, sports watch or fitness band, bold groomed brow with sharp lineup, fresh braids or patterned fade haircut showing court-culture identity and personal style investment',
      },
      props: ['basketball', 'sports headband', 'gym bag', 'towel draped over shoulder']
    },
    {
      name: 'The Graffiti Gallery Wall',
      background: [
        'massive full-wall mural by known street artist, vibrant colors and complex imagery creating living art backdrop',
        'layered graffiti tags and throw-ups on warehouse wall, multi-artist accumulation creating textured color-chaos surface',
        'fresh wheat-paste poster installation on brick wall, street-art gallery in public space, cultural-scene backdrop'
      ],
      lighting: [
        'natural diffused daylight illuminating wall art evenly, subject lit by same ambient ensuring subject-and-art feel cohesive',
        'late-afternoon warm directional light raking across textured wall surface, revealing spray-paint buildup and drip texture',
        'overcast flat light preserving graffiti color accuracy, no hotspots on reflective paint surfaces, even documentation lighting'
      ],
      shadows: [
        'subject shadow falling on graffiti wall, integrating person with art, shadow becoming part of the wall composition',
        'minimal shadow from overcast conditions, focus on color relationship between garment and wall art without shadow interference',
        'low-angle afternoon shadow creating subject silhouette on lower portion of wall mural, graphic shadow-on-art overlay'
      ],
      colors: [
        'graffiti-saturated palette: spray-paint primaries, fluorescent accents, metallic silver and gold — garment selected to complement or contrast',
        'multi-artist color chaos on wall providing vibrant context, streetwear outfit colors intentionally matching or clashing with art palette',
        'street-art color theory: bold complementary pairs in wall art echoed or inverted in outfit styling for visual dialogue'
      ],
      bokeh: [
        'f/8 with wall art fully sharp and readable, graffiti is co-star not backdrop, both art and outfit presented at full detail',
        'f/5.6 allowing wall art to soften slightly while remaining identifiable, subject takes slight precedence over art context',
        'sharp environmental f/7.1 preserving spray-paint texture, drip lines, and tag detail as cultural context for streetwear'
      ],
      expression: [
        'proud territorial expression in front of art as if owner of the wall, slight upward chin, claiming the cultural space',
        'looking at wall art (not camera) with genuine appreciation expression, connecting the person to the cultural artifact',
        'flat cool expression facing camera with wall art framing head like halo, face becomes part of the art composition'
      ],
      pose: [
        'standing with back against wall, one foot up, spray can in hand as if artist, body centered on key section of mural',
        'crouching in front of wall at tag level, arms resting on knees, head at same height as throw-up lettering',
        'walking past wall with head turned to observe art, body in motion but attention on the wall, cultural interaction captured'
      ],
      action: [
        'spraying tag on wall (staged), arm extended with can, creating fresh addition to the cultural surface, outfit shown in creative act',
        'taking phone photo of wall art, outfit visible from behind as photographer documents the cultural moment',
        'peeling wheat-paste poster off old wall surface, revealing layers of street-art history beneath, hands-on culture interaction'
      ],
      retouching: [
        'wall art preserved exactly as-is: every drip, smudge, and overlap is intentional cultural content, never clean up street art',
        'garment: show paint splatter on clothes if present, street-culture wear evidence is badge of authenticity not imperfection',
        'zero environment cleanup: crumbling brick, exposed mortar, sticker residue are cultural-wall texture, fully preserved'
      ],
      styling: {
        subtle: 'street-art culture minimalism — paint-stained hands as authentic cultural accessory, existing outfit accessories left raw, zero makeup with natural skin showing street-culture authenticity, hair in natural state or covered by simple beanie',
        balanced: 'chain necklace and snapback creating street-artist silhouette against the vibrant wall, fingers showing paint residue, fresh sneakers contrasting with gritty wall environment, clean bare skin with groomed brows as sole beauty gesture, hair in street-culture style — short crop with designs or natural locs',
        intense: 'full graffiti-culture streetwear flex — heavy chain and pendant, branded cap tilted, multiple rings on paint-stained fingers, designer belt visible, fresh statement sneakers against the colorful wall, graphic nail art or paint-under-nails as cultural detail, bold brow with sharp edges, hair in culturally significant style with possible color-treated sections that dialogue with the wall art palette',
      },
      props: ['spray paint can', 'marker pen', 'sticker pack', 'camera or phone']
    },
    {
      name: 'The Sneaker Drop Queue',
      background: [
        'sneaker store exterior with line of people queued along wall, glass storefront showing display boxes inside',
        'pop-up release event tent with branded barriers and security, hype-culture infrastructure as cultural backdrop',
        'early-morning parking lot outside retailer, dawn light, folding chairs and sleeping bags from overnight camp-out'
      ],
      lighting: [
        'pre-dawn blue ambient with warm storefront interior glow spilling out, mixed-temperature hype-event morning lighting',
        'overhead event tent fluorescent mixed with branded neon signage, artificial hype-culture lighting unmodified',
        'morning golden hour hitting after overnight wait, warm first-light contrasting with cold parking-lot fluorescent overhead'
      ],
      shadows: [
        'early-morning long shadows from queue barriers and crowd, subject shadow merging with cultural crowd-shadow context',
        'overhead tent shadow creating covered shade, ground outside tent bright, subject in shaded cultural-event environment',
        'minimal pre-dawn shadow, flat ambient creating even low-light rendering of crowd culture scene'
      ],
      colors: [
        'hype-culture neon: branded event colors (often single bold hue), sneaker-box primary colors, crowd-outfit color variety as background',
        'dawn desaturated blues warming to golden at horizon, parking-lot fluorescent green mixing with sunrise warmth',
        'retail-interior warm lighting spilling cool-white onto sidewalk, color temperature clash creating authentic retail-event atmosphere'
      ],
      bokeh: [
        'f/2.8 with queue crowd behind becoming soft human shapes, establishing hype-culture social context without identifiable faces',
        'f/4 with sneaker store interior slightly soft through glass, display boxes visible but secondary to subject on sidewalk',
        'sharp at f/5.6, crowd and cultural event context fully rendered, documenting hype-culture moment not isolating from it'
      ],
      expression: [
        'exhausted-but-excited grin from overnight wait, dark circles real, coffee cup in hand, genuine hype-culture endurance pride',
        'phone-in-face focused scroll expression, checking stock numbers and queue position, contemporary consumer-culture concentration',
        'triumphant holding-up-the-box expression, post-cop elation with fresh sneaker box displayed, victory-moment editorial'
      ],
      pose: [
        'sitting on folding chair in queue with legs stretched into sidewalk, showing full outfit from queue-culture perspective',
        'standing at storefront window cupping hands to glass peering inside, body pressed against store creating anticipation-pose',
        'crouching to unbox fresh sneakers on sidewalk, lacing up on the spot, outfit visible from elevated camera angle above'
      ],
      action: [
        'trading sneakers with another collector, mid-exchange, both outfits visible in cultural transaction moment',
        'sprinting toward store entrance as doors open, caught in first-step acceleration, outfit in full motion, crowd behind',
        'unboxing sneakers on hood of car in parking lot, tissue paper floating, first-look-at-grail cultural ritual captured'
      ],
      retouching: [
        'zero cleanup: tired eyes, coffee stains, wrinkled from overnight queue — the discomfort IS the cultural commitment visible',
        'sneakers: absolute razor-sharpness on footwear (the real hero), every midsole detail and colorway captured at maximum clarity',
        'environment: preserve the chaos of hype-culture events, crowd, barriers, signage all part of authentic documentation'
      ],
      styling: {
        subtle: 'hype-culture overnight-queue authenticity — phone in hand as primary cultural tool, existing sneakers and streetwear unchanged from the all-night wait, zero makeup with tired authentic face showing dark circles and coffee-stained lips, hair hidden under hood or beanie from the overnight camp',
        balanced: 'fresh snapback or beanie styled for the queue, chain visible above hoodie, sneakers deliberately clean and ready-to-swap, phone as omnipresent cultural accessory, clean skin with no makeup but groomed presentation showing deliberate hype-culture care, hair with fresh edge-up or styled under cap showing you came prepared',
        intense: 'full sneaker-drop hype-beast flex — designer belt buckle visible, heavy chain with branded pendant, multiple rings, premium cap, designer backpack for carrying multiple pairs, statement sneakers worn to the drop already making a cultural declaration, bold groomed brow and sharp lineup or fresh braids showing investment in personal presentation despite the overnight queue grind',
      },
      props: ['sneaker box', 'folding chair', 'coffee cup', 'phone with stockx app']
    },
    {
      name: 'The Vintage Thrift Flip',
      background: [
        'thrift store interior with packed clothing racks and vintage signage, warm overhead fluorescent, chaotic curated maximalism',
        'vintage market stall with curated racks of pre-loved denim and military surplus, outdoor flea-market cultural setting',
        'DIY alteration workshop with sewing machine, fabric scraps, thread spools, and cut-up garments, creative maker-space setting'
      ],
      lighting: [
        'warm overhead thrift-store fluorescent with supplemental daylight from front windows, practical retail lighting unmodified',
        'outdoor flea-market diffused daylight, overcast preferred for accurate vintage-garment color assessment, even natural light',
        'workshop desk lamp providing warm focused task light on sewing area, general ambient from overhead providing fill'
      ],
      shadows: [
        'cluttered shadow from packed racks and hanging garments creating complex shadow-on-shadow layers, chaotic but authentic',
        'minimal outdoor shadow from overcast conditions, focus on garment color and texture without shadow interference',
        'desk lamp shadow creating focused work-area pool of light, surrounding workshop in warm ambient shadow'
      ],
      colors: [
        'thrift-store sensory overload: every color present on packed racks, subject outfit curated from the chaos as coherent selection',
        'vintage-market earth tones: faded denim blues, military olive, washed-out concert-tee graphics, aged color palette',
        'DIY workshop raw-material colors: unfinished fabrics, thread rainbow on spool rack, chalk marks on pattern paper'
      ],
      bokeh: [
        'f/3.5 with packed racks creating colorful textile-blur backdrop, identifiable as thrift-store context from texture and density',
        'sharp at f/5.6, vintage-market environment fully rendered, cultural setting documented at full detail with all context visible',
        'f/4 with workshop tools and fabric softened around focused subject, maker-space context visible but secondary to styled outfit'
      ],
      expression: [
        'discovery excitement pulling vintage piece off rack, eyes wide, genuine thrift-find elation, authentic treasure-hunting joy',
        'critical assessment squint while inspecting vintage garment quality, fingers testing fabric weight, expert-eye cultural knowledge',
        'satisfied creator expression wearing finished custom piece, pride in self-made look, DIY-culture accomplishment'
      ],
      pose: [
        'holding up vintage find against body in mirror for size-check, classic thrift-store try-on gesture showing both garments',
        'sitting cross-legged on market-stall ground surrounded by finds, curated pile showing the edited selection from the hunt',
        'standing at sewing machine with foot on pedal, hands guiding fabric, outfit showing combination of vintage and custom pieces'
      ],
      action: [
        'digging through packed rack with both hands separating hangers, mid-search intensity, layered outfit visible during physical hunt',
        'cutting vintage garment with fabric shears for customization, decisive creative destruction of original to create new',
        'modeling finished thrift-flip in mirror, turning to assess fit, before-and-after garment visible on worktable behind'
      ],
      retouching: [
        'vintage authenticity: fading, pilling, worn-through spots on thrifted garments are cultural value signals, preserve all patina',
        'skin: completely natural, zero retouching, thrift-culture values authenticity and anti-perfection as core aesthetic',
        'environment: the chaos and density of thrift stores is the cultural point, never tidy or organize the background'
      ],
      styling: {
        subtle: 'thrift-culture DIY minimalism — existing vintage finds worn as-is with authentic patina, no added accessories, zero makeup embracing anti-perfection aesthetic, hair natural and unstyled reflecting thrift-culture rejection of over-production',
        balanced: 'curated vintage accessories found in the hunt — retro sunglasses, thrifted watch, vintage belt with character — clean minimal skin with no heavy makeup, hair in effortless thrift-culture style showing personal curation over brand allegiance',
        intense: 'full vintage-thrift-flip styling — layered thrifted and customized accessories including hand-altered vintage jewelry, DIY-modified belt, custom-painted sneakers, mixed-era pieces creating a one-of-a-kind curated look, graphic DIY nails or hand-drawn nail art, bold self-expressive brow, hair in creative self-styled look — bleached streaks, DIY color, or deliberately anti-mainstream styling reflecting maker-culture individuality',
      },
      props: ['vintage clothing rack', 'sewing machine', 'fabric shears', 'thrift-store paper bag']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // LUXURY — Prestige, heritage, quiet opulence
  // ═══════════════════════════════════════════════════════════════════════════
  LUXURY: [
    {
      name: 'The Grand Heritage Salon',
      background: [
        'Louis XV gilded salon with hand-painted ceiling fresco, silk-upholstered fauteuils, and crystal chandelier overhead',
        'Haussmann-era Parisian apartment with herringbone parquet, marble fireplace mantel, and floor-to-ceiling French windows',
        'palatial library with leather-bound volumes floor to ceiling, rolling brass ladder, and Persian carpet on hardwood floor'
      ],
      lighting: [
        'crystal chandelier overhead providing warm ambient, supplemented by hidden off-camera softbox through doorway, ratio 2:1 gentle modeling',
        'French-window natural light diffused through silk curtains at 4800K, chandelier fill at 3200K, creating warm dual-source old-money glow',
        'fireplace practical light from below supplementing window key from side, creating warm low intimate heritage lighting'
      ],
      shadows: [
        'warm golden shadow from chandelier overhead, gentle and enveloping, shadow tones picking up warm amber from gilded surfaces',
        'window-light shadow falling across herringbone floor, creating graphic light-dark pattern anchoring subject in architectural space',
        'soft luxurious shadow depth 30-40%, never harsh, always suggesting wealth of ambient light sources in opulent interior'
      ],
      colors: [
        'heritage palette: gold leaf, burgundy silk, deep forest green, cream marble — centuries-old luxury color vocabulary surrounding garment',
        'muted old-money tones: faded tapestry rose, antique brass, ivory, tobacco-brown leather — richness through restraint not saturation',
        'garment in jewel-tone contrast against neutral heritage interior: emerald on cream, sapphire on gold, ruby on forest'
      ],
      bokeh: [
        'f/4 with salon interior elements softened to golden warm blur, chandelier crystal becoming sparkle-bokeh above subject',
        'f/5.6 keeping architectural detail readable — molding, parquet, fireplace — heritage setting is integral to luxury positioning',
        'sharp at f/7.1, every heritage interior detail rendered: gilt frame, marble vein, book spine — the environment IS the luxury statement'
      ],
      expression: [
        'composed regal bearing with slight closed-lip smile, eyes direct but unhurried, projecting inherited ease and quiet confidence',
        'three-quarter face with gaze directed slightly above camera, chin elevated, aristocratic bearing, suggesting accustomed-to-grandeur',
        'subtle knowing expression with barely perceptible smile, old-money discretion, nothing to prove, everything already possessed'
      ],
      pose: [
        'seated in gilded fauteuil with impeccable posture, one hand on arm rest, legs crossed at ankle, garment draping over chair form',
        'standing before fireplace mantel with one hand resting on marble surface, three-quarter turn, garment catching chandelier light',
        'ascending staircase with hand on bannister, looking back over shoulder, garment train or hem visible on stairs behind'
      ],
      action: [
        'lifting crystal champagne flute from silver tray, pinky naturally curved, watching bubbles rise, effortless hosting gesture',
        'turning page of oversized art book on library table, reading glasses in other hand, intellectual-luxury editorial moment',
        'adjusting cashmere throw on fauteuil arm, domestic luxury gesture revealing cuff and bracelet detail'
      ],
      retouching: [
        'luxury-grade skin: luminosity masking for subtle glow, preserve pores and fine lines fully, the skin of someone well-cared-for not airbrushed',
        'garment: enhance cashmere nap, silk sheen, wool drape through careful micro-contrast, texture must communicate quality through screen',
        'environment: maintain heritage patina — aged gilt, softened velvet, burnished brass — old luxury is not new and shiny'
      ],
      styling: {
        subtle: 'quiet luxury — one quality gold or platinum accent piece visible, perhaps a family signet ring or heirloom stud earring, refined skin-first makeup with even-tone base and groomed natural brows suggesting well-maintained beauty, hair in classic elegant style — low chignon or smooth waves — nothing ostentatious, understated old-money restraint',
        balanced: 'luxury timepiece catching chandelier light, refined designer earrings in gold with small gemstone, silk foulard knotted at neck, elegant polished makeup with refined skin and defined eyes suited to the grand salon setting, hair in salon-refined style — swept back or in elegant low twist revealing earrings and neckline',
        intense: 'full heritage-luxury presentation — premium designer watch, gold or diamond drop earrings catching crystal chandelier sparkle, statement cocktail ring, silk scarf styled with precision, fine chain bracelet — refined editorial makeup with refined luminous makeup on natural skin, contour-highlighted cheekbones, and defined eye with subtle champagne shimmer, salon-sculpted hair in heritage-appropriate grand style with volume and architectural placement befitting the Louis XV gilded setting',
      },
      props: ['crystal champagne flute', 'silk foulard', 'leather-bound book', 'cashmere throw']
    },
    {
      name: 'The Private Yacht Deck',
      background: [
        'teak yacht foredeck with polished chrome fittings and coiled nautical rope, deep blue Mediterranean sea to horizon',
        'aft deck lounge with cream cushioned banquette and folded navy towels, harbor town visible in golden-hour distance',
        'yacht upper deck with helm and navigation instruments in chrome and leather, wake trail visible on sea behind'
      ],
      lighting: [
        'clean maritime golden-hour light from low sun angle over water, supplemented by sea-reflected fill creating luminous wrap-around glow',
        'overhead sun through deck awning creating filtered warm shade, bright water reflections providing dancing fill-light from below',
        'late-afternoon directional warmth with sea-surface bounce creating signature maritime under-chin fill, unique to water-based shooting'
      ],
      shadows: [
        'rigging shadow creating linear pattern across deck and subject, nautical graphic-shadow element adding maritime authenticity',
        'awning shadow providing overhead shade with bright water-bounce fill preventing deep shadow, luminous open-shadow maritime quality',
        'minimal shadow from water-reflected ambient, faces lit from below by sea-surface bounce in addition to overhead sky light'
      ],
      colors: [
        'maritime luxury palette: teak warm-brown, chrome silver, navy blue water, cream canvas — nautical-luxury color environment',
        'sea-sky gradient from deep navy at horizon to pale azure overhead, warm teak foreground, cool-warm split framing garment',
        'golden-hour warmth on subject and deck, cool blue water behind, natural complementary color palette from maritime golden hour'
      ],
      bokeh: [
        'f/4 with Mediterranean coastline as soft warm-toned background, luxury-destination context identifiable but non-specific',
        'f/5.6 with yacht chrome fittings and teak detail partially sharp, vessel luxury visible and contributing to story',
        'sharp at f/8, sea texture, yacht deck detail, and distant harbor all rendered, environment documenting the luxury lifestyle fully'
      ],
      expression: [
        'wind-blown hair with eyes squinting into sun and sea breeze, genuine pleasure expression, maritime luxury at its most authentic',
        'sunglasses-adjusted expression with slight upward lip curl, casual maritime confidence, at-ease on the water',
        'contemplative gaze toward horizon with wind in hair, peaceful solitary luxury moment, quiet wealth on open water'
      ],
      pose: [
        'leaning on chrome railing with wind catching linen shirt or dress, body relaxed against yacht infrastructure, sea behind',
        'seated on deck cushion with one knee drawn up, arm draped over knee, showing resort-luxury garment in yacht-leisure context',
        'standing at bow with arms at sides, garment wind-shaped, looking forward into blue expanse, figurehead-pose maritime editorial'
      ],
      action: [
        'casting off mooring line, nautical gesture showing arm and outfit in functional maritime context, luxury meets competence',
        'adjusting sailcloth or winch, hands-on yachting gesture revealing garment flexibility and wearer maritime lifestyle',
        'stepping from tender onto yacht deck, arrival moment, showing footwear and outfit from stepping-aboard angle'
      ],
      retouching: [
        'maritime skin: preserve wind-burn, salt-spray on skin, sun-squint lines — the sea marks you, and that is the luxury-authentic aesthetic',
        'garment: show wind-driven fabric behavior, linen creases from sea breeze, salt-air texture on materials, maritime wear-evidence',
        'yacht: maintain real vessel wear — teak silver-graying, chrome patina, rope fray — a used yacht signals real wealth not showroom'
      ],
      styling: {
        subtle: 'maritime quiet luxury — premium chrome-framed sunglasses as sole visible accessory, quality fabric of the garment itself communicating wealth, sun-kissed natural skin with invisible SPF protection, hair naturally wind-blown by sea breeze in effortless maritime style',
        balanced: 'luxury nautical accessories — premium dive watch with metal bracelet catching maritime light, chrome-framed sunglasses, silk scarf knotted at neck as wind-defense, refined sun-protective makeup with luminous bronzed skin and waterproof definition, hair in elegant low maritime style — wind-resistant chignon or low ponytail secured with quality clip',
        intense: 'full private-yacht luxury presentation — premium sport watch, designer sunglasses, gold nautical-inspired jewelry (anchor pendant, marine-link bracelet), silk scarf artfully styled, visible quality leather deck shoes — polished maritime-luxury makeup with golden bronzed skin, defined eyes behind sunglasses, glossy lip catching sea-reflected light, hair in sleek wind-proof salon style or sculptural updo that commands the yacht deck with effortless wealth',
      },
      props: ['nautical rope', 'chrome-framed sunglasses', 'canvas tote', 'silk scarf as wind-defense']
    },
    {
      name: 'The Couture Atelier',
      background: [
        'haute-couture workshop with dress form displaying half-finished garment, fabric bolts on shelves, natural north-light window',
        'master tailor atelier with pressing table, pattern drafts pinned to wall, vintage sewing machines in row, artisan workspace',
        'fitting room with triple mirror, elevated platform, and tool-laden workbench with shears and thread, intimate craft space'
      ],
      lighting: [
        'north-facing skylight providing cool consistent artisan light at 6200K, supplemented by warm task-lamp on workbench, dual-temperature craft lighting',
        'large window wall with sheer diffusion, even flat light ideal for color-matching and fabric assessment, atelier-standard working light',
        'fitting-room panel lighting from three directions (mirrors reflecting), creating shadowless assessment illumination for garment evaluation'
      ],
      shadows: [
        'skylight overhead shadow providing gentle modeling, work surfaces catching natural shadow that reveals fabric drape on dress form',
        'flat window-wall shadow minimized for accurate color work, atelier intentionally designed for shadow-free fabric evaluation',
        'three-mirror fitting room creating wrap-around light with minimal directional shadow, assessment-optimized illumination'
      ],
      colors: [
        'atelier neutral palette: cream walls, natural wood workbenches, white dress forms — allowing fabric under assessment to be sole color reference',
        'raw material colors: undyed muslin, chalk marks on navy fabric, pin-studded toile in progress, artisan process palette',
        'finished garment jewel-tones contrasting with neutral workroom, the creation standing out against its place of origin'
      ],
      bokeh: [
        'f/4 with workshop tools and fabric bolts as softened artisan-context, identifying atelier setting without detail-overload',
        'f/5.6 with dress forms and pattern drafts readable in background, artisan workspace context supporting couture narrative',
        'sharp at f/7.1, every atelier detail visible: shears on bench, chalk on fabric, pins in cushion — the craft process fully documented'
      ],
      expression: [
        'critical self-assessment expression in fitting mirror, turning to check shoulder seam, the discerning eye of someone who knows quality',
        'satisfied quiet smile upon seeing finished garment on own body for first time, private moment of couture fulfillment',
        'focused concentration during fitting, standing still while atelier hand adjusts hem pin, patience-of-luxury expression'
      ],
      pose: [
        'standing on fitting platform in three-quarter turn, arms at sides, allowing garment to hang and drape naturally for assessment',
        'hand running along seam of garment while looking in mirror, tactile quality-check gesture showing appreciation for craftsmanship',
        'seated at artisan workbench with fabric draped over lap, examining weave close-up, client-becoming-connoisseur editorial moment'
      ],
      action: [
        'atelier tailor pinning hem while subject stands on platform, capturing the bespoke fitting process and garment-in-progress',
        'unfurling bolt of fabric from shelf, material cascading downward, showing textile weight and drape before it becomes garment',
        'hand-stitching button on cuff while wearing garment, extreme close-up on hands and thread, craftsmanship action in luxury context'
      ],
      retouching: [
        'hands-of-artisan: preserve calluses, pin-prick marks, chalk-dust on fingers — craftsperson hands tell the luxury-making story',
        'garment-in-progress: show basting stitches, chalk marks, pin placements — the couture process is more prestigious than the finished product',
        'atelier environment: maintain authentic workshop wear — cut-mark scratches on table, thread-embedded pincushion, used tools'
      ],
      styling: {
        subtle: 'couture-fitting minimalism — no jewelry that could interfere with pinning and fitting process, clean refined skin with atelier-standard north-light-friendly natural makeup, hair pinned back and out of the way for accurate neckline and shoulder assessment on the fitting platform',
        balanced: 'simple quality stud earrings that define ear position for neckline assessment, one fine bracelet on wrist, refined understated makeup with perfect even skin under neutral atelier north-light, hair in sleek controlled style — low bun or smooth ponytail — allowing the couture garment to be the undisputed center of attention during the fitting',
        intense: 'full couture-client presentation — heirloom quality earrings selected to pair with the garment being fitted, fine gold chain at wrist, one statement ring, refined luxury-client makeup with refined luminous makeup on natural skin and subtle definition under atelier skylight, hair in elegant salon-styled updo revealing the full architecture of the couture garment from neckline to shoulder to back — the client dressed to match the prestige of the atelier craftsmanship surrounding her',
      },
      props: ['dressmaker shears', 'pin cushion', 'tailor chalk', 'fabric bolt', 'fitting-room triple mirror']
    },
    {
      name: 'The Black-Tie Gala Entrance',
      background: [
        'grand hotel entrance with uniformed doorman, brass revolving door, and red carpet runner leading to illuminated interior',
        'opera house exterior with neoclassical columns and carved pediment, evening crowd in formal attire as soft background',
        'museum gala entrance with step-and-repeat banner wall, photographer flash array, press-line cultural-event arrival'
      ],
      lighting: [
        'evening venue entrance lighting: warm interior glow spilling through doors, supplemented by event photographer strobe creating sharp key',
        'overhead entrance canopy with warm down-lights and string-light garland, creating arrival-moment warm illumination at 3500K',
        'paparazzi-style multi-flash creating bright flat frontal light with hard shadow on step-and-repeat behind, gala-arrival-specific lighting'
      ],
      shadows: [
        'hard flash shadow on event backdrop behind subject, classic red-carpet shadow silhouette familiar from gala photography',
        'warm overhead entrance shadow softened by multiple venue light sources, gentle and flattering arrival-moment shadow quality',
        'evening ambient shadow with bright venue interior backlighting, subject rim-lit from venue interior creating halo-edge on evening wear'
      ],
      colors: [
        'black-tie palette: midnight navy, charcoal, jet black, cream shirt, metallic accessories catching flash — monochromatic luxury',
        'evening jewel-tones against warm venue lighting: emerald, ruby, sapphire gown catching amber venue light and cool flash simultaneously',
        'red carpet primary: actual red runner providing warm ground reflection, black formal wear above, warm venue glow behind'
      ],
      bokeh: [
        'f/2.8 with gala crowd behind becoming soft warm-toned shapes, event atmosphere without identifiable background faces',
        'f/4 with venue architecture partially sharp establishing prestigious location, entrance columns and details readable',
        'sharp at f/5.6, full event context: venue facade, crowd, carpet, signage — documenting the cultural moment completely'
      ],
      expression: [
        'red-carpet arrival expression: confident composed smile for cameras, practiced but genuine, accustomed to formal-event photography',
        'caught-arrival candid with genuine surprise-smile, flash illuminating face, natural reaction to photographer attention',
        'poised mid-wave to crowd, hand raised at shoulder level, gracious public-appearance expression, effortless under pressure'
      ],
      pose: [
        'classic red-carpet three-quarter stance with one foot advanced, hand on hip, optimized for press-line photography and garment display',
        'ascending steps in gown with train arranged behind, one hand lifting hem, arrival-in-motion showing garment architecture and movement',
        'standing in venue doorway backlit by interior, pausing for photograph, silhouette showing garment shape against warm interior glow'
      ],
      action: [
        'stepping from car onto carpet, chauffeur door visible, first-emergence moment showing outfit from exit-vehicle angle',
        'adjusting evening gloves while ascending stairs, accessory-moment revealing styling detail and refined gesture',
        'accepting coat-check ticket while removing evening wrap, reveal-moment showing dress beneath outerwear for first time'
      ],
      retouching: [
        'event-photography standard: fast editorial retouching preserving reality, remove extreme flash reflections only, natural appearance',
        'evening garment: enhance how fabric catches event lighting, silk and beading sparkle maintained, tuxedo lapel sheen visible',
        'maintain authentic event atmosphere: flash hotspot on forehead acceptable, it signals real event photography not studio recreation'
      ],
      styling: {
        subtle: 'understated gala elegance — one quality piece of fine jewelry, minimal evening clutch, refined formal makeup with clear even-toned skin and soft smoky eye adapted for flash photography, hair in classic sleek updo or controlled smooth waves appropriate for black-tie dress code',
        balanced: 'luxury gala accessories — statement necklace or impressive earrings catching flash and venue light, silk evening gloves, quality evening clutch, refined gala makeup with natural radiant skin and defined eyes that photograph beautifully under event-flash and warm venue light, hair in elegant salon-styled evening style — sculptural updo or Hollywood waves — commanding the red carpet',
        intense: 'full black-tie luxury presentation — diamond or fine-gem statement earrings and necklace set catching every flash bulb, silk evening gloves to elbow, jeweled evening clutch, visible designer evening shoes, refined red-carpet makeup with contour makeup, dramatic defined eye, and perfectly lined bold lip in evening-appropriate deep tone, salon-sculpted statement hair with architectural volume and precision placement befitting a grand hotel gala or opera premiere entrance',
      },
      props: ['evening clutch', 'silk evening gloves', 'statement necklace', 'invitation card']
    },
    {
      name: 'The Art Collection Private View',
      background: [
        'private gallery with single large-format contemporary painting as backdrop, white walls and polished concrete floor',
        'sculpture garden with monumental bronze or marble work visible behind subject, manicured hedge creating privacy',
        'collector home salon with carefully hung old-master paintings, velvet-upholstered viewing bench, intimate art-world interior'
      ],
      lighting: [
        'museum picture-lighting from ceiling-mounted spots illuminating both artwork and subject, 4000K neutral accurate gallery standard',
        'natural outdoor light in sculpture garden, supplemented by off-camera reflector maintaining consistent face light across shooting positions',
        'warm salon ambient from picture-lights on paintings above, creating soft directional overhead key with painted-canvas bounce-fill'
      ],
      shadows: [
        'gallery spot-light creating controlled overhead shadow, subject lit similarly to artwork being presented, both given equal importance',
        'outdoor sculpture-garden shadow from late-afternoon sun, long shadow interacting with sculpture shadow, compositional shadow-play',
        'warm salon shadow from directional picture-lights, intimate shadow quality similar to old-master painting chiaroscuro'
      ],
      colors: [
        'gallery white-cube palette with artwork color as accent, garment chosen to dialogue with specific painting color relationships',
        'sculpture garden green-and-stone palette: bronze patina, marble white, hedge green — garment as chromatic human element in sculptural garden',
        'old-master warm palette reflected from paintings: umber, sienna, gold-leaf, damask — garment in dialogue with centuries of color history'
      ],
      bokeh: [
        'f/4 with artwork behind slightly softened but color and composition recognizable, art-world context identifiable and intentional',
        'sharp at f/5.6, sculpture fully rendered, showing scale relationship between human wearing luxury garment and monumental art',
        'f/6.3 with salon paintings readable, creating cultural context of art-collecting lifestyle, environment is narrative'
      ],
      expression: [
        'contemplative gallery face — slight head tilt, absorbed expression, eyes directed at artwork off-frame, intellectual engagement',
        'turned to camera from artwork with surprised-to-be-photographed expression, caught in genuine moment of aesthetic appreciation',
        'curator confidence: direct composed gaze with slight smile, the look of someone who both understands and owns what surrounds them'
      ],
      pose: [
        'standing before large painting at gallery distance, hands clasped behind back, classic art-viewer pose showing outfit full-length',
        'seated on gallery bench facing camera, painting visible above and behind, outfit shown in seated contemplative gallery context',
        'walking through sculpture garden, hand trailing along hedge, moving between works, garment shown in cultural-landscape movement'
      ],
      action: [
        'gesturing toward specific area of painting while speaking about it, hand creating directional line, cultured-conversation editorial moment',
        'leaning in to examine brushwork detail, body angled forward, garment drape changing with investigative lean, close-looking moment',
        'accepting champagne at gallery opening, one hand reaching for flute while other holds catalog, social art-world gesture'
      ],
      retouching: [
        'gallery-neutral retouching: accurate skin rendering under neutral art lighting, preserve natural complexion without gallery-light color cast',
        'garment: maintain how fabric responds to gallery spot-lighting — directional sheen, color accuracy under 4000K, textile truth',
        'artwork: never alter the art in background, paintings and sculptures must be accurately represented, they are cultural context not decoration'
      ],
      styling: {
        subtle: 'art-world intellectual restraint — reading glasses as sole accessory suggesting connoisseurship, refined minimal makeup with gallery-neutral skin under 4000K museum lighting, hair in understated elegant style — clean smooth or natural texture — nothing competing with the art on the walls',
        balanced: 'curated art-world accessories — designer reading glasses, quality minimalist watch, one sculptural earring echoing the gallery aesthetic, refined collector-class makeup with even natural radiant skin and subtle definition, hair in polished intellectual style — sleek low ponytail or controlled natural texture with quality clip — suggesting cultural sophistication',
        intense: 'full art-collector luxury styling — sculptural designer jewelry that reads as wearable art alongside the gallery pieces, quality watch, statement reading glasses, fine chain bracelet, elegant makeup with refined contoured skin and intellectual-chic soft smoky eye suited to gallery viewing-light, salon-sculpted hair in a style that itself reads as artistic — an architectural bob or precision-swept updo — the collector dressed as someone who belongs among masterpieces',
      },
      props: ['gallery catalog', 'champagne flute', 'art-book', 'reading glasses']
    },
    {
      name: 'The Alpine Retreat',
      background: [
        'luxury chalet interior with exposed timber beams, stone fireplace with roaring fire, and floor-to-ceiling mountain-view windows',
        'snow-covered Alpine terrace with fur-draped lounge chairs, panoramic mountain range backdrop, crisp winter luxury setting',
        'five-star ski-lodge lobby with antler chandeliers, woolen tapestries, and warm-lit reception area, mountain-luxury hospitality'
      ],
      lighting: [
        'fireplace warm glow as primary ambient mixed with cool blue window-light from snowy exterior, dual-temperature Alpine interior light',
        'bright snow-reflected daylight providing powerful fill from outdoor white surfaces, supplementing warm interior ambient',
        'warm lodge interior lighting from multiple practical sources: fireplace, table lamps, overhead timber-and-antler chandelier, layered warmth'
      ],
      shadows: [
        'fire-flicker shadow quality with warm moving shadow edges, creating intimate animated lighting on face and knitwear texture',
        'snow-bounce minimizing outdoor shadows, bright reflected fill creating luminous open-shadow quality unique to snow environments',
        'warm layered interior shadow from multiple lodge light sources, soft and enveloping, no harsh single-source shadow'
      ],
      colors: [
        'Alpine luxury palette: timber honey-gold, stone gray, fire-orange, snow-white, forest-green — natural mountain-luxury color vocabulary',
        'winter warmth versus cold contrast: warm interior earth tones against blue-white snow landscape through windows, thermal color narrative',
        'rich winter texture palette: cashmere cream, shearling tan, leather cognac, wool charcoal — luxury cold-weather material colors'
      ],
      bokeh: [
        'f/3.5 with fireplace flames as warm animated blur and mountain view through window as soft blue-white background, atmospheric Alpine depth',
        'f/5.6 with chalet timber interior readable and contributing to luxury-mountain narrative, sharp enough to establish setting',
        'sharp at f/8, panoramic mountain vista and chalet detail fully rendered, environmental luxury-escape story told through visible setting'
      ],
      expression: [
        'warm fireside contentment with gentle smile, face catching warm fire-glow on one side and cool window-light on other, cozy satisfaction',
        'crisp-air invigoration on snow terrace, bright eyes and slight flush from cold, genuine mountain-air vitality expression',
        'apres-ski relaxed exhaustion with warm drink, tired-but-happy expression, luxurious rest after physical mountain activity'
      ],
      pose: [
        'sunk into fireside armchair wrapped in cashmere, legs drawn up, cup cradled in both hands, luxury comfort in knitwear',
        'standing on snow terrace in full winter outfit, arms open to mountain view, showing layered cold-weather luxury from boots to hat',
        'leaning on chalet railing looking at mountain panorama, back partially to camera, showing coat and scarf construction from behind'
      ],
      action: [
        'pulling on leather gloves before heading outside, caught mid-dressing, winter-accessory moment showing detail and ritual',
        'pouring hot chocolate from copper pot by fireplace, steam rising, luxury-comfort gesture in Alpine-luxury setting',
        'removing ski boots at lodge entrance, fur-lined boot detail visible, transition-from-activity moment showing functional luxury'
      ],
      retouching: [
        'cold-weather skin: preserve wind-reddened cheeks, cold-pinked nose, chapped-lip texture — Alpine conditions mark you authentically',
        'garment: show how cashmere pills slightly at stress points, how leather develops crease-patterns — luxury materials age, they do not stay new',
        'environment: maintain authentic chalet character — smoke-darkened beams, well-worn leather, fire-blackened stone — lived-in luxury not showroom'
      ],
      styling: {
        subtle: 'Alpine quiet luxury — quality leather gloves and one fine gold stud earring as subtle wealth signals, natural rosy skin from cold mountain air with invisible lip balm only, hair in comfortable warm style under or emerging from cashmere scarf — nothing ostentatious, the fabric quality speaks for itself',
        balanced: 'luxury cold-weather accessories — premium leather gloves, quality watch peeking from cashmere sleeve, small gold earrings catching firelight, refined winter-glow makeup with warm flushed cheeks and moisturized lip in berry tone, hair in polished apres-ski style — sleek low bun or controlled waves emerging from fur-lined collar',
        intense: 'full Alpine-retreat luxury presentation — premium leather gloves, luxury watch, gold jewelry catching firelight warmth, fur-lined boots as statement pieces, cashmere scarf styled artfully, refined winter-luxury makeup with natural radiant cold-weather skin, warm contoured cheeks, defined eyes, and rich berry lip, salon-sculpted hair in an elegant winter style that bridges fireside warmth with outdoor mountain luxury — controlled waves or a sleek chignon with face-framing wisps catching the dual fire-and-snow light',
      },
      props: ['cashmere blanket', 'leather gloves', 'copper hot-chocolate pot', 'fur-lined boots']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // BEAUTY — Makeup/skincare close-up, product-on-skin, texture revelation
  // ═══════════════════════════════════════════════════════════════════════════
  BEAUTY: [
    {
      name: 'The Clamshell Beauty Close-Up',
      background: [
        'clean neutral soft-gray studio backdrop with zero texture, allowing face and product to dominate the frame entirely',
        'warm ivory seamless paper with subtle gradient from center to edges, creating soft vignette framing the beauty subject',
        'matte blush-pink background complementing warm skin tones and rose-family product hues without competing for attention'
      ],
      lighting: [
        'silver 22-inch beauty dish from 45 degrees above with white V-flat fill below chin in classic clamshell, 5500K strict, key:fill 2:1, specular highlights revealing product shimmer on cheekbones and lip',
        'macro ring light at low power for shadowless face illumination combined with overhead beauty dish for dimension, color-accurate 5500K',
        'large octabox from 30 degrees camera-left with silver reflector card below and camera-right, creating wrapped beauty light revealing every product texture detail'
      ],
      shadows: [
        'classic butterfly shadow under nose from overhead beauty dish, minimal chin shadow from clamshell fill, product application area fully and evenly lit',
        'near-shadowless ring-light base with subtle overhead gradient adding just enough shape to cheekbones and nose bridge',
        'gentle loop shadow from camera-left key, density 15%, never falling on product application zones — lips, cheeks, and eyelids must be shadow-free'
      ],
      colors: [
        'color-critical accuracy at 5500K with gray-card calibration, product pigment colors rendered at 100% fidelity to physical swatch, zero environmental cast',
        'skin-accurate rendering with no color grading that shifts product hue — lipstick red must read as exact brand red, highlighter gold as exact brand gold',
        'complementary background tone chosen specifically to enhance product color story without contaminating skin or product with reflected color'
      ],
      bokeh: [
        'macro focus at f/5.6 to f/8 with focus stacking across product application area, every pore and glitter particle resolved in sharp detail',
        'medium close-up at f/4 with face sharp from forehead to chin, ears and hair falling gently soft, product zone razor-sharp throughout',
        'f/6.3 deep beauty focus keeping entire facial landscape sharp, background falling to smooth clean gradient with zero distracting blur circles'
      ],
      expression: [
        'lips slightly parted 2-3mm with relaxed orbicularis oris, lower lip naturally fuller from soft jaw drop, specular highlight catching Cupid\'s bow and center of lower lip',
        'eyes at three-quarter gaze looking away from camera in classic beauty direction, eyelids smooth showcasing product, brows groomed, levator palpebrae superioris gently engaged',
        'face turned 20-30 degrees presenting cheek toward camera, expression neutral — no smile that would crease product application, jaw fully relaxed'
      ],
      pose: [
        'head tilted back slightly allowing overhead beauty light to illuminate facial features from above, chin lifted 10 degrees, neck elongated',
        'face turned three-quarter with camera at eye level, cropped tight on eye-to-lip zone, product area filling 60-70% of frame',
        'full face straight-on with chin neutral, shoulders dropped out of frame, lips and cheeks as primary focal plane for product showcase'
      ],
      action: [
        'lipstick touching lower lip mid-application stroke, product bullet visible with brand color matching the applied shade exactly',
        'fingertips pressing serum into cheek skin with visible product texture between skin and finger, gentle pressing motion frozen mid-touch',
        'brush sweeping across cheekbone applying highlighter, individual shimmer particles catching the beauty-dish specular light mid-stroke'
      ],
      retouching: [
        'skin under product: even application with no uneven patches, but PORES VISIBLE at macro distance — frequency separation for color evenness only, texture untouched',
        'skin around product: fully natural with pores, fine lines, natural variation all present — the contrast between product perfection and skin reality is the editorial story',
        'product: perfect color accuracy verified against brand swatch, enhance shimmer and gloss through targeted dodging, remove application errors only'
      ],
      styling: {
        subtle: 'product as sole hero with clean bare skin elsewhere, one tiny complementary stud earring if visible, hair pulled completely away from face in sleek low bun, invisible primer-only base on non-product skin areas to maintain natural texture',
        balanced: 'complementary delicate jewelry — thin gold or silver chain catching the beauty light, small matching stud earrings — polished clean skin with invisible concealer on non-product areas and groomed brows, hair swept back in soft chignon with face completely unobstructed',
        intense: 'full beauty-editorial styling with elegant drop earrings that complement the product color story, delicate layered necklace framing the decolletage, refined complementary makeup on non-featured zones — if lips are the product hero then eyes get subtle definition and vice versa — salon-sculpted hair in an elegant updo that showcases earrings and keeps every millimeter of the face free for the beauty close-up',
      },
      props: ['beauty product being applied', 'makeup brush or sponge', 'hand mirror']
    },
    {
      name: 'The Macro Texture Study',
      background: [
        'extreme macro framing where skin itself becomes the landscape, background is simply more skin in soft focus beyond the product zone',
        'tight crop on lip or eye with neutral studio gradient barely visible at extreme edges of frame',
        'abstract skin-and-product macro where pores and pigment particles form the entire visual field, no traditional background'
      ],
      lighting: [
        'raking side-light at 80-90 degrees from very close range revealing skin texture in macro detail — every pore, every product particle, every shimmer fleck',
        'focused LED snoot from 60 degrees above illuminating specific product zone with hard specular highlight, ring light at 1/8 power for base fill',
        'cross-lighting from two small strip softboxes at opposing 75-degree angles, creating texture-defining micro-shadows across product surface'
      ],
      shadows: [
        'micro-shadows in skin texture creating tactile three-dimensionality, shadow-to-highlight ratio 2:1, every pore casting a tiny defined shadow',
        'product surface shadows revealing texture depth — lipstick gloss thickness, powder grain, cream viscosity — all visible through shadow detail',
        'controlled shadow between product and skin showing application thickness and coverage level, technical beauty photography standard'
      ],
      colors: [
        'hyper-accurate product color at swatch-match fidelity, white balance locked with gray card, zero environmental contamination',
        'skin undertone preserved accurately through macro — warm, cool, or neutral undertone clearly readable alongside product pigment',
        'single-hue focus where the product color dominates 70% of frame, skin tones and texture providing organic contrast'
      ],
      bokeh: [
        'focus-stacked macro at f/5.6 to f/8, 3-5 frames merged for edge-to-edge product sharpness across entire lip or eye surface',
        'selective macro focus at f/4 on specific detail — individual glitter particle, cream texture swirl, powder grain — surrounding area falling to soft organic blur',
        'deep macro at f/7.1 keeping full application zone sharp while skin beyond the product area provides soft textural context'
      ],
      expression: [
        'lips closed with gentle pressure, product surface smooth and undisturbed, macro revealing lipstick texture and finish quality in pristine state',
        'eye relaxed and open with eyelid smooth as canvas, pupil dilated in soft studio light, iris detail visible through eyeshadow transparency',
        'skin surface at rest with no muscle engagement, natural expression allowing product to sit undisturbed on the skin canvas'
      ],
      pose: [
        'chin down 10 degrees for lip macro with camera at exact lip level, product surface perpendicular to lens for maximum sharpness across the lip plane',
        'face turned to present cheek macro at 30-degree angle, highlighter-on-cheekbone as the primary subject with bone structure catching light',
        'head tilted back with eyes closed for overhead eye-area macro, full lid visible from lash line to brow, product application zone maximally exposed'
      ],
      action: [
        'freeze-frame of product application: brush bristles contacting skin surface with individual product particles transferring, caught at moment of contact',
        'serum drop suspended on fingertip above skin, about to make contact, viscosity and transparency of product visible in the drop',
        'cotton pad mid-wipe revealing before-and-after skin on either side of the pad edge, product removal or application caught mid-stroke'
      ],
      retouching: [
        'zero skin smoothing at any scale — macro demands total texture authenticity, pores are features not flaws at this distance',
        'product only: remove stray particles outside application zone, ensure even coverage where intended, enhance micro-shimmer through targeted curves',
        'color-grade only for product accuracy — verify against physical swatch, adjust white balance to eliminate any metamerism from studio lighting'
      ],
      styling: {
        subtle: 'no visible accessories at macro scale — frame is entirely skin and product, invisible skin prep with hydrating primer for healthy canvas texture, hair fully out of frame',
        balanced: 'one earring lobe visible at soft-focus edge of macro frame providing scale context, skin prepped with invisible hydrating base for optimal product-on-skin texture, any visible hair strands individually placed for compositional purpose',
        intense: 'deliberate jewelry element at macro-blur edge — diamond stud or pearl catching light as compositional sparkle point — skin immaculately prepped with luminous invisible base, individual lash detail visible, brow hairs individually defined, the macro scale elevates every detail to a landscape of beauty craftsmanship',
      },
      props: ['product applicator in frame', 'individual product particles', 'reflective surface for macro light bounce']
    },
    {
      name: 'The Editorial Beauty Spread',
      background: [
        'bold color-blocked studio backdrop in saturated hue complementary to product line — cobalt blue behind warm-toned products, coral behind cool tones',
        'hand-painted canvas with organic texture in muted desaturated tone, fine-art backdrop elevating beauty to gallery-quality editorial',
        'glossy black acrylic creating mirror-reflection of subject below, high-impact editorial doubling of the beauty look'
      ],
      lighting: [
        'high-fashion beauty dish at 30 degrees overhead with black V-flat camera-right for negative fill, creating sculpted cheekbone shadow and specular product highlight simultaneously',
        'split lighting with key from 90 degrees camera-left illuminating product side of face, shadow side falling to rich darkness, dramatic beauty editorial',
        'ring light as base with focused snoot accent from above picking out specific product zone — a shaft of hard light on the lips or cheekbone for editorial punch'
      ],
      shadows: [
        'sculpted fashion-beauty shadow with negative fill, cheekbone hollows defined by shadow, product zone remaining lit and specular',
        'dramatic split shadow bisecting face, product application visible on lit side, shadow side suggesting mystery and editorial depth',
        'beauty-dish butterfly shadow under nose with enhanced depth from negative fill, high-contrast beauty standard for editorial magazine spread'
      ],
      colors: [
        'bold editorial color story: saturated backdrop enhancing product palette through complementary or analogous color theory, deliberate and impactful',
        'high-impact color contrast between matte skin and glossy product finish, saturation boosted on product pigment while skin remains natural',
        'monochromatic editorial palette matching product to backdrop to styling, single-color-family immersion with tone-on-tone variation'
      ],
      bokeh: [
        'f/4 with painted backdrop texture softened to color field, subject sharp from brow to chin, editorial beauty depth standard',
        'f/5.6 keeping bold backdrop color readable as intentional design choice, face and product in complete focus',
        'sharp at f/7.1, glossy floor reflection fully rendered doubling the beauty look, entire editorial composition in crisp detail'
      ],
      expression: [
        'fierce editorial gaze directly into lens with angular jaw set, product as war paint, brow slightly lowered for high-fashion intensity',
        'closed-eye beauty with face tilted 15 degrees toward key light, serene and sculptural, product visible as artistic element on the face canvas',
        'three-quarter gaze with parted lips at 3mm, catching light on product-coated lip surface, enigmatic magazine-cover beauty expression'
      ],
      pose: [
        'hands framing face with fingers spread, wrists at jawline, drawing attention to the product zone while creating editorial geometric composition',
        'one hand touching opposite cheek with product-coated fingertips, head tilted into the touch, intimate beauty gesture',
        'chin resting on crossed arms with face angled up toward beauty dish, product-highlighted cheekbones catching the overhead specular'
      ],
      action: [
        'model applying product in editorial-exaggerated gesture — lipstick applied with dramatic wrist angle, brush held like a painter\'s tool',
        'blotting lips with tissue, frozen mid-press, the transfer of product to tissue visible as editorial texture element',
        'water mist caught mid-spray on face, droplets suspended on product surface showing waterproof quality and catching light as individual specular points'
      ],
      retouching: [
        'editorial beauty standard: skin frequency-separated for color evenness only, full pore texture preserved, product color enhanced through selective saturation',
        'glossy product finish enhanced through highlight dodging on lips and cheekbones, matte product finish enhanced through targeted desaturation of specular',
        'bold editorial grade applied to background and overall mood, but product color accuracy maintained through masked color protection on application zones'
      ],
      styling: {
        subtle: 'minimal complementary earring stud that echoes the product color palette, clean skin with invisible base prep, hair pulled back in sleek fashion-forward ponytail allowing the beauty look to command full attention',
        balanced: 'coordinated editorial earrings and one ring visible in hand-near-face pose, both chosen to complement the product color story, defined brows and clean skin on non-product zones, sculpted hair in editorial-chic low bun or slicked-back wet look',
        intense: 'full editorial beauty spread styling — statement earrings in the product color family, sculptural rings on posing hands, neck piece or choker framing the jawline, bold cohesive makeup where every zone is editorial-level — if lips are the hero product then eyes get strong graphic liner and sharp contour, hair in high-impact editorial shape: sleek architectural updo or voluminous blown-out waves depending on mood board direction',
      },
      props: ['colored backdrop panel', 'beauty product as hero prop', 'black acrylic reflection surface']
    },
    {
      name: 'The Skincare Ritual',
      background: [
        'bright clean bathroom vanity with white marble surface and soft natural light through frosted glass, minimal spa-clean environment',
        'minimalist wooden shelf with one product bottle and eucalyptus sprig, warm neutral wall, aspirational skincare-routine setting',
        'warm cream-toned vanity area with round backlit mirror creating soft halo, editorial home-spa atmosphere'
      ],
      lighting: [
        'soft natural window light from camera-left diffused through sheer panel, 5200K, simulating bright bathroom morning light, even and flattering for skin texture',
        'vanity mirror ring light as practical source creating even face illumination with catchlights in eyes, supplemented by ambient room bounce',
        'overhead diffused panel simulating skylight bathroom, very soft wrap with white-marble bounce from below, 1.5:1 ratio for minimal shadow'
      ],
      shadows: [
        'ultra-soft shadows from diffused source, barely directional, skin texture defined by light wrap not shadow depth, clean and luminous',
        'minimal vanity-mirror shadow from below-face fill, open and bright, no heavy shadow on skin that would obscure product visibility',
        'gentle gradient shadow on neck and under jawline only, face evenly lit for skincare-ritual product showcase, morning-light softness'
      ],
      colors: [
        'clean spa palette: white marble, warm wood, soft green eucalyptus, chrome fixtures — calibrated to preserve natural skin tone accuracy',
        'warm morning-light grade with +3R +2G neutral for healthy skin glow, product packaging colors rendered accurately for brand recognition',
        'neutral-clean environment with product label colors as the designed accent, skin tones warm and healthy under bathroom daylight simulation'
      ],
      bokeh: [
        'f/4 with bathroom environment softened to aspirational blur, face and hands with product in sharp focus, lifestyle beauty depth',
        'f/5.6 keeping vanity context readable — product bottles, mirror edge, marble surface — while face remains the sharpest element',
        'sharp at f/7.1, entire skincare-ritual scene in focus showing the full morning-routine environment as part of the editorial story'
      ],
      expression: [
        'morning-fresh natural expression with gentle closed-lip smile, eyes soft and rested, radiating healthy-skin confidence in the mirror',
        'focused skincare-application expression: eyes on mirror reflection, slight concentration, genuine ritual authenticity without posing',
        'post-routine satisfaction with bright eyes and subtle glow, relaxed genuine half-smile, healthy-skin-is-the-makeup message'
      ],
      pose: [
        'standing at vanity looking into mirror with product in one hand, other hand touching cheek, three-quarter view from camera side showing ritual gesture',
        'leaning toward mirror close-up applying under-eye product with ring finger in precise pat-pat motion, focused skincare-expert gesture',
        'face cradled in both hands with elbows on marble vanity, looking at camera through or beside mirror, framing face with product-coated fingertips'
      ],
      action: [
        'smoothing serum across forehead with two fingertips in upward stroke, product sheen visible on skin, ritual-precision application gesture',
        'patting moisturizer onto cheek with fingertips, product texture visible between hand and skin, the absorption moment captured',
        'spritzing face mist with eyes closed, fine droplets suspended on skin and catching vanity light, refreshing ritual mid-spray'
      ],
      retouching: [
        'skin: the hero product IS the retouching — show natural skin texture with product-enhanced luminosity, pores visible but skin glowing from actual product, not Photoshop',
        'environment: clean editorial bathroom standard, remove distracting cables or bathroom items not part of the curated skincare-ritual story',
        'product: packaging labels sharp and readable for brand identification, product texture on skin enhanced through careful luminosity curves'
      ],
      styling: {
        subtle: 'spa-clean minimalism — no jewelry to interfere with product application, fresh bare face as clean canvas for the skincare product hero, hair in simple cotton headband or soft clip keeping every inch of facial skin accessible',
        balanced: 'one delicate gold necklace resting on clean decolletage, tiny stud earrings, invisible base makeup on non-product zones for camera-ready evenness, hair neatly pulled back in low messy bun with soft face-framing tendrils',
        intense: 'aspirational morning-routine styling — elegant small hoops and thin layered necklaces catching the vanity light, luminous invisible-makeup base showing off radiant skin, perfectly undone hair in a chic messy updo with silk scrunchie or elegant claw clip, the entire look saying that this skincare ritual IS the luxury moment',
      },
      props: ['skincare product bottles', 'marble vanity surface', 'eucalyptus sprig', 'cotton headband']
    },
    {
      name: 'The Dewy Glass-Skin Portrait',
      background: [
        'soft studio gradient in pale seafoam-to-white, evoking clean fresh hydrated energy matching the glass-skin aesthetic',
        'minimal white studio with single dewdrop-beaded glass panel catching and refracting light, texture echoing the skin finish',
        'pale lavender-to-white gradient creating luminous backdrop that enhances the translucent quality of dewy glass-skin'
      ],
      lighting: [
        'large 4-foot octabox from 30 degrees camera-left very close to subject for maximum wrap, white bounce fill at 1.5:1, creating luminous even illumination that reveals skin\'s glass-like reflectivity',
        'beauty dish with diffusion sock overhead for soft specular, two white V-flats flanking at 45 degrees for omnidirectional fill, near-shadowless dewy-skin revelation',
        'ring light at half power as base with large softbox key from camera-left, creating catchlights and specular highlights on every dewy surface of the skin'
      ],
      shadows: [
        'near-shadowless beauty light revealing transparent glass-skin quality, shadow density below 10%, skin luminosity visible from every angle',
        'subtle gradient only under chin and jaw, face otherwise evenly lit to showcase the 360-degree translucency of glass-skin finish',
        'butterfly shadow hint under nose at minimal depth, dewy highlights on forehead, nose bridge, and cheekbones outshining any shadow depth'
      ],
      colors: [
        'clean neutral-cool palette supporting the translucent glass-skin effect, background and lighting calibrated to enhance dewy luminosity without adding warmth that could read as oil',
        'skin rendered with accurate undertone plus enhanced luminosity — the glow comes from product and light, not color grading, product areas shimmer naturally',
        'pastel environment palette: seafoam, lavender, pale rose — all supporting the fresh hydrated glass-skin color story without overwhelming'
      ],
      bokeh: [
        'f/4 with soft clean background gradient, face sharp from forehead to chin, dewy highlight detail on skin fully resolved',
        'f/5.6 keeping glass-skin texture sharp across entire face with background falling to smooth pastel gradient, beauty-portrait standard depth',
        'deep focus f/7.1 if glass panel prop is in frame, both skin texture and refractive glass detail rendered sharp for texture-echo editorial concept'
      ],
      expression: [
        'serene luminous expression with soft eyes and subtle smile, radiating inner health, the skin IS the statement and the expression supports the glass-skin story',
        'fresh dewy-morning gaze with bright wide eyes and relaxed natural brow, projecting hydrated healthy vitality, lips with natural moisture visible',
        'gentle closed-eye moment with face tilted toward light source, skin catching maximum specular highlight, dewdrops of product visible on cheekbone peaks'
      ],
      pose: [
        'face three-quarter toward light source maximizing specular highlight across cheekbone, forehead, and nose bridge, chin slightly lifted to catch light on jawline',
        'straight-on beauty pose with shoulders dropped below frame, face as sole subject, head tilted 5 degrees for natural asymmetry in the dewy-skin portrait',
        'profile view with backlighting catching the translucent edge-glow of glass-skin, rim of light defining jawline and nose where dewy product catches the backlight'
      ],
      action: [
        'fingertips lightly touching cheek with visible dewy product transferring, gentle press showing skin bounce-back and product sheen',
        'misting face with hydrating spray, droplets settling on glass-skin surface and merging with the existing dewy finish, caught mid-settle',
        'tilting face slowly into light beam, captured at the moment of maximum specular highlight across the glass-skin finish, light-chasing gesture'
      ],
      retouching: [
        'glass-skin enhancement: boost specular highlights on product-dewy areas through luminosity dodging, preserve every pore visible through the translucent product layer',
        'NO smoothing — glass-skin is about luminosity not smoothness, skin texture at full pore-level detail, the dewy product sits ON textured skin not on plastic',
        'color: ensure dewy highlights read as product sheen not oil or sweat, careful highlight temperature control keeping specular clean and fresh'
      ],
      styling: {
        subtle: 'zero accessories competing with the skin — glass-skin IS the jewelry, invisible skincare-only base, hair in clean wet-look slick-back that echoes the dewy skin finish and keeps every millimeter of glowing facial skin visible',
        balanced: 'one small pearl earring echoing the dewy luminous quality of the glass-skin, minimal invisible base with strategic highlighter on non-product zones matching the dewy finish, hair in sleek low bun or wet-look style complementing the glass-skin hydrated aesthetic',
        intense: 'editorial glass-skin styling — pearl and crystal jewelry catching light like dewdrops on the skin, pieces chosen to mirror the glass-skin luminosity, full face of dewy-finish makeup with every zone participating in the glass-skin story — even-tone base, dewy lip, glossy lid — hair in high-shine editorial style, wet-look sculpted or glass-hair blowout, the entire look a unified statement about luminous hydrated beauty',
      },
      props: ['face mist spray bottle', 'dewy glass panel', 'fresh eucalyptus or water droplets']
    },
    {
      name: 'The Product Swatch Gallery',
      background: [
        'clean white arm or hand surface presented against neutral studio backdrop, forearm as the display canvas for color swatches',
        'marble or ceramic tile surface with product swatches applied in organized rows, flat-lay product-photography hybrid for beauty',
        'neutral skin surface — inner wrist, back of hand, or collarbone — as natural canvas showing product against real skin tone'
      ],
      lighting: [
        'even overhead diffused panel at 5500K with front fill, shadowless illumination for swatch color accuracy, product-photography lighting standard',
        'slight raking light at 70 degrees to reveal swatch texture — shimmer versus matte versus satin finish clearly differentiated by light behavior',
        'dual soft strip lights flanking the swatch surface for even cross-illumination, eliminating any shadow within or between swatches'
      ],
      shadows: [
        'near-zero shadow on swatch surface ensuring accurate color reading, subtle shadow between swatches only where product has dimensional height',
        'controlled micro-shadow revealing product texture: glossy lip product casting slight shadow on skin, powder product casting none',
        'gentle shadow from hand or arm providing compositional anchor, never falling on the product swatches themselves'
      ],
      colors: [
        'absolute color-critical accuracy — every swatch must match the product shade card within Delta-E 2.0 tolerance, white balance locked with gray card in frame',
        'skin undertone clearly readable beneath and between swatches, showing how each shade interacts with actual human skin tone',
        'organized color progression visible: light to dark, warm to cool, the swatch arrangement itself telling a color-theory story'
      ],
      bokeh: [
        'f/8 macro sharpness across all swatches, every particle of pigment resolved, texture difference between shimmer and matte immediately readable',
        'f/5.6 with primary swatch row sharp and secondary rows falling slightly soft for visual hierarchy in multi-row swatch galleries',
        'deep focus f/11 for flat-lay swatch displays, every swatch at identical sharpness for fair comparison regardless of position in frame'
      ],
      expression: [
        'face not visible or out of frame — swatches on arm, wrist, or hand are the sole subject of the beauty-swatch gallery format',
        'partial face visible at soft-focus edge of frame providing human context and skin-tone reference for the swatch display',
        'hand and arm presented with relaxed natural gesture, fingers slightly spread, wrist turned to display swatches at optimal angle'
      ],
      pose: [
        'inner forearm extended toward camera with swatches in organized rows, wrist relaxed, fingers gently curled, clinical yet elegant presentation',
        'back of hand presented flat with swatches across knuckles and fingers, hand relaxed on white marble surface, editorial flat-lay hybrid',
        'collarbone and upper chest as swatch canvas, head cropped at chin, product colors displayed across the decolletage against natural skin'
      ],
      action: [
        'finger smearing one swatch to show texture and blendability, frozen mid-swipe with product trail visible showing coverage and consistency',
        'brush applying a new swatch next to existing row, bristles splayed against skin, building the gallery in real-time',
        'spray of fine mist settling on swatch surface showing interaction with setting spray or hydrating mist, product behavior documentation'
      ],
      retouching: [
        'swatch accuracy paramount: adjust individual swatch colors if lighting created any metamerism, each shade must match physical product exactly',
        'skin between swatches: natural texture preserved, undertone accurate and unaltered, skin IS the reference standard for the swatch display',
        'remove only accidental smudges outside intended swatch areas, preserve application texture within swatches as product-quality information'
      ],
      styling: {
        subtle: 'completely bare hand and arm with clean trimmed nails and no polish, zero accessories, skin moisturized for healthy canvas appearance, all focus on the product swatches as sole visual content',
        balanced: 'nails with clear coat for polished appearance, one thin ring on non-swatch hand if both hands visible, clean skin prepped with invisible hydrating base for optimal swatch-on-skin contrast',
        intense: 'manicured nails in a neutral tone that complements the swatch color range, single quality ring and thin bracelet on the wrist below swatch zone providing editorial scale reference, skin immaculately prepped to serve as the ideal canvas for the product color gallery',
      },
      props: ['product lineup off-frame', 'gray card for color reference', 'marble or ceramic flat-lay surface']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // ACTIVEWEAR — Sport clothing in movement, gym/outdoor, fabric performance
  // ═══════════════════════════════════════════════════════════════════════════
  ACTIVEWEAR: [
    {
      name: 'The High-Key Gym Catalog',
      background: [
        'bright modern gym interior with clean equipment racks and rubberized floor, high-key lighting creating aspirational fitness-facility aesthetic',
        'white-walled functional training zone with pull-up bars and kettlebell rack visible, clean athletic environment',
        'open CrossFit-style box gym with high ceilings and concrete floor, industrial-athletic space with natural light from clerestory windows'
      ],
      lighting: [
        'high-key dual softbox setup at 45 degrees from each side in butterfly configuration, 5500K, ratio 1.5:1, even illumination revealing fabric texture and color without heavy shadows',
        'overhead LED panel array simulating bright gym fluorescents but at 5500K color-accurate, supplemented by front V-flat fill for garment detail',
        'large window key from camera-right with gym-interior ambient fill, simulating bright modern-gym daylight flooding, natural and commercial simultaneously'
      ],
      shadows: [
        'minimal clamshell shadow under chin only, even illumination showing activewear garment evenly from neckline to hem, zero obscured details',
        'soft floor shadow beneath feet providing athletic-stance grounding, no cast shadow on background competing with garment visibility',
        'gentle side shadow from window key defining fabric panel seams and mesh zones through light-to-shadow transition across garment surface'
      ],
      colors: [
        'brand-accurate color reproduction with calibrated white balance at 5500K, activewear colors rendered to e-commerce swatch-match standard',
        'neutral gym environment palette — gray rubber floor, white walls, chrome equipment — allowing garment colors to dominate without competition',
        'slightly increased contrast to make fabric pop: blacks deeper, neons brighter, ensuring each garment\'s design features read at thumbnail size'
      ],
      bokeh: [
        'f/5.6 to f/8 keeping fabric detail razor-sharp from mesh panel to seam line to logo embossing, gym environment readable as context',
        'deep focus f/7.1 with equipment in background slightly soft but recognizable, establishing gym setting while garment leads attention',
        'sharp across frame at f/8, athletic environment fully visible supporting the activewear-in-context commercial narrative'
      ],
      expression: [
        'athletic focus with determined forward gaze, jaw set but not clenched, brow at slight 15% furrow, eyes bright and locked — performance mode engaged',
        'post-set confidence with relaxed easy smile, shoulders back, looking at camera with self-assured athletic energy after completing the exercise',
        'dynamic mid-exertion expression with mouth slightly open for breathing, eyes focused ahead, natural and unposed athletic authenticity'
      ],
      pose: [
        'standing hands-on-hips classic activewear catalog pose showing full garment from sports bra or tank through legging to shoe, weight even, chest lifted',
        'athletic ready stance with feet shoulder-width apart, knees slightly bent, arms relaxed at sides, showing garment fit during natural athletic posture',
        'three-quarter turn with one hand adjusting waistband or pulling legging seam, showing construction detail and fit interaction during real movement'
      ],
      action: [
        'mid-lunge with front knee at 90 degrees, showing fabric stretch and compression-panel function on thigh and glute, frozen at peak stretch moment',
        'kettlebell swing at apex with arms extended, garment showing zero ride-up, demonstrating functional fit during overhead movement',
        'stretching with arms overhead pulling one elbow behind head, showing armhole fit and side-panel mesh ventilation zone, fabric performing at extension'
      ],
      retouching: [
        'garment: remove lint, loose threads, unintentional wrinkles — color accuracy verified against physical swatch, fabric construction detail maximized',
        'skin: clean and even, keep natural muscle definition and sweat sheen, remove temporary blemishes only, NO body-shape alteration',
        'environment: clean up distracting gym elements, maintain authentic athletic-facility character, ensure garment remains clear focal point'
      ],
      styling: {
        subtle: 'zero jewelry and zero accessories — garment as sole hero, clean natural face with invisible SPF base only, hair in tight functional ponytail or braid keeping neck and shoulders visible for garment fit assessment',
        balanced: 'sport watch on wrist as sole performance accessory, simple athletic headband matching garment color, minimal waterproof makeup with even skin and defined brows, hair in sleek high ponytail with clean hairline visible',
        intense: 'full activewear catalog styling — sport watch, matching color-coordinated headband, quality wireless earbuds visible, athletic sweatband on wrist, clean athletic makeup with waterproof mascara and natural bronzed skin, hair in editorial-athletic style: sleek ponytail with volume or french-braid sportif with flyaways sprayed down',
      },
      props: ['kettlebells', 'gym mat', 'resistance bands']
    },
    {
      name: 'The Outdoor Trail Runner',
      background: [
        'mountain trail with packed-dirt surface winding through mixed forest, dappled golden-hour light filtering through canopy, aspirational trail-running setting',
        'coastal cliff-edge running path with ocean visible below and clean blue sky, wind-swept outdoor athletic environment',
        'urban park trail with gravel path and mature tree canopy, accessible everyday-athlete running environment at golden hour'
      ],
      lighting: [
        'golden-hour backlight from low sun creating luminous rim-light on body silhouette showing garment fit outline, front fill from reflected ground bounce',
        'overcast soft ambient providing even illumination on fabric with no harsh shadows, 6000K slightly cool outdoor temperature revealing true garment color',
        'dappled forest light creating dynamic light-and-shadow pattern on trail and subject, fill reflector from camera-right maintaining garment readability'
      ],
      shadows: [
        'long golden-hour shadow stretching behind runner on trail, athletic figure shadow as graphic compositional element, warm and dynamic',
        'diffused overcast shadow with no direction, garment self-shadow only providing volume and drape information during movement',
        'dappled canopy shadow creating organic light pattern on body and garment, natural outdoor athletic shadow character'
      ],
      colors: [
        'natural outdoor palette — forest green, trail brown, sky blue — garment color either harmonizing with nature or providing bold neon contrast for visibility',
        'golden-hour warm grade on environment with garment colors preserved through selective color masking, athletic energy in natural-light palette',
        'brand-accurate garment color against organic outdoor backdrop, skin warmth from sun exposure natural and ungraded'
      ],
      bokeh: [
        'f/4 with trail and forest background softened to atmospheric context, runner and garment sharp, suggesting speed through environmental blur',
        'f/5.6 keeping trail surface and near environment sharp, establishing the outdoor-running context while garment details remain clear',
        'sharp at f/8 with full environmental detail, trail winding into distance, trees and sky fully rendered for outdoor-lifestyle athletic narrative'
      ],
      expression: [
        'focused forward runner\'s gaze with relaxed jaw and steady breathing, eyes locked on trail ahead, natural mid-run athletic concentration',
        'wind-in-face invigoration with slight squint and natural half-smile, hair streaming back, genuine outdoor-athletic joy in motion',
        'determined hill-climb intensity with brow slightly furrowed, mouth open for deep breathing, authentic effort expression during trail ascent'
      ],
      pose: [
        'full stride run with both feet off ground frozen at 1/2000s, garment showing zero shift or ride-up during peak athletic movement, fabric performing',
        'dynamic trail descent with arms out for balance, body leaning forward, showing garment flex and compression during downhill technical running',
        'standing trail pause at scenic overlook, hands on hips, chest lifted for deep breathing, showing post-run garment state — fit maintained after exertion'
      ],
      action: [
        'mid-stride leap over trail obstacle, both feet airborne, garment demonstrating fit retention during explosive movement, frozen in peak dynamic moment',
        'tying shoelace at trailside with one foot on rock, showing legging fit at deep-bend knee angle and shoe-garment coordination',
        'pouring water over head mid-run, water cascading off garment surface showing moisture-wicking or water-resistant fabric performance'
      ],
      retouching: [
        'garment: perfect commercial standard — lint, thread, wrinkle correction — but preserve sweat marks and dust as authentic athletic-trail evidence',
        'skin: natural outdoor-athletic skin with sun flush, sweat sheen, and natural color all preserved, remove only distracting blemishes',
        'environment: preserve natural trail character, do not over-clean the outdoor setting, authenticity of the trail is part of the activewear story'
      ],
      styling: {
        subtle: 'no accessories beyond the running shoe — garment and body tell the entire story, clean bare face with sunscreen sheen as only visible product, hair in tight secure ponytail or braid for genuine trail-running functionality',
        balanced: 'GPS sport watch and simple sweat-wicking headband in garment-matching color, minimal waterproof SPF base with natural sun-flushed athletic skin, hair in secure french braid or high ponytail with clean hairline',
        intense: 'full trail-running kit styling — GPS sport watch, performance sunglasses pushed up on forehead, color-matched headband, hydration vest visible showing serious-runner commitment, clean athletic makeup with waterproof everything and natural bronzed outdoor glow, hair in secure athletic braid with sweat-catching headband, the total package of serious trail-running performance gear',
      },
      props: ['trail-running shoes', 'hydration vest', 'GPS sport watch']
    },
    {
      name: 'The Dynamic Studio Freeze',
      background: [
        'clean dark-gray studio backdrop with sweat droplets visible in backlight creating atmospheric particle effect, dramatic athletic-studio setting',
        'matte black infinity cove with theatrical side-lighting creating graphic light-and-shadow athletic environment',
        'warm concrete studio wall with minimal set — single kettlebell or rope on floor — establishing athletic context in controlled environment'
      ],
      lighting: [
        'hard side-light from 90 degrees camera-right revealing fabric texture, mesh-panel detail, seam construction, and logo embossing through raking illumination',
        'dual strip boxes at 45 degrees with grid for controlled athletic dramatic lighting, backlight rim at 1 stop over key defining body-garment silhouette',
        'overhead focused spot creating pool of light on dark floor, subject centered in light cone, dramatic Nike/Adidas campaign-style athletic studio setup'
      ],
      shadows: [
        'hard-edged shadow on fabric surface revealing every construction detail — mesh holes, compression-panel boundaries, reflective-tape placement',
        'dramatic side shadow creating split lighting on garment, showing different fabric zones (solid vs mesh) through shadow-lit contrast',
        'floor shadow of dynamic pose creating graphic athletic silhouette, shadow as intentional compositional element in the dark studio'
      ],
      colors: [
        'restrained studio palette: dark backdrop with garment as sole color element, neon details and brand colors popping against controlled dark environment',
        'high contrast: deep blacks in shadow zones, bright accurate color in lit zones, garment design features maximized through light-dark drama',
        'selective color emphasis on garment details — reflective tape glowing in backlight, neon accents saturated, brand logo legible and color-accurate'
      ],
      bokeh: [
        'f/5.6 keeping entire athlete and garment sharp, dark background naturally separating through exposure difference rather than blur',
        'sharp at f/7.1, sweat particles in backlight rendered as individual points of light, full garment detail resolved across all fabric zones',
        'deep focus f/8 with studio floor texture visible, dynamic athletic shadow on floor sharp and graphic, full environmental control'
      ],
      expression: [
        'peak-exertion warrior face with full athletic intensity — brow furrowed, jaw clenched, eyes focused, every facial muscle engaged in the effort',
        'explosive power expression caught mid-rep, mouth open in exertion grunt, eyes locked on target, raw unfiltered athletic energy',
        'post-rep recovery pause with controlled breathing, intense focused downward gaze, sweat visible on brow, momentary athletic stillness'
      ],
      pose: [
        'box-jump peak with knees tucked, fully airborne, garment showing compression and stretch at maximum body extension, frozen at apex',
        'deep squat at bottom position with thighs parallel, showing legging compression-panel function and waistband stability under load',
        'battle-rope wave at peak arm extension, garment armhole and shoulder seam tested at maximum range-of-motion, fabric performing'
      ],
      action: [
        'medicine ball slam caught at release point, arms fully extended overhead, garment showing zero ride-up during explosive overhead movement',
        'burpee transition from plank to jump, body mid-explosion upward, every garment panel showing stretch and recovery simultaneously',
        'jump-rope double-under with rope frozen as blur arc overhead, feet off ground, garment demonstrating bounce-free compression during high-impact movement'
      ],
      retouching: [
        'garment at commercial perfection — remove lint and loose threads, enhance fabric construction detail through micro-contrast, maximize design-feature visibility',
        'skin: preserve sweat, muscle tension, vein visibility — raw athletic authenticity, remove only distracting blemishes, NO body-shape changes',
        'atmosphere: enhance backlit sweat particles as editorial athletic-drama elements, deepen background blacks for maximum garment-environment contrast'
      ],
      styling: {
        subtle: 'no accessories — the body in motion and the garment under stress are the complete story, bare face with natural sweat as the only visible element, hair in maximum-security athletic tie keeping it entirely out of the movement zone',
        balanced: 'sport watch as sole performance accessory catching the hard studio side-light, simple dark headband matching garment, minimal waterproof base for even skin tone under dramatic studio lighting, hair in tight high bun or secured braid',
        intense: 'full athletic-studio campaign styling — sport watch, wrist wraps or lifting gloves if appropriate to movement, wireless earbuds visible, dark performance headband, minimal waterproof athletic makeup with clean defined features under dramatic lighting, hair in sleek secured style that survives explosive movement — tight braided crown or gelled-back high bun with zero flyaway',
      },
      props: ['kettlebells', 'battle ropes', 'medicine ball', 'jump rope']
    },
    {
      name: 'The Yoga-Flow Active',
      background: [
        'bright airy yoga studio with light wood floor, white walls, and full-length windows flooding space with natural light, serene athletic environment',
        'rooftop practice space at golden hour with city skyline beyond, warm sunset light creating aspirational urban-wellness athletic setting',
        'minimal garden yoga platform surrounded by soft greenery, outdoor serenity with natural earth tones, wellness-meets-activewear environment'
      ],
      lighting: [
        'large window light wrapping around subject from camera-left, 5200K daylight, soft and even revealing activewear fabric drape and stretch during held poses',
        'golden-hour backlight through rooftop glass creating warm rim on body outline, front fill from reflector maintaining fabric detail visibility in the warm glow',
        'open shade outdoor lighting with bright indirect ambient, 6000K, even illumination on fabric and skin, zero harsh shadows during slow-flow movement'
      ],
      shadows: [
        'ultra-soft studio shadow from wrap-around window light, shadow density 15%, garment seam and panel details visible in both lit and shadow zones',
        'warm golden-hour shadow with soft edges, body shadow on floor as compositional yoga-silhouette element, long and elegant',
        'minimal open-shade shadow, garment self-shadow only showing compression-panel zones and fabric transitions through gentle light gradation'
      ],
      colors: [
        'serene yoga palette: warm wood, white walls, green plants — activewear colors in muted tones (sage, dusty rose, charcoal) harmonizing with wellness environment',
        'golden-hour warmth on environment with garment colors preserved through careful white balance, warm-glow editorial without shifting fabric hues',
        'natural outdoor garden palette with soft green, warm earth, blue sky — activewear piece as the designed color element in the organic setting'
      ],
      bokeh: [
        'f/4.5 with yoga studio background softened but recognizable — wood floor, window frames, plants visible as lifestyle context',
        'f/5.6 keeping fabric stretch and compression visible in sharp detail, background environment providing soft aspirational wellness setting',
        'sharp at f/7.1, full studio or outdoor environment rendered clearly, activewear and setting equally important in the wellness-lifestyle story'
      ],
      expression: [
        'serene focused calm with soft eyes and gentle closed-lip half-smile, jaw completely relaxed, projecting mindful athletic grace during held pose',
        'breath-centered concentration with relaxed face, eyes soft-focused on middle distance, expression of inner strength meeting outer flexibility',
        'post-flow peace with eyes gently closed, slight natural smile, face tilted toward light, genuine wellness-stillness expression after active sequence'
      ],
      pose: [
        'Warrior II with arms extended, showing fabric behavior at maximum arm extension and deep hip flexion, garment performing during held yoga pose',
        'Tree Pose balance with one foot on inner thigh, arms overhead in prayer, showing full-body garment fit from ankle to wrist during balance hold',
        'Downward Dog showing legging fit at hip hinge, waistband stability inverted, top drape during inversion, fabric performing at unusual body angles'
      ],
      action: [
        'mid-flow vinyasa transition from Upward Dog to Downward Dog, garment moving with the body, showing zero adjustment needed during fluid sequence',
        'slow-motion arm reach in Crescent Lunge, fabric stretching along extended arm line, showing activewear flexibility during yoga-specific range of motion',
        'seated forward fold with fingers reaching past toes, showing legging stretch and waistband integrity during deep hip flexion from seated position'
      ],
      retouching: [
        'garment: commercial perfection — remove lint and threads, enhance fabric weave and compression-panel detail, show how material performs during slow-flow movement',
        'skin: natural healthy yoga-glow — preserve warmth and slight flush from practice, keep all texture, the wellness context allows subtle luminosity',
        'environment: maintain the aspirational yoga-studio or outdoor-wellness character, clean but not sterile, real practice space not showroom'
      ],
      styling: {
        subtle: 'no accessories that would interfere with yoga flow — no watch, no rings, no earrings that could catch on clothing, clean bare face with invisible SPF glow, hair in simple secure bun or braid keeping neck and shoulders visible for garment assessment',
        balanced: 'small secure stud earrings that cannot catch during movement, thin elastic hair tie on wrist as functional-yoga styling detail, minimal dewy makeup with natural skin glow and groomed brows, hair in neat french braid or secure low bun with clean hairline',
        intense: 'full yoga-activewear editorial — small secure diamond studs, delicate anklet visible during barefoot poses, thin stackable hair ties as wrist accessory, fresh luminous no-makeup-makeup with subtle highlighter on cheekbones catching the natural light, hair in editorial yoga-chic style: perfect fishtail braid or sculptural top-knot with deliberate face-framing strands, the overall look bridging athletic function with wellness-lifestyle aspiration',
      },
      props: ['yoga mat', 'meditation cushion', 'yoga blocks']
    },
    {
      name: 'The Sprint-Start Explosive',
      background: [
        'red running track with white lane lines extending to vanishing point, classic athletic-track environment with stadium stands blurred behind',
        'indoor sprint track with rubberized black surface and bright overhead lighting, controlled athletic-performance environment',
        'outdoor track at dawn with misty morning atmosphere and low-angle golden light raking across the track surface'
      ],
      lighting: [
        'hard direct sun or strobe at 30 degrees creating dramatic athletic shadow, 1/4000s freeze capability, garment detail visible at peak-speed moment',
        'bright overhead indoor-track lighting supplemented by camera-left strobe for fill, even and commercial, showing garment under actual athletic conditions',
        'dawn backlight with golden rim defining sprinter\'s silhouette and garment outline, front fill strobe at -1 stop for fabric detail in shadow zones'
      ],
      shadows: [
        'sharp dynamic sprint-shadow on track surface, elongated and dramatic, body shadow as graphic speed-suggesting compositional element',
        'controlled indoor shadow from overhead lighting, garment self-shadow showing compression zones and panel construction during sprint mechanics',
        'dramatic long dawn shadow stretching across track lanes, warm golden quality, creating visual speed lines alongside the sprinting figure'
      ],
      colors: [
        'track-red and lane-white as the dominant environmental palette, garment color either contrasting boldly or harmonizing with track-and-field visual identity',
        'brand-accurate garment colors under controlled indoor lighting, fabric neon accents and reflective tape reading clearly against dark track surface',
        'dawn warmth on skin and environment with garment colors preserved at commercial accuracy, golden-hour athletic drama without sacrificing product detail'
      ],
      bokeh: [
        'f/4 with track background softening to suggest speed blur, sprinter and garment tack-sharp at 1/4000s, environmental blur enhancing velocity impression',
        'sharp at f/5.6 with lane lines and near-track surface crisp, showing the athletic context in full detail while garment remains the focal point',
        'f/3.5 with stadium and far-track as atmospheric backdrop, sprint-start moment frozen sharp against the soft-focus grand-athletic setting'
      ],
      expression: [
        'explosive sprint-start intensity with brow fully furrowed, jaw clenched, eyes locked on track ahead, every facial muscle engaged in the launch moment',
        'full-speed sprint face with mouth open, cheeks vibrating from speed, eyes narrowed against wind, raw unfiltered athletic peak-performance expression',
        'blocks-ready focused stillness before the gun, every muscle coiled, eyes laser-focused down the track, the calm-before-explosion athletic expression'
      ],
      pose: [
        'sprint-start blocks position with hands on track and hips elevated, showing garment fit at extreme hip-flexion angle, every seam and panel stressed by the pose',
        'full-speed mid-stride with maximum arm drive and knee lift, garment showing compression-panel function during peak athletic performance',
        'finishing-line lean with torso at 30 degrees forward, arms back, showing garment integrity after full-speed sprint effort, fabric still performing'
      ],
      action: [
        'blocks explosion — first stride out of starting blocks with track surface erupting behind feet, garment showing zero restriction during explosive start',
        'full-speed hurdle clearance with lead leg extended and trail leg tucked, garment demonstrating unrestricted range-of-motion at peak athletic demand',
        'relay baton pass at full sprint, hand extended backward, showing armhole and shoulder-seam function during the precise split-second athletic gesture'
      ],
      retouching: [
        'garment: commercial perfection even at peak-movement freeze — remove lint and threads visible at high shutter speed, enhance compression-panel definition',
        'skin: preserve all athletic intensity markers — muscle definition, vein visibility, sweat, track-dust on legs — peak-performance authenticity',
        'environment: maintain track authenticity, lane-line crispness, starting-block detail — the athletic setting validates the garment\'s performance credentials'
      ],
      styling: {
        subtle: 'zero accessories — pure athletic performance, the sprinting body in the garment is the total composition, bare face with natural athletic sweat, hair in maximum-security tie: tight low bun or braids pinned flat for zero wind resistance',
        balanced: 'GPS sport watch and simple sweatband on wrist, minimal waterproof base for even camera-ready skin under harsh track lighting, hair in tight athletic braids or secured bun with no flyaway strands at sprint speed',
        intense: 'full track-and-field competition styling — GPS sport watch, official-looking competitor wristband, performance sunglasses on head between sprints, clean athletic makeup with waterproof coverage for camera-ready performance, hair in sleek competition-ready braids or pinned-flat bun with hairspray-locked edges, the complete serious-athlete look that validates the garment as genuine performance equipment',
      },
      props: ['starting blocks', 'sprint spikes', 'relay baton']
    },
    {
      name: 'The Locker-Room Post-Workout',
      background: [
        'modern sports-facility locker room with clean wooden bench, brushed-steel lockers, and concrete floor, post-workout recovery environment',
        'bright gym changing area with white-tiled wall and full-length mirror, clean functional athletic space with overhead fluorescent-simulation lighting',
        'premium athletic-club lounge with leather bench and dark-wood lockers, elevated post-workout environment suggesting performance-luxury crossover'
      ],
      lighting: [
        'overhead diffused panel simulating bright locker-room fixture at 5500K, front fill from white tile and mirror bounce, even commercial illumination on garment',
        'mirror-reflected light creating dual-source effect with key from overhead and reflected fill from full-length mirror, garment lit from two angles simultaneously',
        'warm premium-facility lighting at 4800K from recessed fixtures, supplemented by portable fill to maintain garment color accuracy in warm ambient'
      ],
      shadows: [
        'overhead shadow under chin and beneath bench, institutional lighting character but managed with fill to avoid dark zones hiding garment detail',
        'mirror-bounce fill minimizing shadow depth, garment visible from all angles with even illumination from the reflected-light locker-room environment',
        'gentle warm shadow from recessed overhead fixtures, premium-facility shadow quality softer and warmer than institutional standard'
      ],
      colors: [
        'locker-room material palette: brushed steel, warm wood, white tile, concrete gray — garment colors vivid against the neutral functional environment',
        'brand-accurate garment color under controlled overhead lighting, tile and mirror surfaces providing neutral non-contaminating reflected fill',
        'premium-facility palette: dark wood, leather, chrome — activewear garment providing the designed color accent in the muted-luxury recovery setting'
      ],
      bokeh: [
        'f/4 with locker room background softened to atmospheric context, garment and model sharp, post-workout environment recognizable but secondary',
        'f/5.6 keeping bench and locker detail readable as lifestyle context, garment sharp and dominant in the athletic-facility narrative',
        'sharp at f/7.1, full locker-room environment visible, the post-workout setting as important as the garment in telling the activewear-lifestyle story'
      ],
      expression: [
        'post-workout easy confidence with relaxed natural smile, flushed cheeks and bright eyes, genuine satisfaction after training, towel-around-neck casual energy',
        'focused post-workout cool-down expression with controlled breathing, looking into mirror checking form, authentic recovery-moment concentration',
        'casual locker-room laughter as if talking with training partner, candid unposed expression, social side of athletic life in activewear context'
      ],
      pose: [
        'seated on locker-room bench with legs apart, elbows on knees, towel around neck, showing full post-workout garment state — fit maintained after training',
        'standing before mirror adjusting waistband or checking fit, three-quarter view reflected, garment presented in the natural self-assessment moment',
        'one foot up on bench tying athletic shoe, showing legging fit at deep knee bend and shoe-garment coordination in natural locker-room gesture'
      ],
      action: [
        'pulling hoodie or zip-up over workout top, mid-layer transition revealing garment underneath, the post-workout dress-up moment showing layering versatility',
        'drinking from water bottle with head tilted back, garment neckline and sleeve visible during the hydration moment, authentic recovery gesture',
        'rolling up yoga mat or packing gym bag, body angled showing full outfit in the transition-from-workout moment, activewear in post-activity context'
      ],
      retouching: [
        'garment: show authentic post-workout state — slight darkening from sweat at natural zones acceptable, demonstrating that the garment performs through a real workout',
        'skin: preserve post-workout flush, sweat sheen, slight hair-mess — the authenticity of just-trained is the editorial point, remove only distracting blemishes',
        'environment: maintain real locker-room character, scuff marks and wear on bench are authenticity signals, clean but not sterile'
      ],
      styling: {
        subtle: 'no accessories — post-workout natural state, bare face with natural flush and perspiration as the only visible element, hair in loosened ponytail or messy bun released from workout-secure style',
        balanced: 'sport watch on wrist and small stud earrings that survived the workout, minimal waterproof base with natural post-workout glow showing through, hair in just-released ponytail with natural wave pattern from the secured workout style',
        intense: 'full post-workout lifestyle styling — sport watch, quality wireless earbuds around neck, premium gym bag visible in frame, clean athletic makeup that survived the workout intact with dewy post-exertion glow, hair in attractively loosened post-workout style: released braid waves or messy-chic bun, the aspirational side of the locker-room moment',
      },
      props: ['gym towel', 'water bottle', 'premium gym bag']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // VINTAGE — Period fashion aesthetic, era-specific photography, film look
  // ═══════════════════════════════════════════════════════════════════════════
  VINTAGE: [
    {
      name: 'The 60s Mod Studio',
      background: [
        'bold Pop Art color-blocked studio backdrop in saturated primary — lemon yellow, cherry red, or cobalt blue — clean and graphic',
        'white infinity cove with geometric vinyl floor decals in Mondrian-style primary color blocks, crisp 60s graphic design',
        'studio set with oversized prop chair in molded white plastic and single potted rubber plant, curated 60s interior vignette'
      ],
      lighting: [
        'hard studio flash with bounced ceiling fill at 5500K, high contrast and sharp, creating precise clean 60s fashion-photography light with snap',
        'beauty dish from above with silver reflector below for clamshell, crisp specular highlight on skin and glossy 60s fabric finishes',
        'direct strobe with small modifier creating hard-edged graphic light matching the geometric 60s aesthetic, key:fill 3:1'
      ],
      shadows: [
        'clean precise butterfly or loop shadow from overhead key, controlled and intentional, matching the geometric precision of 60s studio work',
        'hard-edged shadow with defined boundary on colored backdrop, shadow as graphic design element in the Pop Art composition',
        'clamshell shadow under chin only, face evenly lit from nose to brow, 60s beauty-photography standard for crisp even illumination'
      ],
      colors: [
        'bold Pop Art primary palette: saturated red, yellow, blue against clean white or black, high-contrast color blocking referencing Warhol and Lichtenstein',
        'Kodachrome color emulation with boosted saturation, warm midtones, slightly crushed blacks, authentic 60s slide-film color rendering',
        'graphic fashion palette: color-blocked garments against complementary backdrop, single-hue outfit against contrasting single-hue background'
      ],
      bokeh: [
        'studio-sharp at f/8 from flash power, entire frame in focus including graphic backdrop and geometric props, 60s commercial clarity',
        'f/5.6 with backdrop slightly softened but color blocks still crisp, subject razor-sharp matching the hard-flash studio standard',
        'deep focus f/7.1 keeping the set design visible as intentional period-design element, 60s studio aesthetic demands total sharpness'
      ],
      expression: [
        'wide-eyed Twiggy-esque look with levator palpebrae superioris maximally open, dramatic lashes as focal point, minimal smile, blank yet captivating Mod stare',
        'playful surprise with arched brows and O-shaped mouth, exaggerated Pop Art expression referencing 60s fashion illustration',
        'cool detached model gaze with head tilted 15 degrees, chin slightly down, eyes looking up through heavy lashes, enigmatic 60s fashion-girl mystique'
      ],
      pose: [
        'geometric angular Mod pose: body straight-on, arms at graphic right angles from elbows, one knee bent creating zigzag line, Twiggy-era body geometry',
        'seated on molded plastic chair with legs crossed at knee, one hand on chair arm, spine perfectly straight, 60s magazine editorial precision',
        'standing with weight centered, arms pulled behind back to present garment front cleanly, chin tilted down with eyes up, classic 60s catalog pose'
      ],
      action: [
        'spinning with A-line miniskirt flaring to maximum radius, arms extended, geometric pattern of spinning skirt creating kinetic Op Art effect',
        'stepping through a graphic-colored doorframe, one foot crossing threshold, garment interacting with architectural color boundary',
        'pointing at camera with index finger in playful 60s gesture, other hand on hip, breaking fourth wall with Pop Art energy'
      ],
      retouching: [
        'period-appropriate retouching: clean and precise but not modern-smooth, slight optical softness emulating 60s lens characteristics',
        'film grain: fine grain matching 60s studio film stocks (Kodachrome, Ektachrome), visible at 100% zoom but not overwhelming at display size',
        'color: boost saturation to period level, warm midtones, slight magenta shift in highlights emulating vintage color-reversal film behavior'
      ],
      styling: {
        subtle: 'period-accurate single statement piece — oversized white-frame sunglasses or geometric clip-on earring — clean graphic 60s makeup with precise liquid liner in kitten-flick, pale nude lip, strong defined brow, hair in clean sharp bob or geometric cut with precise fringe, Vidal Sassoon precision',
        balanced: 'curated 60s accessories — mod geometric earrings, thin bangle, and statement ring in matching metal, graphic makeup with thicker cat-eye liner extending to crease, false lower lashes drawn on with liner, pale lip, hair in teased volume bob or half-up style with backcombed crown and flipped ends',
        intense: 'full 60s Mod editorial — oversized graphic earrings, stacked bangles, statement cocktail ring, and structured top-handle bag in the scene, bold Twiggy-era makeup with heavy graphic liner, drawn-on lower lashes, pale frosted lip, sculpted cut-crease eyeshadow in pastel, hair in full period-correct style: Sassoon-geometric bob, beehive updo, or dramatically teased volume with flipped ends and statement headband',
      },
      props: ['oversized white sunglasses', 'molded plastic chair', 'geometric vinyl decals']
    },
    {
      name: 'The 70s Golden Glamour',
      background: [
        'sun-drenched California interior with rattan furniture, macrame wall hanging, and warm terracotta floor tiles, authentic 70s lifestyle set',
        'golden-hour meadow with tall wild grasses and wildflowers, warm hazy backlighting creating dreamy 70s natural-light editorial',
        'retro living room with burnt-orange velvet sofa, shag carpet, and wood-panel walls, period-authentic 70s interior for fashion editorial'
      ],
      lighting: [
        'large diffused natural window light at 4000-4500K warm, intentionally slightly overexposed for hazy 70s luminosity, very soft and golden',
        'golden-hour backlight with lens flare through wild grasses, subject in open shade with warm reflected fill, dreamy 70s natural-light standard',
        'practical tungsten lamps providing warm 3200K ambient in retro interior, supplemented by window daylight creating mixed warm lighting'
      ],
      shadows: [
        'minimal warm shadows from very large soft source, open and golden, shadow detail visible and inviting, 70s soft-light standard',
        'backlit haze minimizing all shadow, subject enveloped in warm golden light from multiple reflected sources, near-shadowless 70s glow',
        'warm practical-lamp shadows creating intimate interior atmosphere, multiple soft sources layering gentle shadows without any harshness'
      ],
      colors: [
        '70s earth-tone palette: burnt orange, harvest gold, avocado green, chocolate brown, warm cream — garment in period-appropriate hues or bold era contrast',
        'Ektachrome warm emulation with golden midtones, slightly green-shifted shadows, warm highlight bloom, authentic 70s color-reversal film rendering',
        'warm overall cast from golden-hour and tungsten sources, deliberate amber color temperature throughout, period-authentic warmth'
      ],
      bokeh: [
        'f/2 to f/2.8 with dreamy soft-focus background, 70s-era vintage lens rendering with gentle fringing and soft circular bokeh in backlit highlights',
        'period-appropriate soft focus from large aperture, meadow grasses and flowers becoming warm golden blur, subject softly sharp in 70s lens character',
        'f/3.5 with interior set slightly soft and warm, subject focus gentle but present, embracing the softer optical character of 70s photography'
      ],
      expression: [
        'wide genuine Farrah-Fawcett smile with head thrown back, full Duchenne engagement, eyes crinkled with joy, hair flowing, unrestrained 70s freedom energy',
        'easy laughing expression with sun-kissed skin, natural freckles visible, carefree warmth and golden-era optimism radiating from the face',
        'relaxed dreamy half-smile with soft-focused eyes looking into middle distance, hair catching backlight, peaceful 70s golden-hour reverie'
      ],
      pose: [
        'loose flowing stance with weight shifting through hips, arms relaxed at sides with slight swing, body moving naturally in easy 70s freedom pose',
        'seated cross-legged on floor or meadow grass, hands on knees, spine long, looking up at camera with relaxed open energy, 70s floor-living editorial',
        'walking through tall grass with arms brushing seed heads, mid-stride with dress flowing around legs, golden-hour editorial motion'
      ],
      action: [
        'hair toss with head thrown to one side, hair arcing in golden backlight creating luminous halo of flying strands, THE iconic 70s fashion moment',
        'dancing freely with arms overhead and hips swaying, fabric swirling around body, pure 70s joy-in-motion editorial',
        'reaching up to touch overhanging tree branch or macrame, body elongated, garment stretched along natural movement line, casual 70s lifestyle gesture'
      ],
      retouching: [
        'period optical character: slight overall softness emulating 70s lens quality, halation in highlights, warm lens flare as intentional element',
        'film grain: medium grain matching 70s color film (Ektachrome 200, Kodacolor 400), visible and organic, contributing to vintage warmth',
        'skin: minimal retouching, freckles and sun-marks celebrated, slight golden glow enhancement through warm color grade only'
      ],
      styling: {
        subtle: 'one period-accurate accessory — thin gold chain or small hoop earring — natural sun-kissed bare face with visible freckles and golden-hour warmth, hair in loose natural waves with center part, 70s California-girl effortless beauty',
        balanced: '70s-curated accessories — gold hoop earrings, layered thin chains, one turquoise or amber ring — natural warm makeup with bronzed cheekbones and tinted lip balm in warm nude, hair in full natural waves with volume and movement, center-parted and flowing',
        intense: 'full 70s golden-glamour editorial — oversized gold hoops, layered bohemian necklaces with pendants, stacked rings and bangles in warm gold, statement turquoise piece, bold 70s makeup with bronzed contour and warm peachy blush, glossy nude lip, feathered brows, hair in maximum-volume Farrah-waves with face-framing layers, or loose bohemian braids with gold thread woven through — the full Studio 54-meets-Laurel-Canyon look',
      },
      props: ['rattan peacock chair', 'macrame wall hanging', 'vintage sunglasses', 'wildflowers']
    },
    {
      name: 'The 80s Power Editorial',
      background: [
        'sleek corporate penthouse interior with chrome and black-lacquer furniture, city lights through floor-to-ceiling windows at night, 80s power-luxury set',
        'neon-lit nightclub entrance with electric-blue and hot-pink signage reflecting off wet pavement, 80s nightlife editorial energy',
        'stark white studio with single dramatic hard-light source and deep shadows, 80s Helmut-Newton-inspired minimal set for power fashion'
      ],
      lighting: [
        'hard directional key from 45-60 degrees with grid for control, deep shadows, strobe at 5500K with 1/4 CTO for warmth, key:fill 6:1 minimum Helmut Newton standard',
        'neon practical lights providing saturated color accent with hard strobe key cutting through for face detail, mixed-source 80s nightlife editorial',
        'single hard overhead spot creating dramatic top-lit shadow with no fill, extreme contrast, 80s fashion-photography severity and drama'
      ],
      shadows: [
        'hard dramatic shadows bisecting face or body, graphic and intentional, shadow as design element referencing Helmut Newton and Guy Bourdin',
        'deep pooling floor shadow with sharp edges, silhouette-within-the-frame, 80s power-shadow creating graphic body-architecture on the ground',
        'extreme contrast shadow with minimal fill, shadow areas at near-black, revealing only garment highlights and skin specular, 80s dramatic noir'
      ],
      colors: [
        '80s neon-and-black palette: electric blue, hot pink, chrome silver, jet black — high-contrast color combinations with no subtlety, power through saturation',
        'Fuji film emulation with vivid neon-green shadows and hot-magenta highlights, authentic 80s fashion-film cross-processed look',
        'chrome and power-neutral: silver, black, white, with single neon accent from practical light source, controlled 80s minimalist-power color story'
      ],
      bokeh: [
        'f/5.6 keeping setting sharp and controlled, 80s power-photography demands precision and intentionality, everything in the frame matters',
        'sharp at f/8 from hard-flash power, entire frame rendered with crisp 80s commercial clarity, neon signs and city lights as graphic elements',
        'f/4 with neon reflections on wet pavement becoming elongated color streaks, atmospheric 80s nightlife blur behind sharp power-posed subject'
      ],
      expression: [
        'shoulder-forward power-stare with chin lowered, corrugator fully engaged in intense frown, eyes burning through camera, Helmut Newton editorial authority',
        'cold angular jaw set with zero smile, lips pressed in controlled line, nostrils slightly flared, neck tendons visible from tension, 80s fashion aggression',
        'one eyebrow raised in knowing superiority, slight smirk at corner of mouth, head tilted back, looking down at camera from above, 80s fashion diva'
      ],
      pose: [
        'power stance with feet wide, hands on hips pushing shoulder pads up, chin down eyes up, body creating inverted triangle of 80s authority',
        'leaning back in chrome executive chair with one leg crossed over knee, arm draped on armrest, power-suit presented in alpha-dominance posture',
        'standing in doorway with one arm above on frame, body stretched long, garment silhouette maximized, backlit for Helmut Newton noir-power'
      ],
      action: [
        'throwing oversized coat over shoulder while striding forward, power-walk caught mid-stride, 80s executive-fashion-warrior in motion',
        'lighting cigarette with dramatic gesture and hard side-light catching the lighter flame, controversial but period-accurate 80s editorial moment',
        'adjusting power-suit cuff with precise controlled gesture, sleeve pulled back to reveal statement watch, deliberate authority micro-action'
      ],
      retouching: [
        '80s period-appropriate retouching: high contrast, some detail lost in deep shadows intentionally, skin smooth from hard-light specular not from post-processing',
        'film grain: medium-coarse matching 80s pushed-process film (Tri-X at 1600, HP5 at 3200 for B&W options), gritty editorial texture',
        'color: bold saturated processing with neon colors pushed to maximum, blacks crushed intentionally, 80s color-print aesthetic with maximum impact'
      ],
      styling: {
        subtle: 'one power accessory — oversized structured watch or single bold earring — strong 80s makeup with sharp contoured cheekbone and defined power brow, hair slicked back or pulled into severe controlled style emphasizing facial bone structure and shoulder-pad silhouette',
        balanced: 'curated 80s power accessories — chunky gold earrings, statement cuff bracelet, oversized watch — bold makeup with strong contoured cheeks, defined brow, and classic red lip, hair in big 80s volume: teased and blown out with height, or severe slicked-back wet-look for nightclub editorial',
        intense: 'full 80s power-editorial — oversized gold door-knocker earrings, chunky chain necklace, stacked gold bangles, statement belt with gold buckle, bold power makeup with sharp contour, dramatic smoky eye, strong red lip, sculpted brow, hair in maximum 80s volume: dramatically teased and blown-out mane, or structured geometric asymmetric cut, or slicked-wet-with-volume top — the complete power-dressing editorial from Helmut Newton\'s imagination',
      },
      props: ['chrome executive chair', 'oversized sunglasses', 'vintage lighter']
    },
    {
      name: 'The 90s Grunge Editorial',
      background: [
        'bare white studio wall with visible electrical outlets and scuffed baseboard, anti-glamour DIY 90s editorial setting, raw and stripped-back',
        'grungy motel room with unmade bed, faded floral bedspread, and venetian-blind shadow striping the scene, 90s indie-fashion editorial',
        'empty parking lot at overcast dusk with chain-link fence and distant industrial structures, desolate urban 90s setting'
      ],
      lighting: [
        'direct on-camera flash at full power creating flat harsh illumination with red-eye potential, 90s snapshot-grunge fashion-photography signature',
        'single bare tungsten bulb hanging in frame providing warm practical light with extreme falloff and visible filament, anti-beauty 90s editorial',
        'overcast flat ambient with no direction, diffused and grey, anti-dramatic naturalism matching 90s heroin-chic photography aesthetic'
      ],
      shadows: [
        'flash-flat: no shadows visible, direct frontal flash eliminating all depth, snapshot-aesthetic 90s anti-fashion statement',
        'harsh single-bulb shadow behind subject on wall, visible and ugly intentionally, anti-glamour shadow as 90s editorial raw-truth element',
        'minimal overcast shadow with no direction, near-shadowless grey ambient, melancholy flat light matching 90s editorial ennui'
      ],
      colors: [
        '90s desaturated palette: faded blacks, washed-out browns, dirty creams, bleached denim — deliberately anti-vivid, anti-80s reaction in color',
        'Tri-X black-and-white emulation for maximum 90s editorial authenticity, rich midtone grain, crushed shadows, blown highlights',
        'cross-processed green-and-yellow color shift for 90s indie-fashion look, deliberate color pollution as anti-beauty aesthetic choice'
      ],
      bokeh: [
        'flash-sharp at f/5.6-8 from direct strobe power, everything in frame rendered crisp and raw, 90s flash-aesthetic clarity',
        'f/1.4-2 for natural-light shots: dreamy shallow focus, subject barely sharp, 90s heroin-chic soft-focus vulnerability',
        'sharp documentary-style at f/5.6, parking lot and chain-link fence fully rendered, environmental storytelling over selective focus'
      ],
      expression: [
        'Kate-Moss vacant beauty: lips parted, eyes distant and unfocused, no muscle engagement, anti-expression as the definitive 90s editorial expression',
        'bored disaffected stare with head tilted to one side, cigarette-mouth tension without the cigarette, 90s model-off-duty ennui',
        'messy laugh caught by flash, eyes squinting, mouth wide, unguarded and raw, anti-posed 90s snapshot-fashion authenticity'
      ],
      pose: [
        'slouched against wall with shoulders rounded, one knee bent, hands in pockets or hanging limply, anti-power-pose 90s nonchalance',
        'sitting on floor with knees drawn up, arms draped over knees, head tilted, oversized garment pooling around the body, 90s waif slouch',
        'standing with weight on one hip, arms crossed loosely over stomach, looking away from camera, casual indifference as 90s editorial stance'
      ],
      action: [
        'walking away from camera with one hand adjusting oversized jacket collar, showing garment from behind in casual departure gesture',
        'running hand through messy unwashed-look hair, disheveling intentionally, the anti-styling gesture as 90s fashion editorial statement',
        'stepping over chain-link fence in combat boots, one leg over, garment stretching and pulling in raw physical movement'
      ],
      retouching: [
        'minimal-to-zero retouching matching 90s anti-beauty editorial standard, dark circles, imperfect skin, the rawness IS the aesthetic',
        'film grain: heavy coarse grain matching 90s pushed-process film, Tri-X at 3200 or HP5 at 6400, grain as primary texture element',
        'color: heavy desaturation or full B&W, if color then deliberately unflattering green cast or cross-process shift, anti-pretty processing'
      ],
      styling: {
        subtle: 'deliberately un-styled with zero visible jewelry, bare face with dark under-eye circles visible and unmoisturized lips, hair messy and unstyled — slept-in texture, greasy roots, or hidden under a beanie, the anti-fashion 90s editorial as the most radical fashion statement',
        balanced: 'minimal 90s accessories — thin choker necklace, single silver ring, small nose stud — anti-glam makeup with smudged dark eyeliner and bare lips, hair in messy undone texture with visible roots, center-parted and lank, or in a deliberately careless low ponytail',
        intense: 'full 90s grunge-editorial — layered thin chokers, multiple silver rings on both hands, chain-link bracelet, visible ear piercings with mismatched studs, heavy smudged black eyeliner with bare pale skin and nude matte lip, dark nail polish chipped intentionally, hair in maximum 90s disarray: bleached ends with dark roots, messy bob, or deliberately tangled bedhead — the complete anti-beauty editorial that defined 90s fashion photography',
      },
      props: ['combat boots', 'chain-link fence', 'motel room venetian blinds']
    },
    {
      name: 'The Film-Noir Homage',
      background: [
        'rain-wet nighttime alley with single overhead lamp creating pool of light, deep shadow everywhere else, classic noir urban mystery',
        'art-deco hotel lobby with marble columns and geometric floor pattern, warm tungsten practical lighting, 1940s-noir glamour setting',
        'smoky jazz club interior with low ceiling and round spotlight on stage, dark intimate atmosphere, vintage noir entertainment venue'
      ],
      lighting: [
        'single hard key from above-left at 60 degrees, deep shadow on opposite side, venetian-blind shadow pattern optional, classic noir low-key lighting',
        'practical tungsten lamp providing warm localized illumination with extreme falloff, face half-lit half-shadow, noir split-light standard',
        'backlit smoke or haze creating volumetric atmosphere, subject rimmed with light, face catching minimal fill from reflected surfaces'
      ],
      shadows: [
        'noir shadow covering 60-70% of frame, subject emerging from darkness, shadow as primary narrative and design element in the composition',
        'venetian-blind horizontal shadow stripes crossing face and garment, the definitive noir visual signature, light trapped in shadow bands',
        'deep black shadows with no fill detail, intentionally crushed for maximum noir contrast, only highlights and specular read as image content'
      ],
      colors: [
        'black-and-white or extreme desaturation with warm sepia undertone, noir demands monochromatic or near-monochromatic treatment',
        'limited warm palette from practical tungsten: amber highlights, brown midtones, black shadows, period-accurate low-color-temperature rendering',
        'silver-gelatin print emulation with rich tonal gradation from pure white to pure black, Zone System precision in grayscale rendering'
      ],
      bokeh: [
        'f/4 with atmospheric smoke or haze creating natural depth separation, noir environment softened through atmosphere not lens blur',
        'sharp at f/5.6 with architectural details of noir setting visible — columns, tile patterns, lamp fixtures — setting establishing the noir world',
        'f/2.8 with nighttime background dissolving to dark bokeh punctuated by streetlamp specular highlights, noir-city atmosphere at night'
      ],
      expression: [
        'femme-fatale enigmatic gaze from shadow, one eye lit and one in darkness, lips slightly parted, unknowable 1940s mystery and allure',
        'hardboiled intensity with narrowed eyes peering through cigarette smoke, face partially obscured, noir-protagonist suspicious surveillance',
        'melancholy beautiful sadness with eyes glistening in the single-source light, chin down, looking up through lashes, vintage noir vulnerability'
      ],
      pose: [
        'leaning against doorframe in shadow with one arm up, body creating sinuous S-curve in the sliver of available light, classic noir silhouette',
        'seated at bar or table with elbow on surface, chin resting on hand, body angled to present garment in the narrow light pool, intimate noir pose',
        'standing under streetlamp with coat collar turned up, head tilted down, face catching light from directly above, lone-figure-in-the-rain noir isolation'
      ],
      action: [
        'applying lipstick in compact mirror under dim light, compact catching and reflecting the single light source, classic noir self-reflection moment',
        'turning to look over shoulder into shadow, catching rim light on profile, mysterious departure gesture through the noir darkness',
        'descending rain-wet staircase with hand on railing, heels clicking suggested by pose, garment flowing downward with the architectural descent'
      ],
      retouching: [
        'noir grade: high contrast with crushed blacks and bright specular highlights, no midtone detail recovery in deep shadows — let the darkness be dark',
        'film grain: heavy silver-gelatin grain matching ISO 400 B&W film pushed two stops, grain as essential texture element of the noir aesthetic',
        'skin: noir glamour standard — slight soft-focus glow from vintage lens emulation, highlight skin luminous, shadow skin invisible, period-appropriate beauty'
      ],
      styling: {
        subtle: 'single vintage piece — art-deco brooch or pearl clip-on earring — classic noir makeup with matte red lip and soft smoky eye, period-accurate pencil brow, hair in vintage waves or pin-curls framing the face in the narrow light',
        balanced: 'vintage noir accessories — pearl earrings, art-deco bracelet, slim cocktail ring — 1940s-accurate makeup with defined red lip, smoky kohl-lined eye, beauty mark, groomed arched brow, hair in polished finger waves or victory rolls partially obscuring one eye for noir mystery',
        intense: 'full noir-homage editorial — statement vintage brooch on lapel, pearl or diamond drop earrings, elbow-length gloves in satin or leather, vintage clutch, full 1940s glamour makeup with perfect matte red lip, heavily defined smoky eye, strong arched brow, beauty mark, hair in elaborate vintage style: Marcel waves, sweeping 1940s updo, or Veronica-Lake peek-a-boo wave covering one eye — the complete noir-cinema femme-fatale look',
      },
      props: ['vintage compact mirror', 'noir-era hat or fedora', 'long cigarette holder (unlit)']
    },
    {
      name: 'The Y2K Digital Revival',
      background: [
        'iridescent holographic studio backdrop catching and refracting studio lights into rainbow shimmer, futuristic Y2K techno-optimism aesthetic',
        'early-2000s minimalist white space with chrome furniture and transparent inflatable chair, period-accurate Y2K interior styling',
        'digital-blue LED wall display with pixelated pattern or matrix-style falling code, Y2K tech-fashion crossover editorial set'
      ],
      lighting: [
        'ring light as primary with no fill for flat Y2K beauty lighting, creating circular catchlights in eyes, early-digital-camera-flash aesthetic at 5500K',
        'cool LED panel key at 6500K daylight-blue creating the blue-shifted digital aesthetic of early-2000s editorial, supplemented by chrome surface reflections',
        'mixed flash and colored LED practical lights creating the high-tech mixed-source look of Y2K club and tech-culture photography'
      ],
      shadows: [
        'flash-flat minimal shadow from ring light or direct flash, digital-era anti-shadow aesthetic, clean and bright throughout',
        'cool-toned shadow from blue LED shifting shadow color, creating futuristic shadow quality unique to the Y2K mixed-tech-light aesthetic',
        'chrome surface reflections creating secondary fill from below and sides, near-shadowless tech-utopian environment'
      ],
      colors: [
        'Y2K palette: chrome silver, iridescent holographic, transparent clear, bubblegum pink, digital blue, acid lime — techno-optimism color vocabulary',
        'digital color: boosted saturation on neon accents, cool blue-shifted overall, highlighting metallic and transparent material properties',
        'early-digital camera color: slightly oversaturated, slightly blue-shifted white balance, the distinct look of early-2000s digital photography'
      ],
      bokeh: [
        'sharp at f/5.6 with holographic background creating its own visual depth through iridescent shimmer, not lens blur, digital-era total sharpness',
        'f/7.1 keeping transparent and chrome props visible and sharp, material properties (transparency, reflection) need resolution to read correctly',
        'deep focus with flash power, entire Y2K set rendered crisp, the curated tech-optimism environment is part of the fashion editorial statement'
      ],
      expression: [
        'wide-eyed digital-future optimism with bright smile and raised brows, exaggerated enthusiasm matching Y2K energy, camera-direct engagement',
        'cool cyber-girl blank stare with glossy parted lips, eyes reflecting ring-light circles, futuristic android-beauty editorial expression',
        'playful pout or duck-face at proto-selfie angle, referencing early-2000s self-portrait culture, deliberately of-the-era expression'
      ],
      pose: [
        'seated in transparent inflatable chair with one leg crossed, arm resting on chrome surface, showcasing metallic and transparent fabric of Y2K garment',
        'standing with hands on chrome table edge, leaning forward slightly, showcasing neckline and shoulder construction of futuristic Y2K top',
        'playful pose with peace sign or hand-frame around face, referencing Y2K photo-booth culture, garment displayed in casual self-portrait posture'
      ],
      action: [
        'reaching for flip phone or transparent tech device in a period-accurate gesture, garment sleeve and arm detail visible in the reaching motion',
        'adjusting visor or tinted mini-sunglasses, quintessential Y2K accessory-interaction gesture showing garment-accessory coordination',
        'spinning in platform shoes with metallic skirt or pants catching light, Y2K material properties displayed in rotational movement'
      ],
      retouching: [
        'early-digital processing: slightly over-sharpened, slightly oversaturated, emulating the look of early Photoshop retouching from the 2000s era',
        'skin: smoother than other vintage eras — Y2K DID have Photoshop and used it aggressively, but maintain pores at close inspection distance',
        'color: boost metallics and iridescents through targeted saturation, ensure holographic and chrome materials shimmer at maximum impact'
      ],
      styling: {
        subtle: 'single Y2K accessory — tinted mini-sunglasses or butterfly hair clip — glossy dewy makeup with lip gloss and subtle shimmer on cheekbones, hair straightened flat-iron smooth with center part or two small face-framing pieces pulled forward, clean Y2K beauty',
        balanced: 'curated Y2K accessories — tinted sunglasses, chunky platform ring, small butterfly clips, and a slim choker — frosted makeup with shimmer highlight, glossy lip in pink or nude, and thin drawn brow, hair in classic Y2K style: straightened with flipped ends, or space buns, or half-up with butterfly clips',
        intense: 'full Y2K editorial — tinted visor sunglasses, layered chokers and chain necklaces, chunky rings on multiple fingers, butterfly clips constellation in hair, platform shoes as statement, frosted-everything makeup with metallic eyeshadow, glossy lip, heavy shimmer highlight on cheekbones and cupid\'s bow, thin penciled brows, hair in maximum Y2K statement: crimped sections, face-framing tendrils, space buns with loose strands, or pin-straight with dramatic side part and rhinestone clips',
      },
      props: ['transparent inflatable furniture', 'flip phone or Y2K tech', 'holographic backdrop panel']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // BRIDAL — Wedding dress as haute couture fashion, garment as hero
  // ═══════════════════════════════════════════════════════════════════════════
  BRIDAL: [
    {
      name: 'The Atelier Studio Portrait',
      background: [
        'bright white studio with full-length windows providing natural light, minimal set with dress form and fabric bolts suggesting couture atelier origin',
        'clean warm-gray infinity cove with subtle floor shadow, isolating the bridal gown as a pure fashion object against controlled backdrop',
        'elegant cream plastered wall with single architectural molding detail, period-appropriate European atelier aesthetic for bridal couture'
      ],
      lighting: [
        'large softbox from 30-45 degrees camera-left at 5500K, close at 2 meters for maximum wrap, fill from camera-right at 2:1, even flattering illumination showing fabric detail',
        'window-simulation panel with sheer diffusion at 5500K, bright and airy bridal-fashion standard, white V-flat fill ensuring shadow side shows lace and bead detail',
        'overhead beauty dish with diffusion sock providing directional but soft key, front fill panel for clamshell, WHITE reads as WHITE under controlled calibrated light'
      ],
      shadows: [
        'soft controlled shadow defining bodice and skirt silhouette without obscuring construction details, shadow density 20-25%, gentle and elegant',
        'minimal shadow from wrap-around soft light, dress construction visible in both lit and shadow zones, no harsh shadow patterns hiding lace or beadwork',
        'subtle floor shadow from dress volume providing grounding and scale, shadow of train extending naturally across studio floor as compositional element'
      ],
      colors: [
        'color-critical bridal accuracy: white must read as white, ivory as ivory, champagne as champagne, blush as blush — 5500K calibrated with gray card, zero color cast',
        'neutral studio palette with dress as sole color element, even slight warm or cool shift on white fabric is a failure — absolute accuracy required',
        'skin tones warm and natural against the white fabric, careful exposure balance between bright white dress and natural skin, highlight rolloff preserved in fabric'
      ],
      bokeh: [
        'f/5.6 to f/8 for fabric detail: lace pattern, beadwork sparkle, embroidery texture all razor-sharp and resolved at zoom-inspection level',
        'f/4 for full-length silhouette with studio background falling to clean soft gradient, overall gown shape as primary subject over individual detail',
        'deep focus f/7.1 keeping atelier props (dress form, fabric bolts) visible as editorial context, bridal-fashion-world environmental storytelling'
      ],
      expression: [
        'fashion-neutral with lips slightly parted, jaw relaxed, direct gaze or 3/4 away, no bridal joy — the expression serves the garment, not the emotion of a wedding',
        'regal composure with chin slightly elevated and eyes downcast at 30 degrees, elegant and poised, the dress transforms the model into fashion sculpture',
        'serene closed-eye moment with face tilted toward light, expression of quiet beauty, garment and subject unified in stillness'
      ],
      pose: [
        'full-length front-facing with arms relaxed at sides, showing complete gown silhouette from neckline through bodice to full skirt and train extension',
        'three-quarter turn presenting side seam and profile silhouette line: neckline curve, bodice fit, hip contour, skirt volume, train length all visible',
        'back view with head turned over shoulder, showing button row or lace-up detail, open-back design, and train construction from the designer\'s intended reveal angle'
      ],
      action: [
        'adjusting veil with one delicate hand, wrist at eye level, showing sleeve or armhole detail during the precise bridal gesture, fabric interaction moment',
        'gathering skirt with one hand preparing to walk, showing fabric weight, inner lining detail, and hand-against-fabric texture contrast',
        'twirling slowly with skirt beginning to fan outward, catching light on beadwork and showing full fabric volume in gentle rotational motion'
      ],
      retouching: [
        'dress: PERFECT — remove all lint, dust, smudges, unintentional wrinkles, ensure white-balance consistency across entire garment, enhance lace sparkle and bead light-catch',
        'skin: clean editorial standard, even complexion, remove temporary blemishes, keep pore texture and natural marks, refined quality without plastic appearance',
        'studio: pristine environment, no dust motes, no baseboard scuffs, the atelier setting must be as perfect as the garment it presents'
      ],
      styling: {
        subtle: 'minimal bridal accessory — single pearl stud earring or tiny diamond — dewy natural bridal makeup with natural radiant skin, soft rose lip, and natural groomed brow, hair in clean bridal style: low chignon or soft waves swept to one side, allowing the gown to be the undisputed hero',
        balanced: 'classic bridal accessories — pearl or diamond drop earrings, delicate tennis bracelet, thin veil pinned at crown — refined bridal makeup with dewy even-tone base, soft rose-toned cheeks and lip, subtle smoky eye definition, hair in polished bridal style: elegant low bun or romantic soft curls with face-framing tendrils',
        intense: 'full bridal-fashion editorial — statement tiara or jeweled headpiece, chandelier pearl-and-diamond earrings, delicate layered necklace, crystal-encrusted bracelet, cathedral-length veil as dramatic fabric element, refined bridal-couture makeup with refined luminous makeup base, contour-highlighted warm rose cheeks, defined eye with soft shimmer and individual lash placement, classic rose lip, hair in elaborate bridal-editorial style: sculpted updo with architectural volume, intricate braided crown, or cascading old-Hollywood waves with jeweled pins',
      },
      props: ['dress form', 'fabric bolts', 'bridal veil']
    },
    {
      name: 'The Cathedral Light Portrait',
      background: [
        'gothic cathedral interior with soaring stone columns, stained-glass windows casting colored light patterns on stone floor, sacred architectural grandeur',
        'historic chapel with arched ceiling and candlelit altar, warm intimate religious architecture as fashion-editorial backdrop',
        'grand stone cloister with repeating arched columns and central garden courtyard, symmetrical architectural frame for bridal-fashion'
      ],
      lighting: [
        'stained-glass window light at mixed color temperatures creating colored-light patches on dress fabric, supplemented by off-camera fill to maintain white accuracy on garment',
        'candlelight and ambient cathedral light providing warm golden base at 3200K, supplemented by diffused strobe at 5500K balanced to preserve dress whiteness',
        'shaft of natural light from high window illuminating subject in single beam, rest of cathedral in atmospheric shadow, divine-light editorial effect on gown'
      ],
      shadows: [
        'architectural shadow from stone columns creating vertical dark bands framing the bride, shadows as compositional structure in the grand space',
        'warm candlelight shadows pooling between architectural elements, soft and golden, creating intimate atmosphere within the grand sacred space',
        'dramatic light-shaft shadow: subject lit in single beam, surrounding cathedral in rich shadow, chiaroscuro effect elevating dress to illuminated sculpture'
      ],
      colors: [
        'stained-glass color spectrum casting jewel tones on white fabric — ruby, sapphire, emerald, gold — color as sacred-light tribute on the gown canvas',
        'warm stone palette: honey limestone, cool gray granite, aged bronze, candlelight amber — dress WHITE maintaining accuracy against warm architectural context',
        'calibrated mixed lighting: flash fill ensures dress reads white despite warm cathedral ambient, dual color temperature creates richness without color-cast failure'
      ],
      bokeh: [
        'f/4 with cathedral background softened to atmospheric grandeur, stone columns as soft vertical anchors, dress sharp and luminous in the foreground',
        'f/5.6 keeping stained glass readable as colored light source, architectural detail contributing to the sacred-fashion narrative',
        'deep focus f/8 making cathedral architecture an equal co-star with gown, sacred space and bridal fashion unified in sharp editorial detail'
      ],
      expression: [
        'reverent stillness with downcast eyes and serene composure, face catching colored window light, expression matching the sacred-space gravitas',
        'quiet fashion-beauty gaze upward toward light source with face illuminated, spiritual meets editorial in the upward-gazing bridal moment',
        'profile view aligned with architectural column, expression hidden except for jawline and lip silhouette, dress and architecture as dual subjects'
      ],
      pose: [
        'standing before altar with veil extended behind catching stained-glass light, train cascading down stone steps, full gown in architectural context',
        'walking slowly down stone corridor with train dragging on flagstone floor, one hand touching column, architectural procession as fashion editorial',
        'kneeling on stone floor with skirt pooled in full circle around knees, overhead light creating halo effect on veil, sacred-fashion sculpture pose'
      ],
      action: [
        'turning in the light shaft with veil catching colored window light and floating in the air movement, stained-glass color projected onto flying fabric',
        'ascending stone staircase with dress cascading behind like a fabric waterfall over steps, one hand on stone railing, architectural ascension moment',
        'touching stained-glass window with fingertips, colored light on hand and dress, intimate connection between sacred architecture and bridal-fashion art'
      ],
      retouching: [
        'dress: maintain absolute white-point accuracy despite colored cathedral light — selectively color-correct dress while preserving warm architectural atmosphere around it',
        'environment: enhance cathedral atmosphere through subtle shadow deepening, but maintain architectural detail in shadow areas, stone texture preserved',
        'skin: natural warmth under mixed cathedral lighting, gently unified across different color-temperature zones, no color-shifting from stained-glass patches'
      ],
      styling: {
        subtle: 'single pearl earring catching cathedral candlelight, soft natural bridal makeup with luminous dewy skin and rose-petal lip, simple veil pinned at crown, hair in understated low twist allowing the sacred architecture and gown to command attention',
        balanced: 'pearl drop earrings and delicate cross or pendant necklace honoring the sacred setting, classic bridal makeup with warm natural radiant skin and soft rose contour, cathedral-length veil as dramatic bridal-fashion element, hair in elegant chignon with soft tendrils catching the stained-glass colored light',
        intense: 'full cathedral-bridal editorial — jeweled headpiece or floral crown with pearl and crystal, statement earrings catching colored window light, delicate necklace, long dramatic veil flowing through the architectural space as a fabric-art element, refined bridal makeup with refined luminous makeup base and warm rose tones, hair in elaborate bridal-editorial updo designed to support the headpiece and interact with the veil, the complete look transforming the cathedral into a haute-couture fashion set',
      },
      props: ['cathedral-length veil', 'candlelit setting', 'stone architectural elements']
    },
    {
      name: 'The Garden Movement Study',
      background: [
        'English formal garden with manicured hedgerow, rose arbor, and gravel path, romantic softness with architectural garden structure',
        'wild-flower meadow at golden hour with waist-high blooms in soft focus, natural romantic backdrop for flowing bridal-gown movement',
        'classical garden with stone balustrade, clipped topiary, and reflecting pool, European estate garden as bridal-fashion editorial setting'
      ],
      lighting: [
        'golden hour natural backlight 20-30 minutes before sunset, warm edge-glow through tulle and sheer fabric, front fill from gold reflector for face and bodice detail',
        'open shade under garden pergola with warm reflected light from sunlit lawn beyond, even flattering illumination on lace and skin',
        'dappled garden light through tree canopy with fill reflector managing contrast, natural romantic light with botanical shadow texture'
      ],
      shadows: [
        'warm golden-hour shadow stretching long across garden lawn, dress train and veil shadow creating additional compositional fabric element on ground',
        'soft open-shade shadow with warm fill from surrounding garden, minimal contrast, dress detail visible from front to back in gentle illumination',
        'organic dappled shadow from garden canopy playing across dress surface, natural light-and-shade pattern adding romantic botanical texture'
      ],
      colors: [
        'garden palette: rose pink, lavender, leaf green, golden stone, sky blue — dress white preserved through careful exposure against colorful floral environment',
        'golden-hour warmth on entire scene with dress white maintained through highlight-rolloff control, warm romantic atmosphere without color-cast on fabric',
        'natural botanical palette: green hedge, multi-color blooms, golden gravel — dress as the designed central color element (white/ivory) against nature\'s palette'
      ],
      bokeh: [
        'f/2.8 with garden background becoming romantic watercolor blur of green and floral color, dress sharp against soft botanical dreamscape',
        'f/4 keeping nearest garden elements (rose arbor, hedge edge) recognizable while far garden dissolves to soft atmospheric background',
        'sharp at f/5.6 with formal garden architecture fully visible as intentional design context for the bridal-fashion editorial narrative'
      ],
      expression: [
        'dreamy soft gaze into middle distance with gentle smile, face catching golden-hour warmth, romantic but fashion-first beauty in the garden light',
        'eyes closed with face tilted toward setting sun, serene golden-hour beauty, the dress catching wind and the expression catching light simultaneously',
        'unguarded mid-movement expression with natural slight smile, caught in the momentum of twirling, genuine joy of fabric and garden and light'
      ],
      pose: [
        'walking through garden with dress train trailing on gravel path, one hand lightly touching hedge, showing gown in natural processional movement',
        'standing at garden balustrade with skirt fanned outward by breeze, full gown silhouette against sky and distant garden, fashion-portrait composition',
        'twirling on garden lawn with dress at full extension, 360-degree skirt radius catching golden-hour light, peak movement study of fabric engineering'
      ],
      action: [
        'running through meadow with dress gathered in one hand, fabric flowing behind, hair and veil streaming, freedom-movement bridal-fashion editorial',
        'reaching up to touch climbing rose on pergola, arm extension showing sleeve detail, dress silhouette elongated in upward reach against garden backdrop',
        'sitting on garden bench with skirt arranged in full display around feet, adjusting shoe or garter, intimate garden moment with gown as the setting'
      ],
      retouching: [
        'dress: perfect white accuracy against warm garden light — selective color correction preserving white/ivory on fabric while allowing warm atmosphere around it',
        'environment: enhance garden beauty but maintain natural character, no over-saturation of flowers, garden is partner not competitor to the gown',
        'skin: warm golden-hour glow preserved naturally, no correction of the beautiful warm light on skin, keep sun-warm blush and natural garden-light luminosity'
      ],
      styling: {
        subtle: 'single fresh flower tucked behind ear as sole accessory connecting bride to garden, natural dewy bridal makeup with sun-kissed warmth and soft rose lip, hair in loose romantic waves flowing naturally with garden breeze',
        balanced: 'fresh floral hair piece with garden-sourced blooms and baby\'s breath, pearl earrings catching golden-hour light, delicate bracelet, romantic bridal makeup with warm natural radiant skin and soft berry lip, hair in romantic half-up with flowing curls and floral pins',
        intense: 'full garden-bridal editorial — elaborate fresh-flower crown or jeweled floral headpiece, pearl and diamond drop earrings, delicate layered necklace, flowing veil with floral-lace edge catching garden light, refined romantic bridal makeup with warm dewy skin, soft rose contour, luminous eye with warm shimmer, petal-pink lip, hair in elaborate romantic style: flowing curls with fresh flowers woven through, or low braided updo with floral cascade — the complete garden-bride editorial merging nature and couture',
      },
      props: ['fresh garden roses', 'trailing veil', 'stone garden balustrade']
    },
    {
      name: 'The Architectural Stone Staircase',
      background: [
        'grand marble staircase with ornate iron railing in historic mansion, warm stone and polished surfaces providing palatial bridal-fashion setting',
        'sweeping curved stone staircase in castle or chateau, dramatic architectural geometry with dress train cascading down multiple steps',
        'modernist concrete spiral staircase with clean lines and minimalist railing, contemporary architectural backdrop for avant-garde bridal fashion'
      ],
      lighting: [
        'natural light from tall stairwell window at 5200K with warm stone-bounce fill, creating even illumination on dress throughout the staircase descent',
        'overhead chandelier at warm 3500K providing practical ambient, supplemented by portable strobe at 5500K balanced to maintain dress-white accuracy',
        'dramatic single window-shaft on landing illuminating subject in pool of light, rest of staircase in atmospheric shadow, theatrical bridal-fashion moment'
      ],
      shadows: [
        'architectural staircase shadow creating geometric pattern on dress surface as subject descends through light-and-shadow zones, intentional graphic element',
        'railing shadow creating horizontal stripe pattern on dress and steps, architectural shadow as compositional texture overlaid on bridal-fabric',
        'warm stone-bounce shadow with soft edges, gentle directional shadow from window, no harsh patterns on dress that would hide construction detail'
      ],
      colors: [
        'warm stone palette: marble cream, iron black, polished wood chestnut, crystal chandelier sparkle — dress white maintained against warm architectural surround',
        'neutral stone environment with dress as sole bright element, architectural palette muted and supportive, white gown drawing the eye immediately',
        'calibrated mixed lighting ensuring dress reads accurately despite warm chandelier ambient, selective color correction on garment preserving true white point'
      ],
      bokeh: [
        'f/4 with upper or lower staircase levels softened, subject on landing in sharp focus, dress train sharp on nearest steps, architectural depth suggesting grandeur',
        'f/5.6 keeping iron railing detail sharp alongside dress lace detail, both architectural and garment craftsmanship rendered at full resolution',
        'deep focus f/8 with entire staircase visible and sharp from top to bottom, architectural scale and gown scale equally represented in the editorial image'
      ],
      expression: [
        'regal downward gaze as if descending to a ceremony, chin neutral, expression composed and fashion-elegant, the staircase-descent as editorial narrative',
        'hand on railing with eyes looking toward camera at landing, slight elegant smile, pause mid-descent as if posing for a society-portrait at the grand staircase',
        'profile view looking upward at chandelier or window, dress cascading below on steps, facial expression of architectural awe serving the editorial grandeur'
      ],
      pose: [
        'mid-descent with one hand on ornate railing, dress train cascading down 4-6 steps behind, body at three-quarter angle showing gown silhouette against staircase geometry',
        'standing on landing with dress pooled around feet on the step, facing camera, full frontal gown presentation framed by the staircase architecture',
        'seated on stone step with dress arranged across multiple stairs, looking upward, showing gown from above as it spills down the architectural grade'
      ],
      action: [
        'descending slowly with train flowing behind like a fabric river down the stairs, each step revealing more train length, architectural-fabric cascade moment',
        'pausing at landing to gather skirt, one hand lifting fabric showing lining and construction, practical gesture revealing design detail on the grand stage',
        'turning at the curve of a spiral staircase, dress wrapping around the architectural curve, fabric following the building\'s geometry in a unified spiral'
      ],
      retouching: [
        'dress: perfect against warm architectural light — selective white-point correction, enhance lace and bead sparkle where chandelier or window light catches detail',
        'architecture: preserve stone texture, iron patina, marble veining — the building is the co-star, its craftsmanship partners with the garment\'s craftsmanship',
        'skin: natural under mixed architectural lighting, gentle unification across warm and cool zones, editorial bridal beauty in the grand-architecture context'
      ],
      styling: {
        subtle: 'one elegant pearl or diamond earring catching the chandelier light, natural luminous bridal makeup with soft warm tones, hair in simple elegant twist or low bun allowing the neckline and staircase to frame the face — the architecture and gown are the statement',
        balanced: 'classic bridal jewelry — pearl drop earrings and delicate bracelet catching light at each step, refined bridal makeup with even-tone base and rose-warm contour, simple veil pinned at crown, hair in polished low chignon with soft face-framing pieces, elegant staircase-portrait styling',
        intense: 'full architectural-bridal editorial — tiara or crystal headpiece reflecting chandelier light, statement drop earrings, delicate necklace, long dramatic veil trailing behind on stairs alongside the train as dual fabric cascade, refined bridal-couture makeup with refined luminous makeup base and contour-highlighted warm features, hair in elaborate updo designed for the staircase reveal moment — front-facing perfection at the landing plus dramatic silhouette during the descent',
      },
      props: ['ornate iron railing', 'chandelier above', 'marble or stone staircase']
    },
    {
      name: 'The Backlit Veil Drama',
      background: [
        'minimalist white studio with single large backlight source, veil and sheer fabric glowing with transmitted light, pure fabric-focus editorial setting',
        'arched window in stone wall with golden-hour light streaming through, silhouette-and-transparency bridal-fashion drama',
        'open field at sunset with horizon line low in frame, dress and veil silhouetted against golden-to-violet gradient sky, epic bridal-fashion landscape'
      ],
      lighting: [
        'backlight at 1 stop over key from directly behind subject, creating luminous glow through veil, tulle, lace, and organza, revealing fabric structure through transmitted light',
        'golden-hour sun as backlight with veil becoming a glowing translucent screen of fabric pattern, front fill from gold reflector at -2 stops preserving face and bodice detail',
        'studio backlight panel at full power with front key at -1.5 stops, calibrated to make sheer fabric glow while maintaining garment detail on the lit side'
      ],
      shadows: [
        'front shadow from backlighting creating silhouette quality on camera-facing side, fill manages shadow to show bodice detail while preserving dramatic backlit glow on fabric',
        'lacework shadow pattern visible THROUGH sheer backlit fabric, dress casting its own lace-shadow onto the skin beneath — shadow as design revelation',
        'golden-hour shadow stretching toward camera, long and warm, dress and veil shadow creating extended fabric silhouette on the ground plane'
      ],
      colors: [
        'backlit fabric revealing the true color and transparency of each material layer — tulle glows warm white, lace casts pattern-shadows, beads create light-scatter points',
        'golden-hour warmth permeating all sheer fabric, warm amber light filtering through white material creating luminous warmth, dress becomes a light-diffusing element',
        'controlled studio backlight keeping fabric pure white while environmental light adds atmosphere, selective color management preserving garment accuracy'
      ],
      bokeh: [
        'f/2.8 with veil closest to camera in soft focus creating ethereal foreground curtain, face and bodice sharp behind the veil haze, romantic depth layering',
        'f/4 with open-field background softened to golden gradient, dress and veil sharp and luminous against soft warm landscape',
        'sharp at f/5.6 with backlit veil and dress at full detail, every lace hole and tulle grid visible as light passes through the fabric structure'
      ],
      expression: [
        'ethereal stillness through veil with soft-focus expression, face visible but dream-like behind translucent fabric, the veil as a beauty diffusion filter',
        'profile silhouette against bright backlight with expression visible only as a delicate chin-and-lip contour, the outline IS the portrait',
        'face turning into backlight with eyes closed, veil lifting in breeze, expression of serene transcendence as light pours through the fabric'
      ],
      pose: [
        'standing directly before backlight source with veil extended full-length, silhouette and transparency layers visible simultaneously, fabric-architecture editorial',
        'walking toward camera through hanging veil, hands parting fabric, face emerging from translucent textile cloud, bridal-fashion emergence moment',
        'spinning with veil wrapping and unwrapping around body, backlight catching each layer as it separates and overlaps, movement-and-light fabric study'
      ],
      action: [
        'veil caught by wind and extended to full dramatic length behind and above, backlight illuminating every fold and wrinkle in the airborne fabric',
        '"fluff and run" — assistant lifts and releases dress train off-camera, air inflating under skirt and veil creating ethereal floating moment in backlight',
        'hands reaching up through veil, fingers separating layers of tulle, backlight silhouetting the hand-through-fabric gesture, tactile textile drama'
      ],
      retouching: [
        'fabric transparency accuracy: maintain the true light-transmission characteristics of each material (tulle vs lace vs organza) as revealed by backlighting',
        'backlight management: preserve highlight detail in brightest fabric zones while maintaining rich glow, no blown-out-white on luminous areas',
        'skin through fabric: where skin is visible through sheer material, maintain skin texture and warmth, the fabric-over-skin layers create the beauty'
      ],
      styling: {
        subtle: 'no accessories visible — the veil itself IS the accessory and the hero, dewy luminous bridal skin glowing in the backlight, minimal makeup with emphasis on lip contour visible through the veil, hair loose and flowing to interact with the veil fabric in movement',
        balanced: 'veil-compatible hair accessory — delicate crystal comb or pearl pins securing veil to hair, small earrings catching backlight through the translucent fabric, soft luminous bridal makeup with warm rose tones, hair in romantic style that supports and displays the veil: half-up with cascading curls or low loose bun',
        intense: 'full veil-drama bridal editorial — elaborate veil attachment piece (crystal crown, pearl-beaded headband, or jeweled comb) as the anchor for the dramatic veil fabric, statement earrings visible as silhouette through the translucent veil, refined bridal makeup with natural radiant skin that glows in the backlight, hair in elaborate style designed to be seen THROUGH the veil — architectural updo or dramatic curls creating visible texture through the translucent fabric layers',
      },
      props: ['cathedral-length veil', 'tulle panels', 'wind machine for fabric lift']
    },
    {
      name: 'The Detail Macro Close-Up',
      background: [
        'tight macro crop where the dress fabric itself IS the background, beadwork and lace filling the entire frame as textile landscape',
        'soft-focus gown body providing context behind sharp macro zone of lace applique, bodice button row, or embroidered detail',
        'hands against dress fabric at macro scale, skin texture against textile texture creating a contrast study of organic and constructed surfaces'
      ],
      lighting: [
        'focused LED snoot at 5500K from 90-degree side angle revealing depth of lace applique, bead height, and embroidery relief through raking cross-light',
        'ring light at close distance for even macro illumination supplemented by small strip light at 45 degrees for texture-defining shadow detail',
        'natural window light from 60 degrees camera-left with close white-card fill, creating gentle directional macro light showing textile depth and dimension'
      ],
      shadows: [
        'micro-shadow from raking side-light defining each bead height, each lace-hole depth, each embroidery thread direction — shadow as texture-revelation tool',
        'gentle directional shadow across button row showing three-dimensional button-and-loop construction, shadow information is design information',
        'minimal even shadow from ring-light macro setup, with texture-defining accent from strip light adding the shadow dimension to the flat-lit base'
      ],
      colors: [
        'absolute fabric-color accuracy at macro scale: each bead color, each thread tone, each lace shade rendered to swatch-match commercial fidelity',
        'white-on-white detail: distinguishing between multiple white materials (satin body, lace overlay, tulle layer, pearl bead) through subtle tonal accuracy',
        'skin-and-fabric macro: accurate rendering of both skin tone and fabric tone where hands interact with dress detail, dual-surface color precision'
      ],
      bokeh: [
        'macro at f/5.6 to f/8 with focus-stacked sharpness across the detail zone, every thread intersection and bead facet resolved at maximum textile clarity',
        'selective macro at f/4 focusing on specific detail (single button, one lace flower, pearl cluster) with surrounding textile in soft focus providing context',
        'deep macro f/7.1 keeping the full detail zone sharp — an entire row of buttons, a complete lace motif, a section of beaded embroidery — all at maximum resolution'
      ],
      expression: [
        'face not visible or secondary at extreme macro crop, the textile detail IS the subject and portrait of the dress itself',
        'partial jawline or lip visible at soft-focus frame edge providing human scale context for the macro textile landscape',
        'fingers interacting with fabric at macro scale — touching, adjusting, revealing — hands as the expressive element in the detail close-up'
      ],
      pose: [
        'hand adjusting bodice lace with thumb and forefinger, showing human-fabric interaction at macro scale, elegant fingers against intricate textile',
        'standing still with camera at specific detail height — neckline, waistline, hemline — body as display structure for the macro textile subject',
        'button-row close-up with fingers on one button mid-fastening, showing button-and-loop or hook-and-eye construction at intimate working distance'
      ],
      action: [
        'fingers tracing lace pattern, following the design motif with a delicate touch, the journey of the finger drawing the eye through the textile design',
        'pinching and lifting fabric edge to reveal layered construction — tulle over satin over lining — the architecture of the gown visible in cross-section',
        'thread-and-needle in frame for hand-finishing detail, showing the artisanal hand-sewn quality of couture bridal construction at working distance'
      ],
      retouching: [
        'textile: absolute zero smoothing or texture reduction, every thread count, every bead facet, every lace-hole must be pixel-sharp authentic detail',
        'hands: natural skin texture at macro distance, clean nails, visible pores, the hands are real human elements interacting with the constructed textile',
        'dust and fiber: remove any stray fibers or dust particles that are not part of the intended textile, lint and debris contaminate the detail study'
      ],
      styling: {
        subtle: 'hands bare and clean with short natural nails, no polish or rings, nothing competing with the textile detail — the dress macro IS the complete visual content',
        balanced: 'nails with clear coat for polished appearance at macro scale, one thin wedding band visible on ring finger providing bridal-context narrative, clean cuticles and moisturized hands for beautiful hand-against-fabric contrast',
        intense: 'bridal manicure in soft pink or French-tip visible at macro scale, wedding band and engagement ring on ring finger telling the story, delicate bracelet at wrist edge of frame catching detail-light, hands prepared as editorial-quality supporting elements to the textile hero at macro distance',
      },
      props: ['dress form pin cushion', 'hand-sewing needle and thread', 'magnifying glass']
    }
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // DEFAULT — Versatile fashion, applicable when derivative is unspecified
  // ═══════════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Studio Classic',
      background: [
        'clean infinity cove in warm white with subtle floor-shadow gradient providing depth and grounding',
        'mid-gray seamless studio backdrop with no texture, allowing garment to be sole visual element',
        'off-white studio wall with visible baseboard edge providing architectural anchor at bottom of frame'
      ],
      lighting: [
        'dual softbox at 45-degree angles with overhead hair light, balanced 2:1 ratio, 5500K, industry-standard fashion studio setup',
        'beauty dish key overhead at 30 degrees with silver reflector below for clamshell fill, flattering face-and-garment balanced light',
        'large octabox camera-left with negative fill card camera-right for controlled shadow, fashion standard single-key editorial'
      ],
      shadows: [
        'controlled directional shadow at 40-degree angle camera-left, density 30%, providing garment dimension without distraction',
        'open clamshell shadow with luminous fill, minimal shadow depth, even lighting showing garment detail comprehensively',
        'negative-fill shadow on camera-right adding editorial depth, deeper shadow ratio 3:1, creating fashion-forward contrast'
      ],
      colors: [
        'neutral studio palette allowing garment true-color rendering, white balance locked at 5500K for fabric accuracy',
        'slight warm grade +2R applied to skin tones only, garment colors untouched and accurate for commercial use',
        'clean commercial color: no environmental cast, garment colors render as per physical fabric swatch reference'
      ],
      bokeh: [
        'f/5.6 standard studio depth, subject sharp throughout, clean background rendering with no blur circles or distracting elements',
        'f/7.1 deep focus ensuring entire garment sharp from collar through accessories to shoes, studio standard clarity',
        'f/4 with background falling to smooth gradient, slight environmental softening while garment remains razor-sharp'
      ],
      expression: [
        'versatile commercial expression: approachable direct gaze with slight natural smile, universally suitable for brand use',
        'editorial neutral: composed serious expression with parted lips, suitable for fashion magazine or premium brand campaign',
        'warm engaging smile with slight head tilt, friendly and aspirational, adaptable across brand positioning and platform'
      ],
      pose: [
        'classic three-quarter contrapposto with weight on back leg, near hand on hip, standard fashion-model pose showing full silhouette',
        'straight-on with slight hip pop, arms relaxed at sides, clean pose showing garment front construction and fit',
        'walking-toward-camera with slight arm swing, natural stride showing fabric movement and everyday-wear drape'
      ],
      action: [
        'adjusting jacket lapel or collar while looking off-camera at 45 degrees, natural garment-interaction editorial moment',
        'running fingers through hair while turning, creating motion in both hair and garment, dynamic fashion-standard movement',
        'hands in pockets with shoulders slightly forward, casual confident gesture, versatile across fashion categories'
      ],
      retouching: [
        'standard fashion retouching: frequency separation for color even-ness only, preserve all skin texture and pores, remove temporary blemishes',
        'garment: lint and thread removal, correct unintentional creases, preserve all textile texture, accurate color rendering in final',
        'clean professional: industry-standard post-production, not over-retouched, real human wearing real clothes in competent photography'
      ],
      styling: {
        subtle: 'clean natural styling — no visible accessories, fresh natural skin with invisible tinted moisturizer and groomed brows, hair neatly styled in simple classic shape that does not distract from the garment in the studio environment',
        balanced: 'simple coordinated accessories — thin necklace, small earrings, clean watch — fresh polished makeup with even skin tone and softly defined features, hair styled in classic versatile fashion-standard shape with natural movement and professional finish',
        intense: 'complete styled editorial look — quality coordinated jewelry set with earrings necklace and bracelet, visible belt or shoes if full-length, refined editorial makeup with refined skin defined brows and soft lip color, professionally blow-dried hair with volume and editorial polish suitable for both commercial and editorial use across platforms',
      },
      props: ['minimal — garment is the focus']
    },
    {
      name: 'The Urban Street Location',
      background: [
        'clean city sidewalk with neutral building facade, minimal signage, providing generic urban context without geographic specificity',
        'architectural walkway with geometric lines and even pavement, modern urban environment suggesting cosmopolitan lifestyle',
        'cafe-lined boulevard with out-of-focus pedestrians, establishing urban-life context without dominating the fashion story'
      ],
      lighting: [
        'open shade on city sidewalk providing even soft illumination, supplemented by reflector for consistent face fill, controlled location light',
        'overcast urban ambient at 5800K, flat even daylight ideal for showing garment detail without harsh shadow or highlight clipping',
        'golden-hour warm directional light filtering between buildings, creating editorial warmth on face and fabric in urban context'
      ],
      shadows: [
        'open-shade minimal shadow with building-bounce fill, garment self-shadow only providing volume information, no harsh cast shadow',
        'overcast flat shadow, directionless, allowing garment to be primary dimensional element in the frame',
        'golden-hour long shadow creating graphic foreground element, warm-toned shadow adding depth to urban street composition'
      ],
      colors: [
        'urban neutral palette: concrete gray, glass reflection, green foliage accent — garment colors prominent against city neutral',
        'warm urban tones during golden hour: amber pavement, warm building stone, enhanced by directional evening light',
        'cool urban palette on overcast day: steel blue-gray atmosphere, clean and modern, garment providing warmth and color pop'
      ],
      bokeh: [
        'f/4 with urban background identifiable but secondary, city context supporting lifestyle narrative without competing with outfit',
        'f/5.6 keeping street scene partially sharp, establishing urban location while maintaining garment as clear focal point',
        'sharp urban context at f/7.1, street and architecture visible, showing outfit in its natural urban habitat with full environmental detail'
      ],
      expression: [
        'city-walking natural expression, eyes forward, slight pleasant resting face, captured-in-motion authenticity on urban street',
        'looking at phone then glancing up with surprised-recognition expression, candid urban-life moment, natural and unstaged',
        'confident stride expression with direct eye contact toward camera, urban self-assurance, street-level fashion confidence'
      ],
      pose: [
        'mid-stride walking on sidewalk, natural arm swing, one foot forward weight-transferring, showing garment in genuine walking motion',
        'standing at crosswalk waiting, three-quarter turn, hands in jacket pockets, casual urban stance showing outfit in context',
        'leaning against building wall with one shoulder, crossed arms, head tilted, casual urban fashion pose with architectural support'
      ],
      action: [
        'hailing ride or waving to someone across street, arm raised showing sleeve and jacket construction in active urban gesture',
        'checking time on wrist while walking, wrist-turn showing watch and cuff detail, natural city-pace time-awareness moment',
        'stepping over puddle or crack in sidewalk, showing outfit in small-movement context, practical urban wardrobe in action'
      ],
      retouching: [
        'location-standard: match studio retouching level for skin, preserve natural outdoor light quality on face, sun effects authentic',
        'garment: standard cleanup, maintain wind-created fabric behavior, outdoor-wear evidence like slight windblown collar is natural not imperfect',
        'environment: remove extremely distracting elements only (trash, offensive signage), keep urban character authentic'
      ],
      styling: {
        subtle: 'clean everyday urban styling — sunglasses pushed up on head or tucked into collar as sole accessory, natural fresh-faced skin with SPF only, hair in easy urban-life style that moves naturally while walking through the city',
        balanced: 'simple coordinated urban accessories — quality sunglasses, crossbody bag, everyday watch, small earrings — fresh urban makeup with even skin and soft definition that looks natural in outdoor city light, hair in polished-but-effortless city style with natural movement suited to street photography',
        intense: 'complete urban fashion look — designer sunglasses, quality crossbody bag, coordinated watch and jewelry, visible quality shoes, editorial street-style makeup with glowing skin and defined features that photograph well in golden-hour city light, professionally styled hair with volume and texture that captures beautifully against urban architecture and catches the breeze in street-level wind',
      },
      props: ['crossbody bag', 'sunglasses worn or on collar', 'phone in hand']
    },
    {
      name: 'The Window Light Portrait',
      background: [
        'simple interior wall beside large window, neutral paint color, minimal furniture, focus entirely on light quality and garment',
        'loft space with industrial window creating geometric light pattern, exposed brick providing warm texture in background',
        'sheer-curtained studio window creating classic fashion-portrait light, clean wall behind with subtle texture'
      ],
      lighting: [
        'single large window key light at 90 degrees creating classic split-light portrait, ratio 3:1, natural and timeless fashion lighting',
        'window light through sheer diffusion at 45 degrees with foam-core bounce fill, ratio 2:1, flattering and versatile',
        'north-facing window providing cool consistent modeling light, supplemented by warm reflector fill creating subtle dual-temperature on skin'
      ],
      shadows: [
        'classic window-shadow gradient from light to dark across face and garment, painting-like quality, fashion-portrait essential lighting',
        'diffused window shadow through sheer curtain, soft-edged and gradual, shadow density 40% providing depth without severity',
        'split-light shadow covering half the face with smooth gradient transition, editorial window-portrait standard'
      ],
      colors: [
        'window-light color temperature accurate at 5500-6500K depending on sky condition, natural daylight rendering of fabric colors',
        'warm bounce-card adding subtle warmth to shadow side while window-lit side remains cool, dual-tone classical fashion portraiture color',
        'neutral interior palette with fabric and skin as sole color elements, clean simple color story driven by garment and light'
      ],
      bokeh: [
        'f/3.5 with interior background softened, window frame and wall providing geometric structure as soft context for sharp subject',
        'f/4.5 with architectural interior elements providing depth context, window and wall in gentle soft focus behind sharp subject',
        'f/5.6 keeping window frame and architectural details readable, clean interior establishing location without blur distortion'
      ],
      expression: [
        'gazing toward window light with contemplative softened expression, face half-illuminated, classic fashion-portrait mood',
        'turning from window toward camera, caught in transition between looking at light and at viewer, intimate connection moment',
        'looking directly at camera with window light sculpting face, composed and present, classic fashion-portrait eye contact'
      ],
      pose: [
        'standing beside window with shoulder leaning on frame, body in three-quarter, window light wrapping around garment creating edge definition',
        'seated on window ledge with one knee drawn up, garment draping naturally over seated form, intimate window-portrait pose',
        'standing in window-light pathway with arms relaxed, letting light and shadow create the dimension rather than dynamic posing'
      ],
      action: [
        'reaching to adjust sheer curtain, arm creating diagonal line through window light, showing sleeve and hand detail in luminous light',
        'buttoning jacket while standing in window light, hands in illuminated zone, garment closure detail highlighted by directional light',
        'turning body slowly from profile to three-quarter, garment catching light at changing angles, fabric interaction with directional illumination'
      ],
      retouching: [
        'window-portrait skin: preserve how natural light reveals real skin texture, do not fill shadows that create the portrait dimension',
        'garment: show how fabric responds to single-source directional light — sheen on lit side, matte in shadow, true textile behavior',
        'light quality: do not artificially fill shadows in post, the natural falloff from window light IS the aesthetic, preserve it'
      ],
      styling: {
        subtle: 'window-portrait minimalism — no visible accessories, clean dewy skin catching the beautiful directional window light with minimal base only, hair falling naturally and interacting with the single-source light creating highlights and shadow in the strands',
        balanced: 'simple elegant accessories — small earrings catching window light, delicate chain necklace, soft fresh makeup with natural radiant skin that responds beautifully to the directional window illumination, hair styled in natural waves or smooth fall that plays with the light-to-shadow transition across the face and body',
        intense: 'refined portrait styling — quality earrings and necklace positioned to catch and reflect the directional window light creating small light-points on the shadow side, editorial makeup with refined skin that uses the window light to define cheekbones and jawline naturally, professionally styled hair arranged to interact dramatically with the split-light window illumination creating beautiful highlight-shadow interplay',
      },
      props: ['sheer curtain', 'simple wooden chair', 'ceramic vase on sill']
    },
    {
      name: 'The Seasonal Outdoor',
      background: [
        'autumn tree-lined avenue with golden-orange canopy overhead, fallen leaves on path, warm seasonal outdoor setting',
        'spring garden in full bloom with cherry blossoms or wisteria, soft pink-white floral backdrop for seasonal collection',
        'summer coastal path with dry grass and distant ocean, clear blue sky, open-air warm-season environment'
      ],
      lighting: [
        'filtered tree-canopy light creating dappled warm patches in autumn, golden-hour supplement from low sun angle behind trees',
        'overcast spring light at 6000K providing soft even illumination, cherry-blossom petal reflections adding subtle pink fill',
        'bright summer sun at 30 degrees with gold-reflector fill, warm high-key outdoor lighting, seasonal brightness'
      ],
      shadows: [
        'autumn dappled tree shadow creating organic warm-cool pattern across subject, seasonal natural lighting character',
        'spring overcast minimal shadow, cherry-blossom canopy providing gentle diffusion, open and airy shadow quality',
        'summer directional shadow from clear-sky sun, offset by reflector fill, warm-toned shadow matching seasonal brightness'
      ],
      colors: [
        'autumn palette: golden oak, russet, burgundy, forest green — seasonal environment harmonizing with fall collection colors',
        'spring palette: cherry-blossom pink, fresh green, white, pale blue sky — light seasonal color supporting collection mood',
        'summer palette: ocean blue, sand gold, grass green, clear sky — bright warm seasonal color supporting warm-weather collection'
      ],
      bokeh: [
        'f/4 with autumn foliage becoming warm golden circular bokeh, seasonal atmosphere at maximum, garment sharp against seasonal blur',
        'f/5.6 with spring blossoms and garden structure partially sharp, seasonal setting readable and contributing to collection narrative',
        'sharp at f/7.1, coastal landscape and summer environment fully rendered, seasonal location as equal storytelling partner with garment'
      ],
      expression: [
        'seasonal joy: autumn contentment with warm closed-lip smile, enjoying the season, wrapped in appropriate clothing',
        'spring renewal: bright open smile with fresh energy, eyes catching new-season light, optimistic seasonal expression',
        'summer ease: relaxed squinting smile in bright light, casual warm-season comfort, effortless seasonal confidence'
      ],
      pose: [
        'walking on autumn-leaf-covered path, scarf trailing, coat open showing layers, seasonal stroll showing cold-weather outfit',
        'standing in spring garden with head slightly tilted, hair catching breeze and petal drift, seasonal lightness in pose',
        'leaning on wooden fence or railing overlooking summer coastal view, relaxed seasonal vacation pose showing warm-weather outfit'
      ],
      action: [
        'catching falling autumn leaf, hand extended upward, coat sleeve and layering visible, seasonal interaction with nature',
        'spinning under cherry blossom tree, dress flaring outward, petals dislodged and floating, spring-joy editorial moment',
        'walking barefoot on coastal path with sandals in hand, summer freedom gesture, outfit shown in vacation-movement context'
      ],
      retouching: [
        'seasonal-authentic skin: autumn wind-roughed, spring allergy-flushed, summer sun-kissed — season marks the wearer, preserve it',
        'garment: show seasonal wear behavior — autumn layers with natural bulk, spring fabrics catching breeze, summer linen creasing',
        'environment: enhance seasonal color saturation modestly (+5-8%), amplify the seasonal atmosphere without crossing into unreality'
      ],
      styling: {
        subtle: 'clean seasonal-appropriate natural styling — season-matched scarf or hat as sole accessory, fresh natural skin with season-appropriate SPF or moisturizer, hair in easy natural style that responds to seasonal conditions — windblown in autumn, loose in spring, sun-lightened in summer',
        balanced: 'simple coordinated seasonal accessories — autumn scarf with small earrings, spring floral tote with delicate bracelet, summer straw hat with layered necklaces — fresh seasonal makeup with warm autumn bronzer or spring-fresh dewy base or summer sun-kissed glow, hair styled seasonally with natural texture and movement suited to the outdoor environment',
        intense: 'complete seasonal fashion look — full accessory coordination with season-themed pieces (autumn leather gloves and statement scarf, spring printed silk scarf and botanical jewelry, summer woven bag and shell earrings), editorial seasonal makeup with defined features and season-appropriate color palette, professionally styled hair that captures the seasonal narrative beautifully — rich autumn waves, fresh spring volume, effortless summer beach texture',
      },
      props: ['autumn scarf', 'spring floral tote', 'summer straw hat', 'seasonal beverage in hand']
    },
    {
      name: 'The Movement and Fabric',
      background: [
        'clean studio floor with subtle reflection, simple backdrop allowing all attention on fabric movement and body dynamics',
        'wind-machine studio with gray seamless, controlled environment optimized for capturing textile behavior in motion',
        'large open warehouse space with concrete floor and high ceilings, raw space allowing full-body movement and fabric flow'
      ],
      lighting: [
        'high-speed strobe at 1/4000s freeze capability, positioned at 45 degrees, catching every fold and flutter of moving fabric',
        'continuous high-output LED panel for movement pre-visualization with strobe overlay for final freeze, dual-light movement system',
        'cross-lighting from two directions catching fabric texture on both sides of moving material, dimensional movement illumination'
      ],
      shadows: [
        'motion-frozen shadow on studio floor showing dynamic body position, shadow itself becoming graphic movement-trace element',
        'dual-shadow from cross-lighting creating parallel shadow-traces on floor, geometric movement documentation in shadow form',
        'minimal shadow from overhead-dominant light, focus entirely on garment movement without shadow distraction on floor'
      ],
      colors: [
        'neutral studio environment, garment color as sole chromatic element, fabric hue and saturation visible in motion-blur and freeze zones',
        'clean backdrop allowing sheer-fabric transparency to show against light, color-through-material effect visible in motion',
        'studio gray allowing every tonal value in moving fabric to read clearly, from deep shadow in compressed folds to bright on stretched surfaces'
      ],
      bokeh: [
        'f/8 deep focus ensuring entire moving garment is sharp from closest approaching edge to farthest receding flow, full-freeze clarity',
        'f/5.6 with intentional motion-blur on garment extremities while body core is sharp, showing speed and direction of fabric movement',
        'f/4 creating slight depth between near and far fabric edges, adding dimensional depth to frozen-movement capture'
      ],
      expression: [
        'movement-ecstasy with closed eyes and open mouth mid-breath, face showing the physical sensation of dancing in beautiful clothing',
        'fierce concentration during controlled spin, eyes locked on spot for balance, athletic discipline in fashion-movement context',
        'joyful abandon with natural laugh, hair flying, expression unrehearsed and genuine during free movement in garment'
      ],
      pose: [
        'mid-spin with arms extended creating centrifugal fabric spread, skirt or coat flaring outward into full circle of material',
        'jump at apex with knees bent, garment suspended in momentary weightlessness, fabric shape frozen at peak of trajectory',
        'deep forward lunge with back fabric streaming behind, aggressive movement pose showing garment performance under stress'
      ],
      action: [
        'full-speed spin frozen by strobe, fabric in maximum centrifugal extension, material forming sculptural shape around body',
        'jump-and-twist with garment catching air and body rotating, every textile layer separated and visible in frozen flight',
        'running across frame with long coat or dress trailing, fabric creating stream of material behind frozen-mid-sprint body'
      ],
      retouching: [
        'motion integrity: do not smooth or alter fabric movement-shape, the physics of textile in motion is the entire editorial point',
        'preserve motion-blur where present on fabric edges, do not sharpen intentional movement-softness, it shows speed and flow',
        'skin in motion: sweat, flushed exertion, disheveled hair — the physical reality of movement is authenticity, not imperfection'
      ],
      styling: {
        subtle: 'movement-appropriate minimalism — no accessories that could fly off or create unwanted motion artifacts, clean bare skin with matte base to handle perspiration from movement, hair secured but with deliberate free sections designed to create beautiful motion trails during spins and jumps',
        balanced: 'simple secure accessories that move with the body — small fitted earrings, thin secure bracelet, nothing dangling or loose — fresh motion-proof makeup with mattified base that handles exertion, hair in dynamic movement-ready style with intentional flow sections styled for maximum fabric-and-hair motion synergy',
        intense: 'movement-choreographed editorial styling — secure but visible jewelry creating light-trail effects during motion capture, fitted rings catching strobe light during hand movements, editorial movement-proof makeup with defined features visible through dynamic poses, hair professionally styled in sections designed for dramatic movement — some secured for face clarity, others flowing freely to create parallel fabric-and-hair motion patterns captured by high-speed strobe',
      },
      props: ['wind machine', 'flowing fabric panels', 'theatrical fan for controlled air direction']
    },
    {
      name: 'The Backstage Runway',
      background: [
        'fashion-week backstage chaos: clothing racks, makeup stations, monitors showing runway feed, controlled pandemonium',
        'runway stage from backstage perspective: curtain edge, floor tape marks, LED panel wall visible from behind, anticipation space',
        'model prep area with full-length mirrors, garment bags, steamers, stylists tools scattered, pre-show energy environment'
      ],
      lighting: [
        'harsh backstage fluorescent mixed with makeup-mirror ring-light bounce, unfiltered multi-source practical backstage lighting',
        'runway LED wall spill from stage bleeding backstage through curtain gap, creating dramatic colored ambient from show lighting',
        'makeup-station bulb-surround mirror providing beauty lighting in otherwise harsh backstage environment, practical source as fashion light'
      ],
      shadows: [
        'chaotic multi-source backstage shadow from competing fluorescent tubes and mirror lights, complex uncontrolled shadow character',
        'dramatic curtain-gap light creating sharp slash of runway-LED color across backstage space, dividing light and shadow cinematically',
        'makeup-mirror surround creating wrap-around shadowless zone on face with harsh shadow falloff beyond mirror-light reach'
      ],
      colors: [
        'backstage mixed: fluorescent green-cast on walls, warm tungsten on makeup mirrors, LED color-spill from stage, authentic multi-temp chaos',
        'garment-rack color explosion: visible collection hanging on rails providing dense textile-color background, fashion-insider environment',
        'black-and-backstage palette: dark curtains, black floor, metal racks, with garments providing all color in controlled-chaos setting'
      ],
      bokeh: [
        'f/2.8 with backstage chaos softened to atmospheric blur, identifying environment without detail-overload, insider atmosphere',
        'f/4 with clothing racks and other models as identifiable-but-soft background, backstage social context preserved',
        'sharp at f/5.6, documenting backstage reality: every hanger, steamer, call-sheet visible, fashion-documentary editorial approach'
      ],
      expression: [
        'pre-runway focus with distant stare, mentally preparing for walk, tension and concentration visible, backstage emotional reality',
        'backstage candid mid-laugh between models, genuine connection moment before show, human reality behind fashion-industry facade',
        'caught-adjusting in mirror with concentration face, checking outfit details one final time before runway call, self-assessment moment'
      ],
      pose: [
        'standing at curtain edge about to step onto runway, one hand pulling curtain aside, body in transition between backstage and stage',
        'sitting in makeup chair with half-done makeup, outfit already on, showing garment in backstage prep context, behind-scenes reality',
        'walking through backstage corridor in heels, garment bag slung over arm, purposeful backstage-transit stride showing outfit in motion'
      ],
      action: [
        'dresser zipping garment on model from behind, hands-on backstage dressing moment, showing garment construction and closure detail',
        'applying final touch of hairspray with mirror reflection showing full outfit, pre-runway styling final-moment captured',
        'checking phone for lineup position while waiting at curtain, contemporary backstage reality, outfit in waiting-mode context'
      ],
      retouching: [
        'zero retouching: backstage is raw documentary, every imperfection is insider authenticity — pins on garment, tape on shoes, all real',
        'preserve backstage lighting quality: harsh fluorescent on skin is authentic, do not correct color temperature to studio standard',
        'fashion-documentary: this is journalism not advertising, reality of the industry is the editorial value, preserve every authentic detail'
      ],
      styling: {
        subtle: 'backstage-authentic zero-added styling — show accessories as assigned by the designer still being put on or adjusted, half-applied runway makeup in progress with visible makeup-artist tools and product on face, hair in mid-styling state with clips and pins still visible from the styling team',
        balanced: 'backstage-transition styling — runway accessories partially on with some still in hand being put in place, runway makeup 80% complete with final touches being applied by visible makeup-artist hand, hair nearly show-ready with one final adjustment being made by stylist, capturing the process-to-product transformation moment',
        intense: 'full runway-ready backstage moment — complete show accessories and jewelry in place for the walk, full runway makeup finished and set by backstage team in show-specific editorial concept, hair fully styled in designer-directed show look, model fully dressed and styled but still backstage — the anticipation moment of complete preparation before curtain-step, every element of the show look visible in the raw backstage-documentary environment',
      },
      props: ['garment bag', 'steamer', 'backstage access lanyard', 'lineup card', 'hair styling tools']
    }
  ]
};
