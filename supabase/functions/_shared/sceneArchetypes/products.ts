import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * PRODUCTS SCENE ARCHETYPES v12.0
 * ════════════════════════════════════════════════════════════════════════════
 * 9 derivatives x 6 archetypes + DEFAULT 6 = 60 complete product scene packages.
 *
 * PRODUCT-specific vocabulary:
 *   expression = Hero Angle (front-facing, 3/4, top-down, etc.)
 *   pose       = Staging (surface, float, context placement)
 *   action     = Hero Moment (condensation, reflection, in-use)
 *   retouching = Color accuracy (deltaE < 2), zero creative grade for ecommerce
 *   shadows    = Shadow anchor grounding, dramatic for luxury, minimal for ecommerce
 *   bokeh      = RARE — sharp environment default unless derivative demands soft
 * ════════════════════════════════════════════════════════════════════════════
 */

export const PRODUCTS_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════
  // ECOMMERCE — clean, conversion-optimized, color-accurate product shots
  // ═══════════════════════════════════════════════════════════════════════
  ECOMMERCE: [
    {
      name: 'The Clean Slate',
      background: [
        'pure white seamless background RGB(255,255,255) with zero gradients',
        'bright white infinity curve studio sweep with no visible horizon line',
        'clean white cyclorama wall with imperceptible floor-to-wall transition',
      ],
      lighting: [
        'dual softbox 45-degree key and fill at 1:1.5 ratio for even illumination with no hotspots',
        'overhead strip softbox with frontal fill card for shadowless product lighting',
        'ring light diffused through silk for perfectly even wrap-around illumination on small products',
      ],
      shadows: [
        'contact shadow only — thin dark line directly beneath product base for grounding, no cast shadow',
        'minimal drop shadow 2-3px soft edge directly under product for subtle depth without distraction',
        'zero visible shadow — completely shadowless Amazon-style pure white isolation',
      ],
      colors: [
        'absolute color accuracy deltaE below 2, no white balance shift, neutral 5500K rendering',
        'true-to-life product colors with calibrated white point D65, no saturation boost',
        'faithful color reproduction with clean whites at 250-255 RGB, no color cast on background',
      ],
      bokeh: [
        'no bokeh — full depth of field f/11 to f/16 with every surface detail sharp',
        'infinite depth of field — entire product razor-sharp from front label to rear edge',
        'complete sharpness across product — f/13 minimum aperture with focus stacking if needed',
      ],
      expression: [
        'front-facing hero angle with label and branding fully visible and legible',
        'straight-on product face showing primary selling features and text at eye level',
        'centered front view with packaging design elements sharp and readable',
      ],
      pose: [
        'centered on pure white surface with equal negative space on all sides for marketplace crop',
        'floating on white — product isolated with clean edges for automatic background removal',
        'upright centered placement on white with 15% padding on all sides for listing compliance',
      ],
      action: [
        'static hero shot — no motion, product at rest in pristine factory-fresh condition',
        'subtle light gradient reflection on glossy surfaces showing material quality',
        'clean specular highlight on product surface revealing texture and finish quality',
      ],
      retouching: [
        'dust and scratch removal only, zero color grading, zero saturation adjustment, deltaE below 2 mandatory',
        'sensor spot cleanup, precise white balance to 5500K neutral, clipping path edges cleaned',
        'background leveled to pure 255 white, product colors untouched, label text sharpened for legibility',
      ],
    },
    {
      name: 'The Marketplace Hero',
      background: [
        'light neutral gray seamless backdrop RGB(240,240,240) for subtle depth separation',
        'off-white studio sweep with barely perceptible warm tone for premium marketplace feel',
        'bright pearl-gray paper backdrop providing clean separation without pure-white flatness',
      ],
      lighting: [
        'main softbox at 60 degrees camera right with bounce fill at 1:2 ratio for gentle dimension',
        'beauty dish overhead with white v-flat fill for rounded product illumination with soft modeling',
        'large octabox key light at 45 degrees with silver reflector fill for crisp detail rendering',
      ],
      shadows: [
        'soft directional shadow falling camera-left at 15% opacity for subtle grounding dimension',
        'gentle cast shadow 5-8px spread at 20% opacity creating natural surface contact',
        'controlled shadow base beneath product with soft falloff providing marketplace-approved depth',
      ],
      colors: [
        'neutral balanced palette with product colors at 100% accuracy and background at clean neutral',
        'calibrated color rendering CRI 98 equivalent with no warmth or coolness added',
        'true product colors against neutral background — no complementary color enhancement',
      ],
      bokeh: [
        'sharp throughout — f/11 for complete depth of field on product with sharp background edge',
        'no background blur needed — infinite focus with clean product silhouette against flat backdrop',
        'full sharpness f/13 — every texture, seam, and surface detail rendered with clarity',
      ],
      expression: [
        '3/4 angle showing product depth and side profile while maintaining label visibility',
        'slight 20-degree rotation from front-facing revealing product dimensionality and build quality',
        'front-facing with minimal 10-degree tilt downward showing top surface and face simultaneously',
      ],
      pose: [
        'standing upright on surface with product casting natural grounding shadow',
        'centered frame placement with product occupying 70-80% of image area for maximum detail',
        'product on subtle matte surface — slight elevation on thin platform for premium positioning',
      ],
      action: [
        'light gradient traveling across product surface highlighting texture and material finish',
        'crisp highlight edge defining product silhouette against background for visual separation',
        'subtle surface reflection on semi-glossy product revealing curvature and craftsmanship',
      ],
      retouching: [
        'dust removal, edge cleanup, background normalized to even tone, product colors calibrated to reference',
        'clipping path refined, stray fibers removed, label text micro-sharpened, color profile embedded',
        'background gradient eliminated, product surface blemishes removed while preserving texture character',
      ],
    },
    {
      name: 'The Detail Reveal',
      background: [
        'macro-distance white void — background falls to pure white with product filling 90% of frame',
        'tight crop on product detail against clean white with shallow focus isolating specific feature',
        'close-up neutral backdrop with all visual attention on product texture and material detail',
      ],
      lighting: [
        'focused strip light raking across product surface at low angle to reveal texture and embossing',
        'backlit edge light with frontal diffused fill for translucent material glow and surface detail',
        'dual rim lights at 90 degrees each side with diffused front fill for maximum texture revelation',
      ],
      shadows: [
        'micro-shadows in product texture enhanced by raking light — no cast shadow visible',
        'self-shadowing within product folds, seams, and crevices providing tactile dimension',
        'surface texture shadows emphasized by low-angle lighting revealing craftsmanship details',
      ],
      colors: [
        'color accuracy at macro level — thread colors, material dyes, print fidelity all deltaE below 2',
        'hyper-accurate color at detail scale — stitching, labels, material transitions all true to life',
        'faithful micro-color rendering with no saturation shift in close-up magnification',
      ],
      bokeh: [
        'selective focus f/4 isolating one product feature — ONLY archetype where slight blur is acceptable',
        'focus stacking for complete detail sharpness when full macro depth is needed',
        'shallow f/2.8 for single-detail hero with progressive blur on non-featured product areas',
      ],
      expression: [
        'extreme close-up hero angle on key selling detail — zipper pull, texture weave, logo emboss',
        'macro-level feature showcase with label detail, stitching pattern, or material grain visible',
        'tight crop on product USP feature — the one detail that differentiates from competitors',
      ],
      pose: [
        'product angled to present key detail directly to camera at perpendicular viewing angle',
        'laid flat or propped to expose interior, mechanism, or hidden feature for educational shot',
        'detail positioned at center frame with product body providing natural context border',
      ],
      action: [
        'texture moment — light catching thread, grain, embossing, or surface treatment in sharp detail',
        'material quality reveal — light playing across leather grain, metal brushing, or fabric weave',
        'functional detail in focus — clasp closing, zipper teeth, button mechanism, hinge articulation',
      ],
      retouching: [
        'micro-dust removal at 200% zoom, texture sharpening at detail frequencies, zero smoothing',
        'fiber-level cleanup, focus stacking blend if used, contrast enhancement on texture frequencies only',
        'detail-band sharpening at 50-150px radius, dust spot removal, color accuracy verification at crop level',
      ],
    },
    {
      name: 'The Rotation Set',
      background: [
        'consistent pure white background across all angles for 360-degree turntable presentation',
        'uniform light gray sweep identical in exposure across front, back, side, and 3/4 views',
        'standardized white cyclorama with calibrated exposure for multi-angle product presentation',
      ],
      lighting: [
        'fixed three-point lighting rig — key, fill, and backlight unchanged across all rotation angles',
        'consistent overhead strip with bilateral fill maintaining identical exposure per angle',
        'standardized softbox array producing repeatable illumination for every rotation increment',
      ],
      shadows: [
        'identical contact shadow across all angles — consistent grounding that rotates with product',
        'uniform shadow base visible from every angle providing consistent depth cue',
        'standardized minimal shadow cast — same opacity and spread regardless of rotation position',
      ],
      colors: [
        'locked white balance at 5500K across all frames — no exposure or color drift between angles',
        'batch-calibrated color accuracy with identical processing applied to every rotation frame',
        'consistent color rendering from every angle — same material appearance at 0, 90, 180, 270 degrees',
      ],
      bokeh: [
        'no bokeh — identical f/13 depth of field across all rotation angles for consistent sharpness',
        'full depth of field locked for every frame — no focus shift between rotation positions',
        'uniform infinite focus — product sharp at every angle with identical optical character',
      ],
      expression: [
        'front face 0-degree showing primary label and branding',
        '3/4 left 45-degree showing dimensional depth and side detail',
        'direct side 90-degree profile showing thickness and construction',
      ],
      pose: [
        'centered on turntable with consistent distance from camera across all rotation positions',
        'product on rotation platform with fixed camera position and focal length throughout set',
        'standardized placement at center of frame maintaining consistent scale across angles',
      ],
      action: [
        'static at each rotation increment — no motion, identical product condition per frame',
        'consistent specular behavior showing how product surface interacts with light from each angle',
        'material finish rotating through light — matte, gloss, and texture shifts visible per angle',
      ],
      retouching: [
        'batch-consistent processing — identical curves, sharpening, and background level across set',
        'turntable platform removed, background equalized, product base cleaned identically per frame',
        'matched exposure across all frames, consistent edge sharpening, synchronized dust removal',
      ],
    },
    {
      name: 'The Scale Reference',
      background: [
        'clean white surface with subtle grid or ruler element providing dimensional context',
        'neutral light gray background with hand or common object for intuitive size reference',
        'minimal white studio setup with coin, pen, or hand entering frame for scale communication',
      ],
      lighting: [
        'even soft illumination at 5500K showing product AND scale reference with identical quality',
        'overhead softbox with bilateral fill ensuring both product and reference object are well-lit',
        'diffused studio lighting with no harsh shadows obscuring either product or scale element',
      ],
      shadows: [
        'gentle unified shadow beneath both product and reference object on shared surface',
        'contact shadows on both elements creating natural shared-space grounding',
        'soft matching shadows confirming product and scale reference share the same physical space',
      ],
      colors: [
        'accurate color on product with neutral rendering on scale reference — reference must not distract',
        'product color fidelity maintained with desaturated or neutral-toned reference object',
        'true colors at calibrated 5500K with clean neutral treatment on dimensional reference element',
      ],
      bokeh: [
        'sharp throughout — both product and scale reference must be fully in focus for size communication',
        'f/11 minimum — reference object and product equally sharp for accurate size perception',
        'no blur — deep depth of field ensuring dimensional relationship is clearly communicated',
      ],
      expression: [
        'front-facing angle with scale reference placed beside or in front of product',
        'overhead top-down flat lay showing product footprint with ruler or object for area scale',
        '3/4 angle with hand holding or touching product for instant intuitive size comprehension',
      ],
      pose: [
        'product centered with scale reference positioned at edge without competing for attention',
        'product in primary position with hand entering frame naturally to demonstrate graspable size',
        'flat lay arrangement with product and scale reference on shared surface for dimensional map',
      ],
      action: [
        'hand naturally gripping or holding product demonstrating ergonomic fit and real-world scale',
        'static product alongside reference — no movement, clean dimensional comparison',
        'finger pointing to or touching product feature for detail-scale communication',
      ],
      retouching: [
        'product retouching standard — reference element minimally processed to maintain authenticity',
        'hand skin natural (no beauty retouch) — product cleaned to standard, dimensional accuracy preserved',
        'background cleaned, reference object left realistic, product at full marketplace retouching standard',
      ],
    },
    {
      name: 'The Packaging Showcase',
      background: [
        'white seamless background with product and its packaging displayed together',
        'light neutral studio sweep showing unboxing arrangement — box, product, and accessories laid out',
        'clean white surface with product emerging from or displayed alongside premium packaging',
      ],
      lighting: [
        'broad soft overhead light with fill cards illuminating both box graphics and product surfaces equally',
        'dual softbox setup ensuring packaging text is readable and product finishes are properly rendered',
        'even diffused studio lighting at 5500K with no hotspots on glossy packaging materials',
      ],
      shadows: [
        'shared soft shadow connecting product and packaging as a cohesive unit on white surface',
        'minimal cast shadows — packaging and product grounded together with gentle contact shadows',
        'light directional shadow providing dimension without obscuring any packaging information',
      ],
      colors: [
        'packaging print colors at deltaE below 2 — box graphics, product, and accessories all color-accurate',
        'faithful rendering of packaging design with printed colors matching brand guidelines precisely',
        'calibrated color across mixed materials — cardboard, plastic, metal, fabric all true to life',
      ],
      bokeh: [
        'no bokeh — packaging text, product details, and included accessories all sharp and readable',
        'full depth of field f/11 to f/16 — everything from front of box to rear accessory is in focus',
        'deep focus ensuring unboxing layout is completely sharp for customer comprehension',
      ],
      expression: [
        'front-facing arrangement showing packaging face, product, and key accessories in one frame',
        'overhead flat lay showing complete package contents spread in organized grid layout',
        '3/4 elevated angle showing box opening with product visible inside for unboxing context',
      ],
      pose: [
        'organized layout with packaging at rear, product centered, accessories arranged around it',
        'unboxing cascade — lid off, tissue parted, product emerging with accessories beside box',
        'flat lay grid — every component evenly spaced in organized arrangement showing complete contents',
      ],
      action: [
        'static organized display — all elements at rest in premium arrangement',
        'unboxing moment — lid lifted revealing product nestled in packaging with tissue paper detail',
        'hands-free layout with implied unboxing narrative — box open, product and materials arranged',
      ],
      retouching: [
        'packaging graphics sharpened for legibility, product at standard quality, accessories dust-free',
        'box edges cleaned, creases removed, product and packaging colors matched to brand reference',
        'background pure white, all packaging text readable, color consistency across mixed materials verified',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // LUXURY — premium high-end product photography with refined elegance
  // ═══════════════════════════════════════════════════════════════════════
  LUXURY: [
    {
      name: 'The Obsidian Stage',
      background: [
        'deep matte black surface with subtle gradient fade to darker black at edges',
        'polished black acrylic reflective surface creating mirror-like product reflection below',
        'dark charcoal velvet draped surface absorbing light for maximum product contrast',
      ],
      lighting: [
        'single focused spot with barn doors from 60 degrees camera right creating dramatic chiaroscuro',
        'precision strip light overhead with black v-flats each side for deep shadow sculpting',
        'accent rim light from behind with minimal frontal fill at 1:6 ratio for jewel-like luminance',
      ],
      shadows: [
        'deep dramatic shadows — product sculpted from darkness with only hero surfaces illuminated',
        'hard-edged shadow falling into black creating sense of product emerging from void',
        'rich self-shadowing on product revealing form through shadow modeling against dark ground',
      ],
      colors: [
        'restrained palette — product colors emerge from near-monochrome darkness, rich and saturated',
        'black, deep charcoal, and product accent color only — maximum simplicity and luxury restraint',
        'muted warm undertone in shadows with product true colors appearing jewel-like against darkness',
      ],
      bokeh: [
        'sharp product against soft black void — edges dissolve into darkness with no distinct blur circles',
        'razor-sharp product with background falling to pure black — no bokeh circles, just gradient darkness',
        'full product sharpness with depth falling to black — environment absorbed into shadow',
      ],
      expression: [
        '3/4 elevated angle revealing product form and surface finish catching dramatic directional light',
        'low camera angle looking slightly up at product creating monumental heroic product presence',
        'front-facing with dramatic side lighting revealing texture topography and material luxury',
      ],
      pose: [
        'product elevated on black glass or acrylic pedestal with mirror reflection visible below',
        'centered on matte black surface with product occupying golden ratio position in frame',
        'product angled on black velvet with strategic light catching key design elements only',
      ],
      action: [
        'light painting across product surface — controlled specular highlights revealing premium finish',
        'reflection in dark glass surface below creating symmetrical luxury doubling effect',
        'subtle caustic light patterns from faceted or polished product surfaces dancing on dark ground',
      ],
      retouching: [
        'high-frequency detail enhancement on product surfaces, background deepened to true black, dust eliminated',
        'specular highlights controlled — no blown-out reflections, product texture preserved in lit areas',
        'micro-contrast enhanced on premium materials, black background uniform at RGB(10,10,10) maximum',
      ],
    },
    {
      name: 'The Marble Atelier',
      background: [
        'white Calacatta marble surface with subtle gray and gold veining providing organic luxury texture',
        'light Carrara marble slab with fine gray veins on clean white providing subtle material richness',
        'polished cream travertine surface with natural tonal variation adding warmth and geological depth',
      ],
      lighting: [
        'large window-style key light from camera left with marble surface catching and diffusing secondary fill',
        'soft directional top light mimicking skylight in marble atelier with gentle wrap',
        'beauty dish at 45 degrees with natural marble reflection providing luminous fill from below',
      ],
      shadows: [
        'medium-soft directional shadow cast onto marble surface following natural vein patterns',
        'gentle shadow with visible edge tracing product silhouette on marble creating compositional dialogue',
        'soft shadow falling across marble veins — shadow and natural stone pattern interplaying elegantly',
      ],
      colors: [
        'white, cream, warm gray, and gold vein accents — product color pops against restrained stone palette',
        'neutral warm marble tones with product as sole saturated color element in frame',
        'Calacatta palette — bright white base, smoky gray veins, honey gold accents framing product color',
      ],
      bokeh: [
        'sharp throughout — marble texture and product both crisp with full f/11 depth of field',
        'no blur — marble surface detail visible alongside sharp product for material conversation',
        'complete sharpness — stone grain and product surface equally detailed and in focus',
      ],
      expression: [
        'overhead flat lay on marble surface showing product design against natural stone geometry',
        'low-angle 3/4 view with marble surface stretching behind product toward soft-focus distance',
        'eye-level front face with marble surface visible as shelf or countertop context',
      ],
      pose: [
        'product resting directly on marble surface — stone grain visible around and beneath product',
        'centered on marble slab with generous stone visible creating luxury surface context',
        'product placed at intersection of marble veining for compositional alignment with stone pattern',
      ],
      action: [
        'still life moment — product at rest on marble with light slowly traveling across stone surface',
        'natural window light shifting across marble and product creating time-of-day atmosphere',
        'gold vein in marble catching light alongside product metallic detail creating visual rhyme',
      ],
      retouching: [
        'marble imperfections preserved for authenticity, product at luxury retouching standard, dust removed',
        'stone texture untouched, product surfaces refined, color grading warm at 5800K for marble warmth',
        'natural stone character maintained, product edges sharpened against marble, vein colors accurate',
      ],
      props: [
        'single olive branch or eucalyptus sprig for organic luxury accent',
        'small brass tray or gold leaf fragment for metallic luxury echo',
      ],
    },
    {
      name: 'The Silk Whisper',
      background: [
        'draped ivory silk charmeuse fabric creating soft sculptural folds and luminous texture',
        'champagne satin fabric pooling with gentle undulating waves and subtle sheen',
        'pearl-white silk organza layered over matte surface creating depth and translucent luxury',
      ],
      lighting: [
        'large diffused key light at 30 degrees creating gentle silk luminescence with natural folds',
        'overhead softbox with silk diffusion panel creating double-diffused ethereal product lighting',
        'window light through sheer curtain onto silk surface — triple-layered diffusion for ultimate softness',
      ],
      shadows: [
        'silk folds creating their own organic shadow patterns — shadow follows fabric not product',
        'gossamer-soft self-shadows within silk undulation providing gentle depth around product',
        'barely visible shadow — product floats on luminous silk with shadow absorbed into fabric folds',
      ],
      colors: [
        'ivory, champagne, pearl white — monochromatic luxury neutrals with product color as accent',
        'tonal range of cream to warm white — silk sheen providing subtle warm-cool shifts',
        'off-white silk palette with product as focal color statement against unified fabric tone',
      ],
      bokeh: [
        'sharp product with gentle silk texture softening at frame edges — f/5.6 for subtle depth falloff',
        'product crisp with silk folds behind softening into luminous blur at 3:1 subject-background distance',
        'no distinct bokeh circles — silk background melts into creamy gradient of fabric luminescence',
      ],
      expression: [
        '3/4 overhead angle showing product nestled in silk folds with fabric draping around form',
        'eye-level view with silk flowing behind and beneath product like a luxury display bed',
        'close-up angle with silk fabric entering frame edge as contextual luxury material reference',
      ],
      pose: [
        'product cradled in silk fold — fabric wrapped gently around base creating organic nest',
        'centered on smooth silk surface with fabric ripples radiating outward from product placement',
        'product on flat silk area with draped fabric creating visual frame at image edges',
      ],
      action: [
        'silk catching light — sheen traveling across fabric surface creating living luminous texture',
        'fabric gently pooling around product suggesting just-unwrapped revelation moment',
        'light playing through translucent silk layers creating depth of luminosity behind product',
      ],
      retouching: [
        'silk texture fully preserved — no smoothing of fabric weave, product at premium quality standard',
        'fabric wrinkles maintained if elegant, product surfaces refined, color unity between silk and product',
        'gentle warm grade at 5600K, silk luminosity enhanced subtly, product detail band sharpened',
      ],
    },
    {
      name: 'The Vault Display',
      background: [
        'deep navy blue velvet display surface with jeweler-case presentation styling',
        'rich burgundy suede display pad suggesting private collection viewing room',
        'midnight black leather-textured surface with subtle grain — exclusive vault aesthetic',
      ],
      lighting: [
        'focused overhead spot with fresnel lens creating pool of light on display surface around product',
        'museum-grade directed light from 45 degrees with precisely controlled spill onto display only',
        'pin spot from above with warm fill card below for intimate vault viewing illumination',
      ],
      shadows: [
        'product shadow contained within pool of display light — darkness beyond creating intimate focus',
        'sharp-edged pool of light on display surface with product shadow crisp within illuminated zone',
        'contained dramatic shadow within jeweler spotlight circle — theatrical product presentation',
      ],
      colors: [
        'deep jewel tones — navy, burgundy, black — with product colors appearing precious and rare',
        'dark saturated display color with metallic product highlights gleaming against rich ground',
        'moody chiaroscuro palette — deep tones with product as luminous focal precious object',
      ],
      bokeh: [
        'sharp product within sharp display surface — edges of light pool dissolving into soft darkness',
        'razor-sharp product with velvet texture visible — background darkness soft beyond display edge',
        'product and immediate display surface sharp — peripheral darkness gradient with no defined blur',
      ],
      expression: [
        'slightly elevated angle looking down into display case arrangement — private viewing perspective',
        '3/4 low angle with display surface receding — product dominant against dark backdrop',
        'eye-level intimate view as if leaning over a jeweler counter inspecting premium object',
      ],
      pose: [
        'product on velvet display cushion or pad centered within pool of focused light',
        'placed on leather display tray with edges visible suggesting curated collection piece',
        'positioned on display surface at golden ratio point within spotlight circle',
      ],
      action: [
        'light catching product metallic elements — facets or polished surfaces creating sparkle points',
        'velvet texture compressing slightly under product weight showing real physical presence',
        'controlled specular highlight moving across product surface in directional spotlight',
      ],
      retouching: [
        'display surface texture preserved — velvet grain, leather pattern maintained, product refined',
        'spotlight falloff natural, product highlights controlled, display material color rich and saturated',
        'dramatic processing — deeper blacks, luminous product highlights, display material texture at 100%',
      ],
      props: [
        'certificate of authenticity partially visible at display edge',
        'white cotton handling gloves at frame edge suggesting precious handling',
      ],
    },
    {
      name: 'The Architect Shelf',
      background: [
        'minimal floating shelf against white textured wall with single product as sculptural object',
        'concrete-effect pedestal or plinth in gallery-white space — product as art installation',
        'clean architectural niche with recessed lighting — product displayed as museum artifact',
      ],
      lighting: [
        'recessed overhead downlight with warm 3000K gallery-grade illumination on product',
        'museum spot from above with white wall bouncing soft fill — architectural display lighting',
        'focused accent light from above-right with gallery wall providing ambient fill at 1:3 ratio',
      ],
      shadows: [
        'architectural shadow cast on white wall behind product — shadow as design element',
        'product shadow falling on pedestal surface and back wall creating spatial depth composition',
        'clean directional shadow from gallery spot providing grounding and architectural context',
      ],
      colors: [
        'white, warm concrete gray, product accent color — architectural minimalist palette',
        'gallery-white space with product as sole color statement — less is more luxury',
        'neutral built-environment tones — warm white wall, cool gray pedestal, product color focal',
      ],
      bokeh: [
        'sharp throughout — architectural context and product both detailed for gallery presentation',
        'full depth of field — wall texture, shelf edge, product all in focus for architectural feel',
        'no blur — complete sharpness maintaining spatial awareness and architectural clarity',
      ],
      expression: [
        'eye-level gallery viewing angle — product on pedestal or shelf at natural viewing height',
        'slightly low angle looking up at product on elevated display — monumental gallery presence',
        '3/4 angle showing product depth on architectural surface with wall context behind',
      ],
      pose: [
        'product centered on architectural pedestal with precise museum-grade placement',
        'positioned on floating shelf with deliberate negative space above and below',
        'placed in architectural niche with recessed walls framing product symmetrically',
      ],
      action: [
        'static museum-quality display — product at absolute rest in gallery-perfect condition',
        'gallery spot light creating clean shadow graphic on white wall behind product',
        'architectural light raking across wall surface texture adjacent to pristine product display',
      ],
      retouching: [
        'wall texture preserved, product at luxury standard, architectural lines straightened if needed',
        'gallery-grade processing — clean whites, product surface refined, spatial geometry corrected',
        'vertical correction applied, surface textures maintained, product detail sharpened at medium radius',
      ],
    },
    {
      name: 'The Golden Hour Gift',
      background: [
        'warm sunset light flooding across linen tablecloth with product as gifting moment centerpiece',
        'natural golden light on neutral wood surface with soft window-lit domestic luxury ambiance',
        'warm evening light on cream stone surface — intimate golden moment of unwrapping luxury',
      ],
      lighting: [
        'natural golden hour window light from camera left at warm 3200K casting long gentle shadows',
        'late afternoon sun through sheer curtain creating warm diffused directional illumination',
        'golden backlight through window with warm fill bounce from light surface creating halo warmth',
      ],
      shadows: [
        'long warm-toned shadows stretching across surface — golden hour shadow quality at low sun angle',
        'soft directional warm shadows with visible but gentle edges at golden hour softness level',
        'backlit product shadow falling toward camera — warm transparent shadow on light surface',
      ],
      colors: [
        'golden warm palette — honey, amber, warm cream, soft shadow lavender, product color glowing',
        'sunset color temperature 3200K wash with product colors appearing warm and precious',
        'warm natural grade — no artificial filters, genuine golden hour tonality on neutral surfaces',
      ],
      bokeh: [
        'sharp product with gentle background warmth — f/4 creating soft luminous golden blur at distance',
        'product crisp with golden light sources creating warm circular bokeh orbs in background',
        'slight depth falloff with golden hour window light blooming softly behind sharp product',
      ],
      expression: [
        '3/4 angle showing product catching golden light with warm highlight on key surfaces',
        'eye-level intimate view as if discovering product on table in warm evening light',
        'overhead flat lay on warm surface with golden light raking across product from side',
      ],
      pose: [
        'product on natural surface — linen, wood, or stone — with golden light creating warmth context',
        'centered in golden light pool on surface with gift wrapping elements at frame edges',
        'product partially emerging from tissue paper on warm-lit surface suggesting gifting moment',
      ],
      action: [
        'golden light traveling across product surface creating moving warm highlight moment',
        'tissue paper curling at edges in warm light suggesting just-opened gift reveal',
        'natural window light slowly shifting — product capturing golden hour peak moment',
      ],
      retouching: [
        'warm natural grade at 3400K, product colors adapted for golden light while maintaining recognition',
        'surface textures preserved, golden tone controlled — warm but not orange, product clearly identifiable',
        'gentle warm lift in shadows, highlight warmth natural, product detail preserved within warm grade',
      ],
      props: [
        'tissue paper in cream or gold tones partially visible',
        'ribbon or twine accent at frame edge suggesting premium wrapping',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // TECH — technology products with precision and innovation aesthetics
  // ═══════════════════════════════════════════════════════════════════════
  TECH: [
    {
      name: 'The Command Center',
      background: [
        'clean matte dark gray desk surface with organized tech workspace context visible at edges',
        'dark carbon fiber textured surface suggesting precision engineering environment',
        'slate-gray minimal desk with subtle LED ambient glow reflecting in glossy tech surfaces',
      ],
      lighting: [
        'cool 6500K key light from above-right mimicking monitor or screen glow ambiance',
        'rim light from behind with cool-neutral frontal fill at 1:4 ratio for tech edge definition',
        'strip light overhead with directional fill from screen-like source creating tech atmosphere',
      ],
      shadows: [
        'clean directional shadow on dark surface providing grounding without competing with product',
        'subtle shadow beneath device — minimal and precise matching tech product clean lines',
        'sharp contact shadow with rapid falloff — engineered-looking precision shadow quality',
      ],
      colors: [
        'cool neutral palette — dark gray, silver, matte black with device screen color as accent',
        'tech monochrome — charcoal, aluminum, gunmetal with cool 6500K bias throughout',
        'dark workspace palette with subtle blue ambient accent suggesting screen or LED illumination',
      ],
      bokeh: [
        'sharp product with workspace context progressively softening at distance — f/5.6 for natural depth',
        'device sharp with desk accessories and peripherals blurred at edges suggesting active workspace',
        'full product sharpness with background tech elements at subtle f/4 blur for context without competition',
      ],
      expression: [
        '3/4 angle showing device screen or primary interface alongside product design profile',
        'front-facing device hero with screen or display visible and key design elements prominent',
        'top-down view showing product footprint on desk with interface and ports visible',
      ],
      pose: [
        'device on desk surface in natural use position — open, powered, at working angle',
        'tech product centered on dark surface with cable or connector trailing naturally at edge',
        'placed at natural desk position — slight angle suggesting mid-use pause for photography',
      ],
      action: [
        'screen glowing with interface visible — device alive and functional in workspace context',
        'LED indicator or status light active — subtle glow showing device is powered and operational',
        'cable or connector entering frame suggesting active connection to broader tech ecosystem',
      ],
      retouching: [
        'screen content sharpened for legibility, device surface cleaned of fingerprints and dust',
        'metal and glass surfaces refined — fingerprints removed, screen glare controlled, body clean',
        'tech precision processing — edges sharp, surfaces clean, screen legible, reflections managed',
      ],
      props: [
        'keyboard or mouse partially visible at frame edge for workspace context',
        'USB cable or charging connector as functional tech accessory',
      ],
    },
    {
      name: 'The Levitation',
      background: [
        'gradient backdrop transitioning from medium gray to lighter gray suggesting floating space',
        'soft radial gradient background — darker edges framing lighter center for levitation focus',
        'neutral mid-tone backdrop with subtle bottom-to-top gradient creating anti-gravity atmosphere',
      ],
      lighting: [
        'even bilateral lighting from both sides with bottom fill creating shadowless floating illusion',
        'rim light from below and behind with frontal softbox creating surrounded illumination effect',
        'multi-directional soft lighting eliminating ground shadow for convincing zero-gravity effect',
      ],
      shadows: [
        'no ground shadow — product appears suspended in space with only self-shadowing for form definition',
        'eliminated contact shadow — device floats with subtle self-shadow showing its own three-dimensionality',
        'zero surface shadow — ambient lit product in void with only form-modeling shadow visible',
      ],
      colors: [
        'neutral gradient grays with product material colors as sole visual interest',
        'monochrome space — silver, gray, white gradient with device surfaces providing all color',
        'cool neutral void palette with product finish — aluminum, glass, plastic — as color source',
      ],
      bokeh: [
        'no bokeh — product floating in clean gradient void with complete sharpness across all surfaces',
        'full depth of field on floating product — every angle and edge sharp against gradient background',
        'razor-sharp product against smooth gradient — no blur needed in featureless background',
      ],
      expression: [
        '3/4 elevated angle showing product floating with all design surfaces visible simultaneously',
        'dynamic tilted angle with product suspended showing top, side, and front in heroic floating pose',
        'low angle looking up at floating product — device appears monumental and advanced',
      ],
      pose: [
        'product suspended at slight dynamic angle — 15-degree tilt suggesting anti-gravity hover',
        'floating at eye level with slight rotation showing design language from optimal viewing angle',
        'levitating with slight forward pitch — dynamic floating pose suggesting motion and innovation',
      ],
      action: [
        'product suspended in mid-air with subtle shadow below confirming floating rather than falling',
        'dynamic float with implied rotation — product captured mid-spin in levitation',
        'hovering with indicators or screen glowing — alive and floating as if magnetically suspended',
      ],
      retouching: [
        'flawless surface cleanup for 360-degree visibility, all surfaces clean from every angle in float',
        'support rig removed in post, gradient background smoothed, product at pristine floating condition',
        'edge definition sharpened against gradient, surfaces immaculate, levitation composite seamless',
      ],
    },
    {
      name: 'The Circuit Garden',
      background: [
        'macro-view of circuit board patterns subtly visible on surface beneath transparent tech product',
        'dark surface with faint geometric grid pattern suggesting precision engineering substrate',
        'matte black surface with subtle etched circuit traces visible at edges — tech DNA reference',
      ],
      lighting: [
        'cool overhead strip with edge accent lights creating tech-blue rim highlights on product surfaces',
        'precision spot from above with blue or cyan accent fill suggesting screen or interface light',
        'key light at 6500K cool with secondary accent light in tech-blue creating innovation atmosphere',
      ],
      shadows: [
        'precise directional shadow on geometric surface — shadow respecting grid patterns beneath',
        'sharp product shadow on technical surface — engineered lighting for engineered product',
        'clean shadow with crisp edges matching product industrial design precision',
      ],
      colors: [
        'dark matte surface, metallic product finish, tech-blue accent highlights — innovation palette',
        'carbon black, silver aluminum, cyan accent — three-color tech aesthetic with precision',
        'monochrome tech base with single blue or teal accent color on LED or interface element',
      ],
      bokeh: [
        'sharp product with subtle circuit-pattern surface softening at extreme edges only — f/8',
        'product and immediate surface sharp with subtle background pattern fade at distance',
        'no significant blur — technical surface and product both rendered with engineering clarity',
      ],
      expression: [
        'low angle looking at product with circuit surface pattern visible receding into background',
        '3/4 angle showing product design language with technical surface context below',
        'macro-close angle showing product detail with circuit substrate visible at frame edges',
      ],
      pose: [
        'product centered on technical surface with geometric patterns providing visual framework',
        'placed on circuit-reference surface with product aligned to geometric grid below',
        'product at slight angle on tech surface showing relationship between design and engineering',
      ],
      action: [
        'subtle LED or indicator light creating small glow pool on technical surface beneath',
        'product interface active with light bleeding onto surrounding circuit-pattern surface',
        'tech accent light reflected in product glass or metallic surface creating innovation sparkle',
      ],
      retouching: [
        'product surfaces pristine, circuit-pattern surface at controlled visibility, blue accent controlled',
        'metal and glass at maximum clarity, surface pattern balanced — visible but not distracting',
        'cool color grade at 6500K, product sharpened, technical surface details preserved at 60% visibility',
      ],
    },
    {
      name: 'The White Lab',
      background: [
        'pure white clinical studio environment suggesting tech laboratory product testing facility',
        'bright white surface with subtle edge curvature — tech product on white infinity platform',
        'clean white environment with product casting precise shadow — Apple-style minimalist isolation',
      ],
      lighting: [
        'bright even illumination from all directions — 5500K clinical lighting for complete product reveal',
        'overhead large softbox with white fill surfaces creating luminous even technology-brand lighting',
        'Apple-inspired diffused lighting — product evenly lit with gentle modeling for form definition',
      ],
      shadows: [
        'precise soft shadow beneath product — light gray on white providing subtle grounding only',
        'minimal contact shadow with rapid falloff — clean and controlled on white surface',
        'product self-shadow providing form definition against bright white surroundings',
      ],
      colors: [
        'pure white space with product materials as only color — aluminum, glass, dark screen',
        'white on white with product finish providing all visual information and material contrast',
        'clinical white environment with product surface colors untouched and accurately rendered',
      ],
      bokeh: [
        'no bokeh — everything sharp in white void with product edges clean against pure white',
        'complete sharpness — product fully defined against featureless white at f/11',
        'infinite depth of field in white studio — no blur possible or needed in clean space',
      ],
      expression: [
        'front-facing product hero in white space — primary interface or design face centered',
        '3/4 rotation in white void showing product industrial design from optimal viewing angle',
        'overhead showing product on white — interface and top design language visible',
      ],
      pose: [
        'product centered in white void with balanced negative space creating breathing room',
        'placed on white surface at slight angle for three-dimensionality against flat white',
        'centered and upright in bright white space — minimal staging, maximum product visibility',
      ],
      action: [
        'screen or interface glowing as sole color in white space — product alive in sterile environment',
        'product at rest in pristine condition — factory-fresh presentation in clinical white',
        'subtle reflection on white surface beneath showing product underside — complete design reveal',
      ],
      retouching: [
        'immaculate cleanup — zero dust, zero fingerprints, white background at pure 255 RGB',
        'product surfaces at maximum clarity, white space perfectly even, screen content sharp',
        'clinical-grade processing — every surface pristine, background luminous white, edges defined',
      ],
    },
    {
      name: 'The Night Mode',
      background: [
        'near-black environment with product lit dramatically — nighttime tech product hero shot',
        'deep black void with product surfaces catching minimal precisely-directed light',
        'dark moody environment with product as lone illuminated object in technological darkness',
      ],
      lighting: [
        'single accent light at extreme angle creating dramatic edge definition on tech surfaces',
        'subtle rim light from behind with no fill — product form revealed only by edge highlights',
        'screen or LED glow as primary light source illuminating product from within in dark scene',
      ],
      shadows: [
        'product mostly in shadow with strategic lit surfaces creating dramatic form sculpture',
        'deep shadows swallowing product back faces — only front surfaces and edges catching light',
        'self-shadowing creating mystery — large portions of product hidden in deliberate darkness',
      ],
      colors: [
        'near-black with product metallic highlights and screen glow as sole color in darkness',
        'dark void with tech-blue or warm amber screen light bleeding onto product nearby surfaces',
        'monochrome darkness with product LED, screen, or interface color as dramatic focal accent',
      ],
      bokeh: [
        'product sharp with darkness dissolving all background — no bokeh circles in pure black void',
        'sharp lit product edges against soft black void — darkness creates natural background elimination',
        'selective focus on lit product surfaces with dark unlit areas naturally falling to black',
      ],
      expression: [
        'dramatic low angle with product screen or LED creating uplighting glow in darkness',
        'side angle with edge light defining product silhouette against deep black background',
        '3/4 angle in darkness with only key design features and screen illuminated',
      ],
      pose: [
        'product on dark surface barely visible — floating in darkness with only light-caught surfaces shown',
        'positioned in pure black space with product form defined by light edges rather than surfaces',
        'placed at angle catching maximum edge light — dramatic staging for dark-environment hero',
      ],
      action: [
        'screen or display glowing in darkness — product alive and functional in night-mode atmosphere',
        'LED status light pulsing — small intense color point in vast darkness around product',
        'light traveling along product edge — metallic rim catching and conducting light through darkness',
      ],
      retouching: [
        'deep blacks at RGB(5,5,5) maximum, lit surfaces at maximum clarity, noise reduced in shadows',
        'shadow detail carefully managed — black but not crushed, lit surfaces pristine and defined',
        'dramatic processing — deep grade into shadows, highlight surfaces refined, LED glow controlled',
      ],
    },
    {
      name: 'The Daily Carry',
      background: [
        'natural wood desk surface with coffee cup edge and notebook corner — realistic tech-user workspace',
        'concrete countertop with natural window light — modern urban tech lifestyle surface',
        'brushed metal café table surface with outdoor daylight — tech product in real daily environment',
      ],
      lighting: [
        'natural window light from camera left at 5500K — genuine indoor daylight for lifestyle authenticity',
        'ambient indoor lighting with window fill — natural mixed-light real-environment illumination',
        'overcast daylight through window — soft even natural light for genuine daily-use context',
      ],
      shadows: [
        'natural window-lit shadow — genuine indoor lighting shadow behavior on real surface',
        'soft directional shadow from natural light source grounding product on authentic surface',
        'real-world shadow from window — not studio perfect, genuinely lifestyle-natural shadow quality',
      ],
      colors: [
        'natural color palette of real environment — wood warmth, concrete neutrals, product true color',
        'warm indoor tones from natural surfaces with product colors accurate within lifestyle context',
        'real-world mixed palette — surface material, ambient light, and product forming natural harmony',
      ],
      bokeh: [
        'shallow f/2.8 with product sharp and background lifestyle elements softened for context blur',
        'lifestyle depth — product focused with daily environment blurred at edges providing living context',
        'product crisp at f/3.5 with real-world background progressively softening for natural focus pull',
      ],
      expression: [
        'eye-level natural viewing angle as if sitting at desk looking at product during daily use',
        'slightly overhead angle showing product on surface in natural desktop perspective',
        '3/4 angle at desk height — product in natural working position on daily surface',
      ],
      pose: [
        'product on natural surface in genuine use position — lid open, placed where a user would set it',
        'centered on daily surface with lifestyle elements partially visible at frame edges for context',
        'positioned naturally on desk or counter — not perfectly centered, slightly organic placement',
      ],
      action: [
        'product in active daily state — screen on, connected, showing genuine real-world use moment',
        'hand reaching toward product or just withdrawn — implicit active use in daily context',
        'natural scene moment — coffee steam at edge, notification on screen, real-life tech moment',
      ],
      retouching: [
        'minimal lifestyle processing — natural color, genuine surfaces, product cleaned but not over-refined',
        'surface textures preserved, product fingerprints removed but environment kept authentic',
        'real-world grade — warm-neutral, natural highlight, product at clean standard within lifestyle context',
      ],
      props: [
        'ceramic coffee mug or glass of water partially visible at frame edge',
        'notebook or pen at frame edge for workspace lifestyle context',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // LIFESTYLE — products in real-world context showing use and aspiration
  // ═══════════════════════════════════════════════════════════════════════
  LIFESTYLE: [
    {
      name: 'The Morning Ritual',
      background: [
        'sunlit bathroom counter with natural morning light through frosted window creating soft glow',
        'clean white kitchen counter with morning daylight flooding from side window',
        'bright bedroom vanity surface with warm early morning natural light and mirror edge visible',
      ],
      lighting: [
        'golden morning light from window at 4500K warm — natural sunrise illumination direction',
        'soft early daylight through curtain diffusion creating gentle directional morning atmosphere',
        'warm morning sun at low angle through window with bounce fill from white interior surfaces',
      ],
      shadows: [
        'long morning shadows stretching across surface from low-angle sunrise window light',
        'warm soft directional shadow from morning light with visible edge at medium softness',
        'natural morning shadow — genuine indoor window-light shadow behavior at early day angle',
      ],
      colors: [
        'warm morning palette — golden light, white surfaces, product color glowing in early sun',
        'bright warm neutrals — morning white, honey highlight, lavender shadow, product accent color',
        'sunrise-infused color — warm white environment with golden tones on product surface',
      ],
      bokeh: [
        'product sharp with morning environment softly blurred at f/3.5 for lifestyle depth',
        'focused product with background interior elements at gentle blur providing home context',
        'selective focus on product with morning-lit background melting into warm luminous softness',
      ],
      expression: [
        'eye-level on counter — product perspective as seen during morning routine use',
        'slightly overhead vanity angle showing product in morning-light surface context',
        '3/4 angle capturing morning light catching product surface with window visible behind',
      ],
      pose: [
        'product on clean counter surface with morning light pooling around it naturally',
        'placed in routine-ready position — cap off, product oriented for use, natural placement',
        'product centered in morning light zone on surface with edges of daily context at frame border',
      ],
      action: [
        'morning light traveling across product surface — golden hour caught on packaging',
        'product in mid-use state — opened, dispensed, or showing just-used moment in morning light',
        'steam or condensation near product suggesting morning bathroom or kitchen atmosphere',
      ],
      retouching: [
        'warm morning grade at 4500K natural, product colors adapted for morning light context',
        'surface textures preserved, environment authentic, product cleaned to brand standard within lifestyle',
        'natural processing — genuine morning atmosphere, no artificial warmth, real light behavior',
      ],
      props: [
        'white towel or linen napkin partially visible for morning routine context',
        'small plant or fresh flowers at frame edge for lifestyle warmth',
      ],
    },
    {
      name: 'The Weekend Flat Lay',
      background: [
        'warm natural wood surface — oak or walnut — with visible grain texture for organic lifestyle feel',
        'light linen fabric on flat surface creating soft textile base for curated product arrangement',
        'white marble or stone surface with natural veining for elevated flat lay presentation',
      ],
      lighting: [
        'overhead natural window light for even flat-lay illumination with gentle directional quality',
        'skylight-style top lighting with white card fill from below for reduced shadows in flat arrangement',
        'diffused overhead daylight creating gentle shadows for dimensional flat-lay composition',
      ],
      shadows: [
        'short overhead shadows directly beneath objects in flat-lay — minimal but grounding',
        'gentle side shadow from natural overhead light providing subtle separation between items',
        'controlled flat-lay shadows — visible for dimension but not competing with arrangement design',
      ],
      colors: [
        'curated lifestyle palette — 3-4 colors maximum with product color as hero among harmonious companions',
        'warm organic tones — wood, linen, cream, sage — with product as intentional color focal point',
        'neutral lifestyle base with product and selected props forming deliberate color story',
      ],
      bokeh: [
        'no bokeh — flat-lay fully sharp from edge to edge at f/8 minimum for complete detail',
        'complete sharpness across entire arrangement — every object crisp in overhead flat-lay',
        'full depth of field — flat surface arrangement naturally in single focal plane',
      ],
      expression: [
        'direct overhead flat-lay angle — camera perfectly perpendicular to surface for true top-down',
        'overhead 90-degree angle with slight creative tilt for dynamic flat-lay composition',
        'top-down birds-eye view with product at center of radiating lifestyle arrangement',
      ],
      pose: [
        'product centered in flat lay with companion objects arranged in deliberate asymmetric balance',
        'product at golden ratio intersection with lifestyle items forming curated grid around it',
        'hero product with breathing space — companion items clustered at edges leaving product prominent',
      ],
      action: [
        'static curated arrangement — each element deliberately placed for maximum editorial effect',
        'one item slightly askew breaking perfect grid — suggesting real human curation',
        'page of book or magazine open near product adding narrative context to flat arrangement',
      ],
      retouching: [
        'natural surface textures maintained, product at brand standard, props authentic and unprocessed',
        'wood grain and fabric textures preserved, even exposure across flat arrangement, product sharpened',
        'flat-lay optimized — even illumination corrected, product detailed, surface character maintained',
      ],
      props: [
        'dried flowers, eucalyptus, or small succulent for organic lifestyle texture',
        'sunglasses, watch, or small leather accessory for aspirational lifestyle curation',
        'coffee cup or artisan ceramic for lifestyle moment context',
      ],
    },
    {
      name: 'The Kitchen Counter',
      background: [
        'light granite or quartz kitchen counter with natural daylight through nearby window',
        'butcher block wooden counter surface in bright modern kitchen with white backsplash visible',
        'clean white countertop with subway tile backsplash edge visible — modern kitchen context',
      ],
      lighting: [
        'bright natural kitchen window light from the side with white interior surfaces bouncing fill',
        'combination window light and under-cabinet warm LED creating natural mixed kitchen illumination',
        'overcast daylight filling kitchen through large window — even, bright, inviting atmosphere',
      ],
      shadows: [
        'natural kitchen shadow from window — genuine indoor shadow on counter surface',
        'gentle side shadow from window light on counter with subtle backsplash shadow',
        'soft directional shadow grounding product on counter with natural kitchen light direction',
      ],
      colors: [
        'kitchen palette — warm wood, cool granite, white tile, stainless hints, product color as hero',
        'bright clean kitchen tones — white, warm neutral, product packaging color as focal accent',
        'inviting kitchen colors — natural surface materials with product color integrated naturally',
      ],
      bokeh: [
        'product sharp with kitchen background softened at f/3.5 — appliances and tiles as context blur',
        'focused product on counter with kitchen environment providing blurred lifestyle context behind',
        'selective focus keeping product crisp with recognizable but soft kitchen elements at distance',
      ],
      expression: [
        'eye-level on counter as seen during cooking or meal prep — natural kitchen viewing angle',
        'slightly above counter level looking down at product in cooking context perspective',
        '3/4 angle showing product on counter with kitchen depth visible for spatial context',
      ],
      pose: [
        'product on counter in natural kitchen use position — ready for cooking or serving',
        'placed naturally on counter near cutting board edge or bowl for cooking-moment context',
        'positioned where user would actually place product during meal preparation activity',
      ],
      action: [
        'product open or in-use state on counter — cap removed, contents visible, actively being used',
        'hand pouring, squeezing, or dispensing product in kitchen — active use moment captured',
        'ingredients around product on counter suggesting recipe or meal preparation in progress',
      ],
      retouching: [
        'kitchen surfaces authentic, product at brand standard, natural mixed-light color balance',
        'genuine kitchen environment with product cleaned for presentation within lifestyle context',
        'natural processing — real kitchen light, authentic surfaces, product polished for packaging clarity',
      ],
      props: [
        'cutting board, fresh herbs, or produce for cooking context',
        'ceramic bowl or cooking utensil partially visible at edge',
      ],
    },
    {
      name: 'The Outdoor Adventure',
      background: [
        'natural outdoor setting — trail, beach, or park with genuine landscape depth behind product',
        'adventure context — backpack on rock, trail visible, mountain or forest in background',
        'outdoor picnic or campsite surface with natural landscape stretching behind product',
      ],
      lighting: [
        'natural outdoor daylight — golden hour or overcast for soft flattering product illumination',
        'open shade with bright sky fill — product evenly lit with natural outdoor color temperature',
        'dappled forest light or open sky illumination for genuine outdoor lighting character',
      ],
      shadows: [
        'natural outdoor shadow — sun angle creating genuine directional shadow on ground or surface',
        'open-shade minimal shadow — product in shade with bright environment beyond',
        'dappled natural shadows from tree cover creating organic light pattern around product',
      ],
      colors: [
        'nature-infused palette — greens, earth tones, sky blue, product color vibrant against natural backdrop',
        'outdoor earth palette with product as designed pop of brand color in natural environment',
        'genuine outdoor color — natural daylight rendering on product and environment together',
      ],
      bokeh: [
        'product sharp with outdoor landscape progressively blurred at f/2.8 for adventure depth context',
        'focused product with nature background at gentle bokeh showing environment without distraction',
        'selective focus at f/3.5 keeping product crisp with recognizable outdoor setting softened behind',
      ],
      expression: [
        'eye-level outdoor angle as if discovering product during adventure activity',
        'low angle with sky or landscape visible behind product creating aspirational outdoor hero',
        '3/4 angle with product in foreground and adventure landscape stretching into background',
      ],
      pose: [
        'product on natural surface — rock, log, or earth — in genuine outdoor placement context',
        'held by hand against outdoor landscape for scale and adventure-use demonstration',
        'product emerging from backpack or adventure bag showing portable outdoor utility context',
      ],
      action: [
        'product in active outdoor use — open, being applied, being consumed in adventure context',
        'adventure moment — product being reached for during hike, climb, or outdoor activity',
        'environmental interaction — product with water droplets, trail dust, or outdoor elements',
      ],
      retouching: [
        'outdoor environment authentic, product at brand standard, natural daylight color balance',
        'genuine nature textures preserved, product cleaned for packaging visibility in outdoor context',
        'natural outdoor processing — real light, real environment, product presentation-ready',
      ],
      props: [
        'carabiner, water bottle cap, or outdoor gear partially visible',
        'trail map, compass, or hiking pole at frame edge for adventure context',
      ],
    },
    {
      name: 'The Cozy Nook',
      background: [
        'soft knit blanket surface with warm ambient indoor lighting — hygge comfort aesthetic',
        'plush sofa arm or reading nook with warm table lamp glow and soft textile context',
        'bed linen surface with warm bedside lamp light creating intimate cozy evening atmosphere',
      ],
      lighting: [
        'warm 2800K table lamp light from side creating cozy intimate golden illumination',
        'soft ambient room light with warm-toned fill — comfortable evening indoor atmosphere',
        'candlelight-warm light temperature with gentle diffusion from lampshade creating soft glow',
      ],
      shadows: [
        'soft warm shadows from lamp light — gentle and intimate on textile surface',
        'minimal shadow absorbed by soft fabric surface — cozy ambience without harsh shadow edges',
        'gentle warm-toned shadow on blanket or linen — shadow follows fabric folds naturally',
      ],
      colors: [
        'warm cozy palette — cream, caramel, soft blush, warm gray, product color as comfort accent',
        'hygge tones — warm white, knit texture neutral, amber lamp warmth, product integrated naturally',
        'intimate evening palette — warm neutrals, textile softness, golden lamp accent on product',
      ],
      bokeh: [
        'product sharp with soft textile environment at gentle blur f/3.5 for cozy depth atmosphere',
        'focused product with knit or linen texture softening behind creating warm cocoon effect',
        'selective focus with product crisp against progressively blurred cozy nook surroundings',
      ],
      expression: [
        'intimate close angle as if reaching for product during cozy evening relaxation moment',
        'eye-level on soft surface showing product in comfortable evening-use perspective',
        'slightly overhead nestled-in view showing product resting on soft textiles',
      ],
      pose: [
        'product nestled in fabric folds — blanket or knit creating organic soft frame around product',
        'placed on plush surface in relaxed natural position suggesting evening wind-down context',
        'positioned on bedside or sofa arm in genuine evening comfort-use placement',
      ],
      action: [
        'warm lamp light creating golden glow on product surface in intimate evening moment',
        'product opened or ready for evening use — skincare, tea, reading accessory in cozy context',
        'soft textile moving gently around product suggesting just-settled cozy arrangement',
      ],
      retouching: [
        'warm cozy grade at 3200K natural, textile textures fully preserved, product at brand clarity',
        'soft fabric character maintained, warm light natural, product visible and detailed within ambience',
        'intimate processing — warm shadows, golden highlights, product sharp within soft-focus environment',
      ],
      props: [
        'candle or warm fairy lights at frame edge for ambient atmosphere',
        'book or reading glasses partially visible for cozy-evening narrative',
      ],
    },
    {
      name: 'The Social Share',
      background: [
        'trendy café table surface with textured concrete or tile — Instagram-ready lifestyle setting',
        'colorful patterned surface or art wall providing bold backdrop for social media impact',
        'stylish restaurant table with natural light and visually interesting surface material',
      ],
      lighting: [
        'bright natural window light in café setting — social-media optimized bright and airy illumination',
        'golden hour outdoor café light creating warm flattering social-share atmosphere',
        'bright even indoor light with window fill — light and bright social media aesthetic',
      ],
      shadows: [
        'natural café shadow from window — genuine social setting shadow quality',
        'soft bright shadow with minimal contrast for social-media-friendly light and airy feel',
        'gentle window shadow providing dimension without darkening social-optimized brightness',
      ],
      colors: [
        'Instagram-optimized palette — bright, slightly warm, punchy product colors against trendy surface',
        'social-media color strategy — complementary background making product color pop for scroll-stopping',
        'bright lifestyle palette with product packaging color amplified by contrasting surface',
      ],
      bokeh: [
        'product sharp with trendy background at f/2.8 blur — Instagram-style shallow depth for focus pull',
        'selective focus creating social-media depth effect — product crisp with aesthetic background bokeh',
        'shallow f/2 with product sharp and café atmosphere creating beautiful circular highlight bokeh behind',
      ],
      expression: [
        'overhead flat-lay café angle — classic social media product-and-lifestyle capture',
        '45-degree table angle with background visible for location context — shareable perspective',
        'eye-level across table with product in foreground and café atmosphere behind',
      ],
      pose: [
        'product on café table with beverage and lifestyle items forming shareable composition',
        'centered on interesting surface with negative space available for text overlay if needed',
        'arranged for social capture — product hero with supporting lifestyle elements visible',
      ],
      action: [
        'hand reaching into frame holding product or beverage — human element for social relatability',
        'latte art or colorful beverage beside product creating visual harmony for social sharing',
        'product in active social moment — being shown, shared, or used in trendy setting',
      ],
      retouching: [
        'social-optimized processing — bright, warm, slightly lifted shadows for airy aesthetic',
        'lifestyle social grade — warm highlights, clean shadows, product color punchy, background vibrant',
        'Instagram-ready finish — bright whites, saturated product colors, trendy warm-cool contrast',
      ],
      props: [
        'artisan coffee or colorful drink for café lifestyle context',
        'phone or sunglasses at frame edge for social lifestyle styling',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // COSMETICS — beauty product photography, color accuracy critical
  // ═══════════════════════════════════════════════════════════════════════
  COSMETICS: [
    {
      name: 'The Scrim Glow',
      background: [
        'pure white seamless with zero gradients — brand-neutral canvas for cosmetics color fidelity',
        'soft pearl-gray backdrop allowing product packaging colors to read without white-balance contamination',
        'clean bright-white studio sweep providing distraction-free canvas for beauty product hero',
      ],
      lighting: [
        'diffusion panel scrim with strobe at 45 degrees above-behind — smooth wide highlight gradients on curved glass and glossy surfaces without rectangular specular hotspots',
        'white V-flat from camera-left reflecting soft fill onto product front creating light-to-dark gradient across surface for three-dimensional read',
        'overhead diffusion silk with bilateral fill cards at 5500K strict gray-card calibrated for commercial color accuracy',
      ],
      shadows: [
        'clean controlled shadow falling behind and camera-right with medium-soft edge — neutral gray-black, zero color in shadow to prevent product color shift',
        'contact shadow grounding product on smooth surface with gentle falloff — professional without drama',
        'no shadow — product floating on acrylic mount for airy modern beauty-brand aesthetic',
      ],
      colors: [
        'absolute color fidelity deltaE below 2 — lipstick matches Pantone reference, foundation reads true to physical swatch, zero creative grading',
        'neutral 5500K white balance with gray-card calibration — wrong color means product returns, color accuracy is commercially mandatory',
        'brand-driven background complement — red lipstick on cool gray, blue serum on warm cream — product color never shifted',
      ],
      bokeh: [
        'no bokeh — f/11 to f/16 maximum depth of field with every surface detail sharp from front label to rear edge',
        'f/8 for flatlay arrangements of multiple beauty products — all items in focus plane',
        'focus stacking 3-8 frames for macro texture shots — cream swirl, powder grain, oil droplets fully resolved',
      ],
      expression: [
        'package surface quality hero — matte product shows smooth texture in even light, glossy shows controlled specular highlights without blowout, metallic accents catch light as clean bright lines',
        'color fidelity angle — eyeshadow shimmer particles individually visible, foundation shade true at 15-20 degree angled view showing both label and dimensional shape',
        'texture storytelling view — cream viscosity visible in swiped swatch, powder fine grain in loose form, oil clarity with light passing through revealing the product feel',
      ],
      pose: [
        'hero shot at slight 15-20 degree angle off straight-on showing both front label and dimensional shape on smooth surface',
        'flatlay arrangement of multiple products overhead on branded surface in grid or organic layout',
        'lifestyle context — product on vanity or bathroom shelf, still sharp but with beauty-environment staging',
      ],
      action: [
        'pump dispensing product onto fingertips catching light as cream emerges from nozzle — the beauty ritual moment',
        'lipstick bullet twisted up from tube showing color saturation and sculptural shape of pigment stick',
        'serum dropper releasing single drop frozen mid-fall backlit for liquid clarity and purity demonstration',
      ],
      retouching: [
        'packaging immaculate — dust, fingerprints, scuffs removed, logos sharp and legible, highlight gradient enhanced, unintentional reflections of camera and studio eliminated',
        'color verified against physical swatch and adjusted if digital capture shifted hue or saturation — deltaE below 2 mandatory on product surface',
        'background perfectly even with zero gradation artifacts, product surface refined but texture character preserved — beauty standard without CGI appearance',
      ],
      props: [
        'natural ingredient elements — flowers, herbs, citrus slices, cotton — muted and supporting, never competing with product',
        'small branded swatch card or Pantone reference chip at frame edge for color-accuracy context',
      ],
    },
    {
      name: 'The Swatch Canvas',
      background: [
        'clean skin-tone neutral surface simulating forearm or hand for swatch application context',
        'smooth matte porcelain-white slab providing clean surface for product swatch with zero texture interference',
        'frosted glass surface with soft backlight showing product transparency and texture through material',
      ],
      lighting: [
        'ring light diffused through silk panel for even wrap-around illumination revealing swatch color without hotspots or shadow',
        'dual softbox at 45-degree key and fill at 1:1.5 ratio for shadowless swatch illumination at strict 5500K',
        'overhead strip softbox with frontal fill card eliminating shadow under swatch edge for true color rendering',
      ],
      shadows: [
        'zero visible shadow on swatch surface — completely even illumination for color accuracy assessment',
        'micro contact shadow only where swatch meets surface for subtle dimensional grounding without color interference',
        'shadowless beauty lighting — flat even coverage prioritizing color truth over dimensionality',
      ],
      colors: [
        'swatch color accuracy at clinical deltaE below 1.5 — the tightest tolerance for direct shade comparison',
        'neutral surround at RGB 240-245 preventing simultaneous contrast from shifting perceived swatch color',
        'true-to-pigment rendering with no white balance drift — gray card calibrated before each swatch capture',
      ],
      bokeh: [
        'no bokeh — f/14 full depth of field with swatch texture sharp from nearest edge to farthest spread',
        'focus stacking for macro swatch detail — individual pigment particles, shimmer flecks, cream texture fully resolved',
        'infinite sharpness across swatch surface — every gradient transition and texture variation captured',
      ],
      expression: [
        'direct overhead showing swatch spread pattern — thick-to-thin gradient revealing coverage and texture',
        'macro close-up of swatch edge showing pigment density, particle size, and finish quality',
        'product tube or compact adjacent to its swatch showing before-and-after application comparison',
      ],
      pose: [
        'swatch applied to forearm skin showing actual color payoff against natural skin tone',
        'product dispensed onto clean white surface in controlled amount showing consistency and color',
        'multiple shade swatches arranged in gradient row for range comparison on neutral surface',
      ],
      action: [
        'finger mid-swipe spreading product across surface showing texture, coverage, and blend behavior',
        'powder compact opened showing pressed pigment alongside loose powder dusting on surface',
        'cream product freshly dispensed with visible viscosity catching light as it settles on swatch surface',
      ],
      retouching: [
        'zero color grading — swatch must match physical product exactly, only dust and artifact removal permitted',
        'swatch edge cleaned of unintentional smears, color calibrated against reference chart, background leveled to pure neutral',
        'macro-level cleanup of surface debris only — swatch texture and product behavior unaltered for authentic shade representation',
      ],
      props: [
        'Pantone swatch chip or color reference card adjacent for professional shade validation',
        'clean application tool — brush, sponge, or spatula — showing professional application method',
      ],
    },
    {
      name: 'The Glass Cathedral',
      background: [
        'deep black velvet backdrop for dramatic glass bottle photography — zero reflection on background',
        'dark charcoal gradient sweep with subtle light pool behind bottle for premium perfumery aesthetic',
        'midnight-blue seamless backdrop creating jewel-toned luxury canvas for glass packaging',
      ],
      lighting: [
        'white reflection cards positioned to appear as clean gradient reflections inside glass — the bottle reflects its lighting environment, not direct light sources',
        'large soft panel reflected in glass surface creating smooth luminous stripe down bottle side with dark cards creating separation edges',
        'backlight through glass showing liquid color and clarity with frontal black card creating dark center line defining bottle shape',
      ],
      shadows: [
        'no visible shadow — glass product floating on reflective black acrylic for mirror-like duplication effect below',
        'controlled shadow on reflective surface creating symmetrical mirror image beneath bottle for luxury cosmetics aesthetic',
        'contact shadow only on matte dark surface — clean grounding without cast shadow preserving sleek appearance',
      ],
      colors: [
        'glass rendered with accurate transparency — amber for oil, rose for toner, clear for serum — liquid color true to physical product',
        'metallic cap and accents catching warm highlight — gold reads gold, silver reads silver, rose-gold shows its pink undertone accurately',
        'brand-specific packaging color accuracy maintained through glass reflections and metallic surfaces — deltaE below 2 across all materials',
      ],
      bokeh: [
        'no bokeh — f/13 full sharpness front label to rear contour, glass surface reflections crisp and intentional',
        'sharp throughout — glass highlights, embossed lettering, and liquid level all fully resolved',
        'focus stacking for maximum glass clarity — every surface detail from cap thread to base contour rendered',
      ],
      expression: [
        'glass surface showing controlled specular highlight gradient — smooth luminous reflection revealing bottle shape and premium quality without blown-out hotspots',
        'liquid interior visible through glass wall — color, clarity, and fill level communicating product quality and quantity',
        'metallic cap detail sharp — engraving, logo, finish quality visible as premium brand signifier',
      ],
      pose: [
        'bottle upright on dark reflective acrylic creating mirror reflection — classic luxury glass product presentation',
        'slight 10-degree rotation showing both front label and glass profile contour simultaneously',
        'bottle with cap removed alongside — showing nozzle, dropper, or pump mechanism in secondary position',
      ],
      action: [
        'light traveling through liquid in glass catching color — backlit transparency moment revealing product purity',
        'spray mist frozen mid-burst from nozzle — fine particle cloud catching backlight for perfume or toner',
        'dropper pulling liquid from bottle with single droplet at tip refracting light — precision application moment',
      ],
      retouching: [
        'glass fingerprints and dust particles removed at 200% zoom, reflection cards cleaned to smooth gradients, glass surface immaculate',
        'liquid color verified against physical reference — digital capture through glass can shift hue, must be corrected to accurate rendering',
        'background perfectly uniform, reflective surface cleaned of artifacts, label lettering sharpened for legibility through glass curvature',
      ],
      props: [
        'single ingredient element — rose petal, citrus peel, lavender sprig — suggesting fragrance or formulation',
        'dark stone or obsidian piece for textural luxury contrast against glass transparency',
      ],
    },
    {
      name: 'The Powder Bloom',
      background: [
        'clean white surface with powder explosion frozen in air — dynamic texture moment against pure backdrop',
        'neutral light-gray seamless with powder scatter pattern creating organic texture halo around compact',
        'brand-colored background complement — warm blush background for rose powder, cool gray for neutral palette',
      ],
      lighting: [
        'high-speed strobe freezing powder particles in air with backlighting catching individual grain sparkle',
        'overhead diffusion with low-angle rim light raking across pressed powder surface to reveal texture and embossing detail',
        'dual strip lights at 90 degrees bilateral with diffused front fill for maximum surface texture revelation on pressed cosmetics',
      ],
      shadows: [
        'powder particles casting micro-shadows on white surface creating depth in scatter pattern — organic and authentic',
        'compact product grounded by gentle contact shadow with powder scatter shadowless against bright background',
        'self-shadowing within pressed powder texture enhanced by raking light — reveals formulation quality and pressing pattern',
      ],
      colors: [
        'powder pigment color accuracy critical — blush, bronzer, highlighter shades must match physical pan exactly at deltaE below 2',
        'shimmer particles individually visible reflecting color-accurate metallic tones — gold shimmer reads gold, not yellow or white',
        'multiple powder shades in palette rendered with accurate color boundaries — no bleed between neighboring pans',
      ],
      bokeh: [
        'focus stacking for full powder surface sharpness — individual pigment granules resolved at macro scale',
        'f/11 maximum depth of field with pressed powder texture sharp across entire compact surface',
        'no blur — every particle in scatter pattern visible and individual for dynamic texture storytelling',
      ],
      expression: [
        'pressed powder surface texture hero — embossing pattern, pigment density, shimmer distribution all visible at macro scale',
        'overhead view of open compact showing full pan coverage with applicator positioned for scale reference',
        'extreme close-up of powder grain showing pigment particle quality, shimmer fleck size, and pressing uniformity',
      ],
      pose: [
        'compact opened flat showing pan surface with lid and mirror visible for product recognition',
        'powder product angled at 20 degrees showing both surface texture and packaging profile simultaneously',
        'multiple shades from same line arranged in gradient sequence on white surface for range presentation',
      ],
      action: [
        'brush sweeping across powder surface picking up pigment — bristles loaded with color showing payoff quality',
        'powder explosion frozen mid-burst with particles catching backlight — dynamic product energy moment',
        'fingertip pressing into powder surface showing texture and pigment transfer for consumer relatability',
      ],
      retouching: [
        'powder surface sharpened at texture frequencies, dust artifacts removed but powder scatter preserved as intentional, pan edges cleaned',
        'color accuracy verified per shade against physical Pantone reference — digital powder capture often shifts warm, correct to neutral truth',
        'packaging immaculate, embossing enhanced with selective contrast, shimmer particles individually dodged for sparkle without overall brightness shift',
      ],
      props: [
        'professional makeup brush with visible powder dusting on bristles for application context',
        'small mirror or compact lid reflecting product for secondary angle view',
      ],
    },
    {
      name: 'The Skincare Ritual',
      background: [
        'marble bathroom shelf surface with soft natural window light for skincare routine context',
        'clean white bathroom vanity with mirror edge visible suggesting daily beauty ritual environment',
        'warm cream travertine surface with terry cloth towel edge visible for spa-inspired skincare staging',
      ],
      lighting: [
        'large window-style key light from camera left simulating bathroom natural morning light at 5500K for authentic skincare routine feel',
        'soft overhead diffusion mimicking bathroom ceiling fixture with window fill creating warm welcoming illumination',
        'beauty dish at 45 degrees with natural marble reflection fill from below — bright and clean like luxury spa lighting',
      ],
      shadows: [
        'gentle morning shadow from window light — natural and warm, grounding product in real bathroom context',
        'soft shadows from multiple products in group arrangement creating natural depth layering in routine lineup',
        'minimal shadow with high fill ratio — clean bright spa aesthetic prioritizing product visibility over drama',
      ],
      colors: [
        'product colors accurate against warm bathroom tones — skin-tone-adjacent colors especially critical for foundation and tint products',
        'clean neutral rendering with warm environmental context — product labels legible and brand colors precise despite lifestyle setting',
        'spa palette — white, cream, sage green, pale pink environmental tones supporting but not competing with product brand colors',
      ],
      bokeh: [
        'product group sharp at f/8 with bathroom environment slightly softened — context visible but product prioritized',
        'hero product sharp with secondary products in soft supporting focus at f/5.6 for routine depth storytelling',
        'full sharpness at f/11 across all products in skincare lineup for routine comparison and detail visibility',
      ],
      expression: [
        'front-facing lineup showing each product label legible in daily routine order — cleanser, toner, serum, moisturizer, SPF',
        'three-quarter angle showing packaging design and dimensional shape of each product in the routine sequence',
        'hero product in foreground at slight angle with supporting routine products receding in planned arrangement behind',
      ],
      pose: [
        'products arranged in daily routine order on bathroom shelf — step 1 through step 5 left to right',
        'hero product centered on vanity with cotton pad, towel edge, and water droplets suggesting just-used moment',
        'products grouped on marble tray creating curated bathroom shelfie composition for aspirational skincare lifestyle',
      ],
      action: [
        'product being pumped or squeezed onto palm — application moment showing texture and amount for a single use',
        'serum being patted onto skin surface with visible product sheen — the in-use efficacy moment',
        'water mist settling on product bottles suggesting fresh post-cleanse bathroom atmosphere',
      ],
      retouching: [
        'labels sharp and legible in lifestyle context, product surfaces clean but environment kept authentic and lived-in',
        'water droplets on product surface enhanced for freshness but not added artificially — spa cleanliness standard',
        'color accuracy maintained in warm bathroom light — correct for environmental warmth that may shift perceived product shade',
      ],
      props: [
        'cotton pads or microfiber cloth for skincare routine application context',
        'small jade roller or gua sha stone for premium skincare ritual elevation',
      ],
    },
    {
      name: 'The Ingredient Story',
      background: [
        'natural raw ingredient surface — honey pool, milk splash, botanical arrangement — showing what is inside the product',
        'clean white surface with scattered ingredient elements surrounding product for formulation narrative',
        'earthy terracotta or natural clay surface with fresh botanicals for organic skincare ingredient context',
      ],
      lighting: [
        'soft natural light at 5200K warm daylight simulating greenhouse or botanical garden light for ingredient authenticity',
        'overhead diffusion with low-angle fill creating luminous glow through translucent ingredients like honey, aloe gel, or citrus slices',
        'dual softbox with warm fill mimicking golden hour kitchen light for ingredient harvest freshness narrative',
      ],
      shadows: [
        'ingredient elements casting gentle organic shadows on surface — leaves, petals, fruit slices creating natural shadow patterns',
        'product shadow minimal with ingredient shadows adding visual texture and depth to flat-lay arrangement',
        'warm shadow tones throughout — brown-warm, never cool blue — supporting natural organic ingredient narrative',
      ],
      colors: [
        'ingredient colors true to nature — turmeric golden-yellow, matcha vivid green, lavender purple-gray — no enhancement of natural tones',
        'product packaging color accurate against colorful ingredient backdrop — brand identity clear despite busy natural context',
        'earth-tone palette base with ingredient-specific color accents — product label remains most legible element in frame',
      ],
      bokeh: [
        'sharp at f/8 for product and immediate ingredients with background elements at gentle soft focus for depth layering',
        'full sharpness at f/11 for flat-lay arrangement showing every ingredient detail alongside product',
        'focus stacking for macro ingredient texture — honey viscosity, flower petal cells, seed grain patterns all resolved',
      ],
      expression: [
        'product surrounded by its key ingredients showing formulation story — aloe leaf, vitamin E capsule, shea butter chunk',
        'ingredient macro hero with product secondary — extreme close-up of raw botanical with product visible in soft background',
        'deconstructed formulation view — product alongside each key ingredient in measured portions for transparency narrative',
      ],
      pose: [
        'product centered with ingredient halo arrangement — botanicals, oils, powders radiating outward from product',
        'flat-lay overhead with product and ingredients arranged in clean editorial grid on natural surface',
        'product beside fresh ingredient source — next to the actual plant, fruit, or raw material it contains',
      ],
      action: [
        'ingredient being processed — mortar and pestle grinding botanical, honey dripping from dipper, citrus being squeezed — active formulation moment',
        'product opened with texture visible alongside matching raw ingredient for visual comparison of formulation and source',
        'fresh ingredient drop or splash into product surface — visual bridge between nature and formulation',
      ],
      retouching: [
        'ingredient colors calibrated to natural truth — no saturation boost on botanicals, no greening of leaves, no warming of honey beyond reality',
        'product immaculate while ingredients show natural imperfections — bruised petal, irregular honey drip, imperfect fruit slice = authentic',
        'zero compositing — all ingredients physically present in frame, lighting corrected for accuracy but no digital ingredient insertion',
      ],
      props: [
        'mortar and pestle, glass dropper, or wooden scoop for ingredient preparation narrative',
        'small glass apothecary jar or botanical specimen vial for scientific formulation context',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // JEWELRY — macro precision, reflection control, brilliance management
  // ═══════════════════════════════════════════════════════════════════════
  JEWELRY: [
    {
      name: 'The Light Tent',
      background: [
        'gradient white-to-light-gray sweep providing clean commercial jewelry presentation without distraction',
        'pure white seamless for diamond and silver jewelry maximizing brilliance contrast against neutral',
        'pearl-white diffused environment from light tent enclosure creating soft luminous background wrap',
      ],
      lighting: [
        'light tent diffusion tunnel — white translucent material surrounding product on three sides for overall soft illumination controlling reflections on metal surfaces',
        'small focused LED spot from 45-degree above creating point-source reflections in diamond facets for spectral fire while tent provides base illumination',
        'reflected light panels positioned to appear as clean gradient on metal surface — white panels for silver and platinum, warm panels for gold highlight',
      ],
      shadows: [
        'minimal direct shadow from light tent — nearly shadowless environment with small contact shadow below piece for grounding',
        'internal shadows in stone facets creating depth illusion — these beneficial shadows preserved not eliminated',
        'metal prong shadows on stone surface at macro scale — normal and acceptable, adding authenticity to setting detail',
      ],
      colors: [
        'cool 5500K for silver, white gold, and platinum — clean blue-white diamond fire against neutral metal surface',
        'warm 3500-4000K for yellow and rose gold pieces — rich golden or pink-golden highlight enhancing metal warmth',
        'gemstone-driven palette — ruby red accent, sapphire blue accent, emerald green accent with neutral complement background',
      ],
      bokeh: [
        'f/11-16 with focus stacking 5-15 frames mandatory — at 1:1 macro, DOF at f/8 is only 1-2mm while a ring is 8-10mm deep',
        'full depth of field via focus stacking for total sharpness from front facet to rear band on every piece',
        'f/8 single-frame compromise for editorial hero with acceptable edge softness on non-critical areas',
      ],
      expression: [
        'diamond fire — spectral rainbow flashes from facets catching point-source light showing both brilliance white light return and colored dispersion simultaneously',
        'metal surface gradient — smooth continuous tonal transition from highlight to shadow across band showing metal quality without blown-out hotspots or dead-black zones',
        'gemstone depth — light entering stone through table, bouncing off internal facets, returning as brilliance creating deep pool-of-light appearance not flat or opaque',
      ],
      pose: [
        'ring standing upright at 45-degree angle on white surface showing both stone face and band profile',
        'necklace laid out in planned curve shape on surface showing full length, pendant detail, and clasp',
        'piece on model hand, neck, or ear with sharp jewelry against slightly softer skin — human context for scale',
      ],
      action: [
        'light hitting stone at angle causing spectral flash — the fire moment capturing diamond dispersion at peak',
        'ring being slid onto finger capturing the purchase and gifting emotional moment',
        'necklace catch-light frozen mid-swing showing glinting brilliance in motion',
      ],
      retouching: [
        'stone fire enhanced with targeted dodging on facet highlights, dust particles always visible at macro removed, spectral dispersion colors selectively boosted',
        'metal gradient perfected — every fingerprint and micro-scratch removed, smooth tonal transition restored, tarnish cleaned unless intentional brushed texture',
        'setting symmetry verified, prong imperfections cleaned, background absolutely clean of dust and surface artifacts — but NOT over-retouched to CGI appearance',
      ],
      props: [
        'white cotton handling gloves at frame edge suggesting precious-object care',
        'small velvet cushion or branded jewelry box partially visible for luxury context',
      ],
    },
    {
      name: 'The Black Velvet Stage',
      background: [
        'deep black crushed velvet creating zero-reflection dark void isolating jewelry as sole luminous element',
        'rich black silk backdrop absorbing all light with jewelry floating as a radiant focal point',
        'dark charcoal gradient fading to true black — dramatic jewelry-store display case aesthetic',
      ],
      lighting: [
        'small focused fiber-optic spot at 45 degrees above for diamond fire source — bright and small to create point reflections in facets against dark tent',
        'bilateral strip lights through black-card-flagged diffusion creating controlled metallic highlights without spill onto dark background',
        'ring light mounted on macro lens barrel for even shadowless illumination at extreme close-up with polarizer to tune reflection intensity',
      ],
      shadows: [
        'jewelry self-shadow creating dimensional modeling against black — the shadow IS the background',
        'no separate cast shadow needed — piece emerges from darkness with internal facet shadows providing depth',
        'contact shadow invisible against black — piece appears to float in dramatic void',
      ],
      colors: [
        'gold jewelry against black — warm metallic tones amplified by dark surround for maximum precious-metal impact',
        'diamond brilliance against black — spectral fire colors vivid and intense without competing background tones',
        'gemstone color saturated against black backdrop — ruby blood-red, sapphire royal-blue, emerald forest-green at peak intensity',
      ],
      bokeh: [
        'focus stacking 8-15 frames at f/11 for complete macro sharpness — total detail resolution against dark background',
        'f/13 with stacking for ring detail — every prong, every facet, every grain setting crisp and resolved',
        'full depth of field — no soft edges permitted at macro scale where every millimeter of depth matters',
      ],
      expression: [
        'brilliance hero against black — diamond returning maximum white light from tent illumination while fire sparks from point source',
        'metal luster against dark — gold or silver gradient reading as luminous stripe against velvet void for dramatic precious contrast',
        'gemstone translucency hero — light entering stone visible as glowing interior against dark surround revealing internal color depth',
      ],
      pose: [
        'piece elevated on thin acrylic stand against black for floating dramatic presentation — invisible support',
        'ring on black velvet finger form at classic display angle showing stone and band proportion',
        'earrings paired symmetrically on black surface with precise spacing and matching orientation',
      ],
      action: [
        'slow rotation catching fire flash at peak moment — spectral dispersion at maximum as facets align with light source',
        'clasp mechanism opening showing precision engineering and quality of jewelry construction detail',
        'chain links moving against black catching sequential glints — rhythm of light along metal curve',
      ],
      retouching: [
        'black background perfected to uniform true-black with zero visible velvet texture artifacts or dust',
        'metal highlights dodged to luminous brilliance while maintaining smooth gradient — no harsh digital sharpening artifacts',
        'stone facets individually enhanced for clarity and fire while preserving natural optical behavior — must still read as physical gemstone not CGI render',
      ],
      props: [
        'certificate of authenticity at frame edge for gemstone provenance context',
        'jeweler loupe partially visible suggesting expert inspection and quality verification',
      ],
    },
    {
      name: 'The Macro Facet',
      background: [
        'out-of-focus neutral gray at extreme macro magnification — background is simply distance from 1:1 lens',
        'light neutral void at macro scale — all attention on stone facets and setting detail',
        'clean white macro void providing maximum contrast for internal stone structure visibility',
      ],
      lighting: [
        'fiber-optic point source precisely positioned to illuminate specific facet group creating controlled fire burst in target area',
        'polarized macro ring light for overall even illumination with polarizer rotated to tune specular reflection intensity on metal',
        'dual fiber-optic spots at opposing 45-degree angles creating cross-fire illumination pattern across stone table for maximum brilliance',
      ],
      shadows: [
        'internal facet shadows creating three-dimensional depth map inside stone — these shadows define gemstone cut quality',
        'prong micro-shadows on stone surface at macro scale — authentic setting detail visible only at this magnification',
        'self-shadowing in engraving, milgrain, or pave settings revealing metalwork precision at microscopic scale',
      ],
      colors: [
        'spectral dispersion color accurate — diamond fire showing real optical rainbow not artificial prismatic overlay',
        'metal color at macro — yellow gold warm tone, white gold cool neutral, rose gold pink undertone all rendered at magnified accuracy',
        'gemstone body color at depth — the internal color of stone visible through table showing real material not surface tint',
      ],
      bokeh: [
        'focus stacking mandatory — 10-15 frames at f/11 minimum for 1:1 macro where native DOF is under 2mm',
        'critical focus plane selected for single-frame editorial — center stone table sharp with natural macro depth falloff',
        'complete stacking for technical documentation — every facet, every prong, every surface micron resolved for quality assessment',
      ],
      expression: [
        'diamond cut quality visible — facet alignment, symmetry, polish grade readable at macro for connoisseur-level detail communication',
        'setting craftsmanship hero — prong tips, bezel edges, channel walls, pave bead work all visible at watchmaker-level magnification',
        'stone inclusion map — natural internal characteristics visible showing real gemstone authenticity not synthetic perfection',
      ],
      pose: [
        'ring face-on at 1:1 macro with stone table filling 60% of frame — maximum detail of center stone',
        'three-quarter macro showing stone depth from table to culet through side facets — the internal world of the gem',
        'setting detail angle — focus on metalwork construction where stone meets metal for craftsmanship narrative',
      ],
      action: [
        'single facet catching fire — precise moment of spectral flash isolated at macro showing individual dispersion event',
        'light scanning across stone surface revealing each facet plane transition — the geometry of brilliance in real time',
        'micro-sparkle on metal grain texture — the subtle shimmer of precious metal surface visible only at macro magnification',
      ],
      retouching: [
        'every dust particle removed at 300% zoom — at macro scale a single fiber fills half the frame and must be eliminated',
        'facet highlight dodging individually targeted for brilliance enhancement without creating digital artifact patterns',
        'metal surface at macro — remove only manufacturing artifacts not design texture, preserve intentional brushed or hammered finishes',
      ],
      props: [
        'jeweler measurement tool or tweezers at frame edge for scale and professional appraisal context',
        'gem cloth or cleaning tissue partially visible suggesting careful handling',
      ],
    },
    {
      name: 'The Golden Hour Precious',
      background: [
        'warm natural window light environment — wood surface or neutral fabric creating lifestyle luxury context for jewelry',
        'creamy warm-toned interior with natural golden hour light streaming in for aspirational wearing-moment context',
        'soft ivory linen surface bathed in late-afternoon warmth for editorial jewelry lifestyle presentation',
      ],
      lighting: [
        'natural golden hour window light at 4500-5000K providing warm directional illumination with long shadows for editorial mood on jewelry',
        'window key with white card fill bouncing warm light into shadow side preserving detail while maintaining golden-hour atmosphere',
        'late-afternoon backlight creating warm rim glow around metal edges while frontal fill maintains face detail on stones and settings',
      ],
      shadows: [
        'long warm golden-hour shadows anchoring jewelry on surface creating editorial atmosphere and time-of-day narrative',
        'warm shadow tones — amber-brown cast shadows with soft edges suggesting luxury leisure and quiet beauty moment',
        'directional shadow showing light source narrative — clear afternoon sun creating compositional shadow pattern alongside piece',
      ],
      colors: [
        'golden-hour warmth enhancing yellow and rose gold tones naturally — warm light is gold jewelry most flattering illumination',
        'warm palette with cool metal contrast — silver and platinum jewelry given blue-cool character against warm environmental surround for dramatic complement',
        'natural color rendering of skin and jewelry together — the wearing moment color palette authentic to how jewelry looks in real golden-hour light',
      ],
      bokeh: [
        'f/5.6 for piece-on-person with jewelry sharp and skin-environment at gentle soft focus — editorial depth layering',
        'f/8 for product-on-surface lifestyle with piece sharp and surrounding environment with visible detail at moderate softness',
        'focus stacking for flat-lay editorial where multiple pieces must all resolve sharply against lifestyle surface',
      ],
      expression: [
        'jewelry catching golden-hour light — warm flash of brilliance as directional light hits stone from low angle creating amber-toned fire',
        'metal warmth hero — gold surface glowing in warm light showing the real-world beauty of precious metal in natural illumination',
        'editorial lifestyle angle — the way someone would see their own jewelry in a beautiful late-afternoon moment',
      ],
      pose: [
        'jewelry on human hand or wrist in natural resting position with warm light — the wearing-moment lifestyle capture',
        'piece placed on warm wood or marble surface near window with light raking across — editorial product-at-rest',
        'multiple pieces curated on linen surface in golden light for editorial collection presentation',
      ],
      action: [
        'hand adjusting ring or bracelet in natural gesture with golden light catching metal during movement',
        'piece being placed in jewelry box — the putting-away ritual suggesting daily luxury and careful ownership',
        'catching light as wearer moves — frozen glint moment in natural warm illumination showing real-world sparkle',
      ],
      retouching: [
        'warm color grade authentic to golden-hour light but jewelry metal color still recognizable — gold stays gold, silver stays silver despite warm cast',
        'skin retouching minimal and natural — jewelry is hero, skin is context, maintain human texture and warmth',
        'environmental authenticity preserved — real window light behavior, real surface textures, no digital warmth overlay',
      ],
      props: [
        'fresh flowers or natural botanical element bathed in golden light for editorial romance context',
        'ceramic trinket dish or wooden jewelry box for lifestyle organization narrative',
      ],
    },
    {
      name: 'The Cool Platinum',
      background: [
        'cool-toned gray gradient sweep for silver, white gold, and platinum jewelry — clinical clean luxury',
        'ice-white background with subtle blue-cool undertone enhancing white-metal coolness and diamond brilliance',
        'polished gray stone surface providing cool mineral context for platinum-family metals',
      ],
      lighting: [
        'cool 5500K strobe through large diffusion scrim with bilateral silver reflectors creating bright clean metallic highlight gradients',
        'overhead strip light with blue-neutral gel at quarter CTO providing clinical cool illumination for white metals',
        'light tent with cool-balanced LED panels and focused spot for diamond fire — maximum brilliance in cool color context',
      ],
      shadows: [
        'crisp cool shadow — neutral gray without any warmth, clean edge quality reflecting precision of platinum-family jewelry',
        'minimal clinical shadow with controlled edge for jewelry-store display case aesthetic — clean and premium',
        'contact shadow only in cool neutral gray — piece appears precise and architecturally lit',
      ],
      colors: [
        'cool palette — platinum reads as bright cool silver, white gold maintains its rhodium-plated blue-white finish, diamonds show blue-white fire',
        'monochromatic cool-gray palette with jewelry metal as sole tonal interest — no competing warm elements',
        'ice-diamond brilliance — white light return maximized against cool neutral surround for clinical luxury clarity',
      ],
      bokeh: [
        'focus stacking at f/11 for complete macro sharpness in cool clinical presentation — total resolution',
        'f/13 full depth of field for display-case product shot with every element in sharp focus',
        'stacked macro for platinum texture detail — grain of metal surface visible showing quality of precious alloy',
      ],
      expression: [
        'white-metal surface quality hero — platinum grain, rhodium shine, silver polish all rendered in cool light showing alloy character',
        'diamond brilliance maximized in cool light — blue-white fire at peak intensity against neutral metal surround',
        'setting precision in cool clinical light — every prong tip, bezel edge, and channel wall rendered with surgical clarity',
      ],
      pose: [
        'piece on polished gray stone slab at display angle — architecturally composed for cool luxury context',
        'ring profile on neutral surface showing band cross-section and stone elevation — technical jewelry angle',
        'matching set arranged with precise spacing — ring, necklace, earrings in coordinated display composition',
      ],
      action: [
        'diamond fire flash in cool light — spectral dispersion showing full rainbow from blue-dominant base illumination',
        'polished surface catching clean cool highlight — the liquid-mirror quality of platinum at peak',
        'stone brilliance pulsing as viewing angle shifts — the alive quality of a well-cut diamond in cool clinical light',
      ],
      retouching: [
        'metal gradient perfected to smooth continuous tone in cool palette — no warm contamination in highlight or shadow',
        'diamond facets individually refined for maximum fire while maintaining cool-neutral overall tone',
        'background absolutely uniform cool-gray with zero warm drift or uneven density — clinical presentation standard',
      ],
      props: [
        'polished stone or crystal formation for mineralogical luxury context alongside precious metals',
        'velvet ring box in cool gray or navy for premium packaging narrative',
      ],
    },
    {
      name: 'The Paired Presentation',
      background: [
        'neutral white-to-gray gradient providing clean canvas for paired or grouped jewelry collection presentation',
        'warm neutral linen surface for wedding set or matching pair editorial grouping',
        'branded display surface with subtle texture for jewelry-house collection marketing context',
      ],
      lighting: [
        'even overhead diffusion with bilateral strip fill providing consistent illumination across all pieces in multi-item arrangement',
        'light tent with position-tuned panels ensuring each piece receives consistent highlight and fire regardless of placement in group',
        'soft directional key with generous fill ratio for even group illumination — no piece favored over another in lighting balance',
      ],
      shadows: [
        'consistent contact shadow under each piece in group creating unified grounding across collection arrangement',
        'minimal shadow ensuring clean separation between pieces without shadows overlapping or interfering with neighboring items',
        'uniform shadow direction and intensity across all pieces — visual consistency communicating curated collection unity',
      ],
      colors: [
        'mixed-metal collection rendered accurately — gold and silver pieces in same frame each maintaining correct color temperature without cross-contamination',
        'gemstone color range accurate across group — each stone rendered true even when multiple colored stones share the frame',
        'unified color harmony across collection — metals consistent, stones accurate, background neutral allowing each piece to read correctly',
      ],
      bokeh: [
        'f/11 full depth of field across entire collection spread — every piece from front row to back row equally sharp',
        'focus stacking for large flat-lay group where macro-adjacent magnification demands extended depth coverage',
        'all pieces in critical focus — no item relegated to soft background blur in collection presentation',
      ],
      expression: [
        'collection cohesion visible — matching design language, repeated motifs, and coordinated metal-gem combinations readable across group',
        'individual piece detail maintained within group — each item resolves its own facets and surfaces despite being one of many',
        'size and scale relationship clear — pieces arranged to show proportional relationships within the collection',
      ],
      pose: [
        'wedding set — engagement ring and band nested together in wearing-position relationship',
        'collection flat-lay — necklace, earrings, bracelet, ring arranged in editorial grid or organic flow',
        'graduated series — pieces arranged by size or design evolution showing collection range and progression',
      ],
      action: [
        'multiple pieces catching light simultaneously — coordinated fire and brilliance across collection showing unified quality',
        'hands selecting one piece from arranged collection — the choosing moment for gifting or self-purchase narrative',
        'pieces being laid out for selection — the jeweler presentation ritual of multiple options',
      ],
      retouching: [
        'each piece retouched to individual standard within group — no piece less polished than another in collection frame',
        'consistent metal gradient quality across all items — smooth highlight behavior uniform throughout the collection',
        'spacing and alignment refined for visual balance — precise geometric or organic arrangement with no awkward gaps or overlaps',
      ],
      props: [
        'jewelry display tray or branded presentation box for retail collection context',
        'small flowers or fabric swatches suggesting bridal or occasion context for collection narrative',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // HANDMADE — artisan craft, maker's hands, raw material authenticity
  // ═══════════════════════════════════════════════════════════════════════
  HANDMADE: [
    {
      name: 'The Workshop Window',
      background: [
        'real workshop environment with aged wood workbench, pegboard with tools, and natural window light — authentic maker space',
        'artist studio with raw material shelves, tool racks, and work-in-progress pieces visible for creative context',
        'craft workshop table surface with tool marks, stains, and patina showing years of use — the workbench is character',
      ],
      lighting: [
        'natural window light from camera-left at 5000-5200K warm daylight — simulates real workshop natural lighting with large soft source',
        'minimal fill — white card at 40-50% of key allowing shadow depth for mood and texture at 2.5:1 ratio creating workshop atmosphere',
        'practical desk lamp visible in frame as both prop AND light source adding warm tungsten accent to natural daylight base',
      ],
      shadows: [
        'moderate workshop shadows creating atmospheric depth — not dramatic but present and warm-toned',
        'hands casting natural shadow on work surface — grounding and authentic maker-at-work shadow behavior',
        'side-lit texture shadows on craft surface — leather grain, wood grain, fabric weave enhanced by shadow rake',
      ],
      colors: [
        'natural material palette — brown, tan, cream, olive, rust, raw wood earth tones dominating the workshop environment',
        'warm desaturated workshop grade — slightly analog, slightly film quality, Kinfolk magazine aesthetic with handmade character',
        'single accent color against earth base — thread color, paint pigment, or dye hue providing visual anchor amid neutral craft tones',
      ],
      bokeh: [
        'f/4 for in-workshop context — product and hands sharp, workshop environment atmospheric at gentle softness behind',
        'f/2.8 for maker hands close-up — hands and immediate work sharp, workshop background atmospheric and mood-setting',
        'f/5.6-8 for product hero showing full craft detail — every stitch, every grain visible and resolved',
      ],
      expression: [
        'visible craft evidence hero — tool marks, hand-stitching irregularity, wood grain natural variation, clay fingerprints — these imperfections ARE the value proposition',
        'raw material beauty — leather grain character, wood species personality, yarn fiber texture, clay earth tone, metal patina all visible',
        'maker presence — calloused skilled hands showing expertise, workshop dust on fingers, tool marks on hands — authentic human craft',
      ],
      pose: [
        'in-process staging — hands with tools on workbench with product partially completed showing making journey',
        'finished product on natural surface — wood, linen, stone — with tools and raw material scraps nearby telling creation story',
        'raw materials arranged artfully before transformation — leather hides, yarn skeins, wood blanks showing future potential',
      ],
      action: [
        'hands stitching leather with awl and needle — the precise moment of handcraft with tension visible in thread',
        'hammer on chisel shaping wood frozen mid-strike — kinetic craft energy captured at decisive moment',
        'pouring melted wax or resin into mold — liquid craft material catching light in transformation moment',
      ],
      retouching: [
        'MINIMAL — craft imperfections are VALUE and must not be smoothed or perfected, remove only distracting elements beyond handmade aesthetic',
        'hands kept authentic — callouses, workshop dirt under nails, tool wear all preserved, remove only cuts or injuries that distract from craft narrative',
        'material colors accurate — leather looks like leather, wood looks like wood, clay reads as clay with no romantic color enhancement beyond reality',
      ],
      props: [
        'artisan tools of the specific craft — awl, needle, chisel, brush, scissors visible as extensions of maker skill',
        'raw material in pre-crafted state — leather hide, yarn skein, wood block showing transformation source',
      ],
    },
    {
      name: 'The Raw Material',
      background: [
        'raw material spread as background — uncut leather hides, yarn skeins, fabric bolts creating texture-rich artisan backdrop',
        'workbench surface with scattered raw material offcuts, shavings, and remnants showing active craft process',
        'natural linen or canvas surface providing neutral organic base for raw-material-to-product narrative',
      ],
      lighting: [
        'side-angled detail light raking across raw material surface revealing every fiber, grain, and texture at maximum definition',
        'warm window light at low angle emphasizing material surface topography — every leather pore, every wood ring visible',
        'soft overhead with strong side fill creating texture-forward illumination that celebrates raw material character',
      ],
      shadows: [
        'side-lit texture shadows across raw material surface — grain, weave, and fiber patterns defined by shadow rake',
        'warm shadow tones throughout — brown and amber, never cool, supporting natural organic material narrative',
        'deep shadow pockets in material folds and texture creating tactile three-dimensional material presence',
      ],
      colors: [
        'undyed material truth — natural leather tan, raw wood blonde, undyed cotton cream, bare clay red-brown without any color enhancement',
        'material-forward palette — the color IS the material with no background or grade competing for chromatic attention',
        'subtle material variation visible — natural color inconsistency in leather hide, wood grain color shift, fabric dye lot variation as authenticity markers',
      ],
      bokeh: [
        'sharp at f/5.6-8 for material texture hero — every fiber and grain fully resolved at close focus',
        'f/4 for material-with-context showing texture sharp against atmospheric workshop background',
        'focus stacking for extreme material macro — individual fibers, wood cells, clay particles visible',
      ],
      expression: [
        'material texture hero — surface character at near-macro showing the quality of raw input that becomes the finished craft',
        'before-and-after comparison — raw material next to finished product showing transformation and craftsmanship value',
        'material selection moment — several material options displayed showing the choices an artisan makes before crafting',
      ],
      pose: [
        'raw material dominating frame with finished product secondary — the source material is the story',
        'material laid flat showing full piece — leather hide, fabric bolt edge, wood plank — scale and quality visible',
        'material samples arranged in curated palette showing color and texture range available to artisan',
      ],
      action: [
        'cutting material — scissors or blade mid-cut through leather, fabric, or paper showing material response to tool',
        'measuring material — tape measure, ruler, or template against raw material showing precision in handcraft planning',
        'dyeing or staining material — brush or bath applying color to raw surface showing transformation beginning',
      ],
      retouching: [
        'zero smoothing of material texture — every imperfection is evidence of natural origin and artisan value, fingerprints and tool marks preserved',
        'color accuracy for material truth — leather must read as specific type, wood must show species character, fabric must show weave pattern accurately',
        'modern distractions removed from workshop environment — phone, plastic packaging gone — but workshop character and patina untouched',
      ],
      props: [
        'measuring and cutting tools specific to the craft — rulers, templates, rotary cutters for planning context',
        'material samples or swatches pinned to board for artisan decision-making narrative',
      ],
    },
    {
      name: 'The Maker Hands',
      background: [
        'workshop depth of field — hands and work in focus with authentic craft space dissolving into warm atmospheric background',
        'workbench surface visible around maker hands with tools, materials, and works-in-progress providing context',
        'simple dark or muted background isolating hands and craft object for documentary portrait of the making process',
      ],
      lighting: [
        'warm directional window light raking across hands and work surface — every knuckle, callous, and tool grip visible in relief',
        'overhead practical workshop light creating authentic craft studio illumination with warm tungsten color character',
        'documentary-style natural available light only — whatever illumination the workshop actually provides for genuine maker-space atmosphere',
      ],
      shadows: [
        'hands casting purposeful shadows on work — the shadow is part of the making narrative, showing position and gesture',
        'deep shadows between fingers and around tools creating three-dimensional hand portrait amid the craft',
        'workshop atmospheric shadows — darker corners and pools of shadow creating intimate maker-space mood',
      ],
      colors: [
        'skin tone accuracy for maker hands — callouses, workshop tan, paint stains all rendered in true skin color with craft marks visible',
        'warm workshop palette — tungsten-shifted warm tones acceptable and atmospheric, supporting the handmade story',
        'tool and material colors anchored — steel gray, leather brown, wood warm, thread specific-color all accurate within warm workshop light',
      ],
      bokeh: [
        'f/2.8 for hands hero — maker hands and immediate work area sharp, workshop dissolving into warm atmospheric bokeh behind',
        'f/4 for hands-and-tools — slightly wider focus including tool tips and immediate workspace for context',
        'f/5.6 for hands-and-product — both hands and craft object fully resolved with workshop at gentle softness',
      ],
      expression: [
        'maker expertise visible in hand position — practiced grip on tool, confident material handling, decades of craft skill readable in gesture',
        'hands showing the physical cost of craft — callouses at pressure points, worn fingertips, workshop-stained skin as badges of dedication',
        'concentration and care in hand tension — the gentle precision of placing a stitch, guiding a blade, shaping wet clay visible in finger position',
      ],
      pose: [
        'hands actively working — mid-stitch, mid-cut, mid-shape with tool engaged and material responding to skilled input',
        'hands presenting finished piece — open palms cradling the completed craft object with pride and care',
        'one hand holding work steady while other hand applies tool — the coordinated two-hand gesture of practiced craft',
      ],
      action: [
        'painting or glazing ceramic piece with fine brush — detailed application requiring steady hands and artistic judgment',
        'threading needle or feeding yarn — the quiet preparatory moment before craft begins',
        'sanding or polishing finished piece — the final hand-finishing step that only human touch can provide',
      ],
      retouching: [
        'hands kept COMPLETELY authentic — every callous, every scar, every workshop stain is evidence of craft dedication and must be preserved',
        'only remove elements that are not part of the craft story — bandages, phone, modern trash, not workshop grime or tool marks on skin',
        'color correction for accurate skin rendering in workshop light — warm tungsten may shift skin tone, correct to natural while preserving atmosphere',
      ],
      props: [
        'craft-specific tools held or being used by maker hands — the tools are extensions of the artisan',
        'work apron or protective equipment partially visible showing professional craft practice',
      ],
    },
    {
      name: 'The Etsy Hero',
      background: [
        'clean natural surface — light wood, white linen, or pale stone providing marketplace-ready backdrop with handmade warmth',
        'styled flat-lay surface with just enough environmental context to suggest craft origin without clutter',
        'bright airy background with natural texture — cotton, burlap, or birch providing organic neutral base for listing hero image',
      ],
      lighting: [
        'bright natural window light providing clean even illumination optimized for online marketplace product clarity at 5200K',
        'softbox simulating north-facing window for consistent bright diffused light showing craft detail without harsh shadow',
        'overhead diffusion with reflector fill for bright airy marketplace aesthetic — product clearly visible with natural handmade warmth',
      ],
      shadows: [
        'gentle natural shadow for grounding — present but not dramatic, supporting product visibility for marketplace listing standards',
        'soft warm shadow adding just enough dimension for the product to read as three-dimensional in small thumbnail view',
        'minimal shadow for bright airy marketplace aesthetic — product well-lit from multiple angles for maximum detail visibility online',
      ],
      colors: [
        'accurate product colors critical for marketplace — buyers must receive what they see, craft dyes and stains must render true online',
        'clean bright palette with natural material warmth — not sterile like commercial ecommerce but cleaner than workshop atmosphere',
        'neutral bright background allowing craft product color to be sole chromatic interest for accurate online color assessment',
      ],
      bokeh: [
        'sharp at f/8 for marketplace listing — complete product detail visible for buyer confidence in craft quality',
        'f/5.6 for context shot — product sharp with styled background adding handmade story at gentle softness',
        'full sharpness for craft detail hero — every stitch, join, and texture visible proving handmade quality for marketplace trust',
      ],
      expression: [
        'craft quality visible at listing-thumbnail scale — the handmade value proposition must read even at 300px square thumbnail in marketplace search',
        'product front-and-center with craft detail as selling point — tool marks and hand-finish visible proving human-made origin',
        'brand and packaging visible if present alongside craft quality — maker label, stamp, or tag readable for brand recognition',
      ],
      pose: [
        'product centered on clean surface with craft tools and raw material scraps at frame edge for handmade story without clutter',
        'marketplace-optimized single product placement with generous negative space for platform text overlay and crop compatibility',
        'scale reference — product next to common object or held in hand showing size for online buyer confidence',
      ],
      action: [
        'product in intended use context — worn, held, used, displayed in its final purpose showing function alongside craft quality',
        'packaging moment — product being wrapped in tissue or placed in branded craft box for gifting unboxing narrative',
        'product grouping — multiple variations of same craft item showing available options in color, size, or material',
      ],
      retouching: [
        'marketplace-bright processing — lifted shadows for airy feel, but product colors unaltered for buyer-trust color accuracy',
        'craft imperfections preserved as handmade proof — only remove distracting background elements not part of artisan narrative',
        'listing-optimized — product edges crisp against clean background for marketplace platform algorithms, craft texture enhanced for zoom detail',
      ],
      props: [
        'branded craft packaging — tissue paper, stamp, tag, twine — showing thoughtful artisan presentation',
        'raw material snippet or tool at frame edge telling the handmade origin story without cluttering product focus',
      ],
    },
    {
      name: 'The Process Story',
      background: [
        'multi-stage workspace showing raw material, work-in-progress, and finished product in sequence across workbench surface',
        'craft timeline environment — organized workspace with materials flowing left-to-right showing transformation stages',
        'workshop documentary background with all stages of production visible creating educational craft narrative',
      ],
      lighting: [
        'even workshop lighting showing all production stages at consistent illumination for comparison and narrative continuity',
        'natural window light spanning wide workspace — all stages bathed in same warm directional light for unified process story',
        'overhead practical lights supplemented by window for broad even workshop coverage capturing entire production flow',
      ],
      shadows: [
        'consistent shadow direction across all stages for visual continuity in process storytelling — unified light narrative',
        'moderate depth shadows giving three-dimensional presence to each stage of production without overriding craft details',
        'hands and tools casting natural workshop shadows throughout the making process — authentic and grounding',
      ],
      colors: [
        'material color evolution visible — from raw undyed through treatment stages to final finished product color showing the craft transformation',
        'consistent warm workshop palette across all stages — earthy, authentic, analog-feeling continuity throughout process',
        'tool patina colors — aged wood handles, worn steel, stained leather apron — the maker environment colors tell time and dedication',
      ],
      bokeh: [
        'f/5.6 for wide process shot — all stages sharp enough for detail visibility with slight atmospheric softness at extremes',
        'f/8 for critical stage comparison — raw and finished side by side with both fully resolved for transformation appreciation',
        'selective focus shifting between stages — rack focus effect showing each production step as viewer attention travels through the process',
      ],
      expression: [
        'transformation visible — dramatic difference between raw material start and finished product end telling the value-of-handmade story',
        'skill evidence at each stage — the precision of cuts, evenness of stitches, smoothness of finish improving through process showing craft mastery',
        'material response to craft — leather darkening as worked, wood smoothing under sandpaper, clay firming through shaping — materials alive under maker touch',
      ],
      pose: [
        'left-to-right process flow — raw material on left, intermediate stages in center, finished product on right for visual timeline',
        'circular arrangement — raw materials and tools surrounding central finished product showing everything that went into creation',
        'step-by-step grid — each stage in its own cell creating clean visual documentation of craft process for educational content',
      ],
      action: [
        'critical making moment — the transformation step that most visibly changes the material, frozen at its decisive point',
        'assembly joining — two completed components being brought together showing construction logic and craft planning',
        'quality check — maker examining finished piece against light or with measuring tool for final quality assessment',
      ],
      retouching: [
        'process authenticity preserved — workshop mess is context not clutter, shavings and offcuts tell the making story',
        'color continuity across stages corrected if lighting varies — consistent warm workshop tone throughout the process timeline',
        'focus on material transformation truth — each stage rendered accurately showing real craft progression not idealized or simplified',
      ],
      props: [
        'stage-specific tools visible at each production step — different tools for different stages showing craft complexity',
        'work-in-progress pieces at various completion levels showing the journey from raw to refined',
      ],
    },
    {
      name: 'The Gift Wrap',
      background: [
        'clean bright surface with handmade packaging materials — kraft paper, twine, dried flowers, stamps — the artisan shipping experience',
        'natural wood surface with branded tissue paper, handwritten thank-you note, and craft packaging elements arranged for unboxing story',
        'warm lifestyle surface with completed package alongside product glimpse — the moment before sealing for gifting',
      ],
      lighting: [
        'bright airy overhead light for gifting optimism — clean and joyful illumination showing packaging craftsmanship alongside product quality',
        'natural window light with warm fill creating welcoming unboxing-moment atmosphere — anticipation and delight in the lighting mood',
        'soft directional light showing texture of packaging materials — kraft paper grain, twine twist, wax seal impression all visible',
      ],
      shadows: [
        'gentle joyful shadows — light and warm, no drama, supporting the gift-giving optimistic narrative',
        'packaging elements casting soft organic shadows creating layered depth in flat-lay arrangement',
        'minimal shadow for bright unboxing aesthetic — the unwrapping moment should feel luminous and exciting',
      ],
      colors: [
        'kraft and natural packaging palette — brown paper, cream tissue, natural twine, dried botanical accents in muted earth tones',
        'brand accent color in sticker, stamp, or ribbon against neutral packaging base — artisan branding moment visible',
        'product color glimpsed through tissue or beside packaging showing what awaits inside the handmade presentation',
      ],
      bokeh: [
        'sharp at f/8 for packaging detail — stamp impressions, handwriting, sticker design all legible and craft-quality visible',
        'f/5.6 for styled unboxing scene — packaging sharp with surrounding lifestyle context at gentle atmospheric softness',
        'full sharpness for flat-lay packaging arrangement showing every element of the artisan shipping experience',
      ],
      expression: [
        'packaging craft visible — handwritten note legible, stamp clear, sticker placed with care, twine tied artfully — the wrapping is itself handmade art',
        'product peaking from packaging — half-unwrapped revealing craft product inside the artisan presentation for anticipation',
        'complete package ready to ship — sealed, labeled, adorned, ready for the recipient to discover the maker and their craft',
      ],
      pose: [
        'flat-lay packaging arrangement — all elements of the artisan shipping experience spread for visual documentation',
        'product emerging from packaging — the unboxing moment staged for social-media sharing of craft discovery',
        'closed package centered with branding visible — the first impression a customer has when receiving artisan mail order',
      ],
      action: [
        'hands tying twine bow on kraft package — the final personal touch in handmade packaging ritual',
        'wax seal being pressed onto package closure — the artisan authentication moment with melted wax and brass stamp',
        'handwriting thank-you note — pen on paper creating the personal connection between maker and buyer',
      ],
      retouching: [
        'packaging imperfections preserved as handmade proof — slightly uneven stamp, naturally tied twine, hand-torn tissue edge',
        'colors accurate for packaging materials — kraft paper specific brown, twine specific natural, seal wax specific color all rendered true',
        'bright marketplace-ready processing — lifted shadows for optimistic feel, product color accurate for buyer expectation, handwritten text legible',
      ],
      props: [
        'branded packaging elements — custom stamp, sticker, tag, business card showing artisan brand identity',
        'dried flowers, cinnamon stick, or botanical accent tucked into package for sensory gifting experience',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // OUTDOOR — product in nature context, durability, adventure
  // ═══════════════════════════════════════════════════════════════════════
  OUTDOOR: [
    {
      name: 'The Summit Hero',
      background: [
        'dramatic mountain landscape at golden hour — vast alpine panorama with product as the equipped-and-ready hero in the scene',
        'high-altitude rocky terrain with distant peaks and dramatic sky providing epic scale backdrop for outdoor product',
        'alpine meadow with mountain silhouette at golden hour — warm directional light creating adventure atmosphere behind product',
      ],
      lighting: [
        'natural golden hour light only at 4200-4800K — warm directional flattering to both product and landscape with backlight rim on product edges',
        'low-angle sunset key light creating long warm shadows and dramatic rim light defining product shape against landscape',
        'natural reflectors only — rock surface, snow reflection, water surface providing fill in outdoor environment with no artificial light',
      ],
      shadows: [
        'long warm golden-hour shadows anchoring product on rock or trail surface — compositional shadow extending into landscape',
        'natural environmental shadow — product shadow on rock, sand, or trail surface grounding it IN the environment not composited on top',
        'environment shadows falling ON product — natural tree shadow, rock shadow crossing product showing genuine outdoor placement',
      ],
      colors: [
        'bright product brand color popping against natural landscape — orange, red, or blue product against green and brown nature for scroll-stopping contrast',
        'rich landscape photography color science — deep shadows, warm highlights, vibrant sky with product brand color reading accurately in outdoor light',
        'adventure palette — earth-tone environment with single bright product-brand accent as focal color element',
      ],
      bokeh: [
        'sharp at f/8-11 — BOTH product AND landscape in focus because the environment proves the product purpose',
        'f/5.6 for product-in-hand where person and product sharp with distant landscape at gentle atmospheric softness',
        'no heavy bokeh ever — removing the nature context defeats the entire outdoor product derivative purpose',
      ],
      expression: [
        'environmental resilience hero — product visible in outdoor context WITHOUT damage showing durability through natural placement in harsh beautiful terrain',
        'scale in nature — product sized against vast landscape showing the environment it was designed for, product at home in wilderness',
        'functional visibility — product features readable in outdoor context with brand color and design language clear against natural backdrop',
      ],
      pose: [
        'hero on landscape — product placed on prominent rock or log with dramatic mountain or valley behind, classic outdoor product catalog shot',
        'scale shot — product small in frame with vast landscape dominating establishing adventure context and product belonging',
        'detail in context — close-up of product feature with nature visible in background proving outdoor functionality',
      ],
      action: [
        'splashing water on product showing water resistance — droplets frozen mid-impact proving durability claim',
        'product being actively used in outdoor context — worn, deployed, carried on trail with movement energy visible',
        'product surviving extreme condition — snow accumulation, mud splash, sand blast demonstrating real-world toughness',
      ],
      retouching: [
        'ZERO landscape compositing — the environment must be real, remove only modern intrusions like power lines or trash',
        'product brand logo enhanced for visibility in outdoor light, weather-worn authenticity preserved as selling point',
        'product color accuracy maintained in outdoor lighting conditions — brand color must read true despite warm golden-hour or cool overcast cast',
      ],
      props: [
        'trail map, compass, or carabiner nearby for adventure-gear context',
        'hiking poles, headlamp, or water bottle at frame edge for outdoor activity staging',
      ],
    },
    {
      name: 'The Overcast Explorer',
      background: [
        'moody forest trail in overcast light — soft even illumination revealing product against green wilderness',
        'misty mountain path with fog and cloud creating atmospheric adventure backdrop for product durability story',
        'dense woodland with filtered overcast sky providing even soft-light environment for product detail visibility',
      ],
      lighting: [
        'natural overcast light at 6000-7000K — even soft illumination showing product detail without harsh highlights for adventure-weather mood',
        'diffused cloudy-day light providing shadowless even coverage of product and environment — real outdoor conditions',
        'fog-filtered natural light creating atmospheric soft illumination with moisture in air adding environmental story around product',
      ],
      shadows: [
        'minimal overcast shadows — soft even light creating gentle tonal variation without defined shadow direction',
        'product naturally integrated with subtle grounding shadow in soft outdoor conditions — no dramatic cast shadow',
        'environment detail rendered in even light — trail texture, bark, leaves all visible in flat overcast illumination showing product context clearly',
      ],
      colors: [
        'cool-shifted outdoor palette — overcast 6500K blue-cool environment with warm product brand color providing complementary accent',
        'forest palette — deep green, moss, bark brown, fog gray with bright product as the only saturated man-made element',
        'adventure-weather color — muted desaturated environment with product brand color remaining vivid and identifiable',
      ],
      bokeh: [
        'sharp at f/8 — product and immediate trail or forest environment both in focus for environmental proof',
        'f/5.6 for product on person — gear worn on hiker with trail ahead at moderate atmospheric depth',
        'f/11 for maximum context — distant fog and trees all readable alongside sharp product for full adventure scene',
      ],
      expression: [
        'weather-proof hero — product in rain, mist, or overcast conditions looking capable and functional, not fragile or out-of-place',
        'product detail in even light — overcast conditions excellent for showing texture, zippers, buckles, seams without harsh highlight glare',
        'environmental belonging — product looking natural and purposeful in wilderness conditions it was designed for',
      ],
      pose: [
        'product on misty trail surface with fog-shrouded trees behind — moody adventure product-in-context staging',
        'gear deployed at campsite in overcast conditions — tent, pack, or equipment set up in real outdoor use scenario',
        'product in use on hiker or camper — worn or carried in active outdoor conditions with trail visible ahead',
      ],
      action: [
        'rain falling on product surface showing water beading and resistance — the durability proof in real weather',
        'hands adjusting product in field conditions — cold fingers, wet environment, real outdoor operational context',
        'product being pulled from pack or deployed at trailside — the functional readiness moment in outdoor context',
      ],
      retouching: [
        'atmospheric conditions preserved — fog, mist, rain, overcast sky all authentic and unmanipulated for weather credibility',
        'product detail enhanced within natural flat light — brand features readable without artificial contrast or highlight insertion',
        'zero artificial drama — overcast images are honest documentation of product in real conditions, process to clean not dramatize',
      ],
      props: [
        'rain gear, waterproof covers, or dry bags nearby suggesting wet-weather preparedness context',
        'trekking poles, camp stove, or headlamp for adventure-activity context in overcast conditions',
      ],
    },
    {
      name: 'The Desert Endurance',
      background: [
        'sun-bleached desert terrain with red rock formations and vast open sky — extreme-heat durability context',
        'sandy canyon landscape with dramatic geological formations providing arid adventure backdrop for product',
        'high-desert scrubland with distant mesa and clear intense blue sky for maximum sun-exposure product testing context',
      ],
      lighting: [
        'harsh midday desert sun creating intense high-contrast conditions — product in REAL extreme light proving UV and heat durability',
        'golden-hour desert light with warm amber tones painting rock formations and product with dramatic directional warmth',
        'desert backlight with sun low behind landscape creating silhouette-rim effect on product placed against bright sky',
      ],
      shadows: [
        'hard defined desert shadows at midday — product casting sharp shadow on sand or rock showing genuine harsh-sun conditions',
        'long warm shadows at desert golden hour stretching across sand and rock for dramatic adventure composition',
        'product shadow on red rock or sand creating natural color-influenced shadow showing genuine desert placement',
      ],
      colors: [
        'desert palette — red rock, amber sand, turquoise sky, sage scrub with product brand color vivid against warm arid environment',
        'sun-intense color rendering — saturated desert landscape with product maintaining color accuracy in extreme UV conditions',
        'warm earth-tone dominance — ochre, rust, sand, copper natural colors with product as designed-color accent element',
      ],
      bokeh: [
        'sharp at f/11 — desert landscape and product both fully resolved for maximum environmental context and scale',
        'f/8 for product detail against sweeping desert panorama — product crisp with landscape readable behind',
        'no blur — the vast desert environment IS the story proving product belongs in extreme heat conditions',
      ],
      expression: [
        'heat-resistant hero — product in extreme desert conditions showing no damage, warping, or degradation from sun and heat exposure',
        'desert scale — product against vast landscape emphasizing the extreme environment this gear conquers',
        'surface condition in sun — product materials showing how they perform under UV exposure, heat, and dry conditions',
      ],
      pose: [
        'product on sun-bleached rock surface with desert panorama behind — the classic desert adventure product hero shot',
        'gear deployed at desert campsite — product in use context under shade or in direct sun showing real desert function',
        'product being used by person in desert conditions — worn with sun protection gear for authentic extreme-heat adventure',
      ],
      action: [
        'pouring water over product showing splash resistance in dry desert conditions — the oasis durability test',
        'sand being brushed off product surface showing resilience to desert particulate exposure',
        'product deployment in desert heat — being used for its intended purpose in extreme temperature context',
      ],
      retouching: [
        'desert environment absolutely authentic — real sun, real sand, real rock, real sky with no color fantasy or compositing',
        'product color accuracy maintained under extreme warm lighting — correct for desert amber cast while preserving brand color truth',
        'dust and sand on product surface preserved as environmental proof — only remove if it obscures critical brand elements',
      ],
      props: [
        'hydration system, sun hat, or sunscreen at frame edge for desert-preparedness context',
        'trail markers, desert map, or GPS device suggesting navigation in vast arid landscape',
      ],
    },
    {
      name: 'The Water Proof',
      background: [
        'river, lake, or ocean shoreline with product at water edge — aquatic durability context with natural water body visible',
        'waterfall spray environment with mist and splash creating dramatic wet-condition backdrop for product testing',
        'rain-soaked forest or coastal storm environment showing product in heavy-water natural conditions',
      ],
      lighting: [
        'overcast water-environment light with reflective surface fill from water body creating natural soft wrap-around illumination',
        'golden hour at waterside with warm light and water surface creating golden reflective fill from below for dramatic product hero',
        'rain-day natural light at 6500K cool with water droplets catching whatever ambient light exists for authentic wet-weather atmosphere',
      ],
      shadows: [
        'water surface reflection creating shadow-and-light pattern on product — natural caustic light play from water proximity',
        'minimal shadow in wet overcast conditions — soft flat light with water reflections adding complexity instead of cast shadow',
        'product shadow on wet surface showing water-dark stone or sand for genuine waterside placement proof',
      ],
      colors: [
        'water-influenced palette — blue, teal, gray, green with product brand color maintaining visibility against cool wet environment',
        'saturated-after-rain color — wet surfaces intensify natural colors creating vivid backdrop for product color to compete with',
        'cool aquatic tones with product warm-accent — complementary color strategy of cool environment framing warm-brand product',
      ],
      bokeh: [
        'sharp at f/8-11 — product and water environment both in focus proving genuine waterside placement and durability context',
        'f/5.6 for product-in-hand near water — person and product sharp with water body at moderate atmospheric softness behind',
        'full sharpness for water-on-product detail — every droplet, every bead of water visible on product surface at close range',
      ],
      expression: [
        'water resistance hero — visible water beading on product surface proving hydrophobic coating or waterproof construction works',
        'submersion proof — product partially or fully in water showing it functions in aquatic conditions without damage',
        'splash-impact frozen — water hitting product surface at high speed with droplets frozen mid-burst showing material resilience',
      ],
      pose: [
        'product at water edge — half on shore, half near water showing the transition zone between dry and wet for waterproof context',
        'product deployed in rain — set up and functioning in wet conditions with visible water on all surfaces proving weather capability',
        'product held under waterfall or stream — direct water flow on product demonstrating maximum water exposure tolerance',
      ],
      action: [
        'water being poured directly onto product — controlled demonstration of water resistance with visible beading and runoff',
        'product emerging from water — pulled from river, lake, or puddle showing it survives submersion without damage',
        'rain hitting product in real storm conditions — genuine weather proving genuine product water protection',
      ],
      retouching: [
        'water behavior on product surface authentic — real beading, real runoff, real absorption patterns not digitally generated water effects',
        'product detail visible through water droplets — brand elements readable despite wet surface for identification in context',
        'zero composited water — all splash, rain, and submersion genuinely photographed for credible durability marketing',
      ],
      props: [
        'dry bag, waterproof case, or rain cover nearby showing water-protection ecosystem for outdoor adventure',
        'paddle, fishing gear, or water sport equipment for aquatic activity context',
      ],
    },
    {
      name: 'The Campsite Setup',
      background: [
        'established campsite with tent, fire ring, and forest or mountain backdrop — product in complete outdoor living context',
        'backcountry camp setup at golden hour with warm firelight and sunset creating ultimate outdoor atmosphere',
        'alpine or forest clearing campsite with product deployed among other quality outdoor gear showing ecosystem belonging',
      ],
      lighting: [
        'golden hour camp light with warm sunset and optional firelight glow creating the quintessential outdoor-evening atmosphere',
        'mixed natural light — last sunlight through trees with warm campfire fill creating dual-temperature outdoor lighting narrative',
        'dusk ambient with headlamp or lantern practical light on product — real camping illumination showing product in genuine use conditions',
      ],
      shadows: [
        'long golden-hour camp shadows creating expansive compositional depth across campsite ground surface',
        'warm firelight shadows flickering on product and gear creating living atmospheric shadow quality',
        'mixed shadow from natural and fire light creating complex warm shadow pattern around campsite establishing genuine outdoor presence',
      ],
      colors: [
        'campsite palette — forest green, fire amber, sunset gold, equipment brand-colors creating rich layered outdoor color story',
        'warm campfire tones blending with cool dusk sky creating complementary natural color environment around product',
        'product brand color visible and accurate despite mixed campsite lighting — hero product identifiable in complex outdoor scene',
      ],
      bokeh: [
        'f/5.6 for product with campsite context — product sharp with tent, fire, and camp setup visible at moderate atmospheric softness',
        'f/8 for broader camp scene establishing full outdoor living context with product as identified hero element within gear ecosystem',
        'no heavy blur — the campsite environment IS the story proving product belongs in outdoor living lifestyle',
      ],
      expression: [
        'product earning its place among trusted camp gear — looking used, functional, and belonging in the outdoor living context',
        'durability evidence in camp setting — product showing trail dirt, use marks, or weather exposure while still performing perfectly',
        'camp integration — product naturally placed among gear, not posed artificially, appearing as genuine part of outdoor-living kit',
      ],
      pose: [
        'product deployed at campsite in active-use position — backpack leaning on tree, jacket on log, cooler open at fire ring',
        'product hero positioned with tent and campfire framing for classic outdoor catalog campsite composition',
        'gear flat-lay on ground cloth — product among other outdoor equipment showing loadout and adventure preparation',
      ],
      action: [
        'hands using product at campsite — opening, adjusting, cooking with, or packing near tent and fire for outdoor-living moment',
        'product being set up or broken down at camp — the functional deployment ritual of outdoor equipment',
        'product serving its purpose at camp — filtering water, illuminating tent, insulating contents — function in action',
      ],
      retouching: [
        'campsite authenticity absolute — real fire, real dirt, real tent, real trees with no composited elements',
        'product cleaned of non-use-related marks only — trail dirt is proof, but bird droppings or accidental food stains removed',
        'color balance corrected for mixed camp lighting — product brand color readable despite warm fire and cool dusk competing color temperatures',
      ],
      props: [
        'campfire, tent, sleeping bag, or camp chair providing complete outdoor living context',
        'enamel mug, headlamp, or camp stove for authentic backcountry camping narrative',
      ],
    },
    {
      name: 'The Trail Action',
      background: [
        'active trail with visible path ahead stretching into landscape — product in motion on real hiking route',
        'technical terrain — rocky scramble, steep switchback, or river crossing — product in demanding outdoor use context',
        'trail through diverse landscape — forest to meadow transition or ridgeline traverse showing product across environments',
      ],
      lighting: [
        'natural trail light through canopy — dappled sun and shade creating real hiking illumination conditions on product',
        'open trail golden hour light — warm directional trail-side lighting with product catching rim light during active use',
        'harsh trail conditions light — midday sun on exposed ridgeline or full shade in forest showing product in actual variable outdoor lighting',
      ],
      shadows: [
        'dappled trail shadows from canopy falling ON product — proving genuine forest-trail placement not studio shot',
        'hiker and product casting motion shadow on trail surface — dynamic active-use shadow behavior during outdoor movement',
        'natural terrain shadows creating compositional rhythm on trail — light and shadow alternating along path with product in the flow',
      ],
      colors: [
        'trail-environment colors — forest green canopy, brown earth path, gray rock, blue sky through breaks in trees with product brand-color visible amid nature',
        'seasonal trail palette — spring green, summer deep green, autumn gold, winter bare-branch gray all providing different natural backdrops for product color',
        'product brand color serving as trail-blaze — the bright man-made accent visible along natural earth-tone trail for practical and visual product identification',
      ],
      bokeh: [
        'f/8 for active trail shot — product and immediate trail sharp with distant path ahead at gentle depth for leading-line composition',
        'f/5.6 for product-on-person in motion — hiker and gear sharp with trail environment providing atmospheric movement context',
        'sharp at f/11 for trail overview — product visible in broader landscape context showing where it is being used and why',
      ],
      expression: [
        'active-use durability — product showing trail wear, dirt contact, rain exposure while maintaining full function during real outdoor activity',
        'functional performance visible — product features being actively relied upon during challenging trail conditions for their designed purpose',
        'trail-tested authenticity — product looking USED not factory-fresh, with honest trail patina proving real outdoor deployment',
      ],
      pose: [
        'product in active trail use — being worn, carried, or deployed during genuine hiking movement on real trail surface',
        'product at trail rest stop — pack down, gear out, product being accessed during trail break for functional demonstration',
        'product detail in trail context — close-up of buckle, sole, or feature with trail visible behind proving outdoor origin of the shot',
      ],
      action: [
        'product in stride — captured during active hiking movement with trail dust, foot placement, and momentum visible',
        'product being adjusted on trail — tightening, loosening, reconfiguring gear during active outdoor use for functional adaptation',
        'product handling terrain — sole gripping wet rock, shell shedding rain, pack navigating tight switchback showing designed performance',
      ],
      retouching: [
        'trail authenticity paramount — real dirt, real sweat, real trail conditions with no artificial enhancement or sanitizing of outdoor reality',
        'product brand elements enhanced for visibility through trail dirt and use-wear — logo readable but product not artificially cleaned',
        'minimal intervention — the trail-action shot must feel genuine and unmanipulated for credible outdoor product marketing',
      ],
      props: [
        'trekking poles, trail running vest, or hydration pack for active outdoor movement context',
        'trail markers, mile posts, or summit signs for adventure achievement and location context',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // DEFAULT — versatile product photography for any unlisted derivative
  // ═══════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Studio Classic',
      background: [
        'clean neutral gray seamless studio background — versatile professional product presentation',
        'light gray paper sweep with gentle gradient to white at top for dimension',
        'off-white studio backdrop with subtle warm tone for welcoming professional feel',
      ],
      lighting: [
        'classic two-light setup — 45-degree key with fill at 1:2 ratio for balanced product modeling',
        'softbox key with reflector fill providing clean professional illumination with gentle dimension',
        'overhead strip with bilateral fill cards for even yet dimensional product lighting',
      ],
      shadows: [
        'medium-soft directional shadow at controlled opacity for professional grounding and dimension',
        'gentle shadow providing depth without drama — clean professional shadow quality',
        'soft controlled shadow cast from key light direction providing natural product grounding',
      ],
      colors: [
        'neutral studio palette with product colors as sole visual interest — clean and professional',
        'gray-neutral environment allowing product packaging colors to present without competition',
        'professional neutral backdrop with accurate product color rendering at calibrated white balance',
      ],
      bokeh: [
        'no bokeh — full depth of field for professional product clarity at f/11',
        'sharp throughout — complete product detail visible in professional studio presentation',
        'infinite focus — professional product shot with every surface sharp and detailed',
      ],
      expression: [
        'front-facing hero angle showing primary product design and branding at optimal viewing angle',
        '3/4 angle showing product depth and dimensional design language professionally',
        'slight overhead angle showing product top surface while maintaining front-facing visibility',
      ],
      pose: [
        'centered in frame on neutral surface with balanced negative space for versatile use',
        'product upright on clean surface with professional studio-standard placement',
        'positioned at center frame for maximum product visibility with crop-friendly spacing',
      ],
      action: [
        'static professional hero — product at rest in pristine presentation condition',
        'subtle highlight catching product surface for material quality communication',
        'clean specular behavior showing product finish — matte, gloss, or satin accurately rendered',
      ],
      retouching: [
        'professional standard — dust removed, background even, product colors calibrated, edges clean',
        'standard product retouching — surface cleaned, background smoothed, sharpening at detail band',
        'clean professional processing — calibrated color, even background, product at presentation quality',
      ],
    },
    {
      name: 'The Natural Surface',
      background: [
        'natural wood surface with visible grain — organic feel for versatile product context',
        'light stone or concrete surface providing textured neutral base for product display',
        'linen or cotton fabric surface creating soft organic backdrop for product presentation',
      ],
      lighting: [
        'natural window-style directional light for authentic organic product illumination',
        'soft side light mimicking window with natural surface reflection providing warm fill',
        'daylight-balanced directional light at 5500K for natural surface and product rendering',
      ],
      shadows: [
        'natural shadow from directional light — genuine-feeling shadow on organic surface',
        'soft side shadow on textured surface adding depth and natural character',
        'organic shadow quality matching natural surface — not too perfect, not too controlled',
      ],
      colors: [
        'natural material palette — wood warmth, stone neutrality, or fabric softness with product color',
        'organic earth tones providing warm natural context for product color presentation',
        'genuine surface colors with product as intentional design accent in natural setting',
      ],
      bokeh: [
        'product sharp with surface texture softening at extreme distance only — f/5.6 for natural depth',
        'focused product with organic surface detail visible nearby, softening at far edges',
        'no significant blur — surface texture and product both detailed at natural shooting depth',
      ],
      expression: [
        'overhead angle showing product on natural surface with texture surrounding product',
        '3/4 angle with natural surface receding and product prominent in foreground',
        'eye-level showing product on surface with textured backdrop stretching behind',
      ],
      pose: [
        'product placed naturally on organic surface — not too centered, slightly organic positioning',
        'product on natural surface at comfortable viewing position with surface visible around it',
        'centered but natural placement on organic surface suggesting real-world table or counter',
      ],
      action: [
        'product at rest on natural surface with light playing across texture and product together',
        'natural surface texture creating visual conversation with product material and finish',
        'light moving across natural surface — product catching same directional illumination',
      ],
      retouching: [
        'surface texture preserved fully, product at clean standard, natural color balance maintained',
        'organic materials left authentic, product retouched to brand standard within natural context',
        'natural processing — genuine surface character, calibrated product color, balanced exposure',
      ],
    },
    {
      name: 'The Geometric Composition',
      background: [
        'colored paper or card stock in complementary shade creating bold product-on-color composition',
        'dual-tone background — surface and vertical in complementary or analogous colors framing product',
        'single bold background color chosen to make product packaging pop through color contrast',
      ],
      lighting: [
        'even studio lighting at 5500K ensuring color accuracy on both product and colored background',
        'soft overhead light with fill preventing colored surface from casting unwanted color onto product',
        'balanced studio illumination with careful color management for accurate product on colored ground',
      ],
      shadows: [
        'graphic shadow on colored surface — deliberate shadow used as compositional element',
        'hard directional shadow creating geometric shape on colored background for visual design',
        'sharp shadow from single source creating angular graphic element on colored surface',
      ],
      colors: [
        'intentional color theory — background hue chosen for complementary or triadic relationship to product',
        'bold mono-color background with product color creating striking two-color graphic composition',
        'color-blocked composition with product and surface colors creating editorial color statement',
      ],
      bokeh: [
        'no bokeh — sharp product on sharp colored surface for graphic flat composition',
        'full sharpness for color-block graphic quality — f/11 across product and surface',
        'complete depth of field maintaining graphic color-block clarity throughout frame',
      ],
      expression: [
        'overhead flat lay on colored surface for bold graphic social-ready composition',
        'front-facing on colored background for striking product-on-color hero imagery',
        'dynamic angle with colored surface creating compositional diagonal behind product',
      ],
      pose: [
        'product on colored surface with deliberate asymmetric placement for dynamic graphic composition',
        'centered on color-blocked surface with strong negative space for editorial layout use',
        'product at rule-of-thirds intersection on bold colored surface for design-forward placement',
      ],
      action: [
        'static graphic composition — product at rest on bold color for maximum visual impact',
        'strong shadow creating geometric form that interacts with product shape on colored surface',
        'color interaction — product packaging reflecting subtle color cast from bold surface',
      ],
      retouching: [
        'background color even and saturated, product colors accurate despite colored surface proximity',
        'color-managed processing — product hue accurate, background even, shadow graphic and clean',
        'editorial processing — bold color maintained, product sharp, graphic shadow preserved',
      ],
    },
    {
      name: 'The Group Arrangement',
      background: [
        'neutral surface accommodating multiple product variants or sizes in organized arrangement',
        'light studio surface showing product family — variants, sizes, or colors displayed together',
        'clean background allowing comparison between product versions without visual distraction',
      ],
      lighting: [
        'broad even lighting illuminating multiple products equally — no one product favored by light',
        'large overhead source providing uniform illumination across group arrangement',
        'bilateral soft lighting ensuring consistent exposure across all products in group display',
      ],
      shadows: [
        'consistent shadows across all products in arrangement — same direction and intensity per item',
        'gentle unified shadow beneath group creating cohesive grounding for product family',
        'controlled group shadow — each product shadow consistent suggesting shared space and time',
      ],
      colors: [
        'neutral surface allowing product color variants to display accurately side by side',
        'clean background with no color bias — each product variant color renders true for comparison',
        'calibrated palette for accurate multi-product color comparison across family or range',
      ],
      bokeh: [
        'no bokeh — all products equally sharp across arrangement for fair comparison display',
        'full depth of field f/11 minimum ensuring every product in group is detailed and sharp',
        'complete sharpness across group — no single product favored by focus in family display',
      ],
      expression: [
        'overhead arrangement showing product family in organized grid or radial pattern',
        'eye-level group display showing products in size or variant progression lineup',
        '3/4 elevated angle showing product group with dimensional depth across arrangement',
      ],
      pose: [
        'products arranged in deliberate pattern — size order, color gradient, or variant progression',
        'hero product centered with variants or accessories arranged symmetrically around it',
        'organized lineup with equal spacing between products for clean comparison display',
      ],
      action: [
        'static family portrait — all products at rest in organized comparative arrangement',
        'one product slightly forward or elevated designating it as hero within the family',
        'variant comparison — products displayed to highlight differences in size, color, or model',
      ],
      retouching: [
        'matched processing across all products — identical retouching applied to every item in group',
        'consistent cleanup standard across family — even exposure, matched sharpening, identical treatment',
        'batch-consistent quality — every product in group at identical retouching standard for fair display',
      ],
    },
    {
      name: 'The Infographic Ready',
      background: [
        'pure white background with generous margin space for text overlay and feature callouts',
        'clean white or light gray with product positioned for infographic annotation space',
        'neutral bright background with product placed off-center allowing information graphics beside',
      ],
      lighting: [
        'bright even studio illumination ensuring product detail is visible for annotation reference',
        'shadowless or near-shadowless lighting for clean infographic base image',
        'flat even lighting at 5500K with minimal modeling for technical annotation clarity',
      ],
      shadows: [
        'minimal to zero shadow — clean product isolation for graphic overlay and text placement',
        'faint contact shadow only for subtle grounding without interfering with text overlays',
        'shadowless or nearly shadowless — pure clean base for infographic design layer',
      ],
      colors: [
        'white or near-white background with product colors accurate for feature reference in infographic',
        'clean neutral base with product colors calibrated for use in marketing graphics and annotations',
        'pure background with product at reference color accuracy for technical feature callout graphics',
      ],
      bokeh: [
        'no bokeh — full sharpness everywhere for maximum annotation reference clarity',
        'complete depth of field — every product detail sharp and annotatable for infographic use',
        'razor-sharp throughout — product detail available for zoomed feature callout graphics',
      ],
      expression: [
        '3/4 angle showing multiple product faces for comprehensive feature annotation layout',
        'front-facing with space on one side for bulleted feature list graphic overlay',
        'slightly rotated to show key features on multiple faces for exploded-view annotation',
      ],
      pose: [
        'product positioned in left or right third leaving two-thirds for infographic content',
        'placed off-center with deliberate negative space for text and feature callout placement',
        'product at frame edge with generous blank area for marketing text and graphic overlays',
      ],
      action: [
        'static product at optimal annotation angle — every key feature visible and identifiable',
        'product with features facing camera for direct callout line connection in infographic',
        'multiple product views composited — front and side for comprehensive feature mapping',
      ],
      retouching: [
        'pure background at 255 white, product at maximum detail for annotation reference quality',
        'clinical cleanup — every surface pristine, background pure, product features clearly defined',
        'infographic-ready processing — clean edges, pure background, feature details maximally sharp',
      ],
    },
    {
      name: 'The Seasonal Context',
      background: [
        'seasonal surface — autumn leaves, fresh flowers, summer sand, or winter frost providing seasonal context',
        'natural seasonal elements forming organic backdrop for product time-of-year relevance',
        'seasonal color and texture surface connecting product to specific season or holiday',
      ],
      lighting: [
        'season-appropriate natural light — warm autumn, bright summer, cool winter, fresh spring character',
        'natural daylight with seasonal quality — color temperature and direction matching season narrative',
        'outdoor or window light with seasonal character matching surface and product seasonal story',
      ],
      shadows: [
        'natural seasonal shadow — sun angle appropriate to season (low autumn, high summer, etc.)',
        'gentle natural shadow on seasonal surface with character appropriate to time-of-year narrative',
        'organic shadow from seasonal elements — leaf shadows, branch patterns, flower silhouettes',
      ],
      colors: [
        'seasonal palette — warm oranges and browns for autumn, fresh greens for spring, etc.',
        'season-matched color story with product integrated into appropriate seasonal color harmony',
        'natural seasonal colors from genuine materials — real leaves, real flowers, real seasonal elements',
      ],
      bokeh: [
        'product sharp with seasonal background softened at f/3.5 for lifestyle seasonal atmosphere',
        'focused product with seasonal elements creating gentle contextual blur around product',
        'selective focus on product with seasonal bokeh providing time-of-year atmospheric context',
      ],
      expression: [
        '3/4 angle with seasonal elements framing product from behind and beside',
        'overhead flat lay with product centered among seasonal surface elements',
        'eye-level with seasonal backdrop stretching behind product for depth and season feel',
      ],
      pose: [
        'product centered among seasonal materials — leaves, flowers, shells, or frost around it',
        'placed on natural seasonal surface with elements scattered organically around product',
        'product emerging from seasonal context — rising above seasonal base as hero focal point',
      ],
      action: [
        'seasonal elements in natural state — leaves falling, petals drifting, snow settling near product',
        'product in seasonal use context — sunscreen on sand, lip balm in winter frost, etc.',
        'natural seasonal moment captured with product as part of genuine time-of-year narrative',
      ],
      retouching: [
        'seasonal elements preserved authentically, product at brand standard within seasonal grade',
        'natural seasonal color maintained — no over-saturation of autumn warmth or spring freshness',
        'genuine seasonal processing — real seasonal light and color with product presentation-ready',
      ],
      props: [
        'genuine seasonal materials — real autumn leaves, real spring flowers, real winter elements',
        'seasonal beverage or accessory at frame edge for lifestyle seasonal narrative',
      ],
    },
  ],
};
