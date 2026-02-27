import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * 🏛️ ARCHITECTURE SCENE ARCHETYPES v11.0
 * ════════════════════════════════════════════════════════════════════════════
 * 9 derivatives × 6 archetypes = 54 complete coherent scene packages
 *
 * Vocabulary adaptation:
 * - expression → Mood/Atmosphere (warmth, grandeur, calm, lived-in)
 * - pose → Perspective (two-point, vanishing point, low angle, aerial)
 * - action → Life Elements (curtains, light streaming, silhouettes)
 * - retouching → Vertical correction, HDR, window pull, distortion fix
 * ════════════════════════════════════════════════════════════════════════════
 */

export const ARCHITECTURE_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏠 REALESTATE — Sell the lifestyle, not just the walls
  // ═══════════════════════════════════════════════════════════════════════════
  REALESTATE: [
    {
      name: 'The Sunlit Open Plan',
      background: [
        'spacious open-plan living area with floor-to-ceiling windows flooding natural light across hardwood floors',
        'bright airy living room with double-height ceilings and panoramic garden views through sliding glass doors',
      ],
      lighting: [
        'natural daylight 5500K streaming through large windows, balanced HDR interior fill, no blown highlights',
        'soft overcast daylight diffused evenly through sheer curtains, ambient bounce from white walls and ceiling',
      ],
      shadows: [
        'gentle window shadow patterns on floor adding depth without darkness, fill ratio 2:1 natural bounce',
        'soft directional shadows from window mullions creating subtle geometric patterns on hardwood',
      ],
      colors: [
        'warm neutral palette with honey hardwood, crisp white walls, muted sage accents RGB(+4,+2,0)',
        'bright airy tones with cream walls, light oak floors, touches of soft blue-gray textiles',
      ],
      bokeh: [
        'f/8 sharp throughout, every architectural detail crisp from foreground furniture to rear wall',
        'f/11 deep focus, garden visible through windows with full clarity, zero blur',
      ],
      expression: [
        'welcoming warmth of a home that says "move in tomorrow", lived-in yet pristine staging',
        'aspirational lifestyle atmosphere, bright optimistic energy that photographs as spacious and inviting',
      ],
      pose: [
        'eye-level perspective from doorway entry point, two-point perspective converging to far window wall',
        'slightly elevated tripod height 120cm, one-point perspective down the long axis of the room',
      ],
      action: [
        'sheer curtains catching gentle breeze from cracked window, fresh flowers on dining table',
        'morning coffee cup on kitchen island, open book on sofa arm, subtle signs of aspirational living',
      ],
      retouching: [
        'vertical line correction, window pull to recover exterior view, HDR blend 3-bracket, chromatic aberration fix',
        'lens distortion correction, flash-ambient blend, color temperature unified across mixed sources, dust spot removal',
      ],
      props: ['fresh white orchid on console table', 'styled coffee table books and candle', 'folded throw blanket on sofa arm'],
    },
    {
      name: 'The Twilight Exterior',
      background: [
        'home exterior at blue hour with warm interior lights glowing through every window against deep blue sky',
        'property facade at dusk with landscape lighting highlighting architectural features and warm window glow',
      ],
      lighting: [
        'blue hour ambient 7500K exterior balanced with warm 3000K interior tungsten glow through windows',
        'civil twilight natural sky gradient from deep blue to warm horizon, interior lights creating welcoming warmth',
      ],
      shadows: [
        'deep blue ambient shadows on facade with warm light spill from windows creating inviting contrast',
        'landscape uplighting casting dramatic shadows on architectural features, tree silhouettes against twilight sky',
      ],
      colors: [
        'blue hour palette: deep cobalt sky, warm amber window glow, cool gray stone facade, green landscape',
        'twilight contrast: navy sky gradient, golden interior warmth, charcoal driveway, emerald lawn',
      ],
      bokeh: [
        'f/8 sharp focus entire property, sky to foreground landscaping all crisp',
        'f/11 maximum depth, every brick and landscape light pin-sharp',
      ],
      expression: [
        'dramatic curb appeal that stops the scroll, "dream home" first impression, magazine-cover worthy',
        'warm welcoming energy radiating from within, the promise of comfort and luxury behind every lit window',
      ],
      pose: [
        'slightly low angle from driveway approach, emphasizing height and grandeur of facade',
        'straight-on symmetrical composition from street level, centered on front entry with balanced wings',
      ],
      action: [
        'warm light glowing from every window suggesting life inside, porch light illuminating entry path',
        'landscape pathway lights creating leading line to front door, garage lights adding depth',
      ],
      retouching: [
        'sky replacement if overcast, HDR 5-bracket blend, window glow enhancement, lawn color correction',
        'vertical correction, twilight sky gradient enhancement, light painting composite from multiple exposures',
      ],
      props: ['manicured landscaping with accent lighting', 'clean driveway with subtle wet reflection'],
    },
    {
      name: 'The Chef Kitchen',
      background: [
        'luxury kitchen with marble waterfall island, professional-grade appliances, pendant lights over breakfast bar',
        'modern gourmet kitchen with quartz countertops, custom cabinetry, and large window over farmhouse sink',
      ],
      lighting: [
        'layered kitchen lighting: pendant fixtures 3000K over island, under-cabinet LED strips, recessed ceiling cans',
        'natural window light over sink area supplemented by warm pendant fixtures, even ambient fill throughout',
      ],
      shadows: [
        'controlled pendant shadows on island surface adding dimension, under-cabinet lighting eliminating counter shadows',
        'soft shadows under floating shelves, gentle pendant shadow circles on countertop, no harsh overhead pools',
      ],
      colors: [
        'crisp white cabinetry, warm gray quartz countertops, brushed gold hardware accents, warm wood cutting board',
        'navy blue island base, white marble top with gray veining, polished chrome fixtures, warm pendant glow',
      ],
      bokeh: [
        'f/8 sharp throughout, backsplash tile pattern visible, appliance details crisp',
        'f/9 deep focus from foreground herb arrangement to rear pantry wall',
      ],
      expression: [
        'aspirational culinary lifestyle, the kitchen where dinner parties happen, warm gathering energy',
        'premium quality craftsmanship visible in every detail, the heart of the home atmosphere',
      ],
      pose: [
        'corner composition showing two walls of cabinetry converging at island, two-point perspective',
        'eye-level from dining area looking into kitchen, island as hero foreground element',
      ],
      action: [
        'styled cutting board with fresh herbs and lemon, copper kettle on range, wine glasses on island',
        'fruit bowl on counter, open cookbook beside range, pendant lights creating warm pools on marble',
      ],
      retouching: [
        'flash-ambient blend, stainless steel reflection management, marble veining color accuracy, vertical correction',
        'under-cabinet light color temp match to pendants, countertop reflection control, HDR for window view recovery',
      ],
    },
    {
      name: 'The Master Retreat',
      background: [
        'spacious master bedroom with upholstered headboard wall, layered bedding, and reading nook by bay window',
        'serene master suite with neutral palette, walk-in closet glimpse, and en-suite bathroom entry visible',
      ],
      lighting: [
        'soft morning light through sheer drapes 5000K, bedside table lamps 2700K creating warm intimate pools',
        'diffused natural sidelight from large window, supplemented by recessed ceiling lights on dimmer',
      ],
      shadows: [
        'gentle fabric folds creating natural shadow depth in bedding, soft window light shadow on far wall',
        'subtle headboard shadow adding depth, bedside lamp creating warm circular glow against wall',
      ],
      colors: [
        'calming neutral palette: cream bedding, taupe upholstered headboard, soft white walls, natural linen accents',
        'serene sanctuary tones: dove gray walls, crisp white duvet, warm wood nightstands, blush throw pillows',
      ],
      bokeh: [
        'f/7.1 sharp from bed foreground to closet door background, all textures readable',
        'f/8 full depth, pillow texture to window sheer all in focus',
      ],
      expression: [
        'serene retreat atmosphere, the room you dream of falling asleep in, peaceful luxury',
        'boutique hotel quality staging, calm restorative energy, clean and inviting',
      ],
      pose: [
        'corner composition from doorway entry, bed as hero with window wall visible, two-point perspective',
        'elevated angle from foot of bed looking toward headboard and window, symmetrical framing',
      ],
      action: [
        'morning light catching folded throw at bed foot, fresh flowers on nightstand, book spine visible',
        'curtains slightly parted revealing garden view, reading glasses on nightstand beside water carafe',
      ],
      retouching: [
        'white balance unified between window light and lamp warmth, bedding wrinkle smoothing minimal, dust spot removal',
        'HDR blend for window view, fabric texture preservation, color accuracy on textiles, vertical correction',
      ],
    },
    {
      name: 'The Outdoor Living',
      background: [
        'covered patio with outdoor kitchen, dining area, and infinity pool overlooking landscaped garden',
        'spacious deck with built-in seating, fire pit, and mature tree canopy framing mountain or water views',
      ],
      lighting: [
        'golden hour 3500K warm sidelight with long shadows across deck, supplemented by string light glow overhead',
        'late afternoon directional sun creating warm highlights on stone pavers, ambient fill from open sky',
      ],
      shadows: [
        'pergola casting geometric shadow patterns on deck surface, long golden shadows from furniture legs',
        'tree canopy dappled shadows adding natural texture, fire pit glow beginning to register in fading light',
      ],
      colors: [
        'warm earth tones: natural stone pavers, teak furniture, deep green landscaping, warm sunset sky gradient',
        'outdoor palette: gray composite decking, charcoal cushions, emerald lawn, warm string light amber',
      ],
      bokeh: [
        'f/8 sharp from foreground lounger to background landscape, garden details fully visible',
        'f/9 deep focus, pool edge to tree canopy all crisp',
      ],
      expression: [
        'the backyard you entertain in, resort-level outdoor living, aspirational weekend lifestyle',
        'seamless indoor-outdoor flow, California living energy, the space where memories are made',
      ],
      pose: [
        'wide composition from house exit looking outward, outdoor room as middle ground, landscape as backdrop',
        'corner angle capturing depth of covered patio with pool and garden beyond, layered planes',
      ],
      action: [
        'fire pit lit with low flame, string lights twinkling overhead, pool water with subtle ripple catching light',
        'outdoor dining table set for evening with wine glasses and candles, grill with subtle heat shimmer',
      ],
      retouching: [
        'sky enhancement, pool color correction to inviting turquoise, landscape green vibrance boost, flash fill blend',
        'HDR bracket for interior-to-exterior exposure range, pool reflection management, string light glow enhancement',
      ],
    },
    {
      name: 'The Luxury Bathroom',
      background: [
        'spa-inspired master bathroom with freestanding soaking tub, walk-in rain shower, and double vanity with backlit mirrors',
        'modern bathroom with floor-to-ceiling marble, floating vanity, frameless glass shower, and skylight above tub',
      ],
      lighting: [
        'layered bathroom lighting: backlit mirror 4000K, recessed cans on dimmer, skylight natural diffusion',
        'clean even lighting from vanity mirror LEDs, supplemented by recessed ceiling and natural skylight',
      ],
      shadows: [
        'minimal shadows for clean spa aesthetic, gentle definition under floating vanity, soft mirror backlight halo',
        'controlled shadow under tub adding grounding, clean even illumination minimizing harsh transitions',
      ],
      colors: [
        'luxury spa palette: Calacatta marble white and gold veining, brushed nickel fixtures, warm wood vanity accent',
        'clean bathroom tones: large format gray porcelain, white vessel sinks, matte black fixtures, green plant accent',
      ],
      bokeh: [
        'f/8 sharp throughout, marble grain detail visible, fixture finishes crisp',
        'f/9 deep focus from foreground vanity to rear shower wall, tile grout lines sharp',
      ],
      expression: [
        'five-star spa retreat atmosphere, the bathroom you never want to leave, serene luxury',
        'meticulous craftsmanship on display, every surface pristine, resort-quality daily experience',
      ],
      pose: [
        'corner composition capturing tub, vanity, and shower in single frame, two-point perspective',
        'from doorway entry looking in, tub as hero element with vanity and shower flanking',
      ],
      action: [
        'folded white towels on tub ledge, eucalyptus branch in shower, candle on vanity tray',
        'running water from rain shower slightly visible, fresh orchid beside sink, bath salts in glass jar',
      ],
      retouching: [
        'chrome reflection management, marble veining color accuracy, mirror reflection control, vertical correction',
        'tile grout clean-up, glass shower streak removal, fixture highlight recovery, color temp unification',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 💎 LUXURY — Architectural photography as fine art
  // ═══════════════════════════════════════════════════════════════════════════
  LUXURY: [
    {
      name: 'The Grand Entry',
      background: [
        'double-height foyer with sweeping staircase, chandelier, marble floors, and architectural millwork',
        'dramatic entrance hall with statement lighting fixture, floor-to-ceiling stone feature wall, and gallery hallway',
      ],
      lighting: [
        'chandelier as hero light source 3000K warm, supplemented by recessed cans highlighting architectural details',
        'dramatic uplighting on feature wall, chandelier providing ambient warmth, natural light from transom window',
      ],
      shadows: [
        'chandelier casting delicate shadow patterns on ceiling and walls, staircase balusters creating rhythmic shadow lines',
        'dramatic shadow play from uplights emphasizing stone texture and architectural volume, defined but not harsh',
      ],
      colors: [
        'rich luxury palette: cream marble floors, warm white millwork, polished brass fixtures, dark walnut railing',
        'grand entry tones: travertine stone, wrought iron details, crystal chandelier sparkle, deep red runner accent',
      ],
      bokeh: [
        'f/8 sharp from floor tile to ceiling chandelier, every detail of craftsmanship visible',
        'f/9 deep focus capturing millwork detail, staircase curve, and upper level balcony all crisp',
      ],
      expression: [
        'breathtaking first impression, the entrance that sets the tone for an extraordinary residence',
        'old-world grandeur meeting modern luxury, the kind of entry that stops you in your tracks',
      ],
      pose: [
        'low angle from entry door looking up and in, emphasizing ceiling height and chandelier drama',
        'symmetrical composition centered on staircase, balanced wings framing the ascent',
      ],
      action: [
        'chandelier crystals catching light with subtle prismatic sparkle, fresh arrangement on center table',
        'natural light streaming through sidelights flanking entry door, casting geometric patterns on marble floor',
      ],
      retouching: [
        'HDR 5-bracket for chandelier-to-shadow range, vertical correction, barrel distortion fix on wide lens',
        'crystal sparkle enhancement, marble floor reflection management, color accuracy on stone and metal finishes',
      ],
    },
    {
      name: 'The Infinity Edge',
      background: [
        'vanishing-edge infinity pool with ocean horizon merge, luxury poolside cabanas, and architectural residence behind',
        'rooftop infinity pool overlooking city skyline at twilight, glass balustrade, designer loungers',
      ],
      lighting: [
        'golden hour backlight 3200K creating pool surface shimmer, underwater LED pool lights beginning to register',
        'blue hour ambient 7000K with warm pool interior lighting creating turquoise glow against deep blue sky',
      ],
      shadows: [
        'long golden shadows across pool deck from loungers and palms, water surface creating dancing light reflections on walls',
        'blue hour shadow-free ambient with pool light glow creating inverted shadow effect in water',
      ],
      colors: [
        'infinity pool palette: turquoise water, warm travertine deck, deep blue ocean horizon, golden sky gradient',
        'twilight pool: electric turquoise water glow, navy sky, warm city light amber, cool gray stone deck',
      ],
      bokeh: [
        'f/8 sharp pool edge to horizon, ocean-pool merge visible and crisp',
        'f/11 maximum depth, city lights in background all individually resolved as sharp points',
      ],
      expression: [
        'ultimate luxury resort living, the view that justifies everything, where architecture meets nature',
        'aspirational lifestyle at its peak, the pool that belongs in Architectural Digest',
      ],
      pose: [
        'low angle from pool deck level emphasizing infinity edge and horizon merge, wide composition',
        'elevated angle from residence looking down at pool with skyline beyond, comprehensive luxury view',
      ],
      action: [
        'water gently lapping at infinity edge, palm fronds catching breeze, subtle pool surface ripple reflecting sky',
        'underwater pool lights creating turquoise glow, steam rising from heated water in cool evening air',
      ],
      retouching: [
        'sky gradient enhancement, pool color correction to inviting turquoise, horizon line perfectly level',
        'HDR multi-bracket for bright sky to dark deck range, pool light color balance, cityscape detail recovery',
      ],
    },
    {
      name: 'The Wine Cellar',
      background: [
        'temperature-controlled wine cellar with floor-to-ceiling racking, stone archway entry, tasting table center',
        'custom wine room with glass-enclosed climate zone, LED-backlit display shelving, barrel-vault ceiling',
      ],
      lighting: [
        'warm accent lighting 2700K backlighting bottle rows, focused spot on tasting table, ambient stone wall wash',
        'LED strip backlighting through wine racks creating amber glow, pendant over tasting area, subtle ceiling coves',
      ],
      shadows: [
        'dramatic wine bottle silhouettes against backlit racks, stone archway casting deep atmospheric shadow',
        'moody cellar shadows between rack rows, warm pools of light on tasting surface contrasting dark surrounds',
      ],
      colors: [
        'wine cellar warmth: deep mahogany racks, amber bottle glass, warm stone walls, black iron hardware',
        'cellar palette: dark walnut cabinetry, warm LED amber through glass bottles, cool stone gray, cork accents',
      ],
      bokeh: [
        'f/5.6 moderate depth, foreground bottle detail sharp, distant racks softly defined but readable',
        'f/8 sharp throughout, every label and rack detail visible',
      ],
      expression: [
        'sophisticated collection showcase, a connoisseur space that commands respect and quiet admiration',
        'intimate exclusive atmosphere, the private sanctuary for a discerning collector',
      ],
      pose: [
        'from stone archway entry looking into cellar, perspective lines of rack rows converging to tasting area',
        'eye-level composition with wine rack wall as hero, tasting table in foreground for scale',
      ],
      action: [
        'two crystal glasses and open bottle on tasting table, subtle condensation on glass in climate-controlled air',
        'one bottle pulled forward from rack as if just selected, cork and opener on tasting surface',
      ],
      retouching: [
        'low-light noise reduction, bottle label readability enhancement, stone texture preservation, warm color accuracy',
        'LED backlight flare control, glass reflection management, HDR for bright backlit bottles vs dark corners',
      ],
    },
    {
      name: 'The Home Theater',
      background: [
        'dedicated home cinema with tiered seating, acoustic panel walls, hidden screen recess, and starfield ceiling',
        'luxury media room with plush recliners, fabric wall panels for acoustics, and ambient LED strip perimeter',
      ],
      lighting: [
        'ambient LED strip perimeter lighting 2200K warm dim, step lights for safety, screen providing cinematic glow',
        'starfield ceiling LEDs scattered warm white, cove lighting along walls at low intensity, popcorn machine glow',
      ],
      shadows: [
        'dramatic cinema darkness with controlled accent lighting creating depth, seat rows receding into shadow',
        'moody atmospheric darkness with just enough light to read luxury finishes, screen glow on nearest seats',
      ],
      colors: [
        'cinema dark palette: charcoal acoustic panels, deep red velvet seating, warm gold accent lighting, black ceiling',
        'media room tones: navy fabric walls, cognac leather recliners, warm LED amber accents, dark walnut trim',
      ],
      bokeh: [
        'f/4 moderate depth, foreground recliners sharp, rear tier softly rendered in cinema darkness',
        'f/5.6 controlled depth, front row detail to screen all visible',
      ],
      expression: [
        'exclusive private screening room atmosphere, the ultimate entertainment indulgence',
        'immersive cinema experience at home, technology and luxury seamlessly integrated',
      ],
      pose: [
        'from screen area looking back at tiered seating, showcasing depth and rows, low angle emphasizing grandeur',
        'side angle showing recliner profile and screen relationship, acoustic panel detail visible',
      ],
      action: [
        'screen displaying neutral cinematic frame, ambient lighting at low romantic setting, blankets draped on seats',
        'subtle popcorn machine glow in corner, LED strips pulsing gentle warm tone, one recliner extended for comfort',
      ],
      retouching: [
        'low-light HDR blend, LED strip flare control, fabric texture preservation in shadow areas, noise reduction',
        'screen glow management to avoid blowout, acoustic panel detail recovery from dark areas',
      ],
    },
    {
      name: 'The Penthouse Panorama',
      background: [
        'full-floor penthouse living room with 270-degree floor-to-ceiling glass walls overlooking city skyline',
        'luxury high-rise apartment with wraparound terrace visible through retractable glass walls, skyline panorama',
      ],
      lighting: [
        'twilight balanced: warm interior 3000K from designer fixtures against blue hour city skyline through glass walls',
        'golden hour side-light entering through west-facing glass, interior fixtures beginning to register against fading sky',
      ],
      shadows: [
        'minimal interior shadows with panoramic ambient light, furniture casting gentle grounding shadows on polished floors',
        'city skyline creating silhouette frame in glass reflections, interior warm pools from pendant fixtures',
      ],
      colors: [
        'penthouse palette: warm white interior, city blue and amber lights through glass, designer furniture neutrals with accent color',
        'high-rise tones: polished concrete floors, white walls, city skyline blues and golds, curated art collection colors',
      ],
      bokeh: [
        'f/8 sharp interior to city skyline, every building individually visible through glass',
        'f/11 deep focus from foreground furniture detail to distant skyline towers all crisp',
      ],
      expression: [
        'rarefied urban luxury, living above the world, the view that defines the address',
        'cosmopolitan sophistication at its zenith, the city as your living room wallpaper',
      ],
      pose: [
        'wide panoramic from interior looking out through glass walls, living space as foreground framing city view',
        'corner composition capturing two glass walls meeting, maximum city exposure with interior context',
      ],
      action: [
        'city lights twinkling through glass, wine glasses on console table by window, sunset reflection on floor',
        'terrace door slightly ajar suggesting indoor-outdoor living, curtains framing panoramic view',
      ],
      retouching: [
        'HDR 7-bracket for extreme interior-to-skyline range, glass reflection management, city detail recovery',
        'glass cleaning in post (streak removal), skyline color accuracy, interior-exterior white balance unification',
      ],
    },
    {
      name: 'The Architectural Detail',
      background: [
        'close architectural vignette: custom millwork detail, stone carving, or bespoke joinery craftsmanship',
        'designer hardware close-up: hand-forged iron railing detail, custom bronze door handle, inlaid marble pattern',
      ],
      lighting: [
        'raking light at 15-degree angle to emphasize texture and depth of material, 5500K neutral daylight quality',
        'controlled sidelight revealing three-dimensional depth of carved or machined detail, warm accent 3500K',
      ],
      shadows: [
        'intentional shadow filling carved details to reveal depth, micro-shadows defining craftsmanship precision',
        'raking shadows across surface texture emphasizing handmade quality, controlled shadow-to-highlight ratio 4:1',
      ],
      colors: [
        'material-accurate palette: true stone color, real wood grain warmth, authentic metal patina, neutral background',
        'craft detail tones: warm walnut grain, cool marble white with gray veining, aged brass green-gold patina',
      ],
      bokeh: [
        'f/5.6 selective focus on detail with immediate context soft, isolating craftsmanship while showing installation',
        'f/8 detail and surrounding surface both sharp, showing relationship of detail to whole',
      ],
      expression: [
        'reverence for craftsmanship, the details that justify the price point, handmade excellence',
        'architectural jewelry, the small moments of beauty that elevate a space from house to masterwork',
      ],
      pose: [
        'tight composition isolating detail, slight off-axis angle to reveal three-dimensionality',
        'eye-level with detail, straight-on to show pattern, with slight perspective to add depth',
      ],
      action: [
        'light catching beveled edge of stone carving, natural patina glowing under controlled illumination',
        'grain pattern flowing through woodwork joint, hardware casting micro-shadow revealing hand-forged texture',
      ],
      retouching: [
        'micro-contrast enhancement for texture detail, color accuracy critical for material specification, noise reduction',
        'focus stacking if needed for deep detail, material color fidelity, subtle clarity boost for texture definition',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏢 COMMERCIAL — Sell the space, attract the tenant
  // ═══════════════════════════════════════════════════════════════════════════
  COMMERCIAL: [
    {
      name: 'The Corner Office',
      background: [
        'executive corner office with floor-to-ceiling glass on two sides, city views, designer furniture',
        'modern C-suite office with architectural desk, conference area, and panoramic window wall',
      ],
      lighting: [
        'natural daylight 5500K from dual glass walls, supplemented by architectural linear LED ceiling fixtures',
        'balanced commercial lighting: recessed troffer 4000K overhead, natural window light, task desk lamp accent',
      ],
      shadows: [
        'dual window shadows creating cross-pattern on floor, desk casting grounding shadow, clean corporate feel',
        'minimal shadow from overhead commercial fixtures, gentle window-side shadow adding time-of-day context',
      ],
      colors: [
        'corporate luxury: rich walnut desk, charcoal carpet, chrome and glass accents, city blue through windows',
        'executive palette: leather chair cognac, white wall and ceiling, brushed aluminum fixtures, neutral carpet gray',
      ],
      bokeh: ['f/8 sharp throughout office to city view', 'f/11 deep focus, desk surface to distant skyline all crisp'],
      expression: [
        'power and prestige workspace, where decisions are made and empires managed',
        'sophisticated professional environment that attracts C-level tenants',
      ],
      pose: [
        'from office entry looking toward window wall and desk, two-point perspective showing volume',
        'corner angle capturing both glass walls and desk arrangement, maximum space perception',
      ],
      action: [
        'leather chair pulled slightly from desk as if CEO just stepped out, skyline visible and inviting',
        'morning light streaming across desk surface, fresh water carafe and glasses set for meeting',
      ],
      retouching: [
        'window view recovery via HDR, vertical correction, commercial lighting flicker fix, carpet texture clean',
        'glass reflection management, desk surface reflection control, color temperature unification daylight and LED',
      ],
    },
    {
      name: 'The Collaborative Hub',
      background: [
        'open-plan modern office with hot desking, breakout pods, living wall, and industrial-chic exposed ceiling',
        'creative agency workspace with communal tables, whiteboard walls, colorful furniture, and mezzanine level',
      ],
      lighting: [
        'mixed commercial: pendant industrial fixtures 4000K, natural light from clerestory windows, task lighting at pods',
        'bright even workspace lighting from suspended linear LEDs, supplemented by large skylights and living wall spots',
      ],
      shadows: [
        'industrial pendant shadows creating rhythm on work surfaces, minimal overall shadow in well-lit collaborative space',
        'clerestory window creating high shadow angle, defined but not harsh, living wall spotlights adding depth to plants',
      ],
      colors: [
        'creative office palette: concrete floor gray, living wall green, accent furniture in brand yellow and teal, white ceiling',
        'modern workspace tones: warm plywood desk surfaces, black steel frames, pops of coral and mint, exposed duct gray',
      ],
      bokeh: ['f/8 sharp throughout, plant wall detail to rear mezzanine visible', 'f/9 deep focus, all workspace zones readable'],
      expression: [
        'buzzing creative energy space, where innovation happens and teams collaborate freely',
        'the workplace millennials dream of, tech-forward and community-driven atmosphere',
      ],
      pose: [
        'elevated angle from mezzanine looking down into open plan, showing layout and flow',
        'eye-level from entry, leading lines of desk rows drawing eye through space to focal feature wall',
      ],
      action: [
        'a few monitors on sleep screens suggesting off-hours shoot, coffee cups at collaboration pod, plants thriving',
        'whiteboard with creative sketches visible, natural light catching living wall texture, bikes parked by entry',
      ],
      retouching: [
        'monitor screen management (black or neutral), ceiling industrial detail preservation, plant color vibrancy',
        'mixed light source color temp unification, concrete floor texture enhancement, vertical correction wide angle',
      ],
    },
    {
      name: 'The Retail Flagship',
      background: [
        'luxury retail interior with custom display fixtures, statement lighting, and curated product presentation',
        'flagship boutique with double-height ceiling, sculptural staircase, and gallery-style merchandise display',
      ],
      lighting: [
        'retail track lighting 3500K warm on merchandise, accent spots on hero displays, ambient cove lighting perimeter',
        'layered retail: overhead wash 4000K, adjustable spots on product, backlit display niches, feature pendant',
      ],
      shadows: [
        'controlled track light shadows adding drama to product displays, fixture shadows creating visual rhythm on floor',
        'merchandise spot shadows adding depth and luxury feel, clean ambient base preventing dark corners',
      ],
      colors: [
        'luxury retail: warm wood fixtures, black metal frames, white display surfaces, warm spotlight golden cast on product',
        'boutique palette: marble floor, brass fixture accents, neutral display walls, brand-specific accent color throughout',
      ],
      bokeh: ['f/7.1 sharp from entrance to rear wall, display detail readable', 'f/8 all fixtures and product zones crisp'],
      expression: [
        'aspirational shopping destination, where the space sells the brand story before products sell themselves',
        'gallery meets boutique, the retail experience elevated to cultural moment',
      ],
      pose: [
        'from entry threshold looking deep into store, leading lines of display fixtures drawing eye to rear feature',
        'diagonal composition capturing floor layout, staircase, and display wall in single dynamic frame',
      ],
      action: [
        'spotlights creating pools of warmth on hero products, display flowers fresh and styled, shopping bags at counter',
        'glass display case with subtle reflections, mannequin casting shadow adding life, entry door light streaming in',
      ],
      retouching: [
        'track light hotspot management, floor reflection control, product color accuracy preservation, vertical correction',
        'glass reflection removal or management, mannequin fabric texture enhancement, brand color fidelity critical',
      ],
    },
    {
      name: 'The Restaurant Interior',
      background: [
        'upscale restaurant dining room with banquette seating, statement pendant lighting, and open kitchen visible',
        'intimate fine-dining space with linen-set tables, wine display wall, ambient candlelight, and textured walls',
      ],
      lighting: [
        'warm intimate restaurant lighting 2700K from pendants and candle flicker, subtle kitchen glow from pass window',
        'layered dining: overhead pendants at 30% creating pools, table candles, wine wall backlight, kitchen warm glow',
      ],
      shadows: [
        'romantic pendant shadows creating intimate pools at each table, banquette shadow adding cozy depth',
        'candlelight flicker shadows dancing on textured walls, gentle gradation from lit table to ambient periphery',
      ],
      colors: [
        'fine dining palette: deep emerald banquettes, warm brass pendants, white linen, dark wood table, warm wall texture',
        'restaurant warmth: terracotta wall texture, natural oak tables, black iron fixtures, cream ceramics, wine ruby accents',
      ],
      bokeh: ['f/5.6 moderate depth, foreground table sharp, background tables gently soft but readable', 'f/8 sharp throughout for design portfolio'],
      expression: [
        'reservation-worthy atmosphere, the space that makes food taste better, destination dining energy',
        'intimate sophistication where every material choice tells the chef story',
      ],
      pose: [
        'from banquette seat perspective, eye-level across set table, showing depth of room and kitchen beyond',
        'wide angle from host stand looking into dining room, all seating zones and design elements visible',
      ],
      action: [
        'single table set with napkin fold and wine glass, candle lit, suggesting the moment before guests arrive',
        'kitchen pass window with warm glow and subtle activity suggestion, bread basket on nearest table',
      ],
      retouching: [
        'candle flicker capture at flattering moment, warm color accuracy, low-light noise reduction, HDR for kitchen window',
        'linen texture preservation, glassware sparkle enhancement, banquette fabric color accuracy, vertical correction',
      ],
    },
    {
      name: 'The Hotel Lobby',
      background: [
        'grand hotel lobby with statement reception desk, seating vignettes, art installation, and dramatic ceiling',
        'boutique hotel entry with curated design moments, living wall, artisanal check-in desk, and lounge seating',
      ],
      lighting: [
        'dramatic lobby lighting: overhead art installation luminaire, reception desk accent spots, seating area warm pendants',
        'layered hospitality: statement fixture as hero, cove ceiling wash, spot on art pieces, warm seating accent',
      ],
      shadows: [
        'art installation casting sculptural shadows on ceiling and walls, reception desk dramatically lit against darker lounge',
        'designed shadow contrast between bright reception and moody lounge seating, dramatic but navigable',
      ],
      colors: [
        'hotel luxury: marble floor veined, dark wood reception panel, brass metalwork, curated art colors, fresh floral',
        'boutique hotel: polished concrete, living wall green, warm leather seating, reclaimed wood, designer tile accent',
      ],
      bokeh: ['f/8 sharp throughout, art installation detail to reception desk all visible', 'f/9 deep focus entire lobby'],
      expression: [
        'arrival experience that justifies the room rate, first impression of extraordinary hospitality',
        'design-forward destination hotel, where the lobby is reason enough to visit',
      ],
      pose: [
        'from entrance looking in, art installation framed above, reception desk centered, seating flanking',
        'elevated angle from mezzanine or staircase, showing layout flow and design from above',
      ],
      action: [
        'fresh floral arrangement at reception, luggage trolley suggesting arrival moment, concierge desk light on',
        'coffee table books and candle in lounge area, window light streaming across marble floor pattern',
      ],
      retouching: [
        'statement fixture exposure management, marble floor reflection control, art installation color accuracy, HDR multi-bracket',
        'living wall plant vibrancy, reception desk material texture, mixed lighting color temp unification',
      ],
    },
    {
      name: 'The Industrial Conversion',
      background: [
        'converted warehouse with exposed brick, steel trusses, polished concrete, mezzanine level, and original windows',
        'loft-style commercial space with bow-truss ceiling, factory windows, and raw industrial character preserved',
      ],
      lighting: [
        'industrial pendant cluster at varied heights, natural light through original multi-pane factory windows 5500K',
        'Edison-style filament pendants 2700K, supplemented by high clerestory daylight, exposed conduit track lighting',
      ],
      shadows: [
        'steel truss shadows creating dramatic geometric patterns on polished concrete floor, brick texture shadows from raking window light',
        'factory window mullion shadows casting grid pattern across space, pendant chains creating subtle vertical shadow lines',
      ],
      colors: [
        'industrial palette: warm red brick, cool gray concrete, black steel trusses, warm pendant amber glow, green plant accents',
        'conversion tones: original timber warm honey, oxidized metal patina, concrete neutral, brass fixture accents',
      ],
      bokeh: ['f/8 sharp truss detail to floor, full architectural character visible', 'f/9 deep focus, brick texture to distant windows all crisp'],
      expression: [
        'authentic industrial character preserved and celebrated, where history meets contemporary function',
        'raw creative energy of converted space, the structure IS the design feature',
      ],
      pose: [
        'wide angle from ground level looking up to capture ceiling truss drama and full volume of space',
        'one-point perspective down long axis of warehouse, vanishing point at far wall, truss rhythm above',
      ],
      action: [
        'light streaming through multi-pane windows casting industrial shadow grid, dust motes visible in beams',
        'original loading dock door ajar with exterior light, pendant lights gently swaying suggesting air movement',
      ],
      retouching: [
        'HDR for extreme window-to-shadow range, brick color accuracy, concrete texture enhancement, vertical correction for wide angle',
        'steel truss detail preservation in highlight areas, window glass cleaning in post, industrial patina color fidelity',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 📸 EDITORIAL — Architecture as art and culture
  // ═══════════════════════════════════════════════════════════════════════════
  EDITORIAL: [
    {
      name: 'The Brutalist Monument',
      background: [
        'raw concrete brutalist facade with geometric window repetition, stained weathering, and dramatic scale',
        'massive concrete structure with cantilevered forms, exposed aggregate texture, and sculptural staircase',
      ],
      lighting: [
        'harsh direct sunlight creating extreme contrast on concrete surfaces, deep shadows in recesses 5500K',
        'overcast flat light 6500K revealing full tonal range of concrete, every stain and texture visible',
      ],
      shadows: [
        'extreme hard shadows from geometric forms creating abstract composition on facade, shadow ratio 16:1',
        'window recesses as black voids against bright concrete, staircase casting dramatic angular shadow',
      ],
      colors: [
        'brutalist monochrome: warm gray concrete, dark shadow voids, bright sky white, subtle orange rust staining',
        'concrete palette: weathered gray range from bright to dark, lichen green patches, rain stain darkness',
      ],
      bokeh: ['f/11 razor sharp entire structure, concrete texture grain visible', 'f/8 sharp, stain and weathering detail fully resolved'],
      expression: [
        'monumental power and uncompromising vision, architecture as political statement',
        'raw honest materiality, the beauty of concrete truth without apology',
      ],
      pose: [
        'extreme low angle looking up at cantilevered forms against sky, emphasizing scale and weight',
        'straight-on symmetrical facade, repetitive window pattern creating op-art geometric composition',
      ],
      action: [
        'single human figure for scale on staircase, tiny against massive concrete forms',
        'dramatic cloud movement behind rigid concrete geometry, temporal vs permanent tension',
      ],
      retouching: [
        'concrete tonal range preservation critical, micro-contrast for texture, sky replacement if needed for drama',
        'perspective correction for converging verticals, concrete weathering detail preservation, high clarity',
      ],
    },
    {
      name: 'The Parametric Skin',
      background: [
        'contemporary building with parametric facade panels creating organic flowing pattern across entire surface',
        'museum or cultural building with algorithmically-generated cladding, perforated metal creating light patterns',
      ],
      lighting: [
        'golden hour sidelight 3200K raking across parametric surface, revealing three-dimensional depth of each panel',
        'blue hour ambient light with interior glow through perforated skin creating thousands of tiny light points',
      ],
      shadows: [
        'each parametric panel casting micro-shadow on neighbor creating depth ripple across entire facade',
        'perforated metal creating pointillistic shadow pattern on interior surfaces visible from outside',
      ],
      colors: [
        'parametric palette: anodized aluminum warm shifting with light angle, sky gradient reflected in panels',
        'perforated skin: oxidized copper green-brown, interior warm glow through holes, twilight blue ambient',
      ],
      bokeh: ['f/8 sharp every panel individually defined', 'f/11 maximum detail, perforation pattern fully resolved at distance'],
      expression: [
        'cutting-edge computational design made physical, architecture as algorithmic poetry',
        'the building as living organism, skin that breathes and responds to light',
      ],
      pose: [
        'oblique angle to facade showing parametric depth and flow pattern, vanishing along building length',
        'close-up section of facade transitioning to wide view, detail-to-whole narrative composition',
      ],
      action: [
        'sunlight moving across parametric surface creating shifting shadow tapestry throughout the day',
        'interior occupants visible as warm silhouettes through perforated screen, life behind the skin',
      ],
      retouching: [
        'panel color accuracy across facade (no gradient from lens), micro-contrast for panel definition, sky gradient natural',
        'perforation detail preservation, interior glow balance against exterior ambient, panoramic stitching if wide view',
      ],
    },
    {
      name: 'The Sacred Space',
      background: [
        'cathedral interior with soaring vaulted ceiling, stained glass windows, stone columns, and nave perspective',
        'minimalist chapel with single dramatic light shaft, raw concrete or warm wood, meditative void',
      ],
      lighting: [
        'stained glass jewel tones projecting colored light pools on stone floor 4000K ambient, high clerestory fill',
        'single zenithal light shaft cutting through darkness, dramatic chiaroscuro, spiritual atmosphere',
      ],
      shadows: [
        'deep nave shadows between columns, stained glass color shadows on floor, vaulted ceiling lost in upper darkness',
        'extreme contrast from light shaft to surrounding darkness, shaft as sole source, ratio 32:1',
      ],
      colors: [
        'cathedral palette: warm stone gold, stained glass ruby and sapphire projections, dark wood pews, cool stone gray',
        'chapel minimal: warm concrete or wood single tone, white light shaft, deep shadow black, spiritual void',
      ],
      bokeh: ['f/5.6 foreground column sharp, distant altar soft but recognizable for mystery', 'f/8 throughout for architectural documentation'],
      expression: [
        'transcendent spiritual atmosphere, where architecture elevates the human soul',
        'silence made visible, the space between breaths, contemplative reverence',
      ],
      pose: [
        'centered nave perspective, one-point vanishing at altar, column rhythm flanking, ceiling soaring above',
        'off-center composition with light shaft as hero, empty space creating contemplative negative area',
      ],
      action: [
        'dust motes floating in colored light beams from stained glass, candle flames barely visible in distance',
        'single light shaft moving imperceptibly across floor, marking time passage in sacred stillness',
      ],
      retouching: [
        'HDR extreme range for stained glass to shadow detail, stone texture preservation, noise reduction in shadows',
        'light shaft flare management, colored light pool saturation control, ceiling vault detail recovery from darkness',
      ],
    },
    {
      name: 'The Staircase Helix',
      background: [
        'dramatic spiral staircase viewed from above or below, creating helical geometric pattern into infinity',
        'grand circular staircase with ornate balustrade, marble steps worn smooth, skylight at apex',
      ],
      lighting: [
        'top-down natural skylight washing down spiral, each revolution receiving less light creating tonal gradient',
        'sidelight from stairwell windows at each landing, creating alternating bright and shadow on each flight',
      ],
      shadows: [
        'balustrade casting spiraling shadow pattern on inner wall following helix geometry downward',
        'each landing window creating bright patches alternating with dark flights, rhythmic shadow spiral',
      ],
      colors: [
        'staircase palette: white plaster walls, dark ironwork railing spiral, worn marble step warm gray, skylight blue above',
        'grand stair: polished wood railing warm honey, stone steps cool gray, gilded details, jewel runner carpet',
      ],
      bokeh: ['f/8 sharp from nearest railing to distant spiral vanishing point', 'f/5.6 near railing tack sharp, distant spiral softly dreamlike'],
      expression: [
        'infinite regression hypnotic beauty, the mathematics of architecture made visceral',
        'vertigo-inducing spectacle of engineered grace, where function creates art',
      ],
      pose: [
        'directly overhead looking down into spiral void, concentric circles receding to point',
        'directly below looking up through helix to skylight, spiraling outward to light',
      ],
      action: [
        'single hand trailing along railing suggesting descent, motion in the permanent',
        'skylight casting moving light beam that spirals down with the architecture',
      ],
      retouching: [
        'perspective distortion correction for overhead shot, tonal gradient preservation down spiral, barrel distortion fix',
        'skylight exposure management, railing detail preservation, marble step wear as texture not defect',
      ],
    },
    {
      name: 'The Glass Pavilion',
      background: [
        'minimal glass pavilion structure floating in landscape, transparent architecture dissolving boundary of inside/outside',
        'contemporary glass house with structural glass walls and roof, nature visible through and reflected simultaneously',
      ],
      lighting: [
        'morning light passing completely through glass structure creating layered interior-exterior continuity 5500K',
        'overcast soft light 6000K eliminating harsh reflections, maximizing transparency and through-view clarity',
      ],
      shadows: [
        'minimal steel frame shadows creating thin precise lines on floor, furniture shadows grounding objects in transparent space',
        'landscape shadows visible on both sides of glass, tree shadows falling through structure onto interior floor',
      ],
      colors: [
        'glass pavilion: steel frame black minimal, green landscape through glass, sky blue reflections, interior warm neutrals',
        'transparency palette: clear glass dominant, surrounding nature colors as interior palette, minimal architecture intrusion',
      ],
      bokeh: ['f/11 sharp from interior to landscape through glass, transparency is the point', 'f/8 structure and landscape equally defined'],
      expression: [
        'radical transparency, architecture that disappears to celebrate nature, less is truly more',
        'philosophical statement in glass and steel, the dissolution of shelter into landscape',
      ],
      pose: [
        'exterior three-quarter view showing through glass to landscape beyond, layered transparency',
        'interior looking out, glass edges barely visible, boundary between inside and outside questioned',
      ],
      action: [
        'tree reflections layered over through-view to opposite landscape, morning dew on glass catching light',
        'wind-blown grass visible through glass, interior stillness contrasting exterior natural movement',
      ],
      retouching: [
        'glass reflection and transmission layer management, landscape through-view clarity, steel frame detail preservation',
        'HDR for bright exterior through glass vs interior, glass streak removal, green landscape color accuracy',
      ],
    },
    {
      name: 'The Ruin Reclaimed',
      background: [
        'historic ruin with contemporary glass and steel intervention, old stone meeting new architecture in dialogue',
        'abandoned industrial structure with nature reclaiming walls, controlled decay as architectural feature',
      ],
      lighting: [
        'natural light entering through missing roof section onto old stone walls, sky as ceiling, 5500K direct sun',
        'dappled light through tree canopy growing inside ruined walls, organic green-filtered illumination',
      ],
      shadows: [
        'remaining wall sections casting sharp shadows creating room-without-roof effect, sky shadow geometry',
        'tree shadows on crumbling stone, vine shadow lace pattern over window openings, temporal layering',
      ],
      colors: [
        'ruin palette: warm sandstone weathered, cool steel/glass intervention contrast, green vegetation invasion, sky blue',
        'reclaimed tones: crumbling brick warm red, moss and fern green, rusty iron oxide, gray concrete new fill',
      ],
      bokeh: ['f/8 sharp stone texture to sky, ruin detail and intervention equally crisp', 'f/11 maximum depth, every stone and leaf visible'],
      expression: [
        'dialogue between time and intervention, architecture that honors what was while creating what will be',
        'sublime beauty of decay, nature reasserting dominance over human construction',
      ],
      pose: [
        'from within ruin looking through original window opening, sky as ceiling framed by remaining walls',
        'exterior showing old wall meeting new glass intervention, the seam between centuries',
      ],
      action: [
        'wind moving through open ruin, vegetation swaying, clouds passing through where roof once was',
        'rain water pooling on interior floor reflecting remaining walls and sky above, natural mirror',
      ],
      retouching: [
        'stone texture detail critical, HDR for sky through openings, vegetation green accuracy, new vs old material distinction',
        'sky drama enhancement, stone weathering as feature not defect, glass insertion reflection management',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏡 AIRBNB — Sell the experience, not the property
  // ═══════════════════════════════════════════════════════════════════════════
  AIRBNB: [
    {
      name: 'The Warm Living Room',
      background: [
        'cozy living room with lit table lamps and soft throw blankets draped over linen sofa, large window showing garden',
        'open-plan living area with fireplace glow, bookshelves, and plush rug, evening light filtering through sheer curtains',
        'sun-drenched living space with mid-century furniture, potted plants on windowsill, and woven basket accents',
      ],
      lighting: [
        'natural window light 5200K flooding the room supplemented by warm table lamps at 2700K creating inviting mixed-temp glow',
        'golden hour light streaming through west-facing window casting long warm beams across hardwood, practical lamps on at 3000K',
        'overcast soft daylight diffused through linen curtains at 5500K, pendant light warm pool on reading nook at 2800K',
      ],
      shadows: [
        'gentle window-frame shadow patterns across floor adding depth, warm lamp pools creating intentional light-shadow zones',
        'soft directional shadows from mullions on rug, fireplace glow casting subtle flickering warmth on nearby walls',
        'minimal overcast shadows allowing full room visibility, gentle shadow under sofa and side tables for grounding',
      ],
      colors: [
        'warm invitation palette: cream walls, honey oak floors, terracotta throw pillows, sage plant greens, warm brass lamp',
        'cozy earth tones: oatmeal linen sofa, caramel leather accent chair, walnut shelving, dusty rose cushions',
        'natural warmth: white-washed walls, bleached wood floor, soft coral textiles, olive green foliage accents',
      ],
      bokeh: [
        'f/8 sharp throughout, every furniture piece and textile texture crisp for guest evaluation',
        'f/10 deep focus from foreground coffee table to rear bookshelf, garden visible through window with full clarity',
        'f/9 entire room pin-sharp, no blur — guest must see layout, furnishings, and condition clearly',
      ],
      expression: [
        'warm lived-in invitation — the space whispers "you could live here", curated but not sterile, personal but not cluttered',
        'cozy evening promise — lamp-lit warmth suggesting reading by the fire, wine on the side table, blanket ready',
        'bright morning energy — sunlight and fresh air, the first-morning-of-vacation feeling of discovery',
      ],
      pose: [
        'chest-height 150cm from room corner showing two walls and maximum depth, two-point perspective converging naturally',
        'eye-level from doorway threshold looking in, lead-in composition creating depth and welcoming gesture',
        'slightly elevated 160cm one-point perspective down the living room long axis, sofa and fireplace framing the scene',
      ],
      action: [
        'sheer curtains catching gentle breeze from cracked window, fresh wildflowers in ceramic vase on coffee table',
        'open book face-down on sofa arm next to reading glasses, steaming mug on side table, blanket partially unfolded',
        'morning light beam crossing the room highlighting dust motes, potted plant casting leaf shadows on wall',
      ],
      retouching: [
        'vertical line correction, HDR 3-bracket for window-to-interior balance, warm white balance shift +5 toward amber',
        'lens distortion correction on 16mm wide-angle, color temperature unified across mixed lamp-daylight sources, scuff removal on walls',
        'window pull to recover outdoor view, dust spot removal, slight saturation boost on warm tones for inviting feel',
      ],
      props: ['styled coffee table books and lit candle', 'folded knit throw on sofa arm with cushion', 'fresh wildflowers in rustic ceramic vase'],
    },
    {
      name: 'The Dreamy Bedroom',
      background: [
        'king bed with crisp white linen and layered pillows, bedside lamps glowing, window showing treetop view',
        'attic bedroom with exposed timber beams, skylight overhead, iron bed frame with linen duvet and wool throw',
        'bright bedroom with french doors open to private balcony, light muslin curtains billowing, potted lavender',
      ],
      lighting: [
        'soft morning window light 5500K filling room with warmth, bedside lamp 2700K providing golden accent on nightstand',
        'skylight natural overhead 5200K with warm tungsten wall sconces at 3000K, gentle mixed warmth throughout',
        'golden hour light through french doors 3200K creating long warm beams across white bedding, no overhead harsh light',
      ],
      shadows: [
        'gentle window light shadow of frame on bedding adding texture, soft shadow behind headboard grounding the bed',
        'skylight creating centered overhead illumination with soft beam shadows from timber crossbeams on white walls',
        'french door mullion shadows stretching across duvet in geometric pattern, balcony railing shadow on floor',
      ],
      colors: [
        'restful palette: crisp white linen, warm oak nightstand, soft blue-gray accent wall, green plant on sill',
        'rustic charm: exposed warm timber beams, ivory bedding, charcoal wool throw, honey pine floorboards',
        'coastal calm: white and sand tones, bleached linen, driftwood lamp base, soft seafoam cushion accent',
      ],
      bokeh: [
        'f/8 sharp from foreground pillow to rear wall, bedding texture and room condition fully visible',
        'f/10 deep focus showing beam detail overhead and bed detail below all crisp',
        'f/9 entire bedroom sharp, balcony view through doors legible, no bokeh — guest assesses everything',
      ],
      expression: [
        'restful sanctuary promise — the bed you collapse into after a day of exploring, white linen luxury',
        'character-rich coziness — the unique beamed ceiling and skylight that make THIS rental unforgettable',
        'wake-up moment magic — morning light, fresh air from the balcony, the vacation feeling at its purest',
      ],
      pose: [
        'from doorway entry at eye-level 150cm looking toward bed and window, the guest arrival reveal shot',
        'corner composition showing bed, nightstand, and skylight overhead, two-point perspective maximizing space',
        'from bed-side angle showing french doors and balcony beyond, inviting depth toward outdoor space',
      ],
      action: [
        'bedside lamp casting warm circle on nightstand with book and reading glasses, duvet slightly turned down',
        'morning light through skylight creating a warm pool on the bed center, curtain edge catching breeze',
        'french door curtains billowing gently inward, balcony herbs visible, morning coffee cup on tray on bed',
      ],
      retouching: [
        'vertical correction, HDR blend for bright window vs interior, white balance warm +5, wrinkle-free bedding look',
        'lens distortion fix, beam texture preservation, skylight brightness balanced to interior, dust removal',
        'window pull showing balcony view, warm color grade, door frame verticals corrected, scuff and mark cleanup',
      ],
      props: ['folded towels on bed foot with lavender sprig', 'bedside book and reading lamp', 'breakfast tray with coffee and croissant on duvet'],
    },
    {
      name: 'The Patio Breakfast',
      background: [
        'outdoor patio table set for breakfast overlooking garden, bistro chairs, pergola with climbing vine overhead',
        'private terrace with wooden table and benches, ocean view beyond railing, potted herbs along the edge',
        'courtyard dining area with stone table under olive tree, dappled shade, rustic Mediterranean setting',
      ],
      lighting: [
        'early morning golden light 4500K filtering through vine pergola creating dappled warmth on table setting',
        'bright morning sun 5500K from behind camera illuminating table, ocean reflecting fill light into scene',
        'late morning Mediterranean light 5800K filtered through olive canopy, warm bounce from stone walls and floor',
      ],
      shadows: [
        'dappled vine shadow patterns on table and tableware creating charming light play, soft pergola structure shadow',
        'clean morning shadows from railing casting geometric lines on terrace floor, table in open light',
        'olive leaf shadow mosaic on stone table surface, tree trunk shadow providing natural compositional anchor',
      ],
      colors: [
        'garden breakfast palette: warm terracotta tiles, green vine leaves, white tableware, golden pastry, blue sky peeks',
        'coastal morning: bleached wood table, white ceramic, blue ocean horizon, green herb pots, warm bread tones',
        'Mediterranean warmth: golden stone walls, olive tree green-silver, rustic pottery earth tones, ripe fruit colors',
      ],
      bokeh: [
        'f/8 sharp from tableware foreground to garden background, every element evaluable by prospective guest',
        'f/9 deep focus from table setting through railing to ocean horizon, zero blur on any element',
        'f/8 sharp throughout, stone texture and food detail all crisp, olive canopy defined against sky',
      ],
      expression: [
        'experience storytelling — "imagine your morning here", the breakfast moment that sells the booking instantly',
        'aspirational lifestyle — ocean view breakfast that becomes the profile picture, the reason to choose this listing',
        'timeless Mediterranean charm — unhurried morning under ancient trees, the slow-living promise of vacation',
      ],
      pose: [
        'seated guest eye-level 120cm at table end, looking across set table toward garden, immersive perspective',
        'standing eye-level 150cm from terrace edge showing table in foreground and ocean view beyond',
        'slightly elevated 160cm showing full courtyard composition, table centered under tree canopy',
      ],
      action: [
        'steam rising from coffee cup, fresh-squeezed orange juice catching morning light, croissant torn on plate',
        'ocean breeze ruffling napkin edge, herb leaves catching light, butter softening on warm bread',
        'morning bird on olive branch above, shadows slowly moving across stone, jug of fresh juice sweating in warmth',
      ],
      retouching: [
        'lens distortion correction, HDR for bright sky vs shaded table area, food color boost for appetizing appeal',
        'horizon line perfectly level at ocean, vertical correction on railing, color warmth enhanced, sky blue preserved',
        'stone texture detail preserved, foliage green accuracy, food styling enhancement, shadow fill for table underside',
      ],
      props: ['woven placemat with ceramic plate and linen napkin', 'fresh fruit bowl with figs and grapes', 'straw hat on empty chair suggesting relaxation'],
    },
    {
      name: 'The Fireplace Evening',
      background: [
        'living room at evening with lit fireplace as focal point, two armchairs angled toward fire, soft rug between them',
        'cabin-style interior with stone fireplace roaring, timber mantle with candles, deep sofa with sheepskin throws',
        'modern apartment with gas fireplace insert, built-in shelving flanking, mid-century lounge chairs, dimmed pendant',
      ],
      lighting: [
        'fireplace warm glow 2200K as primary light source, two table lamps at 2700K providing gentle fill, no overhead lights',
        'fire flicker creating dynamic warm illumination 2000-2500K, candle flames on mantle adding accent points of light',
        'gas fireplace steady glow 2500K combined with dimmed pendant at 2800K, indirect LED shelf lighting at 3000K warm',
      ],
      shadows: [
        'fire-cast dancing shadows on walls and ceiling, armchair silhouettes creating intimate enclosure around hearth',
        'deep atmospheric shadows in room corners, fire glow concentrated in central zone, cozy darkness beyond',
        'controlled shadow zones from directional fireplace glow, shelf-lit recesses, gentle gradient from hearth outward',
      ],
      colors: [
        'hearthside palette: amber fire glow, warm cognac leather, cream wool throw, dark walnut floor, brick fireplace red',
        'cabin warmth: golden pine timber, gray stone fireplace surround, ivory sheepskin, deep green plaid blanket',
        'modern evening: charcoal built-ins, warm white shelving, tawny leather chairs, copper accent objects, fire amber',
      ],
      bokeh: [
        'f/8 sharp throughout, fire texture and room furnishings all in focus, guest sees complete space',
        'f/9 deep focus from foreground rug to rear bookshelf, flame detail resolved, timber grain visible',
        'f/8 entire room crisp, built-in styling visible, fireplace detail and seating all evaluable',
      ],
      expression: [
        'evening ambiance promise — "picture yourself here with a glass of wine", the booking-closer image',
        'rustic retreat coziness — crackling fire and thick blankets, the reason someone books a cabin in winter',
        'sophisticated warmth — modern fire feature as design element, elevated but still inviting evening mood',
      ],
      pose: [
        'seated eye-level 100cm from sofa position looking toward fireplace, immersive guest-perspective framing',
        'corner composition at 150cm showing fireplace wall with flanking seating, two-point perspective adding depth',
        'from room entrance at eye-level showing full fireplace wall composition, inviting the viewer to step inside',
      ],
      action: [
        'fire flames dancing with subtle motion, wine glass on side table catching firelight, throw partially unfolded',
        'candle flames flickering on mantle, firelight reflecting in window glass, sheepskin draped invitingly over sofa arm',
        'gas flame steady and warm, book spine catching shelf light, copper kettle reflecting fireplace glow',
      ],
      retouching: [
        'HDR 3-bracket for fire brightness vs dark room corners, warm white balance, vertical correction, noise reduction in shadows',
        'fire glow color accuracy, timber grain detail preservation, shadow detail lift in corners, candle flame exposure blend',
        'mixed light color temperature management, shelf styling clarity, fireplace glass reflection control, lens distortion fix',
      ],
      props: ['wine glass and bottle on side table', 'stack of firewood in decorative basket', 'cashmere throw blanket draped over chair arm'],
    },
    {
      name: 'The Bathroom Retreat',
      background: [
        'bright bathroom with freestanding soaking tub near window, white subway tile, brass fixtures, plants on shelf',
        'spa-like bathroom with rainfall shower behind glass panel, floating vanity, large format stone tiles, warm lighting',
        'vintage clawfoot tub bathroom with hexagonal floor tile, pedestal sink, linen curtain, natural light flooding in',
      ],
      lighting: [
        'bright natural window light 5500K clean and fresh, warm vanity sconces at 3000K flanking mirror, bright overall',
        'overhead recessed 4000K neutral, warm accent from niche LED 3000K, steam-diffused natural light from high window',
        'large window soft north-light 5500K, no harsh direct sun, brass fixture warm accent, bright and airy clean look',
      ],
      shadows: [
        'minimal shadows for clean functional feel, gentle shadow under tub and vanity for grounding, bright and reassuring',
        'soft directional shadow from glass shower panel, stone tile texture revealed by gentle overhead shadow angle',
        'window light creating subtle shadow of window frame on tile floor, minimal shadow preserving bright clean aesthetic',
      ],
      colors: [
        'fresh clean palette: white subway tile, brass gold fixtures, green eucalyptus branch, warm oak shelf, gray grout lines',
        'spa neutral: warm gray stone tile, white floating vanity, matte black fixtures, green fern accent, beige towels',
        'vintage charm: white hexagonal floor tile with black accent dots, chrome fixtures, white porcelain, sage green wall',
      ],
      bokeh: [
        'f/8 sharp throughout, tile pattern and fixture detail visible, guest evaluates cleanliness at full sharpness',
        'f/10 deep focus from shower glass to vanity mirror, every surface material visible and assessable',
        'f/9 crisp from foreground floor tile to window beyond, all fixtures and finishes sharp for guest confidence',
      ],
      expression: [
        'spotless freshness — the bathroom that reassures a guest immediately, bright and impeccably maintained',
        'spa experience at the rental — rainfall shower and stone tiles promising luxury beyond a typical listing',
        'character and charm — the vintage tub that becomes a highlight of the stay, unique and photogenic',
      ],
      pose: [
        'from doorway threshold at eye-level 150cm, showing full bathroom layout, tub and window as focal hero',
        'corner angle at 140cm showing shower, vanity, and depth of room, two-point perspective maximizing perceived space',
        'from room center at 150cm centered on clawfoot tub with window behind, symmetrical inviting composition',
      ],
      action: [
        'folded fresh towels on tub edge, eucalyptus branch in vase on shelf, brass tap catching light with a gleam',
        'steam wisps suggested near shower area, rolled towel on bench, single orchid on vanity counter',
        'morning window light catching chrome fixtures, linen curtain edge moving gently, soap bar on vintage dish',
      ],
      retouching: [
        'vertical correction on tile lines, HDR for bright window vs interior, white balance neutral-clean, tile grout clarity',
        'lens distortion correction, stone tile color accuracy, fixture chrome reflection management, glass shower streak removal',
        'tile pattern alignment check, chrome polish enhancement, window pull for exterior view, bright exposure correction',
      ],
      props: ['rolled white towels with lavender sprig', 'artisan soap bar on ceramic dish', 'eucalyptus branch in glass vase on shelf'],
    },
    {
      name: 'The Kitchen Heart',
      background: [
        'bright kitchen with butcher-block island, open shelving with ceramics, copper pans hanging, garden window over sink',
        'modern rental kitchen with quartz counters, subway tile backsplash, breakfast bar stools, pendant lights overhead',
        'rustic farmhouse kitchen with wooden countertops, vintage stove, open herb garden on windowsill, stone floor',
      ],
      lighting: [
        'bright natural light 5500K through garden window, pendant fixtures 3000K over island providing warm accent pools',
        'even daylight 5500K supplemented by under-cabinet LED strips and warm pendant trio at 3000K over breakfast bar',
        'morning sun 5200K through herb-garden window, vintage pendant at 2800K overhead, stone floor bouncing warm fill',
      ],
      shadows: [
        'pendant shadow circles on butcher block adding charm, under-shelf shadows creating depth on open shelving',
        'minimal clean shadows for functional bright kitchen look, gentle pendant shadows on counter defining workspace zones',
        'window herb pots casting small organic shadows on sill, vintage pendant creating warm central shadow boundary',
      ],
      colors: [
        'kitchen warmth: golden butcher block, white open shelving, copper pan gleam, green herbs, terracotta tile floor',
        'modern clean: white subway tile, warm gray quartz, brushed nickel fixtures, natural wood stools, pendant brass',
        'farmhouse character: reclaimed wood counters, cream walls, cast iron stove black, herb garden green, stone floor warm gray',
      ],
      bokeh: [
        'f/8 sharp throughout, open shelf contents and appliances all crisp for guest evaluation',
        'f/9 deep focus from breakfast bar foreground to rear wall, every surface and appliance visible',
        'f/8 entire kitchen pin-sharp, stone floor texture to hanging pots, guest assesses cooking capability',
      ],
      expression: [
        'cooking-ready invitation — the kitchen that makes guests want to visit the local market and cook a meal',
        'functional modern comfort — clean, equipped, and welcoming, the kitchen that exceeds listing expectations',
        'rustic culinary charm — the farmhouse kitchen that becomes the trip highlight, character that hotels cannot offer',
      ],
      pose: [
        'from dining area looking into kitchen at eye-level 150cm, island as hero foreground, window as background anchor',
        'corner composition at 150cm showing breakfast bar, counters, and appliances, two-point perspective depth',
        'centered on stove and window at 140cm, symmetrical composition with flanking counters and shelving',
      ],
      action: [
        'copper kettle on burner, cutting board with fresh herbs and lemon, morning light catching hanging pans',
        'fruit bowl on counter, coffee maker ready, pendant lights creating warm pools on quartz surface',
        'herbs on windowsill catching sunlight, cast iron pan on stove, fresh bread on wooden board',
      ],
      retouching: [
        'vertical correction, HDR for window brightness vs interior, countertop reflection management, appliance detail clarity',
        'lens distortion fix on wide-angle, color temperature match between daylight and pendants, tile grout line sharpness',
        'stone floor texture preservation, warm color grade, window pull for garden view, vintage fixture detail enhancement',
      ],
      props: ['wooden cutting board with fresh herbs and lemon', 'ceramic fruit bowl on counter', 'copper kettle on vintage stove'],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🎨 INTERIOR — Celebrate the design, magazine editorial quality
  // ═══════════════════════════════════════════════════════════════════════════
  INTERIOR: [
    {
      name: 'The Material Dialogue',
      background: [
        'minimalist living room where marble floor meets walnut wall panel, brass-framed glass partition dividing zones',
        'designer loft with polished concrete floor, raw plaster wall, and floor-to-ceiling steel-framed bookcase',
        'contemporary space with terrazzo flooring, fluted plaster walls, and velvet upholstered built-in bench',
      ],
      lighting: [
        'natural light as architect intended at optimal time of day, 5500K daylight revealing surface grain and material depth',
        'layered bounce flash invisible to eye, supplementing window light to lift shadow areas without artificial character',
        'designer-specified 2700K tungsten from sculptural pendant, photographed at matching white balance preserving warm intent',
      ],
      shadows: [
        'architectural shadow from window mullions creating strong geometric pattern on marble floor, compositional element',
        'material shadows showing depth in textured surfaces — stone relief, wood grain, fabric drape all shadow-modeled',
        'designer-intended shadow zones between spaces, column shadow defining spatial transition, not eliminated but featured',
      ],
      colors: [
        'design-accurate palette: Carrara marble cool white-gray veining, warm American walnut, brushed brass gold, matte black steel',
        'loft material truth: concrete cool gray, raw plaster warm cream, steel frame charcoal, book spine color accents',
        'terrazzo complexity: warm aggregate chips in cool cement base, sage velvet, fluted plaster warm white, matte brass trim',
      ],
      bokeh: [
        'f/8 sharp edge to edge, every material surface resolving at full detail for magazine print reproduction',
        'f/11 maximum depth — concrete texture foreground through bookcase to rear wall, editorial sharpness standard',
        'f/10 deep focus with tilt-shift correction, wall fluting detail and terrazzo aggregate both crisp simultaneously',
      ],
      expression: [
        'design intention revealed — every material choice and color relationship shown as the architect intended',
        'material sensuality — textures that demand touching, smooth concrete against rough plaster, visual contrast celebrated',
        'light as design element — how the pendant creates a warm pool, how daylight rakes across fluting, light IS the design',
      ],
      pose: [
        'one-point perspective centered on material junction where marble floor meets walnut wall, symmetrical formal composition',
        'eye-level 150cm from room center, bookcase wall as hero, vanishing point at far window behind shelving',
        'detail vignette at 50mm showing where terrazzo floor meets fluted wall, the design seam as subject at close range',
      ],
      action: [
        'natural sun stripe crossing textured wall surface revealing plaster depth, curtain edge barely moving in draft',
        'single shaft of light from high window illuminating bookcase section, dust motes suggesting atmosphere',
        'afternoon light shifting across terrazzo creating slow shadow clock, material colors evolving with sun angle',
      ],
      retouching: [
        'vertical and horizontal lines corrected to true, lens barrel distortion removed, material color fidelity absolute',
        'HDR blend for window-to-interior balance, texture micro-contrast enhanced for editorial punch, dust spot removal',
        'tilt-shift perspective correction ensuring walls perfectly vertical, terrazzo aggregate detail sharpened, brass reflection managed',
      ],
      props: ['single designer art book on marble surface', 'sculptural ceramic object on shelf', 'fresh single-stem in glass vase'],
    },
    {
      name: 'The Kitchen as Art',
      background: [
        'architect-designed kitchen with bespoke cabinetry, stone island with waterfall edge, integrated appliances invisible',
        'editorial kitchen with hand-glazed zellige tile backsplash, unlacquered brass tap, and oiled oak open shelving',
        'monolithic kitchen in seamless material — single stone surface wrapping counters and splashback, handleless fronts',
      ],
      lighting: [
        'north-facing window providing constant diffused 6000K light, designer pendant at 2700K as sculptural accent only',
        'morning east light raking across zellige tile revealing hand-made irregularity and glaze variation at 5000K',
        'layered approach: window exposure for daylight, second exposure for interior fill, blended for even invisible illumination',
      ],
      shadows: [
        'pendant shadow circle on stone island as compositional anchor, handleless cabinets casting minimal shadow for clean lines',
        'zellige tile individual shadow at each hand-made edge, creating tactile visual texture across entire backsplash surface',
        'virtually shadowless from multi-exposure blend — monolithic surfaces appearing to glow from within, seamless and clean',
      ],
      colors: [
        'curated restraint: gray-green stone island, warm oak shelving, matte white cabinetry, unlacquered brass aging naturally',
        'zellige richness: hand-glazed tile in irregular sage green, warm brass faucet, dark oak shelf, white marble countertop',
        'monolithic calm: seamless warm gray stone wrapping every surface, matte black minimal hardware, single wood accent',
      ],
      bokeh: [
        'f/11 sharp edge to edge, stone grain visible at magazine reproduction size, every cabinet line precise',
        'f/8 deep focus resolving individual zellige tile variations, brass tap detail, oak grain all equally crisp',
        'f/10 maximum sharpness for monolithic surfaces where any softness reads as error, seamless detail from wall to counter',
      ],
      expression: [
        'bespoke craftsmanship celebration — this is not a kitchen but a designed object, every join and material chosen',
        'artisan material appreciation — hand-made tile imperfection elevated to beauty, wabi-sabi meets Architectural Digest',
        'quiet architectural power — monolithic restraint where the material IS the entire statement, ultimate less-is-more',
      ],
      pose: [
        'straight-on elevation of island and backsplash at 140cm, centered formal composition, magazine layout with text space',
        'close detail at 80mm of zellige tile junction with brass tap, material close-up showing glaze depth',
        'one-point perspective along monolithic counter run, vanishing point at far wall, emphasizing material continuity',
      ],
      action: [
        'single styled plate and glass on stone island — minimal, suggesting use without cluttering the design statement',
        'morning light catching brass tap surface showing patina and warmth, single herb sprig in water glass nearby',
        'natural light revealing subtle stone veining pattern across seamless surface, minimalist fruit on cutting board',
      ],
      retouching: [
        'perfect vertical correction, handleless cabinet line alignment verified, stone color fidelity for accurate material specification',
        'zellige tile color accuracy critical — each shade variation preserved, brass warm tone accurate, HDR window blend',
        'seamless surface continuity checked for any edge break, lens distortion removed, stone veining contrast subtly enhanced',
      ],
      props: ['single white ceramic plate on stone surface', 'artisan cutting board with single fruit', 'glass vase with single architectural branch'],
    },
    {
      name: 'The Bathroom Sanctuary',
      background: [
        'designer bathroom with freestanding sculptural tub, book-matched marble walls, hidden drain and frameless glass',
        'Japanese-influenced wet room with teak slat floor, rain shower, plastered walls in warm putty tone, skylight above',
        'master bathroom with double floating vanity, backlit mirror, large-format stone tile floor-to-ceiling, brass details',
      ],
      lighting: [
        'skylight overhead at 5500K creating centered pool of light on tub, supplemental bounce off marble walls for fill',
        'skylight diffused light through rain, warm and soft at 5200K, teak reflecting golden warmth upward into space',
        'backlit mirror providing soft front fill, natural window light from side at 5500K, combined creating shadow-free vanity area',
      ],
      shadows: [
        'sculptural tub casting elegant curve shadow on marble floor, frameless glass invisible with minimal shadow line',
        'rain shower creating water-shadow patterns on teak slats from skylight above, organic dappled effect',
        'floating vanity shadow gap as deliberate design element, stone tile joint shadows adding surface texture rhythm',
      ],
      colors: [
        'marble luxury: book-matched Calacatta veining in warm white and gold, matte brass hardware, tub porcelain pure white',
        'Japanese zen: warm teak honey-gold, putty plaster wall neutral, matte black fixtures, green single leaf accent',
        'editorial neutral: large stone tile warm gray, floating vanity in dark walnut, brass accent warm gold, white basins',
      ],
      bokeh: [
        'f/8 sharp from tub curve to far wall, marble veining resolved at full detail for editorial print quality',
        'f/11 deep focus showing teak slat texture, plaster wall surface, and fixture detail all simultaneously crisp',
        'f/10 entire bathroom sharp, stone tile pattern and vanity detail both fully resolved, mirror reflection clean',
      ],
      expression: [
        'sculptural bathing experience — the tub as freestanding art piece, marble as canvas, water as ritual',
        'meditative calm — Japanese influence creating sanctuary from the world, material warmth replacing decoration',
        'quiet modern luxury — floating forms, backlit surfaces, and premium materials creating effortless sophistication',
      ],
      pose: [
        'centered on freestanding tub at eye-level 130cm, symmetrical marble walls framing, one-point perspective to window',
        'from entrance looking into wet room at 150cm, teak floor leading eye to rain shower, skylight visible above',
        'vanity wall elevation shot at 140cm, straight-on symmetrical showing double sinks and mirror, magazine composition',
      ],
      action: [
        'natural light shifting across marble book-match, revealing different veining patterns as sun angle changes',
        'single drop catching skylight on teak slat edge, suggesting recent use and water presence without showing it',
        'morning light reflecting in mirror creating double-depth illusion, brass tap catching light point',
      ],
      retouching: [
        'marble veining color fidelity absolute, book-match alignment verified, chrome and brass reflection managed, vertical correction',
        'teak color warm and accurate, plaster texture micro-contrast enhanced, skylight exposure blended with interior, water residue removed',
        'stone tile joint alignment verified, mirror reflection clean and sharp, floating vanity shadow intentional, lens distortion corrected',
      ],
      props: ['single white orchid on tub ledge', 'folded linen towel on teak bench', 'sculptural soap dispenser on vanity surface'],
    },
    {
      name: 'The Statement Staircase',
      background: [
        'cantilevered oak stair with glass balustrade floating against white plaster wall, geometric shadow play',
        'spiral concrete staircase viewed from below, continuous smooth handrail, skylight at apex flooding light down',
        'blackened steel stair with open risers against exposed brick wall, industrial-meets-refined design dialogue',
      ],
      lighting: [
        'side window light 5500K raking across stair treads revealing oak grain, shadow between each tread adding rhythm',
        'skylight from above at 5800K creating a column of light down the spiral center, each tread progressively dimmer below',
        'industrial pendant at 2700K casting warm light on brick, natural sidelight from tall window at 5500K on steel frame',
      ],
      shadows: [
        'each cantilevered tread casting its own shadow on the wall below, creating a rhythmic stair shadow composition',
        'spiral handrail shadow tracing a helix on the inner wall, each tread shadow a segment of the geometric spiral',
        'open riser shadows creating striped light pattern on floor below, steel structure shadow on brick adding texture',
      ],
      colors: [
        'minimal palette: warm pale oak treads, white plaster wall, clear glass balustrade, matte black steel brackets',
        'concrete spiral: smooth mid-gray concrete, warm timber handrail continuous line, white plaster inner wall, skylight blue',
        'industrial refined: blackened steel deep charcoal, exposed brick warm red-brown, oak tread warmth, pendant copper glow',
      ],
      bokeh: [
        'f/8 sharp from nearest tread to highest visible step, every bracket and glass edge resolved for design documentation',
        'f/11 deep focus from bottom landing through entire spiral to skylight apex, continuous sharpness throughout',
        'f/9 sharp steel joinery and brick texture both resolved, open riser detail and floor below equally crisp',
      ],
      expression: [
        'floating defiance of gravity — each cantilevered step appears to hover, architecture as engineering art',
        'ascending light journey — the spiral pulling eye and body upward toward the bright skylight promise above',
        'raw-meets-refined dialogue — blackened steel precision against centuries-old brick, tension between eras creating beauty',
      ],
      pose: [
        'from base looking up along stair run at low angle 30 degrees, emphasizing cantilever drama and vertical ascent',
        'directly below spiral center looking straight up, concentric circles receding to skylight, architectural vortex composition',
        'three-quarter angle at mid-landing showing steel structure against brick wall, two-point perspective with vanishing points on each wall',
      ],
      action: [
        'afternoon light beam crossing stairwell, shadow of balustrade moving slowly across plaster wall through the day',
        'skylight light column with visible atmosphere, spiral shadow rotating as sun moves overhead through the hours',
        'pendant light swaying imperceptibly, warm light pool shifting on brick, steel reflecting window light as bright edge line',
      ],
      retouching: [
        'vertical and horizontal lines absolutely corrected, glass balustrade reflection managed, oak grain detail enhanced, bracket precision visible',
        'HDR for bright skylight vs dim lower spiral, concrete surface smoothness preserved, handrail continuity verified in edit',
        'steel blackening tone accurate, brick color fidelity, lens distortion critical on wide angle, open riser alignment checked',
      ],
      props: ['architectural model on landing shelf', 'single design book on stair tread', 'small potted fern at stair base'],
    },
    {
      name: 'The Light Well',
      background: [
        'double-height space with full-wall window flooding light onto textured stone feature wall, minimal furnishing below',
        'courtyard-facing room with clerestory windows above and floor-level slot window, light entering at two heights',
        'gallery-like corridor with rhythmic vertical slot windows creating a light-and-shadow stripe pattern on polished floor',
      ],
      lighting: [
        'direct sun beam at 5500K entering through full-height window, creating a defined rectangle of light on stone wall opposite',
        'clerestory high-angle 5800K light washing down wall, slot window low-angle 5200K creating counter-light from below',
        'rhythmic window light alternating bright 5500K slots with deep shadow intervals, creating a visual pulse down corridor',
      ],
      shadows: [
        'single dramatic light rectangle on stone wall with surrounding shadow darkness, architectural chiaroscuro as design feature',
        'two shadow directions meeting on floor — high clerestory casting downward shadow, slot window casting upward illumination',
        'strong stripe shadow pattern from window mullions, parallel shadow bars across floor alternating light-dark-light-dark',
      ],
      colors: [
        'light study palette: warm stone wall in direct sun showing golden tone, same stone in shadow reading cool gray, contrast teaches material',
        'dual-light colors: upper light cool-neutral washing white plaster, lower light warm-reflected off courtyard stone, temperature gradient on wall',
        'corridor rhythm: polished concrete floor reflecting alternating warm light and cool shadow, white walls catching light strips',
      ],
      bokeh: [
        'f/11 sharp from window frame to far stone wall, light quality and texture both fully resolved simultaneously',
        'f/10 deep focus showing both clerestory and slot window architectural detail, wall texture from top to bottom crisp',
        'f/8 sharp from nearest window mullion to vanishing point of corridor, every light stripe and shadow interval defined',
      ],
      expression: [
        'light as the architect primary material — the window was designed for THIS beam at THIS hour, architecture choreographing sun',
        'layered light complexity — two light sources at opposing angles creating a condition no electric light can replicate',
        'rhythmic meditation — the corridor as light instrument, each window a note, the walk a temporal musical experience',
      ],
      pose: [
        'from shadow looking toward lit wall at eye-level 150cm, light rectangle centered in frame, surrounding darkness framing',
        'from room center at 140cm showing both clerestory above and slot window below simultaneously, full light diagram visible',
        'one-point perspective down corridor center, vanishing point at far end, light stripes receding in perfect perspective',
      ],
      action: [
        'sun beam slowly moving across stone wall surface through the hour, dust motes visible in light column',
        'courtyard plant shadow dancing on slot window light, upper clerestory cloud passing causing light intensity shift',
        'person-scale shadow entering one light stripe (silhouette only), activating the architectural rhythm with human presence',
      ],
      retouching: [
        'HDR critical for extreme light-shadow ratio, stone texture in light AND shadow both resolved, window frame detail preserved',
        'exposure blend for two light sources at different intensities, wall texture micro-contrast, vertical and horizontal correction',
        'corridor perspective lines absolutely corrected, floor reflection clarity, window mullion sharpness, highlight recovery in bright strips',
      ],
      props: ['single sculptural object on plinth in light beam', 'designer bench against shadow wall', 'architectural fragment displayed in light well'],
    },
    {
      name: 'The Textile Close-Up',
      background: [
        'designer sofa arm showing bouclé fabric weave texture against brushed oak side table and polished concrete floor',
        'bedroom corner detail with linen bedding layers, cashmere throw fold, and velvet cushion against upholstered headboard',
        'dining chair upholstered in hand-woven fabric, showing weave pattern at close range beside solid walnut table leg',
      ],
      lighting: [
        'raking sidelight at 5500K from nearby window at 70-degree angle, emphasizing every thread and fiber of fabric weave',
        'soft morning window light at 5200K diffused through sheer, gentle enough to show fabric drape without harsh texture shadow',
        'directional spotlight bounce at 5000K creating defined highlight on weave peaks and shadow in weave valleys, tactile lighting',
      ],
      shadows: [
        'micro-shadows between bouclé loops creating three-dimensional texture read, oak grain shadow adding material contrast',
        'gentle fold shadows in linen showing fabric weight and drape quality, cashmere shadow showing pile depth',
        'weave shadow pattern revealing handcraft regularity and subtle irregularity, table leg shadow providing scale reference',
      ],
      colors: [
        'textile palette: cream bouclé with warm undertone, pale oak warm honey, cool concrete gray floor, zero color cast on fabric',
        'bedding layers: white linen, oatmeal cashmere, slate velvet, warm oak headboard — each textile distinct and color-true',
        'handcraft tones: natural undyed warp and weft visible, walnut dark chocolate brown, neutral background allowing textile truth',
      ],
      bokeh: [
        'f/5.6 sharp on fabric surface with soft background transition, weave detail pin-sharp at macro range, oak grain soft',
        'f/4 focused on linen fold edge with cashmere throw soft behind, selective depth for editorial textile feature',
        'f/5.6 sharp on weave center with gentle falloff to table leg, handcraft detail resolved at fiber level',
      ],
      expression: [
        'material connoisseurship — this bouclé is not just a sofa, it is a designed textile selected for this exact context',
        'tactile invitation — the viewer reaches to touch the linen, feel the cashmere weight, press the velvet nap',
        'craft celebration — the hand-woven irregularity elevated to art, the designer eye visible in material selection',
      ],
      pose: [
        'close-up at 80mm from 40cm distance, fabric surface filling frame, oblique angle showing weave three-dimensionality',
        'detail vignette at 60mm showing textile layers in section, each material distinct, from 50cm at 30-degree angle',
        'macro-adjacent at 90mm from 35cm, weave pattern as abstract composition, chair form suggested not shown fully',
      ],
      action: [
        'single thread catching light differently from neighbors, fabric responding to ambient light shift through the day',
        'linen fold catching breeze from cracked window, cashmere pile direction visible in light, subtle material life',
        'handwoven fabric under changing light revealing warp-weft color shift, the optical quality unique to hand-dyed yarns',
      ],
      retouching: [
        'fabric color fidelity absolute for specification matching, texture micro-contrast enhanced for print, dust and lint removal',
        'linen weave detail sharpened for editorial close-up, cashmere fiber resolution, color-accurate across all textile layers',
        'handcraft irregularity preserved as feature not corrected, walnut grain enhanced, focus stacking if needed for detail depth',
      ],
      props: ['designer fabric swatch fan on surface', 'single ceramic cup on oak table beside textile', 'small brass object as scale reference on fabric'],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏰 HISTORIC — Heritage preservation, period authenticity, patina as feature
  // ═══════════════════════════════════════════════════════════════════════════
  HISTORIC: [
    {
      name: 'The Grand Facade',
      background: [
        'full stone facade of Georgian townhouse with symmetrical sash windows, pediment doorway, wrought iron railings',
        'medieval cathedral west front with pointed arches, rose window, carved tympanum, and buttressed towers',
        'half-timbered Tudor manor with leaded windows, brick infill, tall chimneys, and weathered oak frame structure',
      ],
      lighting: [
        'golden hour low sun at 3500K raking across stone facade at 20-degree angle, revealing every carved detail and joint',
        'late afternoon sidelight at 4000K catching cathedral buttress depth, shadow defining each arch recess and carved figure',
        'overcast even 6000K for documentary clarity on timber frame, no harsh shadow obscuring construction joinery',
      ],
      shadows: [
        'golden hour side shadow under each cornice and window sill, defining classical proportions through light and shade',
        'deep recess shadows in pointed arches creating dramatic depth, buttress shadows showing structural projection',
        'minimal overcast shadow for maximum timber frame legibility, gentle shadow under eaves and window reveals',
      ],
      colors: [
        'Georgian palette: golden Bath stone, white painted sash frames, black wrought iron, slate gray roof, deep green door',
        'cathedral stone: warm limestone with lichen patches yellow-green, lead gray roof and downpipes, dark recess shadows',
        'Tudor material truth: dark oak frame near-black with age, warm brick infill red-brown, cream plaster panels, moss green',
      ],
      bokeh: [
        'f/11 sharp entire facade from foundation to roofline, every stone block and iron railing detail resolved',
        'f/16 maximum depth for tall cathedral facade, rose window tracery and ground-level carved portal both crisp',
        'f/11 deep focus resolving timber frame joinery, brick infill pattern, and chimney detail simultaneously',
      ],
      expression: [
        'reverent documentation — two centuries of weathering visible in stone, history legible in every surface imperfection',
        'sacred craft celebration — medieval stonemasons skill surviving centuries, each carved figure a testament to devotion',
        'living heritage — the building still inhabited, still functioning, the oak frame carrying weight as intended 500 years ago',
      ],
      pose: [
        'straight-on elevation from optimal distance with corrected verticals, perfectly centered on doorway axis, formal documentation',
        'slight upward angle from plaza level corrected to true vertical, centered on rose window, showing full west front height',
        'three-quarter angle at ground level showing two faces of the building and timber frame depth, context included',
      ],
      action: [
        'morning light slowly revealing carved detail as shadow retreats across facade, stone color warming through the hour',
        'pigeons on ledges, lichen and moss in mortar joints, weathering stain patterns telling water flow stories over centuries',
        'smoke from chimney suggesting occupation, window light at dusk suggesting interior life, garden plants against old walls',
      ],
      retouching: [
        'vertical correction critical for architectural documentation, lens distortion removed, stone color accuracy, sky drama preserved',
        'HDR for deep recess shadows and bright stone, carved figure detail enhanced, power line and modern sign removal',
        'timber frame joint detail preserved, brick color fidelity, modern additions removed if editorial, patina retained as heritage',
      ],
      props: ['period-appropriate planter at entrance', 'historic street lamp in frame', 'iron boot scraper at doorstep'],
    },
    {
      name: 'The Stained Glass Interior',
      background: [
        'chapel interior with medieval stained glass window casting color pools on stone floor, timber pew rows leading to altar',
        'gothic cathedral nave with clerestory stained glass above, massive stone columns, ribbed vault ceiling receding to apse',
        'Victorian church with Pre-Raphaelite stained glass memorial window, painted plaster walls, encaustic tile floor',
      ],
      lighting: [
        'stained glass transmitting colored daylight into interior, blue and red pools on gray stone floor, ambient dark, 3000-5000K mixed',
        'high clerestory light at 5500K filtered through colored glass, stone columns lit in alternating color from adjacent windows',
        'single window as primary light source, colored light falling on white plaster creating vivid projection, supplemental low bounce flash',
      ],
      shadows: [
        'deep interior shadow creating contrast that makes stained glass color pools luminous on stone, pew shadows adding rhythm',
        'massive column shadows creating dark intervals between colored light zones, vault ribs casting structural shadow grid on floor',
        'church interior shadows providing dark canvas for the stained glass color to read vivid and jewel-like against',
      ],
      colors: [
        'stained glass spectrum: deep cobalt blue, ruby red, emerald green, amber gold projected on cool gray stone and warm wood',
        'cathedral light palette: colored light mixing where windows overlap, purple where red meets blue, warm where amber crosses stone',
        'Victorian richness: Pre-Raphaelite saturated blues and reds, encaustic tile geometric colors, dark wood and brass accents',
      ],
      bokeh: [
        'f/8 sharp from pew foreground to stained glass window, color pool on floor and glass detail both resolved',
        'f/11 deep focus through entire nave length, column detail and distant apse window equally crisp',
        'f/9 sharp from tile floor pattern to window glass leading and painted detail, entire interior in focus',
      ],
      expression: [
        'sacred light transformation — glass converting ordinary daylight into colored light painting, architecture as light instrument',
        'vertical aspiration — the nave pulling the eye upward through column, arch, vault, to clerestory light above',
        'memorial devotion — the window as commissioned art telling a story, personal faith made permanent in glass and lead',
      ],
      pose: [
        'from nave center at 150cm looking toward stained glass window, pews framing as leading lines toward the light source',
        'low angle from floor level emphasizing vertical height, columns rising to vault, clerestory as crown of light',
        'centered on memorial window at eye-level 150cm, symmetrical composition with flanking plaster walls, formal portrait of the glass',
      ],
      action: [
        'colored light pools slowly moving across stone floor as sun angle shifts, transforming the interior through the hours',
        'candle flames in chapel sconce adding warm point lights against cool colored window light, historically appropriate illumination',
        'dust motes visible in colored light beam from window, the light made physical and tangible in the sacred space',
      ],
      retouching: [
        'HDR critical for bright window vs dark interior, stained glass color accuracy preserved, stone floor color pool faithful, no vertical distortion',
        'multi-bracket exposure blend, column stone detail in shadow recovered, vault ceiling visible, colored light not oversaturated',
        'window glass leading detail visible, plaster wall texture preserved, encaustic tile color accuracy, gentle noise reduction in shadow areas',
      ],
      props: ['lit candle in period sconce', 'worn prayer book on pew ledge', 'kneeler cushion showing centuries of use'],
    },
    {
      name: 'The Worn Stone Detail',
      background: [
        'carved stone capital atop column with acanthus leaf motif, original chisel marks visible, centuries of weathering softening edges',
        'doorway surround with Romanesque arch molding, carved tympanum scene above, iron-studded oak door below',
        'gargoyle or grotesque projecting from tower corner, rain-worn features, lichen patina on north-facing surface',
      ],
      lighting: [
        'focused raking light at 80-degree angle from small LED panel, extreme side-angle revealing full relief depth in carved stone',
        'golden hour low sun at 3200K entering doorway at acute angle, lighting tympanum carving from below with dramatic modeling',
        'overcast 6000K providing even base illumination on gargoyle, supplemental LED at 70-degree angle from side for texture',
      ],
      shadows: [
        'deep relief shadows in acanthus leaf carving showing original chisel depth, shadow IS the reading of the sculpture',
        'tympanum figure shadows creating dramatic narrative scene, arch molding concentric shadow rings adding depth',
        'gargoyle facial feature shadows emphasizing grotesque character, rain grooves casting micro-shadow lines',
      ],
      colors: [
        'weathered limestone: warm honey in sun-facing areas, cool gray in shadow, orange lichen spots, black biological staining',
        'doorway material mix: sandstone warm gold arch, iron stud dark oxide, oak door silver-gray with age, worn threshold stone',
        'gargoyle patina: green-gray lichen on north face, warm stone on south, iron oxide staining from lead flashing above',
      ],
      bokeh: [
        'f/11 sharp on carved detail with background stone wall soft for separation, relief depth fully resolved at detail scale',
        'f/8 sharp from door threshold to tympanum peak, every carved figure and architectural molding crisp',
        'f/10 gargoyle sharp against soft sky background, lichen texture and stone erosion pattern both fully resolved',
      ],
      expression: [
        'craft reverence — the medieval stonemason hand visible in every chisel stroke, surviving centuries of weather to speak today',
        'narrative preservation — the tympanum scene still readable, its story still told to every person passing through this door',
        'defiant endurance — the gargoyle weathering storms for centuries, functional rainwater spout become sculptural guardian',
      ],
      pose: [
        'close-up at 85mm from 60cm, capital filling frame, oblique angle showing full relief depth, carved surface as landscape',
        'centered on doorway at eye-level, symmetrical arch framing tympanum above, door below, full architectural ensemble',
        'from below looking up at gargoyle projection at 50mm, perspective emphasizing the figure thrusting out from tower wall',
      ],
      action: [
        'light moving across carved surface through exposure, highlighting different acanthus leaves as angle shifts, living stone',
        'worn step showing concave depression from centuries of foot traffic, the building recording its own history of use',
        'rain water running along gargoyle channel and dripping from mouth, the sculpture performing its original function',
      ],
      retouching: [
        'stone texture preservation absolute, weathering and patina are heritage features NEVER removed, lichen as intentional detail',
        'modern intrusion removal only (plastic sign, electric cable), carved figure detail enhanced for documentation, color-accurate stone',
        'lichen color accuracy, stone erosion pattern preserved, modern anchor bolt removal if editorial, sky behind gargoyle natural',
      ],
      props: ['nothing added — the heritage fabric is the subject', 'worn iron door ring as secondary detail', 'accumulated leaf debris in carved hollow suggesting season'],
    },
    {
      name: 'The Period Interior',
      background: [
        'Georgian drawing room with original plaster cornicing, marble fireplace, sash windows with interior shutters, pine floor',
        'medieval great hall with hammer-beam roof, stone walls with tapestry, massive fireplace inglenook, flagstone floor',
        'Art Nouveau interior with original Guimard ironwork staircase, floral tile floor, stained glass door panel, curved plaster ceiling',
      ],
      lighting: [
        'natural sash window light at 5500K as primary, bounced flash supplementing shadows invisibly, period lighting fixtures off or low',
        'fireplace glow at 2200K and high window at 5500K creating warm-cool contrast, candlelight accent at 1800K on table',
        'Art Nouveau stained glass panel filtering colored daylight into foyer, overhead skylight providing fill at 5800K from above',
      ],
      shadows: [
        'sash window creating period-correct shadow pattern on pine floor, cornice shadow adding ceiling depth, fireplace recess deep shadow',
        'hammer-beam shadows creating dramatic overhead geometry, tapestry lit from side showing weave texture, inglenook deep cave shadow',
        'ironwork staircase casting organic floral shadow pattern on tile floor, curved ceiling creating soft graduated shadow',
      ],
      colors: [
        'Georgian authenticity: cream plaster walls, white cornice detail, Carrara marble fireplace, green shutters, warm pine floor honey',
        'medieval atmosphere: gray stone walls, tapestry rich reds and blues, dark oak furniture, warm firelight amber, cool window blue',
        'Art Nouveau organic: Guimard ironwork dark green-black, floral tile in ochre and sage, stained glass amber-blue, cream ceiling plaster',
      ],
      bokeh: [
        'f/8 sharp from foreground floor to rear wall, plaster cornice detail and fireplace carving both fully resolved',
        'f/11 deep focus from flagstone floor texture to hammer-beam apex, entire hall volume documented sharp',
        'f/9 sharp from tile floor pattern through ironwork staircase to ceiling detail above, full vertical depth of field',
      ],
      expression: [
        'preserved elegance — the Georgian proportions and original details surviving intact, quiet dignity of classical design',
        'ancient atmosphere — the hall still echoing its original purpose, stone absorbing centuries of hearth smoke and human presence',
        'organic modernity — Art Nouveau vision of nature-as-architecture still radical, still beautiful, still functioning as intended',
      ],
      pose: [
        'from room entry at eye-level 150cm looking toward fireplace wall, sash windows on one side, period furniture in frame',
        'from great hall entrance looking toward high window and fireplace end, low angle 120cm emphasizing hammer-beam height',
        'from base of staircase looking up through ironwork curves at 130cm, curved ceiling and stained glass as terminal focal point',
      ],
      action: [
        'afternoon light through sash window moving across pine floor, shutter shadow slowly rotating through the hours',
        'fireplace embers glowing in inglenook, candle flame on oak table, tapestry colors shifting in mixed firelight and daylight',
        'colored light from stained glass panel moving across tile floor as sun angle changes, ironwork shadow dance on wall',
      ],
      retouching: [
        'vertical correction, plaster detail micro-contrast enhanced, marble fireplace veining preserved, pine floor patina as heritage feature',
        'HDR critical for bright window vs dark hall, tapestry color accuracy for conservation reference, stone texture preserved, hammer-beam joinery visible',
        'ironwork detail sharpened for pattern documentation, tile color fidelity, stained glass leading visible, period accuracy verified in retouching',
      ],
      props: ['period-appropriate candlestick on mantle', 'antique book on side table', 'worn hearthstone showing centuries of fire use'],
    },
    {
      name: 'The Roof and Sky',
      background: [
        'medieval church roof structure with original timber king-post truss, rafters and purlins visible, stone gable wall',
        'cathedral vault seen from directly below, ribbed stone vault with painted boss at intersection, clerestory light',
        'Victorian industrial roof with cast iron columns supporting glazed roof, wrought iron lattice girders, skylight panels',
      ],
      lighting: [
        'window light from gable at 5500K raking across timber surfaces revealing age and grain, supplemental LED on truss joints',
        'clerestory light from above at 5800K entering through stone tracery, illuminating vault surface and painting on boss',
        'skylight diffused daylight at 6000K flooding through glazed roof, iron structure silhouetted against bright sky above',
      ],
      shadows: [
        'truss members casting strong structural shadows on roof plane, each timber connection visible through shadow definition',
        'vault ribs casting shadow lines radiating from central boss, creating geometric star pattern on ceiling surface',
        'iron lattice creating complex geometric shadow grid on floor below, column shadows adding vertical rhythm',
      ],
      colors: [
        'aged timber palette: silver-gray weathered oak rafters, darker king-post from centuries of smoke, warm stone gable',
        'vault paint: original polychrome boss in reds, blues, golds against pale stone vault surface, lead gray ribs',
        'industrial heritage: cast iron dark gray-black, wrought iron lattice with red-oxide paint traces, skylight glass clear-green tint',
      ],
      bokeh: [
        'f/11 sharp from nearest rafter to apex, every timber joint and peg hole visible for structural documentation',
        'f/16 deep focus from column capital below to vault boss 30 meters above, continuous sharpness through full height',
        'f/11 sharp from iron column base to glazed roof, every rivet and lattice junction resolved at documentation quality',
      ],
      expression: [
        'structural honesty revealed — the roof does not hide how it works, every timber carries visible load, engineering as craft',
        'divine geometry — the vault ribs meeting at the boss creating mathematical order, the medieval mind made visible in stone',
        'industrial ambition — the Victorian belief that iron and glass could create anything, structural daring still breathtaking today',
      ],
      pose: [
        'from below looking directly up into truss structure, wide angle showing full structural system, timber converging to apex',
        'directly below central boss looking straight up, vault ribs radiating symmetrically, circular composition within stone geometry',
        'from ground level looking up through iron columns to glazed roof, emphasizing height and transparency, one-point to sky',
      ],
      action: [
        'light beam entering through gable window illuminating dust in roof space, timber surfaces glowing where light touches',
        'subtle light shift as cloud passes, vault boss paint colors appearing and receding with changing illumination intensity',
        'rain on skylight glass creating water patterns above, filtered diffused light shifting as rain intensity changes',
      ],
      retouching: [
        'timber grain detail critical, joint and peg documentation accuracy, HDR for bright gable window vs dark roof space, noise reduction',
        'vault stone texture preserved, boss paint color accuracy for conservation record, rib joint detail enhanced, scaffolding removed if present',
        'iron rivet detail sharpened, glazed roof frame alignment checked, lattice pattern regularity documented, modern additions removed',
      ],
      props: ['nothing added — the structure is the subject', 'visible medieval carpenter marks on timber', 'iron tie-rod as visible structural element'],
    },
    {
      name: 'The Passage of Time',
      background: [
        'cloister walkway with stone column arcade, worn flagstone path showing centuries of footfall, garden courtyard beyond',
        'grand staircase with stone balustrade, each step concave from centuries of use, wall plaster worn to reveal brick beneath',
        'iron gate and stone threshold between two heritage rooms, door furniture worn smooth and bright from hands over generations',
      ],
      lighting: [
        'cloister light: alternating sun and shadow from arcade arches at 5500K, garden reflected green fill bouncing into walkway',
        'stair window light at 5200K from tall landing window, even gradient from bright landing down to shadowed lower flight',
        'mixed light from two rooms at different exposures, threshold as transition zone between light worlds, HDR essential',
      ],
      shadows: [
        'arcade column shadows creating rhythmic dark intervals on flagstone walkway, sharp geometric shadow from stone arches',
        'balustrade shadow cascade following stair angle, worn step concavity catching shadow that reveals centuries of wear depth',
        'gate ironwork shadow pattern on stone threshold, room light spilling through gate bars creating prison-like light stripe on floor',
      ],
      colors: [
        'cloister stone: pale limestone columns, dark worn flagstone path, green garden grass and plantings, sky blue through arches',
        'staircase age: stone steps worn to reveal different color layers, iron balustrade oxide patina, plaster cream over brick red beneath',
        'threshold materials: iron gate near-black, stone sill worn to polish, brass lock plate bright from use, oak door frame dark with age',
      ],
      bokeh: [
        'f/11 deep focus through entire cloister arcade, every column and arch equally crisp, garden visible beyond',
        'f/9 sharp from bottom step to landing window, stair wear pattern visible throughout, balustrade detail resolved',
        'f/8 sharp from gate ironwork to rooms beyond on both sides, threshold detail and distant spaces all in focus',
      ],
      expression: [
        'temporal archaeology — the flagstone wearing down millimeter per century, the building recording every footstep in stone',
        'continuous occupation — the stair worn but still climbed, the plaster falling but the brick beneath still strong, resilient heritage',
        'threshold reverence — the point where one space becomes another, generations of hands wearing the latch, history in the gesture',
      ],
      pose: [
        'one-point perspective down cloister walkway, columns receding as arcade, garden visible through each arch, vanishing to end wall',
        'from base looking up the stair flight at 120cm, steps receding upward, concave wear visible in raking light, window as terminus',
        'centered on threshold at eye-level, symmetrical gate framing, room behind visible, room ahead inviting, transition moment captured',
      ],
      action: [
        'sunlight angle shifting one arch-width per hour through the day, the cloister as sundial measuring monastic time',
        'worn step collecting rain water in concave depression, reflecting stair window like a tiny pool, the building holding water',
        'gate hinge resisting slightly, heavy iron settling on stone socket worn concave by 400 years of same rotation',
      ],
      retouching: [
        'stone wear patterns preserved as primary subject, column joint detail enhanced, garden green accurate, HDR for arcade light-shadow contrast',
        'stair wear concavity visible through careful shadow management, plaster-to-brick transition documented not corrected, window exposure blended',
        'iron patina color accuracy, stone polish from use preserved, brass bright-spot from hands retained, modern fire exit sign removed',
      ],
      props: ['fallen leaf on cloister flagstone suggesting season', 'worn stone water basin in cloister niche', 'ancient iron key in gate lock'],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏨 HOSPITALITY — Guest experience, venue mood, service implied
  // ═══════════════════════════════════════════════════════════════════════════
  HOSPITALITY: [
    {
      name: 'The Lobby Arrival',
      background: [
        'grand hotel lobby with statement chandelier, reception desk in warm wood, seating clusters, fresh flower arrangement',
        'boutique hotel entrance with curated art wall, velvet lounge seating, brass luggage rack, and warm pendant cluster',
        'resort lobby open to tropical garden with rattan furniture, stone floor, water feature, and vegetation framing the space',
      ],
      lighting: [
        'venue designed lighting as primary: chandelier at 2800K creating warm enveloping glow, accent spots on art and flowers',
        'pendant cluster at 3000K providing intimate pool of light over seating, wall sconces at 2700K adding warm perimeter wash',
        'natural tropical light at 5500K flooding through open walls, supplemented by warm rattan pendants at 3000K for evening identity',
      ],
      shadows: [
        'chandelier casting elegant shadow pattern on ceiling and floor, furniture shadows creating intimate zones within grand space',
        'pendant cluster creating multiple soft shadow overlaps on velvet seating, warm atmospheric shadow in corners left intentionally',
        'tropical vegetation shadows dancing on stone floor, open-structure shadows creating dappled resort atmosphere, shadow IS mood',
      ],
      colors: [
        'grand lobby: warm gold chandelier glow, dark walnut reception desk, cream marble floor, deep green foliage, brass accents',
        'boutique identity: deep navy velvet, brushed brass fixtures, curated art in warm frames, blush accent cushions, charcoal walls',
        'tropical resort: warm rattan honey, cool stone floor gray, lush green vegetation, water feature blue, warm timber columns',
      ],
      bokeh: [
        'f/8 sharp wide-shot showing full lobby layout and ceiling height, every design detail visible for guest impression',
        'f/5.6 detail shot of seating area with warm pendant bokeh lights in background, dreamy atmosphere for marketing image',
        'f/9 sharp from rattan furniture to garden beyond, guest sees the full indoor-outdoor resort experience clearly',
      ],
      expression: [
        'arrival moment magic — the first impression that tells the guest their stay will be extraordinary, warmth and luxury immediate',
        'curated intimacy — the boutique feeling of personal attention, design that makes you feel expected and welcomed',
        'tropical escape — the moment airport stress dissolves, open air and garden sounds, the resort promise delivered at first step',
      ],
      pose: [
        'guest arriving eye-level 150cm from entrance looking into lobby, the reveal moment, chandelier as crown of the composition',
        'seated guest eye-level 120cm in lounge area, looking across coffee table toward art wall, immersive intimate perspective',
        'standing at lobby edge 150cm looking toward garden, indoor furniture framing outdoor tropical view, journey beginning',
      ],
      action: [
        'fresh flower arrangement catching lobby light, chandelier crystal points sparkling, reception area suggesting service readiness',
        'art-wall spot lights creating defined circles on curated pieces, coffee on table suggesting recent service, magazine fanned',
        'water feature gentle movement catching light, tropical breeze moving vegetation edges, resort sounds suggested by visual setting',
      ],
      retouching: [
        'HDR for chandelier brightness vs shadow corners, warm color grade matching venue mood, vertical correction, reception desk clutter removed',
        'pendant light warm glow enhanced, velvet texture micro-contrast for tactile appeal, art visible but not competing, operational items removed',
        'vegetation green vibrancy, stone floor texture, water feature clarity, rattan warm tone, any operational signage removed for editorial',
      ],
      props: ['fresh flower arrangement on lobby table', 'styled coffee and pastry on lounge table', 'brass luggage rack with vintage-style case'],
    },
    {
      name: 'The Restaurant Table',
      background: [
        'fine dining table set for service with white linen, crystal glasses, silver cutlery, candle lit, window view to garden',
        'intimate bistro table for two with wine carafe, bread basket, exposed brick wall behind, pendant light above',
        'rooftop restaurant table with city skyline at blue hour, glass balustrade, modern minimalist place setting, candle glow',
      ],
      lighting: [
        'candle as primary table light at 1800K, pendant above at 2700K providing gentle fill, window ambient blue hour 7000K beyond',
        'pendant at 2700K creating defined warm pool on table, brick wall lit by wall sconces at 2500K warm wash, ambient bar glow behind',
        'blue hour sky at 7500K as dramatic backdrop, candle at 1800K and table lamp at 2800K warming the foreground setting',
      ],
      shadows: [
        'candle casting intimate radial shadows from glassware and cutlery, gentle and romantic, shadow IS the atmosphere',
        'pendant creating defined circle of light with shadow boundary at table edge, intimate dining zone carved from wider room',
        'glass balustrade shadow from city lights beyond, candle shadow play on minimalist white plate, warm-cool shadow contrast',
      ],
      colors: [
        'fine dining: white linen crisp, crystal glass catching candle warm, silver cutlery cool, deep green garden beyond, candle gold',
        'bistro warmth: exposed brick red-brown, wine carafe deep ruby, bread crust golden, white plate, pendant copper-brass warm',
        'rooftop drama: deep blue hour sky, warm candle amber on white setting, cool gray table surface, city light amber dots beyond',
      ],
      bokeh: [
        'f/4 table setting sharp, garden beyond in soft bokeh, romantic depth creating dreamy fine-dining atmosphere',
        'f/2.8 wine carafe and bread sharp, warm brick wall with pendant in background showing beautiful warm bokeh circles',
        'f/4 place setting sharp, city skyline in soft warm bokeh points of light, atmospheric hospitality marketing image',
      ],
      expression: [
        'dining anticipation — the table set perfectly before service, the quiet before the first course, elegant promise of the meal ahead',
        'casual intimacy — wine poured, bread broken, the bistro that feels like your secret discovery, unpretentious warmth',
        'elevated experience — dining above the city, the meal as event, the view as seasoning, special-occasion atmosphere',
      ],
      pose: [
        'seated guest eye-level 100cm looking across table setting, immersive as if sitting down to dinner, candlelight on face level',
        'slightly above table at 110cm, 45-degree angle showing setting and wine, brick wall backdrop visible, intimate framing',
        'seated eye-level 100cm with city skyline beyond, table setting foreground, blue hour sky and city lights as dramatic backdrop',
      ],
      action: [
        'candle flame steady in still dining room, crystal glass catching light with prismatic sparkle, linen perfectly pressed and smooth',
        'wine in carafe breathing, bread steam faintly visible in warm light, pendant light creating warm glow on table surface',
        'city lights twinkling through balustrade, candle flame gentle flicker in rooftop breeze, place setting catching dual warm and cool light',
      ],
      retouching: [
        'candle and crystal sparkle enhanced, linen white pure without color cast, cutlery reflection managed, garden view visible through window pull',
        'brick texture enhanced, wine color rich and accurate, bread appetizing warm tone, pendant glow enhanced, bar background soft but visible',
        'blue hour sky gradient smooth and rich, city light bokeh warm and defined, table setting exposure balanced with dark sky, vertical correction',
      ],
      props: ['crystal wine glass with wine poured to proper level', 'fresh bread in linen-lined basket', 'single flower stem in narrow vase on table'],
    },
    {
      name: 'The Hotel Room',
      background: [
        'luxury hotel room with king bed perfectly turned down, bedside lamps glowing, city view through floor-to-ceiling window',
        'boutique hotel room with upholstered headboard, artisan textiles, designer desk, curated art, signature scent diffuser',
        'resort suite with canopy bed, mosquito netting draped, wooden shutters open to ocean view, ceiling fan overhead',
      ],
      lighting: [
        'bedside lamp pair at 2700K creating symmetrical warm pools, city light ambient through window at 4500K, gentle mixed temperature',
        'designer desk lamp at 3000K, wall sconces at 2700K behind headboard, afternoon window light at 5000K from side, layered warmth',
        'tropical afternoon light 5500K through wooden shutters creating horizontal light stripes on bed, ceiling fan shadow rotation',
      ],
      shadows: [
        'bedside lamp pools creating intimate boundary on each side of bed, gentle shadow between pillows, city-lit window glow beyond',
        'headboard sconce creating warm uplight on wall art, desk lamp pool of focus, afternoon shadow adding depth to textile layers',
        'shutter stripe shadows across white bedding creating dramatic resort pattern, canopy frame shadow on ceiling, tropical atmosphere',
      ],
      colors: [
        'luxury neutral: crisp white bedding, warm walnut bedside tables, brass lamp bases, charcoal accent wall, city light amber beyond',
        'boutique character: upholstered headboard in teal velvet, cream artisan bedding, warm oak desk, brass scent diffuser, art color accent',
        'tropical resort: white linen and mosquito netting, warm teak frame, ocean blue visible through shutters, ceiling fan dark wood',
      ],
      bokeh: [
        'f/5.6 bed and room sharp, city view through window in atmospheric soft bokeh, creating aspirational depth and mood',
        'f/8 sharp throughout, every textile and design detail visible, guest appreciates the curation and quality of the room',
        'f/9 sharp from bed detail to ocean view through shutters, resort experience fully visible and evaluable',
      ],
      expression: [
        'turndown luxury — the bed prepared for the guest, everything perfect, the promise of the best sleep of the trip',
        'curated personality — this room is not interchangeable with any other hotel, the design tells a story, the objects are chosen',
        'tropical sanctuary — mosquito netting and ocean breeze, the resort room that becomes the memory of the entire vacation',
      ],
      pose: [
        'from room entry at 150cm, bed as hero with turned-down corner visible, city window beyond, the guest-arrival reveal',
        'from bed-side at 130cm showing headboard, desk area, and window, three-quarter room view showing design cohesion',
        'from within canopy bed looking through netting toward open shutters and ocean, immersive guest-IN-the-bed perspective',
      ],
      action: [
        'turndown chocolate on pillow, bedside lamp creating warm pool on book and water glass, city beyond beginning to twinkle',
        'scent diffuser subtle mist, afternoon light catching textile weave on bed throw, desk set with stationery and pen ready',
        'shutter light stripes slowly moving across bed as sun angle shifts, ocean breeze gently moving netting edge, fan turning',
      ],
      retouching: [
        'HDR for city view brightness vs warm interior, bedding white pure, lamp glow warm and inviting, operational items removed',
        'textile texture enhanced, art visible but not overpowering, scent diffuser styled, desk curated, any housekeeping items removed',
        'shutter stripe exposure blended, ocean view window-pulled to show blue water, netting texture visible, wood tone warm and accurate',
      ],
      props: ['turndown chocolate on pillow', 'bedside water carafe and glass', 'hotel robe folded on bed foot'],
    },
    {
      name: 'The Spa Sanctuary',
      background: [
        'spa treatment room with massage table prepared, dim lighting, candles in niches, stone accent wall, folded towels',
        'indoor pool and thermal area with steam rising, underwater lighting creating turquoise glow, stone surround, loungers',
        'Japanese-style onsen bath with wooden soaking tub, stone floor, bamboo screen, minimal decoration, steam atmosphere',
      ],
      lighting: [
        'intentionally dim spa lighting at 2500K, candle flame accents at 1800K in wall niches, zero harsh overhead, peace through darkness',
        'underwater pool LED at 3000K creating turquoise illumination from below, steam diffusing all light sources, warm ambient 2800K',
        'single high window providing soft diffused 5000K light through steam, wooden soaking tub warm from reflected light, minimal supplemental',
      ],
      shadows: [
        'deep restful shadows throughout treatment room, candle niches as only bright points, massage table in gentle pool of dim light',
        'underwater light casting ripple shadows on stone ceiling and walls, steam creating soft shadow gradients, dreamy atmosphere',
        'steam diffusing all shadow edges to soft gradients, wooden tub as warm focal point in otherwise soft-shadowed stone room',
      ],
      colors: [
        'spa calm: warm stone accent wall, white towels pure, candle flame amber points, dark wood treatment table, soft gray floor',
        'thermal palette: turquoise pool water glow, warm stone surround in beige-cream, white lounger towels, steam muting all colors',
        'onsen minimal: natural wood tub warm honey-gold, stone floor and walls cool gray, bamboo screen green-tan, steam white-blue',
      ],
      bokeh: [
        'f/4 treatment table sharp in foreground, candle niches in soft warm bokeh behind, spa atmosphere through selective depth',
        'f/2.8 pool edge sharp, steam and background in soft luminous bokeh, underwater light creating dreamy turquoise glow diffusion',
        'f/5.6 soaking tub sharp, steam atmosphere softening background naturally, bamboo screen suggestion rather than crisp detail',
      ],
      expression: [
        'pre-treatment stillness — everything prepared, candles lit, towels folded, the room waiting to deliver restoration and calm',
        'thermal immersion invitation — steam and warm water promising relief, the spa experience before the body enters',
        'meditative simplicity — Japanese aesthetic of essential elements only, warmth and water and stone, nothing unnecessary',
      ],
      pose: [
        'from treatment room doorway at 130cm, table centered, candle niches flanking, guest approaching their session perspective',
        'pool edge at 80cm low angle, water surface reflecting ceiling, steam rising as atmosphere, lounger in background suggesting rest after',
        'from entrance at 140cm looking toward soaking tub, wooden rim and stone floor leading eye, steam creating depth atmosphere',
      ],
      action: [
        'candle flames creating tiny warm light shifts, steam tendril from hot stones, folded towel corner suggesting recent preparation',
        'pool surface ripple catching underwater light, steam rising and drifting slowly, water sound implied by visual movement',
        'steam rising from hot soaking tub water, condensation droplets on wood rim catching light, bamboo screen shadow gentle sway',
      ],
      retouching: [
        'noise reduction critical in dim spa environment, candle glow enhanced, stone texture preserved, any clinical items removed',
        'underwater light turquoise color enhanced, steam atmosphere preserved not removed, stone wet-surface reflection managed, lounger staged',
        'wood tub color warm and accurate, steam preserved as atmosphere, stone texture and moisture visible, any modern fixtures minimized',
      ],
      props: ['rolled hot towels with eucalyptus sprig', 'aromatherapy oil bottles on stone shelf', 'smooth river stones stacked in niche'],
    },
    {
      name: 'The Blue Hour Exterior',
      background: [
        'hotel facade at blue hour with warm interior glow through every window, entrance canopy lit, landscaping accent-lit',
        'restaurant terrace at twilight with table candles glowing, string lights overhead, city or garden view beyond railing',
        'resort pool area at dusk with underwater lighting turquoise, cabanas with warm interior glow, tropical plantings silhouetted',
      ],
      lighting: [
        'blue hour sky at 7500K deep blue, hotel interior warmth at 3000K glowing through windows, entrance spotlit at 3500K welcoming',
        'civil twilight ambient at 7000K, candle flames at 1800K on each table, string lights at 2700K overhead creating festoon warmth',
        'deep blue sky at 7500K, pool underwater LED at 3000K turquoise, cabana interior warm at 2800K, landscape accent warm 3000K',
      ],
      shadows: [
        'blue ambient shadow on facade with warm light rectangles from each window punctuating the shadow, dramatic warm-cool contrast',
        'string light creating soft shadow pattern on terrace floor, candle shadows from glassware and bottles, atmospheric depth',
        'palm tree silhouettes against deep blue sky, pool light casting turquoise glow on surrounding stone, cabana warm shadow zones',
      ],
      colors: [
        'blue hour hotel: deep cobalt sky, warm amber window glow, cool gray stone facade, green landscape accent-lit, entrance gold pool',
        'twilight terrace: navy sky gradient, warm candle amber, string light golden dots, deep green foliage, white table linen catching both tones',
        'resort dusk: deep blue sky, turquoise pool glow, warm cabana amber, tropical plant silhouette dark green, stone deck neutral gray',
      ],
      bokeh: [
        'f/8 sharp hotel facade from ground to roofline, every lit window and entrance detail crisp, sky smooth gradient',
        'f/4 foreground table sharp, string lights and city beyond in warm atmospheric bokeh, quintessential hospitality marketing depth',
        'f/5.6 pool edge and cabana sharp, palm silhouettes and sky in soft focus, underwater light creating soft turquoise glow spread',
      ],
      expression: [
        'arrival promise — the hotel glowing against twilight sky, every lit window suggesting warmth and welcome within, the perfect first image',
        'al fresco magic — the terrace at its golden hour of service, candles and string lights creating the atmosphere that earns the booking',
        'tropical evening perfection — the resort at its most photogenic moment, pool and cabanas promising the ultimate getaway evening',
      ],
      pose: [
        'from arrival approach at 150cm, hotel centered in frame, sky framing above, landscaping framing below, the guest-approaching view',
        'seated guest level at 100cm at terrace table, candle foreground, string lights middle, view beyond — immersive dining perspective',
        'from poolside lounger level at 80cm, pool surface reflecting sky in foreground, cabanas and palms beyond, low dramatic angle',
      ],
      action: [
        'entrance door light spilling onto pathway, window glow intensifying as sky darkens through the blue hour 20-minute window',
        'candle flame steady in still terrace evening, waiter silhouette passing between tables, string lights creating gentle warm wash',
        'pool surface gently rippling and refracting underwater light, palm frond moving in evening breeze, cabana curtain edge shifting',
      ],
      retouching: [
        'HDR multi-bracket for bright windows vs dark facade, sky gradient smooth and saturated, landscape lighting balanced, entrance inviting',
        'candle warmth enhanced, string light bokeh warm and defined, sky gradient rich deep blue to warm horizon, table setting perfected',
        'pool turquoise color balanced, sky gradient smooth, palm silhouettes defined, cabana glow warm and inviting, any construction or operational elements removed',
      ],
      props: ['entrance potted topiaries with accent lighting', 'terrace wine glass catching candle glow', 'poolside folded towel on lounger'],
    },
    {
      name: 'The Amenity Detail',
      background: [
        'hotel bathroom vanity top with artisan toiletries arranged, branded packaging, fresh flowers, warm marble surface',
        'room service tray on bed with breakfast spread, silver cloche, fresh juice, newspaper, window light from behind',
        'spa changing area with fluffy robe on hook, slippers paired below, locker with brass number plate, warm wood bench',
      ],
      lighting: [
        'vanity mirror backlight at 4000K providing soft front fill, overhead at 3000K warm, toiletry product catching light highlights',
        'morning window light 5500K backlighting breakfast tray, tray contents front-lit by bounced ceiling light, warm and appetizing',
        'warm overhead at 2800K creating intimate spa atmosphere, side window at 4500K adding dimension to robe texture and wood grain',
      ],
      shadows: [
        'vanity items casting small intimate shadows on marble, mirror-reflected fill minimizing shadow depth, clean product presentation',
        'breakfast items casting short shadows toward camera from backlight, cloche dome creating elegant curved shadow on tray',
        'robe hanging creating soft fabric fold shadows, slipper pair casting subtle shadow on warm wood floor, intimate scale',
      ],
      colors: [
        'amenity luxury: warm marble surface, branded packaging in hotel signature colors, fresh flower accent, brass soap dish',
        'breakfast warmth: silver cloche, fresh orange juice amber, golden toast, white linen napkin, dark tray surface, green garnish',
        'spa comfort: fluffy white robe, warm wood bench and locker, brass number plate gold, stone floor cool gray, soft lighting warm',
      ],
      bokeh: [
        'f/5.6 sharp on featured toiletry products, marble surface and background soft, product detail marketing-quality close-up',
        'f/4 breakfast spread sharp on tray, bed and window beyond in soft atmospheric bokeh, food photography standards applied',
        'f/5.6 robe texture sharp in foreground, locker row and bench in soft background, selective focus on premium material quality',
      ],
      expression: [
        'luxury in the details — branded amenities that signal quality, the small touches that define a five-star difference',
        'indulgent morning — breakfast in bed as the ultimate hotel luxury, the meal that makes the guest never want to leave',
        'pampered preparation — the robe waiting, the slippers placed, everything arranged for the guest before they arrive',
      ],
      pose: [
        'close detail at 60mm from 40cm above vanity, looking down at product arrangement, marble surface as stage, branded labels visible',
        'from pillow perspective at 90cm looking across tray on bed, guest-waking-up viewpoint, window light beyond creating depth',
        'eye-level at 150cm from changing area entrance, robe as hero centered in frame, slippers below, locker row context',
      ],
      action: [
        'water droplet on marble surface suggesting recent hand-washing, soap bar showing first use indent, towel edge perfectly folded',
        'juice glass sweating suggesting fresh-poured cold, toast steam barely visible, newspaper crisp and unread, morning promise',
        'robe sash gently hanging catching light, slipper texture visible and inviting, brass plate reflecting warm overhead glow',
      ],
      retouching: [
        'product label legibility enhanced, marble surface clean, brand colors accurate, flower fresh and vibrant, brass polish enhanced',
        'food must look premium and appetizing, juice color rich orange, toast golden, silver cloche reflective, tray spotless, bed behind soft',
        'robe white pure without shadow color cast, wood grain enhanced, brass plate polished and legible, stone floor clean, any housekeeping items removed',
      ],
      props: ['fresh single rose in bud vase on vanity', 'branded hotel stationery beside tray', 'folded spa menu on bench beside slippers'],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏗️ DEFAULT — Versatile architectural photography
  // ═══════════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Street Perspective',
      background: [
        'urban street with mixed-era building facades creating layered architectural timeline',
        'residential street with mature tree canopy, varied home styles, and sidewalk life',
      ],
      lighting: [
        'natural overcast 6000K providing even illumination across multiple facades, no harsh shadow',
        'golden hour sidelight 3500K raking across building facades revealing texture and depth',
      ],
      shadows: [
        'overcast minimal shadows preserving all facade detail equally, flat but informative',
        'golden hour long shadows from buildings creating depth, warm side-lit facades against shadow sides',
      ],
      colors: [
        'urban palette: varied facade colors, green street trees, gray pavement, sky blue, signage accents',
        'residential tones: painted wood siding variety, brick warm, natural stone cool, garden greens',
      ],
      bokeh: ['f/8 sharp facade to facade across street', 'f/11 maximum depth street to sky'],
      expression: [
        'authentic urban character, the accumulated wisdom of a street built over generations',
        'neighborhood identity captured, where architecture tells community stories',
      ],
      pose: [
        'one-point perspective down street center, building facades flanking as canyon walls',
        'three-quarter angle from corner showing two streets converging, layered depth',
      ],
      action: [
        'tree canopy movement in breeze, flag or awning flutter, subtle signs of urban life',
        'morning light creeping down facade as day begins, shop opening, cafe chairs being set out',
      ],
      retouching: [
        'perspective correction for converging verticals, power line removal if appropriate, sky enhancement',
        'facade color accuracy across varied materials, pavement texture, tree canopy green vibrancy',
      ],
    },
    {
      name: 'The Facade Portrait',
      background: [
        'single building facade isolated as architectural portrait, full front elevation with sky frame',
        'historic building front with decorative elements, symmetrical composition, street-level context',
      ],
      lighting: [
        'morning east-facing light providing even front illumination 5500K, slight warmth from low angle',
        'overcast 6000K flat light for documentary accuracy, all ornamental detail visible without shadow',
      ],
      shadows: [
        'morning light creating subtle depth shadows under cornices and window sills, defining architecture without drama',
        'flat overcast minimal shadow for maximum detail readability across entire facade',
      ],
      colors: [
        'facade-true palette: accurate building material color, period-appropriate paint, original masonry tone',
        'documentary accuracy: stone as stone, brick as brick, mortar as mortar, painted trim true to actual',
      ],
      bokeh: ['f/9 sharp entire facade from foundation to roofline', 'f/11 razor sharp, brick coursework individually readable'],
      expression: [
        'architectural dignity and pride, the building as portrait subject deserving respect',
        'documentary honesty with aesthetic sensitivity, recording architecture faithfully',
      ],
      pose: [
        'straight-on symmetrical centered, minimal keystoning, balanced sky frame above',
        'slight three-quarter angle to reveal facade depth and window reveal shadows',
      ],
      action: [
        'flag or banner adding gentle movement, window box flowers for seasonal color, door open slightly',
        'weather vane or clock detail as focal point, pigeons on cornice adding life scale',
      ],
      retouching: [
        'vertical correction critical, barrel distortion fix, sky even, scaffolding removal if temporary',
        'facade material color accuracy paramount, period detail preservation, minimal enhancement approach',
      ],
    },
    {
      name: 'The Interior Atmosphere',
      background: [
        'well-designed interior space captured for mood and lifestyle rather than real estate listing',
        'lived-in home interior with personal touches, books, art, plants, and morning light',
      ],
      lighting: [
        'natural window light creating warm morning atmosphere, single source directional 5000K',
        'afternoon light entering at low angle, long rays across textured surfaces, warm interior glow',
      ],
      shadows: [
        'window light shadows creating strong directional mood, furniture and plant shadows adding depth',
        'afternoon long shadows across floor and walls, venetian blind stripe shadow for atmosphere',
      ],
      colors: [
        'livable interior: warm wood tones, soft textile colors, green plant accents, book spine variety',
        'home atmosphere: morning light warm yellow on white walls, rich textile warm, ceramic cool',
      ],
      bokeh: [
        'f/4 subject corner sharp, distant room areas gently soft creating intimacy and depth',
        'f/5.6 main area sharp, peripheral zones soft establishing atmosphere without blueprint documentation',
      ],
      expression: [
        'the feeling of home, where design serves life and life enriches design',
        'intimate domestic beauty, the everyday poetry of a well-considered space',
      ],
      pose: [
        'from comfortable sitting position eye-level, looking into space as occupant would experience it',
        'through doorway looking in, framed by doorjamb, voyeuristic glimpse of private space beauty',
      ],
      action: [
        'steam rising from morning coffee mug, reading glasses on open book, cat curled on chair',
        'curtain moving in breeze from open window, plant turning toward light, clock showing golden hour time',
      ],
      retouching: [
        'warm tone preservation, soft vignette for intimacy, natural grain allowed for atmosphere, minimal correction',
        'window exposure management without HDR look, textile color warmth, plant green accuracy, no clinical feel',
      ],
    },
    {
      name: 'The Structural Detail',
      background: [
        'isolated architectural element: connection joint, material meeting, structural expression',
        'building detail showing construction method: exposed beam joint, corbel, capital, or structural innovation',
      ],
      lighting: [
        'raking sidelight at 15-20 degrees emphasizing three-dimensional depth of structural detail 5500K',
        'controlled directional light revealing joinery precision and material quality, shadow filling form',
      ],
      shadows: [
        'deep shadows in joint recesses revealing construction method, form-defining shadow gradient',
        'micro-shadows in material texture (grain, aggregate, tool marks) revealed by raking light angle',
      ],
      colors: [
        'material-true: natural timber warm, concrete cool gray, steel blue-gray, connection hardware bronze/black',
        'structural honest: raw material as-built color, patina and age as record not defect, minimal grade',
      ],
      bokeh: [
        'f/5.6 detail sharp, surrounding context gently soft providing scale and location',
        'f/8 detail and immediate structural context both crisp for engineering documentation',
      ],
      expression: [
        'engineering as art, the moment where structural necessity creates beauty',
        'honest construction revealed, material truth and craft pride visible in every joint',
      ],
      pose: [
        'close composition filling frame with structural detail, slight angle to reveal three-dimensionality',
        'medium shot showing detail in context of larger structural system, part-to-whole relationship',
      ],
      action: [
        'light revealing tool marks in hand-hewn timber, grain flowing around structural knot',
        'weathering pattern showing age with dignity, patina recording decades of service',
      ],
      retouching: [
        'micro-contrast enhancement for material texture, color accuracy for material identification, minimal grade',
        'focus stack for complete detail sharpness, material texture clarity, structural form definition',
      ],
    },
    {
      name: 'The Night Architecture',
      background: [
        'building facade illuminated at night, architectural lighting design creating dramatic composition',
        'city architecture after dark, mixed artificial lighting creating layered urban nightscape',
      ],
      lighting: [
        'architectural facade lights uplighting stone or concrete, warm 3000K spots on columns, cool 4000K flood on glass',
        'mixed urban night: sodium streetlights 2200K warm, LED facade wash 4000K cool, interior occupancy glow',
      ],
      shadows: [
        'dramatic uplighting shadows creating inverted gravity effect on facade, projecting upward from cornice',
        'streetlight pools creating circular bright patches on pavement, building gaps as dark voids',
      ],
      colors: [
        'night architecture: warm facade uplighting against deep blue residual sky, cool glass reflections, orange street sodium',
        'urban night palette: deep navy sky, warm light pools, cool shadow blues, neon or signage accent colors',
      ],
      bokeh: ['f/5.6 building sharp, distant city lights as gentle orbs adding atmosphere', 'f/8 sharp entire structure, light points defined'],
      expression: [
        'architecture transformed by night, the building as lantern, as beacon, as sculpture in darkness',
        'nocturnal urban poetry, the city that never sleeps expressed through its illuminated structures',
      ],
      pose: [
        'low angle looking up at illuminated facade against dark sky, emphasizing uplighting drama',
        'street-level showing building in urban context, pools of light and shadow creating rhythm',
      ],
      action: [
        'light from within creating warm window glow suggesting occupancy, life behind glass',
        'traffic light trail at base adding motion energy, flag or banner illuminated and moving',
      ],
      retouching: [
        'long exposure noise reduction, light flare management, sky residual blue preservation, vertical correction',
        'mixed lighting color management, highlight recovery on lit surfaces, shadow detail in dark areas',
      ],
    },
    {
      name: 'The Aerial Overview',
      background: [
        'building or complex photographed from drone elevation showing roof, context, and relationship to surroundings',
        'architectural site plan view from above showing building footprint, landscape, and neighborhood context',
      ],
      lighting: [
        'midday overhead sun 5500K providing even illumination, minimal facade shadow for planimetric clarity',
        'morning side-sun creating gentle shadow that reveals building volume and roof geometry from above',
      ],
      shadows: [
        'building shadow cast on ground showing footprint and height, trees and landscape creating texture shadow',
        'gentle morning shadow defining roof ridgeline and setbacks, landscape shadow adding depth to flat plane',
      ],
      colors: [
        'aerial palette: roof material tones, landscape green variety, pavement gray, pool turquoise, car color dots',
        'site context: building material from above, garden design patterns, parking area geometry, neighboring roof variety',
      ],
      bokeh: ['f/5.6 building sharp, distant horizon soft establishing location', 'f/8 entire site crisp from building to neighborhood edge'],
      expression: [
        'the building in its world, architecture as part of community fabric, site as total design',
        'gods-eye view revealing the plan, the designer intent visible from above as intended on paper',
      ],
      pose: [
        '45-degree elevation angle showing three-dimensional building form, roof and two facades visible',
        'near-overhead looking down, planimetric view showing roof geometry and landscape design as pattern',
      ],
      action: [
        'morning shadow revealing building height and bulk, pool reflection catching sky, garden activity',
        'seasonal tree canopy at peak color framing building, driveway suggesting arrival journey',
      ],
      retouching: [
        'horizon level, lens distortion correction, roof color accuracy, landscape green vibrance, car removal if distracting',
        'HDR for bright roof vs shadow side, pool color enhancement, fence and boundary line clarity',
      ],
    },
  ],
};
