import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * FOOD SCENE ARCHETYPES v11.0
 * ════════════════════════════════════════════════════════════════════════════
 * 5 derivatives x 6 archetypes = 30 complete food scene packages.
 *
 * FOOD-specific vocabulary (NOT human — food has its own dimensions):
 *   expression = Appeal (steam visibility, sauce gloss, texture freshness, color vibrancy)
 *   pose       = Plating (clock method, diamond arrangement, hero angle 45°/overhead/eye-level)
 *   action     = Moment (first bite, sauce pour, salt sprinkle, cheese pull, steam rising)
 *   retouching = Appetizing warm tones ONLY (NO blue/green cast), controlled saturation
 *   shadows    = Depth grounding, warm shadow tones, avoid cold blue shadows on food
 *   bokeh      = RARE — sharp environment default unless derivative truly demands soft
 * ════════════════════════════════════════════════════════════════════════════
 */

export const FOOD_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════
  // RESTAURANT — upscale dining, menu-quality hero shots for establishments
  // ═══════════════════════════════════════════════════════════════════════
  RESTAURANT: [
    {
      name: 'The Fine Dining Signature',
      background: [
        'dark slate table surface with subtle grain texture against dimly lit restaurant interior with warm amber wall sconces',
        'polished black granite countertop with blurred warm-toned dining room beyond featuring candlelit tables',
        'deep charcoal linen tablecloth on round table with soft out-of-focus wine glasses and ambient restaurant glow',
      ],
      lighting: [
        'overhead pin spot at 45-degree angle from camera-right simulating elegant restaurant pendant light with warm 2800K color temperature',
        'single directional warm key light from upper-left mimicking fine dining table lamp, 1:3 ratio with ambient fill',
        'concentrated warm spot from above-right creating defined food highlight with soft ambient restaurant fill at 1:4 ratio',
      ],
      shadows: [
        'deep controlled shadows falling camera-left with warm undertone, shadow edges softened to mimic candlelit ambiance',
        'dramatic shadow play on table surface — strong directional shadow from plate edge with warm brown-black tonality',
        'medium-density shadows pooling behind plate creating depth separation from background, warm shadow fill preventing cold spots',
      ],
      colors: [
        'warm amber and deep burgundy palette — golden highlights on food surface, rich wine reds in background, no cool tones',
        'honey-gold key light on food with deep espresso shadows and muted copper ambient tones throughout scene',
        'rich warm spectrum from bright saffron highlights through caramel midtones to dark chocolate shadow areas',
      ],
      bokeh: [
        'sharp food subject with environment in soft focus — f/2.8 equivalent isolating plate while showing restaurant atmosphere',
        'minimal background softness at f/4 — restaurant elements recognizable but gently defocused to guide eye to plate',
        'no bokeh on food — f/8 keeping entire plate and garnish sharp, only distant background elements softened naturally',
      ],
      expression: [
        'visible steam wisps rising from protein center catching overhead light, sauce displaying mirror-like gloss reflection, herb garnish showing vivid chlorophyll green freshness',
        'glistening glaze coat on protein surface with controlled specular highlight, microgreens standing crisp and upright, sauce ribbon showing viscosity and sheen',
        'caramelized crust texture on seared surface showing Maillard reaction detail, jus pooling with jewel-like clarity, fresh herb oil droplets catching light',
      ],
      pose: [
        'hero 45-degree angle showing plate depth and food height — tallest element at 1 o-clock position, sauce arc from 7 to 11 o-clock',
        'classic 3/4 overhead at 40 degrees capturing architectural plating with protein hero at center, garnish asymmetrically at 2 o-clock',
        'slight low angle at 30 degrees emphasizing food height and layers, plate positioned on lower third with negative space above for restaurant atmosphere',
      ],
      action: [
        'fresh sauce being poured from small copper pan creating glossy ribbon across plate surface in mid-flow freeze',
        'delicate microgreen placement by tweezers — single herb leaf being positioned at apex of dish composition',
        'aromatic steam rising in controlled wisps from just-plated hot protein catching the warm overhead light beam',
      ],
      retouching: [
        'warm color grade with lifted shadows to +10, no blue channel in shadows, subtle clarity boost on food textures only, background slightly desaturated',
        'selective sharpening on food surface textures at 80% radius 1.2, global warm tone shift +5 on yellow channel, plate rim cleaned of any sauce drips',
        'micro-contrast enhancement on protein sear marks and sauce sheen, warm split-toning in shadows (amber 15%), highlight recovery on specular gloss spots',
      ],
      props: [
        'single crystal wine glass with deep red wine at soft focus edge of frame',
        'handcrafted ceramic plate with irregular organic rim in matte earth tone',
        'small copper sauce vessel and linen napkin fold visible at frame edge',
      ],
    },
    {
      name: 'The Rustic Trattoria',
      background: [
        'weathered reclaimed wood farmhouse table with visible grain and knots, warm terracotta wall with plaster texture behind',
        'aged olive wood cutting board on rough linen runner over rustic oak table, stone wall with warm amber wash in background',
        'vintage butcher block surface with patina and character marks, exposed brick wall softly lit by warm hanging Edison bulbs',
      ],
      lighting: [
        'large window light from camera-left creating bright natural illumination with warm afternoon tone, white linen bounce fill from right',
        'broad soft daylight from side window with sheer curtain diffusion at 3200-4000K, rustic pendant warm fill from above',
        'natural window key light at 90 degrees camera-left with warm reflector fill creating 1:2 ratio, ambient warm incandescent background glow',
      ],
      shadows: [
        'soft natural window shadows with warm edge — shadow side of food gently filled by table surface bounce, no harsh edges',
        'medium shadows from side lighting creating gentle depth on plate and food, warm wood table reflecting amber into shadow areas',
        'natural diffused shadows with smooth falloff, shadow color taking on warm brown from wood surface reflection',
      ],
      colors: [
        'earthy warm palette — terracotta, olive green, warm cream, sun-dried tomato red, golden olive oil amber',
        'Mediterranean warmth with russet browns, sage greens, warm wheat yellows, and deep tomato sauce reds',
        'natural earth spectrum from warm stone beige through herb greens to rich roasted umber, all warm-shifted',
      ],
      bokeh: [
        'no bokeh — f/8 keeping entire rustic scene sharp from food through background textures and wall details',
        'minimal softness — f/5.6 with background textures recognizable and contributing to rustic atmosphere',
        'full sharpness across scene — f/11 rendering wood grain, food texture, and wall character all crisp',
      ],
      expression: [
        'torn bread edge showing airy crumb structure, olive oil pooling in dish catching light like liquid gold, fresh basil leaves vivid and unwilted',
        'hand-pulled mozzarella showing stretch and cream texture, crushed tomato sauce with visible seed and herb flecks, fresh cracked pepper visible on surface',
        'golden bubbling cheese surface on baked dish showing browning gradient, steam escaping from broken crust edge, scattered fresh herb leaves showing natural irregularity',
      ],
      pose: [
        'overhead flat-lay at 90 degrees capturing family-style spread — main dish center, bread and olive oil at 10 o-clock, herbs scattered organically',
        'hero 45-degree angle with rustic plate offset to right third, cutting board and bread visible at left edge creating depth',
        'eye-level angle at 15 degrees emphasizing food abundance and table landscape, multiple dishes partially visible creating generous spread feeling',
      ],
      action: [
        'fresh olive oil being drizzled from ceramic cruet in thin golden stream catching side light above finished dish',
        'hand tearing fresh bread apart revealing steaming interior crumb structure against rustic table backdrop',
        'generous parmesan being grated from block over pasta — frozen cheese shards falling through warm light beam',
      ],
      retouching: [
        'warm rustic color grade with orange-shifted shadows, clarity boost +15 on food and wood textures, no skin smoothing on bread crust',
        'natural warmth enhancement — subtle lift in yellow-orange midtones, texture sharpening on rustic surfaces, zero cooling in any channel',
        'film-style warm grain at 5% opacity, shadow warmth pushed to amber, selective saturation boost on tomato reds and herb greens only',
      ],
      props: [
        'rustic ceramic olive oil cruet and small bowl of coarse sea salt',
        'checkered linen napkin and vintage bread knife on weathered board',
        'terracotta water carafe and simple stemless wine glass with red wine',
      ],
    },
    {
      name: 'The Modern Brasserie',
      background: [
        'brushed concrete table surface with industrial-chic texture against blurred modern restaurant interior with geometric pendant lights',
        'matte gray stone composite tabletop with minimal styling against warm wood panel accent wall and brass fixtures',
        'light oak veneer table surface in contemporary dining space with large windows showing soft urban evening light',
      ],
      lighting: [
        'geometric pendant overhead creating defined circular pool of warm light on plate with controlled spill, ambient restaurant fill at 1:3 ratio',
        'track lighting from above-right simulating modern restaurant ceiling spots at 3000K, bounce fill from light table surface',
        'warm directional overhead with slight front fill — mimicking contemporary open-kitchen restaurant lighting setup',
      ],
      shadows: [
        'clean defined shadow beneath plate from overhead source, medium density with warm edge, shadow direction consistent at 5 o-clock',
        'architectural shadow from geometric light fixture creating interesting shadow pattern on table near plate edge',
        'controlled circular shadow pool around plate from overhead pendant, warm brown tonality in shadow areas',
      ],
      colors: [
        'contemporary neutral palette with warm accents — stone gray, warm white, copper highlights, muted sage, and selective vivid food colors',
        'restrained modern palette of concrete gray and warm oak with food colors providing the only saturated elements in frame',
        'sophisticated monochrome-warm base with intentional color pop on key food elements — red sauce, green garnish, golden crust',
      ],
      bokeh: [
        'no bokeh — f/7.1 keeping table surface textures and food equally sharp with background naturally falling off',
        'sharp food and table with subtle architectural background softness — f/4.5 keeping plating details crisp',
        'full sharpness on food scene — f/9 rendering plate, food, and immediate table setting all in focus',
      ],
      expression: [
        'precise sauce dots showing uniform gloss and surface tension, protein slice revealing perfect pink center gradient, edible flower petals showing translucent delicacy',
        'foam or espuma topping showing micro-bubble texture and airy structure, gel element displaying jewel-like clarity and shimmer',
        'crisp-skinned protein showing crackling texture at apex, emulsion sauce displaying smooth velvet consistency, powder dusting showing even distribution pattern',
      ],
      pose: [
        'centered modern plating on oversized white plate — negative space as design element, food composed in offset cluster at plate center-right',
        'asymmetric composition with main element at golden ratio point, sauce gesture running diagonally across plate, garnish at terminus',
        'overhead angle at 70 degrees capturing geometric plating pattern — ingredients arranged in deliberate architectural composition',
      ],
      action: [
        'tableside sauce pour from squeeze bottle creating precise dotted line across plate surface in controlled gesture',
        'tweezers placing final microgreen garnish at composition apex — frozen moment of chef completion',
        'fork breaking through crispy exterior revealing molten or layered interior — moment of textural discovery',
      ],
      retouching: [
        'clean modern color grade — neutral base with selective warmth on food only, micro-contrast on textures, background slightly cooled to push food forward',
        'precise sharpening on food textures at radius 0.8, plate rim cleaned to pure white, subtle vignette at 10% drawing eye to center composition',
        'contemporary processing with controlled highlights, warm food tones preserved, environment slightly desaturated for food emphasis, zero blue cast on plate',
      ],
      props: [
        'minimalist brushed-steel flatware and crisp white linen napkin',
        'small geometric ceramic vessel with finishing sauce or condiment',
        'single stem wine glass with amber or golden liquid at frame edge',
      ],
    },
    {
      name: 'The Chef Counter Experience',
      background: [
        'live-edge wood sushi counter with chef workspace blurred beyond, warm cedar and hinoki wood tones, soft warm hanging lights',
        'polished stone omakase counter surface with subtle veining, open kitchen visible in warm soft focus behind with copper cookware',
        'dark walnut bar-height counter with visible grain pattern, backlit bottle display and warm kitchen glow in background',
      ],
      lighting: [
        'intimate under-shelf warm LED strip creating low frontal fill combined with overhead spot for dramatic food highlight at 2700K',
        'warm pin spot from directly above counter position creating theatrical food illumination against darker ambient, 1:5 key-to-fill ratio',
        'soft bar lighting from counter-mounted warm source with overhead accent spot — mimicking intimate counter-dining light setup',
      ],
      shadows: [
        'dramatic contrast with deep warm shadows falling away from counter light — food brightly lit against darker chef workspace beyond',
        'intimate shadow depth — strong overhead shadow creating drama while warm counter bounce prevents food underside from going black',
        'deep moody shadows with warm fill maintaining food detail — shadow areas rich in amber-brown rather than neutral or cool',
      ],
      colors: [
        'intimate warm palette — deep walnut brown, warm cedar, amber light highlights, soft copper reflections, food colors rich and saturated',
        'dark luxe palette with rich wood tones, warm brass accents, food presenting as jewel-toned focal point against darker surround',
        'low-key warm spectrum from deep espresso shadows through amber midtones to bright warm highlights on food surface peaks',
      ],
      bokeh: [
        'moderate background softness at f/2.8 separating food from kitchen depth while keeping entire plate surface sharp',
        'subtle bokeh on background lights creating warm circular orbs — food sharp at f/3.5, kitchen activity softened',
        'sharp food and counter with gradual background fall-off — f/4 keeping serving presentation crisp while kitchen blurs naturally',
      ],
      expression: [
        'jewel-like fish slices showing translucent flesh quality and marbling, wasabi freshly grated showing bright green vibrancy, soy glaze reflecting warm overhead light',
        'precision knife cuts visible on protein surface revealing expert technique, garnish elements showing crisp defined edges and natural color intensity',
        'glistening fresh ingredients showing peak-ripeness texture — fish with iridescent sheen, vegetables with snap-crisp appearance, rice with individual grain visibility',
      ],
      pose: [
        'eye-level angle at 10 degrees across counter surface — low perspective emphasizing food height and chef workspace depth beyond',
        'slight upward angle at 5 degrees from diner perspective showing food presentation as chef intended — intimate and personal',
        'direct eye-level counter view placing viewer in diner seat — food presented at exact serving distance and angle',
      ],
      action: [
        'chef hand placing final element on plate with precision — blurred motion on hand, sharp focus on food and completing garnish',
        'fresh soy sauce being brushed onto sushi surface with traditional basting brush — liquid catching warm overhead light',
        'delicate torch brule moment — flame just pulled away leaving caramelized surface with residual heat shimmer visible',
      ],
      retouching: [
        'cinematic warm grade with crushed blacks lifted to +5, warm tone in shadows, highlight roll-off smooth, food sharpness boosted selectively',
        'intimate mood processing — warm split-tone with amber highlights and chocolate shadows, selective clarity on food textures at +20',
        'rich warm treatment preserving low-key atmosphere, food saturation selectively boosted +10 while background remains muted, zero cool tones anywhere',
      ],
      props: [
        'traditional ceramic sake cup and small dish of pickled ginger',
        'handcrafted pottery serving plate with organic irregular rim',
        'wooden chopstick rest and premium lacquered chopsticks at frame edge',
      ],
    },
    {
      name: 'The Garden Terrace',
      background: [
        'sun-dappled outdoor terrace table with white linen under mature vine pergola, soft green foliage canopy filtering natural light',
        'wrought iron bistro table on stone terrace with lavender and rosemary planters, warm afternoon garden setting beyond',
        'weathered teak outdoor dining table with olive tree shade casting gentle leaf shadows, Mediterranean garden wall in background',
      ],
      lighting: [
        'natural golden hour sunlight at 35-degree angle from camera-right filtering through foliage creating warm dappled pattern, open sky fill from above',
        'bright but soft afternoon sun diffused through vine canopy overhead creating even warm illumination with organic shadow patterns',
        'late afternoon directional sunlight at low angle creating long warm food highlights, green foliage acting as natural reflector for shadow fill',
      ],
      shadows: [
        'organic leaf-shadow patterns falling naturally across table surface, warm and natural with soft edges from foliage diffusion',
        'gentle dappled shadows from overhead pergola creating artful light-shadow interplay on table without harsh food shadows',
        'warm natural shadow direction from afternoon sun — food shadow falling naturally behind plate with golden-warm shadow color',
      ],
      colors: [
        'natural garden palette — warm sunlit whites, fresh herb greens, ripe tomato reds, golden stone, lavender purple, earth terracotta',
        'Provencal warmth with sun-bleached neutrals, vibrant garden greens, warm stone, and vivid natural food colors in full sunlight',
        'Mediterranean outdoor spectrum — bright warm whites, olive greens, warm ochre, brilliant food colors boosted by natural daylight',
      ],
      bokeh: [
        'no bokeh — f/8 rendering food, table setting, and garden environment all sharp for editorial lifestyle feel',
        'full scene sharpness at f/9 — pergola structure, table details, and garden background all contributing to outdoor atmosphere',
        'minimal softness on distant garden only — f/5.6 keeping food and table props sharp while far background gently blurs',
      ],
      expression: [
        'sun-warmed tomato showing vine-ripe color intensity, fresh herb leaves catching sunlight showing translucent vein detail, olive oil in dish displaying golden clarity',
        'grilled marks on protein surface showing char pattern in warm sunlight, fresh salad ingredients showing just-picked vitality and dew-like moisture',
        'crusty bread showing golden crust catching afternoon sun, cheese showing natural texture and subtle melt at sun-warmed temperature, fruit displaying peak-ripe color',
      ],
      pose: [
        '45-degree hero angle capturing both food beauty and garden terrace atmosphere — plate on right third, garden depth visible left',
        'overhead lifestyle flat-lay showing full terrace table spread — multiple dishes, glasses, and garden elements composing the outdoor dining scene',
        'wide 35-degree angle placing food in environmental context — showing the terrace, greenery, and dining atmosphere as complete scene',
      ],
      action: [
        'fresh lemon being squeezed over grilled fish — juice droplets catching sunlight mid-air as they fall toward plate',
        'hand reaching to tear fresh bread from rustic loaf on outdoor table — casual al fresco dining moment',
        'wine being poured into glass at table edge — golden or rose liquid catching afternoon sunlight in stream',
      ],
      retouching: [
        'natural daylight processing — warm but not heavy, preserve natural shadow colors from foliage, clarity on food textures, no artificial color grading',
        'light and airy outdoor grade — lifted shadows for bright editorial feel, warm tone preserved from golden hour, green channel natural and vivid',
        'natural sunlit processing with warm highlight preservation, gentle saturation boost on food colors only, shadow detail maintained in dappled areas',
      ],
      props: [
        'rustic breadbasket with linen wrap and small olive oil cruet',
        'simple wine glass with rose or white wine catching afternoon light',
        'fresh herb sprigs and lemon wedges on small ceramic side dish',
      ],
    },
    {
      name: 'The Banquette Intime',
      background: [
        'deep burgundy leather banquette seating with brass nail-head trim, dark intimate restaurant wall with warm art deco sconces',
        'plush velvet booth in deep emerald green, dark wood paneled wall with framed vintage prints and warm wall-wash lighting',
        'rich chocolate leather booth corner with intimate table lamp glow, dark atmospheric restaurant interior with warm brass fixtures',
      ],
      lighting: [
        'intimate table lamp creating warm pool of light on food from low angle, deep ambient restaurant darkness surrounding with scattered warm points',
        'single candle plus small table lamp creating dual warm sources — flickering warmth from candle, steady warm glow from lamp at 2500K',
        'low warm pendant directly above table at 2700K creating intimate spotlight on plate, booth darkness providing dramatic contrast ratio 1:8',
      ],
      shadows: [
        'deep dramatic shadows enveloping booth area — food dramatically lit in warm pool with rich dark shadows adding intimacy and mystery',
        'chiaroscuro shadow treatment with warm-filled shadows — food emerging from darkness, shadow areas rich amber-brown not neutral black',
        'intimate shadow depth with controlled fall-off — plate brightly warmed, table edges fading into rich atmospheric darkness',
      ],
      colors: [
        'dark intimate palette — deep burgundy, warm brass gold, rich mahogany, candlelight amber, food colors appearing jewel-like against darkness',
        'luxe dark warm spectrum — emerald, oxblood, burnished gold, with food providing bright warm focal color against muted surroundings',
        'moody warm tonality — deep warm blacks, amber candlelight, copper reflections, food colors intensified by contrast with dark surround',
      ],
      bokeh: [
        'subtle bokeh on background sconces creating warm soft light orbs — f/2.8 keeping food sharp while booth atmosphere stays dreamy',
        'gentle background softness at f/3.2 with warm light points creating intimate atmospheric bokeh circles in dark background',
        'food sharp at f/4 with natural background fall-off — warm bokeh on candles and distant lights adding intimacy without distraction',
      ],
      expression: [
        'rich sauce displaying deep jewel-tone color and mirror gloss under warm light, protein showing caramelized surface with amber-lit highlights, garnish casting tiny warm shadows',
        'butter-glazed surface catching candlelight with warm specular points, dark reduction sauce showing depth and body in warm illumination',
        'gold leaf or edible metallic accent catching warm light with bright reflection, dark chocolate dessert surface showing temper sheen and warmth',
      ],
      pose: [
        'eye-level intimate angle placing viewer at the table — plate at comfortable dining distance, booth leather visible above and beside',
        'low 20-degree angle from diner perspective emphasizing food luxury and intimate setting — warm light falloff visible toward frame edges',
        'slightly above at 35 degrees capturing plate composition with booth seating context — dark vignette naturally framing the food subject',
      ],
      action: [
        'sommelier pouring deep red wine at table edge — dark liquid catching warm lamplight in thin elegant stream',
        'spoon breaking through dessert crust revealing molten interior — warm dark chocolate or caramel flowing in candlelight',
        'truffle being shaved over dish with fine mandoline — paper-thin slices falling through warm light beam onto plate surface',
      ],
      retouching: [
        'moody cinematic grade — lifted blacks to +8 in warm tone, rich amber highlights, selective food sharpness, deep background desaturation maintaining warmth',
        'intimate processing with warm crushed shadows, golden highlight preservation, food texture micro-contrast enhanced, ambient light points kept warm and soft',
        'dark luxe treatment preserving atmospheric mood, food warmth selectively boosted, zero cool tones in any shadow area, subtle warm grain at 3%',
      ],
      props: [
        'crystal tumbler with amber spirit catching warm table light',
        'small flickering candle in dark glass holder creating warm base light',
        'dark leather-bound menu or wine list at frame edge adding restaurant context',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // SOCIAL — Instagram/TikTok-optimized food content, vibrant and shareable
  // ═══════════════════════════════════════════════════════════════════════
  SOCIAL: [
    {
      name: 'The Flat-Lay Feast',
      background: [
        'clean white marble surface with subtle gray veining providing bright neutral base for colorful food arrangement',
        'light terrazzo countertop with warm speckle pattern creating textured but not distracting flat-lay surface',
        'pale blush-pink matte surface providing warm millennial-friendly backdrop for overhead food styling',
      ],
      lighting: [
        'bright even overhead natural window light creating shadowless flat-lay illumination, white reflector below camera for fill',
        'large softbox directly above simulating bright daylight for social-friendly exposure — bright, airy, no harsh shadows',
        'ring light from camera position providing even frontal fill combined with overhead daylight for bright flat social aesthetic',
      ],
      shadows: [
        'minimal shadows — bright even illumination for clean social media aesthetic, only subtle contact shadows beneath bowls and objects',
        'very soft directional shadow at low opacity for subtle depth without competing with overhead flat-lay composition',
        'shadow-free flat-lay lighting with gentle prop shadows providing just enough grounding to avoid floating appearance',
      ],
      colors: [
        'bright vibrant social palette — saturated food colors against white/neutral base, pops of contrasting colors from props and ingredients',
        'Instagram-optimized warm vibrancy — boosted food saturation while maintaining natural appearance, warm whites, vivid greens and reds',
        'cheerful high-saturation palette with warm food tones, bright accent colors from garnishes and props, clean bright background',
      ],
      bokeh: [
        'no bokeh — flat-lay requires f/8 minimum for complete sharpness across entire overhead scene from corner to corner',
        'zero depth blur — f/11 overhead capturing every texture, ingredient, and prop element in perfect focus',
        'full flat-lay sharpness — every element from center plate to corner garnish rendered equally sharp at f/9',
      ],
      expression: [
        'vivid color intensity on every ingredient — bright turmeric yellow, deep berry purple, fresh herb green, all at peak saturation and freshness',
        'textural variety showing crunch, smoothness, and freshness simultaneously — granola crisp, yogurt swirl smooth, berry skin glossy',
        'playful ingredient abundance with each element showing distinct color and texture character — visual feast of variety and freshness',
      ],
      pose: [
        'strict 90-degree overhead flat-lay with organized abundance — main dish center, supporting bowls and ingredients radiating outward in styled grid',
        'overhead knolling arrangement — all elements parallel to frame edges, geometric precision creating satisfying visual order for social engagement',
        'casual-but-styled overhead with slight asymmetry — main dish at center-left, scattered ingredients and props creating organized chaos aesthetic',
      ],
      action: [
        'hand entering frame from top holding spoon about to scoop — creating viewer engagement and scale reference in flat-lay',
        'honey or sauce being drizzled from height in thin stream — captured overhead showing golden liquid landing on surface below',
        'fresh ingredients being scattered onto completed dish from above — mid-air freeze of sesame seeds or herb leaves falling',
      ],
      retouching: [
        'bright social-optimized processing — exposure pushed bright, vibrance +15, selective saturation on food colors, clean bright whites throughout',
        'Instagram-ready grade with lifted shadows, warm bright base, food colors punchy but natural, background brightened to clean white',
        'social media processing with micro-contrast on textures, warm brightness boost, selective color pop on hero ingredients, zero muddy tones',
      ],
      props: [
        'matching small ceramic bowls with ingredients and colorful linen napkins',
        'wooden serving spoon and fresh herb scattered bunches at edges',
        'geometric ceramic plates and stylish flatware arranged in flat-lay pattern',
      ],
    },
    {
      name: 'The Trending Stack',
      background: [
        'trendy cafe counter with subway tile wall in warm white, clean contemporary setting recognizable as hip urban eatery',
        'bright modern kitchen counter with warm butcher block surface, white subway tile backsplash with dark grout lines',
        'light concrete counter surface against mint-green or terracotta accent wall providing colorful but not distracting backdrop',
      ],
      lighting: [
        'bright side window light from camera-left creating dimensional food highlight with airy bright exposure for social appeal',
        'natural daylight from large cafe window creating bright key with warm bounce fill — high-key bright social aesthetic',
        'soft frontal light with slight side direction for dimension — bright enough for social media without harsh texture-killing flatness',
      ],
      shadows: [
        'light directional shadow from side window creating gentle depth on stacked food layers without heavy contrast',
        'soft shadow from window direction showing food dimension and layer separation, warm-toned and non-distracting',
        'minimal shadow with warm tone — just enough to define layers and edges on stacked and tall food compositions',
      ],
      colors: [
        'trending warm palette — millennial pink, avocado green, turmeric gold, bright berry, and warm cream against neutral backdrop',
        'social-viral color combination — high-contrast complementary food colors that pop on mobile screens with warm overall tone',
        'bright contemporary palette with warm neutrals and strategic vivid food color pops designed for maximum scroll-stop impact',
      ],
      bokeh: [
        'no bokeh — f/7.1 keeping full food stack sharp from bottom layer to top garnish with cafe background naturally falling off',
        'sharp food composition — f/8 rendering every layer and drip detail with background slightly soft for subject emphasis',
        'full food sharpness — f/6.3 with stack in complete focus, only distant cafe elements gently softened',
      ],
      expression: [
        'dramatic drip of sauce or syrup running down stacked layers showing glossy viscosity, each layer distinct in color and texture',
        'towering stack showing structural impressiveness — pancakes with butter melt, burger layers distinct, or sushi tower with precise alignment',
        'cross-section reveal showing interior layers and color contrasts — matcha green against cream, berry purple against golden batter',
      ],
      pose: [
        'eye-level hero shot emphasizing height and drama of stacked food — camera at food midpoint showing full tower from base to crown',
        'slight low angle at minus-5 degrees looking up at impressive food stack — making the composition look even more dramatic and towering',
        'direct eye-level perfectly centered on stack — symmetrical framing with food filling vertical frame for tall-format social stories',
      ],
      action: [
        'syrup or chocolate sauce mid-pour from above — viscous stream creating dramatic drip pattern down food stack sides',
        'hand pulling apart layered food revealing stretchy cheese or gooey filling — the viral cheese pull or break-apart moment',
        'dusting of powdered sugar or cocoa falling through frame — frozen particles catching side light above the completed stack',
      ],
      retouching: [
        'social-viral processing — punchy contrast, warm vibrancy +20, texture pop on drips and layers, slight warm vignette at edges',
        'mobile-optimized grade with bright exposure, selective saturation on sauce drips and garnish, layer edge sharpening for definition',
        'trend-ready processing — warm bright base, color grading for maximum food appeal on mobile screens, texture detail preservation on all layers',
      ],
      props: [
        'trendy ceramic plate or wooden board with visible sauce pool at base',
        'branded takeaway cup or craft paper wrapper adding streetfood context',
        'metal fork or chopsticks held at angle creating active eating suggestion',
      ],
    },
    {
      name: 'The Brunch Spread',
      background: [
        'sun-filled cafe table by large window with warm morning light, white walls and green plants visible in bright airy interior',
        'light wood table in bright contemporary brunch spot with large windows, hanging plants and warm minimalist decor',
        'marble bistro table on sunny outdoor cafe terrace with warm morning atmosphere and green foliage edging frame',
      ],
      lighting: [
        'bright morning window light flooding table creating high-key warm illumination with natural warm shadows on food surface',
        'golden morning sunlight at low angle creating long warm highlights across table and food surfaces — bright and inviting',
        'soft bright daylight from large cafe windows with sheer curtain diffusion creating even warm illumination across full spread',
      ],
      shadows: [
        'light morning shadows from window direction — warm and gentle, adding depth to spread without heavy contrast on any dish',
        'soft warm shadows from low morning sun creating gentle long shadows behind cups and plates — atmospheric but not heavy',
        'minimal bright shadows with warm golden tone from morning light — airy open feel across entire table spread',
      ],
      colors: [
        'bright brunch palette — golden eggs, vivid avocado green, rich berry, warm toast brown, creamy latte art, fresh orange juice amber',
        'warm morning spectrum — honey gold, soft pink, bright green, warm cream, and deep coffee brown creating appetizing brunch harmony',
        'cheerful morning palette with warm whites, pastel accents from berries and spreads, golden food tones, and rich coffee darkness for contrast',
      ],
      bokeh: [
        'no bokeh — f/8 overhead capturing entire brunch spread with equal sharpness on all dishes, glasses, and table elements',
        'full scene sharpness at f/9 — every element of the spread from foreground toast to background juice glass in crisp focus',
        'sharp throughout — f/7.1 rendering all brunch items equally detailed for the complete spread aesthetic',
      ],
      expression: [
        'runny egg yolk showing perfect golden flow, avocado showing creamy pale-green flesh with salt crystals visible, toast showing golden-brown crust crunch',
        'latte art showing crisp rosetta pattern in cream-brown contrast, fresh berries showing dewy surface and vivid color, butter melting into warm pancake',
        'smoked salmon showing delicate pink-orange color and texture, cream cheese showing smooth spreadability, everything-bagel seeds showing variety and crunch detail',
      ],
      pose: [
        'overhead flat-lay of full brunch table — dishes arranged in editorial grid with glasses, cutlery, and hands creating social lifestyle narrative',
        '45-degree angle across spread showing depth and abundance — foreground hero dish sharp, supporting items creating depth layers',
        'wide overhead capturing two-person brunch setup — facing plates, shared items center, drinks at edges, hands possibly visible for lifestyle feel',
      ],
      action: [
        'fork piercing poached egg releasing golden yolk river — the quintessential brunch video moment frozen at peak satisfaction',
        'coffee latte art being poured — barista creating rosetta pattern in fresh cup, warm steam rising from surface',
        'hand reaching across table to shared plate — social brunch moment showing togetherness and food sharing',
      ],
      retouching: [
        'bright airy brunch processing — lifted shadows, warm bright exposure, food colors vivid but natural, latte art detail preserved',
        'light and bright editorial grade — warm overall tone, vibrance boost on food colors, bright clean whites, subtle warmth in highlights',
        'social brunch aesthetic — high-key warm processing, selective pop on egg yolks and green elements, bright but not blown whites',
      ],
      props: [
        'ceramic coffee cup with visible latte art and small juice glass',
        'fresh flower stem in small vase and folded linen napkin',
        'woven placemat and stylish minimal flatware set for two',
      ],
    },
    {
      name: 'The Street Food Hero',
      background: [
        'vibrant street food market stall with warm string lights, colorful awning, and bustling atmosphere blurred behind hero food item',
        'food truck serving window with chalk menu board and warm industrial lighting, urban street setting with warm evening atmosphere',
        'night market vendor booth with bright warm overhead bulbs, steam rising from cooking station, neon signage adding color pops',
      ],
      lighting: [
        'mixed warm practical sources — string lights, neon, and vendor work lights creating energetic multi-source warm illumination',
        'warm overhead vendor light as key with colored ambient from market lights creating vibrant multi-toned food illumination',
        'direct warm tungsten from vendor light above with bounce from bright colored surroundings — energetic warm street lighting mix',
      ],
      shadows: [
        'dynamic multi-directional shadows from multiple practical light sources — energetic shadow play with warm tonality throughout',
        'medium contrast shadows with warm mixed-color fill from ambient market lights — never cold, always warm and vibrant',
        'street-level shadow character with warm vendor light overhead creating defined food shadow, ambient filling with colorful warm bounce',
      ],
      colors: [
        'vibrant street food palette — warm vendor yellows, neon pinks and blues, rich sauce reds, golden fried surfaces, vivid condiment colors',
        'high-energy color mix with warm food tones against colorful market backdrop — saturated and dynamic for maximum social impact',
        'bold street palette — electric warm tones from food and vendor lights, pops of neon color, rich saturated food surfaces',
      ],
      bokeh: [
        'moderate background bokeh at f/2.8 turning market lights into colorful warm orbs — food sharp, market atmosphere dreamy and vibrant',
        'street light bokeh at f/3.2 creating energetic light circles in warm and neon colors behind sharp food subject',
        'vibrant background softness — f/2.5 with colorful market lights becoming festive bokeh adding energy while food stays crisp',
      ],
      expression: [
        'golden crispy fried surface showing crackle texture and oil sheen, sauce dripping down sides in glossy streams, fresh toppings vivid against dark food',
        'street food generosity — overflowing portions showing abundance, melted cheese stretching, loaded toppings piled high with visible steam',
        'charred grill marks showing smoky flavor cues, fresh lime wedge squeezed showing juice droplets, colorful garnish and sauce drizzles',
      ],
      pose: [
        'hand-held food at slight angle showing loaded toppings and fillings — human hand providing scale and the authentic street food eating experience',
        'eye-level close-up hero shot of food held up to camera — shallow depth with food filling frame, market lights creating backdrop',
        'low angle looking up at hand-held street food against colorful market lights — dramatic hero perspective for maximum social drama',
      ],
      action: [
        'first bite being taken — cross section revealed showing layered fillings, cheese stretching, sauce squeezing from sides',
        'vendor finishing dish with dramatic sauce drizzle or topping toss — final flourish moment before serving',
        'steam explosion as food hits hot surface or container is opened — dramatic vapor cloud in warm vendor light',
      ],
      retouching: [
        'vibrant street processing — warm punchy contrast, color saturation boosted for mobile impact, warm light sources preserved, dark areas warm not black',
        'night market grade — warm exposure balance, neon colors preserved but not oversaturated, food warmth priority, energetic color grading',
        'social street food aesthetic — warm vibrant processing with lifted warm shadows, selective sharpness on food textures, background light color preserved',
      ],
      props: [
        'paper food wrapper or boat with branded or plain kraft styling',
        'wooden chopsticks or street food skewers held in hand',
        'small container of dipping sauce and napkin in casual arrangement',
      ],
    },
    {
      name: 'The Aesthetic Bowl',
      background: [
        'clean minimalist light surface — white linen or pale wood — providing bright neutral canvas for colorful bowl arrangement',
        'soft neutral terrazzo or light stone surface with subtle texture, warm toned and contemporary for lifestyle food photography',
        'muted sage green or dusty rose surface providing trendy complementary color backdrop for vibrant bowl ingredients',
      ],
      lighting: [
        'bright natural window light from 45-degree angle creating gentle dimension on bowl ingredients with warm soft quality',
        'overhead natural light with slight directional angle for gentle food modeling — bright airy exposure for social appeal',
        'soft bright key from side with reflector fill — even warm illumination showing ingredient colors at maximum vibrancy',
      ],
      shadows: [
        'soft gentle shadow on one side of bowl from directional light — warm-toned and subtle, adding dimension without heaviness',
        'minimal shadow with smooth falloff — bright open feel maintaining clean aesthetic social media look',
        'light warm shadow beside bowl providing grounding without competing with the colorful ingredient arrangement',
      ],
      colors: [
        'rainbow bowl palette — vivid arranged ingredients creating color wheel effect: purple acai, green avocado, red berry, yellow mango, white coconut',
        'intentional color blocking with warm and cool food colors arranged for maximum visual impact — each ingredient a distinct color zone',
        'superfood vibrancy — deep berry purples, tropical yellows, bright greens, warm granola golds, and white coconut creating high-contrast arrangement',
      ],
      bokeh: [
        'no bokeh — f/7.1 keeping entire bowl surface sharp from near edge to far rim, all toppings in equal focus',
        'full sharpness — f/8 rendering every ingredient detail from smoothie base texture to individual granola clusters and seed placement',
        'zero depth blur — f/9 overhead capturing bowl contents with complete clarity on every element',
      ],
      expression: [
        'precision ingredient arrangement showing geometric color blocking patterns — each topping section vivid, distinct, and perfectly placed',
        'smoothie base showing velvety texture with precise swirl pattern, toppings showing individual character — crunchy granola, glossy fruit, fluffy coconut',
        'superfood freshness — chia seeds showing gel hydration, berries showing surface texture and frost, banana slices showing fresh-cut pale yellow',
      ],
      pose: [
        'strict overhead 90-degree flat-lay centered on bowl — symmetrical presentation showing full ingredient mandala arrangement',
        'slight 70-degree angle showing bowl depth and ingredient layering from smoothie base through arranged toppings to garnish height',
        'overhead centered with spoon entering frame from bottom — creating leading line into bowl center and suggesting eating action',
      ],
      action: [
        'spoon scooping through smoothie bowl surface — revealing layered colors beneath as spoon creates path through toppings',
        'final topping being placed — hand dropping last berries or drizzling nut butter in thin stream across arranged surface',
        'honey or agave drizzle from above creating golden thread pattern across colorful bowl surface — sweetness in motion',
      ],
      retouching: [
        'vibrant clean processing — selective saturation boost on each ingredient color zone, bright white background, micro-sharpness on textures',
        'social bowl aesthetic — punchy vibrance without oversaturation, individual color enhancement per ingredient, bright clean overall tone',
        'wellness aesthetic grade — bright warm base, natural food color enhancement, texture detail on toppings, clean bright bowl rim',
      ],
      props: [
        'wooden or coconut shell spoon and small scattered toppings on surface',
        'fresh tropical leaf or small flower as styling accent beside bowl',
        'clean white or ceramic bowl with organic irregular rim shape',
      ],
    },
    {
      name: 'The Dessert Close-Up',
      background: [
        'simple clean surface in complementary color to dessert — dark for light desserts, light for dark chocolate — minimal distraction',
        'soft neutral bakery counter surface with subtle flour dusting, warm-toned and simple to let dessert be absolute star',
        'pastel-toned surface matching dessert palette — soft pink for strawberry, warm cream for caramel, muted green for matcha',
      ],
      lighting: [
        'bright soft side light from window creating gentle highlight on dessert surface gloss, even warm fill maintaining detail in all areas',
        'soft overhead ring with slight side direction — bright even illumination showing dessert colors accurately with gentle dimension',
        'natural bright light with warm reflector fill — showing frosting texture, glaze sheen, and decoration detail with maximum clarity',
      ],
      shadows: [
        'soft contact shadow beneath dessert only — minimal shadow allowing the dessert form and color to command all attention',
        'gentle warm shadow on one side adding dimension to rounded dessert forms without heavy contrast on delicate surfaces',
        'light diffused shadow with warm edge — grounding dessert on surface while maintaining bright airy dessert photography feel',
      ],
      colors: [
        'dessert-specific palette — rich chocolate brown, pastel buttercream, vivid berry, warm caramel gold, vanilla cream, pistachio green',
        'sweet warm palette with pastry browns, cream whites, soft pinks, rich chocolate, and vivid fruit tones — all warm-shifted',
        'indulgent color range from deep dark chocolate through caramel amber to bright fruit glazes and delicate pastel frostings',
      ],
      bokeh: [
        'no bokeh — f/7.1 close-up keeping entire dessert surface sharp from near frosting detail to back edge decoration',
        'sharp throughout dessert — f/8 in close-up rendering every sprinkle, texture, and glaze detail with precision',
        'minimal background softness only — f/5.6 keeping dessert in complete focus while simple background gently falls away',
      ],
      expression: [
        'mirror-glaze showing perfect reflection and color gradient, sprinkles showing individual detail and shadow, frosting showing butter-cream swirl texture',
        'chocolate ganache showing glossy liquid-mirror surface, caramel drip showing viscous golden flow pattern, fruit glaze showing jewel translucency',
        'meringue showing crisp peaked surface with gentle browning, pastry layers showing flaky lamination, powdered sugar showing delicate dusting',
      ],
      pose: [
        'tight close-up at 30 degrees filling frame with dessert detail — texture and decoration commanding entire composition at macro distance',
        'eye-level close-up showing dessert profile — layer structure visible, decoration height emphasized, background clean and simple',
        'slight overhead at 60 degrees for round or flat desserts showing top decoration pattern and surface artistry',
      ],
      action: [
        'knife cutting through layered dessert revealing interior structure — cross-section showing mousse layers, cake crumb, and filling colors',
        'caramel or chocolate sauce being drizzled over dessert surface — thick glossy stream creating decorative pattern on top',
        'fork pulling away first bite revealing gooey interior — molten chocolate, cream filling, or fruit center exposed',
      ],
      retouching: [
        'sweet dessert processing — warm highlights, selective gloss enhancement on glazes, texture pop on crumbs and frosting peaks, no cool shadows',
        'bright dessert grade — exposure pushed bright for airy feel, color accuracy on pastel frostings, detail sharpening on decoration elements',
        'social dessert aesthetic — punchy warm tones, glaze reflection preserved bright, background cleaned minimal, selective saturation on fruit and frosting colors',
      ],
      props: [
        'small dessert fork and scattered crumbs suggesting first taste taken',
        'piping bag or pastry tool visible at frame edge for bakery context',
        'small fresh berries or mint leaf as garnish accent beside main dessert',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // MENU — professional menu/catalog photography, clean and appetizing
  // ═══════════════════════════════════════════════════════════════════════
  MENU: [
    {
      name: 'The Hero Plate',
      background: [
        'clean neutral matte surface — warm gray or soft taupe — providing undistracting professional base for menu hero photography',
        'simple white ceramic or stone surface with minimal texture creating clean consistent base across menu photo series',
        'restaurant-branded tablecloth or solid neutral surface matching establishment color scheme for cohesive menu identity',
      ],
      lighting: [
        'controlled studio softbox at 45 degrees camera-right creating consistent repeatable lighting setup for uniform menu series',
        'large overhead diffused panel creating even bright illumination across plate with gentle side fill for dimension',
        'standardized dual-light setup — key at 50 degrees with reflector fill — ensuring consistent exposure across all menu items',
      ],
      shadows: [
        'consistent controlled shadow at 5 o-clock position across all menu images — medium density, warm tone, uniform for series cohesion',
        'standardized shadow direction and intensity for entire menu set — soft warm shadow providing depth without inconsistency between dishes',
        'clean repeatable shadow setup with warm-toned fill at fixed ratio — professional consistency for printed and digital menu',
      ],
      colors: [
        'accurate appetizing food colors with neutral warm background — no creative color grading, true-to-life rendering for menu honesty',
        'calibrated warm color balance ensuring food looks exactly as served — warm whites, accurate sauce colors, true vegetable greens',
        'faithful color reproduction with subtle warm bias — food colors true to life with slight appetizing warmth shift on background',
      ],
      bokeh: [
        'no bokeh — f/8 rendering entire plate surface sharp for menu accuracy, background clean and simple by design',
        'full plate sharpness at f/9 — every component visible and identifiable for menu-browsing customer reference',
        'complete depth of field — f/11 ensuring garnish and plate edge equally sharp for printed menu reproduction',
      ],
      expression: [
        'peak serving temperature appearance — steam from hot items, condensation on cold items, sauce at perfect glossy consistency',
        'menu-accurate food appearance — portions matching actual serving size, garnish as actually plated, colors true to kitchen output',
        'appetizing but honest presentation — food styled to look its best while accurately representing what customer will receive',
      ],
      pose: [
        'classic menu hero angle at 45 degrees — showing plate composition clearly while providing dimensional depth for appetizing appeal',
        'standardized 40-degree angle across all menu items — consistent perspective creating professional cohesive menu photography series',
        'overhead for flat dishes and 45-degree for dimensional dishes — angle chosen per dish to show food most accurately',
      ],
      action: [
        'static hero presentation — food at rest in peak serving condition, no motion, no hands, pure menu catalog presentation',
        'subtle steam rising from hot dish surface — only motion element, indicating freshness and serving temperature for appetite appeal',
        'minimal — light gloss catch shifting on sauce surface showing freshness, otherwise completely still professional menu presentation',
      ],
      retouching: [
        'clean professional menu grade — neutral warm balance, food colors calibrated accurate, plate rim spotless, background uniform and clean',
        'consistent series processing — identical white balance, exposure, and contrast across all menu images for professional cohesion',
        'menu-standard retouching — sauce drips cleaned, plate rim wiped, background evened, food colors verified accurate, warm tone maintained',
      ],
      props: [
        'restaurant-specific plate or bowl matching establishment service ware',
        'minimal garnish matching actual dish presentation as served',
        'no props or single branded element for menu brand consistency',
      ],
    },
    {
      name: 'The Category Spread',
      background: [
        'warm neutral surface accommodating multiple dishes — light oak table, neutral linen, or stone surface with enough space for category grouping',
        'simple large neutral surface for 3-5 dishes arranged as menu section — clean background unifying the category presentation',
        'restaurant table surface matching dining experience — showing multiple items from same menu section in editorial grouping',
      ],
      lighting: [
        'broad even overhead lighting covering full multi-dish spread with consistent illumination across every plate in the arrangement',
        'large window-style softbox creating even bright coverage for multiple dishes — no hot spots or dark zones across full spread area',
        'controlled uniform lighting with gentle side dimension — ensuring every dish in the category grouping receives equal appetizing illumination',
      ],
      shadows: [
        'consistent even shadows across all dishes in spread — identical shadow angle and density maintaining professional series quality',
        'light uniform shadows from controlled overhead source — each dish casting matching shadow for cohesive category presentation',
        'standardized soft shadows across grouping — no individual dish getting more dramatic shadow than others in the category spread',
      ],
      colors: [
        'warm accurate color across entire spread — consistent white balance on all dishes ensuring category grouping looks cohesive',
        'uniform appetizing warmth across spread with each dish showing true colors — no individual color shifts between dishes',
        'category-cohesive palette with warm neutral base and accurate food colors creating unified appetizing menu section image',
      ],
      bokeh: [
        'no bokeh — f/11 from overhead keeping every dish in the category spread equally sharp and detailed for menu selection',
        'full sharpness across all dishes — f/9 ensuring customer can identify every component of every dish in the category',
        'complete depth of field — every plate from nearest to farthest equally in focus for fair menu comparison',
      ],
      expression: [
        'each dish showing peak freshness simultaneously — coordinated food preparation timing so all items in spread look equally appetizing',
        'variety showcase — each dish displaying distinct textures, colors, and preparations demonstrating menu category range and appeal',
        'consistent appetizing quality across all dishes — no single dish outshining others, balanced appeal for fair menu category representation',
      ],
      pose: [
        'overhead flat-lay of category grouping — dishes arranged in balanced grid or organic cluster showing full menu section at once',
        'slight overhead at 60 degrees showing category spread with depth — nearest dish slightly larger, creating editorial menu layout',
        'editorial arrangement with dishes at varied sizes and positions — creating visual hierarchy while maintaining equal dish importance',
      ],
      action: [
        'completely static — all dishes at rest in perfect serving condition for clean menu section photography',
        'subtle steam from one or two hot items only — indicating freshness without creating visual inconsistency across spread',
        'no action — pure catalog presentation of menu category with every dish in pristine untouched condition',
      ],
      retouching: [
        'batch-consistent processing — identical color balance, exposure, and contrast on every dish in spread, warm neutral background evened',
        'uniform retouching across category — all plate rims equally clean, all sauce surfaces equally glossy, all garnish equally fresh',
        'series-standard processing with warm base, accurate food colors, uniform background tone, and consistent sharpening across all dishes',
      ],
      props: [
        'matching restaurant service ware across all dishes for brand consistency',
        'minimal shared props — breadbasket or condiment adding category context',
        'numbered table tent or menu section label for organizational reference',
      ],
    },
    {
      name: 'The Combo Deal',
      background: [
        'clean bright surface showing full meal combination — main, side, and drink arranged as value-proposition composition',
        'neutral warm surface accommodating full combo layout — enough space to show each component clearly with breathing room',
        'branded surface or tray showing complete meal package — restaurant-specific presentation for combo menu photography',
      ],
      lighting: [
        'bright even illumination across full combo spread — every component from main dish to drink equally well-lit and appetizing',
        'standardized bright overhead with fill ensuring every element of the combo receives equal light for fair value presentation',
        'consistent bright warm lighting — no shadows causing any combo element to look less appetizing than others',
      ],
      shadows: [
        'minimal uniform shadows across combo layout — each item showing identical shadow character for balanced professional appearance',
        'light controlled shadows maintaining product definition without heavy contrast — each combo element equally grounded on surface',
        'consistent soft shadows at uniform angle — professional combo photography ensuring equal visual treatment for all meal elements',
      ],
      colors: [
        'bright accurate food colors with warm base — each combo element showing true-to-life appetizing color for honest menu representation',
        'uniform warm color balance across combo — drink, main, and sides all under identical color temperature for series consistency',
        'appetizing warm accuracy — no creative grading, foods rendered true to kitchen output with subtle warm bias for appetite appeal',
      ],
      bokeh: [
        'no bokeh — f/9 keeping entire combo arrangement sharp so customer can evaluate every component of the meal deal',
        'full sharpness across combo — f/8 rendering main dish texture, side dish detail, and drink condensation equally crisp',
        'complete depth of field — every element from front drink to back side dish in sharp focus for fair meal assessment',
      ],
      expression: [
        'each combo element at peak presentation — fries crisp and golden, burger assembled perfectly, drink showing fresh condensation droplets',
        'value-showcase freshness — every combo component looking abundant, fresh, and appetizing to communicate meal deal value proposition',
        'coordinated freshness across combo — steam on hot items, chill condensation on cold items, everything at ideal serving temperature appearance',
      ],
      pose: [
        'editorial combo layout at 45 degrees — main dish hero center, side at 2 o-clock, drink at 10 o-clock, creating balanced triangular composition',
        'slight overhead at 50 degrees showing full combo on tray or surface — clear component separation with visual hierarchy on main item',
        'overhead flat-lay of complete combo — organized layout showing every element with clear identification for menu card or app display',
      ],
      action: [
        'static combo presentation — all elements at pristine serving condition for clean menu photography',
        'subtle condensation drip on cold drink surface — only dynamic element indicating freshness in otherwise still combo shot',
        'steam from main hot item creating appetizing warmth signal while side and drink remain crisp and still',
      ],
      retouching: [
        'bright clean combo processing — uniform exposure across all elements, food colors accurate, backgrounds clean, every component equally enhanced',
        'menu-standard combo grade — balanced brightness, warm appetizing tone, each element individually optimized while maintaining series consistency',
        'professional combo retouching — condensation enhanced on drink, sauce gloss maintained on main, fry crispness sharpened, background flattened clean',
      ],
      props: [
        'restaurant-branded tray or placemat unifying combo elements',
        'branded cup or drink container with recognizable restaurant identity',
        'portion-accurate serving containers matching actual combo delivery',
      ],
    },
    {
      name: 'The Special Board',
      background: [
        'rustic dark wood serving board against neutral warm surface — board becomes the staging platform for daily special presentation',
        'slate or stone serving board on restaurant table — dark surface framing and elevating the special dish presentation',
        'warm-toned cutting board or serving plank against clean restaurant surface — elevated presentation for premium special items',
      ],
      lighting: [
        'warm overhead spot creating focused illumination on board and special dish — slightly more dramatic than standard menu lighting for premium feel',
        'directed warm key light from above-right with gentle fill — elevated lighting treatment distinguishing special from regular menu items',
        'focused warm light pool on board with gentle ambient fall-off — theatrical enough to signal special status while maintaining menu consistency',
      ],
      shadows: [
        'defined warm shadow from board edge anchoring special presentation on table — more dimensional than standard menu lighting for premium emphasis',
        'medium directional shadow adding drama and elevation to special item — warm-toned shadow creating depth around board edges',
        'controlled shadow under and around board creating pedestal effect — warm shadow tones maintaining appetizing atmosphere',
      ],
      colors: [
        'warm rich palette reflecting premium special status — deeper warmer tones than standard menu items, food colors rich and saturated',
        'elevated warm color treatment — amber-shifted warmth signaling premium quality, food colors at maximum appetizing saturation',
        'rustic warm spectrum from dark board through rich food colors to warm highlight peaks — premium appetizing color story',
      ],
      bokeh: [
        'no bokeh — f/7.1 keeping board, food, and garnish elements all sharp for complete special dish appreciation',
        'sharp throughout special presentation — f/8 rendering board texture, food detail, and garnish equally crisp',
        'full sharpness on board and food — f/6.3 with only distant background naturally softening for subject emphasis',
      ],
      expression: [
        'premium ingredient quality visible — marbling on steak, freshness of seafood, exotic ingredient colors vivid, finishing salt crystals catching light',
        'special-worthy presentation cues — larger portions, premium ingredients visible, elevated garnish complexity, artisanal finishing details',
        'daily special freshness — market-fresh ingredients showing peak quality, seasonal color vibrancy, premium texture details visible',
      ],
      pose: [
        'board angled at 35 degrees filling frame — food arranged on board following natural board shape, garnish at board corners for framing',
        'slight overhead at 50 degrees capturing full board layout and food arrangement — rustic board edges visible as natural frame',
        '45-degree hero angle with board running diagonally through frame — dynamic composition elevating special dish beyond standard menu shots',
      ],
      action: [
        'finishing drizzle of premium oil or sauce over completed special — elevated preparation moment signaling freshness and craft',
        'fresh herb or seasoning being scattered over plated special — final touch of premium finishing visible in freeze frame',
        'board being placed down as if just delivered — slight motion blur on hands, sharp focus on food, suggesting just-prepared immediacy',
      ],
      retouching: [
        'elevated warm grade for special status — slightly richer contrast than standard menu items, food texture enhancement, board grain detail preserved',
        'premium processing — warm tone strengthened, micro-contrast on premium ingredient textures, board surface texture sharpened, background simplified',
        'special-worthy retouching — selective sharpness on hero ingredients, warm color enhancement, board cleaned of excess, sauce gloss optimized',
      ],
      props: [
        'small ramekin of premium condiment or flavored butter on board',
        'fresh herb sprig and coarse finishing salt in pinch bowl beside board',
        'rustic steak knife or specialized serving utensil on board edge',
      ],
    },
    {
      name: 'The Beverage Lineup',
      background: [
        'clean bar counter or neutral surface showing drink lineup — warm-toned background appropriate for restaurant beverage menu section',
        'polished dark wood bar surface with warm backbar lighting for cocktail and wine lineup photography',
        'bright clean counter for non-alcoholic and daytime beverage lineup — fresh and inviting for juice, coffee, and tea menu section',
      ],
      lighting: [
        'backlight through translucent beverages creating jewel-like glow in glasses, warm frontal fill maintaining label and surface detail',
        'side-back light at 135 degrees camera-right making liquid glow from within, warm fill card from front preserving glass detail and preventing silhouette',
        'overhead warm key with strategic backlight accent — illuminating liquid color and ice clarity while maintaining glass and garnish visibility',
      ],
      shadows: [
        'glass base shadows with caustic light patterns on surface from beverage refraction — warm-toned and visually interesting',
        'clean glass shadows showing beverage color projected onto surface — warm amber, ruby, or golden shadow colors from liquid',
        'minimal shadow on glasses with warm surface reflection showing beverage color — shadow as color feature not dark void',
      ],
      colors: [
        'jewel-tone beverage palette — ruby wine, amber whiskey, emerald cocktail, golden beer, warm ice-tea — liquids as color heroes',
        'rich warm liquid spectrum with glass clarity — each beverage showing true color character from backlight illumination',
        'accurate beverage colors with warm ambient — coffee browns, juice oranges, cocktail colors vivid and true for menu representation',
      ],
      bokeh: [
        'no bokeh — f/8 keeping entire beverage lineup sharp from front glass to back glass for complete menu comparison',
        'sharp throughout lineup — f/7.1 rendering every glass, garnish, and liquid detail equally for fair beverage menu presentation',
        'full sharpness — f/9 on lineup ensuring ice detail, garnish freshness, and glass condensation visible on every beverage',
      ],
      expression: [
        'condensation droplets on cold glass surfaces showing chill freshness, ice cubes clear and geometric, liquid color rich and transparent from backlight',
        'coffee crema showing rich caramel swirl pattern, cocktail showing layered color density, fresh juice showing vibrant opacity with pulp texture',
        'beverage at peak service — optimal head on beer, perfect crema on espresso, crystal ice in cocktails, fresh garnish on every glass',
      ],
      pose: [
        'lineup from left to right with graduated height variation — tallest glass at golden ratio point, creating rhythmic beverage portfolio composition',
        'three-quarter angle across lineup showing glass depth and liquid levels — perspective creating depth while maintaining identification of each beverage',
        'slight overhead at 30 degrees showing glass rims, garnish placement, and liquid surface color — informative angle for beverage menu',
      ],
      action: [
        'static beverage lineup — all glasses at rest in pristine service condition for clean menu catalog photography',
        'fresh garnish being placed on final glass in lineup — completing the last drink in the menu section arrangement',
        'subtle bubbles rising in sparkling beverages — champagne, soda, or sparkling water showing effervescence as only motion element',
      ],
      retouching: [
        'beverage-specific processing — glass clarity enhanced, liquid color accuracy verified, condensation droplets sharpened, background evened for series consistency',
        'lineup consistency processing — identical white balance across all glasses, even exposure, beverage colors calibrated accurate, glass highlights clean',
        'clean beverage menu grade — warm base tone, glass cleaned of fingerprints, ice clarity optimized, liquid transparency or opacity accurately rendered',
      ],
      props: [
        'cocktail garnishes — citrus wheels, herb sprigs, and cocktail picks as appropriate per beverage',
        'bar mat or branded coasters under each glass for restaurant identity',
        'small garnish prep elements — citrus zest curl or fresh herb bunch at frame edge',
      ],
    },
    {
      name: 'The Dessert Card',
      background: [
        'elegant neutral surface appropriate for dessert menu photography — warm cream, soft blush, or pale marble providing sweet context',
        'clean white plate on neutral warm surface — classic dessert menu presentation with focus entirely on sweet creation',
        'soft warm-toned surface matching pastry department aesthetic — subtle warmth creating inviting dessert menu card feel',
      ],
      lighting: [
        'soft bright overhead with gentle side fill — sweet bright lighting for dessert menu appeal without harsh shadows on delicate forms',
        'bright window-style key from 45 degrees with white fill — showing frosting textures, glaze details, and chocolate finishes clearly',
        'even warm bright illumination — standardized for dessert menu consistency across cakes, pastries, ice cream, and plated desserts',
      ],
      shadows: [
        'soft gentle shadows maintaining bright dessert aesthetic — warm toned, light density, supporting sweet and inviting menu presentation',
        'minimal warm shadow for dessert photography — no heavy shadows that darken or cool the sweet warm dessert atmosphere',
        'light consistent shadow across dessert menu series — each dessert getting identical gentle shadow treatment for professional cohesion',
      ],
      colors: [
        'sweet warm palette — pastry gold, chocolate brown, berry jewel tones, cream white, and caramel amber with warm overall bias',
        'dessert-accurate warm colors — chocolate showing true dark richness, fruit showing vivid natural color, cream showing warm ivory',
        'bright sweet spectrum with accurate rendering — no cool shift on white frosting, warm rendering of all sugar and cream elements',
      ],
      bokeh: [
        'no bokeh — f/8 keeping entire dessert surface and decoration sharp for menu detail appreciation',
        'full dessert sharpness — f/7.1 rendering every frosting detail, chocolate shard, and fruit garnish with clarity',
        'sharp throughout — f/9 ensuring decoration detail, texture, and plating elements all in focus for menu evaluation',
      ],
      expression: [
        'dessert showing peak visual perfection — glaze at mirror finish, frosting peaks crisp, fruit garnish at peak ripeness, chocolate showing temper sheen',
        'textural showcase — contrasting smooth and crunchy, glossy and matte, soft and crisp elements all visible and appetizing',
        'sweet indulgence cues — visible richness in chocolate, cream abundance, fruit freshness, caramel flow, and overall premium dessert quality',
      ],
      pose: [
        'consistent menu angle at 35 degrees for tall desserts showing profile and 60 degrees for flat desserts showing surface — per dessert optimization',
        'standardized 40-degree hero angle across dessert menu — consistent perspective for professional dessert card series',
        'eye-level for dramatic layered cakes showing height, overhead for tarts and flat desserts showing surface artistry — adaptive per dessert form',
      ],
      action: [
        'static perfect dessert presentation — pristine untouched condition for clean menu card photography',
        'subtle sauce pool spreading beside plated dessert — minimal motion indicating fresh plating moment',
        'single scoop of ice cream showing just-scooped fresh form with no melt — frozen perfection for menu representation',
      ],
      retouching: [
        'sweet bright processing — warm highlight preservation, chocolate richness deepened, fruit colors enhanced, white elements kept warm not cool',
        'dessert menu consistency — identical processing across all dessert items, warm base, accurate sweet colors, uniform plate and background treatment',
        'professional dessert retouching — glaze reflections optimized, frosting texture enhanced, plate rim spotless, background clean and warm',
      ],
      props: [
        'dessert-specific plate or serving vessel matching restaurant pastry presentation',
        'small dessert fork and minimal garnish matching actual service presentation',
        'sauce quenelle or coulis art matching actual pastry chef plating style',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // DATING — attractive date-night food photography, warm and romantic
  // ═══════════════════════════════════════════════════════════════════════
  DATING: [
    {
      name: 'The Candlelit Dinner',
      background: [
        'intimate restaurant table with soft candlelight, dark romantic interior with warm scattered light points creating cozy atmosphere',
        'private dining alcove with deep warm colors, candlelit table against velvet drape or dark textured wall',
        'rooftop restaurant table at twilight with warm string lights and city skyline glow as romantic distant backdrop',
      ],
      lighting: [
        'warm candlelight as primary illumination at 2400K creating golden glow on food, supplemented by distant warm ambient restaurant lighting',
        'intimate low-key warm lighting — candle and small table lamp creating golden pool of light, surrounding darkness adding romantic mood',
        'twilight mixed lighting — warm candle on table with blue-hour sky glow through window creating romantic warm-cool contrast on scene',
      ],
      shadows: [
        'deep romantic shadows with warm fill — candlelit atmosphere with food emerging from intimate darkness, shadows rich in amber-brown',
        'dramatic warm shadow contrast creating intimate atmosphere — food glowing in warm light pool, surrounding booth in romantic darkness',
        'soft warm shadow wrapping around food from candlelight — gentle flickering quality suggested by warm soft shadow edges',
      ],
      colors: [
        'romantic warm palette — deep burgundy, candlelight gold, warm rose, dark chocolate, amber wine, with food colors enriched by warm light',
        'intimate golden spectrum — everything bathed in warm candlelight color cast creating cohesive romantic warmth across entire scene',
        'date-night luxury tones — deep red wine color, warm bread gold, candlelit cream, dark atmospheric background, rich dessert tones',
      ],
      bokeh: [
        'romantic background bokeh at f/2.4 — candle flames and distant lights creating soft warm orbs while food stays sharp and inviting',
        'intimate bokeh from candlelight and restaurant lights — warm golden circles in background at f/2.8, food critically sharp',
        'dreamy warm bokeh at f/3.2 on background light points creating romantic atmosphere while entire plate remains in focus',
      ],
      expression: [
        'romantic food presentation — sharing-sized portions suggesting intimacy, rich sauces glistening in candlelight, warm comfort food appeal',
        'date-worthy indulgence — chocolate dessert showing rich molten quality, wine-paired dish showing sauce gloss in warm light, shareable presentation',
        'intimate comfort — risotto showing creamy texture in warm light, pasta displaying silk-gloss from butter and wine, bread showing golden warmth',
      ],
      pose: [
        'low intimate angle from across the table — diner perspective showing food as date companion would see it, warm atmosphere surrounding',
        '30-degree angle from diner position showing plate with second place setting blurred beyond — for-two composition suggesting romantic context',
        'slightly above at 35 degrees capturing food with candlelight source visible at frame edge — establishing romantic table setting context',
      ],
      action: [
        'wine being poured into glass beside food — deep red stream catching candlelight, suggesting romance and the evening unfolding',
        'dessert spoon breaking into chocolate fondant — molten center flowing in warm candlelight, the shared dessert moment',
        'hand reaching across table toward shared appetizer — suggesting connection and intimacy over food without showing faces',
      ],
      retouching: [
        'warm romantic grade — deep crushed blacks lifted to amber, golden candlelight tone throughout, selective food warmth, intimate atmosphere preserved',
        'date-night processing — rich warm tone with amber shadow fill, candle glow enhanced naturally, food textures warm and inviting, zero cool tones',
        'intimate cinematic warmth — golden color grade, soft highlight roll-off, warm shadow detail, food gloss enhanced in warm spectrum',
      ],
      props: [
        'pair of wine glasses with deep red wine catching candlelight',
        'small flickering candle in elegant holder as warm light source',
        'folded linen napkin and romantic table flower at frame edge',
      ],
    },
    {
      name: 'The Cocktail Hour',
      background: [
        'stylish cocktail bar interior with warm amber backlighting, polished dark wood and brass fixtures creating sophisticated date backdrop',
        'rooftop bar lounge at golden hour with warm city sunset glow, contemporary furniture and atmospheric warm lighting',
        'intimate speakeasy-style bar with exposed brick, warm Edison bulbs, and dark luxurious atmosphere for date-night drinks',
      ],
      lighting: [
        'warm bar lighting from below through bottles and from above through pendant fixtures — mixed warm sources creating sophisticated glow',
        'golden hour backlight through bar windows combined with warm interior accent lights — romantic mixed-source illumination',
        'warm Edison bulb overhead with bar backlight creating dual warm rim and key on cocktail and food pairing',
      ],
      shadows: [
        'sophisticated shadow play from multiple warm bar light sources — interesting but not harsh, adding depth and bar atmosphere',
        'warm shadow contrast with amber-toned fill from bar backlight — cocktail glass shadows showing colored light refraction patterns',
        'medium warm shadows creating bar atmosphere — enough contrast for mood without losing detail on food and drink surfaces',
      ],
      colors: [
        'cocktail bar palette — amber whiskey, jewel-tone cocktails, warm brass, dark wood, with food colors enriched by warm bar lighting',
        'sophisticated warm spectrum — copper, amber, deep green, wine red, golden light, with cocktail colors as vibrant focal points',
        'date-night bar warmth — burnished gold, cocktail jewel tones, warm wood, deep leather, rich warm food tones',
      ],
      bokeh: [
        'bar atmosphere bokeh at f/2.8 — warm bottle lights and bar fixtures creating golden orbs behind sharp food and cocktail pairing',
        'moderate romantic bokeh at f/3.2 turning bar lights into warm soft circles while food and drink remain sharp',
        'gentle background softness at f/3.5 — bar interior recognizable but softened to frame sharp food and cocktail subjects',
      ],
      expression: [
        'cocktail showing jewel clarity with perfectly clear ice, garnish fresh and vibrant, paired snack showing artisanal quality and bar-food sophistication',
        'drink condensation catching warm bar light with beaded droplets, bar snack showing crispy golden texture, shared plate suggesting companionship',
        'cocktail color vivid from bar backlight, ice showing crystal clarity, paired food showing complementary flavor-pairing visual cues',
      ],
      pose: [
        'eye-level bar perspective showing cocktail and food pairing side by side — intimate close distance, bar atmosphere as warm backdrop',
        'slight low angle at bar counter height emphasizing drink height and food presentation — sophistication through upward gaze',
        'three-quarter view at 25 degrees showing both drink and food with bar backdrop — capturing the complete cocktail hour tableau',
      ],
      action: [
        'bartender finishing cocktail with garnish placement — craft cocktail completion moment beside food pairing',
        'cocktail being stirred with bar spoon — ice movement creating swirl in liquid catching warm bar light',
        'hand lifting cocktail glass toward camera — cheers gesture suggesting celebration and date-night toast',
      ],
      retouching: [
        'sophisticated bar grade — warm amber tone, cocktail color enhanced through glass, food warmth preserved, bar atmosphere maintained in background',
        'date-night bar processing — warm crushed shadows, golden highlight treatment, selective glass clarity enhancement, food texture pop',
        'cocktail-hour aesthetic — warm but sophisticated color grade, liquid transparency optimized, ice clarity enhanced, warm background preserved',
      ],
      props: [
        'craft cocktail in appropriate glassware with artisanal garnish',
        'small bar snack plate with premium nibbles complementing drink',
        'cocktail napkin and bar spoon or pick for styling detail',
      ],
    },
    {
      name: 'The Shared Plate',
      background: [
        'warm intimate restaurant table with soft ambient lighting, second place setting blurred in background suggesting companion across table',
        'cozy date-night restaurant booth with warm tones, table set for two with romantic intimate atmosphere',
        'stylish casual restaurant table with warm pendant light above, two-person setup creating intimate sharing context',
      ],
      lighting: [
        'warm overhead pendant creating intimate pool of light on shared plate between two place settings, ambient restaurant glow as fill',
        'soft warm restaurant lighting from above and side creating inviting illumination on food designed for sharing and connection',
        'intimate warm key light with gentle fill — bright enough to show food detail, warm enough to maintain romantic atmosphere',
      ],
      shadows: [
        'warm medium shadows from overhead pendant — food well-lit in center pool, edges of frame falling into warm intimate shadow',
        'gentle warm shadow providing depth without heaviness — romantic but not dramatic, inviting shared-meal atmosphere',
        'soft warm shadows with gradual fall-off from center light pool — creating natural intimate focus on shared food',
      ],
      colors: [
        'warm sharing palette — comfort food tones of golden bread, rich sauce, warm cheese, fresh herbs, inviting warm atmosphere overall',
        'intimate warm spectrum — food colors appetizing and warm, tablecloth or surface neutral-warm, ambient light golden and inviting',
        'date-night sharing warmth — comfortable warm neutrals with food providing colorful appetizing focal point between two settings',
      ],
      bokeh: [
        'no heavy bokeh — f/5.6 keeping shared plate sharp with second place setting gently softened to suggest companion presence',
        'subtle companion-side softness at f/4.5 — food sharp, opposite setting just soft enough to suggest without distract',
        'minimal background blur — f/6.3 with restaurant background slightly soft, food and immediate table setting sharp for sharing context',
      ],
      expression: [
        'shareable food abundance — generous portions, multiple elements to pick from, warm comfort textures inviting both diners to reach in',
        'social eating cues — torn bread, scattered tapas, cheese board variety, or family-style platter showing food as connection medium',
        'intimate sharing textures — melted cheese stretching between portions, warm dips with bread marks, shared dessert showing two spoon marks',
      ],
      pose: [
        'overhead showing shared plate centered between two place settings — both settings partially visible framing the food as bridge between diners',
        '40-degree angle from one diner position showing plate with opposite place setting in soft background — personal perspective on shared experience',
        'wide 45-degree showing full two-person table context — shared food center, wine glasses flanking, intimate dinner-for-two tableau',
      ],
      action: [
        'two hands reaching toward shared plate simultaneously — the together moment of selecting from shared food without showing faces',
        'bread being torn in half to share — generous portion being divided in warm light, suggesting care and connection',
        'serving spoon transferring portion from shared plate to companion plate — act of service and sharing as love language',
      ],
      retouching: [
        'warm intimate processing — golden-shifted warmth throughout, food texture enhanced, warm shadow fill, sharing atmosphere preserved and enhanced',
        'date-night sharing grade — warm highlight glow, gentle contrast, food appetizing and inviting, soft warm vignette focusing on central plate',
        'romantic sharing aesthetic — warm color grade, food saturation natural but warm, atmosphere preserved, zero cool tones anywhere in scene',
      ],
      props: [
        'two wine glasses suggesting couple dining and complementing food pairing',
        'shared serving utensils and small individual plates for portioning',
        'breadbasket and olive oil between settings for casual intimacy',
      ],
    },
    {
      name: 'The Surprise Dessert',
      background: [
        'elegant dessert restaurant table with warm romantic lighting, post-dinner atmosphere with candle burning low and intimate mood',
        'upscale restaurant booth after dinner — cleared main plates, romantic candlelight, luxurious dessert arriving as sweet surprise',
        'intimate cafe corner with warm ambient light, small table creating close romantic proximity for the special dessert moment',
      ],
      lighting: [
        'warm intimate candlelight with subtle overhead accent — dramatic enough for special dessert moment, warm enough for romance',
        'golden warm key from candle level with gentle ambient fill — dessert glowing in intimate warm light like a gift',
        'soft warm spotlight on dessert from overhead with candlelight rim — theatrical presentation enhancing the surprise and delight moment',
      ],
      shadows: [
        'romantic shadow depth with warm amber fill — dessert presented as glowing warm focal point against intimate darker surround',
        'dramatic candlelit shadows creating anticipation — warm dark atmosphere with dessert brilliantly lit as the star revelation',
        'intimate shadow wrapping with warm fill maintaining dessert detail — neither too dark nor too bright, perfectly romantic',
      ],
      colors: [
        'indulgent romantic palette — dark chocolate, warm caramel gold, berry jewel, cream white, candlelight amber, and dessert-wine rose',
        'sweet romantic spectrum — rich dark dessert tones against warm golden ambient, fruit colors vivid and jewel-like in warm light',
        'luxurious sweet warmth — deep chocolate, golden caramel, warm vanilla, rose petal pink, all enriched by intimate warm lighting',
      ],
      bokeh: [
        'romantic candle bokeh at f/2.8 — warm golden light circles in background while dessert and immediate table sharp and detailed',
        'intimate bokeh at f/3.2 softening background into romantic warm blur — dessert sharp and beautifully detailed as focal hero',
        'gentle warm bokeh from candles and distant lights — f/3.5 creating dreamy romantic frame around sharp dessert subject',
      ],
      expression: [
        'dessert showing peak indulgence — molten chocolate flow, gold leaf catching candlelight, fresh berry showing dew-like moisture, caramel showing amber translucency',
        'special occasion dessert quality — elaborate garnish, multiple textures, premium ingredients visible, presentation suggesting celebration and romance',
        'sweet surprise appeal — dessert looking extraordinary and special, perhaps with sparkler just extinguished or edible flower as romantic touch',
      ],
      pose: [
        'eye-level intimate angle showing dessert as just-arrived — slight motion context suggesting waiter just placed it, anticipation before first bite',
        'low 20-degree angle from diner perspective looking at special dessert — emphasizing drama and making dessert look impressively grand',
        'three-quarter overhead at 40 degrees capturing dessert composition with candle and wine glass creating romantic frame at edges',
      ],
      action: [
        'sparkler or candle on dessert just lit — warm sparkle light illuminating both dessert and romantic atmosphere in special moment',
        'spoon poised above dessert surface about to break through — anticipation moment before first shared bite of surprise course',
        'warm sauce being poured tableside over dessert — theatrical restaurant service moment adding to romance and indulgence',
      ],
      retouching: [
        'romantic indulgence grade — warm golden shadows, rich dessert color depth, sparkle and gloss enhanced, intimate atmosphere deepened',
        'sweet romance processing — amber-warm overall tone, chocolate richness enhanced, caramel glow amplified, candlelight reflections preserved on dessert surface',
        'special moment processing — warm cinematic grade, dessert detail sharpened selectively, atmospheric warmth enhanced, zero cool tones anywhere',
      ],
      props: [
        'two dessert spoons suggesting shared sweet finale',
        'dessert wine or champagne flute with golden bubbles catching candlelight',
        'small romantic flower or rose petal on table beside dessert',
      ],
    },
    {
      name: 'The Brunch Date',
      background: [
        'bright sunny cafe table by large window with warm morning light streaming in, white and wood contemporary brunch spot interior',
        'charming outdoor cafe terrace on sunny morning with green plants and warm stone, perfect casual date brunch setting',
        'light-filled modern brunch restaurant with warm wood accents, large windows showing pleasant morning atmosphere beyond',
      ],
      lighting: [
        'bright warm morning window light flooding table creating golden highlights and warm soft shadows — fresh optimistic date-morning feel',
        'natural golden morning sunlight from side creating warm dimensional illumination — bright and positive first-date brunch energy',
        'soft bright daylight with warm morning quality — high-key exposure creating bright fresh inviting brunch date atmosphere',
      ],
      shadows: [
        'light warm morning shadows — optimistic and fresh feeling, not heavy or dramatic, supporting bright brunch date atmosphere',
        'gentle golden shadows from morning sun adding light dimension to food without heavy contrast — airy and inviting',
        'minimal warm shadows maintaining bright cheerful atmosphere — casual date brunch energy requires lightness not drama',
      ],
      colors: [
        'bright brunch date palette — golden pastry, sunny egg yolk, fresh berry vivid, avocado green, warm coffee brown, fresh juice orange',
        'cheerful morning warmth — bright vivid food colors in warm morning light, clean whites, natural wood warmth, fresh green plant accents',
        'sunny optimistic spectrum — warm golds, fresh greens, bright fruits, creamy whites, and rich coffee darkness providing anchoring contrast',
      ],
      bokeh: [
        'no heavy bokeh — f/5.6 keeping food sharp with cafe background slightly soft, maintaining location context for the date story',
        'minimal softness at f/6.3 — brunch food and table setting sharp, window and cafe interior gently softened for subject focus',
        'sharp food and table — f/7.1 with background naturally falling away, maintaining bright airy brunch atmosphere in focus decisions',
      ],
      expression: [
        'perfect brunch freshness — eggs showing ideal doneness with golden yolk, toast golden and crisp, fresh fruit at peak color, coffee with fresh crema',
        'date-worthy brunch beauty — acai bowl vivid and arranged, avocado toast artfully composed, pastry showing golden flaky perfection',
        'morning freshness signals — dewy berries, just-squeezed juice pulp visible, steam from fresh coffee, butter just starting to melt on warm toast',
      ],
      pose: [
        'across-table brunch perspective — food in foreground with second coffee cup and plate edge visible beyond, suggesting companion presence',
        'bright overhead showing two-person brunch table — both plates visible with shared items center, creating together-for-brunch narrative',
        '40-degree angle showing food hero with cafe window light visible — establishing bright optimistic date-morning context',
      ],
      action: [
        'latte art being poured into cup — barista rosetta pattern forming in warm crema, adding craft and care to brunch moment',
        'fork cutting into egg on toast — golden yolk about to break and flow, the satisfying brunch moment shared together',
        'hand squeezing fresh lemon or adding honey to tea — casual morning action suggesting comfortable date companionship',
      ],
      retouching: [
        'bright cheerful brunch grade — warm lifted shadows, vivid but natural food colors, bright clean whites, golden morning warmth enhanced',
        'date-morning processing — light and airy, warm bright base, food colors fresh and vivid, casual optimistic color grading',
        'sunny brunch aesthetic — warm exposure boost, selective pop on egg yolks and fresh fruit, bright atmosphere maintained, zero heavy shadows',
      ],
      props: [
        'two coffee cups with latte art and small fresh juice glasses',
        'cafe menu or newspaper folded on table adding casual date context',
        'small vase with single fresh flower adding simple romantic touch',
      ],
    },
    {
      name: 'The Cooking Together',
      background: [
        'warm residential kitchen with natural light — home cooking setting with granite or butcher block counter, open shelves with warm styling',
        'bright modern kitchen island with warm pendant lights above, cooking ingredients spread across counter in organized casual arrangement',
        'cozy kitchen with warm wood and stone, natural afternoon light through window, domestic warmth suggesting intimate at-home date night',
      ],
      lighting: [
        'warm natural kitchen window light combined with warm overhead pendant — bright enough for food detail, warm enough for intimate home atmosphere',
        'afternoon daylight through kitchen window as key with warm under-cabinet or pendant fill — domestic cooking warmth',
        'mixed warm kitchen sources — window light plus warm spots creating bright inviting cooking-together atmosphere with gentle shadows',
      ],
      shadows: [
        'natural warm kitchen shadows from window and overhead combination — domestic and inviting, not studio-dramatic',
        'gentle warm shadows on counter workspace — enough depth for dimension, warm enough for intimate home-cooking atmosphere',
        'casual kitchen shadows from mixed warm sources — natural and authentic to home-cooking light, warm-toned throughout',
      ],
      colors: [
        'home kitchen warmth — raw ingredient colors vivid and fresh, warm wood and stone surfaces, copper or warm metal accents, inviting domestic palette',
        'cooking-together palette — fresh vegetable greens, herb vibrancy, warm spice oranges, flour-white, olive oil gold, and kitchen surface warmth',
        'intimate home-cooking spectrum — raw ingredient freshness against warm kitchen surfaces with warm light enriching everything',
      ],
      bokeh: [
        'no bokeh — f/6.3 keeping ingredients, cutting board, and kitchen context all sharp for cooking-together story',
        'minimal softness — f/5.6 with sharp food and workspace, only distant kitchen elements gently softened',
        'full scene sharpness — f/7.1 rendering fresh ingredients, hands at work, and kitchen atmosphere equally detailed',
      ],
      expression: [
        'fresh raw ingredient beauty — just-washed vegetables showing water droplets, herbs showing vivid aromatic freshness, pasta dough showing smooth handworked texture',
        'mid-preparation appeal — partially assembled dish showing colorful layering, fresh ingredients at various stages of prep showing cooking process',
        'cooking craft visible — precise knife cuts on vegetables, hand-shaped pasta showing flour dusting, seasoned protein showing prepared readiness',
      ],
      pose: [
        'eye-level counter view showing food preparation in progress — ingredients spread across workspace with hero item at center showing cooking moment',
        'slight overhead at 45 degrees capturing counter workspace and cooking action — domestic overhead showing the together-cooking layout',
        'wide counter view showing full cooking-together scene — his and her workspace areas, shared ingredients center, collaborative cooking narrative',
      ],
      action: [
        'two pairs of hands working together on food preparation — one chopping, one stirring, collaborative cooking moment without showing faces',
        'pasta being hand-rolled or dough being kneaded together — intimate tactile cooking moment suggesting connection through food',
        'finishing dish together — one hand holding plate while other garnishes or sauces, teamwork plating moment',
      ],
      retouching: [
        'warm domestic processing — natural kitchen warmth enhanced, ingredient colors vivid and fresh, warm window light preserved, authentic home atmosphere',
        'home-cooking aesthetic — warm soft processing, ingredient freshness emphasized, kitchen surfaces warm-toned, casual domestic warmth not studio perfection',
        'intimate cooking-together grade — warm overall tone, selective freshness on raw ingredients, warm kitchen atmosphere, zero cool clinical processing',
      ],
      props: [
        'quality kitchen knife and wooden cutting board with fresh ingredients',
        'olive oil bottle and salt cellar as cooking essentials in frame',
        'two wine glasses on counter suggesting date night cooking atmosphere',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // DELIVERY — food delivery app photography, thumbnail-optimized, bright & clear
  // ═══════════════════════════════════════════════════════════════════════
  DELIVERY: [
    {
      name: 'The Thumbnail Hero',
      background: [
        'clean white surface with zero distractions providing maximum food-to-background contrast for delivery app thumbnail clarity at 80x80px',
        'bright light gray matte surface with subtle warm tone ensuring food pops on small screens without background competing for attention',
        'pure white seamless backdrop with gentle warm shadow beneath container creating clinical clarity optimized for scrollable feed recognition',
      ],
      lighting: [
        'soft diffused daylight from camera-left at 5500K strictly — large softbox providing even illumination with no dark pools that become black holes on phone thumbnails',
        'broad flat lighting from overhead-left softbox with white reflector at 80% fill ratio from right, ensuring every ingredient is legible at small screen sizes',
        'even studio daylight simulation at 5500K with wraparound fill from white bounce cards — zero harsh specular that burns out on mobile displays',
      ],
      shadows: [
        'minimal gentle shadow falling behind dish toward back of frame — under-plate shadow provides grounding without darkness on food surface',
        'soft diffused shadow at 6 o-clock position with very low density, fill reflector keeping shadow side of food fully open and detail-visible',
        'near-flat illumination with only subtle contact shadow beneath plate for grounding — no shadow falls ON the food at any angle',
      ],
      colors: [
        'warm bias at +5R +3G -2B from neutral — food warm and appetizing without orange cast, white plate remaining true white via gray card calibration',
        'food saturation boosted +15-20% selectively on reds greens and browns while background stays strictly neutral — delivery accuracy over artistic style',
        'vivid appetite-appeal palette with warm food tones pushed for small-screen impact, plate white preserved, zero cool or blue cast anywhere in frame',
      ],
      bokeh: [
        'zero bokeh — f/11 with complete sharpness from corner to corner, every topping and ingredient identifiable at thumbnail scale',
        'no depth blur — f/8 rendering every element of the dish in perfect focus for delivery app compliance, customer sees every ingredient',
        'absolute sharpness throughout — f/10 ensuring complete clarity on all food elements for small-screen browsing where blur reads as out-of-focus error',
      ],
      expression: [
        'maximum texture contrast — crispy golden-brown exterior visible, sauce with mirror gloss reflection, steam wisps indicating hot-and-fresh delivery promise',
        'generous portioning visible — food fills the frame with toppings overflowing slightly, melted cheese stretch visible, every bite accounted for conveying value',
        'freshness signals at maximum — visible condensation on cold drink, lettuce showing just-picked green crunch, tomato slices wet and glistening with freshness',
      ],
      pose: [
        'strict 90-degree overhead for flat/plated dishes — Uber Eats standard angle showing entire dish contents with food filling 70-80% of frame, clean plate rim visible',
        '45-degree angle for items with HEIGHT — burgers, sandwiches, stacked bowls showing layers and fillings clearly, centered composition with minimal negative space',
        'eye-level at 0 degrees for tall drinks and parfaits — showing full height, toppings, and layering with clean centered framing for app grid display',
      ],
      action: [
        'cheese pull stretch on pizza or burger — frozen mid-pull showing melted stringy texture that signals hot fresh delivery in thumbnail scroll',
        'sauce pour mid-stream from small vessel showing viscosity and rich color — appetizing motion cue that works even at 80x80 pixel thumbnail size',
        'chopsticks lifting noodles above bowl in clean arc — steam rising from broth below, showing ingredients and heat simultaneously in single frame',
      ],
      retouching: [
        'delivery-accurate processing — food saturation enhanced on cooked meat to appetizing reddish-brown, greens brightened, sauce gloss enhanced with specular dodge on highlights',
        'thumbnail-optimized grade with high clarity for small-screen legibility, warm color balance, container edges cleaned of smudges and fingerprints, zero artistic filters',
        'color-accurate retouching reflecting actual delivered product — warm bias, ingredient colors vivid but honest, background pure white, no stylistic grading that misrepresents',
      ],
      props: [
        'clean delivery container or white plate only — no fine dining accessories that contradict delivery context',
        'branded paper bag edge visible at frame corner providing delivery context without competing with food hero',
        'single disposable chopstick pair or wrapped cutlery set suggesting ready-to-eat delivery moment',
      ],
    },
    {
      name: 'The Bowl Builder',
      background: [
        'bright white surface providing clean neutral base for colorful bowl contents to pop on delivery app listings and menu screens',
        'light warm gray countertop with minimal texture creating professional delivery photography base without distraction from bowl ingredients',
        'clean off-white matte surface ensuring maximum color contrast between vibrant bowl contents and background for small-screen clarity',
      ],
      lighting: [
        'even diffused overhead softbox at 5500K with strong side fill from camera-right — illuminating bowl interior so every ingredient layer is visible from above',
        'flat bright studio daylight with wraparound bounce fill eliminating all dark pockets inside bowl where ingredients could become invisible at thumbnail size',
        'soft even illumination from large overhead panel with white card fill from all sides at 1.5:1 ratio — bowl interior fully lit with no shadow holes',
      ],
      shadows: [
        'minimal circular shadow beneath bowl for grounding — shadow falls outward from bowl base, zero shadow inside bowl obscuring ingredients',
        'gentle soft shadow behind bowl falling away from camera — fill cards prevent any shadow from entering the bowl interior',
        'near-shadowless setup with gentle contact shadow only — bowl contents fully illuminated for complete ingredient visibility',
      ],
      colors: [
        'vibrant ingredient-driven palette — each topping maintaining distinct color identity (avocado green, salmon coral, edamame bright green, pickled ginger pink) against neutral base',
        'high-saturation food colors at +20% on ingredient hues with bowl/background remaining neutral — small screen demands vivid color differentiation between toppings',
        'rainbow-bowl energy with each ingredient zone displaying maximum color vibrancy — warm rice base, cool greens, vivid protein, accent garnish all distinct and appetizing',
      ],
      bokeh: [
        'zero bokeh — f/9 overhead keeping every grain of rice, every seed, every slice of topping in perfect focus for ingredient identification',
        'absolute sharpness at f/11 — delivery bowl photo requires complete clarity on every component so customer knows exactly what they are ordering',
        'no depth blur at any point — f/8 rendering bowl contents, rim, and immediate surface all equally sharp for app compliance',
      ],
      expression: [
        'topping freshness at peak — avocado showing creamy interior without browning, fish showing glossy translucent freshness, edamame bright and firm, sesame seeds visible individually',
        'sauce drizzle showing perfect viscosity and gloss — sriracha mayo in zigzag pattern catching light, soy reduction with mirror sheen, everything glistening with freshness',
        'textural variety on display — crispy tempura bits showing golden crunch, soft rice showing individual grains, pickled elements showing wet glossy sheen, nori showing crisp edge',
      ],
      pose: [
        'strict 90-degree overhead centered — bowl filling 75% of frame with all ingredient sections visible in their arranged zones, clean rim visible all around',
        'slight 80-degree near-overhead showing bowl contents with minimal depth perspective — ingredients still fully visible while adding subtle dimensionality',
        'overhead with bowl at center and single side element (chopsticks or sauce cup) at frame edge providing scale and context without competing',
      ],
      action: [
        'sauce being drizzled in precise zigzag pattern across bowl surface from squeeze bottle — frozen mid-drizzle showing the finishing touch moment',
        'sesame seeds or furikake being sprinkled from height — frozen mid-scatter above bowl contents catching overhead light as they fall',
        'chopsticks lifting a bundle of ingredients from bowl — noodles, protein, and greens in one bite showing composition and freshness together',
      ],
      retouching: [
        'ingredient-accurate processing with selective saturation per food zone — protein warmth enhanced, greens brightened to fresh, sauce gloss punched, rice neutral-warm and distinct',
        'delivery-accurate retouching with color calibration per ingredient — no blue cast on rice, no gray on fish, avocado green preserved true, bowl edge cleaned crisp',
        'thumbnail-optimized bowl grade — high micro-contrast for small-screen texture read, warm food bias, each ingredient zone color-accurate and vibrant for ordering confidence',
      ],
      props: [
        'clean chopsticks placed parallel beside bowl at frame edge for scale reference',
        'small ceramic sauce cup with dark soy or ponzu providing condiment context',
        'single folded paper napkin at corner suggesting clean ready-to-eat delivery moment',
      ],
    },
    {
      name: 'The Burger Stack',
      background: [
        'clean white or light kraft paper surface simulating delivery wrapper providing authentic takeaway context with zero visual clutter',
        'bright neutral surface with subtle warm tone ensuring burger layers pop on phone screen without background distraction',
        'light clean background with minimal texture — delivery burger photography demands all attention on the stack and fillings visible at small scale',
      ],
      lighting: [
        'soft side light from camera-left at 5500K illuminating burger layers and fillings — each layer edge-lit to show ingredients between bun halves',
        'broad even studio daylight with side accent revealing stack layers — filling shadows minimal, every ingredient between buns fully visible and identifiable',
        'flat front-left key with strong fill from right at 1.5:1 ratio — burger interior fully lit with no dark band obscuring middle ingredients',
      ],
      shadows: [
        'gentle soft shadow behind burger falling away from camera — shadow provides grounding without darkening any visible layer of the stack',
        'minimal shadow with warm fill — burger front fully illuminated showing all layers clearly, only natural base shadow on surface',
        'controlled shadow at 5 o-clock position with low density — no shadow reaches burger face, all fillings and toppings remain brightly lit',
      ],
      colors: [
        'burger spectrum at full appetite appeal — golden toasted bun, reddish-brown grilled patty, vivid green lettuce, bright red tomato, warm melted cheese amber',
        'warm delivery palette with each ingredient layer holding distinct color for stack readability — no color blending or muddy tones between layers',
        'high-saturation layered warmth — bun golden-warm, protein rich brown, condiments vivid (ketchup red, mustard yellow), fresh elements bright green and red',
      ],
      bokeh: [
        'no bokeh — f/8 keeping entire burger stack sharp from top bun through every filling layer to bottom bun at 45-degree angle',
        'zero depth blur — f/9 at 45-degree shooting angle maintaining complete sharpness across all burger layers for ingredient clarity',
        'full sharpness throughout — f/7.1 ensuring bun, patty, cheese, lettuce, tomato, and all fillings equally sharp for delivery app display',
      ],
      expression: [
        'melted cheese showing ooze and stretch over patty edge catching light, bun showing fresh golden toast, lettuce displaying crisp ruffled edge texture with water-fresh snap',
        'juicy patty showing grilled sear marks and slight juice gleam on surface, condiment sauce showing glossy spread between layers, pickles showing crunch-crisp translucency',
        'toasted sesame bun showing individual seeds and golden color gradient, stacked fillings showing generous portioning — each layer visible and abundant',
      ],
      pose: [
        '45-degree angle as default for stacked burger — showing all layers and fillings from bun-top through patty to bun-bottom, centered in frame filling 75% of space',
        'straight-on eye-level showing burger cross-section and full stack height — layers clearly delineated for customer to identify every ingredient in the build',
        'slight 30-degree angle emphasizing burger height and generosity — top bun, fillings, and base visible in one appetizing view for thumbnail scroll',
      ],
      action: [
        'cheese pull moment — burger cut in half with melted cheese stretching between halves showing gooey interior in frozen mid-pull appetizing drama',
        'knife cutting through center revealing perfect cross-section — all layers exposed showing patty doneness, cheese melt, and filling arrangement',
        'sauce dripping down burger side in controlled appetizing drip — showing juiciness and flavor abundance without looking messy',
      ],
      retouching: [
        'delivery-accurate stack enhancement — bun warmth boosted, patty sear marks enhanced with selective contrast, cheese melt glow added, fresh elements brightened to vivid',
        'layer-by-layer color accuracy — warm patty brown, true cheese amber, vivid lettuce green, accurate tomato red, bun golden without orange cast, zero blue anywhere',
        'thumbnail-optimized burger grade — high clarity on layer edges for small-screen readability, overall warm bias, filling colors punched for appetite appeal on scroll',
      ],
      props: [
        'kraft paper wrapper partially unfolded beneath burger suggesting just-delivered moment',
        'single french fry container visible at frame edge for combo meal context',
        'branded delivery bag corner visible providing authentic takeaway photography context',
      ],
    },
    {
      name: 'The Pizza Overhead',
      background: [
        'clean white surface or pizza box interior providing authentic delivery context for strict overhead pizza photography at app-standard angle',
        'light neutral countertop surface simulating home delivery arrival — pizza photographed as customer would see it upon opening box',
        'bright clean surface without texture or pattern competing with pizza toppings — maximum ingredient visibility for delivery app thumbnail',
      ],
      lighting: [
        'flat even overhead light at 5500K illuminating entire pizza surface uniformly — no shadow areas obscuring any toppings or cheese coverage',
        'large softbox directly above with diffusion panel creating completely even illumination across full pizza diameter at 1.5:1 fill ratio',
        'studio daylight from above with wraparound white bounce ensuring pizza edges and center equally bright — no hotspot in center',
      ],
      shadows: [
        'near-zero shadows on pizza surface — only very subtle shadow from topping height providing minimal dimensionality without obscuring cheese or ingredients',
        'flat overhead eliminates directional shadow — only natural micro-shadows between toppings adding texture read without creating dark patches',
        'minimal shadow beneath pizza for surface grounding — pizza face completely shadow-free for maximum ingredient clarity',
      ],
      colors: [
        'pizza palette at full vibrancy — golden-brown crust, bright red sauce visible at edges, warm melted mozzarella amber, vivid green basil, rich pepperoni red-brown',
        'high-saturation overhead pizza colors — each topping maintaining distinct color identity for customer ingredient verification on delivery app listing',
        'appetizing warm pizza spectrum — crust warm golden without paleness, cheese amber-warm with browning spots, toppings vivid and fresh-looking not wilted',
      ],
      bokeh: [
        'zero bokeh — f/11 overhead keeping entire pizza surface from crust edge to crust edge in absolute focus for every topping identification',
        'no depth blur — strict f/9 overhead ensuring every olive, every pepperoni slice, every basil leaf equally sharp for delivery app standard',
        'complete sharpness at f/10 — overhead pizza demands total focus across full diameter so customer sees exactly what they will receive',
      ],
      expression: [
        'cheese showing melt coverage with golden browning spots and slight bubble texture, sauce visible between cheese gaps showing vivid red, crust edge showing golden-brown bake',
        'toppings at peak appeal — fresh basil vivid green and unwilted, pepperoni with slight curl and oil glisten, mushroom slices showing clean cut and brown sear',
        'fresh-from-oven signals — micro-steam wisps between cheese and toppings, oil glistening on surface catching overhead light, crust showing airy risen edge',
      ],
      pose: [
        'strict 90-degree overhead — full pizza filling 80% of frame, entire circumference visible, slight rotation so no topping is hidden behind another',
        'overhead with pizza cut into slices but held together — cut lines visible showing portion guidance, one slice slightly pulled showing cheese stretch',
        'full 90-degree overhead centered — complete pizza with one slice being pulled away creating triangular gap and showing the iconic cheese pull moment',
      ],
      action: [
        'single slice being lifted and pulled away — iconic cheese stretch from slice to pie, overhead angle capturing the pull from directly above',
        'pizza cutter wheel rolling through pizza creating fresh cut — frozen mid-cut showing blade contact and clean separation line',
        'fresh herbs being scattered over completed pizza from above — basil leaves frozen mid-fall across the cheese surface',
      ],
      retouching: [
        'overhead pizza optimization — cheese color warmed to appetizing amber-gold, crust edges enhanced for golden visibility, topping colors saturated individually for clarity',
        'delivery-accurate processing — pizza looks exactly as delivered with warm color boost, no added toppings or enhancement beyond actual ingredients, clean box or surface',
        'thumbnail-optimized pizza grade — high clarity across full surface, warm overall bias, each topping color zone punched for small-screen differentiation',
      ],
      props: [
        'pizza delivery box edge visible at frame corner providing authentic delivery context',
        'small red pepper flake packet and parmesan sachet beside box for takeaway authenticity',
        'pizza cutter wheel at frame edge suggesting just-cut fresh arrival',
      ],
    },
    {
      name: 'The Noodle Bowl',
      background: [
        'clean bright surface providing neutral backdrop for steaming noodle bowl — white or light warm gray ensuring broth color reads accurately on phone screens',
        'light neutral countertop simulating home delivery arrival for ramen, pho, or noodle soup — clean and uncluttered for app thumbnail clarity',
        'bright matte surface with subtle warmth ensuring noodle bowl toppings and broth maintain vivid appetizing color on small delivery app display',
      ],
      lighting: [
        'side light from camera-left at 5500K catching steam rising from broth surface — backlight component at 30% revealing broth translucency and depth',
        'soft diffused key from upper-left illuminating bowl contents while side-back accent catches steam wisps and creates specular highlights on broth surface',
        'even studio lighting with strong fill ensuring every topping in the bowl is visible through steam — ratio 1.5:1 preventing dark spots in broth-soaked areas',
      ],
      shadows: [
        'soft shadow behind bowl creating depth — steam illuminated against slightly darker background, bowl interior fully lit showing all noodles and toppings',
        'gentle shadow at bowl base for grounding with zero shadow inside bowl — fill cards ensure egg, protein, greens all visible through warm broth',
        'minimal directional shadow from side key with warm fill preventing any dark zones on or inside the bowl surface',
      ],
      colors: [
        'rich broth warmth — deep amber tonkotsu or clear golden chicken broth rendered with depth and clarity, egg yolk showing vivid orange jammy center, green onion vivid',
        'noodle bowl spectrum at full appetite appeal — broth warm gold or rich brown, noodles pale golden, protein warm brown-pink, greens vivid, chili oil red accent',
        'warm soup palette with broth as hero color — accurate broth hue (miso amber, pho clear, ramen creamy), toppings providing vivid contrasting accent colors above',
      ],
      bokeh: [
        'no bokeh — f/7.1 at 45-degree angle keeping noodles, toppings, broth surface, and bowl rim all sharp for complete ingredient visibility on delivery app',
        'zero depth blur — f/8 ensuring egg halves, nori sheets, scallion rings, and noodles all equally sharp for customer identification at thumbnail scale',
        'full sharpness through bowl depth — f/9 rendering surface toppings and submerged noodles equally crisp for complete delivery menu clarity',
      ],
      expression: [
        'visible steam rising from broth surface in soft wisps catching side light — hot and fresh delivery signal, broth surface showing oil swirls and depth',
        'soft-boiled egg showing jammy orange yolk with precise doneness gradient from white through custard to liquid center — the hero detail element in ramen and pho',
        'noodle texture showing bounce and sheen from broth — glossy surface catching light, individual strands visible, spring onion rings floating fresh and vivid green on surface',
      ],
      pose: [
        '45-degree angle showing bowl depth, noodle arrangement, and topping placement — standard noodle bowl hero angle revealing broth level and surface composition',
        'slight overhead at 60 degrees showing bowl interior layout — egg placement, protein position, noodle arrangement, and garnish scatter all visible in one frame',
        'eye-level at 10 degrees for maximum steam visibility and broth depth — noodles and toppings at eye line creating intimate bowl-in-front-of-you perspective',
      ],
      action: [
        'chopsticks lifting noodle bundle above bowl — noodles draped in arc showing length and texture, steam rising from gap, broth droplets falling back into bowl',
        'spoon lifting broth with egg half submerged — showing broth clarity and color alongside jammy egg interior in one compelling delivery detail shot',
        'chili oil being drizzled across broth surface from small spoon — red oil spreading across golden broth showing flavor layering and heat signal',
      ],
      retouching: [
        'broth-focused color accuracy — warm amber or creamy tones enhanced without overcooking to orange, egg yolk vibrancy preserved, green onion freshness brightened',
        'delivery-optimized bowl processing — steam visibility enhanced with subtle dodge, broth surface gloss boosted, topping colors individually calibrated for thumbnail appeal',
        'noodle bowl clarity grade — warm overall bias, high micro-contrast on toppings for small-screen readability, broth color true, zero blue or cool cast on any element',
      ],
      props: [
        'ceramic soup spoon resting beside bowl for ramen or pho context',
        'disposable chopsticks in paper sleeve suggesting delivery arrival moment',
        'small condiment cup of chili paste or hoisin sauce at frame edge for customization context',
      ],
    },
    {
      name: 'The Salad Box',
      background: [
        'bright clean white surface creating maximum freshness contrast with vivid salad greens and colorful toppings for healthy delivery app photography',
        'light neutral surface with subtle warm tone ensuring fresh ingredients pop against clean backdrop at delivery app thumbnail size',
        'pure bright background providing clinical clarity for healthy food delivery listing where ingredient identification drives ordering decisions',
      ],
      lighting: [
        'bright even daylight at 5500K from overhead-left with strong fill — salad ingredients require flat bright lighting to show true fresh colors without dark pockets',
        'large diffused overhead light creating even illumination across entire salad surface — every leaf, every grain, every protein piece equally well-lit for clarity',
        'studio daylight simulation with wraparound bounce fill at 1.3:1 ratio — maximum ingredient visibility with minimal shadow for clean healthy food aesthetic',
      ],
      shadows: [
        'near-shadowless bright lighting for clean healthy aesthetic — only subtle container shadow for grounding, no shadow on ingredients obscuring freshness cues',
        'very minimal shadow presence — healthy food photography trends toward bright and airy, shadow-free for maximum freshness signal on delivery apps',
        'flat bright illumination with only natural micro-shadows between stacked ingredients — every element lit for identification at thumbnail scale',
      ],
      colors: [
        'vivid fresh palette — deep kale green, bright cherry tomato red, warm quinoa brown, vivid purple cabbage, pale avocado green, bright corn yellow — each ingredient distinct',
        'rainbow freshness spectrum with maximum color separation between ingredients — healthy food sells on color variety and vibrancy signaling nutrient density',
        'high-saturation greens and accent colors against neutral base — leafy greens brightened to fresh, proteins warm-toned, dressing showing appetizing gloss',
      ],
      bokeh: [
        'zero bokeh — f/9 overhead keeping every ingredient identifiable from edge to edge for complete delivery menu transparency',
        'absolute sharpness at f/11 — overhead salad photography demands total focus on every seed, every leaf, every topping for customer confidence',
        'no depth blur — f/8 ensuring grains, greens, protein, and dressing are all equally sharp for accurate delivery expectation setting',
      ],
      expression: [
        'peak ingredient freshness — lettuce leaves crisp and vibrant with no wilt, tomatoes glossy with visible moisture, avocado showing creamy green without browning',
        'dressing gloss catching overhead light across salad surface — vinaigrette showing droplet pattern on leaves, tahini showing creamy drizzle texture, citrus showing wet gleam',
        'textural variety showcase — crunchy crouton showing golden crisp, soft cheese showing creamy crumble, seeds showing individual detail, nuts showing roasted surface',
      ],
      pose: [
        'strict 90-degree overhead showing full salad bowl or box contents — every ingredient visible in arranged zones, filling 75-80% of frame for app listing',
        'overhead with container lid partially visible at edge — delivery salad photography showing product as customer will receive it with transparent ingredient display',
        'near-overhead at 80 degrees showing salad depth and layering — greens as base, toppings arranged by color zone, dressing visible on surface',
      ],
      action: [
        'dressing being drizzled across salad surface from small container — golden or cream stream catching light as it lands on fresh greens below',
        'tongs placing final topping onto arranged salad surface — single action showing customization and fresh assembly for delivery context',
        'fork piercing through layered salad showing all ingredient layers in one vertical cross-section — greens, grains, protein, dressing all visible on tines',
      ],
      retouching: [
        'freshness-first processing — greens brightened to vivid, browning removed from cut avocado, tomato red saturated, protein warm-toned, dressing gloss enhanced',
        'delivery-accurate salad grade — colors vibrant but honest, ingredient proportions unaltered, container clean, overall bright warm processing for healthy food appeal',
        'clean healthy food processing — high clarity, bright exposure, warm bias, selective saturation per ingredient for maximum freshness signal at thumbnail size',
      ],
      props: [
        'clear delivery container showing salad contents through transparent lid at edge',
        'small sealed dressing cup beside salad providing condiment-on-the-side context',
        'recyclable kraft fork or bamboo cutlery set suggesting eco-friendly delivery brand',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // RECIPE — cooking process photography, mise en place, instructional clarity
  // ═══════════════════════════════════════════════════════════════════════
  RECIPE: [
    {
      name: 'The Mise en Place',
      background: [
        'warm natural wood cutting board on light marble countertop — clean organized workspace showing measured ingredients in small bowls ready for cooking process',
        'light butcher block surface with flour-dusted area and organized ingredient prep — warm kitchen environment visible behind suggesting home cooking context',
        'white marble counter with warm wood accents providing bright neutral workspace for overhead ingredient layout and recipe step documentation',
      ],
      lighting: [
        'consistent diffused window light from camera-left at 5200-5600K — same lighting setup maintained across all recipe steps for visual coherence in tutorial sequence',
        'large softbox from 45-degree left providing wide even illumination across full cutting board workspace with white card fill from right at 2:1 ratio',
        'broad natural daylight simulation with minimal shadow for maximum ingredient legibility — light wrapping evenly around bowls and prep vessels',
      ],
      shadows: [
        'soft shadows falling toward back of workspace from side key — revealing ingredient textures (salt crystal, herb leaf fiber, vegetable grain) without obscuring detail',
        'gentle shadow beneath prep bowls and utensils providing grounding with warm fill — workspace shadow density low enough to see cutting board grain detail',
        'natural side-lit shadow with smooth falloff — shadow under hands during process steps acceptable but workspace never obscured by dark zones',
      ],
      colors: [
        'natural accurate palette — ingredient colors rendered true for cook to judge ripeness and freshness visually, no artistic grading that shifts food hues',
        'warm bias at +3R +2G -1B — subtle standard food photography warmth without shifting ingredient colors from their natural recognizable appearance',
        'kitchen-natural spectrum — warm wood cutting board, white marble, earth-toned prep bowls, ingredients at vivid natural color for recipe accuracy',
      ],
      bokeh: [
        'sharp at f/8 overhead — all ingredients from flour to eggs to herbs in complete focus for mise en place identification and recipe comprehension',
        'full sharpness at f/7.1 — every measured ingredient, every prep bowl, every utensil equally sharp for instructional photography clarity',
        'no bokeh — f/9 ensuring complete ingredient spread is legible from center bowls to corner elements in overhead flat-lay recipe step',
      ],
      expression: [
        'raw ingredients at peak freshness — vibrant glossy red peppers, bright green herbs with crisp leaf edges, rich brown spices showing granular texture, eggs with clean smooth shells',
        'measured precision visible — flour mounded in bowl showing fine texture, butter cubed showing clean cuts, vanilla bean split showing seed interior, salt crystals individually visible',
        'ingredient identity clarity — each component in separate vessel immediately recognizable by color, texture, and form for recipe instruction purposes',
      ],
      pose: [
        'strict 90-degree overhead mise en place — all ingredients measured and arranged in small bowls, laid out in grid or clock pattern on clean workspace',
        'overhead knolling arrangement with all prep vessels aligned parallel to frame edges — geometric precision creating organized instructional layout for recipe blog or tutorial',
        'overhead with slight asymmetry — main ingredients center-left, smaller seasonings and spices top-right, empty workspace area showing where cooking will happen',
      ],
      action: [
        'hands measuring flour with scoop into mixing bowl — mid-pour showing flour stream and dusty cloud for recipe process step documentation',
        'knife mid-chop through fresh vegetable showing technique and intended ingredient size — instructional action frozen at the decisive cutting moment',
        'liquid being poured from measuring cup into mixing bowl — clear viscous stream catching light showing exact step of recipe addition',
      ],
      retouching: [
        'minimal natural processing — color accuracy paramount for recipe instruction, ingredient hues unshifted, warm kitchen ambient preserved, clarity boost on textures for legibility',
        'consistent processing across all recipe steps — same white balance, exposure, and color temperature matching for tutorial visual coherence from step one to final plate',
        'instructional-grade retouching — sharp focus on ingredient details, workspace cleaned of distracting clutter only, colors true, warm soft processing suggesting achievable home cooking',
      ],
      props: [
        'wooden measuring spoons and glass measuring cup showing recipe quantities',
        'clean kitchen towel folded beside workspace and chef knife on cutting board',
        'small glass prep bowls and ramekins containing measured ingredients in organized layout',
      ],
    },
    {
      name: 'The Process Step',
      background: [
        'active kitchen workspace with used cutting board, ingredient scraps, and open cookbook suggesting mid-recipe cooking reality and process documentation',
        'warm wood countertop with flour dusting and scattered herb stems — authentic mid-cooking workspace showing the beautiful mess of the process',
        'stainless steel and wood kitchen workspace with evidence of cooking in progress — peels, stems, used measuring tools creating authentic instructional atmosphere',
      ],
      lighting: [
        'same diffused window light as ingredient prep shots — 5200-5600K consistency maintained for visual coherence across full recipe step sequence',
        'broad side light from camera-left illuminating hands and cooking action — texture-revealing angle showing transformation of ingredients through heat and technique',
        'even studio daylight simulation matching all other recipe steps — side direction catching steam and showing texture change during cooking process',
      ],
      shadows: [
        'natural shadow from side key light — shadow under hands and utensils acceptable, workspace illuminated enough to show all cooking action clearly',
        'medium-soft shadow providing depth to process scene — spatula, hands, and bowl creating natural shadow without obscuring the cooking transformation',
        'consistent shadow direction matching all recipe step photos — warm fill preventing dark zones where cooking action detail would be lost',
      ],
      colors: [
        'transformation-accurate colors — showing onions shifting from white to golden caramel, batter changing from raw to incorporated, dough developing from shaggy to smooth',
        'process-documentary palette — warm kitchen ambient, accurate heat-transformation colors (browning, wilting, melting, emulsifying stages all rendered true)',
        'natural kitchen warmth with honest cooking colors — no enhancement that makes a step look more done or less done than reality',
      ],
      bokeh: [
        'sharp at f/5.6 with hands and immediate action in complete focus — distant background workspace slightly soft but recognizable for kitchen context',
        'process-step depth at f/6.3 — cutting board, hands, and bowl all sharp, only far background softened while remaining identifiable',
        'no heavy bokeh — f/7.1 keeping the full cooking action zone sharp for instructional clarity with only non-essential background gently soft',
      ],
      expression: [
        'visible transformation — batter texture changing from lumpy to smooth, onions visibly caramelizing with color shift from translucent to golden, dough developing elasticity and sheen',
        'cooking heat signals — butter foaming in pan, oil shimmering on surface, steam rising from liquid reaching temperature, ingredients sizzling at contact with heat',
        'technique results visible — clean julienne cuts showing uniform size, emulsion showing smooth incorporation, folded dough showing lamination layers forming',
      ],
      pose: [
        '45-degree angle showing hands working — cutting board or pan filling 60% of frame with workspace context visible behind, action at center',
        'straight-on eye-level showing pan or pot contents during cooking — revealing liquid level, color change, and steam for process documentation',
        'overhead for mixing and bowl work — showing batter texture, dough formation, or ingredient combination from above where bowl interior is fully visible',
      ],
      action: [
        'hands cracking egg into bowl — frozen mid-pour with yolk intact and white streaming, shell halves separating in instructional moment',
        'wooden spoon stirring mixture showing texture and stage of incorporation — visible swirl pattern showing cooking progress in action',
        'sprinkling salt or spice from height into active pan — seasoning particles frozen mid-fall catching side light above sizzling ingredients below',
      ],
      retouching: [
        'documentary processing — honest representation of cooking stage, warm ambient preserved, no beautification of messy process moments, clarity boost on action zone only',
        'consistent processing matching all recipe step images — same warmth, same contrast, same color rendering for tutorial visual flow from step one to completion',
        'process-faithful retouching — hands cleaned of distracting dirt only, workspace authentically mid-cooking, transformation colors accurate for educational value',
      ],
      props: [
        'open cookbook or tablet with recipe visible at workspace edge for instructional context',
        'used measuring cups and prep bowls with remnants showing cooking progression',
        'kitchen timer or kitchen scale visible suggesting precision in the cooking process',
      ],
    },
    {
      name: 'The Finished Recipe',
      background: [
        'warm kitchen counter with evidence of cooking process behind — used utensils, ingredient scraps, flour dusting creating authentic just-finished-cooking atmosphere',
        'natural wood table surface with rustic kitchen warmth — the hero dish presented in finished state with cooking evidence nearby telling the complete recipe story',
        'bright clean counter with subtle cooking process evidence at frame edges — the destination moment after all recipe steps showing accomplishment',
      ],
      lighting: [
        'same consistent lighting as all recipe steps — 5200-5600K diffused side light, maintaining visual coherence with the process documentation that preceded this hero shot',
        'broad soft side light revealing finished dish textures — same setup as prep and cooking steps but now highlighting the completed recipe result',
        'window-style key light from camera-left with gentle fill — matching all previous recipe photography for seamless tutorial-to-hero transition in blog layout',
      ],
      shadows: [
        'soft side shadow adding depth to finished plating — same shadow direction as process steps maintaining tutorial visual consistency',
        'warm gentle shadow providing dimension to the completed dish — warm fill preventing cold tones, shadow style matching all preceding recipe images',
        'consistent shadow treatment — finished dish photographed under identical light as all process steps for cohesive recipe story presentation',
      ],
      colors: [
        'warm completion palette — finished dish showing all the color transformations from raw to cooked, golden Maillard surfaces, rich reduced sauces, vivid fresh garnish accent',
        'natural warm kitchen colors with finished-dish vibrancy — caramelized surfaces warm and golden, fresh garnish providing bright green accent, sauce rich and glossy',
        'recipe-accurate final colors — dish looks exactly as a home cook would achieve following the documented steps, no professional food-styling enhancement beyond accurate representation',
      ],
      bokeh: [
        'f/5.6 standard food hero angle — finished dish sharp with used utensils and ingredient remnants in gentle soft focus behind telling the cooking story',
        'moderate depth at f/4.5 — completed dish razor-sharp with kitchen workspace and process evidence as recognizable contextual soft background',
        'sharp hero with story context — f/6.3 keeping dish and immediate garnish sharp while cooking evidence behind gently softened but visible',
      ],
      expression: [
        'just-finished perfection — steam rising from hot surface, sauce at peak gloss from fresh plating, garnish crisp and just-placed, crust showing golden freshly-cooked color',
        'home-cooking beauty — not restaurant perfection but achievable deliciousness, generous portioning, natural garnish placement, steam and warmth signals saying ready to eat now',
        'recipe-success visual — golden brown crust where expected, sauce consistency showing proper reduction, ingredient integration showing flavors have melded, fresh herb garnish brightening',
      ],
      pose: [
        'standard 45-degree food hero angle with completed dish center-right — used utensils and cooking evidence visible at left frame edge for recipe story context',
        '35-degree approach showing dish depth and height — serving utensil resting nearby, ingredients remnants in background creating the just-cooked narrative',
        'slightly overhead at 50 degrees showing finished dish composition — plate centered with recipe context scattered authentically around frame edges',
      ],
      action: [
        'fresh garnish being placed on completed dish — final touch moment connecting the recipe process to its finished presentation with tweezers or fingers',
        'steam rising from just-plated finished recipe — the natural signal that cooking is complete and the dish is ready to serve and eat',
        'serving spoon or ladle portioning the completed dish onto plate — the final recipe step of serving and presenting the finished result',
      ],
      retouching: [
        'consistent processing matching all recipe steps — same warm color grade, same clarity, finished dish not over-processed beyond what a home cook would achieve',
        'achievable-beauty processing — warm kitchen ambient, dish looking delicious but realistic, no professional food-styling tricks that would disappoint a home cook following the recipe',
        'recipe-conclusion retouching — warm, honest, appetizing finish, used workspace cleaned only of truly distracting elements, cooking story evidence preserved',
      ],
      props: [
        'used wooden spoon and kitchen towel nearby showing cooking just finished',
        'open cookbook or recipe card at frame edge connecting finished dish to the instructions followed',
        'scattered fresh herb sprigs and lemon wedges as available garnish accompaniments beside finished plate',
      ],
    },
    {
      name: 'The Ingredient Close-Up',
      background: [
        'dark slate or black stone surface providing dramatic contrast for individual ingredient hero photography — rustic-professional backdrop for texture close-ups',
        'warm aged wood surface with visible grain showing rustic kitchen context for individual raw ingredient beauty shots and texture documentation',
        'neutral linen or cotton fabric providing soft textured backdrop for ingredient isolation shots in recipe photography storytelling',
      ],
      lighting: [
        'side raking light from camera-left at 45-degree angle and slightly low to reveal maximum surface texture — grain of bread, crystal of salt, fiber of vegetable all emphasized',
        'directional side light with minimal fill creating texture-revealing illumination — each ingredient surface ridge, groove, and pattern dramatically visible',
        'window light from low angle raking across ingredient surface at 5200K — light skims across texture catching every detail while warm fill prevents black shadows',
      ],
      shadows: [
        'dramatic but warm texture shadows — side raking light creates long micro-shadows across ingredient surface revealing crystal structure, grain pattern, and surface quality',
        'medium-density side shadow emphasizing three-dimensionality of individual ingredient — warm shadow tones, sharp detail in both lit and shadow sides',
        'texture-revealing shadow from low-angle side light — spice grains, herb leaf veins, and salt crystals all casting tiny dramatic shadows that tell texture story',
      ],
      colors: [
        'ingredient-specific accurate color — saffron threads showing deep red-orange, vanilla bean showing dark chocolate-brown with interior seeds, peppercorn showing complex surface color',
        'natural ingredient palette against neutral backdrop — each raw component showing its true color range from skin to interior, no grading shift from natural hue',
        'single-ingredient color focus — background neutral, all visual attention on the ingredient unique color signature and how it changes from exterior to cut interior',
      ],
      bokeh: [
        'macro depth at f/4-5.6 for close-up — ingredient surface sharp at focus plane with natural falloff creating selective attention on key texture detail',
        'controlled depth at f/5.6 — enough sharpness to show ingredient form while drawing eye to peak-texture zone on surface for educational close-up',
        'sharp at f/8 for full-ingredient documentation — showing complete form, color, and texture of raw ingredient from edge to edge for recipe reference',
      ],
      expression: [
        'raw ingredient beauty at microscale — visible crystal structure on sea salt, individual saffron stigma threads, vanilla seed cavity revealing thousands of tiny seeds, herb oil glands on leaf surface',
        'freshness at close range — water droplets on just-washed herb, dewdrop on berry surface, crisp snap-fresh vegetable showing turgid cell structure, citrus peel showing oil pores',
        'ingredient quality signals — marbling in protein showing fat distribution, spice showing complex color and texture, flour showing fine milling quality, chocolate showing temper sheen and snap edge',
      ],
      pose: [
        'macro close-up at 1:2 to 1:1 magnification — single ingredient filling 80% of frame, surface texture as the hero composition element',
        'cluster arrangement of same ingredient — multiple pieces showing natural variation in size, color, and form, arranged organically on surface',
        '45-degree angle showing both top surface and side profile of ingredient — revealing three-dimensional form and interior if cut open',
      ],
      action: [
        'knife slicing through ingredient revealing interior — cross-section showing seed pattern, color gradient, and internal structure for recipe education',
        'mortar and pestle crushing spice — frozen mid-grind showing partially broken spice releasing color and suggesting aroma release moment',
        'hand zesting citrus with microplane — fine zest curls catching side light above ingredient surface showing aromatic oil release',
      ],
      retouching: [
        'texture-emphasis processing — micro-contrast boosted on ingredient surface details, color accurate, warm ambient preserved, background cleaned to smooth neutral',
        'ingredient-hero retouching — selective sharpening on texture zone, color true to raw ingredient natural appearance, warm side-light quality preserved in processing',
        'educational close-up grade — maximum detail visibility, accurate color rendering, warm processing without shifting ingredient hue, background subtle and non-competing',
      ],
      props: [
        'small ceramic pinch bowl or measuring spoon for scale reference beside ingredient',
        'rustic knife blade edge visible at frame corner suggesting preparation about to begin',
        'scattered same-ingredient pieces around hero element creating natural abundance context',
      ],
    },
    {
      name: 'The Hands at Work',
      background: [
        'flour-dusted kitchen workspace with visible work surface — rolling pin, bowl, and ingredients creating authentic active-cooking environment for recipe process documentation',
        'warm wood countertop with cooking evidence — spills, herb scraps, used tools creating honest workspace atmosphere that says real cooking happens here',
        'kitchen counter with natural daylight illuminating active workspace — utensils, ingredients, and evidence of cooking in progress providing instructional context',
      ],
      lighting: [
        'side window light from camera-left illuminating hands and workspace — 5200K matching all recipe steps, texture-revealing angle showing dough, batter, or ingredient handling',
        'soft directional key from 45-degree left with fill from right at 2:1 ratio — hands well-lit showing technique while workspace receives enough fill for context',
        'natural daylight simulation with consistent color temperature matching recipe sequence — hands and immediate work area bright, background at natural ambient',
      ],
      shadows: [
        'natural shadow from hands and tools falling on workspace — acceptable and authentic, shadow direction consistent with all recipe photography, warm shadow fill',
        'side-lit shadow adding depth to hand gestures and cooking technique — shadow shows finger positioning and tool angle for instructional value',
        'medium-soft shadows from side key — hands and workspace showing natural dimensional lighting consistent with home kitchen window-light reality',
      ],
      colors: [
        'hands-and-food natural warmth — skin tones warm and natural, flour white against warm wood, dough or batter showing accurate color stage, herb greens vivid in hand',
        'kitchen-authentic palette — hands show real cooking evidence (flour on fingers, herb stain, oil sheen), warm wood workspace, ingredients at natural color',
        'warm instructional palette — natural skin tone, food at accurate cooking stage color, workspace warm with kitchen ambient, zero cool clinical processing',
      ],
      bokeh: [
        'f/5.6 with hands and immediate action sharp — workspace beyond in gentle soft focus but recognizable for kitchen context and recipe atmosphere',
        'moderate depth at f/4.5 — fingers, technique, and ingredient sharp while background workspace provides soft instructional context',
        'sharp technique zone at f/6.3 — hands, knife, and cutting surface all in focus for educational technique documentation',
      ],
      expression: [
        'dough showing hand-worked texture quality — smooth and elastic from kneading, or shaggy and rough at early stage, flour dusting showing handprint patterns',
        'technique precision visible — even knife cuts, clean pasta sheet from rolling, uniform dumplings shaped by hand, proving the recipe instructions work',
        'ingredient handling showing care and skill — gentle herb tear releasing aroma, precise egg separation, careful batter folding preserving air, mindful seasoning pinch',
      ],
      pose: [
        '45-degree angle focused on hands and workspace — showing technique and finger positioning with enough context to understand the cooking step being documented',
        'overhead looking down at hands working on cutting board or counter — showing the workspace layout and hand technique from the cook own perspective',
        'close-up at hand level — eye-level view of hands performing technique against workspace backdrop, intimate instructional perspective',
      ],
      action: [
        'hands kneading dough on floured surface — fingers pressing into elastic dough showing technique, flour cloud suggesting active vigorous motion',
        'hands rolling pasta sheet through machine or with rolling pin — dough extending and thinning showing transformation from ball to sheet',
        'hands assembling or shaping — forming dumplings, wrapping spring rolls, braiding bread, or shaping cookies with visible finger technique and precision',
      ],
      retouching: [
        'hands-authentic processing — hands showing real cooking evidence (flour, moisture, slight redness from heat), no skin smoothing, warm kitchen ambient preserved',
        'instructional-grade retouching — sharp focus on technique and finger positioning, workspace cleaned of only truly distracting clutter, process authenticity preserved',
        'recipe-faithful hand processing — warm natural skin tones, food at accurate stage color, workspace honest and lived-in, consistent with all recipe step photography',
      ],
      props: [
        'rolling pin and bench scraper on floured workspace beside hands',
        'kitchen towel draped over shoulder or workspace edge showing active cooking context',
        'measuring tools and ingredient bowls within reaching distance of working hands',
      ],
    },
    {
      name: 'The Recipe Grid',
      background: [
        'consistent neutral surface maintained across all grid cells — same warm-toned countertop or cutting board providing visual unity for multi-step recipe layout',
        'uniform white or light marble surface serving as consistent base for each recipe step thumbnail in grid or carousel format',
        'same warm wood workspace appearing in every grid cell — visual consistency making the recipe tutorial feel cohesive and professional',
      ],
      lighting: [
        'identical lighting setup across all grid frames — same 5200K diffused side light, same fill ratio, same direction for professional recipe tutorial cohesion',
        'consistent studio daylight matching every cell in the recipe grid — viewer subconsciously reads visual consistency as professional authority and trust',
        'same window-style key light maintained for each step — color temperature, direction, and intensity locked for the entire recipe grid sequence',
      ],
      shadows: [
        'identical shadow character in every grid cell — same direction, density, and warmth creating visual rhythm and professional consistency across the tutorial',
        'consistent soft shadow falling at same angle in every step frame — visual unity across grid making recipe flow easy to follow',
        'shadow pattern locked across sequence — viewer reads the recipe steps as one continuous story rather than disjointed frames',
      ],
      colors: [
        'color-consistent processing across all grid cells — same white balance, same warm bias, same saturation level making the recipe grid feel unified and professional',
        'uniform warm kitchen palette in every step — ingredients shift color through cooking but environment processing stays absolutely consistent',
        'locked color grade across recipe grid — warm neutral base identical in every cell, only food color changes naturally through cooking process',
      ],
      bokeh: [
        'consistent f/7.1 across all grid cells — same depth of field in every recipe step for visual rhythm and professional tutorial appearance',
        'locked aperture at f/8 for complete grid — every step equally sharp maintaining instructional clarity and visual consistency',
        'uniform sharpness across recipe grid at f/6.3 — same focus depth in every cell from ingredient prep through cooking to final plate',
      ],
      expression: [
        'transformation arc visible across grid — raw ingredients in cell one progressing through stages to golden finished dish in final cell, each showing its cooking stage appeal',
        'progressive cooking signals — from fresh raw colors through heating transformation to final Maillard browning and steam, each grid cell showing its unique stage beauty',
        'step-specific appeal in each cell — ingredient freshness, process action energy, heat transformation, and final completion each carrying their own visual interest',
      ],
      pose: [
        'consistent 45-degree angle across all grid cells — same camera height and distance in every step creating smooth visual flow through recipe sequence',
        'overhead maintained across grid for workspace recipes — same 90-degree angle in every cell showing the progression from workspace perspective',
        'alternating angles with purpose — overhead for prep steps, 45-degree for cooking, hero angle for final, but within each type the angle is locked consistently',
      ],
      action: [
        'step-specific action in each grid cell — measuring in cell one, mixing in cell two, cooking in cell three, plating in cell four, serving in cell five or six',
        'progressive complexity of action across grid — simple prep actions early, more dynamic cooking actions in middle, composed plating actions at end',
        'each grid cell capturing its step decisive moment — the precise instant that best documents that recipe stage for instructional value',
      ],
      retouching: [
        'locked processing across entire grid — same clarity, same warmth, same contrast in every cell creating professional tutorial-grade visual consistency',
        'batch-processed retouching for grid cohesion — all cells run through identical processing pipeline with only food-specific adjustments per step',
        'grid-optimized consistency grade — every cell visually compatible at thumbnail size, processing absolutely uniform, only food changes while environment stays identical',
      ],
      props: [
        'consistent prop set across all grid cells — same cutting board, same bowls, same utensils appearing throughout recipe for visual continuity',
        'step-appropriate tool visible in each cell — knife for prep, whisk for mixing, tongs for cooking, serving spoon for plating',
        'numbered step cards or small labels visible at cell corners for recipe grid navigation and step identification',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // BAKERY — artisan bread and pastry craft photography, crust and crumb hero
  // ═══════════════════════════════════════════════════════════════════════
  BAKERY: [
    {
      name: 'The Artisan Loaf',
      background: [
        'dark walnut wood surface with rich grain providing warm-dark contrast for golden bread crust — artisan bakery display aesthetic with warm ambient',
        'black slate board on dark linen creating dramatic contrast for golden-brown bread hero — dark backgrounds make baked goods glow with warmth',
        'aged dark oak table surface with visible patina and flour trace — authentic bakehouse workspace atmosphere for artisan bread photography',
      ],
      lighting: [
        'low-angle side light from camera-left at 30 degrees from table level raking across crust surface — THE bakery photography secret revealing every crack, bubble, and flour pattern',
        'directional side key at low angle with 3:1 key-to-fill ratio for maximum texture emphasis — crust dimensionality enhanced by raking light showing Maillard reaction detail',
        'side-back light at 45 degrees with low elevation catching flour dust on crust surface — creates golden rim light on bread edge with strong texture shadow detail',
      ],
      shadows: [
        'long dramatic side shadows from low-angle key raking across crust — every crack, score mark, and bubble casting its own shadow revealing bread surface topology',
        'medium-sharp shadow from side key with warm brown-black tonality — shadow edges showing crust depth and three-dimensionality against dark surface',
        'shadow behind loaf on dark surface creating depth separation — crust in warm spotlight with shadows providing dramatic artisan atmosphere',
      ],
      colors: [
        'full bread spectrum — bright saffron highlights on crust peaks through caramel midtones to dark chocolate in deepest score valleys, flour white as cool accent against warm crust',
        'warm golden palette from pale yellow on thin crust areas through rich amber on baked surface to deep mahogany on crust edges — entire Maillard color gradient',
        'dark-warm contrast palette — golden bread hero against dark walnut or slate surface, warm shadow tones throughout, zero blue or cool cast on any baked surface',
      ],
      bokeh: [
        'sharp at f/5.6-8 for full loaf hero — every crust detail visible from scoring pattern to flour dusting to bubble texture across entire bread surface',
        'full crust sharpness at f/7.1 — entire loaf from near crust to far end sharp with dark background naturally non-competing without blur needed',
        'no bokeh needed — f/8 with dark smooth background (slate or wood) that does not require depth blur to stay subordinate to bread hero',
      ],
      expression: [
        'crust perfection — golden-brown Maillard reaction detail at close range, craggy artisan surface with flour dusting catching side light, scoring pattern showing controlled oven spring',
        'baking mastery visible — even color gradient from deep mahogany at thickest crust to pale gold at thinner areas, bubble texture showing proper fermentation and steam injection',
        'fresh-baked signals — flour still white and unabsorbed on surface, crust showing slight condensation sheen from cooling, warm color suggesting heat still radiating from interior',
      ],
      pose: [
        'slight 30-40 degree angle showing top crust surface AND side profile simultaneously — revealing both scoring pattern on top and height and mass of the loaf',
        'straight-on side view at eye level showing full loaf silhouette — crust height, scoring depth, and overall form visible as artisan product hero portrait',
        'overhead at 70 degrees for round boules showing circular scoring pattern — concentric rings or cross-hatch design visible from above as graphic composition element',
      ],
      action: [
        'hands breaking bread apart — pulling halves showing crumb stretch and interior structure, steam rising from hot interior caught in warm side light',
        'bread knife mid-slice through loaf — cross-section being revealed with crumbs scattering and crumb structure exposed at the cutting plane',
        'butter melting on fresh-cut warm bread surface — golden butter pooling and penetrating into open crumb structure in appetizing detail',
      ],
      retouching: [
        'crust enhancement — golden tones dodged on peak crust bubbles, texture micro-contrast boosted without smoothing, flour white preserved as accent, dark surface cleaned',
        'warm bread processing — Maillard color gradient enhanced, shadow tones pushed to warm brown-black never blue-black, selective sharpening on crust texture at radius 1.0',
        'artisan-authentic grade — crust imperfections and natural irregularity preserved as quality signals, warm overall tone, dark background evened, flour contrast maintained',
      ],
      props: [
        'vintage bread knife with worn wooden handle beside loaf',
        'flour-dusted linen proofing cloth (couche) partially visible beneath bread',
        'small ceramic butter dish or olive oil cruet at dark frame edge',
      ],
    },
    {
      name: 'The Croissant Stack',
      background: [
        'dark marble or slate surface providing elegant contrast for golden flaky pastry — wire cooling rack on dark surface suggesting fresh-from-oven bakery moment',
        'dark walnut table with parchment paper sheet — professional bakery display context for laminated pastry with warm dark environment enhancing golden color',
        'dark linen cloth on wood surface creating rich textured backdrop — multiple croissants arranged showing abundance and craft quality',
      ],
      lighting: [
        'side-back light at 30 degrees behind pastry catching lamination flakes and butter-washed surface — creates specular highlights on flaky layers showing buttery sheen',
        'low-angle side light raking across croissant surface revealing every lamination layer separation — key:fill at 3:1 for maximum flaky texture emphasis',
        'backlight at 40 degrees passing through thinnest pastry layers showing translucent honey-gold quality — side fill at 30% preventing front from going dark',
      ],
      shadows: [
        'dramatic side shadows emphasizing lamination ridges and flake separations — each layer casting its own micro-shadow creating three-dimensional pastry portrait',
        'warm shadow beneath croissant stack providing depth against dark surface — shadow areas warm amber-brown maintaining appetizing atmosphere throughout',
        'raking shadow from low side light showing every curve and fold of croissant form — shadow density medium allowing detail in both lit and unlit sides',
      ],
      colors: [
        'golden lamination palette — pale butter-yellow on interior visible layers through deep amber on baked exterior to dark caramel on tip points, all warm, zero cool tones',
        'rich pastry warmth — croissant surface showing full gold-to-brown Maillard gradient, flaky interior pale cream-gold, dark surface providing complementary contrast base',
        'butter-rich color spectrum — honey gold, caramel amber, deep burnt-sugar brown on darkest points, cream-white interior crumb, all against dark warm backdrop',
      ],
      bokeh: [
        'sharp at f/5.6 showing all lamination detail — flaky layers, butter-washed surface, and scoring pattern all in complete focus against naturally dark background',
        'macro depth at f/4 for extreme close-up of lamination layers — focal plane on layer separation showing individual paper-thin dough sheets curling apart',
        'full sharpness at f/8 for stack arrangement — multiple croissants all sharp showing abundance and consistent quality across the baker craft display',
      ],
      expression: [
        'flaky lamination perfection — individual layers separating and curling showing hundreds of butter-dough folds, surface showing golden butter wash catching back light as mirror-sheen',
        'crescent form beauty — classic croissant curve showing even taper from thick center to thin pointed tips, surface color gradient showing uniform bake quality',
        'fresh-baked fragility — croissant flakes showing delicate crispness about to shatter, steam hint between layers suggesting warm interior, butter sheen still fresh on surface',
      ],
      pose: [
        '45-degree angle showing croissant form and lamination layers — single hero croissant with second partially visible behind creating depth and abundance',
        'stack or cascade arrangement of three to five croissants — tumbling pile showing different angles and revealing lamination at multiple viewpoints',
        'cross-section hero — one croissant cut in half revealing honeycomb crumb structure and layer count, displayed alongside whole specimens for contrast',
      ],
      action: [
        'hands tearing croissant apart revealing honeycomb interior — flaky exterior separating to show airy layered crumb structure and butter pockets catching light',
        'fresh chocolate being piped into pain au chocolat — pastry cream or Nutella visible at the open end suggesting warm filled pastry moment',
        'pastry brush applying butter wash to raw croissant on baking sheet — golden liquid being painted across laminated surface before oven entry',
      ],
      retouching: [
        'lamination emphasis processing — micro-contrast on flake edges enhanced, butter-wash sheen preserved with specular highlight retention, golden tones warmed without orange shift',
        'pastry-hero retouching — surface detail sharpened at radius 0.8, dark background cleaned to even tone, flake edge definition enhanced, crumb structure contrast boosted',
        'artisan bakery grade — natural pastry imperfections preserved (uneven flake sizes signal handmade quality), warm golden processing, dark background dramatically deep',
      ],
      props: [
        'wire cooling rack with parchment paper suggesting fresh-from-oven bakery timing',
        'small espresso cup at dark frame edge creating French bakery morning context',
        'flour sifter or pastry brush on dark surface beside croissant arrangement',
      ],
    },
    {
      name: 'The Crumb Architecture',
      background: [
        'dark contrasting surface — black slate or dark wood providing dramatic backdrop for cross-section bread or pastry hero where interior crumb structure is the subject',
        'dark linen or matte black surface isolating the cross-section as sole subject — minimalist background focusing all attention on crumb architecture',
        'warm dark wood cutting board as both surface and framing device — bread cross-section displayed on board with knife nearby suggesting just-cut moment',
      ],
      lighting: [
        'front-side light at 45 degrees illuminating crumb interior structure — light entering air holes creating shadow depth inside each cavity for three-dimensional crumb read',
        'raking side light at low angle across cut bread face — light and shadow alternating inside irregular crumb holes revealing fermentation quality and bake depth',
        'soft directional light with 2:1 ratio ensuring both crust exterior and open crumb interior are readable — fill prevents crumb holes from going completely black',
      ],
      shadows: [
        'micro-shadows inside each crumb hole providing depth — light entering irregular cavities at angle creates internal shadow that reveals hole depth and bread structure',
        'crust shadow on one side from side key light adding drama — exterior shadow contrasting with illuminated crumb interior where the story lives',
        'controlled shadow depth inside crumb — shadow in air pockets enhanced but not black, showing depth while maintaining visible interior texture',
      ],
      colors: [
        'interior crumb palette — creamy off-white to pale yellow alveoli walls, warm golden-brown crust frame surrounding, dark surface as third contrast element',
        'cross-section color story — exterior crust dark mahogany through golden amber, interior crumb pale cream to warm ivory, air pocket shadows warm gray-brown',
        'bread-specific color accuracy — sourdough creamy with slight gray undertone, brioche rich yellow from egg and butter, whole wheat showing warm brown flecks through lighter crumb',
      ],
      bokeh: [
        'f/4 cross-section macro — focal plane on cut bread face showing crumb hole detail sharp, far crust edge and background in gentle soft focus',
        'sharp at f/5.6 for full cross-section documentation — both crumb structure and crust visible in focus for bread quality assessment',
        'selective depth at f/4.5 — sharpest focus on the most interesting crumb zone (largest holes, best structure) with gradual falloff to edges and background',
      ],
      expression: [
        'open crumb structure glory — large irregular holes showing wild fermentation quality in sourdough, thin translucent cell walls between cavities, glossy alveoli surface from proper gelatinization',
        'crumb quality indicators — even hole distribution showing consistent fermentation, no dense band at bottom showing proper shaping, crust-to-crumb transition showing proper oven spring',
        'interior texture appeal — slightly glossy crumb surface from starch gelatinization, visible grain inclusions in whole wheat, cream-yellow butter richness in brioche or challah',
      ],
      pose: [
        'straight-on view of cross-section face — bread cut clean showing full interior from crust-top through crumb to crust-bottom, filling 70% of frame as architectural subject',
        '30-degree angle showing cross-section face with loaf depth behind — revealing crumb AND suggesting the full loaf form simultaneously',
        'overhead of horizontally-sliced bread showing crumb pattern — circular or oval cross-section as graphic compositional element against dark surface',
      ],
      action: [
        'bread knife completing final cut stroke through loaf — blade at bread base, cross-section fully revealed, crumbs scattering from the cutting moment',
        'hands pulling apart torn bread showing crumb stretch — elastic gluten strands visible between separating halves showing dough quality and fermentation success',
        'steam escaping from freshly cut interior — heat haze visible above cross-section indicating just-baked timing and interior temperature',
      ],
      retouching: [
        'crumb structure emphasis — shadow depth inside holes enhanced at +10%, cell wall definition sharpened, overall crumb-to-crust contrast boosted for structural legibility',
        'cross-section processing — crumb color accurate (not too yellow, not too gray), hole depth shadows warm not cool, crust color at natural baked hue, background pure dark',
        'architectural-detail grade — micro-contrast on crumb cell walls, specular on glossy alveoli surface, crust texture preserved, few scattered crumbs preserved as artisan touch',
      ],
      props: [
        'quality bread knife with serrated blade at frame edge suggesting the cut',
        'small digital scale or baker lame nearby suggesting craft precision',
        'linen proofing basket (banneton) visible behind loaf for baking process context',
      ],
    },
    {
      name: 'The Pastry Case',
      background: [
        'clean white marble display surface simulating bakery case — multiple pastries arranged showing variety and craft quality as a collection rather than single hero',
        'light warm wood bakery display shelf providing professional pastry shop context — items arranged as they would appear in a real patisserie vitrine',
        'neutral light surface with subtle warm tone providing clean professional base for pastry variety display and bakery portfolio photography',
      ],
      lighting: [
        'even bright overhead lighting simulating bakery display case illumination — all pastries equally lit for uniform quality showcase at 5000K neutral-warm',
        'broad soft overhead source with frontal fill mimicking glass pastry case lighting — no dramatic shadows, focus is on pastry craft quality and variety',
        'gentle overhead-front light at 5200K with reflector fill creating shadow-free pastry display — every item receiving equal treatment for catalog or portfolio use',
      ],
      shadows: [
        'minimal shadows for clean display aesthetic — only subtle contact shadow beneath each pastry for grounding, no directional shadow competing with delicate surface details',
        'soft overhead shadow falling directly beneath each item — uniform shadow treatment across all pastries creating clean organized display appearance',
        'near-shadowless bakery-case illumination — even light wrapping around each pastry showing all surfaces and decoration details without shadow interference',
      ],
      colors: [
        'patisserie palette — glossy chocolate brown, golden choux, vivid berry fruit elements, pastel fondant, white powdered sugar, cream yellow custard, each pastry distinct',
        'bakery variety spectrum — each item showing its signature color (dark ganache, caramel amber, raspberry jewel-red, pistachio green, lemon yellow, vanilla cream white)',
        'warm neutral base with pastry colors providing all visual interest — surface warm but receding, each pastry crafted color vivid and accurately rendered',
      ],
      bokeh: [
        'sharp at f/8 across entire display — all pastries in collection equally sharp from front row to back, complete bakery case clarity for quality assessment',
        'full sharpness at f/9 overhead — every pastry decoration, every glaze reflection, every sugar element visible and detailed across the complete display',
        'no bokeh — f/7.1 keeping all items in focus for bakery catalog photography where every product must be equally represented and detailed',
      ],
      expression: [
        'glaze perfection across collection — each pastry showing mirror-like surface on ganache, perfect temper sheen on chocolate, dusting precision on powdered sugar items',
        'decoration craftsmanship — piped cream showing consistent rosette form, fruit arranged with geometric precision, fondant showing smooth flawless surface, each item demonstrating skill',
        'freshness across variety — choux showing puffed lightness, tarts showing crisp edges, cream showing airy whipped texture, fruit showing wet-fresh glisten, all at peak appeal',
      ],
      pose: [
        'overhead grid of pastry variety — items arranged in rows or organized pattern showing the full bakery range, each item given equal visual weight and space',
        'angled display at 40 degrees showing pastry case depth — front row lower, back row elevated creating tiered display composition showing variety and abundance',
        'three-quarter view of pastry spread — collection arranged on graduated display with height variation creating visual rhythm across the bakery offering',
      ],
      action: [
        'sugar being sifted over pastry collection from above — fine white powder frozen mid-fall dusting across multiple items in finishing-touch bakery moment',
        'pastry chef hand placing final item into display arrangement with precision — completing the vitrine showcase with the last perfect specimen',
        'fresh berry being placed on tart surface — single finishing garnish completing one pastry in the larger collection display',
      ],
      retouching: [
        'bakery-portfolio processing — each pastry color-calibrated individually, glaze reflections enhanced uniformly, surface smoothed only where intentional (fondant yes, crust no), display surface clean',
        'uniform display-case grade — same processing on every item for consistent quality appearance, warm ambient, selective gloss enhancement on glazed surfaces, powder detail preserved',
        'patisserie-standard retouching — chocolate surfaces show proper temper, cream shows airiness, fruit shows freshness, sugar shows crystalline detail, overall warm professional finish',
      ],
      props: [
        'small bakery tongs or pastry fork beside display for serving context',
        'handwritten bakery labels or small cards identifying each pastry variety',
        'parchment paper or doily elements beneath pastries for authentic bakery case display',
      ],
    },
    {
      name: 'The Fresh-from-Oven',
      background: [
        'kitchen baking environment with cooling rack on stone countertop — oven visible in warm soft focus behind establishing the just-baked-fresh context and bakery workflow',
        'warm wood surface with parchment-lined baking sheet — fresh baked goods just removed from oven with kitchen warmth and baking atmosphere surrounding',
        'rustic bakery workspace with flour-dusted surface and oven mitt nearby — authentic baking environment establishing craft process and fresh-baked timing',
      ],
      lighting: [
        'warm overhead kitchen light at 3200K combined with natural side light at 5000K — mixed warm sources creating authentic bakery kitchen atmosphere with golden cast on fresh goods',
        'side window light raking across fresh-baked surfaces with warm oven glow as background fill — texture-revealing key light with atmospheric warm ambient',
        'directional side light catching steam rising from fresh-baked goods — backlight component illuminating steam wisps against darker kitchen background',
      ],
      shadows: [
        'warm kitchen shadows from mixed lighting — directional from window, ambient from oven and overhead, creating natural bakery workspace shadow atmosphere',
        'medium shadows with very warm fill — shadow areas picking up amber tones from oven light and warm surface reflections, never cool or neutral',
        'natural baking-environment shadow — items on cooling rack casting grid shadow below, steam creating soft shadow patterns, warm ambient filling all shadow areas',
      ],
      colors: [
        'fresh-baked warmth — golden goods showing peak-bake color, parchment warm cream, cooling rack dark metal contrast, oven mitt earth tone, kitchen warm throughout',
        'oven-warm palette — everything suffused with baking heat warmth, golden crusts glowing, steam catching warm light, metal rack and tools providing cool-dark contrast elements',
        'full bakery-kitchen spectrum — warm wood, white flour, golden-brown baked goods, cream parchment, dark metal tools, all bound by pervading warm oven-heat atmosphere',
      ],
      bokeh: [
        'sharp foreground at f/5.6 with oven and kitchen in gentle soft focus — fresh goods detailed and crisp, environment providing atmospheric context without competing',
        'moderate depth at f/4.5 — fresh-baked items on cooling rack sharp, baking environment recognizable but softened for atmospheric bakery mood',
        'full sharpness at f/8 on baking scene — goods, cooling rack, parchment, and immediate workspace all in focus showing the complete fresh-from-oven moment',
      ],
      expression: [
        'just-baked perfection — crust color at peak golden-brown from oven removal, surface showing residual heat shimmer, any glaze showing just-applied wet brilliance before setting',
        'active steam rising from fresh goods — hot interior releasing moisture through crust creating visible steam wisps that signal within-minutes-of-oven freshness',
        'cooling transformation visible — glaze setting from liquid to semi-set, crust transitioning from soft-in-heat to crisp-while-cooling, sugar topping crystallizing as temperature drops',
      ],
      pose: [
        '45-degree angle showing fresh goods on cooling rack or baking sheet — oven visible in background, steam rising, suggesting the just-removed-from-oven narrative moment',
        'eye-level at cooling rack height — showing the fresh-baked items through the wire rack pattern, oven behind and kitchen context establishing the baking story',
        'overhead of baking sheet showing arrangement of fresh goods — the baker view looking down at their just-completed batch with surrounding workspace visible',
      ],
      action: [
        'oven mitt pulling baking sheet from oven — goods visible inside oven with heat shimmer and glow, transitioning into kitchen light at the fresh-from-oven instant',
        'glaze being brushed onto hot surface — sugar wash or butter melting on contact with hot crust, liquid catching warm oven-adjacent light in appetizing sheen',
        'fresh goods being transferred from baking sheet to cooling rack with spatula — the post-oven moment of careful handling while still hot',
      ],
      retouching: [
        'warm oven-atmosphere processing — golden warmth enhanced throughout, steam visibility boosted with subtle dodge, crust color at peak appetizing golden-brown, kitchen ambient warm and inviting',
        'fresh-baked moment grade — warm overall tone preserving oven-heat atmosphere, steam wisps enhanced without looking artificial, crust texture sharp, background warmly softened',
        'authentic bakery retouching — baking imperfections preserved (slight unevenness signals handmade), warm processing, steam natural, oven glow visible, workspace honest',
      ],
      props: [
        'oven mitt and kitchen timer nearby showing the just-removed-from-oven timing',
        'wire cooling rack on parchment-lined surface as functional baking prop',
        'pastry brush and small pot of warm glaze ready for finishing application',
      ],
    },
    {
      name: 'The Sugar Art',
      background: [
        'clean dark surface — black slate or dark marble providing dramatic backdrop for glossy sugar work, chocolate art, and decorative pastry where surface reflection matters',
        'dark professional patisserie surface providing gallery-like backdrop for intricate sugar and chocolate craftwork — the surface as neutral frame for edible art',
        'polished dark granite or obsidian surface creating mirror-like reflection beneath sugar work piece — doubling the visual impact of translucent or glossy elements',
      ],
      lighting: [
        'precise backlight at 30 degrees behind subject illuminating translucent sugar work from within — pulled sugar, spun sugar, and isomalt pieces glowing with internal light',
        'focused accent spots from two sides creating specular highlights on chocolate temper sheen and sugar glaze surface — controlled spectral reflections showing craft quality',
        'combined back and side lighting — backlight for sugar translucency, side accent for surface detail, minimal fill keeping dramatic contrast for gallery-level presentation',
      ],
      shadows: [
        'dramatic shadows serving the art presentation — dark areas framing the illuminated sugar or chocolate work, shadow as intentional compositional element',
        'minimal shadow on the art piece itself — shadow falls beneath and behind onto dark surface, the craftwork itself evenly lit to show every detail',
        'reflective surface shadow creating mirror-image of sugar work below — doubling the visual complexity and emphasizing the transparent or translucent quality',
      ],
      colors: [
        'sugar-art spectrum — amber caramel, ruby isomalt, crystal-clear pulled sugar, deep cocoa-brown tempered chocolate, gold leaf metallic, each element vivid against dark backdrop',
        'jewel-tone palette from edible art — pulled sugar in ruby, emerald, sapphire, and amber with dark environment making translucent elements glow like gemstones',
        'dark luxe palette — deep black base, golden caramel, reflective chocolate, translucent sugar catching every color of light through its form like stained glass',
      ],
      bokeh: [
        'macro depth at f/4 for detail close-ups — sugar crystal structure, chocolate temper pattern, or pulled sugar edge detail sharp with gentle background falloff',
        'sharp at f/5.6 for full sugar art piece — complete sculpture or decorative element in focus showing craft detail from base to apex',
        'selective depth at f/3.5 for dramatic artistry shots — peak detail zone sharp with artistic falloff suggesting gallery-level presentation',
      ],
      expression: [
        'sugar work brilliance — isomalt or pulled sugar showing crystal clarity and smooth surface, caramel showing amber depth and controlled thickness, spun sugar showing gossamer thread fineness',
        'chocolate mastery visible — perfect temper showing mirror-like sheen on molded surface, ganache showing velvety smooth set, painted chocolate showing fine brush detail',
        'decorative precision — piped royal icing showing crisp edges, fondant showing flawless smooth surface, gum paste flower showing petal-thin translucency and natural curve',
      ],
      pose: [
        'straight-on gallery view of sugar art piece — craft work centered and isolated against dark background as fine art subject for portfolio or competition display',
        'slight low angle looking up at sugar sculpture — emphasizing height and verticality of pulled sugar or croquembouche tower against dark background',
        'macro close-up at 45 degrees — showing construction detail, surface quality, and material properties of sugar or chocolate craftwork at intimate scale',
      ],
      action: [
        'caramel being pulled and stretched — golden sugar creating thin translucent strands between hands showing the live craft process at peak temperature',
        'chocolate being tempered and poured into mold — smooth dark liquid at perfect viscosity flowing with controlled precision showing tempering mastery',
        'spun sugar being created — thin golden threads being pulled from fork tines in arcing motion creating nest or decoration in frozen dramatic moment',
      ],
      retouching: [
        'sugar-art enhancement — translucency boosted, specular highlights on surfaces enhanced, caramel color depth enriched, dark background cleaned to pure even tone',
        'craft-portfolio grade — surface imperfections in sugar work removed only if they are process accidents not craft features, temper sheen enhanced, color depth boosted',
        'gallery-level retouching — dark background perfectly even, reflections enhanced for drama, color saturation on translucent elements boosted, every detail of craftsmanship highlighted',
      ],
      props: [
        'patisserie tools (sugar thermometer, dipping fork) at dark frame edge for craft context',
        'small gold leaf sheets or edible metallic elements nearby suggesting decoration process',
        'dark presentation pedestal or slate plate as sugar art display base',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // COCKTAIL — mixology craft photography, backlit drinks, bar atmosphere
  // ═══════════════════════════════════════════════════════════════════════
  COCKTAIL: [
    {
      name: 'The Backlit Spirit',
      background: [
        'dark bar interior with blurred warm bottle display behind — amber and gold label colors creating rich atmospheric bokeh against dark walnut bar back',
        'polished black granite bar top with dark wood paneling behind — moody intimate bar setting with warm scattered light points in deep background',
        'dark reflective bar surface creating drink mirror-image below with dim warm bar atmosphere beyond — the glass and its reflection as hero composition',
      ],
      lighting: [
        'primary backlight from directly behind glass at 30 degrees above horizontal — light passes THROUGH liquid creating jewel-like internal luminosity and color revelation',
        'strong backlight illuminating liquid from within combined with focused side accent from camera-left catching condensation droplets and glass rim highlight at 5:1 key-to-fill ratio',
        'dramatic backlight making drink glow from inside with minimal frontal fill at 20-30% from small white card — glass front not black but drink luminosity dominates',
      ],
      shadows: [
        'minimal direct shadows — backlit setup pushes shadow toward camera and below frame, glass casts subtle dark shadow on reflective surface below as compositional anchor',
        'shadow falling forward from backlight creating depth beneath glass base — garnish casts small shadow on drink surface adding interior dimension',
        'dramatic low shadow beneath glass on dark reflective surface — the only significant shadow, serving as visual grounding for the luminous drink above',
      ],
      colors: [
        'drink-driven palette — amber whiskey glow warming entire scene, dark walnut surroundings, golden backlight passing through spirit creating internal fire-like luminosity',
        'jewel-tone cocktail color as scene driver — ruby Negroni, emerald absinthe, sapphire curacao, or amber old fashioned defining the scene warm or cool character',
        'dark dramatic base with luminous drink accent — polished dark surface, muted dark background, with backlit drink color providing the sole vivid element in frame',
      ],
      bokeh: [
        'f/2.8 for hero shot — drink sharp and luminous, bar atmosphere in beautiful circular warm bokeh behind, bottle labels reduced to warm color orbs',
        'gorgeous bar-light bokeh at f/3.2 — warm golden circles from bottle display and bar fixtures creating atmospheric background for sharp backlit drink hero',
        'intentional bokeh at f/2.8-4 — this derivative welcomes background blur as bar lights create warm atmospheric circular bokeh balls enhancing cocktail mood',
      ],
      expression: [
        'liquid clarity and luminosity — drink color vivid and translucent with backlight passing through showing color depth and purity, no cloudiness unless intentionally muddled',
        'condensation perfection — fine even water droplets covering glass exterior catching side accent light as hundreds of tiny specular points signaling ice-cold freshness',
        'ice crystal clarity — clear ice showing no cloudiness with backlight passing through creating bright refractive highlights, or perfectly opaque crushed ice depending on drink style',
      ],
      pose: [
        '15-30 degree angle from eye level slightly below horizontal — showing drink height, garnish architecture, rim detail, and liquid surface with bar atmosphere above',
        'straight-on eye level for layered drinks — density layers visible through glass with backlight revealing each stratum color and the precise gradient between them',
        'slight low angle at 10 degrees emphasizing glass height and drink stature — looking up at the cocktail as craft object against warm dark bar atmosphere',
      ],
      action: [
        'spirit being poured from jigger into glass in controlled stream — amber or colored liquid catching backlight as golden ribbon falling through warm air',
        'bartender flaming orange peel over drink — citrus oil spray igniting in brief dramatic flame over cocktail surface, fire catching backlight in spectacular instant',
        'bar spoon stirring ice in glass — clear ice rotating with slight motion blur, glass and drink sharp, creating sense of craft preparation in progress',
      ],
      retouching: [
        'glass perfection processing — fingerprints and non-artistic smudges removed, glass rim specular enhanced, condensation droplet definition sharpened, liquid color saturation boosted',
        'cocktail luminosity grade — backlight glow through liquid enhanced, drink color depth boosted, dark environment contrast deepened, warm bokeh maintained as atmospheric element',
        'bar-atmosphere retouching — dark base deepened, warm tones enriched, liquid translucency enhanced, condensation sparkle points brightened, zero cool cast on any warm element',
      ],
      props: [
        'bar jigger and mixing spoon on dark surface beside drink for craft context',
        'citrus peel curl and cocktail pick with olive or cherry at frame edge',
        'dark leather coaster or bar napkin beneath glass for surface protection context',
      ],
    },
    {
      name: 'The Tropical Escape',
      background: [
        'outdoor beach bar surface with soft ocean or pool blue in blurred background — tropical tiki bar setting with warm daylight and vacation atmosphere',
        'weathered teak bar counter with palm frond shadow pattern and bright blue sky or pool visible in soft focus beyond the drink hero',
        'bamboo bar surface with tropical plant greenery framing — outdoor island bar atmosphere with warm natural light and colorful tropical environment',
      ],
      lighting: [
        'bright natural tropical daylight from above and behind at 5500K — strong backlight through colorful drink creating vivid liquid luminosity with natural sunlight fill',
        'golden hour tropical light from side-behind creating warm glow through fruity drink — natural rim light on glass edge and garnish with ambient tropical fill',
        'bright overhead tropical sun diffused through thatched roof creating dappled warm light — drink catching filtered sunlight through fruit and liquid color',
      ],
      shadows: [
        'natural outdoor shadow from tropical sun — drink casting gentle shadow on bar surface, palm frond shadow patterns adding atmosphere without obscuring drink details',
        'bright outdoor lighting creating minimal shadow — slight shadow behind glass from backlight, overall bright and airy tropical bar aesthetic',
        'warm natural shadow from overhead diffusion — soft dappled pattern from thatched roof or palm fronds creating tropical light-play on bar surface around drink',
      ],
      colors: [
        'tropical vibrance — vivid coral, mango orange, passion fruit yellow, ocean blue, lime green, coconut white, all at maximum saturation for vacation cocktail energy',
        'bright island palette — fruit-driven drink colors (hibiscus red, piña colada cream, blue lagoon cyan) against warm wood and green tropical foliage',
        'vacation color explosion — bold saturated drink hues, vivid garnish fruits, warm natural wood bar surface, bright sky blue, lush plant green surrounding',
      ],
      bokeh: [
        'f/4 with drink sharp and tropical background in soft atmospheric blur — palm fronds and ocean creating colorful dreamy vacation bokeh behind',
        'moderate depth at f/3.5 — drink and garnish razor-sharp, tropical bar environment recognizable but beautifully softened as vacation atmosphere context',
        'bright tropical bokeh at f/4.5 — drink hero sharp, outdoor elements creating bright airy circular bokeh in warm tropical color palette',
      ],
      expression: [
        'tropical freshness overload — crushed ice glistening, fruit garnish vivid and juicy, condensation heavy on glass exterior, drink color vivid and inviting from every angle',
        'vacation indulgence signals — oversized garnish (pineapple wedge, orchid flower, umbrella), drink overflowing generously, layered colors showing multiple fruit flavors',
        'just-made freshness — ice unmelted and crystal-clear, fruit garnish showing just-cut moisture, drink surface showing fresh pour foam or fruit float just placed',
      ],
      pose: [
        'eye-level at 15 degrees showing drink height, dramatic garnish, and tropical background atmosphere — classic vacation cocktail portrait with environment context',
        '30-degree angle from slightly above showing drink surface, ice pattern, and garnish arrangement with tropical bar surface and environment as stage',
        'slightly low angle at 5 degrees looking up at tall tropical drink against bright sky or palm canopy — emphasizing drink height and vacation grandeur',
      ],
      action: [
        'tropical drink being poured from shaker in colorful stream — vivid liquid arcing into glass filled with fresh ice and fruit in tropical daylight',
        'fresh fruit garnish being placed on drink rim — hand positioning pineapple wedge or orchid flower as the final tropical styling moment',
        'umbrella or paper straw being inserted into completed tropical drink — the finishing gesture that transforms cocktail into vacation experience object',
      ],
      retouching: [
        'tropical vibrancy processing — drink colors boosted to maximum appeal, fruit garnish saturated, tropical background warm and inviting, overall bright vacation energy',
        'vacation-mood grade — bright, warm, saturated processing making everything look like peak summer vacation moment, condensation glistening, fruit vivid, sky blue enhanced',
        'paradise retouching — warm highlights, vivid drink colors, lush green foliage, bright atmosphere, glass cleaned of smudges, every element reading as tropical paradise ideal',
      ],
      props: [
        'colorful paper umbrella and bamboo straw in drink for tropical bar signifier',
        'fresh tropical fruit slice (starfruit, passionfruit half, coconut piece) beside glass',
        'tiki bar menu card or seashell at frame edge establishing vacation bar context',
      ],
    },
    {
      name: 'The Craft Garnish',
      background: [
        'dark intimate craft bar surface with moody warm atmosphere — close-up environment focusing on garnish artistry and cocktail detail against professional bar backdrop',
        'dark marble or stone bar surface with minimal background — tight composition isolating garnish craftsmanship as the hero detail within cocktail presentation',
        'polished dark surface with subtle reflection — craft cocktail detail shot with narrow depth showing garnish artistry in professional intimate bar environment',
      ],
      lighting: [
        'focused side accent light from camera-left catching garnish detail — rosemary sprig catching light as individual needles, citrus twist showing oil pore texture, mint showing leaf vein detail',
        'narrow side light with backlight accent — garnish lit from two angles showing both surface texture and translucency of citrus peel, herb leaf, or edible flower',
        'precise small-source accent creating specular highlights on garnish wet surfaces — each water droplet, each oil bead, each herb leaf edge catching controlled light point',
      ],
      shadows: [
        'intimate shadow on dark surface around garnish close-up — controlled light keeping attention on the craft detail, darkness surrounding as framing element',
        'garnish casting delicate shadow on drink surface below — small shadow adding depth and dimension to the close-up composition without obscuring detail',
        'dark atmospheric shadow surrounding the lit garnish detail — dramatic contrast making the craft element glow against moody bar environment',
      ],
      colors: [
        'garnish-specific color focus — vivid rosemary green, bright citrus yellow-orange, deep cherry red, purple edible flower, white foam surface, all against dark moody bar tones',
        'craft detail color precision — herb showing natural green color range, citrus showing peel oil pores and pith gradient, berry showing skin gloss and interior color',
        'dark contrast with vivid garnish accent — moody dark surroundings making the small bright garnish colors appear jewel-like and precious in the composition',
      ],
      bokeh: [
        'f/2.8 macro-style — garnish detail razor-sharp with drink surface and glass in beautiful soft focus, extreme narrow depth isolating the craft element',
        'selective f/3.2 depth — garnish and immediate drink surface sharp, glass edge and background in soft atmospheric blur, hero detail separated from environment',
        'intimate depth at f/2.8-3.5 — the garnish detail zone in perfect focus with everything else falling into soft atmospheric bokeh for detail portrait feel',
      ],
      expression: [
        'garnish artistry detail — citrus twist held in precise mathematical spiral showing craft skill, every oil pore visible, clean cut edges, essential oil sheen on surface',
        'herb vitality close-up — rosemary needles crisp and aromatic-looking with visible oil glands, mint leaves showing fresh unwilted vivid green, thyme sprigs delicate and defined',
        'edible flower delicacy — petals showing translucent quality with veining visible, pistil and stamen detail readable, natural color gradient from edge to center',
      ],
      pose: [
        'extreme close-up at macro scale — garnish filling 80% of frame showing craft detail at a scale revealing the bartender artistry invisible to casual drinker',
        'tight composition showing garnish on drink surface — slightly above looking down at the cocktail top where garnish, foam, and liquid surface meet',
        'side-on close-up showing garnish profile — citrus wheel, herb sprig, or flower from the side revealing dimension and placement technique on glass rim',
      ],
      action: [
        'tweezers placing final garnish element on drink surface — frozen at the moment of precision placement showing the bartender craft completion gesture',
        'expressed citrus peel oil spraying over drink surface — frozen mist of essential oil visible between peel and drink in dramatic side-light close-up',
        'flame touching citrus peel expressing oils — tiny fire burst from essential oil ignition captured in macro close-up showing cocktail craft pyrotechnics',
      ],
      retouching: [
        'garnish detail enhancement — herb leaf definition sharpened, citrus peel texture micro-contrast boosted, water droplets on garnish brightened, dark background smoothed to even',
        'craft-level close-up processing — surface detail at maximum, color saturation on garnish vivid and accurate, surrounding dark areas clean and atmospheric, specular highlights preserved',
        'intimate detail grade — focus-zone sharpness at maximum, color fidelity on natural garnish elements, atmospheric dark bokeh smooth and rich, droplet sparkle enhanced',
      ],
      props: [
        'bartender tweezers or cocktail pick visible at frame edge for craft context',
        'small dish of garnish preparation materials (citrus peels, herb sprigs) nearby',
        'bar knife or channel knife used for garnish preparation visible in background blur',
      ],
    },
    {
      name: 'The Smoke and Ice',
      background: [
        'dark dramatic bar environment with smoke or mist diffusing through warm backlight — atmospheric and theatrical cocktail photography for signature drinks',
        'black bar surface with controlled smoke billowing across creating ground-fog effect — dramatic presentation surface for smoky or frozen cocktail theater',
        'dark intimate bar with warm backlight creating silhouette-edge on smoke wisps — theatrical cocktail presentation in moody craft bar atmosphere',
      ],
      lighting: [
        'strong backlight illuminating smoke and mist from behind — volumetric light effect making smoke wisps visible and dramatic, drink silhouette defined by rim light',
        'dramatic backlight at 45 degrees catching smoke particles and creating volumetric rays — side accent from left catching glass edge and ice surface detail',
        'moody multi-point lighting — backlight for smoke drama, side accent for glass detail, minimal warm fill from below-right preventing total front shadow',
      ],
      shadows: [
        'dramatic deep shadows with smoke filling shadow areas — the contrast between lit smoke wisps and dark shadow zones creating theatrical depth and movement',
        'minimal traditional shadow — smoke and mist diffuse light naturally creating soft-edged atmospheric shadows that shift and flow organically',
        'dark base with smoke-lightened middle zone — theatrical contrast where drink emerges from dark surface through illuminated smoke into warm backlight',
      ],
      colors: [
        'smoky moody palette — dark charcoal base, warm amber backlight through smoke, drink color glowing through mist, ice catching spectral highlights in atmospheric haze',
        'theatrical contrast — deep dark tones with warm light piercing through smoke creating amber-gold volumetric rays, drink as luminous jewel in smoky theater',
        'mist-diffused color palette — smoke softening and warming all colors slightly, drink color showing through haze with dream-like quality, dark environment maintaining drama',
      ],
      bokeh: [
        'f/3.5 with drink and immediate smoke sharp — background bar dissolving into dark warm bokeh, smoke wisps in mid-ground creating layered atmospheric depth',
        'moderate depth at f/4 — glass and ice sharp, smoke patterns in various focus planes creating sense of three-dimensional atmosphere around the drink',
        'dramatic bokeh at f/2.8 — sharp drink with smoke and bar lights creating large warm atmospheric bokeh circles layered through the smoky atmosphere',
      ],
      expression: [
        'smoke theater — dry ice mist billowing over glass rim and cascading down sides, dense white fog pooling on dark surface, backlight illuminating smoke particle texture',
        'crystal-clear ice in smoky context — large format ice cube or sphere showing perfect clarity through smoke atmosphere, backlight creating bright refractive spark inside ice',
        'theatrical temperature contrast — condensation on glass from cold ice while warm smoke drifts above and around, hot-cold visual tension creating dynamic energy',
      ],
      pose: [
        'eye-level or slightly below showing smoke billowing above and around drink — maximum smoke drama with drink at center of theatrical presentation composition',
        'slight low angle at 10 degrees below eye level — smoke rising above drink creates vertical drama, glass form heroic against smoky backlit atmosphere',
        '30-degree angle showing smoke interaction with drink surface — mist pooling on bar surface visible, smoke rising through and around glass in volumetric layers',
      ],
      action: [
        'smoking gun releasing wood smoke into glass cloche being lifted — the reveal moment as smoke escapes and surrounds the drink in dramatic unveiling',
        'dry ice chunk dropped into drink creating instant fog explosion — mist erupting from glass and cascading down sides in frozen dramatic moment',
        'bartender torching wood chip or herb sprig over drink — flame and smoke combining in dramatic finishing technique captured at peak theatrical moment',
      ],
      retouching: [
        'smoke-drama enhancement — volumetric light rays through smoke brightened, smoke density and definition enhanced, drink visibility through mist ensured, dark areas deepened for contrast',
        'theatrical processing — smoke wisps dodged for definition, backlight glow enhanced, ice clarity boosted through haze, overall contrast dramatic without losing smoke detail',
        'moody atmospheric grade — smoke texture preserved and enhanced, warm backlight tones enriched, dark base deepened, drink color maintained vivid through atmospheric effect',
      ],
      props: [
        'glass cloche or smoking dome beside drink for theatrical presentation context',
        'smoking gun or wood chip dish at dark frame edge suggesting the smoke source',
        'large format ice sphere or cube on dark surface showing craft ice preparation alongside the smoky drink',
      ],
    },
    {
      name: 'The Mixology Spread',
      background: [
        'dark professional bar counter with multiple cocktails arranged showing range and variety — craft bar portfolio display with consistent warm atmospheric lighting throughout',
        'polished dark wood bar surface accommodating three to five cocktails in styled arrangement — the bartender full offering presented as curated collection',
        'dark marble bar top with multiple drinks creating colorful luminous lineup against dark warm bar atmosphere — cocktail menu photography setup',
      ],
      lighting: [
        'consistent backlight illuminating all drinks equally — each glass glowing from within while uniform side accent from left catches every glass rim and condensation pattern',
        'even bar lighting with backlight on all glasses simultaneously — no single drink more lit than others, warm ambient fill showing bar atmosphere for portfolio spread',
        'balanced multi-drink illumination — each cocktail receiving equal backlight and side accent for consistent luminous quality across the complete bar offering',
      ],
      shadows: [
        'uniform shadow treatment beneath each glass — consistent shadow density and direction across all drinks for cohesive spread photography',
        'dark reflective surface shadow from each drink creating mirror lineup — all shadows equal depth and direction for visual rhythm across the collection',
        'minimal forward shadow from consistent backlight — dark bar surface and drink base shadows creating uniform grounding across the entire cocktail spread',
      ],
      colors: [
        'rainbow cocktail palette — each drink showing its distinct color character (amber, ruby, emerald, golden, cream) creating visual variety across the spread against dark base',
        'variety through liquid color — the dark consistent environment provides the frame while each drink signature color provides the visual excitement and differentiation',
        'curated color rhythm — drinks arranged with color consideration (light to dark, warm to cool, or complementary pairs) creating intentional visual flow across the bar spread',
      ],
      bokeh: [
        'f/5.6 keeping all drinks in focus — full lineup sharp from first glass to last, bar atmosphere behind in warm even bokeh providing consistent backdrop',
        'moderate depth at f/4.5 — front drinks sharp, back drinks slightly soft creating layered display depth while all remain recognizable and beautiful',
        'f/8 for flat portfolio shot — every drink equally sharp and detailed for cocktail menu or bar marketing photography where all offerings must be equally presented',
      ],
      expression: [
        'variety showcase — each drink showing its unique character (one fizzy with bubbles, one clear and luminous, one creamy and opaque, one layered with density gradient)',
        'consistent freshness across lineup — all drinks showing peak just-made condition with unmelted ice, fresh garnish, full condensation, no dilution in any glass',
        'individual personality within collection — each cocktail distinct in glass shape, color, garnish style, and texture while sharing consistent bar-quality presentation standard',
      ],
      pose: [
        'lineup spread from left to right — drinks arranged at varying heights and depths creating visual rhythm, shot from 20-degree angle showing drink faces and surfaces',
        'semi-circular arrangement around camera position — drinks curving toward viewer creating intimate bar presentation with all glasses angled for optimal light-through-liquid display',
        'overhead of multiple drinks on dark surface — graphic composition showing drink tops, garnishes, and color variety from above as menu photography format',
      ],
      action: [
        'bartender hand adding final garnish to last drink in lineup — completing the spread with the finishing touch on the final cocktail in the collection',
        'multiple drinks in various stages — one being poured, one just finished, one garnished and ready, showing the bar workflow and variety simultaneously',
        'toast moment — two glasses from the spread being lifted by hands, angled toward each other in cheers gesture above the remaining cocktail collection',
      ],
      retouching: [
        'collection-consistent processing — same luminosity enhancement on every drink, same glass cleaning standard, same condensation treatment, uniform professional quality across spread',
        'bar portfolio grade — each drink individually color-optimized, background uniform dark warm, surface reflections consistent, garnishes all at peak freshness appearance',
        'cocktail menu retouching — professional catalog-quality processing with each drink showing at its best while maintaining realistic achievable bar-standard presentation',
      ],
      props: [
        'bar tools (jigger, strainer, muddler) arranged between drinks for craft context',
        'small garnish prep station with citrus and herbs visible between glasses in the spread',
        'cocktail menu card or bar coasters placed between drinks for professional service context',
      ],
    },
    {
      name: 'The Whiskey Portrait',
      background: [
        'dark leather and mahogany library bar atmosphere — single whiskey glass on rich dark surface with warm amber-toned sophisticated masculine bar environment behind',
        'dark walnut table surface with leather-bound book or cigar box suggesting gentleman club whiskey service context — intimate warm dark atmosphere',
        'polished dark wood bar with warm amber back-bar lighting on premium bottle collection — classic whiskey bar environment with rich warm dark tones throughout',
      ],
      lighting: [
        'warm backlight at 3500-4000K passing through amber whiskey creating internal golden glow — the spirit literally glowing from within against dark sophisticated surroundings',
        'amber-toned backlight specifically color-matched to enhance whiskey golden-brown color — side accent at 4000K catching crystal-cut glass facets and creating warm sparkle patterns',
        'low warm key from bar-height with strong amber backlight — whiskey color depth maximized by warm light passing through the spirit at optimal angle',
      ],
      shadows: [
        'deep rich shadows surrounding the whiskey portrait — dark masculine atmosphere with warm-toned shadow areas suggesting leather, wood, and whiskey bar sophistication',
        'minimal shadow on glass — backlight pushes shadow forward and below frame, dark environment provides natural shadow context without needing additional shadow on the subject',
        'warm shadow depth — shadow areas suffused with amber reflection from whiskey and warm surfaces, never cool or neutral gray in any shadow zone',
      ],
      colors: [
        'amber-gold whiskey palette — liquid showing full color depth from pale gold highlights through rich amber midtones to deep mahogany where thickest, all warm, all inviting',
        'masculine warm spectrum — dark leather brown, mahogany wood, amber whiskey gold, warm brass, with golden backlight as the scene luminous accent color',
        'single-spirit color focus — the whiskey golden-brown color IS the scene color palette driver, environment matching in warm dark complementary tones',
      ],
      bokeh: [
        'f/2.8 with glass sharp and bar atmosphere in rich warm golden bokeh — premium bottle labels reduced to warm amber orbs creating luxurious atmosphere behind',
        'intimate depth at f/3.5 — whiskey glass and ice sharp, dark bar surrounding in warm soft focus with golden bottle-display bokeh adding richness',
        'portrait-style bokeh at f/2.8-3.2 — treating the whiskey glass as a portrait subject with beautiful warm background separation and luminous bokeh character',
      ],
      expression: [
        'whiskey color depth and legs — spirit showing viscosity streaks on glass interior from swirling, color showing full amber-to-gold range through backlight, surface catching warm reflection',
        'premium ice presentation — single large cube or sphere of crystal-clear ice showing no cloudiness, backlight creating bright refractive highlights within ice, slow-melt promise visible',
        'glass quality visible — crystal-cut facets catching warm side light as individual sparkle points, glass weight and clarity suggesting premium vessel worthy of fine spirit',
      ],
      pose: [
        'eye-level portrait angle at 0-5 degrees — whiskey glass as dignified subject, centered with dark warm environment flanking, intimate one-on-one with the spirit',
        'slight low angle at 10 degrees below horizontal — looking up at whiskey glass with reverence and appreciation, dark bar atmosphere rising above',
        '30-degree angle showing whiskey surface, ice position, and glass depth — revealing the pour level, spirit color, and ice interaction from just above',
      ],
      action: [
        'whiskey being poured from premium bottle in controlled amber stream — spirit catching backlight as luminous golden ribbon flowing into glass over ice',
        'hand swirling whiskey glass with gentle rotation — spirit creating slow vortex revealing legs and viscosity, ice rotating in glass from the motion',
        'single large ice cube being placed into glass with tongs — the ceremonial preparation moment before the pour, crystal-clear ice catching warm light',
      ],
      retouching: [
        'amber enhancement processing — whiskey color depth maximized through backlight glow, glass sparkle points brightened, dark atmosphere deepened, overall warm processing at amber-gold',
        'premium spirit grade — liquid clarity enhanced, ice purity maximized, glass cleaned of all marks, warm tones enriched, dark background deepened to pure rich darkness',
        'whiskey portrait retouching — treat as portrait subject with careful attention to liquid color, ice quality, glass condition, and atmospheric warmth throughout the composition',
      ],
      props: [
        'premium whiskey bottle at dark frame edge showing label partially for brand context',
        'leather coaster beneath glass and cigar or cigar box at frame edge for gentleman bar atmosphere',
        'crystal decanter catching warm backlight at background edge adding to premium spirit service context',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // DEFAULT — versatile general-purpose food photography, broadly applicable
  // ═══════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Classic Hero Shot',
      background: [
        'clean neutral surface — warm gray, light wood, or soft stone — providing versatile food photography base for any dish type',
        'simple white or off-white surface with subtle warm texture creating clean appetizing backdrop for universal food photography',
        'natural warm-toned surface — marble, wood, or linen — adaptable to any cuisine style or food type',
      ],
      lighting: [
        'classic food photography lighting — large window-style softbox at 90 degrees camera-left with white bounce fill from right at 1:2 ratio',
        'standard food hero setup — broad soft key at 45 degrees with reflector fill creating dimensional appetizing illumination',
        'versatile food lighting — overhead soft panel with slight left direction, bounce fill maintaining detail in all food surfaces',
      ],
      shadows: [
        'classic food shadow — soft directional from key light side creating gentle depth and dimension with warm-toned shadow fill',
        'standard appetizing shadow — medium density at 4 o-clock position with smooth falloff and warm fill preventing cold zones',
        'versatile food shadow setup — defined enough for depth, soft enough to avoid harshness, warm enough to maintain appetite appeal',
      ],
      colors: [
        'universal appetizing palette — warm neutral base with food colors rendered accurately and enticingly, slight warm bias throughout',
        'standard food warmth — neutral warm white balance, food colors at natural saturation with subtle appetizing warm enhancement',
        'versatile warm food rendering — accurate food colors with warm undertone, background neutral-warm, no cool or blue cast anywhere',
      ],
      bokeh: [
        'no bokeh — f/8 keeping entire plate and immediate surroundings sharp for universal food photography application',
        'full sharpness — f/7.1 rendering every food texture and surface detail with clarity against clean background',
        'sharp throughout — f/9 with complete depth of field on food and plate for versatile usage across contexts',
      ],
      expression: [
        'peak freshness at serving moment — steam from hot items, condensation on cold, sauce at perfect gloss, garnish crisp and vivid',
        'appetizing texture showcase — crusty surfaces showing crunch, sauces showing flow and sheen, fresh elements showing snap and vitality',
        'universal food appeal — colors vivid and true, textures visible and inviting, overall presentation clean and professionally appetizing',
      ],
      pose: [
        'classic 45-degree hero angle — the universal food photography angle showing plate depth, food height, and composition in one view',
        'versatile 40-degree approach showing food dimensionality with plate context — adaptable standard for any dish from soup to steak',
        'standard overhead for flat dishes, 45-degree for dimensional dishes — angle selected to best showcase each food type',
      ],
      action: [
        'static hero presentation — food at peak freshness, no motion, clean professional food photography standard',
        'subtle steam or sauce gloss shift indicating just-plated freshness — minimal motion cue for appetite appeal',
        'minimal — light catch on sauce surface showing freshness, otherwise pristine static food hero presentation',
      ],
      retouching: [
        'standard food retouching — warm balanced processing, food texture sharpened, plate cleaned, background evened, colors calibrated appetizing',
        'clean professional food grade — neutral warm base, selective sharpness on food textures, sauce gloss preserved, zero cool tones',
        'versatile food processing — warm color balance, micro-contrast on textures, clean background, appetizing final result for any usage context',
      ],
      props: [
        'simple clean flatware appropriate to cuisine type at frame edge',
        'small garnish element or condiment in ramekin for context',
        'clean linen napkin and minimal table setting for professional context',
      ],
    },
    {
      name: 'The Overhead Story',
      background: [
        'warm wood table surface with character — oak, walnut, or reclaimed wood providing rich textured overhead backdrop',
        'light marble or terrazzo surface showing subtle pattern for bright overhead food photography',
        'neutral linen or cotton tablecloth on flat surface providing soft warm textile backdrop for overhead compositions',
      ],
      lighting: [
        'large overhead softbox or natural skylight creating even top-down illumination with no harsh directional shadow across flat-lay surface',
        'bright even overhead lighting for flat-lay — minimal shadow direction, open bright feel across entire overhead composition',
        'soft overhead key with slight back-angle creating gentle shadow direction for dimension in overhead food compositions',
      ],
      shadows: [
        'minimal overhead shadows — props and food showing gentle grounding contact shadows only, no directional shadow across surface',
        'soft even shadows from overhead — slight shadow edge on food items providing depth without heavy directional shadow pattern',
        'controlled flat-lay shadows at consistent low intensity — just enough for grounding without competing with overhead food composition',
      ],
      colors: [
        'warm overhead palette — wood warmth, food colors vivid from above, ingredient colors at peak visibility in overhead lighting',
        'balanced warm tones in overhead view — surface texture color as base, food and ingredient colors creating visual interest from above',
        'overhead food spectrum — every ingredient showing its distinct color from top-down perspective with warm overall base tonality',
      ],
      bokeh: [
        'zero bokeh — flat-lay at f/11 keeping every element from center to corner in perfect focus',
        'no depth blur — f/9 overhead rendering all elements at equal sharpness across the entire composition',
        'complete sharpness — flat-lay demands f/8 minimum with every texture and ingredient equally crisp',
      ],
      expression: [
        'overhead ingredient beauty — each element showing its distinct overhead character: fresh herbs flat showing leaf shape, sliced items showing cross-section',
        'top-down food appeal — sauces showing swirl patterns, grains showing texture from above, fresh ingredients showing vivid color and form',
        'flat-lay freshness — every element at peak visual quality from overhead perspective, colors vivid, textures defined, arrangement intentional',
      ],
      pose: [
        'strict 90-degree overhead flat-lay — all elements arranged for top-down viewing with intentional composition filling frame',
        'organized overhead with main dish center and supporting ingredients, props, and garnish elements radiating in styled arrangement',
        'editorial overhead with asymmetric balance — hero dish offset with ingredients and props creating visual flow across frame',
      ],
      action: [
        'hand entering frame from edge interacting with food — reaching, drizzling, or garnishing, providing scale and human connection in overhead',
        'olive oil or sauce being drizzled from above — thin stream connecting pouring vessel to food in overhead composition',
        'fresh ingredient being scattered across scene from above — herbs, seeds, or seasoning mid-fall in overhead freeze frame',
      ],
      retouching: [
        'overhead-optimized processing — even exposure across full frame, warm color balance, selective sharpness on key elements, surface texture preserved',
        'flat-lay grade — uniform brightness from center to edges, warm overall tone, food colors enhanced, background surface texture maintained',
        'editorial overhead processing — warm balanced, each element individually optimized for color and sharpness while maintaining cohesive warm tone',
      ],
      props: [
        'scattered fresh ingredients and herbs creating context around main dish',
        'rustic utensils and small bowls of condiments filling composition',
        'linen cloth and wooden implements adding warmth and texture to flat-lay',
      ],
    },
    {
      name: 'The Process Shot',
      background: [
        'kitchen counter workspace with warm wood or stone surface showing cooking process — ingredients at various preparation stages',
        'warm home kitchen counter with natural light — practical cooking workspace showing authentic food preparation environment',
        'chef workspace counter — clean professional or warm domestic surface showing active food creation process',
      ],
      lighting: [
        'bright natural kitchen light from window creating warm working illumination — practical but beautiful light for cooking process documentation',
        'warm overhead with window fill — bright enough to show ingredient detail in action, warm enough for appetizing food quality',
        'standard kitchen work lighting — bright warm sources showing cutting, mixing, and preparation clearly with appetizing quality',
      ],
      shadows: [
        'natural kitchen shadows from practical light sources — authentic workspace shadows warm and unobtrusive during cooking action',
        'light warm shadows from window and overhead combination — enough for depth dimension, not distracting from process documentation',
        'casual workspace shadows — warm and natural, supporting authentic cooking-process narrative without dramatic studio quality',
      ],
      colors: [
        'raw ingredient vibrancy — fresh vegetables showing vivid color, spices showing warm tones, flour and dairy showing clean whites, all natural and appetizing',
        'cooking process palette — transformation colors from raw ingredient brightness through cooking browning to finished warm richness',
        'kitchen workspace warmth — natural ingredient colors vivid against warm counter, cooking vessel patina adding warm character',
      ],
      bokeh: [
        'no bokeh — f/7.1 keeping ingredients, hands, and workspace all in focus for clear cooking process documentation',
        'full scene sharpness — f/8 rendering every step of the process from ingredient prep to cooking action with clarity',
        'sharp workspace — f/6.3 with everything at working distance in focus, only far background naturally falling away',
      ],
      expression: [
        'process freshness — ingredients at various preparation stages showing transformation from raw to prepared, each stage appetizing and vivid',
        'cooking action texture — flour clouds, sizzle bubbles, chopping detail, mixing patterns, showing the active transformation of ingredients',
        'preparation care — precise knife cuts, careful measuring, attentive seasoning, showing craft and attention in food creation process',
      ],
      pose: [
        'eye-level workspace view showing cooking action in progress — hero ingredient or process at center, workspace context surrounding',
        'overhead showing counter workspace layout — ingredients in prep bowls, cooking vessel, and active preparation area visible in editorial arrangement',
        'close-up process detail at 30 degrees — showing specific technique or transformation moment with kitchen context for setting',
      ],
      action: [
        'active cooking moment — hands chopping, stirring, or seasoning in mid-action with ingredients responding to the cooking process',
        'ingredient transformation — sizzle in hot pan, dough rising, sauce reducing, batter being mixed — the active cooking moment',
        'seasoning or finishing — hands adding salt from height, squeezing citrus, or drizzling oil into active cooking process',
      ],
      retouching: [
        'natural process processing — warm kitchen tone, ingredient colors vivid and fresh, action detail sharp, authentic workspace atmosphere maintained',
        'documentary food grade — warm natural tone, process clarity preserved, no over-styling, authentic cooking look with appetizing quality',
        'cooking process aesthetic — warm bright base, ingredient freshness enhanced, action sharpness maintained, domestic warmth in processing',
      ],
      props: [
        'quality kitchen tools — knife, cutting board, mixing bowls in active use',
        'prep bowls with measured ingredients ready for cooking process',
        'cooking vessel on heat source or preparation surface showing active cooking',
      ],
    },
    {
      name: 'The Ingredient Showcase',
      background: [
        'dark moody surface for dramatic ingredient isolation — black slate, dark wood, or dark stone showing raw ingredient beauty against contrast',
        'natural light surface — pale marble, light wood, or white ceramic — showing ingredient colors and freshness in bright clean context',
        'neutral textured surface — linen, concrete, or natural stone — providing tactile context for raw ingredient appreciation',
      ],
      lighting: [
        'dramatic side light for ingredient dimension — strong directional key revealing texture, shape, and surface detail of raw ingredients',
        'bright soft natural light showing ingredient freshness — window-style broad illumination rendering colors accurate and vivid',
        'contrasty ingredient lighting — strong key with limited fill creating dramatic shadows that emphasize ingredient form and texture',
      ],
      shadows: [
        'dramatic ingredient shadows adding depth and artistry — strong enough to create visual interest, warm enough to maintain appetite appeal',
        'bright minimal shadows for fresh ingredient presentation — light and open showing raw beauty without heavy drama',
        'medium contrast warm shadows showing ingredient dimension — enough drama for visual interest while maintaining warm appetizing quality',
      ],
      colors: [
        'raw ingredient color showcase — each ingredient at peak natural color, no color grading changing true appearance, warm base only',
        'vivid natural ingredient palette — tomato red, herb green, citrus yellow, berry purple, spice orange, all at maximum natural saturation',
        'ingredient-centric color — background neutral, all color impact from raw ingredients themselves showing nature diversity and beauty',
      ],
      bokeh: [
        'no bokeh — f/8 keeping ingredient grouping fully sharp from near to far with complete texture and detail visibility',
        'sharp throughout — f/9 rendering every seed, leaf vein, and surface texture detail on all ingredients in composition',
        'full sharpness for ingredient detail — f/7.1 minimum ensuring texture appreciation on every raw element in frame',
      ],
      expression: [
        'raw ingredient perfection — peak ripeness, vivid color, surface moisture suggesting freshness, aromatic herb vibrancy, spice warmth visible',
        'ingredient character — each item showing its unique texture story: rough, smooth, glossy, matte, fuzzy, crisp, creating tactile variety',
        'market-fresh quality signals — dewdrops on berries, crisp snap on green beans, glossy skin on peppers, flour dust on fresh bread',
      ],
      pose: [
        'artful ingredient arrangement — scattered-but-intentional composition showing variety and abundance of raw materials in editorial grouping',
        'single hero ingredient centered with supporting elements surrounding — showcasing one star item with complementary ingredient context',
        'overhead ingredient flat-lay with geometric arrangement — organized display showing ingredient variety in visually satisfying pattern',
      ],
      action: [
        'ingredient in mid-preparation — being sliced, torn, or broken to reveal interior beauty: avocado halved, pomegranate opened, bread torn',
        'fresh ingredient being washed — water droplets on surface, stream of water catching light, freshness and cleanliness signal',
        'spice or herb being crushed or torn releasing aroma — visual cue of flavor activation through physical interaction',
      ],
      retouching: [
        'ingredient-focused processing — texture sharpness priority, natural colors at full vivid saturation, warm base, no creative color grading',
        'raw beauty retouching — minimal processing preserving natural ingredient appearance, warm tone maintained, selective sharpness on textures',
        'natural ingredient grade — warm balanced, color accuracy prioritized, texture detail preserved and enhanced, surface quality maintained',
      ],
      props: [
        'simple preparation tools — knife, mortar, grater at frame edge suggesting culinary use',
        'natural surface or basket suggesting market-fresh sourcing of ingredients',
        'small bowls or ramekins for spice and seasoning ingredient grouping',
      ],
    },
    {
      name: 'The Comfort Close-Up',
      background: [
        'warm homestyle surface — rustic wood, family kitchen counter, or cozy linen creating comfortable domestic food photography context',
        'casual warm surface — everyday kitchen table, wooden board, or simple clean counter for home-cooking comfort food appeal',
        'inviting domestic surface — warm and lived-in feeling, not studio-perfect, creating authenticity for comfort food photography',
      ],
      lighting: [
        'warm natural kitchen light — afternoon window glow creating golden highlights on comfort food, warm and homey feel',
        'soft warm overhead with window fill — bright enough for comfort food detail, warm enough for cozy domestic atmosphere',
        'natural home lighting — mixed warm sources creating authentic comfortable kitchen illumination without studio perfection',
      ],
      shadows: [
        'soft warm kitchen shadows — domestic and comfortable, not dramatic, supporting cozy homestyle food atmosphere',
        'gentle warm shadow from window direction — homey and natural, familiar kitchen-table lighting feel',
        'casual warm shadows — enough for dimension, warm enough for comfort, natural enough for authentic home cooking feel',
      ],
      colors: [
        'comfort food warmth — golden-brown crusts, warm gravy and sauce tones, deep stew richness, creamy mashed texture, autumn vegetable colors',
        'cozy homestyle palette — warm bread browns, butter golds, rich sauce ambers, cream whites, and deep savory tones throughout',
        'domestic warmth — everything warm-shifted for maximum comfort appeal: golden, amber, caramel, and rich brown food tones',
      ],
      bokeh: [
        'no bokeh — f/6.3 keeping comfort food detail sharp with warm kitchen background slightly soft for domestic context',
        'minimal softness — f/5.6 with sharp food and immediate setting, kitchen background naturally soft but recognizable as home',
        'comfort-food sharpness — f/7.1 keeping entire dish in focus showing every comforting texture and detail',
      ],
      expression: [
        'comfort food textures at maximum appeal — bubbling cheese, golden-brown crust, rich thick gravy, steaming mashed potatoes, melting butter',
        'home-cooking perfection — crispy edges, gooey centers, thick rich sauces, abundant portions, visible steam and warmth signals',
        'cozy food warmth — visible steam rising, butter melting into surface, cheese stretching, sauce bubbling, all signals of warm fresh comfort',
      ],
      pose: [
        'intimate close-up at 30 degrees filling frame with comfort food texture — tight crop showing steaming, bubbling, melting detail',
        'cozy 45-degree angle showing generous comfort food portion on warm plate — home-style abundance in frame',
        'eye-level showing comfort food height and generous serving — warm steam visible above, inviting viewer to dig in',
      ],
      action: [
        'spoon or fork lifting portion revealing stretchy cheese or thick sauce pull — the comforting first-bite moment',
        'ladle serving generous portion into warm bowl — scooping thick stew or soup with visible steam rising',
        'butter pat melting into surface of hot comfort food — golden pool spreading and soaking into warm surface',
      ],
      retouching: [
        'warm comfort processing — golden-shifted warmth, texture enhancement on crusts and surfaces, steam visibility enhanced, cozy atmosphere',
        'homestyle grade — warm natural processing, food textures sharpened for comfort appeal, warm shadow fill, domestic authenticity maintained',
        'comfort food aesthetic — warm rich processing with amber tone, texture pop on crusts and golden surfaces, steam enhanced, cozy feel',
      ],
      props: [
        'sturdy everyday plate or bowl showing homestyle serving context',
        'simple flatware and cloth napkin for domestic table setting',
        'bread roll or biscuit at plate edge for abundant comfort meal context',
      ],
    },
    {
      name: 'The Fresh and Light',
      background: [
        'bright clean white or light surface — airy and fresh feeling for healthy light food photography with warm minimal aesthetic',
        'light natural surface — pale wood, white marble, or clean stone creating bright fresh backdrop for healthy food styling',
        'minimal bright surface with soft warm tone — clean and health-forward aesthetic for salads, bowls, and fresh preparations',
      ],
      lighting: [
        'bright natural window light — high-key fresh illumination showing ingredient vibrancy and freshness at maximum with warm quality',
        'bright overhead soft light with warm window fill — airy and open for fresh healthy food photography with vivid color rendering',
        'soft bright side light creating gentle food dimension — light enough for fresh feel, directional enough for texture on vegetables and grains',
      ],
      shadows: [
        'minimal light shadows — airy bright aesthetic for fresh healthy food, shadows barely visible and warm-toned when present',
        'very soft gentle shadow from side light — subtle enough to avoid any heaviness while providing minimal food dimension',
        'bright open shadows lifted to maintain fresh airy quality — warm and light, supporting health-forward bright aesthetic',
      ],
      colors: [
        'fresh vivid palette — bright leafy greens, vivid berry and tomato reds, golden grain warmth, white dairy, and clean citrus yellows',
        'health-forward vibrancy — natural ingredient colors at full vivid saturation against bright clean backdrop, warm without heaviness',
        'bright fresh spectrum — every ingredient showing peak natural color vibrancy, greens crisp and vivid, grains golden warm, fruits bright',
      ],
      bokeh: [
        'no bokeh — f/8 keeping fresh ingredient details all sharp from near garnish to far bowl edge',
        'full sharpness — f/7.1 rendering every leaf, seed, grain, and garnish with crisp detail for fresh food appreciation',
        'complete depth of field — f/9 ensuring every fresh ingredient element is sharp and vivid in bright composition',
      ],
      expression: [
        'peak freshness signals — crisp lettuce showing crunch, tomato showing juicy cross-section, avocado showing creamy perfection, grains showing texture',
        'light and bright food vitality — dew-fresh herbs, glossy dressing on salad, grain bowl showing textural variety, citrus showing vivid zest',
        'healthy vibrancy — every ingredient at maximum fresh appeal, colors vivid and natural, textures crisp and alive, zero wilting or heaviness',
      ],
      pose: [
        'overhead showing colorful ingredient arrangement in bowl or plate — bright flat-lay optimized for showing fresh ingredient variety',
        '45-degree angle showing bowl depth and ingredient layering — fresh elements creating colorful visible strata in composition',
        'slight overhead at 60 degrees showing salad or grain bowl surface with ingredient details and dressing sheen visible',
      ],
      action: [
        'fresh dressing being drizzled over salad or bowl — light golden or herb-green stream adding finishing freshness',
        'lemon being squeezed over fresh dish — citrus juice droplets catching bright light as they fall toward food',
        'fresh herbs being torn and scattered over finished dish — green leaf fragments falling through bright light onto colorful bowl',
      ],
      retouching: [
        'bright fresh processing — high-key exposure, vivid green and fruit color enhancement, bright clean whites, airy lifted shadows, warm base',
        'fresh light grade — maximum brightness without blowing highlights, selective vivid color on fresh ingredients, warm but not heavy tone',
        'health-forward aesthetic — bright airy processing, natural ingredient colors at vivid peak, clean backgrounds, warm but light overall treatment',
      ],
      props: [
        'simple bright bowl or plate in white or natural material',
        'fresh lemon wedge and olive oil in small glass vessel',
        'wooden serving utensils and minimal fresh herb garnish accent',
      ],
    },
  ],
};
