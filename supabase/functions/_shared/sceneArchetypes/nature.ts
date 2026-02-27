import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * 🌿 NATURE SCENE ARCHETYPES v11.0
 * ════════════════════════════════════════════════════════════════════════════
 * 2 derivatives × 6 archetypes = 12 complete coherent scene packages
 *
 * Vocabulary adaptation:
 * - expression → Weather/Conditions (mist, clarity, storm, golden warmth)
 * - pose → Composition (S-curve, leading lines, foreground interest, rule of thirds)
 * - action → Dynamic Elements (flowing water, wind, clouds, wildlife)
 * - retouching → Natural HDR, vibrance, dehaze, horizon correction
 * ════════════════════════════════════════════════════════════════════════════
 */

export const NATURE_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════════
  // 🏔️ LANDSCAPE — Grand vistas and natural drama
  // ═══════════════════════════════════════════════════════════════════════════
  LANDSCAPE: [
    {
      name: 'The Golden Summit',
      background: [
        'mountain range at golden hour with layered ridges receding into atmospheric haze, snow-capped peaks catching last light',
        'alpine summit viewpoint with 360-degree panorama, distant valleys filled with golden mist, dramatic sky above',
      ],
      lighting: [
        'golden hour 3200K directional sidelight from low sun angle, warm peaks against cool shadow valleys',
        'last light catching only the highest ridges and snow fields, lower elevations in blue shadow, extreme contrast',
      ],
      shadows: [
        'deep valley shadows in cool blue-purple, ridgelines creating dramatic light-shadow boundary lines',
        'mountain self-shadow creating layered tonal recession, each ridge progressively lighter with atmospheric distance',
      ],
      colors: [
        'alpine golden: warm orange-gold peaks, deep blue-purple valley shadows, white snow accents, atmospheric haze lavender',
        'mountain palette: rock warm brown-gold in sun, cool blue in shade, evergreen forest dark, sky gradient warm to cool',
      ],
      bokeh: [
        'f/11 sharp from foreground rock to distant peak, maximum landscape depth, zero blur',
        'f/16 hyperfocal, every ridge and valley crisp from one meter to infinity',
      ],
      expression: [
        'sublime mountain grandeur at peak light moment, the landscape equivalent of a standing ovation',
        'ancient geological drama illuminated by ephemeral golden light, permanence meeting impermanence',
      ],
      pose: [
        'rule of thirds horizon on lower third, dramatic sky occupying upper two-thirds, foreground rock for scale',
        'S-curve ridgeline leading eye from lower-left through middle ground to summit upper-right, classic landscape flow',
      ],
      action: [
        'clouds parting to illuminate single peak, alpenglow painting snow fields pink-gold, dynamic sky moment',
        'wind flag of snow blowing off summit ridge, atmospheric haze streaming through mountain gaps',
      ],
      retouching: [
        'graduated filter for sky exposure, dehaze on distant ridges, natural vibrance boost, horizon level check',
        'luminosity masking for selective ridge enhancement, snow highlight recovery, shadow detail in valleys, panoramic stitch',
      ],
    },
    {
      name: 'The Misty Forest',
      background: [
        'ancient forest with towering conifers disappearing into thick morning fog, moss-covered roots and ferns below',
        'dense woodland with fog drifting between tree trunks creating layered depth, forest floor carpet of fallen leaves',
      ],
      lighting: [
        'diffused fog light 6000K with occasional sun ray piercing canopy, creating volumetric god-ray beams',
        'flat overcast filtered through canopy and fog, luminous mist glow between dark trunk silhouettes',
      ],
      shadows: [
        'tree trunk shadows lost in fog diffusion, subtle ground shadow from nearest trees only, depth compressed by haze',
        'silhouette layering: near trunks dark, mid-distance trunks gray, far trunks ghostly pale in fog',
      ],
      colors: [
        'misty forest: deep green canopy, warm brown bark, silver-gray fog, emerald moss, muted earth tones',
        'fog palette: desaturated greens and browns, silver mist dominant, dark trunk accents, luminous sky-glow above',
      ],
      bokeh: [
        'f/8 near trees sharp, fog naturally softening distant trunks progressively — natural atmospheric bokeh',
        'f/11 foreground ferns crisp, mid-ground trunks defined, background dissolving into luminous mist naturally',
      ],
      expression: [
        'primordial forest mystery, where ancient trees hold secrets and fog erases the modern world',
        'meditative forest quiet, the sound of nothing except occasional water drop from canopy',
      ],
      pose: [
        'one-point perspective down forest path, trunks as columns flanking, fog as vanishing destination',
        'foreground fern framing lower third, mossy trunk mid-ground left, misty depth receding right',
      ],
      action: [
        'sun ray beam piercing canopy through fog, illuminating floating particles in defined light shaft',
        'fog drifting slowly between trunks caught mid-movement, spider web catching morning dew drops glistening',
      ],
      retouching: [
        'fog atmosphere preservation without over-contrast, green channel accuracy, subtle clarity for trunk texture',
        'luminosity masking to enhance god-rays naturally, moss vibrance, bark texture micro-contrast, no dehaze',
      ],
    },
    {
      name: 'The Cascading Waters',
      background: [
        'multi-tier waterfall in lush gorge with moss-covered rocks, fern-filled grotto, rainbow in spray',
        'powerful river cascade over basalt columns, old-growth forest flanking, deep plunge pool with turquoise water',
      ],
      lighting: [
        'diffused overcast 6000K ideal for waterfall long exposure, even illumination avoiding harsh water highlights',
        'dappled canopy light with bright open sky above falls, creating dramatic top-lit cascading water',
      ],
      shadows: [
        'gorge walls in deep shadow creating dramatic frame, water surface catching sky light as brightest element',
        'canopy shadow on surrounding rocks, waterfall and spray as brightest zone, natural spotlight effect',
      ],
      colors: [
        'waterfall palette: turquoise pool, white cascade, emerald moss, dark volcanic rock, warm wood tree trunks',
        'cascade tones: silky white water, deep green surrounding forest, rust-brown wet rocks, misty silver spray',
      ],
      bokeh: [
        'f/11 sharp rocks and surrounding forest, water rendered silky by 1-2 second exposure (not bokeh but motion)',
        'f/16 maximum sharpness on rock detail, creamy flowing water from long exposure',
      ],
      expression: [
        'raw natural power channeled through ancient geology, the mesmerizing energy of constant motion',
        'paradise grotto atmosphere, the waterfall you dream about finding on a jungle hike',
      ],
      pose: [
        'vertical composition emphasizing height of falls, foreground pool, middle falls, upper cascade, sky',
        'wide angle from pool level looking up at falls, exaggerating height, rocks as foreground interest',
      ],
      action: [
        'water cascading in long exposure silk, spray catching rainbow in sun angle, leaves floating in pool',
        'mist rising from plunge pool, small bird darting through spray, water volume suggesting recent rain',
      ],
      retouching: [
        'long exposure blend, water flow direction preservation, moss green vibrance, rock texture clarity',
        'ND filter color cast removal, spray highlight recovery, pool turquoise accuracy, minimal saturation boost',
      ],
    },
    {
      name: 'The Coastal Drama',
      background: [
        'dramatic sea cliff with crashing waves, sea stacks in distance, moody storm sky with breaking light',
        'rugged coastline at sunset with tidal pools reflecting sky, wave-carved arches, seabird colonies',
      ],
      lighting: [
        'dramatic storm break: dark cloud cover with single shaft of warm 3500K light illuminating cliff section',
        'sunset 3000K backlighting wave spray into gold, cliff faces in warm sidelight, sea reflecting sky gradient',
      ],
      shadows: [
        'cliff self-shadow creating massive dark forms, spray-lit against dark cloud creating bright-on-dark drama',
        'sea stack shadows extending across water surface, low sun creating extreme shadow-highlight on rock texture',
      ],
      colors: [
        'coastal storm: dark slate sea, white-cream wave crash, warm cliff sandstone or dark basalt, dramatic sky palette',
        'sunset coast: golden wave spray, deep blue-violet sea, warm cliff rock, sky gradient from peach to purple',
      ],
      bokeh: [
        'f/11 sharp cliff to sea stacks to horizon, full environmental context, zero blur',
        'f/16 hyperfocal, tidal pool foreground to distant headland all crisp',
      ],
      expression: [
        'raw elemental drama, where land meets sea in eternal confrontation, humbling scale of nature',
        'twilight magic hour coastal beauty, the 15-minute window when sky and sea become watercolor',
      ],
      pose: [
        'foreground tidal pool as mirror reflecting sky, mid-ground cliff, background sea stacks and horizon',
        'cliff edge looking along coastline, wave-carved arch framing distant headland, layered depth planes',
      ],
      action: [
        'wave crashing against cliff base exploding into white spray, seabirds wheeling in updraft',
        'long exposure water silk wrapping around foreground rocks, cloud movement streaking across dramatic sky',
      ],
      retouching: [
        'sky drama enhancement without artificiality, wave spray highlight recovery, rock texture clarity, graduated filter',
        'tidal pool reflection sharpness, long exposure water blend, sunset color accuracy (not over-saturated), horizon level',
      ],
    },
    {
      name: 'The Desert Minimalism',
      background: [
        'vast desert landscape with single geological feature (mesa, butte, or dune) against enormous sky',
        'sand dune field with wind-sculpted ridgelines creating abstract curves and shadow patterns extending to horizon',
      ],
      lighting: [
        'extreme low-angle sun 3000K raking across sand creating maximum texture revelation, long shadows',
        'blue hour ambient 7000K with last warm glow on dune crests, cool valleys, Venus visible above horizon',
      ],
      shadows: [
        'dune shadow sides in deep cool blue, sharp ridgeline boundary between warm sunlit face and shadow',
        'mesa casting enormous shadow across desert floor, shadow as compositional element larger than subject',
      ],
      colors: [
        'desert warm: sand gold-orange in sun, deep blue-violet in shadow, vast pale blue sky, minimal vegetation sage',
        'dune palette: warm apricot crests, cool lavender valleys, pink-orange horizon, deepening blue sky above',
      ],
      bokeh: [
        'f/11 sharp from near sand ripples to distant horizon, desert scale demands infinite depth',
        'f/16 hyperfocal, sand texture detail to distant mesa all razor sharp',
      ],
      expression: [
        'profound solitude and geological timelessness, where human concerns dissolve into deep time',
        'minimalist natural beauty, the desert haiku — say everything with almost nothing',
      ],
      pose: [
        'dune ridgeline as S-curve dividing light and shadow, simple two-tone composition of maximum elegance',
        'foreground sand ripple texture, mid-ground smooth dune curve, distant mesa, layered simplicity',
      ],
      action: [
        'wind lifting sand grains off dune crest in delicate plume, visible air movement in still landscape',
        'tiny figure for scale walking along ridgeline, showing the vast emptiness against human dimension',
      ],
      retouching: [
        'sand color accuracy critical (gold not yellow), shadow detail in dune valleys, sky gradient natural',
        'micro-contrast for sand ripple texture, dehaze for distant features, warm-cool balance preservation',
      ],
    },
    {
      name: 'The Reflective Lake',
      background: [
        'perfectly still mountain lake creating mirror reflection of surrounding peaks and sky, dawn moment',
        'forest lake at autumn peak color with shoreline trees reflecting in glass-calm morning water',
      ],
      lighting: [
        'pre-dawn glow 4500K, sky beginning to warm above cold blue landscape, first light on highest peaks only',
        'soft morning overcast 5500K providing even illumination on autumn foliage, reflected light from water surface',
      ],
      shadows: [
        'mountain shadow covering lower lake area, peaks catching first light above shadow line, mirrored in water',
        'forest shadow on near shore, far shore sunlit, shadow-to-light transition mirrored in reflection',
      ],
      colors: [
        'dawn lake: pre-dawn pink sky, blue mountain shadow, warm first-light peaks, reflected in perfect double',
        'autumn mirror: blazing orange-red-gold foliage, dark evergreen accents, steel-blue water, soft gray sky',
      ],
      bokeh: [
        'f/11 sharp mountains and their reflections equally, reality and mirror both crisp',
        'f/13 from shoreline rock to far peak, reflection included in depth of field',
      ],
      expression: [
        'transcendent symmetry of mountain and reflection, where sky meets earth meets water in perfect unity',
        'ephemeral calm before the world wakes and wind breaks the mirror, a photographer fleeting gift',
      ],
      pose: [
        'horizon dead center creating perfect symmetry between reality and reflection, contemplative balance',
        'foreground rock or dock breaking waterline, anchor point between worlds of real and reflected',
      ],
      action: [
        'single fish ring expanding on glass surface, perfect symmetry broken by one circle of natural life',
        'morning mist rising from water surface, partially veiling the reflection, adding ethereal mystery',
      ],
      retouching: [
        'reflection clarity match to reality (not darker), horizon perfectly level critical, sky gradient natural',
        'autumn foliage vibrance measured (not oversaturated), water surface texture minimal, panoramic stitch if needed',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🦁 WILDLIFE — Animal in Habitat, Freeze Action, Eye-Level
  // ═══════════════════════════════════════════════════════════════════════════
  WILDLIFE: [
    {
      name: 'The Savanna Predator',
      background: [
        'African savanna golden grassland at dawn with scattered acacia silhouettes, distant kopje rock formation, dust haze on horizon',
        'open plains with dry season amber grass stretching to flat horizon, single acacia tree mid-ground providing context and scale',
        'Serengeti-style short grass plain with distant wildebeest herd, morning mist lifting from river bed in background',
      ],
      lighting: [
        'golden hour 4200K low-angle sidelight raking across grass and subject, warm directional light creating rim highlight on fur',
        'dawn backlight through dust particles, subject edge-lit with glowing fur outline against darker background',
        'soft overcast 6500K even illumination showing coat pattern detail without harsh shadows, ideal for spotted/striped subjects',
      ],
      shadows: [
        'low sun casting long warm shadow of animal across golden grass, shadow as compositional extension of subject',
        'backlit subject with short shadow beneath body, golden grass in foreground catching light against shadowed background',
        'minimal shadow under overcast, focus on coat color and pattern fidelity without shadow interference',
      ],
      colors: [
        'savanna gold: amber grass, tawny animal coat, warm orange-gold sunlight, deep blue-violet distant haze, acacia silhouette dark',
        'dawn palette: warm pink-gold sky gradient, cool blue shadows in grass, subject fur catching warm light, green riverine vegetation accent',
        'overcast natural: accurate tawny-brown coat, yellow-green dry grass, neutral sky, no color cast, true plumage or fur color',
      ],
      bokeh: [
        'f/4 at 400mm telephoto compression, subject tack-sharp with eyes in critical focus, savanna grass melting into smooth golden wash behind',
        'f/5.6 at 600mm, animal isolated from habitat with creamy out-of-focus grassland, catchlight visible in eyes',
        'f/8 environmental portrait showing animal small in vast habitat, everything moderately sharp for ecological context',
      ],
      expression: [
        'intense predator focus, animal in stalking posture with eyes locked on unseen prey, muscles tensed, maximum behavioral tension',
        'golden hour calm, big cat resting in warm morning light with half-closed contented eyes, relaxed power',
        'alert vigilance, ears forward, head raised, scanning across grassland, the watchful pause between rest and action',
      ],
      pose: [
        'eye-level camera on ground pod, subject eye on upper-left third intersection, looking room ahead of gaze direction',
        'rule of thirds with animal moving from left third toward center, grass foreground framing bottom, open sky top',
        'environmental wide showing animal as small figure in vast golden landscape, emphasizing habitat scale and solitude',
      ],
      action: [
        'full-speed hunting chase frozen at 1/4000, dust exploding from paws, muscles stretched in full extension, prey visible ahead',
        'drinking at waterhole with reflection visible in still water, tongue touching surface, creating concentric ripple rings',
        'territorial roar or yawn showing teeth, head thrown back, mane catching backlight, primal display of power',
      ],
      retouching: [
        'eye catchlight dodge, minimal noise reduction preserving fur texture, warm-cool balance for golden hour accuracy',
        'crop for composition (telephoto reach often insufficient), fur detail sharpening, background distracting element removal',
        'exposure balance between bright sky and shadowed animal, coat color accuracy, dust haze atmosphere preservation',
      ],
      props: [
        'acacia tree silhouette providing scale and habitat context, termite mound as landscape feature, dust particles in air',
        'riverbed rocks and water providing habitat anchor, riverside vegetation, animal tracks visible in sand or mud',
        'tall grass creating natural foreground frame, scattered bones or feathers telling ecological story, kopje rocks',
      ],
    },
    {
      name: 'The Arctic Hunter',
      background: [
        'vast arctic tundra under pale blue winter sky, snow-covered terrain with subtle undulations, distant mountain range',
        'frozen sea ice with pressure ridges and blue ice formations, flat white horizon merging with overcast sky',
        'subarctic taiga edge where snow-covered boreal forest meets open tundra, birch trunks dusted white',
      ],
      lighting: [
        'low arctic sun at 5-10 degrees above horizon casting extreme long warm sidelight 3500K across white landscape',
        'blue hour ambient 8000K+, pre-dawn twilight with deep blue-violet sky graduating to pink at horizon',
        'overcast arctic 7000K providing even illumination on white fur against white snow, subtle detail revelation',
      ],
      shadows: [
        'extremely long shadows from low-angle arctic sun, animal shadow stretching many body-lengths across snow surface',
        'blue-tinted shadows on snow from sky ambient, warm highlights on subject from low sun creating temperature contrast',
        'minimal shadow under overcast, white-on-white challenge requiring subtle tonal separation between subject and ground',
      ],
      colors: [
        'arctic palette: white-blue snow, pale gold low sunlight on fur, deep blue sky, pink-orange horizon band, purple shadows',
        'winter tundra: silver-white terrain, dark animal contrasting against snow, steel-blue sky, warm breath vapor',
        'blue hour arctic: deep blue dominant, pink-purple horizon, white snow with blue cast, warm animal eye catchlight as color accent',
      ],
      bokeh: [
        'f/5.6 at 500mm, arctic fox or wolf sharp against smooth snow wash, subject isolation against white background',
        'f/4 at 400mm, polar bear sharp with ice formation suggestion behind, eyes and nose in critical focus',
        'f/8 environmental showing animal as dot in vast white landscape, the immensity of arctic habitat visible',
      ],
      expression: [
        'arctic survival intensity, animal hunting through deep snow with frost-covered muzzle, breath vapor visible, eyes locked forward',
        'playful arctic moment, young fox or bear cub tumbling in fresh snow, joyful energy against harsh environment',
        'stoic endurance, animal weathering blizzard with squinted eyes and frost-encrusted fur, the cost of arctic life visible',
      ],
      pose: [
        'eye-level from snow surface, subject approaching camera on snow trail, leading line of tracks behind animal',
        'three-quarter profile with subject looking into frame, snow-covered landscape extending behind, warm catchlight in eye',
        'environmental wide with animal centered in vast white expanse, horizon on upper third, scale and isolation emphasized',
      ],
      action: [
        'arctic fox pouncing through snow nose-first hunting lemmings beneath surface, spectacular vertical dive frozen mid-air',
        'polar bear shaking water and ice from fur creating spray halo catching backlight, explosive movement moment',
        'wolf pack running across frozen lake, synchronized movement, breath vapor trails, paw spray on snow surface',
      ],
      retouching: [
        'white balance critical for snow (avoid blue cast or yellow cast), fur detail preservation, catchlight dodge',
        'snow texture micro-contrast for tonal separation, breath vapor enhancement, horizon level on flat terrain',
        'noise reduction for high-ISO low-light arctic shooting, star point preservation if twilight, exposure recovery in whites',
      ],
      props: [
        'ice formations and pressure ridges as foreground interest, animal tracks leading to or from subject, frost crystals on vegetation',
        'snow-covered rock or driftwood as compositional anchor, northern lights faintly visible in twilight sky above',
        'frozen river or lake edge providing habitat context, snow-laden branches framing subject, seal breathing hole near ice edge',
      ],
    },
    {
      name: 'The Forest Stalker',
      background: [
        'dense temperate forest with dappled light filtering through canopy, mossy floor, fallen logs, ferns, deep woodland atmosphere',
        'misty European or North American woodland at dawn, deciduous trees with bare lower trunks, leaf-carpet floor',
        'boreal conifer forest interior with lichen-covered branches, soft needle-carpet ground, diffused green light',
      ],
      lighting: [
        'dappled canopy light with shaft of 5000K sun illuminating subject while surrounding forest stays in shade',
        'diffused overcast 6000K filtering through canopy, even illumination ideal for dark-furred or dark-feathered forest species',
        'dawn edge light where forest meets clearing, warm 4500K sidelight catching animal at woodland boundary',
      ],
      shadows: [
        'dappled canopy shadows creating light-dark mosaic across forest floor and subject, natural camouflage context',
        'trunk shadows creating vertical dark lines across forest, animal positioned in light gap between shadow columns',
        'deep forest shadow with subject illuminated by single light shaft, natural spotlight effect in dark woods',
      ],
      colors: [
        'woodland palette: moss green, bark brown, leaf-litter amber, fern emerald, dappled golden light patches, cool shadow blue',
        'autumn forest: orange-brown leaf carpet, gray-brown bark, dark animal silhouette, golden canopy light filtering through',
        'spring woodland: fresh green canopy, white wildflower carpet, dark earth, warm bark, cool morning mist silver',
      ],
      bokeh: [
        'f/4 at 300mm, deer or fox sharp against soft woodland background of blurred trunks and foliage, natural depth',
        'f/2.8 at 200mm, bird perched on branch tack-sharp, forest canopy dissolved into smooth green-gold wash',
        'f/5.6 at 400mm, animal among trees with moderate background separation, habitat identifiable but not distracting',
      ],
      expression: [
        'wary forest alertness, deer with ears rotated forward, frozen mid-step, sensing danger, every muscle ready to flee',
        'curious woodland encounter, fox tilting head with bright intelligent eyes, meeting camera gaze with interest not fear',
        'camouflaged stillness, owl blending with bark texture, barely visible until eyes meet camera, the art of forest invisibility',
      ],
      pose: [
        'eye-level through undergrowth, ferns as natural foreground frame, subject in mid-ground clearing, forest depth behind',
        'slightly below eye-level looking up at perched bird or climbing animal, trunk as vertical leading line to subject',
        'rule of thirds with subject in light patch at intersection, dark trunk rhythm creating frame on both sides',
      ],
      action: [
        'deer leaping over fallen log, full body extended in flight, forest floor debris kicked up from launch point',
        'woodpecker drumming on trunk with wood chips flying, head blurred from impact speed, body braced against bark',
        'red squirrel mid-leap between branches, tail streaming behind, caught in shaft of canopy light against dark forest',
      ],
      retouching: [
        'shadow recovery for dark forest, eye detail enhancement in low-light subject, dappled light contrast management',
        'green color accuracy for foliage (not oversaturated), bark texture clarity, noise reduction for high-ISO forest shooting',
        'distracting branch removal from across subject, canopy light shaft enhancement, forest atmosphere preservation',
      ],
      props: [
        'mossy fallen log as compositional stage, fern fronds framing lower edge, mushrooms on bark providing ecosystem context',
        'forest stream with wet stones providing habitat anchor, lichen-covered branches, leaf-litter carpet texture',
        'wildflowers in clearing providing color accent, spider web with dew catching light, hollow tree cavity as den context',
      ],
    },
    {
      name: 'The Wetland Wader',
      background: [
        'calm marsh with reeds and lily pads, mirror-still water reflecting pink dawn sky, mist hovering above surface',
        'shallow estuary mudflats at low tide with distant mangrove line, golden hour light across wet sand',
        'freshwater lake edge with emergent vegetation, cattails and sedges, still water reflecting autumn color from banks',
      ],
      lighting: [
        'dawn 4500K warm light skimming across water surface creating golden reflection path toward camera, bird backlit',
        'soft overcast 5800K eliminating harsh water reflections, ideal for plumage detail and accurate wading bird colors',
        'golden hour backlight 3500K through mist rising from marsh, bird silhouette rimmed in gold, atmospheric haze layers',
      ],
      shadows: [
        'bird shadow visible on calm water surface beneath, creating natural double-image with reflection, low-angle sun shadow',
        'minimal shadow under overcast allowing full plumage color and pattern visibility without contrast loss',
        'reed shadows creating striped pattern across water, bird navigating through shadow-and-light corridor',
      ],
      colors: [
        'marsh dawn: pink-gold sky reflection in water, dark green reeds, white or gray bird plumage, warm mist gold',
        'wetland palette: emerald reed, turquoise shallow water, mud brown, bird plumage accent (flamingo pink, heron blue, egret white)',
        'autumn marsh: golden reed, dark still water, orange-brown sedge, cool sky reflection, muted bird tones',
      ],
      bokeh: [
        'f/5.6 at 500mm, wading bird tack-sharp with smooth water-color background, reed tips softly out of focus',
        'f/4 at 600mm, close portrait of heron or crane with creamy marsh background, every feather and eye detail visible',
        'f/8 environmental showing bird small in vast wetland habitat, water and sky merging at soft horizon',
      ],
      expression: [
        'patient hunting concentration, heron frozen in strike-ready posture, eyes locked on water surface, absolute stillness before explosive strike',
        'elegant display, crane in courtship dance with wings spread and neck arched, breeding plumage at peak condition',
        'serene morning presence, egret standing in golden mist with feathers catching warm light, contemplative stillness',
      ],
      pose: [
        'low water-level camera angle, bird reflection complete in still water, symmetrical composition above and below waterline',
        'rule of thirds with bird on left intersection, direction of gaze leading eye across open water to reed bank',
        'environmental composition showing bird among reed beds, habitat filling frame, bird as focal point within ecosystem',
      ],
      action: [
        'heron striking fish from water with explosive splash frozen at 1/4000, droplets suspended, fish visible in beak tip',
        'large wading bird taking flight from water surface, wings fully spread, water streaming from legs, spray catching backlight',
        'flamingo flock lifting off en masse, pink cloud against blue sky, water surface erupting beneath',
      ],
      retouching: [
        'water reflection clarity, plumage detail sharpening, reed distraction cleanup, mist atmosphere preservation',
        'white plumage highlight recovery (egrets and swans easily blow out), water color accuracy, mud detail texture',
        'high-ISO noise reduction for dawn low-light, catchlight dodge in bird eye, atmospheric haze as asset not defect',
      ],
      props: [
        'lily pads with water droplets providing foreground, reed stems as natural frame lines, mist layer above water surface',
        'weathered wooden post or dock piling as perch, calm water creating mirror reflection, marsh flowers as color accent',
        'fish or frog visible in shallow water providing prey context, lotus flowers, submerged vegetation visible through clear water',
      ],
    },
    {
      name: 'The Migration Spectacle',
      background: [
        'vast African river crossing with muddy churning water, steep eroded banks, dust cloud rising from stampeding herds',
        'arctic tundra stretching to horizon with massive caribou herd flowing like river across landscape, snow-capped peaks behind',
        'coastal wetland staging area with thousands of shorebirds carpeting tidal flats, ocean horizon beyond',
      ],
      lighting: [
        'golden hour 4200K sidelight across river creating dramatic contrast between sunlit spray and shadowed banks',
        'midday harsh sun 5500K unavoidable during peak migration activity, managed with exposure for animal detail over sky',
        'dawn mist-filtered 4800K soft directional light across staging ground, bird flocks catching warm light against cool mist',
      ],
      shadows: [
        'river bank casting deep shadow over water while migrating animals are sunlit, dramatic contrast of dark water and bright bodies',
        'dust cloud creating diffused shadow across herd, individual animals alternating shadow and light, texture in chaos',
        'low sun shadows of thousands of birds creating stippled pattern across mudflat, collective shadow as design element',
      ],
      colors: [
        'migration river: brown churning water, tawny wildebeest bodies, dust gold, green river bank vegetation, dramatic sky',
        'arctic migration: white-gray caribou against green-brown tundra, distant snow peaks white, vast blue sky',
        'shorebird staging: silver mudflat, white-brown-gray bird mass, blue ocean horizon, warm sunrise sky gradient',
      ],
      bokeh: [
        'f/8 at 200mm, sharp across herd mass showing scale and numbers, depth of migration event fully visible',
        'f/5.6 at 400mm, single individual sharp within the mass, bokeh suggesting thousands more behind and around',
        'f/4 at 300mm, action portrait of leaping animal sharp against motion-blurred herd behind, individual within collective',
      ],
      expression: [
        'collective survival urgency, herd surging forward with wild eyes and open mouths, primal mass-movement energy',
        'individual determination within chaos, single animal face sharp showing exhaustion, fear, and forward momentum',
        'awe-inspiring scale, the overwhelming spectacle of millions moving together, nature largest terrestrial event',
      ],
      pose: [
        'elevated viewpoint showing river crossing breadth, S-curve of animal column from bank to bank, scale visible',
        'eye-level in the action showing animal faces and bodies filling frame, immersive perspective within the herd',
        'ultra-wide environmental showing migration column stretching to horizon, landscape and animals as single flowing entity',
      ],
      action: [
        'wildebeest leaping from bank into river with legs splayed, crocodile visible in churning water below, survival drama',
        'bird flock murmuration — thousands in coordinated aerial display, shape-shifting cloud against sunset sky',
        'caribou swimming across river, antlers above water, spray from powerful kicks, herd pressing from behind',
      ],
      retouching: [
        'dust and spray atmosphere preservation, herd detail in dark water, dramatic sky without artificial HDR, straight horizon',
        'high-burst sequence selection for peak action moment, individual animal sharpness within group blur, crop for drama',
        'panoramic stitch for migration column width, dust haze management, color accuracy for species identification',
      ],
      props: [
        'river rocks and rapids creating obstacle context, crocodile presence, vultures circling above for ecological narrative',
        'river bank erosion showing years of migration trail, dust cloud as atmospheric element, predator lurking at periphery',
        'tidal flat texture and water channels creating natural leading lines, perched raptor watching from elevated position',
      ],
    },
    {
      name: 'The Underwater Encounter',
      background: [
        'clear tropical ocean with coral reef visible below, sunlight rays penetrating blue water column, open-water background fading to deep blue',
        'kelp forest cathedral with giant kelp fronds reaching surface, filtered green-gold light through canopy, rocky reef below',
        'freshwater river with submerged boulders and aquatic plants, clear water showing pebble bed, surface ripple pattern above',
      ],
      lighting: [
        'Snell window natural downlight with sunbeams penetrating water column, 5500K shifting to blue-green with depth, volumetric rays',
        'diffused aquatic light filtered through kelp canopy, dappled green-gold creating underwater forest atmosphere',
        'split-level light with bright above-water sky and darker blue underwater, subject illuminated by ambient water-filtered sun',
      ],
      shadows: [
        'underwater shadow from subject falling across reef or sand, sunbeam-created light-and-shadow stripe pattern on ocean floor',
        'kelp frond shadows creating dappled pattern across subject, natural overhead canopy shadow underwater equivalent',
        'minimal shadow in open water, subject silhouetted against bright surface Snell window above, depth gradient below',
      ],
      colors: [
        'tropical reef: electric blue water, coral orange-pink-purple, fish neon accents, white sand, green-gold sunbeam shafts',
        'kelp forest: amber-green filtered light, brown kelp fronds, purple urchin, orange garibaldi fish, blue distance fade',
        'open ocean: deep blue gradient from surface cyan to abyss navy, silver subject catching light, bioluminescent accents',
      ],
      bokeh: [
        'f/8 with dome port, subject and reef context sharp, blue water background naturally providing depth separation',
        'f/5.6 close focus on marine subject, coral reef dissolving into colorful soft blur behind, eyes and detail sharp',
        'f/11 wide angle reef scene with everything sharp from close coral to distant blue, full underwater landscape',
      ],
      expression: [
        'curious marine encounter, whale or dolphin approaching camera with intelligent eye contact, inter-species connection moment',
        'predatory focus, shark gliding with purpose, eye tracking camera, raw oceanic power in streamlined movement',
        'playful marine life, sea lion spiraling with bubbles, octopus displaying color change, underwater joy of movement',
      ],
      pose: [
        'eye-level underwater with subject approaching from blue background, dome port perspective creating immersive wide-angle',
        'looking up at subject silhouetted against bright surface, dramatic under-angle emphasizing size and presence',
        'reef context with subject in mid-ground, colorful coral foreground, blue water background, layered underwater landscape',
      ],
      action: [
        'whale breaching captured from underwater showing explosive upward thrust, bubble curtain streaming, power visible',
        'school of fish in synchronized turn catching light, silver flash across dark background, collective movement frozen',
        'sea turtle swimming through sunbeam shaft, particles illuminated around shell, effortless glide in water column',
      ],
      retouching: [
        'white balance correction for blue-green water cast, backscatter particle removal, contrast recovery lost to water column',
        'color restoration for depth-absorbed reds and oranges, strobe light falloff management, subject detail sharpening',
        'particulate water clarity improvement, surface reflection management, blue channel balance, natural color temperature',
      ],
      props: [
        'coral formations providing underwater landscape context, cleaning station fish, anemone with clownfish partnership visible',
        'kelp fronds as natural frame, rocky reef with urchins and starfish, bubble streams rising from diver or volcanic vent',
        'sandy ocean floor with ripple pattern, shipwreck structure in background, jellyfish as atmospheric element in water column',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🔬 MACRO — Flowers, Insects, Textures, Focus Stacking
  // ═══════════════════════════════════════════════════════════════════════════
  MACRO: [
    {
      name: 'The Dew-Kissed Flower',
      background: [
        'single rose bloom at dawn covered in morning dew droplets each acting as tiny lens, dark garden background from flash falloff',
        'wildflower meadow at ground level, subject flower sharp with distant blooms as colored circles of light',
        'tropical orchid in diffused forest light, complex petal structure and patterns filling frame at 1:1 magnification',
      ],
      lighting: [
        'twin macro flash with diffusion at 5500K, main light 45 degrees above-left, fill at half power right, eliminating harsh micro-shadows',
        'natural backlight through translucent petals creating stained-glass luminosity, warm 4000K golden hour, petal veins visible as dark lines',
        'soft overcast 6000K ambient with small silver reflector filling shadow side, even illumination for color fidelity',
      ],
      shadows: [
        'controlled macro shadows from twin flash modeling petal curves and stamen depth, shadow direction revealing 3D form at micro scale',
        'near-shadowless from ring flash diffusion, emphasis on color and pattern rather than dimensional modeling',
        'backlit translucency eliminating conventional shadows, internal petal structure visible as shadow pattern within the flower',
      ],
      colors: [
        'flower specimen color: accurate petal hue (rose red, orchid magenta, lily white), green stem-leaf contrast, golden pollen accent',
        'dawn dew palette: silver water droplets reflecting sky, warm petal color beneath, dark background emphasizing subject color',
        'backlit palette: luminous warm petal tones (amber, coral, gold through translucency), dark stamen center, green leaf glow',
      ],
      bokeh: [
        'f/5.6 focus-stacked from front petal edge to rear stamen, 20-frame composite, full subject sharp against smooth dark background',
        'f/2.8 single-frame shallow DOF, one petal razor-sharp with rest dissolving into soft color, artistic selective focus',
        'f/8 focus-stacked 40 frames for complete flower cross-section sharpness, every pollen grain and dew droplet defined',
      ],
      expression: [
        'hidden world revealed: dew droplets as tiny lenses showing inverted garden in each one, mundane moisture becomes magical optics',
        'life cycle intimacy: flower at peak bloom with pollen-heavy stamens, petals at maximum unfurl, fleeting perfection moment',
        'texture abstract: petal surface at extreme magnification showing cellular structure, ridges, and microscopic hairs, botanical art',
      ],
      pose: [
        'fill frame with bloom occupying 80 percent of composition, stamen center on upper-third intersection, petals radiating outward',
        'profile angle showing flower depth from petal tip to stem, focus-stacked layers from front to back visible',
        'direct overhead looking into flower center, radial symmetry of petals and stamens creating geometric mandala pattern',
      ],
      action: [
        'bee arriving at flower with pollen-loaded legs, wings frozen by flash, proboscis extended toward nectary',
        'single dew drop trembling at petal edge about to fall, surface tension visible, captured at moment of maximum distension',
        'pollen grain release from anther caught by flash freeze, golden dust cloud at micro scale, fertilization moment',
      ],
      retouching: [
        'focus stack blending with manual halo cleanup at transition boundaries, sensor dust removal at f/8, color accuracy check',
        'damaged petal minor cleanup, distracting background bright spot darkening, dew droplet highlight recovery',
        'stacking artifact removal, background smoothing, subject edge sharpening, petal color saturation measured boost',
      ],
      props: [
        'morning dew droplets as natural jewels on petals, spider silk thread catching light across composition, pollen grains on surface',
        'nearby bud showing pre-bloom stage, fallen petal on dark background, companion insect providing scale and life',
        'water droplet on leaf acting as macro lens showing inverted scene, lichen on bark substrate, fungal growth nearby',
      ],
    },
    {
      name: 'The Insect Portrait',
      background: [
        'single insect on leaf at 1:1 magnification with dark foliage background dissolved to smooth green-black wash by flash falloff',
        'dragonfly perched on reed tip against clear sky background rendered as smooth blue gradient at macro distance',
        'butterfly on flower head with meadow behind dissolved to warm-colored circular bokeh discs from distant blooms',
      ],
      lighting: [
        'twin flash with strong diffusion, key light 60 degrees above creating dimensional modeling on compound eyes and wing texture, fill at 1:2 ratio',
        'natural sidelight 5000K catching iridescent wing at optimal angle for structural color display, reflector fill from opposite side',
        'ring flash with heavy diffusion for near-shadowless documentation of insect morphology, 5500K neutral white',
      ],
      shadows: [
        'micro-shadows in every facet of compound eye, between body segments, under wings, revealing the complex 3D architecture at tiny scale',
        'side-lit shadow creating dramatic profile, wing membrane translucent and shadow-free while body has dimensional depth',
        'near-shadowless ring light allowing color and pattern documentation, minimal shadow under body on leaf surface',
      ],
      colors: [
        'insect iridescence: structural blue-green-gold shifting color on wing or exoskeleton, accurate compound eye color, natural leaf green beneath',
        'butterfly palette: wing pattern colors (monarch orange-black, morpho electric blue, swallowtail yellow-black) against soft flower tones',
        'dragonfly jewel tones: metallic green-blue thorax, amber wings with dark venation, bright red or blue eyes, reed brown perch',
      ],
      bokeh: [
        'f/5.6 focus-stacked 15 frames, entire insect head-to-tail sharp, background fully dissolved to dark smooth wash',
        'f/4 single-frame artistic, compound eye tack-sharp with body dissolving to soft detail, extreme shallow DOF at macro scale',
        'f/8 focus-stacked 30 frames for complete specimen documentation, every wing vein and leg segment defined',
      ],
      expression: [
        'alien encounter: compound eyes filling upper frame, mandibles and palps visible, the familiar insect made strange and magnificent',
        'behavioral moment: mantis in prayer pose, eyes tracking camera with pseudo-binocular focus, predatory patience personified',
        'metamorphosis: butterfly just emerged from chrysalis with wings still crumpled and drying, transformation captured in progress',
      ],
      pose: [
        'head-on portrait with compound eyes dominating composition, antennae extending to upper corners, mandibles visible below',
        'profile showing complete body architecture from head through thorax to abdomen, wings at rest or spread, legs gripping perch',
        'dorsal overhead showing wing pattern as graphic design, bilateral symmetry of markings, geometric precision of nature',
      ],
      action: [
        'mantis striking at prey frozen by flash, raptorial legs extended at full reach, explosive predation at insect scale',
        'bee hovering at flower with pollen baskets loaded on rear legs, wings frozen as transparent disc by flash duration',
        'spider spinning web with silk thread visible catching flash highlight, geometric construction in progress',
      ],
      retouching: [
        'focus stack artifact cleanup at wing edges and antennae, compound eye detail sharpening, sensor dust clone at f/8',
        'background bright-spot removal, subject edge sharpening, wing iridescence preservation without over-saturation',
        'damaged wing or missing leg decision (keep for authenticity or document separately), natural coloring accuracy',
      ],
      props: [
        'leaf surface with visible cell structure providing perch context, dew droplet on nearby surface, silk thread or web strand',
        'flower stamens with pollen as functional context for pollinator subject, aphids on stem for predator prey context',
        'natural perch (twig, bark, stone) showing texture at macro scale, chrysalis shell for metamorphosis context, shed exoskeleton',
      ],
    },
    {
      name: 'The Crystal World',
      background: [
        'ice crystal formations on window pane at dawn, complex fractal patterns back-lit by warm sunrise light, abstract natural geometry',
        'frost-covered leaf at ground level, each crystal individually visible under side-lighting, autumn leaf structure visible beneath ice',
        'mineral crystal geode interior with amethyst or quartz points catching light, geological wonder at macro scale',
      ],
      lighting: [
        'backlight through ice crystal creating prismatic rainbow dispersion, warm 4000K dawn light source, crystal facets acting as micro-prisms',
        'side light at 90 degrees raking across frost surface revealing crystal height and structure, every formation casting micro-shadow',
        'dual-direction cross-lighting on mineral crystal creating specular highlights on each facet and deep shadows between points',
      ],
      shadows: [
        'micro-shadow between each crystal formation revealing 3D depth, side-lit crystal forest casting tiny shadow landscape',
        'backlit crystal eliminating most shadow, emphasis on internal structure and transmitted light, shadow only at opaque sections',
        'geode interior self-shadow creating cave-like depth, crystal points catching light while matrix rock stays in deep shadow',
      ],
      colors: [
        'ice crystal: clear-white with prismatic rainbow edges, warm amber backlight, cold blue shadow areas, complex refraction colors',
        'frost palette: silver-white crystal, warm brown-orange autumn leaf beneath, blue sky reflection on ice surface, cool overall tone',
        'mineral crystal: amethyst purple, quartz clear-white, citrine gold, matrix rock gray-brown, specular white highlights on facets',
      ],
      bokeh: [
        'f/5.6 focus-stacked 25 frames, crystal field sharp front to back, background dark from flash falloff or natural cave darkness',
        'f/4 single plane of focus on crystal tips, base dissolving into soft shimmer, star-point highlights from facets',
        'f/8 focus-stacked 50 frames for geological specimen documentation, every crystal face and inclusion visible',
      ],
      expression: [
        'mathematical nature: fractal ice patterns revealing the geometry underlying all natural growth, order within apparent randomness',
        'geological timescale: mineral crystals grown over millions of years, each facet representing eons of molecular accumulation',
        'ephemeral architecture: frost formations that exist for minutes before sunrise melts them, capturing what cannot last',
      ],
      pose: [
        'direct overhead showing fractal ice pattern as flat graphic design, symmetry and branching visible, filling entire frame',
        'side angle through crystal field showing depth and height variation, tallest crystal on third, perspective depth visible',
        'extreme close-up of single crystal tip showing internal inclusions, rainbow dispersion at edges, abstract mineral portrait',
      ],
      action: [
        'water droplet landing on crystal and refracting into spectrum, impact moment captured, liquid meeting solid meeting light',
        'frost crystal growing at time-lapse speed (implied), formation front advancing across surface, crystallization in progress',
        'light beam entering crystal and splitting into spectral components, physics of optics made visible, prism effect natural',
      ],
      retouching: [
        'focus stack precision blending for complex 3D crystal surfaces, specular highlight management, prismatic color accuracy',
        'background darkening for crystal isolation, sensor dust removal critical at small apertures, micro-contrast for facet definition',
        'color accuracy for mineral identification, crystal transparency preservation, inclusion detail clarity, no over-sharpening',
      ],
      props: [
        'water droplets on crystal surface adding reflection and refraction interest, frost-covered spider web thread, neighboring mineral specimens',
        'autumn leaf beneath frost providing color contrast and organic-geometric interplay, bark surface texture as substrate',
        'geode matrix rock providing geological context, smaller crystal formations surrounding hero specimen, natural dust particles catching light',
      ],
    },
    {
      name: 'The Fungal Kingdom',
      background: [
        'forest floor fungus colony on rotting log, moss-covered bark substrate, fallen leaves, soft forest light filtering through canopy above',
        'single mushroom emerging from leaf litter on dark woodland floor, cap pattern and gill structure at macro scale, rain-wet surface',
        'bracket fungus on ancient tree trunk with bark texture surrounding, lichen colony nearby, decomposition ecosystem visible',
      ],
      lighting: [
        'soft overcast 6000K filtered through forest canopy, even illumination ideal for fungal color accuracy, no harsh micro-shadows',
        'small reflector fill from below to illuminate gills and underside structure, ambient forest light from above, dual-direction modeling',
        'side flash with heavy diffusion at 5500K for cap texture revelation, rim highlight on wet surface, dark forest background',
      ],
      shadows: [
        'gentle ground shadow beneath mushroom cap, gill shadow pattern visible underneath, forest shadow context around specimen',
        'side-lit dimensional shadows revealing cap surface texture (ridges, pores, scales), each imperfection adding character',
        'minimal shadow under overcast, focus on color and structural detail, cap dome creating its own shadow on stem below',
      ],
      colors: [
        'fungal palette: cap color accurate to species (fly agaric red-white, chanterelle golden, porcini brown-cream), moss green, bark brown, leaf amber',
        'decomposition tones: dark wet wood, pale fungal mycelium visible, earth brown, gray-green lichen, muted forest floor colors',
        'bioluminescent: ghostly blue-green foxfire glow on rotting wood (long exposure), surrounding forest in deep darkness, magical night effect',
      ],
      bokeh: [
        'f/5.6 focus-stacked 20 frames, entire mushroom sharp from cap to base, forest floor dissolving into soft dark background',
        'f/4 shallow focus on cap surface texture, stem and background in creamy soft blur, gill detail visible at cap edge',
        'f/8 focus-stacked for group of mushrooms showing colony context, every cap and stem defined, forest floor substrate sharp',
      ],
      expression: [
        'hidden kingdom: the fungal world that processes the forest, decomposers as architects of renewal, beauty in decay',
        'fairy-tale atmosphere: perfect toadstool in moss setting, magical woodland feeling, the mushroom as fantasy gateway',
        'biological marvel: gill structure or spore-bearing surface at extreme magnification, reproductive architecture of fungi revealed',
      ],
      pose: [
        'ground-level eye-height with mushroom, cap at eye-level creating intimate encounter, stem leading down to substrate',
        'slightly below cap looking up at gill pattern radiating from stem, geometric architecture of spore-bearing surface visible',
        'colony wide shot showing mushroom grouping and spacing on log or forest floor, ecological context and growth pattern',
      ],
      action: [
        'spore release cloud caught by side flash, millions of microscopic spores floating from gill surface, reproductive moment visible',
        'rain droplet impact on cap surface creating tiny splash and water sheet, wet fungi glistening moment',
        'slug or snail trail across mushroom cap, slime track catching light, ecosystem interaction at small scale',
      ],
      retouching: [
        'focus stack cleanup, wet surface highlight recovery, cap color accuracy for species identification, background cleanup',
        'forest floor distraction removal, moisture atmosphere preservation, texture micro-contrast for cap surface detail',
        'bioluminescence long exposure noise reduction, color accuracy for foxfire green, natural dark forest atmosphere preservation',
      ],
      props: [
        'moss carpet surrounding mushroom base, tiny fern fronds providing scale, fallen autumn leaves as substrate context and color accent',
        'rotting log cross-section showing mycelium network, bark texture, lichen and moss competing for surface space',
        'dew droplets on cap surface, small beetle or slug providing scale and ecosystem context, leaf litter decomposition visible',
      ],
    },
    {
      name: 'The Water Drop Universe',
      background: [
        'water droplet on spider web strand at dawn, each drop containing reflected and refracted landscape, silk thread pattern visible',
        'rain drops on glass or leaf surface showing impact crater patterns, concentric ripples frozen by flash, abstract water geometry',
        'stream splash frozen at 1/10000 flash duration showing individual droplets, tendrils, and crowns of water sculpture',
      ],
      lighting: [
        'backlight through water drop creating bright refracted globe with inverted scene inside, 5000K controlled flash from behind',
        'twin flash cross-lighting on splash capturing every water tendril and droplet with dimensional modeling, black background',
        'natural backlight through spider web at golden hour 3500K, each droplet glowing as tiny golden orb, web structure illuminated',
      ],
      shadows: [
        'minimal shadow on backlit drops, emphasis on transparency and refraction, dark background from flash falloff isolating drops',
        'splash shadow on surface below showing structure from different angle, dual information from object and its shadow',
        'web strand shadows on background creating geometric line pattern, drops as bright points on dark thread-shadow grid',
      ],
      colors: [
        'water optics: clear drop with refracted landscape colors inside, spectral rainbow at drop edges, neutral background, pure water clarity',
        'splash palette: silver-white water sculpture against dark background, specular flash highlights, blue tones in thicker water masses',
        'dawn web: golden backlit drops, silver web threads, dark green foliage background, warm-cool temperature contrast',
      ],
      bokeh: [
        'f/8 focus-stacked 15 frames on web section, every drop sharp showing internal refraction world, threads defined, background dark',
        'f/5.6 single drop in critical focus showing inverted landscape refraction clearly, neighboring drops as soft bright orbs',
        'f/11 splash frozen at peak height, every droplet and tendril sharp from flash-freeze duration, maximum splash structure visible',
      ],
      expression: [
        'physics made visible: refraction, surface tension, impact dynamics, and fluid mechanics captured as art, science as beauty',
        'ephemeral architecture: water structures that exist for milliseconds frozen into permanent sculpture, the unseen made seen',
        'micro-cosmos: entire landscape contained within single drop, world-within-world through the lens of water and light',
      ],
      pose: [
        'horizontal web section filling frame with multiple drops at varying sizes, pattern and rhythm of natural water collection',
        'single drop at center-frame in critical focus, macro lens at maximum magnification, inverted scene visible within drop',
        'splash crown at peak height centered in frame, symmetrical liquid sculpture, dark background eliminating all distraction',
      ],
      action: [
        'drop collision on water surface showing crown splash and rebounding central column, coronet formation frozen by flash',
        'spider web oscillating from wind with drops stretching on elastic silk, surface tension deformation visible, dynamic tension',
        'raindrop hitting leaf and exploding into micro-splash, satellite droplets launching from impact zone, kinetic energy visible',
      ],
      retouching: [
        'flash specular highlight management on water surfaces, background pure black cleanup, drop edge sharpening for refraction clarity',
        'web strand continuity check after focus stacking, drop interior detail enhancement, stacking artifact cleanup at thread intersections',
        'splash symmetry preservation, stray droplet decision (keep for authenticity), surface ripple detail, color cast from flash removal',
      ],
      props: [
        'spider web as natural macro studio providing geometric framework, leaf surface with hydrophobic water beading pattern, flower petal edge',
        'flat water surface for splash impacts, colored backdrop reflected in drops providing color within refraction, silk thread as drop carrier',
        'moss surface with water retention showing droplet patterns, glass surface for controlled studio drops, natural stone with water pooling',
      ],
    },
    {
      name: 'The Lichen Landscape',
      background: [
        'ancient rock face covered in multi-species lichen colony at macro scale, surface becoming topographic landscape of color and texture',
        'old tree bark with crustose and foliose lichen formations, bark ridges as mountain ranges at macro perspective',
        'coastal rock with tide-zone lichen banding showing distinct color zones from splash to dry, geological and biological zonation',
      ],
      lighting: [
        'overcast 6000K even illumination for accurate lichen color documentation, no micro-shadows hiding surface texture detail',
        'side flash at 90 degrees raking across lichen surface revealing height, texture, and growth patterns through shadow modeling',
        'backlight through foliose lichen edges showing translucent leaf-like structure, flash from behind specimen at low angle',
      ],
      shadows: [
        'even lighting producing minimal shadow for color documentation, focus on pigment accuracy across lichen thallus surface',
        'raking side-light shadows revealing every bump, ridge, and apothecia fruiting body on lichen surface, topographic effect',
        'foliose lichen lobe shadows showing depth of lift from substrate, 3D growth form visible through shadow modeling',
      ],
      colors: [
        'lichen spectrum: chartreuse-green map lichen, orange caloplaca, gray-blue parmelia, black tar lichen, white crust species, all on gray rock',
        'bark lichen: silver-green shield lichen, bright yellow candelaria, dark brown bark between, moss green at base, color contrast natural',
        'coastal lichen bands: black zone (splash), orange zone (spray), gray-green zone (dry), zonation creating natural color chart',
      ],
      bokeh: [
        'f/8 focus-stacked 30 frames, entire lichen colony sharp across curved rock surface, background rock falling to dark',
        'f/5.6 focus on single lichen apothecia (fruiting disc), surrounding thallus softening to texture wash, specimen isolation',
        'f/11 focus-stacked for multi-species colony showing community composition, every lichen form sharp, ecological documentation',
      ],
      expression: [
        'deep time: lichen growing millimeters per century, the slowest visible life form, patience as biological strategy',
        'abstract landscape: lichen colony at macro scale resembles aerial view of terrain, micro-world mimicking macro-world patterns',
        'symbiotic wonder: fungus and algae partnership visible at cellular level, two organisms functioning as one, cooperation as survival',
      ],
      pose: [
        'flat-on documentation showing colony extent and species distribution, frame filled with lichen surface as abstract color field',
        'oblique angle across rock face showing lichen texture height and 3D growth form, topographic perspective on micro-landscape',
        'close-up of single apothecia surrounded by thallus, centered composition showing fruiting body detail, reproductive biology visible',
      ],
      action: [
        'water droplet absorbed by dry lichen thallus showing rehydration response, color change from gray to green as photosynthesis reactivates',
        'tiny mite or tardigrade crawling across lichen surface providing scale and ecosystem context, micro-fauna on micro-flora',
        'frost crystal formation on lichen surface in early morning, ice and life interacting, seasonal environmental challenge visible',
      ],
      retouching: [
        'color accuracy critical for species identification, multi-species white balance challenge, focus stack artifact cleanup on curved surfaces',
        'rock substrate texture preservation, lichen edge definition, apothecia detail sharpening, natural coloring without saturation push',
        'surface moisture management (wet lichen changes color), dust and debris removal, micro-contrast for thallus texture revelation',
      ],
      props: [
        'rock substrate texture providing geological context, moss growing adjacent to lichen showing species competition and coexistence',
        'rainwater in tiny rock depression near lichen, bark texture surrounding colony, weathered surface showing lichen establishment substrate',
        'tiny invertebrate providing scale reference, neighboring lichen species showing community diversity, apothecia cluster showing reproduction',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🦅 AERIAL — Drone Composition, Geometric Patterns, Altitude
  // ═══════════════════════════════════════════════════════════════════════════
  AERIAL: [
    {
      name: 'The Turquoise Shallows',
      background: [
        'tropical coastline from 100m altitude showing turquoise-to-deep-blue water gradient, white sand beach as bright boundary line',
        'coral reef visible through crystal-clear water from above, organic branching patterns against white sand, depth color gradient',
        'tidal flat at low tide with water channels creating fractal dendritic patterns in sand, aerial abstract composition',
      ],
      lighting: [
        'midday vertical sun 5500K eliminating water surface reflection, maximum visibility into clear water, pure color pattern from above',
        'golden hour 4200K creating long shadow patterns on beach from palm trees, warm light enhancing sand and turquoise water contrast',
        'overcast 6500K even illumination removing glare from wet surfaces, tidal pattern visibility maximum without shadow interference',
      ],
      shadows: [
        'no ground shadows at midday (vertical sun), pure color-and-pattern composition, water transparency maximum',
        'palm tree shadows extending across beach as long graphic lines, boat shadow visible on shallow seabed below',
        'no shadows under overcast, tidal channel pattern as pure graphic design without shadow distraction',
      ],
      colors: [
        'tropical aerial: electric turquoise shallow water, deep navy in depth, white sand, green palm canopy, reef brown-orange beneath surface',
        'water gradient: transparent pale aqua at shore, vivid turquoise mid-zone, deep blue beyond reef edge, white wave-break line',
        'tidal palette: wet sand brown-gold, standing water reflecting sky blue, dry sand white, channel pattern as natural graphic design',
      ],
      bokeh: [
        'f/5.6 at altitude, everything razor-sharp from beach to reef to deep water, infinite depth of field at aerial distance',
        'f/8 with ND filter, entire coastal scene in perfect focus, no bokeh possible or desired at 50-100m altitude',
        'f/5.6 all-sharp, drone lens at altitude provides complete scene sharpness, pattern and texture defined throughout frame',
      ],
      expression: [
        'hidden geometry: coastline patterns invisible from beach level revealed as graphic design from above, nature as abstract art',
        'water as color medium: depth creating natural gradient palette from pale to deep, the most beautiful natural color transition',
        'tidal mathematics: dendritic drainage patterns showing fractal geometry of water flow, natural processes as visual mathematics',
      ],
      pose: [
        'orthogonal top-down showing pure 2D pattern of water, sand, and reef, flattened to graphic composition, no horizon visible',
        'high oblique 45-degree angle showing both pattern and 3D depth of water and terrain, palm trees providing scale',
        'negative space composition: vast turquoise water with single small boat or swimmer as tiny focal point, scale and solitude',
      ],
      action: [
        'boat wake creating white V-trail across turquoise water, movement trace on still surface, speed visible from above',
        'waves breaking on reef edge creating white foam line, rhythmic pattern of ocean pulse visible from altitude',
        'tide incoming with water front advancing across tidal flat, boundary between wet and dry moving visibly',
      ],
      retouching: [
        'water color enhancement for maximum turquoise impact, haze removal for clarity, sand-water boundary sharpness, horizon level if visible',
        'polarizer effect for water transparency (or CPL filter pre-capture), reef color beneath water surface revealed, contrast boost',
        'drone propeller shadow removal if in frame, color accuracy for water depth gradient, panoramic stitch for wide coastline',
      ],
      props: [
        'single boat or kayak providing scale in vast water, palm tree canopy cluster, reef structure visible through clear water',
        'beach umbrellas or footprints on sand providing human scale, tidal pool formations, rocky headland jutting into turquoise',
        'sandbar formation creating natural geometric shape in water, mangrove root patterns at water edge, swimmer or sea turtle',
      ],
    },
    {
      name: 'The Agricultural Mosaic',
      background: [
        'patchwork agricultural landscape from high altitude, geometric field patterns in varying crop colors and growth stages, rural mosaic',
        'rice paddy terraces carved into mountainside reflecting sky in flooded terraces, geometric staircase agriculture from above',
        'circular pivot irrigation fields creating perfect green circles in brown desert, geometric contrast of cultivation and wilderness',
      ],
      lighting: [
        'golden hour 4200K creating long shadows from trees and hedgerows between fields, shadow patterns doubling visual complexity',
        'midday flat light 5500K for maximum crop color differentiation, no shadow interference on field patterns',
        'overcast even light 6500K showing terraced water reflection without glare, field boundary lines clear and defined',
      ],
      shadows: [
        'hedgerow and tree shadows extending across fields at golden hour, natural grid lines of agricultural infrastructure visible in shadow',
        'no shadows at midday allowing pure color-block composition, each field a distinct color panel in the mosaic',
        'terrace wall shadows creating step pattern on mountainside, geometric shadow staircase following terrain contours',
      ],
      colors: [
        'agricultural mosaic: green wheat, golden rapeseed, brown fallow, dark plowed earth, hedgerow deep green, seasonal color blocks',
        'rice terrace: sky-blue water reflection, vivid green rice shoots, brown mud walls, mountainside gray-green, cloud white above',
        'irrigation circles: emerald green crop circles, tan-brown desert between, contrast of life and arid, geometric simplicity',
      ],
      bokeh: [
        'f/5.6 all-sharp, every field boundary and crop row visible from altitude, total scene sharpness required for pattern appreciation',
        'f/8 razor-sharp from near terrace to distant mountain, complete landscape-as-design visible and defined',
        'f/5.6 entire irrigation pattern sharp, circle geometry and crop rows visible, no depth-of-field limitation at aerial distances',
      ],
      expression: [
        'human imprint on landscape: millennia of agricultural shaping visible as geometric art, cultivation as landscape architecture',
        'seasonal color calendar: crop growth stages creating natural color palette that changes monthly, time visible in color from above',
        'geometric confrontation: human order (straight lines, circles, grids) meeting natural terrain (curves, slopes, rivers), two design languages',
      ],
      pose: [
        'orthogonal top-down converting landscape to abstract color-field painting, pure geometry visible without 3D depth distraction',
        'high oblique showing terrace depth and mountainside slope, 3D sculptural quality of agricultural earthworks visible',
        'wide panoramic stitched from multiple drone shots showing full mosaic extent, the big picture of agricultural landscape design',
      ],
      action: [
        'tractor creating fresh dark line across golden field, work in progress, agricultural process visible from above as drawing on earth',
        'flooding of rice terrace with water cascading down steps, seasonal agricultural cycle moment captured',
        'harvest in progress with combine leaving stubble pattern, before-and-after within single field, process as composition',
      ],
      retouching: [
        'crop color accuracy and saturation for maximum mosaic impact, field boundary definition, atmospheric haze removal at altitude',
        'terrace geometry straightening if drone angle introduced distortion, water reflection clarity, mountain detail in background',
        'panoramic stitch seamless blending, power line and road sign removal from pristine pattern, horizon level critical',
      ],
      props: [
        'farm buildings and silos providing scale among field pattern, tree-lined road creating leading line through mosaic, river through fields',
        'irrigation channels creating silver-line grid between green terraces, farming equipment as tiny dots providing scale reference',
        'access roads creating lines through crop circles, water storage ponds reflecting sky, tree windbreaks as dark boundaries between fields',
      ],
    },
    {
      name: 'The River Delta',
      background: [
        'river delta from high altitude showing dendritic branching pattern of waterways through sediment, fractal natural geometry',
        'braided river system with dozens of channels weaving through gravel bars, glacier-fed milky-blue water on gray glacial till',
        'river meander from directly above showing perfect oxbow curves, cutoff lakes, and point bar sediment deposits, geological process visible',
      ],
      lighting: [
        'midday vertical sun for maximum water-channel visibility without shadow, pure pattern composition, sediment colors accurate',
        'golden hour low angle creating shadow-lines along river bank edges, channel depth revealed by shadow within water corridors',
        'overcast even light showing water color accurately (glacial blue, sediment brown, clear green), no glare on water surfaces',
      ],
      shadows: [
        'no shadow at midday, river pattern as pure graphic design, water channels as dark lines in light sediment or vice versa',
        'golden hour shadows along river bank edges giving channels 3D depth visible from above, erosion cutbanks shadowed',
        'cloud shadows moving across river delta creating shifting light-dark patches on vast flat landscape, temporal dimension',
      ],
      colors: [
        'delta palette: brown sediment, blue-green water channels, dark mangrove green on islands, white sandy bars, ocean blue at delta mouth',
        'braided river: glacial milky-blue water, gray gravel bars, dark channel depths, mountain brown-gray, ice blue in distance',
        'meander tones: dark oxbow lake water, bright green meander scroll vegetation, sandy point bars, brown active channel, agricultural green floodplain',
      ],
      bokeh: [
        'f/5.6 all-sharp, every river channel and sediment bar defined, complete drainage pattern visible and crisp from altitude',
        'f/8 maximum sharpness across braided river system, gravel bar texture and water flow patterns all defined',
        'f/5.6 razor-sharp meander pattern, oxbow lake to active channel to floodplain all equally focused',
      ],
      expression: [
        'fractal nature: river delta branching pattern repeating at every scale, natural mathematics visible, chaos theory as landscape',
        'geological process: braided river constantly reshaping its channel network, the most dynamic landscape on earth visible from above',
        'deep time: meander evolution visible in abandoned oxbow lakes, geological history readable in landscape pattern like tree rings',
      ],
      pose: [
        'orthogonal top-down showing delta branching pattern as abstract tree design, river as root system visible, nature-as-diagram',
        'oblique angle showing braided river in valley context, mountain source visible in distance, complete system from source to spread',
        'tight frame on single meander showing perfect curve geometry, point bar and cutbank visible, geological textbook illustration',
      ],
      action: [
        'tidal bore advancing up delta channels, wave front visible as white line in brown water, ocean meeting river at dynamic boundary',
        'flood pulse visible as rising water covering gravel bars, braided river channels merging and expanding, seasonal hydrological event',
        'sediment plume where river meets ocean, brown freshwater fan spreading into blue sea, the endpoint of erosion visible',
      ],
      retouching: [
        'water channel definition enhancement, sediment color accuracy, atmospheric haze removal at altitude, pattern clarity boost',
        'panoramic stitch for complete delta extent, power line removal from pristine natural pattern, color grading for water differentiation',
        'cloud shadow management (keep or remove depending on composition), river surface glare reduction, meander geometry definition',
      ],
      props: [
        'fishing boats in delta channels providing scale, mangrove forest on delta islands, sand bars as geometric shapes in water flow',
        'bridge crossing river providing scale reference, oxbow lake with different water color than active channel, tributary junction',
        'sediment bars with distinct layered colors showing deposit history, tidal flat at delta mouth, bird flocks as dots on sandbar',
      ],
    },
    {
      name: 'The Forest Canopy',
      background: [
        'unbroken forest canopy from directly above showing tree crown pattern, individual trees visible as circular green elements in mosaic',
        'autumn forest from altitude with color gradient from green conifers through yellow-orange-red deciduous, seasonal color map',
        'cloud forest canopy with fog filling valleys between ridges, tree crowns emerging from mist like islands in white sea',
      ],
      lighting: [
        'midday flat light for maximum canopy color differentiation, no shadow between tree crowns, pure color-texture composition',
        'golden hour side-light creating shadow-depth between tree crowns, individual tree 3D form visible from canopy height variation',
        'overcast diffused light with fog adding atmospheric depth between forest ridges, luminous mist contrasting with dark canopy',
      ],
      shadows: [
        'no shadow at midday, forest canopy as flat texture pattern, crown boundaries visible as dark gaps between bright green domes',
        'individual tree shadows visible on neighboring crowns at golden hour, creating layered depth in previously flat canopy surface',
        'valley fog eliminating shadow, focus on crown-to-mist contrast, ridge lines emerging from white as dramatic revealed forms',
      ],
      colors: [
        'green canopy: 50 shades of green from dark conifer to bright deciduous, crown gap dark, canopy surface sunlit bright, tree species readable',
        'autumn aerial: blazing red maple, golden birch, orange oak, persistent green conifer, brown post-peak trees, color mosaic at landscape scale',
        'cloud forest: dark green canopy, white mist, exposed ridge brown, emergent tree crowns bright green above fog layer, atmospheric gray',
      ],
      bokeh: [
        'f/5.6 all-sharp from altitude, every tree crown boundary and canopy gap defined, complete forest structure visible',
        'f/8 canopy to horizon sharp, autumn color gradient fully defined across entire landscape extent',
        'f/5.6 sharp canopy and fog layers, ridge lines defined through mist, atmospheric depth without artificial blur',
      ],
      expression: [
        'crown shyness: the mysterious gaps between tree canopies where branches never touch, visible only from above, botanical mystery',
        'seasonal transformation: the same forest wearing completely different color clothes, autumn as nature wardrobe change from above',
        'forest breathing: fog rising from canopy as forest transpires, the forest as living organism visible at landscape scale',
      ],
      pose: [
        'orthogonal top-down showing crown mosaic pattern, tree gaps as dark veins in green tissue, biological tiling visible',
        'oblique angle across autumn hillside showing color gradient following slope, altitude and aspect determining color progression',
        'wide panoramic showing fog-filled valley with ridges emerging like green islands, atmospheric landscape-as-seascape composition',
      ],
      action: [
        'morning mist rising from canopy surface in wisps, forest transpiration visible, thermal activity in early sun creating movement',
        'logging road cutting through canopy as visible scar, environmental story told from above, impact visible in pattern disruption',
        'seasonal color wave progressing across hillside, green-to-red gradient showing autumn advancing, time as spatial pattern',
      ],
      retouching: [
        'green differentiation critical (avoid monotone green wash), crown boundary definition, atmospheric haze removal selectively',
        'autumn color accuracy and vibrancy, canopy texture sharpening, dead tree and gap visibility, panoramic stitch blending',
        'fog atmosphere preservation (do not dehaze), ridge line definition through mist, canopy-fog boundary management, natural mood',
      ],
      props: [
        'river visible cutting through forest canopy as dark meandering line, clearing or meadow as negative space in green, power of scale',
        'single emergent tree towering above canopy providing focal point, logging road or trail providing scale and human context',
        'waterfall visible through canopy gap, lake or pond reflecting sky within forest expanse, ridge line creating natural composition line',
      ],
    },
    {
      name: 'The Desert Geometry',
      background: [
        'sand dune field from above showing wind-created ripple patterns and shadow-lines, abstract geometric natural surface design',
        'salt flat with polygonal cracking pattern creating natural tessellation, white surface with dark crack lines, mathematical nature',
        'volcanic landscape from altitude showing lava flow patterns, crater formations, and geological color contrasts in barren terrain',
      ],
      lighting: [
        'golden hour extreme low-angle creating maximum shadow on dune ridges, every ripple casting shadow, texture revelation at maximum',
        'midday vertical sun on salt flat eliminating shadows for pure pattern documentation, white surface evenly illuminated',
        'side-light on volcanic terrain creating dramatic shadow in craters and lava tubes, geological 3D form revealed from above',
      ],
      shadows: [
        'dune shadows as primary compositional element: each ridge crest lit, each valley in deep shadow, two-tone abstract design',
        'no shadow on flat salt surface, crack pattern as pure graphic line drawing, minimalist black-line-on-white composition',
        'crater shadows creating dark circles and crescent-shadow patterns, lava flow shadows showing flow-front height and direction',
      ],
      colors: [
        'dune palette from above: warm golden-orange sunlit slopes, deep blue-violet shadow valleys, minimal palette maximum impact',
        'salt flat: pure white surface, dark gray-brown crack lines, distant mountain brown, vast pale blue sky, extreme minimalism',
        'volcanic: black lava flows, red-orange oxidized cinder, sulfur yellow vents, green oasis in crater, extreme geological color contrast',
      ],
      bokeh: [
        'f/5.6 all-sharp, every dune ripple and shadow-line defined, complete sand-sea pattern visible and crisp from altitude',
        'f/8 salt flat surface razor-sharp from center to horizon, polygon pattern defined throughout, no depth limitation at altitude',
        'f/5.6 volcanic terrain sharp, crater rims and lava flow textures defined, geological detail visible from survey altitude',
      ],
      expression: [
        'wind as sculptor: dune patterns revealing invisible air currents, wind-architecture frozen in sand, atmospheric physics as landscape art',
        'desiccation geometry: salt flat cracking following mathematical rules of shrinkage stress, nature solving engineering problems',
        'geological violence: volcanic terrain showing frozen moments of eruption and flow, destructive forces creating stark beauty',
      ],
      pose: [
        'orthogonal top-down on dune field converting 3D terrain to 2D abstract art, shadow-lines as brushstrokes on golden canvas',
        'top-down on salt flat showing polygon tiling as natural geometric design, centered framing of largest polygon for symmetry',
        'oblique angle on volcanic terrain showing both surface pattern and crater depth, 3D geological form visible from elevation',
      ],
      action: [
        'sand plume blowing off dune crest visible from above as thin golden streak, wind interaction with terrain captured from altitude',
        'mirage shimmer on salt flat distorting distant mountains, heat wave visible as atmospheric distortion even from above',
        'volcanic vent emitting steam visible as white plume against dark lava surface, geological activity in apparently dead landscape',
      ],
      retouching: [
        'dune shadow-highlight contrast optimization, sand color warmth accuracy, ripple pattern micro-contrast, horizon or frame level',
        'salt flat white balance accuracy (avoid blue or yellow cast), crack pattern definition, atmospheric haze removal for distance',
        'volcanic color accuracy (reds, blacks, sulfur yellow), haze removal, crater shadow detail, lava texture sharpening',
      ],
      props: [
        'single camel caravan or vehicle track providing scale in vast dune field, oasis palm cluster visible as green dot, wind erosion features',
        'vehicle tracks crossing salt flat as thin lines providing scale, salt crystal formations at close foreground, distant mountain range',
        'volcanic cone in distance providing geological context, steam vent plume, vegetation line showing altitude limit of life, lava tube opening',
      ],
    },
    {
      name: 'The Wetland Labyrinth',
      background: [
        'mangrove forest from above with labyrinthine waterways winding between root islands, complex organic pattern of water and vegetation',
        'peat bog landscape with pool-and-ridge pattern creating natural polka-dot design of dark water circles in green moss matrix',
        'river floodplain at high water with flooded forest showing tree crowns emerging from silver water surface, reflected sky',
      ],
      lighting: [
        'midday vertical sun for maximum water visibility between mangrove canopy, clear view into shallow channels, pattern definition',
        'overcast even light 6500K on bog surface showing pool water color accurately without glare, moss colors true',
        'golden hour on flooded forest with water surface reflecting warm sky between dark tree crown silhouettes, warm-cool contrast',
      ],
      shadows: [
        'mangrove canopy shadow on water below creating dark-and-bright mosaic, root shadow visible in shallow channel',
        'no shadow under overcast bog light, focus on pool-pattern geometry and moss color accuracy, minimal tonal distraction',
        'tree crown shadows on water surface interspersed with bright sky reflection patches, mosaic of dark and light on flood surface',
      ],
      colors: [
        'mangrove aerial: dark green canopy, brown-amber tidal water, exposed mud gray-brown, ocean blue at mangrove edge, root tangle brown',
        'bog palette: sphagnum green-orange-red, dark peat water (tannin brown), pale sedge yellow, distant conifer dark green, overcast gray sky',
        'flood forest: silver water reflecting gray sky, dark green tree crowns, warm brown bark visible above waterline, blue sky patches in reflection',
      ],
      bokeh: [
        'f/5.6 all-sharp, every mangrove channel and root island defined from altitude, complete labyrinth pattern visible',
        'f/8 bog pool pattern sharp across entire frame, moss texture and water surface both defined, pattern scale visible',
        'f/5.6 sharp flood extent and tree crown pattern, water-canopy contrast defined, environmental event documented from above',
      ],
      expression: [
        'organic labyrinth: mangrove channel network creating natural maze visible only from above, life-architecture at landscape scale',
        'self-organizing pattern: bog pool formation following physical rules of water and peat accumulation, emergent order from simple rules',
        'seasonal event: forest flood as annual ecological renewal visible from above, water as landscape transformer',
      ],
      pose: [
        'orthogonal top-down on mangrove showing pure channel-island pattern, organic branching network as abstract design',
        'top-down centered on bog pool cluster showing size-distribution pattern and spacing geometry, natural statistical design',
        'oblique angle across flooded forest showing extent of water and crown-island pattern, recession to distant dry land',
      ],
      action: [
        'tidal flow visible as current lines in mangrove channels, sediment plumes showing water movement direction from above',
        'bog surface water level change visible at pool edges, seasonal hydrological cycle moment, water-line detail',
        'flood water advancing through forest visible as silver front moving between dark tree bases, environmental event in progress',
      ],
      retouching: [
        'channel-canopy contrast enhancement, water color accuracy in different depths, haze removal for mangrove-extent visibility',
        'bog color accuracy (sphagnum can be green, orange, red, or brown), pool water clarity, overall color balance for overcast',
        'flood water reflection management, tree crown definition, panoramic stitch for floodplain extent, atmospheric haze removal',
      ],
      props: [
        'fishing boat in mangrove channel providing scale, bird colonies on mangrove islands visible as white dots, tidal flat at edge',
        'boardwalk across bog visible as thin line providing human scale, cotton grass patches as white dots in green, single birch tree',
        'house or road at flood edge showing human-water boundary, tributary junction, submerged fence line visible through shallow water',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌌 ASTRO — Milky Way, Aurora, Star Tracking, Long Exposure
  // ═══════════════════════════════════════════════════════════════════════════
  ASTRO: [
    {
      name: 'The Galactic Core',
      background: [
        'Milky Way core rising above volcanic mountain silhouette, dense star field and nebula glow, Sagittarius region at zenith',
        'galactic center arching over ancient stone formation (dolmen, standing stones, or desert arch), cosmic scale against human history',
        'Milky Way reflected in perfectly still alpine lake, doubled galaxy creating symmetry between sky and water',
      ],
      lighting: [
        'starlight and galactic glow as sole illumination, deep blue-black sky 7000K+, subtle light-painting on foreground rocks with warm 3200K flashlight for 3 seconds',
        'no artificial light, Milky Way core providing enough ambient for mountain silhouette definition, airglow green band on horizon',
        'moonless night with faint zodiacal light cone rising from horizon, natural pre-dawn or post-sunset sky glow providing horizon definition',
      ],
      shadows: [
        'no conventional shadows, landscape as dark silhouette against bright star field, mountain outline defined by star density difference',
        'very subtle modeling on light-painted foreground rocks, warm directional light from flashlight creating dimensional feel on stone',
        'reflection doubles the sky in lake surface, dark shoreline band separating real and reflected galaxy, natural frame line',
      ],
      colors: [
        'galactic palette: warm golden-brown Milky Way core, cool blue-white star field, dark lane dust as black river, red emission nebulae, green airglow horizon',
        'earth-and-cosmos: warm light-painted sandstone foreground against cool blue sky, temperature contrast between ground and sky',
        'reflection palette: galaxy colors doubled in water with slight desaturation in reflection, silver lake surface, dark mountain silhouette divide',
      ],
      bokeh: [
        'f/1.4 wide open for maximum star brightness on 14mm lens, landscape at hyperfocal distance effectively sharp, stars as bright points',
        'f/2 slight improvement in corner star shapes versus f/1.4, still gathering maximum light, focus on infinity for sharp star points',
        'f/2.8 sharpest star points across frame but requires higher ISO to compensate, used when lens has poor wide-open corner performance',
      ],
      expression: [
        'cosmic perspective: our galaxy seen edge-on from within, 100 billion stars rendered as luminous band, existential scale encounter',
        'ancient alignment: human-built stone structure beneath galaxy suggesting millennia of sky-watching, continuity of wonder',
        'infinite reflection: galaxy mirrored in water creating vertigo of infinite depth above and below, boundary between real and reflected dissolved',
      ],
      pose: [
        'foreground anchor in lower third, Milky Way core as diagonal hero from lower-left to upper-right, classic astro composition',
        'panoramic multi-frame stitch showing complete Milky Way arc horizon to horizon, landscape as thin strip at bottom',
        'vertical composition with Milky Way core rising from behind mountain peak, peak as arrow pointing into galaxy center',
      ],
      action: [
        'shooting star streaking across Milky Way caught during long exposure, bright fireball with fragmentation trail',
        'satellite or ISS trail cutting straight line across star field, technology transiting ancient sky, speed contrast',
        'zodiacal light cone brightening as it rises from horizon, interplanetary dust catching sunlight, rarely photographed phenomenon',
      ],
      retouching: [
        'noise reduction preserving star points and nebula detail, light pollution gradient removal from horizon, sky color balance to 3800-4200K',
        'image stacking 15 frames for noise reduction while preserving star detail, tracked sky composite with untracked foreground',
        'Milky Way structure enhancement with luminosity masking, dark lane definition, nebula color boost measured and natural',
      ],
      props: [
        'iconic silhouette landmark (arch, tree, mountain) anchoring cosmic scene to earthly location, sense of place beneath universe',
        'small figure with red headlamp providing human scale against galaxy, campfire glow warming foreground, tent as shelter beneath stars',
        'still water surface creating reflection, ancient stone structure providing historical depth, road or trail as leading line into sky',
      ],
    },
    {
      name: 'The Aurora Symphony',
      background: [
        'aurora borealis green curtains dancing above snow-covered Nordic landscape, birch forest and frozen lake, winter night scene',
        'intense aurora storm with multiple colors (green base, pink-purple upper) rippling above arctic coastline with dark sea reflecting glow',
        'aurora australis visible from southern hemisphere location, green band above snow-capped mountain range, rare and remote capture',
      ],
      lighting: [
        'aurora green glow (557.7nm oxygen emission) illuminating landscape below with otherworldly green tint, dynamic intensity shifting',
        'intense aurora storm creating sufficient light for landscape detail, purple-red upper curtains adding warm component to cool green base',
        'faint aurora arc above dark landscape, moonlight crescent providing gentle fill on snow, dual natural night-light sources',
      ],
      shadows: [
        'aurora-cast green-tinted shadow on snow surface, shifting as curtains pulse, otherworldly shadow-light interplay',
        'near-shadowless in intense aurora, landscape bathed in diffuse green glow from all parts of sky simultaneously',
        'crescent moon creating subtle shadow on landscape while aurora provides green fill, dual shadow-light interaction',
      ],
      colors: [
        'aurora palette: vivid green curtains (dominant), pink-purple upper edges, blue-white star field between, white snow below with green tint',
        'aurora storm: deep green, bright pink, rare red at altitude, reflected in dark water or snow, sky as living color display',
        'subtle aurora: pale green band, deep blue star-field sky, white mountain snow, dark landscape silhouette, understated cosmic light',
      ],
      bokeh: [
        'f/2.8 for bright aurora curtain detail, sharp at infinity capturing both aurora structure and star points behind',
        'f/1.4 for faint aurora capturing maximum light, wider aperture trading corner sharpness for sensitivity',
        'f/2 balance between aurora brightness capture and star-point quality, most common professional choice for aurora',
      ],
      expression: [
        'sky dancing: aurora as living entity rippling and pulsing across sky, magnetic field made visible, charged particle poetry',
        'planetary shield: visible evidence of Earth magnetosphere deflecting solar wind, science as spectacle, protection as beauty',
        'once-in-a-lifetime storm: rare intense aurora with red oxygen emission, colors most people never see, peak solar maximum event',
      ],
      pose: [
        'wide panoramic showing aurora curtain extent from horizon to horizon, landscape as thin anchor strip, sky as theater',
        'reflection composition with aurora above and mirrored in lake or fjord below, doubled spectacle, center horizon line',
        'vertical composition showing aurora curtain height from ground-level trees to overhead zenith, conveying the sky-filling scale',
      ],
      action: [
        'aurora curtain mid-ripple captured at fast shutter (4 seconds) showing curtain fold structure rather than smooth glow',
        'corona burst directly overhead with rays shooting outward from zenith, the rarest aurora formation, looking straight up',
        'aurora reflecting in still water with slight ripple distorting reflection, natural double with imperfect symmetry adding life',
      ],
      retouching: [
        'aurora color accuracy (avoid over-saturation of green), noise reduction preserving curtain structure, star point preservation',
        'snow white balance correction (aurora turns it green in camera), foreground noise reduction, aurora-landscape blending natural',
        'multiple exposure blend for optimum aurora and foreground detail, light pollution removal from distant towns, horizon level',
      ],
      props: [
        'snow-covered birch forest providing foreground texture and Nordic atmosphere, frozen lake as reflection surface, small cabin with warm window glow',
        'coastal rocks and dark sea reflecting aurora, small lighthouse or navigation marker, aurora reflecting in tidal pools',
        'lone tent with warm interior glow providing human element beneath cosmic display, snow-covered peak as silhouette, sled dogs',
      ],
    },
    {
      name: 'The Star Trail Vortex',
      background: [
        'concentric star trail circles around Polaris above mountain peak, Earth rotation rendered as cosmic geometry, 3-hour exposure composite',
        'star trails over desert landscape with Joshua trees or saguaro cacti as foreground silhouettes, clear-sky star density maximum',
        'star trails reflected in still water creating doubled vortex pattern, celestial rotation mirrored, abstract natural geometry',
      ],
      lighting: [
        'star trails as sole light source accumulating over hours, combined starlight illuminating landscape faintly, no artificial light',
        'brief warm light-painting (3200K flashlight for 5 seconds) during multi-hour star trail to reveal foreground detail and texture',
        'crescent moonrise during star trail adding brief landscape illumination, moon trail as brightest streak across star circle pattern',
      ],
      shadows: [
        'no conventional shadow in star-trail photography, landscape defined by silhouette against accumulated star-light sky',
        'brief light-painting during exposure creating momentary shadow modeling on foreground, frozen within cumulative star trail image',
        'moonlit interlude creating brief shadow pattern overlaid on long-exposure star circle, time-blended shadow',
      ],
      colors: [
        'star trail spectrum: blue-white hot stars, yellow-white sun-like stars, orange-red cooler stars, creating colored concentric arcs around pole',
        'desert star trail: warm foreground from light-painting, cool blue star trails, Milky Way section as bright band disrupting circles',
        'reflected trails: star colors doubled in water with slight diffusion in reflection, dark landscape band dividing real and reflected vortex',
      ],
      bokeh: [
        'f/4 for sharp star trails as thin lines (not fat blobs), foreground at hyperfocal distance sharp, ISO 400-800 for long cumulative exposure',
        'f/2.8 gathering more star light for brighter trails but wider lines, shorter total exposure needed, more stars visible per frame',
        'f/5.6 thinnest trail lines with maximum geometric precision, requires highest ISO or longest total time to compensate',
      ],
      expression: [
        'Earth rotation proof: the cosmos appears fixed while we spin, star trails as evidence of planetary motion, science as long-exposure art',
        'deep time exposure: accumulating 3-4 hours of cosmic movement into single frame, time itself as photographic medium',
        'celestial pole: the one fixed point in the northern sky around which all stars rotate, visual anchor of cosmic geometry',
      ],
      pose: [
        'Polaris (celestial pole) centered in upper frame with concentric trail circles radiating outward, foreground anchor below center',
        'foreground silhouette in lower third with star trail vortex filling sky above, classic earth-below-cosmos composition',
        'star trails reflected in water with horizon at exact center, vortex above and inverted vortex below, maximum symmetry',
      ],
      action: [
        'single bright meteor cutting straight line across curved star trails, straight-vs-curved geometric contrast, lucky capture within hours',
        'aircraft light trail creating dotted line across star circle pattern, modern technology transiting ancient sky rotation',
        'cloud passage partially obscuring star trails for part of exposure, creating gap pattern in circles, weather as compositional element',
      ],
      retouching: [
        'frame stacking (200+ 30-second exposures) with gap removal and satellite-trail cleanup, star trail continuity and brightness balance',
        'noise reduction in cumulative stack, hot pixel removal, light pollution gradient subtraction, star color preservation in stacking',
        'foreground detail from light-painted frames composited with star trails, seamless blend at skyline, color temperature management',
      ],
      props: [
        'iconic foreground silhouette (lone tree, rock formation, lighthouse) as fixed anchor against rotating sky, grounding cosmic abstraction',
        'old building or ruins connecting human time to cosmic time, stone walls and star circles contrasting impermanence and permanence',
        'still water surface providing reflection, desert vegetation silhouettes (distinctive species for location identity), vehicle as light source brief',
      ],
    },
    {
      name: 'The Lunar Landscape',
      background: [
        'full moon rising behind mountain range captured with 600mm telephoto, crater detail visible on lunar surface, mountain silhouette to scale',
        'crescent moon setting into colorful western horizon at twilight, earthshine faintly illuminating dark side, Venus nearby as bright point',
        'lunar eclipse blood moon above landscape, deep red lunar disc among stars, eerie red-glow ambient on foreground terrain',
      ],
      lighting: [
        'full moonlight at 4100K illuminating landscape as pale daylight simulation, 5-minute exposure rendering shadow detail visible',
        'twilight ambient 5000-8000K gradient from warm west to cool east, crescent moon self-illuminated above gradient horizon',
        'blood moon casting deep red ambient during total eclipse, landscape in faint crimson-tinted illumination, stars visible around red disc',
      ],
      shadows: [
        'moonlit shadows nearly identical to sunlit shadows but cool-blue tinted, long and well-defined in full moonlight, 5-minute exposure',
        'no ground shadows at twilight from crescent moon (too faint), landscape detail from ambient twilight glow only',
        'eclipse shadow: Earth shadow crossing moon creating curved shadow-line on lunar surface, the shadow of our own planet',
      ],
      colors: [
        'moonrise palette: warm orange-gold full moon near horizon (atmospheric refraction), cool blue-gray landscape, deep blue sky gradient',
        'twilight crescent: yellow-white crescent, blue twilight sky gradient, orange-pink western horizon, Venus white point, deep blue overhead',
        'eclipse blood: deep copper-red lunar disc, star field blue-white, landscape in dark red ambient, sky shifting from blue to red at moon',
      ],
      bokeh: [
        'f/8 at 600mm for tack-sharp lunar surface detail and landscape silhouette definition, telephoto compression placing moon huge against terrain',
        'f/4 at 200mm for crescent and earthshine detail, wide enough field to show Venus and horizon context, sharp across frame',
        'f/2.8 for eclipse with ISO 1600-3200 capturing red moon detail while preserving surrounding star field visibility',
      ],
      expression: [
        'lunar presence: the moon impossibly large on telephoto horizon, our nearest neighbor rendered monumental, scale illusion through optics',
        'celestial mechanics: crescent phase showing geometry of sun-moon-earth alignment, earthshine revealing reflected-reflected light, orbital poetry',
        'shadow of Earth: total lunar eclipse showing our planet shadow cast on another world, cosmic geometry visible, truly rare event',
      ],
      pose: [
        'telephoto compression placing huge full moon directly behind mountain peak or landmark, moon-on-peak alignment requiring precise positioning',
        'crescent low in frame with twilight gradient occupying most of composition, thin bright curve in vast color field',
        'blood moon centered in star field with landscape silhouette as base, eclipse as focal hero, everything else as context and frame',
      ],
      action: [
        'moonrise through atmospheric distortion creating flattened elliptical shape, refractive distortion at horizon as dynamic moment',
        'ISS transit across lunar disc captured at 1/2000, tiny silhouette crossing bright moon in fraction of a second, timing challenge',
        'eclipse progression from partial to total in composite showing curved shadow advancing across lunar surface, time sequence',
      ],
      retouching: [
        'HDR blend for moon surface detail with landscape exposure, lunar highlight recovery, landscape shadow detail, color-temperature accuracy',
        'earthshine enhancement on dark side of crescent without over-processing, twilight gradient accuracy, Venus diffraction spike management',
        'eclipse red color accuracy (not orange, not purple — copper-red), star field noise reduction, composite timing accuracy in progression',
      ],
      props: [
        'iconic landmark silhouette providing scale against moon disc, telephoto alignment requiring hours of planning and precise GPS location',
        'venus or bright planet near crescent providing celestial context, thin cloud wisps partially veiling moon for atmosphere',
        'landscape element silhouetted against eclipse-red sky, telescope or camera setup (self-referential astro), fellow observers as tiny figures',
      ],
    },
    {
      name: 'The Meteor Storm',
      background: [
        'Perseid or Geminid meteor shower radiating from constellation radiant point, multiple bright streaks across Milky Way star field',
        'bright fireball meteor with fragmentation trail above dark landscape, green and orange trail colors from atmospheric entry',
        'pre-dawn meteor shower above eastern horizon with zodiacal light cone, meteors appearing to converge from single sky point',
      ],
      lighting: [
        'no artificial light, dark sky preserve conditions, stars and Milky Way providing ambient, meteors as brief bright streaks of self-illumination',
        'fireball illuminating landscape below for fraction of a second, brief green-white flash casting momentary shadows, captured in long exposure',
        'pre-dawn sky beginning to lighten at eastern horizon, meteor trails visible against darkest western sky, transitional lighting moment',
      ],
      shadows: [
        'no conventional shadow, landscape as silhouette, bright meteor trail as only dynamic light source creating momentary flash-shadow',
        'fireball momentary shadow: brief flash casting landscape shadows captured within long exposure, shadows point away from meteor position',
        'no shadow, emphasis on sky pattern of meteor trails radiating from common origin point, geometric convergence composition',
      ],
      colors: [
        'meteor spectrum: green (magnesium), orange (sodium), white (velocity), blue (iron) trails depending on meteoroid composition, star field behind',
        'fireball colors: initial bright white, green head, orange-red persistent trail, fragmentation sparks yellow, smoke trail gray against stars',
        'dawn meteor: warm eastern horizon orange-pink, cool dark western sky with blue star field, meteor trails as white-green streaks on gradient',
      ],
      bokeh: [
        'f/2 wide open on 14mm for maximum meteor trail capture across widest possible sky area, stars as sharp points, landscape sharp at hyperfocal',
        'f/1.4 maximum aperture for catching faint meteor trails, trading corner quality for sensitivity, most meteors per frame',
        'f/2.8 sharper star points and trails, fewer faint meteors captured but brighter ones well-defined, quality over quantity approach',
      ],
      expression: [
        'cosmic rain: Earth passing through comet debris trail, particles older than solar system burning in our atmosphere, deep time meets instant',
        'fireball moment: rare bright meteor creating once-in-a-decade spectacle, the lucky capture every astro photographer dreams of',
        'radiant geometry: all shower meteors appearing to originate from single constellation point, perspective effect of parallel paths',
      ],
      pose: [
        'radiant point at upper-third intersection with trails radiating outward across frame, landscape anchor in lower quarter',
        'ultra-wide showing maximum sky for catching meteor trails anywhere in frame, landscape as minimal strip at bottom',
        'composite of 4-hour session showing all captured meteors in single frame radiating from common point, cumulative shower pattern',
      ],
      action: [
        'bright meteor mid-streak with visible fragmentation, trail showing color variation along length, head brightest with fade behind',
        'double meteor crossing paths caught in same frame, rare geometric moment, two lines intersecting in star field',
        'persistent train from bright meteor glowing and distorting in upper atmosphere winds minutes after passage, ghostly sky-smoke',
      ],
      retouching: [
        'meteor trail composite: genuine trails from session composited into single frame showing shower pattern, each trail authentic but combined',
        'noise reduction preserving faint meteor trails while cleaning inter-trail sky, satellite trail removal (straight lines vs curved meteor trails)',
        'fireball trail color accuracy, background Milky Way enhancement, landscape foreground detail from separate shorter exposure, seamless blend',
      ],
      props: [
        'telescope or camera setup silhouette showing observer context, Milky Way as background for meteor trails, familiar constellation as orientation',
        'mountainous or desert horizon providing dark-sky location identity, observatory dome silhouette, lone tree for foreground anchor',
        'tent or campfire providing human warmth beneath cold cosmic spectacle, fellow observers as tiny lit figures, red headlamp dots',
      ],
    },
    {
      name: 'The Planetary Conjunction',
      background: [
        'close planetary conjunction of two or more bright planets above twilight horizon, tight grouping in colorful sky gradient',
        'planetary alignment string with multiple planets visible along ecliptic plane, pre-dawn or post-sunset sky, celestial geometry visible',
        'planet near bright star cluster or nebula (Venus near Pleiades) creating rare celestial proximity, telephoto detail of both subjects',
      ],
      lighting: [
        'civil twilight gradient providing colorful sky backdrop against which planets shine as bright points, 5000-10000K sky gradient',
        'deep twilight to full dark sky transition, planets becoming brighter as sky darkens, timing critical for optimal brightness-to-sky ratio',
        'no artificial light, planets as self-luminous points against dark or twilight sky, landscape lit by ambient twilight if included',
      ],
      shadows: [
        'no shadow from planetary light (too faint), landscape detail from twilight ambient only, planets as bright accents in sky composition',
        'no conventional shadow, composition is primarily sky-based with landscape as framing element at bottom of frame',
        'twilight landscape casting gentle shadow from western sky glow, eastern sky darker where planets may be better visible',
      ],
      colors: [
        'conjunction palette: planet colors (Venus brilliant white, Jupiter white-yellow, Mars distinct orange-red, Saturn pale gold), twilight gradient behind',
        'twilight spectrum: warm orange-peach west through magenta to deep blue-purple zenith, planet colors as punctuation points on gradient',
        'deep sky: dark blue-black with planet colors distinguishable, nearby stars white, nebula or cluster as fuzzy glow, telephoto detail',
      ],
      bokeh: [
        'f/4 at 200mm for tight conjunction portrait showing planet discs (not just points), separation distance visible, atmospheric dispersion color',
        'f/2.8 at 50mm for wide conjunction context with landscape, planets as bright points in twilight, composition over planet detail',
        'f/5.6 at 400mm for planet-near-deep-sky-object, tracking mount for long exposure, planet as bright disc near fuzzy cluster',
      ],
      expression: [
        'celestial mechanics visible: rare alignment showing orbital geometry, planets that are millions of miles apart appearing to touch, perspective magic',
        'ecliptic plane visualization: multiple planets strung along the same sky path revealing the flat disc of our solar system, orbital architecture',
        'rare event: great conjunction (Jupiter-Saturn once per 20 years), triple conjunction, or occultation, genuinely rare astronomical moment',
      ],
      pose: [
        'tight telephoto framing of conjunction pair with sky gradient background, planets large enough to show disc rather than point, minimal composition',
        'wide view with planets embedded in twilight sky above landscape silhouette, event contextualized in earthly setting',
        'multiple planets along ecliptic creating diagonal line across frame, each labeled by color difference, solar system diagram in real sky',
      ],
      action: [
        'planets approaching closest conjunction over successive nights documented as composite, orbital motion visible across days',
        'thin crescent moon joining planetary conjunction creating triple or quadruple celestial grouping, the most photogenic sky event',
        'planet setting behind mountain silhouette with atmospheric refraction creating color fringing, celestial body touching earth horizon',
      ],
      retouching: [
        'planet color accuracy (Mars must read as orange-red not generic white), atmospheric dispersion correction, sky gradient smoothness',
        'composite of multiple nights showing conjunction approach and separation, accurate sky background between frames, time-lapse documentation',
        'tracking-mount composite: sharp planets/stars from tracked sky blended with sharp foreground from untracked exposure, seamless horizon blend',
      ],
      props: [
        'iconic landmark silhouette providing earthly context beneath planetary event, telescope pointing at conjunction, crescent moon as bonus',
        'twilight clouds partially framing planets adding atmospheric depth, reflection in water doubling the conjunction, horizon tree line',
        'observatory or historic monument connecting human observation tradition with current celestial event, deep cultural-astronomical resonance',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌺 GARDEN — Horticulture, Garden Design, Botanical
  // ═══════════════════════════════════════════════════════════════════════════
  GARDEN: [
    {
      name: 'The English Border',
      background: [
        'classic English herbaceous border at peak summer bloom, layered planting from low edging to tall delphiniums, brick wall behind',
        'cottage garden overflowing with mixed perennials and annuals, picket fence, gravel path, climbing roses on arch',
        'formal garden double border flanking grass walk, precisely graded height from front to back, yew hedge background',
      ],
      lighting: [
        'early morning 4500K soft warm sidelight across border face, dew still on petals, flowers facing east catching first golden rays',
        'backlight through translucent petals at golden hour 3500K, delphinium and foxglove spires glowing, warm atmosphere',
        'overcast 5800K even illumination for accurate flower color documentation, no blown white petals, full tonal range preserved',
      ],
      shadows: [
        'morning sidelight creating gentle depth shadows between plant layers, showing border structure from front to back, dimensional planting',
        'backlit plant shadows stretching toward camera along path, rim-lit flower spires against darker hedge background',
        'minimal shadow under overcast, focus on flower color fidelity and planting pattern visibility without shadow distraction',
      ],
      colors: [
        'English border palette: blue delphinium, pink rose, white phlox, yellow rudbeckia, purple salvia, green foliage layers, warm brick wall',
        'cottage garden: rose pink, lavender purple, hollyhock mix, foxglove speckled, white daisy, green abundance, weathered wood fence',
        'formal border: designed color scheme (cool blues and silvers OR hot reds and oranges), yew hedge dark green, grass path bright green',
      ],
      bokeh: [
        'f/8 sharp from front edging plants to back border and wall, showing complete planting scheme and design structure',
        'f/4 single specimen rose sharp in foreground against soft pastel-colored border wash behind, plant portrait within garden context',
        'f/11 maximum depth showing border width and layered planting from edge to hedge, garden architecture fully visible',
      ],
      expression: [
        'designed abundance: the carefully planned illusion of natural profusion, every plant placed but looking effortlessly wild',
        'peak moment: the two-week window when the gardener planned combinations bloom together, months of work culminating in this scene',
        'English garden heritage: centuries of horticultural tradition visible in plant selection, placement, and backdrop, cultural landscape',
      ],
      pose: [
        'camera at border height (waist level) looking along border showing depth of planting, path leading eye through composition',
        'slightly elevated viewpoint showing border COLOR pattern from above, design intent visible in plant placement and color blocking',
        'gate or arch frame composition with border visible through opening, garden room effect, framed invitation into planted space',
      ],
      action: [
        'bee working through border flowers, pollinator activity showing garden alive, insect mid-flight between blooms',
        'morning dew dripping from petal edge, water droplet catching light, freshness of garden at dawn captured',
        'gentle breeze rustling tall delphinium and grass spires, slight motion blur at tips, wind in the garden moment',
      ],
      retouching: [
        'spent flower and brown leaf removal, wall mortar color accuracy, flower color true to variety, green foliage healthy appearance',
        'weed removal from gravel path, fence straightening if tilted, border edge definition, natural vibrance not over-saturated',
        'hedge top line straightening, path level correction, sky exposure management, overall garden looks maintained and at peak',
      ],
      props: [
        'gravel path leading along border providing access and composition line, weathered terra cotta pot at border edge, garden bench in alcove',
        'climbing rose on wall or arch providing vertical dimension, garden tools suggesting recent work, watering can at path edge',
        'stone edging defining border line, sundial or birdbath as focal point, garden gate or arch as framing element',
      ],
    },
    {
      name: 'The Japanese Zen',
      background: [
        'raked gravel zen garden with carefully placed stones, moss mounds, borrowed scenery of maple tree beyond wall, minimalist perfection',
        'Japanese stroll garden with stone lantern, moss path, maple canopy overhead, tsukubai water basin, borrowed mountain view',
        'tea garden (roji) approach with stepping stones through moss, bamboo fence, stone water basin, simple gate, wabi-sabi aesthetics',
      ],
      lighting: [
        'filtered morning light through maple canopy creating dappled pattern on moss and gravel, 4800K warm-cool interplay, peaceful ambiance',
        'overcast 5500K providing shadowless even illumination on raked gravel pattern, every line and curve defined without shadow distraction',
        'late afternoon side-light through bamboo fence creating striped shadow pattern across moss path, light as design element in garden',
      ],
      shadows: [
        'maple leaf shadows on raked gravel creating organic pattern overlay on geometric rake lines, two design systems interacting',
        'no shadow under overcast, raked pattern as pure graphic design, stone placement composition in even light',
        'bamboo fence shadow stripes across moss creating rhythmic pattern, shadow integrated into garden aesthetic as planned element',
      ],
      colors: [
        'zen palette: white-gray gravel, dark stone, vivid green moss, maple red (autumn) or green (summer), weathered wood warm brown',
        'stroll garden: moss emerald green, stone gray, lantern patinated green-brown, maple seasonal color, water dark mirror',
        'tea garden: muted wabi-sabi tones: gray stone, green moss, brown bamboo, weathered wood, restrained and deliberate color poverty',
      ],
      bokeh: [
        'f/8 sharp from near gravel to distant borrowed scenery, showing complete garden composition including background landscape',
        'f/4 single stone or lantern sharp against soft moss and gravel background, isolating specimen object within garden context',
        'f/11 full depth showing stepping stone path from entrance to destination, complete journey visible and sharp',
      ],
      expression: [
        'designed emptiness: zen garden as meditation space where absence is presence, gravel representing water, stones as islands, mind as ocean',
        'borrowed scenery: garden designed to incorporate distant landscape as backdrop, boundary dissolved between cultivated and wild',
        'wabi-sabi: beauty in imperfection, patina, wear, and natural aging visible in every garden element, time as design collaborator',
      ],
      pose: [
        'low angle from veranda level across raked gravel, viewing position as designed, the garden seen as intended by its creator',
        'stepping-stone path as leading line from gate to teahouse, vanishing point composition through garden rooms',
        'stone arrangement as focal point centered in frame, surrounding gravel pattern radiating outward, formal contemplative composition',
      ],
      action: [
        'water flowing from bamboo spout (shishi-odoshi) into stone basin, moment of pour captured, sound implied through motion',
        'single autumn maple leaf falling toward raked gravel surface, impermanence meeting order, the quintessential Japanese garden moment',
        'rain creating ripple patterns in gravel garden puddles, dry landscape garden temporarily transformed by water, ironic poetry',
      ],
      retouching: [
        'gravel rake line definition and continuity, moss color accuracy (vivid green), stone texture clarity, overall garden maintenance appearance',
        'fallen debris removal from pristine gravel surface, bamboo fence alignment check, water basin clarity, natural patina preservation',
        'maple leaf color accuracy to season, borrowed scenery haze management, overall color restraint (not oversaturated), horizon and verticals level',
      ],
      props: [
        'stone lantern (toro) as focal point, raked gravel representing water, carefully placed stones as island groups, moss as ground cover design',
        'bamboo fence (various styles) as boundary and aesthetic element, tsukubai water basin, stepping stones as path rhythm',
        'maple tree providing canopy color and dappled light, bamboo grove as background texture, stone bridge over dry stream bed',
      ],
    },
    {
      name: 'The Rose Garden',
      background: [
        'formal rose garden at peak June bloom with climbing roses on pergola, bush roses in circular beds, grass paths between',
        'old English walled rose garden with weathered brick, climbing David Austin roses covering walls, mixed underplanting',
        'rose arbor tunnel covered in rambling roses, path underneath leading to garden focal point, overhead canopy of blooms',
      ],
      lighting: [
        'early morning 4800K soft directional light on rose faces, dew still present on petals, warm glow on warm-colored flowers',
        'overcast 5800K ideal for rose photography: no blown-out white or pale roses, full petal detail preserved, color accurate',
        'backlight through translucent rose petals at golden hour 3500K, petals glowing from within, luminous stained-glass quality',
      ],
      shadows: [
        'morning sidelight creating gentle shadow between rose layers, bush form visible, depth of planting shown through shadow modeling',
        'minimal shadow under overcast, focus entirely on rose color and form fidelity, petal detail without harsh contrast',
        'backlit rose shadow on nearby leaves, translucent petals nearly shadowless, surrounding foliage in silhouette behind luminous blooms',
      ],
      colors: [
        'rose spectrum: deep crimson, soft pink, pure white, apricot, warm yellow, magenta, lavender — variety showcase in single garden',
        'David Austin palette: soft muted tones — blush pink, pale apricot, creamy white, old gold — never harsh, always sophisticated',
        'single-color theme: all-white rose garden (purity, formality) OR all-red (passion, drama), monochrome planting for maximum impact',
      ],
      bokeh: [
        'f/3.5 single rose bloom sharp against soft colored wash of other blooms behind, classic rose portrait isolation in garden context',
        'f/8 full garden view showing planting design, pergola structure, path layout, garden architecture with roses as decoration',
        'f/4 rose cluster sharp against dark wall background, wall providing clean backdrop, group portrait of multiple blooms',
      ],
      expression: [
        'peak rose moment: the two-week window of first flush when every bush blooms simultaneously, the rose gardener ultimate reward',
        'fragrance implied: full open blooms suggesting perfume in warm air, the multi-sensory garden experience captured visually',
        'heritage and romance: the rose as cultural symbol, garden as emotional landscape, beauty cultivated over centuries of breeding',
      ],
      pose: [
        'single bloom filling frame at macro-portrait distance, petal spiral visible, center details sharp, artistic botanical portrait',
        'path perspective between rose beds looking toward pergola or focal point, roses flanking both sides, immersive garden walk',
        'overhead slightly elevated showing circular rose bed pattern and planting design, color blocks arranged in geometric scheme',
      ],
      action: [
        'bee entering rose bloom center, pollination moment, pollen visible on insect legs, garden ecology in action',
        'petal dropping from fully open rose, single petal mid-fall, peak passing into graceful decline, transience of bloom',
        'morning dew drop running down petal curve catching light as tiny bright trail, freshness of garden dawn',
      ],
      retouching: [
        'rose color accuracy to named variety (critical for garden documentation), petal blemish minor cleanup, leaf spot removal',
        'spent bloom removal in post if not caught in preparation, grass path green accuracy, pergola straightening if needed',
        'wall mortar detail preservation, rose foliage healthy green (not yellowish), overall garden appears well-maintained and at peak',
      ],
      props: [
        'pergola or arch structure supporting climbing roses, gravel or grass path as composition line, garden bench beneath roses',
        'weathered brick wall as backdrop providing color contrast and texture, terra cotta pot with specimen rose, garden label or marker',
        'watering can or pruning shears suggesting care and cultivation, birdbath among beds, sundial or armillary sphere as focal point',
      ],
    },
    {
      name: 'The Kitchen Garden',
      background: [
        'productive kitchen garden with raised beds of vegetables and herbs in neat rows, bean poles and tomato cages, cottage in background',
        'potager-style ornamental vegetable garden with geometric bed layout, edging of box or lavender, vegetables as design elements',
        'allotment garden in peak summer production, mixed cropping, fruit cage, compost area, the productive garden as aesthetic space',
      ],
      lighting: [
        'morning 4500K warm sidelight on dewy vegetable leaves and herb foliage, fresh-harvested appearance, early garden work atmosphere',
        'overcast 5800K even light for accurate vegetable and herb color documentation, leaf health visible without harsh shadow',
        'golden hour backlight through herb foliage and seed heads 3500K, translucent basil leaves glowing, aromatic garden at its warmest',
      ],
      shadows: [
        'bean pole and plant support shadows creating geometric pattern across beds, morning structure shadow as design element',
        'minimal shadow under overcast, focus on crop health and color, disease or nutrient status visible in even light',
        'backlit herb shadow on neighboring plants, translucent leaf veins visible, warm light filtering through productive abundance',
      ],
      colors: [
        'kitchen garden spectrum: tomato red, lettuce green range (lime to dark), purple cabbage, orange carrot tops green, herb silver-green, brown soil',
        'potager design: geometric color blocks of different vegetables creating ornamental pattern, box edging dark green, gravel path pale',
        'harvest basket palette: mixed vegetable colors fresh from garden, soil on roots, dew on leaves, the full spectrum of edible color',
      ],
      bokeh: [
        'f/8 sharp across raised bed showing complete planting and companion relationships, garden structure and crop diversity visible',
        'f/4 single specimen vegetable or herb sharp against soft garden background, food portrait in growing context',
        'f/11 full kitchen garden view showing bed layout, path system, and background structure, complete productive design documented',
      ],
      expression: [
        'productive beauty: the kitchen garden as aesthetic space where function creates form, vegetables as ornamental planting',
        'harvest abundance: the peak moment when multiple crops reach perfection simultaneously, the gardener pantry overflowing',
        'seasonal rhythm: the kitchen garden as calendar, each bed telling the time of year through its crop stage, nature clock',
      ],
      pose: [
        'low angle along raised bed showing crop row perspective, bean poles creating vertical rhythm, path leading through productive space',
        'overhead showing bed layout and geometric planting design, potager as garden-plan illustration, design visible from above',
        'single crop portrait: tomato on vine, herb bunch, root vegetable emerging from soil, the individual plant as food-source hero',
      ],
      action: [
        'harvest in progress: hands picking tomatoes or pulling carrots, basket filling, the act of gathering as garden narrative',
        'watering with can or hose creating rainbow in spray above herb bed, garden care as daily ritual, nurturing activity',
        'bee on herb flower (thyme, oregano, lavender) showing garden as pollinator habitat, ecological function of food garden',
      ],
      retouching: [
        'vegetable color accuracy (ripe tomato red, not orange), leaf health appearance, soil texture clarity, minimal overall intervention',
        'weed removal from bed edges in post, path gravel tidying, crop labeling readable, garden tools artfully placed not randomly scattered',
        'bed edge line straightening, fence or support vertical check, sky balanced with garden exposure, overall productive and well-maintained appearance',
      ],
      props: [
        'garden tools (fork, trowel, dibber) arranged on bed edge, harvest basket with fresh-picked produce, watering can, garden twine',
        'plant labels and markers showing varieties, cold frame or cloche, compost bin visible, seed packets at planting time',
        'bean poles and plant supports creating structural rhythm, fruit cage netting, herb spiral or dedicated herb bed section',
      ],
    },
    {
      name: 'The Water Garden',
      background: [
        'formal water garden with lily pond, stone edging, fountain centerpiece, aquatic plants and marginals, reflected sky in still water',
        'naturalistic garden pond with bog garden edge, marginal planting blending water to land, wooden boardwalk path across',
        'Monet-inspired water garden with Japanese bridge over lily pond, weeping willows, water iris and lotus, impressionist scene',
      ],
      lighting: [
        'early morning 4500K before wind, still water surface reflecting garden perfectly, lily pads flat on mirror-calm surface, warm gentle light',
        'overcast 5800K eliminating water surface glare, lily flower color accurate, underwater fish visible through non-reflective surface',
        'golden hour backlight 3500K catching fountain spray as golden droplet curtain, warm light on water surface, atmospheric glow',
      ],
      shadows: [
        'bridge or structure shadow falling across pond surface, dark shadow zone contrasting with bright lily pad areas, architectural frame on water',
        'no shadow under overcast, lily pads as flat green shapes on smooth water surface, pure pattern composition on water canvas',
        'willow shadow dappling water surface, light-and-dark mosaic on pond, fish visible in light patches, hidden in shadow areas',
      ],
      colors: [
        'water garden: lily white and pink, pad green, water dark mirror, stone gray edging, fountain spray white, reflected sky blue, marginal flower accent',
        'Monet palette: water lily pink-white, pad green-bronze, reflected sky blue-white, willow yellow-green, bridge blue-green, impressionist color harmony',
        'bog garden: marsh marigold yellow, iris purple-blue, ligularia orange, moisture-loving plant variety, dark water between, lush green abundance',
      ],
      bokeh: [
        'f/8 sharp from stone edge to fountain and reflected sky, complete water garden design visible, architectural context sharp',
        'f/4 single lily flower sharp against dark water background, classic botanical portrait on natural black backdrop of deep pond',
        'f/11 full garden view showing pond in landscape context, surrounding planting, structures, and water feature relationships all defined',
      ],
      expression: [
        'reflected world: garden doubled in water creating two realities, real and reflected, the water garden as contemplative mirror',
        'water as design element: the sound of fountain, the stillness of pond, the movement of stream, water as sensory garden material',
        'Impressionist vision: the garden that inspired Monet, light and color dissolving into reflection, painting as garden and garden as painting',
      ],
      pose: [
        'low angle from pond edge with lily pads as foreground, bridge or fountain as mid-ground focal point, garden as backdrop',
        'bridge perspective looking down at lily pad pattern on water surface, overhead view of aquatic planting design',
        'reflected composition with real garden above and mirror garden below, horizon or water line at center, symmetry composition',
      ],
      action: [
        'fountain spray catching light as individual droplets, water sculpture in perpetual motion, kinetic garden element frozen',
        'koi fish breaking water surface creating expanding ripple ring, disturbing perfect reflection, life interrupting stillness',
        'dragonfly hovering above lily pad, wings catching light, connecting aerial and aquatic garden worlds in single creature',
      ],
      retouching: [
        'water surface clarity, lily pad green accuracy, reflection sharpness matching reality, fountain spray highlight recovery',
        'algae removal from water if excessive, stone edge line straightening, fallen leaf cleanup on water surface, fish color accuracy',
        'bridge structure level and straight, willow color accuracy (yellow-green not dull), overall water garden appears well-maintained and at peak',
      ],
      props: [
        'stone or wooden bridge providing structure and focal point, fountain creating movement and sound in still pond, marginal planting framing water edge',
        'koi fish adding life and color beneath water surface, stone lantern or sculpture at pond edge, waterlilies as floating botanical art',
        'wooden boardwalk or deck providing viewing platform and leading line, dragonfly perch stake, water iris creating vertical accent among horizontal pads',
      ],
    },
    {
      name: 'The Winter Bones',
      background: [
        'formal garden in winter showing structural design: clipped yew topiary, box parterre pattern, gravel paths, frost-covered bare branches',
        'winter garden border with ornamental grass seed heads catching frost, dogwood red stems, birch white bark, structural planting revealed',
        'knot garden viewed from above in winter with low sun raking across box hedging pattern, frost highlighting every leaf edge',
      ],
      lighting: [
        'low winter sun 3800K raking across frost-covered surfaces from extreme low angle, every crystal catching light, cold-warm interplay',
        'overcast 6500K silver winter light, frost as white highlight on dark evergreen, minimal contrast, subtle and atmospheric',
        'backlight through frost-covered ornamental grass seed heads 3500K, each grass plume glowing golden-white against dark background',
      ],
      shadows: [
        'extreme long shadows from low winter sun, topiary shadows as precise geometric forms on frosted ground, shadow as design element',
        'minimal shadow under overcast winter light, focus on structure and texture visibility, frost detail without harsh contrast',
        'backlit grass shadows on frosted ground, seed head silhouettes sharp against bright sky, winter garden as graphic art',
      ],
      colors: [
        'winter garden: white frost, dark green yew and box, red dogwood stems, white birch bark, brown seed heads, gray stone, pale sky',
        'frost palette: silver-white ice crystals, dark green evergreen, russet dried hydrangea, warm brown bark, cool blue-gray atmosphere',
        'structural colors: dark clipped topiary green against white frost ground, red stem accents, yellow grass plumes, minimal restrained palette',
      ],
      bokeh: [
        'f/8 sharp across formal garden showing complete parterre pattern and topiary shapes, winter structure as full-frame design document',
        'f/4 single frost-covered seed head sharp against soft winter garden background, ice crystal detail as macro-garden hybrid',
        'f/11 wide garden view showing winter skeleton — bare tree architecture, evergreen structure, path geometry — all sharp and defined',
      ],
      expression: [
        'revealed architecture: winter stripping away foliage to show the garden bones, structural design visible only in dormant season',
        'frost as jeweler: ice crystals decorating every surface with temporary beauty, the garden wearing winter diamonds',
        'designed for winter: plants chosen for bark, stem, seed head, and evergreen form, garden beauty in every season not just summer',
      ],
      pose: [
        'elevated view showing parterre or knot garden geometric pattern highlighted by frost on hedging, design visible from above',
        'path perspective through frosted garden with topiary sentinels flanking, vanishing point in winter mist',
        'close-up of frost-covered seed head with garden structure as soft background, micro-and-macro in single frame',
      ],
      action: [
        'frost melting in first sun with steam rising from hedge surface, transition moment between frozen and thawed, brief and beautiful',
        'robin or wren on frosted branch, winter bird adding life to dormant garden, bright eye in monochrome landscape',
        'single leaf falling from last-to-drop tree in winter garden, the final autumn gesture in otherwise bare framework',
      ],
      retouching: [
        'frost crystal detail preservation, evergreen color accuracy in winter light (not blue-cast), bark texture clarity, minimal intervention',
        'hedge line straightening and topiary shape definition, path edge cleanup, overall garden maintenance visible even in dormant season',
        'white balance accuracy for frost scenes (avoid warm cast killing frost mood), seed head texture, winter sky atmosphere preservation',
      ],
      props: [
        'topiary shapes as sculptural focal points, gravel path providing leading line and design structure, stone urn or birdbath frosted',
        'ornamental grass plumes providing movement and warm color in cold scene, dogwood stems as red-line accents, evergreen hedge structure',
        'garden bench frosted and empty suggesting summer memories, stone wall with frost highlighting mortar lines, bird feeder attracting winter visitors',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════════
  // 🌍 DEFAULT — Versatile nature photography
  // ═══════════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Meadow Light',
      background: [
        'wildflower meadow in peak bloom with mountain backdrop, varied colors and natural diversity',
        'rolling grassland with scattered wildflowers, lone tree silhouette, pastoral countryside',
      ],
      lighting: [
        'backlit golden hour 3200K through grass and flower stems creating rim-light glow on translucent petals',
        'soft morning sidelight 4500K, gentle warmth on flower faces, long shadows through grass',
      ],
      shadows: [
        'backlit grass shadows stretching toward camera, rim-lit seed heads glowing against dark background',
        'gentle morning shadows between flower clusters adding depth to flat meadow plane',
      ],
      colors: [
        'meadow palette: wildflower variety (purple lavender, yellow buttercup, red poppy, white daisy), green grass, warm light',
        'pastoral tones: soft green grass, scattered color accents, warm golden light, blue sky with cumulus',
      ],
      bokeh: [
        'f/8 sharp meadow to mountain backdrop, full context landscape, flowers and peaks equally defined',
        'f/5.6 foreground flower cluster sharp, meadow receding to soft mountain backdrop for depth',
      ],
      expression: [
        'joyful natural abundance, the meadow that makes you want to lie down in it',
        'pastoral tranquility, nature at its most welcoming and nurturing, simple beauty',
      ],
      pose: [
        'low angle from within the flowers, looking across meadow toward mountains, immersive perspective',
        'slightly elevated showing meadow carpet pattern with lone tree as focal point, classic landscape',
      ],
      action: [
        'bee visiting flower in foreground, butterfly mid-flight, grass swaying in gentle breeze',
        'wind wave rippling across meadow grass, dandelion seeds floating, cloud shadow moving across hillside',
      ],
      retouching: [
        'flower color accuracy and vibrance, grass green natural (not neon), sky gradient, minimal overall',
        'backlight flare management, rim-light glow preservation, natural HDR for sky to shadow range',
      ],
    },
    {
      name: 'The Storm Approaching',
      background: [
        'dramatic storm front advancing across open landscape, dark thunderhead above sunlit foreground',
        'supercell thunderstorm structure visible above plains, rotating wall cloud, green-tinged sky',
      ],
      lighting: [
        'extreme contrast: bright 5500K sunlight on foreground landscape, dark storm shadow advancing from behind',
        'storm light: eerie green-yellow illumination from filtered light through storm clouds, pre-tornado quality',
      ],
      shadows: [
        'storm shadow as moving wall across landscape, sharp boundary between sun and storm darkness',
        'landscape in alternating bright-dark stripes as clouds race, dramatic temporal shadow play',
      ],
      colors: [
        'storm palette: dark blue-gray thunderhead, bright green sunlit grass, yellow crop, white cloud edges, contrast extreme',
        'supercell tones: green-tinged sky, dark rotating cloud, bright highlight around storm edge, golden sunlit escape',
      ],
      bokeh: [
        'f/11 sharp foreground to storm structure, full weather context, cloud texture visible',
        'f/13 maximum depth, landscape detail to cloud formation all crisp for documentary drama',
      ],
      expression: [
        'nature awe-inspiring power on display, the terrible beauty of approaching atmospheric violence',
        'dramatic weather as landscape protagonist, sky dominating earth, elemental confrontation',
      ],
      pose: [
        'horizon on lower fourth, enormous sky dominating composition, storm structure as hero',
        'wide panoramic capturing full storm front breadth, landscape as narrow strip below massive sky',
      ],
      action: [
        'lightning bolt illuminating cloud interior, wind bending foreground grass, curtain of rain visible in distance',
        'rotating wall cloud moving visibly, dust being lifted from dry ground, birds fleeing ahead of front',
      ],
      retouching: [
        'sky drama preservation without over-processing, storm color accuracy (greens and purples natural), HDR careful',
        'lightning capture composite if needed, cloud texture clarity, landscape color under storm light accurate',
      ],
    },
    {
      name: 'The Autumn Path',
      background: [
        'tree-lined path in peak autumn color with leaf-carpeted ground, arching canopy of gold and crimson',
        'winding country road through autumn forest, mixed hardwoods at peak fall color, misty morning',
      ],
      lighting: [
        'backlit autumn canopy 3500K, translucent leaves glowing gold and red, filtered light creating warm air',
        'soft overcast 5500K providing even illumination on leaf color without harsh contrast shadows',
      ],
      shadows: [
        'dappled canopy shadows on leaf-strewn path creating natural pattern, trunk shadows crossing path',
        'minimal shadow in overcast, focus entirely on leaf color fidelity without shadow interference',
      ],
      colors: [
        'peak autumn: blazing maple red, golden birch, copper oak, evergreen accent, warm brown bark, leaf-carpet mosaic',
        'fall range: yellow through orange to crimson canopy, brown path, dark wet bark, green moss on stone walls',
      ],
      bokeh: [
        'f/8 sharp path to canopy, every leaf color visible in its position in the canopy architecture',
        'f/5.6 near tree detail sharp, distant path vanishing into soft golden glow for depth and mystery',
      ],
      expression: [
        'peak ephemeral beauty, the 10-day window when autumn reaches perfection before letting go',
        'nostalgic warm melancholy of seasonal change, beautiful decline, the sweetness of impermanence',
      ],
      pose: [
        'one-point perspective down tree-lined path, canopy forming golden tunnel, vanishing point in mist',
        'slight curve in path creating mystery about destination, foreground leaf detail, mid-ground trunk rhythm',
      ],
      action: [
        'single leaf falling captured mid-air, wind releasing a shower of leaves, gentle autumn rain visible',
        'squirrel on path with acorn, morning mist dissolving in first warmth, spider web catching dew drops',
      ],
      retouching: [
        'autumn color accuracy critical (warm not neon), leaf variety preservation, bark texture, natural vibrance',
        'fog atmosphere preservation, canopy glow management, path leaf carpet texture, straight horizon',
      ],
    },
    {
      name: 'The Night Sky',
      background: [
        'Milky Way arc spanning dark sky above iconic landscape silhouette, star-filled immensity',
        'northern lights aurora borealis dancing in green curtains above snowy landscape or reflective lake',
      ],
      lighting: [
        'starlight and Milky Way glow providing faint illumination on foreground, blue-shifted ambient 7000K+',
        'aurora green and pink light illuminating landscape below, dynamic natural light painting',
      ],
      shadows: [
        'foreground landscape as dark silhouette against bright sky, stars providing enough light for mountain outline',
        'aurora light creating subtle green-tinted shadows on snow or water, dynamic shifting shadow patterns',
      ],
      colors: [
        'night sky palette: Milky Way warm center, blue star field, dark landscape silhouette, warm horizon airglow',
        'aurora colors: vivid green curtains, pink-purple upper edges, blue star field between, white snow below',
      ],
      bokeh: [
        'f/2.8 wide open for maximum star point brightness, foreground slightly soft but recognizable',
        'f/4 balance between star brightness and foreground definition, focus on infinity',
      ],
      expression: [
        'cosmic perspective, human scale against infinity, the universe reminding us of our magnificent insignificance',
        'aurora magic, the sky dancing with charged particles, witnessing a planetary phenomenon',
      ],
      pose: [
        'Milky Way arc as composition hero, diagonal across frame, foreground silhouette as anchor',
        'reflection composition: aurora above, mirror image in water below, doubled celestial wonder',
      ],
      action: [
        'shooting star streaking across Milky Way, satellite trail in long exposure, meteor shower activity',
        'aurora curtain visibly undulating, green waves pulsing and shifting, dynamic sky movement',
      ],
      retouching: [
        'noise reduction preserving star points, Milky Way structure enhancement, light pollution gradient removal',
        'aurora color accuracy (not over-saturated), star trailing management, foreground noise reduction, horizon level',
      ],
    },
    {
      name: 'The Tropical Canopy',
      background: [
        'dense tropical rainforest canopy from elevated viewpoint, layers of green extending to misty horizon',
        'jungle interior with giant buttress root trees, lianas, epiphytes, and filtered canopy light',
      ],
      lighting: [
        'canopy-filtered tropical light, bright spots where sun penetrates, overall diffused green-tinted 5500K',
        'afternoon tropical rain clouds creating luminous overcast, humid air scattering light evenly',
      ],
      shadows: [
        'deep canopy shadows between tree crowns, bright canopy gaps creating natural spotlights on forest floor',
        'buttress root shadows creating complex geometric patterns, lianas casting thin shadow lines at angles',
      ],
      colors: [
        'tropical green range: 20+ shades from dark canopy green to bright new-growth lime, brown bark, red flower accent',
        'jungle palette: emerald canopy, moss bright green, dark trunk brown, humid blue-gray atmosphere, orchid accent',
      ],
      bokeh: [
        'f/8 sharp canopy to forest floor, full jungle biodiversity visible in single frame',
        'f/5.6 foreground detail sharp (flower, frog, insect), canopy layers progressively softening with depth',
      ],
      expression: [
        'overwhelming biodiversity density, more life per cubic meter than anywhere on earth',
        'primal forest atmosphere, the jungle that existed before humans and will exist after',
      ],
      pose: [
        'looking upward through canopy layers to sky beyond, concentric rings of foliage, cathedral effect',
        'forest floor level showing root systems and undergrowth with canopy soaring above, scale contrast',
      ],
      action: [
        'tropical rain droplets falling through canopy layers, frog or bird in natural habitat, water dripping from leaves',
        'butterfly crossing shaft of sunlight, morning mist rising from canopy surface, flower opening',
      ],
      retouching: [
        'green differentiation critical (not monotone green), humidity haze as atmosphere not defect, bark texture',
        'canopy gap highlight recovery, shadow detail in understory, natural vibrance for flower and wildlife accents',
      ],
    },
    {
      name: 'The River Bend',
      background: [
        'meandering river creating classic oxbow bend through flat landscape, aerial or elevated perspective',
        'mountain river with clear turquoise water flowing over colorful pebble bed through forested valley',
      ],
      lighting: [
        'soft morning light 4500K with mist rising from river surface, gentle warmth on riverbanks',
        'overcast even lighting 5500K allowing clear-water river bed color to read without harsh reflection glare',
      ],
      shadows: [
        'riverbank tree shadows reaching across water surface, morning shadows adding depth to flat riverscape',
        'gentle forest shadow on one bank, sunlit meadow on opposite, river as bright divide between',
      ],
      colors: [
        'river palette: turquoise water, green riparian vegetation, sandy bank, warm pebbles through clear water, sky reflection',
        'meandering river: green meadow, dark oxbow water, willow tree warm, distant blue mountains, sky mirror',
      ],
      bokeh: [
        'f/8 sharp from near bank to far bend, water clarity and environment equally defined',
        'f/11 deep focus showing river path through landscape, context and flow pattern clear',
      ],
      expression: [
        'timeless natural patience, the river that carved this valley drop by drop over millennia',
        'peaceful flowing energy, the calming power of moving water in natural setting',
      ],
      pose: [
        'S-curve of river as composition hero, leading eye from foreground through mid-ground to distance',
        'elevated viewpoint showing river meander pattern, composition emphasizing the curve and flow',
      ],
      action: [
        'river current visible in long exposure smoothing, ripple pattern over submerged rocks, fish jumping',
        'mist rising from warmer river into cool morning air, heron standing in shallows, kayaker in distance',
      ],
      retouching: [
        'water color accuracy (turquoise not teal), river bed visible through clear water, bank vegetation vibrance',
        'polarizer effect for water clarity, mist atmosphere preservation, meander pattern clarity from elevation',
      ],
    },
  ],
};
