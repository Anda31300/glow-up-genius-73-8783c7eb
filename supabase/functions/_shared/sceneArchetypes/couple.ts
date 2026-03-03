import type { SceneArchetype } from '../creativeZoneSystem.ts';

export const COUPLE_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // =========================================================================
  // DATING — Romantic tension, first sparks, intimate discovery
  // =========================================================================
  DATING: [
    {
      name: 'The Candlelit Confession',
      background: [
        'intimate bistro table for two with exposed brick wall, flickering tealight candles, wine glasses half-full',
        'dimly lit speakeasy corner booth with tufted velvet seating and brass wall sconces',
        'rooftop restaurant terrace at dusk with string lights overhead and city skyline beyond railing',
      ],
      lighting: [
        'warm candlelight from below-center at 2700K, supplemented by ambient wall sconces at low intensity',
        'single pendant Edison bulb overhead at 2400K creating warm pool of light on table, dim surroundings',
        'mixed ambient: warm string lights above at 3000K with residual blue-hour skylight from camera-left',
      ],
      shadows: [
        'upward candlelight shadows under brow ridge and cheekbones, soft and warm, flattering on both faces',
        'overhead pendant creating gentle shadow under nose and chin, shadow side of faces at 2:1 ratio',
        'mixed direction shadows from multiple string lights, very soft modeling, no harsh edges on either subject',
      ],
      colors: [
        'warm amber and burgundy palette, deep reds from wine, golden skin tones, dark wood textures',
        'rich mahogany and copper tones, teal velvet accent, warm highlight on skin from candlelight',
        'twilight blue-orange gradient in sky, warm tungsten on subjects, muted earth tones on table setting',
      ],
      bokeh: [
        'sharp on both subjects and table setting, background brick texture visible at f/5.6',
        'environment in focus at f/6.3, speakeasy details legible, leather texture and brass visible',
        'full scene sharpness at f/7.1, string lights rendered as small starbursts, cityscape sharp',
      ],
      expression: [
        'mutual Duchenne smile — orbicularis oculi contracted around both sets of eyes creating genuine crow\'s feet, zygomaticus major pulling lip corners upward, both subjects\' gazes locked on each other',
        'intimate listening expression — one subject speaks with relaxed open mouth and animated brow, other shows attentive micro-smile with levator labii superioris barely engaged, eyes narrowed in focused interest',
        'shared laughter peak — both subjects showing full Duchenne activation, nasolabial folds deepened, orbicularis oculi fully engaged, one subject\'s head tilted back slightly in abandon',
      ],
      pose: [
        'both leaning forward over small table, elbows on surface, faces 40cm apart, shoulders angled toward each other at 25 degrees',
        'one subject seated sideways with arm draped over booth back, other facing forward with chin resting on interlaced fingers, bodies forming V-shape',
        'side by side on terrace bench, one subject turned 45 degrees toward the other, knees touching, upper bodies open toward camera at three-quarter angle',
      ],
      action: [
        'fingers intertwined on tabletop between wine glasses, one thumb gently stroking the other\'s knuckle',
        'one subject tucking a strand of hair behind the other\'s ear with gentle fingertips, free hand on own knee',
        'clinking glasses at chest height with slight lean-in, free hands resting on shared armrest with pinkies overlapping',
      ],
      retouching: [
        'skin texture fully preserved on both subjects — visible pores, natural candlelight warmth on skin, no smoothing, only remove temporary blemishes under 2mm',
        'maintain all expression lines and laugh lines as character, even out only blotchy redness, preserve natural skin sheen from warmth',
        'natural skin with visible texture under warm light, keep freckles and moles, correct white balance for accurate skin tones without removing warm ambiance',
      ],
      styling: {
        subtle: 'current outfits as-worn with natural fit, no added accessories beyond existing, hair naturally styled, fresh clean skin, nails trimmed and groomed, simple and authentic date-night appearance',
        balanced: 'smart date-night attire — fitted shirt or elegant top with refined neckline, quality denim or tailored trousers, understated watch and simple pendant necklace, polished shoes, natural makeup with defined brows and subtle lip color, coordinated but not matching tones',
        intense: 'elevated evening-out glamour — tailored blazer or cocktail dress with quality fabric drape visible, coordinated jewelry set in warm metals complementing candlelight, one subject with statement earrings and defined lash line, other with premium watch and pocket square, rich lip color and contour-highlighted cheekbone highlight, polished leather accessories',
      },
    },
    {
      name: 'The Riverside Stroll',
      background: [
        'cobblestone riverbank promenade at golden hour with stone bridge arches visible in mid-distance, mature plane trees lining the path',
        'wooden boardwalk along a calm river with moored houseboats and willow trees dipping branches into water',
        'urban canal towpath with cast-iron railings, converted warehouse facades reflected in still water',
      ],
      lighting: [
        'golden hour directional sunlight from camera-right at 15-degree elevation, long warm rays skimming across water surface',
        'late afternoon sun filtered through willow canopy creating dappled light patches, overall warm tone at 4500K',
        'overcast soft light with warm break in clouds near horizon, even illumination with subtle directional warmth from camera-left',
      ],
      shadows: [
        'long golden shadows stretching camera-left on cobblestones, soft shadow modeling on subjects at 3:1 ratio, warm fill from stone reflections',
        'broken dappled shadow pattern across both subjects, alternating light and shade, no single dominant shadow direction',
        'minimal shadow under overcast sky, very gentle modeling under jawlines, slight warmth where cloud break illuminates from side',
      ],
      colors: [
        'golden stone and warm amber light, river reflecting peach sky, deep green foliage, complementary blue-hour sky above',
        'muted sage and olive greens, warm wood tones of boardwalk, cool blue-gray water, golden skin highlights',
        'industrial brick terracotta and teal water reflections, iron black accents, warm skin tones against cool environment',
      ],
      bokeh: [
        'full sharpness at f/8 — cobblestones textured, bridge architecture detailed, river surface visible',
        'sharp environment at f/6.3, boardwalk planks and willow bark texture all legible',
        'no bokeh, canal details and warehouse facades fully rendered at f/7.1, water reflections crisp',
      ],
      expression: [
        'relaxed walking conversation — both subjects showing gentle closed-lip smiles with zygomaticus minor engaged, eyes forward then glancing at each other, brows soft and unfurrowed',
        'candid mid-laugh — one subject\'s orbicularis oculi fully crinkled with mouth open showing teeth, other subject watching with warm Duchenne smile and slight head tilt of affection',
        'serene shared silence — both subjects with relaxed jaw, masseter unclenched, soft gaze ahead, levator labii superioris creating subtle contented expression, natural resting warmth in eyes',
      ],
      pose: [
        'walking in stride, bodies 20cm apart, inside shoulders slightly dropped toward each other, matched pace with near-feet synchronized',
        'paused mid-walk, one subject turned to face the other, hips still pointed forward creating natural twist, other subject half-turned in response',
        'leaning together on railing overlooking water, shoulders touching, both facing forward with slight inward lean, shot from three-quarter angle',
      ],
      action: [
        'holding hands at natural arm-swing height between them, fingers loosely interlaced, walking pace casual',
        'one subject pointing at something across the river with extended arm, other subject following the gesture with gaze, inside hands clasped at hip level',
        'one subject wrapping arm around the other\'s waist while both rest forearms on railing, shared gaze toward the water',
      ],
      retouching: [
        'natural outdoor skin — preserve sun-warmth flush on cheeks, visible pores, wind-tousled hair texture, remove nothing except sensor dust',
        'maintain all skin texture including fine lines from squinting in sunlight, keep natural highlights on nose and cheekbones',
        'preserve natural skin imperfections, keep authentic wind-blown hair strands, only correct lens flare artifacts if distracting',
      ],
      styling: {
        subtle: 'casual riverside walk attire — comfortable tee or light sweater, jeans or chinos, clean sneakers or flats, sunglasses on head, no added jewelry, windswept natural hair, zero makeup or sunscreen-only face',
        balanced: 'smart-casual stroll look — quality cotton button-down or Breton stripe, tailored casual pants, leather belt and clean leather shoes, simple watch and thin bracelet, hair naturally styled, light natural makeup with SPF tinted moisturizer and groomed brows',
        intense: 'polished outdoor date — linen blazer or structured jacket layered over quality basics, tailored trousers or elegant midi skirt, quality sunglasses on face, coordinated leather accessories (bag, belt, shoes), delicate layered gold necklaces, refined natural makeup with sun-kissed bronzer and defined lash, the couple that elevates a walk into an event',
      },
    },
    {
      name: 'The Bookshop Encounter',
      background: [
        'narrow aisle of an independent bookshop with floor-to-ceiling wooden shelves, warm overhead track lighting, stacked books on every surface',
        'cozy reading nook in a vintage bookstore with worn leather armchair, stained glass window casting colored light patches',
        'second-hand bookshop entrance with glass door, books displayed in window, exposed wooden floor worn smooth',
      ],
      lighting: [
        'overhead warm track lighting at 3200K from slightly behind subjects, supplemented by window daylight from shop front at 5600K',
        'stained glass window light projecting warm colored patches at 4000K equivalent, dim ambient from wall sconces',
        'natural daylight streaming through glass shop door and display window, bright and directional from camera-left, warm interior ambient fill',
      ],
      shadows: [
        'overhead shadow under brows and chin on both subjects, softened by daylight fill from shop windows, ratio 2.5:1',
        'colored shadow patches from stained glass, soft and diffused, gentle modeling on faces from mixed directional sources',
        'natural window light creating classic loop shadow on subjects\' noses, fill from warm interior bouncing off book spines',
      ],
      colors: [
        'warm cream and brown book spines, aged paper yellows, dark walnut shelving, rich leather accents, warm tungsten highlights on skin',
        'jewel-tone colored light from stained glass — ruby, emerald, amber — against dark wood and cream pages',
        'natural daylight palette inside warm interior, ivory and tan book pages, dark green and burgundy cloth covers, golden wood floor',
      ],
      bokeh: [
        'sharp environment at f/5.6, book spines legible in near background, further shelves showing texture without full title readability',
        'no bokeh at f/7.1, full nook detail visible including leather chair grain and stained glass pattern',
        'scene sharp at f/6.3, shop interior detailed, wooden floor grain visible, door hardware and book displays clear',
      ],
      expression: [
        'shared intellectual excitement — both subjects with raised brows (frontalis engaged), eyes wide with genuine interest, slight open-mouth smile showing upper teeth, gazes directed at a shared book',
        'quiet conspiratorial amusement — matching asymmetric smiles with one lip corner higher (unilateral zygomaticus major), narrowed eyes exchanging a private joke, slight nose crinkle (nasalis) on one subject',
        'focused absorption — one subject reading aloud with relaxed open mouth and animated brow, other watching the reader\'s face with softened gaze, levator palpebrae slightly relaxed creating warm heavy-lidded look',
      ],
      pose: [
        'standing close in narrow aisle facing each other, one subject holding open book between them, shoulders parallel to shelves, heads both tilted down toward pages then looking up at each other',
        'one subject seated in armchair with book on lap, other perched on chair arm leaning in, upper bodies close, shot from slightly above eye level',
        'both standing at shop counter, side by side with hips touching, one leaning across the other to reach a book on the counter, natural overlapping of personal space',
      ],
      action: [
        'one subject turning a page while the other points at a specific passage, four hands near the open book, index finger hovering over text',
        'one subject reading a passage aloud with book held at chest height, other subject resting chin on the reader\'s shoulder to follow along',
        'both reaching for the same book on a high shelf simultaneously, hands meeting on the spine, turning to look at each other in amused surprise',
      ],
      retouching: [
        'preserve full skin texture on both subjects, maintain reading glasses reflections if present, keep natural indoor skin tone without adding warmth beyond the ambient light',
        'no skin smoothing, preserve all pores and fine lines, keep natural under-eye tones from indoor lighting, remove only dust spots',
        'maintain authentic skin texture with visible imperfections, preserve the natural mixed-lighting skin color, keep all character lines',
      ],
      styling: {
        subtle: 'bookshop-browsing casual — comfortable sweater or cardigan, reading glasses if worn, simple jeans and flat shoes, tote bag with personal items, no special effort, authentic intellectual-date look',
        balanced: 'literary-chic date — quality knit turtleneck or oxford shirt, fitted wool trousers or corduroy, leather-strap watch, small stud earrings, clean suede shoes or ankle boots, reading glasses as accessory, natural makeup with warm lip and defined brow',
        intense: 'curated cultural-date polish — cashmere roll-neck or silk blouse with visible quality, tailored wide-leg trousers or structured skirt, premium frames (clear or reading), statement brooch or architectural earrings, quality leather bag and shoes in cognac or oxblood, sophisticated makeup with berry lip and intellectual warmth',
      },
    },
    {
      name: 'The Farmers Market Morning',
      background: [
        'open-air farmers market with canvas awning stalls, wooden crates of colorful produce, bunches of fresh flowers in galvanized buckets',
        'Saturday morning market square with stone fountain center, vendor tents in rows, cobblestone ground scattered with fallen petals',
        'covered market hall with iron and glass roof, long vendor tables with artisan bread and cheese displays, morning crowd in soft focus',
      ],
      lighting: [
        'bright morning sun at 30-degree elevation from camera-right, filtered through canvas awnings creating warm diffused light at 5200K',
        'open shade from market square buildings with overhead sun, even illumination on subjects, warm reflected light bouncing from stone pavement',
        'filtered daylight through glass-and-iron roof structure creating geometric light patterns, bright and airy at 5600K',
      ],
      shadows: [
        'awning-diffused shadows, soft and warm, gentle modeling on faces at 2:1 ratio, ground shadows minimal under diffusion',
        'open shade producing very soft shadows under chin and brows, near-flat with subtle directional cue from camera-right building bounce',
        'geometric shadow patterns from iron roof beams, alternating light bands across subjects, overall bright and open',
      ],
      colors: [
        'vivid market produce — red tomatoes, orange carrots, purple aubergines — against neutral canvas and warm wood, subjects\' skin tones natural and warm',
        'stone gray and market-tent white with bursts of flower color — sunflower yellow, lavender purple, peony pink — warm cobblestone underfoot',
        'warm bread crust golds and cheese pale yellows, white vendor aprons, iron gray structure, subjects pop against muted market background',
      ],
      bokeh: [
        'full sharpness at f/8, produce textures visible, awning fabric weave detailed, entire market scene contextual',
        'environment sharp at f/7.1, fountain detail visible, vendor stalls providing full market context',
        'no bokeh, market hall architecture and vendor displays fully rendered at f/6.3, roof structure geometric detail visible',
      ],
      expression: [
        'joyful discovery — both subjects with bright Duchenne smiles, orbicularis oculi creating natural eye crinkles, gazes directed at a market find between them, cheeks raised high',
        'playful tasting moment — one subject offering food to the other with raised brow (frontalis) and expectant smile, other subject opening mouth with amused anticipation, eyes locked on each other',
        'easy morning contentment — soft closed-lip smiles on both faces, zygomaticus minor gently engaged, relaxed brow and jaw, natural warmth in eyes from morning light',
      ],
      pose: [
        'walking side by side through market aisle, one subject carrying a canvas tote bag on near shoulder, other holding a bouquet of flowers at waist level, bodies angled slightly toward each other',
        'standing at a vendor stall, one subject behind the other with chin on shoulder, both facing the display, front subject leaning back slightly into embrace',
        'face to face between market stalls, one subject holding up a piece of fruit between them at eye level, close enough for intimate conversation, natural three-quarter angle to camera',
      ],
      action: [
        'one subject selecting a peach from a wooden crate while the other smells a bunch of fresh basil, occasional glances at each other between sensory discoveries',
        'one subject feeding a sample of artisan cheese to the other from fingertips, free hand cupped underneath to catch crumbs, shared eye contact during the moment',
        'both subjects arranging flowers together from a bucket into a brown paper wrap, four hands working together, bumping fingers and exchanging smiles',
      ],
      retouching: [
        'preserve natural morning skin — slight dewy quality from walking outdoors, visible pores, keep any sun freckles, remove nothing except camera artifacts',
        'maintain authentic outdoor skin texture, keep wind-flush on cheeks, preserve morning light warmth on skin naturally, no tone evening',
        'full skin texture preservation, keep natural shine and imperfections, preserve the bright morning light quality on skin without artificial enhancement',
      ],
      styling: {
        subtle: 'weekend morning casual — light cotton tee or tank, comfortable shorts or casual dress, sandals or clean sneakers, canvas tote for market finds, sunglasses on head, no jewelry beyond existing, fresh-faced natural look',
        balanced: 'market-date polish — linen shirt or breezy printed blouse, tailored casual shorts or midi skirt, woven belt, straw hat or clean baseball cap, small gold hoops, leather sandals, natural makeup with SPF glow and tinted lip balm, coordinated earth tones',
        intense: 'curated weekend editorial — premium linen set or structured sundress with quality fabric drape, artisan leather market bag, woven espadrille wedges, layered gold chains and statement sunglasses, fresh flower tucked behind ear, dewy sun-kissed makeup with natural highlight and coral lip, the couple that makes the market their runway',
      },
    },
    {
      name: 'The Jazz Club Rendezvous',
      background: [
        'intimate jazz club interior with low stage, upright bass and piano visible, exposed brick walls with concert posters, small round tables with red-shaded lamps',
        'moody basement jazz bar with arched stone ceiling, mahogany bar counter, rows of amber-lit spirit bottles, brass instruments on wall hooks',
        'corner booth of a jazz lounge with blue velvet curtains, vintage microphone on nearby stand, art deco wall sconces casting warm pools',
      ],
      lighting: [
        'warm red-shaded table lamp from below-center at 2600K plus cool blue stage wash from camera-left creating complementary split',
        'amber backbar bottle glow at 2800K providing warm rim light, overhead spot at 3200K on subjects, dim overall ambiance',
        'art deco sconce side-lighting from camera-right at 2900K, blue velvet reflecting cool fill from surroundings, moody contrast',
      ],
      shadows: [
        'red-tinted upward fill shadows mixed with cooler overhead key, complex dual-shadow on faces, overall moody ratio at 3:1',
        'dramatic rim-lit edges from backbar amber, overhead spot creating defined shadow under nose and jawline, shadow side richly dark',
        'side-lit sconce shadows casting across faces at 45 degrees, shadow side filled by ambient at 25%, strong directional modeling',
      ],
      colors: [
        'deep reds and warm ambers from table lamps, cool blue stage wash as accent, brick earth tones, brass golden reflections, skin tones warm and saturated',
        'amber and mahogany warmth, spirit bottle ambers and greens, brass instrument gold, cool shadows with blue undertones',
        'royal blue velvet and warm gold sconce light, art deco chrome accents, muted burgundy curtain edges, warm skin against cool surroundings',
      ],
      bokeh: [
        'sharp environment at f/5.6, stage instruments identifiable, brick texture visible, table lamp details rendered',
        'full sharpness at f/6.3, bar bottles legible, brass instruments on wall detailed, stone arch texture clear',
        'no bokeh at f/7.1, velvet curtain folds textured, microphone stand detailed, sconce metalwork visible',
      ],
      expression: [
        'absorbed in music together — both subjects with eyes half-closed (orbicularis oculi gently contracted), slight contented smiles with levator anguli oris engaged, swaying micro-movements suggested in relaxed jaw and neck',
        'whispered exchange between songs — one subject leaning to the other\'s ear with lips parted in speech, listener showing amused smile with risorius pulling lip corner sideways, eyes bright under low lashes',
        'synchronized reaction to a solo — both subjects with raised eyebrows (frontalis) and open-mouth appreciation smiles, one subject\'s hand on chest in spontaneous delight, matched expressions of wonder',
      ],
      pose: [
        'seated at round table, chairs pulled close, one subject\'s arm along the back of the other\'s chair, both facing stage but heads turned 20 degrees toward each other, shot from across the table',
        'at the bar on adjacent stools, knees interlocked, one subject leaning on elbow facing the other, other turned on stool with back to bar, triangular body composition',
        'booth seating, one subject\'s legs across the other\'s lap, upper bodies close with faces 30cm apart, both angled slightly toward camera for three-quarter view',
      ],
      action: [
        'one subject swirling a cocktail glass gently while the other taps fingers on the table to the rhythm, inside hands resting together on the small table surface',
        'one subject gesturing toward the stage with drink in hand while explaining something about the music, other subject nodding with genuine interest, hand on the speaker\'s forearm',
        'both subjects clapping at the end of a song, hands meeting between claps in a spontaneous clasp, faces turned toward each other in shared appreciation',
      ],
      retouching: [
        'preserve skin texture fully under moody lighting — maintain pores and natural sheen, keep warm color cast from lamps as authentic atmosphere, remove only transient blemishes',
        'no smoothing, keep all character lines enhanced by dramatic side-lighting, preserve natural skin response to warm and cool mixed light sources',
        'maintain authentic low-light skin appearance, keep natural shadows and highlights as they fall, preserve all imperfections, correct only color fringing from mixed sources',
      ],
      styling: {
        subtle: 'jazz-club evening casual — dark fitted jeans and a clean black or navy top, minimal jewelry, comfortable shoes for a night out, hair simply styled, light natural makeup suited to low-light',
        balanced: 'moody evening refinement — silk or satin camisole under a structured blazer, tailored dark trousers, art deco-inspired earrings catching lamplight, quality leather shoes, smokey neutral eye and berry lip, vintage-inspired watch, cocktail-ready without overdressing',
        intense: 'full jazz-night glamour — draped cocktail dress or sharp dark suit with premium fabric sheen, statement vintage jewelry (chandelier earrings, bold cuff bracelet), quality leather clutch, heeled boots or stilettos, deep lip color and defined smokey eye, coordinated couple metals (both gold or both silver), old-Hollywood energy in a modern setting',
      },
    },
    {
      name: 'The Sunset Picnic',
      background: [
        'hillside meadow overlooking a valley at golden hour, wildflowers in foreground, spread blanket with picnic basket and scattered provisions',
        'lakeside grassy bank with calm water reflecting orange sky, picnic spread on plaid blanket, tall reeds framing the edges',
        'vineyard row at sunset with grapevines heavy with fruit on both sides of a central path, blanket spread between rows',
      ],
      lighting: [
        'golden hour backlight from behind subjects at 10-degree elevation, warm rim light at 3500K, face illuminated by warm bounce from blanket and grass',
        'side-lighting from setting sun at camera-right, golden rays across water surface, warm 3800K directional light with open sky fill from camera-left',
        'warm diffused sunset light filtering through grapevine leaves, dappled golden pattern at 3200K, overall warm enveloping glow',
      ],
      shadows: [
        'backlit long shadows stretching toward camera, face shadows filled by warm ground bounce at 3:1 ratio, rim-lit hair creating separation',
        'side-lit shadows falling camera-left, soft transition from lit to shadow side, warm shadow fill from reflected water light',
        'dappled vine-filtered shadows creating organic pattern across blanket and subjects, no harsh single shadow, overall warmth in shadows',
      ],
      colors: [
        'warm golden meadow grass, wildflower purples and yellows, blanket earth tones, orange-pink sky gradient, subjects\' skin glowing warm',
        'lake blue-to-orange reflection gradient, plaid blanket reds and greens, reed silhouettes, golden skin highlights against cool water',
        'vine leaf greens and grape purples, warm earth path between rows, golden light on skin and blanket, sunset peach and amber sky through leaves',
      ],
      bokeh: [
        'sharp environment at f/7.1, wildflower details visible, meadow texture clear, valley landscape detailed in background',
        'full scene sharpness at f/8, water surface texture visible, reed details clear, opposite shore landscape rendered',
        'no bokeh at f/6.3, vine leaves and grape clusters detailed, row perspective sharp to vanishing point',
      ],
      expression: [
        'golden hour bliss — both subjects with full Duchenne smiles, eyes partially squinted from low sun and genuine happiness, orbicularis oculi deeply engaged, warm-flushed cheeks from sun and wine',
        'intimate toast moment — both raising glasses with bright eyes, zygomaticus major pulling wide smiles, one subject with slight nose crinkle (nasalis) from intense happiness, gazes meeting over glass rims',
        'peaceful repose — both subjects with relaxed faces, soft gentle smiles with levator labii superioris lightly active, eyes warm and heavy-lidded from contentment, jaw fully relaxed',
      ],
      pose: [
        'both seated on blanket facing each other, legs extended and overlapping casually, one propped on one hand leaning toward the other, camera at ground level shooting slightly upward',
        'one subject lying on side propped on elbow, other seated cross-legged beside them, upper bodies close and angled toward each other, shot from three-quarter overhead',
        'sitting shoulder to shoulder facing the sunset, one subject\'s head resting on the other\'s shoulder, bodies forming unified silhouette, shot from behind at 30-degree angle to show profile edges',
      ],
      action: [
        'one subject pouring wine into the other\'s held glass, four hands occupied in the coordinated pour, slight lean toward each other over the basket',
        'feeding each other grapes or cheese — one subject holding food to the other\'s lips with two fingers, receiving subject with open mouth and amused eyes, free hands touching on blanket',
        'one subject placing a wildflower behind the other\'s ear with careful fingertips, receiving subject holding still with eyes closed and serene smile, golden light catching the petals',
      ],
      retouching: [
        'preserve sun-flushed skin completely — warm glow on cheeks and nose from golden light is authentic, keep all pores visible, maintain natural perspiration sheen, no smoothing',
        'keep golden hour warmth on skin as natural, preserve squint lines from low sun, maintain wine-flush if present, remove only sensor artifacts',
        'full texture preservation, keep grass marks on skin if visible, maintain natural golden-hour skin rendering, preserve all character lines deepened by warm side-light',
      ],
      styling: {
        subtle: 'relaxed outdoor picnic wear — cotton sundress or casual linen shirt, comfortable flat sandals, minimal jewelry (simple chain, small studs), hair loose and natural, bare-face or tinted moisturizer only, blanket-ready comfort',
        balanced: 'curated picnic elegance — quality wrap dress or linen button-down with rolled sleeves, tasteful woven hat, delicate gold jewelry (layered chains, thin bracelet), leather sandals, natural sun-kissed makeup with warm cheek color and soft lip, coordinated warm-tone earth palette',
        intense: 'golden-hour picnic editorial — flowing maxi dress or premium linen suit catching the sunset light, statement sunglasses and jewelry (bold pendant catching golden rays, stacked bangles), quality leather picnic accessories, artful windblown styling, luminous golden-hour makeup with highlighted collarbone and warm-toned smokey eye, the couple that turns a picnic into a magazine spread',
      },
    },
  ],

  // =========================================================================
  // WEDDING — Ceremony elegance, vows emotion, celebration joy
  // =========================================================================
  WEDDING: [
    {
      name: 'The Cathedral Vows',
      background: [
        'Gothic cathedral nave with soaring pointed arches, stained glass rose window casting colored light, stone columns receding in perspective',
        'Romanesque church interior with barrel vault ceiling, warm limestone walls, wooden pews flanking a central stone aisle',
        'historic chapel with whitewashed walls, arched windows with clear leaded glass, simple wooden altar adorned with white flowers',
      ],
      lighting: [
        'stained glass window light from camera-right projecting warm colored patches at variable color temperature, ambient cathedral light cool and reverent at 5800K',
        'overhead clerestory window light streaming down at steep angle, warm candle fill from altar at 2800K creating dual-temperature scene',
        'bright clear window light from both sides at 5600K, white walls bouncing soft even fill, warm candle accents on altar at 2400K',
      ],
      shadows: [
        'dramatic cathedral shadows — column shadows creating rhythmic dark bands, subjects lit by colored window light with soft transitions, ratio 4:1 in shadowed areas',
        'steep overhead shadows under brow ridge and chin, candle fill warming shadow side, stone surfaces creating cool reflected fill at 40%',
        'even bilateral window light with minimal shadow modeling, soft shadow under chin only, bright and airy overall with gentle depth cues',
      ],
      colors: [
        'jewel tones from stained glass — ruby red, sapphire blue, emerald green patches on stone gray, subjects in white and dark formal against warm stone',
        'warm limestone gold and candlelight amber against cool shadow blues, white wedding attire glowing in overhead light, dark wood pew accents',
        'clean white and cream palette with green foliage accents, honey-toned wood, clear light preserving natural fabric textures and skin tones',
      ],
      bokeh: [
        'sharp environment at f/7.1, cathedral arch details rendered, stained glass pattern visible, stone texture on columns clear',
        'full sharpness at f/6.3, vault ceiling detail visible, wooden pew carvings identifiable, altar arrangement detailed',
        'no bokeh at f/8, chapel architecture fully rendered, leaded glass panes detailed, floral arrangement textures crisp',
      ],
      expression: [
        'vow exchange intensity — both subjects with glistening eyes (lacrimal gland engagement), trembling lower lips (mentalis activated), brows raised with frontalis in emotional vulnerability, eye contact unwavering',
        'ring placement focus — one subject concentrating with gentle brow furrow (corrugator supercilii at 20%), other watching with full Duchenne smile through welling tears, orbicularis oculi engaged with emotional crinkle',
        'post-vow elation — simultaneous wide smiles with zygomaticus major fully contracted, cheeks high, eyes bright with residual moisture, shared exhale of relief visible in relaxed jaw and shoulders',
      ],
      pose: [
        'facing each other at altar, hands clasped between them at waist height, bodies squared to each other with slight lean-in, shot from side aisle at three-quarter angle',
        'one subject placing ring on the other\'s extended hand, standing 30cm apart, officiant visible behind, camera at eye level from 45 degrees',
        'foreheads touching after vows, hands still clasped, bodies curved toward each other, profiles visible, shot from side with cathedral architecture framing',
      ],
      action: [
        'clasped hands squeezing gently during emotional vow, visible tension in intertwined fingers, one subject\'s thumb stroking the other\'s knuckle',
        'one subject sliding ring onto the other\'s finger with careful two-finger grip, receiving hand slightly trembling, free hands hanging naturally at sides',
        'first kiss as married couple — gentle press of lips, one subject\'s hand rising to cup the other\'s face, other\'s hands on partner\'s waist pulling closer',
      ],
      retouching: [
        'preserve emotional skin response — tear tracks, flushed cheeks, reddened nose from crying are authentic ceremony moments, keep all visible, only remove smudged makeup if mascara running excessively',
        'maintain natural skin under cathedral lighting, preserve perspiration sheen from nervous energy, keep all expression lines deepened by emotion, no smoothing',
        'full texture preservation — keep ceremony emotion visible on skin, preserve fabric texture of wedding attire, maintain natural mixed-light skin tones without correction',
      ],
      styling: {
        subtle: 'simple ceremony attire — clean white dress or dark formal suit, minimal accessories (simple band ring, small earrings), natural bridal/groom grooming, hair neatly styled without excessive ornamentation, natural makeup with dewy base and soft lip',
        balanced: 'classic wedding elegance — structured bridal gown or tailored tuxedo with premium fabric sheen, coordinated wedding bands, pearl or diamond studs, delicate hair accessory (simple veil pin or comb), polished dress shoes, soft bridal makeup with rose lip and defined lashes, groom with boutonniere and classic watch',
        intense: 'formal bridal/groom attire with premium fabric sheen visible, coordinated jewelry set (matching metal tones), bride: elegant pearl/diamond earrings and delicate bracelet, soft bridal makeup (dewy base, rose lip, defined lashes, highlighted cheekbone), cathedral-length veil with lace edge, groom: classic watch and cufflinks, boutonniere, polished dress shoes, silk pocket square',
      },
    },
    {
      name: 'The Garden Reception',
      background: [
        'manicured garden reception with white tent canopy, long banquet tables with white linen and crystal, boxwood hedges and rose bushes bordering the lawn',
        'estate garden with stone terrace and balustrade, fountain centerpiece, mature wisteria arbor overhead dripping purple blooms',
        'rustic garden wedding with wooden farm tables under market-string lights, lavender borders, olive trees in terracotta pots',
      ],
      lighting: [
        'late afternoon sun filtering through tent canvas creating warm diffused glow at 4800K, open side of tent allowing directional fill from garden',
        'golden hour light through wisteria creating purple-filtered dappled illumination, open sky bounce from above, warm and romantic',
        'string lights at 2800K overhead creating warm ambient after sunset, residual blue-hour skylight at 7000K providing cool fill and color contrast',
      ],
      shadows: [
        'tent-diffused shadows, very soft modeling on subjects, gentle gradient from lit to shade side, warm consistent temperature throughout',
        'wisteria-dappled shadows with organic shapes, soft edges, warm purple-gold light mix on subjects, no harsh shadow lines',
        'overhead string light creating multiple small soft shadows, no dominant direction, warm pools of light alternating with cool twilight ambient',
      ],
      colors: [
        'white linen and crystal catching warm light, green garden backdrop, rose pinks and ivory, subjects\' attire bright against garden palette',
        'wisteria purple and golden stone, fountain silver-gray, green foliage, soft pink and lavender color harmony with warm skin tones',
        'rustic wood warm brown and lavender purple border, olive tree silver-green, warm string light amber on skin against cool blue-hour sky',
      ],
      bokeh: [
        'sharp environment at f/6.3, table settings detailed, crystal glinting, hedge texture visible, tent structure clear',
        'full sharpness at f/7.1, wisteria blooms detailed, fountain water spray visible, stone balustrade carved detail rendered',
        'no bokeh at f/5.6, string light filaments visible, farm table wood grain detailed, lavender flower spikes individually rendered',
      ],
      expression: [
        'reception joy — both subjects with wide celebratory smiles, orbicularis oculi fully engaged with deep crow\'s feet, zygomaticus major pulling cheeks high, uninhibited happiness with slightly open mouths',
        'first dance intimacy — soft connected smiles, lower faces relaxed, eyes locked with warm heavy-lidded gaze (levator palpebrae relaxed), foreheads nearly touching',
        'cake-cutting mischief — one subject with playful raised eyebrow (unilateral frontalis), crooked grin (asymmetric zygomaticus), other subject with wide-eyed anticipatory laugh, mouth open, corrugator relaxed',
      ],
      pose: [
        'seated at head table side by side, chairs angled 20 degrees toward each other, one subject\'s arm around the other\'s shoulder, both facing guests with open body language, shot from across table',
        'first dance position — one hand on waist, other hands clasped at shoulder height, bodies close with 10cm gap, faces angled toward each other, shot from low angle at 30 degrees',
        'standing at cake table, both hands on shared cake knife, bodies pressed side by side, both bending slightly toward the cake, camera at table height shooting upward',
      ],
      action: [
        'raising champagne flutes in toast, glasses touching at rim height above table center, other hands finding each other below table level, faces turned to acknowledge guests',
        'slow dance mid-turn, one subject spinning the other by raised hand, spinning subject\'s dress or jacket catching motion, stable subject centered and smiling',
        'one subject playfully smearing cake frosting on the other\'s nose tip with index finger, other subject pulling back with surprised laugh, hands on the prankster\'s wrists',
      ],
      retouching: [
        'preserve celebratory flush on both subjects, keep natural perspiration from dancing, maintain all laugh lines, only remove food stains from clothing if explicitly distracting',
        'natural skin under mixed reception lighting, preserve warm glow from exertion, keep all expression wrinkles, no smoothing, maintain fabric texture on formal wear',
        'full texture preservation, keep genuine emotion on skin, preserve cake frosting on nose/chin as playful moment, maintain natural skin under string light warmth',
      ],
      styling: {
        subtle: 'relaxed garden wedding — simple elegant white dress or clean dark suit, fresh flower in lapel or hair, comfortable dancing shoes, minimal jewelry (wedding band, small earrings), natural garden-party makeup, hair loosely styled for outdoor movement',
        balanced: 'classic garden reception elegance — A-line or fitted gown with quality lace or chiffon detail, tailored suit with floral tie or pocket square, coordinated wedding jewelry (pearl set or diamond studs), polished leather shoes, refined bridal makeup with natural glow and soft pink lip, hair styled with fresh flower accent',
        intense: 'full garden-wedding glamour — designer bridal gown with intricate beading or embroidery visible, premium tuxedo with satin lapel, coordinated luxury jewelry set (diamond drop earrings, tennis bracelet, matching cufflinks), champagne-colored heeled sandals, refined bridal makeup with even-tone base and statement lash, elaborate updo with fresh floral crown or jeweled headpiece',
      },
    },
    {
      name: 'The Elopement Cliff',
      background: [
        'dramatic sea cliff edge with ocean 200m below, rugged rock formations and crashing white waves, windswept coastal grass, overcast sky with dramatic cloud breaks',
        'mountain summit plateau above cloud layer, exposed granite with lichen, distant peaks visible through mist gaps, wild heather in purple bloom',
        'desert canyon rim at sunrise, layered red sandstone formations receding in atmospheric perspective, sparse juniper and sage on rocky ground',
      ],
      lighting: [
        'dramatic cloud-break light — single shaft of sunlight through overcast at 5200K illuminating subjects while surroundings remain in cool open shade',
        'above-cloud bright diffused light at 6000K from full sky exposure, no directional shadows, brilliant even illumination with slight warm tint from dawn',
        'early sunrise light from camera-left at 3500K, long horizontal rays catching canyon rim edges, cool pre-dawn fill on shadow side from open eastern sky',
      ],
      shadows: [
        'cloud-break spotlight creating defined shadows on cliff surface around subjects, subjects well-lit with minimal shadow on faces, dramatic environmental contrast',
        'near-shadowless from above-cloud diffusion, very gentle modeling under chin from overhead sky angle, bright and ethereal quality',
        'long sunrise shadows stretching camera-right, warm shadow edge, cool fill at 4:1 ratio, canyon walls creating warm reflected fill from sunlit surfaces',
      ],
      colors: [
        'ocean deep blue and white spray, gray-green cliff grass, slate and charcoal rock, subjects\' attire contrast against dramatic neutral landscape, warm skin under cold wind flush',
        'cloud white and granite gray, heather purple accents, distant blue peaks, above-cloud golden horizon line, wind-pinkened skin against muted landscape',
        'desert reds and oranges — sandstone layers from rust to coral, sage green vegetation, juniper dark green, golden sunrise light on warm-toned rock and skin',
      ],
      bokeh: [
        'full sharpness at f/9, cliff edge detailed, ocean surface texture visible, rock formations rendered with geological detail',
        'no bokeh at f/8, cloud layer texture visible below, distant peak detail maintained, granite surface lichen and crystal visible',
        'sharp environment at f/8, canyon layer colors and textures distinct, individual juniper branches visible, rock surface detailed',
      ],
      expression: [
        'raw emotional intensity — both subjects with tears streaming (lacrimal overflow), smiling through tears with Duchenne activation despite emotional overwhelm, wind pushing hair across faces partially, authentic unposed emotion',
        'exhilarated freedom — wide open-mouth laughs, heads tilted back slightly, orbicularis oculi crinkled tight, wind-flushed cheeks with high color, uninhibited joy at altitude',
        'solemn private vow — intense focused eye contact, lips slightly parted in mid-word, brows raised in vulnerability (frontalis), chin slightly trembling (mentalis), wind carrying words away',
      ],
      pose: [
        'standing at cliff edge facing each other, wind pressing clothes and hair toward camera, hands tightly clasped between them, bodies leaning slightly into each other against the wind, shot from behind at 30 degrees with ocean backdrop',
        'one subject lifting the other in embrace at summit, lifted subject\'s arms around the lifter\'s neck, feet off ground, bodies pressed close, shot with cloud sea below and peaks behind',
        'sitting together on canyon rim edge, legs dangling over void, one subject\'s arm around the other\'s waist, free hands clasped in their lap, shot from side with canyon depth visible',
      ],
      action: [
        'exchanging self-written vows read from a handwritten note card, wind fluttering the paper, reader holding it with both hands while other subject steadies it with one hand from underneath, shared battle against elements',
        'running together along the ridgeline hand in hand, mid-stride with one foot each off the ground, formal attire billowing in wind, dynamic forward movement captured mid-step',
        'one subject wrapping a shawl or jacket around the other\'s shoulders against the cold wind, caring gesture with both hands adjusting the fabric at the collar, receiving subject looking up with grateful warmth',
      ],
      retouching: [
        'preserve all weather effects — wind-reddened cheeks and nose, tear tracks mixed with wind-tears, disheveled wind-blown hair, cold-pinkened fingertips, raw and authentic atmosphere',
        'no smoothing, keep wind-chapped lip texture, preserve altitude flush on both subjects, maintain goosebumps if visible, keep all environmental skin reactions',
        'full preservation of elements exposure — preserve sunburn beginning, windswept appearance, authentic outdoor skin, remove nothing, this is meant to look real and raw',
      ],
      styling: {
        subtle: 'stripped-back elopement attire — simple flowing white dress or clean dark suit, practical boots or sturdy shoes for terrain, wind-resistant hair styling, minimal jewelry (wedding band only), natural weather-proof makeup, shawl or wrap for warmth',
        balanced: 'romantic elopement elegance — elegant midi or tea-length dress moving in wind, tailored suit with quality wool, coordinated simple jewelry (band plus small earrings), sturdy but polished boots, natural bridal makeup designed for outdoor elements, hair partially pinned against wind with flowing sections',
        intense: 'dramatic elopement statement — flowing cathedral-train gown billowing in cliff wind, tailored three-piece suit with quality fabric, dramatic veil catching wind like a sail, statement jewelry visible against elements (bold earrings, heirloom piece), windproof but glamorous makeup, the visual impact of formal wear against raw wilderness',
      },
    },
    {
      name: 'The Vintage Car Departure',
      background: [
        'classic car (1960s convertible) decorated with trailing tin cans and "Just Married" sign, gravel drive of a country estate with stone gateposts and ivy',
        'vintage Rolls-Royce or Bentley in cream and burgundy parked at church steps, stone church facade with arched doorway, confetti scattered on steps',
        'restored classic Citro\u00ebn DS in pearl white at a tree-lined avenue, autumn-colored canopy forming a tunnel, golden leaves on the road',
      ],
      lighting: [
        'late afternoon directional sun from camera-left at 4500K, warm light on car chrome and paint, subject faces lit by warm bounce from car hood surface',
        'overcast bright at 5800K providing even illumination, church stone creating warm reflected fill, white car body acting as large reflector bouncing light upward onto faces',
        'filtered autumn canopy light creating golden dappled pattern, warm overall at 4000K through leaves, bright patches and gentle shade alternating',
      ],
      shadows: [
        'gentle directional shadows from afternoon sun, car body creating geometric shadow on gravel, soft shadow on subjects from nearby gateposts',
        'minimal shadows under overcast, very soft modeling, white car body reducing contrast by filling shadows from below',
        'dappled leaf shadows creating organic pattern on car roof and subjects, varied and natural, no dominant harsh shadow',
      ],
      colors: [
        'classic car chrome silver and paint color against ivy green, gravel warm gray, estate stone honey-toned, subjects\' formal wear bright against warm palette',
        'cream and burgundy car paint, gray stone church, scattered confetti in pastels, white formal attire catching colored confetti reflections',
        'pearl white car against autumn orange-gold-red leaf canopy, warm golden road, green hedgerow borders, vintage chrome accents catching leaf colors',
      ],
      bokeh: [
        'sharp at f/7.1, car details — chrome trim, grille, trailing decoration — fully rendered, estate architecture clear, gravel texture visible',
        'no bokeh at f/6.3, church stone carvings detailed, car badge and trim legible, confetti pieces individually visible on steps',
        'full sharpness at f/7.1, leaf canopy individual leaves visible, car body reflections of autumn colors detailed, road surface textured',
      ],
      expression: [
        'departure excitement — both subjects beaming with full Duchenne smiles, one waving to unseen guests with free hand, other looking at partner with adoring orbicularis oculi engagement, windswept happiness',
        'intimate car moment — one subject looking at the other with soft reverent gaze, slight head tilt, gentle closed-lip smile with levator anguli oris, other subject with eyes on the road ahead but smiling wide',
        'playful getaway energy — matched mischievous grins with risorius pulling lip corners sideways, eyes bright and excited, slightly raised brows (frontalis) with anticipation of adventure',
      ],
      pose: [
        'standing beside open car door, one subject helping the other step in with offered hand, helper\'s other hand on car door frame, getting-in subject with one foot on running board, formal attire arranged carefully',
        'both seated in convertible, one behind wheel with one hand on steering wheel, other arm around passenger, passenger leaning into driver with head on shoulder, shot through passenger side',
        'one subject sitting on car hood casually while the other stands between their knees, arms around neck, intimate close position with car as prop, shot from front-quarter angle',
      ],
      action: [
        'one subject tossing the bouquet backward over shoulder toward unseen crowd while being helped into car by the other, dynamic throwing motion with trailing ribbons',
        'driver turning ignition key while both subjects check rear mirror laughing at trailing tin cans, passenger gripping dashboard in playful mock-alarm',
        'both subjects waving goodbye through rear window of departing car, arms extended, faces turned back with bright smiles, trailing tin cans visible on gravel behind',
      ],
      retouching: [
        'preserve genuine celebration skin — flushed cheeks from excitement, slight perspiration on temples from formal wear, natural makeup state several hours into celebration, keep it authentic',
        'maintain realistic skin texture, preserve any rice or confetti caught in hair, keep natural skin tone under outdoor lighting, no smoothing or evening',
        'full preservation of authentic departure moment — windswept hair from convertible, natural skin, slight makeup wear from long celebration day, keep all real',
      ],
      styling: {
        subtle: 'casual departure look — simple white dress changed from ceremony gown or loosened suit jacket, comfortable flats for driving, wedding band on display, hair let down from ceremony style, natural post-celebration appearance',
        balanced: 'classic departure elegance — ceremony attire with minor changes (veil removed, jacket unbuttoned), quality going-away accessories (leather luggage tag, silk scarf for convertible), wedding jewelry still on, polished shoes, makeup refreshed but naturally worn from celebration hours',
        intense: 'full vintage departure glamour — statement going-away outfit or maintained ceremony attire in full splendor, large vintage sunglasses, silk headscarf for convertible blowing in wind, coordinated vintage-style luggage visible in back seat, full jewelry set catching departure light, lipstick reapplied bold, the cinematic getaway couple',
      },
    },
    {
      name: 'The First Look Reveal',
      background: [
        'hotel suite with floor-to-ceiling window, sheer curtains partially drawn, morning cityscape beyond, elegant furniture pushed to room edges',
        'courtyard garden with stone archway and climbing roses, morning dew on grass, wrought-iron bench to one side, no guests present — private moment',
        'rustic barn interior with weathered wood walls, natural light from open hayloft doors above, wildflower arrangement on a barrel, cross-beams overhead',
      ],
      lighting: [
        'morning window light from camera-right through sheer curtains at 5400K, beautifully diffused and soft, no artificial supplement, gentle directional quality',
        'early morning open shade in courtyard, sky light from above at 6200K, stone walls creating warm reflected fill at 4500K from sun-lit sections',
        'hayloft door light from above and camera-left, dramatic shaft of warm morning sun at 4800K cutting through dim barn interior, dust motes visible in beam',
      ],
      shadows: [
        'sheer curtain-softened window shadow, gradual falloff across subjects, ratio 2:1, gentle shadow side retaining detail, romantic and flattering',
        'open shade minimal shadows with warm reflected fill from sunlit stone, very gentle modeling, soft and even, almost dreamy quality',
        'dramatic barn shaft creating defined light zone, subjects stepping into light, strong ratio 5:1 between lit and shadow areas, shadow side atmospheric rather than lost',
      ],
      colors: [
        'hotel neutral palette — cream walls, white sheer curtains, soft morning sky blues and pinks through window, subjects\' attire the focal color accent',
        'stone warm gray, climbing rose pinks and greens, morning dew silver on grass, wrought-iron black, white attire glowing against warm stone',
        'aged barn wood warm sienna and umber, golden hay tones, wildflower bursts of color, dust mote gold in light shaft, natural rustic palette',
      ],
      bokeh: [
        'sharp at f/5.6, hotel room details visible, cityscape through window contextual, curtain fabric texture rendered',
        'full sharpness at f/6.3, stone archway carving visible, individual rose blooms detailed, bench metalwork clear',
        'no bokeh at f/7.1, barn wood grain detailed, cross-beam joinery visible, wildflower arrangement fully rendered, hay texture clear',
      ],
      expression: [
        'reveal shock — discovering subject with wide eyes (levator palpebrae fully raised), hands covering mouth (orbicularis oris hidden behind palms), brows high (frontalis maximal), tears welling; revealing subject watching the reaction with nervous anticipatory smile, reading every micro-expression',
        'overwhelmed emotion — both subjects with full Duchenne crying-smile combination, orbicularis oculi contracted with tear spillover, zygomaticus major pulling up through trembling, chins dimpling (mentalis), trying to speak through emotion',
        'breathless admiration — one subject slowly circling the other, mouth slightly open in awe, eyes scanning up and down, gentle head shake of disbelief; standing subject with nervous smile, depressor anguli oris fighting zygomaticus creating that trembling-lip vulnerability',
      ],
      pose: [
        'moment of turn — one subject mid-rotation with shoulders at 45 degrees between front and side, other subject three steps away with hands at heart center, frozen in the first beat of revelation, camera capturing both faces',
        'closing distance — both subjects reaching toward each other, arms extended, fingers about to touch, two steps apart, bodies leaning forward with momentum, shot from side to capture the gap between them',
        'collapsed embrace — both subjects wrapped tight, one subject\'s face buried in the other\'s neck, visible subject\'s face showing raw emotion looking upward or eyes-closed, bodies pressed full-length, shot from behind the hidden face',
      ],
      action: [
        'one subject reaching out to touch the other\'s face with trembling fingertips, gently tracing jawline as if confirming reality, other subject closing eyes into the touch with slight lean',
        'both subjects clasping each other\'s hands and pulling close, foreheads pressing together, breathing each other\'s air, hands white-knuckled with emotional grip intensity',
        'one subject spinning slowly in place to show full attire while the other watches with hands clasped at chin in prayer-like gesture of overwhelm, spinning subject looking over shoulder with shy smile',
      ],
      retouching: [
        'preserve every tear, every tremble, every flush — this is the most emotionally raw moment, keep running mascara if present, preserve blotchy emotional redness, maintain trembling-lip texture, zero smoothing',
        'full emotional authenticity — preserve cry-swollen under-eyes, red nose from tears, disrupted makeup from wiping tears, keep all skin responses to intense emotion',
        'maintain all vulnerable skin states — flushed neck and chest from emotion, perspiration from nerves, goosebumps from adrenaline, every pore and imperfection is this moment\'s truth',
      ],
      styling: {
        subtle: 'pre-ceremony preparation attire — robe or getting-ready outfit (button-down shirt, silk robe), hair freshly styled but still pinning in progress, makeup mid-application, bare feet on hotel carpet, ring box nearby, the in-between moment before full transformation',
        balanced: 'ceremony-ready reveal — complete wedding attire freshly put on (gown with all details, suit fully assembled), wedding jewelry in place, shoes on, hair and makeup complete and fresh, the perfected just-finished-getting-ready state before any celebration wear shows',
        intense: 'full first-look perfection — bridal gown with every detail immaculate (train arranged, veil positioned, bustle not yet needed), groom in impeccable three-piece with fresh boutonniere, premium jewelry and accessories all in place, refined fresh makeup and perfect hair before the day begins to weather it, this is the pinnacle moment of wedding presentation',
      },
    },
    {
      name: 'The Dance Floor Euphoria',
      background: [
        'grand ballroom with crystal chandeliers, marble floor reflecting warm light, tall windows with heavy drapes, guests visible at table edges as secondary elements',
        'outdoor dance floor under clear night sky, wooden platform surrounded by lanterns and candles in glass jars, trees strung with fairy lights beyond',
        'converted industrial venue with exposed steel trusses and Edison bulb installations, polished concrete floor, DJ setup with warm uplighting on brick walls',
      ],
      lighting: [
        'crystal chandelier overhead creating thousands of warm point-light sources at 3000K, supplemented by table candles from below, warm enveloping multi-directional glow',
        'lantern and candle warm light from ground level at 2600K, fairy lights in trees at 3200K providing rim light, clear night sky above providing cool contrast',
        'Edison bulb warm ambient at 2700K supplemented by colored uplighting on walls in warm amber, overhead trusses creating geometric light-shadow patterns',
      ],
      shadows: [
        'chandelier multi-source shadows — very soft due to hundreds of points, nearly shadowless on faces, gentle floor reflections adding fill from below',
        'upward candle/lantern shadows mixed with overhead fairy light, atmospheric and complex, soft overall with warm underbelly light reducing under-chin shadow',
        'industrial overhead lighting creating defined shadow bands from trusses, offset by ambient Edison glow, ratio 2:1, warm throughout',
      ],
      colors: [
        'ballroom gold and cream, crystal chandelier prismatic reflections casting rainbow micro-highlights, marble warm gray, warm tungsten dominant palette',
        'warm lantern amber and candle yellow against cool night sky deep blue, fairy light warm white, natural wood platform, green tree silhouettes',
        'industrial exposed brick warm terracotta, steel cool gray, Edison amber, colored uplighting adding warm wash to otherwise neutral palette',
      ],
      bokeh: [
        'sharp environment at f/5.6, chandelier crystal detail visible, marble floor pattern rendered, architectural details clear, guests softly visible at edges',
        'full sharpness at f/6.3, lantern glass jars detailed, fairy light strands visible in trees, dance floor planks textured',
        'no bokeh at f/5.6, truss joinery visible, Edison filaments rendered, brick texture on walls detailed, DJ equipment identifiable',
      ],
      expression: [
        'uninhibited dance joy — both subjects with wide open-mouth laughs, eyes crinkled shut (orbicularis oculi maximal), heads thrown back slightly, completely unselfconscious happiness, perspiration visible on temples',
        'slow dance intimacy — eyes half-closed on both subjects, soft matching smiles with zygomaticus minor gently engaged, foreheads nearly touching, private world within the crowd, breath visible between them in close proximity',
        'dance dip drama — dipped subject with surprised-delighted expression (wide eyes, open mouth smile, hands gripping partner\'s arms), dipping subject with confident controlled smile and steady focused gaze downward at partner',
      ],
      pose: [
        'mid-spin with one subject leading the rotation, extended arms creating dynamic line, spinning subject\'s attire showing motion blur on edges, both bodies connected at hand contact, feet mid-step',
        'close slow-dance embrace, one subject\'s hand on the small of the other\'s back, other pair of hands clasped at shoulder height, bodies in full contact from chest to knee, slight sway angle at 10 degrees',
        'dramatic dip — one subject supporting the other at 45-degree backward lean, supporting arm under upper back, dipped subject\'s back arched naturally, one leg extended, shot from low angle',
      ],
      action: [
        'one subject twirling the other under raised arm, twirling subject mid-rotation with outstretched free hand, hair and attire catching centrifugal motion, supporting subject stable as axis point',
        'both subjects swaying with closed eyes, one subject\'s hand sliding from shoulder to neck in tender escalation of contact, other subject pulling waist-hand tighter in response',
        'one subject pulling the other up from a dip, both laughing at the athleticism required, hands in recovery grip — one on shoulder, one on waist — momentum carrying them into standing embrace',
      ],
      retouching: [
        'preserve dance perspiration — natural shine on foreheads and collarbones from exertion, keep flushed cheeks from activity, maintain slightly disrupted hair from movement, this is celebration energy',
        'keep all slow-dance atmosphere on skin — warm flush from proximity, slight perspiration sheen from emotional intensity, preserve smudged lipstick if present from kisses, real and lived',
        'maintain athletic exertion appearance — visible perspiration, disheveled formal hair, muscles engaged visible through formal wear, preserve authentic physical joy without any polish',
      ],
      styling: {
        subtle: 'hours-into-reception wear — ceremony attire with natural loosening (tie loosened, top button undone, shoes switched to flats), jacket removed for dancing, sleeves rolled, hair falling from updo, makeup naturally worn from celebration, the lived-in beauty of people having the best night',
        balanced: 'reception dance elegance — ceremony attire maintained but showing celebration patina, jewelry still on and catching motion, dancing shoes swapped in, hair partially down in romantic loose sections, makeup touched up but showing genuine enjoyment, the beautiful mid-celebration state',
        intense: 'dance floor spectacle — full reception attire with every element of motion captured (dress fabric swirling, tie flying, jacket tails lifting), all jewelry catching chandelier light in motion, heels still on for the statement, full makeup still impactful under dance floor lighting, the couple that owns the floor',
      },
    },
  ],
  // =========================================================================
  // VACATION — Travel adventure, exotic discovery, shared exploration
  // =========================================================================
  VACATION: [
    {
      name: 'The Mediterranean Balcony',
      background: [
        'whitewashed balcony with blue-painted wooden railings overlooking Aegean Sea, terracotta rooftops cascading below, bougainvillea spilling over edge',
        'stone terrace of a coastal villa with wrought-iron table and chairs, lemon trees in pots, turquoise Mediterranean bay below with distant sailboats',
        'narrow balcony of a seaside hotel with wooden shutters flung open, geranium window boxes, fishing harbor and pastel-painted buildings visible below',
      ],
      lighting: [
        'intense Mediterranean midday sun from above and camera-left at 5800K, white walls acting as massive reflectors creating bright fill from all angles, sea-reflected light from below',
        'late morning sun at 40-degree elevation from camera-right, lemon tree casting dappled shade on terrace, warm 5400K with green-filtered leaf light',
        'morning sun low from camera-left across harbor at 5000K, warm directional light on subjects, cool shadow side filled by blue sky and white building bounce',
      ],
      shadows: [
        'high-sun short shadows softened by white wall bounce, near-flat lighting on faces with gentle shadow under chin and nose, very bright and open',
        'dappled lemon-leaf shadows on terrace and subjects, alternating warm light patches and cool shade, playful and organic pattern',
        'morning directional shadow camera-right, soft transition from lit to shade side, ratio 2.5:1, warm fill from sunlit harbor buildings',
      ],
      colors: [
        'iconic white and blue palette with bougainvillea magenta, terracotta warm orange-red rooftops, deep Aegean blue sea, sun-warmed skin tones',
        'lemon yellow and green foliage, warm stone terracotta, turquoise sea, wrought-iron black, subjects\' summer clothing adding personal color accent',
        'pastel harbor buildings — pink, peach, yellow, mint — against deep blue water, wooden shutter teal or blue, geranium red, warm early light on skin',
      ],
      bokeh: [
        'sharp at f/8, Aegean rooftop details visible, sea surface texture rendered, bougainvillea individual flowers distinguishable',
        'full sharpness at f/7.1, lemon fruit and leaves detailed, bay water reflections crisp, distant sailboats identifiable',
        'no bokeh at f/6.3, harbor boats detailed, building facades and window details rendered, fishing net textures visible on quay',
      ],
      expression: [
        'morning vacation bliss — both subjects with relaxed Duchenne smiles, eyes slightly squinted from bright sun and contentment, zygomaticus major engaged naturally, sun-warmed and unhurried',
        'shared wonder at view — slightly open mouths, raised brows (frontalis at 40%), wide eyes scanning the panorama, one subject turning to the other with can-you-believe-this expression, spontaneous and genuine',
        'lazy morning ease — half-lidded contented eyes (levator palpebrae relaxed), gentle closed-lip smiles, coffee-warmed cheeks, relaxed jaw and brow, the expression of people with nowhere to be',
      ],
      pose: [
        'both leaning on balcony railing side by side, one subject turned partially toward the other while other gazes at sea, hips touching, arms resting on railing with overlapping elbows',
        'one subject seated in wrought-iron chair with coffee cup, other standing behind with both hands on seated subject\'s shoulders, both facing the bay, shot through the lemon tree frame',
        'sitting together on balcony floor with legs through railing bars, dangling feet above the harbor view, shoulders leaning together, casual and intimate, shot from inside the room looking out',
      ],
      action: [
        'one subject pointing out a distant sailboat on the horizon while the other shields eyes from sun to follow the gesture, free hands clasped on the railing',
        'both subjects clinking espresso cups in a morning toast, cups meeting at chest height over the table, free hands holding pastry or resting on the table',
        'one subject photographing the other against the view with a phone, subject being photographed striking a playful pose with arms wide to encompass the panorama, natural tourist moment',
      ],
      retouching: [
        'preserve sun-kissed skin — natural tan lines, sun freckles, slight sunburn warmth on nose and shoulders, perspiration from heat, full Mediterranean skin reality',
        'maintain vacation skin — natural glow from sun and relaxation, preserve all freckles enhanced by UV exposure, keep natural oiliness from sunscreen, no smoothing',
        'keep authentic tropical skin state — visible pores opened by heat, natural dewy quality, preserve any peeling or tan lines as vacation evidence, real and lived',
      ],
      styling: {
        subtle: 'vacation casual — swimsuit cover-up or light cotton tee, shorts or sarong, flip-flops or barefoot, no jewelry beyond simple band, sunglasses on head, sunscreen-only face, hair air-dried from swim, pure holiday ease',
        balanced: 'Mediterranean resort wear — quality linen shirt or elegant sundress, leather sandals, woven sun hat, gold or shell jewelry (delicate chain, small hoops), quality sunglasses, natural sun-kissed makeup with SPF glow and coral lip, coordinated summer earth tones',
        intense: 'Riviera vacation glamour — flowing silk kaftan or premium resort set with visible luxury fabric, designer sunglasses, statement gold jewelry catching Mediterranean sun (bold hoop earrings, stacked bracelets, pendant necklace), artisan leather sandals, luminous bronzed makeup with highlighted collarbone and warm smokey eye, the couple that makes a balcony look like a yacht deck',
      },
    },
    {
      name: 'The Mountain Trail Summit',
      background: [
        'alpine summit panorama with 360-degree mountain views, exposed granite ridge with cairn marker, distant snow-capped peaks across valley, clear deep blue sky',
        'forest trail opening at a mountain viewpoint with wooden railing, pine forest dropping away below, misty valley floor visible through cloud gaps',
        'high-altitude meadow with wildflowers above treeline, rocky outcrops framing distant glacier, thin mountain air rendering far peaks in crystal clarity',
      ],
      lighting: [
        'high-altitude intense direct sun from above at 6000K, thin atmosphere allowing crisp shadows, blue sky fill strong and cool from all open angles',
        'mixed forest-edge light — direct sun breaking through pine canopy from camera-right at 5500K, open viewpoint allowing full sky fill from camera-left',
        'late afternoon mountain light at 4500K, long shadows from rocky outcrops, warm directional sun low from camera-left, cool open sky fill from right',
      ],
      shadows: [
        'crisp altitude shadows with well-defined edges from intense sun, strong blue fill from sky reducing ratio to 3:1, ground surface reflecting minimal fill',
        'pine-filtered shadow with dappled bright patches, soft transitions at forest edge, viewpoint side fully lit, forest side in gentle shade',
        'long afternoon shadows from rock outcrops creating dramatic environmental shadows, subjects\' faces well-lit by low warm sun, shadow side cooled by blue sky fill',
      ],
      colors: [
        'granite gray and lichen green-yellow, snow-cap white, deep altitude-blue sky, subjects\' hiking gear providing color accent against mineral palette',
        'pine forest deep green, valley mist white-gray, wooden railing warm brown, subjects warm-toned against cool forest palette',
        'wildflower purples and yellows against gray rock and green meadow, distant glacier blue-white, golden late light warming cool mountain palette',
      ],
      bokeh: [
        'full sharpness at f/9, distant peak detail crystal-clear in mountain air, cairn stone texture visible, ridge geology detailed',
        'sharp at f/7.1, pine bark texture visible, valley floor details through mist gaps, wooden railing grain rendered',
        'no bokeh at f/8, wildflower species identifiable, rock surface lichen and crystal visible, glacier crevasse detail rendered at distance',
      ],
      expression: [
        'summit triumph — both subjects with wide exhilarated grins, heavy breathing visible in open mouths, orbicularis oculi crinkled from both sun squint and achievement joy, windswept and flushed with exertion',
        'shared awe at panorama — both subjects with slightly open mouths and wide eyes, brows raised (frontalis), reverent and speechless, one subject gripping the other\'s arm in spontaneous reaction',
        'exhausted satisfaction — closed-mouth smiles with deep engagement of zygomaticus major, tired eyes with slight droop but bright with accomplishment, heavy exhalation visible, shared we-did-it expression',
      ],
      pose: [
        'standing at summit cairn, arms raised in victory V overhead, bodies angled toward each other at 30 degrees, inside hands clasped between raised arms, mountain panorama behind, shot from slightly below',
        'sitting on viewpoint railing side by side, legs dangling, one subject\'s arm around the other, both facing the valley view, backpacks at their feet, shot from behind at slight angle showing profiles',
        'standing in meadow, one subject behind the other, both facing glacier view, back subject\'s arms wrapped around front subject from behind at waist, chin resting on shoulder, both gazing at the view',
      ],
      action: [
        'one subject pouring water from a bottle into the other\'s cupped hands for face-splash, splashed subject eyes closed laughing, water catching sunlight mid-air',
        'consulting a trail map together held between them, four hands steadying the flapping paper in wind, heads close together looking down at the map, occasional glances up at landmarks',
        'one subject helping the other over a boulder by extending both hands down from higher ground, lower subject gripping wrists in trust-fall grip, mid-climb dynamic moment',
      ],
      retouching: [
        'preserve full hiking exertion — perspiration, windburn, altitude flush, dirt smudges on hands and knees, sunscreen residue, matted hair from hat removal, complete outdoor authenticity',
        'maintain mountain skin — UV-exposed redness on cheeks and nose, chapped lips from altitude, exertion flush, preserve all hiking reality without any enhancement',
        'keep authentic trail state — sweat-dampened hairline, dust on clothing and skin, exercise redness, visible fatigue and exhilaration simultaneously, zero retouching beyond lens artifacts',
      ],
      styling: {
        subtle: 'functional hiking gear — moisture-wicking base layers, hiking pants or shorts, trail shoes or boots, backpack straps visible, no jewelry, hair under hat or bandana, sunscreen and nothing else, pure utility',
        balanced: 'curated outdoor active — quality hiking brand base and mid layers with coordinated colors, fitted hiking pants, quality trail boots, sport watch or fitness tracker, simple stud earrings safe for activity, hair in practical but neat braid or ponytail, tinted SPF moisturizer',
        intense: 'premium adventure couple — technical designer outdoor wear with visible quality (Arc\'teryx, Patagonia premium line), fitted layering system with color coordination, premium hiking boots, sport sunglasses, quality adventure watch, performance fabric that photographs well while functioning, the couple whose gear looks as good as the summit',
      },
    },
    {
      name: 'The Night Market Feast',
      background: [
        'bustling Asian night market with steaming food stalls, hanging red lanterns strung overhead, narrow passage between vendor carts, neon signs in local script',
        'open-air night bazaar with spice pyramids and dried fruit displays, colored fabric awnings, warm bulb strings between stalls, smoke rising from grill stations',
        'street food corner at tropical night market with plastic stools and low tables, vendor cooking over open flame in background, tropical fruit stacked in pyramids',
      ],
      lighting: [
        'mixed market lighting — red paper lanterns at 2500K overhead, white fluorescent vendor lights at 6500K from stalls, neon accent colors, complex multi-source warmth',
        'warm string bulbs at 2800K overhead creating consistent warm wash, grill fire creating flickering warm-orange accents from camera-left, vendor spotlights adding pools of brighter illumination',
        'single overhead bare bulb at 3200K for this food station, vendor flame providing warm flickering fill from behind, ambient night market glow from surrounding stalls creating colored environmental fill',
      ],
      shadows: [
        'complex multi-source shadows from lanterns and vendor lights, no dominant direction, warm overall with pockets of deeper shadow between stalls, faces well-lit from surrounding stall lights',
        'overhead string light soft shadows, fire flicker creating dancing shadow edges, overall warmth with gentle modeling, atmospheric and alive with light movement',
        'overhead bare bulb creating defined top-down shadow under brows and chin, vendor flame softening from behind, ratio 3:1, moody and atmospheric',
      ],
      colors: [
        'red lantern glow, warm food colors — golden fried, rich brown sauces, green herb garnish — neon blues and pinks from signs, saturated and vivid night market palette',
        'spice warm tones — turmeric yellow, paprika red, cinnamon brown — fabric jewel tones, fire orange, warm overall with cool night sky visible between awnings',
        'tropical fruit vivid colors — mango orange, dragon fruit pink, rambutan red — flame warm orange, overhead tungsten, warm-toned skin in evening light',
      ],
      bokeh: [
        'sharp at f/5.6, vendor stall details visible, hanging lantern structures rendered, neon sign characters legible, food presentation detailed',
        'full sharpness at f/6.3, spice pyramid individual grains textured, fabric awning patterns visible, grill food sizzling detail rendered',
        'no bokeh at f/5.6, fruit texture detailed, vendor cooking action visible in background, neighboring stall details clear',
      ],
      expression: [
        'adventurous tasting delight — one subject mid-bite with wide eyes of flavor surprise, orbicularis oculi lifted in pleased reaction, other subject watching eagerly with anticipatory smile and raised brows waiting for the verdict',
        'shared food overwhelm — both subjects chewing with eyes closed and content expressions, slight head tilts of appreciation, zygomaticus engagement creating smile-while-eating, cheeks full',
        'playful food negotiation — one subject holding a skewer protectively away while other reaches for it with exaggerated pleading expression (brow raised, lower lip pushed out by mentalis), both grinning through the mock-conflict',
      ],
      pose: [
        'standing at a vendor counter side by side, elbows on the counter, both leaning forward toward the food preparation, bodies touching from shoulder to hip, shot from vendor\'s perspective looking at them',
        'seated on low plastic stools at a small table covered with multiple dishes, knees touching, both hunched forward over the food, chopsticks or utensils in hand, camera at table height',
        'walking through narrow market passage single-file, lead subject turning back to offer food from a stick to the following subject, bodies in connected line through the crowd, shot from slight elevation',
      ],
      action: [
        'one subject feeding the other with chopsticks — lifting a morsel to the other\'s mouth with careful precision, receiving subject leaning forward with mouth open, free hand cupped underneath as safety net',
        'both subjects blowing on a shared hot dish simultaneously, cheeks puffed (buccinator engaged), steam visible between their faces, hands both holding edges of the shared plate',
        'one subject photographing the food spread from above while the other arranges dishes for the shot, food-staging collaboration with hands in frame adjusting plate positions',
      ],
      retouching: [
        'preserve night market skin — natural warm flush from spicy food, slight perspiration from heat and humidity, sauce at corner of mouth as authentic detail, full sensory experience preserved',
        'keep authentic eating-experience skin, maintain food oil sheen on lips, preserve humidity-induced skin dewiness, warm market lighting color casts are authentic atmosphere',
        'no retouching beyond sensor noise reduction, keep messy eating evidence, preserve humidity effects on hair and skin, maintain authentic street food experience appearance',
      ],
      styling: {
        subtle: 'travel-comfortable casual — loose cotton tee or tank, light shorts or travel pants, comfortable walking sandals or sneakers, crossbody bag for security, no jewelry beyond watch, hair up for heat, no makeup in humid night',
        balanced: 'stylish travel evening — quality printed shirt or breezy blouse, fitted cropped pants or skirt, comfortable wedge sandal or clean sneaker, small statement earrings catching lantern light, crossbody leather bag, light natural makeup adapted for humidity, hair styled simply for heat',
        intense: 'travel-influencer night market look — curated matching set or silk printed coordinates, artisan market-bought accessories mixed with personal jewelry, quality leather goods, statement pieces that catch neon and lantern light (bold earrings, metallic bag), humidity-proof makeup with dewy glow and bold lip, the couple that photographs as well as the food',
      },
    },
    {
      name: 'The Beach Sunrise',
      background: [
        'wide empty beach at sunrise with wet sand reflecting orange-pink sky, gentle wave foam edges in mid-ground, distant headland silhouette, footprints trailing behind the couple',
        'tropical beach with palm tree silhouettes framing the sunrise, calm turquoise water turning gold where sun hits, pristine sand with no other people visible',
        'rocky beach with tide pools and smooth boulders, sunrise over ocean horizon, seabirds in flight against the pink-orange sky, driftwood scattered on the shore',
      ],
      lighting: [
        'low sunrise from directly ahead/camera-back at 3200K, warm front-light on subjects with long shadows behind them, wet sand reflecting sunrise creating fill from ground level',
        'sunrise rim-light from behind subjects at 3000K, strong warm backlight creating golden edge on hair and shoulders, face-light from warm sky bounce and sand reflection',
        'early sunrise side-light from camera-right at 3500K, golden rays skimming across rock and water surfaces, open sky providing cool blue fill from camera-left',
      ],
      shadows: [
        'long front-lit shadows stretching behind subjects, warm shadow edges, minimal shadow on faces due to front-lighting, wet sand reflection reducing contrast to 1.5:1',
        'backlit subjects with shadow side toward camera, faces lit by warm bounce from sand and sky at 3:1 ratio, golden rim clearly separating subjects from background',
        'side-lit with warm shadow camera-left, soft transition, cool sky fill keeping shadow side visible, rock surfaces creating warm reflected fill from below',
      ],
      colors: [
        'sunrise gradient — deep purple at zenith through pink and orange to golden horizon, wet sand reflecting the full color range, warm golden light on skin, foam white accents',
        'tropical sunrise palette — turquoise water turning gold, palm silhouette black against pink-orange sky, warm golden sand, subjects silhouetted with golden rim',
        'rocky gray and ocean deep blue with sunrise orange-pink overlay, tide pool reflections of sky colors, driftwood silver-gray, warm early light on skin tones',
      ],
      bokeh: [
        'full sharpness at f/8, wave foam detail visible, headland rock texture rendered, footprint detail in wet sand, water surface texture clear',
        'sharp at f/7.1, palm tree bark and frond detail visible, water surface ripple texture rendered, sand grain visible in foreground',
        'no bokeh at f/8, tide pool life visible, boulder surface texture detailed, seabird feather detail at reasonable distance, driftwood grain rendered',
      ],
      expression: [
        'sunrise serenity — both subjects with peaceful expressions, eyes soft and slightly squinted against early light, gentle closed-lip smiles with levator anguli oris, faces warmed by golden light, completely relaxed jaw and brow',
        'morning joy — both subjects with bright early-morning smiles, Duchenne engagement despite sleepy eyes, one subject with slight nose crinkle (nasalis) from smiling into the light, windswept and natural',
        'contemplative connection — both subjects with introspective soft gazes toward the horizon, gentle expressions of wonder, brows slightly raised (frontalis at 20%), lips parted in quiet awe, then turning to share a knowing look',
      ],
      pose: [
        'walking at waterline hand in hand, waves washing over bare feet, bodies angled toward each other at 15 degrees, matched stride, shot from ahead at low angle with sunrise behind camera',
        'standing in ankle-deep water facing each other, one subject\'s hands on the other\'s hips, other\'s arms draped over shoulders, foreheads touching, backlit with warm sunrise rim, shot from side',
        'sitting on a smooth boulder together, one subject between the other\'s legs leaning back against their chest, seated subject\'s arms wrapped around from behind, both facing the sunrise, shot from three-quarter rear',
      ],
      action: [
        'one subject bending to pick up a shell from the waterline, other subject watching with hand shading eyes from low sun, bent subject extending the find toward the other with delighted expression',
        'both subjects splashing through shallow surf together, one kicking water toward the other, spray catching golden sunrise light mid-air, hands still clasped despite the playful chaos',
        'one subject wrapping a blanket around both of them against morning chill, pulling the other closer inside the shared cocoon, other subject nestling in with eyes closing in warmth',
      ],
      retouching: [
        'preserve morning beach skin — natural no-makeup dawn appearance, pillow-creased cheeks if visible, slight under-eye from early wake, salt air on skin, wind-tousled bedhead hair, completely authentic',
        'keep sunrise skin reality — no makeup, natural sleep-puffy eyes, windswept hair, salt-dried skin texture from ocean air, preserve the raw early-morning vulnerability',
        'full morning authenticity — bare-faced natural skin, visible pores, morning redness, pillow marks, keep every real detail that says these people got up at 5am for this moment',
      ],
      styling: {
        subtle: 'pre-dawn beach basics — thrown-on hoodie or sweatshirt over sleepwear, bare feet or flip-flops, blanket from hotel room, no jewelry, complete 5am disheveled authenticity, hair in sleep-state',
        balanced: 'curated sunrise beach — quality linen cover-up or resort hoodie, comfortable beach shorts or flowing pants, simple waterproof watch, shell or cord bracelet as beach accessory, hair loosely gathered, tinted SPF moisturizer applied as sole skincare, effortless but intentional dawn look',
        intense: 'editorial sunrise couple — flowing white linen set catching the golden light, quality beach wrap or scarf, minimal gold jewelry that catches sunrise rays (thin chain, small hoops), barefoot on wet sand, hair artfully undone, luminous bare-skin makeup that enhances the golden-hour glow, the couple that makes sunrise look cinematic',
      },
    },
    {
      name: 'The Train Journey Window',
      background: [
        'European train compartment with large window showing mountainous landscape passing by, vintage-style upholstered seats in warm fabric, luggage rack with travel bags above',
        'modern panoramic train car with floor-to-ceiling windows, dramatic fjord or valley landscape outside, sleek interior with wood-veneer table between facing seats',
        'overnight sleeper train cabin with fold-down bunks, small window showing dawn countryside, compact space with travel essentials — books, thermos, rumpled blankets',
      ],
      lighting: [
        'passing landscape light through large window at 5500K, constantly shifting as train moves through shadow and sun, interior warm ambient from cabin lighting at 3200K overhead',
        'panoramic window flooding car with landscape-reflected light at 5800K, bright and expansive, supplemented by subtle overhead LED at 4000K for faces',
        'dawn window light low and warm at 4000K from camera-right, compact cabin overhead light at 2800K creating warm intimate ambient, mixed sources converging on small space',
      ],
      shadows: [
        'window-side subjects lit from camera-right, corridor-side in gentle shadow at 2.5:1, passing landscape creating moving shadow patterns on interior surfaces',
        'bright panoramic light minimizing shadows on window-facing subjects, soft modeling from overhead LED, very open and airy interior lighting',
        'compact cabin shadows — dawn window light creating intimate modeling on near-side face, overhead warm light softening shadows, cozy contained atmosphere',
      ],
      colors: [
        'warm cabin upholstery in rich burgundy or forest green, passing landscape greens and blues through window, warm wood and brass accents inside, travel-worn leather bag tones',
        'sleek modern interior in light wood and gray, dramatic landscape blues and greens or white snow through window, clean palette with outside world providing color drama',
        'sleeper cabin warm tones — rumpled cream and navy blankets, thermos silver, book cover color accents, warm wood veneer, dawn orange-pink through small window',
      ],
      bokeh: [
        'interior sharp at f/5.6, seat upholstery texture visible, luggage rack detail rendered, window frame detailed — landscape through window shows motion blur from train speed rather than bokeh',
        'sharp at f/6.3, table surface and travel items detailed, interior architecture clear, landscape outside crisp in momentary stopped-train or slow-speed detail',
        'no bokeh at f/5.6 on interior, cabin details all rendered — bunk hardware, book titles, thermos brand — window view of dawn countryside clear',
      ],
      expression: [
        'travel daydream — both subjects with faraway gazes out the window, slightly parted lips in wonder, relaxed brows, one subject turning to check if the other sees the same landscape moment, finding them already looking back',
        'conversational warmth — facing each other across the table, animated discussion expressions, one subject with raised brow (frontalis) making a point, other with tilted head and engaged smile in response',
        'sleepy travel intimacy — one subject drowsy with heavy lids reading against the window, other watching them with tender unguarded expression, soft Duchenne smile at the sleeping partner\'s peace, quiet adoration',
      ],
      pose: [
        'sitting across from each other in facing seats, legs intertwined under the small table, one leaning against window with head tilted, other leaned forward with elbows on table, comfortable long-journey positioning',
        'side by side in panoramic car seats, one subject\'s head on the other\'s shoulder, hands clasped in the space between them on the armrest, both facing the window, shot from across the aisle',
        'sleeper cabin — one lying on lower bunk propped on pillows, other sitting cross-legged on bunk floor with coffee, looking up at the lying subject, intimate compact-space closeness',
      ],
      action: [
        'one subject pointing excitedly at something through the window — a castle, a waterfall, a village — other subject leaning across to see, hand on partner\'s shoulder for balance, faces both pressed toward the glass',
        'sharing snacks from a travel bag — one subject offering a piece of chocolate or fruit, other receiving with open palm, small table between them covered in books and travel ephemera',
        'one subject reading aloud from a guidebook about the next destination while the other follows along on a map spread across both their laps, four hands on the overlapping materials',
      ],
      retouching: [
        'preserve travel-worn appearance — slight under-eye circles from journey, hair flattened by hours of leaning against window, wrinkled travel clothes, authentic journey-weathered state',
        'maintain train travel skin — no touch-up makeup, natural skin texture under fluorescent and window mixed light, keep all journey-real appearance, preserve rumpled comfortable state',
        'keep authentic sleeper-cabin morning — bed-head hair, pillow-creased skin, no makeup, natural morning face, sleep lines, cozy and intimate reality preserved entirely',
      ],
      styling: {
        subtle: 'travel-comfortable layers — worn-in hoodie or cardigan for temperature changes, comfortable travel pants, compression socks for long journey, no jewelry except watch, travel pillow neck accessory, hair in practical travel arrangement, zero makeup, full journey-mode comfort',
        balanced: 'stylish travel — quality travel jacket or structured cardigan, fitted dark jeans or comfortable travel trousers, clean sneakers, leather-strap watch and simple pendant, practical crossbody bag, light natural makeup, hair neatly gathered, the look of people who travel often enough to have a system',
        intense: 'first-class travel elegance — cashmere travel wrap or premium peacoat, tailored travel trousers or silk wide-leg pants, quality leather travel accessories (passport holder, luxury luggage visible), designer reading glasses, statement watch and refined jewelry, travel-proof makeup that still looks polished hours in, the couple whose journey is as curated as their destination',
      },
    },
    {
      name: 'The Old Town Discovery',
      background: [
        'narrow cobblestone street in a medieval old town with half-timbered buildings, flower boxes in windows, wrought-iron signs hanging overhead, morning light between buildings',
        'sun-drenched piazza with baroque fountain, outdoor cafe tables with checkered cloths, ochre and sienna building facades, laundry hanging between upper windows',
        'ancient stone stairway climbing between whitewashed walls in a hillside village, blue doors and green shutters, cats sleeping on warm steps, potted geraniums on landings',
      ],
      lighting: [
        'morning directional light channeled by narrow street from camera-right at 5200K, warm light on one row of buildings, other side in cool open shade, subjects in the warm band',
        'overhead midday sun bouncing off light-colored piazza pavement creating strong fill from below, building facades providing warm bounce at 4800K, bright and Mediterranean',
        'late afternoon sun coming down the stairway from above, warm golden at 4200K, subjects climbing into the light, walls bouncing warm fill from both sides in narrow passage',
      ],
      shadows: [
        'narrow-street channeled light creating defined shadow line across the street, subjects positioned in sunlit side, cool building shadow providing contrast backdrop, ratio 3:1',
        'overhead sun with strong pavement fill reducing shadow ratio to 1.5:1, very bright and open, gentle modeling under chin from high angle, warm and flattering',
        'stairway light gradient — bright golden above, gentle shade below, subjects in transitional zone with warm modeling, wall-bounced fill from both sides reducing contrast',
      ],
      colors: [
        'half-timber dark wood and cream plaster, flower box pinks and reds, cobblestone gray-brown, wrought-iron black, warm morning light adding golden cast to everything',
        'Mediterranean ochre, sienna, and terracotta building facades, fountain gray stone with green patina, cafe table white and red checks, laundry whites and colors adding life',
        'whitewash white walls, blue doors and green shutters (complementary pair), terracotta pot warm orange, geranium red, stone stair warm gray, golden light unifying the palette',
      ],
      bokeh: [
        'full sharpness at f/7.1, half-timber construction detail visible, flower box individual blooms rendered, hanging sign text legible, cobblestone texture clear',
        'sharp at f/6.3, fountain sculpture detail visible, cafe table settings detailed, building window shutters and balconies rendered, laundry items identifiable',
        'no bokeh at f/7.1, stair stone texture visible, door hardware detailed, cat fur texture rendered, individual geranium petals visible in pots',
      ],
      expression: [
        'exploration excitement — both subjects with bright engaged eyes scanning architecture, mouths slightly open in discovery mode, turning to each other frequently with did-you-see-that expressions, animated and alive',
        'relaxed piazza contentment — soft smiles, narrowed eyes from bright sun and pleasure, one subject with head tilted back feeling the warmth, other watching with fond amusement, completely unhurried',
        'climbing adventure — playful exertion smiles, one subject ahead looking back with encouraging raised-brow expression, other following with determined-but-amused grimace, shared effort creating connection',
      ],
      pose: [
        'walking arm-in-arm through narrow street, stride synchronized, one subject\'s head turned to examine a shop window while other gazes up at timber facades, bodies naturally connected, shot from ahead',
        'seated at piazza cafe table, both facing outward watching the square activity, chairs angled toward each other at 30 degrees, one subject\'s arm draped across the back of the other\'s chair',
        'one subject two steps ahead on stairway reaching back with extended hand, other subject grasping the hand mid-climb, bodies at different heights creating dynamic diagonal composition, shot from below',
      ],
      action: [
        'one subject photographing a door or detail while the other poses next to it with ironic model expression, playful tourist moment with authentic humor',
        'both subjects sharing gelato from a single cup at the piazza table, taking turns with two spoons, one subject reaching for the last bite while the other guards it with a protective spoon block',
        'one subject bending to pet a sleeping cat on the warm steps while the other takes a photo of the moment from two steps above, candid documentation of travel curiosity',
      ],
      retouching: [
        'preserve full travel state — sunscreen sheen, heat flush, slightly sweaty hairline, comfortable rumpled travel clothes, authentic exploration appearance with no polish',
        'maintain piazza warmth on skin — natural sun exposure, preserve gelato on lips if present, keep relaxed no-effort appearance, zero retouching except sensor artifacts',
        'keep climb exertion visible — perspiration, flushed exertion cheeks, dusty hands from touching stone walls, hair escaping from travel hat, complete authenticity',
      ],
      styling: {
        subtle: 'travel exploration basics — comfortable walking shoes, light daypack, simple tee or tank, travel shorts or skirt, sun hat, no jewelry beyond watch, sunglasses, practical tourist attire, hair under hat or naturally wind-blown',
        balanced: 'stylish urban explorer — quality cotton or linen outfit suited to the old-town aesthetic, leather sandals or clean walking shoes, woven bag from local artisan, simple gold jewelry (small hoops, thin chain), quality sunglasses, light natural makeup with SPF, coordinated muted tones that complement ancient stone',
        intense: 'curated travel editorial — premium linen coordinates or silk-blend sundress that photographs against stone and stucco, artisan leather bag and handcrafted sandals, statement sunglasses and locally-sourced jewelry mixed with personal pieces, hair styled in elegant travel-ready arrangement, luminous natural makeup with warm bronzer and terracotta lip, the couple whose travel photos become the guidebook',
      },
    },
  ],
  // =========================================================================
  // FAMILY — Domestic warmth, parenting bonds, everyday sacred moments
  // =========================================================================
  FAMILY: [
    {
      name: 'The Sunday Kitchen',
      background: [
        'sunlit farmhouse kitchen with butcher-block island, copper pots hanging from ceiling rack, flour-dusted surfaces, morning light through mullioned window above sink',
        'modern open-plan kitchen with marble countertop, espresso machine and fresh fruit bowl, children\'s drawings held by magnets on stainless fridge, herbs in windowsill pots',
        'cozy cottage kitchen with Aga-style range, wooden shelves with mismatched ceramic bowls, gingham curtains half-open, bread dough rising under a cloth on the counter',
      ],
      lighting: [
        'morning window light from camera-right above sink at 5400K, warm and directional, supplemented by flour particles catching light in the air, warm ambient from overhead pendant at 3000K',
        'bright kitchen with overhead track lighting at 4000K plus large window daylight from behind camera at 5600K, clean and even, reflective marble surfaces adding fill from below',
        'warm cottage light from small window camera-left at 5000K plus range hood light at 2800K from background, intimate and warm dual-source lighting, flour dust visible in beams',
      ],
      shadows: [
        'window-side light creating gentle shadow on camera-left side of subjects, ratio 2:1, warm fill from wooden surfaces, flour particles softening shadow edges by scattering light',
        'track-and-window combination creating near-flat lighting with very soft shadow under chin, marble countertop adding upward fill, open and bright',
        'cottage window shadow modeling on faces at 2.5:1 ratio, warm fill from range glow behind, cozy contrast between lit and shadow sides with warm tones throughout',
      ],
      colors: [
        'warm farmhouse palette — butcher-block honey, copper metallic warm orange, flour white, egg yolk yellow, fresh herb green, warm wood throughout, skin tones golden in morning light',
        'modern clean palette — white marble with gray veining, stainless steel cool gray, fruit bowl vivid colors (red apples, yellow lemons), children\'s drawing primaries on fridge, warm skin against cool surfaces',
        'cottage rustic tones — aged wood warm brown, ceramic cream and blue, gingham red-white, bread dough warm beige, herb green, warm overall with range glow amber accent',
      ],
      bokeh: [
        'sharp at f/6.3, copper pot details visible, flour texture on surfaces rendered, window mullion detail clear, cooking ingredients identifiable',
        'full sharpness at f/5.6, espresso machine detail rendered, children\'s drawings legible, fruit individual pieces identifiable, herb leaves distinct',
        'no bokeh at f/6.3, ceramic bowl patterns visible, gingham weave rendered, bread dough surface texture detailed, shelf contents identifiable',
      ],
      expression: [
        'cooking-together focus — both subjects with concentrated but relaxed expressions, one subject\'s tongue slightly protruding in concentration (tongue tip via genioglossus), other watching with fond amusement and soft Duchenne smile, domestic intimacy',
        'flour-fight aftermath — both subjects with surprised-delighted open-mouth laughs, orbicularis oculi crinkled deep, flour-dusted faces adding to the comedy, one subject with mock-outraged wide eyes, other with guilty-pleased grin',
        'taste-testing consultation — one subject offering a spoonful to the other with raised questioning brow (frontalis + corrugator relaxed), taster with eyes closed in evaluation, slight head tilt, processing expression with lips pressed (orbicularis oris), then smile of approval',
      ],
      pose: [
        'standing side by side at the island, hips touching, one subject kneading dough while other chops ingredients, coordinated kitchen choreography, bodies angled slightly toward shared workspace',
        'one subject behind the other at the stove, arms wrapped around from behind, chin on shoulder, watching the cooking, front subject stirring with one hand while other hand holds the embracing arms',
        'facing each other across the island, both leaning elbows on the surface, faces close over the workspace, ingredients scattered between them, intimate conversation height',
      ],
      action: [
        'one subject tossing a piece of food into the air for the other to catch in their mouth — tosser with careful aim, catcher with head back and mouth open, both fully committed to the playful attempt',
        'both subjects rolling pasta dough together — one cranking the machine handle, other feeding and catching the sheet, four hands coordinated in the process, flour-dusted forearms',
        'one subject wiping flour from the other\'s cheek with a damp towel, cleaning gesture that becomes tender — hand lingers on the cheek, cleaning subject\'s eyes softening from practical to affectionate',
      ],
      retouching: [
        'preserve domestic authenticity — flour on hands and forearms, sauce spots on apron, messy hair pulled back, morning-casual skin with no makeup, cooking-heat flush on cheeks, completely real',
        'maintain kitchen reality — food stains on clothing, flour in hair, cooking steam flush on skin, no smoothing, keep every domestic imperfection as evidence of shared life',
        'keep cooking-session skin — natural warmth from stove heat, flour dust on skin, slight perspiration from kitchen warmth, preserve all textures and imperfections of real domestic life',
      ],
      styling: {
        subtle: 'weekend home cooking attire — old comfortable tee and joggers, practical apron, bare feet or house slippers, hair pulled back with scrunchie, no jewelry except wedding band, zero makeup, flour-dusted and real',
        balanced: 'domestic-chic weekend — quality henley or casual button-down with sleeves rolled, fitted jeans, clean apron, simple pendant tucked inside collar for safety, hair neatly but practically gathered, light tinted moisturizer, the couple whose kitchen feels intentional',
        intense: 'editorial home-cook styling — premium linen apron over quality casual separates (cashmere tee, tailored weekend trousers), bare feet on warm wood floor, quality watch safe from flour, small elegant earrings, hair in photogenic updo that is also practical, natural-glam base that survives kitchen steam, copper cookware and quality ingredients as lifestyle accessories',
      },
    },
    {
      name: 'The Nursery Midnight',
      background: [
        'softly lit nursery at 3am — crib with mobile slowly rotating, warm nightlight glow on pastel walls, stuffed animals on a low shelf, blackout curtain edges showing city light leak',
        'dimly lit bedroom with bedside lamp on lowest setting, infant bassinet beside the bed, rumpled sheets showing recent disturbance, warm quilt and scattered pillows',
        'living room at night repurposed as soothing station — sofa with nursing pillow, side table with baby monitor and water glass, single table lamp on dim, rest of room in darkness',
      ],
      lighting: [
        'warm nightlight at 2400K casting amber glow from low position camera-left, moonlight or city light leak through curtain edges at 5500K adding cool rim, very dim overall',
        'bedside lamp at lowest setting at 2600K from camera-right, warm pool of light on bed area, rest of room in deep shadow, intimate and contained lighting',
        'single table lamp at 2800K from camera-left creating warm cone of light on sofa area, baby monitor screen glow adding tiny cool accent, surrounding darkness compressing the scene to this lit zone',
      ],
      shadows: [
        'deep nighttime shadows throughout, subjects lit by warm nightlight glow, faces modeled at 4:1 ratio, shadow side nearly lost in darkness but warm-toned, intimate and quiet',
        'bedside lamp creating strong directional shadow camera-left, subjects emerging from darkness into warm pool, high contrast but warm throughout, newborn skin glowing in lamplight',
        'table lamp side-lighting at steep angle, deep shadows on far side of subjects, sofa arm creating geometric shadow edge, ratio 5:1 with rich warm shadow tones',
      ],
      colors: [
        'nursery pastels — soft mint or lavender walls, cream crib, warm amber nightlight glow on everything, cool blue city light leak at curtain edge, skin tones warm and golden',
        'bedroom warm tones — cream sheets and pillows, warm wood bedside table, lamp amber cast on everything, deep shadow areas going warm brown rather than black',
        'living room night palette — sofa in neutral gray or brown, nursing pillow white, warm amber lamp cone, cool blue baby monitor screen, surrounding darkness, warm skin island in dim room',
      ],
      bokeh: [
        'sharp at f/4, crib detail visible, mobile shapes identifiable, stuffed animals recognizable, nightlight design rendered — wider aperture acceptable for low light authenticity',
        'full sharpness at f/4.5, bassinet mesh detail visible, sheet texture rendered, bedside items identifiable, lamp base design clear',
        'no bokeh at f/4, sofa fabric texture visible, baby monitor screen readable, water glass reflection rendered, nursing pillow detail clear',
      ],
      expression: [
        'exhausted tenderness — both subjects with heavy-lidded tired eyes (levator palpebrae barely engaged), but soft involuntary smiles when looking at infant, zygomaticus minor creating gentle mouth corners-up despite fatigue, deep under-eye circles visible',
        'shared parenting solidarity — eye contact between subjects over the infant with knowing tired smiles, one subject\'s brow slightly raised (frontalis at 15%) in can-you-believe-this expression, other with closed-lip empathetic smile and slow blink of mutual support',
        'awe at sleeping infant — both subjects with softened slack-jawed wonder, mouths slightly parted, eyes wide but gentle, breathing carefully visible in still chests, reverent and hushed expressions with all tension melted from faces',
      ],
      pose: [
        'one subject standing at crib holding sleeping infant against chest, other subject standing behind with arms around both, chin on the holder\'s shoulder, all three bodies in concentric closeness, shot from side',
        'both subjects sitting up in bed, backs against headboard, infant lying across both their laps in the junction, leaning into each other with shoulders touching, tired-parent proximity',
        'one subject reclined on sofa with infant nursing or bottle-feeding, other subject sitting on floor beside the sofa with head resting on the sofa cushion near the other\'s hip, hand reaching up to rest on partner\'s knee, parallel exhaustion',
      ],
      action: [
        'synchronized midnight care — one subject changing a diaper with practiced efficiency while the other prepares a bottle, both moving quietly and deliberately, occasional touch as they pass the infant between them',
        'one subject gently laying the infant back in the crib after soothing, other subject standing ready with a hand on the crib rail, both holding breath and watching for signs of re-waking, frozen in careful hope',
        'both subjects returning to bed after settling the infant, one pulling the covers over both of them, other reaching to turn off the bedside lamp, last moment of conscious eye contact before exhausted sleep, hands finding each other under the blanket',
      ],
      retouching: [
        'preserve complete 3am reality — dark under-eye circles, exhaustion lines deepened, unwashed hair, rumpled sleep clothes, pillow creases on cheeks, blotchy tired skin, this is parenthood\'s sacred exhaustion',
        'no retouching whatsoever — keep bed-head, keep bloodshot eyes from sleep deprivation, keep spit-up stain on shoulder, keep every indicator of new-parent life, these imperfections are the story',
        'maintain full midnight authenticity — no makeup, skin showing fatigue, minor breakouts from hormonal changes and stress, greasy unwashed hair, complete and honest portrayal of new parenthood',
      ],
      styling: {
        subtle: '3am emergency wear — mismatched sleep clothes grabbed in the dark, oversized tee and boxers or old pajama pants, bare feet, hair in disarray, no jewelry, complete pre-dawn authenticity of parents who were asleep 5 minutes ago',
        balanced: 'comfortable nightwear — coordinated but simple pajama set or quality sleepwear basics, soft socks, hair loosely gathered, wedding band as only accessory, the look of parents who have a 3am routine down to a system',
        intense: 'aspirational nightwear — quality cotton or modal matching pajama set with subtle design, soft robe within reach, plush slippers, hair in a sleep-ready silk scrunchie, the midnight scene that still looks photogenic because the pajamas are actually nice',
      },
    },
    {
      name: 'The Backyard Afternoon',
      background: [
        'suburban backyard with mature oak tree providing shade, rope swing hanging from a branch, scattered toys on grass, garden hose coiled near a vegetable patch',
        'small urban garden with wooden privacy fence, raised planter beds with tomatoes and herbs, weathered picnic table, children\'s chalk drawings on patio concrete',
        'country house backyard with stone wall boundary, apple tree in bloom, clothesline with laundry drying, ancient wooden gate opening to fields beyond',
      ],
      lighting: [
        'dappled shade under the oak tree at 5000K filtered through leaves, alternating patches of warm sun and cool shade, bright summer ambient all around',
        'open afternoon sun overhead at 5600K with white fence providing fill from camera-right, raised beds creating some shade at ground level, bright and suburban',
        'afternoon sun from camera-left at 4800K, apple tree creating partial shade with blossom-filtered light, warm with pink-tinted transmission through petals',
      ],
      shadows: [
        'oak tree dappled shadows creating lively pattern on subjects and grass, no single shadow direction, overall bright with playful shade patterns',
        'overhead sun creating shadow directly below subjects, fence bounce reducing contrast on faces to 2:1, chalk-decorated concrete reflecting warm fill upward',
        'apple tree partial shade with sun patches, blossoms softening shadow edges, warm overall with gentle modeling, wall creating warm reflected fill from camera-right',
      ],
      colors: [
        'summer green grass, oak bark gray-brown, rope swing natural hemp, scattered toy primary colors, vegetable patch greens, warm skin in dappled golden light',
        'fence warm brown, tomato red and herb green in planters, chalk primary colors on gray concrete, picnic table weathered silver, bright summer clothing colors',
        'apple blossom pink-white, stone wall warm gray, laundry whites and colors on line, field green beyond gate, warm afternoon palette with floral accents',
      ],
      bokeh: [
        'sharp at f/7.1, oak bark texture visible, rope swing fiber detail rendered, toy shapes identifiable, vegetable leaves distinct',
        'full sharpness at f/6.3, fence board grain visible, tomato and herb detail rendered, chalk drawing designs legible, table wood grain clear',
        'no bokeh at f/7.1, apple blossoms individual petals visible, stone wall mortar lines clear, laundry fabric identifiable, gate hardware detailed',
      ],
      expression: [
        'backyard play joy — both subjects with wide uninhibited smiles, Duchenne activation with deep crow\'s feet, one subject mid-laugh with head tilted back, other with squinted eyes from bright sun and pure amusement',
        'proud garden inspection — both subjects with satisfied smiles surveying their handiwork, one pointing at a ripe tomato with raised brow of achievement, other nodding with appreciative closed-lip smile',
        'lazy afternoon ease — both subjects with drowsy content expressions, half-closed eyes, gentle smiles, completely relaxed facial muscles, the look of people at home in their own space on a day with no obligations',
      ],
      pose: [
        'one subject pushing the other on the rope swing, pusher standing behind with arms extended after the push, swinger with legs kicked forward and head tilted back in abandon, playful role reversal of childhood',
        'both subjects kneeling at the raised planter bed, side by side on gardening knee pads, bodies angled toward the plants, hands in soil, shoulders touching from proximity in the narrow bed',
        'lying on a blanket under the apple tree, one subject on their back looking up at blossoms, other on their side propped on elbow looking down at partner, bodies forming L-shape, intimate afternoon rest',
      ],
      action: [
        'water fight with the garden hose — one subject spraying while the other dodges with hands up as shield, spray catching afternoon light in rainbow prismatic arc, both soaking wet and delighted',
        'harvesting vegetables together — one subject picking tomatoes and placing them in the basket held by the other, coordinated harvest with passing and receiving, occasional quality-inspection banter',
        'one subject reaching up to pick an apple blossom branch to give to the other, stretching on tiptoes with one hand on tree trunk for balance, other subject waiting below with upturned face and extended hands',
      ],
      retouching: [
        'preserve full outdoor domestic skin — sunscreen residue, garden dirt on hands and knees, grass stains, perspiration from yard work, insect bites, real backyard-life skin in full detail',
        'maintain gardening appearance — soil under fingernails, sweat-dampened hairline, sun hat marks on forehead, natural outdoor skin without any smoothing or correction',
        'keep authentic backyard afternoon — water-soaked clothing texture from hose play, wet hair sticking to faces, grass clippings on skin, no retouching, pure domestic joy preserved',
      ],
      styling: {
        subtle: 'backyard work clothes — old comfortable tee or tank, gardening shorts or worn jeans, garden gloves discarded nearby, bare feet or worn sneakers, sun hat, no jewelry, sunscreen-only, full domestic-yard mode',
        balanced: 'curated weekend outdoor — quality cotton tee or casual polo, comfortable fitted shorts, clean canvas sneakers, simple watch and small earrings safe for activity, practical sun hat, tinted SPF moisturizer, relaxed but put-together weekend appearance',
        intense: 'lifestyle-editorial backyard — premium casual separates in earth-tone linen or quality cotton, artisan gardening apron, quality leather garden gloves, comfortable but photogenic footwear, minimal fine jewelry that catches afternoon sun, natural glow makeup with sun-kissed bronzer, the couple whose yard looks like a magazine even when watering plants',
      },
    },
    {
      name: 'The Anniversary Dinner',
      background: [
        'elegant dining room at home — table set for two with best china, crystal wine glasses, single flower arrangement, photographs of the couple through the years on the mantelpiece behind',
        'restaurant private dining alcove with stone walls, single table with white linen, multiple candle groupings of varying heights, wine decanted on a side table',
        'terrace dinner at home — small table on a balcony with city view at night, candles in hurricane glass, home-cooked meal plated with care, string lights wrapped around balcony railing',
      ],
      lighting: [
        'candlelight from table center at 2600K plus warm pendant overhead at 3000K creating layered warm lighting, photographs on mantel catching edge of light, intimate and warm',
        'multiple candle groups at 2400K creating complex warm multi-source lighting, stone walls reflecting warm tones, no artificial light, entirely flame-lit intimate atmosphere',
        'candle hurricane glass at 2500K plus string light railing at 3000K, city ambient light from below providing cool fill, balcony overhead creating contained warm space against night sky',
      ],
      shadows: [
        'candlelight upward fill plus pendant overhead creating dual-direction shadow, gentle and warm, ratio 2:1, photograph frames catching rim light from above',
        'multi-candle complex shadows from multiple directions, very soft due to numerous sources, warm throughout, stone texture enhanced by oblique flame light',
        'candle and string light combination creating warm ambient with minimal directional shadow, city light from below adding cool undertone to shadows, gentle and romantic',
      ],
      colors: [
        'china white with gold or blue accent pattern, crystal catching candlelight prismatically, flower arrangement seasonal colors, warm amber on skin, photograph frames in silver or gold on warm wood mantel',
        'stone warm gray-tan, white linen catching amber candlelight, wine deep ruby in glass and decanter, candle cream and brass holders, rich warm monochromatic palette',
        'city night blues and whites beyond railing, warm candle amber on the table area, home-cooked food natural colors, string light warm white, contained warm island against cool night',
      ],
      bokeh: [
        'sharp at f/5.6, china pattern detailed, crystal facets catching light rendered, flower arrangement individual blooms visible, photographs on mantel identifiable',
        'full sharpness at f/5.6, stone wall texture detailed, candle flame shapes distinct, wine decanter color visible, linen weave texture rendered',
        'no bokeh at f/5.6, city lights as sharp points not circles, string light filaments visible, food plating detailed, hurricane glass reflection clear',
      ],
      expression: [
        'deep anniversary connection — both subjects with soft knowing smiles, years of shared history in their eyes, orbicularis oculi gently engaged with established crow\'s feet that are part of the love story, relaxed jaw showing complete comfort',
        'emotional toast moment — one subject speaking with trembling lip (mentalis) and glistening eyes, voice-of-emotion expression, other listening with full Duchenne smile through welling tears, deep appreciation visible',
        'comfortable laughter — both subjects with easy practiced laughs at a shared reference only they understand, not explosive but deeply familiar, eyes crinkling with recognition, the laugh of two people who have heard each other\'s stories a hundred times and still find them funny',
      ],
      pose: [
        'seated across intimate table, both leaning forward, one subject\'s hand reaching across the table palm-up, other subject\'s hand placed in it, candlelight between their faces, faces 50cm apart over the table',
        'side by side in restaurant alcove, one subject\'s arm around the other\'s shoulder, chairs pulled close, bodies touching from shoulder to knee, both facing the same direction, wine glasses in free hands',
        'standing at balcony railing after dinner, one behind the other, arms wrapped around waist from behind, both looking at city view, cheek pressed against cheek, bodies swaying slightly',
      ],
      action: [
        'one subject sliding a gift box across the table toward the other, anticipatory expression on the giver, surprised receiving subject with hands hesitating over the box, anniversary present exchange',
        'both subjects raising glasses in a toast, glasses meeting at eye level between them, one subject speaking the toast with emotional gravity, other nodding slowly with pressed-lip emotional smile',
        'one subject slowly dancing the other on the balcony to music from inside — no formal position, just swaying together, one hand on waist, other hands clasped at heart height, improvised private dance',
      ],
      retouching: [
        'preserve mature skin authentically — established expression lines, natural age spots if present, visible pores, candle-warm glow on aged skin as flattering but honest, keep every line that tells the story of years together',
        'maintain genuine appearance — preserve all natural aging, keep under-eye character, maintain authentic skin texture under candlelight, no de-aging or smoothing, these lines are earned',
        'full preservation of authentic selves — gray hair if present kept natural, wrinkles preserved and honored, age-appropriate skin texture maintained, candlelight is kind but the subjects are kept real',
      ],
      styling: {
        subtle: 'comfortable evening at a nice restaurant — clean casual shirt or simple dress, comfortable smart shoes, wedding band, minimal other accessories, hair neatly brushed, light natural grooming, effort made but not formal',
        balanced: 'anniversary date-night polish — quality button-down or elegant wrap dress, tailored trousers or fitted skirt, coordinated watch and wedding jewelry, polished shoes, hair properly styled, refined natural makeup with warm tones complementing candlelight, the quiet elegance of a couple who still dates each other',
        intense: 'full anniversary occasion — tailored dark suit or statement cocktail dress with quality fabric, premium coordinated jewelry (wedding set plus anniversary band, elegant earrings, quality watch), quality leather shoes and clutch, hair salon-styled, sophisticated evening makeup with defined eye and classic lip, the couple celebrating years together with the same care as year one',
      },
    },
    {
      name: 'The School Gate Handoff',
      background: [
        'school entrance with iron gates and brick pillars, other parents and children in background, autumn leaves on the pavement, children\'s artwork visible through classroom windows',
        'kindergarten doorway with colorful coat hooks and small rain boots lined up, construction paper decorations on the door, morning bustle of drop-off visible',
        'schoolyard with painted playground markings on asphalt, climbing frame and slide in background, chain-link fence with children\'s artwork woven through, morning light on the yard',
      ],
      lighting: [
        'autumn morning sun low from camera-left at 4800K, warm directional light through gate pillars, cool morning shade on building side, crisp seasonal light',
        'interior-to-exterior transition light — warm artificial light from inside kindergarten at 3500K spilling through doorway, cool morning outdoor light at 6000K on subjects, mixed sources',
        'bright morning sun overhead at 5400K in open schoolyard, playground equipment casting geometric shadows, chain-link fence creating diamond pattern on ground',
      ],
      shadows: [
        'low autumn sun creating long morning shadows, gate pillar shadows providing geometric accent, warm shadow fill from brick at 2.5:1, crisp autumnal quality',
        'doorway creating strong light-dark transition, indoor warm spill creating forward shadow on outdoor ground, faces in mixed light zone, atmospheric threshold moment',
        'overhead sun with playground structure shadows creating patterns, open yard allowing full sky fill, ratio 2:1, bright and active morning atmosphere',
      ],
      colors: [
        'brick pillar warm red-brown, iron gate black, autumn leaf oranges and yellows on pavement, school uniform if applicable, warm morning palette with seasonal richness',
        'kindergarten vivid primary colors — red hooks, yellow boots, blue door — construction paper cutouts in rainbow, warm indoor tungsten against cool outdoor blue',
        'schoolyard gray asphalt with painted line primaries, climbing frame metal in bright colors, fence chain silver, children\'s artwork vivid, morning light clean and neutral',
      ],
      bokeh: [
        'sharp at f/6.3, gate ironwork detailed, brick texture rendered, autumn leaves individually visible, other families identifiable as context without focus',
        'full sharpness at f/5.6, coat hooks and boots detailed, door decorations legible, hallway interior visible through doorway',
        'no bokeh at f/7.1, playground equipment fully rendered, chain-link fence pattern distinct, painted ground markings clear, artwork in fence visible',
      ],
      expression: [
        'parting tenderness — both subjects with soft brave smiles, one subject crouching with gentle encouraging expression (brows slightly raised, warm closed-lip smile), child-height interaction while looking up at standing partner with we-got-this shared glance',
        'proud parent moment — both subjects watching child walk into school, matching expressions of pride and slight anxiety (brows with subtle corrugator tension, smiles with pressed lips), one subject\'s hand finding the other\'s arm for support',
        'reunion joy — both subjects reacting to child running out at pickup, wide anticipatory smiles, arms opening, crouching down, one subject nudging the other forward, pure excitement and relief at reunion after separation',
      ],
      pose: [
        'one subject crouching at child\'s height at gate, other standing behind with hand on the crouching subject\'s shoulder, both oriented toward the school entrance, triangular composition from standing to crouching to implied child height',
        'standing side by side at kindergarten doorway, one subject\'s arm around the other\'s waist, both leaning slightly forward toward the interior, similar forward-leaning parental concern posture',
        'walking away from school after drop-off, one subject\'s arm through the other\'s, heads tilted together, empty-handed after delivering child, bodies close for comfort, shot from behind with school receding',
      ],
      action: [
        'one subject adjusting an imaginary child\'s collar or backpack strap while the other holds out a lunchbox, coordinated parental preparation, four hands in child-care choreography',
        'both subjects waving goodbye simultaneously — matched wave gestures, one enthusiastic and one trying-not-to-cry, free hands reaching for each other\'s for support behind the goodbye performance',
        'walking-away embrace — one subject pulling the other into a side-hug as they leave the school, comforting squeeze, the other leaning in with eyes still looking back toward the building, bittersweet daily separation',
      ],
      retouching: [
        'preserve school-run reality — morning-rush skin with minimal makeup, coffee-stain on jacket, slightly disheveled hair from morning chaos, real parent-life appearance in full authentic detail',
        'maintain complete morning-rush authenticity — no time for preparation visible in appearance, natural stressed-morning skin, preserve dark circles from early wake, keep real',
        'no retouching — keep morning face, keep rushed appearance, preserve all evidence of the loving chaos of getting a family out the door, this is real parenthood on display',
      ],
      styling: {
        subtle: 'school-run parent basics — whatever was grabbed first (hoodie, yesterday\'s jeans, practical shoes), coffee cup as accessory, hair in quick ponytail or hat-hidden, zero makeup, diaper bag or school-supply tote, the honest morning-rush look of real parents',
        balanced: 'organized morning parent — clean casual outfit planned the night before (fitted jacket over tee, dark jeans), practical but polished shoes, watch for time-checking, simple stud earrings, hair quickly but neatly styled, tinted moisturizer and concealer for under-eyes, the parent who has the morning system working',
        intense: 'put-together school-gate parent — structured casual blazer or quality trench coat over smart basics, tailored jeans or cigarette trousers, quality leather tote, coordinated simple jewelry, clean leather shoes or ankle boots, efficient natural makeup that looks polished in minutes, hair blow-dried or in an elegant low bun, the parent who somehow arrives looking like they had time',
      },
    },
    {
      name: 'The Pillow Fort',
      background: [
        'living room transformed into a pillow and blanket fort with draped sheets over furniture, fairy lights strung inside, cushions and stuffed animals scattered, books and snacks visible in the fort entrance',
        'bedroom with massive pillow fort built between bed and wall, flashlights creating warm pools inside, comic books and board game pieces scattered on the mattress floor, blanket entrance flap pulled aside',
        'den or playroom with elaborate couch-cushion construction, towel and sheet canopy, string lights woven through, carpet floor covered in sleeping bags and throw pillows, hot chocolate mugs nearby',
      ],
      lighting: [
        'fairy lights inside fort at 2800K creating warm intimate multi-point glow, daylight leaking through sheet walls creating diffused natural fill, warm and magical atmosphere',
        'flashlight beams at 4000K creating dramatic directional pools of light, warm ambient from hallway light through blanket walls at 3200K, playful dramatic contrast',
        'string light warm ambient at 2800K throughout the fort space, screen glow from a tablet providing cool blue accent light, cozy contained lighting environment',
      ],
      shadows: [
        'fairy light multi-source creating near-shadowless warm interior, sheet walls glowing with transmitted daylight, soft and dreamy with no harsh shadows',
        'flashlight directional shadows creating playful dramatic effects — shadow puppets on walls, strong directional modeling on faces in campfire-story tradition, high contrast but warm',
        'string light even ambient reducing shadows to minimum, gentle modeling from slightly higher light sources at fort ceiling, tablet screen casting cool shadow-edge on nearby face',
      ],
      colors: [
        'blanket and sheet whites and pastels, fairy light warm amber, pillow colors — soft blues, greens, pinks, stuffed animal colors adding warmth, diffused daylight creating ethereal glow on fabric walls',
        'flashlight-lit fort interior — sleeping bag deep blue or red, comic book vivid panels, board game piece primaries, warm skin in dramatic flash pools, blanket tent earth tones',
        'cozy den palette — cushion warm grays and navies, throw blanket plaids and stripes, hot chocolate brown in ceramic mugs, string light warm amber throughout, tablet cool blue accent',
      ],
      bokeh: [
        'sharp at f/4.5, fairy light individual bulbs rendered as small sharp points, sheet weave texture visible, stuffed animal details clear, book covers legible',
        'full sharpness at f/4, flashlight beam cone visible, comic book panels detailed, board game pieces identifiable, blanket wall texture rendered',
        'no bokeh at f/4.5, string light strands visible, cushion fabric texture detailed, mug contents visible, sleeping bag zipper hardware clear',
      ],
      expression: [
        'childlike regression joy — both subjects with wide goofy grins, eyes sparkling in fairy light, orbicularis oculi crinkled with pure silliness, the expression of adults who have given themselves permission to play, unselfconscious and delighted',
        'flashlight storytelling — one subject with dramatic wide-eyed horror-story expression (eyes wide, mouth in O-shape, flashlight under chin), other subject with mock-terrified hands-on-cheeks expression, both clearly about to break into laughter',
        'fort-cuddle contentment — both subjects with heavy-lidded warm smiles, completely relaxed faces, cheeks squished against pillows, close together with tangled limbs, the drowsy happy expression of two people in a perfect simple moment',
      ],
      pose: [
        'lying on stomachs side by side inside the fort, propped on elbows, feet kicked up behind them, faces close together looking at a book or phone between them, classic childhood reading position reprised as adults',
        'one subject sitting cross-legged with flashlight, other lying with head on the sitter\'s lap looking up, contained in the small fort space, bodies arranged to fit the cozy dimensions',
        'tangled together on the sleeping bag floor, one subject spooning the other from behind, blankets pulled up to shoulders, faces visible above the blanket edge, fort twinkling around them',
      ],
      action: [
        'one subject reading aloud from a book with animated expression and free hand gesturing, other subject listening with chin on crossed arms, eyes on the reader\'s face rather than the book, fort fairy lights twinkling',
        'both subjects making shadow puppets on the fort sheet wall with flashlight, four hands creating overlapping shapes, faces turned to watch their creation, shared creative play',
        'one subject reaching out of the fort entrance for the hot chocolate mugs while the other holds the blanket entrance open, collaborative comfort-fetching, domestic teamwork in miniature',
      ],
      retouching: [
        'preserve pillow-squished faces, bed-head hair, no-makeup evening skin, possibly smeared chocolate on chin — this is intimate domestic play, keep every casual detail as evidence of comfort and trust',
        'maintain pajama-casual appearance — unmade-up skin, ruffled hair, lint from blankets on clothing, natural evening skin texture, zero smoothing or correction',
        'keep complete fort-night reality — messy hair, relaxed-face puffiness, snack crumbs, blanket lint, the honest appearance of two people who chose pillow forts over going out, preserved with full authenticity',
      ],
      styling: {
        subtle: 'evening-at-home basics — comfortable pajamas or loungewear, thick socks, no jewelry, hair in complete disarray from fort-building, zero makeup, blanket wrapped around shoulders, pure comfort and play',
        balanced: 'cozy coordinated loungewear — matching or complementary pajama sets in soft cotton or flannel, quality wool socks, hair loosely gathered with soft scrunchie, wedding band as only jewelry, comfortable and intentionally cozy',
        intense: 'aspirational cozy evening — premium matching sleepwear set (silk or high-quality modal), plush coordinated throw blanket, artful messy hair in silk scrunchie, subtle glow on skin from fairy light and good skincare, the pillow fort that looks like it belongs in a lifestyle campaign',
      },
    },
  ],
  // =========================================================================
  // CYBERPUNK — Neon dystopia, tech-noir romance, futuristic urban grit
  // =========================================================================
  CYBERPUNK: [
    {
      name: 'The Neon Alley Rendezvous',
      background: [
        'narrow rain-slicked alley between mega-towers, holographic advertisements projecting from walls, steam vents in pavement, exposed cable bundles running along building facades',
        'underground market passage with neon vendor signs in multiple scripts, makeshift stalls selling circuit boards and synth-food, corrugated metal walls reflecting colored light',
        'elevated walkway between buildings with transparent floor showing traffic below, LED strip railings, data-cable tangles overhead, distant cityscape of layered towers',
      ],
      lighting: [
        'neon signage from multiple sources — magenta from camera-left, cyan from camera-right, creating complementary split lighting on subjects\' faces, rain on pavement reflecting both colors',
        'vendor neon in warm amber and cool blue-white, overhead fluorescent strips at 6500K creating harsh top-light, colored bounce from metal walls creating chaotic multi-source environment',
        'LED railing strips at cool blue from below, holographic ad warm tones from above, traffic lights through transparent floor creating upward-projecting color pulses, futuristic multi-directional',
      ],
      shadows: [
        'neon split-lighting creating hard-edged magenta-cyan shadows in opposite directions, rain acting as atmospheric diffuser softening edges, deep black shadows where neither source reaches, high-contrast noir',
        'overhead fluorescent hard shadow under brows and chin at 5:1 ratio, neon side-fill reducing harshness with colored edges, gritty underground contrast, faces emerging from darkness',
        'below-up LED creating reversed shadow direction — nose shadow projecting upward, chin lit from below, unnatural but striking, holographic top-light providing corrective fill, eerie and futuristic',
      ],
      colors: [
        'classic cyberpunk magenta-cyan neon palette against dark wet surfaces, chrome and glass reflections multiplying colors, warm skin tones contrasting with cool-dominant environment, rain creating prismatic surface effects',
        'underground market amber-neon against cool white fluorescent, circuit-board green accents, warm synth-food vendor glows, corrugated metal reflecting everything in distorted color bands',
        'cold blue LED dominant with warm holographic punctuation, traffic light pulses in red-amber-green through floor, cool-toned cityscape beyond, subjects\' warm skin the only organic color in a synthetic palette',
      ],
      bokeh: [
        'sharp at f/5.6, neon sign details legible, cable bundles individually rendered, wet pavement reflections crisp showing color streaks, steam tendrils visible',
        'full sharpness at f/5.6, circuit board components visible on stall tables, vendor sign characters legible, corrugated metal rivets and rust detailed',
        'no bokeh at f/6.3, LED strip individual elements visible, data-cable insulation colors identifiable, traffic through floor detailed, distant tower architecture rendered',
      ],
      expression: [
        'covert meeting intensity — both subjects with guarded expressions, slight squinch (lower eyelid raised), scanning peripherally while maintaining connection, jaw set (masseter tensed), conspiratorial intimacy under surveillance society',
        'neon-lit defiance — both subjects with confident confrontational gazes, slightly raised chins (platysma stretched), asymmetric smiles (unilateral zygomaticus major) suggesting shared dangerous knowledge, punk attitude with romantic undercurrent',
        'rain-soaked vulnerability — wet faces with neon reflections on skin, both subjects with softened expressions despite harsh environment, genuine Duchenne micro-smiles breaking through urban armor, eyes finding warmth in each other against the cold',
      ],
      pose: [
        'one subject leaning against neon-lit alley wall, other standing close facing them, bodies forming private space in narrow passage, faces 25cm apart, one hand each on the wall beside them, shot from low angle with neon overhead',
        'walking through underground market side by side, bodies close in the crowd, one subject\'s hand on the other\'s lower back guiding through the passage, heads leaned together for conversation over market noise',
        'leaning on elevated walkway railing side by side, looking out at the cityscape below, reflections in transparent floor showing their forms from below, shoulders touching, sharing the dystopian view',
      ],
      action: [
        'one subject pulling the other into the alley by the front of their jacket, urgent romantic gesture, pulled subject stumbling forward willingly with surprised-pleased expression, rain streaming between them',
        'both subjects examining a found tech component at a vendor stall, holding it between them under a neon light to see better, faces close together over the object, four hands supporting the small device',
        'one subject adjusting a tech accessory on the other — fixing a collar comm device, adjusting a wrist display — intimate grooming gesture translated to cyberpunk context, tender maintenance',
      ],
      retouching: [
        'preserve authentic skin under neon — real skin reacting to colored light (magenta highlight, cyan shadow), visible pores catching neon, rain droplets on face reflecting colors, no smoothing, human imperfection against machine precision',
        'maintain gritty urban skin reality — smog-exposed skin, visible pores, minor blemishes, environmental exposure effects, sweat mixing with rain, punk aesthetic demands real skin not perfected skin',
        'keep raw wet-skin texture — rain on face with neon reflections, cold-flushed nose and cheeks, visible imperfections enhanced by harsh neon, human warmth and flaws as counterpoint to synthetic surroundings',
      ],
      styling: {
        subtle: 'understated urban techwear — dark fitted jacket with hidden pockets, slim cargo pants, clean black boots, minimal tech accessories (simple earpiece, dark watch), hair naturally styled, no visible makeup, functional and anonymous in the neon rain',
        balanced: 'matching techwear layers with subtle reflective accents, LED-lit wristband on one subject, chrome minimal ring, neon-accent liner on eyes, matte skin with controlled highlight, structured geometric earpiece, dark technical fabrics with weather-resistant finish',
        intense: 'full cyberpunk couple aesthetic — layered technical outerwear with visible hardware (buckles, straps, reflective panels), coordinated LED accessories pulsing in sync, chrome and titanium jewelry catching neon, bold graphic eyeliner in electric blue or magenta on both subjects, matte pale base with sharp contour, tech-visor or augmented-reality glasses, the couple that looks like they stepped out of the neon grid itself',
      },
    },
    {
      name: 'The Rooftop Datastream',
      background: [
        'mega-tower rooftop with satellite dish arrays and antenna clusters, holographic data streams visible in the air like auroras, city grid stretching to horizon below, smog layer glowing with urban light',
        'abandoned rooftop garden being reclaimed by technology — old planters with dead plants and new server racks, rooftop water tower converted to antenna, night sky obscured by drone traffic lanes',
        'helipad on corporate tower roof with landing circle markings, edge barrier with warning lights, maintenance access structures, panoramic view of layered urban strata with flying vehicles at various altitudes',
      ],
      lighting: [
        'holographic data stream glow from above in shifting blues and greens, urban light pollution from below creating warm orange upwash, mixed cosmic-tech and urban-industrial lighting on subjects',
        'server rack blue LED status lights from camera-left, converted water tower beacon rotating warm white from camera-right, drone navigation lights creating occasional colored sweeps overhead',
        'helipad edge warning lights in red-amber pulse from ground level, corporate tower logo projection in cool white from above, city strata glow creating warm ambient from all lower angles',
      ],
      shadows: [
        'holographic overhead glow creating soft downward shadows with color shift, urban upwash counteracting from below, near-dual-source cancelation with colored edges, ethereal quality',
        'server LED directional shadow from camera-left in cool blue, beacon sweep creating rotating shadow that cycles position, dynamic lighting creating ever-changing shadow environment',
        'warning light red-amber upward shadows mixed with white logo projection downward shadow, pulsing shadow intensity from warning light cycle, dramatic and unstable',
      ],
      colors: [
        'holographic blue-green data aurora against smog-orange urban glow, antenna metal silver-gray, satellite dish white, subjects bathed in cool-warm color gradient from tech-above and city-below',
        'server blue LEDs against dead plant brown-gray, converted tech industrial metal against old garden terra cotta, drone lights in assorted navigation colors, nature-tech decay palette',
        'helipad warning red-amber circles, corporate cool white logo wash, city warm orange-yellow below, vehicle lights in streams of white and red at altitude, high-contrast primary-accent palette',
      ],
      bokeh: [
        'sharp at f/7.1, satellite dish surface detail rendered, antenna array elements distinct, holographic data stream patterns visible, city grid detailed to horizon, smog layer textured',
        'full sharpness at f/6.3, server rack individual components visible, dead plant stems and new cable runs both detailed, drone silhouettes identifiable, water tower conversion hardware visible',
        'no bokeh at f/6.3, helipad markings sharp, warning light housings detailed, flying vehicle shapes distinct at various distances, urban strata layers each rendered',
      ],
      expression: [
        'above-the-world wonder — both subjects with wide eyes reflecting holographic light, mouths slightly parted, gazing at data auroras and then at each other with shared amazement, brows raised (frontalis), awestruck and connected in the moment',
        'tech-garden melancholy — both subjects with pensive expressions, gentle sad smiles (levator labii superioris with slight depressor anguli oris tension), contemplating the dead garden amid living machines, shared understanding of what was lost, finding beauty in the contrast',
        'rooftop rebel confidence — both subjects with strong power poses reflected in their expressions, chins raised, direct gazes outward over the city they refuse to submit to, slight rebellious smirks (unilateral zygomaticus), standing above the system',
      ],
      pose: [
        'sitting on rooftop edge with legs dangling over the city below, one subject leaning head on the other\'s shoulder, holographic data streams arcing overhead, shot from behind showing the vertiginous city drop and their silhouetted profiles',
        'standing among server racks and dead planters, one subject with back against a rack, other facing them with one hand on the rack beside them, faces close, bodies creating private space amid abandoned technology, shot through dead plant stems',
        'standing at helipad edge looking out at the city, side by side with hands clasped between them, wind from vehicle traffic whipping clothing and hair, resolute stance against the overwhelming urban vista',
      ],
      action: [
        'one subject reaching up to touch a holographic data stream, fingers passing through the projected light and scattering particles, other subject watching with delight and reaching their own hand to join, fingers meeting in the data aurora',
        'both subjects tending to a single surviving plant among dead ones, one holding a server-cooling water tube to irrigate it, other cupping the plant gently, preserving organic life in a machine landscape, counterculture gardening',
        'one subject pointing out a rare gap in the smog revealing actual stars, the other shielding eyes from city light to see better, shared discovery of natural beauty above the technological chaos, faces tilted upward in wonder',
      ],
      retouching: [
        'preserve real skin under sci-fi lighting — holographic color reflections on natural pores and imperfections, human skin warmth against tech-cool palette, no smoothing, imperfect humanity is the thematic point',
        'maintain authentic human skin in machine environment — perspiration from server heat, skin reacting to LED exposure, visible pores and texture, the organic against the synthetic must be visually distinct',
        'keep genuine skin reality — wind-chapped from rooftop exposure, colored light on real skin texture, cold-flushed extremities, preserve every human detail as rebellion against the perfected-surface world around them',
      ],
      styling: {
        subtle: 'functional rooftop gear — insulated dark jacket with hood, utilitarian pants with knee pads, heavy-duty boots, basic comm earpiece, no ornamental accessories, practical warmth for high-altitude exposure, hair wind-protected',
        balanced: 'tech-elevated rooftop style — structured windbreaker with reflective piping, tactical cargo pants with smart-fabric panels, magnetic-closure boots, wrist-mounted display as watch, geometric stud earrings in brushed steel, wind-styled hair with intention, matte skin base with strategic highlight on cheekbones',
        intense: 'rooftop data-runner couple — full technical layering system with visible modular attachments, matching holographic-trim jackets with LED seam accents, coordinated chrome visor accessories, bold face-framing tech jewelry (orbital earpiece, jawline chain), stark white eyeliner or UV-reactive face detail, hair in sculptural tech-ready arrangement, the silhouette pair on the skyline',
      },
    },
    {
      name: 'The Synth-Bar Booth',
      background: [
        'underground synth-bar with curved LED-embedded walls cycling colors slowly, circular booth with glossy black table, synthesized-drink dispensers with glowing liquid tubes, low ceiling with acoustic dampening tiles',
        'converted subway car repurposed as bar, original windows showing tunnel wall, new interior with neon tube lighting along luggage rack lines, retro-futurist seating in cracked vinyl, drinks served in lab beakers',
        'floating bar platform on anti-grav above street level, transparent floor showing pedestrians below, minimalist white-and-chrome interior with color-changing ambient panels, drinks in self-heating vessels',
      ],
      lighting: [
        'LED wall cycling through deep blues and purples at slow rhythm, glowing drink tubes providing warm amber point-source accents, overall dim with subjects lit primarily by table-level sources and wall wash',
        'neon tubes along ceiling in magenta and cyan (railway-car luggage rack lines), window openings showing dark tunnel, retro fluorescent under-shelf strips at warm white, mixed vintage-futurist lighting',
        'color-changing ambient panels shifting slowly through spectrum, transparent floor allowing upward street light, self-heating drink vessel warm glow on faces from table level, clean and surreal',
      ],
      shadows: [
        'LED wall wash creating soft colored shadows shifting with cycle, table-level drink glow casting upward chin and cheekbone shadows, glossy surface reflections filling shadow areas with colored bounce',
        'neon tube shadows in dual magenta-cyan creating complementary color-shadow pairs, retro fluorescent under-shelf casting subtle upward fill, mixed direction from multiple strip sources',
        'spectrum-shifting ambient creating ever-changing shadow color, transparent floor uplight minimizing under-chin shadow, drink vessel glow adding warm facial fill from below, near-shadowless surreal quality',
      ],
      colors: [
        'deep blue-purple LED walls, glowing amber drink tubes, glossy black table reflections doubling all colors, acoustic tile dark gray, subjects\' faces painted in shifting LED colors',
        'magenta-cyan neon against subway-car stainless steel and cracked brown vinyl, lab-beaker glass with colored synthetic drinks — green, blue, amber — warm skin under retro-futurist color mix',
        'clean white-chrome interior with spectrum color-change wash, transparent floor city-street tones, drink vessel warm glow, minimal palette dominated by ambient panel color of the moment',
      ],
      bokeh: [
        'sharp at f/4.5, LED wall pattern visible, drink tube liquid level visible, table surface reflections crisp, acoustic tile grid rendered',
        'full sharpness at f/5, neon tube glass detail rendered, vinyl crack patterns visible, beaker graduation marks legible, subway car rivets and handrails detailed',
        'no bokeh at f/5, ambient panel housing visible, transparent floor pedestrians detailed below, drink vessel self-heating element visible, chrome surface reflections crisp',
      ],
      expression: [
        'synth-bar intimacy — both subjects leaning in close over the table, faces lit from below by drink glow, soft knowing smiles (zygomaticus minor), half-closed eyes creating sultry connection, LED color wash shifting across their features',
        'retro-futurist amusement — one subject examining the drink in a lab beaker with raised skeptical brow (frontalis + corrugator unilateral), other watching with amused anticipation, shared humor about the absurdity of their dystopian nightlife',
        'floating-bar vertigo thrill — both subjects with slightly wide eyes from the transparent-floor sensation, nervous laughter with orbicularis oculi tension and pressed-lip smile (orbicularis oris), one gripping table edge while the other enjoys their discomfort with teasing grin',
      ],
      pose: [
        'circular booth seating with subjects on adjacent curve positions, bodies turned toward each other, knees touching under table, one subject\'s arm along the booth back behind the other, faces close in the intimate booth space',
        'facing each other across narrow subway-car table, legs interlocked under the table in the tight space, both leaning elbows on the table, drinks between them, train-car proximity forcing closeness',
        'seated at floating-bar counter on adjacent stools, one subject with feet on the transparent floor, other with feet pulled up onto stool rung avoiding the see-through surface, both facing in with bodies creating closed conversation circle',
      ],
      action: [
        'clinking glowing synthetic drinks together, vessels casting bright amber onto both faces from between them, both watching the liquid react to the impact with swirling bioluminescent effect, faces lit from glass level',
        'one subject cautiously sipping the beaker drink through a metal straw while the other watches for the reaction, taster\'s eyes widening with the unexpected flavor, watcher poised with their own beaker',
        'both subjects looking down through the transparent floor at the street life below, pointing at things, one subject pressing palm flat on the glass floor feeling the vibration of the city, other tracing patterns in the condensation on the glass',
      ],
      retouching: [
        'preserve skin under LED color wash — real skin texture with shifting color reflections, visible pores catching colored light, drink-glow warming skin from below, no smoothing, colored light on imperfect skin is the aesthetic',
        'maintain authentic skin in retro-futurist lighting — neon color casts on real human skin with all its texture, mixed warm-cool light on natural pores, keep the human element raw against the synthetic surroundings',
        'keep real skin under spectrum lighting — natural texture visible through color-changing ambient light, preserve sweat from bar warmth, keep all imperfections as proof of organic humanity in the synthetic space',
      ],
      styling: {
        subtle: 'off-duty synth-bar casual — dark fitted tee under open jacket, slim dark pants, low-profile boots, single earring or chain, no obvious tech accessories, blending into the bar crowd, understated cyberpunk nightlife',
        balanced: 'synth-bar regular style — iridescent-panel jacket or cropped tech-fabric top, fitted smart-textile pants with subtle reflective seam, chrome chain necklace, one LED wrist cuff, color-reactive nail polish catching bar light, sharp eyeliner with neon accent at outer corner, dark lip',
        intense: 'synth-bar headliner couple — full spectrum-reactive outfits with panels that shift color under bar lighting, coordinated chrome and LED jewelry system (earpieces, chains, cuffs in matching frequencies), bold graphic face design (geometric lines, holographic patches near temples), matte base with prismatic highlight, hair with fiber-optic strand accents, the couple the bar was designed for',
      },
    },
    {
      name: 'The Chrome District Bridge',
      background: [
        'massive suspension bridge over industrial canal in chrome-and-glass district, support cables thick with data conduits, water below reflecting megastructure lights, pedestrian walkway with glass windscreen panels',
        'sky-bridge connecting two corporate mega-towers at 200th floor, enclosed transparent tube with moving walkway, clouds visible at eye level through tube walls, office floors visible in towers at both ends',
        'decommissioned railroad bridge converted to elevated park, original iron truss structure with new bio-luminescent plantings in former track bed, city industrial zone visible through truss gaps on both sides',
      ],
      lighting: [
        'data-conduit cable glow in cool blue running along bridge cables, industrial canal water reflecting warm orange from factories below, bridge deck lighting in neutral white at 5000K, three-layer lighting environment',
        'office-floor spill light from mega-towers at both ends in warm 4000K, tube interior strip lighting in cool white 6000K, cloud-level ambient diffusing all sources into ethereal wraparound',
        'bio-luminescent planting glow from below in organic greens and blues, city industrial warm orange through iron truss gaps, iron structure silhouette black against glowing surroundings, natural-tech contrast',
      ],
      shadows: [
        'cable support shadows creating dramatic diagonal lines across walkway, subjects\' faces lit by mixed canal-warm and cable-cool sources, windscreen glass creating transparent shadow edges, complex industrial geometry',
        'tube interior strip light creating uniform illumination inside, tower light at both ends providing directional cues, minimal shadow modeling, bright and exposed mid-sky feeling',
        'iron truss shadow creating bold geometric grid pattern on bio-luminescent ground, subjects alternating through light and truss-shadow bands, dramatic repeating pattern, industrial rhythm',
      ],
      colors: [
        'data blue cables against industrial warm orange water reflections, chrome bridge structure silver, glass windscreen transparent with condensation, neutral deck lighting, warm skin against cool-industrial palette',
        'office warm light from tower ends, tube cool-white interior, cloud layer white-gray, transparent walls showing sky gradient from city-orange below to dark above, subjects centered in clean gradient',
        'bio-luminescent organic greens and blues from planted bed, warm industrial orange from city through trusses, iron black structure framing, nature reclaiming technology palette, subjects lit by natural-tech glow',
      ],
      bokeh: [
        'sharp at f/7.1, data conduit individual cables visible, canal water surface texture rendered, bridge structural detail clear, industrial buildings in background detailed',
        'full sharpness at f/6.3, tube construction joints visible, cloud texture rendered through walls, office floors in tower visible, moving walkway mechanism detailed',
        'no bokeh at f/6.3, iron truss rivets and joints detailed, bio-luminescent plant individual leaves visible, city industrial structures through gaps rendered, track bed conversion detail clear',
      ],
      expression: [
        'mid-crossing connection — both subjects with wind-affected faces, eyes slightly narrowed, but maintaining soft focused gaze on each other, gentle smiles persisting through the exposed environment, hair disrupted by bridge-height wind adding dynamism',
        'sky-bridge awe — both subjects with open-mouthed wonder at the cloud-level view, touching the tube wall with one hand each, turning to each other with disbelieving expressions (brows high, eyes wide), overwhelmed by altitude',
        'elevated park peace — both subjects with serene expressions amid the bio-luminescent glow, faces softly lit from below in cool natural light, relaxed brows and gentle closed-lip smiles, finding organic calm in the industrial skeleton',
      ],
      pose: [
        'walking across bridge holding hands, mid-stride, one subject pulled slightly ahead looking back at the other, wind pressing clothes against bodies, data cables creating diagonal frame above, shot from low angle ahead of them',
        'standing at the center of the sky-bridge tube, both pressing hands on opposite walls, bodies forming an arch in the enclosed space, faces turned toward each other across the tube width, clouds visible through their arms\' negative space',
        'sitting on the bio-luminescent planting bed edge, legs hanging over into the former track bed, one subject with arm around the other, both looking through a truss gap at the city, iron frame creating window-like portal for their view',
      ],
      action: [
        'one subject steadying the other against bridge wind, hands on shoulders bracing them, wind-jostled subject laughing with hair streaming sideways, shared navigation of the exposed crossing',
        'both subjects recording the cloud-level view through the tube wall with their hands pressed to the glass, breath fogging the transparent surface, one subject writing a message in the fog for the other to read',
        'both subjects smelling a bio-luminescent flower from the converted planting bed, noses close to the glowing bloom, faces lit from below by the plant\'s organic light, shared discovery of nature growing through technology\'s ruins',
      ],
      retouching: [
        'preserve wind-exposed skin — reddened from bridge-height cold wind, hair disrupted and tangled, wind-tears at eye corners, cold-flushed nose and cheeks, authentic high-altitude exposure',
        'maintain cloud-level skin — altitude pallor, slight windburn, condensation moisture on skin from tube humidity, natural skin reaction to extreme environment, no smoothing or correction',
        'keep bio-glow skin appearance — cool organic light on natural skin texture, plant-light reflections on visible pores, mixed warm-cool city light on real faces, preserve all imperfections under surreal lighting',
      ],
      styling: {
        subtle: 'bridge-crossing practical — weather-sealed dark jacket, insulated pants, grip-sole boots, basic data-visor for navigation, no decorative accessories, functional transit clothing, hair tucked under hood',
        balanced: 'chrome district commuter — structured technical coat with reflective trim at seams, fitted smart-fabric pants, magnetic-closure ankle boots, data-monocle on one eye, single chrome ear cuff, hair styled windproof, matte lip and defined brow only, functional-elegant transit look',
        intense: 'bridge-statement couple — dramatic long technical coats catching wind like capes with LED trim active, coordinated chrome and carbon-fiber accessories (matching bridge-inspired cable jewelry), full face design with chrome pigment along cheekbones, sculptural hair arrangements secured against wind, the silhouette pair that turns a bridge crossing into a runway',
      },
    },
    {
      name: 'The Augmented Reality Date',
      background: [
        'minimalist apartment with AR-projected decorations overlaying sparse real furniture, virtual window showing impossible landscape (floating islands, dual moons), real coffee table with physical and holographic objects mixed',
        'AR-enabled restaurant where menu items appear as floating holograms above empty plates, real tablecloth and cutlery with virtual floral centerpiece, other AR-dining couples visible at adjacent tables',
        'public AR park — real grass and trees with virtual creatures moving between them, holographic art installations visible to AR-enabled viewers, park benches with virtual weather dome showing perpetual sunset',
      ],
      lighting: [
        'real apartment overhead LED at 4000K supplemented by AR-projected ambient that adds virtual colored light layers — warm projected fireplace glow from camera-left, holographic window casting impossible dual-moonlight at cool blue',
        'restaurant practical lighting at 3500K overhead, holographic menu items emitting warm glow from table level, virtual centerpiece flowers casting colored light, real and virtual light layers interacting',
        'real outdoor daylight at 5500K filtered through tree canopy, AR virtual sunset dome adding warm orange overlay at 3200K equivalent, holographic art installations projecting accent colors from various positions, layered real-virtual illumination',
      ],
      shadows: [
        'real LED shadow from overhead plus virtual-projected light creating additional shadow directions that shouldn\'t physically exist, uncanny dual-reality shadow environment, faces lit from real and impossible angles',
        'overhead restaurant practical shadow with holographic fill from table reducing ratio, virtual light sources adding faint shadow cues from directions where no physical light exists, subtle and slightly surreal',
        'real tree dappled shadows on grass with AR sunset adding warm color to shade areas, virtual art installations not casting physical shadows creating a tell — real objects shadow, virtual ones don\'t, subtle visual distinction',
      ],
      colors: [
        'sparse apartment neutrals — white walls, gray sofa — overlaid with rich AR projections in jewel tones, impossible window landscape in surreal colors (purple sky, green moon), real coffee mugs as grounding warm-brown anchor',
        'restaurant warm wood and white linen real palette, holographic menu items in vivid food colors floating above, virtual centerpiece in impossible flower colors (bio-luminescent blue roses), real-virtual color distinction',
        'park natural greens and browns grounded, AR sunset dome painting everything in golden-orange overlay, holographic creatures in playful bright colors, art installations in abstract gradients, nature-enhanced-by-technology palette',
      ],
      bokeh: [
        'sharp at f/5.6, real apartment furniture detailed, AR projections rendered as slightly transparent overlays, virtual window landscape detailed, coffee table objects distinct between real and holographic',
        'full sharpness at f/5.6, tablecloth texture visible, cutlery detailed, holographic menu items rendered as semi-transparent detailed projections, adjacent tables visible with their own AR displays',
        'no bokeh at f/6.3, tree bark and leaf detail visible, grass individual blades rendered, virtual creatures detailed with slight transparency edge, art installations fully rendered, park bench wood grain clear',
      ],
      expression: [
        'mixed-reality delight — both subjects with genuine Duchenne smiles while interacting with AR content, eyes tracking virtual elements with realistic focus shifts, expression combining real connection with digital wonder, glancing between virtual marvels and each other',
        'AR dining amusement — one subject poking at a holographic menu item with curiosity (brow raised, lip corner pulled by risorius in amused skepticism), other subject laughing at the interaction with full orbicularis oculi engagement, shared humor about the absurdity of digital dining',
        'park serenity under impossible sunset — both subjects with warm relaxed expressions, half-closed eyes in the amber AR light, gentle content smiles, deliberately ignoring the virtual distractions to focus on each other, choosing real over augmented',
      ],
      pose: [
        'sitting on real sofa surrounded by AR decorations, one subject reaching through a holographic projection to touch the other\'s face, hand passing through the virtual image, real contact prioritized over digital, shot to show the layering of real and virtual',
        'leaning across the restaurant table toward each other, both hands on real table surface, a holographic dessert rotating slowly between them unnoticed as they focus on each other, AR background while real foreground connection dominates',
        'lying on real park grass looking up at the AR sunset dome, side by side, hands clasped between them on the grass, one subject with free hand reaching toward a hovering virtual butterfly, the other watching with amused tenderness',
      ],
      action: [
        'one subject removing the other\'s AR glasses gently with both hands, shifting them from augmented to real vision, removing subject with tender expression, glasses-removed subject blinking and refocusing on unenhanced reality of partner\'s face',
        'both subjects deliberately turning off their AR displays to see the real empty restaurant with plain lighting, exchanging a knowing look that says this is enough, choosing each other over the spectacle, real candle being lit as replacement',
        'both subjects chasing a virtual creature through the real park, running together hand-in-hand, laughing at the absurdity, leaping over a real bench to follow the holographic target, blending real physical joy with virtual game',
      ],
      retouching: [
        'preserve complete real skin against AR backdrop — the contrast between perfect virtual projections and imperfect real human skin IS the point, visible pores and texture are proof of reality, no smoothing would destroy the thematic tension',
        'maintain authentic human skin in mixed-reality environment — AR perfection next to real imperfection, skin texture fully preserved, the human face must look distinctly real against the virtual, every pore is a reality anchor',
        'keep genuine unprojected skin — natural texture, real imperfections, actual skin response to lighting, the philosophical core is that real beats augmented, so subjects must be undeniably authentically rendered',
      ],
      styling: {
        subtle: 'AR-casual indoor — simple comfortable clothing for home or restaurant date, minimal physical accessories (AR glasses as primary tech), clean basics in neutral tones, hair naturally styled, the physical body is simple because the virtual overlay does the decorating',
        balanced: 'mixed-reality date attire — quality basics that look good in both real and augmented views, slim-fit dark separates, subtle AR-compatible earpiece, minimalist chrome ring, clean shoes, light natural makeup, the intentional choice to look good even when the AR is off',
        intense: 'AR-native couple style — clothing designed to interact with augmented overlay (trigger-pattern fabric that activates AR effects), coordinated AR glasses as fashion statement, physical jewelry that doubles as AR anchors (rings and bracelets that project personal holograms), bold physical makeup that enhances rather than competes with AR facial overlays, the couple that merges real and virtual styling into one coherent system',
      },
    },
    {
      name: 'The Underground Transit',
      background: [
        'cyberpunk subway platform with maglev train arriving, platform edge with safety hologram barrier, ad-screens cycling rapidly on opposite wall, ventilation grates expelling steam, few other passengers in utilitarian clothing',
        'automated underground transit hub with multiple levels visible through open atrium, escalators criss-crossing between platforms, information holograms at each junction, security drones hovering at ceiling level',
        'abandoned metro station repurposed as community gathering point, original tile work partially intact under new graffiti and tech modifications, makeshift seating, guerrilla-installed power conduits tapping the rail system',
      ],
      lighting: [
        'platform fluorescent strips at 6500K overhead creating harsh even illumination, approaching maglev headlight growing warm-white from tunnel, ad-screen color wash from across tracks, steam diffusing all sources, transit-utilitarian lighting',
        'atrium multi-level lighting from various platforms creating complex layered illumination, escalator strip lights in cool white, information hologram blue glow, security drone spotlights in sweeping warm white, surveillance-industrial environment',
        'guerrilla-installed bare bulbs at 2800K in warm clusters, original station fluorescent partially functional at flickering 5500K, rail power conduit creating occasional blue spark, graffiti illuminated by mixed makeshift and decaying original sources',
      ],
      shadows: [
        'harsh overhead fluorescent casting sharp downward shadows on platform, maglev headlight creating long approaching shadows stretching behind subjects, steam diffusing shadow edges into soft gradients',
        'multi-level atrium casting layered shadows from various platform lights, escalator strip lights creating long parallel shadow lines, security drone spotlight sweeping dramatic moving shadow across scene',
        'bare bulb point-source casting hard radial shadows on tile walls, flickering fluorescent creating unstable intermittent shadow, blue spark from conduit adding momentary sharp shadow burst, gritty and raw',
      ],
      colors: [
        'transit utilitarian — platform concrete gray, safety hologram green-blue, ad-screen cycling through commercial colors, train arriving in silver-gray, steam white, fluorescent-washed muted palette with color-burst ads',
        'hub institutional — concrete levels in gray, escalator stainless steel, hologram blue-white, security drone dark gray with red indicator, multiple floor levels creating layered gray-and-light composition',
        'repurposed station — original tile cream and blue partially visible, new graffiti in vibrant spray-can palette, bare bulb warm amber areas, flickering fluorescent cool zones, power conduit blue-spark accents, rebellious color against decay',
      ],
      bokeh: [
        'sharp at f/5.6, platform tile detail visible, ad-screen content partially legible, approaching train surface detailed, steam tendrils individually visible, safety hologram edge definition clear',
        'full sharpness at f/6.3, atrium architecture fully rendered, multiple level detail visible, escalator treads and handrails detailed, security drones identifiable with individual lights visible',
        'no bokeh at f/5, original tile patterns visible under graffiti, power conduit installation hardware detailed, makeshift seating construction visible, graffiti individual tag styles rendered',
      ],
      expression: [
        'transit waiting intimacy — both subjects with soft inward-focused expressions, ignoring the transit chaos around them, one whispering to the other with lips close to ear, listener with half-smile and narrowed eyes of private amusement, their own world on the platform',
        'hub navigation teamwork — both subjects scanning holographic information with concentrated expressions, slight corrugator tension from deciphering, one pointing with certainty while the other nods, confident navigation as a unit, synchronized focus',
        'underground sanctuary ease — both subjects with relaxed open expressions unusual for the cyberpunk world, genuine smiles in the community-repurposed space, Duchenne engagement indicating real safety, postures relaxed and unguarded in the guerrilla haven',
      ],
      pose: [
        'standing at platform edge behind safety hologram, one subject\'s arm around the other\'s waist, both watching the approaching train, wind from tunnel blowing hair and clothing forward, bodies braced together against the gust',
        'riding escalator together, one step apart with the lower subject leaning back against the upper, upper subject\'s hands on lower\'s shoulders, ascending between transit levels, diagonal composition following the escalator angle',
        'sitting on makeshift seating in the repurposed station, one subject cross-legged on a cushion on the floor, other on a jury-rigged bench, leaning toward each other over the height difference, warm-bulb lit community space around them',
      ],
      action: [
        'both subjects sprinting for the closing train doors, one already through pulling the other by the hand, halfway subject reaching back with other hand for the running partner, urgency and partnership in transit chaos',
        'one subject pulling up a holographic transit map between them and tracing the route with a finger while the other follows the gesture, planning together, heads close over the floating display, collaborative navigation',
        'both subjects sharing food from a vendor bag in the guerrilla station, passing items back and forth on the makeshift bench, one warming hands on a heated drink container while the other breaks bread and offers half, underground community intimacy',
      ],
      retouching: [
        'preserve transit-worn skin — fluorescent light revealing every pore and imperfection, commuter fatigue visible, urban exposure effects on skin, harsh light is unflattering and that authenticity is essential',
        'maintain hub environment skin — surveillance-bright lighting leaving nowhere to hide, natural skin fully exposed, perspiration from underground heat, travel-worn appearance, real commuter skin',
        'keep guerrilla-station authenticity — warm bare-bulb glow on imperfect skin, urban grime if present, relaxed underground community appearance, no smoothing, the rawness is the safe-space aesthetic',
      ],
      styling: {
        subtle: 'underground commuter basics — dark practical jacket, utilitarian pants with cargo pockets, worn comfortable boots, transit pass on lanyard, earbuds or basic earpiece, no decorative accessories, blending with the transit crowd',
        balanced: 'transit-ready techwear — structured dark parka with reflective safety detail, fitted tactical pants, clean technical boots, chrome chain as visible accessory, basic ear cuff, dark nail polish, underground-chic grooming with sharp brow line and matte lip',
        intense: 'underground counterculture couple — layered punk-tech hybrid with studded technical fabric, customized boots with LED soles, bold chrome and leather jewelry systems (collar chains, stacked cuffs), graphic face detail (transit-map face paint, circuit-pattern temporary tattoo near temple), hair in bold color or sculptural arrangement, the couple that turns a platform wait into a statement',
      },
    },
  ],
  // =========================================================================
  // SUPERCARS — Automotive luxury, speed culture, power couple with machines
  // =========================================================================
  SUPERCARS: [
    {
      name: 'The Showroom Reveal',
      background: [
        'high-end automotive showroom with polished concrete floor, single supercar on raised platform with focused spotlights, glass walls showing night cityscape beyond, minimal furniture — one designer sofa',
        'private collector\'s garage with 6-car bay, carbon-fiber wall panels, LED-strip floor markings, tool wall with custom equipment, featured car in center with garage door half-raised showing driveway beyond',
        'brand launch event space with the car under a silk cover about to be unveiled, corporate branding on backdrop, champagne station to one side, VIP seating in arc formation, dramatic ceiling-hung spotlights',
      ],
      lighting: [
        'focused overhead spots at 5000K on car and subjects creating defined light pool, showroom ambient very dim beyond the pool, glass wall letting city night light provide depth, car paint reflecting spots creating secondary light sources',
        'LED floor strip lights at 4000K providing upward fill, overhead bay lighting at 5500K, open garage door allowing late-day natural light at 4500K from behind, three-layer mixed-direction lighting on car and subjects',
        'event spotlights in cool white 5500K from ceiling, warm accent uplighting from floor at 3000K on backdrop, silk cover creating soft reflected light on nearby subjects, dramatic event lighting with deliberate contrast',
      ],
      shadows: [
        'focused spot creating defined shadow pool around subjects and car, rapid falloff into showroom darkness, car body reflections bouncing fill onto subjects\' undersides, high-contrast spotlight drama at 5:1 ratio',
        'LED upward fill reducing overhead shadow to 2:1 ratio, garage-door backlight creating rim on subjects and car, floor strips adding futuristic upward-shadow element, well-lit but directional',
        'overhead event spots creating defined downward shadows, uplighting warm fill reducing ratio to 3:1, silk cover reflecting soft diffused light, professional event lighting designed for drama',
      ],
      colors: [
        'showroom minimalism — polished concrete gray, car paint as dominant color statement (deep red, electric blue, or carbon black), chrome and glass accents, night city amber-blue through glass, subjects\' attire complementing car color',
        'collector garage industrial palette — carbon-fiber weave black-silver, LED cool white-blue, tool steel gray, car paint providing vivid color accent, warm natural light through door adding amber contrast',
        'event luxury — silk cover in cream or black, corporate brand colors on backdrop, champagne gold accents, car paint revealed color as the centerpiece, matte black stage floor, subjects in coordinated formal wear',
      ],
      bokeh: [
        'sharp at f/5.6, car paint surface reflection quality visible, showroom furniture design identifiable, city through glass detailed, concrete floor polish reflection of spots crisp',
        'full sharpness at f/6.3, carbon-fiber wall panel weave visible, LED strips individual elements rendered, car body panel lines and vents detailed, tool wall hardware identifiable',
        'no bokeh at f/5.6, silk cover fabric drape folds detailed, corporate branding legible, champagne glasses on station rendered, ceiling spotlight housings visible',
      ],
      expression: [
        'showroom desire — both subjects with wide appreciative eyes scanning the car, one subject with slight parted lips of desire (levator labii superioris relaxed, mouth naturally opening in want), other with knowing smile of anticipation, shared automotive lust',
        'collector pride — both subjects with confident satisfied expressions, chins slightly raised, closed-lip smiles with zygomaticus major engaged, eyes narrowed in possessive appreciation, the look of people surveying something they earned',
        'reveal excitement — both subjects with high-energy anticipatory expressions, wide eyes (levator palpebrae maximal), raised brows (frontalis), one gripping the other\'s arm in pre-reveal tension, barely contained excitement',
      ],
      pose: [
        'one subject sitting on the showroom sofa, other standing with a hand on the car\'s roof, both turned toward each other across the car — the machine as shared object of desire between them, triangular composition of car-subject-subject',
        'both subjects leaning against the car side by side, backs against the driver and passenger doors respectively, arms crossed in matching power pose, heads turned toward each other with slight lean, car supporting them literally and symbolically',
        'one subject seated in the car\'s driver seat with door open and one leg out, other crouching beside the open door with forearm on the door top, faces at same level for intimate exchange, car framing them',
      ],
      action: [
        'one subject running fingertips along the car\'s body line from hood to door with reverent touch, other subject watching the caress with amused raised-eyebrow expression, shared sensual appreciation of form',
        'both subjects examining the car\'s engine bay together, one pointing at a component with informed gesture, other leaning in to see with genuine interest, hood raised with hydraulic struts visible, collaborative technical appreciation',
        'one subject opening the car door for the other with ceremonial gesture, standing aside as the other ducks to enter the low cabin, chivalrous-automotive-ritual blend, the car as chariot',
      ],
      retouching: [
        'preserve real skin against showroom perfection — car paint is flawless, human skin is not, this contrast highlights humanity, keep all pores and imperfections visible, no skin smoothing next to machine smoothness',
        'maintain authentic skin under commercial lighting — visible pores under spots, natural perspiration from excitement, skin texture fully preserved, human warmth beside machine precision',
        'keep genuine event skin — formal wear on real bodies, natural skin under event lighting with all its texture, preserve perspiration from excitement and champagne flush, real people not car-show models',
      ],
      styling: {
        subtle: 'showroom casual-smart — clean dark jeans and fitted shirt or blouse, clean leather shoes, simple watch, no overwhelming accessories that compete with the car, hair neatly styled, light natural grooming, the car is the star',
        balanced: 'automotive event polish — tailored blazer over quality tee for one subject, elegant shift dress for other, coordinated leather goods (belt, bag, shoes), quality watch matching car trim metal tone, refined jewelry that complements not competes with chrome, polished natural makeup with defined eye',
        intense: 'showroom power couple — tailored dark suit or sleek cocktail dress with premium fabric catching spot lights alongside the car paint, coordinated luxury accessories (designer watch echoing dashboard aesthetic, statement jewelry in car-trim metals), quality leather shoes with visible craftsmanship, sophisticated makeup with contour makeup and precise lip, the couple that looks like they belong on the showroom floor next to the car',
      },
    },
    {
      name: 'The Coastal Highway',
      background: [
        'convertible supercar on a Mediterranean corniche road, cliff dropping to turquoise sea on one side, rock face with flowering bushes on the other, road curving ahead with no traffic, clear sky',
        'sports car parked at a Pacific Coast Highway overlook, wide view of ocean and beach below, golden grass hillside above, two-lane road disappearing into coastal fog ahead, guardrail with reflectors',
        'supercar mid-drive on a mountain coastal road, drone perspective showing the car on a switchback with sea far below, hairpin curve with stone wall edge, Mediterranean pine trees on the inland side',
      ],
      lighting: [
        'Mediterranean afternoon sun from above-right at 5400K, sea surface reflecting additional blue-toned fill from below-left, cliff providing warm stone bounce, bright and warm with strong directional modeling',
        'late afternoon Pacific sun from camera-left at 4200K, golden light on hillside and subjects, fog ahead diffusing the sun into soft wrap, warm and atmospheric with soft shadow edges',
        'overhead sun from directly above at 5600K penetrating open car cabin, sea reflection from far below adding cool blue ambient, pine shade creating filtered moments, strong overhead light with environmental fill',
      ],
      shadows: [
        'afternoon directional shadows from above-right at 2.5:1 ratio, sea-bounce providing cool blue fill on shadow side, cliff warm fill from camera-right, well-modeled with complementary warm-cool shadow fill',
        'golden-hour soft shadows with fog diffusion, shadow edges very soft, ratio 2:1, golden grass providing warm reflected fill from above, atmospheric and romantic',
        'overhead car-cabin shadow with sun directly above, subjects partially shaded by windscreen frame, sea-reflected cool fill from one side, pine-filtered moments alternating with full sun on switchbacks',
      ],
      colors: [
        'Mediterranean palette — turquoise sea, limestone cliff cream, flowering bush pinks and purples, road asphalt dark gray, car paint vivid against natural backdrop, warm skin in strong sun',
        'Pacific coast palette — golden grass warm yellow, ocean deep blue-green, fog gray-white, car paint catching golden light, road gray with yellow line, warm skin in golden afternoon light',
        'aerial coastal palette — deep blue sea far below, road gray ribbon, pine forest dark green, stone wall warm gray, car paint as moving color accent on the landscape, Mediterranean earth tones',
      ],
      bokeh: [
        'sharp at f/8, sea surface texture visible, cliff rock geological detail rendered, flowering bush individual blooms visible, road surface texture and markings clear, car body lines crisp',
        'full sharpness at f/7.1, ocean wave patterns visible, hillside grass individual stalks in near ground, fog texture in distance, guardrail reflector detail rendered, car catching golden light on every panel',
        'no bokeh at f/8 (drone perspective), switchback road entire visible length sharp, sea surface detailed, pine tree individual silhouettes distinct, stone wall mortar lines visible, car detail despite distance',
      ],
      expression: [
        'open-road exhilaration — both subjects with wind-stretched smiles, eyes partially closed from airflow (orbicularis oculi against wind), hair streaming backward, pure speed-joy with Duchenne engagement despite squinting, uninhibited driving pleasure',
        'overlook appreciation — both subjects with wide-eyed panoramic gaze, jaws slightly dropped (depressor labii inferioris relaxed) in view-appreciation, one turning to the other with this-is-incredible expression, shared discovery of the vista',
        'switchback thrill — driver with focused expression (slight corrugator tension, eyes narrowed in concentration), passenger with mix of excitement and nervous trust (wide eyes, gripping door handle, smile despite white knuckles), shared adrenaline with different responses',
      ],
      pose: [
        'convertible — passenger subject standing up through the car with arms spread wide catching wind, driver with one hand on wheel reaching up with the other to hold the standing partner\'s hand, dynamic height difference, shot from chase car behind',
        'both subjects out of the car at the overlook, leaning back against the hood, arms crossed or at sides, both gazing at the ocean, car as furniture for their contemplation, bodies side by side with hips touching, casual power couple pose',
        'driver focused on the switchback road, both hands on wheel, passenger turned in seat to look at the driver\'s profile with open admiration, one hand on the driver\'s shoulder, the car interior framing their connected-yet-different-focus moment',
      ],
      action: [
        'passenger tossing a scarf or hat into the wind behind the moving convertible, trail of fabric catching sunlight, driver glancing over with wind-squinted amusement, shared liberation gesture on the open road',
        'both subjects taking a selfie together at the overlook with the car and coast behind them, one holding phone with extended arm, other pressing close with arm around the photographer, authentic tourist-with-supercar moment',
        'driver downshifting into a curve with visible gear-change hand movement, engine-note-change moment, passenger bracing with one hand on dash and grinning at the G-force, shared mechanical-emotional experience of the road',
      ],
      retouching: [
        'preserve wind-exposure effects — windswept tangled hair, sun-reddened cheeks, wind-tears at eye corners, sunscreen residue, squint lines from bright driving, full open-air automotive reality',
        'maintain road-trip skin — hours of sun exposure on faces, natural perspiration from convertible heat, relaxed road-trip grooming level, authentic driving-day appearance',
        'keep genuine driving skin — concentration perspiration on driver, wind-burn on both, dust from open road on surfaces, natural hair chaos from convertible driving, complete automotive adventure authenticity',
      ],
      styling: {
        subtle: 'road-trip driving casual — quality sunglasses, comfortable driving shoes, casual shirt or light jacket, wind-ready hair tied back or under cap, no fussy accessories that don\'t survive a convertible, practical driving comfort',
        balanced: 'coastal driving style — quality aviator or wrap sunglasses, leather driving gloves tucked in belt, fitted casual shirt or elegant blouse, tailored shorts or chinos, silk scarf for wind protection doubling as accessory, clean leather driving shoes, natural sun-protected makeup, windswept-styled hair',
        intense: 'supercar lifestyle editorial — designer sunglasses matching car aesthetic, premium leather driving jacket or silk blouse with visible quality, coordinated luxury watch that echoes dashboard design, statement jewelry visible despite wind (bold cuff, statement earrings in secure settings), hair styled for convertible drama (flowing or sculptured to catch wind), wind-proof glamour makeup with defined eye and lasting lip, the couple that makes a coastal drive look like an automotive advertisement',
      },
    },
    {
      name: 'The Midnight Rally',
      background: [
        'underground parking structure at night, concrete pillars with yellow caution paint, fluorescent tube lighting, performance car with popped hood and tool kit visible, tire marks on concrete floor',
        'isolated mountain road at night, headlights illuminating a straight stretch, starfield sky above, dark forest walls on both sides, road reflectors creating vanishing-point dotted line into darkness',
        'industrial waterfront at 2am, warehouses with corrugated walls, wet cobblestone reflecting car headlights and taillights, harbor cranes silhouetted against distant city glow on the horizon',
      ],
      lighting: [
        'parking fluorescent at harsh 6500K overhead creating unflattering direct light, car engine bay drop-light at 5000K from below-center, phone flashlight supplementing in warm 4000K, gritty multi-source garage lighting',
        'car headlights projecting strong warm-white beams forward at 5500K, dashboard instrument glow in amber-orange from below at 2800K, starlight ambient providing faint cool wash, isolating darkness beyond light cone',
        'headlight bounce off wet cobblestone creating diffused warm ground-level fill, taillights casting red accent from behind, distant city glow creating warm sky-ambient, harbor crane working lights adding occasional spot of industrial white',
      ],
      shadows: [
        'harsh fluorescent overhead casting sharp downward shadows on parking concrete, engine bay drop-light casting upward dramatic under-chin shadow, phone flashlight adding mobile shadow direction, gritty multi-source',
        'headlight beams creating long forward shadows on road surface, dashboard glow casting soft amber upward shadow on ceiling, total darkness beyond light cone creating absolute shadow boundary',
        'wet cobblestone reflecting and softening headlight shadows into diffused warm pools, taillight adding red-tinted shadow fill from behind, crane working lights casting occasional sweeping industrial shadow',
      ],
      colors: [
        'parking concrete gray, caution yellow paint, fluorescent green-white cast, tool kit chrome and red, car paint catching harsh light with visible surface detail, tire-mark rubber black, industrial-utilitarian night palette',
        'headlight white cone in surrounding darkness, dashboard amber instrument cluster, road reflector silver-orange, star-field cold blue-black, forest wall dark green-black, car paint reflecting star and headlight sources',
        'wet cobblestone reflecting mixed warm headlight and red taillight creating magenta-amber color blend, warehouse corrugated silver-gray, crane silhouette industrial black, harbor water reflecting distant warm city',
      ],
      bokeh: [
        'sharp at f/5, concrete pillar texture visible, fluorescent tube housings detailed, tool kit individual items identifiable, tire marks on floor pattern visible, car engine bay components rendered',
        'full sharpness at f/4.5, headlight beam cone visible, road reflectors distinct, star-field individual stars visible, forest tree silhouette edge detailed, dashboard gauge details legible',
        'no bokeh at f/5, wet cobblestone individual stones visible, warehouse corrugation pattern rendered, crane structure detailed, harbor water reflection detail visible, car light pools on ground textured',
      ],
      expression: [
        'garage-night focus — both subjects with concentrated mechanical expressions, one bent over engine with corrugator-furrowed brow and flashlight in mouth (orbicularis oris gripping), other handing a tool with helpful anticipation and slight encouraging smile',
        'night-drive intensity — driver with narrowed eyes and set jaw (masseter engaged) reading the dark road, absolute focus, passenger with alert wide-eyed expression scanning for obstacles, trust and shared vigilance, intimacy of shared risk',
        'post-drive adrenaline — both subjects with blown-wide pupils from darkness and excitement, breathless open-mouth grins, one subject with hands still trembling on steering wheel, other with I-can\'t-believe-we-did-that expression (brows high, cheeks flushed)',
      ],
      pose: [
        'both subjects bent over the open engine bay, one reaching deep into the engine with wrench, other holding the drop-light and pointing at a component, heads close together over the mechanical complexity, bodies forming arch over the engine',
        'both in car during night drive, shot through passenger window, driver square to the road with both hands on wheel, passenger turned partially toward driver with one hand on the center console between them, instrument glow lighting both from below',
        'leaning against the car at the waterfront, engine ticking as it cools, both subjects holding drinks (thermos coffee), bodies against the warm hood, looking at the harbor view, decompressing from the drive together',
      ],
      action: [
        'one subject torquing a bolt while the other steadies the component, coordinated mechanical teamwork, grease on both pairs of hands, focused four-handed precision work, car as shared project',
        'driver one-hand reaching for the passenger\'s hand on the center console without taking eyes off the dark road, a squeeze of connection at high speed, passenger meeting the hand while maintaining their lookout scan ahead',
        'one subject pouring coffee from thermos for the other, steam rising in the cold night air between them, receiving subject wrapping both hands around the warm cup, post-drive ritual of care and warmth',
      ],
      retouching: [
        'preserve garage-night skin — grease smudges on faces and hands, harsh fluorescent revealing every pore, perspiration from physical work, smudged forehead from wiping brow with greasy hand, full workshop authenticity',
        'maintain night-drive skin — dashboard-lit from below with all texture visible, fatigue visible in eyes, adrenaline flush, night-adapted pupils large, authentic late-night driving face',
        'keep post-drive raw appearance — cold-night flushed cheeks and nose, wind-disheveled hair, fatigue and adrenaline combined, coffee steam warming cold-exposed skin, real midnight adventure aftermath',
      ],
      styling: {
        subtle: 'midnight garage practical — dark tee or work shirt, dark jeans, boots suitable for workshop floor, no jewelry except durable watch, hair tied back or under cap, zero makeup, pure mechanical authenticity',
        balanced: 'rally-night style — quality dark henley under leather or bomber jacket, fitted dark jeans with clean profile, driving boots, luminous dial watch visible in dark, simple chain tucked into collar, hair styled wind-ready, minimal grooming for night run, the rally couple aesthetic',
        intense: 'midnight automotive drama — premium racing-inspired jacket with quality hardware, fitted black-on-black separates, driving gloves in fine leather, bold chronograph watch catching streetlight, statement jewelry in dark metals (black titanium, gunmetal), smokey dark eye makeup that works in dashboard light, hair deliberately styled for the wind of speed, the couple that turns a garage meet into a film noir scene',
      },
    },
    {
      name: 'The Concours Elegance',
      background: [
        'manicured estate lawn concours d\'elegance event, rows of pristine classic and exotic cars on emerald grass, white exhibition tents, well-dressed attendees strolling between displays, manor house visible in background',
        'waterfront concours with yachts moored beyond the car display, red carpet between exhibition positions, photographer pit area, judges with clipboards, each car on its own display carpet with information placard',
        'hilltop country club concours, rolling fairways visible beyond the display field, ancient oak trees providing shade over some positions, bunting and pennant flags marking the exhibition route, blue sky with cumulus clouds',
      ],
      lighting: [
        'midday estate sun from above at 5600K, white tent canopies providing diffused shade zones, car paint reflecting sky and ground creating fill, bright and even with gentle directional cue from sun angle',
        'waterfront afternoon sun from camera-right at 5200K, water surface reflecting additional fill from left, red carpet creating warm reflected uplighting from below, clear and photogenic event lighting',
        'afternoon sun filtered through oak canopy creating dappled shade, cumulus clouds providing occasional diffusion, fairway open-sky fill from distance, alternating direct and shade zones across the hillside display',
      ],
      shadows: [
        'tent-diffused shade zones with minimal directional shadow, open areas with overhead sun creating short shadow under chin, ratio 2:1, green grass reflecting warm-toned fill upward',
        'afternoon directional shadow from camera-right at 2.5:1 ratio, water bounce and red carpet uplighting filling shadows warmly, well-lit and flattering for outdoor event',
        'oak dappled shade creating organic pattern on subjects and cars, no harsh single shadow, cumulus diffusion softening direct sun periodically, gentle and varied throughout the event space',
      ],
      colors: [
        'emerald grass, white tent clean, manor house honey stone, classic car paints in period-correct colors (British racing green, Italian red, French blue), well-dressed attendee palette of cream, navy, pastels',
        'waterfront blue water backdrop, red carpet vivid accent, car paints highly polished reflecting surroundings, yacht white, judge formal dark attire, information placard cream with black text',
        'fairway green rolling into distance, oak canopy deep green, bunting in multi-colors, cumulus white against blue sky, car paints gleaming in partial shade, country club natural and manicured palette',
      ],
      bokeh: [
        'sharp at f/7.1, other cars in row detailed, tent structure visible, manor house architectural detail rendered, lawn stripe pattern visible, attendees identifiable in background',
        'full sharpness at f/6.3, yacht mast and rigging detailed, red carpet texture visible, placard text legible, photographer equipment identifiable, car paint reflections showing surroundings',
        'no bokeh at f/7.1, oak canopy individual leaves visible, fairway mowing pattern rendered, bunting individual pennants detailed, distant cloud structure rendered, car surfaces reflecting trees',
      ],
      expression: [
        'concours elegance — both subjects with refined satisfied expressions, subtle closed-lip smiles (levator anguli oris barely engaged), confident relaxed brows, the composed pleasure of people in their element at an exclusive event, effortless sophistication',
        'judging anticipation — both subjects watching judges approach with controlled nervous expressions, slight lip compression (orbicularis oris), eyes tracking the judges while maintaining composed demeanor, one subject\'s hand finding the other\'s behind their backs',
        'award celebration — both subjects with genuine breaking-through-composure smiles, Duchenne activation overwhelming the refined facade, one subject with slight surprised brow raise, cheeks flushed with pride, formality cracking under authentic joy',
      ],
      pose: [
        'standing beside their exhibited car, one subject\'s hand resting on the car\'s roof, other subject with arm through the first\'s arm, both facing the viewing crowd, composed exhibition stance with aligned posture, elegant couple-and-car presentation',
        'strolling arm-in-arm through the exhibition row, examining other entries, both in tailored attire, matched stride, one subject leaning toward a car with interested tilt, other following the lean, synchronized movement through the field',
        'seated in event chairs near their car display, legs crossed in mirror poses, one subject reviewing the program, other scanning the competition with confident assessment, bodies angled 20 degrees toward each other while facing outward',
      ],
      action: [
        'one subject polishing an imaginary spot on their car\'s fender with a soft cloth while the other holds the chamois supply, pre-judging perfectionism, four hands in car-care choreography, shared obsessive preparation',
        'both subjects accepting an award trophy together, four hands on the cup between them, trophy raised slightly, photographer flashes suggested by bright catchlight in eyes, formal acceptance with shared pride',
        'one subject opening a champagne bottle at their car\'s display position while the other holds crystal flutes ready, celebration of placing, fizz erupting as both subject laugh with surprise at the force, formality punctured by champagne comedy',
      ],
      retouching: [
        'preserve event-dressed skin — natural texture under concours attire, slight sun-warmth on exposed skin, visible pores under event lighting, maintain authentic appearance of real people at a real event, no smoothing despite formal context',
        'maintain genuine celebration skin — pride flush on cheeks, slight perspiration from outdoor event warmth, authentic expression lines from genuine smiles breaking through composure, every character line preserved',
        'keep real outdoor event appearance — sun exposure effects despite elegant dress, natural skin texture visible, heat from afternoon sun causing natural perspiration, real people at a real event not magazine-smoothed',
      ],
      styling: {
        subtle: 'smart concours casual — clean linen or oxford shirt, pressed chinos, polished loafers, simple quality watch, no tie, sunglasses, minimal and respectful of the event without overdressing, practical for walking on grass',
        balanced: 'classic concours elegance — summer suit in linen or light wool for one subject, elegant garden-party dress for other, polished leather shoes, period-appropriate watch echoing exhibited cars era, hat or fascinator as event accessory, refined natural makeup suited for outdoor light, coordinated metals and earth tones',
        intense: 'full concours glamour — tailored bespoke suit or couture garden dress with visible quality construction, period-matched accessories (vintage-inspired sunglasses, heritage watch, elegant hat), premium leather goods, statement jewelry appropriate to event formality (pearl choker, classic gold cufflinks), sophisticated makeup with matte refined base and defined feature, the couple that belongs on the front of the concours program',
      },
    },
    {
      name: 'The Pit Lane Connection',
      background: [
        'race track pit lane during practice session, concrete pit wall with sponsor logos, tire barriers visible beyond, team garages with car on jacks in background, tool trolleys and air hoses on ground',
        'race paddock behind the garages, hospitality area with team-branded furniture, screens showing live telemetry data, mechanics walking between units, car on transport dollies being moved',
        'control tower viewing deck overlooking race start-finish straight, timing screens and radio equipment on desk, circuit panorama with grandstands opposite, flag marshal positions visible along the track',
      ],
      lighting: [
        'pit lane mixed lighting — open sky at 5500K overhead, garage fluorescent at 6000K spilling from behind, concrete wall reflecting warm sun from track side at 5000K, multi-directional motorsport facility lighting',
        'paddock canopy shade at 5800K from open sky, team furniture under branded awnings with warm ambient, screens providing blue telemetry glow, industrial overhead walkway lights supplementing at 4500K',
        'control tower interior — large windows allowing panoramic natural light at 5500K from all directions, timing screen glow adding cool blue, desk lamp for paperwork at 3500K, bright observation-post lighting',
      ],
      shadows: [
        'pit wall creating shade on one side, open sky overhead providing fill, garage light from behind eliminating back-shadow, complex motorsport environment with well-lit subjects, ratio 2:1',
        'canopy shade reducing shadow to minimum, screens adding cool fill from table level, even and open paddock lighting, slight shadow under chin from overhead sky angle',
        'near-flat panoramic window light from all sides, timing screen adding cool accent shadow direction, bright and observation-appropriate, very gentle modeling on subjects',
      ],
      colors: [
        'pit lane industrial — concrete gray, sponsor logo vivid colors (team-specific), tire barrier red-white or blue-yellow, tool trolley red or blue, racing suit team colors, car livery as dominant color statement',
        'paddock team-branded — furniture in team colors against facility gray, telemetry screen data in green and red on black, mechanic overalls in team livery, hospitality area slightly more refined but still industrial-adjacent',
        'control tower functional — gray desk equipment, screen blue-green data displays, window view of track gray and grandstand colors, flag marshals\' signal colors (yellow, green, red, checkered), panoramic racing palette',
      ],
      bokeh: [
        'sharp at f/6.3, sponsor logos legible, car on jacks detailed showing suspension components, tool trolley contents identifiable, pit wall texture and markings visible',
        'full sharpness at f/5.6, telemetry data on screens legible, mechanics in background identifiable, car transport dollies and car livery detailed, paddock infrastructure visible',
        'no bokeh at f/7.1, circuit panorama detailed including grandstand structure, flag marshal positions visible, timing screen data legible, radio equipment detailed on desk',
      ],
      expression: [
        'shared motorsport intensity — both subjects with focused attentive expressions watching the track, eyes tracking a passing car with synchronized head movement, slight tension in jaw from competitive investment, one subject squeezing the other\'s hand in excitement without looking away from the action',
        'paddock insider confidence — both subjects with relaxed but knowing expressions, slight smiles of people who belong in this exclusive space, comfortable with the noise and chaos around them, one subject explaining a technical point with animated brow, other nodding in understanding',
        'victory reaction — both subjects leaping from control tower seats, fists raised, wide-open mouths in victory shout, full Duchenne activation with tears of joy possible, uninhibited emotional explosion at a race outcome, months of investment released in one moment',
      ],
      pose: [
        'standing at pit wall side by side, both leaning forward on elbows on the wall top, chins on hands, watching the track intently, matching forward-lean posture, racing headsets around necks, bodies aligned in shared anticipation',
        'sitting in paddock hospitality chairs, one subject leaning over the other\'s shoulder to see a telemetry screen, bodies overlapping in the lean, pointing at data with one hand while other hand rests on the seated subject\'s shoulder',
        'standing at control tower window, one behind the other, back subject\'s arms around front subject\'s waist, both looking out at the panoramic circuit view, binoculars hanging from one subject\'s neck, shared elevated vantage',
      ],
      action: [
        'one subject helping the other put on ear protection before a loud practice session, careful fitting of the ear defenders, intimate head-level handling, adjusting the band with gentle precision, faces close during the fitting',
        'both subjects reacting to a near-miss on track — simultaneous gasp captured, one gripping the other\'s forearm, other hand on own chest, eyes wide and fixed on the same point, synchronized involuntary stress reaction',
        'post-session debrief — both subjects reviewing timing data on a shared screen, one scrolling through lap times while the other compares notes from a pocket notebook, heads together over the data, analytical teamwork in motorsport context',
      ],
      retouching: [
        'preserve motorsport environment skin — sunburn from track-side hours, wind-blown hair from open pit lane, grime and rubber-dust on exposed skin, ear-protector marks on hair, authentic race-day appearance',
        'maintain paddock-realistic skin — casual motorsport attire on real bodies, natural skin under harsh facility lighting, perspiration from heat and excitement, no smoothing of track-day wear',
        'keep victory-moment raw skin — tears cutting through dust, emotional flush, hoarse-voice tension visible in neck, perspiration from stress and celebration, every authentic moment of the emotional release preserved',
      ],
      styling: {
        subtle: 'pit-lane spectator basics — team or racing polo shirt, comfortable shorts or jeans, closed-toe walking shoes for paddock access, lanyard with credentials, ear protection around neck, cap for sun, practical motorsport spectator gear',
        balanced: 'paddock-pass style — quality team-branded or racing-inspired polo or button-down, well-fitted chinos or cargo shorts, quality motorsport sunglasses, sport chronograph watch, clean paddock-suitable shoes, simple jewelry safe for noisy environment, SPF-protected natural makeup, the informed motorsport enthusiast couple',
        intense: 'VIP motorsport couple — premium paddock attire (team-affiliated but luxury-level, not merchandise-grade), designer racing-heritage sunglasses, luxury motorsport chronograph catching sunlight, statement accessories that signal serious enthusiast status (vintage race memorabilia piece, heritage brand collaboration item), refined sun-proof makeup, the couple that gets waved through to the pit wall',
      },
    },
    {
      name: 'The Restoration Workshop',
      background: [
        'classic car restoration workshop with bare chassis on rotisserie, body panels hung on wall hooks, parts sorted in labeled bins, concrete floor with oil stains, rolling tool cabinets, vintage car posters on walls',
        'home garage workshop with a classic car in mid-restoration — primer-gray body, chrome parts laid out on workbench with newspaper underneath, shop manuals open on a stool, parts-washer in corner, radio on shelf',
        'specialist paint booth with car body in fresh paint, still-wet surface reflecting overhead lighting, masking tape and paper on windows and trim, spray guns hanging on wall, ventilation ducting visible',
      ],
      lighting: [
        'workshop overhead fluorescent banks at 5500K providing bright even work light, supplemented by portable halogen work lights at 3200K directed at specific project areas, mixed color temperature practical workshop lighting',
        'garage overhead single fluorescent tube at 6000K, supplemented by clamp-on work light directed at the project at 3000K, open garage door providing natural daylight at 5200K from behind, three-source workshop lighting',
        'paint booth strip fluorescent at 6500K providing even shadowless illumination designed to reveal paint surface imperfections, very bright and clinical, flat lighting by design for quality inspection',
      ],
      shadows: [
        'overhead fluorescent banks creating minimal shadow, supplemented by angled work lights adding directional cues, well-lit workshop with shadow only in deep mechanical recesses, practical and bright',
        'mixed shadow direction from three sources, gentle modeling, fluorescent cool shadow on one side, work light warm on the other, open door providing backlight rim, complex but naturally bright',
        'paint booth near-shadowless by design, fluorescent strips arranged to eliminate shadow that could hide surface defects, very flat lighting, subjects appear well-lit from all angles with minimal modeling',
      ],
      colors: [
        'workshop industrial — bare metal silver, rust orange-brown, primer gray, tool cabinet red or blue, oil-stain rainbow on concrete, chrome parts brilliant silver, vintage poster faded colors, fluorescent-lit neutral palette',
        'home garage warm — primer gray car, chrome parts silver, newspaper yellow-brown, shop manual cover colors, radio vintage hue, natural wood workbench, concrete gray with warm halogen spots adding amber',
        'paint booth controlled — fresh paint color as dominant element (any color vivid and wet-glossy), masking tape green or blue, paper brown, spray gun aluminum, white booth walls, clinical environment with one vivid color element',
      ],
      bokeh: [
        'sharp at f/6.3, chassis rotisserie mechanical detail visible, wall-hung panel shapes and curves detailed, bin labels legible, tool drawer contents visible, poster details rendered',
        'full sharpness at f/5.6, primer surface showing every imperfection (the point), chrome parts showing finger-print handling marks, manual page content legible, newspaper date visible',
        'no bokeh at f/7.1, wet paint surface reflection quality visible (critical for story), masking edge precision detailed, spray gun nozzle detail rendered, ventilation ducting joints visible',
      ],
      expression: [
        'restoration focus — both subjects with absorbed concentration, slight corrugator brow tension, eyes narrowed examining a part detail, one subject with tongue out slightly in concentration (genioglossus), other with jaw set in assessment, shared mechanical meditation',
        'breakthrough satisfaction — both subjects leaning back from the work with relief-smiles, one wiping brow with forearm leaving a grease streak, other with hands-on-hips proud exhale, shared accomplishment of solving a restoration puzzle',
        'fresh-paint awe — both subjects with reverent wide-eyed wonder at the finished paint, mouths slightly open, afraid to breathe near the wet surface, one reaching out then pulling back in restraint, the sacred moment of seeing years of work in fresh color',
      ],
      pose: [
        'both under the car on the rotisserie — one lying on a creeper underneath looking up at undercarriage, other crouching beside holding a light to illuminate the work area, bodies at different angles converging on the same mechanical point',
        'side by side at the workbench, one holding a chrome part up to the light for inspection while the other compares it to a parts diagram in the manual, shoulders touching from proximity at the narrow bench',
        'standing back from the freshly painted car, arm in arm, 3 meters away, both admiring the result, similar slight backward lean of appreciation, the car filling the background with their shared creation',
      ],
      action: [
        'one subject hand-sanding a body panel with fine-grit paper while the other runs fingertips behind to feel the smoothness, tactile quality control, shared touch-based assessment of their work',
        'one passing a wrench to the other under the car without looking — practiced teamwork where the tool appears in the reaching hand at the right moment, muscle-memory partnership in the restoration',
        'both subjects carefully removing masking tape and paper from the freshly painted car, revealing the final surface with slow deliberate pulls, holding breath, occasional delighted glance at each other as each section reveals perfection',
      ],
      retouching: [
        'preserve workshop skin — grease on hands and forearms, metal dust in hair, scratch marks from sharp edges, smudged faces from wiping brow with dirty hands, authentic workshop-partner appearance, these are earned marks',
        'maintain garage reality — primer dust on clothes and skin, halogen-warmed perspiration, grease under fingernails, shop-manual ink on fingers, natural light from garage door catching dust particles, honest work appearance',
        'keep paint-booth moment genuine — respirator marks on face from mask removal, compressed-air-dried skin, slight paint overspray at hairline despite precautions, the real evidence of finishing a years-long labor of love',
      ],
      styling: {
        subtle: 'workshop work clothes — old tee or button-down work shirt, heavy denim or work pants, steel-toe boots, no jewelry (safety hazard), hair under bandana or cap, zero makeup, full working-garage authenticity',
        balanced: 'heritage workshop style — quality vintage-style work shirt with rolled sleeves, fitted dark work jeans, clean leather work boots, durable analog watch safe for workshop, hair practically styled but intentional, the couple whose workshop looks like a curated restoration experience',
        intense: 'artisan restoration couple — premium heritage workwear (selvedge denim, waxed cotton work jacket, quality leather tool belt), vintage-inspired safety glasses pushed up on head, heritage boots with visible patina, classic mechanical watch immune to workshop conditions, hair styled to survive under a car but still look intentional, the couple whose workshop is also their studio portrait location',
      },
    },
  ],
  // =========================================================================
  // PARTY — Nightlife energy, celebration chaos, social euphoria
  // =========================================================================
  PARTY: [
    {
      name: 'The Rooftop Soiree',
      background: [
        'penthouse rooftop terrace with infinity-edge plunge pool reflecting city lights, low white lounge furniture, tall planters with ornamental grasses, DJ booth in corner with warm uplighting on the building facade',
        'converted warehouse rooftop with exposed brick parapet, bar area under a pergola with vine canopy, bistro lighting overhead, fire pit seating area with city water tower silhouettes beyond',
        'tropical hotel rooftop with teak decking, palm trees in oversized pots, rattan furniture, cocktail bar with backlit shelving, ocean visible beyond the building edge, sunset sky fading to deep blue',
      ],
      lighting: [
        'city ambient from below creating warm upwash on subjects, string lights overhead at 3000K, pool surface reflecting and refracting light in dancing patterns on nearby surfaces, DJ booth colored accent wash',
        'bistro lights at 2800K providing warm overhead ambient, fire pit flickering orange from below-center at 2200K, brick parapet lit by warm accent uplighting, bar area brighter with backlit bottles creating amber glow',
        'sunset residual glow from horizon at 3500K (fading), teak deck reflecting warm ambient, bar backlight through bottles creating colored light, palm frond shadows from accent uplighting, transitional twilight-to-night',
      ],
      shadows: [
        'city-upwash and overhead string lights creating near-balanced fill, pool surface adding dancing light patterns and moving shadows, ratio 2:1, warm throughout with playful shadow movement from water',
        'bistro light overhead creating gentle downward shadows, fire pit adding warm upward fill reducing under-chin shadow, complex warm multi-directional sources, intimate and flattering',
        'transitional sunset shadow — warm horizon fill weakening, artificial accent lighting taking over, palm frond shadows on deck becoming more defined as artificial light dominates, evolving shadow environment',
      ],
      colors: [
        'city night blues and ambers from below, pool water turquoise reflecting up, white furniture catching warm lights, DJ booth accent colors (variable), ornamental grass green-silver, warm skin in flattering mixed-warm light',
        'exposed brick warm terracotta, vine canopy dark green, bistro light warm amber, fire pit deep orange, bar bottle ambers and greens, water tower silhouette industrial dark against city-lit sky',
        'tropical sunset gradient — deep orange through pink to purple at horizon, teak warm brown, palm green, rattan natural beige, cocktail colors vivid against neutral furniture, ocean dark blue-green',
      ],
      bokeh: [
        'sharp at f/5.6, pool water surface caustic patterns visible, furniture design detail rendered, planter grass individual stalks visible, city skyline buildings identifiable, DJ equipment detailed',
        'full sharpness at f/5.6, brick parapet mortar lines visible, vine leaves on pergola detailed, fire pit flame shapes rendered, bar bottle labels partially legible, water tower rivets visible',
        'no bokeh at f/5.6, teak decking grain visible, palm bark texture rendered, rattan furniture weave pattern detailed, bar bottle array fully rendered, ocean horizon line sharp',
      ],
      expression: [
        'rooftop cocktail sophistication — both subjects with relaxed confident smiles, wine or cocktail in hand, one subject mid-sip with eyes smiling over glass rim (orbicularis oculi engaged above the glass), other telling an anecdote with animated expression',
        'fire pit intimacy — both subjects with soft warm expressions lit from below by flames, flickering light creating dancing highlights on faces, gentle smiles with zygomaticus minor engagement, drowsy contentment from warmth and company, voices lowered',
        'sunset wonder — both subjects with faces turned toward the fading light, mouths slightly parted, warm colors reflected on skin, one turning to the other with soft expression of shared beauty, sunset glow on both their profiles simultaneously',
      ],
      pose: [
        'both on low lounge furniture, one subject reclining with arm extended along the back, other sitting forward with elbows on knees holding a cocktail, bodies creating open V-shape, city skyline filling the space between them',
        'sitting on fire pit seating facing each other with the flames between them, legs extended toward the warmth, one subject\'s foot playfully nudging the other\'s, upper bodies leaned forward for conversation over the fire crackle',
        'standing at the rooftop edge railing, cocktails in outside hands, inside arms around each other\'s waists, bodies pressed together, both facing the sunset ocean view, profiles against the fading sky',
      ],
      action: [
        'one subject mixing a cocktail at the bar for the other — shaking a shaker with performative flair, other watching from a stool with chin on hand and amused expression, playful bartender-guest dynamic',
        'both subjects roasting marshmallows at the fire pit on long sticks, one subject\'s marshmallow catching fire while the other laughs and tries to blow it out by reaching across, four hands and sticks in comic fire management',
        'one subject pulling the other up from the lounge chair to dance as the DJ shifts to a favorite song, pull-up moment with grasped hands, rising subject with surprised-delighted expression, puller moving to the rhythm already',
      ],
      retouching: [
        'preserve evening-out skin — carefully applied makeup aging naturally through the night, slight perspiration from dancing, cocktail flush on cheeks, natural wear of a night enjoyed rather than endured',
        'maintain fire-lit skin reality — warm glow from flames on natural skin texture with all pores visible, marshmallow residue on fingers, natural perspiration from fire proximity, smoke-tinted hair',
        'keep genuine sunset-party appearance — golden-hour glow on real skin, transition to artificial light revealing actual texture, natural evening-out evolution, authentically lived celebration',
      ],
      styling: {
        subtle: 'rooftop casual evening — clean fitted jeans and quality tee or blouse, comfortable stylish flats or clean sneakers, light jacket for evening chill, minimal jewelry, hair simply styled, light natural makeup, easy rooftop-party readiness',
        balanced: 'rooftop soiree polish — elegant midi dress or fitted dark jeans with silk top, quality heeled sandal or polished shoe, cocktail-appropriate jewelry (statement earrings, delicate bracelet), structured clutch, styled hair with evening intention, refined makeup with warm smokey eye and nude lip',
        intense: 'rooftop event glamour — designer or statement cocktail attire (fitted jumpsuit, draped dress, sharp dark suit), eye-catching jewelry coordinated between subjects (matching metal tones, complementary statement pieces), quality heels and clutch, salon-styled hair, full evening makeup with contour makeup and bold lip, the couple that the rooftop party photographs to promote',
      },
    },
    {
      name: 'The Dance Club Pulse',
      background: [
        'packed nightclub dance floor with moving LED ceiling panels cycling through colors, mirror wall doubling the crowd, raised DJ booth with visible turntables and sound system stacks, fog machine haze at knee level',
        'underground club with low arched stone ceiling, minimal lighting rig with narrow beam spots, dark intimate space, bass bins visible along walls, small dance floor surrounded by standing areas',
        'open-air beach club with sand floor, bamboo bar structure, palm-frond roof with gaps showing stars, LED strips along bamboo support posts, DJ mixing under a thatched palapa, ocean audible beyond',
      ],
      lighting: [
        'LED ceiling panels cycling through saturated colors — magenta, cyan, amber — creating rapidly shifting color environment, mirror wall doubling all light sources, fog diffusing everything at lower level, intense and chaotic',
        'narrow beam spots cutting through darkness at random angles, sudden bursts of white strobe creating frozen moments, mostly dark with dramatic punctuation, bass bin LEDs adding deep blue at ground level',
        'LED bamboo strips at warm amber 2800K, star and moonlight from roof gaps at cool 6500K, DJ palapa warm spotlit, fire-torch brackets adding flickering warm accents, relaxed tropical party lighting',
      ],
      shadows: [
        'rapidly shifting LED shadows from multiple overhead sources, mirror wall creating doubled shadow confusion, fog obscuring lower shadows entirely, chaotic color-shadow environment with no stable direction',
        'extreme contrast — harsh spot beams creating vivid shadow edges against near-total darkness, strobe freezing shadow positions momentarily, dynamic and disorienting, intimate and intense',
        'bamboo strip side-lighting creating warm directional shadows, star/moonlight from above adding cool fill, torch flicker adding warm dancing shadow edges, more relaxed shadow environment with tropical character',
      ],
      colors: [
        'saturated shifting LED palette — cycling through club colors with fog adding diffusion and color blending, mirror wall creating infinite color reflections, skin picking up whatever dominant color is current, sensory overload palette',
        'near-monochrome darkness with spot-beam white punctuation, bass bin deep blue at ground, strobe white freezing moments of colorless clarity, minimal palette with maximum contrast',
        'tropical warm amber from bamboo LEDs, cool silver from starlight, fire-torch warm orange accents, sand natural beige, palm frond silhouette black, ocean dark blue-green beyond, warm-dominant tropical night palette',
      ],
      bokeh: [
        'sharp at f/4 (low light), LED panel pattern visible on ceiling, mirror reflection rendering the room doubled, fog texture visible at knee level, crowd faces identifiable in near vicinity',
        'full sharpness at f/3.5 (very dark), spot beam cone shapes visible in haze, bass bin speaker cone detail rendered, stone ceiling arch detail visible in strobe freeze, intimate space fully rendered',
        'no bokeh at f/4.5, bamboo post joints visible, palm-frond individual leaflets rendered, star field visible through roof gaps, DJ equipment under palapa detailed, sand footprint texture visible',
      ],
      expression: [
        'peak dance-floor ecstasy — both subjects with eyes closed, heads tilted, mouths open in song-along or pure expression, complete loss of self-consciousness, Duchenne impossible to verify with closed eyes but cheek position suggests full engagement, sweat-glistening faces',
        'underground locked gaze — both subjects with intense focused eye contact while dancing, everything else disappeared, dilated pupils visible in strobe flash, slight open-mouth breathing from exertion, raw physical and emotional connection mid-bass-drop',
        'beach-club easy joy — both subjects with relaxed wide smiles, sand between toes visible, wind from ocean moving hair, gentle head-bob expressions of easy rhythm, eyes half-open with island-time contentment, completely unforced happiness',
      ],
      pose: [
        'dance-floor embrace, one subject behind the other, arms wrapped around from behind at waist, both moving to the beat, hips synchronized, back subject\'s chin on front subject\'s shoulder, crowd surrounding them as context',
        'facing each other in the dark club, foreheads nearly touching, hands on each other\'s waists, slight bend in knees from bass-following stance, intimate close-dancing in minimal space, strobe catching them in freeze-frame',
        'dancing barefoot in sand, one subject spinning the other by raised hand, spinning subject\'s free hand and hair creating motion arc, sand kicking up from their feet, stars visible through the palapa roof gap above',
      ],
      action: [
        'both subjects jumping simultaneously on the beat drop, feet leaving the ground, arms raised overhead, crowd around them in similar motion, pure physical expression of musical joy, LED ceiling painting them in current color',
        'one subject dipping the other dramatically on the small dance floor, dipped subject trusting completely with arched back and arms extended, dipper with strong grip and focused powerful stance, strobe freezing the athletic moment',
        'both subjects walking out of the beach club toward the ocean, shoes in hand, one subject pulling the other by the hand through the sand, leaving the party for a private moment, music fading behind, ocean ahead',
      ],
      retouching: [
        'preserve dance-floor reality — heavy perspiration on face and body, makeup running or smeared, hair stuck to forehead and neck, flushed skin from exertion, club lighting on sweaty skin catching color, complete dance authenticity',
        'maintain underground intensity — dilated pupils, sweat-covered skin, flushed chest and neck from exertion, strobe-captured perspiration droplets mid-flight, no smoothing of any physical response to the music',
        'keep beach party natural — sand on feet and ankles, salt-air hair texture, tropical perspiration, barefoot dancer\'s natural state, ocean mist on skin, relaxed genuine party-body appearance',
      ],
      styling: {
        subtle: 'club-ready casual — dark fitted clothing that works for dancing, comfortable shoes that survive a dance floor, minimal jewelry safe for movement, hair styled for motion, makeup applied at the start now naturally worn from dancing',
        balanced: 'nightlife ready — statement top or fitted dress for one subject, dark tailored pants and fitted shirt for other, quality heels or clean fashion sneakers, bold single piece of jewelry each (statement necklace, bold watch), dance-proof hair styling, party makeup with bold eye or lip that will survive the night',
        intense: 'dance club editorial — fully committed nightlife attire (bodycon or cutout dress, statement dark suit with open collar), coordinated bold jewelry catching strobe lights, quality footwear making a statement, dramatic club-ready makeup with glitter or metallic accents designed for UV and strobe, hair in high-impact party arrangement, the couple that the photographer follows all night',
      },
    },
    {
      name: 'The Champagne Toast',
      background: [
        'New Year\'s Eve penthouse with floor-to-ceiling windows showing city fireworks in mid-burst, interior decorated with metallic streamers and balloons, remnants of a countdown visible on a screen, champagne bottles in ice buckets on every surface',
        'milestone birthday celebration in a private dining room, long table with remnants of dinner, tiered cake with candles recently blown out (smoke trails visible), balloon arch in doorway, personalized banner',
        'surprise engagement party in a loft apartment, decorated with flowers and fairy lights by friends, friends visible in background reacting with joy, champagne spray still airborne from the pop, handwritten congratulations banner',
      ],
      lighting: [
        'firework bursts providing intermittent multi-colored light through windows (variable color and intensity), interior warm lighting at 3000K from table lamps, metallic decorations reflecting and multiplying all sources, dynamic and celebratory',
        'dining room chandelier at 3200K providing warm overhead ambient, birthday candle afterglow residual, camera flash from a guest capturing the moment adding burst of 5500K, warm and intimate with punctuated brightness',
        'fairy light warm ambient throughout at 2800K, friends\' phone flashlights adding 5500K accents, champagne spray catching and refracting all light sources, flower arrangement adding organic color-filtered light in arrangement vicinity',
      ],
      shadows: [
        'intermittent firework bursts casting colorful moving shadows through windows, table lamp warm shadows on faces from below-center, metallic decorations fragmenting shadow into sparkling patterns',
        'chandelier overhead casting soft warm downward shadows, birthday candle residual creating gentle upward facial glow, camera flash momentarily eliminating all shadow then returning to warm ambient',
        'fairy light creating soft diffused multi-point shadows with no dominant direction, phone flashlights adding brief directional shadow accents, champagne spray refracting light into prismatic shadow patterns',
      ],
      colors: [
        'NYE metallics — silver and gold streamers, balloon confetti metallics, firework multicolor through window (gold, red, green, blue), champagne pale gold in glasses, warm interior amber against cool-dark night city, festive maximum palette',
        'birthday warm celebration — cake frosting pastels, blown-candle smoke gray wisps, balloon arch in chosen color theme, dinner remnant warm food tones, banner personal colors, warm chandelier amber on everything',
        'engagement flower and fairy-light palette — fresh flower whites and greens, fairy light warm amber, champagne spray prismatic refraction, friends\' clothing adding varied color, handwritten banner with marker colors, organic and spontaneous',
      ],
      bokeh: [
        'sharp at f/4.5, firework burst patterns detailed through window, streamer and balloon textures visible, champagne bubble streams in glasses visible, ice bucket condensation rendered',
        'full sharpness at f/5, cake tier detail visible, candle smoke trails rendered, balloon arch individual balloons distinct, banner text legible, table setting remnants detailed',
        'no bokeh at f/4.5, fairy light individual bulbs sharp, champagne spray droplets visible, flower arrangement individual blooms rendered, friends\' expressions identifiable, banner handwriting legible',
      ],
      expression: [
        'midnight countdown release — both subjects with explosive joy expressions, wide open mouths mid-shout (depressor labii inferioris maximally active), eyes crinkled shut from the force of the yell, arms raised, full-body celebration visible in face, tears of joy possible',
        'birthday emotional gratitude — celebrated subject with overwhelmed tearful smile (Duchenne through tears, mentalis trembling), partner watching with adoring proud expression, soft Duchenne engagement, hand on the celebrating subject\'s back in support',
        'surprise-reveal shock — one subject with genuine surprise expression (levator palpebrae maximal, mouth dropped open, hands rising to face, brows at maximum frontalis), other subject who orchestrated it watching the reaction with barely-contained delight, grinning so hard corrugator is fighting zygomaticus',
      ],
      pose: [
        'standing at the window facing each other with fireworks behind them, champagne glasses raised between them, bodies close, one hand each on the glass, other hands on each other\'s waist, faces lit by alternating firework colors',
        'seated at the head of the table, one subject with arm around the other\'s chair back, both turned toward each other over the cake remnants, birthday subject still holding the cake knife, partner leaning in for a kiss on the forehead or temple',
        'standing in the center of the loft surrounded by congratulating friends, one subject with arm around the newly-engaged other\'s shoulder, engaged subject holding up their hand showing the ring, both facing their friends but looking at each other',
      ],
      action: [
        'champagne toast clink at the midnight moment, glasses meeting with bubbles overflowing from the impact, one subject pulling the other closer by the waist with the free hand simultaneously, multi-action celebration peak',
        'one subject feeding the other a piece of birthday cake from their fingers, other subject receiving with exaggerated mouth-open anticipation, free hands finding each other below table level, intimate feeding ritual amid celebration',
        'both subjects being showered with champagne spray by friends, arms up shielding faces but laughing through the deluge, champagne catching the light in prismatic spray, friends\' arms visible as the spray source, joyful chaos',
      ],
      retouching: [
        'preserve celebration state — champagne-flushed cheeks, tears of joy leaving tracks, smeared celebratory kiss marks, confetti in hair, sweat from dancing before the toast, complete midnight-moment reality',
        'maintain birthday authenticity — cake frosting on fingers or chin, warm flush from wine and emotion, candle-blown exhale moment, genuine tears of gratitude leaving tracks, dinner-long makeup wear, real celebration face',
        'keep surprise-party rawness — shock tears, uncontrolled emotion on skin, champagne-soaked hair and clothes, genuine overwhelm visible in every skin detail, friends\' reactions equally authentic in background',
      ],
      styling: {
        subtle: 'party guest basics — clean festive-ish outfit (nice top, good jeans), comfortable shoes for standing, minimal accessories, hair styled for going out, basic makeup, champagne-glass-ready attire without overthinking it',
        balanced: 'celebration-ready polish — cocktail-appropriate outfit (LBD or fitted dark suit), coordinated jewelry catching candlelight (drop earrings, quality watch), heeled shoes or polished loafers, styled hair, refined evening makeup with warm tones, the well-prepared couple at the celebration',
        intense: 'full celebration glamour — statement occasion attire (sequined dress, tuxedo jacket, or bold color cocktail outfit), coordinated premium jewelry set between subjects, champagne-flute-ready manicured hands, salon hair, full event makeup with dramatic eye and precise lip, confetti in styled hair as part of the look, the couple the toast is about',
      },
    },
    {
      name: 'The Backyard Barbecue',
      background: [
        'suburban backyard with large charcoal grill smoking, folding tables with checkered cloths and potluck dishes, cooler chest open with drinks, lawn chairs in casual grouping, kids\' toys scattered, golden afternoon light',
        'patio barbecue setup with built-in brick grill, wooden picnic table with bench seating, citronella torches marking the gathering area, herb garden nearby, neighbor\'s fence with vine overgrowth, dusk settling',
        'apartment building communal courtyard barbecue, portable grill on concrete, mismatched chairs from various apartments, string lights rigged between building walls, potted plants from different residents creating varied greenery, evening gathering',
      ],
      lighting: [
        'late afternoon sun at 4500K from camera-right, grill fire warm orange glow from subjects\' center-left, bright open sky fill, smoke catching sunlight creating visible beams, golden hour warmth on everything',
        'dusk transitional light fading from 4000K to ambient, citronella torch warm flicker at 2200K providing point-source accents, brick grill fire glow, deepening sky providing cool fill as sun disappears',
        'evening string lights at 2800K between buildings creating warm overhead ambient, portable grill fire orange from below, courtyard walls reflecting warm light inward, contained and intimate lighting in shared space',
      ],
      shadows: [
        'afternoon directional sun shadow from camera-right, grill smoke diffusing shadow edges, lawn surface providing warm fill, ratio 2:1, bright and summery with slight haze from grill smoke',
        'dusk shadows softening as ambient light fades, torch flicker creating small dancing shadow accents, grill fire providing warm fill from multiple coals, transitional shadow environment from sun to fire',
        'string light overhead creating gentle downward shadow, grill fire adding warm upward fill, courtyard walls providing bounce from multiple directions, enclosed space with warm balanced fill',
      ],
      colors: [
        'backyard summer — green grass, checkered cloth red-white, cooler blue or red, meat and vegetable grill colors (brown, charred black, vegetable vivid), lawn chair aluminum silver or fabric colors, warm golden overall',
        'patio earth tones — brick warm red, wood picnic table brown, torch flame orange, herb garden greens, dusk sky gradient orange-to-blue, food warm tones on plates, transitional warm-to-cool palette',
        'courtyard communal — concrete gray, mismatched chair various colors (each adding personality), string light warm amber, varied potted plant greens, grill charcoal gray, building wall cream or brick, eclectic warm gathering palette',
      ],
      bokeh: [
        'sharp at f/7.1, grill grate detail visible, food on grill identifiable, checkered cloth pattern clear, cooler brand visible, lawn chair frame detail rendered, scattered toys identifiable',
        'full sharpness at f/6.3, brick grill mortar visible, picnic table wood grain rendered, torch flame shapes distinct, herb garden individual plant species recognizable, fence vine detail clear',
        'no bokeh at f/5.6, string light strands between buildings visible, mismatched chair styles distinct, potted plant variety rendered, building wall texture detailed, grill design visible',
      ],
      expression: [
        'grill-master partnership pride — one subject with confident grill-focused expression (slight corrugator concentration, tongs in hand, assessing the cook), other watching with fond amused smile and cold drink in hand, proud-of-my-partner relaxed Duchenne engagement',
        'shared taste-test verdict — both subjects chewing the first bite simultaneously, eyes wide then closing in appreciation, synchronized chew-smile where zygomaticus engages around the mouthful, one subject with raised brow of pleasant surprise at how good it turned out',
        'golden-hour contentment — both subjects with sunset-warmed lazy smiles, afternoon drink warmth visible in relaxed brows, slightly flushed cheeks from sun and social pleasure, the loose easy expression of longtime couple at their own party',
      ],
      pose: [
        'at the grill together, one subject manning the tongs and turning food, other standing behind with arms around the griller\'s waist and chin on shoulder, both looking down at the cooking, domestic team at the fire',
        'sitting on the same side of the picnic bench, thighs touching, one subject turned toward the other with plate on lap, other facing the table with drink raised, casual barbecue slouch of comfortable people',
        'in mismatched courtyard chairs pulled close together, one subject\'s legs draped across the other\'s lap, drink balanced on the draped subject\'s stomach, free hands clasped between the chairs, perfectly comfortable in their space',
      ],
      action: [
        'one subject flipping burgers with dramatic spatula flourish while the other holds plates ready for serving, coordinated grill-to-plate assembly line, both laughing at the unnecessarily theatrical flip',
        'both subjects building their own plates at the potluck table, one reaching past the other for a dish, loading plates shoulder to shoulder, commentary on each other\'s choices with playful judgment faces',
        'one subject applying sunscreen to the other\'s back/shoulders as the evening sun still catches them, practical caring gesture with one hand while holding a beer in the other, receiving subject holding their own hair up and continuing a conversation with nearby friends',
      ],
      retouching: [
        'preserve barbecue reality — grill smoke in hair, slight sauce on chin, sun-warmed perspiration, ketchup on fingers, complete cookout authentic appearance, these are evidence of a good time',
        'maintain outdoor gathering skin — sunburn developing on forearms and nose, perspiration from grill proximity, natural no-fuss summer skin, insect bite on ankle, real warm-weather gathering appearance',
        'keep communal barbecue honesty — relaxed casual appearance, charcoal smudge on cheek, drink condensation wet hands, slightly rumpled from afternoon of socializing, genuine community gathering comfort',
      ],
      styling: {
        subtle: 'weekend barbecue casual — comfortable tee or tank, shorts or casual dress, flip-flops or sandals, no jewelry, hair in ponytail or cap, sunglasses, zero makeup effort, pure casual-gathering comfort',
        balanced: 'cookout-chic — quality cotton polo or breezy printed shirt, fitted shorts or casual sundress, clean sandals or white sneakers, simple gold chain or small hoops, watch, natural no-makeup-makeup with SPF, loosely styled hair, the couple that looks good at a barbecue without trying too hard',
        intense: 'elevated backyard gathering — premium casual coordinates (linen set, quality printed dress), artisan leather sandals, curated summer jewelry (layered chains, statement ring), quality sunglasses, natural golden-hour makeup with bronzer and warm lip, salon-blown hair adapted for outdoor, the hosting couple whose barbecue is actually a garden party',
      },
    },
    {
      name: 'The Festival Crowd',
      background: [
        'outdoor music festival with main stage visible in mid-distance, massive crowd in foreground and behind subjects, production lighting rig and video screens, food vendor flags visible above crowd, golden dust cloud from thousands of feet',
        'night festival with paper lantern release — hundreds of floating lit lanterns rising against dark sky, crowd with hands raised releasing them, festival grounds with craft stalls and fire performers visible at edges',
        'cultural street festival with parade floats passing, colorful costumes on performers, confetti and streamer debris on the street, spectator crowd with diverse faces, decorated building facades along the route',
      ],
      lighting: [
        'production stage lighting creating colored wash over crowd from ahead, late afternoon sun from behind at 4500K creating backlit dust cloud, mixed festival lighting with strong rim-light on subjects from sun and warm front-fill from stage',
        'paper lantern warm glow from hundreds of ascending sources at 2400K, each adding to cumulative warm overhead lighting, ground-level festival lighting from stalls and fire performers adding warm accent, dark sky providing zero fill',
        'mixed natural daylight at 5400K with parade float accent lighting in various festival colors, building shadow creating shade zones alternating with sun patches, confetti catching light, complex celebratory illumination',
      ],
      shadows: [
        'backlit from afternoon sun creating strong rim, stage light providing warm front-fill, dust cloud diffusing everything, minimal harsh shadow on faces due to strong fill from multiple festival sources, golden atmospheric quality',
        'lantern-lit from above creating warm downward shadow, no fill from dark sky, faces lit primarily by ascending lantern glow and ground-level fire, atmospheric and warm with 3:1 ratio, mystical quality',
        'street festival mixed shadow — building shade creating cool zones, sun patches creating warm bright zones, parade float passing creating momentary shade changes, dynamic and festive shadow environment',
      ],
      colors: [
        'festival dust golden, stage production colors (variable and vivid), crowd clothing in summer colors, food vendor flag primaries, green field visible at edges, warm afternoon palette with artificial color accents',
        'paper lantern warm amber-orange against night sky deep blue-black, fire performer orange and red, craft stall multicolors at ground level, skin tones warmly lit from above and sides, magical warm-dominant palette',
        'parade vivid — costume sequin metallics, float decoration in festival theme colors, confetti rainbow, streamer flowing colors, building facade painted or draped, spectator clothing casual and colorful, maximum sensory palette',
      ],
      bokeh: [
        'sharp at f/6.3, stage production detail visible, crowd individual faces distinguishable in near-field, vendor flags legible, dust particles individually visible catching backlight, video screen content rendered',
        'full sharpness at f/4.5 (night), individual lanterns distinct with flame visible inside paper shell, crowd hands and faces identifiable, craft stall details visible, fire performer flame shapes rendered',
        'no bokeh at f/6.3, parade float decoration detailed, costume sequin and fabric patterns visible, confetti individual pieces rendered, building facade decorations detailed, crowd depth visible',
      ],
      expression: [
        'festival euphoria — both subjects with arms raised overhead, eyes closed, faces tilted upward, wide open-mouth singing along, total musical immersion visible in every relaxed and free facial muscle, dust and light on ecstatic faces',
        'lantern release awe — both subjects looking upward with wide shining eyes reflecting hundreds of warm lights, mouths softly open, completely still in wonder, the expression of people witnessing something larger than themselves, gentle tears possible from beauty',
        'parade energy — both subjects with animated excited expressions, one pointing at a float with bright-eyed wonder (brows high, mouth open in delight), other clapping with rhythm, faces turned between the parade and each other, sharing every moment',
      ],
      pose: [
        'one subject on the other\'s shoulders in the crowd, elevated subject with arms wide taking in the scene, supporting subject with arms locked around the elevated one\'s thighs, both facing the stage, crowd surrounding them as context',
        'standing face to face in the lantern field, one subject holding an unlit lantern between them, close together in the crowd but creating private space, about to release their own lantern, intimate moment in mass event',
        'side by side in the parade crowd, one subject with arm around the other pulling them close in the crush, both turning to look at a passing float, bodies pressed together by crowd density, finding each other in the chaos',
      ],
      action: [
        'both subjects dancing in the crowd, one behind the other with hands on hips, front subject with arms raised, synchronized movement to the music, crowd pressing in on all sides, claimed space within the mass, shared rhythm',
        'both subjects lighting their paper lantern together, one holding it open while the other ignites the fuel cell, faces lit from below by the growing flame, careful collaborative preparation for the release, intimate shared ritual',
        'one subject catching confetti from the air for the other, filling both cupped hands with colorful paper pieces, offering the overflowing handful to partner who receives it with delighted surprise, small gift from festival chaos',
      ],
      retouching: [
        'preserve festival-worn skin completely — sunscreen mixed with dust creating muddy texture, sweat tracks through dust on face, festival stamp on wrist, hair tangled with sweat and dust, complete multi-hour outdoor event reality',
        'maintain night festival skin — warm glow on natural texture, tears from beauty on unprepared face, soot from nearby fire on clothing, lantern light on raw emotional expression, zero smoothing of this sacred moment',
        'keep parade energy on skin — sun exposure, confetti stuck to perspiring skin, face paint if applied by festival artists, crowd-crushed clothing, genuine multi-hour street festival appearance in full authentic detail',
      ],
      styling: {
        subtle: 'festival-practical — comfortable broken-in clothing that can get dirty, sturdy sandals or boots, no valuable jewelry, hair in braids or bandana, sunscreen and dust as the only face product, wristbands as the only accessory, purely functional festival survival kit',
        balanced: 'curated festival look — bohemian-inspired coordinates (printed top, denim shorts or flowy skirt), quality festival boots, layered necklaces and rings safe for crowds, bandana or bucket hat, waterproof festival makeup with bold eye color, hair in practical but styled braids or waves, the festival couple with a look',
        intense: 'full festival editorial — coordinated creative-expression outfits (matching body paint, complementary sequined or metallic pieces, custom festival wear), bold statement jewelry and body chains, flower crown or dramatic headpiece, full festival face art (glitter, gems, graphic color), hair in elaborate festival arrangement with woven accessories, the couple that becomes the festival\'s photo backdrop',
      },
    },
    {
      name: 'The House Party Kitchen',
      background: [
        'house party kitchen at midnight — counters covered with half-empty bottles and cups, someone\'s playlist visible on a phone propped against the backsplash, pizza boxes stacked, friends\' jackets piled on chairs, warm overhead light',
        'apartment kitchen during a dinner party that evolved into dancing, pushed-back dining table with dessert plates and wine bottles, bluetooth speaker on the counter, cooking mess from shared meal prep still visible, warm lighting',
        'loft kitchen at a casual gathering, breakfast bar serving as DJ station with laptop and speakers, kitchen island covered in a communal cheese and charcuterie spread, friends visible through open doorway in the living room, industrial pendant lights',
      ],
      lighting: [
        'kitchen overhead at 3500K (slightly warm fluorescent), supplemented by phone screen glow from the playlist, bottle glass catching and refracting overhead light, warm practical house lighting at party intensity',
        'dining pendant light at 2800K creating warm pool over pushed-back table, kitchen under-cabinet LED strips at 3500K providing counter-level fill, bluetooth speaker LED adding tiny blue accent, intimate evolved-dinner lighting',
        'industrial pendant lights at 3000K over kitchen island, laptop screen glow adding cool blue from DJ station, living room warmer ambient visible through doorway, layered loft lighting between zones',
      ],
      shadows: [
        'overhead kitchen light creating standard domestic shadow under chin and brows, bottle and cup clutter creating small complex shadows on counter surface, practical and unpretentious lighting with 2:1 ratio',
        'pendant warm pool creating defined shadow zone beyond the table, under-cabinet fill reducing kitchen counter shadows, warm and intimate with clear bright-zone and dim-zone differentiation',
        'pendant downlighting on island creating defined pools, DJ station side-lit by laptop screen, shadow between pendant pools, ratio 2.5:1, industrial but warm, zones of light and relative darkness',
      ],
      colors: [
        'midnight kitchen — white or colored counter surface, bottle label colors (wine burgundy, beer amber, spirit label varied), pizza box cardboard, jacket pile various colors, warm overhead casting amber on everything',
        'dinner party aftermath — dessert plate porcelain whites with food remnant colors, wine bottle greens and burgundys, pushed tablecloth cream or white, cooking mess on counter in food tones, warm intimate palette',
        'loft gathering — industrial gray and exposed duct metal, pendant copper or black, charcuterie board warm food tones (meat reds, cheese yellows, fruit colors), laptop cool blue, living room warm amber through doorway',
      ],
      bokeh: [
        'sharp at f/4.5, bottle labels partially legible, phone screen playlist visible, pizza box brand visible, kitchen counter tile or surface texture detailed, clutter identifiable',
        'full sharpness at f/4.5, dessert plate food remnants visible, wine bottle labels partially legible, cooking mess specific items identifiable, speaker brand visible, tablecloth texture rendered',
        'no bokeh at f/5, charcuterie spread individual items identifiable (specific cheese types, meat varieties, fruit), laptop screen content visible, living room friends identifiable through doorway',
      ],
      expression: [
        'kitchen-corner intimacy — both subjects with private soft expressions amid the party chaos, foreheads nearly touching, voices lowered, gentle knowing smiles (zygomaticus minor), the look of two people who have found their own world in the busiest room of the party',
        'post-dinner giddiness — both subjects with loose wine-warmed smiles, slightly glazed eyes from good food and company, easy laughter with orbicularis oculi lightly engaged, the relaxed expression of people who have been talking for hours and could talk for hours more',
        'kitchen-dance spontaneity — both subjects mid-kitchen-dance with surprised-delighted expressions, one having pulled the other into the dance with wide grin, other with raised-brow amused surrender to the moment, dancing among dirty dishes',
      ],
      pose: [
        'leaning against the kitchen counter side by side, both holding cups, hips touching, one turned 30 degrees toward the other in conversation, other facing forward but tilted toward the speaker, casual kitchen-lean couple positioning',
        'one subject sitting on the kitchen counter with legs dangling, other standing between their knees facing them, arms resting on the sitter\'s thighs, faces at same level for conversation, intimate counter-sit positioning',
        'dancing in the small kitchen space between island and counter, improvised close-dance with limited space forcing intimacy, one hand each on partner, other hands holding drinks they refuse to put down, practical party dancing',
      ],
      action: [
        'one subject making a late-night snack for the other — assembling something from party leftovers on a plate with exaggerated chef presentation, other watching from counter with amused anticipation, midnight-kitchen care expression',
        'both subjects doing dishes together after the dinner party — one washing, one drying — intimate domestic teamwork at 1am, soapy hands, dish towel over shoulder, conversation continuing over the mundane shared task',
        'one subject feeding the other a piece of charcuterie directly from the board, selecting the perfect combination of cheese and accompaniment with focused curation, other receiving with open mouth and trusting closed eyes, sommelier-level snacking',
      ],
      retouching: [
        'preserve house party midnight skin — makeup well into its eighth hour, wine-flushed cheeks and nose, slightly messy hair from dancing, authentic midnight-party face that has been laughing for hours, no retouching at all',
        'maintain dinner-party aftermath appearance — food on apron or shirt, wine-stained lips, cooking steam flush, well-lived evening visible on both faces, dishwater hands, real people after real hosting',
        'keep late-gathering honesty — tired but happy eyes, hair touched by hours of socializing, natural skin at its most relaxed and unguarded, the vulnerability of late-night conversation visible in relaxed facial muscles and open expressions',
      ],
      styling: {
        subtle: 'house party casual — comfortable going-out outfit now hours into the evening (untucked shirt, loosened belt, shoes kicked off), drink in hand as primary accessory, zero remaining styling effort, pure late-night comfort',
        balanced: 'house party host-ready — smart casual outfit still holding up at midnight (quality shirt or wrap top, dark jeans or fitted skirt), simple jewelry still on, shoes off but outfit intact, makeup naturally aging but still present, hair loosening from original style, the couple that started the night put-together',
        intense: 'house party stars — statement outfit that still commands the kitchen at midnight (bold top or dramatic jacket, fitted dark separates), jewelry catching overhead light, makeup bold enough to survive hours, heels exchanged for kitchen-floor bare feet but outfit fully committed, the couple having the most animated conversation in the kitchen',
      },
    },
  ],
  // =========================================================================
  // ENGAGEMENT — Pre-Wedding Session, Ring, Announcement
  // =========================================================================
  ENGAGEMENT: [
    {
      name: 'The Golden Field Promise',
      background: [
        'open golden wheat field at sunset with soft rolling hills extending to the horizon, warm light saturating every stalk, faint tree line in the far distance',
        'lavender field in full bloom stretching in parallel rows toward distant stone farmhouse, purple-gold color contrast at golden hour',
        'coastal bluff meadow with wildflowers overlooking calm ocean at sunset, gentle breeze bending tall grass, lighthouse silhouette on far point',
      ],
      lighting: [
        'golden hour backlight from behind subjects at 8-degree elevation, 3800K warm rim light on hair and shoulders, warm bounce from golden field filling faces at 2:1 ratio',
        'low sun at camera-right filtering through lavender rows, 4200K directional warmth, open sky fill from camera-left softening shadows',
        'setting sun from behind-left at 4000K, ocean reflection providing secondary fill from camera-right, warm wrap-around illumination on both faces',
      ],
      shadows: [
        'backlit long shadows stretching toward camera across wheat stalks, face shadows gently filled by golden ground bounce, rim-lit hair separation on both subjects',
        'side-lit soft shadows falling camera-left across lavender rows, shadow-side faces at 2.5:1 ratio with warm fill, no harsh edges',
        'mixed directional from low sun and ocean bounce, ultra-soft modeling, shadow under jawlines only, warm golden tone in all shadow areas',
      ],
      colors: [
        'warm gold wheat, amber sunset sky gradient, soft peach skin tones glowing warm, complementary blue sky above, earth-toned path underfoot',
        'rich purple lavender against golden hour amber, sage green foliage, warm stone farmhouse cream, subjects skin tones warm and romantic',
        'ocean teal and sunset coral gradient, wildflower yellows and whites, coastal grass green-gold, lighthouse weathered white, warm natural radiant skin',
      ],
      bokeh: [
        'sharp environment at f/7.1, individual wheat stalks textured, hill contours detailed, tree line silhouette defined against sky',
        'full scene sharpness at f/6.3, lavender flower detail visible in foreground rows, farmhouse architecture identifiable in distance',
        'no bokeh at f/8, wildflower species identifiable, ocean surface texture visible, lighthouse structure detailed, grass blades sharp in foreground',
      ],
      expression: [
        'shared intimate gaze — both subjects looking at each other with full Duchenne smiles, orbicularis oculi contracted creating genuine crow\'s feet on both faces, zygomaticus major pulling lip corners high, foreheads nearly touching, noses close',
        'announcement joy — both facing camera with bright full smiles showing teeth, eyes crinkled with shared excitement, one subject\'s ring hand resting prominently on other\'s chest, orbicularis oculi fully engaged on both faces',
        'tender forehead moment — one partner\'s eyes closed while other kisses forehead gently, receiving partner showing orbicularis oculi gently closed with subtle smile, giving partner\'s lips pressed softly with eyes closed, complete mutual relaxation',
      ],
      pose: [
        'walking hand-in-hand toward camera with natural stride, ring hand visible between them, bodies 15cm apart with slight inward lean, matched pace',
        'forehead-to-forehead standing close, arms around each other\'s waists, bodies forming A-shape, ring hand resting on partner\'s hip, three-quarter angle to camera',
        'one partner lifted slightly off ground by the other in embrace, lifted subject\'s arms around other\'s neck, ring hand prominent over shoulder, both faces close together at same level',
      ],
      action: [
        'ring hand extended toward camera at chest level showing engagement ring catching golden light, other partner holding that hand from beneath with both hands, faces behind slightly soft but smiling at each other',
        'both subjects clinking champagne flutes at shoulder height with natural lean-in, ring hand wrapped around glass stem catching light, free arms around each other\'s waists',
        'spinning embrace captured mid-rotation with slight hair movement, one subject\'s feet barely touching ground, ring hand visible gripping partner\'s shoulder, shared laughter frozen in the spin',
      ],
      retouching: [
        'preserve full skin texture on both subjects — visible pores under golden light, natural sun-warmth flush, keep all freckles amplified by sunlight, remove only temporary blemishes, enhance ring sparkle with dodged specular highlights on facets',
        'maintain authentic skin with natural golden-hour glow, keep expression lines and laugh creases, even out wind-redness by 15% maximum, ensure ring metal is clean and gemstone facets catch light clearly',
        'natural skin preserved with all imperfections, keep windswept hair texture on both subjects, remove only sensor dust, enhance diamond brilliance with targeted dodge on specular highlights, smooth ring metal fingerprints only',
      ],
      styling: {
        subtle: 'natural engagement session attire — comfortable summer dress or casual button-down with fitted chinos, clean everyday shoes, ring as the only statement accessory, hair naturally styled by the wind, minimal or no makeup, authentic and unforced',
        balanced: 'coordinated engagement look — elegant midi dress or tailored linen separates for one subject, quality button-down with rolled sleeves and fitted trousers for the other, complementary earth tones, simple jewelry beyond the ring (thin bracelet, small studs), leather sandals or clean loafers, natural makeup with warm lip and defined brow, hair intentionally styled but soft',
        intense: 'styled engagement session polish — flowing chiffon maxi dress or structured cocktail attire for one subject, tailored suit jacket with open-collar shirt for the other, coordinated warm metals in accessories complementing the ring, quality leather shoes, professional makeup with sun-kissed highlight and contour-highlighted cheekbone, styled hair with intentional movement, the couple that makes the field their personal editorial set',
      },
    },
    {
      name: 'The Urban Rooftop Sunset',
      background: [
        'downtown rooftop terrace at golden hour with city skyline silhouette behind, string lights overhead not yet lit, concrete planters with ornamental grasses, industrial railing',
        'converted warehouse rooftop with wooden deck flooring, panoramic city view at sunset, water tower and brick chimneys visible, scattered bistro furniture',
        'modern high-rise rooftop garden with manicured hedges and ambient LED pathway lights beginning to glow, glass railing with unobstructed sunset vista over urban sprawl',
      ],
      lighting: [
        'golden hour sun at 10-degree elevation from camera-right, warm 3800K direct light on subjects, cool blue-hour sky providing fill from above, city building reflections adding ambient warmth',
        'setting sun filtered through water tower creating partial shadow pattern, 4000K warm light with industrial rim accents, open sky fill from camera-left',
        'diffused golden light reflecting off glass building facades from multiple directions, 4500K wrapped illumination, LED pathway lights beginning at 3000K adding warm ground-level fill',
      ],
      shadows: [
        'long warm shadows from low sun falling camera-left, soft modeling at 2:1 ratio from open sky fill, string light hardware casting geometric shadow patterns on deck',
        'water tower partial shadow creating interesting pattern on deck, subjects faces evenly lit by sky fill and reflected sun, warm shadow tones throughout',
        'minimal shadow from multi-directional glass reflections, gentle modeling under jawlines only, LED ground lights softening any remaining shadows from below, near-flat romantic illumination',
      ],
      colors: [
        'sunset gradient sky from warm peach to deep blue, concrete gray and steel accents, string light warm tungsten points, ornamental grass golden tips, warm glowing skin tones',
        'industrial palette — weathered brick terracotta, wooden deck honey, water tower rust and gray, sunset orange-pink sky, warm skin against cool city blue shadows',
        'modern urban — glass and steel reflecting sunset colors, hedge deep green against sky gradient, LED warm amber pathway dots, subjects warm-lit against cooling sky backdrop',
      ],
      bokeh: [
        'sharp at f/6.3, city skyline buildings identifiable, string light hardware detailed, planter textures visible, railing structure clear',
        'full sharpness at f/7.1, water tower rivet detail visible, brick chimney textures rendered, bistro furniture and deck boards detailed',
        'no bokeh at f/5.6, glass railing transparency and city view through it fully rendered, hedge leaf detail visible, LED fixture design identifiable',
      ],
      expression: [
        'shared wonder at the view — both subjects with slightly widened eyes (levator palpebrae superioris subtly engaged), lips parted in soft appreciation, then turning to each other with matching warm smiles, orbicularis oculi gently engaged',
        'announcement confidence — both facing camera with assured Duchenne smiles, teeth visible, eyes bright with shared pride, ring hand prominently displayed on partner\'s lapel, city as their stage',
        'intimate whispered moment — one subject speaking softly near other\'s ear with lips close, listener showing genuine surprised-delighted expression with raised brows (frontalis at 30%) and growing smile, private joy amid the skyline',
      ],
      pose: [
        'standing at rooftop railing side by side, one subject\'s arm around the other\'s waist, other leaning into the embrace with head on shoulder, both gazing at sunset then turning to camera, ring hand resting on railing',
        'facing each other with city skyline behind, one subject holding both of other\'s hands at waist height, ring hand uppermost catching last light, bodies close in triangular composition',
        'one subject leaning back against railing facing partner, other leaning forward with hands on railing on either side creating an intimate frame, faces 20cm apart, city sprawl visible through the gap between them',
      ],
      action: [
        'one subject pointing toward a specific building in the skyline while telling a story, other watching the speaker\'s animated face rather than following the gesture, ring hand resting on speaker\'s forearm, tender attention',
        'both subjects raising champagne glasses in a toast with skyline behind, ring catching the last golden rays, free hands finding each other at hip level, celebratory lean-in',
        'one subject slipping arm into other\'s jacket for warmth as evening air cools, snuggling into shoulder, ring hand visible emerging from jacket lapel, natural intimate gesture of comfort',
      ],
      retouching: [
        'preserve natural skin on both subjects with golden-hour warmth, maintain visible pores and texture, keep wind-flush on cheeks, remove only temporary blemishes, ensure ring catches sunset light with enhanced specular highlight',
        'maintain all skin texture and expression lines, keep authentic city-light reflections in eyes as catchlights, even out only extreme redness, preserve natural skin response to cooling evening air',
        'natural skin fully preserved, keep all character features, correct any color fringing from mixed sunset and artificial light sources, enhance ring brilliance with subtle dodge on facets, maintain both subjects equally',
      ],
      styling: {
        subtle: 'rooftop sunset casual — comfortable but intentional outfits for the occasion, clean jeans and a nice top or casual dress, flat shoes suitable for rooftop surface, ring as the centerpiece accessory, hair naturally styled, minimal makeup suited to golden light',
        balanced: 'elevated rooftop engagement — tailored midi dress or smart separates for one subject, fitted blazer with quality shirt for the other, coordinated warm-toned accessories, heeled ankle boots or quality leather shoes, defined natural makeup with warm highlight, styled hair with movement, thin coordinated watch or bracelet',
        intense: 'rooftop editorial glamour — statement dress with movement (wrap or A-line catching breeze) or sharp tailored suit for the occasion, premium coordinated jewelry in warm metals beyond the ring, quality heels and leather accessories, professional sunset-ready makeup with radiant glow and defined lip, styled hair holding shape against rooftop wind, the couple that owns the skyline',
      },
    },
    {
      name: 'The Garden Arch Embrace',
      background: [
        'botanical garden with ornate stone archway covered in climbing roses, gravel path leading through, mature hedgerows on either side, fountain visible through the arch',
        'English country garden with wrought-iron pergola draped in wisteria, brick pathway bordered by lavender and boxwood, stone wall with espaliered fruit tree behind',
        'Japanese-inspired garden with torii-style wooden gate, raked gravel paths, carefully pruned maple trees with red-orange foliage, stone lantern and moss-covered rocks',
      ],
      lighting: [
        'late afternoon sun filtering through rose-covered arch creating dappled warm light at 4500K, soft diffusion from petal canopy, gentle fill from gravel path reflection',
        'golden hour light from camera-left at 4200K passing through wisteria creating purple-tinged dappled pattern, warm brick wall bounce providing fill, ratio 2:1',
        'soft overcast light at 5800K diffusing evenly through maple canopy, warm autumn colors acting as natural reflectors adding subtle warmth to skin, gentle and even illumination',
      ],
      shadows: [
        'dappled rose-arch shadows creating organic pattern across subjects, no single harsh shadow, overall soft and warm, gravel fill preventing any deep shadow areas',
        'wisteria-filtered light creating delicate shadow pattern, brick path and wall providing warm reflected fill, soft and romantic modeling at 2:1 ratio',
        'overcast minimal shadows with gentle gradient under chin and jawlines, maple canopy providing even diffusion, shadow tones warmed by surrounding autumn foliage reflections',
      ],
      colors: [
        'rose garden palette — climbing rose pinks and creams, stone arch gray-warm, gravel path tan, hedge deep green, fountain weathered stone, warm skin lit through petals',
        'English garden — wisteria purple cascades, brick warm terracotta, lavender blue-purple borders, boxwood deep green, golden hour warm on stone and skin',
        'Japanese autumn — maple red-orange and gold, raked gravel cream-gray, torii gate vermillion, moss bright green, stone lantern weathered gray, cool overcast light on warm scene',
      ],
      bokeh: [
        'sharp at f/6.3, individual rose blooms identifiable, stone arch texture detailed, fountain sculpture recognizable through the frame, gravel path texture visible',
        'full scene sharpness at f/7.1, wisteria individual racemes visible, brick bond pattern clear, lavender flower spikes detailed, fruit tree espaliered shape defined',
        'no bokeh at f/6.3, maple leaf detail sharp, raked gravel pattern visible, torii gate woodgrain textured, stone lantern carvings identifiable, moss texture rendered',
      ],
      expression: [
        'garden serenity together — both subjects with gentle closed-lip smiles (zygomaticus minor softly engaged), eyes meeting with familiar warmth, orbicularis oculi lightly crinkled, relaxed brows and jaws, the peaceful expression of a settled decision',
        'joyful garden moment — one subject laughing with full Duchenne activation while other watches with adoring warm smile, observer\'s head tilted slightly (5 degrees) with soft gaze, laugher\'s nasolabial folds deepened and eyes crinkled with genuine mirth',
        'sacred stillness — both subjects with eyes gently closed, foreheads touching under the arch, serene near-smiles on both faces (levator labii superioris barely engaged), complete facial relaxation, the expression of two people breathing the same air',
      ],
      pose: [
        'standing centered under the garden arch, one subject slightly behind the other with arms wrapped around from behind and chin on shoulder, front subject leaning back into embrace with ring hand resting on the arms encircling them',
        'facing each other under pergola, one subject\'s hands on other\'s waist, other\'s hands on partner\'s chest with ring hand prominent, slight sway suggesting they were just dancing, three-quarter angle to camera',
        'walking through the garden gate hand-in-hand, captured mid-stride from inside the garden looking out, subjects in profile with ring hand between them catching filtered light, natural walking pace',
      ],
      action: [
        'one subject picking a rose from the climbing arch and tucking it behind other\'s ear with gentle fingers, recipient tilting head to allow placement with amused soft smile, ring hand visible during the delicate gesture',
        'both subjects reading an engraved stone bench dedication together, one tracing the words with ring hand while other leans close to read, shared discovery of a romantic inscription, heads close together',
        'one subject boosting the other to smell a high wisteria raceme, hands on waist for support, elevated subject reaching with ring hand visible against purple blooms, spontaneous playful moment in formal garden',
      ],
      retouching: [
        'preserve full skin texture on both subjects in garden light, maintain all pores and natural expression lines, keep dappled light pattern on skin as atmospheric element, remove only sensor artifacts, enhance ring sparkle subtly',
        'natural skin preserved with visible imperfections, keep any flush from walking through garden, maintain authentic texture under warm diffused light, even out only extreme blotchiness by 10%, ring facets enhanced with targeted dodge',
        'both subjects\' skin fully authentic — visible pores, character lines, natural coloring, keep wind-tousled hair as garden context, remove nothing permanent, clean ring metal of any garden debris only',
      ],
      styling: {
        subtle: 'garden visit natural — comfortable flowing dress or casual linen pants with light blouse, clean flat shoes suitable for gravel paths, ring as sole statement, hair naturally falling, fresh face or minimal makeup, authentic garden-walk appearance',
        balanced: 'garden engagement refined — midi tea dress or tailored linen suit in soft garden tones (sage, blush, cream), quality leather flats or low heels, delicate jewelry complementing the ring (thin chain, small studs), naturally styled hair with soft curl, warm natural makeup with rose-toned lip, coordinated but not matching',
        intense: 'garden editorial elegance — flowing formal dress with botanical print or structured silk separates in garden-complementary palette, premium strappy heels or detailed leather shoes, curated jewelry set in warm metals (pendant, bracelet, drop earrings beyond the ring), professional makeup with contour-highlighted cheekbone and defined lip, hair styled with intentional romantic texture, the couple worthy of the garden\'s grandeur',
      },
    },
    {
      name: 'The Cafe Window Announcement',
      background: [
        'corner window table of a Parisian-style cafe with marble tabletop, bent-wood chairs, espresso cups and pastries, handwritten menu on chalkboard wall, morning pedestrians outside glass',
        'cozy neighborhood coffee shop window seat with deep cushions, latte art cups on low table, bookshelf wall behind, warm pendant lighting, rain droplets on window glass',
        'elegant hotel lobby cafe with velvet banquette seating, brass-framed mirror wall, art deco ceiling details, white tablecloth with champagne flutes and a small floral arrangement',
      ],
      lighting: [
        'bright morning window light from camera-left at 5400K streaming across marble table, warm interior pendants at 3000K providing ambient fill, ratio 2:1 soft and airy',
        'overcast diffused window light at 5800K softened by rain, warm pendant overhead at 2800K creating cozy pool, gentle dual-temperature illumination wrapping both faces',
        'large lobby windows providing even daylight at 5200K, supplemented by art deco sconce warm accent at 3200K, brass mirror reflecting and doubling the light sources, luxurious even illumination',
      ],
      shadows: [
        'window-side shadow camera-right softened by interior ambient, marble table reflecting light upward as natural fill under chin, gentle 2:1 ratio, warm shadow tones',
        'rain-diffused window creating ultra-soft near-flat shadows, pendant adding gentle overhead shadow under brows and nose, minimal and cozy shadow quality',
        'even multi-directional from windows and mirror reflections, barely perceptible shadow modeling, sconce warm accent adding subtle side dimension, near-shadowless luxury',
      ],
      colors: [
        'Parisian cafe palette — marble white with gray veins, bent-wood chair honey, espresso dark brown, pastry golden, chalkboard black with colored chalk, morning light warm on skin',
        'cozy coffee shop — cushion fabric earth tones, latte foam cream, bookshelf spine rainbow muted by distance, rain-gray window tones, warm pendant amber, skin tones warm and intimate',
        'hotel elegance — velvet deep jewel tones (emerald or navy), brass warm gold, white tablecloth bright, champagne pale gold, floral arrangement soft pastels, mirror doubling warm tones',
      ],
      bokeh: [
        'sharp at f/5.6, marble table veining detailed, chalkboard text legible, pastry texture visible, pedestrians outside identifiable through glass',
        'full sharpness at f/5.6, rain droplets on glass individually rendered, latte art pattern visible, book spines partially legible, pendant fixture detailed',
        'no bokeh at f/6.3, art deco ceiling pattern detailed, velvet texture visible, brass mirror frame ornament clear, champagne bubbles visible in flutes, floral arrangement individual blooms identifiable',
      ],
      expression: [
        'ring reveal excitement — one subject extending ring hand across table toward camera with wide eyes and bright Duchenne smile, other subject watching partner\'s face with matching full smile, orbicularis oculi crinkled on both, mutual radiating joy',
        'cozy announcement intimacy — both subjects leaned close over low table, soft warm smiles with zygomaticus major at 60%, eyes on each other with familiar adoration, ring hand resting on partner\'s knee visible between them',
        'elegant celebration — both raising champagne flutes with composed confident smiles, one subject\'s ring hand on glass stem catching brass-reflected light, eyes meeting over the toast with quiet pride, controlled joy appropriate to the setting',
      ],
      pose: [
        'seated across small marble table, both leaning forward with elbows on surface, faces 35cm apart, ring hand prominently displayed flat on table between espresso cups, bodies angled toward each other creating intimate V-shape',
        'side by side on window cushions, one subject curled into the other with legs tucked under, ring hand resting on partner\'s thigh facing upward, other\'s arm around shoulders, relaxed domestic intimacy',
        'seated on velvet banquette, one subject\'s back against the other\'s chest, ring hand held up by both partners\' hands at shoulder height, champagne flutes on table before them, mirror reflecting the scene from behind',
      ],
      action: [
        'one subject photographing the other\'s ring hand with phone across the table for announcement post, ring hand posed flat near pastry and espresso for aesthetic composition, photographer leaning in with focused artistic direction, candid meta-moment',
        'both subjects FaceTiming family to share the news, phone held between them showing excited screen-faces, ring hand positioned near the camera, both talking over each other with animated joy, genuine chaotic announcement energy',
        'one subject sliding a handwritten note across the table to the other (save-the-date idea), recipient reading with hand over mouth in delighted surprise, ring hand visible holding the note, intimate private planning moment',
      ],
      retouching: [
        'preserve all skin texture on both subjects under cafe lighting, maintain natural indoor complexion, keep visible pores and any expression-line depth, remove only transient blemishes, enhance ring specular highlights against marble surface',
        'natural skin with imperfections preserved, maintain cozy-light warmth on faces without adding artificial glow, keep rain-light softness on skin, even out extreme redness only, ring brilliance enhanced with targeted dodge',
        'both subjects\' skin authentic under luxurious lighting, maintain all character features, keep natural champagne flush on cheeks, preserve mirror reflection accurately, remove only temporary marks, ring and champagne bubble sparkle enhanced',
      ],
      styling: {
        subtle: 'cafe morning casual — comfortable sweater or clean tee, well-fitted jeans, hair pulled back or naturally falling, ring as sole accessory statement, fresh-faced with coffee-date simplicity, flat comfortable shoes, authentic just-got-engaged morning glow',
        balanced: 'cafe announcement-ready — quality knit top or silk blouse, tailored trousers or structured skirt, coordinated simple jewelry highlighting the ring (thin chain, small studs), clean leather shoes or elegant flats, naturally polished makeup with warm lip, styled hair, the couple who dressed knowing today would be special',
        intense: 'elegant cafe celebration — premium fabric dress or sharp blazer with quality shirt, coordinated metals in jewelry (watch, bracelet, earrings all complementing ring metal), quality heeled boots or detailed flats, professional makeup with defined eye and radiant glow, styled hair with salon finish, champagne-worthy presentation, the couple whose announcement photo needs zero filters',
      },
    },
    {
      name: 'The Beach Silhouette',
      background: [
        'empty stretch of sandy beach at sunset with gentle waves rolling to shore, footprints trailing behind couple in wet sand, distant headland with lighthouse, pink-orange sky gradient',
        'rocky coastline at golden hour with tide pools in foreground, sea stacks silhouetted against blazing sky, spray from waves hitting rocks catching golden light',
        'white sand beach with crystal-clear shallow water at sunset, gentle lapping waves with golden reflections, dune grass on small hills behind, pastel cloud formations',
      ],
      lighting: [
        'direct sunset backlight at 5-degree elevation from behind subjects at 3500K, strong dual rim light on both figures, face illumination from warm sand bounce and open sky fill, dramatic golden-hour contrast',
        'low sun from camera-right at 3800K casting long shadows across rock formations, ocean spray catching light as bright specular highlights, warm directional key with cool sky fill ratio 3:1',
        'setting sun behind light cloud cover at 4200K creating diffused backlight, water surface reflecting warm light upward from below, sand providing warm fill, gentle wrap-around illumination',
      ],
      shadows: [
        'strong backlit silhouette shadows extending toward camera across wet sand, face shadows filled by sand bounce at 2.5:1 ratio, rim-lit figures dramatically separated from sky',
        'rock formation shadows stretching along coastline, subjects\' shadows cast across tide pool creating reflection, warm shadow tones from golden ambient, strong directional modeling',
        'soft backlit shadows with cloud-diffused sun, minimal harsh shadow edges, sand and water bounce filling shadows warmly from below, gentle modeling with warm tone throughout',
      ],
      colors: [
        'sunset beach — wet sand silver-gold reflecting sky, dry sand warm tan, ocean deep blue-to-pink gradient, sky blazing orange-pink-purple, rim-lit golden skin, footprint shadows warm blue',
        'rocky coast — dark volcanic rock against blazing amber-red sky, tide pool reflecting sky colors, spray white-gold, sea stack silhouette black, warm golden skin highlights against dramatic sky',
        'tropical sunset — white sand reflecting pink-gold, crystal water turquoise-to-gold, dune grass golden tips, pastel cloud pinks and corals, soft warm skin tones in diffused golden light',
      ],
      bokeh: [
        'sharp at f/8, wave detail and foam texture visible, footprint impressions in sand detailed, lighthouse structure identifiable, headland rock texture rendered',
        'full sharpness at f/7.1, tide pool contents visible, sea stack rock texture detailed, spray droplets frozen, rock surface barnacle detail rendered in foreground',
        'no bokeh at f/6.3, shallow water ripple pattern visible, dune grass individual blades sharp, cloud formation texture detailed, sand grain texture in foreground',
      ],
      expression: [
        'sunset silhouette tenderness — profiles visible with gentle smiles on both faces, one subject\'s hand on other\'s cheek, noses nearly touching, orbicularis oculi soft in backlit glow, the classic almost-kiss moment',
        'windswept joy — both subjects with bright wind-challenged smiles, hair blowing, zygomaticus major fighting the breeze to stay engaged, eyes slightly narrowed against salt air and setting sun, genuine coastal happiness',
        'quiet ocean-watching — both facing sunset with soft contemplative expressions, levator labii superioris creating subtle contented curves, jaws relaxed, eyes reflecting golden light from water, peaceful shared horizon-gazing',
      ],
      pose: [
        'standing in ankle-deep surf face to face, one subject\'s hands on other\'s waist, other\'s arms around neck with ring hand visible against sunset sky, bodies creating silhouette arch against burning horizon',
        'walking along waterline hand-in-hand, captured mid-stride from behind at three-quarter angle, ring hand between them catching last golden light, matched pace with wave foam at their feet',
        'seated on smooth rocks at tide pool edge, one subject between other\'s legs leaning back against chest, ring hand draped casually over knee catching low light, both facing the ocean in peaceful composition',
      ],
      action: [
        'one subject writing their new combined initials and date in wet sand with ring finger prominently displayed, other crouching beside watching and pointing where to add a heart, sand-writing announcement moment',
        'both subjects splashing through ankle-deep wave together holding hands, water spray frozen mid-air catching golden light, ring visible through the spray, joyful running-from-waves energy',
        'one subject lifting other\'s ring hand to kiss the knuckle just above the ring, holding the hand gently with both hands, recipient watching with soft melted expression, ocean sunset behind them both',
      ],
      retouching: [
        'preserve natural beach skin — salt-spray texture, windswept hair, sun-warm flush, sand on feet and ankles kept as context, remove nothing except sensor artifacts, enhance ring sparkle against dramatic sky',
        'maintain authentic coastal skin with all imperfections visible, keep wind-whipped hair strands, preserve salt-air sheen on skin, correct any flare artifacts from shooting into sun, ring brilliance enhanced through backlight',
        'fully natural skin preserved on both subjects, keep sea-spray moisture on skin and hair, maintain sun-warm coloring and any natural redness, remove only accidental debris, ensure ring reads clearly against beach tones',
      ],
      styling: {
        subtle: 'beach engagement natural — barefoot in sand, comfortable casual dress or rolled-up pants with simple top, wind-appropriate loose layers, ring as sole accent, salt-air natural hair, zero makeup or sunscreen-only, authentic coastal moment',
        balanced: 'beach engagement styled — flowing linen dress or quality linen pants with cotton top, coordinated complementary tones, barefoot or leather sandals easily removed, simple chain and stud earrings complementing ring, windswept hair embraced as texture, natural dewy makeup with waterproof mascara and tinted SPF, relaxed but intentional',
        intense: 'beach editorial engagement — dramatic flowing dress catching wind or tailored linen suit with quality fabric movement, coordinated gold-tone jewelry (anklet, layered necklaces, drop earrings) all complementing ring metal, professional beach-resistant makeup with defined eye and sun-kissed glow, hair styled to embrace wind movement as editorial element, the couple whose beach photos belong in a campaign',
      },
    },
    {
      name: 'The Library Steps Portrait',
      background: [
        'grand public library exterior with neoclassical columns and wide stone steps, carved pediment above entrance, city trees flanking the facade, late afternoon warm light on stone',
        'university campus building with Gothic stone archway entrance, carved gargoyles and tracery details, ivy growing up facade, lantern-style lights on either side of heavy wooden doors',
        'museum entrance with modern glass-and-steel canopy over historic stone steps, reflecting pool along one side, sculptural bronze lions flanking the stairway, evening sky above',
      ],
      lighting: [
        'late afternoon sun from camera-right at 25-degree elevation, warm 4500K light raking across column texture, open sky fill from camera-left, stone steps bouncing warm reflected light upward',
        'golden hour light from behind-right filtering through ivy leaves, 4200K directional warmth with dappled pattern, Gothic stonework providing warm bounce fill, gentle and atmospheric',
        'evening blue-hour sky above with last warm sunlight at 4000K from low on horizon, museum canopy providing overhead shade, reflecting pool bouncing twilight and artificial light upward, complex multi-directional fill',
      ],
      shadows: [
        'column shadows creating dramatic repeating pattern on steps, subjects positioned in sunlit gap between columns, shadow at 2:1 ratio softened by stone bounce, architectural shadow as compositional frame',
        'ivy-dappled shadow pattern on Gothic stone, gentle modeling on both faces from filtered directional light, warm fill from stonework keeping shadows open at 2.5:1 ratio',
        'blue-hour minimal shadows from overhead canopy, warm horizon light adding gentle directional cue from camera-left, reflecting pool providing luminous fill from below reducing shadow density to 1.5:1',
      ],
      colors: [
        'neoclassical palette — warm limestone and marble, column shadow cool blue against warm sunlit stone, city tree greens, late afternoon golden skin tones, blue sky accent above pediment',
        'Gothic campus — stone gray-warm, ivy deep green turning autumn gold at edges, wooden door rich brown, lantern brass warm, golden-hour skin tones against cool stone shadows',
        'museum modern-classic — polished stone gray, steel and glass reflecting sky blues, bronze lion patina green-gold, reflecting pool cool blue with warm light reflections, twilight skin tones warm against cool surroundings',
      ],
      bokeh: [
        'sharp at f/8, column fluting detail visible, pediment carved figures identifiable, stone step texture rendered, tree foliage detailed against sky',
        'full sharpness at f/7.1, Gothic tracery patterns detailed, gargoyle features identifiable, ivy individual leaves visible, door iron hardware rendered',
        'no bokeh at f/6.3, canopy steel structure detailed, reflecting pool surface visible, lion sculpture detail rendered, stone step joints visible, evening sky cloud detail present',
      ],
      expression: [
        'formal announcement composure — both subjects with warm composed smiles, zygomaticus major at 50-60%, eyes bright and direct to camera, chin levels balanced, quiet pride shared between them, ring hand visible and prominent',
        'between-shots candid — one subject fixing other\'s collar or hair with focused caring expression, other looking at the helper with soft grateful smile (orbicularis oculi warmly engaged), genuine intimate moment amid the formal setting',
        'playful amid grandeur — both subjects laughing at the formality of their own photo session, full Duchenne smiles breaking through attempted seriousness, one covering mouth with ring hand while other leans into the laugh, human moment against monumental backdrop',
      ],
      pose: [
        'standing on steps at two different heights creating dynamic composition, upper subject one step higher with ring hand resting on lower subject\'s shoulder, lower subject\'s arm around upper\'s waist, both facing camera at slight angle, architectural columns framing them',
        'seated on stone steps side by side, bodies close with ring hand prominently resting on shared knee space between them, one subject leaned slightly toward the other, steps leading away providing depth perspective',
        'standing between columns with one subject leaning back against stone, other facing them with forearm above on column surface, ring hand visible between them, intimate pose within monumental frame',
      ],
      action: [
        'ascending the grand steps together hand-in-hand with ring hand between them, captured mid-stride from below creating heroic angle, both looking upward toward the entrance with aspiration energy, wedding-planning metaphor in body language',
        'one subject presenting other with a small ring box on the steps as re-enactment for the photo, both knowing it\'s staged but genuinely emotional, recipient covering mouth with both hands, ring already on finger catching light, playful memory recreation',
        'both subjects sitting on steps sharing a phone screen showing engagement ring close-up photo just taken, ring hand visible in real life and on screen simultaneously, heads close together reviewing and selecting the best shot, meta-documentation moment',
      ],
      retouching: [
        'preserve all skin texture under architectural light, maintain visible pores and natural expression lines, keep stone-bounce warm quality on skin, remove only transient blemishes, ring sparkle enhanced against stone background',
        'natural skin with all imperfections on both subjects, keep any flush from climbing steps, maintain authentic mixed-light complexion, correct only color casts from stone reflections if extreme, ring metal clean and brilliant',
        'both subjects\' skin fully authentic, preserve character lines and natural coloring, keep blue-hour cool tones on skin as atmospheric context, remove only sensor dust, enhance ring clarity against twilight tones',
      ],
      styling: {
        subtle: 'library steps casual-smart — clean fitted jeans and quality plain top or simple wrap dress, comfortable walkable shoes, ring as main accessory, hair simply styled, minimal makeup, letting the architecture provide the formality',
        balanced: 'architectural engagement polish — tailored coat or structured blazer over quality basics for one subject, elegant A-line dress or midi skirt with cashmere top for the other, coordinated complementary colors against stone, quality leather shoes, simple refined jewelry complementing ring, natural makeup with defined structure, hair styled with intentional polish',
        intense: 'institutional grandeur match — premium overcoat or designer suit jacket for one subject, statement coat dress or architectural-cut formal separates for the other, coordinated luxury accessories (silk scarf, premium leather gloves, designer bag), professional makeup with editorial precision, styled hair with salon finish, the couple whose style matches the columns behind them',
      },
    },
  ],
  // =========================================================================
  // SOCIAL — Couple Goals Content, Coordinated Aesthetic, Platform-Ready
  // =========================================================================
  SOCIAL: [
    {
      name: 'The Mural Wall Moment',
      background: [
        'vibrant urban mural wall with large-scale street art in bold geometric patterns, clean sidewalk, morning light hitting the wall directly, no passing traffic',
        'pastel-colored row of restored shopfronts with awnings and flower boxes, cobblestone pedestrian street, cafe tables visible at edges, photogenic urban backdrop',
        'modern architectural facade with repeating geometric pattern — glass panels alternating with white concrete fins, reflecting morning sky, clean minimalist urban context',
      ],
      lighting: [
        'bright direct morning sun at 40-degree elevation from camera-left at 5400K, mural colors saturated by sunlight, open sky fill keeping shadows minimal, flat and bright social-media optimized',
        'even overcast daylight at 5800K providing flat diffused illumination, pastel shopfronts reflecting soft colored light, ratio 1.5:1, ideal Instagram brightness',
        'bright morning sun reflecting off glass panels from camera-right at 5500K, concrete fins providing bounce fill, near-flat illumination with architectural shadow accents',
      ],
      shadows: [
        'minimal shadow from high bright sun, slight shadow under chin and behind subjects on wall, flat ratio 1.5:1, mural colors casting subtle colored reflections on skin',
        'near-flat overcast shadows, barely perceptible modeling under jawlines, awning edge creating gentle gradient overhead, very soft and even for mobile-screen readability',
        'geometric shadow stripes from concrete fins creating repeating pattern, subjects positioned in bright gap, minimal face shadow, architectural shadows as design element not lighting challenge',
      ],
      colors: [
        'bold mural primaries — saturated reds, blues, yellows of street art against clean sidewalk gray, subjects\' coordinated outfit colors complementing or matching a mural hue, warm skin tones',
        'pastel urban — shopfront mint, blush, lavender, cream awnings, flower box pops of color, cobblestone warm gray, subjects in coordinated earth tones or matching pastels, clean and aesthetic',
        'minimalist modern — white concrete and glass reflection blues, morning sky soft blue, subjects providing the color against neutral architecture, clean and graphic',
      ],
      bokeh: [
        'sharp at f/5.6, mural brushstroke detail visible, sidewalk texture rendered, background buildings providing urban context, wall texture contributing to composition',
        'full sharpness at f/5.6, shopfront signage legible, flower species identifiable in boxes, cobblestone pattern visible, cafe table details at edges contributing to scene',
        'no bokeh at f/5.6, glass panel reflections detailed, concrete fin texture visible, architectural repeating pattern sharp to create graphic frame for subjects',
      ],
      expression: [
        'coordinated candid laugh — both subjects mid-genuine-laugh leaning toward each other, orbicularis oculi crinkled on both faces, zygomaticus major pulling wide, risorius engaged, natural caught-in-the-moment energy not posed',
        'stylish cool — both looking at camera with relaxed confident expressions, slight asymmetric smiles (unilateral zygomaticus major), jaw relaxed, brows soft, coordinated sunglasses, effortless couple energy',
        'playful whisper — one subject leaning to other\'s ear with conspiratorial expression, recipient laughing with head thrown back showing full Duchenne activation, orbicularis oculi fully crinkled, authentic connection visible',
      ],
      pose: [
        'standing in front of mural with matching body language — both facing camera, inside arms around each other\'s waists, outside hips popped in mirror pose, feet planted shoulder-width, symmetrical couple composition',
        'walking together along pastel shopfronts, matching natural stride, one subject slightly ahead pulling other by the hand, bodies angled toward each other creating dynamic diagonal, candid mid-step energy',
        'one subject behind the other with arms wrapped around from behind, chin resting on shoulder, back subject peeking over, front subject leaning back into embrace with relaxed smile, architectural pattern framing them',
      ],
      action: [
        'both subjects holding matching coffee cups in coordinated colors, cups raised at chin level, cheers-ing the cups together with playful expressions, free arms around each other, morning ritual content',
        'one subject pointing at an interesting shopfront detail while the other photographs it with phone, candid documentation moment, the "content creating couple" captured mid-production',
        'both subjects walking with coordinated shopping bags from the same store, natural stride, one subject turning to show the other something in their bag, shared discovery mid-walk',
      ],
      retouching: [
        'clean even skin on both subjects — fix temporary blemishes, even out redness, preserve texture and pores, consistent skin tone quality between both, color-grade for feed consistency with slightly desaturated warm palette',
        'natural skin with blemish removal and tone evening, keep all texture, ensure outfit coordination reads clearly on screen, consistent VSCO-style warm grade across image',
        'both subjects skin evenly treated — remove temporary marks, keep natural texture, ensure coordinated outfits pop against background, fast repeatable editorial-lite grading for content series consistency',
      ],
      styling: {
        subtle: 'social content casual — coordinated but not matching casual outfits (same color family, different pieces), clean sneakers, simple matching accessories like sunglasses, natural hair, minimal or no makeup, authentic couple-walk look',
        balanced: 'couple goals coordinated — complementary earth-toned or matching-palette outfits (one in olive tee, other in sage linen), quality sneakers or sandals, matching sunglasses style, simple coordinated jewelry (matching bracelets or chains), natural effortless makeup with tinted SPF and groomed brows, styled-but-easy hair',
        intense: 'influencer-grade coordination — designer-adjacent matching aesthetic (tonal dressing in coordinated neutrals or bold matching prints), premium sneakers or statement shoes, matching luxury accessories (belt brand, watch style, sunglasses frame), professional no-makeup makeup with refined even-tone base and defined features, salon-finished hair, the couple whose grid is a curated gallery',
      },
    },
    {
      name: 'The Aesthetic Kitchen',
      background: [
        'modern open-plan kitchen with marble waterfall island, brass fixtures, open shelving displaying ceramic bowls and vintage cookbooks, morning light from large window above sink',
        'rustic farmhouse kitchen with butcher-block countertops, copper pots hanging from ceiling rack, subway tile backsplash, fresh herb garden on windowsill, cast-iron skillet on range',
        'minimalist Scandinavian kitchen with light ash cabinets, white quartz counters, single olive tree in terracotta pot by window, clean lines and natural materials throughout',
      ],
      lighting: [
        'bright window light from behind subjects at 5400K flooding through large kitchen window, marble surface bouncing fill upward, pendant lights at 3000K providing warm overhead accent, ratio 1.5:1 flat and bright',
        'warm morning window light from camera-right at 5200K, copper pots reflecting warm highlights throughout space, subway tile providing diffused bounce, rustic warm overall tone',
        'large window soft daylight at 5600K from camera-left, ash wood reflecting gentle warm fill, white quartz counters providing bright clean bounce, near-flat Scandinavian brightness',
      ],
      shadows: [
        'minimal from bright window, gentle shadow under island overhang providing depth, subjects\' faces evenly lit by window plus marble bounce, very flat ratio 1.5:1 for social content',
        'window-side soft shadows falling camera-left, copper pot reflections filling shadow areas with warm light, gentle rustic mood without harsh shadows, warm throughout at 2:1 ratio',
        'ultra-soft shadows from large window diffusion, white surfaces bouncing light everywhere, near-flat with gentle overhead pendant shadow under chin only, clean and minimal',
      ],
      colors: [
        'modern kitchen — marble white and gray veining, brass fixture warm gold, ceramic earth tones on shelves, food prep colors (herb green, tomato red, citrus yellow), warm skin under morning light',
        'farmhouse warmth — butcher-block honey-amber, copper pot warm rose-gold, subway tile cream, herb garden greens, cast-iron matte black accent, warm food tones, earthy domestic palette',
        'Scandinavian clean — ash blonde wood, white quartz, olive tree green as single organic accent, terracotta pot warm, minimal palette with subjects providing color, fresh and editorial',
      ],
      bokeh: [
        'sharp at f/5.6, open shelving contents identifiable, marble veining detailed, brass fixture design visible, food prep ingredients recognizable on counter',
        'full scene sharpness at f/5.6, copper pot details and patina visible, herb varieties identifiable, subway tile grout lines rendered, cookbook spines partially legible',
        'no bokeh at f/5.6, ash grain pattern visible, olive tree individual leaves sharp, cabinet hardware detailed, quartz surface clean and detailed, full kitchen context rendered',
      ],
      expression: [
        'cooking together joy — one subject mid-laugh from a cooking mishap with full Duchenne smile and flour-dusted cheek, other watching with adoring amused expression (orbicularis oculi warm, zygomaticus minor gently engaged), genuine kitchen moment',
        'focused teamwork — both subjects concentrating on a shared cooking task, matching slight frown of focus (corrugator at 15%), lips slightly parted in concentration, synchronized kitchen energy, eyes on the food between them',
        'tasting moment — one subject offering a wooden spoon to the other, feeder with expectant raised-brow expression (frontalis engaged), taster receiving with amused anticipation and slightly opened mouth, eyes locked on each other over the spoon',
      ],
      pose: [
        'standing at kitchen island side by side, hips touching, one subject chopping vegetables while other stirs a pot, bodies angled slightly toward each other, natural domestic teamwork positioning',
        'one subject behind the other at the counter, arms wrapped around from behind while front subject continues cooking, chin on shoulder watching the process, back subject\'s hands resting on front subject\'s forearms',
        'facing each other across the island, both leaning elbows on counter with faces close, cups of coffee or tea between them, morning kitchen conversation positioning, relaxed and intimate',
      ],
      action: [
        'one subject tossing a pancake from the pan while other watches with phone camera ready to capture the flip, cooking-content creation moment, both engaged in the shared performance',
        'both subjects assembling a charcuterie board together — one arranging cheeses, other adding fruit and crackers, four hands working in coordinated choreography over the board, heads close together',
        'one subject feeding other a taste from a wooden spoon, free hand cupped underneath to catch drips, taster\'s eyes closed in concentration on the flavor, feeder watching reaction with invested anticipation',
      ],
      retouching: [
        'natural kitchen skin — preserve flour dust or sauce marks on hands and face as authentic cooking context, keep skin texture fully, fix only pre-existing blemishes not cooking-related marks, even tone between subjects',
        'maintain authentic cooking appearance — keep steam-flush on faces, preserve all skin texture, even out only extreme redness, keep food stains on apron or hands as storytelling elements',
        'both subjects clean even natural skin, remove only temporary blemishes, keep cooking context (rolled sleeves, slightly messy hair from kitchen activity), consistent warm color grade suited to kitchen ambient',
      ],
      styling: {
        subtle: 'weekend kitchen casual — comfortable loungewear or old tee and sweatpants, barefoot on kitchen floor, hair in messy bun or naturally falling, zero makeup, matching mugs as the aesthetic element, real Saturday morning energy',
        balanced: 'kitchen-content styled — coordinated matching aprons over casual-nice outfits, matching slippers or barefoot, hair simply styled back for cooking, natural dewy makeup, coordinated kitchen accessories visible (matching mugs, linen towels), the couple whose cooking content looks effortless',
        intense: 'lifestyle-brand kitchen — premium matching loungewear set in coordinated neutral tones, high-end kitchen tools as accessories (Le Creuset, marble board, copper utensils), coordinated minimalist jewelry safe for cooking, refined no-makeup makeup, salon-quality ponytails or styled-back hair, the couple whose kitchen IS the content studio',
      },
    },
    {
      name: 'The Rooftop Pool',
      background: [
        'hotel rooftop infinity pool with city skyline beyond the edge, white sun loungers with rolled towels, tropical planters, bright blue water with light ripples, clear sky above',
        'private terrace plunge pool surrounded by Mediterranean white-washed walls, bougainvillea cascading from above in hot pink, terra cotta pots with olive branches, blue sky',
        'resort rooftop pool with wooden deck surround, infinity edge overlooking ocean, cabana with white curtains at one end, tropical bar visible in background, palm fronds framing the scene',
      ],
      lighting: [
        'bright overhead midday sun at 5600K reflected and diffused by pool water surface creating dancing light patterns, white lounger surfaces providing fill, ratio 1.5:1 from open sky, bright and saturated',
        'Mediterranean direct sun at 5800K from high angle, white wall surfaces bouncing light from multiple directions, bougainvillea providing partial dappled shade, bright and warm with even fill',
        'afternoon tropical sun at 5400K with palm frond filtered patterns, ocean surface reflecting supplementary fill from beyond infinity edge, wooden deck providing warm ground bounce, bright resort aesthetic',
      ],
      shadows: [
        'overhead sun creating minimal facial shadow, pool water reflections dancing on subjects from below, white surroundings filling all shadows, near-flat bright lighting ideal for swimwear content',
        'high sun with white wall multi-bounce creating very flat shadows, dappled bougainvillea shadow pattern adding texture without darkness, Mediterranean brightness throughout',
        'palm frond shadow pattern creating tropical texture across deck and subjects, overall bright from ocean bounce and deck reflection, gentle dappled modeling without harsh areas',
      ],
      colors: [
        'rooftop pool palette — vivid pool blue, lounger white, skyline gray-blue, tropical planter greens, skin tones warm and sun-kissed, towel accent colors (coral, teal), bright and saturated for social',
        'Mediterranean — bougainvillea hot pink against whitewash, olive tree silver-green, terra cotta warm, pool water deep blue, sky pure blue, sun-golden skin, high contrast and vibrant',
        'tropical resort — deck warm teak, infinity pool blue blending to ocean blue-green, cabana white, palm green, tropical bar bamboo and bright bottles, saturated vacation palette',
      ],
      bokeh: [
        'sharp at f/5.6, city skyline buildings detailed, pool water surface texture visible, lounger fabric weave rendered, tropical planter leaf detail identifiable',
        'full scene sharpness at f/5.6, bougainvillea individual flowers visible, white wall texture rendered, pool mosaic tile pattern at water edge visible, olive branch detail clear',
        'no bokeh at f/5.6, ocean horizon sharp, cabana curtain texture visible, palm frond individual leaflets detailed, bar area identifiable, deck wood grain rendered',
      ],
      expression: [
        'pool-side playful — both subjects with bright natural smiles, sunglasses pushed up on heads, orbicularis oculi crinkled from sun and genuine joy, zygomaticus major fully engaged, relaxed vacation faces',
        'couple selfie energy — both looking at camera with curated confident smiles, slight head tilts toward each other, matching sunglasses, composed but natural, the practiced social-media couple look',
        'poolside laughter — one subject splashing the other from pool edge, splashed subject with surprised-delighted expression (raised brows, open mouth, wide eyes), splasher with mischievous grin and narrowed playful eyes',
      ],
      pose: [
        'sitting on pool edge together, feet dangling in water, bodies touching from shoulder to hip, one subject leaning head on other\'s shoulder, matching swimwear coordination visible, relaxed side-by-side composition',
        'one subject in the pool at chest depth, other sitting on pool edge leaning down, faces close for a kiss or conversation, vertical height difference creating dynamic composition, water line dividing the frame',
        'both reclining on adjacent loungers angled toward each other, one reaching across the gap to hold the other\'s hand, matching sunglasses and drinks, feet pointed toward pool, coordinated relaxation',
      ],
      action: [
        'both subjects raising tropical cocktails in matching glasses toward camera in a poolside toast, drinks decorated with fruit and umbrellas, free hands resting together on shared lounger armrest, vacation cheers',
        'one subject applying sunscreen to other\'s shoulders from behind, recipient looking over shoulder with grateful smile, intimate care-taking moment in bright poolside setting',
        'both subjects reading matching books side by side on loungers, one reaching over to point at a passage in the other\'s book, shared literary discovery in pool setting, intellectual couple-goals content',
      ],
      retouching: [
        'sun-kissed natural skin on both — preserve pool-water sheen on skin, keep sunscreen glow, maintain all skin texture including visible pores and natural body marks, even tone between both subjects for consistent look, keep tan lines natural',
        'clean even skin with natural sun glow, fix only temporary blemishes, keep authentic pool context (wet hair, water droplets on skin), ensure swimwear colors read vibrantly, consistent warm tropical grade',
        'both subjects equally treated — natural skin texture preserved, keep pool water on skin, maintain sun-warm flush, correct only extreme redness from heat, consistent social-content grade optimized for mobile screens',
      ],
      styling: {
        subtle: 'pool casual — clean swimwear in simple solid colors, basic sunglasses, hair naturally wet or air-dried, zero makeup, simple towel wrap, matching drinks as coordinating element, real vacation poolside look',
        balanced: 'poolside coordinated — complementary swimwear in matching color family (one in solid, other in matching-toned pattern), matching quality sunglasses, hair styled back (slick or braided), waterproof minimal makeup (tinted SPF, waterproof mascara), coordinated pool accessories (matching towels, similar drink style), simple body chain or anklet',
        intense: 'resort influencer — designer swimwear in coordinated prints or matching brand, premium sunglasses, styled pool hair (wet-look or braided), waterproof refined makeup (even-tone base, defined brow, glossy lip), coordinated resort accessories (woven hat, designer slide sandals, statement pool float), luxury pool bag, the couple whose poolside is a photoshoot',
      },
    },
    {
      name: 'The Golden Hour Balcony',
      background: [
        'apartment balcony at golden hour with simple bistro table and two chairs, potted herbs and trailing plants on railing, city rooftops visible below, warm sunset sky',
        'hotel suite terrace with plush outdoor sofa, glass railing overlooking coastal town cascading to the sea, bougainvillea on adjacent wall, sunset reflecting off water in the distance',
        'loft apartment rooftop terrace with string lights overhead not yet lit, vintage rug on concrete floor, mix of potted plants and cushions, panoramic golden-hour cityscape behind low parapet wall',
      ],
      lighting: [
        'golden hour backlight from behind subjects at 3800K, warm rim on hair and shoulders, face illumination from warm sky fill and reflective surfaces, ratio 2:1, Instagram golden-hour aesthetic',
        'setting sun from camera-right at 4000K filtered through glass railing, warm ocean-bounce fill from below, coastal golden light wrapping both subjects, soft and romantic',
        'golden hour side-light from camera-left at 3500K, string lights providing scattered warm points, city building warm reflections providing fill, ratio 2:1, golden urban magic hour',
      ],
      shadows: [
        'backlit gentle shadows toward camera, faces filled by warm ambient and balcony surface bounce, rim-lit separation from sunset sky, warm golden shadow tones throughout',
        'side-lit through glass with diffused edges, ocean-reflected fill keeping shadows warm and open at 2:1, coastal sunset shadow quality — warm and soft',
        'side-lit directional shadows from golden sun falling camera-right, city reflections and string light points providing spotted warm fill, shadow areas warm with golden ambient',
      ],
      colors: [
        'urban sunset — warm sky gradient (peach to deep blue), city rooftop warm terracotta and gray, herb plant greens, bistro furniture metal gray, golden skin tones, warm amber ambient',
        'coastal sunset — ocean shifting blue-to-gold, bougainvillea pink against white wall, glass railing reflections, warm stone terrace, sunset gradient sky, luminous warm skin tones',
        'rooftop twilight — string light warm amber dots, vintage rug earth tones, plant greens against concrete gray, city skyline transitioning warm-to-cool, golden skin highlighted against cooling sky',
      ],
      bokeh: [
        'sharp at f/5.6, city rooftop details visible, herb plant species identifiable, bistro table surface texture rendered, sunset sky gradient detailed',
        'full scene sharpness at f/5.6, coastal town buildings identifiable, bougainvillea individual flowers visible, glass railing transparency maintained, ocean texture visible',
        'no bokeh at f/5.6, string light fixtures detailed (not yet glowing circles), rug pattern visible, plant varieties identifiable, city buildings rendered clearly against sky',
      ],
      expression: [
        'golden-hour contentment — both subjects with warm soft smiles, orbicularis oculi gently engaged, sunset light catching eyes with golden catchlights, relaxed jaw and brow on both, the expression of two people exactly where they want to be',
        'sunset conversation — one subject animated mid-story with expressive brows (frontalis at 25%) and gesturing hand, other watching with rapt attention and growing smile, levator labii superioris building toward laughter, genuine engagement',
        'magic hour connection — both subjects looking at each other ignoring the sunset, matching intimate expressions with soft eyes and gentle smiles, orbicularis oculi warmly contracted, the camera catching them catching each other',
      ],
      pose: [
        'seated at bistro table, chairs pulled close and angled toward each other, both leaning in with elbows on table, faces close, wine glasses between them, knees touching under table, intimate small-table couple positioning',
        'standing at glass railing together, one behind the other with arms around waist, chin on shoulder, both facing the sunset view but turned slightly toward camera, classic couple silhouette against sunset ocean',
        'sitting on outdoor rug/cushions, one subject with back against the parapet, other lying with head in their lap, lap-sitter\'s hand in the other\'s hair, lying subject looking up with relaxed smile, comfortable domestic intimacy outdoors',
      ],
      action: [
        'toasting wine glasses at golden hour with sunset visible through the clink, both subjects leaning in for the gesture, golden light catching the wine color, free hands finding each other on the table, sunset cheers ritual',
        'one subject photographing the sunset with phone while other photographs the photographer from the side, candid meta-content creation moment, genuine laughter at being caught documenting each other',
        'one subject wrapping a blanket or sweater around the other\'s shoulders as evening air cools, nurturing gesture with sunset behind, recipient pulling the fabric close with grateful expression, care-taking as content',
      ],
      retouching: [
        'golden-hour natural skin — preserve warm sunset glow on both faces, keep all texture and pores visible through golden light, maintain natural expression lines catching low light, fix only temporary blemishes, consistent golden-hour grade',
        'maintain authentic sunset skin warmth, keep natural flush from wine and warm air, preserve all imperfections, even out only extreme redness, ensure consistent treatment between both subjects, warm desaturated social-media grade',
        'both subjects natural under golden light, keep all skin character, preserve sunset warmth as ambient not filter, fix only transient marks, maintain authentic golden-hour quality without over-warming in post',
      ],
      styling: {
        subtle: 'balcony evening casual — comfortable casual outfit suited to warm evening (simple tee and shorts, or sundress), barefoot or sandals, wine glass as main accessory, hair naturally worn, zero added styling, real at-home golden hour',
        balanced: 'sunset-ready casual — quality casual-nice outfit in warm tones matching the hour (linen shirt, cotton dress, quality knit), simple jewelry catching golden light (thin chain, small hoops), leather sandals, natural sun-kissed makeup with warm tinted lip, hair loosely styled, coordinated but effortless sunset aesthetic',
        intense: 'golden-hour editorial — coordinated designer casual (matching tonal linen sets or premium silk separates), statement gold jewelry catching every ray (layered chains, cuff bracelet, drop earrings), premium sandals or mules, professional warm-weather makeup with radiant glow and defined features, intentionally tousled hair with movement, the couple whose balcony content gets six-figure engagement',
      },
    },
    {
      name: 'The Weekend Market Stroll',
      background: [
        'flea market or vintage bazaar with eclectic vendor stalls displaying antiques, textiles, and ceramics, covered walkway with iron framework, morning crowd browsing',
        'artisan food market with gourmet vendor stations under canvas canopies, cheese wheels and cured meats on display, flower stall adjacent, warm morning atmosphere',
        'outdoor plant market with rows of potted greenery, terracotta and ceramic pots in various sizes, greenhouse structures beyond, dappled light through market shade cloth',
      ],
      lighting: [
        'morning sun filtered through iron market framework at 5200K creating geometric dappled patterns, vendor stall warm lighting at 3200K mixing with daylight, busy but bright atmosphere',
        'canvas-diffused bright daylight at 5400K creating even warm wash under canopies, food display spotlights adding focused warm accents, open-air brightness between stalls',
        'shade cloth filtered light at 5000K creating soft even green-tinged illumination, greenhouse glass adding occasional bright patches, plant canopy providing natural diffusion',
      ],
      shadows: [
        'iron framework geometric shadows creating interesting floor pattern, vendor stall mixed lighting preventing harsh single-direction shadows, overall bright and active with 2:1 gentle ratio',
        'canvas-diffused near-flat shadows, gentle overhead gradient under canopy edges, food display spots creating small focused bright areas, even and bright for mobile photography',
        'shade cloth providing very soft even illumination, minimal shadows, plant canopy creating organic dappled pattern, gentle and natural with near-flat 1.5:1 ratio',
      ],
      colors: [
        'flea market eclectic — vintage wood patinas, textile colors (indigo, rust, cream), ceramic glazes, iron framework black, antique brass and copper, warm morning skin tones amid rich market palette',
        'food market appetizing — cheese wheel warm golds, cured meat deep reds, bread crust amber, flower stall burst of seasonal colors, canvas neutral, food-warm color temperature on skin',
        'plant market green — endless green varieties from sage to emerald to lime, terracotta warm contrast, ceramic pot blues and whites, soil dark brown, greenhouse glass and metal, fresh and organic palette',
      ],
      bokeh: [
        'sharp at f/5.6, vendor merchandise identifiable, iron framework detail rendered, market atmosphere with recognizable browsing figures at normal distance, textile patterns visible',
        'full sharpness at f/5.6, cheese wheel labels partially legible, flower varieties identifiable, canvas canopy texture visible, market atmosphere rich with detail',
        'no bokeh at f/5.6, plant species identifiable, pot glazes detailed, greenhouse structure visible, shade cloth weave texture rendered, full horticultural context',
      ],
      expression: [
        'market discovery delight — both subjects with bright excited smiles finding something interesting at a stall, orbicularis oculi crinkled, one pointing at the find while other\'s eyebrows raise (frontalis at 30%) in surprised interest, shared enthusiasm',
        'negotiation teamwork — one subject engaged in vendor conversation with friendly confident expression, other watching with supportive proud smile (zygomaticus minor gently engaged), market-savvy couple energy',
        'browsing contentment — both subjects with easy soft smiles, relaxed brows and jaws, eyes scanning merchandise with calm pleasure, occasional glances at each other with warm recognition, unhurried weekend energy',
      ],
      pose: [
        'walking side by side through market aisle, one subject\'s arm linked through the other\'s, free hands holding market finds (vintage object, wrapped purchase), bodies angled slightly toward each other, natural browsing stride',
        'standing at vendor stall, one subject examining an item held up to the light while other leans in close to see, bodies overlapping in shared inspection, heads close, market crowding pushing them together naturally',
        'sitting on market bench taking a break, both turned toward each other with purchases scattered between them, one subject\'s legs crossed toward the other, relaxed market-break positioning',
      ],
      action: [
        'one subject holding up a vintage find (frame, vase, hat) for the other to evaluate, presenting it with mock-serious expression, other giving thumbs up/down with exaggerated critical face, playful market shopping dynamic',
        'both subjects tasting samples at a food vendor, one passing a bite to the other, heads close together for whispered verdict, vendor watching their reaction in background, shared tasting ritual',
        'one subject trying on a vintage hat or sunglasses at a stall, other taking a photo with phone while laughing at the result, mirror available showing the try-on, playful market dressing-up content',
      ],
      retouching: [
        'natural market-morning skin on both subjects — preserve outdoor freshness, keep visible pores and natural complexion, fix only temporary blemishes, maintain market lighting warmth naturally, consistent treatment between both',
        'clean natural skin with morning market glow, even out only extreme redness from walking in sun, keep all texture and character, market context preserved (shopping bag wrinkles, slightly windswept hair), fast content-grade edit',
        'both subjects equally treated — natural texture preserved, keep outdoor market authenticity, remove only transient marks, maintain morning-fresh complexion, consistent warm desaturated social grade for feed cohesion',
      ],
      styling: {
        subtle: 'weekend market casual — comfortable browse-friendly outfits (loose tee, casual dress, shorts), crossbody bag for hands-free shopping, comfortable walking shoes, sunglasses, canvas tote for purchases, zero added effort, real weekend market couple',
        balanced: 'market-date coordinated — quality casual in complementary colors (chambray and linen, matching earth tones), coordinated crossbody bags or matching tote, quality sunglasses, simple jewelry (matching leather bracelets, thin chains), natural makeup with SPF glow, styled-easy hair, the couple whose market photos look like a lifestyle ad',
        intense: 'lifestyle editorial market — premium coordinated casual (linen sets, designer denim, quality cotton), structured market bag in premium leather, designer sunglasses, curated layered jewelry in matching metals, professional natural-glow makeup, intentionally styled hair, premium sneakers or structured sandals, the couple that elevates a market trip into brand content',
      },
    },
    {
      name: 'The Dance Floor Duo',
      background: [
        'outdoor wedding-style dance floor under string light canopy at twilight, wooden plank dance area surrounded by grass, rustic post-and-beam frame holding lights, other guests visible at edges',
        'indoor dance studio with floor-to-ceiling mirrors, ballet barre along one wall, sprung wooden floor, clean white walls with natural window light, practice space repurposed for couple content',
        'Latin dance club interior with warm mood lighting, polished dark wood dance floor, live band stage visible at one end, exposed brick walls with vintage concert posters, energy and warmth',
      ],
      lighting: [
        'twilight ambient at 6000K mixing with string lights at 2800K warm, dual-temperature creating romantic warm-and-cool mix, lights reflected as warm points from dance floor, soft and atmospheric',
        'bright window studio light at 5400K from camera-left, mirror wall reflecting and doubling the light source, clean even illumination, floor providing warm bounce, ratio 1.5:1 flat and clear',
        'warm club lighting at 3000K from multiple overhead sources, stage lights adding focused warm accent from one direction, exposed brick absorbing rather than bouncing creating moodier contrast at 3:1 ratio',
      ],
      shadows: [
        'multiple string light sources creating soft diffused shadows in various directions, no single dominant shadow, twilight fill from sky, warm and romantic without harsh edges',
        'studio window creating clean directional shadow camera-right, mirror wall bouncing light back to fill, near-flat bright illumination suited to movement capture, minimal shadow on faces or bodies',
        'warm overhead club lighting creating shadow under brow and chin, stage light adding directional accent, brick walls absorbing fill creating moodier contrast, warm shadow tones throughout',
      ],
      colors: [
        'twilight dance — string light warm amber against blue-hour sky, wooden dance floor warm, grass green at edges, post-beam structure natural wood, warm skin under mixed lighting, romantic twilight palette',
        'studio clean — mirror reflecting window sky blues, sprung floor warm wood, white wall neutral, ballet barre metal gray, natural clean palette with subjects providing all the color and energy',
        'Latin club — exposed brick terracotta-warm, polished dark wood floor reflective, stage light warm pools, concert poster colors (red, gold, black), brass instrument highlights on stage, warm intimate atmosphere',
      ],
      bokeh: [
        'sharp at f/5.6, string lights rendered as defined warm points with slight starburst, post-and-beam structure detailed, grass texture at edges visible, guest figures identifiable',
        'full sharpness at f/5.6, mirror reflections of the couple sharp and clear (second composition), ballet barre detail visible, floor wood grain rendered, window view identifiable',
        'no bokeh at f/5.6, exposed brick texture visible, concert posters legible, instrument detail on stage identifiable, floor reflections of lights and subjects visible',
      ],
      expression: [
        'dance-floor joy — both subjects with wide bright smiles, full Duchenne activation (orbicularis oculi crinkled, zygomaticus major pulling high), one subject mid-laugh while other maintains confident grin, dynamic and alive expressions',
        'focused partner dance — both with concentrated connected expressions, eyes locked on each other, slight confident smiles, brows soft but engaged, jaw set with controlled energy, the look of two people reading each other\'s movement',
        'post-dance elation — both slightly breathless with bright flushed smiles, one subject\'s head thrown back in joyful release, other watching with adoring exhausted grin, risorius pulling wide on both, dance-high energy',
      ],
      pose: [
        'mid-dance with one subject spinning the other under raised arm, spinning subject captured mid-turn with dress or shirt fabric in motion, other holding hand above with confident lead stance, dynamic diagonal composition',
        'classic partner dance frame — one subject\'s hand on other\'s waist, other\'s hand on shoulder, remaining hands clasped at shoulder height, bodies close in dance hold, faces turned toward camera at three-quarter angle',
        'post-dance dip — one subject supporting the other in a low dip, dipper standing firm with one leg forward, dipped subject arching back with absolute trust, hair hanging, connected at hands and waist, dramatic captured freeze',
      ],
      action: [
        'both subjects mid-salsa or swing step with active footwork visible, hands connected in dance hold, one subject executing a turn while other provides stable anchor, movement blur on feet suggesting speed',
        'one subject teaching the other a dance step, demonstrating foot placement while other mirrors with concentrated effort, hands held for balance, supportive teaching-learning dynamic',
        'spontaneous slow dance in non-dance setting — both subjects holding each other close in simple sway, one subject\'s arms around neck, other\'s hands on waist, cheek-to-cheek, dancing to music only they can hear',
      ],
      retouching: [
        'keep dance energy on skin — preserve flushed cheeks and natural glow from movement, keep all texture, maintain sweat sheen if present as authentic dance marker, fix only pre-existing blemishes, consistent treatment on both',
        'studio-lit clean skin with natural texture preserved, keep movement-flush on cheeks, maintain all pores and character lines, even out only extreme blotchiness, mirror reflection should match real subjects',
        'warm club-lit skin preserved with natural sheen, keep dance-exertion flush and shine, maintain all texture, fix only transient marks, preserve warm color cast as authentic atmosphere not correction target',
      ],
      styling: {
        subtle: 'dance-floor casual — comfortable clothes that allow movement (sneakers, flexible pants, loose top), hair tied back practically, no special accessories, real dance-class or spontaneous-dance look, function over form',
        balanced: 'dance-ready coordinated — one in fitted dress or tailored pants that move well, other in quality shirt with rolled sleeves and flexible trousers, dance-appropriate shoes (clean sneakers, character shoes, or quality flats), simple jewelry that stays put during movement, natural makeup that handles activity, hair styled back elegantly',
        intense: 'performance-grade dance couple — statement dance outfit (flowing dress with dramatic movement or sharp tailored look with visible quality), coordinated premium dance shoes, jewelry chosen for movement effect (drop earrings that swing, chains that catch light during turns), performance-ready makeup with staying power, styled hair designed to enhance movement, the couple whose dance content goes viral',
      },
    },
  ],
  // =========================================================================
  // FITNESS — Couple Workout, Running Together, Yoga Duo
  // =========================================================================
  FITNESS: [
    {
      name: 'The Sunrise Run',
      background: [
        'urban waterfront running path at dawn with flat calm water reflecting pink-orange sky, city bridge silhouette in distance, streetlights still on, clean paved trail with distance markers',
        'forest trail at early morning with filtered golden light through canopy, dirt and wood-chip path winding between tall pines, morning mist at ankle height, trail marker post visible',
        'outdoor stadium track at dawn with empty bleachers, lane markings fresh and white, scoreboard dark, mountain range visible beyond far stands, first light hitting the track surface',
      ],
      lighting: [
        'pre-dawn to dawn transition light, eastern sky at 4200K warming from cool blue-hour to golden, low-angle light skimming across water and path, city lights providing supplementary fill at 3500K',
        'early morning sun at 4500K filtering through pine canopy creating long warm rays with visible dust motes, cool forest shade fill from canopy at 6500K, mixed temperature dappled pattern',
        'dawn light from camera-right at 4000K, track surface reflecting low-angle warmth upward, cool shadow from bleachers on one side, open sky providing even overhead fill, crisp morning atmosphere',
      ],
      shadows: [
        'long dawn shadows stretching westward across path and water surface, faces lit by warm eastern sky, shadow-to-highlight ratio 3:1, cool blue-hour shadows on shaded side transitioning to warm as sun rises',
        'forest canopy creating long dappled shadow corridors, subjects alternating between sun rays and shade, overall cool under canopy with warm breakthrough patches, dynamic shadow pattern from movement through trail',
        'low-angle track shadows from bleacher structure creating repeating pattern, subjects on lit track surface with warm dawn light, shadow side filled by reflected track surface bounce, clean directional at 3:1',
      ],
      colors: [
        'dawn waterfront — sky gradient from deep blue to pink to gold at horizon, calm water reflecting sky colors, path gray with warm light patches, city bridge dark silhouette, streetlight amber, athletic neon activewear on warm-toned skin',
        'forest morning — pine trunk bark brown-red, canopy green filtered by golden rays, trail earth brown with wood-chip amber, mist white-blue, morning light golden, activewear bright against natural earth tones',
        'stadium dawn — track surface terracotta red with white lane markings, bleacher concrete gray, mountain range blue-purple in distance, dawn sky warm-to-cool gradient, subjects in colorful activewear against neutral athletics infrastructure',
      ],
      bokeh: [
        'sharp at f/7.1, water surface texture visible, bridge architecture identifiable, path texture and lane markings rendered, streetlight fixtures detailed against dawn sky',
        'full scene sharpness at f/6.3, pine bark detail visible, trail surface texture rendered, mist layer visible at ground level, canopy structure detailed with light rays through gaps',
        'no bokeh at f/8, track lane numbering legible, bleacher seat rows rendered, mountain range contour sharp, scoreboard structure identifiable, full athletic environment context',
      ],
      expression: [
        'shared running focus — both subjects with controlled athletic expressions, brows slightly furrowed (corrugator at 20%), jaw set but not clenched, eyes focused forward on the path, controlled breathing through slightly parted lips, mutual determination',
        'mid-run encouragement — one subject turning to the other with motivating grin (zygomaticus major at 60%) while maintaining stride, other responding with determined smile through effort, shared eye contact of mutual pushing, sweat visible on both foreheads',
        'post-run triumph — both subjects stopped with hands on knees or raised overhead, bright full Duchenne smiles breaking through heavy breathing, flushed cheeks, orbicularis oculi crinkled with genuine accomplishment, sweaty and proud expressions',
      ],
      pose: [
        'running side by side in matched stride, inside arms moving in synchronized opposition, bodies 30cm apart with slight inward lean, feet mid-stride frozen in motion, natural running form on both subjects',
        'one subject slightly ahead pulling the other by a motivating backward glance, leader\'s body turned 15 degrees back, follower reaching forward with extended stride, competitive-supportive dynamic in body positioning',
        'post-run stretch together on trail edge, one subject in deep lunge stretch, other mirroring the pose facing them, hands on each other\'s shoulders for balance, synchronized recovery positioning',
      ],
      action: [
        'high-five mid-run with natural stride maintained, arms crossing between them at chest height, both still in running motion, dynamic captured moment of in-stride celebration, feet between ground contacts',
        'one subject handing a water bottle to the other without stopping, runner passing with extended arm while other reaches to receive, coordination of shared resource mid-effort, teamwork in motion',
        'both subjects checking matching fitness watches at a trail marker, wrists raised side by side comparing times, heads close together looking at screens, brief data-comparison pause in coordinated training',
      ],
      retouching: [
        'preserve authentic athletic skin — keep sweat sheen, exertion flush on cheeks, visible pores opened from heat, no smoothing of any kind, maintain vascularity visible on arms and temples, remove only pre-existing blemishes not effort-related, equal treatment both subjects',
        'natural running skin maintained — keep all sweat, keep redness from effort, preserve authentic outdoor athletic appearance, maintain muscle definition enhanced by exertion, zero body modification, fix only non-athletic transient marks',
        'athletic skin fully authentic — enhance muscle contour with subtle dodge on sweat-highlighted areas, keep all texture and natural exertion evidence, preserve sunscreen residue or athletic tape as context, remove nothing fitness-related',
      ],
      styling: {
        subtle: 'real runner gear — functional activewear in whatever they run in daily, well-worn running shoes, basic sports watch, hair in practical ponytail or headband, zero fashion consideration, authentic training-run appearance',
        balanced: 'coordinated running couple — matching-brand or complementary-color activewear, quality running shoes in coordinated tones, matching GPS watches, moisture-wicking fabrics, hair in athletic style (braids, clean ponytail), light sweatproof makeup or sunscreen-only, the couple whose runs look like a fitness ad without trying',
        intense: 'athletic-brand editorial — premium performance running kit in coordinated brand aesthetic, latest-model running shoes, advanced fitness tracker and wireless earbuds visible, performance sunglasses, high-tech fabric compression visible, coordinated accessories (matching headbands, arm sleeves), the couple whose morning run content gets sponsorship inquiries',
      },
    },
    {
      name: 'The Gym Floor Partners',
      background: [
        'modern gym floor with rubber matting, free weight rack visible, functional training area with kettlebells and battle ropes, large mirrors on one wall, clean industrial ceiling with exposed ducts',
        'crossfit-style box gym with wooden plyometric boxes, wall-mounted pull-up rigs, chalk-dusted floor area, whiteboard with WOD written on it, garage-door bay open to outdoor sunlight',
        'home gym setup in converted garage with power rack, adjustable bench, weight plates organized on tree, rubber floor, small window, personal training environment with wall-mounted TV for programming',
      ],
      lighting: [
        'bright overhead fluorescent at 5500K supplemented by large mirror wall reflections doubling light sources, even illumination from multiple ceiling fixtures, rubber floor absorbing rather than bouncing, cross-lit by mirror at 2:1 ratio',
        'mixed natural and artificial — open garage door providing bright daylight at 5600K from one side, overhead gym fixtures at 5000K, hard directional light creating muscle definition, ratio 4:1 for dramatic cross-light',
        'window light from camera-left at 5200K supplemented by overhead garage fluorescent, home environment warm tones mixing with daylight, ratio 3:1 with harder shadow from single small window, intimate training atmosphere',
      ],
      shadows: [
        'overhead fluorescent creating defined shadows under muscles on both subjects, mirror wall providing fill from multiple angles, rubber floor no-bounce leaving clean shadow under equipment, even but directional enough for muscle definition',
        'strong cross-lighting from garage door creating dramatic muscle shadows on both bodies, hard shadow edges defining every contour, chalk dust catching light beams, high-contrast gym atmosphere ratio 4:1',
        'window side-light creating classic muscle-definition shadows, overhead fill keeping detail in shadow areas, rack and equipment casting geometric shadows on floor, intimate but dramatic home-gym lighting',
      ],
      colors: [
        'gym standard — rubber floor dark gray, free weight plates black and colored (red 25kg, blue 20kg, yellow 15kg), mirror wall reflecting the scene, stainless steel rack, warm skin tones against neutral gym palette, activewear providing color accent',
        'crossfit raw — plywood box natural, pull-up rig black iron, chalk white residue on floor and hands, whiteboard with colorful marker text, outdoor green visible through open bay, skin flushed with warm tones from effort against industrial gray',
        'home gym personal — power rack black steel, colored bumper plates organized, rubber floor dark, wall-mounted TV screen glow, small window natural light, personal touches (towels, water bottles, playlist device), warm home environment within functional space',
      ],
      bokeh: [
        'sharp at f/5.6, weight rack individual plates identifiable, mirror reflection of subjects clear and detailed, rubber floor texture visible, ceiling duct structure rendered, full gym context',
        'full sharpness at f/6.3, whiteboard WOD text legible, pull-up rig construction detailed, chalk marks on floor visible, outdoor scene through garage door identifiable, plywood box grain texture',
        'no bokeh at f/5.6, power rack brand identifiable, weight plate numbers legible, TV screen content visible, window view rendered, personal items identifiable, home training context complete',
      ],
      expression: [
        'synchronized effort — both subjects mid-lift with controlled exertion faces, corrugator at 25% creating focused brow furrow, jaw set with visible masseter engagement, eyes locked on movement pattern, controlled exhale through slightly parted lips, matching intensity',
        'spotter trust — lifting subject with full effort expression (corrugator fully engaged, jaw clenched, veins visible at temples), spotting partner with focused ready expression (eyes tracking the lift path, hands hovering close, slight encouraging forward lean), trust dynamic visible in both faces',
        'between-sets recovery — both subjects catching breath with relaxed-but-flushed faces, one with hands on hips head back, other bent forward, genuine shared exhaustion smiles breaking through heavy breathing, orbicularis oculi gently engaged through the effort',
      ],
      pose: [
        'facing each other doing synchronized kettlebell swings, bodies in hip-hinge position, kettlebells at peak of swing, arms extended, mirrored athletic stance, eyes meeting between the swings',
        'one subject performing barbell squat with other spotting from behind, lifter in deep squat with proper form (back straight, knees tracking over toes), spotter in ready position with hands under lifter\'s arms, athletic trust composition',
        'back-to-back seated on gym floor post-workout, backs touching from shoulders to hips, legs extended forward, heads tilted back toward each other, water bottles in hand, shared exhaustion recovery positioning',
      ],
      action: [
        'partner medicine ball throw — one subject catching the ball at chest height mid-absorb with slight backward lean, other in follow-through position after the throw with hands extended and forward lean, dynamic exchange frozen mid-air',
        'one subject doing push-ups while other holds plank position parallel beside them, matched level and timing, heads turned toward each other with competitive eye contact, synchronized ground exercise',
        'stretching together post-workout — one subject helping the other deepen a hamstring stretch by gently pressing on the back of the leg, stretcher on back with leg raised, helper kneeling beside with careful supportive pressure, trust-based flexibility work',
      ],
      retouching: [
        'athletic skin fully authentic — preserve sweat shine on both subjects highlighting muscle definition, keep vascularity visible on arms and temples, maintain chalk dust on hands if present, enhance muscle contour with targeted dodge on lit surfaces, no smoothing, remove only pre-existing non-athletic blemishes',
        'keep gym rawness — sweat drips, flushed skin, chalk residue, grip calluses all preserved as evidence of effort, maintain natural muscle pump definition, zero body modification on either subject, consistent treatment both bodies',
        'preserve home-gym authenticity — natural sweat and exertion evidence, keep gym-mat texture marks on skin from floor exercises, maintain all muscle definition as lit by window, no body reshaping, authentic training skin fully preserved',
      ],
      styling: {
        subtle: 'functional gym wear — well-used comfortable training clothes, basic gym shoes, training gloves if they use them, hair tied back simply, no jewelry, no makeup, sweat towel and water bottle as only accessories, real everyday gym couple',
        balanced: 'coordinated training gear — matching-brand or complementary activewear in quality moisture-wicking fabrics, good training shoes in coordinated colors, matching wristbands or grip gloves, quality water bottles, hair in athletic braids or clean athletic style, minimal sweatproof makeup if any, gym bag with matching brand visible',
        intense: 'fitness-influencer training kit — premium coordinated athletic brand head-to-toe, latest performance shoes, advanced fitness tracker and wireless earbuds, branded grip accessories, matching gym bags, performance-optimized fabrics with visible compression technology, athletic hair styled to survive training, camera-ready gym couple whose training content is a brand deal',
      },
    },
    {
      name: 'The Partner Yoga Flow',
      background: [
        'sunlit yoga studio with bamboo floor, floor-to-ceiling windows overlooking green garden, minimal decor with single orchid and stacked meditation cushions, warm neutral walls',
        'outdoor rooftop yoga deck with wooden surface, city skyline at golden hour behind, small water feature in one corner, potted palms providing partial shade, yoga mats laid side by side',
        'beach morning yoga — firm sand near waterline at sunrise, gentle waves in background, yoga mats on sand, driftwood and sea glass scattered naturally, vast open sky above',
      ],
      lighting: [
        'bright soft window light at 5200K wrapping around both subjects from camera-left and behind, bamboo floor providing warm bounce, studio designed for even natural illumination, ratio 1.5:1 calm and peaceful',
        'golden hour backlight at 4000K from behind subjects with city skyline, warm rim light on both figures, sky fill from above, wooden deck providing warm ground bounce, ratio 2:1 warm and atmospheric',
        'sunrise side-light at 4200K from camera-right low on horizon, sand providing warm reflected fill, open sky fill from above at 6000K, ocean surface adding cool fill from camera-left, mixed warm-cool gentle illumination',
      ],
      shadows: [
        'ultra-soft studio shadows from large window diffusion, barely perceptible gradient on body forms, bamboo floor warm bounce minimizing all shadows, calm even light emphasizing body lines over muscle definition',
        'backlit shadows toward camera, golden rim light defining body silhouettes, sky fill keeping shadow areas warm and open, wooden deck warm bounce, gentle 2:1 ratio without harsh edges',
        'sunrise directional creating warm shadow on camera-left side of bodies, sand bounce filling shadow areas warmly, very soft modeling emphasizing elongated body lines, open atmospheric shadows',
      ],
      colors: [
        'yoga studio zen — bamboo golden-warm, white/cream walls, garden green through windows, orchid soft pink or white, cushion earth tones, neutral yoga wear, warm natural skin in soft light, peaceful minimal palette',
        'rooftop golden hour — city skyline warm gray-to-orange, wooden deck honey, palm frond green, water feature stone gray, golden sky gradient, warm natural radiant skin in backlight, yoga wear in natural soft tones',
        'beach sunrise — sand warm tan, water turquoise-to-golden reflection, sky gradient pink-gold-blue, driftwood gray, sea glass pale aqua, natural yoga wear in sand and sage tones, sun-warm skin against cool ocean',
      ],
      bokeh: [
        'sharp at f/5.6, bamboo floor grain visible, garden through window identifiable (plant species, pathway), orchid detail rendered, cushion fabric texture visible, full studio context',
        'full sharpness at f/5.6, city skyline buildings identifiable, palm frond individual leaflets rendered, water feature ripple visible, deck board joins detailed, full rooftop context',
        'no bokeh at f/6.3, wave form detailed, sand texture with shell fragments visible, driftwood grain rendered, sea glass individual pieces identifiable, sunrise sky gradient fully detailed',
      ],
      expression: [
        'synchronized breath calm — both subjects with serene expressions, eyes gently closed (orbicularis oculi soft, not squeezed), subtle contented smiles (levator labii superioris barely engaged), jaw completely relaxed, foreheads smooth, synchronized breathing visible in matched chest expansion',
        'partner balance focus — both subjects with concentrated soft expressions, eyes open with gentle focused gaze at balance point between them, slight encouraging micro-smiles, brows soft but engaged, the look of two bodies finding shared equilibrium',
        'flow transition joy — one subject moving between poses with focused grace, other supporting with steady grounded expression, brief eye contact exchanging reassurance, gentle smiles breaking through concentration, collaborative movement energy',
      ],
      pose: [
        'seated facing each other in Sukhasana (cross-legged), legs overlapping, hands in matching mudra (thumb and index touching) resting on knees, spines elongated, faces at same level, mirror-image positioning',
        'partner tree pose (Vrksasana) — both standing on inside legs, outside legs raised with feet against standing-leg inner thigh, inside hands meeting in prayer position between them at chest height, outside arms extended upward, balanced symmetry',
        'AcroYoga base-and-flyer — one subject lying on back as base with legs raised supporting flyer\'s hips, flyer balanced horizontally above base with arms extended in airplane, base\'s hands on flyer\'s shoulders, geometric trust composition',
      ],
      action: [
        'both subjects in synchronized Warrior II (Virabhadrasana II) facing each other, front hands almost touching between them, back arms extended in opposite directions, matched lunges creating powerful symmetric V-shape',
        'one subject assisting other deeper into a forward fold (Uttanasana) by gently pressing on the lower back with open palm, stretched subject reaching toward toes with relaxed neck, helper standing behind with grounded supportive stance',
        'transitioning between poses together in synchronized vinyasa flow — both moving from downward dog into upward dog simultaneously, mats parallel, bodies in matched wave-motion, breath-movement unity visible in coordinated body positions',
      ],
      retouching: [
        'wellness glow on both subjects — preserve all skin texture and pores, allow subtle luminosity from controlled lighting without skin smoothing, maintain any yoga mat texture marks on knees/forearms as practice evidence, remove only transient blemishes, keep all natural features',
        'natural outdoor practice skin — preserve sun-warmth on exposed skin, keep slight perspiration sheen from warm yoga, maintain all texture, keep any calluses from practice as evidence of dedication, no body modification',
        'sunrise beach skin fully natural — keep salt air texture on skin, maintain sand granules on feet and mat as context, preserve morning-fresh complexion, keep all imperfections, correct only color casts not intentional sunrise warmth',
      ],
      styling: {
        subtle: 'yoga practice authentic — comfortable yoga wear they actually practice in, bare feet, hair in practical tie, no jewelry, no makeup, yoga mat and water bottle as only props, real practice appearance not performance',
        balanced: 'coordinated yoga couple — complementary soft-toned yoga wear (matching brand or color family in sage, dusty rose, cream), quality yoga mats in coordinated colors, hair in neat yoga braids or topknots, minimal jewelry removed for practice (small studs only), natural dewy skin or light tinted moisturizer, the couple whose practice photos inspire',
        intense: 'yoga-brand editorial — premium matching yoga set in coordinated collection tones, designer yoga mats and props (cork blocks, premium straps), delicate body jewelry safe for practice (thin anklet, tiny ear studs), professional yoga-glow makeup (dewy, luminous, minimal), styled practice hair, the couple whose yoga content is a wellness brand campaign',
      },
    },
    {
      name: 'The Boxing Ring Duo',
      background: [
        'boxing gym with worn canvas ring in center, heavy bags hanging from ceiling, speed bag platform on wall, old-school boxing posters and memorabilia, concrete floor with painted lines, raw industrial space',
        'modern MMA training facility with octagon cage visible, padded floor area with mats, wall of mirrors, fight-night promotional banners, clean contemporary combat sports environment',
        'outdoor boxing area in park or beach — portable ring or roped-off area with boxing equipment, open sky, trees or ocean beyond, community fitness atmosphere, morning light',
      ],
      lighting: [
        'overhead ring lights at 5000K creating defined downward illumination, concrete walls absorbing rather than bouncing, hard overhead shadow from ring ropes, dramatic top-down at 4:1 ratio, gritty gym atmosphere',
        'modern facility LED panels at 5500K providing even bright illumination, mirror wall reflecting and doubling sources, padded floor absorbing, cleaner than old-school gym but still directional from overhead, 3:1 ratio',
        'natural morning sunlight at 5200K from open outdoor space, no ceiling so light comes from all above, equipment casting shadows on ground, open-air brightness with natural contrast, 2.5:1 from sky directionality',
      ],
      shadows: [
        'strong overhead shadow under brow ridge and nose on both subjects, ring rope shadows striped across canvas and bodies, hard-edged dramatic shadows defining jaw and cheekbone structure, gritty top-lit fight-night shadow quality',
        'even overhead LED shadow creating clean definition, mirror fill reducing harshness compared to old gym, padded floor preventing harsh floor bounce, controlled athletic shadow at 3:1, clean and modern',
        'outdoor soft overhead shadow from open sky, equipment and ropes casting defined ground shadows, faces well-lit from multi-directional sky, gentle shadow modeling at 2.5:1, bright and open combat sports atmosphere',
      ],
      colors: [
        'old-school boxing — canvas ring cream-white stained, heavy bag red or black leather, rope red/white/blue, concrete gray floor, poster vintage color, exposed pipe and duct metal, warm skin flushed from training against industrial neutral',
        'modern combat — octagon cage black mesh and metal, mat charcoal gray, mirror wall reflecting everything, banner bold graphics (red, black, gold), white walls, clean environment with subjects and equipment providing all color',
        'outdoor boxing — portable ring canvas white, rope red, green park or blue ocean beyond, equipment black and red against natural setting, sky blue, bright natural palette, activewear neon or bold against natural backdrop',
      ],
      bokeh: [
        'sharp at f/5.6, heavy bag leather texture visible, boxing poster text partially legible, ring rope individual strands detailed, concrete floor painted line markings visible, full old-school gym context',
        'full sharpness at f/5.6, cage mesh individual links visible, banner text legible, mirror reflection showing additional perspective, mat texture rendered, modern facility fully detailed',
        'no bokeh at f/6.3, park trees or ocean detailed behind ring, portable ring construction visible, equipment individually identifiable, sky detail present, full outdoor training context',
      ],
      expression: [
        'sparring focus — both subjects with intense concentrated expressions through headgear, eyes locked on each other with competitive focus, jaw set behind mouthguard, brows lowered (corrugator at 35%), nostrils flared from controlled breathing, warrior-couple intensity',
        'pad-work partnership — holder with encouraging focused expression (eyes tracking punches, slight motivating smile, jaw firm), striker with full effort face (corrugator engaged, jaw set, eyes on target, controlled exhale on each strike), coach-athlete dynamic between partners',
        'post-round elation — both subjects with gloves bumped together in celebration, bright sweaty smiles breaking through exhaustion, full Duchenne activation despite heavy breathing, mouthguards removed revealing genuine grins, shared combat-sport bond',
      ],
      pose: [
        'facing each other in boxing stance — both in orthodox position (left foot forward, hands up at chin), one throwing a jab that the other slips, bodies in classic striking-and-evading complementary positions, dynamic mid-exchange composition',
        'pad work — one subject holding focus mitts at chin height with firm stance, other in boxing stance throwing a cross at the mitt with full extension, bodies creating diagonal line from striker\'s rear foot through extended fist to holder\'s mitt',
        'post-training seated on ring canvas edge together, gloves off resting between them, one subject wrapping the other\'s hands with care, heads close together, combat equipment as intimate bonding props',
      ],
      action: [
        'both subjects doing synchronized heavy-bag work on adjacent bags, matching punch combinations, bags swinging in response, captured mid-combination with one subject at full extension and other in retraction, rhythmic combat choreography',
        'one subject holding pads for the other\'s kick combination, holder bracing with wide stance and angled pads, kicker mid-roundhouse with shin about to contact pad, rotation visible in hips and shoulders, dynamic power transfer',
        'cooling down together post-session — one subject pouring water over both their heads from a bottle, both laughing at the shared dousing, water caught mid-cascade in golden/bright light, joyful recovery moment after intensity',
      ],
      retouching: [
        'combat-sport authentic — preserve ALL sweat, redness from exertion, glove marks, headgear indentations, keep vascularity and muscle pump fully visible, maintain fight-flush on cheeks, remove nothing effort-related, both subjects equally raw and real',
        'training-intensity preserved — keep sweat spray, chalk marks, tape on hands, flushed skin from strikes, all texture visible, enhance muscle definition with subtle dodge on sweat-highlighted contours, zero smoothing on either subject',
        'post-training honesty — keep exhaustion marks, sweat-soaked hair, reddened knuckles, training-wear stains, fully authentic combat-sport appearance, remove only pre-existing non-training blemishes, preserve athletic authenticity above all',
      ],
      styling: {
        subtle: 'real training gear — worn boxing gloves and hand wraps, basic athletic shorts and tank top or sports bra, training shoes or barefoot on mats, mouthguard and headgear if sparring, hair in tight practical braid or under headgear, zero non-functional accessories, authentic fighters-in-training appearance',
        balanced: 'coordinated combat training — matching-brand boxing gloves in complementary colors, quality training shorts and fitted top in coordinated tones, proper boxing shoes or clean cross-trainers, matching hand-wrap colors, hair in athletic braids, clean and coordinated without sacrificing function',
        intense: 'combat-brand editorial — premium custom-color boxing gloves, coordinated high-end training apparel with visible brand and quality fabric, personalized hand wraps, matching headgear, professional athletic hair styling that withstands training, the couple whose sparring content launches a boxing-fitness brand',
      },
    },
    {
      name: 'The Trail Hike Summit',
      background: [
        'mountain trail summit with panoramic valley view, exposed rock and alpine grass, cairn trail marker, distant snow-capped peaks, clear sky with scattered clouds, sense of elevation and achievement',
        'coastal cliff trail overlook with crashing waves far below, wind-bent trees along clifftop, wooden safety railing at viewpoint, lighthouse visible on far point, dramatic ocean panorama',
        'forested hill summit with clearing offering valley view through break in trees, wildflower meadow at summit, wooden bench and trail sign, rolling green hills extending to horizon',
      ],
      lighting: [
        'bright summit sunlight at 5400K from above with no shade or diffusion, open sky providing fill from all directions, rock surface reflecting warm light upward, high-altitude clear light with extra UV clarity, ratio 2:1 from sun direction',
        'coastal wind-diffused light at 5600K, ocean surface reflecting supplementary cool fill, intermittent cloud creating variable lighting from bright to soft, salt-haze slightly diffusing direct sun, atmospheric coastal quality',
        'filtered forest-edge light at 5000K, canopy partially shading summit clearing, wildflowers reflecting warm colored bounce, mixed sun and shade creating gentle dappled pattern on meadow, warm and natural at 2:1',
      ],
      shadows: [
        'high sun creating defined shadow under brows and chin, open sky fill preventing harsh shadows, rock surfaces providing additional warm bounce, clean crisp shadow quality of high-altitude clear air, moderate 2:1 ratio',
        'variable cloud shadows creating shifting light, ocean reflecting cool fill from below the cliff edge, wind-bent tree shadows adding organic pattern, atmospheric and variable shadow quality',
        'forest-edge dappled with open meadow brightness, tree shadow at summit edge giving subjects option of sun or shade, gentle warm shadow tones from wildflower bounce, soft and natural',
      ],
      colors: [
        'alpine summit — exposed rock gray and ochre, alpine grass pale green, distant snow white on blue-gray peaks, sky deep blue at altitude, cloud white, cairn stone stack warm gray, hiking gear pops of color against natural tones, UV-enhanced color saturation',
        'coastal cliff — ocean deep blue to turquoise, white wave foam, cliff gray-brown, wind-bent tree dark green, lighthouse white, sky blue with sea-haze softness, hiking gear providing accent against coastal neutrals',
        'forest summit — wildflower purples, yellows, and whites, grass bright green, canopy deep green frame, valley green gradient to blue-haze distance, wooden bench weathered gray, bench trail sign natural, warm earthy pastoral palette',
      ],
      bokeh: [
        'sharp at f/8, distant peaks detailed, valley floor features visible, cairn stone individual rocks identifiable, alpine grass texture at feet, cloud formation structure rendered, full panoramic context essential',
        'full sharpness at f/7.1, wave patterns on ocean surface visible, lighthouse structure detailed, cliff face geology visible, wind-bent tree bark texture rendered, distant coastline sharp',
        'no bokeh at f/6.3, wildflower species identifiable, valley features visible through tree break, wooden bench grain texture rendered, trail sign text legible, rolling hill contours sharp to horizon',
      ],
      expression: [
        'summit triumph — both subjects with bright accomplished smiles, full Duchenne activation despite wind and sun squinting, orbicularis oculi engaged from both joy and bright light, cheeks raised high, the expression of two people who earned this view together',
        'windswept awe — both subjects with slightly widened eyes (levator palpebrae superioris engaged) gazing at the panoramic view, lips parted in quiet wonder, hair blowing across faces, expressions of genuine natural awe shared between them',
        'trail-weary contentment — both subjects with tired but deeply satisfied expressions, gentle smiles (zygomaticus minor softly engaged), slightly squinting eyes from altitude light, relaxed jaw despite exertion, sun-warm faces showing the comfortable exhaustion of shared physical achievement',
      ],
      pose: [
        'standing together at summit viewpoint, one subject\'s arm around other\'s shoulders, other\'s arm around waist, both facing the view with slight turn toward camera, cairn or trail marker visible beside them, triumph-at-the-top composition',
        'sitting on cliff-edge rocks or summit bench, one subject between other\'s legs leaning back against chest, both facing the panoramic view, sitting subject\'s arms wrapped around front subject, comfortable shared viewing position',
        'standing facing each other at summit with view behind both, one subject\'s hands on other\'s face (windswept hair tuck), other holding hiking poles in one hand and partner\'s waist with the other, intimate moment amid grandeur',
      ],
      action: [
        'celebratory high-five at summit marker, both reaching overhead with genuine energy, hiking poles in free hands, backpacks on, wind catching hair and clothes, captured mid-slap with genuine triumph expressions',
        'sharing a summit snack — one subject breaking a protein bar or orange in half and passing one piece to the other, both sitting on rocks with backpacks off, refueling after the climb, practical care-taking at altitude',
        'one subject pointing out a landmark in the distance while other follows the gesture with eyes, pointer tracing the ridge line or coastline with extended arm, spotter leaning close to align sightline, shared discovery of geography',
      ],
      retouching: [
        'preserve summit skin fully — keep wind-chapped cheeks, sun-flush, sweat from climb, altitude redness, all natural imperfections amplified by outdoor effort, remove nothing except sensor dust, this is the rawest most natural couple derivative',
        'maintain authentic trail skin — keep sunscreen residue, hiking tan lines, dust on legs, bug bites, every mark of the actual trail, zero smoothing, preserve the evidence of the journey on both subjects equally',
        'natural outdoor skin on both subjects — keep freckles amplified by sun, keep wind-dried lip texture, keep altitude flush, maintain all pores and natural features, correct only extreme lens flare artifacts, authentic outdoor bodies in natural light',
      ],
      styling: {
        subtle: 'real hikers — functional trail gear they actually hike in (worn trail shoes, technical pants or shorts, moisture-wicking layer, daypack), trekking poles if terrain warrants, hair under hat or bandana, sunscreen as only face product, no jewelry, water bottle and trail mix, authentic summit hikers not posing hikers',
        balanced: 'coordinated outdoor couple — complementary quality outdoor brand gear (matching color family in earth tones), proper hiking boots, quality daypack, matching water bottles, coordinated sun protection (hats, sunglasses), clean and functional, natural SPF face, hair in practical trail braids, the couple whose trail photos look like an outdoor brand campaign without trying',
        intense: 'outdoor-brand editorial — premium coordinated hiking kit from quality outdoor brand, latest trail shoes, technical matching layers with visible quality, premium sunglasses, coordinated branded accessories (matching Nalgenes, branded pack), styled-for-trail hair that photographs well windswept, SPF tinted moisturizer and defined brow, the couple whose summit photo gets reposted by the outdoor brand',
      },
    },
    {
      name: 'The Pool Lap Partners',
      background: [
        'Olympic-size swimming pool with lane ropes stretching to far wall, starting blocks at one end, digital timing board, bleachers at one side, clean blue water with lane-bottom stripes visible, chlorine-clean environment',
        'outdoor infinity pool at sports resort with ocean beyond the edge, lane markings in pool, palm trees along one side, pool deck with starting position area, bright tropical-athletic setting',
        'community recreation center pool with wide lanes, lifeguard chair visible, family-friendly atmosphere, large windows providing natural light, water surface catching window light reflections, accessible training environment',
      ],
      lighting: [
        'bright overhead natatorium lighting at 5500K, water surface reflecting and refracting light creating dancing caustic patterns on pool bottom and nearby surfaces, starting block stainless steel reflecting overhead lights, very bright and even',
        'outdoor tropical sunlight at 5600K, pool water reflecting sky and creating vivid blue illumination from below, ocean providing supplementary bright fill, palm shadows creating partial shade patterns on deck, bright and saturated',
        'large recreation windows providing bright daylight at 5400K, water surface reflecting window light upward creating animated light patterns on ceiling, overhead fluorescent supplement, mixed but bright overall with water-refracted dynamic patterns',
      ],
      shadows: [
        'overhead bright lighting creating minimal shadows, water caustic reflections adding animated light on skin when near water surface, lane rope shadows on pool bottom, very flat bright natatorium illumination at 1.5:1 ratio',
        'outdoor bright with palm shadow patterns on deck, minimal shadow in direct sun areas, water providing bright blue upward fill when subjects are poolside, open tropical atmosphere with variable shade',
        'window-side directional shadow softened by water reflection and overhead fluorescent, animated water-caustic patterns on walls and ceiling, gentle shadow modeling at 2:1 ratio, community-pool brightness',
      ],
      colors: [
        'pool blue dominant — vivid chlorine-blue water, white lane rope floats with colored dividers (red, yellow), stainless starting block chrome, concrete deck neutral gray, timing board digital red numbers, skin tones warm against cool water environment, swimwear accent colors',
        'outdoor pool tropical — infinity pool vivid blue blending to ocean blue-green at edge, palm green, pool deck warm stone, sky bright blue, resort architecture white, swimwear and training gear providing accent color against natural-athletic palette',
        'recreation center — pool standard blue, window sky reflections, lifeguard chair white and red, lane rope standard colors, warm floor tile around pool edge, community atmosphere with mixed equipment colors, natural daylight dominant',
      ],
      bokeh: [
        'sharp at f/5.6, lane rope individual floats visible, timing board numbers legible, starting block detail rendered, pool bottom stripe pattern clear through water, bleacher rows visible',
        'full scene sharpness at f/5.6, infinity edge and ocean beyond detailed, palm individual fronds rendered, pool deck texture visible, resort architecture identifiable in background',
        'no bokeh at f/5.6, lifeguard chair details visible, window views identifiable, lane markings through water visible, recreation center equipment identifiable, community pool context complete',
      ],
      expression: [
        'pool-ready determination — both subjects with focused athletic expressions at pool edge, swim caps and goggles in position, jaw set, eyes forward on the water, slight competitive smirk between them (unilateral zygomaticus major), pre-swim intensity shared',
        'between-laps recovery — both subjects holding pool edge catching breath, genuine exhausted smiles breaking through heavy breathing, water streaming down faces, orbicularis oculi crinkled from effort and chlorine, shared pool-training bond in their eyes',
        'post-swim triumph — both subjects out of pool wrapped in towels, goggles pushed up on foreheads, broad satisfied Duchenne smiles, flushed from effort, water still dripping, the look of two people who pushed each other to swim harder',
      ],
      pose: [
        'side by side on starting blocks in diving ready position, both in streamlined pre-dive stance (toes curled over block edge, knees bent, arms back), matching form, the moment before simultaneous dive, competitive symmetry',
        'in adjacent lanes mid-freestyle, bodies streamlined in water, one arm extended forward and one mid-recovery on each subject, heads turned toward each other for breath, captured mid-stroke with water displacement visible',
        'sitting on pool edge side by side, legs dangling in water, swim gear between them (goggles, pull buoy), both leaning back on arms, faces turned toward each other in post-swim conversation, relaxed pool-deck couple',
      ],
      action: [
        'racing to the wall — both subjects mid-sprint in adjacent lanes, fingertips reaching for the wall, water splashing from powerful strokes, competitive intensity with one subject slightly ahead, race-finish drama',
        'one subject in the pool doing kick drills with kickboard, other on deck coaching with stopwatch and encouraging gestures, calling out times, the partner-as-coach dynamic with roles clearly defined',
        'celebrating a personal best — one subject in the water, other crouching on deck, both looking at the timing board with excited expressions, swimmer pumping fist in water, coach with hands on head in disbelief at the time',
      ],
      retouching: [
        'pool-authentic skin — preserve goggle marks around eyes, swim cap lines on forehead, chlorine-reddened eyes, water droplets on skin, keep all natural imperfections visible through water sheen, zero smoothing, maintain athletic muscle definition enhanced by water and light',
        'swim-training authentic — keep pool-wet hair texture, goggle indentations, slight chlorine-irritated redness, water streaming on faces, maintain all natural features, nothing fake nothing smooth, both subjects equally real and effort-evident',
        'post-swim natural — preserve towel-dried hair texture, flushed exertion skin, goggle tan if present, slightly bloodshot eyes from chlorine, completely authentic pool athletes, remove only pre-existing non-swimming blemishes, honor the effort',
      ],
      styling: {
        subtle: 'real swim training — competition swimsuit or training jammers, basic swim cap and goggles, no accessories, bare feet, towel over shoulder, water bottle on deck, the honest appearance of couple who trains together in the pool',
        balanced: 'coordinated swim couple — matching-brand swimwear in complementary colors, quality goggles and swim caps in coordinated tones, matching training equipment (pull buoys, kickboards), coordinated towels, the couple whose pool training looks like a swim-brand photo',
        intense: 'competitive swim editorial — premium racing swimwear in coordinated team-style colors, competition-grade goggles, matching warm-up jackets or parkas on deck, branded training accessories, the couple whose swim training content gets shared by aquatics brands',
      },
    },
  ],
  // =========================================================================
  // EDITORIAL — Couple Editorial, Fashion Magazine Spread
  // =========================================================================
  EDITORIAL: [
    {
      name: 'The Museum Hall Tableau',
      background: [
        'grand museum hall with marble floors and soaring arched ceiling, large-scale oil painting in gilded frame as backdrop, wooden bench in center, natural light from high clerestory windows, other visitors distant',
        'modern art gallery with polished concrete floor, single large abstract installation in white-walled space, track lighting creating focused pools, minimal and architectural, gallery-quiet atmosphere',
        'classical sculpture garden enclosed by colonnades, marble statues on pedestals between trimmed hedges, gravel paths, symmetrical formal layout, late afternoon light through columns',
      ],
      lighting: [
        'high clerestory window light at 5600K falling from above at steep angle, marble floor reflecting upward providing secondary fill, gallery track spots adding focused accent on painting behind subjects, museum-quality illumination at 2.5:1 ratio',
        'gallery track lighting at 4000K creating controlled pools of light on subjects and installation, white walls bouncing reflected light evenly, polished concrete providing hard floor reflections, modern and graphic at 3:1',
        'late afternoon sun at 4500K streaming through colonnade creating repeating column shadows across garden, marble sculpture surfaces reflecting warm light, gravel path providing diffused ground bounce, dramatic and classical at 3.5:1',
      ],
      shadows: [
        'clerestory top-light creating defined shadow under facial features and along body forms, marble floor bounce filling from below, gallery spot creating secondary shadow behind subjects, sculptural museum lighting defining form',
        'track light pools creating specific illumination areas with darker zones between, white wall bounce softening transitions, concrete floor hard reflection creating inverted shadow, controlled gallery shadow drama',
        'colonnade shadow stripes creating dramatic repeating pattern across subjects and garden, alternating bars of warm light and cool shadow, sculpture shadows adding to geometric pattern, strong directional at 3.5:1 ratio',
      ],
      colors: [
        'museum classical — marble floor cream-white, gilded frame warm gold, oil painting rich saturated historical palette, wooden bench dark warm, high ceiling warm stone, subjects in fashion-forward attire against period-piece backdrop',
        'modern gallery — white wall pure, concrete floor cool gray, installation art bold color or neutral depending on piece, track light warm pools on cool neutral space, subjects providing all fashion color against gallery restraint',
        'sculpture garden — marble statue cream-white with warm patina, hedge deep green, gravel path warm tan, colonnade stone warm, sky blue through arches, subject fashion editorial wardrobe contrasting or complementing classical setting',
      ],
      bokeh: [
        'sharp at f/7.1, painting behind subjects identifiable (brushwork visible, frame detail rendered), marble floor veining detailed, ceiling arch structure visible, museum context fully rendered',
        'full scene sharpness at f/6.3, installation detail and artist intent visible, concrete floor texture rendered, track light fixtures identifiable, white wall surface quality visible',
        'no bokeh at f/7.1, sculpture facial features and detail sharp, colonnade capital carving visible, hedge trimming pattern defined, gravel texture rendered, full classical garden editorial context',
      ],
      expression: [
        'editorial intensity — both subjects with fashion-serious neutral expressions, lips slightly parted, eyes direct to camera with matched squinch (lower eyelid raised on both, Peter Hurley technique), jaw defined, no smile, both matching intensity precisely',
        'dramatic tension asymmetry — one subject looking directly at camera with lowered brows (corrugator at 30%) and intense stare, other looking away or at partner with softer expression, eyes averted, creating narrative mystery between them, unmatched gazes as editorial device',
        'movement energy — both subjects captured mid-motion with expressions between poses, hair and fabric in transit, slight motion blur on extremities, eyes partially closed or unfocused from movement, raw editorial momentum frozen mid-gesture',
      ],
      pose: [
        'asymmetric composition — one subject standing behind gallery bench, other seated on it with legs extended, bodies creating angular geometric relationship, height difference dramatic, fashion silhouettes emphasized against museum backdrop',
        'both standing in gallery space creating V-formation with bodies, hips and shoulders at opposing angles, heads turned toward camera from different heights (one chin up, one chin neutral), bodies apart but energy connected, editorial geometry',
        'one subject leaning against sculpture pedestal or column, other standing close facing them, hand on the leaner\'s collar in intimate styling gesture, bodies creating diagonal line, architectural element as fashion prop',
      ],
      action: [
        'walking synchronized through museum hall with deliberate stride, fabric flowing from movement, both in step with editorial posture (spine elongated, shoulders back, chin level), museum becoming fashion runway, movement-with-purpose',
        'one subject adjusting other\'s jacket lapel or collar with focused precision, adjusting subject\'s face showing concentrated care, receiving subject looking at camera with confident stillness, intimate styling moment as editorial narrative',
        'both subjects seated on museum floor in dramatic pose — one with legs extended, other kneeling, fashion-forward positions that create geometric body composition against gallery floor, art installation as editorial backdrop',
      ],
      retouching: [
        'editorial clean — even skin texture using frequency separation technique preserving pores but smoothing color variations, remove blemishes and uneven redness, both subjects treated equally, NOT plastic but polished, maintain character in mature features',
        'fashion-precision skin — all temporary marks removed, tone evened, texture preserved at pore level, clothing perfectly smooth with drape immaculate, hair flyaways removed unless from intentional movement, editorial polish on both subjects equally',
        'controlled editorial look — skin clear and even with visible texture maintained, clothing wrinkle-free and drape-perfect, hair shaped and refined, background museum elements cleaned of distracting artifacts, both subjects at identical retouching level',
      ],
      styling: {
        subtle: 'gallery-visit refined — quality smart-casual that respects the museum setting, clean dark trousers and quality knit for one subject, structured dress or tailored separates for the other, minimal jewelry, quality flat shoes, naturally styled hair, light defined makeup, let the art and architecture provide the editorial context',
        balanced: 'editorial museum couple — coordinated fashion-forward outfits creating visual narrative (monochromatic palette or strategic color blocking), quality tailored pieces with visible fabric drape, statement shoes, curated minimal jewelry creating geometric accents, professionally styled hair, defined editorial makeup (contour-highlighted cheekbone, precise lip), the couple styled for the museum as set',
        intense: 'high-fashion museum editorial — designer-level coordinated wardrobe creating a deliberate visual composition (shared color story, contrasting silhouettes), premium fabric quality visible in every fold, statement fashion jewelry as sculptural accessories, premium footwear, editorial-precision makeup with bold defined features, salon-finished hair styled for movement and form, the couple whose museum presence becomes the art',
      },
    },
    {
      name: 'The Industrial Loft Spread',
      background: [
        'converted industrial loft with exposed steel beams and riveted columns, concrete floors, large arched factory windows, vintage furniture against raw brick walls, dramatic height and scale',
        'abandoned factory floor repurposed as creative space, peeling paint walls with layered colors, remaining industrial machinery as sculptural elements, natural light from broken roof panels, raw urban texture',
        'modern design studio in industrial building, polished concrete with warm rugs, designer furniture, large light-table surfaces, steel staircase to mezzanine, creative-industrial hybrid environment',
      ],
      lighting: [
        'large factory windows at 5500K creating hard directional light raking across loft space, steel beams casting geometric shadows, concrete floor providing minimal bounce, ratio 4:1 dramatic industrial editorial',
        'broken roof panels creating dramatic shafts of light at 5400K through dust particles, remaining dark factory areas creating extreme contrast, visible light beams as compositional elements, ratio 8:1 dramatic',
        'mixed warm designer lamps at 3200K and large windows at 5500K, color temperature contrast creating editorial mood, polished concrete reflecting warm lamp light, steel staircase catching cool window highlights, deliberate mixed-temperature at 3:1',
      ],
      shadows: [
        'hard directional window shadows of steel beam structure crossing the space, subjects positioned to use shadow geometry as design element, strong contrast between lit and shadow areas, editorial drama',
        'extreme light-shaft and dark-area contrast, subjects partially in light shafts and partially in darkness, dramatic split lighting possible, factory machinery casting complex shadow shapes, cinematic quality',
        'mixed temperature shadows — warm lamp light creating warm shadows on one side, cool window light creating cool shadows on the other, color-split shadow quality on subjects, modern editorial temperature play',
      ],
      colors: [
        'industrial raw — steel beam gunmetal, riveted column rust patina, concrete gray, brick warm terracotta, vintage furniture leather and wood, factory window iron black, fashion wardrobe providing all color against industrial neutral',
        'decay aesthetic — peeling paint layers revealing multiple historical colors (institutional green, cream, rust), machinery patina colors (oiled steel, brass), dust mote gold in light shafts, raw and textured color palette',
        'design studio — polished concrete cool gray, warm rug earth tones, designer furniture in curated palette, light-table white glow, steel staircase industrial gray, warm lamp amber, cool window blue-gray, controlled editorial palette',
      ],
      bokeh: [
        'sharp at f/6.3, steel beam rivet detail visible, brick wall mortar lines rendered, factory window pane structure detailed, vintage furniture construction identifiable, full industrial scale',
        'full sharpness at f/5.6, paint peel layers individually visible, machinery detail and patina texture rendered, dust motes sharp in light beams, factory floor texture with industrial history visible',
        'no bokeh at f/6.3, staircase weld detail visible, designer furniture brand potentially identifiable, light-table surface texture rendered, rug weave pattern visible, full creative-industrial context',
      ],
      expression: [
        'fashion confrontation — both subjects with intense direct gazes at camera, zero smile, jaw lines defined and set, matched squinch intensity (orbicularis oculi lower lid raised), brows slightly lowered for power, editorial intensity against industrial power backdrop',
        'creative tension — one subject looking at camera with near-aggressive intensity, other looking at the first subject with softer but equally intense focus, asymmetric attention creating narrative tension, editorial story in eye directions',
        'dynamic capture — both subjects mid-movement with fabric and hair in motion, expressions caught between consciousness and instinct, eyes partially focused, editorial momentum with industrial kinetic energy',
      ],
      pose: [
        'standing at different levels — one on ground floor, other on steel staircase or elevated platform, creating dramatic vertical composition, bodies creating angular relationship across levels, industrial architecture framing both in shared geometric composition',
        'both on concrete floor in deliberate fashion positions — one standing with dramatic spread stance, other seated or kneeling, bodies creating tension through opposing diagonal lines, factory window backlight creating silhouette edge, editorial geometry',
        'one subject leaning against riveted column, other standing facing with hand on the column above the leaner\'s head, bodies close in dramatic near-vertical composition, industrial steel column as intimacy frame, editorial power dynamic',
      ],
      action: [
        'walking through industrial space with deliberate editorial stride, both in synchronized movement with fabric flowing, dust motes kicked up from concrete floor catching light beams, industrial runway walk, movement-as-editorial-statement',
        'one subject adjusting other\'s clothing in deliberate styling gesture — fixing collar, smoothing fabric, positioning accessory — intimate creative collaboration visible, the editorial-making process as the editorial itself',
        'both subjects in dramatically opposed poses against factory wall — one pinned flat back against wall, other leaning forward into their space with hand on wall beside head, dramatic editorial tension in industrial frame',
      ],
      retouching: [
        'editorial precision — skin texture preserved with even color, both subjects polished equally, blemishes and uneven redness removed, clothing perfect (wrinkles removed, drape optimized), industrial setting enhanced for atmosphere, hair shaped and controlled',
        'high-fashion industrial — frequency separation on skin preserving pores while evening tone, clothing absolutely immaculate in drape and color, hair refined, industrial textures enhanced for editorial contrast against polished subjects, deliberate polish-vs-raw tension',
        'editorial grade — both subjects at magazine-standard retouching with visible texture remaining, clothing and accessories perfect, hair styled to single-strand precision, background industrial elements enhanced for atmosphere without adding elements, clean editorial finish on both',
      ],
      styling: {
        subtle: 'industrial-casual editorial — quality dark basics that let the setting speak (black fitted trousers, quality black tee, dark shoes), minimal accessories, clean hair, defined makeup, restrained fashion allowing industrial architecture to dominate as editorial backdrop',
        balanced: 'curated industrial contrast — fashion-forward wardrobe creating deliberate contrast against raw setting (tailored formal against industrial decay, flowing fabric against hard steel), coordinated but not matching (one in structural piece, other in deconstructed piece), statement accessories creating focal points, professional makeup and styled hair',
        intense: 'high editorial industrial — designer wardrobe creating deliberate visual statement against industrial setting (couture-level pieces against factory decay, premium fabric against rusted steel), coordinated fashion narrative (shared designer story, complementary editorial concept), editorial-grade accessories (architectural jewelry, premium leather), precision makeup and professionally styled hair, the couple whose industrial loft shoot belongs in Vogue',
      },
    },
    {
      name: 'The Staircase Descent',
      background: [
        'grand hotel marble staircase with ornate wrought-iron balustrade, crystal chandelier overhead, plush carpet runner on steps, gilt-framed mirrors on landing, classical elegance and symmetry',
        'brutalist concrete stairwell with raw geometric forms, exposed aggregate steps, minimal metal railing, natural light from angular skylight, dramatic architectural modernism',
        'art deco theater lobby staircase with curved brass railing, terrazzo steps, geometric wall sconce lighting, marquee-style details, preserved period glamour',
      ],
      lighting: [
        'crystal chandelier overhead at 3500K creating multiple point-source highlights on marble and metalwork, supplemented by window light from stair-hall at 5200K, chandelier reflections dancing across surfaces, luxurious mixed-source at 2.5:1',
        'angular skylight at 5600K creating single shaft of light cutting through concrete stairwell, harsh and architectural, no artificial supplement, single-source drama at 5:1 ratio with deep shadow areas',
        'art deco sconces at 3000K providing warm directional side-lighting from wall mounts, period-accurate tungsten warmth, brass railing catching and reflecting light points, vintage glamour lighting at 3:1 ratio',
      ],
      shadows: [
        'chandelier creating multiple soft overlapping shadows from point sources, iron balustrade casting ornate shadow pattern on marble steps, warm shadow areas from mixed light sources, complex but not harsh from multiple sources',
        'brutal skylight shadow cutting diagonally across stairwell, harsh clean shadow edge from angular architecture, deep shadow in areas away from skylight, very dramatic architectural shadow composition',
        'sconce side-lighting creating dramatic shadow along staircase curves, brass railing shadow on terrazzo steps, warm shadow tones throughout from tungsten sources, art deco geometry in shadow patterns',
      ],
      colors: [
        'hotel luxury — marble cream-white and gray veins, wrought-iron black, crystal chandelier prismatic light points, carpet runner rich red or navy, gilt mirror frame warm gold, classical luxury palette, fashion wardrobe complementing grand setting',
        'brutalist minimal — concrete raw gray with aggregate texture, steel railing industrial, skylight white against gray, minimal palette where subjects and fashion provide all color against architectural restraint',
        'art deco period — terrazzo floor warm flecked pattern, brass railing warm gold, sconce warm light, geometric wall details in period colors (jade, black, gold), marquee warm white, preserved glamour palette',
      ],
      bokeh: [
        'sharp at f/6.3, chandelier crystal individual pendants visible, iron balustrade scrollwork detailed, marble step veining rendered, carpet pile texture visible, mirror reflection showing staircase perspective',
        'full sharpness at f/7.1, concrete aggregate texture detailed, skylight angular frame structure visible, metal railing weld detail rendered, raw architectural truth in full focus',
        'no bokeh at f/6.3, sconce metalwork detailed, terrazzo pattern rendered, brass railing patina visible, geometric wall details sharp, period atmosphere fully documented',
      ],
      expression: [
        'editorial descent composure — both subjects with composed confident expressions as they descend, slight smiles of arrival at 30% (zygomaticus minor engaged), eyes forward or at camera, chins level, the assured expression of two people making an entrance',
        'caught-on-stairs dramatic — one subject pausing mid-descent to look back at other still above, descending subject with turned-head intensity (squinch, direct gaze), other looking down with editorial superiority expression (chin slightly raised, eyes lowered), staircase-narrative in eye directions',
        'between-floors intimacy — both subjects stopped on landing, expressions softened between floors, genuine moment amid editorial setting, gentle smiles sharing a private joke before resuming public composure, human moment in grand setting',
      ],
      pose: [
        'both descending marble stairs, one subject two steps ahead reaching back to hold other\'s hand, trailing subject following with fabric catching step motion, bodies creating diagonal line down the staircase, classic editorial descent choreography',
        'one subject standing on upper landing, other on lower landing looking up, full staircase visible between them, bodies at different heights creating dramatic vertical composition, brutalist geometry framing both separately yet connected',
        'both on curved art deco landing, one leaning on brass railing in three-quarter turn toward camera, other standing directly facing camera with hand on first subject\'s waist, curved railing and sconce creating period frame around both',
      ],
      action: [
        'mid-descent with fabric in motion — one subject\'s garment (coat, dress, scarf) flowing behind from the movement of descending, hand on balustrade for balance and composure, other subject matching pace one step behind, fashion-in-motion on architecture',
        'pausing on brutalist landing for a moment of connection — one subject fixing other\'s pocket square or collar in the stark concrete setting, intimate fashion gesture against raw architecture, making the stairwell a backstage dressing room',
        'ascending the art deco stairs together arm-in-arm, looking upward as if arriving at an event, anticipation visible in upward gaze, brass railing guiding the eye and the couple upward, arrival narrative in body language',
      ],
      retouching: [
        'editorial polished — skin evenly toned with texture preserved on both subjects, clothing perfect (wrinkle-free, drape ideal), chandelier and architectural details enhanced for sparkle and clarity, hair refined without stiffness, matched retouching level on both',
        'brutalist raw-polished contrast — skin clean and editorial on subjects against raw untouched concrete, deliberate polish-vs-texture editorial contrast, clothing sharp and precise against architectural rawness, both subjects at identical polish level',
        'art deco period glamour — skin glowing and even with vintage-appropriate warmth, clothing drape perfect with period-appropriate styling, brass and terrazzo surfaces enhanced for period atmosphere, matched retouching on both subjects with slight vintage quality',
      ],
      styling: {
        subtle: 'staircase appropriate — clean quality basics that respect the architectural setting, dark tailored trousers and quality top for one, structured dress or elegant separates for the other, quality shoes for stairs, minimal jewelry, naturally styled hair, defined makeup, letting architecture provide the editorial grandeur',
        balanced: 'editorial staircase coordination — fashion-forward tailored looks creating visual harmony with architectural style (classical clothing for classical stairs, modern for brutalist, period for deco), coordinated accessories creating dialogue with setting materials (gold jewelry with gilt, silver with steel), professionally styled hair, editorial makeup with contour-highlighted features',
        intense: 'haute editorial descent — designer-level garments in deliberate architectural dialogue (flowing gown on grand staircase, deconstructed tailoring in brutalist concrete, vintage-inspired couture in deco setting), statement accessories that belong in the architectural era, precision editorial makeup, salon-finished hair styled for movement on stairs, the couple whose staircase editorial defines the season',
      },
    },
    {
      name: 'The Desert Dunes Editorial',
      background: [
        'sand dunes at golden hour with sinuous ridge lines creating S-curves across the frame, ripple texture on dune faces, no vegetation, endless undulating sand to horizon, vast and minimal',
        'desert canyon with layered sandstone walls in red-orange striations, narrow slot with curved smooth walls, sandy floor, sky visible as bright slit above, geological drama',
        'flat desert playa with cracked dry lakebed pattern extending in all directions, distant mountain range silhouette, completely flat to every horizon, vast negative space, surreal emptiness',
      ],
      lighting: [
        'golden hour side-light at 3800K raking across dune surface at extreme low angle, shadow side of dune ridges in cool blue contrast, warm directional on subjects from camera-right, open sky fill, dramatic 3:1 natural ratio',
        'canyon reflected light — no direct sun in slot, warm sandstone walls bouncing amber light from above creating wrapped warm illumination at 4500K, light quality shifting as walls curve, natural soft-box effect from canyon walls at 2:1',
        'flat desert late-afternoon light at 4200K with no reflective surfaces except cracked playa, open sky providing even overhead fill, distant mountains providing scale context, minimal shadow ratio 2:1 from sun direction, vast and graphic',
      ],
      shadows: [
        'dune ridge casting dramatic flowing shadow across adjacent dune face, subjects on lit face with cool shadow visible behind, long figure shadows stretching across sand ripples, warm-cool shadow contrast at golden hour',
        'canyon wall curvature creating wrapped shadow gradients, no harsh single shadow direction, warm reflected light keeping all shadow areas luminous, geological shadow forms as editorial background element',
        'minimal shadow on flat playa, slight figure shadow on cracked earth surface, mountain range casting very distant blue shadow, near-flat lighting with gentle directional cue, shadow as secondary element to vast negative space',
      ],
      colors: [
        'golden dune — sand warm amber to deep shadow blue, sky gradient from warm horizon to deep overhead blue, ripple texture catching warm-cool contrast, subjects\' fashion creating color statement against monochromatic golden landscape',
        'slot canyon — sandstone red-orange striations in layered warm tones, reflected amber light on skin, sandy floor neutral warm, sky slit bright white, warm monochromatic cocoon with subjects providing contrast or harmony',
        'playa minimal — cracked earth pale gray-cream, mountain range blue-purple silhouette, sky pale blue or warm gradient at horizon, vast near-monochromatic minimal palette where subjects\' fashion IS the composition',
      ],
      bokeh: [
        'sharp at f/8, sand ripple texture detailed across dune faces, ridge line precision sharp, horizon dune contours defined, vast desert fully rendered as co-subject with the couple',
        'full sharpness at f/6.3, sandstone wall layers individually visible, smooth canyon wall texture rendered, sand floor detail visible, sky through slot defined, geological context complete',
        'no bokeh at f/8, cracked playa pattern detailed to distance, mountain range contour sharp, vast empty space fully rendered with texture to every horizon, the emptiness IS the editorial context',
      ],
      expression: [
        'desert editorial calm — both subjects with serene intense expressions, eyes directed at camera with editorial squinch, lips slightly parted, zero smile, faces composed against the vast landscape, quiet intensity matching desert scale',
        'canyon intimacy — both subjects with softened private expressions in enclosed space, eyes on each other, gentle expressions warmed by reflected canyon light, editorial warmth in geological intimacy, tender in harsh landscape',
        'playa graphic — both subjects with strong graphic editorial expressions, defined jaw lines, eyes sharp and direct, deliberate fashion-facing, expressions as minimal and graphic as the flat landscape, both matching intensity in the void',
      ],
      pose: [
        'standing on dune ridge with vast landscape behind and below, one subject slightly behind the other, bodies creating flowing line that echoes the dune S-curve, fabric catching wind to add movement line, editorial bodies as landscape extension',
        'standing in narrow canyon with walls closing around them, one subject facing forward with other close behind, bodies constrained by geology, hands touching the canyon walls on either side, geological intimacy forcing closeness',
        'far apart on flat playa with significant negative space between them, both facing camera, distance between subjects as editorial statement, the relationship measured in empty space, fashion visible on each across the void',
      ],
      action: [
        'walking along dune ridge at golden hour, single-file with careful steps, fabric trailing behind from wind, arms slightly extended for balance on soft sand, both looking toward camera mid-stride, fashion-on-landscape movement',
        'one subject tracing the sandstone wall layers with fingertips while walking through canyon, other walking behind watching the gesture, geological exploration as editorial narrative, touching the ancient walls',
        'standing absolutely still on playa while wind moves fabric and sand, both subjects motionless as fashion sculptures in the desert, slight motion blur on fabric edges only, stillness-as-editorial-statement in vast space',
      ],
      retouching: [
        'editorial clean with environment preserved — skin evenly toned with desert-light warmth, sand texture on skin or clothing kept as context, fashion garments perfect, landscape textures enhanced for editorial impact, both subjects equally polished',
        'canyon warmth editorial — skin lit by reflected warm light treated with editorial evenness, preserve natural warm color cast from sandstone as aesthetic, clothing perfect against geological texture, both subjects at identical polish level',
        'graphic minimal retouching — skin clean and even against vast negative space, both subjects polished to editorial standard, clothing absolutely perfect as the primary visual element in minimal landscape, background playa texture preserved with crack detail enhanced',
      ],
      styling: {
        subtle: 'desert-appropriate editorial — quality natural-fiber clothing in desert-harmonious tones (sand, cream, terracotta), practical desert footwear, sun protection integrated into outfit (hat, long sleeves), minimal jewelry, hair adapted to wind, light sun-protective makeup, dressed for the desert not against it',
        balanced: 'desert editorial coordination — fashion-forward desert palette (flowing sand-toned separates, structured cream pieces, terracotta accents), coordinated statement accessories (geometric jewelry echoing dune lines), quality desert boots or structured sandals, professional makeup adapted to heat (matte, contour-highlighted, heat-resistant), styled hair managing wind as design element',
        intense: 'haute desert editorial — designer garments creating deliberate visual dialogue with landscape (flowing editorial pieces catching wind on dune ridge, architectural fashion against geological architecture, minimal graphic fashion on minimal playa), statement jewelry as sculptural accessory, editorial-precision makeup, professionally styled hair designed for desert wind, the couple whose desert editorial is campaign-level',
      },
    },
    {
      name: 'The Rain Street Fashion',
      background: [
        'wide boulevard in rain at dusk with wet reflective pavement doubling all lights, umbrella-carrying pedestrians at distance, neon shop signs reflected in puddles, city buildings framing the street, urban rain drama',
        'narrow cobblestone alley in rain with old stone walls, single overhead lamp creating focused pool of light with rain visible in beam, wet stone surface reflecting warm light, atmospheric urban rain scene',
        'modern glass-and-steel city corner in rain, building facades reflecting neon and traffic lights, wet crosswalk markings, rain streaks visible against backlit areas, contemporary urban rain editorial',
      ],
      lighting: [
        'mixed urban rain — neon shop signs providing colored side-light (red, blue, warm white) reflected in wet pavement doubling all sources, overcast sky at 6500K providing flat fill, wet surfaces acting as mirrors multiplying every light source, atmospheric 3:1',
        'single overhead alley lamp at 3200K creating defined pool of warm light in otherwise dark alley, rain drops visible in light beam as bright streaks, wet stone reflecting warm pool, dramatic chiaroscuro at 5:1 ratio',
        'neon and traffic light color mix reflected in wet glass and pavement at various temperatures (2800K-6500K), building facades creating walls of reflected color, rain streaks catching backlight, modern chromatic rain atmosphere at 3:1',
      ],
      shadows: [
        'wet pavement eliminating dark shadows by reflecting all light sources, complex multi-colored shadow areas from competing neon sources, no single shadow direction in city rain, atmospheric and enveloping',
        'dramatic single-source overhead shadow — subjects lit from directly above in warm pool, feet in bright zone, faces lit by overhead with shadow under brow and nose, rain visibility in lit zone, dark surrounding as editorial frame',
        'modern reflective urban — wet glass and metal surfaces reflecting and scattering light eliminating traditional shadows, replaced by zones of competing color temperature, chromatic atmosphere rather than shadow modeling',
      ],
      colors: [
        'rain city night — neon reds and blues reflected doubled in wet pavement, amber shop-front warmth, cool overcast ambient, wet skin catching colored reflections, umbrella colors as accents, dark wet clothing surfaces with specular rain highlights',
        'alley chiaroscuro — warm lamp amber pool against surrounding blue-gray darkness, wet stone surface warm gold, rain streak silver in light beam, limited warm palette in dramatic contrast with dark surroundings',
        'modern chromatic rain — neon colors reflected in wet glass and steel (cyan, magenta, warm white), traffic light red-amber-green, crosswalk white on wet dark asphalt, building facade reflecting scattered urban color, contemporary color-clash aesthetic',
      ],
      bokeh: [
        'sharp at f/5.6, wet pavement reflections detailed showing inverted neon signs, rain drops on surfaces visible, distant umbrella figures identifiable, shop signs legible, urban rain context complete',
        'full scene sharpness at f/6.3, rain streaks in light beam individually visible, wet stone wall texture rendered, alley perspective sharp to far end, lamp fixture detailed, atmospheric rain fully documented',
        'no bokeh at f/5.6, glass building reflections detailed, crosswalk markings sharp, rain streaks against backlight individually visible, traffic lights and neon signs identifiable, modern rain city fully rendered',
      ],
      expression: [
        'rain-street editorial cool — both subjects with composed unbothered expressions in the rain, slight knowing smirk on one (unilateral zygomaticus major), other with direct cool gaze (squinch, no smile), rain on faces ignored, fashion authority unaffected by weather',
        'rain-caught drama — one subject looking upward at the rain with eyes partially closed and slight open-mouth expression of surrender to the weather, other watching the first with intense amused affection, rain as emotional catalyst between them',
        'rain-defiant stride — both subjects with forward-focused determined expressions, eyes ahead through the rain, jaw set, confident stride expression, rain as obstacle they walk through together, editorial determination on both faces',
      ],
      pose: [
        'walking down wet boulevard side by side under separate umbrellas or no umbrellas, matched confident stride, rain on shoulders and hair, bodies close but not huddling (refusing to cower from rain), editorial rain-walk composure',
        'standing in warm alley lamp pool facing each other, rain creating silver curtain around the lit area, one subject\'s hand on other\'s wet lapel, close bodies in the small warm zone, rain-framed intimacy',
        'crossing wet street together with deliberate fashion stride, coats open and flowing despite rain, one looking at camera, other looking ahead, puddle splash from deliberate step, editorial rain crossing as fashion statement',
      ],
      action: [
        'sharing a single umbrella — both subjects close together under one umbrella, one holding it slightly tilted toward the other in protective gesture, rain cascading off umbrella edges, editorial closeness forced by shared shelter',
        'one subject removing own jacket or coat and placing it over other\'s head as rain shield, chivalrous gesture in the rain, giver getting wetter while protecting partner, receiving subject looking up through improvised cover with grateful expression',
        'both subjects deliberately dancing in the rain — one spinning with arms extended, rain on face embraced, other watching with joy then joining, editorial celebration of weather, defiant joy as fashion statement against the rain',
      ],
      retouching: [
        'rain editorial skin — preserve rain droplets on faces and clothing, keep wet hair texture as styling element, maintain rain-flushed skin as atmospheric context, clothing wet-look treated as editorial feature not flaw, both subjects equally rain-authentic',
        'atmospheric rain preservation — keep all weather effects on subjects (water on skin, damp clothing, rain-slicked hair), correct only extreme color casts from neon mixing on skin, preserve rain as editorial collaborator, both subjects at same treatment level',
        'rain-fashion integrity — maintain wet-look on both subjects as editorial element, ensure fashion garments read clearly despite water, keep rain streaks and droplets as compositional elements, polish skin tone under rain while keeping all atmospheric moisture, equal treatment',
      ],
      styling: {
        subtle: 'rain-practical editorial — quality rain-appropriate outerwear (trench coat, quality rain jacket), dark colors that handle water well, waterproof shoes, functional umbrella, hair accepting rain, zero rain-fighting accessories, the couple that looks good in rain without trying because the basics are quality',
        balanced: 'rain-styled editorial — premium trench or structured rain coat as editorial centerpiece, coordinated dark wardrobe underneath, quality rain boots that look fashionable, statement umbrella (clear dome, designer print), rain-adapted hair (slicked back, intentional wet look), waterproof defined makeup, the couple that styled for rain as a fashion editorial choice',
        intense: 'haute rain editorial — designer rain-specific fashion (premium trench with dramatic collar, couture-grade weatherproof pieces), coordinated luxury rain accessories (premium umbrella, designer rain boots), fashion jewelry visible and rain-defiant, editorial-precision waterproof makeup (bold lip, defined eye), hair professionally styled for intentional wet-look, the couple whose rain photos define the season\'s weather editorial',
      },
    },
    {
      name: 'The Minimal Studio',
      background: [
        'pure white cyclorama studio with seamless floor-to-wall curve, single black geometric prop (cube or stool), no other elements, vast negative space, focus entirely on subjects and fashion',
        'charcoal gray studio backdrop with slight fabric texture visible, dark polished floor reflecting subjects faintly, minimal environment focusing all attention on the couple and their editorial composition',
        'studio with projected color gradient on background — transitioning from deep blue to warm amber across the width, smooth gradient, no props, lighting creating the set through color and direction alone',
      ],
      lighting: [
        'large 4x6-foot softbox from 45 degrees camera-left covering both subjects evenly, accent strip light from behind-right at 1 stop under key providing rim separation against white background, 5500K, controlled 3:1 editorial studio lighting',
        'single overhead parabolic umbrella from 30 degrees above center, creating butterfly shadow under noses of both subjects, chin fill from V-flat below, dark background swallowing spill, dramatic overhead at 4:1 ratio',
        'cross-lighting — two strip boxes from camera-left and camera-right at 90 degrees, creating defined edge light on both sides of both subjects, gradient background separately lit, dual-rim with shadow center at 5:1',
      ],
      shadows: [
        'controlled 3:1 key-to-fill shadow from 45-degree softbox, gentle shadow under jaw and nose, rim light from behind-right lifting shadow side, clean editorial shadow on white cyc',
        'butterfly shadow pattern from overhead parabolic, defined shadow under nose and chin on both subjects, V-flat chin fill softening but not eliminating shadow, dramatic 4:1 ratio against dark background',
        'cross-lit dual-rim creating shadow center corridor between two edge lights, shadow face with defined cheekbone sculpt on both subjects, 5:1 dramatic ratio, shadow as intentional editorial element',
      ],
      colors: [
        'pure white studio with black geometric prop accent, skin tones rendered accurately against neutral, fashion garment colors isolated and true, zero color contamination from environment',
        'charcoal gray backdrop absorbing color, dark polished floor adding subtle warm reflection, skin tones warm against cool dark surround, monochromatic environment letting fashion color dominate',
        'projected gradient blue-to-amber creating color story across frame, skin tones shifting warm-to-cool across subjects depending on position, fashion colors interacting with projected gradient, cinematic studio palette',
      ],
      bokeh: [
        'sharp at f/8 for maximum studio precision, seamless white cyc rendered clean, black geometric prop edges crisp, fashion garment texture fully detailed, every thread and seam visible',
        'f/5.6 with dark background naturally falling away, polished floor reflection softening slightly at distance, subject detail razor-sharp, dark studio depth naturally compressing',
        'f/7.1 keeping gradient transition smooth and even, both subjects critically sharp, projected color gradient rendering as smooth wash without banding, editorial precision throughout',
      ],
      expression: [
        'studio editorial precision — both subjects with perfectly matched neutral expressions, symmetrical squinch (lower eyelid raised equally), jaw defined, lips barely parted, eyes direct to camera with matched intensity, studio-controlled expression matching studio-controlled light',
        'editorial connection — one subject with direct camera stare (intense, unflinching squinch), other looking at the first subject\'s profile with editorial softness (eyes warm but controlled), asymmetric gaze creating narrative in minimal space',
        'fashion-moment capture — both subjects with expressions caught mid-transition, one blinking, one mouth opening to speak, raw human moment in controlled editorial space, beautiful imperfection of real expression against studio precision',
      ],
      pose: [
        'geometric body composition — one subject standing with feet wide, other seated on black cube at lower level, creating triangular negative space between bodies, angular limbs and fashion silhouettes designed for graphic impact against white cyc',
        'parallel standing — both subjects facing camera at slight angle, bodies parallel like fashion-plate illustrations, identical stance with slight variation (one hand in pocket, one at side), editorial uniformity with human variation',
        'intertwined close — both subjects standing very close with limbs overlapping and interweaving (arm around waist, head against shoulder, hands clasped), creating single editorial form from two bodies, dark studio absorbing edges, human sculpture',
      ],
      action: [
        'one subject walking toward camera while other remains positioned behind, walking subject mid-stride with fabric in motion, static subject watching them leave with editorial composure, movement-vs-stillness narrative in minimal space',
        'both subjects simultaneously adjusting each other\'s clothing — one fixing collar, other straightening hem — mutual styling as editorial gesture, four hands in coordinated wardrobe attention, preparation-as-performance',
        'one subject turning away from camera mid-rotation while other remains facing, half-turn captured with fabric and hair in transition, one subject\'s profile against other\'s full face, rotational energy in static studio space',
      ],
      retouching: [
        'studio-grade editorial — skin frequency-separated for even tone with preserved pore texture, seamless background cleaned of any marks, fashion garments absolutely perfect, both subjects at identical professional retouching level, hair controlled to individual strands',
        'dark studio precision — skin polished to magazine standard with visible texture maintained, dark background uniform and seamless, clothing wrinkle-free with perfect drape, subject reflection in polished floor preserved and enhanced, matched treatment on both',
        'gradient studio editorial — skin clean and even with texture, projected gradient smooth and seamless, fashion garments immaculate, hair refined, both subjects at equal editorial polish, color grade respecting the projected gradient as intentional element',
      ],
      styling: {
        subtle: 'studio minimal — quality basics in black or white creating clean fashion silhouettes, simple flat shoes, zero accessories, naturally styled hair, defined minimal makeup, letting body composition and light create the editorial without wardrobe distraction',
        balanced: 'editorial studio wardrobe — coordinated designer-adjacent pieces creating deliberate silhouette composition (one in fitted structure, other in flowing form), monochromatic or strategically color-blocked, curated minimal accessories as sculptural accents, professionally styled hair, precision editorial makeup with defined features',
        intense: 'studio haute couture — designer garments chosen for studio editorial impact (architectural pieces, dramatic draping, premium fabric with visible quality in every fold), jewelry as body sculpture, precision footwear, editorial-grade makeup and hair styled for 360-degree studio scrutiny, the couple whose studio editorial is the fashion editor\'s portfolio centerpiece',
      },
    },
  ],
  // =========================================================================
  // ANNIVERSARY — Long-Term Milestone, Mature Complicity
  // =========================================================================
  ANNIVERSARY: [
    {
      name: 'The Garden They Built',
      background: [
        'mature residential garden in full bloom with perennial borders they planted years ago, stone path worn smooth from daily walks, weathered wooden bench under established wisteria arbor, bird feeder active with visitors, afternoon light through mature canopy',
        'allotment garden with raised vegetable beds in neat rows, small painted shed, tool rack on wall, runner beans climbing poles, pumpkins ripening on ground, shared labor visible in every cultivated inch',
        'cottage garden with mixed borders spilling onto brick path, roses trained over kitchen window arch, herb garden near back door, washing line with linens in breeze, view across neighboring fields',
      ],
      lighting: [
        'afternoon sun at 4500K filtering through mature garden canopy, dappled warm pattern through wisteria, overall gentle illumination softened by foliage, green-tinted bounce from surrounding plants at 2:1, forgiving and warm for mature skin',
        'open allotment light at 5200K, vegetable garden receiving broad daylight, shed providing partial shade, even outdoor illumination softened by surrounding garden plots, gentle and unpretentious natural light',
        'golden hour from behind cottage at 4200K, rose-arch creating warm dappled frame, herb garden in warm side-light, open field beyond providing bright background, pastoral golden illumination wrapping both subjects warmly',
      ],
      shadows: [
        'garden canopy creating gentle dappled shadow with no harsh areas, wisteria providing organic diffusion overhead, path and bench in partly shaded comfort zone, ultra-soft shadow quality flattering mature skin at 2:1',
        'open allotment near-flat lighting with gentle shadow from shed structure, vegetable poles casting thin linear shadows, minimal shadow modeling on faces, even and forgiving outdoor atmosphere',
        'golden hour long shadows stretching through garden, rose-arch filtering creating warm pattern, shadow areas filled by warm ground bounce from brick path, gentle 2:1 ratio, golden warmth in all shadow tones',
      ],
      colors: [
        'mature garden — wisteria purple cascade, perennial border mixed colors (delphinium blue, rose pink, foxglove purple), worn stone path warm gray, weathered bench silver-wood, green canopy dominant, warm afternoon skin tones amid garden palette',
        'allotment productive — vegetable greens (bean leaf, lettuce, courgette), earth brown soil, painted shed color accent (blue or red), bean pole wood and string, pumpkin orange, simple honest color palette of cultivation',
        'cottage garden — rose pink and red trained over warm brick, herb garden grays and greens (sage, lavender, rosemary), brick path warm terracotta, field beyond green-gold, linen whites on washing line, warm pastoral palette',
      ],
      bokeh: [
        'sharp at f/5.6, individual garden flowers identifiable by species, wisteria racemes detailed, stone path wear pattern visible, bench wood grain showing years of weather, bird feeder species at feeder identifiable',
        'full sharpness at f/5.6, vegetable varieties identifiable in beds, shed door handle and window detail visible, bean flowers visible on climbing plants, pumpkin ribbing detailed, gardening tool types recognizable on rack',
        'no bokeh at f/5.6, rose variety identifiable on arch, individual herb species recognizable, brick path laying pattern visible, field crop in background identifiable, washing line fabric texture visible in breeze',
      ],
      expression: [
        'garden-tending contentment — both subjects with comfortable familiar smiles, not full Duchenne but warm gentle curves (zygomaticus minor softly engaged), eyes meeting with decades of shared ease, laugh lines and crow\'s feet VISIBLE and CELEBRATED as evidence of years in this garden together',
        'shared garden humor — one subject mid-dry-comment with slight eyebrow raise and asymmetric knowing smile, other starting to laugh with orbicularis oculi crinkling (they know exactly what\'s coming), the expression of two people who have perfected their comic timing over decades',
        'quiet parallel work — both subjects with focused contented expressions while gardening side by side, occasional glances at each other with micro-smiles of recognition, the look of two people who don\'t need to talk to communicate, comfortable silence visible in relaxed facial muscles',
      ],
      pose: [
        'seated together on the weathered garden bench, bodies naturally leaned toward each other from decades of sitting here, one subject\'s arm along the bench back behind the other, legs comfortably arranged, the posture of two bodies that know exactly how they fit together on this bench',
        'working in the allotment side by side, one bending to tend vegetables while other stands with watering can, parallel but coordinated labor, bodies in practiced garden-work positions they\'ve assumed hundreds of times',
        'standing at cottage garden gate together, one subject\'s arm through the other\'s, both looking down the garden they built, three-quarter angle to camera showing both the couple and the full garden view, survey-of-their-domain positioning',
      ],
      action: [
        'one subject pruning roses while other holds the basket to collect cuttings, practiced team choreography without verbal coordination, hands working in the shared rhythm of two people who\'ve done this together for years',
        'both subjects harvesting vegetables together — one pulling carrots from earth while other brushes soil off and places them in a trug, earth on hands, practical garden gloves, the shared domestic labor that IS the anniversary celebration',
        'one subject carrying two cups of tea out the back door to the garden bench where the other already sits waiting, the daily ritual visible in the automatic preparation of exactly the right cups, small domestic ceremony of long love',
      ],
      retouching: [
        'PRESERVE ALL CHARACTER LINES — wrinkles, age spots, silver or gray hair, sun-weathered skin from years of gardening, these are EVIDENCE OF LIFE TOGETHER, do NOT make them look younger, remove only food-on-face or fresh cuts from gardening, garden dirt on hands is context not flaw',
        'celebrate mature skin — keep all expression lines (laugh lines, crow\'s feet, forehead creases as badges of decades together), preserve natural skin coloring including sun damage, keep silver hair luminous, even out only extreme blotchiness from rosacea by 15% maximum',
        'honor lived-in faces — maintain every permanent feature (lines, spots, texture changes from age), keep garden-work evidence (earth under nails, slight weathering), remove only temporary marks, eyes may need slight brightening if age-related cloudiness reduces impact, add catchlight if missing',
      ],
      styling: {
        subtle: 'actual garden clothes — what they really wear to garden (worn cardigan, comfortable trousers, practical shoes or wellies), gardening gloves, hat for sun, no special effort because the garden is not a performance, authentic domestic garden couple appearance',
        balanced: 'garden-portrait appropriate — clean comfortable quality clothes suited to their age and taste (quality cotton shirt, pressed trousers, comfortable quality shoes), simple cherished jewelry (wedding band worn smooth from decades, inherited brooch, quality watch), hair naturally styled, minimal age-appropriate makeup, the couple who put on something nice for the garden portrait because it matters',
        intense: 'anniversary-garden celebration — their best smart-casual outfits for the milestone (quality jacket or blazer, elegant blouse or dress, polished shoes), coordinated classic colors (navy, cream, burgundy, forest green), meaningful jewelry (anniversary pieces, heirloom items), hair styled with care, age-appropriate refined makeup, dressed to celebrate decades in their garden with dignity and style',
      },
    },
    {
      name: 'The Kitchen of Decades',
      background: [
        'well-used family kitchen with evidence of decades — magnetic knife strip with worn handles, recipe books with bookmarked and stained pages stacked on counter, collection of mugs from different eras, photos and children\'s art on fridge, warm lived-in atmosphere',
        'rustic country kitchen with Aga or range cooker that has been the heart of the home, copper pots aged with patina hanging above, stone floor worn smooth at the sink position, view through window to garden they tend together',
        'modern-classic kitchen refreshed but with history — quality cabinets with good hardware showing gentle wear, granite or quartz counters with familiar mise-en-place spots, framed family photos on windowsill above the sink, lived-in elegance',
      ],
      lighting: [
        'warm kitchen pendant at 3000K over the cooking area, supplemented by window light at 5200K from camera-left, mixed temperature creating domestic warmth, 2:1 ratio, the exact lighting these two have cooked under for decades',
        'Aga or range cooker radiating warm glow at 2500K, small kitchen window providing daylight at 5000K, stone surfaces reflecting warm ground bounce, rustic intimate illumination at 2:1, warm and forgiving',
        'under-cabinet task lighting at 3500K supplemented by window natural light at 5200K, quality pendant over island or table at 3000K, layered domestic lighting designed over years of living in this kitchen',
      ],
      shadows: [
        'pendant creating gentle overhead shadow, window providing fill from side, kitchen surfaces reflecting warm bounce, no harsh shadows, familiar domestic lighting both subjects have always looked good in, comfortable 2:1',
        'warm Aga glow filling lower areas with amber warmth, window top-lighting creating gentle shadow under brows, stone floor and walls providing warm bounce from below, ultra-soft rustic kitchen lighting',
        'task and pendant light creating layered shadow from multiple warm sources, window providing cooler directional fill, no dominant harsh shadow in well-designed kitchen, gentle and flattering multi-source',
      ],
      colors: [
        'decades kitchen — worn wood cutting boards and knife handles, ceramic tile in period-specific pattern, recipe book page-edge yellows, fridge magnet collection of travel memories, mug ceramic glazes, domestic earth-tone warmth, warm skin under familiar kitchen light',
        'country kitchen — Aga enamel color (cream, racing green, or dark blue), copper pot rose-gold patina, stone gray floor, window garden green, recipe-stained apron fabric, warm food colors in prep, honest rustic domestic palette',
        'modern-classic — quality cabinet color (sage, navy, cream, or warm gray), granite or quartz natural stone pattern, stainless or brass hardware, framed photo warm tones on windowsill, quality cookware metallic, lived-in elegance palette',
      ],
      bokeh: [
        'sharp at f/5.6, recipe book titles partially legible, mug collection individual designs visible, fridge photos identifiable as photos, knife handle wear pattern visible, kitchen personality fully documented',
        'full sharpness at f/5.6, copper pot patina detailed, stone floor wear pattern visible, Aga control detail rendered, garden through window identifiable, recipe stains on pages visible up close',
        'no bokeh at f/5.6, cabinet hardware style identifiable, stone counter natural pattern visible, family photos in frames recognizable as faces, quality details of lived-in kitchen fully rendered',
      ],
      expression: [
        'kitchen partnership — both subjects with comfortable familiar expressions while cooking together, one concentrating on a task with focused half-smile, other watching the process with fond familiar amusement (the same gentle tease they\'ve been making about that technique for decades), laugh lines engaged on both',
        'recipe memory — one subject tasting from a pot with concentrated evaluative expression (is it right yet?), other watching with knowing expression of certainty about how this will go (they\'ve seen this exact taste-test face hundreds of times), decades of kitchen ritual visible in both expressions',
        'morning kitchen ease — both subjects in morning-routine expressions with gentle unfocused warmth, first-coffee faces with partial waking smiles, the comfortable fog of shared mornings in this kitchen, no performance, just daily ritual',
      ],
      pose: [
        'side by side at the counter, one chopping while other stirs at the stove, practiced kitchen choreography that never collides (they\'ve done this dance a thousand times), bodies in complementary cooking positions, hips occasionally bumping in the familiar space',
        'one seated at kitchen table with tea and newspaper/tablet, other standing at counter preparing something, standing subject turning to say something to seated one, domestic conversation from their usual positions in the kitchen, shot from doorway perspective',
        'both at the sink together — one washing, one drying — the most intimate domestic ritual, bodies close, shoulders touching, dish towel over one\'s shoulder, a rhythm perfected over decades, faces in comfortable parallel-task proximity',
      ],
      action: [
        'one subject presenting a finished dish to the other with mock-formal plating gesture, the other evaluating with exaggerated critical expression, decades of in-kitchen performance art, the playful ritual that makes cooking together still fun after all these years',
        'cooking together from a stained recipe card — one reading the instructions while the other follows them, the card yellowed and splattered from years of use, handling it carefully because it might be a mother\'s handwriting, shared family food tradition',
        'one subject pouring wine for both while the other continues cooking, sommelier-style presentation to the cook who never stops stirring, the evening ritual of cooking-and-wine that has become their shared daily ceremony',
      ],
      retouching: [
        'PRESERVE ALL mature features — kitchen steam flush, reading glasses if used for recipes, age spots on hands visible in cooking close-ups, every line and feature that this kitchen has witnessed developing over the years, remove NOTHING permanent',
        'celebrate decades — keep flour on apron, cooking steam effects on glasses and skin, natural kitchen-heat flush, worn wedding band catching light during food prep, honor every year visible on these faces and hands',
        'honest domestic portrait — maintain all character, keep cooking-context marks (sauce on wrist, steam-frizz in hair), preserve natural aged skin under familiar kitchen lighting, remove only fresh cuts or burns, not scars or permanent marks',
      ],
      styling: {
        subtle: 'actual kitchen clothes — what they wear while cooking (comfortable old shirt, worn apron, slippers), reading glasses pushed up on head, wedding band as only jewelry, hair in practical position, zero presentation effort, the honest uniform of two people cooking at home as they do every day',
        balanced: 'comfortable quality domestic — clean pressed casual clothes (quality shirt, comfortable trousers), familiar well-loved apron, quality slippers, cherished jewelry (wedding band, simple necklace or watch), hair tidily kept, minimal age-appropriate grooming, the couple who maintains daily domestic dignity',
        intense: 'milestone dinner preparation — dressed nicer than usual for the cooking occasion (quality button-down or elegant top under the apron, pressed trousers, nice shoes in the kitchen for once), meaningful anniversary jewelry visible, hair done for the evening, light makeup, the couple preparing their own anniversary dinner with style',
      },
    },
    {
      name: 'The Dance They Know',
      background: [
        'living room cleared for dancing, furniture pushed to walls, familiar carpet or wooden floor, family photos on mantelpiece visible, table lamp providing warm ambient, record player or music system visible, their private dance floor',
        'community hall or social dance evening with other couples at edges of wooden dance floor, small live band or DJ at one end, bunting and simple decorations, chairs along walls, community celebration atmosphere',
        'restaurant dance floor during anniversary dinner, small intimate dance area between tables, other diners visible, candles on tables, warm restaurant lighting, anniversary roses on their table visible',
      ],
      lighting: [
        'living room warm lamp at 2800K creating intimate pool of light on the dancing area, window providing subtle blue-hour fill if evening, TV or music system screen providing secondary colored ambient, domestic warm at 2:1',
        'community hall overhead practical lighting at 4000K, supplemented by simple colored spot for dance floor, mixed warm-cool creating community-dance atmosphere, even and bright enough for dancing at 2:1 ratio',
        'restaurant candles at 2500K from tables providing warm low fill, overhead spot on small dance floor at 3500K for focused warm illumination, ambient restaurant warmth surrounding, intimate dining-dance at 2.5:1',
      ],
      shadows: [
        'single-lamp dramatic but warm shadows in living room, dancing figures creating moving shadows on wall from side-lamp, shadow-play as intimate atmospheric element, gentle domestic shadow at 3:1 from table lamp',
        'overhead even lighting creating minimal shadow, dance-floor spot adding gentle directional cue, other couples providing shadow context, community-hall brightness with dance-floor focus, gentle 2:1',
        'candle uplight creating warm shadow under features, overhead spot adding gentle downward key, combined creating comfortable warm modeling, no harsh shadows in intimate restaurant dance, warm and flattering at 2.5:1',
      ],
      colors: [
        'living room domestic — warm lamp amber, carpet or floor familiar colors, family photo frames gold and silver, record player warm wood or vintage colors, furniture in their chosen home palette, the specific colors of THEIR living room, warm and personal',
        'community hall — wooden dance floor warm, bunting colors (red-white-blue or multicolor), folding chair metal gray, brick or painted wall of community venue, band/DJ area equipment black, simple warm honest celebration colors',
        'restaurant anniversary — candle flame warm amber, white tablecloth, red roses, wine glass reflections, dark intimate restaurant palette (mahogany, leather, brass), warm skin in candlelight, anniversary-dinner luxury warmth',
      ],
      bokeh: [
        'sharp at f/4, family photos on mantelpiece partially identifiable, furniture detail visible, record player or music system identifiable, living room context complete as THEIR space, their history visible on the walls',
        'full scene sharpness at f/4.5, other dancing couples visible and identifiable as people, band setup or DJ equipment detailed, bunting and decorations visible, community context important, wooden floor quality rendered',
        'moderate depth at f/4, their anniversary table setting detailed (roses, candles, wine), other diners providing context without distraction, restaurant architecture visible, intimate dining context rendered',
      ],
      expression: [
        'the dance they always dance — both with comfortable familiar smiles, eyes on each other with the warmth of people who stopped being self-conscious together decades ago, gentle rhythmic ease visible in relaxed faces, crow\'s feet deep from a lifetime of making each other laugh, not performing the dance but BEING the dance',
        'community celebration joy — both with warm bright smiles among peers, orbicularis oculi engaged from genuine social joy, the comfort of people dancing at ease in their community, familiar and beloved, faces showing the happiness of people who belong',
        'anniversary restaurant tenderness — one subject\'s eyes glistening with emotion during their song, other holding them close with composed protective expression, the emotion of another year together visible in the moistness of eyes and the slight tremble of held-back tears, mature emotion',
      ],
      pose: [
        'classic slow dance in living room, one subject\'s arms around other\'s neck, other\'s hands on waist, bodies close in practiced hold, slightly swaying more than stepping, the minimal-effort dance of two bodies that know exactly where they fit, feet barely moving',
        'proper partner dance frame on community floor — one leading with confident familiar frame, other following with relaxed trust, practiced footwork from years of social dancing, bodies in the specific hold THEY have developed, not a textbook hold but THEIR hold',
        'restaurant slow dance with minimal movement, one subject\'s head on other\'s shoulder, eyes closed, other looking above their head with tender protective expression, barely swaying, held close, the anniversary dance that doesn\'t need steps',
      ],
      action: [
        'one subject singing along to their song while dancing, mouth moving with the lyrics they both know by heart, other listening and smiling at the always-slightly-off-key rendition they\'ve heard a thousand times, the personal soundtrack of their relationship',
        'one subject unexpectedly dipping the other on the community dance floor, dipped partner with surprised-delighted expression (they haven\'t done that move in years), dipper with proud concentrated effort, other dancers watching with delight',
        'both subjects holding each other close on the restaurant floor, one whispering something in the other\'s ear, recipient pulling back slightly with emotional laugh (eyes bright with tears and smile simultaneously), a private anniversary message delivered on the dance floor',
      ],
      retouching: [
        'PRESERVE ALL CHARACTER — every laugh line from every dance together, age spots on hands that hold each other, silver hair catching lamp light, the evidence of decades of dancing together written on their faces and bodies, remove NOTHING permanent, honor this history',
        'celebrate the years visible — deep expression lines enhanced not hidden by warm light, age-appropriate skin fully authentic, keep dance-exertion flush as evidence of still-active bodies, maintain clear bright eyes (brighten slightly if age-related cloudiness), add catchlight if dim lighting lacks it',
        'mature anniversary truth — preserve all permanent features as beloved evidence of time, keep emotion-reddened eyes and nose as genuine, maintain natural skin under warm restaurant light, remove only temporary marks, wedding band worn smooth catching candlelight',
      ],
      styling: {
        subtle: 'living room dance casual — whatever they were wearing that evening before they cleared the furniture and put on their song (comfortable clothes, slippers maybe kicked off for dancing, one still in reading glasses pushed up), zero preparation because the dance was spontaneous, real domestic late-evening appearance',
        balanced: 'anniversary-ready — dressed for the occasion in age-appropriate classic style (quality shirt or dress, pressed trousers or elegant skirt, quality shoes suited to dancing), cherished jewelry (worn wedding ring, inherited pieces, anniversary watch), hair styled with care, light refined makeup, dressed to mark the milestone with quiet style',
        intense: 'full anniversary celebration — their finest for the evening (tailored suit or elegant cocktail dress, polished shoes, best accessories), heirloom and anniversary jewelry prominently displayed, hair professionally styled, refined age-appropriate makeup with classic elegance, the couple who dresses their milestone with the respect it deserves',
      },
    },
    {
      name: 'The Photo Album Afternoon',
      background: [
        'comfortable living room sofa with worn leather or well-loved fabric, side table with tea service, photo album spread open on laps, reading lamp providing focused light, bookshelves behind, afternoon quiet',
        'sun room or conservatory with wicker furniture and cushions, old photo boxes open on table spilling loose prints, afternoon sun through glass panels, indoor plants creating green frame, peaceful organized nostalgia',
        'bedroom window seat with cushions, box of photos and mementos on the seat between them, view of the neighborhood through window, afternoon light creating warm intimate reading-nook atmosphere',
      ],
      lighting: [
        'afternoon window light at 5200K from camera-left supplemented by warm reading lamp at 3000K focused on the album, dual-temperature creating domestic comfort, warm lamp on faces with cool window fill, gentle 2:1 ratio ideal for mature skin',
        'conservatory glass panels providing bright even daylight at 5400K from above and sides, supplemented by warm indoor ambient, plants filtering some light creating soft green-tinted areas, bright and gentle',
        'window seat natural light at 5200K from behind and side, creating gentle wrap illumination on faces lit from the window, afternoon light warm enough to flatter, minimal shadow from multi-directional window exposure at 1.5:1',
      ],
      shadows: [
        'reading lamp and window creating gentle dual-direction shadow, album pages casting slight shadow on hands from lamp angle, sofa fabric absorbing rather than bouncing, warm and soft at 2:1, forgiving domestic shadow',
        'conservatory bright daylight from glass panels creating very soft near-flat illumination, gentle gradient shadow only, plants adding organic shadow pattern at edges, minimal shadow on subjects, bright and open',
        'window-seat multi-directional window light creating near-flat illumination, very gentle shadow under chin from overhead window angle, warm and open with minimal shadow modeling, intimate and soft at 1.5:1',
      ],
      colors: [
        'living room afternoon — worn leather sofa warm brown, tea service china white and blue, photo album cover and page cream, reading lamp brass and warm, bookshelf spine colors, carpet or rug tones, warm domestic palette, aged photo print colors visible on album pages',
        'conservatory light — wicker natural tan, cushion fabric in comfortable patterns, loose photo prints showing various eras of color (black-and-white, 70s warm, 80s bright, current), plant greens, glass and light, warm organized nostalgia palette',
        'window seat intimate — cushion fabric warm, photo box worn cardboard, loose mementos in various materials and colors (letters, tickets, dried flowers, photos), window view greens and sky, warm intimate palette of saved memories',
      ],
      bokeh: [
        'sharp at f/4.5, album page photos visible as actual photos (small but identifiable as images with faces and scenes), bookshelf titles partially legible, tea service pattern detailed, reading lamp hardware visible, memory-context fully rendered',
        'full scene sharpness at f/4.5, loose photo prints individually visible as distinct images, photo box wear and labels visible, conservatory plant species identifiable, wicker furniture weave pattern detailed',
        'moderate depth at f/4, mementos individually identifiable (letter handwriting style visible, ticket text partially legible, pressed flower species recognizable), window view detailed, cushion fabric pattern rendered',
      ],
      expression: [
        'memory recognition — both subjects with the specific expression of seeing a forgotten photo: eyebrows lifting (frontalis at 20%), mouth opening slightly in surprise and delight, one pointing at the image, then both transitioning to warm nostalgic smiles, eyes bright with remembered joy',
        'telling the story — one subject with animated storytelling expression describing what was happening when the photo was taken, other listening with warm smile and occasional correcting interjection, both with decades of shared memory visible in how they look at each other and at the photos',
        'quiet emotional moment — one subject holding a particular photo with slightly trembling hands, eyes bright with emotion (not tears but the brightness of deep feeling), other watching their partner\'s face with tender protective awareness, knowing exactly which photo and why, shared emotional weight',
      ],
      pose: [
        'side by side on sofa, photo album spread across connected laps, one subject\'s arm behind the other on sofa back, heads tilted toward each other to share the same view of the album, reading glasses if needed, bodies in comfortable familiar sofa arrangement',
        'seated in conservatory, loose photos spread between them on table, both leaned forward picking through prints, one holding a photo up to show the other, bodies in engaged archaeological-dig-through-memories positioning, heads close',
        'window seat face to face, memento box between them, one subject carefully unfolding an old letter while other watches, intimate domestic archive moment, cross-legged or comfortably curled, bodies creating enclosed private space around the box of memories',
      ],
      action: [
        'one subject holding up a photo from decades ago next to their own face for comparison, other looking between the old photo and the current face with amused evaluative expression, the passage-of-time game played with humor and affection',
        'both sorting photos into chronological piles on the table, collaborative organization of shared history, one holding up a mystery photo with questioning expression (when was this?), other squinting and trying to remember, detective work on their own past',
        'one subject carefully returning a fragile item to the memento box after showing it — old concert ticket, pressed flower, child\'s first drawing — handling it with reverence, other watching the careful replacement with shared understanding of the object\'s significance',
      ],
      retouching: [
        'PRESERVE EVERYTHING — age spots on hands handling photos, reading glasses reflection, silver hair, every line on faces that match the progression visible in the album photos they\'re reviewing, the living evidence of the story the album tells, remove absolutely nothing permanent',
        'honor the present faces — keep all character marks that distinguish these faces from the ones in the photos they\'re examining, maintain natural indoor skin, glasses if used for reading, comfortable domestic appearance fully authentic, no anti-aging of any kind',
        'mature portrait truth — maintain all permanent features, keep emotion-reddened eyes and nose if photos trigger feeling, preserve natural skin response to afternoon indoor light, remove only accidental marks (tea spill on clothes, dust on glasses lens), honor every year',
      ],
      styling: {
        subtle: 'afternoon-at-home actual — what they\'re wearing on a regular afternoon (comfortable cardigan, reading glasses, well-loved slippers), zero styled for the camera, authentic domestic-afternoon appearance, the real clothes of a real afternoon sorting through a real life',
        balanced: 'comfortable quality domestic — clean pressed casual clothes in classic colors (navy, cream, soft gray), quality slippers or comfortable shoes, cherished daily jewelry (worn wedding band, simple chain), reading glasses if used, tidy hair, light grooming, the couple who maintains daily comfort with quiet quality',
        intense: 'anniversary afternoon dressed — nicer-than-daily for the occasion of reviewing their life together (quality wool sweater or silk blouse, pressed trousers or elegant skirt, meaningful jewelry including anniversary gifts visible), styled hair, light refined makeup, the couple treating the album review as a special anniversary ritual worthy of making an effort',
      },
    },
    {
      name: 'The Bench Where They Met',
      background: [
        'specific park bench with personal significance, mature trees overhead, path curving away in both directions, other park-goers in far distance, the bench slightly worn in the spots where decades of sitting has smoothed the wood, seasonal context (any season appropriate)',
        'waterfront bench overlooking harbor or marina, boats moored at dock, seagulls, salt air, the view they fell in love watching, bench with small dedicated plaque barely legible from weather, maritime atmosphere',
        'campus quad bench near an institution where they met, brick buildings with ivy, lawn with shade trees, students or people in far distance (showing time has passed but the place persists), autumn afternoon for peak nostalgic atmosphere',
      ],
      lighting: [
        'afternoon sun filtering through tree canopy at 4800K, dappled pattern on bench and subjects, warm and gentle park light, tree shade providing natural diffusion, very flattering for mature skin at 2:1 ratio',
        'overcast coastal light at 5800K with harbor water providing bright reflected fill, even and gentle, maritime haze slightly diffusing all light, soft and atmospheric, no harsh shadows on mature features',
        'autumn afternoon at 4500K with golden leaf canopy overhead, warm light through turning leaves creating amber-tinted illumination, classic autumn-warm on skin, campus architecture providing warm stone bounce',
      ],
      shadows: [
        'tree canopy dappled shadow pattern, gentle and warm, bench partially shaded partially sunlit, subjects in comfortable mixed light, shadow tones warm from leaf canopy, very soft and forgiving at 2:1',
        'overcast near-flat shadow, harbor water providing upward fill reducing any shadow under chin, maritime even light with minimal modeling, gentle and atmospheric, most forgiving lighting possible',
        'autumn-filtered warm shadows through golden canopy, gentle leaf-pattern dappled shadow, warm amber tone in all shadow areas, campus buildings providing warm stone bounce fill, romantic and gentle',
      ],
      colors: [
        'park seasonal — tree canopy greens (or autumnal gold-red), bench warm weathered wood or green-painted, path gravel tan or stone gray, grass green, flower beds seasonal colors, warm natural skin in filtered park light',
        'harbor maritime — water deep blue-gray, boat hull colors (white, navy, red), dock wood weathered gray, bench paint weathered by salt, sky and water palette, seagull white, maritime grays and blues with warm skin tones',
        'campus autumn — brick warm red-brown, ivy turning from green to gold, lawn still green, canopy gold-amber-red spectacular, bench weathered wood, path worn stone, warm autumn palette at peak color with golden skin tones',
      ],
      bokeh: [
        'sharp at f/5, park scene with people in distance identifiable as figures, tree bark texture visible, bench wear patterns detailed, path curve showing environment, full meaningful-place context rendered',
        'full scene sharpness at f/5, harbor boats individually identifiable, dock structure detailed, bench plaque visible (even if text too small to read), water surface texture rendered, the view they know by heart fully detailed',
        'no bokeh at f/5, campus buildings identifiable, autumn tree canopy color spectrum visible, bench specific details rendered, quad lawn and path showing the geography of where they met, students or people providing temporal context',
      ],
      expression: [
        'return-to-origin emotion — both subjects with expressions mixing nostalgia and present contentment, gentle smiles with slight emotion brightness in eyes, looking at each other with the specific warmth of two people revisiting where they began, familiar joy layered with time',
        'bench-sitting comfort — both subjects with relaxed comfortable expressions from decades of sharing this bench, gentle unfocused smiles, eyes watching the world go by or watching each other with zero urgency, the expression of people who have all the time because they already have each other',
        'remembering-aloud — one subject with animated recounting expression (this is where you sat, and I was standing there), the other with amused correcting expression (no, you were sitting and I walked up), the affectionate argument about origin-story details visible in both expressions',
      ],
      pose: [
        'seated on the specific bench in their usual spots (they each have a side), bodies naturally leaned toward center, one subject\'s hand over the other\'s on the bench between them, practiced bench-sitting posture developed over countless visits',
        'one subject already seated on bench, other approaching from the path as if reenacting the first meeting, seated subject looking up with recognition expression, arriving subject with that-was-then-this-is-now smile, restaging their origin',
        'both seated, one subject\'s head on other\'s shoulder, both looking out at the view from their bench, comfortable silence pose, bodies settled into familiar bench positions, the specific way they sit here',
      ],
      action: [
        'both subjects reading the bench dedication plaque together (if waterfront version), one tracing the letters with finger, other reading aloud, or both looking at the specific spot on the bench where the wood is worn from their decades of sitting',
        'one subject pointing to a spot nearby and telling the story of the first meeting, other listening to the well-known story with patient fond amusement (they\'ve heard this many times but still enjoy the telling), origin-story recounting at the origin',
        'sharing a simple snack on the bench — sandwiches from a bag, or an ice cream from a nearby vendor — the simple pleasure of sitting together at their bench with food, as they have done hundreds of times, ordinary ritual at extraordinary location',
      ],
      retouching: [
        'PRESERVE EVERY YEAR — these faces have changed since they first sat on this bench, and every change is part of the story, keep all character lines, age spots, silver hair, the evidence of time passing while this bench and this love remained constant, remove nothing permanent',
        'honor the passage — maintain all mature features as evidence of the years between first sitting here and now, keep weather effects on skin (wind-flush, cold-red nose), maintain natural aged hands holding each other, bright eyes enhanced if cloudiness dims them',
        'authentic bench return — preserve every mark of time, maintain natural outdoor skin in seasonal light, keep comfortable-domestic grooming as evidence of intimacy (they don\'t need to dress up for each other at this bench), remove only accidental food marks from bench snacking',
      ],
      styling: {
        subtle: 'bench-visit practical — whatever they wear for a walk to their bench (comfortable walking shoes, everyday jacket, scarf if cold), no special preparation because this is a regular journey not a special occasion, the clothes of a Tuesday-afternoon bench visit, authentic and unremarkable',
        balanced: 'meaningful return — slightly more considered than daily for the significance of the visit (quality walking jacket, good scarf, comfortable quality shoes), wedding ring prominently on bench-touching hand, simple meaningful jewelry, hair naturally neat, light grooming, the couple marking the return with quiet effort',
        intense: 'anniversary pilgrimage — dressed for the anniversary bench visit as a milestone ritual (quality coat or jacket, elegant layers, polished comfortable shoes), meaningful anniversary jewelry visible, styled hair, refined age-appropriate makeup, the couple treating their annual bench return as the ceremony it has become for them',
      },
    },
    {
      name: 'The Toast to Us',
      background: [
        'dining table set for two with their best china, crystal wine glasses, candles lit, small floral arrangement, their dining room with familiar furniture and art on walls, intimate anniversary dinner at home',
        'restaurant corner table with white linen, quality stemware with red wine, single rose in slim vase, other diners at comfortable distance, warm ambient restaurant with visible character (not generic chain), their anniversary tradition restaurant',
        'garden table at dusk with outdoor candles lit, wine decanted, their garden visible around them in evening light, string lights or lanterns providing warm ambient, comfortable outdoor dining setup they built together',
      ],
      lighting: [
        'candle-lit from table center at 2500K creating warm upward fill on both faces, supplemented by dining room pendant at 3000K overhead, mixed warm sources creating intimate celebration atmosphere, gentle 2:1 ratio, flattering for mature features',
        'restaurant table candle at 2400K plus overhead warm spot at 3200K on their table, ambient restaurant warmth from bar and other tables, warm multi-source at 2:1, traditional anniversary-dinner lighting they know well',
        'garden candle and lantern at 2600K with twilight sky providing cool fill from above at 6000K, string lights adding warm point-sources, warm-cool transition of outdoor evening dining, gentle 2.5:1, atmospheric and forgiving',
      ],
      shadows: [
        'candle uplight creating warm shadow above features (under brow, above cheekbone), pendant adding gentle downlight balancing the candle direction, no harsh shadows in combined candle-and-pendant warmth, flattering and intimate',
        'restaurant warm multi-source creating very gentle shadows from several directions, table candle providing warm fill under chin, overhead spot providing gentle key, soft and comfortable for intimate dining, well-designed restaurant lighting',
        'garden candlelight creating warm low-angle shadow, twilight overhead fill keeping shadow areas open with cool tone, string lights providing warm fill from multiple directions, outdoor evening shadow gradually deepening as sky darkens',
      ],
      colors: [
        'home anniversary — best china pattern (blue-white, gold-rim, or colorful depending on their taste), crystal glass catching candlelight in prismatic reflections, candle flame warm, floral arrangement seasonal colors, their art and furniture providing personal color context, wine red in glass',
        'restaurant traditional — white linen bright, wine deep red catching light, rose red single stem, warm wood or upholstered restaurant interior, ambient warm throughout, crystal stemware reflecting warm points, classic anniversary-dinner palette',
        'garden evening — candle and lantern amber warmth, garden greens transitioning to evening darkness, wine red in decanter and glass, table setting against garden backdrop, twilight sky gradient from warm to deep blue, outdoor celebration palette',
      ],
      bokeh: [
        'sharp at f/4, china pattern identifiable, family art and photos on walls visible, dining room personality fully rendered, candle flame and glass reflections detailed, their home context important to the anniversary story',
        'moderate depth at f/4.5, restaurant character visible (art, architecture, bar area), other diners present as context, wine label partially legible, rose petal texture visible, stemware brilliance detailed',
        'no bokeh at f/4.5, garden visible in evening light with recognizable plantings, string lights individually rendered (not blown circles), wine decanter detail visible, their outdoor space fully documented as anniversary setting',
      ],
      expression: [
        'anniversary toast — both subjects raising glasses with warm smiles, not full Duchenne but deep warm genuine smile of two people who know exactly what they\'re toasting, eyes meeting over the glass rims with accumulated years of meaning in the gaze, crow\'s feet from a lifetime of this exact smile at this annual occasion',
        'across-table tenderness — one subject reaching across to hold other\'s hand beside the plate, gentle squeeze visible, both with soft emotional expressions, one might have slightly bright eyes from the significance of another year, the other steady and warm with reassuring familiar gaze',
        'anniversary laughter — both subjects laughing about something from their year together, genuine unforced mid-story laughter, one subject with napkin to mouth catching food or wine, other with full laugh head back, the easy comedy of two people who still find each other funny after decades',
      ],
      pose: [
        'seated across from each other at the table, both leaning forward slightly with elbows near table edge, wine glasses held at toast-height between them, faces close over the short distance of a table for two, intimate dinner positioning',
        'one subject reaching across the restaurant table to hold the other\'s hand, wine glasses paused mid-meal, upper bodies leaned toward each other over the linen, the classic anniversary-dinner lean across the table, waiter carefully excluded from their moment',
        'side by side at garden table (not across), chairs turned toward each other, one subject\'s hand on other\'s knee under the table, wine glasses in free hands, bodies close in outdoor evening positioning, facing the garden they built together',
      ],
      action: [
        'clinking glasses in the anniversary toast, crystal stemware touching with careful precision, both looking at each other over the clink rather than at the glasses, the practiced toast ritual of two people who have done this every year, wine catching candlelight through the glass',
        'one subject presenting a small gift box across the restaurant table, recipient with hands to mouth in genuine surprise (even after decades, the gift still surprises), the annual anniversary-gift exchange moment, anticipation visible in giver\'s expression',
        'both subjects reading through an old anniversary card from years past that one has saved and brought to dinner, heads close together reading the handwriting, smiling at what was written then with the perspective of now, memory-artifact in the present celebration',
      ],
      retouching: [
        'PRESERVE ALL — keep candle-warm flush on mature faces, maintain all character lines enhanced by warm low-angle candlelight, keep emotion-bright eyes, silver hair catching flame reflections, the faces of two people who have earned every line at every anniversary dinner, remove nothing permanent, add catchlight in eyes if dim candlelight lacks it',
        'honor the celebration — keep natural wine-warm flush, maintain all age features as marks of the years being celebrated, preserve natural response to emotional toasts (bright eyes, slight nostril flare), keep hands with wedding bands prominent and honestly aged',
        'mature celebration portrait — preserve all permanent character, keep the warm candlelight quality on skin as atmosphere, maintain emotion evidence on both faces, brighten eyes if age reduces sparkle, add catchlight from candle flame if not naturally present, remove only accidental food/wine marks',
      ],
      styling: {
        subtle: 'home anniversary simple — their comfortable nice-at-home clothes (clean pressed shirt, comfortable dress or blouse), slippers or comfortable shoes at home, wedding band and one meaningful piece of jewelry, hair neat from a regular day, the appearance of two people celebrating quietly at home in daily comfort',
        balanced: 'anniversary-dinner dressed — classic quality outfit for the occasion (tailored jacket or elegant blouse, pressed trousers or dress, quality shoes), meaningful jewelry including wedding band and anniversary pieces, hair styled for the evening, refined age-appropriate makeup, the couple who dresses their anniversary with the respect it deserves',
        intense: 'milestone anniversary celebration — their finest evening wear (tailored suit or elegant cocktail dress, polished shoes, best accessories), significant jewelry collection worn together (wedding band, engagement ring, anniversary gifts through the years), professionally styled hair, refined makeup with classic elegance, the couple whose milestone dinner is worthy of the years it honors',
      },
    },
  ],
  // =========================================================================
  // DEFAULT — Versatile everyday couple moments, universal contexts
  // =========================================================================
  DEFAULT: [
    {
      name: 'The Coffee Shop Corner',
      background: [
        'neighborhood coffee shop with exposed brick wall, reclaimed wood tables, chalkboard menu overhead, barista station visible with espresso machine and ceramic mugs, morning crowd at other tables',
        'minimalist Scandinavian-style cafe with white walls, light ash furniture, single potted monstera plant, large window with condensation from temperature difference, pastry display case nearby',
        'vintage-style cafe with mismatched furniture, book exchange shelf on the wall, local art for sale, tin ceiling tiles, worn mosaic floor, community notice board near entrance',
      ],
      lighting: [
        'large window morning light from camera-left at 5400K, supplemented by warm Edison pendant bulbs at 2800K over tables, espresso machine steam catching window light, dual warm-cool source cafe lighting',
        'bright window daylight diffused through condensation at 5600K creating soft even wash, minimal supplemental lighting in Scandinavian design, clean and bright with very subtle warm pendant accent at 3500K',
        'vintage cafe mixed lighting — tin ceiling reflecting warm pendant light at 3000K, window light varying by table position at 5200K, warm overall with character from multiple small sources, inviting and layered',
      ],
      shadows: [
        'window-side direction creating gentle shadow camera-right, warm Edison fill reducing ratio to 2:1, brick wall providing warm bounce, espresso steam diffusing shadow edges in nearby areas',
        'condensation-diffused window light creating very soft shadows, near-flat illumination, subtle modeling from overhead pendant, minimal shadow with clean Scandinavian brightness, ratio 1.5:1',
        'vintage multi-source shadows from various pendants and window, complex but gentle, warm throughout, no dominant shadow direction, inviting layered lighting with character',
      ],
      colors: [
        'coffee shop earth tones — exposed brick warm red-brown, reclaimed wood honey, chalkboard black with chalk white and colored writing, ceramic mug glazes, coffee brown tones, warm morning palette',
        'Scandinavian clean palette — white and ash blonde wood, monstera deep green, condensation silver on glass, pastry warm tones (golden croissant, dark chocolate), minimal and fresh',
        'vintage eclectic — mismatched furniture in various painted and natural wood tones, art colors on wall, mosaic floor pattern, tin ceiling reflective warm, book spine rainbow on exchange shelf, warm and collected',
      ],
      bokeh: [
        'sharp at f/5.6, brick wall texture visible, chalkboard text legible, espresso machine detail rendered, barista area activity identifiable, other patrons as contextual background',
        'full sharpness at f/5.6, condensation droplet patterns on window visible, monstera leaf detail rendered, pastry display items identifiable, ash wood grain texture clear',
        'no bokeh at f/5.6, mosaic floor pattern visible, art on walls identifiable, tin ceiling tile pattern rendered, book exchange titles partially legible, notice board items distinct',
      ],
      expression: [
        'morning coffee ritual — both subjects with soft just-waking smiles, gentle orbicularis oculi engagement over first-sip warmth, one subject with eyes closed inhaling coffee aroma (nasal flare from deep breath), other watching with tender early-morning-you expression',
        'coffee-fueled conversation — one subject with animated storytelling expression (raised brows, wide eyes, mouth open mid-sentence), other with reactive listening face — tilted head, slight skeptical squinch, about to interject with a correction or punchline',
        'quiet working parallel — both subjects with focused relaxed expressions, one reading and one writing or typing, occasional glances at each other with micro-smiles of contentment at shared space, independent-together comfort visible in relaxed jaw and soft eyes',
      ],
      pose: [
        'across a small table, both hands wrapped around warm mugs, leaning forward, faces 40cm apart over the table center, one subject\'s foot hooked around the other\'s ankle under the table, intimate small-table positioning',
        'side by side on a cafe bench against the wall, bodies touching from shoulder to hip, one subject curled with legs pulled up on the bench, other sitting normally with arm around the tucked subject, shared bench intimacy',
        'one subject at the table with laptop, other returning from the counter with two fresh cups, handing one over while bending to kiss the top of the seated subject\'s head, mid-delivery care gesture, shot from the side',
      ],
      action: [
        'both subjects sharing a single pastry from a plate between them, taking turns breaking off pieces, fingers occasionally meeting over the shared food, crumbs on the table between them, small daily communion',
        'one subject reading something on their phone and angling the screen to show the other, both leaning in to see the small screen, one pointing at a detail, shared digital consumption requiring physical closeness',
        'one subject reaching across the table to wipe a bit of foam from the other\'s upper lip with a thumb, casual intimate grooming gesture with zero self-consciousness, receiving subject with eyes-closed-into-the-touch trust',
      ],
      retouching: [
        'preserve morning cafe skin — minimal morning grooming visible, slight puffiness from sleep, natural unfiltered skin under mixed cafe lighting, coffee warmth flush beginning, authentic everyday morning appearance',
        'maintain working-in-cafe appearance — natural indoor skin without makeup or with minimal, screen-light reflection in glasses if present, comfortable-clothes-and-real-skin casual cafe state',
        'keep genuine daily-life skin texture — visible pores under cafe lighting, natural skin condition of a regular day, not a special occasion, comfortable and unselfconscious, real skin in real light',
      ],
      styling: {
        subtle: 'morning cafe basics — comfortable everyday clothes, no special effort, hair in morning state, no jewelry beyond watch, bare-face or minimal, the authentic appearance of people who walked to the corner coffee shop in whatever they had on',
        balanced: 'polished weekend coffee — quality casual top or sweater, clean jeans or casual trousers, simple clean sneakers or boots, minimal jewelry (small earrings, simple chain), hair simply styled, light natural makeup or groomed face, the couple with effortless weekend ease',
        intense: 'curated cafe-culture couple — premium casual separates in refined neutral tones, quality leather goods on the table beside them, designer frames or quality sunglasses pushed up, statement minimal jewelry (geometric earrings, quality watch), styled hair that looks effortless, perfected natural makeup with dewy skin and defined brow, the couple other cafe patrons notice',
      },
    },
    {
      name: 'The Park Bench Autumn',
      background: [
        'city park in peak autumn color, mature maple and oak trees in full red-orange-gold display, fallen leaves covering the path and bench area, park lamp post in wrought iron, distant pond reflecting autumn canopy',
        'botanical garden in autumn, gravel path between specimen trees with identification plaques, wooden bench under a ginkgo tree raining golden fan-shaped leaves, greenhouse glass visible in background',
        'riverside park with changing trees on both banks, pedestrian bridge visible upstream, park bench facing the water, fallen leaves floating on river surface, overcast sky creating even soft light',
      ],
      lighting: [
        'overcast autumn light at 6000K providing even soft illumination, warm tones coming from reflected autumn foliage bounce rather than sun, fallen leaves on ground reflecting warm amber upward onto subjects',
        'filtered light through ginkgo canopy at 5500K with golden leaf transmission adding warm tint, gravel path reflecting bright fill from below, greenhouse glass adding occasional bright reflection accent',
        'heavy overcast at 6500K creating flat even light, water surface reflecting the bright overcast sky providing additional fill from low angle, autumn warm tones entirely from foliage color rather than light temperature',
      ],
      shadows: [
        'overcast diffused light creating very soft shadows with warm amber tone from leaf-bounce fill, bench slats casting gentle parallel shadow lines on ground, minimal shadow direction from even sky',
        'filtered ginkgo canopy creating dappled golden shadow pattern on gravel path, greenhouse glass adding occasional bright accent without shadow, soft and botanical',
        'flat overcast eliminating almost all shadow, water surface reflection providing low-angle fill further reducing shadow, near-shadowless contemplative autumn atmosphere',
      ],
      colors: [
        'peak autumn palette — maple red, oak orange-brown, birch gold, evergreen contrast dark green, fallen leaf carpet in amber-orange, wrought iron lamp black, pond reflecting all autumn colors, warm and rich',
        'botanical autumn — ginkgo pure golden yellow against still-green specimens, gravel path warm gray, identification plaque brass-green, greenhouse glass white-gray, selective autumn color against green holdouts',
        'riverside muted autumn — changing tree palette of rust and amber, river dark blue-gray, floating leaf gold on dark water, bridge iron gray, overcast sky pearl-white, softer more contemplative autumn palette',
      ],
      bokeh: [
        'sharp at f/7.1, individual maple leaf shapes visible in canopy, fallen leaf carpet texture rendered, lamp post ironwork detailed, pond surface showing reflection of trees, path leaves individual pieces',
        'full sharpness at f/6.3, ginkgo fan-shaped leaves individually rendered (key identifier), gravel individual stones visible, identification plaque text legible, greenhouse structure detailed in background',
        'no bokeh at f/7.1, river surface texture visible, floating leaves distinct, bridge structural detail rendered, both banks\' trees detailed, overcast cloud texture visible',
      ],
      expression: [
        'autumn contemplation — both subjects with reflective soft expressions, gentle closed-lip smiles, eyes scanning the autumn display with appreciation, occasional meeting gaze with warm knowing look that says we notice the same things, seasonal wonder shared quietly',
        'leaf-fall playfulness — both subjects with bright surprised-delighted reactions to a gust of falling leaves, eyes wide with childlike wonder, mouths open in small gasps of delight, Duchenne engagement from spontaneous nature moments',
        'cold-weather coziness — both subjects with slightly scrunched faces from autumn chill (nasalis and levator labii superioris from cold), smiles persisting through the shivers, cheeks and noses reddened from temperature, finding warmth in proximity',
      ],
      pose: [
        'seated on park bench, one subject turned sideways with legs pulled up on bench, other sitting normally, turned subject leaning against the other\'s shoulder, both enclosed by autumn canopy, shot from path level showing leaf carpet in foreground',
        'walking arm-in-arm through falling ginkgo leaves on the gravel path, stride synchronized, one subject reaching up to catch a falling leaf with free hand, matched autumn pace, shot from ahead with golden leaf rain around them',
        'sitting on riverside bench facing the water, close together with blanket or large scarf shared across both laps, one subject\'s head on the other\'s shoulder, both watching the river carry autumn leaves downstream',
      ],
      action: [
        'one subject tossing a handful of fallen leaves over both of them in a playful shower, leaves catching the light as they scatter, other subject laughing with arms up in mock defense, leaf confetti moment',
        'both subjects crouching to examine a particularly beautiful fallen leaf, holding it between them by the stem, admiring the color gradation together, small shared nature appreciation, heads close',
        'one subject wrapping the shared scarf tighter around both of them on the bench, pulling the other closer in the process, cocooning gesture against the cold, practical intimacy of shared warmth',
      ],
      retouching: [
        'preserve autumn skin — cold-reddened nose and cheeks, slightly dry autumn-air skin, wind-tousled hair with leaf fragments, natural unfiltered outdoor skin in seasonal conditions, honest autumn portrait',
        'maintain outdoor walk appearance — cold-flushed ears and fingertips, wind-mussed hair, natural skin reaction to cool temperatures, possible runny nose from cold air (real detail), authentic autumn outing',
        'keep riverside cold exposure — wind-reddened skin on exposed areas, slightly chapped lips from cold air, runny eyes from wind, cold-weather skin texture at its most honest, preserved with zero intervention',
      ],
      styling: {
        subtle: 'autumn walk basics — warm jacket or fleece, comfortable jeans, walking shoes or boots, knit hat or nothing, no jewelry beyond simple band, natural wind-blown appearance, pure functional cold-weather outdoor clothing',
        balanced: 'refined autumn layering — quality wool coat or tailored puffer, cashmere scarf, fitted dark jeans, leather ankle boots, simple gold jewelry visible at collar (pendant, small hoops), leather gloves, natural makeup with warm autumn tones, styled hair partly under hat',
        intense: 'editorial autumn couple — premium overcoat in rich autumn color (camel, burgundy, forest green), coordinated luxury scarf and gloves, quality leather boots with visible craftsmanship, statement ring and watch catching autumn light, hair salon-styled to survive wind, sophisticated natural makeup with berry lip and warm bronze cheek, the couple that makes autumn in the park look like a campaign',
      },
    },
    {
      name: 'The Laundromat Wait',
      background: [
        'neighborhood laundromat with rows of front-loading machines, fluorescent overhead, folding table in center, vending machine against one wall, small mounted TV showing news, linoleum floor, basket of clothes between subjects',
        'laundromat at night — warm interior light against dark windows showing street reflections, one dryer spinning with colorful clothes visible through the porthole, plastic chairs along the window wall, detergent smell suggested by product on folding table',
        'coin-op laundry in a converted space with original decorative tile floor, large plate-glass window to the street, bench seating with magazine scatter, ceiling fans slowly rotating, community bulletin board',
      ],
      lighting: [
        'overhead fluorescent at 6000K providing even harsh illumination, vending machine internal glow adding cool white accent, front-loader porthole light creating small warm accent on nearby subjects, practical institutional lighting',
        'fluorescent overhead at 5500K against dark night windows creating interior fishbowl effect, dryer porthole casting warm rotating light accent, street light through window adding orange accent from outside, night-laundromat atmosphere',
        'large plate-glass window providing natural daylight at 5400K supplemented by overhead fluorescent at 5500K, mixed sources creating slightly over-lit practical space, ceiling fan creating slow-moving shadow cycle on floor',
      ],
      shadows: [
        'overhead fluorescent casting flat even downward shadow, vending machine creating dark shadow zone beside it, front-loader porthole light adding small warm shadow accent, institutional and unflattering',
        'night fluorescent creating interior-only shadows against dark window reflections, dryer porthole rotating light casting slow-moving warm shadow accent, street light through window adding long orange shadow angle',
        'mixed window daylight and overhead fluorescent creating dual shadow directions, ceiling fan casting slow-moving circular shadow cycle on floor, over-lit quality minimizing shadow depth',
      ],
      colors: [
        'laundromat institutional — white machines, linoleum beige or speckled, fluorescent-lit neutral, vending machine vivid product colors, basket clothes adding personal color, folding table laminate surface, practical and unadorned',
        'night laundromat — dark window reflections doubling interior, spinning clothes in dryer creating color wheel through porthole, street-light orange through glass, detergent packaging colors, nocturnal institutional palette',
        'converted space character — original decorative tile in period colors (black-white, or terracotta-cream pattern), plate-glass window showing street life, magazine cover colors, bulletin board eclectic, more character than typical laundromat',
      ],
      bokeh: [
        'sharp at f/5, machine control panels legible, vending machine products identifiable, TV screen content visible, linoleum pattern rendered, clothes basket contents partially visible',
        'full sharpness at f/4.5, dryer porthole spinning clothes creating motion blur within sharp frame, window street reflection detailed, detergent label legible, night exterior visible through glass',
        'no bokeh at f/5.6, decorative tile pattern fully rendered, street view through plate glass detailed, magazine cover images identifiable, bulletin board items distinct, ceiling fan blade detail visible',
      ],
      expression: [
        'laundromat intimacy — both subjects with soft unguarded expressions of people in a completely un-romantic setting finding romance, gentle smiles of shared mundanity made tender by proximity, relaxed jaw and brow of two people comfortable enough to do boring things together',
        'waiting-game humor — both subjects with exaggerated boredom expressions that become funny — one with dramatically slumped posture and heavy-lidded eyes, other watching the first with amused affection, the comedy of shared waiting',
        'late-night tiredness — both subjects with genuine fatigue visible in drooping eyelids and slack facial muscles, but persistent gentle smiles when looking at each other, the tenderness of people too tired to perform but still choosing to be kind, mentalis occasionally trembling with yawns',
      ],
      pose: [
        'sitting in laundromat chairs facing each other with the laundry basket on the floor between them, folding clothes from the basket into separate piles, legs extended with feet nearly touching, casual mirrored folding-session positioning',
        'one subject sitting on the folding table swinging legs, other leaning against a washer facing them, the washer vibrating slightly visible in the leaner\'s posture, easy conversation across the small space',
        'sitting side by side on the bench, one subject\'s head on the other\'s lap reading a magazine, reclining subject holding the magazine up, other subject absentmindedly stroking the reader\'s hair while watching the ceiling fan, idle loving touch',
      ],
      action: [
        'both subjects folding a bedsheet together — each holding two corners, stepping toward each other for each fold, the sheet bringing them closer with each step until they meet in the middle with the folded sheet between them, domestic dance',
        'one subject tossing a balled-up sock at the other as a joke, receiving subject catching it against their chest with mock offense, then throwing one back, escalating sock-ball fight across the laundromat, reclaimed playfulness from chores',
        'one subject reading a magazine horoscope aloud to the other with exaggerated dramatic delivery, reader with animated storytelling expression, listener with skeptical-but-amused crossed-arms posture and raised-eyebrow reaction, shared mundane entertainment',
      ],
      retouching: [
        'preserve laundromat-run skin — no makeup for chores, comfortable old clothes, laundry-day minimal grooming, fluorescent light revealing every natural skin detail, the most honest everyday appearance possible, preserved completely',
        'maintain night laundromat reality — tired eyes, no-effort grooming, comfortable worn-in clothing, natural skin under harsh fluorescent, the beauty of people at their most unglamorous and comfortable',
        'keep absolute laundry-day authenticity — unbrushed hair, yesterday\'s clothes, bare minimum public appearance, natural skin in unforgiving lighting, the ultimate intimate trust of letting someone see you at your least curated',
      ],
      styling: {
        subtle: 'laundry-day minimum — oldest comfortable clothes, slides or flip-flops, no jewelry, unbrushed hair barely managed, zero grooming effort, the clothes that might themselves go in the next load, pure domestic errand chic',
        balanced: 'put-together errand run — casual but clean outfit (fitted joggers or jeans with quality tee), comfortable clean sneakers, simple watch, hair at least brushed, the minimum viable going-out-in-public look that still has dignity',
        intense: 'laundromat editorial — ironically elevated laundry-day look (vintage band tee tucked into high-waist jeans, quality casual jacket), clean retro sneakers, minimal cool jewelry (chain, small hoops), effortlessly styled messy hair, the couple that makes a laundromat look like an indie film set without trying (or looking like they tried)',
      },
    },
    {
      name: 'The Home Movie Night',
      background: [
        'living room with TV casting blue glow on everything, sofa with scattered throw pillows and a fleece blanket, coffee table with popcorn bowl and two glasses, remote controls, shoes kicked off on the floor',
        'bedroom movie setup — laptop on the bed propped against pillows, duvet pulled up to waist level, bedside table with water glasses and phone charging, curtains drawn for darkness, fairy lights on headboard for ambient',
        'projector home cinema — white wall serving as screen with film image projected, floor-level seating with large cushions and throw blankets, popcorn in a large bowl between the cushion seats, side table with drinks',
      ],
      lighting: [
        'TV screen glow as primary light source at variable color temperature (shifts with on-screen content), casting blue-white shifting light on subjects, ambient living room light off, very low overall with screen as sole source',
        'laptop screen glow at 6500K from below-center of the bed, fairy lights on headboard at 2800K providing warm ambient points, mixed cool-main and warm-accent, intimate bedroom viewing lighting',
        'projector beam passing over subjects\' heads from behind, projected image providing variable front-wash light on subjects from the wall reflection, overall dim with moving light quality, cinematic viewing environment',
      ],
      shadows: [
        'screen light creating forward-shadow behind subjects on sofa cushions, faces lit primarily from front-below by screen, ratio 5:1 in dim room, shadow side of faces nearly lost in darkness, dramatic domestic lighting',
        'laptop screen underlighting on faces creating upward shadow (under-chin lit, forehead in shadow), fairy light warm points adding overhead accent, reversed domestic portrait lighting, intimate and unusual',
        'projected image reflected off wall creating variable front-light, subjects\' shadows cast on wall when they sit up (part of the projected image), ambient dim with projected content as variable color-temperature source',
      ],
      colors: [
        'TV blue-white dominant with content-variable color shifts, sofa and blanket in muted tones visible in screen light, popcorn warm yellow-white, glass reflections catching screen colors, dark room with single lit zone',
        'laptop screen cool blue on skin, fairy light warm amber points creating bokeh accent (from camera\'s perspective of the scene), duvet and pillow whites catching both sources, bedside table items in shadow, cool-warm dual palette',
        'projected movie colors reflected onto subjects — if warm-toned movie, warm light; if cool, cool light — cushion colors muted in dim room, popcorn catching projection light, immersive viewing color environment',
      ],
      bokeh: [
        'sharp at f/3.5 (very dark room), TV screen content visible, sofa pillow textures rendered, popcorn individual kernels visible in bowl, remote control buttons identifiable, kicked-off shoe detail visible',
        'full sharpness at f/3.5, laptop screen movie visible, fairy light individual bulbs as sharp points on headboard, bedside items identifiable, duvet texture rendered, charging cable visible',
        'no bokeh at f/4, projected image on wall partially visible (current movie frame), cushion fabric texture rendered, popcorn bowl contents detailed, side table drinks identifiable, projector beam visible as light cone in air',
      ],
      expression: [
        'movie absorption — both subjects with focused engaged eyes reflecting screen content, slight emotional mirroring of the film (tense during thriller, soft during romance), one occasionally glancing at the other to check their reaction, shared viewing experience visible in synchronized micro-expressions',
        'scary-movie dual reaction — one subject with genuine flinch expression (eyes squeezed, corrugator and procerus engaged, shoulders hunched), other with protective arm around the flincher while maintaining brave-but-also-scared expression (wide eyes, tight smile), shared fear as bonding',
        'post-movie discussion — both subjects turned toward each other, screen playing credits in background, animated expressions of people processing what they just watched, one with emphatic raised brows making a point, other with contemplative counter-expression, energized by shared experience',
      ],
      pose: [
        'classic movie-night configuration — one subject reclined against sofa arm, other subject lying between their legs with back against the recliner\'s chest, blanket over both, popcorn bowl balanced on the lying subject\'s stomach, maximum contact minimum effort',
        'both lying on stomachs on the bed facing the laptop, propped on elbows, feet kicked up behind them, shoulders and arms touching, faces at same height lit from below by laptop, side by side viewing position',
        'floor cushion seating — one subject sitting cross-legged, other lying with head in the sitter\'s lap, blanket pulled up to chin, sitter\'s hand absentmindedly in the recliner\'s hair, both watching the projected image, relaxed ground-level positioning',
      ],
      action: [
        'both subjects reaching into the popcorn bowl simultaneously, hands meeting among the kernels, looking at each other with amused cliche-recognition (movie trope in real life), fingers intertwining in the popcorn before one offers the other a handful',
        'one subject pulling the blanket to their side during an absorbing scene, other subject tugging it back without taking eyes off the screen, escalating blanket tug-of-war conducted entirely without eye contact, both focused on the movie',
        'one subject pausing the movie to explain a plot point to the confused other, using animated hand gestures in the dim room, the blue-white light casting their explanatory hands in dramatic shadow on the wall behind, impromptu cinema lecture',
      ],
      retouching: [
        'preserve home movie-night skin — bare-faced evening skin, slightly greasy from popcorn butter, no grooming effort, pajama or comfortable clothing, the most intimate domestic appearance, preserved in its complete unguarded honesty',
        'maintain screen-lit bedroom viewing appearance — natural bedtime skin, slightly puffy eyes from horizontal position, no makeup, comfortable state of people in their own bed, blue light on real skin, zero retouching',
        'keep genuine home viewing state — popcorn butter on fingers and chin, blanket-static hair, comfortable slouch posture, natural evening skin in dim room, the appearance of people who chose staying in and each other over going out',
      ],
      styling: {
        subtle: 'movie-night home basics — pajamas or sweats, thick socks, blanket as outwear, no jewelry, hair in whatever state it ended up, zero makeup, popcorn-butter-finger elegance, the wardrobe of people who are not leaving the couch',
        balanced: 'comfortable evening loungewear — coordinated soft pajama set or quality joggers with fitted tee, cozy socks, hair loosely tied, wedding band as sole accessory, clean comfortable state of people who plan their cozy nights',
        intense: 'aspirational movie-night — premium matching loungewear set (silk or cashmere blend), quality throw blanket as styling element, delicate necklace visible at pajama collar, hair in artful messy arrangement, good-skincare glow visible in screen light, the couple whose movie night looks like the poster for a streaming service romance',
      },
    },
    {
      name: 'The Grocery Run',
      background: [
        'supermarket aisle with product shelves on both sides, cart half-full with groceries, fluorescent overhead lighting, floor-level perspective of the long aisle, other shoppers visible at far end, sale signs on shelf edges',
        'outdoor farmers market stand with wooden display crates of seasonal produce, canvas awning overhead, vendor in background, reusable shopping bags hanging from subjects\' hands, busy market lane behind',
        'small neighborhood bodega or corner shop with narrow aisles, packed shelves floor-to-ceiling, refrigerated case with glass doors, owner behind counter, hand-written price tags, bell above the entrance door',
      ],
      lighting: [
        'supermarket fluorescent banks at 6500K providing bright even clinical illumination, supplemented by shelf-level product spotlights adding warm accent, refrigerated case adding cool blue from side, institutional retail lighting',
        'outdoor market diffused daylight through canvas at 5200K (warm-filtered), open sky fill from above, produce display adding subtle warm bounce from orange and yellow items, bright but canvas-softened outdoor market light',
        'bodega mixed — overhead fluorescent at 5500K, refrigerated case cool blue-white through glass doors, neon "OPEN" sign in window adding red or blue accent, small space with multiple small competing sources',
      ],
      shadows: [
        'supermarket near-shadowless from overhead fluorescent banks, shelf edges creating minor shadow lines, cart casting small shadow on floor, very flat retail lighting designed to eliminate shadow, ratio 1.5:1',
        'canvas-filtered outdoor light creating soft shadows, produce crate edges adding minor shadow definition, near-flat under awning with bright ambient from open market sides',
        'bodega shelf-canyon shadows between tall shelving units, fluorescent overhead bright but shelves creating shade channels, refrigerated case providing blue fill in nearby aisles, narrow-space mixed lighting',
      ],
      colors: [
        'supermarket vivid product packaging — every color represented on shelves, cart contents showing food packaging colors, sale sign red and yellow, fluorescent-washed neutral floor and ceiling, sensory color overload organized in rows',
        'market produce natural colors — reds of tomatoes and strawberries, greens of lettuce and herbs, oranges of citrus, purples of eggplant, earthy wood crate brown, canvas awning cream, natural food palette at its most vivid',
        'bodega dense — packed shelf products creating wall of color, refrigerated case cool blue with drink and dairy colors inside, neon sign warm color accent, hand-written price tags in marker colors, crowded and characterful',
      ],
      bokeh: [
        'sharp at f/5.6, product packaging legible on near shelves, cart contents identifiable, sale sign text readable, floor tile pattern visible, aisle perspective showing depth with far shoppers',
        'full sharpness at f/6.3, produce individual items identifiable by type, wooden crate construction visible, awning fabric weave rendered, reusable bag design identifiable, vendor in background recognizable',
        'no bokeh at f/5, bodega shelf products identifiable, price tags hand-writing legible in near field, refrigerated case contents visible through glass, counter details and owner figure detailed, bell hardware visible',
      ],
      expression: [
        'shopping-list debate — one subject with emphatic brow-raised expression holding up two competing products for comparison, other with deliberative squint and tilted head weighing the options, genuine small-stakes decision-making as couple activity',
        'market discovery — both subjects with delighted expressions at finding a perfect piece of produce, one holding it up like a trophy with proud grin, other with appreciative impressed nod and raised brows, celebrating small food victories',
        'bodega familiarity — both subjects with easy comfortable expressions of people in a shop they visit daily, relaxed greetings-exchange smiles with the owner, the expression of people known by name in their neighborhood, belonging visible in relaxed posture and warm eyes',
      ],
      pose: [
        'pushing cart together down the aisle, one subject steering while the other walks alongside checking a list on their phone, steering subject leaning forward on the cart handle, list-checker bumping shoulders with the steerer while reading',
        'standing at the market stand together examining produce, one holding an item to their nose to smell for ripeness while the other squeezes a different item for firmness, side by side with elbows bumping, shared sensory shopping',
        'in the narrow bodega aisle, both reaching for items on different shelves simultaneously, one stretching up for a high item, other bending for a low one, bodies crossing in the tight space, grocery Tetris in a small shop',
      ],
      action: [
        'one subject secretly dropping a treat (candy bar, fancy cheese, flowers from the display) into the cart while the other isn\'t looking, sneaking-treats expression with furtive glance to check if they were caught, small act of gift-giving within the mundane',
        'both subjects carrying heavy market bags, one subject stopping to re-adjust their grip while the other waits, brief shared-burden management moment with practical cooperation, then continuing walk together',
        'one subject handing items to the other for bagging at the bodega counter, synchronized checkout teamwork, packing together with practiced efficiency, familiarity with each other\'s preferred bag-packing method, domestic choreography',
      ],
      retouching: [
        'preserve errand-run skin — complete no-effort appearance, running-out-to-the-store grooming level, natural unfiltered skin under harsh supermarket fluorescent, the most everyday mundane real appearance, zero retouching',
        'maintain market shopping appearance — outdoor skin in natural light, comfortable casual clothes, practical appearance for carrying groceries, natural perspiration from walking between stalls, real weekend-morning face',
        'keep bodega-run honesty — possibly still in house clothes, weekend minimal-effort appearance, natural skin under unflattering bodega lighting, the trust-level of letting your partner see you at the corner store, complete authenticity',
      ],
      styling: {
        subtle: 'quick errand run — whatever was closest to the door (hoodie, yesterday\'s jacket, slides or sneakers), reusable bags as primary accessory, no jewelry, hair barely managed, the appearance of people who will be back on the couch in 20 minutes',
        balanced: 'organized weekend errands — clean casual outfit (fitted jeans, quality tee, light jacket), comfortable walking shoes, reusable market bags, simple watch, hair neatly pulled back, tinted moisturizer level of face effort, the efficient couple with a grocery list',
        intense: 'elevated errand couple — quality casual separates that work for shopping and brunch after (premium denim, structured casual jacket, quality sneakers), leather market tote, minimal statement jewelry (single bold ring, quality sunglasses), styled hair adapted for the day, natural polished makeup, the couple that runs into friends at the store and looks ready for it',
      },
    },
    {
      name: 'The Rainy Window',
      background: [
        'apartment window with rain streaming down glass, city street visible through water distortion, windowsill with a few small objects (candle, plant, book), radiator below window emanating warmth, gray rainy day beyond',
        'cafe window table during a downpour, rain hammering the glass, street with umbrellas and puddle reflections visible through water-distorted glass, inside warm and dry, condensation on window from temperature contrast',
        'car interior during heavy rain, windshield covered in running water blurring the outside world, dashboard glow, rain drumming on roof audible in the still interior, pulled-over in a parking area waiting out the storm',
      ],
      lighting: [
        'overcast gray daylight through rain-streaked window at 6500K, rain distorting and diffusing incoming light, radiator warmth creating slight convection shimmer, indoor ambient warm from behind at 3000K, soft and melancholy',
        'cafe interior warm lighting at 3200K, rainy-day gray window light at 7000K providing cool fill from one side, condensation on glass further diffusing the cold exterior light, warm interior against cool exterior, atmospheric contrast',
        'car interior dash-glow at 3000K, rain-covered windshield filtering exterior light into amorphous cool gray-green, very dim overall, intimate contained space lit by instrument panel and ambient rain-filtered daylight',
      ],
      shadows: [
        'rain-diffused window light creating very soft directionless illumination on subjects, radiator warmth shimmer adding slight texture to light, warm back-light from room creating gentle rim, near-shadowless from diffused source, ratio 1.5:1',
        'cafe warm interior shadow from camera-right, cold window light from camera-left creating cool-warm split on subjects, rain diffusion softening all shadows, condensation adding further diffusion, gentle moody lighting',
        'car interior minimal shadow, dashboard glow and rain-filtered daylight combining for dim even illumination, very intimate and contained, occasional headlight from passing car creating brief directional sweep',
      ],
      colors: [
        'rainy day muted — gray rain sky, water-distorted street colors muted through wet glass, warm indoor tones (radiator silver, candle warm amber, plant green), cozy interior against gray exterior color contrast',
        'cafe rain palette — warm interior wood and ceramic tones, cold gray rain view through glass, condensation silver drops catching warm interior light, umbrella colors through wet glass as muted color accents, warm-cool dual palette',
        'car rain palette — dashboard amber glow, rain-covered windshield creating abstract gray-blue-green color field, interior upholstery muted color, brake lights from other cars creating occasional red glow through water, contained and moody',
      ],
      bokeh: [
        'sharp at f/4.5, rain streaks on window individually visible, water droplets detailed on glass, windowsill objects rendered, radiator fin detail visible — exterior through rain naturally abstracted by water, not bokeh',
        'full sharpness at f/4.5, condensation individual droplets visible on window interior, cafe table surface texture rendered, rain patterns on exterior glass detailed, street umbrellas as color shapes through water',
        'no bokeh at f/4, rain on windshield individual drops and rivulets visible, dashboard instrument detail rendered, interior detail clear, exterior abstracted by water layer not by depth of field',
      ],
      expression: [
        'rainy-day intimacy — both subjects with soft reflective expressions, gentle gravity in their eyes, the particular tenderness that rain brings, one subject tracing rain rivulets on the glass with a fingertip while the other watches with affectionate stillness, hushed and connected',
        'rain-watching peace — both subjects with heavy-lidded contemplative gazes out the window, matching peaceful expressions, jaws relaxed, slight closed-lip smiles, the shared meditation of watching weather, comfortable silence visible in relaxed facial muscles',
        'storm-shelter coziness — both subjects with grateful warm expressions of people glad to be inside together, slight snuggle-down in posture visible in their faces, eyes warm and slightly crinkled from contentment, the expression of found shelter',
      ],
      pose: [
        'sitting on the windowsill facing each other, legs drawn up and intertwined in the sill space, backs against opposite sides of the window frame, rain-streaked glass between and behind them, intimate contained framing',
        'at the cafe window table, both turned to watch the rain, one subject\'s chin on hand with elbow on table, other leaned back in chair with hands around a warm mug, both oriented toward the window with bodies angled slightly toward each other',
        'car front seats, both turned toward each other with seatbelts off, one subject\'s legs pulled up cross-legged on the seat, other subject with seat reclined slightly, hands clasped over the center console, trapped in a small space and happy about it',
      ],
      action: [
        'one subject drawing a heart or initials in the condensation on the window with a fingertip, other watching with amused tender expression, simple romantic gesture made possible by weather, fog-writing as love letter',
        'both subjects deciding to go out into the rain — one pulling the other by the hand toward the cafe door, reluctant subject being convinced with playful insistence, about-to-get-soaked anticipation in both faces',
        'one subject adjusting the car heater for the other\'s comfort, practical care gesture in the small space, turning the vent toward the cold partner, other pulling their jacket tighter and giving grateful smile, small kindnesses in small spaces',
      ],
      retouching: [
        'preserve rainy-day skin — slightly cool-toned from gray light, natural no-effort rainy-day grooming, possible rain dampness on hair from earlier exposure, cold-weather skin texture, comfortable indoor appearance, real and atmospheric',
        'maintain cafe-in-rain appearance — condensation-moist air effects on hair, warm indoor flush contrasting with cold-exposed nose and fingers, natural rain-day face without enhancement, steam from hot drinks on skin',
        'keep car-shelter authenticity — windshield water reflections on faces, cold-car initial skin before heater warms up, natural appearance of people who ducked into a car to escape rain, completely unposed and real',
      ],
      styling: {
        subtle: 'rainy-day practical — rain jacket or hoodie, comfortable jeans or leggings, waterproof shoes or boots, no jewelry exposed to rain, hair covered or naturally wet, zero makeup, the honest appearance of people caught in weather',
        balanced: 'stylish rainy day — quality trench coat or water-resistant jacket, fitted dark jeans, clean rain boots or leather boots, small umbrella as accessory, simple jewelry protected under layers, hair under a chic hat or naturally tousled from humidity, minimal waterproof makeup',
        intense: 'rain-editorial couple — premium trench coat or designer rain jacket with visible quality, coordinated umbrella as fashion prop, quality rubber-sole boots that look expensive wet, protected jewelry visible at collar (pendant catching rain light), humidity-adapted hair in intentional wet-look or protected updo, waterproof makeup with bold lip that survives the storm, the couple that makes rain look romantic instead of inconvenient',
      },
    },
  ],
};
