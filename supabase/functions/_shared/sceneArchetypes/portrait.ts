import type { SceneArchetype } from '../creativeZoneSystem.ts';

export const PORTRAIT_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // =========================================================================
  // LINKEDIN — Professional authority, approachable confidence, clean framing
  // =========================================================================
  LINKEDIN: [
    {
      name: 'The Corner Office',
      background: [
        'floor-to-ceiling windows overlooking a city skyline at midday, muted glass reflections',
        'modern executive office with walnut desk and minimal decor, neutral tones',
        'sleek coworking lounge with concrete pillars and brushed-steel accents',
      ],
      lighting: [
        'large soft window light from camera-left, natural daylight color temperature 5600K',
        'dual softbox key-fill at 3:1 ratio, clean white balance',
        'overcast window wrap-around light, no harsh specular highlights',
      ],
      shadows: [
        'gentle shadow under jaw and camera-right cheekbone, soft falloff',
        'subtle loop shadow on nose camera-right, fill keeps shadow detail at 60%',
        'minimal shadows, near-flat lighting with slight modeling on brow ridge',
      ],
      colors: [
        'navy suit against warm taupe wall, desaturated earth tones',
        'charcoal and slate palette with a single muted blue accent',
        'cool grays with warm skin undertones preserved, no color cast',
      ],
      bokeh: [
        'sharp environment, background in focus at f/5.6 showing clean office geometry',
        'very slight depth separation at f/4, background legible but secondary',
        'no bokeh, full scene sharpness at f/8 emphasizing professional setting',
      ],
      expression: [
        'confident squinch — lower eyelid raised 20%, slight narrowing conveying focus, closed-mouth power smile with mentalis engaged',
        'direct authoritative gaze, relaxed jaw with masseter unclenched, subtle closed-lip smile with levator labii superioris barely activated',
        'approachable micro-smile — zygomaticus major at 30%, eyes engaged with slight orbicularis oculi contraction, brow relaxed',
      ],
      pose: [
        'shoulders angled 30 degrees to camera, chin slightly forward and down, head tilted 5 degrees',
        'seated leaning slightly forward with forearms on desk edge, torso open to camera, shot from eye level',
        'standing three-quarter turn, weight on back foot, hands clasped at waist level, camera at chest height',
      ],
      action: [
        'one hand resting on desk surface with fingers relaxed, other arm at side',
        'adjusting cuff link with deliberate calm gesture',
        'holding a leather portfolio at hip level, free hand gesturing subtly mid-sentence',
      ],
      retouching: [
        'skin texture fully preserved — pores visible, natural shine on T-zone kept, only stray hairs removed',
        'minimal frequency separation to even redness without losing texture, no skin smoothing',
        'color-correct under-eye circles by 30% without removing them, preserve all freckles and lines',
      ],
      styling: {
        subtle: 'Current outfit with improved fit and crisp lines, clean groomed nails, natural skin glow, no added accessories',
        balanced: 'Well-fitted navy or charcoal blazer, classic leather-strap watch, minimal stud earrings, natural professional makeup (even tone, groomed brows, nude lip), neat side-parted hair',
        intense: 'Premium tailored suit with visible fabric quality, designer chronograph, subtle cufflinks, polished editorial makeup (defined contour, brow lamination, lip color), salon-finish executive hair',
      },
    },
    {
      name: 'The Thought Leader',
      background: [
        'conference stage with soft blue uplighting and blurred audience silhouettes',
        'modern library wall with dark wood bookshelves and warm sconce lighting',
        'minimalist podcast studio with acoustic panels and a single desk microphone',
      ],
      lighting: [
        'Rembrandt lighting from 45-degree camera-left, warm key at 4800K with cool fill at 6000K',
        'soft overhead hair light plus key from camera-right, subtle rim separation',
        'broad lighting pattern, face turned toward the larger light source, even and flattering',
      ],
      shadows: [
        'defined Rembrandt triangle on far cheek, shadow edge medium-soft, fill at 40%',
        'split shadow along nose bridge, camera-right side 1.5 stops darker, dramatic but controlled',
        'soft shadow under brow ridge and jawline, no hard edges, fill at 70%',
      ],
      colors: [
        'deep teal backdrop with warm amber accents, skin tones naturally warm',
        'rich burgundy and dark wood tones, golden highlight on hair and shoulders',
        'monochromatic cool gray palette with selective warm tone on skin only',
      ],
      bokeh: [
        'sharp foreground subject, background stage lights rendered as soft geometric shapes at f/2.8',
        'environment fully sharp at f/7.1, bookshelves provide context and depth',
        'no bokeh, entire frame sharp with acoustic panel texture visible',
      ],
      expression: [
        'engaged squinch with lower eyelid tension, brow slightly furrowed in intellectual focus, mouth closed with slight asymmetric smile',
        'mid-speech expression — mouth slightly open, orbicularis oculi contracted showing conviction, jaw relaxed',
        'contemplative listening pose — lips together, slight head tilt, eyes focused with gentle crow\'s feet visible',
      ],
      pose: [
        'leaning forward from podium, hands gripping lectern edges, shoulders open and squared',
        'seated in leather armchair, legs crossed at ankle, one hand on armrest, torso angled 20 degrees',
        'standing with weight evenly distributed, one hand raised at chest level palm-up in explanatory gesture',
      ],
      action: [
        'gesturing with open palm at shoulder height, fingers together, mid-explanation',
        'holding reading glasses in one hand, tapping temple thoughtfully with earpiece',
        'turning a page of notes with deliberate composure, gaze directed at camera',
      ],
      retouching: [
        'preserve all expression lines — crow\'s feet and forehead lines are character, remove only blemishes under 2mm',
        'natural skin texture with visible pores, even out temporary redness only, keep all permanent features',
        'dodge/burn to enhance natural facial structure, no liquify, no frequency separation smoothing',
      ],
      styling: {
        subtle: 'Current outfit enhanced with crisp collar and clean lines, minimal grooming polish, no accessories added',
        balanced: 'Structured blazer over open-collar shirt, elegant slim watch, single-tone pocket square, refined natural makeup (smooth base, shaped brows, matte lip), neatly styled intellectual hair',
        intense: 'Designer suit with peak lapels and premium texture, statement glasses frames, luxury pen in breast pocket, editorial conference-ready makeup (contour-highlighted cheekbones, defined brows, rich lip), styled volume hair',
      },
    },
    {
      name: 'The Startup Visionary',
      background: [
        'open-plan tech office with exposed brick, whiteboards covered in diagrams, greenery on shelves',
        'rooftop terrace of a coworking space with city buildings and clear sky',
        'bright industrial loft with polished concrete floor, large south-facing windows, standing desks in background',
      ],
      lighting: [
        'abundant natural window light from behind-camera, bright and airy, no artificial fill needed',
        'golden hour rooftop light from camera-right, warm and directional, face fully lit',
        'large north-facing window light creating soft even illumination, white ceiling bounce fill',
      ],
      shadows: [
        'very soft shadows, almost flat lighting with subtle depth under chin and nose',
        'warm directional shadow camera-left, soft edge, fill from reflective building surface at 60%',
        'minimal shadow modeling, open shade quality, gentle gradient from lit to shadow side',
      ],
      colors: [
        'bright whites and natural wood tones, pops of green from plants, casual blue shirt',
        'warm golden palette from sunset, cool blue sky contrast, earth-toned casual wear',
        'clean white and concrete gray, skin warmth is the primary color, minimal saturation',
      ],
      bokeh: [
        'full sharpness at f/6.3, office environment in focus providing startup context',
        'sharp subject and railing, distant city slightly soft at f/4.5 for depth without blur',
        'no bokeh, entire loft space sharp at f/8, depth conveyed through geometry',
      ],
      expression: [
        'energetic Duchenne smile — orbicularis oculi fully engaged creating genuine eye crinkle, zygomaticus major pulling corners up, visible teeth',
        'confident closed-mouth grin, squinch with lower eyelid raised, slight head tilt conveying approachability',
        'relaxed open expression — jaw unclenched, brow smooth, gentle genuine smile with eyes bright and focused',
      ],
      pose: [
        'leaning against standing desk with arms loosely crossed, body angled 45 degrees, casual stance',
        'sitting on rooftop ledge with one foot up, elbow on knee, open torso facing camera',
        'walking toward camera mid-stride, hands in pockets, shoulders back, shot from waist-up',
      ],
      action: [
        'holding a coffee mug at chest level with both hands, steam rising',
        'pointing at a whiteboard diagram with one hand, looking back at camera over shoulder',
        'adjusting laptop on standing desk with one hand, other hand in pocket',
      ],
      retouching: [
        'keep all natural skin texture, remove only temporary blemishes, preserve under-eye shadows from real work hours',
        'no smoothing, color-correct any green or yellow color cast from surroundings, keep all freckles and moles',
        'minimal retouching — straighten collar if needed, remove sensor dust, skin untouched',
      ],
      styling: {
        subtle: 'Clean casual wear with improved fit, wrinkle-free tee or henley, natural grooming, no accessories added',
        balanced: 'Fitted smart-casual button-down with rolled sleeves, minimalist tech watch, simple leather bracelet, fresh natural makeup (hydrated skin, tidy brows), casually styled hair',
        intense: 'Premium merino knit or designer casual jacket, titanium frame glasses, smart ring, polished minimal makeup (even-tone base, defined brows, tinted balm), textured salon-styled hair',
      },
    },
    {
      name: 'The Boardroom Negotiator',
      background: [
        'long mahogany conference table with leather chairs, frosted glass partition walls',
        'modern glass-walled meeting room with city view, minimalist furniture',
        'high-rise boardroom with dark paneling, recessed lighting, and polished table surface',
      ],
      lighting: [
        'overhead recessed spots creating defined pools of light, key from window camera-left',
        'large window key light from behind-left, reflector fill from conference table surface',
        'soft overhead panel lighting with directional accent from window, controlled and even',
      ],
      shadows: [
        'defined shadow under brow and nose from overhead, fill from table bounce reduces harshness',
        'medium-contrast shadow camera-right, jawline defined, fill at 50% from table reflection',
        'controlled shadow modeling — loop pattern from overhead-left, shadow side at 1 stop under key',
      ],
      colors: [
        'dark charcoal suit against warm wood tones, muted gold accents from recessed lighting',
        'navy and white palette, cool glass reflections, warm skin tone contrast',
        'monochrome dark palette — black, charcoal, mahogany — with skin warmth as focal color',
      ],
      bokeh: [
        'sharp environment at f/5.6, conference room geometry visible and contextual',
        'slight depth at f/4, glass partitions and chairs soft but recognizable',
        'no bokeh, full sharpness at f/7.1, room authority visible in frame',
      ],
      expression: [
        'power squinch — lower eyelid firmly raised, direct unwavering gaze, jaw set with masseter slightly engaged, closed mouth',
        'controlled confidence — slight closed-lip smile, brow relaxed but eyes intense with narrowed focus',
        'diplomatic expression — orbicularis oculi gently engaged, soft approachable smile, chin level showing neither submission nor aggression',
      ],
      pose: [
        'seated at head of table, hands steepled on surface, shoulders square to camera, chin slightly forward',
        'standing at end of conference table with one hand resting on chair back, body open to camera',
        'leaning back in executive chair with one arm on armrest, other hand on table, shot from slightly below eye level',
      ],
      action: [
        'reviewing a document with pen in hand, gaze lifted to camera mid-read',
        'sliding a folder across table surface with one hand, composed deliberate gesture',
        'adjusting tie knot with one hand while holding direct eye contact with camera',
      ],
      retouching: [
        'preserve skin texture fully, remove stray beard hairs only, keep natural skin sheen',
        'minimal correction — even out temporary redness on nose and cheeks, zero smoothing, all lines preserved',
        'clean up collar and lapel wrinkles, skin completely untouched except dust and sensor artifacts',
      ],
      styling: {
        subtle: 'Current formal wear with straightened tie and pressed lapels, polished shoes visible, no added accessories',
        balanced: 'Tailored dark suit with crisp white shirt, silver or gold tie bar, classic dress watch, subtle professional makeup (matte base, clean brows, neutral lip), slicked-back or neatly parted hair',
        intense: 'Bespoke suit with hand-finished details, luxury chronograph, monogrammed cufflinks, power-red or deep-plum accent, editorial boardroom makeup (sharp contour, strong brow, statement lip), precision-cut hair',
      },
    },
    {
      name: 'The Creative Director',
      background: [
        'design studio with mood boards pinned on walls, drafting table, warm pendant lighting',
        'art gallery white cube space with a single large abstract painting, polished floor',
        'architecturally striking atrium with exposed steel beams and diffused skylight',
      ],
      lighting: [
        'warm tungsten pendant key from above-left at 3200K, cool daylight fill from window at 5500K, mixed temperature',
        'gallery track lighting as hair/rim light from above, soft ambient fill from white walls',
        'skylight diffusion from above creating soft overhead key, steel beam shadows providing pattern',
      ],
      shadows: [
        'warm directional shadows from pendant, medium-soft edge, cool fill shadow on opposite side creating color contrast',
        'subtle overhead shadow, white wall bounce eliminates hard shadows, gentle chin shadow only',
        'patterned shadow from steel beams adding visual interest, face in diffused skylight pocket',
      ],
      colors: [
        'warm amber and cool gray contrast, muted pastels from mood boards in background, black clothing',
        'white gallery walls with a burst of color from artwork, neutral clothing lets art pop',
        'industrial palette — brushed steel, concrete, glass — with a single bold accessory color',
      ],
      bokeh: [
        'sharp environment at f/5.6, mood boards legible showing creative context',
        'no bokeh, gallery space sharp at f/8, artwork visible as compositional element',
        'full sharpness, architectural lines and beams sharp throughout frame',
      ],
      expression: [
        'contemplative focus — slight squinch, one brow raised fractionally, closed-mouth half-smile suggesting creative thought',
        'warm genuine smile — Duchenne engagement with eye crinkle, relaxed jaw, head tilted 10 degrees in approachable curiosity',
        'intense creative gaze — eyes narrowed slightly, lips parted 2mm, brow furrowed in concentration, mid-idea expression',
      ],
      pose: [
        'perched on drafting stool, legs crossed, torso angled 40 degrees, one elbow on desk, chin resting on fist',
        'standing with arms crossed loosely, weight on one hip, body angled in S-curve, camera at eye level',
        'walking through atrium mid-stride, portfolio under arm, captured in three-quarter profile',
      ],
      action: [
        'holding a Pantone swatch fan at chest level, examining color with focused expression',
        'gesturing at artwork on wall with open hand, explaining composition',
        'sketching on a large pad with charcoal pencil, gaze lifted to camera mid-stroke',
      ],
      retouching: [
        'preserve all character — expression lines, under-eye texture, natural skin unevenness, remove only temporary blemishes',
        'no smoothing, keep paint smudges on hands if visible, authentic creative energy preserved',
        'color-grade for mixed lighting temperature, keep skin tone accurate, no beauty retouching',
      ],
      styling: {
        subtle: 'Current outfit enhanced with cleaner drape and fit, natural grooming, no accessories added',
        balanced: 'All-black ensemble with architectural cut, matte-black watch, single geometric ring, artistic makeup (graphic liner or bold brow), tousled intentional hair',
        intense: 'Designer avant-garde layering with visible brand details, statement eyewear, sculptural earrings, editorial creative makeup (bold lip or graphic eye), salon-textured directional hair',
      },
    },
    {
      name: 'The Industry Expert',
      background: [
        'university lecture hall with tiered seating and projector screen, academic setting',
        'professional TV studio interview set with two chairs, subtle branded backdrop',
        'medical or scientific lab environment with equipment and monitors, clean and technical',
      ],
      lighting: [
        'institutional overhead fluorescent corrected with window fill, balanced at 5000K',
        'three-point studio setup — key 45-degree camera-left, fill 30-degree camera-right, back rim light for separation',
        'cool overhead lab lighting with warm practical desk lamp providing face key',
      ],
      shadows: [
        'flat institutional lighting with minimal shadow, slight modeling from window fill',
        'classic TV shadow pattern — controlled key shadow, fill at 2:1 ratio, clean and broadcast-ready',
        'mixed shadow — cool overhead creates eye socket shadow, warm desk lamp fills from below-left',
      ],
      colors: [
        'academic neutrals — beige, cream, dark wood, with a burgundy or forest green accent',
        'broadcast palette — medium blue backdrop, gray suit, balanced and camera-friendly',
        'clinical whites and light blues, stainless steel accents, warm skin tone stands out',
      ],
      bokeh: [
        'sharp environment at f/5.6, lecture hall visible providing credibility context',
        'slight separation at f/4, studio set background soft but identifiable',
        'full sharpness at f/8, lab equipment visible adding expertise context',
      ],
      expression: [
        'authoritative calm — squinch with lower eyelid raised, steady gaze, closed mouth with slight upward curve, mentalis relaxed',
        'mid-explanation expression — mouth slightly open, brow raised in emphasis, eyes wide and engaging',
        'serious analytical focus — lips pressed gently together, slight frown of concentration, direct steady gaze',
      ],
      pose: [
        'standing at lectern with hands on edges, shoulders broad and open, head up, shot from audience perspective',
        'seated in interview chair, legs crossed, body angled 20 degrees, hands in lap, leaning slightly forward',
        'standing in lab coat with stethoscope or equipment visible, body squared, professional and grounded',
      ],
      action: [
        'pointing at a projected slide with one hand, looking at camera as if addressing audience',
        'holding a book or research paper at lap level, free hand gesturing to make a point',
        'examining a sample or screen with focused attention, pausing to look at camera',
      ],
      retouching: [
        'preserve all aging naturally — gray hair, crow\'s feet, forehead lines convey experience and authority',
        'correct any broadcast-unfriendly shine on forehead only, keep all other skin features intact',
        'no retouching beyond blemish removal, expertise is communicated through authentic appearance',
      ],
      styling: {
        subtle: 'Current professional attire with straightened collar and clean lines, natural presentation, no accessories added',
        balanced: 'Well-fitted blazer with pressed trousers, understated leather watch, subtle lapel pin, natural polished makeup (clean base, shaped brows), neatly combed authoritative hair',
        intense: 'Tailored power suit with academic scarf or heritage tie, premium reading glasses, engraved pen in pocket, refined editorial makeup (warm contour, defined brows, matte lip), precision-styled professional hair',
      },
    },
  ],

  // =========================================================================
  // DATING — Warmth, approachability, authentic attractiveness, inviting energy
  // =========================================================================
  DATING: [
    {
      name: 'The Golden Hour Walk',
      background: [
        'tree-lined park path in autumn with golden leaves on the ground, warm late afternoon',
        'Mediterranean cobblestone street with terracotta buildings and wrought-iron balconies',
        'wooden boardwalk along a calm lake with distant mountains, sunset approaching',
      ],
      lighting: [
        'golden hour sun at 15 degrees above horizon from camera-right, warm 3500K directional light',
        'dappled sunlight through tree canopy, warm patches on face and shoulders',
        'sunset backlight with natural bounce fill from boardwalk surface, rim light on hair',
      ],
      shadows: [
        'long warm shadows stretching behind subject, facial shadow soft and flattering from low sun angle',
        'organic dappled shadow pattern from leaves, face mostly lit with playful shadow accents',
        'backlit shadow on face filled by boardwalk bounce at 50%, warm rim separating from background',
      ],
      colors: [
        'golden amber, burnt orange, warm browns — autumn palette with warm skin glow',
        'terracotta, cream, olive green, warm golden light on skin',
        'soft peach sunset sky, cool blue-purple mountains, warm wood tones, golden skin highlights',
      ],
      bokeh: [
        'sharp environment at f/5.6, autumn leaves and path visible creating romantic context',
        'slight depth at f/4, street recedes into soft focus naturally, foreground sharp',
        'boardwalk and lake sharp, distant mountains naturally soft from atmospheric haze, no artificial bokeh',
      ],
      expression: [
        'warm Duchenne smile — orbicularis oculi fully contracted creating deep eye crinkle, zygomaticus major lifting cheeks, visible upper teeth, genuine joy',
        'playful smirk — one corner of mouth raised by zygomaticus major, lower eyelid slightly raised in flirtatious squinch, head tilted',
        'inviting soft gaze — eyes wide with gentle brow lift, lips parted in relaxed half-smile, vulnerability in expression',
      ],
      pose: [
        'mid-stride walking toward camera, hands in jacket pockets, shoulders relaxed, shot from slightly below eye level',
        'leaning against terracotta wall, one foot up, hips shifted, arms relaxed at sides, three-quarter angle',
        'sitting on boardwalk railing, one leg dangling, torso open, arms resting on rail, shot from eye level',
      ],
      action: [
        'pushing hair back from face with one hand, looking at camera with a caught-in-the-moment expression',
        'holding a gelato cone, mid-laugh, free hand gesturing casually',
        'skipping a stone across the lake surface, frozen mid-throw, glancing at camera',
      ],
      retouching: [
        'skin texture fully preserved — golden hour light enhances natural glow, keep all freckles amplified by sun, zero smoothing',
        'no retouching on skin, enhance warm tones from natural light, keep sunlit flyaway hairs for authenticity',
        'preserve sun-kissed redness on cheeks and nose, keep visible pores and laugh lines, only remove temporary blemishes',
      ],
      styling: {
        subtle: 'Clean natural outfit with improved fit, fresh skin with no added makeup, windswept hair left natural',
        balanced: 'Casual smart jacket or cardigan, simple leather bracelet, one delicate necklace, fresh natural makeup (warm blush, tinted lip balm, groomed brows), loose styled hair',
        intense: 'Stylish designer casual layers with quality textures, fine chain necklace, elegant wristwatch, polished warm makeup (bronzed glow, soft smoky lid, berry lip), windswept salon-styled hair',
      },
    },
    {
      name: 'The Cafe Rendezvous',
      background: [
        'cozy Parisian corner cafe with marble-top table, brass fixtures, and rain on windows',
        'sun-drenched brunch spot with exposed brick and hanging plants, morning light streaming in',
        'intimate wine bar with candlelit tables, dark wood interior, and ambient string lights',
      ],
      lighting: [
        'soft window light from camera-left mixed with warm interior tungsten, creating dual-temperature glow',
        'bright morning sun through cafe windows, strong directional key from behind-left',
        'warm candlelight from below-center combined with dim amber overhead, intimate and warm',
      ],
      shadows: [
        'gentle shadow modeling from window light, warm fill from interior lamps, shadow side at 1 stop under',
        'defined sun shadow camera-right with window frame patterns, bright and contrasty but flattering',
        'soft uplight shadows from candle reversing normal shadow pattern, mysterious and intimate',
      ],
      colors: [
        'cream marble, brass gold, deep green, warm ivory — Parisian palette with warm skin tones',
        'bright whites, warm wood, green plant accents, fresh morning color palette',
        'deep burgundy, warm amber, dark wood, candlelight gold on skin',
      ],
      bokeh: [
        'sharp table and immediate surroundings, rain on window sharp, distant street slightly soft at f/4',
        'full sharpness at f/6.3, cafe interior visible and contextual',
        'no artificial bokeh, string lights naturally render as small warm points at f/5.6',
      ],
      expression: [
        'inviting over-the-cup gaze — eyes bright and wide above coffee cup rim, Duchenne crinkle visible, slight blush on cheeks',
        'spontaneous genuine laugh — mouth open, eye crinkle deep, head tilted back slightly, completely unguarded',
        'thoughtful romantic gaze — soft focus in eyes, slight parting of lips, brow relaxed, chin resting on hand',
      ],
      pose: [
        'seated at cafe table, both hands wrapped around coffee cup at chin level, elbows on table, leaning forward',
        'sitting sideways in chair, one arm draped over backrest, body open to camera, relaxed and confident',
        'leaning forward across table, chin propped on interlaced fingers, intimate eye-level framing',
      ],
      action: [
        'lifting coffee cup to lips, eyes looking over rim directly at camera',
        'tearing a croissant apart, crumbs falling, caught mid-laugh at something off-camera',
        'swirling wine in glass, watching the liquid, about to look up at camera',
      ],
      retouching: [
        'preserve natural blush and warmth from environment, keep coffee-stained lip edge if visible, no skin smoothing',
        'color-correct any unflattering green cast from overhead, keep all skin texture and expression lines',
        'warm color grade to match candlelight, keep under-eye circles as they add intimacy and authenticity',
      ],
      styling: {
        subtle: 'Neat clean outfit, natural grooming with fresh face, no accessories added',
        balanced: 'Fitted knit or soft blouse, delicate pendant necklace, simple stud earrings, fresh cafe-date makeup (even-tone base, soft brow, tinted lip), casually tucked hair',
        intense: 'Premium casual separates with visible quality, layered fine jewelry (pendant plus bracelet), elegant watch, polished date-night makeup (highlighted cheekbones, defined eyes, warm lip color), styled loose waves',
      },
    },
    {
      name: 'The Rooftop at Dusk',
      background: [
        'urban rooftop terrace with city lights beginning to glow, deep blue twilight sky',
        'high-rise balcony overlooking a river with bridge lights, indigo to amber sky gradient',
        'rooftop garden with string lights and potted plants, last light of day in the west',
      ],
      lighting: [
        'blue hour ambient fill from sky at 7500K mixed with warm string lights at 2800K, dual temperature',
        'city light ambient fill from below, last warm sky glow from horizon as backlight',
        'warm string light key from above-left, cool twilight fill from open sky, magical mixed light',
      ],
      shadows: [
        'very soft shadows in blue hour ambient, slight warm-side modeling from string lights',
        'minimal shadows — ambient city fill is omnidirectional, gentle modeling from horizon glow',
        'warm shadow from string lights camera-right, cool blue fill from sky camera-left, color-contrasted shadows',
      ],
      colors: [
        'deep twilight blue, warm amber string lights, city orange glow, cool-to-warm skin transition',
        'indigo sky, golden bridge lights, river reflection silver, warm skin against cool background',
        'deep teal and amber palette, green from plants, warm light on skin contrasting cool sky',
      ],
      bokeh: [
        'subject and railing sharp, city lights in distance naturally soft as small warm orbs at f/4',
        'sharp foreground, bridge and river sharp, distant city naturally atmospheric',
        'sharp subject and string lights, background city at natural atmospheric softness, no artificial blur',
      ],
      expression: [
        'relaxed confident smile — zygomaticus major at 60%, eyes warm with gentle orbicularis contraction, jaw loose, head tilted slightly',
        'mysterious half-smile — one corner raised, eyes slightly narrowed in playful intrigue, looking slightly past camera',
        'warm open gaze — eyes wide reflecting city lights, brow lifted gently, genuine Duchenne smile with visible teeth',
      ],
      pose: [
        'leaning on rooftop railing with forearms, body angled toward camera, looking over shoulder',
        'standing with hands in pockets, weight on one hip, city panorama behind, shot from slightly below',
        'seated on rooftop bench with one knee up, arm resting on knee, relaxed and open, three-quarter angle',
      ],
      action: [
        'raising a cocktail glass at chest level, caught mid-toast, smiling at camera',
        'pointing at something in the city view with genuine excitement, looking at camera to share the moment',
        'adjusting a jacket collar against the evening chill, wind catching hair slightly',
      ],
      retouching: [
        'preserve natural skin texture, balance warm and cool tones on face accurately, keep windswept hair natural',
        'no smoothing, correct any blue color cast on skin from twilight, keep all features authentic',
        'enhance catchlights from city lights in eyes naturally, no retouching on skin, keep all character',
      ],
      styling: {
        subtle: 'Current evening outfit with improved fit, clean grooming, no accessories added',
        balanced: 'Smart casual with one standout piece (leather jacket or quality knit), simple watch, one ring, fresh evening makeup (subtle glow, soft eye definition), styled evening hair',
        intense: 'Designer evening casual with luxe textures, quality timepiece, layered rings, cocktail-hour makeup (warm contour, defined smoky eye, statement lip), salon-styled tousled waves',
      },
    },
    {
      name: 'The Weekend Market',
      background: [
        'outdoor farmers market with colorful produce stalls, canvas awnings, morning crowd',
        'vintage flea market with antique furniture and handmade crafts, string-light covered alley',
        'flower market with overflowing buckets of fresh blooms, stone paving, wrought-iron stalls',
      ],
      lighting: [
        'bright open shade under market awning, even diffused light with color bounce from produce',
        'mixed shade and sun patches, dappled light through canvas, warm reflected light from wood surfaces',
        'soft overcast morning light at 6000K, gentle and even, no harsh shadows',
      ],
      shadows: [
        'minimal shadow under awning shade, subtle color-reflected fill from bright produce',
        'patchy shadow from canvas cover, face in consistent shade pocket, background has sun/shadow mix',
        'very soft modeling only, overcast removes hard shadows, gentle gradient under chin',
      ],
      colors: [
        'vibrant produce colors — red tomatoes, yellow peppers, green herbs — against warm wood and canvas',
        'warm patina of vintage items, rust and cream, amber string lights, earthy casual clothing',
        'explosion of flower colors — pink peonies, white lilies, purple lavender — against stone gray and iron black',
      ],
      bokeh: [
        'full sharpness at f/7.1, market stalls and produce visible creating lifestyle context',
        'sharp environment at f/5.6, vintage items legible in background',
        'no bokeh, flower details sharp throughout, color and texture are the visual interest',
      ],
      expression: [
        'carefree genuine laugh — mouth open, Duchenne crinkle deep, nose slightly scrunched from laugh intensity, completely natural',
        'curious browsing expression — brow slightly raised, lips in soft O shape examining something, eyes bright with interest',
        'peaceful contentment — gentle closed-mouth smile, eyes relaxed, deep breath expression, present-moment awareness on face',
      ],
      pose: [
        'walking between market stalls, canvas bag on shoulder, body mid-turn toward camera, candid energy',
        'crouching to examine vintage items at low shelf, looking up at camera from below, playful angle',
        'standing among flower buckets, body surrounded by blooms, arms at sides, camera at eye level',
      ],
      action: [
        'smelling a bunch of fresh herbs held to nose, eyes closed with pleasure, gentle smile',
        'holding up a vintage find to show the camera, other hand on hip, excited discovery expression',
        'choosing a single flower from a bucket, fingertips on stem, looking at camera mid-selection',
      ],
      retouching: [
        'zero retouching on skin, market environment creates authentic lifestyle feel, keep sunscreen shine and natural flush',
        'preserve all casual imperfections — messy hair, rolled sleeves, untucked shirt edges',
        'no smoothing, keep natural rosy cheeks from walking, color-correct any unflattering awning color cast only',
      ],
      styling: {
        subtle: 'Clean relaxed outfit, natural fresh face, no accessories added, canvas bag as only prop',
        balanced: 'Casual linen or cotton layers, woven bracelet, simple hoop earrings, fresh dewy makeup (SPF glow, tinted brows, lip balm), messy-chic bun or loose hair',
        intense: 'Curated boho-chic with quality fabrics, layered bracelets, statement sunglasses on head, polished effortless makeup (golden highlighter, defined brows, warm nude lip), styled beachy waves',
      },
    },
    {
      name: 'The Bookshop Intellectual',
      background: [
        'independent bookshop with floor-to-ceiling shelves, rolling ladder, warm pendant lights',
        'vintage library reading room with leather armchairs, tall windows, and dark wood paneling',
        'cozy bookstore cafe corner with stacked books on table, mismatched cushions, and warm lamps',
      ],
      lighting: [
        'warm pendant light from above creating pool of light on subject, soft window fill from camera-left',
        'tall window key light from behind-right creating rim, overhead library lamp as fill',
        'warm table lamp at face level creating unconventional low-key lighting, supplemented by ambient overhead',
      ],
      shadows: [
        'warm pool of light fading to darker shelves, facial shadow soft from combined pendant and window',
        'dramatic rim light from window, face lit by overhead lamp fill, medium contrast',
        'intimate shadow pattern from low lamp, unusual upward modeling adding intrigue, overhead fill softens',
      ],
      colors: [
        'warm wood, leather brown, cream pages, amber lamp light, deep green accents',
        'dark mahogany, burgundy leather, golden window light, muted jewel tones',
        'cozy mismatched palette — mustard cushions, brown wood, cream and gold, warm and eclectic',
      ],
      bokeh: [
        'sharp bookshelves at f/5.6, book spines legible suggesting intellectual depth and curiosity',
        'full sharpness at f/7.1, library architecture and windows visible',
        'no artificial bokeh, sharp environment with depth from natural room geometry',
      ],
      expression: [
        'intrigued half-smile — one side of mouth raised, eyes narrowed slightly in intellectual interest, head tilted in curiosity',
        'warm inviting look — Duchenne smile with full eye crinkle, looking up from book, caught-reading expression',
        'playful knowing smirk — levator labii superioris on one side, lower eyelid raised, eyebrow cocked, witty energy',
      ],
      pose: [
        'leaning against bookshelf with shoulder, one foot crossed over other, open book held at hip level',
        'sunk into leather armchair, legs curled up, book in lap, looking up at camera over reading glasses',
        'sitting on floor between shelves, back against books, knees up, book resting on thighs',
      ],
      action: [
        'running finger along book spines on shelf, searching for a title, glancing at camera with a smile',
        'turning a page with deliberate care, looking up mid-sentence as if sharing a passage',
        'reaching for a high shelf book, stretching on tiptoe, looking at camera with amused determination',
      ],
      retouching: [
        'preserve reading glasses glare as natural detail, no skin retouching, keep warm lamp color cast on skin',
        'no smoothing, keep all character lines, correct any green cast from fluorescent overhead only',
        'authentic only — finger ink stains and paper cuts are character, preserve all natural skin features',
      ],
      styling: {
        subtle: 'Current casual outfit tidied up, reading glasses if present, natural grooming, no accessories added',
        balanced: 'Smart casual layers (cardigan or blazer over tee), slim watch, simple earrings, understated intellectual makeup (clean skin, shaped brows, nude lip), tucked-behind-ear hair',
        intense: 'Premium knitwear or tailored casual, designer optical glasses, vintage-inspired watch, refined literary makeup (soft eye contour, bold brow, muted berry lip), styled academic-chic hair',
      },
    },
    {
      name: 'The Beach at Sunrise',
      background: [
        'quiet beach at dawn with pink and orange sky, wet sand reflecting colors, gentle waves',
        'rocky coastline with tide pools and distant lighthouse, soft pastel sunrise over ocean',
        'tropical shore with palm tree silhouettes, aquamarine water, first light on white sand',
      ],
      lighting: [
        'soft pre-sunrise light at 4000K, pink and amber sky glow as diffused key from horizon',
        'early morning directional light from low sun camera-right, warm and gentle, long highlights on water',
        'first golden rays through palm fronds creating warm dappled light, cool sky fill',
      ],
      shadows: [
        'very long shadows from low sun angle, extremely soft edge in dawn light, minimal facial shadow',
        'gentle shadow camera-left from low sunrise, filled by sky ambient, soft and flattering',
        'dappled palm shadow on body, face in consistent warm light pocket, shadow adds tropical pattern',
      ],
      colors: [
        'dawn palette — rose pink, peach, soft gold, cool blue-gray water, warm sand tones',
        'pastel sunrise — lavender, coral, soft yellow, cool rocky grays, warm skin catching first light',
        'tropical dawn — aquamarine, white sand, palm green, golden light on tan skin',
      ],
      bokeh: [
        'sharp beach and ocean at f/7.1, sunrise sky gradients visible, no blur needed',
        'full sharpness at f/8, rocky coastline texture and tide pools all visible',
        'sharp palm trees and water, atmospheric haze naturally softens distant horizon',
      ],
      expression: [
        'peaceful morning calm — gentle closed-mouth smile, eyes slightly squinting from early light, complete relaxation in every facial muscle',
        'joyful sunrise gaze — Duchenne smile, face turned toward sun with eyes almost closed, warmth expression',
        'inviting playful look — wind-tousled hair across face, lower eyelid raised in flirtatious squinch, biting lower lip gently',
      ],
      pose: [
        'walking along waterline barefoot, pants rolled up, mid-stride with water around ankles, shot from hip level',
        'sitting on rocks facing ocean, knees drawn up, turning to look at camera over shoulder, three-quarter profile',
        'standing at water\'s edge facing camera, arms slightly out from body, wind in hair and clothes, relaxed open stance',
      ],
      action: [
        'collecting a shell from wet sand, crouching down, looking up at camera with found-treasure delight',
        'throwing arms wide to embrace the sunrise, face tilted up, captured mid-stretch',
        'splashing through shallow surf with bare feet, water droplets frozen mid-air, laughing',
      ],
      retouching: [
        'zero skin retouching, keep sand on feet and salt spray on skin, windswept hair is essential character',
        'preserve sun squint lines and genuine sunrise flush, no smoothing, keep all natural beach elements',
        'color-grade to enhance natural dawn tones without over-saturating, skin texture fully preserved with salt air glow',
      ],
      styling: {
        subtle: 'Clean beachwear with good fit, natural sun-kissed skin, no accessories, barefoot',
        balanced: 'Quality linen shirt or swimwear cover-up, simple waterproof bracelet, small hoop earrings, dewy beach makeup (SPF glow, tinted lip), salt-textured natural hair',
        intense: 'Resort-quality beachwear with designer details, anklet and layered bracelets, quality sunglasses perched on head, polished beach makeup (bronzer glow, waterproof mascara, coral lip), styled beachy waves',
      },
    },
  ],

  // =========================================================================
  // VACATION — Carefree joy, adventure energy, travel authenticity
  // =========================================================================
  VACATION: [
    {
      name: 'The Santorini Blue',
      background: [
        'white-washed Cycladic buildings with blue domes overlooking caldera, bright midday sun',
        'narrow cobblestone alley in Santorini with bougainvillea cascading over white walls',
        'infinity pool terrace overlooking the Aegean Sea, white loungers, blue sky meeting blue water',
      ],
      lighting: [
        'intense Mediterranean sun from above, white building bounce fill from all directions, very bright',
        'shaded alley light with bright wall bounce, cool shadow temperature against warm sun patches',
        'direct midday sun with strong white surface reflection fill, near-shadowless from bounce',
      ],
      shadows: [
        'hard overhead sun shadows softened by extreme wall bounce, short shadow under nose and chin',
        'cool blue-tinted shadows in alley, warm sun patches on edges, face in soft shade',
        'minimal shadows — white surfaces bounce light from every direction, gentle modeling only',
      ],
      colors: [
        'iconic Santorini palette — pure white, cobalt blue domes, deep Aegean blue, warm terracotta accents',
        'white walls, magenta bougainvillea, turquoise door accents, sun-warm skin tones',
        'white and azure blue dominating, pool aquamarine, golden tanned skin as warm counterpoint',
      ],
      bokeh: [
        'full sharpness at f/8, caldera view and blue domes visible — the location IS the content',
        'sharp alley and flowers at f/6.3, architectural detail important for travel context',
        'no bokeh, pool and sea view sharp, infinity edge and horizon all visible at f/7.1',
      ],
      expression: [
        'radiant carefree joy — full Duchenne smile, eyes crinkled from both happiness and bright sun, nose scrunched from laugh, completely unfiltered',
        'relaxed vacation contentment — gentle open smile, eyes relaxed and happy, sun-squint adding warmth, loose jaw',
        'wonder expression — mouth slightly open, eyes wide taking in the view, brow raised, genuine awe',
      ],
      pose: [
        'standing on caldera edge with arms relaxed at sides, body turned toward view, looking back at camera over shoulder',
        'walking down alley mid-stride, one hand trailing along white wall, relaxed wandering energy',
        'reclining on pool lounger propped on elbows, legs crossed at ankles, facing camera, sunglasses pushed up on head',
      ],
      action: [
        'spreading arms wide at caldera viewpoint in joyful gesture, wind catching dress or shirt',
        'smelling bougainvillea flower pulled down from wall, eyes closed in pleasure',
        'dipping feet in infinity pool edge, splashing water gently, looking at camera with lazy bliss',
      ],
      retouching: [
        'keep sun-kissed redness, tan lines, and natural sweat glow — these are vacation authenticity markers',
        'no smoothing, preserve sunscreen texture on skin if visible, keep all sun-response redness',
        'color-correct any extreme white-bounce overexposure on skin, keep all natural texture and imperfections',
      ],
      styling: {
        subtle: 'Current vacation outfit enhanced for the setting, natural sunscreen glow, no added accessories',
        balanced: 'Linen shirt or flowy dress in white or blue, straw hat, simple gold bracelet, SPF-healthy skin glow, fresh vacation makeup (bronzed cheeks, tinted lip), sun-dried natural hair',
        intense: 'Resort-chic designer outfit (flowing maxi or tailored linen), quality polarized sunglasses, layered gold jewelry, vacation-editorial makeup (golden highlight, warm contour, coral lip), styled windswept hair',
      },
    },
    {
      name: 'The Mountain Summit',
      background: [
        'alpine summit viewpoint with snow-capped peaks stretching to horizon, clear blue sky',
        'hiking trail through wildflower meadow with dramatic mountain backdrop, puffy cumulus clouds',
        'rocky mountain ridge at golden hour with valley fog below, dramatic altitude landscape',
      ],
      lighting: [
        'bright high-altitude sun with ultra-clear air, strong UV-rich daylight, extreme clarity',
        'open sun with cloud-filtered moments, variable light intensity, natural daylight at 5800K',
        'golden hour mountain light raking across ridgeline, warm directional key from camera-left',
      ],
      shadows: [
        'hard mountain sun shadow softened by thin atmosphere scatter, deep shadow on south face of peaks',
        'variable cloud shadows creating dramatic landscape light, face lit by open sky fill when clouds pass',
        'long golden shadows stretching across ridge, face warmly lit from side, shadow side filled by sky',
      ],
      colors: [
        'alpine palette — white snow, blue sky, gray granite, green pine below treeline, tan trail earth',
        'wildflower colors — purple lupine, yellow buttercup, red paintbrush — against green meadow and blue peaks',
        'golden hour amber on rock, cool blue shadows in valley, warm orange on skin, misty white valley fog',
      ],
      bokeh: [
        'full sharpness at f/8, mountain panorama is the entire point — every peak visible and sharp',
        'sharp throughout at f/7.1, wildflowers and mountains all visible for epic context',
        'no bokeh, ridge and valley sharp with natural atmospheric perspective on distant peaks',
      ],
      expression: [
        'triumphant summit joy — full open-mouth smile showing effort and achievement, eyes bright, forehead sweat visible, genuine pride',
        'peaceful altitude calm — gentle smile with eyes half-closed against bright sky, deep breath expression, contentment',
        'adventurous determination — jaw set, eyes focused on distance, slight closed-mouth grin of satisfaction, wind-weathered face',
      ],
      pose: [
        'standing at summit marker, arms raised in victory V, backpack on, legs wide and planted, shot from below',
        'sitting on trail-side rock, legs stretched out, leaning back on hands, face turned to sun',
        'standing on ridge with hiking poles, profile to camera, looking out over valley, heroic composition',
      ],
      action: [
        'planting a hiking pole at summit, mid-celebration, looking at camera with breathless joy',
        'pouring water from bottle over head to cool off, droplets catching golden light, laughing',
        'pointing at a distant peak for a travel companion, animated gesture, wind in hair',
      ],
      retouching: [
        'keep all adventure markers — sweat, flushed cheeks, windburn, messy hair, dusty clothes, sunscreen residue',
        'zero smoothing, altitude flush and UV redness are authentic, preserve every weathered detail',
        'no retouching on skin, keep all effort evidence, color-correct only for altitude blue color cast on shadows',
      ],
      styling: {
        subtle: 'Current hiking gear improved with proper layering, clean functional look, no accessories beyond gear',
        balanced: 'Quality technical jacket, sport watch or fitness tracker, UV-blocking sunglasses, SPF-protected skin with natural flush, tied-back functional hair',
        intense: 'Premium branded outdoor apparel with visible quality, advanced sport chronograph, performance sunglasses, altitude-glow skin with subtle SPF makeup (bronzed warmth, defined brows), adventure-styled hair under headband',
      },
    },
    {
      name: 'The Floating Market',
      background: [
        'Bangkok floating market with wooden boats laden with tropical fruit, canal water reflections',
        'Vietnamese river market with conical hats, silk lanterns, and wooden sampans',
        'Colombian market boat with bright tropical flowers, colorful building facades along the canal',
      ],
      lighting: [
        'dappled shade from market awnings and trees, bright sun on water creating reflective fill from below',
        'lantern-filtered light mixed with broken canopy sunlight, warm and colorful',
        'open shade under colorful awnings with strong reflected light from water surface and bright buildings',
      ],
      shadows: [
        'dappled shadow from market canopy, water reflection fill creating unusual bottom-up light, reduced shadow contrast',
        'soft patterned shadows from lanterns and bamboo structures, warm fill from silk diffusion',
        'canal-reflected light fills shadows from below, creating flat but warm illumination under awnings',
      ],
      colors: [
        'tropical market palette — mango yellow, papaya orange, rambutan red, water green, wood brown',
        'silk lantern colors — red, gold, turquoise — reflected in dark water, warm skin tones',
        'vibrant tropical flowers against primary-colored buildings, deep green canal water, warm golden skin',
      ],
      bokeh: [
        'sharp market scene at f/6.3, boats and produce visible — cultural context is essential',
        'full sharpness at f/7.1, lanterns and architecture all visible for travel storytelling',
        'no bokeh, colorful environment sharp throughout, depth from water and building recession',
      ],
      expression: [
        'delighted discovery — Duchenne smile with wide eyes, mouth open in amazement, brow raised in wonder, experiencing something new',
        'warm cultural connection — genuine smile directed at a vendor, eyes crinkled with gratitude, respectful joy',
        'carefree travel laugh — head tilted back, mouth open, full Duchenne engagement, completely in the moment',
      ],
      pose: [
        'leaning over boat edge examining produce, one hand steadying on boat rim, body dynamic and curious',
        'sitting cross-legged in wooden sampan, hands in lap holding a purchase, body open to camera',
        'standing on canal bridge looking down at boats, elbows on railing, turned toward camera, three-quarter angle',
      ],
      action: [
        'holding a tropical fruit up to nose, inhaling with closed eyes and a smile',
        'receiving a purchase from vendor hand-to-hand, both people smiling, authentic interaction',
        'photographing the market with phone, pausing to look at camera with excited I-can\'t-believe-this expression',
      ],
      retouching: [
        'keep humidity glow on skin, sweat at temples, natural tropical flush — authenticity over perfection',
        'no smoothing, preserve mosquito bites and travel tan lines, correct only extreme color casts from awnings',
        'keep all natural travel markers, color-grade to preserve vibrant market colors without over-saturating skin',
      ],
      styling: {
        subtle: 'Current travel outfit with cultural respect, natural humid-skin glow, no accessories added',
        balanced: 'Breathable linen or cotton layers, woven market bracelet, simple stud earrings, fresh tropical makeup (dewy base, tinted lip), pinned-back travel hair',
        intense: 'Curated travel wardrobe with quality natural fabrics, layered artisan jewelry from local markets, quality sunglasses, polished travel makeup (humidity-proof base, warm glow, defined brows), styled tropical updo',
      },
    },
    {
      name: 'The Desert Oasis',
      background: [
        'Saharan sand dunes at golden hour with rippled shadow patterns, endless golden horizon',
        'Moroccan desert camp with Berber tents, colorful carpets, and lanterns, dusk sky',
        'desert canyon with layered red rock walls, narrow slot with light beams from above',
      ],
      lighting: [
        'low desert sun creating extreme warm light at 3000K, long horizontal rays, golden intensity',
        'dusk ambient with warm lantern and campfire glow, deep blue sky above, mixed warm sources',
        'narrow light beam from slot canyon opening above, natural spotlight in shadow, extreme contrast',
      ],
      shadows: [
        'dramatic dune shadow patterns from low sun, face shadow side warm from sand bounce, hard edge softened by sand scatter',
        'campfire and lantern shadow play, multiple warm shadow directions, soft edges from diffuse sources',
        'extreme contrast — bright beam against deep canyon shadow, face partially lit with dramatic falloff',
      ],
      colors: [
        'golden monochrome — amber sand, golden light, warm skin, ochre and sienna tones throughout',
        'deep blue dusk sky, warm amber lanterns and fire, red and orange carpet patterns, warm skin in firelight',
        'red canyon rock, narrow blue sky above, warm light beam gold, skin warmly lit against cool shadows',
      ],
      bokeh: [
        'sharp dune textures at f/8, ripple patterns visible to horizon — scale and texture matter',
        'sharp camp foreground, soft dusk mountains at natural distance, campfire sparks sharp',
        'full sharpness at f/7.1, canyon wall texture and light beams all visible',
      ],
      expression: [
        'awestruck wonder — mouth slightly open, eyes wide reflecting golden light, brow raised, overwhelmed by beauty',
        'warm fireside contentment — gentle Duchenne smile, eyes relaxed and warm in firelight, peaceful and present',
        'adventurous thrill — slight wild grin, eyes bright with excitement, jaw relaxed, hair wind-tousled, exploration energy',
      ],
      pose: [
        'standing on dune crest, silhouette partially visible, body angled with arms slightly out for balance, wind in clothing',
        'seated on carpet at camp, legs crossed, hands wrapped around tea glass, body angled toward fire',
        'looking up at light beam in canyon, chin raised, chest open, arms at sides, shot from below',
      ],
      action: [
        'letting sand pour through fingers, caught in golden light, contemplative gesture',
        'pouring mint tea from traditional pot, steam catching lantern light, focused on the ritual',
        'touching canyon wall with one hand, tracing texture, other hand holding hat against wind',
      ],
      retouching: [
        'keep sand on skin, sunburn, dried sweat, dust in hair — desert authenticity is irreplaceable',
        'no smoothing, preserve campfire warmth on skin accurately, keep all wind and sun effects',
        'preserve dramatic contrast, no lifting shadows artificially, keep authentic canyon light and dust particles in beam',
      ],
      styling: {
        subtle: 'Current desert outfit with proper sun protection, natural wind-weathered look, no accessories beyond scarf',
        balanced: 'Quality desert layers in earth tones, woven leather bracelet, simple earrings, SPF-protected skin with desert glow, loose headscarf or styled hair',
        intense: 'Premium desert-chic outfit (tailored safari jacket or flowing desert dress), gold cuff bracelet, artisan earrings, editorial desert makeup (warm bronze, defined brows, terracotta lip), styled desert-wave hair',
      },
    },
    {
      name: 'The Jungle Explorer',
      background: [
        'dense tropical rainforest with hanging vines and massive fern fronds, misty canopy above',
        'jungle waterfall cascading into a turquoise pool, wet rocks and tropical vegetation',
        'elevated jungle canopy walkway with suspension bridge, treetop view through mist',
      ],
      lighting: [
        'filtered green-tinted canopy light with occasional sun shafts breaking through, humid diffusion',
        'waterfall mist diffusion creating soft even light, occasional rainbow prisms in spray',
        'bright open sky above canopy, green filtered light below, mixed zones along walkway',
      ],
      shadows: [
        'deep green-tinted shadows everywhere, face lit by canopy gap creating natural spotlight, heavy shade',
        'very soft shadows in waterfall mist, near-flat lighting with subtle modeling from spray diffusion',
        'alternating sharp canopy gaps and deep shade along walkway, face positioned in light pocket',
      ],
      colors: [
        'deep emerald green, moss and fern variations, dark brown bark, occasional flower bursts of red or orange',
        'turquoise pool, white waterfall foam, wet black rock, vibrant green ferns, rainbow spectrum in mist',
        'canopy green palette from above, mist white, gray suspension cables, warm skin against cool green',
      ],
      bokeh: [
        'sharp foreground ferns and vines at f/5.6, forest depth naturally recedes into mist',
        'sharp waterfall and pool at f/7.1, spray and vegetation all visible for adventure context',
        'no artificial bokeh, natural atmospheric mist creates depth, walkway and trees all sharp',
      ],
      expression: [
        'childlike wonder — mouth open, eyes wide scanning upward at canopy, brow raised high, pure amazement expression',
        'refreshed euphoria — full Duchenne smile after waterfall splash, water droplets on face, eyes squinting with joy',
        'calm adventure confidence — steady gaze forward, slight closed-mouth smile, jaw set but relaxed, explorer composure',
      ],
      pose: [
        'pushing through hanging vines with one arm, body mid-stride, other arm at side, dynamic forward motion',
        'standing at pool edge, hands on hips, chest out, head tilted up toward waterfall, heroic explorer stance',
        'walking across suspension bridge mid-stride, one hand on cable, body angled, shot from ahead on walkway',
      ],
      action: [
        'catching a large leaf falling from canopy, arm outstretched, watching it with curiosity',
        'splashing into waterfall pool with arms raised, water exploding around legs, ecstatic expression',
        'checking a trail map while standing on walkway, looking up from map to camera with excited grin',
      ],
      retouching: [
        'keep insect bites, leaf debris in hair, sweat, mud on boots — jungle authenticity essential',
        'preserve wet skin and water droplets, no smoothing, keep spray-misted hair and natural flush',
        'correct green color cast on skin from canopy filter, keep all natural adventure markers intact',
      ],
      styling: {
        subtle: 'Functional jungle wear with proper coverage, natural humidity glow, no accessories beyond essentials',
        balanced: 'Quality outdoor shirt with sleeves rolled, waterproof watch, bug-repellent bracelet, minimal jungle-proof makeup (tinted moisturizer, groomed brows), practical ponytail or braid',
        intense: 'Premium adventure brand outfit with convertible pieces, rugged chronograph watch, bandana accessory, polished adventure makeup (waterproof base, warm bronze, defined brows), styled explorer braid or textured updo',
      },
    },
    {
      name: 'The Coastal Village',
      background: [
        'colorful Mediterranean fishing village with painted boats and nets, harbor at golden hour',
        'Cinque Terre-style stacked pastel houses cascading down to the sea, bright afternoon',
        'Greek island port town with whitewashed steps, blue shutters, and cats lounging in sun',
      ],
      lighting: [
        'low golden hour sun reflecting off harbor water, warm directional key from camera-right with water bounce fill',
        'bright Mediterranean afternoon sun, strong overhead with colorful building bounce fill',
        'warm late afternoon sun raking across whitewashed steps, strong reflected fill from white surfaces',
      ],
      shadows: [
        'long golden shadows from harbor structures, water reflection fill reduces shadow density, warm overall',
        'hard midday shadows softened by colorful building bounce, shadow color tinted by nearby painted walls',
        'white surface bounce eliminates most shadows, gentle step-shadow pattern adds depth, very bright and open',
      ],
      colors: [
        'fishing village palette — blue boats, orange nets, terracotta roofs, teal water, warm wood docks',
        'pastel house colors — salmon pink, lemon yellow, seafoam green, lavender — against blue sea and sky',
        'white and cobalt blue dominant, terracotta pots, green shutters, warm golden afternoon skin tones',
      ],
      bokeh: [
        'sharp harbor scene at f/7.1, boats and village visible — travel storytelling needs context',
        'full sharpness at f/8, colorful house facades all visible and sharp',
        'no bokeh, steps and architecture sharp throughout, cats and details all visible for charm',
      ],
      expression: [
        'relaxed travel contentment — gentle Duchenne smile, eyes warm and slightly squinting from sun, completely at ease',
        'excited exploration — bright open smile, eyes wide taking in colorful surroundings, animated joy',
        'contemplative traveler — soft half-smile, eyes gazing at something beautiful off-camera, peaceful absorption',
      ],
      pose: [
        'sitting on harbor wall with legs dangling, hands on wall edge, body open to camera, casual and free',
        'climbing colorful steps mid-stride, one hand on railing, looking back at camera, dynamic upward motion',
        'leaning in doorway of blue-shuttered building, one foot crossed over other, arms folded loosely, at home in the world',
      ],
      action: [
        'tossing bread to harbor seagulls, arm extended, watching the birds with a delighted expression',
        'holding a local ice cream cone, taking a bite, looking at camera with vacation-mode happiness',
        'petting a local cat curled on a step, crouching down, looking up at camera with tender amusement',
      ],
      retouching: [
        'keep salt-air texture on skin, sun-flushed cheeks, windswept hair — coastal vacation markers',
        'no smoothing, preserve natural perspiration glow, correct only extreme color casts from neon-painted walls',
        'keep all authentic travel details — sunglasses tan lines, hat-hair, natural skin imperfections',
      ],
      styling: {
        subtle: 'Clean vacation casual, natural salt-air skin, no accessories added, sandals or barefoot',
        balanced: 'Light linen layers in coastal colors, simple rope bracelet, small hoop earrings, fresh coastal makeup (sun-kissed glow, tinted lip), windswept natural hair',
        intense: 'Mediterranean-inspired designer resort wear, quality sunglasses, layered gold and shell jewelry, polished coastal makeup (bronzed highlight, soft smoky eye, warm lip), salon-quality beachy waves',
      },
    },
  ],

  // =========================================================================
  // WEDDING — Emotional depth, tender connection, timeless elegance
  // =========================================================================
  WEDDING: [
    {
      name: 'The First Look',
      background: [
        'garden courtyard with stone archway and climbing roses, soft morning light, private setting',
        'grand staircase in a historic estate, marble balustrade, tall windows with sheer curtains',
        'rustic barn entrance with double doors open to a flower-lined path, warm wood and greenery',
      ],
      lighting: [
        'soft diffused morning light filtering through garden canopy, gentle and even, 5500K natural',
        'window light streaming through sheer curtains creating glowing diffusion, warm and ethereal',
        'barn door backlight with green foliage bounce fill, rim light separating from dark interior',
      ],
      shadows: [
        'minimal garden shade shadows, rose-tinted bounce from flowers, nearly shadowless and flattering',
        'sheer curtain diffusion eliminates hard shadows, gentle modeling from directional window, luminous',
        'strong backlight shadow on face filled by green-gold foliage bounce, medium contrast with warmth',
      ],
      colors: [
        'garden palette — blush pink roses, sage green leaves, warm stone, cream clothing, soft gold light',
        'estate elegance — marble white, gold accents, warm window amber, ivory and champagne tones',
        'rustic warmth — honey wood, deep green foliage, wildflower pastels, warm earth, cream and lace',
      ],
      bokeh: [
        'subject and archway sharp at f/4.5, garden beyond slightly soft for dreamy depth, roses sharp',
        'sharp subject, staircase sharp, far window slightly soft for luminous glow, no excessive blur',
        'no heavy bokeh, barn and flowers sharp at f/5.6, environment tells the story of the venue',
      ],
      expression: [
        'tender emotional overwhelm — eyes glistening with tears, Duchenne smile trembling with emotion, hand covering mouth in surprise',
        'loving gaze of recognition — soft focus in eyes, lower lip caught between teeth, brow lifted, slow exhale expression',
        'joyful emotional release — full genuine laugh through tears, orbicularis oculi deeply contracted, nose crinkled, pure raw happiness',
      ],
      pose: [
        'turning to see partner for first time, mid-rotation, hands clasped at chest, body language of revelation',
        'standing at top of staircase, one hand on balustrade, body turned three-quarter, looking down toward camera',
        'walking through barn doors into light, arms at sides, face lifted to the warmth, emerging into the day',
      ],
      action: [
        'reaching out with one hand toward partner off-camera, fingers extended with longing',
        'wiping a tear with one finger while laughing, other hand pressed to heart',
        'holding bouquet loosely in one hand, other hand adjusting veil or hair, caught in intimate preparation',
      ],
      retouching: [
        'preserve tears and emotional flush — these are the story, remove only stray makeup smudges that aren\'t emotional',
        'keep natural skin texture, preserve emotion lines around eyes and mouth, zero smoothing on cry-laugh expression',
        'color-grade for timeless warmth without vintage filter, keep authentic skin tones, tears should catch light naturally',
      ],
      styling: {
        subtle: 'Current formal attire with smoothed fit, natural grooming, understated elegance with no added accessories',
        balanced: 'Pressed formal suit or elegant dress, classic pearl or diamond studs, simple bracelet or cufflinks, soft bridal-style makeup (even base, warm blush, nude lip), neatly styled formal hair',
        intense: 'Premium formal wear with visible fabric quality, coordinated jewelry set (earrings, bracelet, necklace or cufflinks and pocket square), editorial bridal makeup (luminous contour, defined eyes, petal-pink lip), salon updo or sculpted waves',
      },
    },
    {
      name: 'The Golden Vows',
      background: [
        'outdoor ceremony arch draped in eucalyptus and white roses, sunset-lit garden with rows of chairs',
        'clifftop ceremony site overlooking the ocean, simple altar with flowing white fabric, golden horizon',
        'vineyard ceremony aisle between rows of grapevines, rustic wooden arch, Tuscan hills in distance',
      ],
      lighting: [
        'golden hour backlight from setting sun, warm rim light on hair and shoulders, face lit by gold-reflected ground fill',
        'low sun over ocean creating intense warm backlight, cliffside bounce fill, heavenly glow',
        'late afternoon Tuscan light, warm and directional from camera-right, vineyard providing green bounce',
      ],
      shadows: [
        'backlit shadow on face softened by warm ground bounce, golden rim creating separation, shadow warm-toned',
        'ocean backlight shadow filled by cliff-reflected warm light, ethereal quality with soft shadow edges',
        'gentle directional shadow camera-left from afternoon sun, green vineyard bounce adds warmth to shadow',
      ],
      colors: [
        'sunset ceremony palette — gold, blush pink, eucalyptus sage, white roses, warm amber light on skin',
        'ocean sunset palette — deep coral, soft gold, sea blue, white fabric glowing in backlight',
        'Tuscan palette — gold sunlight, vineyard green, warm terracotta, lavender hills, olive and honey tones',
      ],
      bokeh: [
        'sharp subject and arch, ceremony chairs slightly soft, distant garden naturally receding at f/4',
        'subject and altar sharp, ocean and horizon sharp — the vista is part of the vow context, f/5.6',
        'sharp subject and arch, vineyard rows creating natural leading lines, Tuscan hills at atmospheric softness',
      ],
      expression: [
        'vow-saying intensity — eyes locked on partner with glistening tears, lips trembling with words, every muscle expressing devotion',
        'listening-to-vows expression — lower lip quivering, eyes wide and bright with unshed tears, soft smile breaking through',
        'post-vow elation — enormous Duchenne smile, tears streaming, laughing and crying simultaneously, utter joy',
      ],
      pose: [
        'standing at altar facing partner, hands held together between them, body turned to three-quarter, shot from guest perspective',
        'standing at cliff edge side by side, turned toward each other, wind catching veil or jacket, dramatic profile',
        'walking back down aisle together, linked arms, triumphant stride, faces turned toward each other, shot from end of aisle',
      ],
      action: [
        'placing ring on partner\'s finger, both hands visible, gentle trembling hands showing real emotion',
        'wiping tears from partner\'s cheek with thumb, tender caretaking gesture, own eyes welling',
        'throwing head back in celebratory joy, arms raised, walking down aisle, petals frozen mid-air',
      ],
      retouching: [
        'preserve all emotional evidence — tears, flushed cheeks, smudged mascara if present — these tell the story',
        'no skin smoothing, keep natural golden hour glow, preserve every laugh line and emotional crinkle',
        'timeless color grade — warm and rich without trendy filters, skin tones accurate under golden light',
      ],
      styling: {
        subtle: 'Ceremony attire with clean lines, minimal intervention, natural emotional flush as the beauty',
        balanced: 'Elegant ceremony outfit with refined details, classic wedding band visible, simple stud earrings or boutonniere, soft golden-hour bridal makeup (warm glow, gentle eye, rosy lip), windswept ceremony hair',
        intense: 'Couture ceremony attire with exquisite detail, heirloom jewelry set, statement veil or headpiece, full editorial bridal makeup (even-tone base, contour-highlighted cheeks, romantic eye, rich lip), salon-crafted ceremony hair',
      },
    },
    {
      name: 'The Candlelit Reception',
      background: [
        'long banquet table with candelabras, white flowers, crystal glasses, barn interior with string lights',
        'ornate ballroom with crystal chandelier, marble floor, candlelit centerpieces, tall mirrors',
        'garden tent reception with draped fabric ceiling, hundreds of candles, flower garlands',
      ],
      lighting: [
        'warm candlelight at 2500K as primary key, supplemented by overhead string lights, intimate amber glow',
        'chandelier overhead light plus candle table light, creating dual warm sources, crystal reflections sparkling',
        'diffused tent lighting with concentrated candle warmth at face level, even ambient with intimate pools',
      ],
      shadows: [
        'multiple soft shadows from many candle sources, warm omnidirectional fill, romantic low-light ambience',
        'chandelier creating gentle overhead shadow, candle uplight softening under-eye and chin shadow, flattering combination',
        'tent fabric diffuses overhead, candles provide warm directional modeling, shadows soft and warm throughout',
      ],
      colors: [
        'candlelit warmth — amber gold, cream white, crystal sparkle, deep burgundy wine accents, warm skin glow',
        'ballroom elegance — champagne gold, marble cream, crystal rainbow refractions, deep forest green accents',
        'garden tent romance — ivory fabric, golden candle glow, pink and white flowers, green garland accents',
      ],
      bokeh: [
        'subject sharp, candles and string lights naturally render as warm orbs at f/2.8 — this is natural not artificial bokeh',
        'sharp subject, chandelier crystal naturally sparkles, distant mirrors create depth naturally',
        'subject and immediate table sharp, distant candles becoming warm glow points at f/3.5 naturally',
      ],
      expression: [
        'toast-giving emotion — eyes bright with tears and joy, Duchenne smile full, looking at crowd with love and gratitude',
        'first-dance tenderness — soft loving gaze at partner, slight closed-mouth smile, eyes glistening, complete presence',
        'mid-celebration euphoria — head thrown back laughing, eyes closed with joy, full open-mouth smile, champagne fizz energy',
      ],
      pose: [
        'standing at head of table with champagne glass raised, body facing guests, one hand on partner\'s shoulder',
        'in dance hold, bodies close, one hand on partner\'s shoulder, other clasped, mid-turn on dance floor',
        'seated at sweetheart table, leaning into partner, heads touching, turned toward camera, intimate closeness',
      ],
      action: [
        'clinking champagne glasses with partner, both looking at each other, golden bubbles visible in crystal',
        'spinning partner on dance floor, arms extended, dress or jacket in motion, frozen mid-twirl',
        'cutting wedding cake together, hands overlapping on knife, looking at each other with amused concentration',
      ],
      retouching: [
        'preserve candle glow on skin accurately, keep natural warmth and sheen, no smoothing, maintain atmospheric warmth',
        'keep champagne-flushed cheeks and joyful exhaustion — reception energy is authentic, remove nothing emotional',
        'color-correct candlelight to be warm but not orange, preserve skin texture, keep all expression lines and real fatigue',
      ],
      styling: {
        subtle: 'Reception attire with straightened lines, natural candlelit glow on skin, no accessories added',
        balanced: 'Elegant reception outfit, pearl or crystal drop earrings, slim bracelet, warm reception makeup (soft glow matching candlelight, rosy cheeks, warm lip), elegant updo or styled waves',
        intense: 'Glamorous reception gown or tailored tuxedo, full jewelry suite (statement earrings, bracelet, ring), editorial reception makeup (highlighted cheekbones, smoky eye for evening, bold lip), red-carpet-ready sculpted hair',
      },
    },
    {
      name: 'The Bridal Suite',
      background: [
        'elegant hotel suite with floor-length mirror, morning light through lace curtains, vanity table with flowers',
        'historic dressing room with ornate gilt mirror, velvet chaise lounge, tall windows with soft drapes',
        'minimalist bridal suite with white walls, large round mirror, single dramatic flower arrangement',
      ],
      lighting: [
        'soft morning window light through lace curtains, creating delicate pattern light on skin, 5500K diffused',
        'tall window key from camera-left, velvet furniture absorbing and not bouncing, moody directional light',
        'clean north-facing window light, white walls providing even fill, simple and flattering',
      ],
      shadows: [
        'lace curtain pattern shadows on skin and dress, delicate and romantic, main shadow soft and even',
        'moody directional shadow with minimal fill, dramatic and editorial, dark velvet deepening shadow side',
        'very gentle modeling from directional window, white walls keep shadows open and luminous',
      ],
      colors: [
        'bridal preparation palette — ivory lace, blush flowers, warm wood vanity, golden morning light, white fabric',
        'rich editorial palette — deep velvet burgundy or emerald, gilt gold, cream skin, dramatic contrast',
        'clean minimal palette — pure white, single flower color accent, natural skin tones, light and airy',
      ],
      bokeh: [
        'sharp subject and mirror reflection, lace curtain texture sharp as compositional element, f/4.5',
        'sharp subject, velvet texture visible, mirror reflecting scene, no artificial blur at f/5.6',
        'full sharpness at f/6.3, minimalist room needs no blur — simplicity is the aesthetic',
      ],
      expression: [
        'private quiet anticipation — gentle closed-mouth smile, eyes looking down at hands or detail, inner joy showing, intimate moment',
        'mirror reflection gaze — looking at own reflection with soft disbelief, brow slightly raised, wondering expression, eyes glistening',
        'serene deep breath — eyes closed, slight smile, face muscles relaxed, a moment of centered calm before the ceremony',
      ],
      pose: [
        'standing before mirror with back partially to camera, face visible in reflection, hands adjusting earring or veil',
        'seated on chaise lounge edge, knees together, hands in lap, back straight, looking over shoulder at camera',
        'standing in center of room with arms relaxed at sides, full-length view, face turned toward window light',
      ],
      action: [
        'clasping a necklace behind neck, chin lifted, looking in mirror, delicate hand positioning',
        'buttoning a cuff or adjusting a boutonniere, focused concentration on the detail, precise fingers',
        'holding a handwritten letter or note, reading with tears forming, other hand pressed to collarbone',
      ],
      retouching: [
        'preserve morning skin — natural, no foundation smoothing, real texture, only remove sleep marks on skin if distracting',
        'keep genuine emotion on face, preserve any tears or flushed skin, no beauty retouching, authenticity is everything',
        'minimal — correct only color cast from colored walls, skin and features completely natural and untouched',
      ],
      styling: {
        subtle: 'Current preparation attire (robe or getting-ready outfit), natural fresh-from-sleep beauty, no accessories yet',
        balanced: 'Silk robe or preparation outfit, one piece of wedding jewelry being tried on, soft getting-ready makeup in progress (primer glow, shaped brows, lip balm), half-styled hair',
        intense: 'Luxury bridal robe with monogram, complete jewelry laid out nearby, full bridal makeup completed (refined even-tone base, contour makeup, bridal eye, perfect lip), fully styled bridal hair with accessories',
      },
    },
    {
      name: 'The Garden Portraits',
      background: [
        'formal English garden with sculpted hedges, rose arches, and a gravel path, afternoon light',
        'wisteria-covered pergola with cascading purple blooms, stone pillars, dappled shade',
        'wildflower meadow with waist-high grasses and mixed blooms, distant tree line, open sky',
      ],
      lighting: [
        'afternoon sun filtered through garden canopy, warm directional key with green-bounced fill',
        'dappled pergola light through wisteria, purple-tinted shade with warm sun patches, painterly',
        'open sky overhead lighting in meadow, golden backlight from low sun, face lit by sky fill',
      ],
      shadows: [
        'garden tree shadow creating soft modeling, green fill bounce from hedges, warm and organic',
        'wisteria dapple pattern on skin and clothing, face positioned in consistent light pocket between shadow patches',
        'minimal shadow in open meadow, slight backlight shadow on face filled by broad sky, wildflowers catching light',
      ],
      colors: [
        'English garden — deep green hedge, pink and red roses, gravel cream, warm golden light on formal attire',
        'wisteria palette — cascading purple, sage green leaves, warm stone pillar, ivory clothing against purple',
        'wildflower meadow — mixed bloom colors in soft focus, green grasses, blue sky, warm skin catching golden backlight',
      ],
      bokeh: [
        'sharp subject and garden architecture, roses sharp, distant garden slightly soft at f/4.5, natural depth',
        'sharp subject, wisteria blooms sharp above, background through pergola slightly soft at f/4, natural framing',
        'subject sharp, immediate wildflowers sharp, meadow naturally falls soft at distance, atmospheric depth',
      ],
      expression: [
        'radiant bridal/groom joy — full Duchenne smile, every expression muscle engaged, genuine eruption of happiness, eyes sparkling',
        'softly romantic — gentle closed-mouth smile, eyes looking slightly off-camera as if at partner, tender private moment expression',
        'free-spirited elation — laughing with head tilted back, eyes closed in pure joy, arms might be moving, unselfconscious',
      ],
      pose: [
        'walking along garden path arm-in-arm with partner, mid-stride, looking at each other, captured from ahead',
        'standing under wisteria arch, hand on stone pillar, body in elegant S-curve, looking at camera, timeless portrait pose',
        'running through meadow, hand reaching back for partner, looking over shoulder with joy, dress or jacket flowing',
      ],
      action: [
        'adjusting partner\'s boutonniere or hair flower, intimate caring gesture, faces close together',
        'holding bouquet at waist level with both hands, a petal falling in the breeze, catching the light',
        'spinning in meadow with arms out, dress or jacket catching wind, flowers swirling, captured mid-rotation',
      ],
      retouching: [
        'preserve pollen on clothing, wind-moved hair, natural garden setting imperfections',
        'no skin smoothing, keep real skin texture under natural light, enhance only the natural golden warmth',
        'correct any unflattering green color cast from heavy foliage bounce, keep all emotional and natural skin features',
      ],
      styling: {
        subtle: 'Wedding attire with natural garden-fresh look, windswept and real, minimal intervention',
        balanced: 'Formal garden wedding outfit, delicate floral-inspired earrings, simple chain bracelet, fresh natural garden makeup (dewy base, soft pink blush, petal lip), loosely styled romantic hair',
        intense: 'Designer bridal or formal attire with flowing details, statement floral headpiece or hair vine, layered garden-inspired jewelry, editorial outdoor makeup (glowing highlight, soft warm eye, rose lip), elaborate romantic updo with loose tendrils',
      },
    },
    {
      name: 'The Sparkler Exit',
      background: [
        'venue exit lined with guests holding sparklers creating tunnel of light, dark evening sky',
        'grand venue doorway at night with sparkler arch formed by wedding party, warm interior behind',
        'outdoor pathway at night lined with sparklers and lanterns, trees above creating dark canopy',
      ],
      lighting: [
        'sparkler light as primary — warm white point sources from multiple angles, creating dynamic rim and fill',
        'warm venue interior backlight through doorway, sparkler front and side light, mixed exposure magic',
        'lanterns providing ambient base, sparklers adding dynamic moving light, dark environment with selective illumination',
      ],
      shadows: [
        'dynamic multi-directional sparkler shadows, constantly shifting, face lit from multiple warm points, dramatic and festive',
        'strong backlight from venue creating silhouette edge, sparklers filling face from front, high contrast but joyful',
        'dark environment with sparkler and lantern pools of light, deep shadows between light sources, dramatic',
      ],
      colors: [
        'sparkler warmth against night blue, golden fire trails, warm light on joyful faces, cool dark sky contrast',
        'warm venue gold interior, cool night blue exterior, sparkler white-gold, dramatic warm-cool split',
        'lantern amber, sparkler white-gold, deep navy sky, dark green tree silhouettes, warm skin in firelight',
      ],
      bokeh: [
        'subject sharp, sparkler light trails creating natural streaks at slower shutter, no artificial bokeh, dynamic light painting',
        'sharp couple, venue doorway sharp, sparkler fire rendered as bright points and trails naturally',
        'no artificial bokeh, lanterns and sparklers all sharp, depth from natural darkness falloff',
      ],
      expression: [
        'pure unbridled celebration — enormous open-mouth laugh, eyes squeezed from joy intensity, faces lit by sparkler glow, pure elation',
        'romantic exit moment — looking at each other with triumphant joy, Duchenne smiles, eyes reflecting sparkle points',
        'joyful surprise — eyes wide with delight at the sparkler display, mouth open in amazement, lit up with wonder',
      ],
      pose: [
        'running through sparkler tunnel hand-in-hand, mid-stride, bodies leaning forward with momentum, shot from end of line',
        'standing in venue doorway about to exit, turned to face each other, backlit silhouettes with sparkler fill',
        'walking down lantern-lit path together, close together, one arm around each other, shot from ahead looking back at venue',
      ],
      action: [
        'holding a sparkler each, crossing them in an X above heads, laughing at the fire sparks',
        'dipping for a kiss at the end of sparkler line, dramatic pose, guests cheering in background',
        'waving goodbye to guests while walking away, looking back over shoulder with one final joyful glance',
      ],
      retouching: [
        'keep sparkler reflections in eyes, preserve all joyful flush and real celebration energy, no smoothing',
        'correct only extreme sparkler-burn overexposure on skin, preserve genuine emotion and natural nighttime skin appearance',
        'preserve sparkler trails and light dynamics, keep authentic exposure feel, no HDR-style shadow lifting — let the night be dark',
      ],
      styling: {
        subtle: 'Reception outfit as-is for exit, natural celebration glow, sparkler light as the accessory',
        balanced: 'Evening exit outfit with added wrap or jacket, simple sparkle earrings catching light, classic bracelet, touched-up evening makeup (warm glow, refreshed lip), slightly undone celebration hair',
        intense: 'Glamorous exit outfit with dramatic silhouette, crystal or diamond drop earrings reflecting sparklers, full evening jewelry, bold celebration makeup (highlighted cheekbones, dramatic eye, statement lip), styled volume hair catching sparkler light',
      },
    },
  ],

  // =========================================================================
  // FITNESS — Strength, discipline, physicality, controlled power
  // =========================================================================
  FITNESS: [
    {
      name: 'The Iron Temple',
      background: [
        'industrial gym with exposed brick, plate-loaded racks, rubber floor, chalk dust in air',
        'strength training area with Olympic platform, barbell loaded, mirrors and dim overhead lights',
        'crossfit-style box gym with pull-up rigs, wall balls, ropes, and raw concrete walls',
      ],
      lighting: [
        'overhead industrial pendant lights creating pools, strong directional key from above-left, high contrast',
        'mixed fluorescent and tungsten gym lighting, practical overhead corrected to neutral',
        'dramatic single overhead spot on lifting platform, dark falloff to edges, theatrical gym lighting',
      ],
      shadows: [
        'hard overhead shadow defining muscle structure, shadow under pecs and arms accentuated, jawline sharp from above light',
        'medium-hard gym shadow from mixed overhead, muscle definition enhanced by shadow in grooves',
        'dramatic spotlight shadow falloff, deep shadow beyond platform edge, face and body sculpted by single source',
      ],
      colors: [
        'industrial gym palette — black iron, red plates, rubber black floor, exposed brick warm, chalk white, warm skin tones',
        'muted gym colors — gray, black, brushed steel, single brand-color accent, skin warmth dominates',
        'raw concrete gray, black equipment, warm overhead amber, skin and effort as the only warm elements',
      ],
      bokeh: [
        'sharp gym environment at f/5.6, equipment racks visible showing serious training context',
        'full sharpness at f/7.1, Olympic platform and loaded bar clearly visible for authority',
        'no bokeh, gym equipment sharp throughout, industrial texture adds to raw aesthetic',
      ],
      expression: [
        'controlled determination — jaw set with masseter engaged, eyes focused and narrowed, brow slightly furrowed, lips pressed, powerful calm',
        'mid-lift intensity — controlled exhale expression, jaw clenched but not grimacing, eyes forward with tunnel vision focus',
        'post-set release — exhale expression, slight closed-mouth satisfaction smile, eyes still intense but accomplished, sweat visible',
      ],
      pose: [
        'standing over loaded barbell, feet shoulder-width, hands on thighs, looking down at the weight with intent, power stance',
        'mid-deadlift lockout, bar at hips, chest up, shoulders back, full extension, shot from 45-degree angle',
        'seated on bench between sets, forearms on thighs, hands clasped, looking at camera, controlled rest pose',
      ],
      action: [
        'chalking hands over chalk bucket, white dust cloud visible, focused pre-lift ritual',
        'racking barbell after a heavy set, controlled placement, breathing visible through expanded ribcage',
        'wrapping wrists with lifting straps, deliberate preparation, eyes on the barbell ahead',
      ],
      retouching: [
        'keep all training markers — chalk on hands and thighs, sweat pattern on shirt, vein vascularity, calluses, redness from effort',
        'zero smoothing, muscle definition enhanced by real lighting only, no digital enhancement of physique',
        'preserve gym grit — scuffed knees, grip marks on shins, authentic training evidence, skin texture fully real',
      ],
      styling: {
        subtle: 'Current athletic wear with clean fit, chalk on hands as the only accessory, natural training appearance',
        balanced: 'Quality gym tank or fitted tee, sport watch or fitness tracker, lifting belt as functional accessory, clean tied-back hair, natural sweat-proof look',
        intense: 'Premium branded athletic wear with visible performance details, advanced sport chronograph, color-coordinated lifting accessories, sweat-proof minimal makeup (mattified base, strong brows), performance ponytail with clean lines',
      },
    },
    {
      name: 'The Dawn Runner',
      background: [
        'urban bridge at dawn with city skyline, empty lanes, fog lifting from river below',
        'coastal running path at sunrise with ocean on one side and cliffs on the other',
        'forest trail at first light with mist between trees, dirt path with root texture, green canopy above',
      ],
      lighting: [
        'pre-dawn twilight transitioning to first golden rays, cool ambient with warm horizon promise',
        'sunrise backlight from ocean horizon, warm rim on silhouette edge, face lit by sky ambient fill',
        'filtered forest morning light, cool blue-green from canopy with occasional warm shaft breakthrough',
      ],
      shadows: [
        'long dawn shadows stretching forward from low sun behind, face in cool ambient with warm rim',
        'strong backlight shadow on face, filled by ocean-reflected sky light, long shadow cast on path',
        'deep forest shadows with mist diffusing all edges, face lit from canopy gap, soft and atmospheric',
      ],
      colors: [
        'dawn palette — steel blue bridge, orange-pink horizon, river silver, cool concrete, warm first light on skin',
        'sunrise run palette — coral sky, deep blue ocean, golden cliff face, running gear color accent, warm skin glow',
        'forest morning — deep green, misty gray-white, brown earth path, cool blue-green ambient with warm skin undertones',
      ],
      bokeh: [
        'sharp bridge and skyline at f/7.1, dawn urban context fully visible and dramatic',
        'sharp path and ocean at f/6.3, cliffs and horizon visible for epic running context',
        'forest trail sharp, natural mist creates atmospheric depth without artificial bokeh, trees recede into fog',
      ],
      expression: [
        'focused running flow — eyes forward, mouth slightly open for breathing, brow relaxed in runner\'s zone, steady determined gaze',
        'effortful but controlled — lips parted with rhythmic breathing, slight furrow between brows, eyes narrowed against wind, no grimace',
        'post-run accomplishment — stopped and turned to camera, full Duchenne smile through heavy breathing, sweat dripping, glowing with endorphins',
      ],
      pose: [
        'mid-stride running form, front foot about to land, arms in proper swing, torso leaning forward 5 degrees, dynamic freeze',
        'running along coastal path, body in full stride profile view, arms pumping, captured in peak motion',
        'stopped on trail with hands on knees, catching breath, looking up at camera from bent position, authentic post-effort',
      ],
      action: [
        'checking running watch mid-stride, quick glance at wrist, maintaining pace and form',
        'leaping over a trail root or puddle, both feet off ground, arms for balance, dynamic frozen moment',
        'stretching against bridge railing, one foot up, reaching for toe, morning warm-up routine',
      ],
      retouching: [
        'keep all effort evidence — heavy sweat, flushed face, visible breathing, messy hair matted to forehead, salt lines on clothing',
        'zero smoothing, preserve running flush and vein visibility, morning puffy face is authentic early-run texture',
        'correct only extreme pre-dawn blue cast on skin, keep all natural exertion markers completely intact',
      ],
      styling: {
        subtle: 'Functional running gear with reflective elements, no accessories beyond necessities, natural pre-dawn appearance',
        balanced: 'Quality running kit with good fit, GPS running watch, lightweight running sunglasses, minimal sweat-proof makeup (tinted moisturizer, brow gel), practical running ponytail',
        intense: 'Premium branded running ensemble with moisture-wicking layers, advanced GPS multisport watch, performance sunglasses, sweat-proof natural makeup (long-wear base, waterproof mascara, tinted balm), sleek aerodynamic ponytail',
      },
    },
    {
      name: 'The Yoga Flow',
      background: [
        'outdoor yoga deck overlooking misty valley at sunrise, wood platform, simple mat and plants',
        'bright airy studio with floor-to-ceiling windows, bamboo floor, white walls, one plant',
        'beach at golden hour with flat wet sand reflecting sky, yoga mat on sand, gentle waves behind',
      ],
      lighting: [
        'soft sunrise light from horizon, warm directional key, mist diffusing and softening everything',
        'large window wall light flooding the studio, bright and even, clean and pure at 5500K',
        'golden hour backlight from low sun over ocean, warm rim light, sand reflection providing fill',
      ],
      shadows: [
        'misty sunrise softens all shadows, gentle warm modeling, near-ethereal quality',
        'studio window creating clean directional shadow, floor bounce keeping shadows open and luminous',
        'backlit golden shadow on face filled by sand bounce, warm omnidirectional but with clear key direction',
      ],
      colors: [
        'sunrise yoga palette — warm amber, mist white, wood brown, plant green, soft skin glow in morning light',
        'clean studio palette — white, bamboo honey, green plant accent, skin tone as the primary warm element',
        'beach golden hour — amber and peach sky, wet sand silver-gold, ocean deep blue, warm golden skin',
      ],
      bokeh: [
        'sharp deck and subject, misty valley naturally soft from atmospheric haze, no artificial blur',
        'full sharpness at f/6.3, clean studio lines and window visible, simplicity needs no blur',
        'sharp subject, beach and surf sharp, sunset sky naturally graduating in tone, no bokeh needed',
      ],
      expression: [
        'deep focused calm — eyes at half-mast in meditation, facial muscles completely released, jaw dropped open slightly, serene emptiness',
        'warrior pose determination — eyes fixed on drishti point, steady concentrated gaze, jaw set with quiet strength, breath visible in core engagement',
        'eyes-closed bliss — face tilted to sun, orbicularis oculi softly contracted, slight upward smile, nostrils flared with deep breath, transcendent peace',
      ],
      pose: [
        'warrior II — front knee bent 90 degrees, arms extended, back leg straight, torso open to camera, strong geometric form',
        'tree pose with hands in prayer at chest, standing leg engaged, body in perfect vertical line, shot from eye level',
        'seated lotus on mat, spine elongated, hands on knees in mudra, chest lifted, shot from slightly below',
      ],
      action: [
        'transitioning between poses in vinyasa flow, body in mid-movement, weight shifting, fluid dynamic moment',
        'reaching arms overhead in sun salutation, back slightly arched, face lifted to sky, opening gesture',
        'balancing in crow pose with body weight on hands, feet lifted, core engaged, controlled strength moment',
      ],
      retouching: [
        'keep natural sweat glow from practice, muscle definition from real engagement, no smoothing of any kind',
        'preserve yoga-flushed skin, visible effort in balancing muscles, natural body as the art form',
        'no retouching, keep sand on feet and mat texture on knees, authentic practice evidence',
      ],
      styling: {
        subtle: 'Clean yoga wear with good fit, bare feet, natural minimal appearance, no accessories',
        balanced: 'Quality yoga set (matched top and leggings), simple mala bead bracelet, hair tie with clean look, natural dewy makeup (fresh skin, groomed brows), neat topknot or low bun',
        intense: 'Designer yoga brand ensemble with luxe fabric, subtle crystal mala bracelet, elegant hair accessories, polished wellness makeup (luminous dewy skin, defined brows, tinted lip), salon-styled topknot or flowing practice hair',
      },
    },
    {
      name: 'The Boxing Ring',
      background: [
        'dimly lit boxing gym with heavy bags hanging in rows, worn canvas ring, exposed pipes and beams',
        'fight night ring with corner post and ropes, single overhead light, dark crowd beyond',
        'boxing training area with speed bag, double-end bag, wall mirrors, and worn wood floor',
      ],
      lighting: [
        'single overhead pendant in gym casting hard directional light, dramatic shadows, noir aesthetic',
        'ring overhead spot light, bright on canvas, face lit from above with deep eye socket shadow',
        'gym window light mixed with overhead fluorescent, practical gritty lighting, unpolished and real',
      ],
      shadows: [
        'hard overhead shadow defining facial bone structure, deep shadow under brow ridge and nose, dramatic and powerful',
        'intense overhead spot creates deep eye shadows, filled slightly by canvas bounce, fight-night drama',
        'mixed gym shadows, face shadow from window key camera-left, overhead fill prevents total darkness',
      ],
      colors: [
        'fight gym palette — worn red leather bags, gray concrete, black iron, tape-white, blood-red accents, warm amber overhead',
        'fight night — ring canvas cream, rope red and white, dark crowd silhouette, spotlight white on warm skin',
        'training gym grit — aged wood, worn leather brown, black and gray, skin warmth and sweat gloss as primary color',
      ],
      bokeh: [
        'sharp gym environment at f/5.6, heavy bags and equipment visible for authentic fighter context',
        'subject sharp, ring ropes sharp, crowd naturally falls to dark silhouette — not bokeh but exposure difference',
        'full sharpness at f/7.1, training equipment all visible, gym texture matters',
      ],
      expression: [
        'fighter\'s focus — eyes narrowed and locked on target, jaw clenched with mouthguard tension, nostrils flared, controlled aggression',
        'pre-round composure — eyes steady and calm before explosion, brow slightly lowered, lips pressed, measured breathing visible',
        'post-round pride — slight exhausted grin, eyes still sharp, sweat dripping from jaw, satisfied power expression',
      ],
      pose: [
        'hands up in guard position, wrapped fists framing face, elbows tucked, chin down, classical fighting stance',
        'leaning on ring ropes between rounds, arms draped over top rope, torso exposed, head turned to camera, resting power',
        'sitting on gym bench unwrapping hands, hunched forward, elbows on knees, looking at camera from under brow',
      ],
      action: [
        'throwing a jab at heavy bag, fist making contact, bag deforming, chain swinging, dynamic power moment',
        'skipping rope at speed, rope a blur, feet off ground, concentrated rhythm, shot from low angle',
        'wiping sweat from brow with wrapped forearm, other hand still in guard, training-pause moment',
      ],
      retouching: [
        'keep all fight evidence — sweat, redness, wrapped knuckle marks, bruise shadows, messy hair, effort veins on forearms',
        'zero smoothing, preserve fight-night skin as-is, keep sweat drip mid-fall, glycerin sheen on muscle',
        'no retouching, grain is acceptable for gritty aesthetic, keep all raw markers of training and effort',
      ],
      styling: {
        subtle: 'Functional fight gear as-is, hand wraps, mouthguard, natural raw training look',
        balanced: 'Quality boxing shorts and fitted tank, sport watch removed for training, fresh hand wraps, clean pulled-back hair secured for combat, natural sweat-proof face',
        intense: 'Premium branded boxing apparel with sponsor-style details, professional hand wraps, competition-grade gear, sweat-proof subtle makeup (matte base, strong defined brows), tight braided hair for combat, vaseline on brow ridges',
      },
    },
    {
      name: 'The Pool Lap',
      background: [
        'olympic-length indoor pool with lane dividers, competition starting blocks, blue tile and still water',
        'outdoor infinity pool with mountain backdrop, clear turquoise water, early morning calm',
        'aquatic center with glass ceiling flooding space with light, lane ropes and timing board visible',
      ],
      lighting: [
        'overhead pool lighting reflecting off water surface, creating dynamic ripple-light patterns on walls and ceiling',
        'bright morning sun through water surface creating caustic light patterns, rim light from backlit water',
        'glass ceiling diffused daylight flooding from above, water providing dynamic reflected fill from below',
      ],
      shadows: [
        'water-reflected light creates moving shadow patterns on face and body, dynamic and unique to aquatic environment',
        'backlit water shadow on face, caustic light patterns adding texture, sun providing strong rim separation',
        'very soft shadows from diffused ceiling light, water caustics adding shimmering pattern light on skin and walls',
      ],
      colors: [
        'pool palette — deep blue tile, turquoise water, white lane dividers, chrome starting blocks, wet skin with blue reflected light',
        'outdoor pool — turquoise water, green mountain, blue sky, warm skin against cool water tones',
        'aquatic center — light blue water, white walls, glass ceiling gray, lane rope colors, clean and competitive',
      ],
      bokeh: [
        'sharp pool and lanes at f/5.6, competition context visible, water surface texture sharp',
        'sharp subject and pool edge, mountain sharp — the setting justifies the sport, no artificial blur',
        'full sharpness at f/7.1, glass ceiling and pool architecture visible, competitive environment on display',
      ],
      expression: [
        'pre-dive focus — jaw clenched, eyes locked on the water, brow lowered in concentration, lips sealed for breath control',
        'emerging from water — eyes opening with relief, mouth gasping for air, water streaming down face, raw effort moment',
        'post-swim satisfaction — goggles pushed up on forehead, closed-mouth smile, heavy breathing, eyes bright with accomplishment',
      ],
      pose: [
        'standing on starting block in dive-ready stance, body coiled, arms back, head down, about to launch',
        'mid-stroke with one arm raised, body rotated for breath, captured in flutter kick peak, shot from above',
        'leaning on pool edge from in the water, arms folded on deck, chin on forearms, looking at camera, resting between sets',
      ],
      action: [
        'exploding off starting block in dive position, body arched, toes leaving block, arms streamlined, dynamic launch',
        'touching wall at finish, hand slapping timing pad, head turning to check lane time, water splashing',
        'adjusting swim cap and goggles on deck, pre-swim preparation ritual, focused and methodical',
      ],
      retouching: [
        'keep water droplets on skin, goggle marks around eyes, chlorine-flushed cheeks, wet slicked-back hair',
        'zero smoothing, preserve water textures and reflections on wet skin, muscle definition from real athletic form',
        'correct any extreme blue color cast from pool water on skin, keep all authentic swim markers',
      ],
      styling: {
        subtle: 'Clean competitive swimwear, goggles on forehead, natural chlorine-flushed appearance, no accessories',
        balanced: 'Quality racing swimsuit with clean fit, swim-specific sport watch, goggles and cap coordinated, waterproof skin prep (no makeup, SPF protection), tucked swim cap hair',
        intense: 'Premium competition swimwear with brand details, advanced swim chronograph, professional race cap and goggles, waterproof minimal makeup (tinted waterproof SPF, defined brows with setting gel), sleek race-ready cap-styled hair',
      },
    },
    {
      name: 'The Mountain Climb',
      background: [
        'indoor climbing wall with colorful holds and overhangs, crash mats below, chalk marks on wall',
        'outdoor rock face with natural hand-holds, harness ropes visible, forest canopy below',
        'bouldering gym with problem routes marked in tape colors, high walls, padded floor',
      ],
      lighting: [
        'gym overhead lighting from above, supplemented by wall-mounted fixtures, even coverage for safety',
        'outdoor natural light from open sky, face lit by reflected light from rock surface, warm and directional',
        'bright gym lighting with track spots highlighting climbing routes, even coverage with directional accents',
      ],
      shadows: [
        'body creates shadow on wall from overhead lights, face shadow changes with body angle, dynamic',
        'rock face shadow and light pockets, face in natural light pocket, background varies sun and shade',
        'even gym lighting minimizes shadows, body angle and overhang create natural self-shadowing',
      ],
      colors: [
        'climbing wall palette — colorful holds against gray or white wall, crash mat blue, chalk white, athletic wear color accent',
        'natural rock — warm sandstone or gray granite, green canopy below, blue sky, rope and harness accent colors',
        'bouldering gym — neutral walls with bright tape markers, black mats, colorful holds as primary interest',
      ],
      bokeh: [
        'sharp wall and holds at f/5.6, climbing route visible showing difficulty, gym context present',
        'sharp rock face and subject, forest below slightly soft from natural distance and atmospheric haze',
        'full sharpness at f/7.1, problem route visible, gym depth shown through wall perspective',
      ],
      expression: [
        'upward focus determination — eyes scanning next hold, jaw relaxed for controlled breathing, brow slightly furrowed in route-reading concentration',
        'crux effort face — controlled strain, lips pressed, eyes locked on target hold, controlled exhale, not grimacing but working',
        'top-out triumph — reaching top, full Duchenne smile, eyes bright, relief and joy combined, breathless accomplishment',
      ],
      pose: [
        'mid-climb with one hand reaching for hold, body flagged to one side, legs in dynamic position, shot from below',
        'chalking up at base of route, hands together in chalk bag, eyes looking up at wall mapping the route',
        'hanging from holds with arms straight, body relaxed for rest position, feet on wall, looking at camera over shoulder',
      ],
      action: [
        'dynamically reaching for a distant hold, body in full extension, one foot cutting loose, committed movement',
        'clipping a quickdraw to rope, one hand on hold, other reaching for carabiner, focused precise action',
        'brushing holds with climbing brush before attempt, methodical preparation, studying the texture',
      ],
      retouching: [
        'keep chalk dust on hands and clothing, tape on fingers, calluses, forearm pump veins — all climbing authenticity markers',
        'zero smoothing, preserve effort flush and friction marks on hands, climbing grit is character',
        'no retouching, keep harness wear marks and chalk handprints on clothing, authentic climber appearance',
      ],
      styling: {
        subtle: 'Functional climbing gear with proper fit, chalk bag, climbing shoes, natural effort appearance, no added accessories',
        balanced: 'Quality climbing pants and fitted tank, sport watch, approach sunglasses clipped to harness, clean tied-back hair, minimal sweat-proof face',
        intense: 'Premium climbing brand ensemble with technical details, advanced altimeter watch, performance belay glasses, subtle sport makeup (long-wear base, strong brows), secure performance braid with technical headband',
      },
    },
  ],

  // =========================================================================
  // SOCIAL — Approachable energy, spontaneous vibrancy, candid authenticity
  // =========================================================================
  SOCIAL: [
    {
      name: 'The Neon District',
      background: [
        'Tokyo-style neon alley with Japanese signage, rain-slicked street reflecting colored light',
        'urban night market with LED strip lights, food stall steam, and vibrant street life',
        'retro arcade with rows of glowing screens, neon tube signs, and dark ambient interior',
      ],
      lighting: [
        'multi-colored neon sources as key — magenta from left, cyan from right, creating color-split lighting on face',
        'warm food stall lights mixed with cool LED strips, steam diffusing light sources, vibrant mixed temperature',
        'screen glow from multiple arcade machines providing blue-white fill, neon tubes adding color accents',
      ],
      shadows: [
        'neon color-split shadow — magenta light from left creates cyan shadow camera-right and vice versa, dynamic color',
        'steam-diffused shadows, very soft edges, warm and cool shadow zones from mixed market lighting',
        'dark arcade environment with screen-lit face, deep shadows beyond screen glow range, dramatic falloff',
      ],
      colors: [
        'neon palette — hot pink, electric blue, purple, yellow signage, all reflecting in wet street, vivid and saturated',
        'night market — warm food light amber, LED cool blue, red paper lanterns, green neon accents, steamy atmosphere',
        'arcade glow — blue-white screens, neon pink and green tubes, dark everything else, skin catching all colors',
      ],
      bokeh: [
        'sharp subject and immediate neon signs, rain-slicked street reflections sharp, distant neon slightly soft at f/3.5',
        'sharp subject and food stall, market scene visible with steam providing natural atmospheric diffusion',
        'subject sharp, arcade screen graphics visible, distant game screens naturally soft from darkness depth',
      ],
      expression: [
        'effortlessly cool — slight smirk, one eyebrow raised, relaxed jaw, eyes looking slightly past camera, nonchalant energy',
        'animated excitement — open mouth mid-laugh, eyes bright reflecting neon, head tilted, spontaneous fun',
        'focused gaming intensity — eyes locked on screen, slight competitive grin, lower eyelid raised in concentration, playful determination',
      ],
      pose: [
        'walking through neon alley mid-stride, hands in jacket pockets, body angled to camera, glance over shoulder at camera',
        'sitting on market stool at food counter, body turned toward camera, one elbow on counter, casual lean',
        'standing at arcade machine, hands on controls, body in profile, face lit by screen, turned toward camera',
      ],
      action: [
        'adjusting headphones around neck with one hand, neon reflecting off headphone surface',
        'eating street food with chopsticks, steam rising, looking at camera with cheeks-full laugh',
        'victory fist pump at arcade win, animated celebration, screen flashing behind',
      ],
      retouching: [
        'keep neon color casts on skin as-is — they are the aesthetic, no color correction, preserve authentic nightlife tones',
        'no smoothing, preserve steam-dampened hair and nightlife energy, sweat glow is atmosphere',
        'correct nothing — arcade screen reflections on skin, neon tints, all part of the environment authenticity',
      ],
      styling: {
        subtle: 'Current street outfit enhanced with cleaner lines, neon reflecting on natural skin, no accessories added',
        balanced: 'Trendy layered streetwear, over-ear headphones as accessory, simple chain necklace, fresh city-night makeup (dewy base, subtle glitter accent, tinted lip), styled effortless hair',
        intense: 'Full streetwear editorial (designer sneakers, statement jacket, layered chains), reflective sunglasses at night, LED-accent bracelet, neon-optimized makeup (graphic liner, holographic highlight, bold lip), salon-styled urban hair',
      },
    },
    {
      name: 'The Rooftop Social',
      background: [
        'rooftop bar with city skyline view, string lights overhead, concrete planters and lounge furniture',
        'rooftop party with DJ setup, LED wash lights, city buildings below, sunset to twilight transition',
        'intimate rooftop dinner setting with candles, urban garden plants, and skyline in background',
      ],
      lighting: [
        'string light ambient at 2800K combined with city light fill, warm casual atmosphere',
        'DJ LED color wash (cycling colors) mixed with twilight ambient blue, party energy lighting',
        'candle and lantern warmth at table level, city ambient providing cool background, intimate social glow',
      ],
      shadows: [
        'string light creating soft multi-directional shadows, warm overall, minimal harsh shadow, festive',
        'colored LED wash creating dramatic colored shadows, faces cycling through hues, dynamic party light',
        'candle uplight with city ambient fill, gentle and intimate shadow pattern, faces warmly modeled',
      ],
      colors: [
        'rooftop social — warm string light amber, cool city blue, concrete gray, plant green, warm casual clothing tones',
        'party palette — LED color cycling, twilight blue-purple sky, DJ booth glow, energetic and vibrant',
        'intimate dinner — candle gold, white tablecloth, wine red, city twinkle cool blue, warm skin in candlelight',
      ],
      bokeh: [
        'sharp subject and immediate setting, city lights naturally becoming warm points at f/3.5 from distance',
        'subject sharp, DJ and party background slightly soft at f/3.5, energy visible but subject prioritized',
        'sharp table setting and subject, city skyline naturally soft at night due to distance and atmosphere',
      ],
      expression: [
        'social warmth — open Duchenne smile, eyes crinkled, head tilted in engaged listening, approachable and connected',
        'party energy — animated open-mouth laugh, eyes squeezed from joy, head thrown back slightly, uninhibited fun',
        'intimate connection — soft smile, eyes focused on conversation partner direction, lower eyelid relaxed, present and warm',
      ],
      pose: [
        'leaning on rooftop railing, cocktail in hand, body angled toward camera, relaxed weight on one hip',
        'dancing with arms raised, body in motion, feet in movement, captured mid-beat, shot from slightly below',
        'seated at dinner table, leaning forward in engaged conversation, one hand gesturing, body language open',
      ],
      action: [
        'toasting with friends, glasses clinking, looking at camera mid-cheers, social moment captured',
        'taking a selfie with group, arm extended, everyone leaning in, candid behind-the-selfie angle',
        'pouring wine for a friend, careful pour, looking up at camera with host smile',
      ],
      retouching: [
        'keep party glow on skin, slight perspiration from dancing, natural nightlife appearance, no smoothing',
        'preserve colored light on skin authentically, correct nothing from party lighting, keep real energy',
        'no retouching, keep wine-flushed cheeks and candlelit warmth, social authenticity over perfection',
      ],
      styling: {
        subtle: 'Current going-out outfit with freshened fit, natural evening glow, no accessories added',
        balanced: 'Smart casual rooftop outfit, trendy watch, small hoop earrings, fresh evening makeup (warm base, soft shimmer lid, rosy lip), styled going-out hair',
        intense: 'Designer evening-casual with statement piece, luxury watch, layered jewelry (hoops, chains, rings), full social-ready makeup (contoured cheeks, defined smoky eye, bold lip), salon-blow-out or editorial waves',
      },
    },
    {
      name: 'The Street Style',
      background: [
        'urban graffiti wall with colorful street art, wide sidewalk, gritty city texture',
        'modernist architecture with glass and steel, clean geometric lines, city plaza at midday',
        'vintage brick alley with fire escapes and string lights, puddles reflecting buildings',
      ],
      lighting: [
        'open shade with graffiti wall bounce providing subtle color fill, even and flattering',
        'harsh midday sun with building-reflected fill, high-contrast urban light',
        'overcast soft light in alley, brick providing warm bounce, string lights adding accent points',
      ],
      shadows: [
        'minimal shadow in open shade, subtle color-reflected fill from graffiti adding interest to shadow tones',
        'hard midday shadow straight down, short and defined, building glass providing fill bounce',
        'soft overcast shadows, no hard edges, gentle modeling from directional alley opening',
      ],
      colors: [
        'graffiti spectrum — bright primary colors on wall, urban gray sidewalk, outfit as style statement against art',
        'modernist palette — glass blue-green, steel gray, concrete neutral, sharp outfit colors pop against clean lines',
        'vintage urban — red brick, rust and patina, warm string light amber, puddle reflections adding color echo',
      ],
      bokeh: [
        'sharp graffiti wall at f/5.6, street art IS the background content, full detail visible',
        'full sharpness at f/8, modernist architecture sharp and graphic, geometric lines are compositional',
        'sharp alley environment, puddle reflections sharp, string lights sharp at f/6.3, texture is the point',
      ],
      expression: [
        'effortless cool confidence — relaxed jaw, slight closed-mouth smile, eyes direct, one brow fractionally higher, unbothered energy',
        'editorial power gaze — chin slightly raised, eyes locked on camera, no smile, controlled expression, high fashion energy',
        'spontaneous candid laugh — mid-genuine-laugh caught off-guard, eyes crinkled, mouth open, head turned from original direction',
      ],
      pose: [
        'leaning against graffiti wall with one shoulder, arms crossed, one foot on wall, angled body, street style stance',
        'power walk mid-stride, coat or jacket flowing, sunglasses on, shot from slightly below for dominance angle',
        'sitting on fire escape steps, elbows on knees, looking up at camera from below, raw and casual',
      ],
      action: [
        'adjusting sunglasses with one hand, looking away from camera, caught-in-motion style',
        'hailing a cab with one arm raised, body in profile, looking back at camera, urban action moment',
        'jumping over a puddle mid-air, jacket flying, both feet off ground, dynamic street energy',
      ],
      retouching: [
        'no smoothing, preserve urban grit, keep wind-messed hair and natural city skin, zero beauty retouching',
        'correct nothing, harsh midday light on skin is the aesthetic, pores and texture fully visible',
        'keep puddle splashes on shoes, rain-dampened hair, street-real appearance, authenticity is the brand',
      ],
      styling: {
        subtle: 'Current outfit sharpened with better fit, clean street-ready look, no accessories added',
        balanced: 'One statement fashion piece (designer jacket or boots), quality sunglasses, simple ring or bracelet, editorial-minimal makeup (clean skin, bold brow, nude lip), fashion-forward styled hair',
        intense: 'Full street-style editorial look (layered designer pieces, premium sneakers), statement sunglasses, stacked rings and chain bracelet, fashion-week makeup (contour-highlighted cheek, graphic liner or bold lip), professionally styled trend-forward hair',
      },
    },
    {
      name: 'The Brunch Club',
      background: [
        'trendy brunch restaurant with avocado-green tiles, marble tables, hanging brass pendants',
        'outdoor patio brunch with white umbrellas, greenery, and a flower wall backdrop',
        'converted warehouse cafe with industrial fixtures, reclaimed wood tables, and espresso bar',
      ],
      lighting: [
        'bright window light flooding through floor-to-ceiling glass, supplemented by warm brass pendants',
        'open shade under umbrella, bright ambient from sky, white surfaces providing even fill',
        'large warehouse windows providing soft directional key, warm pendant accents above tables',
      ],
      shadows: [
        'bright window creates slight directional shadow, pendant fills from above, open and welcoming light',
        'minimal shadow under umbrella shade, white table and surfaces bouncing light, near-shadowless',
        'warehouse window shadow camera-left, soft from large source, overhead pendants adding warm fill',
      ],
      colors: [
        'brunch palette — avocado green tile, white marble, brass gold, latte brown, fresh brunch food colors',
        'outdoor patio — white umbrella, green plants, flower wall pinks and purples, natural wood, fresh and light',
        'industrial cafe — dark metal, warm reclaimed wood, espresso machine chrome, exposed brick warm',
      ],
      bokeh: [
        'sharp interior at f/5.6, restaurant design visible and instagrammable, tile and decor in focus',
        'full sharpness at f/6.3, flower wall and patio visible for social context',
        'sharp cafe environment at f/5.6, industrial details visible, espresso bar recognizable',
      ],
      expression: [
        'social media ready — bright open smile, eyes sparkling, approachable and photogenic, Duchenne engagement, genuine warmth',
        'mid-bite food enjoyment — eyes closed in pleasure, slight smile around food, genuine taste enjoyment, unposed',
        'animated storytelling — mouth mid-word, eyes wide with emphasis, one hand gesturing, brow raised, engaged energy',
      ],
      pose: [
        'seated at marble table, one hand wrapped around latte, other resting on table, body leaning slightly toward camera',
        'standing by flower wall, body at slight angle, chin tilted down, looking up at camera, flattering angle',
        'perched on industrial barstool at counter, legs crossed, one hand on counter, body open to camera, casual chic',
      ],
      action: [
        'holding an elaborate latte with latte art visible, admiring it before drinking, photo-worthy moment',
        'taking a forkful of photogenic brunch plate, halfway to mouth, table spread visible',
        'clinking mimosa glasses with a friend, caught mid-cheers, both laughing',
      ],
      retouching: [
        'no smoothing, keep natural morning skin, visible pores, under-eye texture from early brunch wake-up',
        'preserve food on face if caught mid-bite, crumbs on table, authentic eating moments over posed perfection',
        'correct only extreme green tile color cast on skin, keep all natural features and casual brunch energy',
      ],
      styling: {
        subtle: 'Clean brunch-appropriate outfit with fresh appearance, natural morning skin, no accessories added',
        balanced: 'Trendy brunch outfit (cute top, quality denim), delicate pendant necklace, simple stud earrings, fresh Instagram-ready makeup (dewy base, soft blush, glossy lip), casually styled brunch hair',
        intense: 'Full influencer brunch look (on-trend outfit, designer bag visible), statement earrings, layered dainty necklaces, polished social-optimized makeup (full glam but daytime, highlight, defined brows, warm lip), salon-perfect loose curls or styled blowout',
      },
    },
    {
      name: 'The Festival Spirit',
      background: [
        'music festival main stage with LED wall, crowd silhouettes, confetti in air, sunset sky',
        'outdoor art festival with large-scale installations, colorful structures, open field with people',
        'night festival with paper lanterns overhead, food trucks, fairy lights in trees, festive atmosphere',
      ],
      lighting: [
        'stage LED wash cycling colors on crowd, sunset sky providing warm ambient backlight, dynamic and vivid',
        'bright outdoor festival light, high sun with installation shadows, colorful bounce from art pieces',
        'paper lantern warm glow from above, fairy light accents, food truck neon signs, warm festive ambient',
      ],
      shadows: [
        'dramatic colored shadows from stage lights, sunset providing rim, multi-directional party lighting',
        'hard outdoor shadows softened by bright art installation reflections, colorful fill bouncing everywhere',
        'very soft lantern shadows, warm omnidirectional festival lighting, gentle and celebratory',
      ],
      colors: [
        'festival explosion — stage LED primaries, sunset orange-pink, confetti rainbow, crowd energy colors',
        'art festival — installation colors (could be any bold palette), green field, blue sky, artistic and bright',
        'night festival warmth — paper lantern amber, fairy light gold, food truck neon, dark sky, warm skin glow',
      ],
      bokeh: [
        'subject sharp, stage and crowd slightly soft at f/3.5, confetti sharp in foreground, festival energy visible',
        'sharp subject and nearby installation, crowd and field slightly soft from distance, not artificial blur',
        'subject and nearby lanterns sharp, distant festival softened naturally by night and distance',
      ],
      expression: [
        'pure festival euphoria — open mouth shouting or singing along, eyes closed with joy, head tilted back, arms might be raised, complete freedom',
        'wonder at art — eyes wide scanning installation, mouth open in amazement, brow raised, childlike discovery',
        'warm social glow — Duchenne smile at friends, eyes crinkled, face lit by lantern warmth, belonging and joy',
      ],
      pose: [
        'arms raised in crowd, body swaying, head tilted back, shot from below in crowd, festival power pose',
        'standing in front of large art installation, scale visible, arms out in marvel gesture, open body language',
        'sitting at festival picnic table with friends, leaning forward in conversation, food and drinks on table',
      ],
      action: [
        'throwing confetti or flower petals in the air, caught in celebration, particles frozen mid-flight',
        'photographing an art installation with phone, turning to camera with did-you-see-that expression',
        'dancing freely with friends, mid-spin, one foot off ground, festival abandon captured',
      ],
      retouching: [
        'keep festival evidence — glitter, face paint, sunscreen, sweat, dust on feet, flower crown wilting naturally',
        'zero smoothing, preserve sunburn and festival fatigue as authentic markers, no beauty retouching',
        'keep all natural festival wear — smudged temporary tattoos, grass-stained knees, authentic lived experience',
      ],
      styling: {
        subtle: 'Current festival outfit as-is, natural sun-exposed appearance, no accessories beyond wristband',
        balanced: 'Curated festival outfit with boho elements, layered bracelets and rings, flower crown or bandana, festival makeup (glitter accent, sun-kissed glow, bold lip), braided or free-flowing festival hair',
        intense: 'Full festival editorial look (designer boho-chic, statement boots), layered body chains and jewelry, elaborate hair accessories, complete festival makeup (face gems, bold graphic eye, glitter highlight, statement lip), elaborate festival braids or styled flowing hair',
      },
    },
    {
      name: 'The Coffee Run',
      background: [
        'specialty coffee shop with exposed brick, subway tile, chalkboard menu, espresso machine gleaming',
        'sidewalk cafe table with newspaper and pastry, tree-lined street, morning pedestrian traffic',
        'minimalist Scandinavian-style cafe with light wood, white walls, single bloom in a vase, clean lines',
      ],
      lighting: [
        'morning window light through cafe glass, warm interior tungsten from pendant, mixed temperature charm',
        'bright morning sun on sidewalk, cafe awning creating shade on table, sun/shade boundary across frame',
        'large clean window light from one direction, white walls providing fill, simple and flattering',
      ],
      shadows: [
        'window light shadow camera-right, pendant warm fill from above, cafe shadow mix of warm and cool tones',
        'awning shade keeping face in soft light, bright sun patches nearby, sharp shade boundary in background',
        'single directional window shadow, very soft from white wall bounce, clean and minimal',
      ],
      colors: [
        'coffee shop palette — exposed brick warm, white subway tile, espresso brown, black steel fixtures, warm skin in morning light',
        'sidewalk morning — green tree canopy, gray sidewalk, cream pastry, coffee brown, newspaper gray, casual clothing tones',
        'Scandinavian minimal — light birch wood, white everything, single flower color, coffee brown, clean and calming',
      ],
      bokeh: [
        'sharp interior at f/5.6, espresso machine and chalkboard menu visible, cafe culture context',
        'full sharpness at f/7.1, street scene and cafe table both visible, lifestyle storytelling',
        'sharp clean interior at f/6.3, minimalist design visible, nothing needs hiding',
      ],
      expression: [
        'morning warmth — gentle Duchenne smile over coffee cup, eyes soft and half-open from early morning, genuine comfort',
        'social approachability — open friendly smile, eyes bright and welcoming, head tilted in greeting, candid warmth',
        'contemplative morning peace — eyes focused on phone or book, slight concentration, relaxed face, caught in a quiet routine moment',
      ],
      pose: [
        'standing at cafe counter waiting for order, one hip leaning against counter, arms crossed or one hand on counter, casual',
        'seated at sidewalk table, one leg crossed, one hand on coffee cup, body open to street life, relaxed observer',
        'perched on window seat in cafe, knees up, coffee cupped in both hands, looking out window then turning to camera',
      ],
      action: [
        'taking first sip of fresh coffee, eyes closing in morning pleasure, both hands on cup, steam visible',
        'checking phone while stirring coffee absently, looking up at camera mid-scroll, modern life moment',
        'reaching across table for a pastry, looking at camera with guilty-pleasure smile',
      ],
      retouching: [
        'keep morning face — slight puffiness, no makeup or minimal, natural skin before the day starts, zero smoothing',
        'preserve coffee-stained lip if visible, messy morning hair, authentic early-day appearance',
        'correct only unflattering fluorescent green cast if present, keep all natural morning skin features',
      ],
      styling: {
        subtle: 'Clean casual everyday outfit, fresh morning appearance, no accessories added',
        balanced: 'Casual-chic coffee run outfit (quality basics), simple watch, small earrings, fresh morning makeup (tinted moisturizer, groomed brows, lip balm), easy styled morning hair',
        intense: 'Elevated everyday look (premium casual, designer sunglasses), quality timepiece, delicate layered jewelry, polished effortless makeup (even-tone base, soft contour, defined brows, nude lip), professionally styled it-girl hair',
      },
    },
  ],

  // =========================================================================
  // CYBERPUNK — Neon-drenched futurism, defiant gaze, urban tech aesthetic
  // =========================================================================
  CYBERPUNK: [
    {
      name: 'The Neon Ronin',
      background: [
        'rain-slicked Tokyo alley with vertical neon kanji signs reflecting in puddles, steam rising from grates',
        'elevated monorail platform overlooking a dense megacity skyline, holographic billboards flickering in fog',
        'underground tech bazaar with exposed wiring, CRT monitor stacks, and strip LED accent lights',
      ],
      lighting: [
        'magenta-cyan bi-color split lighting — magenta key from camera-left at 45 degrees, cyan rim from camera-right, mixed color temperature',
        'overhead fluorescent tubes casting green-tinted ambient wash, single warm tungsten practical from a neon sign',
        'harsh neon sign as sole key light from below-left, dramatic uplighting with deep shadows above brow',
      ],
      shadows: [
        'hard-edged split shadow along nose bridge, magenta-cyan color spill on opposite sides, deep eye sockets',
        'strong chiaroscuro — lit side two stops brighter than shadow side, neon color bleeding into shadow areas',
        'dramatic under-chin shadow from low neon source, jaw and cheekbones sharply defined, fill at 20%',
      ],
      colors: [
        'electric magenta and deep cyan against black and chrome, desaturated skin with neon reflections on forehead and cheeks',
        'hot pink and teal palette with toxic green accents, dark clothing absorbing light, skin tone shifted cool',
        'deep indigo and amber neon, wet surfaces reflecting color, muted earth tones on subject for contrast',
      ],
      bokeh: [
        'sharp subject and immediate environment at f/4, distant neon signs slightly soft creating layered depth',
        'full scene sharpness at f/5.6, every wire and screen visible, immersive world-building',
        'sharp foreground at f/4.5, background neon rendered as soft geometric streaks from rain on glass',
      ],
      expression: [
        'intense defiant squinch — lower eyelid firmly raised, corrugator supercilii creating slight brow furrow, jaw clenched with masseter visible, unblinking direct stare',
        'cybernetic detachment — flat affect with depressor anguli oris slightly engaged, eyes wide and scanning, thousand-yard stare through camera, mechanical calm',
        'neon-lit mysterious half-smile — one corner of mouth raised by zygomaticus major asymmetrically, eyes narrowed with knowing intensity, chin down',
      ],
      pose: [
        'standing in alley center facing camera, shoulders squared, one hand at side gripping a tech device, weight evenly distributed, shot from low angle',
        'leaning back against a neon-lit wall with one foot up, arms crossed over chest, head tilted down with eyes up at camera',
        'crouched on wet ground with one knee up, forearm resting on knee, looking up at camera through rain, compact powerful stance',
      ],
      action: [
        'adjusting a leather collar or neck gear with one hand, other hand hanging at side, rain droplets on face and shoulders',
        'looking down at a glowing device held in both hands, face illuminated from below by screen light, caught mid-scan',
        'exhaling visible breath into cold neon air, one hand pushing wet hair back from forehead, mid-motion blur on fingers only',
      ],
      retouching: [
        'preserve all skin texture and pores, allow neon color cast on skin but keep underlying tone realistic, no smoothing',
        'keep rain droplets and wet-skin sheen exactly as-is, remove only sensor artifacts, preserve sweat and moisture',
        'maintain visible skin imperfections — scars, moles, pores all kept, correct only extreme color contamination from neon spill on teeth',
      ],
      styling: {
        subtle: 'Dark layered outfit enhanced with subtle reflective tape accents on collar and cuffs, matte black accessories, natural skin with neon reflections',
        balanced: 'Structured techwear layers with buckle details, chrome ring and LED-lit slim bracelet, neon accent eyeliner (magenta or cyan), matte lip, styled slicked-back hair',
        intense: 'Full cyberpunk outfit (tactical vest, reflective panels, asymmetric cut), holographic nail accents, tech-inspired earpiece, chrome chain jewelry, editorial neon makeup (bold graphic liner, holographic highlight, dark lip), sculpted futuristic hair with undercut or shaved detail',
      },
    },
    {
      name: 'The Chrome Mercenary',
      background: [
        'abandoned industrial server farm with blinking LED racks, exposed cooling pipes, emergency red lighting strips',
        'high-rise apartment with floor-to-ceiling windows overlooking neon cityscape, sparse brutalist furniture',
        'underground parking structure with concrete columns, single flickering fluorescent tube, oil-stained floor reflecting light',
      ],
      lighting: [
        'single harsh overhead spotlight creating dramatic pool of light, everything outside the pool falls to near-black',
        'cold blue LED strip accent from below eye level, warm amber practical light from window behind subject',
        'cross-lighting — red LED from camera-left, blue LED from camera-right, neutral zone in center on face',
      ],
      shadows: [
        'extreme top-down shadow — eye sockets dark, nose shadow reaching lips, chin shadow on chest, theatrical noir',
        'dual-color shadow play — blue shadows on red-lit side and red shadows on blue-lit side, complex tonal separation',
        'deep under-brow shadow concealing eyes partially, jawline sharply delineated, neck in complete shadow',
      ],
      colors: [
        'chrome silver and matte black clothing against industrial gray, red emergency light accents, cold steel palette',
        'warm amber interior glow against cold blue exterior cityscape, subject in neutral black, selective color contrast',
        'desaturated concrete grays with single saturated red element — jacket detail, LED strip, or lip color',
      ],
      bokeh: [
        'sharp environment at f/5.6, server rack LEDs rendered as pinpoint lights not blurred circles, full context visible',
        'no bokeh at f/7.1, cityscape through window fully sharp providing scale and narrative',
        'sharp subject and foreground column at f/5, distant parking structure geometry slightly soft for depth layering',
      ],
      expression: [
        'cold operational focus — orbicularis oculi neutral, pupils centered and locked on target, procerus creating single vertical line between brows, mouth a flat line',
        'post-combat exhaustion — slight parting of lips with orbicularis oris relaxed, heavy-lidded eyes from levator palpebrae fatigue, brow smooth from resignation',
        'dangerous calculation — asymmetric squinch with one eye more narrowed than the other, mentalis dimpling chin slightly, predatory assessment',
      ],
      pose: [
        'seated on industrial crate, elbows on spread knees, hands hanging between legs, hunched forward, camera at eye level',
        'standing in silhouette against window, turned three-quarter with face catching rim light, one hand on window frame',
        'leaning on concrete column with shoulder, arms crossed loosely, one ankle crossed over other, studied nonchalance',
      ],
      action: [
        'pulling on a black leather glove with deliberate focus, teeth slightly visible from concentration, caught mid-gesture',
        'lighting a scene with a handheld lighter, flame illuminating face from below, other hand cupped around flame',
        'wiping rain or sweat from face with back of hand, sleeve pushed up revealing forearm, mid-wipe motion',
      ],
      retouching: [
        'keep all skin texture including roughness and stubble shadow, preserve any visible veins on hands and forearms, no softening',
        'allow dramatic shadows to clip to black naturally, do not recover shadow detail that kills mood, preserve grain',
        'zero skin retouching — scars, lines, pores, dark circles all contribute to character, remove only lens flare artifacts',
      ],
      styling: {
        subtle: 'Current dark outfit enhanced with matte-black hardware details, functional aesthetic, no decorative accessories',
        balanced: 'Tactical-inspired layered look with cargo pockets and hardware, chrome ring, leather wrist cuff, industrial minimal makeup (matte base, sharp brows, neutral lip), structured slicked-back hair',
        intense: 'Full paramilitary techwear (modular vest, reinforced panels, reflective piping), chrome dog-tag chain, tactical gloves, mercenary-editorial makeup (sharp contour, dark smoky eye, matte black or deep red lip), severe precision-cut styled hair',
      },
    },
    {
      name: 'The Digital Oracle',
      background: [
        'circular room lined with curved screens displaying data streams, ambient blue glow from monitors, dark floor',
        'rooftop antenna array with satellite dishes and cables, city lights spreading to horizon, overcast purple sky',
        'neon-lit ramen shop interior at 2 AM, steam from kitchen, plastic curtain doorway, empty counter stools',
      ],
      lighting: [
        'screen glow as primary light source — cool blue-white from multiple monitors creating wrap-around soft fill, no hard shadows',
        'mixed practical lighting — distant city glow from below, purple sky ambient from above, face lit by handheld device',
        'warm tungsten from ramen shop interior mixed with cool neon from exterior signs, split warm-cool on face',
      ],
      shadows: [
        'minimal shadows from wrap-around screen light, subtle under-nose shadow, face evenly illuminated with blue cast',
        'upward-casting shadow from city glow below, inverted shadow pattern — forehead darker, under-chin lit',
        'warm shadow on neon side, cool shadow on interior side, complex color shadow interaction on nose and cheeks',
      ],
      colors: [
        'digital blue and data-green against matte black clothing, screen reflections on glasses or skin, monochrome tech palette',
        'deep purple sky with orange-amber city lights below, subject in dark silhouette with edge-lit details',
        'warm ramen-shop amber and exterior neon pink, steam diffusing colors, subject in dark casual clothing',
      ],
      bokeh: [
        'screens sharp at f/4.5 to show data context, slight softening only on most distant screen edges',
        'sharp rooftop detail at f/5.6, city lights in distance naturally soft from atmospheric haze not lens blur',
        'sharp interior at f/5, neon signs through plastic curtain slightly diffused by steam not bokeh',
      ],
      expression: [
        'transcendent focus — eyes wide and reflective with dilated pupils, frontalis slightly raised creating horizontal forehead lines, lips parted in revelation',
        'weary omniscience — gentle closing of eyes with orbicularis oculi softly contracted, slight exhale visible, face of someone who has seen too much data',
        'enigmatic digital half-smile — levator labii superioris barely engaged on one side, eyes locked on distant point, knowing but not telling',
      ],
      pose: [
        'seated in swivel chair facing multiple screens, body turned to camera, one hand on keyboard, other hand at chin in contemplation',
        'standing at rooftop edge with hands in pockets, wind moving jacket, face turned to camera over shoulder, three-quarter back view',
        'hunched over ramen counter with chopsticks mid-lift, steam framing face, looking sideways at camera, casual intimate angle',
      ],
      action: [
        'typing rapidly on holographic interface, fingers blurred from speed, face illuminated and focused, caught in flow state',
        'holding up a translucent data tablet at eye level, reading through it, face visible behind screen glow',
        'stirring ramen absently while staring at a small screen propped on counter, multitasking in the analog and digital',
      ],
      retouching: [
        'preserve screen reflections on skin faithfully, keep blue light cast on face, correct only if reflection creates unnatural color splotch',
        'maintain atmospheric haze and steam as-is, no clarity enhancement that kills mood, keep all skin natural',
        'zero skin smoothing, keep visible fatigue signs — dark circles, slight pallor from screen time, authentic late-night look',
      ],
      styling: {
        subtle: 'Tech-casual dark layers with clean lines, screen glow as the accessory, natural late-night skin appearance',
        balanced: 'Smart dark ensemble with subtle tech-fabric sheen, slim digital watch, single data-inspired ring, minimal screen-lit makeup (matte base, soft brow, tinted lip), tidy styled hair',
        intense: 'Full digital-aesthetic outfit (structured tech fabric, LED-accent trim), holographic visor or tech glasses, circuit-pattern jewelry, oracle-editorial makeup (metallic eyeshadow, geometric brow accent, holographic lip), elaborately styled cyberpunk hair with neon streaks',
      },
    },
    {
      name: 'The Synth Runner',
      background: [
        'graffiti-covered pedestrian overpass with neon light trails from traffic below, rain-wet railing, distant skyscrapers',
        'nightclub entrance corridor with UV blacklight strips, metallic walls, vibrating bass visible in surface reflections',
        'rooftop greenhouse converted to living space, LED grow-lights casting purple-pink on plants, city visible through foggy glass',
      ],
      lighting: [
        'neon sign key light from camera-right casting hard pink, traffic light trails providing ambient orange fill from below',
        'UV blacklight creating fluorescent glow on white clothing elements, supplemented by warm incandescent from doorway behind',
        'LED grow-light magenta-purple from above and sides through plant canopy, creating dappled colored light on face',
      ],
      shadows: [
        'hard shadow from neon sign, nose shadow cast sharply left, ambient traffic glow fills shadow side at 30% with warm tone',
        'UV creates nearly shadowless frontal light, deep shadow behind subject from doorway backlight, face flat-lit in purple',
        'dappled shadow from plant leaves creating organic patterns on face and body, complex natural-meets-tech shadow play',
      ],
      colors: [
        'hot pink neon and amber traffic light against dark concrete and wet asphalt, reflective surfaces everywhere',
        'UV purple and fluorescent white against black walls, small pops of neon yellow from club wristbands or tape',
        'magenta grow-lights and green plant foliage, organic and synthetic color contrast, warm skin tone peeking through',
      ],
      bokeh: [
        'sharp overpass detail at f/4.5, traffic light trails naturally streaked from long motion not lens bokeh, city sharp in distance',
        'sharp corridor and subject at f/5.6, full UV environment visible for immersive atmosphere',
        'sharp foreground plants and subject at f/5, distant city through foggy glass naturally soft from condensation',
      ],
      expression: [
        'adrenaline-fueled alertness — eyes wide with white visible around iris, nostrils slightly flared from nasalis, teeth slightly bared in exertion, caught mid-run',
        'bass-drop ecstasy — eyes closed, head tilted back, mouth open in silent vocalization, depressor septi pulling nose tip down from deep breath',
        'greenhouse calm — gentle defocused eyes looking through plants, soft nasal breathing, slight peaceful parting of lips, contrast to exterior chaos',
      ],
      pose: [
        'mid-stride on overpass, one hand on railing, body leaning into a turn, jacket open and flowing, dynamic diagonal composition',
        'standing in corridor with back against metallic wall, head turned to camera, one leg bent with foot on wall, arms at sides',
        'sitting cross-legged among plants on greenhouse floor, hands resting on knees, face turned up toward grow-lights, meditative',
      ],
      action: [
        'vaulting over railing with one hand, legs clearing bar, looking at camera mid-vault, rain flying off clothing',
        'pulling earbuds out with one hand, other hand reaching for club door handle, caught between two worlds',
        'misting plants with a spray bottle, face caught in the fine mist cloud, serene domestic gesture in cyberpunk setting',
      ],
      retouching: [
        'keep all rain and moisture effects on skin, preserve motion blur on extremities, sharp face, no skin smoothing',
        'maintain UV glow effects on clothing and skin, keep any visible sweat or club moisture, authentic nightlife look',
        'preserve plant shadow patterns on skin exactly, keep grow-light color cast, remove only stray leaves blocking key facial features',
      ],
      styling: {
        subtle: 'Functional dark running layers with reflective safety strips, no decorative accessories, rain-dampened natural look',
        balanced: 'Fitted techwear running kit with neon accent panels, UV-reactive bracelet, sport earbuds visible, neon-stripe eyeliner, matte sweat-proof base, aerodynamic pulled-back hair',
        intense: 'Premium cyberpunk athletics (reflective jacket, LED-lit shoes, neon piping throughout), holographic wristband, chromatic sport visor, editorial synth makeup (neon graphic eye, highlighted cheekbones, glossy lip), styled runner ponytail with neon hair wraps',
      },
    },
    {
      name: 'The Augmented Drifter',
      background: [
        'floating night market on canal with paper lanterns and neon food stall signs reflecting in dark water, crowded and alive',
        'abandoned metro station reclaimed as living space, mattress on platform, string lights along tunnel walls, graffiti murals',
        'rain-soaked intersection with crosswalk stripes glowing under streetlights, tall buildings forming urban canyon',
      ],
      lighting: [
        'paper lantern warm glow mixed with neon food-stall signage, multiple small point-light sources creating complex multi-shadow',
        'string light fairy glow along tunnel walls providing warm ambient, harsh overhead fluorescent from remaining station light',
        'overhead sodium streetlight casting strong amber downlight, reflected neon from storefronts adding color fill from sides',
      ],
      shadows: [
        'multiple soft shadows from numerous lantern sources, low contrast, warm shadow tones, face lit from multiple angles',
        'mix of warm string-light glow and harsh overhead tube creating dual shadow — soft warm and hard cool overlapping',
        'strong top-down sodium shadow under brow and nose, colorful neon fill from sides reducing contrast on cheeks',
      ],
      colors: [
        'warm lantern amber and red with neon turquoise and green food signs, water reflections doubling colors, rich saturated night palette',
        'warm string-light gold against cool concrete gray, graffiti adding random color pops, muted and lived-in palette',
        'sodium amber and neon shopfront colors — pink, blue, green — reflected on wet asphalt, urban color symphony',
      ],
      bokeh: [
        'sharp subject and nearest food stall at f/4, distant lanterns and signs slightly soft from atmospheric moisture',
        'full sharpness at f/5.6, tunnel walls and graffiti detail visible, environmental storytelling intact',
        'sharp intersection at f/5, distant building lights naturally softened by rain atmosphere not lens bokeh',
      ],
      expression: [
        'urban wanderer curiosity — raised frontalis creating horizontal lines, eyes scanning environment with wonder, mouth slightly open, discovering something new',
        'underground sanctuary peace — eyes half-closed with levator palpebrae partially relaxed, gentle exhale expression, orbicularis oris soft, safe-haven face',
        'rain-walker stoicism — face neutral with slight corrugator contraction from rain hitting brow, eyes forward and resolute, jaw set, enduring',
      ],
      pose: [
        'walking through market crowd with one hand reaching toward a food stall, other hand in jacket pocket, weaving through people',
        'lying on mattress with one arm behind head, other hand holding a book or device, looking up at camera from below, intimate',
        'standing at intersection center with arms slightly out from sides, face tilted up to rain, eyes closed, surrendering to the city',
      ],
      action: [
        'eating street food with chopsticks while walking, looking at camera mid-bite, noodles or steam visible, authentic moment',
        'plugging in string lights along tunnel wall, reaching up on tiptoes, personalizing a reclaimed space',
        'hailing a vehicle with one arm raised, other hand shielding eyes from rain, jacket collar flipped up, urgent and determined',
      ],
      retouching: [
        'preserve rain droplets on face and clothing precisely, keep all skin natural including wet-skin sheen, no smoothing',
        'keep warm-to-cool lighting transitions on skin faithful to the scene, preserve visible fatigue, authentic night-dweller look',
        'zero retouching on skin — wet hair, smudged anything, rain-streaked face all add to the narrative, remove only camera artifacts',
      ],
      styling: {
        subtle: 'Layered street clothing with subtle tech patches, market-worn look, no accessories beyond functional items',
        balanced: 'Mixed-era street layers (vintage meets techwear), woven tech-bracelet, single ear cuff, understated urban makeup (matte base, subtle shadow, warm lip), tousled street-styled hair',
        intense: 'Full augmented street aesthetic (patched techwear, holographic fabric panels, LED-accent bag), layered chain and tech-bead jewelry, AR-style visor, cyberpunk street makeup (bold eye with metallic accent, neon blush, dark lip), elaborately styled drifter hair with colored streaks',
      },
    },
    {
      name: 'The Ghost Protocol',
      background: [
        'glass elevator shaft interior ascending through a neon-lit atrium, city visible through glass floor, vertigo perspective',
        'sterile white laboratory corridor with single red emergency light activated, long perspective vanishing point',
        'dense fog-filled alley with a single overhead neon sign barely cutting through, visibility limited to ten feet',
      ],
      lighting: [
        'ascending neon light bands passing over face rhythmically as elevator rises, alternating warm and cool stripes',
        'red emergency light as sole illumination — monochromatic red casting everything in single-color drama, deep shadows',
        'overhead neon sign cutting through fog, creating defined cone of light with soft fog-diffused edges, subject half in cone',
      ],
      shadows: [
        'moving light bands creating horizontal shadow stripes across face, cinematic scanner effect, constantly shifting',
        'deep crimson shadows — entire scene monochrome red, shadow side nearly black, lit side deep scarlet, high drama',
        'fog diffusing all shadow edges to maximum softness, face has gentle gradient from lit to shadow side, ethereal',
      ],
      colors: [
        'glass and chrome with passing neon bands — cyan, magenta, amber cycling, city lights below in warm orange spread',
        'monochromatic red — skin, walls, floor all rendered in shades of red from emergency light, no other color exists',
        'fog-muted neon — whatever color the sign is becomes the entire world tint, all other colors suppressed by fog',
      ],
      bokeh: [
        'sharp glass elevator interior at f/4.5, city below slightly soft from glass floor diffusion, vertigo depth',
        'sharp corridor perspective at f/5.6, vanishing point visible, full architectural context preserved',
        'sharp subject and immediate fog at f/4, sign above sharp, alley walls dissolving into fog naturally',
      ],
      expression: [
        'disappearing act calm — face completely neutral, all facial muscles at rest, eyes looking directly through camera as if it does not exist, ghost-like',
        'emergency alertness — orbicularis oculi wide open with white showing, corrugator pulling brows together, lips pressed by orbicularis oris, pure adrenaline',
        'fog-shrouded enigma — only eyes and nose bridge visible in light cone, eyes slightly narrowed, expression ambiguous and unreadable',
      ],
      pose: [
        'standing center of glass elevator, hands at sides, feet together, perfectly still and vertical as world moves around them',
        'pressed against corridor wall, body flat, head turned to camera, hands flat against wall, alert and cornered pose',
        'emerging from fog toward camera, one foot forward mid-step, arms loose at sides, appearing from nothing',
      ],
      action: [
        'pressing elevator button with gloved finger, face reflected in chrome panel, looking at own reflection',
        'moving quickly down corridor with coat trailing, one hand on wall for guidance, captured mid-stride at 1/60s shutter drag',
        'lighting a match or flare in fog, spark illuminating face for one instant, hand cupped around flame against moisture',
      ],
      retouching: [
        'preserve neon light-band color effects on skin faithfully, keep glass reflections, zero skin modification',
        'maintain monochromatic red integrity — do not correct red cast, it is the scene, keep all skin texture visible in red tones',
        'keep fog diffusion on skin edges natural, do not sharpen what fog is softening, preserve atmospheric continuity',
      ],
      styling: {
        subtle: 'Minimal dark clothing with zero identifying features, no accessories, anonymous clean appearance',
        balanced: 'Structured dark monochrome layers, single black ring, matte-black watch, ghost-protocol makeup (matte refined base, erased brows, nude lip), slicked-back invisible-styling hair',
        intense: 'Full stealth-aesthetic outfit (matte black tactical layers, face-framing high collar), reflective contact lenses effect, minimal chrome ear stud, editorial ghost makeup (extreme matte base, smoked-out eyes, matte concealer lip), severe slicked or buzzed styling',
      },
    },
  ],

  // =========================================================================
  // EDITORIAL — High fashion, editorial intensity, angular geometry
  // =========================================================================
  EDITORIAL: [
    {
      name: 'The Vogue Monolith',
      background: [
        'stark white cyclorama studio with seamless floor-to-wall curve, single black geometric prop, controlled emptiness',
        'brutalist concrete building facade with deep rectilinear shadows, no signage, raw architectural form',
        'polished black marble floor extending to infinity, reflected studio lighting creating mirror-world symmetry',
      ],
      lighting: [
        'large octabox key from directly above at 0-degree angle, creating butterfly shadow under nose, beauty dish fill at 1:4 ratio from below',
        'hard single strobe with 10-degree grid from camera-right at 90 degrees, razor-sharp light edge bisecting face',
        'dual strip softboxes flanking subject at 3 and 9 o\'clock, creating rim light on both sides, face lit by reflected fill only',
      ],
      shadows: [
        'butterfly shadow under nose and lower lip from overhead key, symmetrical and geometric, fill at 25% preserving drama',
        'half-face in complete shadow from hard grid light, shadow edge razor-sharp along nose bridge, high contrast',
        'face in soft shadow with bright rim on both cheekbones and jawline, inverted lighting, editorial and bold',
      ],
      colors: [
        'pure black and white with single vermillion accent — lip color or fabric, high contrast monochrome approach',
        'desaturated cool palette — platinum, slate, ice blue — with warm skin as only organic tone',
        'all-black wardrobe against white void, skin tone and hair as the only color information in entire frame',
      ],
      bokeh: [
        'no bokeh — infinite white or black background has no detail to blur, focus on subject isolation through tone not depth',
        'sharp concrete texture at f/7.1, architectural lines in full focus providing geometric frame for subject',
        'sharp marble reflection at f/5.6, mirrored symmetry fully visible, no softening of reflected image',
      ],
      expression: [
        'high fashion blank stare — all muscles at calculated rest, eyes looking through camera without emotion, lips precisely closed, inhuman composure',
        'angular jawline emphasis — jaw thrust forward and slightly left, masseter tensed creating shadow line, eyes narrowed to slits, fierce assessment',
        'editorial intensity — one eyebrow raised by frontalis unilaterally, slight nostril flare from nasalis, mouth corner pulled down by depressor anguli oris, controlled disdain',
      ],
      pose: [
        'standing dead center of frame, shoulders perfectly square to camera, arms rigid at sides, chin elevated 15 degrees, confrontational symmetry',
        'extreme three-quarter turn showing shoulder blade line, face turned back to camera over trailing shoulder, severe angular composition',
        'seated on invisible pedestal, one leg extended at 45 degrees, other bent at 90, hands placed on knee with geometric precision',
      ],
      action: [
        'removing a long glove from one hand with slow deliberate pull, caught mid-removal, theatrical gesture',
        'turning head sharply to camera as if just noticing its presence, hair still in motion, face arrived but body follows',
        'placing one hand flat on face covering one eye, fingers spread in geometric pattern, editorial gesture',
      ],
      retouching: [
        'preserve pore texture under studio light, remove only temporary blemishes under 1mm, keep all moles, freckles, and scars',
        'no frequency separation smoothing, keep natural shine on T-zone, correct wardrobe wrinkles only if they break silhouette line',
        'maintain hard shadow edges precisely — do not soften what the light created, preserve skin texture in highlight and shadow equally',
      ],
      styling: {
        subtle: 'Editorial minimal with perfect fit, no accessories, pristine clean appearance as the statement',
        balanced: 'One statement designer piece (structured shoulder blazer or sculpted top), architectural single earring, sculpted makeup (sharp contour, one defined feature), precision-styled hair',
        intense: 'Full Vogue editorial (couture silhouette, dramatic proportions, avant-garde fabric), statement geometric jewelry, bold editorial makeup (graphic liner, sculpted brows, vermillion lip or high-drama eye), architecturally sculpted hair',
      },
    },
    {
      name: 'The Abstract Geometry',
      background: [
        'color-blocked studio set — one wall bright coral, floor deep navy, ceiling white, hard geometric color boundaries',
        'mirrored room with infinite reflections, chrome frames, subject multiplied endlessly in background',
        'oversized geometric sculptures in a gallery space — cubes, spheres, triangles — in matte primary colors',
      ],
      lighting: [
        'colored gel lighting — blue from camera-left, orange from camera-right, creating complementary split on face and body',
        'ring light directly on camera axis, flat frontal illumination with distinctive circular catchlight in eyes',
        'single large window from camera-left with black flag cutting light into hard rectangular shape on subject',
      ],
      shadows: [
        'blue shadow on orange-lit side and orange shadow on blue-lit side, color theory in shadow form, face as canvas',
        'minimal shadows from frontal ring light, flat and graphic, shadow visible only behind subject as dark outline',
        'hard rectangular shadow edge across body from flagged window, geometric light-to-shadow transition on face',
      ],
      colors: [
        'complementary color scheme — coral and teal, purple and gold, or red and green — intentional color tension',
        'primary colors — pure red, blue, yellow — as set elements, subject in black to absorb and contrast',
        'warm-cool face split — warm gel left, cool gel right, face becomes the color wheel intersection',
      ],
      bokeh: [
        'full sharpness at f/7.1, color-blocked walls providing essential graphic context, every edge must be razor-sharp',
        'sharp reflections at f/5.6, mirror depth creating layered repetition, each reflection equally sharp',
        'sharp sculptures at f/6.3, geometric forms in full focus providing visual tension with organic human form',
      ],
      expression: [
        'geometric face — jaw angle exaggerated by lighting, zygomatic arch highlighted, expression reduced to pure form, muscles neutral, face as architecture',
        'mirror-world dissonance — slight asymmetry in expression, one eye wider than other, one corner up while other flat, unsettling beauty',
        'sculpture stillness — face frozen in transition between two expressions, caught between smile and neutral, suspended animation',
      ],
      pose: [
        'body forming angular shape — one arm at 90 degrees overhead, other at 45 degrees from body, legs in contrapposto, human geometry',
        'profile shot with body twisted so shoulders face camera while face shows strict profile, spiral pose, tension between planes',
        'lying on colored floor, shot from directly above, body arranged in star or asymmetric spread, graphic composition',
      ],
      action: [
        'reaching toward own reflection in mirror with fingertips almost touching, face in profile, existential gesture',
        'holding a geometric prop — cube, sphere — at arm\'s length, examining it, face lit by reflected color from prop surface',
        'walking through color-block boundary on set, body split between two color zones, caught mid-transition',
      ],
      retouching: [
        'keep color gel effects on skin precisely as lit, do not neutralize creative color, preserve all skin texture under colored light',
        'maintain mirror reflections faithfully, do not remove any natural imperfection visible in reflections',
        'preserve geometric shadow lines exactly — these are compositional elements, not flaws, keep skin texture in all zones',
      ],
      styling: {
        subtle: 'Clean geometric-cut clothing with color-blocked detail, no accessories, natural appearance with color-gel reflections on skin',
        balanced: 'Color-blocked designer separates matching the set, single geometric statement ring, artistic makeup (complementary color lip or graphic eye matching set), angular precision-cut hair',
        intense: 'Full abstract-fashion outfit (deconstructed asymmetric pieces, color-blocked like the set), sculptural jewelry (geometric ear cuff, angular bracelet), avant-garde makeup (color-split face, geometric painted elements, bold lip), sculpted geometric hair',
      },
    },
    {
      name: 'The Architectural Frame',
      background: [
        'massive concrete staircase with strong diagonal lines, Tadao Ando-style smooth cast concrete, geometric shadow patterns',
        'steel and glass modernist building entrance with revolving door reflections and cantilevered awning shadow',
        'parking garage ramp spiral, clean painted concrete, fluorescent tubes lining the curve, urban infrastructure as set',
      ],
      lighting: [
        'direct midday sun creating hard architectural shadows, subject placed at shadow-light boundary, extreme contrast',
        'soft overcast light with glass building reflections adding directional fill, even but dimensional',
        'fluorescent tube practical lighting following garage spiral, cold industrial illumination, even and flat with green cast',
      ],
      shadows: [
        'hard diagonal staircase shadow crossing subject at 45 degrees, sun creating deep architectural shadow pattern on skin',
        'soft shadow with reflected fill from glass, gentle modeling on face, building canopy creating overhead shade',
        'minimal shadow from omnidirectional fluorescent, flat lighting with subtle form from curved wall geometry',
      ],
      colors: [
        'raw concrete gray with warm skin as sole color, blue sky accent above, monochrome architecture meets organic subject',
        'steel blue-gray and green glass with warm golden reflection, subject in neutral tones, building colors dominate',
        'parking concrete yellow-gray with painted stripe accents, fluorescent green-white, urban utility palette',
      ],
      bokeh: [
        'sharp concrete and stairs at f/8, full architectural geometry visible, every shadow line in focus',
        'sharp glass and steel at f/6.3, building reflections legible, architectural context intact',
        'full sharpness at f/5.6, garage spiral fully visible providing strong leading lines to subject',
      ],
      expression: [
        'architectural stillness — face as composed as the building, neutral with depressor supercilii creating subtle intensity above eyes, mouth firm and geometric',
        'glass-reflected contemplation — eyes looking past camera at own reflection in building glass, soft focus in gaze, dreamy yet structured',
        'industrial strength — jaw set, masseter defined, direct challenging stare, brow low from orbicularis oculi tension, unflinching',
      ],
      pose: [
        'ascending staircase mid-stride, body diagonal matching stair angle, one hand on railing, face turned to camera, dynamic architectural line',
        'standing in revolving door frame, body bisected by glass partition, face in one section, body in another, fragmented and editorial',
        'walking up parking ramp spiral with long stride, body following curve, shot from below emphasizing ramp geometry',
      ],
      action: [
        'dragging fingertips along concrete wall while walking, texture interaction between skin and architecture, tactile moment',
        'pushing through glass revolving door with one hand, caught mid-rotation, movement frozen in architectural frame',
        'sitting on parking ramp edge with legs dangling over lower level, looking up at camera, casual defiance of scale',
      ],
      retouching: [
        'preserve hard architectural shadow patterns on skin exactly, do not soften shadow edges, keep skin texture visible in both lit and shadow zones',
        'correct fluorescent green cast on skin only if extreme, keep architectural lighting character, zero skin smoothing',
        'maintain concrete texture reflection on skin if present, keep all natural features, remove only construction dust if on lens',
      ],
      styling: {
        subtle: 'Minimal structural clothing with clean silhouette, no accessories, natural concrete-reflected skin appearance',
        balanced: 'Structured minimalist coat or jacket with strong shoulders, slim architectural watch, single bar earring, architectural makeup (strong brow, sharp contour, nude lip), sleek structured hair',
        intense: 'Full architectural fashion (Brutalist-inspired structured pieces, angular silhouette), statement geometric necklace, modernist cuff bracelet, editorial architectural makeup (extreme contour, graphic brow, matte bold lip), severe geometric bob or sculpted updo',
      },
    },
    {
      name: 'The Haute Minimalist',
      background: [
        'single-color painted wall — deep burgundy, forest green, or Klein blue — with no other visual elements, pure color field',
        'natural linen backdrop with visible weave texture, hung with slight drape ripples, warm neutral tone',
        'weathered plaster wall with natural patina — peeling paint, exposed underlayers, wabi-sabi texture, muted earthy tones',
      ],
      lighting: [
        'large umbrella key from camera-left at 30 degrees, silver reflector fill from camera-right at 1:3 ratio, classic portrait',
        'natural window light from directly behind camera, flat and even, no directional drama, honest and revealing',
        'single bare Edison bulb from above-left as warm key, no fill, let shadows fall naturally, intimate and raw',
      ],
      shadows: [
        'gentle loop shadow on nose, soft edge, fill from silver reflector preserving detail at 50%, classic and controlled',
        'near-flat shadow from frontal window light, minimal modeling, face fully revealed without sculpting',
        'warm golden shadow from Edison bulb, deep eye socket shadow, chin shadow on neck, intimate and old-master quality',
      ],
      colors: [
        'single bold background color contrasting with skin tone, clothing matched to background or pure black, color field painting approach',
        'warm neutral linen with natural skin tones, entire palette within a 20-hue range, quiet and cohesive',
        'patina wall tones — ochre, sage, cream, rust — with subject in complementary or harmonious earth tones',
      ],
      bokeh: [
        'no bokeh needed — flat background has no depth information, subject stands 3 feet from wall, clean shadow on background',
        'sharp linen texture at f/5.6, weave visible providing tactile quality to image, no blur',
        'sharp plaster texture at f/5.6, patina detail visible and important to composition, full focus',
      ],
      expression: [
        'minimalist serenity — all facial tension released, levator palpebrae at rest giving slightly heavy-lidded calm, lips neutral with corners at rest, inner peace externalized',
        'direct honest confrontation — eyes fully open and centered, no squinch no smile no artifice, face presented as-is, radical vulnerability',
        'old-master warmth — gentle Duchenne crinkle at eye corners from orbicularis oculi, soft closed-mouth smile, zygomaticus major at 20%, timeless and kind',
      ],
      pose: [
        'headshot framing — shoulders barely visible, face fills 60% of frame, head straight, no tilt, centered, the face IS the composition',
        'three-quarter bust shot, body angled 25 degrees, face turned to camera, classic portrait framing, one shoulder forward',
        'full-body standing against wall, arms at sides, feet together, body as simple vertical line against color field',
      ],
      action: [
        'no action — absolute stillness, the subject simply exists in the frame, presence is the action',
        'one hand raised to touch own collarbone gently, intimate self-referential gesture, eyes on camera',
        'turning slowly to face camera, caught at 85% of the turn, slight motion blur on hair tips only, emergence',
      ],
      retouching: [
        'zero smoothing — this lighting reveals everything and that is the point, keep every pore, line, and feature, honest portrait',
        'preserve linen and plaster texture reflections on skin, keep all natural shine, remove nothing from the face',
        'minimal — correct only white balance if Edison bulb creates extreme orange cast on skin, keep all skin features and texture',
      ],
      styling: {
        subtle: 'Single perfect garment with impeccable fit, nothing else, skin and garment are the entire statement',
        balanced: 'Refined minimalist outfit in single tone, one barely-there gold chain, subtle stud earring, understated haute makeup (natural radiant skin, groomed brows, tinted lip), effortlessly perfect hair',
        intense: 'Couture minimalist single-piece (draped silk, sculpted knit, or tailored perfection), single statement earring or cuff, editorial minimalist makeup (refined even-tone base, one bold element — lip or eye, never both), immaculate salon-perfect hair',
      },
    },
    {
      name: 'The Power Silhouette',
      background: [
        'massive floor-to-ceiling window with overexposed white sky, subject rendered as near-silhouette with rim light detail',
        'illuminated acrylic panel wall glowing soft white, subject in dark relief against controlled backlight',
        'golden sunset through industrial warehouse windows, long horizontal light shafts, subject positioned in light beam',
      ],
      lighting: [
        'strong backlight only from window — 3 stops over key, face in shadow with subtle ambient fill from room at 15%, silhouette emphasis',
        'acrylic backlight panel providing even rim, small reflector from camera position adding 30% fill to face, controlled reveal',
        'golden hour backlight through warehouse window creating strong warm rim, face lit by reflected golden bounce from opposite wall',
      ],
      shadows: [
        'face predominantly in shadow, only rim light defining head shape and shoulder line, shadow IS the portrait',
        'soft shadow on face with luminous rim, gentle gradient from lit edge to shadowed center, controlled and beautiful',
        'warm shadow on face with golden rim, lens-side shadow at 70% from warm bounce fill, low-contrast warm-tone shadow',
      ],
      colors: [
        'near-monochrome — bright white background, dark subject, minimal color information, graphic black-and-white feel in color',
        'cool white backlight with warm skin fill, temperature contrast between rim and face, subtle two-tone',
        'full golden palette — warm rim, warm fill, warm skin, everything bathed in end-of-day amber, monochrome warmth',
      ],
      bokeh: [
        'background blown to white, no detail to blur, subject edge sharpness is the only focus concern at f/4',
        'sharp acrylic panel edge at f/5.6, clean backlight with no visible texture in panel, graphically clean',
        'sharp warehouse architecture at f/5, window frame and light beams fully visible providing scale and drama',
      ],
      expression: [
        'silhouette mystery — expression conveyed through head angle and jaw profile only, features mostly hidden, suggestion over revelation',
        'revealed beauty — gentle confident expression emerging from shadow, Duchenne smile with orbicularis oculi creating eye crinkle, warm in cool light',
        'golden hour bliss — face tilted slightly toward warm light, eyes nearly closed from brightness, peaceful squint, depressor supercilii relaxed',
      ],
      pose: [
        'standing profile silhouette, perfect posture, chin up, hands at sides, body as graphic shape, negative space composition',
        'facing camera with arms slightly away from body creating visible waist separation, head tilted 10 degrees, open and luminous',
        'walking through light beam, body three-quarter angle, one arm swinging, golden light catching motion, dynamic and warm',
      ],
      action: [
        'arms raised overhead in stretch or celebration, body forming Y-shape silhouette against bright window, triumphant',
        'adjusting hair with one hand, arm creating triangle of negative space, backlight catching flyaway strands, editorial beauty gesture',
        'catching golden light on extended hand, palm up, fingers spread, testing the light like testing water temperature',
      ],
      retouching: [
        'preserve silhouette edge sharpness, do not add fill light in post that was not there in reality, honor the shadow',
        'keep rim light flare and haze natural, do not remove atmospheric effects, preserve all visible skin detail in fill-lit areas',
        'golden tone preservation — do not cool down the warmth, keep amber cast as photographed, skin texture visible in all lit areas',
      ],
      styling: {
        subtle: 'Current outfit as dark silhouette, rim-light defining the shape, no accessories visible in shadow',
        balanced: 'Structured outfit with strong shoulder line catching rim light, single piece catching backlight (watch or earring), silhouette-optimized makeup (highlighted rim-lit edge, soft features), hair styled for backlit halo effect',
        intense: 'Dramatic silhouette garment (cape, structured coat, or flowing gown), jewelry chosen for edge-light sparkle (crystal earring, metallic cuff), editorial silhouette makeup (highlighted cheekbone in rim light, dramatic eye for shadow reveal), dramatic backlit hair with flyaway halo',
      },
    },
    {
      name: 'The Avant-Garde Statement',
      background: [
        'deconstructed fashion studio — fabric bolts, dressmaker forms, pins and scissors on surfaces, creative chaos organized',
        'art gallery white cube with single large abstract painting as backdrop, gallery track lighting above',
        'industrial loading dock with corrugated metal roll-up door half open, concrete floor, raw utilitarian space',
      ],
      lighting: [
        'harsh beauty dish from above at steep 60-degree angle, creating deep eye socket shadow and bright forehead-nose-chin line',
        'gallery track spotlight as key, sharp defined pool of light, subject partially lit and partially in gallery shadow',
        'overcast daylight through half-open loading dock door, soft directional from one side, industrial ambient fill from interior',
      ],
      shadows: [
        'deep eye shadow from steep beauty dish, raccoon-eye effect with bright nose bridge and cheekbones, extreme and intentional',
        'hard spotlight edge crossing subject at unusual angle, part of face bright, part in complete gallery darkness',
        'soft directional shadow from dock door, gentle falloff from lit to shadow side, gritty but not harsh',
      ],
      colors: [
        'chaotic studio colors — thread spools, fabric swatches, colored pins — rainbow accents against neutral subject',
        'white gallery with single painting providing all color, subject in black absorbing and framing the art',
        'industrial gray and rust with corrugated metal texture, concrete neutrality, subject\'s skin as warmest element',
      ],
      bokeh: [
        'sharp studio detail at f/5.6, creative tools visible providing narrative context, no blur needed',
        'sharp gallery space at f/6.3, painting detail visible and important to composition, artwork legible',
        'sharp loading dock at f/5.6, metal texture and concrete visible, industrial rawness fully present',
      ],
      expression: [
        'avant-garde provocation — one eyebrow raised dramatically by frontalis unilateral contraction, mouth pulled down at one corner, confrontational and theatrical',
        'gallery contemplation — eyes soft and slightly unfocused as if absorbing the painting behind, lips parted in thought, intellectual beauty',
        'industrial rawness — no expression management, face captured as-is, whatever emotion is genuinely present, unperformed authenticity',
      ],
      pose: [
        'seated on studio table surrounded by creative tools, legs crossed, one hand resting on fabric bolt, owning creative space',
        'standing in gallery with back to painting, one hand touching wall beside frame, mirroring the art\'s composition in body language',
        'leaning against half-open loading dock door, body half inside half outside, one foot in each world, liminal positioning',
      ],
      action: [
        'draping fabric over own shoulder with one hand, other hand holding scissors, caught mid-creation, editorial as process',
        'gesturing at painting with open hand, head turned to camera as if explaining art to viewer, curating and performing',
        'stepping over dock threshold with one foot, caught between industrial interior and exterior world, decisive moment',
      ],
      retouching: [
        'keep beauty dish eye shadow effect intact, do not lighten deep shadows, preserve all skin texture under harsh overhead light',
        'maintain gallery spotlight edge on face precisely, do not blend or soften the hard light-to-shadow transition',
        'zero retouching — industrial context demands authentic presentation, every mark and feature stays, raw editorial honesty',
      ],
      styling: {
        subtle: 'Current outfit with editorial attitude, raw and unadorned, the absence of styling IS the statement',
        balanced: 'One deconstructed designer piece (asymmetric jacket or draped fabric), single oversized ring, avant-garde makeup (one bold unconventional element), textured directional hair',
        intense: 'Full avant-garde editorial (deconstructed couture, mixed textures, provocative proportions), sculptural statement jewelry, bold experimental makeup (painted elements, dramatic texture, non-traditional colors), editorial-sculpted or deliberately deconstructed hair',
      },
    },
  ],

  // =========================================================================
  // FAMILY — Warm connection, genuine emotion, protective love, natural light
  // =========================================================================
  FAMILY: [
    {
      name: 'The Sunday Morning',
      background: [
        'sunlit kitchen with wooden table, scattered breakfast items, morning light through sheer curtains, lived-in warmth',
        'cozy living room with plush sofa, throw blankets, children\'s books on coffee table, soft natural disorder',
        'backyard porch with rocking chairs, potted plants, morning dew on wooden railing, suburban tranquility',
      ],
      lighting: [
        'soft morning window light from camera-left, sheer curtain diffusion, warm 5200K daylight, natural and unhurried',
        'large south-facing window providing wrap-around ambient, no harsh directional light, living room softness',
        'dappled porch morning light through tree canopy, warm spots and cool shadows, organic and gentle',
      ],
      shadows: [
        'very soft shadows from diffused window light, gentle under-chin shadow, fill at 70% from white walls, low contrast',
        'near-flat lighting from large ambient source, minimal shadow modeling, even and forgiving, family-friendly',
        'dappled shadow pattern from leaves on face and body, complex but low contrast, natural and playful',
      ],
      colors: [
        'warm breakfast palette — golden toast, amber honey, white ceramic, wooden table, soft pastels in clothing',
        'cozy earth tones — cream sofa, rust throw, warm wood floor, natural fabrics, muted and inviting',
        'green garden tones from porch view, warm wood, terracotta pots, morning sky blue, nature\'s neutral palette',
      ],
      bokeh: [
        'sharp kitchen at f/5.6, breakfast items visible telling a story, environmental portrait with full context',
        'sharp living room at f/5, books and blankets in focus providing family narrative, no blur needed',
        'sharp porch and garden at f/5.6, plants and rocking chairs visible, full domestic scene intact',
      ],
      expression: [
        'warm genuine connection — full Duchenne smile with orbicularis oculi deeply engaged creating real eye crinkle, zygomaticus major lifting cheeks high, visible teeth, unstoppable joy',
        'protective loving gaze — eyes soft and focused downward as if watching a child, gentle closed-mouth smile, levator labii superioris barely active, tender and shielding',
        'natural shared laughter — mouth wide open in genuine laugh with risorius pulling corners wide, eyes squeezed nearly shut, head tilted back slightly, uncontrollable mirth',
      ],
      pose: [
        'seated at kitchen table with hands wrapped around coffee mug, body relaxed and leaning slightly forward, open and welcoming',
        'sunk into sofa corner with legs tucked under, one arm along sofa back, body language open and relaxed, perfectly at home',
        'leaning on porch railing with forearms resting on wood, body angled toward garden, face turned to camera, peaceful morning',
      ],
      action: [
        'pouring coffee or juice into a mug with one hand, other hand steadying the cup, looking at camera with morning smile',
        'reading a book aloud with animated expression, one hand holding book open, other hand gesturing to illustrate the story',
        'watering porch plants with a small watering can, free hand touching a leaf, nurturing domestic gesture',
      ],
      retouching: [
        'zero skin smoothing — morning face is the real face, keep pillow creases on cheek if visible, under-eye shadows from sleep, all natural',
        'preserve the mess — flyaway hair, wrinkled pajamas, no grooming corrections, authenticity is the aesthetic',
        'correct only extreme white balance from mixed indoor-outdoor light, keep all skin features, warmth over perfection',
      ],
      styling: {
        subtle: 'Comfortable home clothes with clean appearance, natural no-makeup face, no accessories, bare feet acceptable',
        balanced: 'Cozy quality pajamas or casual loungewear, simple watch, small stud earrings, warm natural makeup (tinted moisturizer, soft brow, lip balm), soft morning hair',
        intense: 'Elevated weekend wear (premium knit, quality robe), delicate necklace and stud earrings, polished but warm natural makeup (even-tone base, defined brows, rosy cheek, nude lip), neatly styled effortless morning hair',
      },
    },
    {
      name: 'The Generations Portrait',
      background: [
        'family home hallway with framed photos on walls, patterned carpet, warm overhead pendant lighting, generational history visible',
        'garden bench under a large tree, dappled afternoon light, flower beds in background, timeless outdoor setting',
        'formal living room with traditional furniture, family heirlooms on shelves, lace curtains, warm and storied interior',
      ],
      lighting: [
        'warm overhead pendant with window fill from camera-right, mixed warm sources, cozy and indoor, golden quality',
        'afternoon sun filtered through tree canopy, backlight with natural fill from open sky, warm and gentle',
        'window light through lace curtains creating soft patterned illumination, supplemented by warm interior lamps',
      ],
      shadows: [
        'warm pendant shadow under nose and chin, soft edge, window fill at 50%, warm-toned shadow areas',
        'tree-dappled shadows on face, low contrast, backlight creating hair rim, open shade quality on face',
        'lace curtain shadow pattern on face and body, delicate and ornamental, low contrast and feminine',
      ],
      colors: [
        'warm hallway tones — amber pendant, dark wood frames, patterned carpet reds and golds, generational warmth',
        'garden greens and flower colors, afternoon warm light, natural earth palette, seasonal and organic',
        'traditional interior palette — dark wood, cream lace, brass fixtures, rich upholstery colors, heritage warmth',
      ],
      bokeh: [
        'sharp hallway at f/5, family photos on walls visible and meaningful, environmental storytelling essential',
        'sharp garden at f/5.6, tree and flowers in focus, setting is co-subject with person, full depth',
        'sharp interior at f/5, heirlooms and furniture visible providing family context, no blur',
      ],
      expression: [
        'generational pride — deep warm smile with crow\'s feet fully expressed, eyes glistening with emotion, levator labii superioris and zygomaticus major creating full joyful expression',
        'protective patriarch or matriarch gaze — steady unwavering eyes with soft kindness, slight closed-mouth smile of contentment, brow relaxed and smooth',
        'shared family resemblance smile — natural resting expression showing family features, comfortable in own face, gentle ease without performing emotion',
      ],
      pose: [
        'standing in hallway with one hand on framed family photo, other arm at side, body angled toward camera, connecting past to present',
        'seated on garden bench with knees together, hands folded in lap, upright posture with dignity, formal yet warm',
        'standing beside mantelpiece with one hand resting on it, surrounded by family objects, camera at eye level, direct connection',
      ],
      action: [
        'adjusting a framed photo on the wall, straightening it with care, looking back at camera with pride',
        'gesturing to someone off-camera with welcoming wave, mid-invitation, beckoning family to join',
        'holding a family heirloom — teacup, brooch, watch — delicately in both hands, presenting it to camera with reverence',
      ],
      retouching: [
        'preserve ALL age lines, wrinkles, and age spots — these are the portrait\'s story, zero smoothing, dignity in reality',
        'keep natural silver hair, visible veins, sun spots, every mark of lived life, remove only active blemishes if requested',
        'correct only mixed-source color temperature issues, keep every skin feature, generational faces deserve honest representation',
      ],
      styling: {
        subtle: 'Current outfit tidied for the portrait, natural aged appearance celebrated, no accessories added',
        balanced: 'Classic well-fitted outfit in timeless style, simple watch or wedding band, pearl or gold studs, warm understated makeup (even base, gentle blush, neutral lip), neatly styled traditional hair',
        intense: 'Heirloom-quality outfit (tailored blazer or elegant dress), coordinated generational jewelry (grandmother brooch or father watch as heirloom), polished traditional makeup (warm contour, defined brows, classic lip), salon-finished elegant hair',
      },
    },
    {
      name: 'The Backyard Adventure',
      background: [
        'lush green backyard with tire swing, sandbox, toy trucks scattered on grass, childhood in full bloom',
        'community park with playground visible in distance, large shade tree, picnic blanket on grass, afternoon leisure',
        'suburban backyard with inflatable pool, garden hose coiled on grass, fence with climbing vines, summer day',
      ],
      lighting: [
        'full bright afternoon sun with open sky fill, even outdoor lighting, white cloud diffusion, clean daylight 5500K',
        'shade tree creating overhead filter, bright ambient from open areas, face in gentle open shade',
        'late afternoon sun at 30-degree angle creating warm directional key, lawn bounce providing green-shifted fill',
      ],
      shadows: [
        'soft outdoor shadow from diffused afternoon sun, minimal under-chin shadow, fill from sky and ground, even and cheerful',
        'tree shade creating overhead canopy effect, no direct shadow on face, ambient and even, flattering outdoor light',
        'warm afternoon shadow camera-left, soft edge, lawn bounce fill at 60%, low contrast and playful',
      ],
      colors: [
        'bright primary toy colors against green grass and blue sky, saturated and joyful, childhood palette',
        'park greens with picnic blanket pattern, natural wood and sky, relaxed nature palette',
        'summer backyard blues and greens — pool, hose, grass, sky — with warm skin tone center, seasonal vitality',
      ],
      bokeh: [
        'sharp backyard at f/6.3, toys and swing visible telling family story, environmental context essential',
        'sharp park at f/5.6, playground in distance providing scale, full scene in focus',
        'sharp backyard at f/5.6, pool and garden in focus, summer day fully documented',
      ],
      expression: [
        'playful parent energy — wide open Duchenne smile, orbicularis oculi creating deep eye crinkles, mouth open in mid-laugh, zygomaticus major at maximum, pure play',
        'watching children play — tender soft-focus gaze directed off-camera, gentle smile with zygomaticus at 40%, slightly teary-eyed pride, emotional observation',
        'caught in action joy — surprised delighted expression, eyebrows raised by frontalis, mouth in O-shape from orbicularis oris, water splash or surprise moment',
      ],
      pose: [
        'crouched at child height, arms open wide for a hug, knees bent, body language of receiving and welcoming',
        'seated on grass with legs crossed, leaning back on arms, face tilted up to sun, relaxed weekend posture',
        'mid-run across lawn, one foot off ground, arms in running position, body leaning forward, dynamic parent chase',
      ],
      action: [
        'pushing invisible tire swing with both hands extended, weight forward, about to step back, playground parent',
        'setting up a picnic spread on blanket, kneeling with one hand placing a plate, other hand holding food, hosting gesture',
        'spraying garden hose with thumb creating arc of water, laughing, other hand shielding own face, playful chaos',
      ],
      retouching: [
        'zero retouching — sweat, grass stains, messy hair, sunscreen sheen all stay, outdoor play is authentic',
        'keep sun squint lines and forehead creases from bright light, preserve tanned skin areas, no evening out',
        'correct only extreme green grass color bounce on skin if unnatural, keep all freckles, sun exposure, and natural features',
      ],
      styling: {
        subtle: 'Casual outdoor play clothes, natural sun-exposed appearance, no accessories, sneakers or bare feet',
        balanced: 'Quality casual outdoor outfit (well-fitted tee and shorts), sport watch, simple stud earrings, natural SPF-glowing skin, practical tied-back hair',
        intense: 'Coordinated family outdoor wear with visible quality, fun accessories (quality sunglasses, canvas hat), polished-but-approachable makeup (fresh dewy base, warm blush, lip tint), styled ponytail or sporty braided hair',
      },
    },
    {
      name: 'The Holiday Gathering',
      background: [
        'dining table set for a feast with mismatched plates, candles, serving dishes, centerpiece flowers, organized abundance',
        'living room decorated for holidays — string lights, seasonal decor, family gathered on multiple seating levels',
        'kitchen mid-preparation with flour-dusted counters, mixing bowls, recipe cards, warm stove light in background',
      ],
      lighting: [
        'warm candlelight from table centerpiece mixed with overhead pendant at 2800K, intimate golden ambient',
        'string light twinkle creating multiple tiny warm sources, supplemented by fireplace glow and overhead lamp, magical warmth',
        'kitchen practical lighting — under-cabinet LEDs and overhead fluorescent creating mixed temperature, warm stove light accent',
      ],
      shadows: [
        'soft candlelight shadows dancing slightly, warm tones in shadow areas, gentle under-face modeling, romantic dinner lighting',
        'multiple tiny shadows from string lights, low contrast, warm everywhere, sparkle in eyes from multiple catchlights',
        'kitchen overhead shadow under brow and nose, fill from counter reflections and warm stove, working-environment lighting',
      ],
      colors: [
        'feast palette — golden candle glow, red wine in glasses, green garnish, white plates, warm wood table, abundant and celebratory',
        'holiday palette — string light gold, seasonal reds and greens, warm wood and fabric tones, memory-tinted warmth',
        'kitchen working palette — white flour on surfaces, warm batter tones, copper pots, stainless steel accents, creative mess colors',
      ],
      bokeh: [
        'sharp table setting at f/4.5, candle flames sharp, dishes and food visible, feast context important',
        'sharp interior at f/4, string lights rendered as small defined stars not blurred circles, full room visible',
        'sharp kitchen at f/5, bowls and ingredients in focus, baking narrative fully readable',
      ],
      expression: [
        'feast-table warmth — genuine smile with eyes glistening from candlelight and emotion, orbicularis oculi softly engaged, mouth in mid-toast or mid-story',
        'holiday nostalgia — eyes slightly watery with happy memory activation, soft Duchenne crinkle, gentle closed-mouth smile, emotional presence',
        'baking focus turning to camera — flour-dusted cheek, surprised smile at being photographed, eyebrows raised by frontalis, caught in the act',
      ],
      pose: [
        'seated at head of table with arms extended toward guests, one hand holding raised glass, body open and hosting',
        'nestled in armchair with legs curled under, string lights reflected in eyes, hands wrapped around warm drink, cozy and contained',
        'standing at kitchen counter with hands in mixing bowl, apron tied, body angled to camera, comfortable working posture',
      ],
      action: [
        'raising a glass for a toast, arm extended, other hand on table, eyes sweeping the table of guests, mid-speech moment',
        'unwrapping a gift with deliberate care, peeling tape slowly, peeking inside, face showing anticipation and joy',
        'rolling dough with rolling pin, flour flying slightly, apron dusted white, looking at camera with accomplished baking face',
      ],
      retouching: [
        'keep candlelight warm cast on skin, do not neutralize, preserve all expression lines deepened by warm side-lighting',
        'preserve string light catchlights in eyes faithfully, keep all natural features, holiday glow is from lighting not retouching',
        'keep flour and baking evidence on face and hands, zero smoothing, the mess IS the memory, authentic domestic moment',
      ],
      styling: {
        subtle: 'Current holiday outfit as-is, natural warm candlelit appearance, apron if baking, no added accessories',
        balanced: 'Festive smart-casual outfit (holiday sweater or button-down), simple watch, understated festive earrings, warm holiday makeup (soft glow, warm cheeks, berry lip), neatly styled celebration hair',
        intense: 'Elegant holiday attire (velvet, silk, or quality knitwear), coordinated jewelry set for gathering, polished holiday makeup (golden highlight, warm smoky eye, red or berry lip), salon-styled holiday hair',
      },
    },
    {
      name: 'The Nursery Quiet',
      background: [
        'soft-toned nursery with white crib, pastel wall art, plush toys on shelf, sheer curtains filtering gentle light',
        'master bedroom at dawn with rumpled white sheets, infant bassinet nearby, warm morning light entering from east window',
        'reading nook with oversized armchair, stack of children\'s books, soft knitted blanket, small lamp glowing warm',
      ],
      lighting: [
        'soft sheer-curtain morning light, ultra-gentle diffusion, no harsh elements, nursery warmth at 5000K, delicate and protective',
        'pre-dawn blue ambient shifting to warm window light, mixed color temperature creating transitional dawn mood',
        'single warm reading lamp at 2700K from camera-left, supplemented by gentle ambient from hallway, intimate pool of light',
      ],
      shadows: [
        'barely any shadow — sheer curtain creates near-flat diffused light, gentle gradient under chin only, baby-soft lighting',
        'dawn transition shadow — cool blue shadow on one side warming to amber on window side, gentle temporal gradient',
        'warm lamp shadow with soft falloff, gentle Rembrandt triangle from reading light, cozy and old-world',
      ],
      colors: [
        'nursery pastels — soft mint, blush pink, cream, white, natural wood, gentle and new, low saturation throughout',
        'dawn bedroom palette — white sheets, warm amber light, cool blue pre-dawn, intimate tonal transition',
        'reading nook warmth — amber lamp, cream knit, dark wood shelves, colorful book spines as accents, literary coziness',
      ],
      bokeh: [
        'sharp nursery at f/4.5, plush toys and crib details visible, gentle environment fully shown',
        'sharp bedroom at f/5, bassinet and sheets visible, intimate domestic scene intact',
        'sharp reading nook at f/4.5, book titles legible, blanket texture visible, cozy detail matters',
      ],
      expression: [
        'protective loving tenderness — eyes soft and downcast as if watching sleeping infant, orbicularis oculi gently contracted in warmth, lips in gentle closed smile, breathing slowly',
        'exhausted new-parent love — under-eye shadows visible, slight puffiness, but eyes bright with Duchenne crinkle, smile genuine despite fatigue, beautiful tiredness',
        'quiet storytelling face — mouth slightly open in soft mid-word shape, eyes wide and animated for a child\'s benefit, eyebrows raised in storybook surprise',
      ],
      pose: [
        'standing beside crib with one hand resting on railing, other hand at chest, body slightly turned toward crib, protective proximity',
        'sitting on bed edge with bare feet on floor, hands in lap holding something small, shoulders slightly rounded from early morning',
        'curled in armchair with book in one hand, other arm around tucked knees, reading lamp illuminating face and book',
      ],
      action: [
        'gently placing a blanket into crib with slow careful motion, one hand smoothing the fabric, ultimate tenderness',
        'lifting a warm bottle from nightstand, testing temperature on inner wrist, practical care gesture at dawn',
        'turning page of picture book with exaggerated care, finger pointing at illustration, voice implied in expression',
      ],
      retouching: [
        'zero retouching — puffy eyes, undone hair, no makeup, bare feet, this is parenthood unfiltered, every imperfection is love',
        'keep dawn lighting color temperature exactly — do not warm up the cool pre-dawn tones, they tell the time-of-day story',
        'preserve fatigue signs as they are — dark circles, bloodshot eyes if present, tousled hair, reality of new parenthood is beautiful',
      ],
      styling: {
        subtle: 'Comfortable parent clothes as-is, natural bare-faced exhaustion beauty, no accessories, bare feet',
        balanced: 'Soft quality loungewear or robe, wedding band, simple stud earrings, minimal barely-there makeup (concealer, soft brow, lip balm), loosely tied hair',
        intense: 'Elevated comfort wear (cashmere robe, silk pajama set), delicate necklace, small earrings, polished natural new-parent makeup (natural radiant skin, soft brow, gentle blush, nude lip), styled soft waves or neat topknot',
      },
    },
    {
      name: 'The Family Road Trip',
      background: [
        'vintage-style roadside diner parking lot, classic car or SUV visible, open highway stretching to horizon, road-trip romance',
        'scenic overlook with mountain valley vista, metal railing, gravel pullout, family vehicle parked nearby',
        'gas station on rural highway with retro signage, pump island, convenience store with glowing windows, traveling Americana',
      ],
      lighting: [
        'road-trip golden hour, sun low on horizon directly behind subject creating warm backlight and rim, face lit by open sky fill',
        'high-altitude clear-sky light from above, bright and direct with sky fill, mountain air clarity, clean white daylight',
        'mixed practical lighting — gas station fluorescent, sunset sky ambient, neon signage accent, complex real-world sources',
      ],
      shadows: [
        'backlight golden hour shadow on face, very low contrast from sky fill, warm everywhere, hair and shoulders rimlit',
        'overhead mountain sun shadow under brow and nose, strong fill from reflective gravel and bright sky, moderate contrast',
        'complex multi-source shadow from gas station practicals, low contrast with multiple soft shadows, ambient and casual',
      ],
      colors: [
        'highway palette — golden hour amber, faded asphalt gray, diner neon, vintage vehicle color, nostalgic warm tones',
        'mountain palette — pine green, granite gray, clear sky blue, wildflower accents, natural grandeur colors',
        'roadside Americana — gas station red and white, sunset orange, highway yellow stripes, chrome and glass, retro vitality',
      ],
      bokeh: [
        'sharp environment at f/5.6, highway stretching to horizon visible, vehicle and diner providing narrative, road trip story told',
        'sharp overlook at f/7.1, mountain vista fully visible, landscape is co-subject with person, no blur',
        'sharp gas station at f/5, signage legible, pumps visible, American road narrative complete',
      ],
      expression: [
        'road-trip freedom — big open smile with wind in hair, zygomaticus major pulling wide, eyes squinting from sun with genuine joy, face of liberation',
        'overlook awe — mouth slightly open from orbicularis oris relaxing in wonder, eyes wide scanning vista, frontalis raised in appreciation, genuine amazement',
        'pit-stop contentment — tired but happy smile, Duchenne crinkle with slightly weary eyes, relaxed jaw, face of comfortable exhaustion from good miles',
      ],
      pose: [
        'leaning against vehicle hood or trunk, arms crossed or hands in pockets, weight on one hip, casual road-weary stance',
        'standing at overlook railing with both hands on rail, body leaning forward toward vista, wind affecting hair and clothing',
        'sitting on gas station curb or car bumper, legs extended, drink in one hand, other hand flat on surface behind, resting traveler',
      ],
      action: [
        'stretching arms overhead after long drive, body in full extension, face turned up to sky, de-compressing from car',
        'pointing toward something in the distance with one hand, other hand shielding eyes from sun, discovering the view',
        'pumping gas or holding a road map with one hand, looking at camera with can-you-believe-this smile, travel moment',
      ],
      retouching: [
        'keep wind-blown hair, sun-kissed skin, travel dust, wrinkled road clothes — the journey shows on the person, zero smoothing',
        'preserve mountain-sun squint lines and windburn, natural tan lines, this is adventure not studio, authentic outdoor skin',
        'correct only extreme mixed-lighting color cast on skin, keep all sun damage, road-trip glow, and travel wear visible',
      ],
      styling: {
        subtle: 'Comfortable road clothes with good fit, sunglasses perched on head, no other accessories added, natural travel appearance',
        balanced: 'Quality casual road-trip outfit (good denim, fitted tee), simple watch, fun sunglasses, minimal travel makeup (SPF base, tinted lip balm, clean brows), casual styled road-trip hair',
        intense: 'Elevated adventure-casual (premium casual layers, designer sunglasses), quality watch, simple layered bracelet, polished-but-effortless travel makeup (fresh base, warm blush, defined brows, nude lip), styled wind-ready hair',
      },
    },
  ],

  // =========================================================================
  // SUPERCARS — Luxury automotive, sophisticated power, precision lifestyle
  // =========================================================================
  SUPERCARS: [
    {
      name: 'The Showroom Floor',
      background: [
        'high-end car showroom with polished concrete floor, dramatic spotlighting on vehicle, glass walls, minimal luxury decor',
        'private collectors garage with multiple exotic vehicles, LED strip lighting along ceiling tracks, pristine organized space',
        'rooftop helipad at dusk with supercar parked at center, city skyline panoramic view, clear sky transitioning from blue to amber',
      ],
      lighting: [
        'showroom spotlights creating defined pools of warm light, reflections on car paint doubling as fill for subject',
        'LED track lighting from above creating even bright illumination, car paint reflecting colored light back onto subject',
        'dusk ambient light mixed with city glow from below, warm remaining sky from above, natural mixed-source drama',
      ],
      shadows: [
        'defined spotlight shadow under subject, car body creating secondary shadow, moderate contrast with showroom ambiance as fill',
        'even shadow from overhead LED tracks, fill from car paint reflections, low contrast and clean, luxury showroom quality',
        'dusk shadow — long and dramatic from low sun angle, warm shadow tones, city glow filling shadow areas below',
      ],
      colors: [
        'showroom palette — polished concrete gray, chrome accents, car paint as dominant color (red, blue, or black), selective luxury',
        'garage palette — clean white walls, concrete floor, exotic car colors as accents, organized and obsessive',
        'dusk palette — amber sky, blue city lights below, car paint catching sunset reflections, sophisticated warm-cool contrast',
      ],
      bokeh: [
        'sharp showroom at f/5.6, car fully in focus and recognizable, showroom architecture visible, luxury context essential',
        'sharp garage at f/5.6, other vehicles visible providing collection context, full scene in focus',
        'sharp rooftop at f/5, skyline and car both fully visible, establishing shot scope, no blur',
      ],
      expression: [
        'sophisticated confidence — subtle closed-mouth smile with zygomaticus major at 15%, chin slightly raised, eyes locked on camera with quiet authority, power without effort',
        'understated power — jaw slightly forward, masseter defined but not clenched, eyes steady with mild squinch, no smile needed, presence is enough',
        'luxury coolness — one eyebrow barely raised, mouth in neutral straight line with slight asymmetric upturn, eyes assessing, effortless superiority',
      ],
      pose: [
        'standing beside car driver door with one hand on roof, other hand in trouser pocket, body open to camera, casual ownership',
        'leaning on car fender with arms crossed, ankles crossed, body language of relaxed possession, weight back',
        'standing at car front with city skyline behind, hands at sides, weight evenly distributed, commanding center frame',
      ],
      action: [
        'opening car door with one hand, about to enter, looking back at camera over shoulder, departing moment',
        'polishing a section of car hood with microfiber cloth, focused and caring, then looking up at camera mid-detail',
        'tossing car key fob and catching it in same hand, casual nonchalance, eyes on camera not the key',
      ],
      retouching: [
        'preserve skin texture fully, keep natural pores and features, ensure car paint reflection on skin is accurate not exaggerated',
        'maintain showroom lighting quality on skin, correct only if fluorescent creates green cast on face, keep all features',
        'keep wind and dusk lighting effects natural, correct only extreme amber cast if it distorts skin tone beyond recognition',
      ],
      styling: {
        subtle: 'Current outfit upgraded with improved fit and polish, clean grooming, no accessories added',
        balanced: 'Tailored trousers and fitted shirt, luxury dress watch, designer sunglasses in pocket, refined grooming (matte base, clean brows, natural lip), neatly styled hair',
        intense: 'Premium designer outfit (tailored suit or luxury casual), luxury chronograph (matching car brand tier), gold or platinum signet ring, editorial glamour makeup (contour makeup, defined eye, rich lip), professionally styled executive hair',
      },
    },
    {
      name: 'The Canyon Drive',
      background: [
        'winding mountain canyon road with red rock walls, supercar parked on shoulder, dramatic geological formations',
        'coastal highway cliffside with ocean vista, guardrail, convertible or GT parked in pullout, sea spray in air',
        'forest road with towering pine canopy, dappled light on asphalt, exotic car stopped at scenic curve, nature meets machine',
      ],
      lighting: [
        'canyon golden hour — warm light bouncing between red rock walls, creating omnidirectional warm fill, face lit from multiple warm reflections',
        'coastal bright overcast — marine layer diffusing sun into even bright illumination, ocean reflecting silver light from below',
        'forest dappled light — sunbeams cutting through pine canopy in defined shafts, subject standing in one light shaft',
      ],
      shadows: [
        'canyon warm shadow — soft from multi-bounce, warm-toned throughout, gentle modeling, golden fill everywhere',
        'marine overcast shadow — very soft, minimal modeling, silver-toned, even and flattering from all directions',
        'forest dappled shadow — alternating bright shafts and deep pine shade, dramatic contrast, face positioned in light',
      ],
      colors: [
        'canyon palette — red-orange rock, golden light, dark asphalt, car color against earth tones, geological drama',
        'coastal palette — steel blue ocean, silver overcast sky, white sea spray, dark coastal road, car as color accent',
        'forest palette — deep pine green, golden light shafts, brown bark, green understory, car contrasting with nature',
      ],
      bokeh: [
        'sharp canyon at f/7.1, rock formations fully visible providing epic scale context, geology matters',
        'sharp coastline at f/6.3, ocean vista fully visible to horizon, landscape is the narrative, no blur',
        'sharp forest at f/5.6, pine canopy and light shafts visible, full immersive environment',
      ],
      expression: [
        'driving exhilaration afterglow — bright Duchenne smile with wind-tousled appearance, eyes alive and wide, face of someone who just had the drive of their life',
        'coastal serenity — gentle closed-mouth smile, eyes soft and slightly squinting from bright marine light, relaxed jaw, ocean peace absorbed',
        'forest solitude appreciation — contemplative gentle expression, eyes scanning treeline, slight head tilt, brow smooth, quiet gratitude for the moment',
      ],
      pose: [
        'sitting on car hood with feet on bumper, elbows on knees, chin on fists, canyon walls towering behind, human scale vs. nature',
        'standing at cliff edge guardrail with one hand on rail, other hand in pocket, body facing ocean, head turned to camera',
        'leaning on car roof with crossed arms, one hip against driver door, forest framing the scene, relaxed mid-journey pose',
      ],
      action: [
        'removing driving gloves one finger at a time, just arrived at canyon overlook, meticulous driver gesture',
        'pointing along coastline at something distant with one hand, other hand resting on car door, sharing the view with camera',
        'pouring coffee from a thermos into a metal cup, steam rising, parked under pines, mid-drive ritual',
      ],
      retouching: [
        'preserve wind-blown hair and sun-warmed skin, keep driving flush on cheeks, natural road trip skin condition',
        'maintain marine light silver quality on skin, correct only extreme blue cast, keep sea-spray moisture on skin',
        'keep forest dappled light patterns on skin faithfully, do not even out the contrast, light shafts are the composition',
      ],
      styling: {
        subtle: 'Driving-appropriate outfit, sunglasses, natural wind-exposed skin, no added accessories beyond driving gloves',
        balanced: 'Quality casual driving outfit, leather driving gloves, luxury sport watch, designer sunglasses, refined natural makeup (SPF base, warm blush, tinted lip), windswept styled hair',
        intense: 'Premium designer driving outfit (Italian casual, quality leather jacket), luxury chronograph, aviator sunglasses, driving gloves, editorial adventure makeup (bronzed contour, defined eyes, statement lip), salon-styled wind-ready hair',
      },
    },
    {
      name: 'The Track Day',
      background: [
        'race circuit pit lane with tire stacks, timing screens, tool carts, racing car parked in pit box, tarmac and curbing visible',
        'race track straightaway with runoff gravel, catch fencing, distance grandstands, track-prepared supercar on grid',
        'paddock area with team tents, car on jack stands, wheel guns and equipment, organized chaos of motorsport preparation',
      ],
      lighting: [
        'midday track sun creating hard overhead light, asphalt heat shimmer, bright and unforgiving, racing-day intensity',
        'afternoon track light with slight haze from rubber dust, warm directional sun from 45 degrees, atmospheric depth',
        'paddock tent shade creating overhead diffusion, bright sunlight just outside tent edge, shade-to-sun transition',
      ],
      shadows: [
        'hard overhead sun shadow — under-brow, under-nose, under-chin, high contrast, unfiltered racing daylight',
        'warm afternoon shadow with rubber-dust haze softening edges slightly, moderate contrast, golden racing atmosphere',
        'tent shade providing overhead fill, face in even shade light, bright hot background creating exposure challenge',
      ],
      colors: [
        'pit lane palette — dark tarmac, red-white curbing, tire black, tool chrome, racing livery colors, industrial speed',
        'track day palette — grey tarmac, green runoff grass, blue sky, rubber dust amber haze, car livery as focal color',
        'paddock palette — tent white, equipment silver and black, team color branding, mechanical and organized',
      ],
      bokeh: [
        'sharp pit lane at f/6.3, equipment and racing car visible, motorsport environment fully contextual',
        'sharp track at f/7.1, circuit features visible to distance, full racing venue established',
        'sharp paddock at f/5.6, equipment and car details visible, preparation narrative intact',
      ],
      expression: [
        'post-lap adrenaline — eyes wide and bright, big grin with zygomaticus major fully engaged, slight sheen of sweat, helmet-hair disheveled, pure driving joy',
        'focused pre-drive concentration — eyes narrowed in squinch, jaw set with masseter engaged, lips together, corrugator creating concentration furrow, race-brain activated',
        'mechanical appreciation — eyes studying car detail with genuine fascination, slight knowing smile, head tilted as if diagnosing something, engineer\'s gaze',
      ],
      pose: [
        'sitting in car cockpit with door open, one leg out on tarmac, one hand on steering wheel, helmet on passenger seat, driver at rest',
        'standing behind car with arms crossed over racing suit chest, legs shoulder-width apart, dominant track-day stance',
        'crouched beside car wheel, one hand on tire tread checking temperature, other hand on fender, mechanical intimacy',
      ],
      action: [
        'removing racing helmet with both hands, hair compressed underneath, mid-reveal, just-finished-driving moment',
        'giving thumbs-up to camera while walking from car, racing suit partially unzipped in heat, spontaneous track gesture',
        'studying timing printout or data screen in paddock, one hand on chin, other holding the data, analytical post-session',
      ],
      retouching: [
        'keep sweat, helmet-hair, racing suit wrinkles, all track-day evidence, zero smoothing, motorsport is physical',
        'preserve heat flush on face and neck, keep any track-rubber smudges on skin, authentic racing atmosphere',
        'correct only extreme midday sun overexposure on forehead, keep all natural features, racing skin is earned',
      ],
      styling: {
        subtle: 'Racing suit or track-day casual as-is, functional sport watch, natural effort appearance, no decorative accessories',
        balanced: 'Quality racing suit or branded track-day outfit, advanced sport chronograph, racing sunglasses, clean athletic grooming, practical helmet-ready hair',
        intense: 'Premium racing team wear with sponsor details, luxury motorsport chronograph, professional racing gloves, track-ready grooming (matte sweat-proof base, strong brows), precision-cut helmet-compatible hair',
      },
    },
    {
      name: 'The Midnight Launch',
      background: [
        'underground parking VIP level with low ceiling, directional LED strips along walls, single exotic car under spotlight',
        'urban tunnel at night with overhead lights creating rhythmic pools of orange, wet road reflecting streaks, car stopped mid-tunnel',
        'private airport tarmac at night with private jet in background, runway lights in parallel lines, exotic car near jet stairway',
      ],
      lighting: [
        'single overhead VIP parking spotlight on car and subject, everything else in near-darkness, dramatic isolation',
        'tunnel sodium lights creating rhythmic amber pools, wet road reflecting and doubling light sources, atmospheric',
        'runway edge lights and tarmac floods providing multiple point-light sources, jet cabin glow as warm fill, midnight operations',
      ],
      shadows: [
        'deep shadow everywhere except spotlight pool, subject half in light half in shadow, extreme contrast, noir luxury',
        'rhythmic shadow between tunnel lights, face passing through alternating lit and dark zones, cinematic movement',
        'multiple directional shadows from various runway lights, complex shadow play, moderate contrast with wide ambient from floods',
      ],
      colors: [
        'VIP parking palette — dark concrete, LED strip accent color (blue, white, or amber), car paint catching spotlight, noir minimalism',
        'tunnel palette — sodium amber reflections on wet black road, concrete gray walls, single car color, orange-and-black drama',
        'midnight airport palette — cool tarmac blue-gray, warm jet cabin glow, white runway lights, car dark and sleek, nocturnal luxury',
      ],
      bokeh: [
        'sharp VIP level at f/4.5, LED strips and car visible, underground luxury context visible, no blur',
        'sharp tunnel at f/4.5, light rhythm and wet road visible to depth, architectural context essential',
        'sharp tarmac at f/5, jet and runway lights visible, full scene establishing midnight departure',
      ],
      expression: [
        'midnight sophistication — subtle knowing smile in low light, eyes catching spotlight with predatory brightness, relaxed confidence in darkness',
        'tunnel driver intensity — focused forward stare, jaw defined in amber sidelight, eyes reflecting rhythmic tunnel lights, road-warrior concentration',
        'jet-set nonchalance — bored-elegant expression, one eyebrow slightly raised, mouth in neutral straight line, traveling is routine not event',
      ],
      pose: [
        'leaning on car trunk in spotlight pool, one leg crossed over other at ankle, arms supporting from behind on trunk edge, relaxed midnight power',
        'standing beside car with door open in tunnel, one foot in car one on wet road, body split between entry and exit, transitional moment',
        'walking from car toward jet stairway, coat over one arm, free hand adjusting watch, mid-stride toward departure',
      ],
      action: [
        'remotely starting car with key fob held up, car headlights activating in darkness, face illuminated by dashboard glow, midnight ritual',
        'opening car door in tunnel, interior light spilling onto wet road, one hand on roof, about to enter, decisive moment',
        'checking watch by runway light while jet engines spool, coat draped over arm, time-aware departure preparation',
      ],
      retouching: [
        'preserve low-light skin quality — visible grain and reduced color information is authentic night look, zero skin smoothing',
        'maintain sodium amber cast on skin in tunnel scene, do not neutralize — the color IS the atmosphere',
        'keep midnight fatigue signs natural — slight under-eye shadows, end-of-day skin, authentic jet-set reality',
      ],
      styling: {
        subtle: 'Dark premium casual as-is, car key fob as the accessory, natural late-night appearance',
        balanced: 'All-black refined evening outfit, luxury dress watch catching spotlight, subtle ring, minimal nocturnal grooming (matte base, clean lines), slicked-back or neatly styled night hair',
        intense: 'Designer all-black ensemble with premium fabric texture, luxury black-dial chronograph, monogrammed cufflinks, editorial midnight makeup (sharp contour, defined dark eye, matte lip), precision-styled nocturnal hair',
      },
    },
    {
      name: 'The Concours Elegance',
      background: [
        'manicured lawn event with white marquee tents, classic and modern supercars on display, well-dressed crowd in soft focus',
        'country estate gravel drive with stone mansion facade, polished vintage supercar parked on gravel, ivy-covered walls',
        'waterfront concours with marina visible, line of exotic cars on promenade, nautical flags, refined outdoor event',
      ],
      lighting: [
        'bright overcast sky providing even diffused light, white tent canopy acting as giant softbox, clean and flattering event light',
        'afternoon sun filtered through estate trees, warm directional with leaf-dappled pattern, stone walls providing warm bounce',
        'waterfront open shade with silver water reflecting fill from below, bright marine overcast, even and bright',
      ],
      shadows: [
        'overcast event shadow — very soft, minimal modeling, even light from tent diffusion, clean and elegant',
        'tree-dappled shadow on gravel drive, warm spots through leaves, gentle organic light pattern, soft contrast',
        'waterfront shadow — minimal from overcast, slight gradient from overhead sky, water bounce reducing under-chin shadow',
      ],
      colors: [
        'concours palette — green lawn, white tents, car paint colors as accents, formal attire tones, refined event colors',
        'estate palette — honey stone, dark ivy green, warm gravel tones, polished car chrome reflections, heritage luxury',
        'waterfront palette — blue water, white yacht hulls, nautical flag primary colors, car paint as jewel accents, maritime elegance',
      ],
      bokeh: [
        'sharp immediate area at f/5, cars and tents visible, crowd slightly soft providing event scale without distraction',
        'sharp estate and car at f/5.6, mansion facade legible, gravel texture visible, heritage context intact',
        'sharp promenade at f/5.6, marina and cars in focus, waterfront event fully established',
      ],
      expression: [
        'concours connoisseur appreciation — refined closed-mouth smile, eyes studying car lines with genuine admiration, slight head nod of approval, cultured enjoyment',
        'estate elegance — poised gentle smile with zygomaticus at 25%, chin level, eyes warm and direct, old-money composure, nothing to prove',
        'social warmth — open Duchenne smile for event interaction, eyes bright, head slightly inclined toward invisible conversation partner, engaged and charming',
      ],
      pose: [
        'standing beside car with one hand resting on fender curve, other hand holding event program, body angled toward car, curating pose',
        'walking on gravel drive with hands behind back, coat draped over shoulders, upright dignified strolling posture',
        'seated on event chair with legs crossed, one arm on chair arm, other hand holding champagne coupe at knee level, watching the show',
      ],
      action: [
        'bending slightly to examine car detail — badge, engine bay, or wheel design — with genuine collector interest, discerning eye',
        'greeting someone off-camera with handshake gesture, other hand touching own lapel, formal social interaction',
        'raising champagne glass slightly in acknowledging toast, eyes meeting camera, subtle celebratory moment',
      ],
      retouching: [
        'preserve natural skin in event lighting, keep any sun warmth from outdoor day, remove only obvious temporary blemishes',
        'maintain even overcast lighting quality, correct only if green grass bounce tints skin unnaturally',
        'keep all natural features — this is about poise not perfection, correct only wardrobe issues if they break the line',
      ],
      styling: {
        subtle: 'Current formal outdoor attire tidied up, natural grooming for the event, no accessories added',
        balanced: 'Classic blazer and pressed trousers or elegant dress, quality dress watch, simple stud earrings, refined outdoor event makeup (natural base, warm cheeks, subtle lip), neatly styled event hair',
        intense: 'Bespoke concours attire (heritage-inspired suit or couture day dress), luxury heritage chronograph, coordinated jewelry set, editorial event makeup (refined even-tone base, contour-highlighted cheeks, defined eye, classic lip), salon-finished event hair with hat or fascinator',
      },
    },
    {
      name: 'The Monaco Promenade',
      background: [
        'Monte Carlo harbor with superyachts and racing barriers in pre-GP setup, pink and cream Belle Epoque buildings',
        'Mediterranean cliffside road with infinity-view of blue sea, stone parapet, exotic car hugging the curve',
        'luxury hotel porte-cochere with doorman post, marble columns, red carpet approach, valet-parked supercar at entrance',
      ],
      lighting: [
        'Mediterranean high sun with sea-reflected fill from below, intense brightness softened by coastal humidity, warm and luminous',
        'cliffside sun from above-right, sea providing massive blue fill from below, high-altitude clear light, clean and direct',
        'hotel porte-cochere shade with warm interior spill and bright exterior, transitional indoor-outdoor lighting, elegant',
      ],
      shadows: [
        'high Mediterranean sun shadow under brow and nose, sea reflection filling shadows from below with blue-silver tone, unique coastal light',
        'cliffside overhead shadow with strong sea fill, low contrast despite direct sun, face evenly lit from reflected ocean',
        'porte-cochere shade shadow — even overhead diffusion from canopy, warm hotel interior glow as accent, minimal contrast',
      ],
      colors: [
        'Monaco palette — azure sea, pink-cream buildings, racing barrier red and white, yacht white, car color as jewel, Riviera glamour',
        'Mediterranean palette — deep blue sea, limestone white, pine green, terracotta accents, car as moving sculpture against coast',
        'hotel luxury palette — cream marble, red carpet, gold brass fixtures, dark wood, car dark and polished against opulence',
      ],
      bokeh: [
        'sharp harbor at f/5.6, yachts and buildings visible, Monaco context unmistakable, no blur',
        'sharp cliffside at f/6.3, sea and road fully visible, Mediterranean landscape complete',
        'sharp hotel entrance at f/5, architectural detail and car visible, luxury arrival scene fully established',
      ],
      expression: [
        'Riviera ease — relaxed genuine smile, orbicularis oculi softly engaged from bright light, sunglasses pushed up on head, Mediterranean warmth in face',
        'coastal driving satisfaction — wind-adjusted squint, slight sun-warmed smile, face of someone who just drove the Grande Corniche, exhilarated calm',
        'arrival composure — slight knowing smile at porte-cochere, eyes forward with quiet confidence, face of someone who belongs at this hotel',
      ],
      pose: [
        'leaning on harbor railing with both forearms, body relaxed facing sea, head turned back to camera, casual Monaco local pose',
        'standing beside car at cliff pullout, one hand on car roof, other shielding eyes from sun looking at view, explorer stance',
        'stepping out of car at hotel entrance, one foot on red carpet, hand on door frame, mid-arrival, weight shifting forward',
      ],
      action: [
        'removing sunglasses with one hand while scanning the harbor, other hand in pocket, casual people-watching gesture',
        'running hand along car roof while walking its length, fingertips tracing the curve, appreciation through touch',
        'handing car key to valet with a nod, other hand adjusting jacket, seamless arrival choreography',
      ],
      retouching: [
        'preserve Mediterranean sun exposure — light tan, sun squint lines, windswept hair from convertible driving, natural Riviera skin',
        'maintain sea-reflected blue fill on skin, do not warm it — the blue bounce is real coastal lighting, keep all skin texture',
        'correct only deep shadow under porte-cochere canopy if it clips skin to black, keep all natural features and sun exposure signs',
      ],
      styling: {
        subtle: 'Current Riviera outfit with improved fit, quality sunglasses, natural Mediterranean sun-kissed appearance',
        balanced: 'Smart Mediterranean casual (linen blazer, quality loafers), luxury watch, designer sunglasses, refined Riviera makeup (bronzed glow, groomed brows, coral lip), styled effortless Mediterranean hair',
        intense: 'Full Monaco wardrobe (designer resort wear, Italian shoes), luxury gold chronograph, gold bracelet and aviator sunglasses, editorial Riviera makeup (golden contour, warm smoky eye, rich lip), salon-styled Cote d Azur hair',
      },
    },
  ],

  // =========================================================================
  // PARTY — Euphoric energy, celebration, dynamic movement, nightlife glow
  // =========================================================================
  PARTY: [
    {
      name: 'The VIP Lounge',
      background: [
        'velvet-draped VIP section with low leather seating, bottle service table with sparklers, purple ambient uplighting',
        'rooftop lounge with infinity pool reflecting city lights, cabana beds, hanging lanterns, skyline beyond',
        'speakeasy-style back room with exposed brick, dim Edison bulbs, dark wood bar, curated cocktail bottles on shelves',
      ],
      lighting: [
        'purple-amber uplighting from floor LED strips, warm sparkler accent creating dynamic moving light, overhead downspot on table',
        'city skyline providing ambient glow, pool water reflections creating moving light patterns, warm lantern accent from above',
        'Edison bulb warm glow at 2200K, multiple small point sources creating many catchlights, intimate amber illumination',
      ],
      shadows: [
        'uplight shadow — reversed shadow direction from floor LEDs, under-nose lit while forehead shadowed, unusual and dramatic',
        'moving pool reflection shadows on face, gentle oscillating light patterns, dreamy and dynamic, low contrast',
        'multiple soft warm shadows from many Edison bulbs, complex shadow directions, very low contrast, intimate warmth',
      ],
      colors: [
        'VIP palette — deep purple, gold, black leather, silver ice bucket, sparkler white, opulent nightlife colors',
        'rooftop palette — city light amber, pool blue, lantern warm, skyline silhouette, upscale outdoor nightlife',
        'speakeasy palette — amber Edison, dark brick red, wood brown, cocktail amber, copper accents, prohibition glamour',
      ],
      bokeh: [
        'sharp VIP area at f/4, sparkler creating starburst at this aperture, bottle and seating visible, luxury context intact',
        'sharp pool and lounge at f/4.5, city lights naturally soft from distance not lens, reflection patterns visible',
        'sharp speakeasy at f/3.5, Edison bulbs rendering as warm defined stars, brick and bottles visible, atmosphere complete',
      ],
      expression: [
        'euphoric VIP energy — big smile with orbicularis oculi creating eye crinkle, head thrown back slightly, zygomaticus pulling wide, uninhibited celebration',
        'rooftop cool — knowing smirk with one corner lifted by zygomaticus, eyes half-lidded in relaxation, chin up, effortless enjoyment',
        'speakeasy intimacy — eyes locked on camera across the bar, slight smile with zygomaticus at 20%, conspiratorial knowing expression, private moment',
      ],
      pose: [
        'lounging on VIP leather sofa with one arm along backrest, other hand holding champagne flute, legs crossed, owning the space',
        'standing at pool edge with one hand in pocket, other holding drink at hip level, body half-turned to camera, rooftop silhouette',
        'seated at speakeasy bar on stool, one elbow on bar, body open to camera, leaning back slightly, settled-in posture',
      ],
      action: [
        'raising champagne glass in toast toward camera, sparkler reflecting in glass, face lit by sparkler glow, celebratory moment',
        'taking a selfie with city skyline, phone held up, face lit by screen, looking at camera through phone screen, meta-moment',
        'mixing or receiving a cocktail from bartender, hands meeting over the bar, looking at camera during the exchange',
      ],
      retouching: [
        'keep party lighting effects on skin — purple uplighting, sparkler glow, warm amber wash — all intentional, zero skin smoothing',
        'preserve pool reflection patterns on skin, keep any sweat or nightlife sheen, authentic celebration skin',
        'maintain Edison bulb warm cast on skin, do not cool down, keep all features including flushed cheeks from drinks',
      ],
      styling: {
        subtle: 'Current evening outfit enhanced for nightlife, natural party glow, no accessories added',
        balanced: 'Stylish going-out outfit, statement earrings, cocktail ring, evening makeup (soft smoky lid, warm blush, glossy lip), styled party hair',
        intense: 'Full VIP glamour (designer evening wear, sequin or metallic accent), layered statement jewelry (chandelier earrings, cocktail ring, chain bracelet), bold party makeup (full smoky eye, contoured cheeks, statement lip), voluminous salon-styled hair',
      },
    },
    {
      name: 'The Dance Floor Apex',
      background: [
        'packed dance floor with DJ booth visible, overhead laser grid cutting through haze, moving crowd silhouettes, bass speaker stacks',
        'disco-lit floor with illuminated tiles, mirror ball reflections scattered on walls and ceiling, retro-modern club interior',
        'outdoor festival stage front with LED wall behind DJ, confetti in air, crowd barrier visible, dust and light particles',
      ],
      lighting: [
        'DJ laser grid creating colored line patterns on face, strobe effect frozen at 1/500s, haze catching light beams, theatrical',
        'mirror ball creating scattered moving light spots, warm amber base from floor tiles, unpredictable multi-spot illumination',
        'LED wall providing massive color wash cycling through spectrum, confetti catching light, atmospheric haze diffusion',
      ],
      shadows: [
        'laser-line shadow pattern from grid, geometric colored shadows, constant motion frozen, surreal and graphic',
        'scattered mirror ball light eliminating consistent shadow, constantly shifting illumination, democratic and chaotic',
        'LED color wash creating shifting colored shadows as the wall cycles, no consistent shadow direction, dynamic',
      ],
      colors: [
        'dance floor palette — laser green, magenta, cyan lines cutting through blue haze, strobe white, club neon spectrum',
        'disco palette — mirror ball silver spots, warm amber floor, purple walls, retro gold and chrome, Saturday night colors',
        'festival palette — full LED spectrum cycling, confetti multi-color, dust gold in light, crowd energy rendered as color chaos',
      ],
      bokeh: [
        'sharp subject at f/4, laser lines sharp and defined, crowd silhouettes visible providing scale and energy, haze visible',
        'sharp mirror ball spots on surfaces at f/4.5, scattered light defined as points not blurs, floor and ceiling visible',
        'sharp subject and confetti at f/4, LED wall visible providing color context, festival scale established',
      ],
      expression: [
        'peak dance euphoria — eyes closed, head back, mouth open in ecstatic release, all facial muscles relaxed except zygomaticus pulling into pure joy, lost in music',
        'disco energy — big smile directed at dance partner or camera, eyes bright reflecting mirror ball, head moving, hair in motion, pure fun',
        'festival transcendence — arms up face, eyes closed with slight frown of emotional overwhelm, mouth open singing along, tears of joy possible, cathartic',
      ],
      pose: [
        'mid-dance with hips turned, shoulders opposite direction, arms up, body in twist, frozen at peak of movement, dance floor power',
        'hands on hips, weight on one leg in dance stance, head turned to camera, body in rhythm pause, disco confidence',
        'arms raised overhead, body stretched upward, face tilted up to light and confetti, crowd-member ecstasy pose, full extension',
      ],
      action: [
        'spinning on dance floor with hair and clothing trailing, 1/30s shutter drag on limbs with flash-frozen face, movement study',
        'pointing at DJ with one hand, other hand on heart, acknowledgment gesture across the dance floor, connection moment',
        'catching confetti in outstretched hands, face looking up at falling pieces, mouth open in delight, childlike festival joy',
      ],
      retouching: [
        'preserve motion blur on moving limbs, keep face sharp from flash, sweat visible and glistening, dance is physical — show it',
        'keep mirror ball light spots on skin exactly as cast, preserve dance-floor sweat sheen, zero smoothing',
        'maintain festival dust, confetti in hair, LED color wash on skin, keep all the evidence of the experience',
      ],
      styling: {
        subtle: 'Dance-friendly outfit, no accessories that could snag, natural dance-floor sweat glow',
        balanced: 'Statement top with movement-friendly bottoms, secure hoop earrings, simple chain, sweat-proof dance makeup (long-wear base, shimmer lid, setting spray), secured party ponytail or flowing dance hair',
        intense: 'Full dance-floor editorial (metallic or sequin top, statement pants), secure statement earrings, body chain, bold long-wear party makeup (glitter eye, extreme highlight, statement lip, waterproof everything), dramatic party hair (high pony or flowing volume)',
      },
    },
    {
      name: 'The Champagne Spray',
      background: [
        'yacht party deck with ocean horizon, champagne bottles on ice, white and gold decor, blue sky above, celebration in progress',
        'penthouse balcony at night with champagne fountain, city lights below, glass railing, elegant outdoor gathering',
        'vineyard harvest celebration with long wooden table, grape vines, string lights overhead, bottles and glasses scattered',
      ],
      lighting: [
        'bright ocean-reflected daylight from all directions, champagne spray catching sunlight as prisms, sparkling water surface below',
        'city glow from below with overhead string lights, champagne fountain catching multiple light sources, festive night lighting',
        'vineyard golden hour with string lights activating as sun sets, warm directional sun plus warm practical lights, double warmth',
      ],
      shadows: [
        'marine environment shadow — minimal from ocean-reflected fill everywhere, spray particles creating micro-shadows, bright and celebratory',
        'city night shadow — moderate from mixed overhead sources, champagne fountain creating moving reflections on face, dynamic',
        'golden hour vineyard shadow — warm long shadows from low sun, string lights adding warm fill, low contrast and romantic',
      ],
      colors: [
        'yacht celebration — ocean blue, champagne gold, white decor, sky blue, spray prismatic rainbow, nautical celebration',
        'penthouse night — city light amber, champagne gold, glass clear, dark sky with light pollution glow, urban luxury',
        'vineyard harvest — vine green, grape purple, golden light, wood brown, white table linen, agricultural elegance',
      ],
      bokeh: [
        'sharp yacht and ocean at f/5, spray droplets frozen in focus, full deck visible, celebration context complete',
        'sharp balcony at f/4.5, city lights naturally soft from distance, champagne fountain sharp, rooftop party established',
        'sharp vineyard table at f/5, string lights as defined warm stars, vine rows visible to distance, harvest celebration complete',
      ],
      expression: [
        'spray celebration peak — ecstatic laugh with mouth wide, eyes squeezed from champagne spray, face wet and joyful, orbicularis oculi maximally contracted, uninhibited',
        'toast moment — genuine warm smile with Duchenne engagement, glass raised, eyes meeting someone across the table, connection celebration',
        'harvest gratitude — peaceful satisfied smile, eyes soft with accomplishment emotion, zygomaticus at 40%, gentle deep joy, season complete',
      ],
      pose: [
        'standing with champagne bottle held up in one hand, other arm extended, body leaning back from spray force, victory stance',
        'seated at table with glass raised above shoulder, body turned toward camera, free hand flat on table, toast posture',
        'walking between vine rows with glass in one hand, other hand trailing along grape leaves, relaxed stride, vineyard wandering',
      ],
      action: [
        'shaking champagne bottle with thumb over top, spray erupting, face turning away from spray while laughing, chaotic celebration',
        'clinking glasses with someone off-camera, eyes on camera, glass meeting at center frame, sound implied in image',
        'pouring wine from bottle into glass at arm\'s length, watching the pour with connoisseur attention, then looking at camera',
      ],
      retouching: [
        'keep champagne spray on face and clothing, wet hair, smeared makeup if present — the celebration evidence stays, zero smoothing',
        'preserve glass reflections and champagne bubble detail, keep flushed celebration skin, authentic toast moment',
        'maintain golden-hour vineyard warmth on skin, keep wine-stained lips if present, harvest celebration is messy and real',
      ],
      styling: {
        subtle: 'Celebration outfit as-is, champagne as the accessory, natural wet celebration appearance',
        balanced: 'White or gold celebration outfit, waterproof watch, simple gold studs, spray-proof makeup (waterproof base, warm blush, tinted lip), pulled-back celebration hair',
        intense: 'Full celebration glamour (designer white or gold, statement fabric), champagne-proof jewelry (gold hoops, waterproof bracelet), long-wear celebration makeup (waterproof smoky eye, setting spray, bold lip), styled updo or braids secured against spray',
      },
    },
    {
      name: 'The Costume Spectacular',
      background: [
        'Halloween or masquerade event with themed decorations, candlelit tables, fog machine haze at ankle level, dramatic staging',
        'Carnival street celebration with colorful float elements, confetti and streamers, crowd in costumes, vibrant chaos',
        'themed costume party in decorated venue — sci-fi, decades, or fantasy theme — with commitment to set design and detail',
      ],
      lighting: [
        'candlelight and uplight combination, warm amber from candles plus colored uplighting matching party theme, dramatic and festive',
        'bright carnival daylight with colorful reflections from floats and costumes, confetti catching sun, vivid and saturated',
        'themed party lighting — UV, colored gels, or practical themed lamps — matching the party\'s specific aesthetic, immersive',
      ],
      shadows: [
        'candlelight flicker shadow — warm dancing shadow from flame sources, romantic and slightly mysterious, low fill',
        'carnival bright shadow — minimal from bright outdoor conditions, shadows filled by colorful reflections from surroundings',
        'themed shadow — depends on party lighting theme, could be dramatic UV shadow or warm vintage lamp shadow, contextual',
      ],
      colors: [
        'masquerade palette — black, gold, deep red, candlelight amber, mask metallics, mysterious and elegant',
        'carnival palette — every color at maximum saturation, rainbow confetti, bright costumes, joyful color overload',
        'themed palette — consistent with party theme (neon 80s, monochrome noir, tropical tiki, etc.), full commitment to color story',
      ],
      bokeh: [
        'sharp immediate area at f/4, candles sharp as starburst points, decorations visible, fog at floor level sharp',
        'sharp carnival scene at f/5, confetti and streamers in focus, float elements visible, immersive celebration',
        'sharp themed venue at f/4.5, decorations and set design visible, party commitment fully documented',
      ],
      expression: [
        'character inhabitation — expression matching costume character, fully committed to the role, facial muscles performing the persona, method acting for a photo',
        'carnival wild joy — uninhibited massive smile, face paint or mask partially visible, eyes alive with celebration energy, beyond normal social expression',
        'dramatic reveal — pulling mask aside or lifting visor with one hand, real face emerging from costume, surprise transition expression',
      ],
      pose: [
        'full character pose matching costume — superhero stance, vintage glamour pose, or creature lurk, body fully committed to character',
        'dancing in costume mid-movement, body expressing music through costume constraints, adapted dance to outfit',
        'posed for costume reveal — one hand on mask, body presented to camera, leg forward, theatrical stance',
      ],
      action: [
        'adjusting mask or costume element with deliberate theatrical gesture, eyes maintaining camera contact through the adjustment',
        'throwing confetti with both hands overhead, costume catching the motion, face looking up through falling pieces',
        'toasting with themed drink — goblet, tiki mug, or vintage glass — matching drink to costume era, full commitment',
      ],
      retouching: [
        'preserve costume makeup and face paint precisely, do not smooth or correct deliberate artistic makeup choices',
        'keep carnival sweat, confetti in hair, streamer tangles on costume — evidence of participation, no cleanup',
        'preserve themed lighting effects on skin and costume, maintain any intentional makeup distortion, character integrity over beauty',
      ],
      styling: {
        subtle: 'Base outfit enhanced for costume context, natural face, character suggested through one element',
        balanced: 'Committed costume with quality accessories, character-appropriate jewelry, thematic makeup (face paint or character-specific features), styled hair matching character',
        intense: 'Full professional-grade costume with detailed accessories, elaborate character jewelry and props, complete character makeup (SFX elements, face paint, colored contacts if character demands), fully committed character hair (wig, color, style)',
      },
    },
    {
      name: 'The After Hours',
      background: [
        'late-night kebab or pizza shop with fluorescent interior, steamed-up windows, menu board visible, post-party fuel stop',
        'empty city street at 3 AM with taxi passing, street lights reflecting on wet pavement, buildings dark, urban liminal space',
        'apartment kitchen at late night, single overhead light, table with glasses and bottles from pre-game, intimate aftermath',
      ],
      lighting: [
        'harsh fluorescent overhead in food shop, unflattering and honest, bright white light revealing everything, post-party reality',
        'sodium street light overhead creating amber pool, taxi headlights providing passing directional light, sparse urban night',
        'single kitchen pendant overhead at 3000K, everything outside light pool in darkness, intimate late-night bubble',
      ],
      shadows: [
        'fluorescent overhead shadow — under-brow and under-nose, unflattering but real, no glamour in the lighting, authentic 3AM food stop',
        'sodium overhead shadow — amber-tinted, long shadow cast on wet pavement, single-source drama, lonesome and cinematic',
        'kitchen pendant shadow — defined pool on table and face, everything else dark, intimate late-night circle of light',
      ],
      colors: [
        'late-night food shop — fluorescent white, menu-board colors, foil wrapper silver, ketchup red, saturated fast-food palette',
        'empty street at 3 AM — sodium amber, wet asphalt black, taxi yellow passing, cool dark building silhouettes, urban noir',
        'apartment late night — warm pendant light, wine dark red, glass clear, table wood, messy intimate domestic palette',
      ],
      bokeh: [
        'sharp food shop at f/4, steamed window and menu visible, full late-night food context, no blur',
        'sharp street at f/4, wet reflections and passing taxi visible, 3 AM street fully established',
        'sharp kitchen table at f/3.5, bottles and glasses visible telling the evening\'s story, intimate detail',
      ],
      expression: [
        'post-party contentment — weary happy smile, Duchenne crinkle with tired eyes, slightly messy appearance, face of a night well spent',
        'philosophical 3 AM contemplation — staring into middle distance, eyes soft and unfocused, slight smile at private thought, beyond tiredness into clarity',
        'late-night intimate connection — eyes locked on camera with gentle directness, small genuine smile, makeup faded, pretenses dropped, real and vulnerable',
      ],
      pose: [
        'leaning on food shop counter waiting for order, one hand on counter, other hand on hip, weight on one foot, patient hunger',
        'standing under street light with hands in pockets, shoulders slightly hunched from cold, solitary figure in amber pool',
        'elbows on kitchen table, chin on folded hands, face close to camera across table, intimate late-night conversation distance',
      ],
      action: [
        'biting into late-night food item with genuine hunger, both hands holding food, eyes closing in satisfaction, primal post-party need',
        'hailing a taxi with one arm raised, coat held closed with other hand, looking down the empty street, urban survival gesture',
        'pouring the last of a wine bottle into a glass, bottle nearly inverted, watching the last drops, end-of-night ritual',
      ],
      retouching: [
        'absolutely zero retouching — smudged makeup, tired eyes, messy hair, food on face, this is the real after-party, honor it fully',
        'keep 3 AM skin exactly as it is — oily, tired, flushed from cold or celebration, authenticity over aesthetics',
        'preserve late-night lighting effects including unflattering fluorescent, do not correct to make it prettier, truth is the aesthetic',
      ],
      styling: {
        subtle: 'Night-out outfit lived in, no accessories (lost or removed), natural 3 AM face with faded everything',
        balanced: 'Evening outfit with loosened elements (untucked shirt, loosened tie), watch still on, smudged evening makeup settling naturally, messy end-of-night hair',
        intense: 'Still-glamorous after hours (designer pieces holding up, heels swapped for flats), jewelry remaining from the night, beautifully faded makeup (smudged smoky eye becoming lived-in, lip faded to stain), artfully messy post-party hair',
      },
    },
    {
      name: 'The Garden Party',
      background: [
        'sunlit garden with flower arches, white linen-draped tables, champagne flutes, croquet set on manicured lawn',
        'orchard with fruit trees in blossom, picnic blankets spread under canopy, mason jars with flowers, rustic elegance',
        'courtyard with climbing roses on stone walls, wrought-iron furniture, small fountain, Mediterranean terrace gathering',
      ],
      lighting: [
        'bright afternoon sun filtered through flower arch creating dappled colored light, soft floral shadows on face, garden diffusion',
        'orchard canopy light — bright sun filtered through blossom branches, warm pink-filtered light, petals catching sun',
        'courtyard afternoon light — sun reaching over stone walls at oblique angle, warm bounce from stone, soft overhead vine shadow',
      ],
      shadows: [
        'floral dappled shadow — petal and leaf shadows on face and clothing, complex organic pattern, low contrast from sky fill',
        'blossom-filtered shadow — warm pink-tinted from flower petals between sun and subject, romantic and unique, gentle',
        'courtyard stone bounce shadow — warm reflected fill from walls, gentle overhead shadow from climbing vines, Mediterranean softness',
      ],
      colors: [
        'garden party palette — flower colors (pink, white, lavender), green foliage, white linen, champagne gold, classic summer elegance',
        'orchard palette — blossom pink and white, bark brown, new leaf green, picnic gingham, mason jar clarity, pastoral romance',
        'courtyard palette — warm stone ochre, climbing rose red and pink, wrought iron dark, terracotta, Mediterranean garden tones',
      ],
      bokeh: [
        'sharp garden at f/5.6, flower arch and table setting visible, garden party fully established, no blur',
        'sharp orchard at f/5, blossom branches and picnic spread visible, pastoral scene complete',
        'sharp courtyard at f/5.6, stone walls and roses visible, fountain legible, Mediterranean garden complete',
      ],
      expression: [
        'garden delight — genuine bright smile in sunlight, Duchenne crinkle from both joy and sun, eyes sparkling, face of someone enjoying a perfect afternoon',
        'orchard dreamer — soft unfocused gaze through blossoms, gentle smile, eyes following a falling petal, face of peaceful wonder',
        'courtyard host — warm welcoming expression, open smile directed at arriving guest, eyebrows slightly raised in greeting, gracious energy',
      ],
      pose: [
        'standing under flower arch with one hand touching arch flowers, other hand holding champagne flute, body angled through arch, framed by nature',
        'lying on picnic blanket propped on one elbow, legs extended, other hand holding fruit or drink, looking up at camera through branches',
        'seated at wrought-iron table with legs crossed, one hand on table near coffee cup, other hand gesturing mid-conversation, European ease',
      ],
      action: [
        'smelling a garden flower by pulling branch gently to nose, eyes half-closed, other hand holding glass, stopping to appreciate beauty',
        'reaching up to pick fruit from tree branch, stretching on tiptoes, basket in other hand, harvest gesture',
        'pouring tea or lemonade from a ceramic pitcher, other hand holding glass steady, looking at camera while pouring, hosting gracefully',
      ],
      retouching: [
        'preserve sun-dappled flower shadow patterns on skin faithfully, keep freckles enhanced by sun, natural garden-day skin',
        'keep blossom-tinted light on skin, do not neutralize pink-shifted light from flower petals, it is the scene\'s magic',
        'maintain stone-bounce warmth on skin, keep any garden soil on hands, flushed outdoor skin, zero smoothing',
      ],
      styling: {
        subtle: 'Current garden-appropriate outfit, natural sun-warmed appearance, flower as natural accessory from setting',
        balanced: 'Elegant garden-party outfit (floral dress or linen suit), straw hat or hair accessory, pearl or gold studs, fresh garden makeup (dewy base, soft blush, rose lip), romantic loose hairstyle',
        intense: 'Designer garden-party attire (flowing silhouette, premium fabric), statement floral earrings, layered bracelets, complete garden glamour makeup (luminous highlight, soft warm eye, classic rose lip, setting spray for outdoor), elaborate romantic hair with fresh flower accent',
      },
    },
  ],

  // =========================================================================
  // BUSINESS — Casual corporate, coworking, startup energy
  // =========================================================================
  BUSINESS: [
    {
      name: 'The Coworking Catalyst',
      background: [
        'bright open-plan coworking space with communal wooden tables, indoor plants on shelves, natural light flooding from floor-to-ceiling windows',
        'modern startup hub with exposed-brick accent wall, whiteboards filled with product sketches, ergonomic chairs and standing desks',
        'airy shared office with polished concrete floor, hanging pendant bulbs, and a coffee bar visible in the midground',
      ],
      lighting: [
        'large window daylight from camera-left at 30-degree angle, color temperature 5400K, bright and optimistic, bounce fill from white ceiling at 2:1 key-to-fill ratio',
        'soft overhead LED panels simulating natural daylight at 5200K, supplemented by warm desk lamp spill, even and modern',
        'wraparound window light from two walls creating near-flat illumination at 5600K, minimal directional modeling, airy startup aesthetic',
      ],
      shadows: [
        'soft loop shadow falling camera-right from key window light, shadow edge very diffused, fill keeps shadow detail at 70%, under-chin shadow minimal',
        'gentle gradient from lit to shadow side, no hard edges anywhere, shadow side only 0.75 stops darker than highlight side',
        'near-flat shadows from wraparound windows, subtle modeling under brow ridge and jawline only, bright and approachable',
      ],
      colors: [
        'clean whites and light grays with natural wood tones, pops of green from potted plants, barely warm shift (+5R +3G -2B from neutral)',
        'chambray blue and heather gray clothing against warm birch and white walls, desaturated earth tones throughout',
        'olive and cream palette with brushed-steel accents, neutral workspace tones, skin warmth naturally preserved',
      ],
      bokeh: [
        'sharp environment at f/5.6, coworking details fully visible — whiteboards, plants, open layout all readable and contextual',
        'entire scene in focus at f/8, startup environment is the story, every detail contributes to narrative',
        'slight depth separation at f/4, background legible but gently softened, subject pops without losing workspace context',
      ],
      expression: [
        'Duchenne smile at 65% intensity — zygomaticus major lifts mouth corners naturally, orbicularis oculi contracts creating genuine eye crinkle, jaw relaxed with masseter unclenched, approachable competence',
        'engaged listening expression — slight closed-lip smile, eyebrows raised 15% via frontalis, lower eyelid subtly raised in gentle squinch, head tilted 5 degrees conveying active attention',
        'mid-conversation energy — mouth slightly open as if mid-word, eyes focused on camera, natural asymmetric expression, corrugator supercilii fully relaxed showing zero tension',
      ],
      pose: [
        'standing with weight on one foot, body angled 35 degrees to camera, shoulders relaxed and dropped, arms uncrossed, casual confidence',
        'perched on edge of communal desk, leaning slightly forward in engagement posture, one foot on floor, waist-up framing',
        'walking through open office space, body in three-quarter turn, stride mid-step, camera at eye level capturing purposeful movement',
      ],
      action: [
        'holding ceramic coffee mug at chest level with one hand, other hand relaxed at side, universal startup energy signal',
        'typing on laptop with one hand while other hand gestures mid-conversation, caught mid-idea sharing moment',
        'walking with tablet in hand through open office, purposeful but relaxed stride, glancing at camera naturally',
      ],
      retouching: [
        'skin texture fully preserved — visible pores, natural T-zone shine kept, under-eye shadows from actual work left intact, only temporary blemishes removed',
        'correct any green cast from overhead fluorescents, warm up naturally, keep all freckles moles and expression lines untouched',
        'minimal clothing adjustment — smooth only obviously distracting wrinkles, keep rolled sleeves and casual details, lived-in quality is intentional',
      ],
      styling: {
        subtle: 'Current outfit tidied with clean lines, natural grooming, no added accessories, authentic workday appearance',
        balanced: 'Smart-casual chambray button-up or fitted knit, clean minimalist watch, small hoop or stud earrings, natural fresh makeup (even tone, groomed brows, tinted lip balm), neat textured hair',
        intense: 'Premium smart-casual ensemble (tailored chinos, quality merino knit or crisp Oxford), designer minimalist watch, curated subtle jewelry, polished approachable makeup (soft contour, defined brows, natural lip color), salon-quality effortless hair',
      },
    },
    {
      name: 'The Pitch Room',
      background: [
        'modern glass-walled meeting room with a long white table, projector screen showing charts, city view through windows',
        'bright startup boardroom with minimalist furniture, single potted monstera in corner, frosted glass partitions',
        'open collaborative zone with modular seating, writable glass walls covered in colorful sticky notes and diagrams',
      ],
      lighting: [
        'diffused daylight through frosted glass partitions at 5400K, soft even spread across face, supplemented by overhead LED at same temperature',
        'large north-facing window creating broad soft light at 5600K, white table surface bouncing fill upward, 2:1 key-to-fill ratio',
        'dual window light from corner office at 5200K, gentle wraparound illumination, warm and collaborative feel',
      ],
      shadows: [
        'very soft loop shadow camera-right, shadow edge nearly invisible, fill from table bounce keeps shadow detail at 75%, optimistic lighting',
        'minimal directional shadow, near-flat illumination from diffused partitions, gentle modeling under chin only',
        'soft gradient from dual windows, shadow side less than 0.5 stops darker, professional yet approachable',
      ],
      colors: [
        'white and glass surfaces with pops of brand colors from sticky notes, clean contemporary palette, skin tones warm and natural',
        'neutral grays and whites with monstera green accent, muted modern office palette, no harsh color contrasts',
        'warm wood conference table against cool white walls, balanced neutral tones, clothing in heather gray or soft navy',
      ],
      bokeh: [
        'sharp environment at f/5.6, meeting room context visible — charts, glass walls, collaborative tools all legible',
        'full scene sharpness at f/7.1, every environmental detail tells the startup story',
        'gentle depth separation at f/4, background readable but subject clearly primary, pitch context maintained',
      ],
      expression: [
        'confident Duchenne smile at 70% — genuine eye crinkle from orbicularis oculi, relaxed open expression, conveying pitch-day excitement and collaborative trust',
        'focused engaged gaze — slight closed-lip smile with levator labii superioris at 25%, eyes bright with subtle squinch, conveying competent listening',
        'enthusiastic mid-explanation face — eyebrows raised via frontalis at 20%, mouth naturally open mid-word, eyes wide and energized, genuine passion visible',
      ],
      pose: [
        'standing at head of table with one hand resting on chair back, body angled 30 degrees, relaxed authority posture, waist-up framing',
        'seated leaning forward with forearms on table edge, shoulders relaxed and open, chin level, engaged pitch posture',
        'standing near glass wall with body in three-quarter turn, one hand holding marker, casual professional lean',
      ],
      action: [
        'gesturing toward whiteboard with open palm at shoulder height, explaining an idea, other hand holding marker at hip',
        'writing on glass wall with dry-erase marker, body turned partially toward camera, caught mid-strategy moment',
        'handing document across table with extended arm, natural collaborative gesture, making eye contact with camera',
      ],
      retouching: [
        'all skin texture preserved — pores visible under meeting room light, natural shine on forehead from presentation energy kept, only temporary blemishes removed',
        'maintain natural under-eye detail, preserve expression lines activated during conversation, zero smoothing applied',
        'correct any color cast from mixed LED and daylight sources, ensure natural skin warmth, keep every freckle and mole',
      ],
      styling: {
        subtle: 'Current outfit with improved neatness, clean grooming, no accessories added, genuine pitch-day look',
        balanced: 'Fitted blazer over crew-neck tee or clean button-up, leather-strap minimalist watch, simple stud earrings, natural polished makeup (even tone, shaped brows, clear lip gloss), neat professional hair',
        intense: 'Premium casual blazer with quality fabric visible, designer frames, curated minimal jewelry (thin chain or elegant studs), refined pitch-ready makeup (soft bronze contour, defined brows, natural lip), expertly styled modern hair',
      },
    },
    {
      name: 'The Creative Studio',
      background: [
        'design studio with mood boards pinned on cork wall, desktop monitors showing creative work, natural light from skylights',
        'bright maker space with 3D printer on shelf, architectural models on desk, large drawing table with tools scattered purposefully',
        'converted warehouse office with exposed ceiling beams, industrial pendant lights, curated art prints on whitewashed brick wall',
      ],
      lighting: [
        'skylight daylight from above-left at 5400K, diffused through frosted panels, creating soft even illumination with gentle top-down modeling',
        'large studio window from camera-left at 5200K, warm and bright, white wall bounce fill from camera-right, 2:1 ratio',
        'mixed natural and warm pendant light at 4800K, creating interesting but flattering dual-source warmth, creative atmosphere',
      ],
      shadows: [
        'soft shadow from skylight falling slightly forward, gentle under-brow and under-nose modeling, fill keeps shadow detail at 70%',
        'window-source loop shadow camera-right, soft falloff, shadow side one stop darker, maintained creativity studio brightness',
        'dual-source shadows with warm fill reducing contrast, soft overlapping gradients, no harsh edges anywhere',
      ],
      colors: [
        'warm wood and cork tones with colorful mood board accents, creative palette without competing with subject, natural skin warmth',
        'whitewashed surfaces with scattered color pops from art supplies and prints, desaturated industrial backdrop, subject warmth stands out',
        'cool concrete and warm wood interplay, muted earth tones with intentional creative color accents, balanced contemporary palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, creative workspace details fully visible — mood boards, tools, and projects provide context',
        'full depth of field at f/8, entire studio space is narrative-essential, every detail tells the creator story',
        'slight separation at f/4, background legible showing creative work, subject gently emphasized without losing environment',
      ],
      expression: [
        'concentrated creative focus — eyes engaged with slight orbicularis oculi contraction, brow relaxed, closed-mouth half-smile suggesting satisfaction with work, thoughtful and present',
        'Duchenne smile at 60% — warm creative confidence, genuine eye crinkle, relaxed jaw, approachable maker energy',
        'inspired mid-thought expression — eyes slightly widened via levator palpebrae superioris, slight open-mouth as if about to share an idea, brow gently raised',
      ],
      pose: [
        'leaning against drawing table with arms loosely crossed, body angled 40 degrees, relaxed creative posture, three-quarter body framing',
        'seated at desk with one hand on keyboard or stylus, torso turned toward camera, shoulders dropped and natural',
        'standing before mood board, body in profile turning head toward camera, one hand reaching toward pinned reference',
      ],
      action: [
        'holding design tool (stylus, pencil, color swatch) at chest level, examining it thoughtfully, other hand at hip',
        'pinning a reference image to mood board with one hand, turning toward camera mid-task, natural creative flow',
        'sketching on tablet with focused downward gaze, caught in creative process, stylus in active grip',
      ],
      retouching: [
        'full skin texture preservation — pores, natural oil, paint smudge on hand kept if present, only temporary blemishes removed, creative authenticity maintained',
        'preserve all expression lines and eye detail, natural under-eye texture kept, no frequency separation smoothing',
        'correct white balance between skylight and pendant light sources, keep warm creative studio atmosphere, preserve all skin character',
      ],
      styling: {
        subtle: 'Current creative outfit as-is, natural appearance, paint or ink marks on hands kept, authentic maker look',
        balanced: 'Quality casual creative wear (fitted dark jeans, interesting texture knit or graphic tee layered with open shirt), statement glasses frames, one signature ring, minimal natural makeup (even tone, groomed brows), effortlessly styled creative hair',
        intense: 'Curated creative-professional outfit (premium denim, designer knit or structured jacket), artisan jewelry (hand-crafted ring, asymmetric earrings), refined creative makeup (subtle contour, defined brows, interesting lip color), intentionally styled editorial creative hair',
      },
    },
    {
      name: 'The Coffee Strategy',
      background: [
        'upscale specialty coffee shop with exposed brick, pour-over bar in background, warm pendant lights and succulent plants on wooden tables',
        'bright cafe with floor-to-ceiling windows facing a leafy street, minimalist Scandinavian furniture, latte art visible on table',
        'hotel lobby lounge with mid-century modern armchairs, marble side table, diffused natural light from atrium above',
      ],
      lighting: [
        'cafe window light from camera-right at 5400K, warm interior pendant fill from above, 2:1 key-to-fill ratio, bright and inviting',
        'large storefront window creating broad soft directional light at 5600K, ambient warm interior lighting as fill, natural and contemporary',
        'atrium skylight from above with warm sconce accents at 4800K, gentle even illumination, upscale hospitality warmth',
      ],
      shadows: [
        'soft shadow camera-left from window key, gentle falloff, pendant light fills shadows to 70% detail, warm and casual',
        'broad window light creates minimal directional shadow, near-flat illumination, slight modeling under jaw only',
        'skylight top-down shadow with warm sconce fill reducing contrast, soft under-brow shading, elegant and even',
      ],
      colors: [
        'warm wood tones, exposed brick reds muted to earth tone, cream and forest green accents from plants, coffee browns in frame',
        'Scandinavian white and blonde wood with green foliage, clean bright palette, subject clothing in olive or navy stands out naturally',
        'marble and brass tones with warm neutrals, refined palette, skin warmth complemented by ambient golden tones',
      ],
      bokeh: [
        'sharp environment at f/5.6, coffee shop context fully visible — pour-over bar, pendant lights, and seating area readable',
        'full scene sharpness at f/7.1, the venue IS the meeting place, environmental storytelling essential',
        'subtle depth at f/4, background cafe elements recognizable but softened, subject clearly primary in frame',
      ],
      expression: [
        'warm Duchenne smile at 65% — genuine orbicularis oculi crinkle, relaxed masseter, open and approachable, networking-ready expression',
        'attentive listening face — slight closed-lip smile, subtle head tilt 5 degrees, eyebrows gently raised via frontalis at 10%, engaged and present',
        'casual confident gaze — eyes bright with gentle squinch, natural asymmetric half-smile, relaxed forehead, effortless professionalism',
      ],
      pose: [
        'seated in armchair with one leg crossed casually, torso angled 25 degrees to camera, one arm on armrest, relaxed but engaged',
        'leaning forward slightly over coffee table, elbows on knees, hands loosely clasped, attentive conversation posture, waist-up framing',
        'standing at high counter with one elbow resting on surface, body in easy three-quarter turn, weight on one foot, casual meeting energy',
      ],
      action: [
        'holding ceramic coffee cup at chest level with both hands wrapped around it, steam visible, warm conversational moment',
        'placing laptop or notebook on table with one hand, other hand holding coffee, transitioning into casual meeting setup',
        'mid-gesture with one hand while holding cup in other, explaining an idea over coffee, natural business-casual interaction',
      ],
      retouching: [
        'preserve all skin texture — pores and natural warmth from cafe lighting, under-eye detail kept intact, only temporary blemishes removed',
        'correct mixed lighting color cast between window daylight and warm pendants, maintain natural skin tone, keep all permanent skin features',
        'keep natural T-zone shine and any flush from warm drinks, preserve freckles and expression lines, zero smoothing applied',
      ],
      styling: {
        subtle: 'Current outfit as worn to the meeting, natural appearance, no accessories added, authentic casual-business look',
        balanced: 'Smart-casual knit or button-up in muted tone, quality leather watch, small elegant earrings, natural fresh makeup (even skin, groomed brows, soft lip), neat relaxed hair',
        intense: 'Premium casual outfit (quality cashmere or structured cotton, tailored trousers), designer watch, curated jewelry (thin gold chain, refined studs), polished but approachable makeup (soft contour, defined brows, natural lip tint), salon-styled effortless hair',
      },
    },
    {
      name: 'The Team Huddle',
      background: [
        'open collaboration area with colorful bean bags and modular furniture, idea wall with post-its visible behind, startup energy',
        'bright meeting nook with round table and four chairs, glass dividers etched with company values, indoor plants framing the space',
        'casual breakout zone with high stools around a standing table, shelves of books and board games, fun professional hybrid space',
      ],
      lighting: [
        'overhead LED panels at 5400K simulating daylight, supplemented by large window from camera-left, even bright illumination with energetic quality',
        'dual window light flooding from two sides at 5600K, white surfaces bouncing fill everywhere, near-flat but dimensional, vibrant startup lighting',
        'combination of skylight and side window at 5200K, bright and airy, minimal contrast, collaborative optimistic atmosphere',
      ],
      shadows: [
        'minimal directional shadow from overhead and side sources combined, gentle under-chin shading only, fill at 80%, open and energetic',
        'near-flat shadows from multi-directional window light, barely perceptible gradient, under 0.5 stops difference lit-to-shadow',
        'soft diffused shadow from skylight combination, gentle top-down modeling, very open shadows conveying team energy',
      ],
      colors: [
        'colorful startup accents (post-its, bean bags) against white and wood neutral base, playful but professional, subject clothing in smart-casual tones',
        'clean whites with green plant accents and muted brand color pops, modern collaborative palette, natural skin tones preserved warmly',
        'warm wood and cool white balance with scattered bright accents from books and props, contemporary creative office palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, team workspace fully visible — collaboration tools, seating, and culture details all readable',
        'full depth at f/8, the collaborative space tells the company culture story, every prop is intentional',
        'slight separation at f/4, background elements recognizable but secondary, subject leadership presence emphasized',
      ],
      expression: [
        'bright Duchenne smile at 75% — full orbicularis oculi engagement, genuine joy and team energy, teeth partially visible, relaxed open expression',
        'laughing mid-conversation — risorius pulling mouth wide, eyes crinkled nearly closed from genuine amusement, head tilted slightly, team bonding moment',
        'focused collaborative expression — eyebrows slightly raised, eyes bright and attentive, slight encouraging smile, active listening to teammate energy',
      ],
      pose: [
        'standing with relaxed open posture, weight shifted casually, arms uncrossed, one hand in pocket, body angled 35 degrees, team-leader accessibility',
        'perched on table edge with feet on chair rung, casual collaborative posture, torso open to camera, leaning slightly toward imagined colleague',
        'standing at whiteboard in three-quarter turn, marker in hand, body language suggesting mid-brainstorm, dynamic and engaged',
      ],
      action: [
        'high-fiving an imagined colleague with one hand raised, other hand holding notebook, celebratory team moment captured mid-clap',
        'pointing at whiteboard with marker while turning toward camera, explaining strategy, energetic brainstorm gesture',
        'distributing papers or passing sticky notes across table, collaborative hands-in-motion moment, team workflow captured',
      ],
      retouching: [
        'all skin texture preserved — natural flush from animated conversation kept, pores visible, expression lines from laughing celebrated not erased',
        'keep genuine sweat or excitement shine, preserve under-eye warmth and all permanent skin features, remove only temporary blemishes',
        'correct any overhead LED color cast, maintain warm approachable skin tone, zero frequency separation smoothing, lived-in authenticity',
      ],
      styling: {
        subtle: 'Current team-day outfit as-is, natural appearance, company lanyard or badge kept if present, authentic everyday startup look',
        balanced: 'Casual smart outfit (quality tee or polo, fitted dark jeans), fun minimal accessories (colorful watch band, small hoops), natural energetic makeup (even tone, groomed brows, lip tint), relaxed styled hair',
        intense: 'Curated startup-chic ensemble (premium casual with designer detail, structured sneakers), statement accessory (bold watch, interesting ring), polished but fun makeup (subtle glow, defined brows, natural lip), effortlessly perfect hair',
      },
    },
    {
      name: 'The Solo Focus',
      background: [
        'quiet corner of open office with noise-canceling headphones on desk, single monitor glowing, indoor plant and coffee cup composing the scene',
        'private phone booth pod with frosted glass walls, warm interior light, laptop and notebook on small desk, focused micro-environment',
        'window-side hot desk with afternoon light, minimalist setup — laptop, single notebook, pen holder — city buildings soft through glass',
      ],
      lighting: [
        'warm afternoon window light from camera-right at 5200K, desk lamp adding subtle warm fill from below-left at 4500K, intimate focused atmosphere',
        'frosted-glass diffused light from all sides at 5400K, supplemented by laptop screen glow, soft even illumination in compact space',
        'single large window as key at 5600K, white desk surface bouncing fill upward, 2:1 key-to-fill ratio, contemplative solo worker lighting',
      ],
      shadows: [
        'soft directional shadow camera-left from window light, desk lamp fill keeps shadow detail at 65%, warm and intimate, focused mood',
        'near-flat illumination from diffused pod glass, minimal shadow, gentle modeling under cheekbones only',
        'window light loop shadow camera-left with upward desk bounce softening under-chin area, contemplative directional quality',
      ],
      colors: [
        'warm desk wood and cool screen glow creating mixed-temperature interest, neutral walls, green plant accent, muted focused palette',
        'soft white pod interior with warm lighting, minimal color, focus entirely on subject, skin tones warm and natural',
        'afternoon window warmth (+8R +4G -2B) on subject, cool city background through glass, natural warm-cool contrast, contemplative palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, workspace details visible — headphones, cup, plant frame the personal productivity scene',
        'full focus at f/7.1, the focused solo workspace context is narrative-essential, every prop deliberate',
        'slight depth at f/4, background office softened while desk setup and subject remain sharp, intimate focus zone',
      ],
      expression: [
        'focused concentration — eyes intent on work with gentle orbicularis oculi contraction, slight natural frown from corrugator supercilii at 15%, closed mouth, deep work face',
        'satisfied contemplation — slight closed-lip smile, eyes soft and reflective, brow smooth, head tilted 3 degrees, post-accomplishment calm',
        'engaged discovery — eyebrows subtly raised via frontalis at 10%, eyes brightened, slight open-mouth as if a quiet realization, natural curiosity expression',
      ],
      pose: [
        'seated at desk with good posture, one hand on keyboard, other hand supporting chin thoughtfully, torso angled 20 degrees from camera',
        'leaning back slightly in chair with one hand holding pen, head tilted in contemplation, relaxed but mentally active posture',
        'seated with both hands around coffee mug, elbows on desk, looking up from work toward camera, brief pause moment captured',
      ],
      action: [
        'typing on laptop with focused downward gaze, hands active on keyboard, captured in productive flow state',
        'writing notes by hand in premium notebook, pen in precise grip, other hand anchoring page, analog focus moment',
        'adjusting noise-canceling headphones with one hand while reading screen, transitioning into deep work mode',
      ],
      retouching: [
        'preserve all skin texture — screen-glow reflections on skin kept naturally, under-eye detail from focused work preserved, pores visible',
        'correct mixed lighting temperature between window and screen without eliminating the dual-tone atmosphere, keep natural skin',
        'maintain all permanent skin features, slight redness around eyes from screen time kept as authentic, zero smoothing',
      ],
      styling: {
        subtle: 'Current work outfit as-is, headphones as natural accessory, no styling changes, authentic deep-work moment',
        balanced: 'Comfortable quality knit or casual button-up, minimalist watch, small earrings, natural work makeup (even tone, groomed brows), neat low-maintenance hair',
        intense: 'Premium comfort wear (cashmere knit, quality tailored casual), designer glasses frames, refined minimal jewelry, polished natural makeup (soft contour, defined brows, nude lip), salon-quality effortless hair',
      },
    },
  ],

  // =========================================================================
  // GRADUATION — Academic milestone, campus, cap and gown
  // =========================================================================
  GRADUATION: [
    {
      name: 'The Campus Hero',
      background: [
        'grand university entrance with stone columns and carved Latin inscription above, ivy climbing the facade, warm afternoon light',
        'classic red-brick campus building with arched windows, manicured lawn in foreground, tall oak trees framing the scene',
        'modern university library exterior with glass and steel architecture, wide stone steps, school banners hanging from poles',
      ],
      lighting: [
        'golden hour sunlight from camera-right at 4800K, warm directional glow on face and gown, fill flash at -1.5 stops to lift cap-brim shadow',
        'late afternoon sun at 5000K creating long warm shadows, natural backlight through hair, reflector bounce from camera-left filling facial shadows',
        'open shade under building overhang at 6000K, even soft illumination, fill flash for catchlight in eyes, warming gel on flash to match ambient',
      ],
      shadows: [
        'golden hour directional shadow camera-left, warm tone, cap-brim shadow eliminated by fill flash, facial modeling soft and proud',
        'long afternoon shadows stretching behind subject compositionally, facial shadows filled to 75% detail, warm shadow tones throughout',
        'near-flat open shade shadows with subtle gradient, fill flash ensuring no cap shadow on eyes, gentle under-chin shading only',
      ],
      colors: [
        'black graduation gown against warm stone architecture, green lawn and blue sky, golden sunlight on skin, school-color stole or hood accent',
        'dark navy gown with gold tassel catching afternoon light, red brick and green ivy backdrop, warm memory color grading (+8R +4G -3B)',
        'black gown against modern glass reflecting sky colors, school banner colors providing accent, natural warm campus palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, campus architecture fully visible and recognizable — columns, inscriptions, institutional identity all readable',
        'full depth at f/8, university building and landscape are co-subjects with graduate, environmental context essential',
        'slight separation at f/4, campus background softened but recognizable, building silhouette and landmark features legible',
      ],
      expression: [
        'full Duchenne smile at 85% — zygomaticus major lifting mouth corners high, orbicularis oculi fully engaged with visible crow\'s feet, teeth showing, peak pride moment',
        'proud composure — chin lifted 5 degrees via levator labii superioris, dignified closed-mouth smile, eyes bright and forward, the accomplished look',
        'celebratory exuberance — open-mouth laugh, head tilted slightly back, eyes squinting from genuine happiness, risorius pulling mouth wide, pure joy',
      ],
      pose: [
        'standing three-quarter turn with diploma held at hip level, other hand adjusting cap, weight shifted casually, chin up 5 degrees, pride posture',
        'standing tall facing camera with feet shoulder-width apart, one hand at side holding diploma, other hand on hip, confident graduate stance',
        'walking across campus with gown flowing behind, cap in hand, candid mid-stride energy, body in natural three-quarter angle',
      ],
      action: [
        'adjusting tassel from right to left side of cap with one hand, the ceremonial transition moment, other hand holding diploma at side',
        'holding diploma scroll open with both hands at chest level, displaying achievement, looking directly at camera with pride',
        'throwing cap upward with one arm extended, head tilted back watching it fly, gown billowing, classic celebration captured mid-toss',
      ],
      retouching: [
        'skin fully preserved — this is a memory photo, authenticity paramount, keep shine from excitement, flushed cheeks from emotion, every pore natural',
        'keep genuine tears or eye moisture if present, preserve all freckles and sun exposure marks, remove only temporary active blemishes',
        'correct any color cast to ensure gown and school colors are accurate, warm slightly for golden memory quality, maintain all natural skin detail',
      ],
      styling: {
        subtle: 'Cap and gown as-is over current clothing, natural appearance, diploma and tassel as only accessories, authentic ceremony look',
        balanced: 'Well-fitted cap and gown, coordinated school-color stole or honor cords, subtle stud earrings visible below cap, natural celebration makeup (even tone, waterproof mascara, soft lip), neatly styled hair visible below cap edge',
        intense: 'Pristine pressed cap and gown with honor regalia (stoles, cords, medallion), meaningful jewelry visible (family heirloom or graduation gift), polished milestone makeup (even-tone base, defined eyes, lasting lip), styled hair designed to frame face below cap beautifully',
      },
    },
    {
      name: 'The Quad Celebration',
      background: [
        'expansive campus quad with crisscrossing pathways, mature elm trees providing dappled shade, fountain or statue visible in midground',
        'manicured university lawn with graduates milling in background out of focus, campus clock tower rising behind, festive atmosphere',
        'tree-lined campus walkway with spring blossoms, stone benches along the path, college flags on lamp posts',
      ],
      lighting: [
        'golden hour cross-light at 4800K, sun from camera-left creating warm modeling, natural sky fill from right, 3:1 key-to-fill ratio',
        'bright afternoon sun diffused through tree canopy at 5200K, dappled light pattern on ground around subject, fill flash at -1 stop for face',
        'late afternoon backlight through trees at 4500K, creating warm rim on cap and gown, reflector bouncing warm fill onto face',
      ],
      shadows: [
        'warm directional shadows from golden hour sun, long shadow stretching behind subject, facial shadows soft with sky fill, tree shadows adding texture to ground',
        'dappled tree shadow pattern on ground and gown, fill flash ensuring face is evenly lit despite canopy, natural campus texture',
        'backlit subject with face filled by reflector, shadow on face minimal, strong rim-light separation from background, dramatic graduation portrait',
      ],
      colors: [
        'lush campus greens, golden sunlight, black gown with school-color accents, warm stone pathway tones, celebration palette',
        'spring blossom pinks and whites with campus green, dark gown grounding the scene, sky blue above, festive and fresh',
        'warm golden tones dominating — golden hour on green lawn, amber highlights on gown fabric, warm memory grading (+10R +5G -4B)',
      ],
      bokeh: [
        'sharp environment at f/5.6, campus quad fully visible — trees, pathways, and architecture establish the university setting clearly',
        'full depth at f/8, celebration environment with other graduates and campus details providing context and atmosphere',
        'slight separation at f/4, quad background softened but tree shapes and architecture identifiable, subject prominent',
      ],
      expression: [
        'joyful Duchenne smile at 90% — full facial engagement, teeth visible, orbicularis oculi creating deep eye crinkle, uninhibited celebration happiness',
        'excited shout of triumph — mouth open wide, brow raised via frontalis at 30%, eyes bright and wide, fist-pump energy on face',
        'tearful pride — Duchenne smile with visible eye moisture, lower lip slightly quivering from emotion, genuine overwhelm of accomplishment',
      ],
      pose: [
        'standing with arms raised in V-shape victory pose, diploma in one hand, gown sleeves falling to elbows, head tilted back, triumph',
        'seated on stone bench with gown draped elegantly, legs crossed at ankle, diploma on lap, relaxed post-ceremony composure, three-quarter turn',
        'mid-stride walking across quad with purpose, gown flowing, one hand holding cap at side, looking at camera over shoulder, candid energy',
      ],
      action: [
        'hugging diploma to chest with both arms, squeezing it with genuine emotion, eyes closed in grateful moment, gown wrapping around body',
        'taking a selfie with phone held high in one hand, other hand making peace sign, modern graduate documenting the moment',
        'spinning in place with gown fanning outward, one hand holding cap to head, joyful twirl captured mid-rotation',
      ],
      retouching: [
        'fully preserved natural skin — excitement flush, sweat from outdoor ceremony, tear tracks if present, all authentic emotional details kept',
        'preserve wind-tousled hair escaping from cap, keep all skin texture and pores, remove only temporary blemishes that distract from joy',
        'maintain sunlit warmth on skin, correct any harsh shadow from direct sun, keep genuine emotional skin response (flushing, eye redness from tears)',
      ],
      styling: {
        subtle: 'Cap and gown with minimal adjustment, natural ceremony-day appearance, tassel and diploma as primary accessories',
        balanced: 'Neat cap and gown with honor cords or stole draped correctly, class ring visible, tasteful earrings, natural but lasting makeup (SPF base, waterproof mascara, tinted lip), weather-appropriate styled hair',
        intense: 'Impeccable cap and gown with full academic regalia, meaningful jewelry (locket, class ring, gift bracelet), photogenic milestone makeup (luminous SPF base, defined lashes, long-wear lip), professionally styled graduation hair with deliberate cap placement',
      },
    },
    {
      name: 'The Library Steps',
      background: [
        'grand university library entrance with neoclassical columns, wide stone staircase, ornate wooden doors, institution name carved in stone lintel',
        'ivy-covered academic building with wrought-iron railing staircase, arched doorways, weathered stone showing centuries of history',
        'modern university library with dramatic glass facade, geometric steel canopy over entrance, wide granite steps, contemporary academic architecture',
      ],
      lighting: [
        'open shade at library entrance at 6200K, even soft light from open sky, building overhang providing natural diffusion, fill flash at -1.5 stops warming face',
        'late afternoon golden light from camera-right at 4800K raking across stone steps, warm directional modeling, building shade filling shadows',
        'overcast sky at 6500K creating flat even light on stone facade, moody academic atmosphere, subtle fill flash adding catchlight to eyes',
      ],
      shadows: [
        'open shade nearly flat shadows, gentle gradient under cap brim managed by upward gaze and fill flash, minimal contrast, stately even lighting',
        'golden raking light creating long shadows on steps, warm shadow tones, subject positioned where step shadows create leading lines',
        'flat overcast shadows with moody atmosphere, building columns casting soft geometric shadows on steps, contemplative academic mood',
      ],
      colors: [
        'warm stone and dark wood of historic library, black gown against cream and gold architecture, tassel catching whatever ambient light exists',
        'honey-colored stone steps in golden light, deep green ivy accents, black gown formal against warm institutional tones',
        'cool gray stone and glass of modern library, black gown creating strong graphic contrast, school-color accents providing warmth',
      ],
      bokeh: [
        'sharp environment at f/7.1, library architecture fully rendered — column details, inscriptions, door craftsmanship all visible as institutional backdrop',
        'full depth at f/8, grand staircase and building facade essential to establishing academic gravitas, every architectural detail matters',
        'slight separation at f/5.6, building background sharp but subject pops from step position, depth created by physical distance not optics',
      ],
      expression: [
        'dignified pride — closed-mouth smile with levator labii superioris engaged, chin raised 5 degrees, eyes direct and confident, composed achievement expression',
        'reflective gratitude — soft Duchenne smile at 50%, eyes warm with slight moisture, brow relaxed, peaceful accomplished expression, looking slightly past camera',
        'scholarly confidence — eyes bright with intellectual squinch, lower eyelid raised 15%, subtle closed-lip smile, head level, serious but warm academic expression',
      ],
      pose: [
        'seated on stone step with gown draped over knees, one hand holding diploma, other hand on step beside hip, casual dignified posture, three-quarter angle',
        'standing on steps with one foot one step higher, body angled 30 degrees, hand on stone railing, heroic graduated posture against grand backdrop',
        'leaning against column with arms gently crossed holding diploma, gown falling naturally, relaxed scholarly pose, framed by architectural elements',
      ],
      action: [
        'reading diploma text with both hands holding it open, looking down at it with pride, caught in a moment of private reflection on steps',
        'ascending steps mid-stride with gown flowing, one hand on railing, looking up toward library entrance, metaphor of academic journey rising',
        'sitting and looking out over campus from elevated step position, diploma beside them, contemplative backward glance at university experience',
      ],
      retouching: [
        'preserve all skin texture — stone-bounce cool light on skin kept natural, no warming that betrays the location, genuine outdoor graduation skin',
        'maintain under-eye detail from emotional ceremony, keep expression lines engaged during pride moment, only remove temporary blemishes',
        'correct overcast color cast if present while keeping moody atmosphere, ensure gown black is true black not muddy gray, preserve all natural skin features',
      ],
      styling: {
        subtle: 'Cap and gown as worn, natural ceremony appearance, diploma as prop, authentic institutional moment',
        balanced: 'Pressed cap and gown, academic stole arranged neatly, visible elegant earrings, natural composed makeup (even tone, defined brows, soft lip), neatly contained hair under cap',
        intense: 'Pristine cap and gown with all earned honor regalia, heirloom or statement jewelry visible, refined academic makeup (smooth lasting base, sculpted brow, classic lip), deliberately styled hair complementing cap placement, polished shoes visible on steps',
      },
    },
    {
      name: 'The Sunrise Achiever',
      background: [
        'campus at dawn with soft pink and gold sky, dew on grass, empty pathways lit by warm first light, peaceful solitary achievement moment',
        'university rooftop or elevated terrace overlooking campus buildings and distant horizon, pre-ceremony quiet, first light touching spires',
        'campus garden at early morning with mist hovering over flower beds, warm light breaking through trees, tranquil pre-celebration atmosphere',
      ],
      lighting: [
        'early golden hour from horizon-level camera-right at 4200K, extremely warm and low-angled, long dramatic shadows, face lit with pure golden warmth',
        'pre-sunrise soft blue-to-gold gradient light at 5000K, gentle directional quality, natural sky fill providing even facial illumination',
        'morning mist diffusing early sun at 4500K, creating soft ethereal glow, no harsh shadows, dreamy quality light wrapping around subject',
      ],
      shadows: [
        'extremely long early-morning shadows stretching far behind subject, warm shadow tones, facial shadows filled by sky bounce, dramatic environmental shadow pattern',
        'soft gradient shadows in pre-sunrise light, minimal contrast, gentle modeling from low-angle light, peaceful even illumination on face',
        'mist-diffused near-flat shadows, ethereal quality, very low contrast, shadow tones warm golden, dreamy graduation morning',
      ],
      colors: [
        'dawn palette — pink sky, gold light on stone and grass, black gown silhouetted against warm horizon, dew catching golden light like gems',
        'cool blue shadows transitioning to warm gold highlights, black gown with school-color accents glowing in first light, atmospheric gradient palette',
        'misty soft pastels — pale gold, lavender, soft green — with black gown providing anchor contrast, ethereal academic morning palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, dawn campus scene fully visible — empty pathways, dewy grass, and early light on buildings tell a story of quiet personal triumph',
        'full depth at f/8, the empty early-morning campus creates intimacy through solitude, every environmental detail enhances the contemplative mood',
        'slight separation at f/4, misty background naturally softened by atmosphere, campus shapes visible but dreamy, morning graduation poetry',
      ],
      expression: [
        'quiet private pride — gentle Duchenne smile at 40%, eyes slightly narrowed against dawn light, peaceful reflective expression, the moment before everyone arrives',
        'hopeful forward gaze — eyes focused on horizon with bright open expression, slight smile, brow smooth and relaxed, looking toward future',
        'deep breath of accomplishment — nostrils slightly flared mid-inhale, eyes closed, serene smile, shoulders dropping with exhale, embodied relief and pride',
      ],
      pose: [
        'standing alone on empty pathway, gown catching morning breeze, one hand holding cap at side, body facing sunrise, head turned toward camera over shoulder',
        'seated on campus bench at dawn, gown draped, legs stretched, diploma on lap, looking out over empty campus, contemplative three-quarter profile',
        'walking toward camera on dewy pathway, gown flowing, cap on head, morning light behind creating rim-light silhouette effect, approaching future',
      ],
      action: [
        'holding cap and looking at it in hands at waist level, quiet reflection moment, morning light catching tassel, personal private acknowledgment',
        'placing cap on head with both hands, arms raised, elbows out, looking up slightly, preparing for the day ahead ritual',
        'standing at campus overlook resting hands on railing, gazing at horizon, gown draped still, contemplating the achievement in early morning solitude',
      ],
      retouching: [
        'preserve natural dawn light on skin — warm golden tones are real and essential, keep any dew moisture on skin, authentic early-morning complexion with all texture',
        'maintain genuine sleepy-eyed quality if present (puffy under-eyes from early wake-up are authentic), preserve all pores and skin detail',
        'correct nothing about the atmospheric color — the dawn palette IS the magic, ensure gown reads correctly in warm light, zero skin smoothing',
      ],
      styling: {
        subtle: 'Cap and gown with minimal morning preparation, natural early-morning appearance, authentically personal quiet moment',
        balanced: 'Neatly arranged cap and gown, simple meaningful jewelry (family piece or graduation gift), natural minimal makeup (moisturized skin, groomed brows, soft lip), gently styled hair for early morning beauty',
        intense: 'Carefully prepared cap and gown for golden-hour session, sentimental and beautiful jewelry (locket, ring, bracelet with meaning), luminous dawn-ready makeup (dewy base, soft defined eyes, natural lip), romantically styled hair that catches morning light beautifully',
      },
    },
    {
      name: 'The Farewell Portrait',
      background: [
        'iconic campus landmark — clocktower, fountain, or signature sculpture — in late afternoon light, the definitive location of four years of memories',
        'campus entrance gate with university name, tree-lined drive stretching into distance, the threshold between student life and future, graduation day atmosphere',
        'dormitory courtyard or residential quad with familiar architecture, personal space of the college experience, late-day warm light on brick walls',
      ],
      lighting: [
        'late golden hour at 4500K, warm low sun from camera-left, subject lit with rich amber directional light, campus landmark backlit with warm glow',
        'afternoon sun filtered through campus trees at 5000K, warm dappled light with natural fill from open sky, gentle and nostalgic quality',
        'golden backlight from behind campus gate at 4200K, subject rimlit with warm glow, face lit by gold reflector bounce, farewell portrait warmth',
      ],
      shadows: [
        'warm golden shadows from low afternoon sun, long dramatic environmental shadows adding depth, facial shadows filled to 65% by sky and reflector',
        'tree-dappled shadow play on gown and ground, romantic late-day pattern, face in even light from positioned fill, nostalgic texture',
        'backlit shadow on face filled by reflector, warm shadow tones, strong rim separation from background, cinematic graduation farewell lighting',
      ],
      colors: [
        'rich amber and warm stone tones, black gown catching golden rim light, landmark architecture bathed in late-day warmth, deep nostalgic memory palette',
        'green and gold campus tones in afternoon light, gown and regalia colors accurate, slightly warm grading (+6R +3G -2B) for timeless quality',
        'sunset warm tones against cool campus architecture shadow, high contrast between warm and cool zones, black gown as graphic anchor, farewell drama',
      ],
      bokeh: [
        'sharp environment at f/5.6, campus landmark must be identifiable — this image will live on walls for decades, architectural context is permanent memory',
        'full depth at f/8, gate or entrance fully rendered with university name readable, the setting IS the four-year story, no detail lost',
        'slight depth at f/4, landmark recognizable but attention on graduate, physical distance provides natural depth layering',
      ],
      expression: [
        'bittersweet pride — Duchenne smile at 70% with slightly glistening eyes, genuine emotion combining joy and nostalgia, orbicularis oculi showing both happiness and held-back tears',
        'confident forward gaze — strong direct eye contact with camera, composed closed-lip smile, chin level, the face of someone ready for what comes next',
        'nostalgic warmth — eyes soft-focused toward campus behind camera, gentle full smile, head tilted slightly, the last look back before moving forward',
      ],
      pose: [
        'standing before landmark with body angled 30 degrees, one hand holding diploma, other hand at side, formal but personal farewell stance, three-quarter body framing',
        'walking through campus gate with one step past the threshold, looking back over shoulder at camera, gown flowing, metaphor of departure',
        'seated on campus bench with gown spread, arms along bench back, relaxed and proprietary — this was MY campus — confident farewell posture',
      ],
      action: [
        'touching campus landmark wall with one hand while holding diploma in other, physical connection to place, farewell gesture of gratitude',
        'placing hand on gate post while stepping through, transitional moment captured, one foot in college one foot in future, gown trailing',
        'turning to look back at campus from gate position, cap in hand at side, one last survey of the place that shaped them, wistful backward glance',
      ],
      retouching: [
        'preserve every authentic detail — tears, flushed emotion, wind in hair, golden light reflections on skin, this is a lifetime memory photo that must be real',
        'keep all skin texture including any ceremony-day tiredness, emotion-reddened eyes, sun warmth on cheeks, only remove temporary distracting blemishes',
        'ensure landmark is accurately colored and exposed, correct any flare from backlight but keep the warmth, preserve natural emotion on skin and in eyes',
      ],
      styling: {
        subtle: 'Cap and gown as worn through ceremony day, natural appearance with whatever the day has done to them, authentically lived-in graduation look',
        balanced: 'Cap and gown with honor regalia, meaningful personal jewelry visible, lasting ceremony makeup still looking fresh (touched-up base, waterproof eye makeup, natural lip), hair styled to endure the full day',
        intense: 'Complete pristine regalia for formal farewell portrait, statement jewelry with personal meaning, camera-ready lasting makeup (even-tone base, defined lasting eyes, classic lip), perfectly maintained styled hair, shoes and visible clothing impeccable',
      },
    },
    {
      name: 'The Classroom Echo',
      background: [
        'empty lecture hall with tiered seating and wooden desks, large chalkboard or projection screen at front, academic institutional interior',
        'university laboratory with clean workbenches, equipment and instruments on shelves, specialized academic environment reflecting field of study',
        'seminar room with round discussion table, bookshelves along walls, whiteboard with faded lecture notes, intimate academic space',
      ],
      lighting: [
        'fluorescent overhead corrected to 5000K with window light supplementing from camera-right, institutional but warm, the real light of academic life',
        'lab overhead at 5500K supplemented by window from camera-left, even functional illumination, authentic workspace lighting kept honest',
        'warm window light flooding seminar room at 5400K, bookshelf-bounce fill from camera-right, intimate academic atmosphere',
      ],
      shadows: [
        'overhead fluorescent creating gentle top-down shadow under brow and nose, window light from side adding directional modeling, fill at 65%, honest institutional lighting',
        'even lab lighting with minimal shadows, slight modeling from side window, no dramatic shadow play, functional and real',
        'soft window shadow camera-right, warm tone, bookshelf bounce filling to 70% detail, gentle intimate academic shadows',
      ],
      colors: [
        'warm wood desks and lectern, green chalkboard or white projection screen, institutional carpet, black gown formal against academic interior, genuine campus colors',
        'cool lab whites and silvers with warm wood accents, gown black against sterile backdrop, school-color stole providing warmth accent',
        'rich wood tones and leather-bound book spines providing warmth, gown absorbing light, warm skin tones against scholarly backdrop',
      ],
      bokeh: [
        'sharp environment at f/5.6, classroom details fully visible — desks, boards, and academic tools establishing the learning environment',
        'full depth at f/7.1, lab equipment and environment essential to showing field of study, every detail supports the academic narrative',
        'sharp at f/8, seminar room and bookshelves fully rendered, the intimate learning space is the story of the academic journey',
      ],
      expression: [
        'grateful nostalgia — soft Duchenne smile at 55%, eyes scanning the room with visible fondness, brow relaxed, the expression of remembering lectures and late nights',
        'accomplished satisfaction — confident closed-lip smile, eyes direct to camera with quiet pride, chin level, the face of someone who mastered this space',
        'wistful reflection — eyes soft-focused toward the front of room, gentle half-smile, slight head tilt, remembering the professor or the moment that changed everything',
      ],
      pose: [
        'seated at classroom desk in cap and gown, hands folded on desk surface, body facing front of room but head turned toward camera, student-turned-graduate duality',
        'standing at lectern or lab bench in full regalia, hands resting on surface, authoritative stance in the space where they were once learning',
        'leaning against doorframe of seminar room, cap in hand, gown draped, one foot still inside — the literal threshold between student and graduate',
      ],
      action: [
        'running hand along desk surface while walking through rows, tactile farewell to the physical space of learning, diploma under other arm',
        'writing something on the chalkboard in gown (initials, year, or inspirational word), leaving a mark, looking back at camera mid-write',
        'closing a heavy textbook on desk with both hands, symbolic completion gesture, cap and diploma arranged beside book, finality moment',
      ],
      retouching: [
        'preserve institutional lighting quality on skin — do not over-warm, the fluorescent or lab light IS authentic, keep all pores and natural texture',
        'maintain any under-eye fatigue that tells the story of late study nights, preserve genuine emotion, only remove temporary blemishes',
        'correct any green fluorescent cast enough to be flattering while keeping institutional atmosphere, preserve all skin character and expression lines',
      ],
      styling: {
        subtle: 'Cap and gown over whatever was worn to campus, natural academic appearance, books or study materials as props, authentic student-to-graduate look',
        balanced: 'Cap and gown with field-specific accessories (stethoscope, safety goggles, art supplies) if relevant, neat earrings, natural composed makeup (even tone, groomed brows), tidy professional hair',
        intense: 'Full regalia with field-specific honor items, meaningful academic jewelry (thesis advisor gift, department pin), polished scholarly makeup (refined base, intellectual defined brows, classic lip), expertly styled hair designed for institutional portrait quality',
      },
    },
  ],

  // =========================================================================
  // WELLNESS — Yoga, meditation, spa, serenity
  // =========================================================================
  WELLNESS: [
    {
      name: 'The Morning Flow',
      background: [
        'sunlit yoga studio with pale hardwood floor, floor-to-ceiling windows showing garden greenery, white sheer curtains gently swaying',
        'minimalist wellness space with light bamboo floor, single bonsai on low shelf, rice-paper screen diffusing morning sun',
        'bright home practice corner with rolled yoga mats against white wall, small altar with candle and crystal, natural fiber rug on wooden floor',
      ],
      lighting: [
        'large soft morning window light from camera-left at 5200K, diffused through sheer curtains, maximum wrap at 1.5:1 key-to-fill ratio, peaceful and airy',
        'dual windows creating wraparound soft illumination at 5400K, white ceiling and walls acting as massive fill, nearly shadowless serenity lighting',
        'gentle side window at 5000K with white reflector from camera-right, subtle backlight rim from window behind subject at 1 stop under key, ethereal halo',
      ],
      shadows: [
        'ultra-soft shadows, shadow side only 0.5 stops darker than lit side, warm undertone in shadows, under-chin shadow barely perceptible, peaceful flat-ish lighting',
        'near-flat illumination from wraparound sources, gentle gradient only, shadow at 80% of highlight brightness, serenity through minimal contrast',
        'soft directional shadow camera-right from side window, very gentle falloff, backlight rim lifting any shadow areas, ethereal quality overall',
      ],
      colors: [
        'clean whites, soft sage green, pale natural wood, sheer curtain cream, skin warmth preserved with subtle luminous quality, desaturated by 12%',
        'warm bamboo honey tone, rice-paper diffusion whites, muted green bonsai accent, analogous tranquil palette in green-blue range',
        'natural fiber tan, white wall, candle warm amber accent, crystal light-catch, minimal palette, raised shadow black point to 7% for airy feel',
      ],
      bokeh: [
        'sharp environment at f/5.6, yoga studio fully visible — floor texture, window garden view, and practice space establish the wellness setting',
        'full depth at f/7.1, minimalist wellness space rendered completely, the emptiness and order ARE the calm, every surface matters',
        'slight separation at f/4 for meditation close-up, background softened but studio shapes recognizable, expression is primary subject',
      ],
      expression: [
        'serene closed-eye meditation — orbicularis oculi gently closed without squeezing, lips softly together with barely perceptible upward curve, jaw completely relaxed, forehead smooth, embodied stillness',
        'mindful soft gaze — eyes focused on middle distance not camera, gentle half-smile, brow entirely relaxed, head neutral, pupils dilated from deep relaxation',
        'breath moment — nostrils slightly flared mid-deep-inhale, chest lifted, subtle closed-mouth smile, eyes gently closed, neck lengthened, chin neutral, peace embodied',
      ],
      pose: [
        'seated cross-legged in Sukhasana, hands on knees in chin mudra (thumb and index touching), spine elongated, shoulders deliberately dropped, crown of head reaching upward',
        'standing in Tree Pose (Vrksasana), one foot on inner thigh, arms overhead with palms together, body aligned and balanced, held with visible ease not strain',
        'gentle forward fold (Uttanasana) with soft knees, fingertips touching floor, head hanging relaxed, spine in smooth curve, surrendered and fluid',
      ],
      action: [
        'transitioning between poses in fluid vinyasa movement, captured mid-flow with body in dynamic balanced position, movement suggests effortlessness',
        'hands in prayer position (Anjali mudra) at heart center, thumbs touching sternum, fingers together pointing upward, eyes closed in devotion',
        'deep conscious breath — chest visibly expanding, shoulders dropping on exhale, spine lengthening, captured at peak inhale moment',
      ],
      retouching: [
        'subtle luminosity enhancement acceptable — a gentle inner-glow quality from lighting, but ALL pores and texture fully preserved, no frequency separation smoothing',
        'remove any exertion redness from yoga practice by 25% maximum, even out blotchiness slightly, but keep real skin with imperfections, glow from light not filter',
        'maintain natural healthy skin appearance, preserve fine lines and texture, slight dewy quality from practice sweat is authentic and kept, zero digital smoothing',
      ],
      styling: {
        subtle: 'Current activewear or practice clothes as-is, natural no-makeup appearance, bare feet, hair pulled back practically, authentic home practice moment',
        balanced: 'Quality neutral activewear (sage, cream, or dusty rose), minimal stud earrings, natural dewy makeup (even hydrated skin, groomed brows, lip balm), neat ponytail or bun with face-framing pieces',
        intense: 'Premium designer activewear in cohesive neutral palette (matching set in oat or sage), delicate gold chain or crystal pendant, luminous wellness makeup (glowing base, soft defined brows, natural lip tint), styled low bun or flowing waves suggesting post-practice effortlessness',
      },
    },
    {
      name: 'The Garden Sanctuary',
      background: [
        'private zen garden with raked gravel patterns, moss-covered stones, dwarf Japanese maple providing dappled shade, bamboo water feature',
        'lush meditation garden with stepping stone path, lavender bushes and ornamental grasses, wooden meditation platform under willow tree',
        'rooftop wellness garden with potted herbs and flowering plants, wooden deck, skyline soft in distance, urban oasis of calm',
      ],
      lighting: [
        'morning sunlight filtered through garden canopy at 5200K, dappled natural pattern creating organic light play, ambient sky fill, 2:1 key-to-fill',
        'soft overcast garden light at 6000K, even gentle illumination through cloud cover, no harsh shadows, peaceful diffused quality',
        'late morning sun at 5400K diffused through tree branches, creating soft alternating light-shade pattern, natural and serene',
      ],
      shadows: [
        'dappled garden shadows falling naturally on subject and ground, warm shadow tones, organic pattern from foliage, intentional shadow-as-composition element',
        'near-flat overcast shadows, ultra-soft gradient only, 0.5 stops maximum difference, shadow under jaw and nose barely visible, diffused peace',
        'alternating soft-edged tree shadows creating gentle rhythm on scene, warm undertone in all shadows, no harsh lines, natural garden light play',
      ],
      colors: [
        'zen palette — gravel gray, moss deep green, maple red accent, stone warm gray, skin warmth preserved, desaturated by 10% for tranquility',
        'lavender purple and silver-green grass tones, stepping stone warm gray, wood platform honey tone, analogous calming palette throughout',
        'rooftop herb greens, warm wood deck, soft terracotta pot accents, urban skyline muted blue-gray, grounded natural wellness palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, zen garden fully visible — raked gravel patterns, stones, and plants establishing the meditation space',
        'full garden depth at f/8, path and plants and architecture all visible, environment IS the tranquility, every element deliberate',
        'slight separation at f/4, garden background softened into impressionist wash of green and texture, subject and immediate platform sharp',
      ],
      expression: [
        'deep meditation peace — eyes closed, forehead completely smooth, lips neutral with micro-upturn at corners, every facial muscle at rest, total stillness',
        'garden-connected awareness — eyes open with soft downward gaze at nature element, gentle smile, brow relaxed, mindful attention to a flower or stone',
        'sun-warmed contentment — face tilted 10 degrees upward toward filtered light, eyes gently closed, slight smile of warmth on skin, breathing in garden air',
      ],
      pose: [
        'seated in full Lotus (Padmasana) on meditation platform, hands in Dhyana mudra (cupped in lap), spine tall and still, shoulders melted downward',
        'kneeling in Seiza position on grass or gravel, hands resting on thighs palms down, spine straight, elegant simplicity of form',
        'lying in Savasana on garden mat, arms at sides palms up, body completely surrendered to ground, total release visible in every limb',
      ],
      action: [
        'pouring water or tea in deliberate mindful ritual, both hands on vessel, watching stream with full attention, ceremony of present-moment awareness',
        'placing a stone in the garden with one hand, other hand open at side, deliberate meditative gesture, creating order with intention',
        'walking meditation on stepping stones, one foot mid-step, arms at sides, eyes softly focused forward, each step conscious and complete',
      ],
      retouching: [
        'keep sun-dappled light patterns on skin faithfully, preserve freckles enhanced by outdoor light, natural garden-day complexion, pores and texture fully intact',
        'maintain natural skin response to outdoor air — slight flush, genuine warmth, any moisture from humidity, zero frequency separation, real outdoor skin',
        'preserve stone and earth tones bouncing onto skin, do not neutralize the green-shifted garden light reflected on skin, it is the scene authenticity',
      ],
      styling: {
        subtle: 'Simple comfortable practice clothes, barefoot, natural appearance with no cosmetics, hair naturally arranged, authentic garden meditation moment',
        balanced: 'Elegant neutral wellness wear (loose linen pants, simple tank in cream or sage), mala bead bracelet, minimal stud earrings, natural glowing makeup (hydrated skin, soft brows, balm lip), loose natural hair or simple knot',
        intense: 'Premium organic-fabric wellness ensemble (Japanese-inspired wrap top, flowing wide-leg pant in natural dye), artisan mala beads, delicate meaningful jewelry, luminous garden makeup (dewy base, barely-there definition, natural lip), romantic loose waves or elegant low chignon',
      },
    },
    {
      name: 'The Spa Retreat',
      background: [
        'luxury day spa treatment room with warm stone walls, single orchid on shelf, folded white towels, flickering candle in the corner, serenity by design',
        'thermal bath edge with natural stone surrounds, steam rising from water, eucalyptus branches hanging nearby, warm dim wellness atmosphere',
        'modern wellness lounge with curved white furniture, salt lamp glowing amber, essential oil diffuser misting, soft textiles and neutral tones',
      ],
      lighting: [
        'warm diffused lighting at 4800K from concealed sources simulating candlelight warmth, large soft reflected light from white surfaces, 1.5:1 key-to-fill, intimate spa glow',
        'steam-diffused warm light at 4500K creating soft haze and halo effects, very low contrast, ethereal thermal bath atmosphere',
        'soft salt-lamp amber accent at 3500K mixed with cool diffused overhead at 5000K, warm-cool interplay creating spa-luxe atmosphere, gentle and enveloping',
      ],
      shadows: [
        'extremely soft shadows from diffused bounce lighting, warm undertone throughout, shadow side barely 0.3 stops darker, candle warmth in deepest shadows',
        'steam-diffused near-flat shadows, atmospheric haze reducing contrast naturally, gentle gradient only, thermal bath softness',
        'warm-cool shadow interplay from mixed sources, very low contrast overall, salt-lamp warmth in shadows, overhead cool in highlights, spa ambiance',
      ],
      colors: [
        'warm stone gray, orchid white accent, towel clean white, candle amber, natural skin warmth enhanced by warm bounce, muted luxury spa palette',
        'stone and water natural palette, eucalyptus muted green, steam white, skin with luminous warmth from thermal water glow, mineral-rich tones',
        'cream and white modern surfaces, salt-lamp amber glow, diffuser mist softening all edges, neutral spa-luxe palette, skin glowing from treatment warmth',
      ],
      bokeh: [
        'slight separation at f/4, spa treatment room softened to create intimate focus on subject, candle and orchid identifiable in soft background',
        'environment naturally softened by steam at f/5.6, thermal bath atmosphere provides organic bokeh effect, no artificial blur needed',
        'sharp at f/5.6, wellness lounge details visible — salt lamp, diffuser, textiles all contribute to the spa narrative and luxury atmosphere',
      ],
      expression: [
        'deep relaxation — eyes closed, every facial muscle released, lips slightly parted from complete jaw release, brow smooth as still water, post-treatment bliss',
        'pampered contentment — eyes half-open with unfocused soft gaze, slight drowsy smile, head tilted against surface, complete muscular surrender',
        'mindful self-care — eyes gently closed, hands touching face or neck with deliberate gentle pressure, slight smile of self-nurturing, present in sensation',
      ],
      pose: [
        'wrapped in spa robe or towel, seated with legs tucked, one hand holding tea cup at chest, other arm resting in lap, cocooned comfort posture',
        'reclining at thermal bath edge with head tilted back, neck exposed and long, shoulders in water, arms resting on stone edge, total aquatic surrender',
        'lying on treatment table with hands resting on abdomen, body perfectly aligned, white sheet draped, only face and shoulders visible, savasana-like stillness',
      ],
      action: [
        'applying face mask or cream with one hand, fingertips gentle on cheekbone, eyes closed, other hand holding product jar, self-care ritual captured',
        'dipping hand into thermal water, fingertips creating ripples, watching the water movement with soft downward gaze, sensory mindfulness moment',
        'inhaling deeply from essential oil bottle or fresh herb sprig held near nose, eyes closed, other hand at heart, aromatherapy breath captured',
      ],
      retouching: [
        'subtle luminous quality acceptable from spa lighting, but ALL pores and skin texture fully preserved, natural post-treatment dewiness kept, zero frequency separation',
        'thermal water flush on cheeks kept authentic, gentle moisture on skin from steam preserved as genuine spa atmosphere, pores fully visible',
        'even out blotchiness from heat by 20% maximum, keep natural warmth and moisture, no smoothing whatsoever, skin must look healthy and real not porcelain',
      ],
      styling: {
        subtle: 'Spa robe or towel wrap as-is, clean face with no cosmetics, hair wrapped or pulled back, completely natural spa-state appearance',
        balanced: 'Quality spa robe or elegant towel wrap, small stud earrings (waterproof), natural post-treatment glow (hydrated dewy skin, groomed brows, tinted lip balm), neat post-treatment hair (wrapped or clipped up elegantly)',
        intense: 'Premium spa robe in quality fabric, delicate waterproof jewelry (thin chain, small hoops), enhanced post-treatment luminosity (hydrated dewy-finish base, soft defined brows, healthy natural lip), salon-quality post-spa hair arrangement (soft waves or elegant updo suggesting pampered luxury)',
      },
    },
    {
      name: 'The Breathwork Session',
      background: [
        'dedicated breathwork studio with pale oak floor, circular cushion arrangement, Himalayan salt wall panel glowing warm amber',
        'open-air meditation pavilion with sheer white drapes billowing in gentle breeze, garden visible through fabric, natural ventilation',
        'clean white wellness room with single large crystal bowl on floor, minimal decor, empty space as intentional design, acoustic ceiling panels',
      ],
      lighting: [
        'salt wall panel casting warm amber glow at 3800K from camera-right, supplemented by overhead daylight panel at 5200K from above, warm-cool healing atmosphere',
        'outdoor filtered light through sheer drapes at 5400K, gentle and diffused, breeze creating moving light patterns, natural and alive',
        'clean overhead panel at 5200K, crystal bowl catching and scattering light in subtle prismatic patterns, white walls providing even bounce fill',
      ],
      shadows: [
        'salt-wall warm shadows camera-left, very soft from large amber source, overhead light filling from above, dual warm-cool shadow with minimal contrast',
        'drape-filtered near-flat shadows, moving slightly with breeze-shifted fabric, organic alive quality, barely perceptible shadow direction',
        'minimal overhead shadow from clean panel light, white wall bounce eliminating most contrast, gentle under-nose and under-chin shadow only',
      ],
      colors: [
        'amber salt-wall glow, pale oak warmth, cushion earth tones, warm healing palette with skin tones enhanced by amber reflection, grounding colors',
        'sheer white drapes with garden green filtering through, outdoor air colors, natural earth and sky tones, fresh and alive palette',
        'clean whites with prismatic light catches from crystal, minimal color, skin warmth as the primary color in the scene, pure and uncluttered',
      ],
      bokeh: [
        'sharp at f/5.6, breathwork studio fully visible — salt wall, cushions, and practice space establish the healing environment',
        'full depth at f/7.1, pavilion drapes and garden visible through them, the architectural space and nature connection essential to narrative',
        'slight separation at f/4, clean white room naturally low-detail, crystal bowl sharp in foreground, subject expression emphasized',
      ],
      expression: [
        'conscious breath at peak inhale — nostrils flared, chest lifted and expanded, eyes closed with lids smooth, brow at complete rest, embodiment of breath-as-practice',
        'exhale release — lips slightly parted for breath exit, shoulders visibly dropping, face softening, micro-smile emerging as tension leaves, eyes closed in surrender',
        'pranayama focus — one nostril gently closed with finger (Nadi Shodhana), other hand in mudra on knee, concentrated peaceful expression, intentional breath control',
      ],
      pose: [
        'seated cross-legged on cushion, spine erect, hands on knees in Gyan mudra, chest open and lifted for full breath capacity, seated meditation alignment',
        'kneeling in Hero Pose (Virasana) with hands on lower ribs feeling breath movement, spine tall, shoulders back, active breath awareness posture',
        'lying supine in Savasana with one hand on belly and one on chest, feeling breath rise and fall, completely grounded and surrendered to floor',
      ],
      action: [
        'raising arms slowly overhead on inhale, fingertips reaching upward, body elongating with breath, slow-motion expansion captured mid-rise',
        'performing alternate nostril breathing — right hand at face, ring finger on left nostril, peaceful concentrated practice, left hand in lap mudra',
        'placing singing bowl mallet on crystal bowl rim, about to initiate sound healing, poised and intentional, other hand resting on knee',
      ],
      retouching: [
        'preserve chest expansion and rib visibility during deep breath, keep natural skin flush from breathwork practice, all texture and pores visible, authentic healing session skin',
        'maintain natural warmth from salt-wall amber reflection on skin, do not neutralize the warm cast, it is the healing environment authenticity, zero smoothing',
        'keep any moisture on skin from intense breathwork, preserve all expression lines relaxed in real-time, subtle redness around nose from deep breathing kept as authentic',
      ],
      styling: {
        subtle: 'Simple comfortable breathwork clothing, barefoot, completely natural face, hair tied back for practice, authentic session-in-progress appearance',
        balanced: 'Quality breathwork-appropriate wear (soft cotton or bamboo fabric in cream or sage), simple mala bracelet, natural luminous makeup (dewy moisturized skin, soft brows, clear lip), practice-ready hair (neat bun or braid)',
        intense: 'Premium organic breathwork ensemble (fine-knit crop and wide-leg pant in natural dye, tonal matching), artisan crystal or mala jewelry, glowing wellness makeup (even-tone base, barely-there soft definition, balm lip), elegantly arranged practice hair (low chignon with intentional loose tendrils)',
      },
    },
    {
      name: 'The Forest Bath',
      background: [
        'dense temperate forest with tall conifers, fern-covered floor, filtered green light through canopy, Shinrin-yoku (forest bathing) environment',
        'serene woodland clearing with silver birch trees, soft grass underfoot, wildflowers at edges, natural sunlight beam breaking through canopy',
        'bamboo grove with tall straight stalks creating vertical rhythm, diffused green-filtered light, soft earth path, Asian-inspired forest wellness',
      ],
      lighting: [
        'canopy-filtered green-tinted light at 5800K with green shift from foliage, dappled sun spots on ground, natural forest illumination, sky bounce fill from above',
        'single sunbeam through clearing at 5000K creating warm spotlight effect, surrounding diffused forest light as fill, dramatic natural contrast',
        'bamboo-filtered soft light at 5400K with strong green color influence, even gentle illumination, vertical shadow rhythm from bamboo stalks',
      ],
      shadows: [
        'complex organic shadow pattern from canopy on ground and subject, deep forest shadow tones with green undertone, natural and accepted as environment',
        'clearing light creating defined subject illumination against darker forest surround, natural spotlight effect, shadow at 2 stops in surrounding trees',
        'bamboo vertical shadow striping creating rhythmic pattern, gentle parallel shadow lines, even and meditative, green-tinted shadow tones',
      ],
      colors: [
        'deep conifer green, fern emerald, bark brown, filtered-light gold spots, forest-floor earth tones, skin warming naturally against cool green surround',
        'birch white bark, grass green, wildflower color accents, warm sunbeam gold, cool shadow blue-green, natural woodland full palette',
        'bamboo sage green, earth path warm brown, filtered light with green cast, vertical green tones dominating, skin warmth providing complementary contrast',
      ],
      bokeh: [
        'sharp environment at f/5.6, forest detail fully visible — tree trunks, ferns, canopy layering, the immersive nature setting is essential to forest bathing concept',
        'full depth at f/8, birch trees and clearing and wildflowers all visible, person WITHIN nature not separate from it, environment is co-subject',
        'slight separation at f/4, bamboo background softened into vertical rhythm, subject sharp on forest path, environmental suggestion maintained',
      ],
      expression: [
        'forest-connected presence — eyes softly focused on middle distance among trees, mouth relaxed and neutral, brow smooth, breathing visible in chest position, part of the forest not visiting it',
        'quiet wonder — eyes slightly wide taking in canopy above, lips gently parted, face tilted upward 15 degrees, experiencing forest scale and beauty',
        'grounded stillness — eyes closed, face neutral with absolute peace, standing among trees with same stillness as the trunks, becoming forest',
      ],
      pose: [
        'standing barefoot on forest floor, arms slightly away from body with palms open toward trees, chest lifted, spine straight, receiving forest energy posture',
        'seated on fallen log or mossy rock, legs extended, hands resting on surface beside hips, body relaxed into forest setting, three-quarter profile',
        'walking slowly on forest path, mid-step with bare foot about to touch earth, arms relaxed at sides, mindful walking pace, full-body in frame',
      ],
      action: [
        'touching tree bark with one open palm, eyes closed, other hand at heart, feeling the tree texture and energy, forest-connection ritual moment',
        'kneeling to examine a fern or mushroom at ground level, one hand gently touching frond, close attention to small nature detail, macro-mindfulness',
        'standing still with arms extended and palms up, head tilted back, eyes closed, feeling dappled sun on face and hands, receiving forest light',
      ],
      retouching: [
        'preserve forest light on skin faithfully including green-tinted shadows from canopy, do not correct the natural color cast, it IS forest bathing authenticity, all skin texture kept',
        'keep bare feet with real earth contact (grass stains, soil), preserve wind-moved hair, all natural exposure effects on skin (flushing, goosebumps), zero smoothing',
        'maintain the rawness of outdoor skin — this is the most natural derivative, closest to straight-from-camera, correct nothing about the light quality, preserve every pore and freckle',
      ],
      styling: {
        subtle: 'Simple earthy outdoor clothing, barefoot, no cosmetics at all, hair naturally flowing or simply tied, pure nature-immersion appearance',
        balanced: 'Quality nature-appropriate wellness wear (linen or organic cotton in earth tones — olive, tan, cream), simple wooden bead bracelet, barely-there natural makeup (moisturized skin only, groomed brows), natural flowing hair suited to forest environment',
        intense: 'Premium organic outdoor wellness ensemble (Japanese-influenced natural-dye layers, quality earth-toned fabrics), artisan wood or stone jewelry, forest-goddess makeup (luminous dewy skin, soft earth-toned definition, natural lip), romantically flowing hair with natural movement suggesting wind and freedom',
      },
    },
    {
      name: 'The Sound Healing',
      background: [
        'dedicated sound healing room with singing bowls arranged on floor, soft woven rugs, wall tapestry, warm low lighting from floor-level sources',
        'yoga studio corner set for Gong Bath with large gong on stand, bolsters and blankets arranged, dimmed ambient lighting, ceremonial atmosphere',
        'wellness loft with tuning forks on wooden shelf, crystal bowls of various sizes, floor cushions in earth tones, exposed-beam ceiling',
      ],
      lighting: [
        'warm low lighting from floor-level sources at 3800K, creating upward illumination casting gentle inverted shadows, intimate ceremonial atmosphere',
        'dimmed studio lights at 4200K with single warm spotlight on gong creating focal backlight, ambient low fill, moody healing session',
        'warm overhead pendant at 4500K supplemented by candle-array ambient, crystal bowls catching and fragmenting light, low-contrast healing warmth',
      ],
      shadows: [
        'unusual upward-cast shadows from floor-level warm sources, gentle and soft, creating ethereal inverted lighting quality, faces lit from below gently',
        'deep ambient shadows with single warm spotlight creating rim on instruments, face in soft warm ambient, low-key healing session mood',
        'candlelight and pendant creating warm overlapping shadows, very low contrast, deep warmth in shadow tones, intimate ceremonial atmosphere',
      ],
      colors: [
        'singing bowl bronze and gold, woven rug earth tones, tapestry muted jewel tones, warm amber-dominant palette, skin in golden warmth from below',
        'gong bronze and brass, blanket and bolster earth tones, deep blue-gray studio walls, warm spotlight amber, moody healing palette',
        'crystal bowl prismatic catches, wood shelf warm tones, cushion earthy neutrals, overall warm low-saturation palette, amber-tinted atmosphere',
      ],
      bokeh: [
        'sharp at f/5.6, singing bowls and healing instruments fully visible on floor, the ceremonial arrangement IS the scene, tools of practice matter',
        'full depth at f/7.1, gong and entire session setup visible, the healing environment must be understood by viewer, instruments identifiable',
        'slight separation at f/4, crystal bowls sharp in near field, background warmly softened, intimate focus on subject and nearest instruments',
      ],
      expression: [
        'sound-receptive stillness — eyes closed, head tilted very slightly as if listening deeply, brow smooth, lips neutral, entire face resonating with sound vibrations',
        'vibrational peace — eyes closed, slight upward-corner mouth movement suggesting internal pleasure, jaw completely loose, experiencing sound through the body',
        'focused healing practice — eyes open with soft downward gaze at instrument, concentration without tension, gentle purposeful expression of practitioner at work',
      ],
      pose: [
        'seated cross-legged with singing bowl in lap, one hand holding bowl, other hand holding mallet ready to strike, spine straight, ceremonial posture',
        'lying among arranged bowls in Savasana position, bowls placed at chakra points around body, arms at sides palms up, sound bath receiving posture',
        'kneeling before large crystal bowl, mallet in hand resting on bowl rim, body leaned forward slightly, ready to initiate resonance, practitioner pose',
      ],
      action: [
        'striking singing bowl with felt mallet, captured at moment of contact, other hand cradling bowl, sound wave implied in the stillness around impact',
        'running mallet around crystal bowl rim in slow circle, both hands engaged, head tilted listening to the rising tone, continuous resonance moment',
        'placing a tuning fork on palm or collarbone after striking it, eyes closed, feeling vibration transfer into body, healing application gesture',
      ],
      retouching: [
        'preserve warm amber lighting on skin without neutralizing — the golden healing light IS the atmosphere, all pores and texture maintained, ceremonial authenticity',
        'keep natural skin appearance in low light conditions, preserve shadows and warm tones, no brightening that destroys the intimate mood, zero smoothing',
        'maintain the genuine low-light quality — slight grain from dimness is authentic, skin warm and real, candlelight reflections on skin preserved naturally',
      ],
      styling: {
        subtle: 'Comfortable practice clothing, barefoot or in socks, no cosmetics, hair naturally arranged for floor practice, authentic session appearance',
        balanced: 'Quality wellness wear in warm earth tones (loose cotton or hemp fabric), meaningful mala or crystal bracelet, minimal natural makeup (warm-toned even skin, soft brows), relaxed braid or low bun suited to lying down',
        intense: 'Ceremonial wellness attire (flowing wrap or kimono-style top in rich earth or jewel tone), layered artisan mala beads and meaningful crystal jewelry, warm-toned luminous makeup (amber-glowing base, soft warm definition, natural lip), elaborate low braided style or flowing waves arranged for both seated and reclined positions',
      },
    },
  ],

  // =========================================================================
  // COSPLAY — Character transformation, costume detail, fantasy
  // =========================================================================
  COSPLAY: [
    {
      name: 'The Armor Showcase',
      background: [
        'dark castle corridor with rough stone walls, flickering torch-shaped LED light, iron chandelier chains visible above, medieval fantasy environment',
        'forest clearing with ancient stone ruins, moss-covered archway, dappled light through canopy, high-fantasy adventure setting',
        'industrial dystopian hallway with exposed pipes, steam venting from grates, red emergency lighting reflected on wet floor, sci-fi armored warrior setting',
      ],
      lighting: [
        'single hard key from 60-degree camera-left simulating torchlight at 3800K, warm dramatic modeling on armor surfaces, no fill — deep shadows for drama, key:fill 8:1',
        'dappled natural light through forest canopy at 5200K as key, warm tone, fill from sky at 1.5 stops under, fantasy adventure lighting with natural drama',
        'red-gelled side light from camera-right simulating emergency lighting at mixed temperature, cool overhead at 6500K, dystopian dual-tone sci-fi lighting',
      ],
      shadows: [
        'hard shadow from single torchlight source, defined edges on armor plates, half-face in shadow (split lighting approaching), deep black shadows conveying dungeon darkness',
        'dappled forest shadows creating organic pattern on armor surface, character shadow on moss-covered ruins, natural dramatic shadow play',
        'dual colored shadows — red from emergency light, cool blue from overhead — overlapping on wet floor and walls, hard-edged sci-fi shadow design',
      ],
      colors: [
        'warm torch amber on metallic armor surfaces, cold stone gray, deep shadow black, gold and bronze accent catches, medieval rich-but-dark palette',
        'forest green and brown with armor metallic glints, warm sunspot gold, cool shadow blue-green, moss emerald, adventure fantasy full palette',
        'industrial red emergency and cool blue overhead creating purple in overlap zones, metallic armor reflections catching both, wet-floor mirror colors, dystopian neon palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, castle corridor detail fully visible — stone texture, torch brackets, chains, the setting is character-appropriate world-building',
        'full depth at f/8, forest ruins and canopy fully rendered, costume craftsmanship AND environment both on display, armor stitching visible',
        'sharp at f/7.1, industrial pipe detail and wet-floor reflections essential to sci-fi atmosphere, every environmental element supports character',
      ],
      expression: [
        'warrior intensity — corrugator supercilii lowered at 40%, eyes locked on camera with strong squinch, jaw set with masseter visibly engaged, breaking fourth wall with power',
        'heroic determination — brow slightly furrowed, eyes focused and bright, mouth set in firm line, chin lifted 5 degrees, ready for the quest ahead',
        'battle-weary resolve — tired eyes with slight lower-lid tension, asymmetric half-smile suggesting dark humor, faint frown lines, the experienced fighter look',
      ],
      pose: [
        'power stance with feet wide, one hand on sword hilt at hip, other arm holding shield angled toward camera, full armor visible head to toe, low camera angle 15 degrees below',
        'heroic landing pose — one knee down, one hand on ground, other holding weapon up, cape settling from recent motion, dynamic diagonal composition',
        'standing in profile showing armor silhouette, head turned toward camera over pauldron, weapon across back, full costume craftsmanship visible in side view',
      ],
      action: [
        'drawing sword from scabbard with right hand, left hand pushing scabbard back, mid-draw motion captured, blade half-revealed, dramatic weapon unveil',
        'raising shield in defensive stance, body braced behind it, eyes visible over shield edge, preparing for impact, dynamic combat-ready pose',
        'cape or fabric flowing mid-motion from fan wind, one arm extended holding weapon, body in dynamic twist, captured peak-action energy',
      ],
      retouching: [
        'do NOT smooth makeup or prosthetic texture — the craft is the art, enhance metallic armor reflections and specular highlights, preserve every visible seam and detail',
        'keep real skin texture where visible between armor pieces, blend prosthetic-to-skin edges ONLY if unintentionally visible, preserve intentional weathering and battle damage on costume',
        'clean up visible unintentional costume flaws (glue strings, loose threads) but keep intentional weathering and wear, enhance weapon and armor catchlights',
      ],
      styling: {
        subtle: 'Existing costume as-worn, natural visible skin areas unchanged, props and accessories as brought, authentic convention-to-camera transfer',
        balanced: 'Costume adjusted for camera (seams hidden, plates aligned), character-accurate makeup enhanced (sharper contouring for camera read), wig styled to character reference, prop weapons positioned dramatically',
        intense: 'Full professional-grade costume with every plate and piece perfect, cinema-quality character makeup (prosthetics blended seamlessly, contouring for dimension, character-accurate coloring), professionally styled wig or hair, hero-quality prop weapons, complete head-to-toe transformation',
      },
    },
    {
      name: 'The Magic Wielder',
      background: [
        'enchanted library with floating books and glowing runes on shelves, warm amber candle arrays, rich dark wood, arcane knowledge environment',
        'crystal cave with bioluminescent formations, purple and blue natural light from crystals, underground magical sanctum atmosphere',
        'moonlit tower observatory with star charts on walls, telescope, open window showing night sky, mystical scholar chamber',
      ],
      lighting: [
        'warm practical light from candle arrays at 3500K creating multiple catchlights, supplemented by colored LED glow simulating magical rune light at 4500K blue-shifted, fantasy warm-cool contrast',
        'bioluminescent cool light from crystal formations at 7000K with purple tint, providing eerie otherworldly key light, no warm fill, alien magical atmosphere',
        'moonlight through tower window at 6500K cool and silver, warm candle desk lamp at 3200K, dramatic warm-cool split lighting, mystical scholar mood',
      ],
      shadows: [
        'multiple candle shadows creating soft overlapping warm patterns, rune-glow adding cool secondary shadows, complex magical lighting with medium contrast',
        'crystal-lit hard shadows with purple-blue tint, deep darkness in non-luminescent areas, high contrast underground magical atmosphere',
        'moonlight creating cool sharp shadow from window frame on wall, warm candle glow opposing from below, dramatic split shadow in tower room',
      ],
      colors: [
        'amber candle warmth, glowing blue-green rune accents, dark wood rich brown, parchment cream, magical warm palette with arcane cool accents',
        'crystal purple and blue dominance, bioluminescent green accents, dark cave black, skin taking on cool otherworldly tint, alien magical palette',
        'silver moonlight and warm gold candlelight, dark navy night sky, star chart parchment, telescope brass, scholarly mystical warm-cool palette',
      ],
      bokeh: [
        'sharp at f/5.6, enchanted library detail visible — books, runes, candles all rendered, the magical environment IS the worldbuilding, craftsmanship matters',
        'slight separation at f/4, crystal formations softened into glowing color wash, subject and nearest crystals sharp, magical environment suggested',
        'full depth at f/7.1, tower observatory fully rendered — star charts, telescope, window all visible, the scholar\'s sanctum detail is narrative-essential',
      ],
      expression: [
        'arcane concentration — eyes intensely focused with heavy squinch, brow slightly lowered, lips pressed together, channeling power expression, corrugator supercilii at 35%',
        'mystical wonder — eyes wide open (levator palpebrae superioris fully engaged), brow raised, lips parted in awe, discovering something magical, childlike amazement despite power',
        'dark confidence — asymmetric smirk with one corner raised, eyes narrowed knowingly, brow slightly arched, the expression of someone who knows secrets others do not',
      ],
      pose: [
        'hands extended forward with fingers spread in casting gesture, arms slightly bent, body leaned forward into the spell, dynamic magical action pose',
        'standing with one hand raised holding glowing prop (staff, orb, wand), other hand in counterbalance, body in dramatic diagonal, power-channeling stance',
        'seated at enchanted desk with tome open, one hand on page, other hand raised with magical gesture, scholar-mage studying pose, three-quarter angle',
      ],
      action: [
        'casting spell with both hands — fingers spread, arms extended, energy implied between palms, facial concentration intense, full body engaged in magical effort',
        'raising glowing staff overhead with both hands, cape billowing from conjured wind, eyes locked upward at staff tip, summoning power moment',
        'turning pages of ancient tome rapidly with one hand while other hand traces rune in air, caught between study and practice, arcane multitasking',
      ],
      retouching: [
        'preserve prosthetic and makeup craft fully — elf ears, face paint, magical markings are THE art, enhance glowing effects on props and runes in post',
        'keep all natural skin texture visible between character makeup, blend prosthetic edges where they unintentionally show, add subtle glow effects to magical props',
        'character-accurate skin may require color grading for non-human characters (blue, purple, green tint) — grade skin tone to character specification while keeping real texture beneath',
      ],
      styling: {
        subtle: 'Existing costume and character makeup as-is, props held naturally, authentic cosplayer presentation',
        balanced: 'Costume details refined for camera (robes arranged, accessories visible), character makeup enhanced (blended edges, intensified colors for camera read), wig or hair styled to reference, magical props positioned for maximum visual impact',
        intense: 'Complete professional character transformation — premium fabric robes with visible embroidery, cinema-grade character makeup (prosthetics seamless, fantasy skin coloring, luminous magical accents), custom-styled wig or elaborate hair, hero-grade props with built-in lighting effects, every detail production-quality',
      },
    },
    {
      name: 'The Anime Hero',
      background: [
        'Japanese city rooftop at sunset with urban skyline, antenna arrays, dramatic sky with pink and orange clouds, shonen action backdrop',
        'cherry blossom garden with petals falling, traditional Japanese bridge over koi pond, warm spring light, shoujo romantic scene',
        'neon-lit Tokyo alley with vending machines, kanji signage, wet pavement reflecting colored lights, modern anime urban environment',
      ],
      lighting: [
        'dramatic sunset backlight at 4200K with warm glow, strong rim light on hair and costume edges, fill flash from camera-left to light face, anime golden hour drama',
        'soft filtered light through cherry blossoms at 5200K, pink-tinted from petal reflection, gentle and romantic, even soft illumination, shoujo dream lighting',
        'mixed neon color sources — pink from signage camera-left, blue from vending machine camera-right, overhead sodium at 3500K, anime urban nightscape multi-source',
      ],
      shadows: [
        'strong backlit shadow with face lit by fill, dramatic rim separation creating anime-style edge glow on hair and costume, urban sunset drama',
        'soft pink-tinted near-flat shadows from petal-filtered light, minimal contrast, dreamy and gentle, romantic anime atmosphere',
        'multiple neon-colored shadows overlapping — pink, blue, warm sodium — creating anime-signature colorful shadow play on wet pavement and walls',
      ],
      colors: [
        'sunset orange and pink sky, urban gray rooftop, costume colors saturated and vivid against warm dramatic backdrop, high saturation anime palette',
        'cherry blossom pink, spring green foliage, traditional red bridge, koi orange, warm and highly saturated clean primaries, anime-romantic palette',
        'neon pink, electric blue, warm sodium orange, wet-reflection doubling all colors, kanji red accents, hyperchromatic anime nightscape palette',
      ],
      bokeh: [
        'sharp at f/5.6, city rooftop detail visible — antennas, skyline, dramatic sky all rendered for environmental storytelling and anime scene-setting',
        'slight separation at f/4, falling cherry blossom petals rendered as soft pink shapes in foreground, garden background slightly dreamy',
        'sharp at f/5.6, neon alley detail fully visible — signage, vending machines, wet reflections all essential to modern anime atmosphere',
      ],
      expression: [
        'determined hero gaze — eyes intense with strong squinch, brow lowered via corrugator supercilii at 40%, jaw forward, shonen protagonist intensity, breaking fourth wall',
        'gentle kind smile — Duchenne at 70% with soft eyes, orbicularis oculi creating warm crinkle, head tilted 5 degrees, the beloved protagonist warmth',
        'playful energy — wide bright eyes (levator palpebrae fully open), big grin with teeth visible, head tilted, wink or peace sign energy, genki anime character',
      ],
      pose: [
        'dynamic action stance — feet wide in fighting position, one hand extended forward, other drawn back, body low, manga-panel energy, low angle 20 degrees below',
        'standing on bridge with wind in hair, body in elegant three-quarter turn, hands clasped at chest, romantic protagonist pose, soft and approachable',
        'casual cool lean against neon-lit wall, one foot up on wall behind, arms crossed, head tilted with confident smirk, urban anime antihero pose',
      ],
      action: [
        'executing character-signature attack move — arm extended, energy implied, leg in dynamic position, costume in motion, peak-action frame from battle',
        'catching falling cherry blossom petals in open palm, reaching upward with gentle expression, wind lifting hair and fabric, frozen poetic moment',
        'walking through neon alley with coat or cape billowing behind, one hand in pocket, other at side, cool confident stride, anime protagonist entrance',
      ],
      retouching: [
        'enhance costume saturation and vibrancy to match anime source material color intensity, keep real skin texture beneath any character makeup, no skin smoothing',
        'preserve character-accurate makeup and wig details, enhance costume color accuracy to match reference, keep genuine facial expression lines and skin texture',
        'neon light reflections on skin and costume kept vivid, wet-surface reflections enhanced if present, character makeup preserved as-is, real skin texture under all enhancements',
      ],
      styling: {
        subtle: 'Existing cosplay as-worn, natural visible skin, wig or styled hair as prepared, props in hand, authentic anime convention presentation',
        balanced: 'Costume details refined (seams hidden, colors camera-adjusted), character wig professionally styled to reference, anime-accurate makeup enhanced (sharp eyeliner, color contacts if applicable), prop weapons clean and camera-ready',
        intense: 'Premium anime-accurate costume with screen-quality fabric and construction, professional wig styling with anime volume and shape, cinema-grade anime makeup (precise liner, contour for animated-character dimension, colored contacts, lip matching reference), hero-grade props, complete animated-to-real transformation',
      },
    },
    {
      name: 'The Villain Portrait',
      background: [
        'dark throne room with high gothic arches, single shaft of light from stained-glass window casting colored patterns, oppressive grandeur',
        'abandoned laboratory with shattered glass, sparking exposed wires, green chemical glow from vials, mad-scientist villain lair',
        'storm-lit clifftop with crashing waves below, lightning-illuminated sky, dark castle silhouette behind, dramatic villain reveal environment',
      ],
      lighting: [
        'single hard key from below (under-lighting) at 4000K creating menacing upward shadows, no fill, horror-villain lighting at 10:1 key-to-fill implied ratio',
        'green-gelled practical light from chemical vials at mixed temperature, overhead fluorescent at 4800K casting flat sickly fill, mad-scientist atmosphere',
        'lightning flash simulation — single hard strobe from behind-right at 6500K creating stark rim light, momentary darkness otherwise, dramatic reveal lighting',
      ],
      shadows: [
        'upward-cast shadows from under-lighting — shadow from brow ridge across forehead, shadow from nose stretching upward, eye sockets darkened, classic villain horror lighting',
        'green-tinted shadows from chemical glow, overhead flat light reducing shadow drama, sickly even illumination with colored contamination',
        'lightning-flash hard shadow on one side, opposite side in near-darkness, momentary split-light dramatic reveal, high-contrast villain entrance',
      ],
      colors: [
        'stained-glass jewel tones (ruby, sapphire, emerald) cutting through darkness, stone cold gray, throne dark wood, villain rich-but-dark palette with color accents',
        'chemical green glow, laboratory steel, shattered glass catching scattered light, clinical white with toxic green contamination, disturbing palette',
        'storm blue-gray, lightning white flash, black cliff rock, castle dark silhouette, villain palette of darkness punctuated by violent white light',
      ],
      bokeh: [
        'sharp at f/5.6, throne room architecture fully rendered — gothic arches, stained glass pattern on floor, chains or tapestries all visible for worldbuilding',
        'full depth at f/7.1, laboratory equipment and destruction visible, the villain lair environment tells the character backstory, every detail matters',
        'sharp at f/8, clifftop and storm sky fully rendered, castle silhouette identifiable, the dramatic environment IS the villain introduction',
      ],
      expression: [
        'menacing intelligence — eyes narrowed with heavy squinch, one eyebrow slightly raised (asymmetric frontalis), slight cold smirk, jaw forward, calculating predator expression',
        'unhinged delight — wide eyes with full levator palpebrae engagement, teeth-baring grin but with threat not warmth, brow raised high, mad-scientist ecstasy',
        'cold fury — eyes locked on camera with zero warmth, brow deeply furrowed via corrugator supercilii at 50%, lips pressed in thin line, jaw clenched with masseter visible, restrained rage',
      ],
      pose: [
        'seated on throne with one leg crossed over the other, chin resting on fist, body relaxed yet commanding, looking down at camera from elevated position',
        'standing at laboratory bench leaning forward on both hands, body hunched over creation, head turned toward camera with wild expression, mad-genius pose',
        'standing at cliff edge with cape streaming in wind, arms at sides, body silhouetted against lightning sky, head turned to show profile, dramatic villain reveal',
      ],
      action: [
        'raising one hand with fingers curled in power-grip gesture, other hand behind back, commanding pose, as if controlling unseen forces',
        'lifting glowing vial to eye level and examining it with intense fascination, green light illuminating face from below, scientific obsession captured',
        'turning to face camera from profile position, cape swirling with the motion, mid-reveal dramatic turn, caught between darkness and lightning flash',
      ],
      retouching: [
        'preserve villain makeup craft entirely — scars, dark circles, pallid skin coloring, prosthetics all kept as artistic intent, enhance threatening shadow play',
        'keep mad-scientist character makeup intact, enhance green chemical glow on skin for dramatic effect, preserve real skin texture under character application',
        'lightning-flash skin rendering kept stark and high-contrast, no softening of dramatic lighting effect, preserve prosthetics and character makeup as sacred craft',
      ],
      styling: {
        subtle: 'Existing villain costume as-worn, character makeup as-applied, props in natural position, authentic cosplayer villain presentation',
        balanced: 'Costume refined for camera (cape draped dramatically, collar adjusted), villain makeup enhanced (sharper cheekbone contour, darker undereye for menace, lip color to character), wig or hair styled for maximum villain impact, prop lighting integrated',
        intense: 'Professional-grade villain costume with premium materials (cape with weight and flow, armor with real texture), cinema-quality villain makeup (prosthetic scars seamless, pallid foundation perfectly blended, contouring for maximum menace), screen-accurate wig or hair styling, hero-grade villain props with practical lighting effects, complete transformation into cinematic antagonist',
      },
    },
    {
      name: 'The Steampunk Inventor',
      background: [
        'Victorian workshop with brass gears on walls, copper pipe arrays, wooden workbench covered in blueprints and tools, warm gas-lamp lighting',
        'airship bridge with riveted metal panels, portholes showing sky, navigation instruments and brass telegraph, steampunk vehicle interior',
        'clocktower interior with massive gear mechanism visible, wooden platforms and catwalks, dusty light streaming through clock face, industrial Victorian marvel',
      ],
      lighting: [
        'warm gas-lamp simulation at 3200K from multiple small practical sources, creating pools of warm light with dark intervals, Victorian workshop intimate atmosphere, key:fill 4:1',
        'porthole daylight at 5600K creating defined circular light pools, supplemented by warm interior brass lamp at 3500K, warm-cool steampunk atmosphere',
        'dusty sunbeam through clockface at 5000K, visible dust motes catching light, atmospheric volume light, warm workshop lamps supplementing from below',
      ],
      shadows: [
        'multiple gas-lamp shadows creating warm overlapping patterns, gear shadows cast on walls, defined but warm shadow edges, Victorian dramatic workshop lighting',
        'porthole circular light creating defined pool shadows, warm lamp fill reducing contrast in occupied areas, interesting shadow geometry from instruments',
        'dramatic sunbeam creating stark light-dark zones, visible light shaft through dust, machinery shadows creating complex pattern, atmospheric Victorian drama',
      ],
      colors: [
        'brass gold, copper warm, wood rich brown, blueprint indigo-white, gas-lamp amber, leather dark brown, full Victorian steampunk warm metal palette',
        'riveted steel gray-blue, brass instrument gold, sky blue through portholes, warm lamp amber, nautical-meets-Victorian color scheme',
        'clockwork bronze and brass, aged wood amber, dusty sunbeam gold, mechanism shadow dark, time-worn Victorian palette with industrial warmth',
      ],
      bokeh: [
        'sharp at f/5.6, workshop detail fully visible — gears, tools, blueprints all rendered, steampunk craftsmanship of both costume and setting on display',
        'full depth at f/7.1, airship bridge instruments and porthole views all visible, the steampunk world demands complete environmental rendering',
        'sharp at f/8, clocktower mechanism fully rendered, gears and platforms and catwalks visible, the engineering marvel IS the steampunk fantasy',
      ],
      expression: [
        'brilliant inventor focus — eyes intensely studying something held close, squinch with lower eyelid raised, slight excited half-smile, brow slightly furrowed in concentration, eureka-adjacent',
        'confident tinkerer satisfaction — warm closed-lip smile, eyes bright with accomplishment, head tilted assessing handiwork, brow relaxed, pride in creation',
        'eccentric genius energy — eyes wide with sudden inspiration, mouth open in exclamation, brow raised high, animated enthusiastic expression, the discovery moment',
      ],
      pose: [
        'standing at workbench with one hand holding tool, other hand on hip, goggles pushed up on forehead, three-quarter body showing full costume detail, confident inventor stance',
        'seated at navigation station, hands on brass controls, body leaned forward, looking over shoulder at camera through goggles, pilot-inventor in command',
        'perched on catwalk railing with legs dangling, wrench in hand, looking up at clockwork mechanism above, casual confidence among massive gears',
      ],
      action: [
        'adjusting brass goggles with one hand while holding small gear in other, examining it against gas-lamp light, tinkerer study moment',
        'turning large brass valve or lever with both hands, body engaged in physical effort, mechanical interaction with environment, steampunk engineering action',
        'assembling small mechanical device at workbench, tweezers in one hand, magnifying loupe to eye, close precision work, inventor at practice',
      ],
      retouching: [
        'preserve grease and oil smudges on skin and costume as intentional character detail, keep goggles-mark on forehead, soot and workshop grime are character-building',
        'maintain warm gas-lamp color cast on skin — do not neutralize to daylight, the amber atmosphere IS steampunk, preserve all skin texture and character makeup',
        'enhance brass and copper specular highlights on costume details, keep dusty atmosphere in light shafts, preserve real skin texture under any character makeup or grime',
      ],
      styling: {
        subtle: 'Existing steampunk costume as-worn, goggles and props as brought, natural skin with any workshop character grime, authentic steampunk cosplayer',
        balanced: 'Costume refined for camera (buckles fastened, layers arranged properly), Victorian makeup enhanced (period-appropriate styling, soft contour), goggles and hat positioned photogenically, props arranged for maximum steampunk impact',
        intense: 'Premium steampunk costume with genuine leather, working brass details, quality fabric in Victorian cut, cinema-grade Victorian makeup (period-perfect base, refined contour, character-authentic lip and eye), professionally styled period hair or premium wig, functioning mechanical props, complete Victorian-industrial transformation',
      },
    },
    {
      name: 'The Superhero Landing',
      background: [
        'city rooftop at night with skyline and distant light pollution, concrete ledge, rooftop access door and ventilation units, urban hero patrol setting',
        'destroyed city street with overturned vehicles, rubble, dust in air, dramatic aftermath scene, hero-arriving-to-save-the-day environment',
        'desert canyon at sunset with dramatic rock formations, orange sky, wide open landscape, epic hero establishing shot environment',
      ],
      lighting: [
        'city light ambient from below at 4500K mixed with cool moonlight from above at 7000K, dual warm-cool urban hero lighting, rim light from neon signage behind',
        'dusty atmospheric haze catching dramatic backlight at 5500K, warm practical fire glow from overturned vehicle at 3000K, destruction-scene dramatic lighting',
        'sunset golden hour from behind at 4200K creating powerful silhouette rim, warm fill from canyon-bounce on face, epic hero reveal lighting',
      ],
      shadows: [
        'complex city shadow from multiple urban light sources, cool overhead and warm below, face sculpted by dual-tone shadow, heroic night-patrol mood',
        'atmospheric dust-haze reducing shadow hardness, warm fire glow creating orange shadows camera-left, blue ambient from sky, chaotic but heroic destruction lighting',
        'strong sunset backlight shadow on face filled by canyon bounce, dramatic rim separation from background, long environmental shadow stretching forward on ground',
      ],
      colors: [
        'night-city blue-gray, neon accent colors reflecting off costume, moonlight silver, warm city-glow amber, urban superhero nocturnal palette',
        'destruction gray-brown, fire orange, dust atmospheric tan, emergency red-blue accents, dramatic hero-arrival palette with warm-cool contrast',
        'sunset orange and gold, canyon red-rock, sky gradient from gold to deep blue, costume colors vivid against warm natural backdrop, epic hero palette',
      ],
      bokeh: [
        'sharp at f/5.6, city rooftop and skyline fully visible, urban environment essential to hero identity and patrol setting, architectural context matters',
        'slight atmospheric softening from dust at f/5.6, destruction scene visible but hazed, natural atmospheric bokeh from particles in air',
        'sharp at f/8, canyon landscape fully rendered, rock formations and vast sky visible, the epic scale of landscape frames the hero dramatically',
      ],
      expression: [
        'heroic determination — strong brow set via corrugator supercilii at 30%, eyes burning with purpose, jaw firm, lips pressed in determined line, the protector gaze',
        'compassionate strength — Duchenne smile at 40% suggesting hope despite destruction, eyes warm but intense, brow slightly raised, the hero who cares',
        'fierce battle readiness — full squinch with eyes narrowed, nostrils flared, brow deeply furrowed, teeth slightly bared, the moment before engaging the threat',
      ],
      pose: [
        'classic superhero landing — one knee down, one fist on ground, other arm back, head rising to look at camera, cape settling behind, low angle 20 degrees below',
        'standing on rooftop ledge with feet shoulder-width, hands on hips (Superman pose), cape billowing in wind, chest forward, chin up, iconic power stance',
        'running toward camera in dynamic mid-stride, one arm forward, cape streaming behind, dust or debris around feet, hero-charging-in action captured',
      ],
      action: [
        'landing from height — impact captured with knee hitting ground, dust puff around point of contact, one hand steadying on ground, power transfer visible in body tension',
        'scanning horizon with one hand shading eyes (visor gesture), standing sentinel on rooftop, other hand at side ready, vigilant patrol moment',
        'catching or lifting something heavy with both hands, muscles engaged, face showing effort and determination, heroic strength in action',
      ],
      retouching: [
        'enhance costume material quality — metallic surfaces shine, fabric textures pop, emblem details sharp, keep all real skin texture visible around mask or costume edges',
        'dust and debris effects on costume kept as battle authenticity, sweat and exertion on visible skin preserved as genuine heroic effort, no smoothing',
        'enhance cape fabric flow and costume dynamic elements, preserve character makeup and mask edges, real skin texture under all enhancement, add subtle atmosphere effects if genre-appropriate',
      ],
      styling: {
        subtle: 'Existing superhero costume as-worn, natural skin where visible, mask and props as prepared, authentic convention superhero presentation',
        balanced: 'Costume adjusted for camera (cape arranged for drama, emblem prominent, fit tightened), hero makeup enhanced (strong jaw contour, clean mask-line, camera-ready base), wig or hair styled for motion shots, props clean and prominent',
        intense: 'Screen-quality superhero costume (muscle suit if applicable, premium fabric, functional cape with weight), cinema-grade hero makeup (refined even-tone base for close-up, strong contour, sweat-simulation for realism), professional wig or styled hair designed for action shots, production-quality props, complete comic-to-reality transformation',
      },
    },
  ],

  // =========================================================================
  // ARTIST — Music/Album Cover, Concert Promo, Backstage
  // =========================================================================
  ARTIST: [
    {
      name: 'The Rock Icon',
      background: [
        'dimly lit underground venue with exposed brick walls, bare Edison bulbs casting amber pools, microphone stands and monitor speakers visible on small stage',
        'gritty rehearsal space with soundproofing foam on walls, tangled cables on floor, half-stack amplifier glowing with standby light in background',
        'backstage hallway with concrete walls, flight cases stacked along one side, a single bare fluorescent tube flickering overhead casting blue-white light',
      ],
      lighting: [
        'single hard spotlight from 70 degrees camera-left, bare strobe with no modifier, color temperature irrelevant as light is gelled deep amber, key:fill ratio 8:1 creating dramatic contrast',
        'harsh overhead stage wash at 5600K with no fill, pools of light separated by deep shadow, subject lit from above like a live performance spotlight',
        'split lighting — one bare strobe camera-left at 90 degrees, no fill on shadow side, face half-lit half-dark, hard shadow edge along nose bridge',
      ],
      shadows: [
        'razor-sharp split shadow dividing face vertically, shadow side at near-black, hard edge from small bare light source, no fill recovery',
        'deep overhead shadow from stage wash — eye sockets darkened, cheekbones sculpted by hard downward light, chin shadow harsh on chest',
        'dramatic side shadow with hard edge along jawline, neck in complete shadow, background wall catches subject shadow outline from bare strobe',
      ],
      colors: [
        'near-monochrome desaturated palette with single red accent from amp standby light, skin rendered in warm gray tones, clothing dark and indistinct',
        'deep amber and black — warm tungsten key on skin, everything else falls to near-black, high contrast with crushed shadows',
        'electric blue backlight rim against warm amber key on face, complementary color clash, skin warm against cool environment',
      ],
      bokeh: [
        'sharp environment at f/5.6 showing venue texture — brick, cables, equipment all legible and contributing to narrative',
        'stage lights rendered as soft hexagonal shapes at f/2.8 for tight album-cover crop, face sharp against abstract light pattern',
        'backstage context sharp at f/5.6, flight cases and hallway depth visible, environmental storytelling preserved',
      ],
      expression: [
        'intense confrontational gaze — full squinch with lower eyelid raised high, jaw pushed slightly forward in defiance, mentalis dimpling chin, lips pressed together, corrugator supercilii engaged creating power frown',
        'raw performance energy — mouth open mid-scream, brow deeply furrowed, veins on neck visible from vocal effort, eyes locked on camera with primal intensity',
        'brooding introspection — eyes in downward gaze under heavy brow, lips slightly parted, jaw relaxed but face tense, corrugator engaged creating deep vertical lines between brows',
      ],
      pose: [
        'legs shoulder-width apart, guitar slung low at hip, chin down with eyes looking up through brow at camera, weight forward on balls of feet, confrontational stance',
        'leaning against brick wall with one shoulder, arms crossed, head tilted back, looking down at camera from slight height, casual defiance',
        'seated on amp or flight case, elbows on knees, hands hanging loose, hunched forward, intimate small-venue between-songs posture',
      ],
      action: [
        'playing guitar with genuine left-hand chord shape on neck, right hand mid-downstroke, body angled into the instrument, hair falling forward from head movement',
        'gripping microphone with both hands close to mouth, eyes squeezed shut in vocal delivery, cable trailing from mic to floor, full performance commitment',
        'backstage tuning guitar by ear, head tilted toward tuning pegs, one foot on flight case, focused concentration on instrument not camera',
      ],
      retouching: [
        'zero skin smoothing — sweat on forehead and neck preserved as performance authenticity, pores fully visible, five-o-clock shadow and skin texture sacred',
        'tattoos enhanced for clarity if lighting faded them, ink lines sharpened, colors restored to true tone without altering surrounding skin texture',
        'deliberate film grain added at ISO 800 equivalent, slight contrast boost, preserve every line and imperfection as rock-and-roll character',
      ],
      styling: {
        subtle: 'Existing clothing as-worn with authentic wear marks, natural messy hair, own rings and chains, paint-stained or calloused hands visible, no grooming intervention',
        balanced: 'Vintage band tee or open flannel shirt, leather cuff bracelet and silver rings on multiple fingers, kohl eyeliner smudged naturally, tousled hair with texture product, guitar strap visible on shoulder',
        intense: 'Stage-ready leather jacket with pins and patches, layered silver chains and skull rings, full smudged eye makeup (kohl liner extended, dark shadow), professionally disheveled hair with volume and movement, statement boots visible, sweat-glistened skin for performance realism',
      },
    },
    {
      name: 'The R&B Visionary',
      background: [
        'sleek modern recording studio with LED strip lighting casting purple ambient glow, mixing console visible in background, acoustic panels on walls',
        'rooftop at blue hour with city lights beginning to glow beneath deep indigo sky, subject on edge of frame with urban expanse behind',
        'minimalist black void with single colored light source creating environment from shadow and color alone, no physical set visible',
      ],
      lighting: [
        'beauty dish from 45 degrees above camera-center creating glamorous butterfly pattern, ring light on-axis for catchlight, warm 5000K key with cool 7000K rim from behind, key:fill 2:1',
        'soft LED panel from camera-right in magenta-purple gel, secondary panel from camera-left in cool cyan, mixed color temperature creating dimensional color contrast on face',
        'overhead spotlight with barn doors creating tight pool of warm light on face and shoulders, rest of body falls to shadow, dramatic isolation',
      ],
      shadows: [
        'clean butterfly shadow under nose from overhead beauty dish, gentle shadow under lower lip, cheek shadows soft and flattering, fill keeps detail at 60%',
        'dual-colored shadows — magenta light casts cyan shadow on opposite side, cyan light casts magenta shadow, overlapping on neck and jawline creating purple blend zone',
        'tight spotlight creates hard circular shadow falloff at shoulder level, face lit and body dark, dramatic editorial isolation',
      ],
      colors: [
        'deep purple and gold palette — purple ambient wash with gold jewelry highlights catching key light, skin rendered warm and luminous against cool background',
        'cyan and magenta split — cool tones on one side of face, warm pink on other, neutral skin tone where colors merge at center',
        'monochrome warm amber — single color temperature creating unified intimate mood, gold tones in skin and highlights, shadows drift to chocolate brown',
      ],
      bokeh: [
        'studio equipment soft at f/3.5, LED lights rendered as colored orbs in background, face tack-sharp against soft technical environment',
        'city lights rendered as large soft circles at f/2.8, tight portrait with glittering urban abstraction behind, atmospheric depth',
        'no background detail to bokeh in void setup, f/4 for slight ear-to-nose depth separation only, pure focus on expression',
      ],
      expression: [
        'confident allure — asymmetric smile with one corner raised via unilateral zygomaticus major, eyes soft but locked on camera, head tilted 12 degrees, jaw relaxed and slightly lowered',
        'sultry intensity — lips slightly parted, lower eyelid raised in subtle squinch, chin tilted down 5 degrees with eyes looking up through lashes, smoldering engagement',
        'emotional vulnerability — eyes glistening with genuine emotion, brow slightly raised at center via frontalis, lips together in controlled near-smile, authentic feeling visible',
      ],
      pose: [
        'three-quarter turn with far shoulder dropped, chin resting on raised near shoulder, hand touching collarbone, languid elegant posture',
        'straight to camera with slight lean forward, elbows on knees if seated, hands relaxed, direct intimate connection with lens',
        'profile silhouette with face turned 80 degrees from camera, jawline and neck emphasized, one hand raised near face without touching, sculptural composition',
      ],
      action: [
        'one hand adjusting over-ear headphones, other hand resting on mixing console fader, caught in creative flow of studio session',
        'singing into studio condenser microphone with eyes closed, hand on headphone cup, body swaying slightly, genuine vocal performance moment',
        'walking through hallway toward camera with purposeful slow stride, jacket over one shoulder, looking directly at lens with magnetic presence',
      ],
      retouching: [
        'skin texture fully preserved with natural luminosity — pores visible, natural oils on T-zone kept, enhance existing skin glow without adding artificial smoothness',
        'jewelry and metallic accessories enhanced for maximum catch-light and sparkle, chains and rings pop against skin without altering skin texture around them',
        'color grading heavy and intentional — deep purples in shadows, warm gold in highlights, but skin beneath the grade retains full pore-level texture and natural variation',
      ],
      styling: {
        subtle: 'Clean fitted basics — plain tee or button-down, own watch and simple chain, natural skin, minimal hair product, authentic understated personal style',
        balanced: 'Designer streetwear with clean lines, layered gold chains (thin and medium weight), subtle clear-gloss lip, groomed brows, moisturized skin catching light, neat fade or styled natural hair',
        intense: 'Full creative direction — designer outfit with texture contrast (silk, leather, knit), statement gold jewelry (Cuban link, pendant, rings), editorial makeup (dewy highlighted skin, defined brow, subtle contour), sculpted hairstyle with product and definition, complete visual brand identity',
      },
    },
    {
      name: 'The Jazz Intimate',
      background: [
        'smoky jazz club interior with dark wood bar in background, warm amber light from table candles, leather booth seating barely visible in shadow',
        'empty stage with grand piano lid reflecting warm spotlight, curtain draped in background, music stands and chairs suggesting recent or upcoming performance',
        'intimate recording booth with warm wood panels, vintage ribbon microphone on stand, headphones hanging from music stand, cozy isolation',
      ],
      lighting: [
        'single warm key from 45 degrees camera-left at 3500K tungsten color temperature, no fill light, Rembrandt pattern with defined triangle on far cheek, intimate and moody',
        'overhead warm spot creating pool of light on subject at piano, rest of room falling to deep shadow, stage lighting simulation at 3200K',
        'candlelight simulation — very warm point source below face level creating upward shadow pattern, supplemented by distant warm ambient, 2800-3200K',
      ],
      shadows: [
        'deep Rembrandt triangle on far cheek, shadow at 2 full stops under key, warm shadow tones drifting to brown rather than black, shadow edge medium-soft',
        'dramatic overhead shadows — eye sockets slightly darkened, nose shadow falling straight down, strong jawline shadow, body below chest in shadow',
        'unconventional upward shadows from low warm source, gentle shadow above brow, inverted nose shadow, atmospheric and intimate',
      ],
      colors: [
        'warm amber and deep brown palette — tungsten key renders skin in golden tones, background falls to rich chocolate shadow, amber highlights on glass and metal',
        'monochrome warm — entire image lives in narrow warm color range from deep brown shadows to golden highlights, near-sepia but alive, burgundy undertones',
        'candlelight gold against blue-black shadow — extreme warm/cool contrast, warm pool of light on subject against cool ambient darkness of club',
      ],
      bokeh: [
        'club environment slightly soft at f/4, candle flames and bottle reflections create warm bokeh points, enough detail to read the room while keeping subject prominent',
        'piano and stage sharp at f/5.6, showing instrument detail and performance environment, depth of musical context preserved',
        'tight portrait at f/2.8 with recording booth blurred to warm abstract, vintage microphone soft but recognizable, intimate focus on expression',
      ],
      expression: [
        'contemplative inward gaze — eyes closed or in soft downward focus, brow completely relaxed with frontalis at rest, lips in subtle near-smile, emotional vulnerability visible in relaxed facial muscles',
        'deep listening expression — head tilted 8 degrees, eyes focused on middle distance as if hearing music, slight smile pulling at one corner, orbicularis oculi gently engaged showing genuine pleasure',
        'mid-performance breath — eyes closed, nostrils subtly flared on inhale, lips parted from singing or about to play, neck muscles relaxed, complete musical immersion',
      ],
      pose: [
        'seated at piano with hands on keys, body angled 30 degrees from keyboard toward camera, spine curved in comfortable musician hunch, head turned to camera',
        'leaning on bar with elbow, drink untouched nearby, body weight on one hip, relaxed between-sets posture, horn or instrument case beside',
        'standing at vintage microphone with one hand on mic stand, body close and intimate with the microphone, slight forward lean suggesting confession',
      ],
      action: [
        'fingers pressing piano keys with genuine hand position — curved fingers, wrists level, left hand spanning chord shape, right hand mid-melody, musical authenticity essential',
        'lifting saxophone or trumpet to lips with practiced grip, embouchure forming, eyes closing in preparation for first note, instrument angle authentic',
        'writing on napkin or manuscript paper between sets, pen in hand, brow slightly furrowed in creative thought, ambient club life continuing around',
      ],
      retouching: [
        'preserve every expression line and wrinkle as character and lived experience — crow feet, forehead lines, nasolabial folds are storytelling elements, zero smoothing',
        'enhance warm light quality on skin without altering texture, boost amber tones in highlights, deepen brown in shadows, maintain full pore detail throughout',
        'add deliberate film grain at ISO 1200 equivalent for analog warmth, gentle vignette darkening corners, vintage rendering that enhances rather than obscures skin reality',
      ],
      styling: {
        subtle: 'Own clothing as-worn for the gig — rumpled button-down or turtleneck, personal watch, natural hair, authentic musician presentation without intervention',
        balanced: 'Classic jazz aesthetic — fitted dark blazer over open-collar shirt, vintage watch with leather strap, subtle signet ring, natural groomed hair, clean but not styled skin, tortoiseshell glasses if appropriate',
        intense: 'Full jazz-club elegance — tailored dark suit with satin lapels or silk blouse, antique pocket watch or art-deco jewelry, period-sympathetic makeup (red lip if applicable, defined brow, matte skin), slicked or sculpted vintage-inspired hair, fedora or beret as genre prop',
      },
    },
    {
      name: 'The Pop Star',
      background: [
        'colorful pop-art inspired studio set with geometric shapes in bold primaries — pink, teal, yellow — clean and graphic, zero visual clutter',
        'glossy white cyclorama wall with colored gel wash creating smooth gradient from hot pink at floor to cool blue at ceiling, commercial pop energy',
        'confetti-strewn stage with sparkle curtain backdrop catching colored spotlights, post-performance celebration energy frozen in frame',
      ],
      lighting: [
        'beauty dish from directly above at 5200K as key, ring light on camera axis for fill and catchlight, key:fill ratio 2:1, clean commercial glamour lighting',
        'large octabox from camera-right at 5500K, secondary colored gel fill from camera-left in pink or cyan, balanced 1.5:1 ratio, pop-friendly dual-tone',
        'ring light as primary source on camera axis for flat even beauty lighting, supplemented by two strip boxes with colored gels behind subject for rim separation',
      ],
      shadows: [
        'clean butterfly shadow under nose from overhead beauty dish, minimal jaw shadow, fill from ring light keeps entire face bright, glamorous and commercial',
        'gentle shadow on camera-left from octabox key, colored fill eliminates true shadow — instead shadow side shows secondary color tone, dimensional color',
        'near-flat from ring light key, rim lights add bright colored edges without casting shadows, clean and high-energy, no mood shadow',
      ],
      colors: [
        'vibrant saturated pastels — bubblegum pink, electric teal, sunshine yellow, clean white base, skin rendered bright and commercial against color pops',
        'hot pink and cyan complementary pair with white backdrop, skin warm and clean, clothing in coordinating bold color, high saturation editorial pop',
        'rainbow confetti colors against sparkle silver and white, warm skin tones grounded against chaotic color energy, commercial brightness',
      ],
      bokeh: [
        'sharp set at f/5.6, geometric colored shapes fully legible and graphic, clean edges contributing to pop-art composition',
        'confetti and sparkle curtain slightly soft at f/3.5 creating festive texture, subject sharp, party atmosphere rendered as shimmering abstract',
        'colored stage lights as large soft circles at f/2.8 for tight album-cover crop, face sharp against abstract light party behind',
      ],
      expression: [
        'high-energy confident joy — full Duchenne smile with teeth showing, zygomaticus major at 80%, orbicularis oculi engaged with visible eye crinkle, head tilted back slightly in genuine laugh',
        'camera-ready pop confidence — slight open-mouth smile, tongue touching upper teeth, eyes bright and direct, brow raised slightly in playful energy, magazine-cover expression',
        'dynamic mid-movement — mouth open in song or shout, eyes wide and engaged, every facial muscle activated with performance energy, caught in peak moment',
      ],
      pose: [
        'dynamic hip pop with weight on one foot, opposite hip pushed out, one hand on hip, other arm extended or in hair, confident body language filling the frame',
        'mid-dance freeze — body twisted with shoulders and hips in opposite directions, arms in choreographic position, energy captured in stillness, camera at eye level',
        'seated on floor with legs extended or folded, leaning back on hands, chin up, looking at camera from below-eye-level position, relaxed star energy',
      ],
      action: [
        'singing into handheld microphone with cord, free hand reaching toward camera or raised above head, body leaning into vocal delivery, stage performance captured',
        'mid-choreography hand gesture — fingers spread, wrist at angle, body following the line of movement, pop dance move frozen at peak',
        'throwing confetti or glitter with both hands above head, face looking up into falling sparkle, joy and celebration, caught in the moment',
      ],
      retouching: [
        'skin clean but textured — pores visible, natural skin variation preserved, remove only temporary blemishes, keep beauty marks and freckles, commercial-clean without plastic',
        'enhance catchlight in eyes from ring light, boost lip color saturation to match pop palette, maintain all skin texture beneath the enhancement',
        'color grading bold and saturated to match pop aesthetic — push colors toward vivid, but skin beneath the grade retains full natural texture and pore detail',
      ],
      styling: {
        subtle: 'Current outfit refreshed with cleaner fit, natural hair styled with volume, own accessories, minimal makeup with emphasis on bright lip color and clean skin',
        balanced: 'Trend-forward pop outfit — sequin top or bold color-block, statement earrings and layered bracelets, vibrant makeup (bold lip, shimmer highlight, defined eyes), styled bouncy hair with movement and shine',
        intense: 'Full pop-star visual direction — designer stage outfit with sparkle or metallic fabric, full statement jewelry set (earrings, necklace, rings), editorial makeup (graphic liner, bold lip, contour makeup, shimmer highlight), professionally styled hair with extensions or creative styling, complete visual pop identity',
      },
    },
    {
      name: 'The Hip-Hop Mogul',
      background: [
        'urban rooftop at night with city neon signs and LED billboards creating colored light canvas behind, concrete and steel industrial environment',
        'luxury car interior or beside exotic vehicle, chrome and paint reflecting colored ambient light, urban wealth aesthetic with street credibility',
        'graffiti-covered warehouse wall with neon LED strip accent along baseboard, concrete floor, raw industrial space transformed by color and light',
      ],
      lighting: [
        'dramatic side light from camera-left with strong purple gel, secondary warm amber rim from camera-right behind, mixed color temperature creating dimensional neon portrait, no traditional fill',
        'overhead LED panel in cyan casting downward, warm neon sign from background providing orange rim, face lit by color clash, high contrast, urban drama',
        'under-light from below face level in warm amber (simulating car dash or low LED), creates unconventional upward shadows, supplemented by cool neon ambient from environment',
      ],
      shadows: [
        'multiple colored shadows from different gel sources — purple key casts warm shadow on opposite side, orange rim creates cool shadow where blocked, overlapping color shadows on wall behind',
        'strong downward shadows from overhead cyan panel, eye sockets darkened for intensity, jaw shadow deep and defined, dramatic hip-hop editorial contrast',
        'unconventional upward shadows from under-light, shadow above brow ridge, inverted nose shadow, atmospheric and edgy, instantly signals genre',
      ],
      colors: [
        'high-saturation neon palette — purple, orange, cyan in combination, gold jewelry highlights catching every source, skin warm beneath the colored light wash',
        'royal purple and gold — deep violet ambient with metallic gold reflections off chains and watches, skin rendered warm against cool purple environment',
        'electric cyan and hot amber complementary clash — vibrant and aggressive color pairing, skin glowing warm in the center of cool environment',
      ],
      bokeh: [
        'city neon signs rendered as large colorful bokeh circles at f/2.8 for album-cover tight crop, face sharp against urban light abstraction',
        'car paint and chrome reflections soft at f/3.5, metallic highlights become abstract colored streaks, luxury context suggested not detailed',
        'graffiti wall sharp at f/5.6 for environmental context, LED strip in focus creating leading line, urban narrative preserved',
      ],
      expression: [
        'commanding power gaze — chin raised 10 degrees, eyes narrowed in confident squinch, jaw set with masseter visibly engaged, zero smile, absolute authority projected through stillness',
        'relaxed dominance — slight asymmetric smirk, one eyebrow barely raised, eyes heavy-lidded but alert, head tilted back creating looking-down-at-camera angle from above',
        'intense focus — brow slightly lowered with corrugator supercilii engaged, eyes locked directly on lens, lips pressed together, mentalis creating chin tension, confrontational vulnerability',
      ],
      pose: [
        'relaxed lean against wall or car, one foot up on surface behind, arms crossed or hands in jacket pockets, chin up, weight casual but presence dominant',
        'seated with legs wide, elbows on knees, hands hanging with jewelry displayed, hunched forward posture that reads as power not weakness, owning space',
        'standing straight with chest out, hands at sides or one hand adjusting chain, feet planted shoulder-width, direct frontal composition, unflinching presence',
      ],
      action: [
        'adjusting snapback cap or fitted hat with one hand, other hand at side, subtle gesture that shows rings and watch, casual personal moment',
        'counting cash or holding phone to ear while looking at camera, other hand gesturing, mid-hustle narrative, lifestyle action that tells a story',
        'walking toward camera with slow purposeful stride, jacket open, chains swinging with movement, entourage energy even as solo subject',
      ],
      retouching: [
        'skin raw and authentic — natural texture, oils, and imperfections kept as credibility markers, zero smoothing, tattoos enhanced for ink clarity under colored light',
        'jewelry and metallic surfaces boosted for maximum bling — chains reflect every colored light source, watch face catches light, grills or dental jewelry sharp and defined',
        'color grading heavy and neon-saturated, but skin beneath the color wash retains full human texture — pores, stubble, scars, all real beneath the stylized lighting',
      ],
      styling: {
        subtle: 'Own streetwear as-worn — fitted cap, personal chains, real watch, authentic daily style with no added styling, natural hair, own tattoos visible',
        balanced: 'Curated street-luxury — designer hoodie or bomber jacket, layered gold chains (rope and Cuban link), diamond studs, fresh kicks visible, clean lineup haircut, moisturized skin with natural sheen',
        intense: 'Full hip-hop mogul visual — premium designer fit (embossed logo, premium fabric), heavy gold chain stack with custom pendant, diamond-encrusted watch, multiple rings, fresh barbershop fade or styled braids/locs, flawless lineup, minimal matte makeup for camera-ready skin without shine reduction, complete boss aesthetic',
      },
    },
    {
      name: 'The Indie Dreamer',
      background: [
        'sun-faded bedroom with vintage posters on walls, fairy lights strung across ceiling, unmade bed with worn quilt visible, intimate personal space',
        'overgrown urban garden or vacant lot with wildflowers and tall grass, chain-link fence in background, golden late-afternoon light filtering through',
        'independent record store interior with vinyl bins and handwritten genre dividers, warm overhead fluorescent mixed with daylight from storefront windows',
      ],
      lighting: [
        'large window light from camera-right, warm golden hour streaming through sheer curtains, diffused and slightly hazy, 4500K with natural warmth, key:fill 2:1 from bounce off white wall',
        'overcast outdoor ambient at 6500K, flat and even with no directional shadow, naturally muted and melancholic, perfect for faded-film aesthetic',
        'mixed fluorescent and daylight in record store — overhead tubes at 4100K greenish, window daylight at 5500K, realistic imperfect mixed-source indie authenticity',
      ],
      shadows: [
        'soft window shadow from golden hour, gentle gradient from lit to shadow side, shadow warm and open at 1 stop under key, dreamy and intimate',
        'near-flat from overcast sky, minimal shadow direction, subtle shadow under chin and nose only, muted and gentle like faded photograph',
        'multiple soft shadows from mixed sources in record store, no single dominant shadow direction, ambient and natural, unstyled lighting reality',
      ],
      colors: [
        'faded warm palette — muted earth tones, desaturated yellows and oranges, slight green/cyan shift in shadows emulating expired film stock, nostalgic color science',
        'muted pastels with warm undertone — dusty pink, sage, cream, worn denim blue, low saturation across entire image, indie-film color palette',
        'warm amber vinyl-store tones with slight green fluorescent cast, skin warm against cool environment, color imperfection as aesthetic choice',
      ],
      bokeh: [
        'bedroom details sharp at f/5.6, fairy lights and poster text legible, personal environment tells the story, every detail is narrative',
        'wildflowers and grass at f/4 with slight foreground softness framing subject, background fence and environment readable, nature context preserved',
        'vinyl bins and records sharp at f/5.6, genre dividers readable, record store environment is essential co-subject',
      ],
      expression: [
        'wistful distant gaze — eyes focused past camera on middle distance, slight melancholy in relaxed brow, lips in neutral rest with barely perceptible downturn, contemplative and poetic',
        'shy genuine half-smile — zygomaticus at 30% pulling one side slightly more, eyes bright but avoidant of direct lens contact, head ducked 5 degrees, endearingly awkward',
        'caught mid-thought — eyes looking down at something (lyric sheet, record, hands), brow slightly furrowed in concentration, lips parted, private creative moment observed',
      ],
      pose: [
        'sitting on bedroom floor cross-legged, guitar across lap, back against bed, relaxed and unposed, weight settled and comfortable in personal space',
        'standing in tall grass with hands in jacket pockets, shoulders slightly hunched, head tilted, body language of someone lost in thought during a walk',
        'leaning on vinyl bin in record store, one hand flipping through records, weight on one hip, casual browsing posture, natural and unperformed',
      ],
      action: [
        'writing lyrics in worn notebook with pencil, pausing mid-word to look up, notebook and pen position authentic, creative process observed',
        'holding vinyl record up to read tracklist, other hand resting on bin edge, genuine music-discovery moment, face lit by whatever falls naturally',
        'strumming acoustic guitar with casual finger-picking position, not performing but noodling, private musical moment, foot tapping on floor',
      ],
      retouching: [
        'zero retouching on skin — every freckle, under-eye circle, dry lip, and imperfection stays, this derivative celebrates the unpolished and real',
        'add deliberate film grain at ISO 400 equivalent with Kodak Portra color science, slight highlight bloom, faded black point lifted to 15 on 0-255 scale',
        'slight green/cyan shift in shadows, warm tone in highlights, reduced contrast, natural lens vignette darkening corners — complete vintage film emulation without touching skin',
      ],
      styling: {
        subtle: 'Own clothing exactly as-worn — thrifted layers, band tee, worn jeans, personal jewelry (simple chain or thread bracelet), no grooming changes, authentic daily appearance',
        balanced: 'Curated indie aesthetic — vintage denim jacket or oversized knit, layered simple necklaces (thin chain with small pendant), natural tousled hair with bedhead texture, bare face or barely-there tinted moisturizer, artisan ring or vintage watch',
        intense: 'Full indie-editorial styling — thoughtfully layered vintage pieces (corduroy, velvet, worn leather), meaningful handmade jewelry (ceramic beads, woven bracelets, antique locket), artistic minimal makeup (light freckle enhancement, natural brow, tinted lip balm), effortfully-effortless hair styled to look unstyled, paint-stained fingers or ink marks as creative authenticity',
      },
    },
  ],

  // =========================================================================
  // OUTDOOR — Person in Nature Context, Landscape Connection
  // =========================================================================
  OUTDOOR: [
    {
      name: 'The Golden Trail',
      background: [
        'winding mountain trail at golden hour with warm directional light painting the path ahead, pine trees on both sides casting long shadows across packed earth, distant peaks visible through gaps in canopy',
        'open alpine meadow with wildflowers in soft focus foreground framing subject on trail, golden sunlight backlighting tall grass, mountain ridge defining horizon',
        'forest trail through mature hardwoods in autumn, golden-amber leaf canopy overhead, dappled light through foliage creating warm pools on packed earth path',
      ],
      lighting: [
        'golden hour directional key from camera-right at 4500K, sun low on horizon creating long warm shadows, natural backlight through hair from sun position, sky fill at roughly 3:1 ratio',
        'late afternoon sun filtered through tree canopy creating dappled light pattern on subject, mixed warm pools and cool shade, 4800K with natural variation across face',
        'open shade with golden rim from sun just outside shade edge, subject in even cool shade at 6200K with warm golden backlight rim at 4200K, natural contrast',
      ],
      shadows: [
        'long golden-hour shadows stretching away from sun, warm shadow tones drifting to amber rather than gray, subject shadow cast across trail as compositional element',
        'complex dappled shadow pattern from canopy — accept the speckled light as aesthetic, shadows warm where sun-adjacent and cool in deep shade, natural forest lighting',
        'minimal shadow in open shade with gentle downward gradient, warm rim light creating thin bright edge, shadow side open and detailed from sky fill',
      ],
      colors: [
        'warm earth tones — forest green, bark brown, trail ochre, golden hour amber on skin, blue sky peeking through canopy, natural biome palette untouched',
        'alpine wildflower colors — purple lupine, yellow arnica, green grass against warm brown trail, skin warmth amplified by golden hour, no artificial grading',
        'autumn amber and gold — warm leaf tones from canopy to ground, skin rendered in harmony with warm environment, cool blue sky contrast in gaps above',
      ],
      bokeh: [
        'sharp environment at f/8 with trail leading lines in focus from foreground to background, trees and mountains all legible, landscape is equal co-subject',
        'meadow and flowers sharp at f/5.6, mountain ridge fully detailed on horizon, subject in environment not isolated from it, deep depth of field',
        'canopy and trail sharp at f/7.1, dappled light pattern visible throughout, autumn colors fully rendered in background, complete environmental narrative',
      ],
      expression: [
        'contemplative presence — eyes focused on trail ahead not camera, gentle closed-mouth expression, jaw loose and relaxed, brow smooth, wind-swept hair natural and untamed',
        'quiet wonder — eyes slightly wider with levator palpebrae subtly engaged, lips parted in soft inhale, head tilted up 10 degrees taking in vista, genuine awe at landscape',
        'active engagement — eyes bright and focused on camera from trail, natural reserved smile without full Duchenne, cheeks flushed from exertion, forehead with natural perspiration',
      ],
      pose: [
        'mid-stride on trail with natural walking gait, one foot forward weight transferring, hands on backpack straps, body angled slightly away showing path ahead, hiking posture authentic',
        'standing at trail overlook, body angled 45 degrees from camera toward vista, weight on one foot, one hand shading eyes from sun, other at side relaxed',
        'sitting on trailside boulder with one knee up, elbow resting on knee, looking out over valley, profile or three-quarter view, resting hiker moment',
      ],
      action: [
        'hiking with natural stride, hands gripping backpack shoulder straps, poles in one hand if terrain demands, purposeful forward movement on trail',
        'pausing on trail to drink from water bottle, head tilted back slightly, one hand on hip, post-climb rest moment captured naturally',
        'crouching to examine wildflower or interesting rock on trail edge, one hand reaching toward natural detail, genuine curiosity in body language',
      ],
      retouching: [
        'fully natural skin — wind-chapped cheeks, sun flush, perspiration on forehead and temples ALL preserved, freckles amplified by sun exposure kept prominently, zero smoothing',
        'environment completely untouched — actual nature scene is sacred, no sky replacement, no color manipulation of foliage, correct only lens flare artifacts if they obscure face',
        'minimal color correction only — ensure greens are natural not neon, warm slightly if overcast created too-cool tones, closest to straight-out-of-camera of any derivative',
      ],
      styling: {
        subtle: 'Own outdoor clothing as-worn for the hike, functional boots and pack, no styling changes, natural windblown hair, sunscreen shine on face kept, authentic trail appearance',
        balanced: 'Quality outdoor wear in earth tones — olive soft-shell jacket, khaki pants, leather-strap field watch, functional sunglasses pushed up on head, hair naturally tousled with minimal product, moisturized sun-protected skin',
        intense: 'Premium adventure-editorial styling — technical fabric in coordinated earth palette (merino base, waxed cotton outer), quality leather hiking boots, minimal meaningful jewelry (simple pendant, heirloom ring), natural makeup (SPF base, lip balm, brow gel only), professionally windswept hair suggesting real movement, functional hat or bandana as accessory',
      },
    },
    {
      name: 'The Forest Dweller',
      background: [
        'deep old-growth forest with massive moss-covered tree trunks, fern understory carpeting the floor in green, filtered green-tinted light from high canopy creating cathedral atmosphere',
        'birch grove with white bark trunks creating natural vertical lines, golden leaves overhead in autumn or fresh green in spring, soft leaf-litter floor',
        'misty conifer forest at dawn with ground fog threading between trunks, visibility limited to 30 meters, mysterious depth fading to white-gray mist',
      ],
      lighting: [
        'dappled canopy light at 6200K in shade with warm shafts at 4800K where sun penetrates, speckled pattern on subject accepted as aesthetic, key:fill naturally 2:1 from sky vs shade',
        'even overcast light filtered through canopy at 6500-7000K, flat and moody with no directional shadow, naturally desaturated and atmospheric',
        'dawn mist diffusion — light scattered by fog creating ultra-soft wrap-around illumination, no visible light direction, 6000K neutral, ethereal and dreamlike',
      ],
      shadows: [
        'complex dappled shadow pattern from forest canopy — warm spots and cool shade interplay, accept the natural speckled light, tree trunk shadows as leading lines on ground',
        'near-flat from overcast canopy, subtle downward gradient under chin and brow, shadow tones cool with slight green cast from foliage bounce, moody and atmospheric',
        'no visible shadows in fog — diffused light wraps completely, subject and trees emerge from mist without directional shadow, ethereal flat illumination',
      ],
      colors: [
        'deep forest palette — emerald and sage greens, warm bark brown, moss yellow-green, fern frond patterns, skin warm against cool green dominance, earthy and grounded',
        'birch white and seasonal color — white bark contrasting with gold autumn or fresh spring green, warm wood undertones, skin neutral-warm against cool bark',
        'mist-muted palette — all colors desaturated by fog, greens turned to sage gray, browns softened, skin the warmest element in a cool monochrome environment',
      ],
      bokeh: [
        'forest depth sharp at f/8, tree trunks receding into background all visible, fern carpet textured, deep depth of field showing forest scale and majesty',
        'birch grove sharp at f/7.1 with trunk pattern fully legible from foreground to mid-ground, natural repetition of verticals as composition device',
        'mist naturally softens background without bokeh — trees fade to silhouettes in distance at any aperture, f/5.6 keeping subject and near trees sharp, fog does the rest',
      ],
      expression: [
        'peaceful belonging — eyes in soft middle-distance gaze among the trees, expression serene with brow completely smooth, slight closed-mouth smile, relaxed jaw, person who belongs here',
        'alert awareness — eyes scanning forest with bright focused attention, head turned slightly as if hearing birdsong, lips parted in quiet breath, naturalist observation expression',
        'meditative stillness — eyes closed, face turned upward toward canopy light, receiving warmth through leaves, brow and jaw released, deep forest meditation moment',
      ],
      pose: [
        'standing with one hand on massive tree trunk, body angled toward tree creating relationship between person and forest, weight resting comfortable, other arm relaxed at side',
        'walking between trees with natural unhurried stride, hand brushing along fern tops, body moving through space with ease, not posing but traveling',
        'sitting at base of large tree with back against trunk, knees drawn up, arms resting on knees, settled into the forest floor, subject small against tree scale',
      ],
      action: [
        'touching moss on tree bark with fingertips, examining texture with genuine curiosity, face close to trunk surface, tactile connection with forest',
        'stepping over fallen log on forest floor, one hand on nearby trunk for balance, mid-movement with natural body mechanics, navigating terrain',
        'looking upward through canopy with head tilted back, one hand shading eyes from light shaft, awe at forest scale visible in posture and expression',
      ],
      retouching: [
        'completely natural skin — forest humidity creating slight dewy quality on face kept as-is, insect bites or scratches from brush kept as authentic, zero intervention',
        'correct green color cast from foliage bounce on skin only — remove excess green from skin tones while keeping environment green, selective correction',
        'no compositing or environment alteration — the actual forest is the story, correct only if harsh lens flare from sun shaft obscures face details',
      ],
      styling: {
        subtle: 'Existing outdoor layers as-worn, natural untouched hair possibly with leaf debris, own boots and gear, completely authentic forest appearance',
        balanced: 'Earth-toned outdoor layers — olive or forest-green jacket, brown hiking boots, simple leather or cord bracelet, hair naturally tousled by movement through trees, bare face with natural forest-humidity dewiness',
        intense: 'Nature-editorial styling — coordinated earth palette in natural fabrics (wool, waxed cotton, leather), handmade or artisan jewelry (wood pendant, stone ring, woven bracelet), minimal makeup (tinted moisturizer, clear brow gel, lip balm), hair styled to look naturally windswept with organic texture, functional felt hat or knit beanie',
      },
    },
    {
      name: 'The Lakeside Moment',
      background: [
        'calm mountain lake at golden hour with mirror-still surface reflecting surrounding peaks and sky, pebble shoreline in foreground, warm light painting far mountains',
        'forest river with smooth rocks and flowing water creating natural leading lines, overhanging branches framing the scene, green moss on riverside stones',
        'coastal tide pool area at sunset with wet rocks reflecting warm sky colors, gentle wave foam at edges, horizon line with ocean meeting golden sky',
      ],
      lighting: [
        'golden hour from behind subject creating strong warm backlight rim at 4200K, face lit by reflected light from water surface acting as natural fill, warm wrap-around glow',
        'overcast soft light at 6500K with water surface acting as massive natural reflector below, subject lit from above by sky and below by water bounce, unique dual illumination',
        'sunset light at 3800K extremely warm, hitting subject from 15-degree angle above horizon, long warm shadows, face golden, sky fill providing open shadow detail',
      ],
      shadows: [
        'backlit golden rim with face in open shadow, reflected water light fills from below creating gentle upward fill, shadow side warm from environmental bounce, golden edge glow',
        'near-flat from overcast sky plus water reflection, minimal shadow under chin from dual-source illumination, moody and even, water surface eliminates harsh shadow',
        'long sunset shadows stretching away from subject toward camera, warm amber shadow tones, shadow edge soft from large sky source, dramatic golden-hour definition',
      ],
      colors: [
        'water reflection colors — sky blue, cloud white, mountain green all reflected on lake surface, warm golden light on subject skin, natural palette defined entirely by environment',
        'river tones — moss green, wet stone gray, water white in rapids, deep forest green backdrop, skin neutral-warm against cool water environment',
        'sunset coastal palette — amber, pink, purple sky gradient reflected in wet rocks, warm golden skin tones, deep blue ocean beyond, rich natural color spectrum',
      ],
      bokeh: [
        'lake and mountains sharp at f/8, reflection on water surface fully detailed, landscape scale and beauty co-equal with subject, deep depth of field essential',
        'river and rocks sharp at f/7.1, water flow slightly smoothed by 1/15s shutter suggesting movement, environment fully rendered and legible',
        'tide pools and coastal rocks sharp at f/8, ocean horizon in focus, sunset sky fully detailed, complete environmental context preserved',
      ],
      expression: [
        'quiet reflection mirroring the still water — eyes soft-focused on lake surface, expression peaceful with brow smooth, lips in gentle rest, inner stillness matching outer calm',
        'nature connection — eyes tracking water flow with focused gentle attention, slight smile of appreciation, head tilted following the river movement, present and observant',
        'sunset awe — face lit golden with eyes toward horizon, expression open and receptive, lips slightly parted, brow relaxed, receiving the beauty of the moment',
      ],
      pose: [
        'sitting on lakeside boulder or log, one knee drawn up, chin resting on hand, body oriented toward water, camera capturing profile or three-quarter against lake backdrop',
        'standing at river edge with feet on rocks, body angled toward camera but gaze toward water, arms at sides or hands in pockets, balanced stance on uneven ground',
        'crouched at tide pool edge, one hand touching water surface, body low to ground level, camera at subject height capturing water and person equally',
      ],
      action: [
        'skipping stone across lake surface — body in mid-throw follow-through, arm extended, eyes tracking the stone, playful water interaction',
        'balanced on riverside rock mid-crossing, arms slightly out for balance, focused concentration on footing, adventurous water navigation moment',
        'sitting at water edge with feet submerged, hands braced behind on rock, head tilted back receiving sunlight, pure relaxation and water connection',
      ],
      retouching: [
        'natural skin with water mist and humidity effects preserved — slight dewiness, flushed cheeks from cool water air, natural shine, zero smoothing',
        'water and environment completely unaltered — reflections, flow patterns, natural colors all sacred, correct only for distracting lens flare from low sun angle',
        'minimal correction — ensure water color reads natural not over-blue, warm skin if overcast created cool cast, preserve all natural body and environmental detail',
      ],
      styling: {
        subtle: 'Own casual clothing suitable for waterside — rolled-up pants, bare feet or sandals, natural hair affected by humidity, completely authentic lakeside appearance',
        balanced: 'Casual adventure wear in natural tones — linen shirt or light flannel, comfortable pants with rolled cuffs, simple waterproof watch, hair naturally wavy from humidity, bare-face sun-kissed skin, functional sunglasses as prop',
        intense: 'Outdoor-editorial lakeside styling — coordinated natural-fiber outfit in water-complementary tones (slate blue, warm sand, soft white), minimal meaningful jewelry (waterproof pendant, simple band ring), natural makeup (bronzer for sun-kissed warmth, waterproof mascara, tinted SPF lip), professionally tousled humidity-textured hair, quality sunglasses or hat as functional accent',
      },
    },
    {
      name: 'The Summit Victor',
      background: [
        'mountain summit panorama with cloud layer below summit level, neighboring peaks visible, vast sky dominating upper two-thirds of frame, achievement landscape',
        'desert canyon overlook with stratified red rock layers visible in canyon walls, vast empty space below, clear blue sky with high cirrus clouds',
        'coastal cliff edge with ocean stretching to horizon below, dramatic vertical drop creating sense of height and exposure, wind-swept vegetation on cliff top',
      ],
      lighting: [
        'high-altitude clear sunlight at 5800K — strong directional key from above with minimal atmospheric diffusion, intense UV creating vivid color saturation, deep blue sky as fill at 10000K',
        'golden hour at summit with warm key from low sun angle, subject backlit with golden rim, face lit by sky fill from open sky, dramatic altitude light quality',
        'overcast coastal light at 6500K, soft and even, ocean below acting as massive diffused reflector, moody atmospheric light with wind-driven clouds',
      ],
      shadows: [
        'hard high-altitude shadows from clear direct sun — deep shadow under hat brim managed by angling face toward sky fill, strong jaw and body shadows, high contrast mountaineering light',
        'golden-hour summit shadows — long and dramatic, warm tones, subject shadow stretching across rock, rim light creating bright edge against dark mountain background',
        'soft coastal shadows — overcast eliminating harsh shadow, gentle gradient under chin from sky direction, wind-driven cloud creating variable light intensity',
      ],
      colors: [
        'summit palette — granite gray, snow white, deep blue sky, earthy brown rock, skin warm from sun and exertion against cool high-altitude environment',
        'canyon red and blue — terra cotta rock layers, deep blue sky, warm amber skin in golden light, earth tones exclusively, vast color temperature contrast',
        'coastal gray-green and blue — sage cliff vegetation, gray rock, deep blue-green ocean, overcast sky, skin warm as the single warm element against cool coastal palette',
      ],
      bokeh: [
        'entire panorama razor-sharp at f/11, mountains and clouds fully detailed, sense of vast scale essential, person small against landscape immensity',
        'canyon depth sharp at f/8, rock strata legible and geological, vast space fully rendered, environmental grandeur is the point',
        'ocean and cliff sharp at f/8, horizon line crisp, wave patterns visible below, complete landscape context with no softening',
      ],
      expression: [
        'summit triumph — bright eyes wide with achievement energy, genuine smile breaking through exhaustion, wind-flushed face, hair wild, uncontrolled joy at arrival mixed with physical effort',
        'awed reverence at vista — eyes scanning horizon with quiet wonder, mouth slightly open in breathless appreciation, brow lifted, scale of landscape humbling the expression',
        'determined endurance — eyes focused ahead with active engagement, jaw set from exertion, natural smile of someone who has earned this view, strength visible in expression',
      ],
      pose: [
        'standing at summit with feet planted wide on rock, body facing camera with landscape spreading behind, arms at sides or one hand on hip, stable mountain stance',
        'sitting on cliff edge with legs hanging over or drawn up, body oriented toward view, camera shooting from beside to capture both subject profile and landscape depth',
        'leaning on trekking poles with weight settled, body relaxed after climb, shoulders dropped, three-quarter view with mountain panorama behind, earned rest posture',
      ],
      action: [
        'standing at cliff edge looking out over vista with hands on hips, surveying the landscape, NOT arms raised — quiet powerful observation instead of Instagram cliche',
        'pointing toward distant peak or feature, guiding imaginary companion attention, educational explorer gesture, engaged with the specific landscape',
        'adjusting backpack straps or taking a drink from water bottle, real mountaineering actions, functional summit-arrival moments that read as authentic',
      ],
      retouching: [
        'full exertion preserved — sunburn, wind chap, sweat, altitude flush, chapped lips, goggle tan line, ALL kept as evidence of the achievement, zero smoothing',
        'environment absolutely untouched — no sky replacement, no enhanced sunset, no removed hikers, the real mountain is the only mountain, documentary integrity',
        'correct only if harsh midday sun created unflattering facial shadows — slight shadow lift acceptable, but overall maintain the raw high-altitude light quality as captured',
      ],
      styling: {
        subtle: 'Actual hiking gear as-worn on the climb — pack, boots, poles, hat, sweat-stained layers, completely authentic summit appearance with zero intervention',
        balanced: 'Quality mountaineering gear in coordinated earth tones — technical shell in rust or olive, merino base visible at collar, quality trekking boots, functional UV sunglasses, adventure watch, hair naturally wind-styled, sun-protected skin with visible SPF',
        intense: 'Adventure-editorial summit styling — premium technical layers in cohesive palette (muted earth tones, quality fabrics visible), minimal meaningful jewelry worn under layers (chain with compass pendant, heirloom ring), natural mountain-ready makeup (heavy SPF base, tinted lip balm, clear brow gel), hair naturally wild from wind and exertion, functional high-quality hat and UV-protection accessories',
      },
    },
    {
      name: 'The Meadow Light',
      background: [
        'open wildflower meadow at golden hour with knee-high grass and scattered wildflowers in purple, yellow, and white, gentle rolling hills in background, warm horizon glow',
        'lavender field in bloom with parallel rows creating natural leading lines toward subject, purple carpet extending to distant tree line, warm afternoon light',
        'tall grass prairie at sunset with seed heads catching golden backlight, individual stalks glowing translucent, vast flat horizon with dramatic sky',
      ],
      lighting: [
        'golden hour backlight streaming through tall grass creating rim glow around subject, face lit by warm sky fill and ground bounce from flowers, overall warmth at 4200K, magical natural light',
        'side light from setting sun at 4500K creating strong warm modeling on face, flower field providing soft fill from scattered light, key:fill 3:1 naturally from sun and sky',
        'late afternoon warm light at 4800K from 30 degrees above horizon, even illumination across meadow, subject and flowers lit equally, pastoral warmth throughout',
      ],
      shadows: [
        'backlit with open face — shadow side filled by sky and ground bounce, golden rim edge around hair and shoulders, warm shadow tones at barely 1 stop under lit areas',
        'side-lit warm shadows falling camera-left, shadow edge soft from distant large light source (sun), grass and flower shadows creating texture pattern on ground, warm shadow tones',
        'gentle late-afternoon shadows — not quite golden hour dramatic, soft directional modeling, shadow under chin and nose warm and open, pastoral and gentle',
      ],
      colors: [
        'wildflower spectrum — purple, yellow, white, green stems against warm golden light, skin glowing warm in ambient, sky soft blue-to-amber gradient, entirely natural palette',
        'lavender purple and warm gold — monochrome purple field with warm golden light creating color temperature contrast, skin warm against cool purple environment',
        'prairie gold — warm amber grass, golden seed heads backlit to translucent, warm skin harmonizing with environment, sunset sky in amber-to-purple gradient',
      ],
      bokeh: [
        'meadow sharp at f/7.1 from subject to mid-ground flowers, distant hills soft naturally from distance, depth of field shows flower detail and landscape scale together',
        'lavender rows sharp at f/5.6 creating strong leading lines, background tree line slightly soft from distance, field pattern fully legible and compositionally essential',
        'prairie grass sharp at f/8 with individual backlit stalks visible, horizon sharp, complete grassland environment rendered, person integrated into landscape',
      ],
      expression: [
        'serene joy in nature — gentle genuine smile with orbicularis oculi softly engaged, eyes bright in golden light, brow relaxed, head tilted slightly into the warmth, peaceful happiness',
        'wonder at natural beauty — eyes wide and bright tracking a butterfly or bird, lips parted in soft delight, brow slightly lifted, childlike appreciation of the moment',
        'contemplative stillness — eyes closed with face turned toward last light, receiving warmth through closed lids, soft smile, complete relaxation in natural environment',
      ],
      pose: [
        'walking through meadow with hands brushing flower tops, natural flowing stride, body moving through tall grass, dress or clothing interacting with plants, mid-movement energy',
        'sitting in flower field with legs tucked to one side, one hand in lap and other touching nearby bloom, body settled into the meadow, three-quarter view toward camera',
        'standing still in tall grass with body in profile, arms at sides, face turned toward sun, grass at waist height creating natural frame, person as part of the landscape',
      ],
      action: [
        'picking a wildflower with delicate gesture, bending slightly to reach stem, other hand gathering already-picked small bouquet, gentle nature interaction',
        'running hands through tall grass while walking slowly, fingers extended to feel seed heads, tactile connection with the meadow, mindful movement',
        'lying back in flower field with arms spread, face visible looking up at sky, body sinking into the meadow, complete surrender to the natural environment from above camera angle',
      ],
      retouching: [
        'skin fully natural — sun freckles enhanced by golden hour kept prominent, natural warmth and flush from outdoor time preserved, windblown hair tangles kept as authentic',
        'flowers and meadow completely untouched — natural imperfections in blooms, brown stems among green, real meadow not idealized, documentary approach to nature',
        'warm slightly if needed to enhance golden-hour quality, but no artificial color grading — let the natural light palette speak, film-stock emulation acceptable (Portra 400 warmth)',
      ],
      styling: {
        subtle: 'Own casual clothing as-worn outdoors, natural flowing hair unmanaged by wind, bare feet or simple shoes, completely authentic meadow appearance',
        balanced: 'Soft natural-fabric clothing in meadow-complementary tones — linen dress or cotton shirt in cream, soft blue, or muted floral, simple pendant necklace, hair loose and naturally flowing, bare face with sun-warm skin, minimal leather sandals',
        intense: 'Nature-editorial meadow styling — flowing dress in complementary natural tone (lavender in lavender field, cream in wildflower meadow), delicate botanical-inspired jewelry (pressed-flower pendant, thin vine bracelet), barely-there natural makeup (sun-kissed bronzer, clear lip gloss, soft brow), professionally styled flowing hair designed for wind and movement, bare feet for earth connection',
      },
    },
    {
      name: 'The Storm Watcher',
      background: [
        'dramatic stormy sky with dark cumulonimbus clouds building on horizon, wind-bent grass in foreground, brief shaft of golden light breaking through cloud gap, moody atmospheric drama',
        'rain-soaked forest clearing with wet leaves glistening, overcast sky through bare branches, fog or mist rising from damp ground, atmospheric moisture',
        'rocky coastline with crashing waves and sea spray, gray dramatic sky, wet black rocks with white foam, powerful nature energy in the scene',
      ],
      lighting: [
        'overcast storm light at 7000-7500K cool and moody, flat soft illumination with momentary warm shaft breaking through clouds at 4500K creating dramatic spot on subject, natural drama',
        'rain-diffused forest light at 6500K, ultra-soft wrap-around with no directional shadow, everything wet and reflective adding scattered fill from all surfaces, atmospheric',
        'coastal overcast at 6800K with ocean providing reflective fill from below, dramatic cloud layer above, occasional sun break creating brief warm accent, variable natural drama',
      ],
      shadows: [
        'near-flat from heavy overcast with brief dramatic shaft creating temporary directional shadow — moody and atmospheric, shadow tones cool blue-gray, minimal contrast overall',
        'virtually no shadows in rain-diffused forest light — wet surfaces scatter light in all directions, ultra-soft modeling, shadows exist as gentle gradients only',
        'soft coastal shadows — overcast removes harsh shadow, wet rocks create bright reflective accents, subject shadow barely visible on dark wet surface',
      ],
      colors: [
        'storm palette — dark gray clouds, muted green grass, rare golden light shaft warm against overall cool mood, skin the warmest element against cool desaturated environment',
        'rain-forest palette — rich wet greens intensified by moisture, dark bark, gray sky, glistening surfaces, skin warm against universally cool green environment',
        'coastal storm — dark gray sky, blue-black ocean, white foam, wet rock, muted sage vegetation, dramatic desaturated palette with high natural contrast',
      ],
      bokeh: [
        'storm landscape sharp at f/8, dramatic cloud formations fully detailed and textured, grass and terrain visible, weather IS the background co-subject',
        'wet forest sharp at f/7.1, rain droplets on nearby leaves in focus, glistening surfaces throughout, moisture detail visible at every depth plane',
        'coastline sharp at f/8, wave action and spray captured, rock texture rendered, ocean horizon crisp, complete dramatic seascape context',
      ],
      expression: [
        'calm strength facing the storm — eyes directed into wind, chin slightly raised, expression composed and unflinching, hair and clothing moving with wind while face remains still and grounded',
        'reverence for rain — eyes closed with face tilted slightly upward, rain drops on skin, expression peaceful and accepting, slight smile of someone who loves the rain',
        'exhilaration in wild weather — eyes bright and wide, natural laugh or broad smile, wind whipping hair across face, joy and energy matching the environmental intensity',
      ],
      pose: [
        'standing firm against wind with feet planted wide, jacket or hair blowing in wind direction, body braced but not tense, facing into the storm, human resilience against elements',
        'sitting on wet rock or log in rain, unbothered by water, arms wrapped around drawn-up knees, comfortable in the rain, body language of belonging to this weather',
        'walking along coastline with deliberate steps, body leaned slightly forward against wind, jacket pulled close, purposeful movement through dramatic environment',
      ],
      action: [
        'pulling jacket hood up or down while looking at approaching storm, practical weather-response gesture, one hand on hood and other at side, preparing for elements',
        'spreading arms wide in rain, face turned up, receiving the storm with open body, celebration of weather, droplets visible on skin and clothing',
        'crouching to brace against wind gust, one hand on ground for stability, hair streaming sideways, captured mid-gust in the force of nature',
      ],
      retouching: [
        'rain drops on skin and clothing preserved as essential atmospheric detail, wet hair kept in natural storm-shape, flushed cold-weather cheeks and reddened nose kept as authentic',
        'no weather modification — real rain, real wind effect, real storm sky, the weather is the entire narrative, documentary approach to natural drama',
        'correct only extreme cool cast that makes skin look unhealthy — slight selective warmth on skin tones acceptable while keeping environment cool and dramatic',
      ],
      styling: {
        subtle: 'Own weather-appropriate clothing as-worn — rain jacket, boots, wet hair, completely authentic storm-encounter appearance',
        balanced: 'Quality outdoor storm-wear in dark earth tones — waxed cotton jacket in navy or olive, waterproof boots, simple waterproof watch, hair naturally wet and wind-styled, face bare with natural cold-weather flush, wool beanie or functional hood',
        intense: 'Storm-editorial styling — premium weatherproof layers in dramatic dark palette (black waxed cotton, charcoal merino, dark leather boots), minimal storm-proof accessories (titanium ring, waterproof pendant), no makeup (rain would destroy it — authenticity demands bare face with natural weather flush), hair wild and wet by design, dramatic scarf or cape element catching wind for movement and visual drama',
      },
    },
  ],

  // =========================================================================
  // VINTAGE — Retro Aesthetic (70s/90s/Y2K), Film Grain, Period Poses
  // =========================================================================
  VINTAGE: [
    {
      name: 'The Seventies Sun',
      background: [
        'sunlit living room with macrame wall hangings and potted ferns, warm amber light streaming through sheer curtains, wood-paneled wall visible, earth-tone shag carpet on floor',
        'outdoor golden meadow with wildflowers, sun flare bleeding across frame from top-right, slightly overexposed sky, film-era outdoor portrait setting',
        'vintage Volkswagen van parked in desert landscape, warm sun bleaching colors, open sliding door with cushions inside, road-trip bohemian setting',
      ],
      lighting: [
        'warm golden window light streaming through sheer curtains at 3800-4200K, heavily diffused, slightly overexposed by half stop, large bounce fill from warm-toned walls, airy and golden',
        'direct golden-hour sun at 4000K with natural lens flare, no fill needed as overexposure opens shadows, sun positioned to create hazy glow around subject, dreamy warmth',
        'soft reflected light in shade of van with warm desert ground bounce, even ambient at 5500K warmed by environment, slightly flat lighting with warm overall cast',
      ],
      shadows: [
        'minimal shadows from soft bounced window light, where present shadows are warm and open with amber tone, no cool shadows anywhere, overall airy and bright',
        'golden-hour shadows warm and long, soft edge from slight overexposure bleeding shadow edges, shadow tones amber not gray, shadow detail open and readable',
        'near-flat from reflected shade light, gentle gradient under chin, no hard shadows, warm cast unifies lit and shadow areas into single amber tone',
      ],
      colors: [
        'Kodak Gold 200 palette — warm amber dominant, burnt orange accents, harvest gold, avocado green from plants, heavy warm color cast pushing highlights toward yellow, skin golden',
        'sun-bleached warm — overexposed highlights drifting to amber-white, desaturated blues shifting warm, greens turning olive, skin deeply golden, vintage film warmth throughout',
        'earth-tone palette — terracotta, rust, warm brown, cream, wood tones, everything warm and harmonious, no cool tones present, color shift at +25R +10G -15B from neutral',
      ],
      bokeh: [
        'vintage lens rendering at f/2.8 with characterful swirly bokeh (Helios-style), soft focus falloff at edges, macrame and fern background dreamy and impressionistic, period-appropriate optics',
        'golden sun bokeh at f/2 with hexagonal aperture shape visible, lens flare adding warm streaks, background meadow dissolved into warm golden abstract, vintage lens character',
        'slight soft focus at f/4 from era-appropriate lens, background van and desert softened with warm halation around bright edges, organic vintage optical rendering',
      ],
      expression: [
        'relaxed uninhibited joy — wide genuine smile with teeth showing, head tilted back in carefree laugh, hair flowing naturally, orbicularis oculi deeply engaged, frontalis relaxed, zero self-consciousness',
        'dreamy far-gaze — eyes looking past camera into golden distance, slight closed-mouth smile, brow relaxed, expression soft and unfocused, lost in warm reverie',
        'playful spontaneity — mid-movement expression caught naturally, asymmetric smile, eyes half-closed from sun or laughter, candid and unposed energy, caught between moments',
      ],
      pose: [
        'sitting cross-legged on floor or grass, back straight, head tilted, hands resting on knees or playing with hair, relaxed bohemian posture, weight settled and comfortable',
        'standing with hip popped dramatically, one hand in hair or behind head, other arm relaxed, body creating S-curve, casual seventies glamour without rigidity',
        'lying on back in grass with hair spread around head, one knee bent, one arm above head, looking at camera from ground level, relaxed sunbathing pose',
      ],
      action: [
        'dancing with arms raised above head, body mid-twirl, skirt or hair catching movement, eyes closed in musical bliss, carefree dance captured mid-spin',
        'running through meadow or field with hair streaming behind, mid-stride with both feet possibly off ground, joy of movement, sun behind creating backlit action',
        'hair toss mid-flip — hair suspended in golden backlight, face visible through moving strands, hand in hair helping the toss, quintessential seventies motion shot',
      ],
      retouching: [
        'zero modern retouching — all skin texture preserved in full, add film grain at ISO 200 equivalent for Kodak Gold emulation, slight halation around highlights',
        'add deliberate light leaks — warm amber or red light bleed at frame edges, emulating film camera light seal degradation, authentic analog imperfection',
        'lift black point to 15-20 on 0-255 scale, reduce overall contrast, push warm color cast, add subtle vignette, complete seventies film stock emulation while skin stays completely real',
      ],
      styling: {
        subtle: 'Own clothing with minimal adjustment, natural flowing hair, own accessories, bare face or minimal makeup, authentic personal style with seventies warmth from lighting alone',
        balanced: 'Vintage-inspired seventies pieces — high-waisted wide-leg pants or flowing maxi dress, suede or fringe accessories, layered gold chain necklaces, center-parted flowing hair with volume, natural sun-kissed makeup (warm bronzer, peach lip, minimal eye), round sunglasses as prop',
        intense: 'Full seventies editorial — authentic or reproduction era clothing (flared denim, crochet halter, platform shoes visible), statement vintage jewelry (turquoise and silver, long pendant chains, hoop earrings), period-accurate makeup (warm brown smoky eye, peachy-nude lip, strong defined brow), Farrah Fawcett feathered layers or long center-parted curtain hair, complete era transformation',
      },
    },
    {
      name: 'The Nineties Edge',
      background: [
        'plain white or gray apartment wall with nothing on it, bare minimalism, subject against flat surface, raw 35mm flash-lit reality, anti-aesthetic as aesthetic',
        'grungy urban alley or parking structure with concrete and chain-link, fluorescent or sodium-vapor ambient, utilitarian environment, anti-glamour',
        'dark moody room with single window providing harsh side light, sparse furniture, cigarette smoke or dust visible in light beam, raw intimate interior',
      ],
      lighting: [
        'direct on-camera flash at 5500K, hard and flat, no modifier or bounce, harsh shadow directly behind subject on wall, deliberately unflattering flash photography, no fill',
        'single harsh side light from window at 6000K, no fill, deep shadow on far side of face, contrasty and raw, available-light-only aesthetic with zero intervention',
        'overhead fluorescent at 4100K with green cast, mixed with window daylight, imperfect color temperature, no correction — the ugly light IS the aesthetic',
      ],
      shadows: [
        'hard sharp shadow outline directly behind subject on wall from on-camera flash, crisp dark edge matching subject silhouette, flat lit face with wall shadow, flash signature',
        'hard window shadow with razor edge across face, far side in near-darkness, no fill recovery, shadow at 3 stops under key, harsh and editorial',
        'multiple soft shadows from mixed overhead fluorescent sources, slightly green-tinted shadow, unflattering but authentic interior lighting',
      ],
      colors: [
        'desaturated cool palette — faded black, washed gray, muted denim blue, skin slightly pale from flash, lifted black point creating faded film look, Fuji Superia color science',
        'high-contrast near-monochrome — very desaturated with slight cyan/teal shift in shadows, muted earth tones, reduced color saturation throughout, muted and edgy',
        'mixed color temperature — green fluorescent cast in highlights, warm window light in side-lit areas, uncorrected color clash, deliberately imperfect',
      ],
      bokeh: [
        'everything sharp at f/8-f/11 from flash at close range, wall texture visible, no depth separation, flat sharp rendering, flash-photography depth of field',
        'sharp throughout at f/8, concrete and chain-link fully detailed, no romantic softening, hard reality rendered in full sharpness',
        'room details sharp at f/5.6, dust particles caught by side light visible, smoke or haze in light beam textured, complete environmental detail preserved',
      ],
      expression: [
        'cool detachment — minimal expression, lips slightly parted, eyes direct but distant and unengaged, jaw relaxed, no smile whatsoever, anti-charisma as charisma, heroin-chic influence',
        'bored defiance — one eyebrow barely raised, eyes heavy-lidded looking slightly past camera, chin slightly forward, expression says you-are-not-interesting, studied nonchalance',
        'raw vulnerability beneath the cool — eyes locked on camera with intensity that betrays the disaffected pose, slight tension in jaw, lips pressed together, the mask slipping to show real feeling',
      ],
      pose: [
        'angular editorial stance — one shoulder pushed forward, chin dropped, hands in pockets or at sides with wrists limp, weight on one foot, minimal movement energy, against wall',
        'sitting on floor with back against wall, one knee up, arm draped over knee, other leg extended, looking at camera from low position, grunge-era floor sitting',
        'standing straight with arms crossed, body squared to camera, no angle or flattery attempt, confrontational direct framing, raw and unposed',
      ],
      action: [
        'putting on or adjusting sunglasses with one hand, other hand at side, casual gesture suggesting going-out or arriving, accessory interaction as only movement',
        'leaning against wall with one foot back flat on surface, hands busy (lighter, phone-era-appropriate prop), looking away from camera, caught in ambient moment',
        'walking away from camera down hallway or sidewalk, shot from behind, looking back over shoulder at last moment, departure as composition, anti-portrait portrait',
      ],
      retouching: [
        'absolutely zero skin retouching — every imperfection stays as grunge-era authenticity, under-eye circles enhanced not removed, skin looks lived-in, the rawer the better',
        'add film grain at ISO 400 equivalent with slight green shift emulating Fuji Superia 400, lift blacks to 18-22 on 0-255 scale, reduce contrast, period film stock simulation',
        'add natural vignette from era-appropriate lens, slight soft focus at extreme corners, no modern sharpening, images should feel like they were found in a shoebox',
      ],
      styling: {
        subtle: 'Own clothing as-worn with no adjustment, messy unstyled hair, no makeup or very minimal, authentic personal style, nineties energy from attitude not costume',
        balanced: 'Nineties staples — oversized flannel or plain white tee, worn denim (baggy or slim not skinny), simple choker or thin chain necklace, Doc Martens or Converse, hair unstyled or pulled back messily, bare face or smudged eyeliner only',
        intense: 'Full nineties editorial — era-authentic outfit (slip dress over tee, oversized blazer with nothing underneath, high-waisted mom jeans with crop), silver jewelry (thin hoops, layered chains, thumb ring), nineties makeup (dark lip liner with nude lip, smudged kohl under-eye, matte pale skin, drawn thin brow), choppy layered hair or slicked center-part, complete Kate Moss editorial energy',
      },
    },
    {
      name: 'The Y2K Flash',
      background: [
        'house party interior with red solo cups on surfaces, fairy lights and cheap decorations, slightly cluttered living room, flash-lit domestic party chaos',
        'nightclub or bar bathroom with tiled walls and mirror, harsh overhead fluorescent, cramped space with personal items on counter, selfie-era shrine',
        'mall or fast-food restaurant interior with commercial lighting, bright and artificial, branded surfaces and booth seating, era-specific consumer environment',
      ],
      lighting: [
        'built-in camera flash at close range simulating disposable camera — 5500K harsh flash, massive overexposure on nearest surfaces, rapid falloff to dark background, no fill, cheap-flash signature',
        'bathroom fluorescent overhead at 4000K with mirror bounce creating doubled harsh light, unflattering green-tinted, flash also firing adding harsh frontal fill on top of overhead',
        'commercial interior fluorescent at 4100K mixed with neon signage in background, even and unflattering, no modification, shot-on-a-whim snapshot energy',
      ],
      shadows: [
        'harsh flash shadow behind subject on wall — dark outline visible, sharp edge, flash at such close range that shadow is offset and large, disposable camera signature artifact',
        'multiple shadows from bathroom mirror reflection plus overhead plus flash — confused shadow directions, unflattering under-eye and chin shadows from overhead, chaotic light reality',
        'flat commercial lighting creating minimal shadow, slight downward shadow under chin from overhead fluorescent, even and characterless, snapshot-in-public lighting',
      ],
      colors: [
        'disposable camera color — slight cyan or magenta color cast from cheap film stock, oversaturated oddly with greens too yellow and blues too purple, warm flash on skin, color errors as character',
        'bathroom fluorescent color — green-tinted overall with warm flash fighting the green on face, mirror creating color-shifted reflection, uncorrected white balance clash',
        'commercial neon and fluorescent — mixed color temperatures uncorrected, neon signage creating colored accents, skin under harsh artificial light, early-digital color feel',
      ],
      bokeh: [
        'everything sharp at f/8-f/11 from flash — disposable cameras had fixed lenses with no aperture control, infinite depth of field, every party detail visible and in focus',
        'everything sharp from combined flash and fluorescent providing deep depth of field, bathroom tile and mirror fully rendered, zero intentional blur',
        'all in focus at f/8 from commercial lighting, mall or restaurant interior fully legible, environmental context completely detailed, snapshot sharpness',
      ],
      expression: [
        'exaggerated playful party face — duck lips with orbicularis oris fully pursed, eyes wide, one hand throwing peace sign near face, self-aware campy posing, early-selfie-culture expression',
        'bathroom-mirror confidence — looking at own reflection with approving smirk, chin tilted up, lips slightly pouted, eyes checking self out, early-social-media vanity as art form',
        'caught-off-guard party candid — mid-laugh with mouth wide open, eyes squinting from flash, hand reaching toward camera, genuine surprised reaction to flash, uncontrolled joy',
      ],
      pose: [
        'huddle-pose — leaning into frame from side, cheek-to-cheek energy even as solo subject, arm extended toward camera as if taking selfie, face close to lens, fisheye-adjacent distortion',
        'bathroom mirror pose — one hand holding imaginary camera at arm length, other hand on hip, body angled in mirror, checking the pose in reflection, self-portrait ritual',
        'party lean — drink in one hand, other arm around imaginary friend shoulder, body tilted and loose, gravity-challenged party posture, weight distributed like someone having fun',
      ],
      action: [
        'taking selfie at arm length with disposable camera or early-digital camera in hand, flash about to fire, other hand making peace sign or holding drink, the meta-moment of Y2K photography',
        'blowing a kiss at mirror with exaggerated pucker, one eye winking, free hand holding phone or camera, performative affection directed at own reflection',
        'dancing at party with arms raised overhead, body mid-movement, drink sloshing slightly, captured by someone else flash from across the room, spontaneous dance-floor energy',
      ],
      retouching: [
        'deliberately add imperfections — heavy film grain at ISO 400 equivalent for Kodak Max disposable, red-eye glow on pupils, slight motion blur from slow shutter, flash artifacts',
        'add natural lens vignette — heavily darkened corners from cheap optic, center-weighted exposure, peripheral light falloff at 2 stops, disposable camera signature',
        'no skin retouching whatsoever — flash reveals everything including shine, redness, texture, this is the anti-retouching derivative, add slight cyan color cast and boosted contrast',
      ],
      styling: {
        subtle: 'Own party clothes as-worn, going-out look already applied, no changes, authentic night-out appearance captured by disposable camera, real-life styling only',
        balanced: 'Y2K party staples — low-rise jeans or mini skirt, halter top or baby tee with logo, butterfly clips or thin headband, layered choker and beaded bracelet, body glitter on collarbones, frosted lip gloss, hair straightened or in space buns',
        intense: 'Full Y2K time-capsule styling — era-defining outfit (velour tracksuit, bedazzled denim, mesh top over cami, platform sandals), maximum accessories (rhinestone belt, charm bracelet, nameplate necklace, hoop earrings), period makeup (heavy frosted eyeshadow in blue or pink, overlined lip in nude, body shimmer everywhere, thin arched brows), era-specific hair (chunky highlights, face-framing layers, crimped sections), complete early-2000s authenticity',
      },
    },
    {
      name: 'The Film Noir Revival',
      background: [
        'black-and-white cityscape at night — rain-slicked streets reflecting neon signs, fire escape shadows on brick wall, classic noir urban environment rendered in grayscale',
        'dimly lit bar interior with dark wood and brass, single overhead pendant lamp casting cone of light, smoke or haze visible in light beam, noir detective atmosphere',
        'shadowed doorway or staircase with venetian blind shadow pattern across wall and subject, geometric light and shadow creating noir visual language, interior mystery',
      ],
      lighting: [
        'single hard key from above-left at 45 degrees, no fill, high contrast with deep blacks, simulating single practical lamp in noir scene, key:fill ratio 10:1 or higher, dramatic chiaroscuro',
        'venetian blind pattern — hard light through horizontal slats creating striped pattern of light and shadow across face and body, classic noir visual device, 5500K neutral',
        'low-angle under-light from desk lamp or practical, casting upward shadows on face for sinister or mysterious effect, supplemented by distant window ambient, moody noir setup',
      ],
      shadows: [
        'deep noir shadows — shadow side at near-black with minimal detail, hard shadow edge from small source, dramatic chiaroscuro with blacks crushed for noir aesthetic, face half-hidden in darkness',
        'horizontal venetian blind shadow pattern — alternating sharp-edged bars of light and shadow across face and body, shadow bars 2 stops under lit bars, geometric noir signature',
        'upward shadows from low source — inverted face modeling with shadow above brow, under-nose shadow pointing up, mysterious and slightly threatening, classic detective-story lighting',
      ],
      colors: [
        'full black-and-white conversion — no color, rich grayscale with deep blacks and bright highlights, silver-gelatin print quality, contrast emphasized in zones, classic film noir monochrome',
        'near-monochrome with single color accent — deep desaturated scene with one element in muted color (red lip, neon sign, amber drink), restrained color in noir world',
        'low-saturation cool palette — very desaturated with slight blue-steel tint, almost monochrome but faintest color remaining, midnight tones, silver and gunmetal, noir-adjacent color',
      ],
      bokeh: [
        'rain-slicked street reflections soft at f/2.8 creating neon smears, tight crop on face sharp, wet surfaces blur into abstract light painting, cinematic noir depth',
        'bar interior sharp at f/5.6 showing environment detail — bottles, glasses, wood grain all visible and contributing to narrative, noir environment fully rendered',
        'shadow pattern sharp at f/5.6 — venetian blind stripes crisp and defined on face and wall, geometric precision of the shadow essential to the image, everything in focus',
      ],
      expression: [
        'noir mystery — eyes partially hidden in shadow, visible eye locked on camera with guarded intelligence, slight squinch suggesting secrets, lips in controlled neutral, face reveals nothing',
        'world-weary knowing — slight asymmetric smirk, one eyebrow barely raised, eyes that have seen everything, crow feet visible, tension in masseter suggesting clenched thought, noir protagonist',
        'dangerous calm — eyes steady and unblinking, face completely still, lips slightly parted as if about to speak a devastating truth, surface calm concealing depth, femme fatale or detective energy',
      ],
      pose: [
        'leaning in doorway with one shoulder on frame, body angled into shadow, face partially lit, one hand at side and other in pocket or holding prop, liminal space between light and dark',
        'seated at bar with elbows on surface, drink nearby, body hunched slightly forward, face turned toward camera over shoulder, the detective-at-the-bar classic composition',
        'standing at window with venetian blind shadow across body, back partially to camera, face in three-quarter profile looking back, silhouetted against bright window, noir window shot',
      ],
      action: [
        'lighting a cigarette with match flame illuminating face from below, hands cupped around flame, face visible in brief warm glow against dark environment, noir ritual moment',
        'pouring drink from bottle into glass, amber liquid catching the light, other hand resting on bar, mundane action loaded with noir atmosphere, the quiet before the storm',
        'adjusting hat brim with one hand, pulling it lower over eyes, the other hand in coat pocket, walking toward or away from camera, noir protagonist entrance or exit',
      ],
      retouching: [
        'add medium film grain at ISO 800 equivalent for classic black-and-white film texture, silver-gelatin tonal quality, deep blacks and bright highlights with controlled midtone curve',
        'preserve all facial lines, wrinkles, and character — noir celebrates weathered faces, every crease tells a story, zero smoothing, enhance texture if anything for dramatic close-up',
        'noir contrast curve — deep crushed blacks, bright specular highlights on wet surfaces, controlled midtones, slight halation around bright sources for vintage projection quality',
      ],
      styling: {
        subtle: 'Own clothing in dark tones, natural appearance, noir mood created entirely by lighting and post-processing, no costume required, authentic personal style in dramatic light',
        balanced: 'Noir-sympathetic wardrobe — dark tailored coat or blazer, black or dark turtleneck, vintage-style watch, minimal silver jewelry, groomed hair slicked or styled with classic lines, subtle makeup with emphasis on lip color and defined brow, fedora or beret as optional prop',
        intense: 'Full film noir character styling — period-appropriate tailored outfit (double-breasted suit, trench coat with turned-up collar, or noir-era dress with strong shoulders), vintage accessories (pocket square, tie clip, pearl earrings, cigarette holder as prop), classic noir makeup (bold defined red or dark lip, strong arched brow, matte refined base, defined lash line), sculpted period hairstyle (victory rolls, finger waves, or slicked pompadour), complete cinematic noir transformation',
      },
    },
    {
      name: 'The Polaroid Memory',
      background: [
        'kitchen table with morning coffee and newspaper, warm domestic interior with wood cabinets and window above sink, everyday home life, polaroid-worthy mundane beauty',
        'backyard barbecue or garden party, lawn chairs and string lights, dusk ambient with warm bulb glow beginning to dominate fading daylight, social domestic gathering',
        'car interior from passenger seat — dashboard, windshield with road visible, rearview mirror, road-trip snapshot from inside the car, intimate travel moment',
      ],
      lighting: [
        'polaroid flash at arm-length distance — 5500K harsh flash slightly less powerful than full strobe, falloff to warm ambient at 3200K tungsten in background, flash-and-ambient mix, domestic snapshot lighting',
        'dusk outdoor mixed — fading daylight at 5500K mixed with warm string-light bulbs at 2800K, flash fill from camera creating flat frontal light on face against warm background, triple-source mess',
        'car interior — dashboard ambient, windshield daylight, slight flash, mixed color temps uncorrected, whatever-light-exists snapshot reality',
      ],
      shadows: [
        'soft flash shadow behind subject — polaroid flash is diffused by proximity, shadow outline visible but softer than direct strobe, gentle domestic flash signature',
        'multiple shadows from mixed sources — fading daylight creating one shadow direction, string lights creating warm point-source shadows, flash flattening facial shadow, layered ambient',
        'minimal controlled shadow — car interior mixed light fills from multiple angles, dash lights and windshield combine, slight overhead shadow from car roof edge',
      ],
      colors: [
        'polaroid color science — slightly desaturated with warm cast, highlights drifting to slight yellow-green, unique polaroid color shift, skin warm and slightly faded, nostalgic instant-film palette',
        'warm ambient plus cool flash — warm background from tungsten string lights, cooler flash-lit subject, color temperature contrast between foreground and background, unresolved and charming',
        'road-trip color — windshield light warm, dashboard cool, flash neutral, skin in the middle, bleached highlights from bright windshield, slightly muddy shadows, real mixed light',
      ],
      bokeh: [
        'polaroid cameras have deep depth of field from small sensor — everything sharp at equivalent f/8, kitchen detail fully visible, every prop and surface in focus',
        'mostly sharp with string lights forming small warm orbs at f/5.6, not dramatic bokeh but gentle background warmth, people and setting both legible',
        'car interior sharp at f/8 — dashboard gauges readable, road through windshield visible, rearview mirror detail present, polaroid-depth snapshot sharpness',
      ],
      expression: [
        'genuine surprise at being photographed — eyes wide, mouth in mid-word protest or laugh, one hand possibly reaching toward camera, candid reaction to the click, unguarded',
        'party warmth — real relaxed smile, drink in hand, eyes slightly glazed from warmth and laughter, cheeks flushed, hair slightly messy, end-of-evening comfort visible in expression',
        'road-trip intimacy — looking at camera from passenger seat with soft genuine smile, eyes crinkled with comfort, head resting on seatback, relaxed travel companion expression',
      ],
      pose: [
        'seated at kitchen table with coffee mug in hand, leaning back in chair, domestic ease, body language of someone at home and comfortable, morning routine interrupted by camera',
        'standing at barbecue or garden party, body turned to camera from conversation, drink in one hand, other gesturing mid-sentence, caught between talking and posing',
        'reclined in passenger seat with seatbelt visible, one leg tucked up, head turned toward photographer-driver, casual confined-space comfort, road-trip body language',
      ],
      action: [
        'reaching toward camera with open palm trying to block the photo, laughing while objecting, the classic I-dont-want-my-photo-taken moment that makes the best photos',
        'mid-toast with raised glass, looking at someone off-camera, body turned partly away, social interaction moment frozen by polaroid, communal celebration gesture',
        'changing radio station or reaching for something on dashboard, mundane car action frozen by snapshot, everyday gesture elevated by photographic attention',
      ],
      retouching: [
        'polaroid color emulation — slightly green-shifted highlights, warm shadow tones, reduced contrast, slightly faded look, add fine grain at ISO 160 equivalent, instant-film character',
        'add polaroid frame if appropriate (white border with wider bottom), slight image softness overall from plastic lens, mild barrel distortion at edges, complete instant-camera simulation',
        'zero skin retouching — polaroids show reality unfiltered, flash reveals all texture and shine, redness from warmth or drink preserved, authentic snapshot of a real moment',
      ],
      styling: {
        subtle: 'Whatever was being worn in the moment — no styling changes, this derivative celebrates the unperformed, authentic domestic or social appearance, completely real',
        balanced: 'Casual comfortable home or party wear — clean tee or casual button-down, comfortable jeans, simple watch, own everyday jewelry, natural hair in its home state, bare face or whatever makeup survived the party',
        intense: 'Curated casual-nostalgic — vintage-feel comfortable clothing (retro band tee, corduroy, vintage denim), meaningful personal jewelry (family ring, friendship bracelet, locket), natural no-makeup or barely-there base, hair in relaxed natural state, the styling that says I-always-look-this-effortlessly-good, nostalgic warmth from authentic personal style',
      },
    },
    {
      name: 'The Retro Glamour',
      background: [
        'Hollywood-golden-age inspired vanity setup — oval mirror with round bulb lights, powder and perfume bottles on glass surface, silk robe draped on chair, 1950s glamour dressing room',
        'vintage car in chrome and pastel, subject leaning on hood or visible through window, American diner or gas station partially visible, classic Americana roadside',
        'art-deco hotel lobby or ballroom — geometric wallpaper or tile pattern, ornate light fixtures, marble and brass, luxurious period architecture',
      ],
      lighting: [
        'Hollywood glamour Butterfly lighting — large key directly above and in front creating butterfly shadow under nose, beauty dish or large fresnel, 4800K neutral-warm, strong and flattering, Hurrell-inspired',
        'car-and-chrome reflected light — outdoor sun at 5000K bouncing off car surfaces creating mobile fill, warm metallic reflections on face, sun as rim from behind, chrome as bounced key',
        'art-deco interior with warm practical fixtures — sconce lighting at 3200K creating pools of warm amber, supplemented by window light at 5500K, mixed warm practical and cool daylight',
      ],
      shadows: [
        'defined Butterfly shadow under nose and lower lip from overhead Hollywood key, clean and symmetrical, cheekbone shadows emphasizing structure, glamour shadow aesthetic with fill at 40%',
        'outdoor reflected shadows — complex and shifting from chrome reflections, warm tones, less controlled than studio but cinematic in quality, vintage outdoor portrait feeling',
        'warm interior shadows from sconce fixtures — multiple warm point-source shadows from different fixtures, gentle and amber-toned, art-deco geometry echoed in shadow patterns',
      ],
      colors: [
        'silver-screen palette — could go full black-and-white for maximum Hurrell reference, or restrained warm palette with red lip as color accent, skin luminous and silvery, glamorous restraint',
        'Americana roadside — pastel car paint (mint, baby blue, pink), warm chrome, red Coca-Cola accent, skin sun-warm, blue sky, classic saturated fifties color palette',
        'art-deco warmth — gold, brass, marble white, deep emerald or burgundy accent, warm amber from fixtures, luxurious warm palette with metallic highlights, opulent color',
      ],
      bokeh: [
        'vanity mirror bulbs as soft warm orbs at f/2.8 for glamour portrait, face sharp against beautiful light abstraction, period-appropriate shallow depth for beauty close-up',
        'car and background environment sharp at f/5.6, chrome detail visible, diner or gas station legible, environmental context important for Americana narrative',
        'art-deco interior sharp at f/5.6, geometric patterns fully rendered, architectural detail contributing to composition, luxury environment as co-subject',
      ],
      expression: [
        'Hollywood glamour confidence — eyes at three-quarter angle with smoldering gaze, slight squinch, red lips in controlled Mona Lisa near-smile, chin down and eyes up through lashes, silver-screen magnetism',
        'Americana sunshine — genuine broad smile, sun squint, wind in hair, eyes bright and carefree, relaxed jaw, classic roadside-portrait joy, magazine-cover from a simpler era',
        'art-deco sophistication — one eyebrow raised, knowing half-smile, champagne-glass posture visible in expression, poised and witty, golden-age cocktail party charm',
      ],
      pose: [
        'seated at vanity with body angled away, face turned back toward camera over bare shoulder, classic Hollywood over-shoulder glamour shot, one hand on vanity surface',
        'leaning on car hood with one hip against fender, legs crossed at ankle, one hand on car surface, body creating casual S-curve against chrome, roadside pin-up without parody',
        'standing in lobby with weight on one foot, one hand on hip, chin lifted slightly, body angled for maximum line and silhouette against architectural backdrop, glamorous stance',
      ],
      action: [
        'applying lipstick while looking in vanity mirror, one hand holding tube, other steadying chin, intimate beauty-ritual moment, captured through mirror reflection',
        'stepping out of vintage car with one foot on ground, hand on car door, looking back at camera, arrival moment with chrome and pastel framing the exit',
        'ascending staircase with one hand on banister, looking back over shoulder down at camera, body creating diagonal line up the stairs, cinematic entrance',
      ],
      retouching: [
        'vintage glamour retouching philosophy — soft overall diffusion (Tiffen Pro-Mist equivalent) for dreamy quality, but skin TEXTURE stays under the diffusion, pores and details present beneath the glow',
        'period-appropriate film characteristics — slight grain at ISO 100 equivalent for fine-grain glamour stock, gentle highlight roll-off, warm midtone curve, vintage tonal quality',
        'enhance metallic and reflective surfaces — chrome, jewelry, satin fabric catching light, amplify the glamour elements while keeping human skin real and textured beneath',
      ],
      styling: {
        subtle: 'Own clothing with vintage-sympathetic choices highlighted, natural hair and makeup, retro mood created by setting and lighting, no costume needed',
        balanced: 'Vintage-inspired elegant pieces — fitted dress or tailored separates in period-appropriate silhouette, vintage or vintage-style jewelry (pearl studs, delicate chain, art-deco brooch), classic makeup (defined red lip, winged liner, even-tone base), styled hair with retro wave or curl influence, classic elegance',
        intense: 'Full retro-glamour transformation — screen-accurate vintage clothing (fifties swing dress, forties pencil skirt and blouse, or twenties beaded evening wear depending on setting), authentic period jewelry (rhinestone, pearl, marcasite, cocktail ring), complete period makeup (precise red lip, strong defined brow, false lash or heavy mascara, refined base with visible setting powder), professionally styled period hair (victory curls, Hollywood waves, pin-up updo), complete golden-age glamour recreation',
      },
    },
  ],

  // =========================================================================
  // MATERNITY — Pregnancy Photography, Tender, Protective
  // =========================================================================
  MATERNITY: [
    {
      name: 'The Tender Glow',
      background: [
        'white seamless studio backdrop with gentle gradient to soft gray at floor, clean and minimal, all attention on subject body and expression, timeless maternity setting',
        'sunlit bedroom with sheer white curtains diffusing morning light, simple bed with white linen visible, warm intimate domestic space, real-life sanctuary',
        'cream-colored textured plaster wall with soft directional window light creating gentle gradient, neutral warmth, simple elegance framing the subject',
      ],
      lighting: [
        'large 4-foot softbox from 45 degrees camera-left very close to subject for maximum wrap, 5000K warm daylight, white reflector fill from camera-right at 1.5:1 key:fill ratio, soft and enveloping',
        'window light from camera-right streaming through sheer curtains, naturally diffused and gentle, fill bounce from white bed linen below, key:fill 2:1, warm domestic light',
        'beauty dish from above-center creating gentle butterfly pattern, supplemented by large reflector below for upward fill, glamorous editorial maternity, controlled and flattering',
      ],
      shadows: [
        'soft loop shadow from key light, camera-right, shadow edge very gradual from large close source, fill prevents any harsh shadow on body, belly curve emphasized by gentle light-to-shadow gradient',
        'window shadow with warm soft edge, shadow side open and detailed from bounce fill, belly silhouette enhanced by side lighting, gentle and natural shadow modeling',
        'defined butterfly shadow under nose from overhead beauty dish, gentle shadow under belly curve from overhead position, glamorous but soft, editorial maternity modeling',
      ],
      colors: [
        'soft muted cream and white palette — white studio background, cream or blush fabric, warm natural skin rendered with pregnancy glow, minimal color competition, clean and ethereal',
        'warm domestic whites — white linen, sheer curtain warmth, natural wood visible, skin warmly lit by morning light, slightly warm overall at +5R +3G -2B from neutral',
        'neutral warmth — cream wall, soft fabric tones, skin as the dominant warm color element, low saturation at -10% overall, raised shadows for airy quality, clean and serene',
      ],
      bokeh: [
        'studio background smooth and minimal at f/4-5.6 — no bokeh needed as background has no detail, slight depth separation keeps ear-to-nose plane dimensional',
        'bedroom details softened at f/3.5 — bed and curtains recognizable but secondary, subject sharp with gentle environmental suggestion, appropriate shallow depth for maternity',
        'textured wall soft at f/4 — plaster texture becomes gentle abstract background, subject isolated with dimensional modeling, wall pattern soft but present',
      ],
      expression: [
        'tender inward gaze — eyes cast downward toward belly with soft unfocused attention, gentle Mona Lisa smile with zygomaticus at 25%, brow completely smooth, jaw relaxed, maternal serenity radiating',
        'joyful anticipation — full Duchenne smile directed at camera, eyes bright with visible emotional moisture, brow raised slightly in wonder via frontalis at 15%, one hand on belly connecting gesture to feeling',
        'protective calm — eyes direct to camera with quiet composed confidence, lips together in serene expression, chin level and centered, hands cupped under belly in supportive gesture, steady maternal strength',
      ],
      pose: [
        'standing profile view at 90 degrees from camera to maximize belly silhouette, hands cradling bump with one above and one below, chin dipped slightly toward belly, spine elongated and elegant',
        'three-quarter turn with belly toward camera, face turned back toward lens over near shoulder, one hand on top of belly, other hand in hair or at heart, body creating gentle S-curve',
        'seated on simple stool or bed edge, feet on floor, spine tall, belly prominent in three-quarter view, hands resting naturally on belly, face toward camera with gentle downward gaze',
      ],
      action: [
        'both hands meeting under belly in supportive cradling gesture, fingers interlaced below the bump, weight settled, eyes cast down to where hands meet, protective embrace of the belly',
        'one hand on belly in circular motion as if feeling movement, other hand at heart or mouth in gesture of wonder, reacting to baby movement, captured mid-moment of connection',
        'adjusting flowing fabric draped over shoulders, one hand pulling fabric across belly, other hand at side, getting comfortable in the portrait, natural preparation gesture',
      ],
      retouching: [
        'preserve ALL skin texture — stretch marks are NOT removed and are treated as sacred in maternity photography, linea nigra preserved, visible veins through stretched skin normal and authentic',
        'ZERO body modification — no liquify, no slimming, no reshaping of any kind, celebrate the actual pregnant body exactly as it appears, body sovereignty absolute',
        'even out temporary hormonal blotchiness by maximum 20%, keep natural rosy pregnancy flush, enhance fabric flow and drape if wrinkles distract, skin texture fully preserved under any correction',
      ],
      styling: {
        subtle: 'Own comfortable clothing that shows belly — simple stretch fabric, natural hair, own meaningful jewelry (wedding ring prominent), bare face with natural pregnancy glow, authentic expectant-mother appearance',
        balanced: 'Soft flowing fabric in muted tones — cream or blush chiffon wrap or maxi dress, minimal meaningful jewelry (wedding band, simple pendant, baby-name bracelet), natural glowing makeup (even-tone base, soft blush, clear lip gloss), hair softly styled with natural movement, comfortable elegant maternity',
        intense: 'Editorial maternity styling — flowing sheer chiffon or tulle in white or blush (belly visible through fabric or artfully revealed), delicate meaningful jewelry (locket with ultrasound image, birthstone pendant, family heirloom), pregnancy-glow enhanced makeup (luminous dewy base, soft warm contour, highlight on cheekbones, natural lip), professionally styled soft waves or updo, complete tender-strength editorial maternity',
      },
    },
    {
      name: 'The Silhouette Sacred',
      background: [
        'bright backlit window — large floor-to-ceiling window as sole light source, sheer curtains diffusing bright daylight, subject rendered as dark silhouette against luminous background',
        'golden-hour backlight outdoors — low sun creating bright warm glow behind subject, sky gradient from gold to blue visible, subject body shape defined by bright rim against dark foreground',
        'studio strip box placed directly behind subject creating bright even background, white seamless, body outline crisp against glowing backdrop, fine-art maternity silhouette',
      ],
      lighting: [
        'pure backlight only — large window behind subject as sole source, NO front fill, subject in complete silhouette, body shape and belly profile defined by bright background, 5500K daylight behind',
        'golden-hour backlight at 4200K from low sun behind subject, warm rim light outlining body and hair, face in shadow, sky as background luminance, backlit-only for silhouette',
        'strip box directly behind subject at 5500K, no front light, perfect controlled silhouette, even bright background, body outline sharp and defined, studio-precision silhouette',
      ],
      shadows: [
        'entire subject IS the shadow — silhouette technique means no visible shadow modeling on body, shape defined by outline against bright background, no front light means no facial shadow detail',
        'backlit silhouette with golden rim — no visible shadow on subject body, only bright edge light, any detail in shadow side comes from environmental bounce at very low levels',
        'controlled studio silhouette — no shadows visible as subject is uniformly dark against bright background, body shape is the sole visual information, artistic reduction',
      ],
      colors: [
        'high-key backlight — luminous white or warm window glow as background, subject rendered in deep black or very dark tones, two-tone image of light and shadow, dramatic simplicity',
        'golden backlight palette — warm amber-to-blue sky gradient as background, subject silhouette in deep warm black with golden rim edge, sunset color spectrum behind dark body shape',
        'studio pure — bright white background against dark subject silhouette, clean two-tone rendering, any fabric on subject rendered as dark tone with edge-light texture, minimal palette',
      ],
      bokeh: [
        'background window and curtain soft from wide aperture at f/2.8 — bright diffused glow, no window detail visible, pure luminance behind sharp body outline',
        'sky and sun soft at f/3.5 — golden hour background rendered as smooth warm gradient, no landscape detail, subject rim-lit outline sharp against abstract warm background',
        'no bokeh relevant — studio strip box creates even bright background at any aperture, f/5.6 for sharp body outline, background uniformly luminous',
      ],
      expression: [
        'expression invisible in full silhouette — body language and posture carry all emotional content, head position and tilt suggest tenderness, chin angle implies gaze toward belly',
        'profile expression barely visible in rim light — gentle outline of smile visible in golden edge light on lips, nose and brow profile defined, suggestion of emotion through shape',
        'silhouette with slight face detail from bounce — if minimal environmental bounce provides faintest detail, eyes closed in meditation, serene expression barely perceptible in shadow',
      ],
      pose: [
        'full profile standing silhouette — feet together, spine straight, belly prominent in profile, both hands cradling belly from below, head bowed toward belly, classic maternity silhouette composition',
        'three-quarter silhouette with body curve emphasized — hips and belly creating flowing line, one hand on top of belly, other hand in hair lifting arms to show body line, elegant shape',
        'seated profile silhouette — on stool or bench, belly in full profile, spine tall, hands in lap below belly, head in profile with chin slightly lifted, dignified seated maternity silhouette',
      ],
      action: [
        'fabric flowing from outstretched arm — sheer fabric catching backlight and glowing translucent while body remains silhouette, one hand holding fabric end creating wing or veil shape',
        'partner hands reaching from behind into frame to hold belly — subject in silhouette, second pair of hands visible in rim light, cradling belly together, connection in silhouette',
        'standing with gentle sway — body caught mid-movement, fabric or hair moving slightly, suggesting dance or musical response, silhouette in motion rather than static, artistic life',
      ],
      retouching: [
        'silhouette requires no skin retouching — body rendered in shadow, outline shape is the content, ensure rim light is clean and consistent along body edge, no visible skin detail to retouch',
        'enhance backlight quality — ensure even luminance behind subject, remove any distracting background elements visible through bright window, clean backdrop for pure silhouette',
        'body shape completely unmodified — the pregnant silhouette is the art, zero reshaping, zero liquify, outline is documentary of this exact body at this exact moment, absolute fidelity to form',
      ],
      styling: {
        subtle: 'Minimal or own comfortable clothing creating clean body outline, natural hair down or up, silhouette defined by body shape alone, no accessories needed, pure form',
        balanced: 'Sheer flowing fabric wrap creating interesting silhouette edge — fabric glowing where backlit, body visible through translucent areas, simple pendant visible in rim light, hair down for flowing outline shape',
        intense: 'Fine-art maternity styling — carefully draped sheer chiffon creating dramatic silhouette wings or flowing shape, fabric placement designed for backlight translucency, minimal jewelry creating small rim-light sparkle points, hair styled to create beautiful outline shape, every element designed for silhouette composition',
      },
    },
    {
      name: 'The Garden Mother',
      background: [
        'sunlit garden at golden hour with flowering bushes and climbing roses, warm dappled light through overhead arbor, stone or brick path, lush green with floral color accents',
        'wildflower meadow at late afternoon with knee-high blooms in purple, white, and yellow, soft green rolling backdrop, warm horizon, nature welcoming new life',
        'orchard in bloom with fruit tree branches creating canopy of white or pink blossoms, petals drifting on gentle breeze, grass underneath, spring fertility symbolism',
      ],
      lighting: [
        'golden hour from behind-left creating warm backlight through hair and dress, face lit by warm sky fill and garden bounce, overall warmth at 4500K, natural rim glow around subject and belly',
        'open shade under flowering trees at 6000K, even soft illumination with warm reflected light from sunlit ground beyond shade edge, gentle natural fill, flattering and even',
        'dappled orchard light through blossom canopy, warm spots at 4800K where sun penetrates mixed with cool shade at 6200K, accept the natural pattern, spring-light beauty',
      ],
      shadows: [
        'backlit with open shadow side — warm rim from golden hour, face shadow filled by sky and garden bounce, shadow warm and gentle at barely 1 stop under lit side, enveloping light',
        'minimal shadow in open shade — gentle downward gradient under chin, near-flat illumination from large overhead canopy source, soft and flattering, no harsh shadow anywhere',
        'dappled shadow pattern from blossoms and branches — accept natural light pattern, warm spots and cool shade creating gentle texture across subject, organic and beautiful',
      ],
      colors: [
        'garden palette — rose pink, soft green foliage, warm golden light, cream and blush fabric, skin glowing warm in golden-hour ambient, flowers as natural color accents',
        'wildflower spectrum — lavender, white, yellow blooms, green stems, warm golden skin, blue sky, entirely natural botanical palette, fertility and abundance in color',
        'blossom whites and pinks — delicate flower color against green, petals catching golden light, skin warmth harmonizing with pink blossoms, spring palette celebrating new life',
      ],
      bokeh: [
        'garden softened at f/3.5 — flowers and greenery recognizable but secondary, subject and belly sharp, natural environment as soft cradle around the subject, appropriate maternity depth',
        'wildflower meadow at f/4 — blooms soft but color visible, landscape suggestion without sharp detail, subject isolated with gentle natural context',
        'blossom branches at f/3.5 — petals and branches creating soft foreground and background frame, tree structure impressionistic, subject sharp within natural embrace',
      ],
      expression: [
        'maternal joy in nature — genuine warm smile in garden light, eyes bright with sun and emotion, one hand on belly feeling connection, face lit by golden hour warmth, natural pregnancy radiance',
        'peaceful communion with nature — eyes closed with face tilted slightly toward warm light, breathing in garden air, serene closed-lip smile, completely at peace in natural setting',
        'wonder and anticipation — eyes open and bright looking at camera through flowers, gentle smile of someone sharing a secret joy, brow slightly raised, warmth and vulnerability',
      ],
      pose: [
        'standing among flowers with belly in three-quarter view, one hand on belly and other touching nearby blossom or branch, body creating gentle curve, surrounded by growing things',
        'walking slowly through garden path, belly prominent in side view, one hand trailing along flower tops, other hand on belly, gentle movement through blooming landscape',
        'sitting on garden bench or stone wall with flowers around, feet in grass, belly in comfortable seated profile, hands resting on belly, settled and belonging in the garden',
      ],
      action: [
        'smelling a flower held near face with eyes closed, other hand on belly, connecting the senses of smell and touch, life and growth symbolism, gentle interaction with garden',
        'holding small bouquet of picked flowers against belly, both hands around stems and belly together, flowers and pregnancy as parallel symbols of growth and beauty',
        'catching falling blossom petals in one hand with face upturned, petals drifting around subject, other hand on belly, spring-fertility moment, joy in natural cycle',
      ],
      retouching: [
        'skin fully natural — sun freckles and pregnancy glow preserved as authentic, stretch marks visible in outdoor light kept without question, windblown hair natural, zero body modification',
        'garden and flowers completely real — no enhanced blooms, no added petals, no color-boosted flowers, the actual garden at this actual moment, authentic nature alongside authentic body',
        'warm slightly to enhance golden-hour quality if needed, ensure greens are natural not neon, skin warm and luminous from natural light, minimal intervention preserving real moment',
      ],
      styling: {
        subtle: 'Own comfortable maternity clothing for garden visit, natural hair, own jewelry, sun-warm bare face, authentic expectant mother enjoying her garden',
        balanced: 'Flowing maxi dress in soft garden-complementary tone (cream, dusty rose, sage), simple flower crown or single bloom in hair, meaningful pendant necklace, natural makeup with golden-hour glow (dewy base, soft blush, lip balm), hair loose and softly styled for wind',
        intense: 'Garden-editorial maternity styling — flowing floor-length chiffon gown in blush or ivory that moves with breeze (belly artfully revealed or suggested), fresh flower crown with real garden blooms, delicate jewelry (birthstone pendant, vine-motif bracelet), natural luminous makeup (dewy highlighted skin, soft warm blush, garden-fresh lip), professionally styled flowing hair designed for outdoor movement, complete mother-nature editorial',
      },
    },
    {
      name: 'The Intimate Bond',
      background: [
        'warm bedroom with soft neutral bedding, morning light through linen curtains, minimal furniture, intimate private space suggesting home and comfort, nesting energy',
        'cozy nursery in preparation — crib visible with soft blankets, mobile hanging, warm neutral walls with simple decoration, anticipation of arrival, domestic hope',
        'bathroom with freestanding tub and soft natural light from frosted window, white tile and warm wood, steam suggestion, self-care maternity sanctuary',
      ],
      lighting: [
        'soft bedroom window light from camera-left at 5200K, sheer curtain diffusion creating wrap-around gentle illumination, white bedding bounce as fill, key:fill 1.5:1, warm and intimate',
        'nursery window light mixed with warm lamp at 3500K on side table, dual-source warmth, soft and domestic, gentle mixed color temperature creating home-life atmosphere',
        'bathroom window light through frosted glass at 5800K creating ultra-diffused wrap, white tile surfaces bouncing light from all angles, near-flat soft illumination, spa-like serenity',
      ],
      shadows: [
        'gentle bedroom shadow from window key, shadow side warm and open from bedding bounce, minimal contrast, shadow under chin barely half-stop under key, domestic softness',
        'near-flat nursery lighting from window plus lamp, gentle warm gradient, no harsh shadow, multiple soft sources creating domestic ambiance without photographic shadow structure',
        'virtually no shadow in white bathroom with diffused window — light from every surface, ultra-soft wrap, gentle downward gradient under chin only, peaceful flatness',
      ],
      colors: [
        'bedroom neutrals — cream, warm white, soft gray, natural wood, skin warm and luminous as dominant color against neutral environment, intimate and clean',
        'nursery soft palette — pastel accent (mint, soft yellow, or lavender) against cream and white, warm lamp amber, skin warmth, gentle baby-room color, hopeful and tender',
        'bathroom clean whites — white tile, warm wood accent, skin the sole warm element against clean white environment, steam-softened atmosphere, spa-fresh palette',
      ],
      bokeh: [
        'bedroom details soft at f/3.5 — bed and curtains recognizable as context but secondary, subject sharp, intimate environment suggested not detailed, maternity-appropriate depth',
        'nursery softened at f/4 — crib and decorations recognizable but not competing, subject and belly sharp, anticipation context provided gently, baby preparations as soft backdrop',
        'bathroom soft at f/3.5 — tub and tile recognizable, frosted window glow behind, environment as atmosphere not subject, maternity self-care context suggested',
      ],
      expression: [
        'private intimate tenderness — eyes on belly with soft focus, expression unguarded and private as if alone, gentle smile for the baby not for camera, most vulnerable and real expression possible',
        'hopeful anticipation in nursery — eyes scanning the prepared room with soft wonder, slight emotional brightness in eyes, smile of someone imagining the future, hand on belly connecting present to future',
        'self-care peace — eyes closed in bath or self-care moment, face completely relaxed, slight steam warmth on skin, total release of tension, caring for self as act of caring for baby',
      ],
      pose: [
        'lying on side on bed with belly supported, one hand under head and other on belly, knees drawn up slightly, comfortable maternal rest position, camera shooting from bed level',
        'standing in nursery doorway looking into room, body in profile with belly prominent, one hand on door frame, threshold moment between present and parenthood, contemplative stance',
        'sitting in bath with water at belly level, arms on tub edge, head resting back, body supported by warm water, visible belly above waterline, ultimate self-care maternity pose',
      ],
      action: [
        'folding tiny baby clothes on bed, holding small garment up to look at with tender expression, other hand on belly, size comparison between tiny clothing and belly, anticipation gesture',
        'placing hand on crib rail while looking into empty crib, imagining the baby who will sleep there, belly touching crib side, gentle reaching gesture into the prepared space',
        'pouring warm water over belly with cupped hands in bath, watching water flow over skin, gentle self-care ritual, intimate cleansing moment, private and tender',
      ],
      retouching: [
        'absolute skin preservation — stretch marks sacred and untouched, pregnancy skin changes (linea nigra, pigmentation shifts, visible veins) all documented faithfully, zero modification of the pregnant body',
        'ZERO body modification of any kind — no slimming, no reshaping, no smoothing, no liquify tool, this body is growing a human and every change it shows is honored completely',
        'even out hormonal blotchiness by maximum 20%, preserve natural pregnancy flush and glow, smooth distracting fabric wrinkles only, keep all authentic body detail, minimal intervention',
      ],
      styling: {
        subtle: 'Own comfortable home clothing — oversized tee, soft pants, hair in natural home state, own ring and simple jewelry, completely authentic home-life maternity, real-life intimacy',
        balanced: 'Comfortable elegant home wear — soft knit wrap or silk robe in neutral tone, wedding band and simple pendant, hair loose and natural with soft texture, bare face with natural pregnancy glow, cozy and warm',
        intense: 'Intimate-editorial maternity styling — luxurious soft robe or wrap in cream silk or cashmere (belly artfully visible), meaningful heirloom jewelry (locket, family ring, partner gift), barely-there luminous makeup (dewy skin, soft highlight, clear gloss), professionally styled soft natural hair, complete tender-luxury intimacy',
      },
    },
    {
      name: 'The Strength Portrait',
      background: [
        'dark moody studio backdrop — deep charcoal or black seamless, dramatic isolation, body and belly lit against darkness, fine-art maternity with power and presence',
        'architectural concrete or stone wall with strong texture, dramatic directional light creating bold shadow pattern, industrial strength meeting maternal power',
        'minimalist white studio with hard directional light creating strong contrast, clean and bold, not soft — maternity as powerful act, strength-focused maternity aesthetic',
      ],
      lighting: [
        'dramatic Rembrandt lighting from 45 degrees camera-left, hard key with controlled fill at 3:1 ratio, 5500K neutral, strong modeling on face and body, belly curve sculpted by directional light, powerful maternity',
        'hard side light from 90 degrees creating split lighting on body, belly half-lit and half-shadow, dramatic chiaroscuro, 5600K, no fill on shadow side, bold and artistic',
        'overhead spotlight creating strong downward light, butterfly shadow under nose, strong shadow under belly curve, body sculpted by vertical light direction, editorial-strength maternity',
      ],
      shadows: [
        'defined Rembrandt triangle on far cheek, body shadow showing muscular definition alongside belly curve, shadow at 2 stops under key, strong directional shadow as artistic tool',
        'split shadow dividing body vertically — half-lit belly in full detail, half in deep shadow, dramatic chiaroscuro emphasizing the sculptural quality of the pregnant form',
        'strong overhead shadow — under-brow, under-nose, under-belly, shadow direction emphasizing the forward projection of the belly, strong modeling, powerful and defined',
      ],
      colors: [
        'dark moody palette — deep charcoal background, warm skin as sole light element against darkness, fabric in black or deep jewel tone, dramatic light-against-dark, fine-art contrast',
        'concrete and skin — neutral gray stone texture, warm directional light on skin creating contrast, minimal color, almost monochrome with warm skin tone as only color element',
        'high contrast white and shadow — bright white highlights against deep shadow, skin rendered in wide tonal range, bold contrast, clean and powerful, magazine-editorial strength',
      ],
      bokeh: [
        'dark studio background has no depth detail to bokeh — f/5.6 for sharp body rendering, background uniformly dark, no blur needed, isolation through tone not depth',
        'textured wall sharp at f/5.6 — stone or concrete pattern visible and contributing to strength narrative, architectural texture as compositional partner',
        'white studio sharp at f/5.6 — clean hard light rendering, everything in focus, strong contrast between lit and shadow areas carries the image, no soft-focus',
      ],
      expression: [
        'fierce maternal power — eyes direct to camera with quiet intensity, jaw set with confidence, brow slightly lowered in determined focus, the lioness expression, protecting what matters most',
        'stoic calm strength — eyes steady and unblinking, face composed and still, lips together in controlled powerful expression, the strength that creates life visible in unwavering gaze',
        'proud warrior — chin lifted slightly, eyes bright with fierce joy, slight powerful smile that says I-am-doing-the-hardest-thing, pride and endurance visible in every facial muscle',
      ],
      pose: [
        'standing strong with feet planted wide, hands cupped under belly in powerful supportive hold, shoulders back, spine tall, full frontal to camera, unapologetic and powerful stance',
        'three-quarter power pose — body angled for maximum belly drama, one hand on hip and other on belly, weight on back foot, chin lifted, strong silhouette against dark background',
        'seated with presence — on stool or bench, spine perfectly straight, hands on belly with fingers spread showing scale, feet flat on floor, grounded power, regal seated maternity',
      ],
      action: [
        'hands forming protective cage around belly — fingers interlaced across front of belly, creating visual shield, arms engaged, maternal protection instinct visible in body tension',
        'one hand on belly, other hand making fist at side — not aggressive but determined, power and gentleness coexisting, strength and tenderness in the same frame',
        'standing with crossed arms above belly, shoulders strong, warrior stance, then one hand drops to rest on belly showing the tenderness beneath the strength, dual-nature moment',
      ],
      retouching: [
        'stretch marks, veins, skin changes ALL preserved — in dramatic lighting these become powerful texture elements, dark shadow and bright highlight make every skin detail more visible and more beautiful',
        'ZERO body modification — the strong pregnant body in dramatic light is the art, every curve and change documented with the respect of fine-art photography, no reshaping of any kind',
        'enhance dramatic light quality — deepen shadows, brighten highlights for maximum contrast, add subtle skin sheen if appropriate for strength aesthetic, but TEXTURE always stays fully real',
      ],
      styling: {
        subtle: 'Simple dark clothing that shows belly — black stretch fabric, own meaningful jewelry (wedding band, family pendant), natural hair pulled back for strong face, bare face in dramatic light, power from presence alone',
        balanced: 'Dramatic simple pieces — black bodysuit or wrap showing belly curve, statement earrings (bold but not distracting), single meaningful pendant, strong groomed brows, minimal defined makeup (contour for structure, clear lip), hair slicked or styled for clean powerful line',
        intense: 'Fine-art strength maternity — dramatic black fabric draped to reveal and celebrate belly (strategic coverage, artistic exposure), bold statement jewelry (large hoops, heavy pendant, stacking rings), editorial-strength makeup (contour makeup, defined eye, bold lip), severely styled hair (slicked back, braided crown, or dramatic volume), complete warrior-mother editorial',
      },
    },
    {
      name: 'The Ethereal Light',
      background: [
        'backlit sheer curtain fabric creating luminous white glow, layers of translucent textile at varying depths, ethereal and heavenly, maternity as sacred event',
        'sunlit field at golden hour with warm backlight haze, grass and atmosphere glowing, soft-focus environment creating dreamscape, outdoor ethereal maternity',
        'all-white studio with fog machine creating ground mist, soft even lighting from multiple diffused sources, subject emerging from mist, otherworldly maternity',
      ],
      lighting: [
        'strong backlight at 1.5 stops over key from behind subject, creating bright halo around body and hair, large softbox fill from front at 5000K, rim light creating ethereal glowing edge, heavenly illumination',
        'golden-hour backlight through atmospheric haze at 4200K, natural lens flare and warm bloom, face lit by sky fill, everything wrapped in warm luminous glow, magical outdoor light',
        'multiple large diffused sources from all sides at 5200K creating near-shadowless wrap, fog catching light and scattering, subject lit from within the atmosphere, ethereal studio environment',
      ],
      shadows: [
        'minimal shadow from strong fill fighting the backlight — shadow side only half-stop under lit areas, bright rim from behind lifting all edges, shadows warm and luminous, near-flat with glow',
        'golden-hour backlit shadow — face in warm open shadow filled by sky, body edged by bright golden rim, shadow tones amber and warm, atmospheric haze reducing contrast naturally',
        'virtually no shadows in fog-filled studio — light scattered in all directions by particles, ultra-soft wrap-around with no directional shadow, ethereal flatness, every surface gently luminous',
      ],
      colors: [
        'pure ethereal whites and creams — backlit fabric glowing warm white, skin luminous and warm, minimal color, heavenly monochrome warmth, highlights bloom to pure white',
        'golden-hour ethereal — warm amber and gold throughout, atmospheric haze catching golden particles, skin golden, grass golden, sky gradient from amber to soft blue, warmth as spirituality',
        'fog-muted palette — all colors softened and desaturated by atmospheric diffusion, whites dominant, skin the warmest and most colorful element, pastel-fade dream quality',
      ],
      bokeh: [
        'fabric layers at f/2.8 creating dreamy layered translucency, nearest veil sharp with subject, deeper layers progressively softer, depth through fabric transparency, ethereal depth',
        'field and haze soft at f/3.5 — golden-hour grass becomes warm abstract, atmospheric particles create natural soft-focus quality, subject sharp against dreamscape, magical depth',
        'fog itself creates natural softness regardless of aperture — f/4 for subject sharpness, background dissolving into white mist, fog provides the ethereal depth separation naturally',
      ],
      expression: [
        'transcendent peace — eyes closed with face lifted toward light, receiving illumination, expression of pure serenity, brow smooth, lips in gentlest possible smile, beyond this world',
        'joyful radiance — eyes open and bright catching backlight as catchlight, warm genuine smile, skin glowing from golden hour, emotional brightness matching the physical light, maternal joy luminous',
        'sacred contemplation — eyes in soft downward gaze toward belly through luminous atmosphere, expression tender and private, brow relaxed, the quiet holy moment of anticipating new life',
      ],
      pose: [
        'standing with body slightly arched back, belly forward toward light, arms relaxed at sides or slightly behind, head tilted back receiving light, body open to the illumination, expansive and receptive',
        'walking through golden field or through fabric curtains, body in mid-step, belly prominent in profile, arms slightly out touching fabric or grass, moving through the light, pilgrimage posture',
        'seated with flowing fabric pooling around body on floor, belly cradled, body emerging from textile like a flower from petals, centered and grounded amid ethereal atmosphere',
      ],
      action: [
        'arms raised slowly to sides like unfolding wings, fabric catching light and flowing from outstretched hands, face turned upward, body creating angel or goddess silhouette within the glow',
        'spinning slowly with fabric trailing, captured mid-rotation with dress and veil in motion, belly central to the spinning movement, joyful sacred dance in the light',
        'hands placed together in prayer position at heart center above belly, eyes closed, standing in column of light or fog, sacred gesture of gratitude and protection, still meditation',
      ],
      retouching: [
        'pregnancy glow enhanced through lighting not smoothing — the luminosity comes from the backlight and fill, skin texture fully visible beneath the glow, pores and stretch marks present, glow is LIGHT not blur',
        'ZERO body modification — the ethereal quality comes from atmosphere and light, not from reshaping the body, pregnant form exactly as it is within heavenly light, form is sacred',
        'enhance atmospheric effects — boost fog glow, brighten rim light, add slight highlight bloom for ethereal quality, raise shadows for airy feel, but every skin detail remains real beneath the atmosphere',
      ],
      styling: {
        subtle: 'Simple light-colored flowing clothing, natural loose hair catching backlight, own meaningful jewelry, bare face lit by ethereal light, natural beauty in supernatural setting',
        balanced: 'Flowing white or cream dress with movement in fabric, simple gold jewelry (thin chain, small pendant), hair loose and flowing to catch backlight halo, natural luminous makeup (dewy base, soft highlight, clear gloss), bare feet for earth connection',
        intense: 'Full ethereal maternity editorial — layers of flowing sheer white chiffon or tulle creating textile atmosphere around body (veil, train, draped layers), delicate gold jewelry catching rim light (fine chain, small meaningful charm), luminous makeup (glowing dewy skin, soft highlight on high points, petal-pink lip), professionally styled flowing hair designed for backlight halo and movement, complete heavenly-mother editorial transformation',
      },
    },
  ],

  // =========================================================================
  // DEFAULT — Versatile professional warmth, adaptable to any context
  // =========================================================================
  DEFAULT: [
    {
      name: 'The Clean Portrait',
      background: [
        'neutral mid-gray seamless paper backdrop, no visual distractions, subject isolated by simplicity',
        'soft white wall with subtle shadow gradient, clean and minimal, universally appropriate',
        'warm beige textured wall — plaster or painted brick — providing subtle tactile interest without competing',
      ],
      lighting: [
        'classic three-point setup — key from camera-left at 45 degrees with softbox, fill from camera-right at 1:3 ratio, hair light from above-behind',
        'large window light from camera-right, white reflector fill from opposite side, natural and approachable, single-source simplicity',
        'ring light on camera axis for flat even illumination, supplemented by overhead hair light for separation, clean and modern',
      ],
      shadows: [
        'gentle loop shadow on nose from 45-degree key, soft edge, fill at 50%, controlled and professional',
        'window light shadow with reflector fill, soft gradient from lit to shadow side, natural and flattering',
        'minimal shadow from frontal ring light, near-flat with slight hair-light modeling, clean and even',
      ],
      colors: [
        'neutral background with warm skin tone as dominant color, clothing in complementary neutral, zero color competition',
        'warm white wall with daylight color temperature, natural skin warmth, subdued clothing tones, honest color',
        'beige warmth with skin harmony, earth-toned clothing, minimal color palette, cohesive and calm',
      ],
      bokeh: [
        'no bokeh — seamless background has no depth detail, focus at f/5.6 with full sharpness, clean isolation through tone',
        'sharp wall texture at f/5, subtle shadow gradient visible, simple but not flat',
        'sharp textured wall at f/5.6, plaster or brick detail visible adding subtle interest without distraction',
      ],
      expression: [
        'versatile professional warmth — genuine Duchenne smile at moderate intensity, orbicularis oculi gently engaged, zygomaticus at 40%, approachable and trustworthy',
        'adaptable approachable confidence — slight closed-mouth smile, eyes bright and direct, brow relaxed, chin level, can be used anywhere',
        'neutral versatility — pleasant resting expression, no strong emotion, levator palpebrae naturally open, slight upturn of mouth corners, ready for any context',
      ],
      pose: [
        'head and shoulders framing, body angled 25 degrees, face to camera, classic portrait crop, universally applicable',
        'three-quarter bust with arms crossed loosely below frame, shoulders visible and relaxed, confident but not aggressive',
        'standing with hands clasped at waist level, elbows slightly out, body open to camera, formal yet comfortable',
      ],
      action: [
        'no specific action — stillness and presence, the subject simply exists well in the frame',
        'slight head tilt initiated mid-shot, conveying approachability, subtle movement frozen naturally',
        'adjusting sleeve or collar with one hand, small grooming gesture adding naturalness to posed frame',
      ],
      retouching: [
        'preserve all natural skin texture, remove only active temporary blemishes, keep pores, lines, and all permanent features',
        'correct only white balance errors from mixed lighting, zero skin smoothing, zero liquify, honest representation',
        'minimal — remove only camera sensor dust and stray clothing lint, face and skin completely untouched',
      ],
      styling: {
        subtle: 'Current outfit with clean fit, natural grooming, no accessories added',
        balanced: 'Simple well-fitted outfit in neutral tones, classic watch, minimal earrings, fresh natural makeup (even base, groomed brows, nude lip), neatly styled versatile hair',
        intense: 'Refined elegant outfit with visible quality, quality timepiece, coordinated subtle jewelry, editorial-polished makeup (defined contour, sculpted brows, statement lip or eye), salon-finished hair',
      },
    },
    {
      name: 'The Urban Neutral',
      background: [
        'clean city sidewalk with neutral building facade, muted signage, urban context without visual noise',
        'parking structure open level with concrete columns and city view, geometric and urban, neutral environment',
        'brick alley with even light, no graffiti or clutter, warm brick texture providing urban warmth',
      ],
      lighting: [
        'open shade from building overhang, bright sky providing fill, even and flattering urban daylight',
        'parking structure overhead shade with open-side directional light, architectural light modulation',
        'alley bounce light from opposite brick wall, warm reflected fill, gentle directional from sky overhead',
      ],
      shadows: [
        'open shade shadow — very soft, minimal modeling, even daylight quality, universally flattering',
        'architectural shade with directional component, moderate modeling, face sculpted by building geometry',
        'brick bounce fill reducing shadow contrast, warm-toned shadow areas, gentle and inviting',
      ],
      colors: [
        'urban neutral — concrete gray, muted signage, clothing as the color statement, city as clean backdrop',
        'parking concrete gray with city view colors in distance, neutral foreground with colorful background depth',
        'warm brick red-brown with mortar gray, skin warmth harmonizing with brick, earth-urban palette',
      ],
      bokeh: [
        'sharp urban scene at f/5.6, building and sidewalk in focus, city context visible, environmental portrait',
        'sharp parking structure at f/6.3, concrete columns providing leading lines, city view sharp in distance',
        'sharp brick alley at f/5.6, texture and depth visible, urban character fully present',
      ],
      expression: [
        'urban ease — relaxed natural smile, city comfort visible in face, no posing performance, genuine at-home-in-the-city expression',
        'street confidence — direct gaze with mild squinch, closed-mouth strength, jaw relaxed, urban self-assurance without aggression',
        'contemplative urban moment — eyes soft, looking slightly past camera, gentle introspective expression, caught in thought on a city walk',
      ],
      pose: [
        'walking toward camera mid-stride, natural arm swing, relaxed shoulders, candid-style urban walk',
        'leaning one shoulder against column, body angled to camera, one hand in pocket, casual urban lean',
        'standing with feet shoulder-width, hands at sides or clasped behind back, facing camera, simple and direct',
      ],
      action: [
        'checking phone while walking, looking up at camera mid-check, modern urban multi-tasking caught',
        'adjusting bag strap on shoulder with one hand, other hand holding coffee cup, morning commuter gesture',
        'hailing or waving with one hand, other at side, friendly urban greeting, approachable gesture',
      ],
      retouching: [
        'keep city-day skin as-is — oil, sun, wind effects all stay, remove only obvious temporary blemishes',
        'correct only if building reflection creates unnatural color cast on skin, otherwise zero intervention',
        'preserve urban-light quality on skin, keep all features, remove only camera artifacts not skin features',
      ],
      styling: {
        subtle: 'Clean city-appropriate outfit, natural urban skin, no accessories added',
        balanced: 'Smart casual city outfit, simple watch, small hoop or stud earrings, fresh urban makeup (matte base, clean brows, tinted lip), casually styled city hair',
        intense: 'Elevated city look (designer casual, premium outerwear), quality sunglasses, layered minimal jewelry, polished urban makeup (contoured base, defined eye, warm lip), salon-styled street-ready hair',
      },
    },
    {
      name: 'The Natural Light Window',
      background: [
        'plain white wall beside large window, simple interior with no competing elements, window frame as compositional element',
        'neutral curtain with window behind subject, backlight silhouette potential, simple domestic setting',
        'home office or living room wall with single window, real lived-in space, authentic and relatable',
      ],
      lighting: [
        'large window key light from 90 degrees camera-left, white wall bounce fill at 40%, classic single-window portrait light',
        'backlighting from window behind subject, translucent curtain diffusing light, face lit by bounce from camera-side wall',
        'corner window providing wrap-around light from two directions, gentle cross-light, naturally dimensional',
      ],
      shadows: [
        'window shadow with wall bounce — medium contrast, defined shadow side with good detail, classic indoor portrait quality',
        'backlight shadow — face side predominantly shadow with bright rim, gentle fill from room, moody but visible',
        'corner window cross-shadow — minimal shadow from dual light direction, face evenly lit with subtle modeling, forgiving',
      ],
      colors: [
        'white wall with daylight tones, clean and neutral, skin warmth centered, simple honest palette',
        'curtain neutral with backlight glow, warm-cool contrast between window light and room ambient, subtle temperature play',
        'lived-in room tones — whatever the real room looks like, authentic interior colors, relatable domestic palette',
      ],
      bokeh: [
        'sharp wall and window frame at f/5, simple environment fully visible, compositional context intact',
        'sharp curtain texture at f/4.5, backlight glow visible through fabric, luminous backdrop',
        'sharp room at f/5, real interior visible, authentic domestic environment, no blur',
      ],
      expression: [
        'window-light warmth — soft genuine smile illuminated by natural light, orbicularis oculi creating gentle crinkle, peaceful and real',
        'backlit mystery — face partially shadowed, expression conveyed through visible features, eyes bright catching window rim light, intriguing',
        'at-home authenticity — comfortable natural expression, no performance, whatever the face does when relaxed and at ease, genuine rest state',
      ],
      pose: [
        'seated on chair or stool beside window, body angled 45 degrees, face turned to window light, classic portrait positioning',
        'standing with back partially to window, face turned toward camera, backlit hair creating halo, three-quarter view',
        'leaning on windowsill with forearms, looking out window then turning to camera, caught in transition between worlds',
      ],
      action: [
        'parting curtain with one hand to let light in, other arm at side, revealing the light source, natural gesture',
        'holding a warm drink at chest level with both hands, steam rising, simple comfort gesture by the window',
        'reading or scrolling by window light, looking up at camera mid-activity, caught in a real moment',
      ],
      retouching: [
        'preserve natural window light quality on skin — visible texture, natural shadows, honest illumination, zero smoothing',
        'maintain backlight haze or lens glow naturally, do not remove atmospheric effects of backlighting, keep skin untouched',
        'keep all natural features under forgiving window light, correct only if mixed indoor-outdoor color temperature creates green skin cast',
      ],
      styling: {
        subtle: 'Comfortable home outfit, natural bare or minimal face, no accessories',
        balanced: 'Quality casual top in flattering color, simple necklace, small earrings, soft natural makeup (even-tone base, soft brow, rosy lip), loosely styled natural hair',
        intense: 'Elevated casual elegance (quality fabric, refined silhouette), delicate layered jewelry, editorial natural-light makeup (glowing highlight, warm contour, defined brows, lip color), salon-styled soft waves or sleek look',
      },
    },
    {
      name: 'The Studio Classic',
      background: [
        'medium gray seamless paper with graduated lighting from center, classic studio setup, timeless and formal',
        'dark charcoal muslin backdrop with slight texture variation, low-key portrait potential, dramatic simplicity',
        'warm tan canvas backdrop with painter-style mottled texture, classic portraiture reference, old-world studio feel',
      ],
      lighting: [
        'Rembrandt setup — key from 45-degree camera-left at 60-inch softbox, small triangle of light on far cheek, fill at 1:4 ratio',
        'broad lighting — subject turned away from key light so larger face plane is illuminated, flattering and conventional',
        'short lighting — subject turned toward key so smaller face plane is lit, more dramatic and slimming, face sculpting',
      ],
      shadows: [
        'Rembrandt triangle on far cheek, nose shadow connecting to cheek shadow, classic and defined, fill at 30%',
        'broad shadow on smaller face plane, gentle transition, forgiving of asymmetry, conventional portrait shadow',
        'short shadow on larger face plane, face appearing narrower, more dramatic sculpting, character-building shadow',
      ],
      colors: [
        'gray backdrop neutrality with skin as sole warm element, clothing in complementary cool or warm, formal simplicity',
        'dark charcoal with dramatic light, skin highlights as the brightest element, low-key tonal drama',
        'warm canvas tones harmonizing with skin, golden-hour quality in studio, warm throughout, classic portraiture warmth',
      ],
      bokeh: [
        'no bokeh — seamless paper has no depth information, razor-sharp at f/7.1, focus on facial detail and expression',
        'no bokeh — muslin texture at f/5.6, subtle backdrop variation visible providing visual interest without distraction',
        'no bokeh — canvas mottled texture at f/5.6, painterly quality visible, classic studio backdrop fully rendered',
      ],
      expression: [
        'Rembrandt contemplation — serious but warm, eyes in lit triangle catching light, slight mouth tension from thinking, dignified and real',
        'broad-lit approachability — gentle open smile in flattering light, eyes evenly lit and welcoming, professional warmth',
        'short-lit character — one-sided illumination revealing face structure, expression neutral with strength, angular features emphasized',
      ],
      pose: [
        'classical portrait pose — shoulders at 30 degrees, face turned to three-quarter, chin slightly down, timeless framing',
        'seated with one arm on invisible table edge, other in lap, body angled, formal seated portrait',
        'standing three-quarter with weight on back leg, front shoulder dropped, gentle S-curve, traditional portrait stance',
      ],
      action: [
        'no action — formal portrait stillness, composed and intentional, the subject presents themselves to the camera',
        'slight lean forward as if about to speak, engaged and present, frozen at the edge of conversation',
        'adjusting glasses or touching chin with one hand, thoughtful gesture adding character to formal portrait',
      ],
      retouching: [
        'studio-quality skin preservation — keep all texture visible under controlled light, remove only active blemishes, maintain every pore and line',
        'preserve Rembrandt shadow precisely, do not fill in post, keep the lighting as crafted, skin texture in shadow and highlight',
        'correct only studio-specific issues — hot spots on oily skin by 30%, stray hairs, zero structural retouching',
      ],
      styling: {
        subtle: 'Current outfit adjusted for studio, no accessories added, natural appearance under studio light',
        balanced: 'Classic studio-appropriate outfit (dark top or blazer), simple watch, subtle earrings, clean studio makeup (even base, shaped brows, neutral lip), neatly styled formal hair',
        intense: 'Premium studio attire (designer top, tailored blazer with visible quality), elegant jewelry set, editorial studio makeup (contour makeup, defined brows, rich lip or bold eye), salon-perfect classic hair',
      },
    },
    {
      name: 'The Golden Hour Universal',
      background: [
        'open field with low horizon, golden-hour sun creating long shadows and warm backlight, simple and universal landscape',
        'park path lined with trees, golden light filtering through canopy, accessible and relatable outdoor setting',
        'beach or lakeshore at golden hour, water reflecting warm light, horizon line at lower third, timeless nature setting',
      ],
      lighting: [
        'golden-hour backlight from behind subject, face lit by warm sky fill and golden ground bounce, classic golden-hour portrait',
        'golden light filtering through tree canopy as backlight, face in warm open shade with dappled golden accents',
        'water-reflected golden light from below combined with direct golden-hour sun from side, complex warm wrap-around',
      ],
      shadows: [
        'minimal backlight shadow — face in open shade with warm fill everywhere, golden bounce reducing all contrast, warm and easy',
        'tree-filtered golden shadow — dappled warm pattern, very low contrast, gentle organic light play, forgiving',
        'water-bounce golden shadow — filled from below by warm reflection, virtually shadowless on face, ethereal warmth',
      ],
      colors: [
        'golden-hour universals — warm amber light, golden grass, blue sky gradient, warm skin enhanced by hour, naturally beautiful palette',
        'park golden tones — golden light through green leaves creating warm green, bark brown, path earth, autumn or spring palette',
        'water golden reflection — amber water, golden sky, cool blue in high sky, warm-cool gradient, universally appealing',
      ],
      bokeh: [
        'sharp field at f/5.6, horizon and landscape visible providing scale, golden-hour context fully established',
        'sharp park path at f/5, trees and path visible providing journey narrative, environmental portrait',
        'sharp waterline at f/5.6, water reflection visible, horizon clear, timeless nature backdrop',
      ],
      expression: [
        'golden-hour magic — genuine warm smile enhanced by golden light, Duchenne crinkle from both joy and warm light, eyes glowing, the hour\'s effect on the face',
        'sunset contemplation — gentle expression with eyes catching golden light, slight smile, face at peace in the best light of day',
        'water-reflected glow — eyes bright from below-bounce light, smile genuine and relaxed, face lit from everywhere, universally flattering result',
      ],
      pose: [
        'standing in field with golden backlight, hands in pockets or at sides, body angled to camera, simple and classic',
        'walking on park path toward camera, casual stride, golden light behind, backlit silhouette with face visible, journey pose',
        'sitting at water\'s edge, knees up, arms around knees, face turned to camera, relaxed and present by the water',
      ],
      action: [
        'walking toward camera with sun behind, hand shielding eyes slightly, squinting into golden light, authentic moment',
        'reaching up to touch a golden-lit tree branch, face tilted up to light, connecting with nature, simple beauty',
        'skipping a stone on water or trailing hand in the water, face watching the water then looking up at camera, play and presence',
      ],
      retouching: [
        'keep golden-hour warmth on skin exactly as photographed — this is the reason for shooting at this hour, do not neutralize',
        'preserve golden-light skin glow, keep any lens flare or haze from backlight, atmospheric effects are the magic, zero skin smoothing',
        'maintain water-bounce light quality on skin, keep all golden reflections, correct nothing except camera sensor artifacts',
      ],
      styling: {
        subtle: 'Current casual outfit, natural golden-hour glow on skin as the enhancement, no accessories added',
        balanced: 'Warm-toned casual outfit, simple bracelet, small earrings, minimal golden-hour makeup (warm dewy base, bronzed cheeks, tinted lip), loose styled hair catching golden light',
        intense: 'Premium casual in warm tones, quality sunglasses, layered gold jewelry, polished golden-hour makeup (luminous highlight, warm contour, defined brows, warm lip), salon-styled golden-light-catching waves',
      },
    },
    {
      name: 'The All-Purpose Environmental',
      background: [
        'clean modern cafe interior with natural light, simple furniture, plants, universally relatable third-place setting',
        'public library or bookstore with shelves and reading areas, intellectual but accessible, warm and welcoming',
        'well-maintained city park with bench, pathway, and mature trees, seasons visible, classic outdoor portrait location',
      ],
      lighting: [
        'cafe window light from camera-left, warm and even, supplemented by interior ambient, comfortable and accessible',
        'library overhead with window assist, mixed warm sources, even illumination with reading-quality light, intellectual warmth',
        'open shade under park tree, bright sky fill, even and forgiving, universally flattering outdoor portrait light',
      ],
      shadows: [
        'cafe window shadow — soft, gentle, well-filled by interior ambient, warm-toned throughout, flattering and easy',
        'library mixed-source shadow — multiple soft sources reducing any single shadow dominance, even and studious',
        'park open shade — virtually shadowless from sky fill, bright and even, some gentle modeling from tree-filtered light',
      ],
      colors: [
        'cafe palette — warm wood, green plants, white ceramic, natural fabrics, warm daylight, accessible and inviting',
        'library palette — book spine colors, dark wood, warm lighting, carpet neutrals, brass fixtures, knowledge warmth',
        'park palette — seasonal greens or autumn colors, pathway stone, bench wood, sky blue, nature\'s neutral stage',
      ],
      bokeh: [
        'sharp cafe at f/5, interior design and plants visible, third-place context clear, relatable environment',
        'sharp library at f/5.6, book titles and shelves legible, intellectual context preserved, no blur',
        'sharp park at f/5.6, trees and path visible, seasonal environment complete, classic outdoor portrait',
      ],
      expression: [
        'universal approachability — moderate genuine smile with balanced Duchenne engagement, eyes warm and direct, the expression that works for any use case',
        'intellectual warmth — slight interested smile, eyes bright and curious, head tilted 5 degrees, face of someone engaged in conversation',
        'outdoor relaxation — easy natural smile, eyes slightly squinted from bright conditions, face relaxed and unguarded, real and relatable',
      ],
      pose: [
        'seated at cafe table, one hand around coffee cup, other on table, body open to camera, universal seated portrait',
        'standing beside bookshelf with one hand on shelf, body angled, face to camera, intellectual environmental portrait',
        'sitting on park bench, arms along backrest, legs crossed at ankle, body open and relaxed, classic park portrait',
      ],
      action: [
        'lifting coffee cup for a sip, pausing mid-lift to look at camera, simple universal gesture of daily life',
        'pulling a book from shelf with one hand, turning to camera with discovery expression, curious moment',
        'throwing head back in genuine laugh at something off-camera, hands on bench, full authentic amusement',
      ],
      retouching: [
        'minimal intervention — correct only extreme color cast from venue lighting, keep all natural skin features, versatile result',
        'preserve venue lighting character on skin, keep all texture and features, remove only dust and temporary blemishes',
        'zero smoothing, keep outdoor light quality honest, preserve squint lines from brightness, authentic and relatable final image',
      ],
      styling: {
        subtle: 'Clean everyday outfit, natural appearance, no accessories added',
        balanced: 'Versatile smart-casual outfit, simple watch, minimal stud earrings, fresh adaptable makeup (clean base, groomed brows, natural lip), styled everyday hair',
        intense: 'Polished everyday elegance (premium casual, quality accessories), refined watch, coordinated jewelry, editorial everyday makeup (even-tone base, soft contour, defined brows, warm lip), salon-quality styled hair',
      },
    },
  ],

};
