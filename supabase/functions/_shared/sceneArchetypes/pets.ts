import type { SceneArchetype } from '../creativeZoneSystem.ts';

/**
 * PETS SCENE ARCHETYPES v12.0
 * ════════════════════════════════════════════════════════════════════════════
 * 9 derivatives x 6 archetypes = 54 complete pet scene packages.
 *
 * ANIMAL-specific vocabulary:
 *   expression = ears, eyes, mouth, head tilt, tail position
 *   pose       = sitting, lying, standing, show stack, alert/relaxed
 *   action     = looking at camera, playing, head tilt, running
 *   retouching = Fur texture 100% preserved, catchlight, coat CRI 95+, NO smoothing
 *   bokeh      = RARE — sharp environment default, only soft when truly needed
 *
 * CRITICAL: NO human props on animals (no watches, no champagne).
 *           Realistic settings ONLY.
 * ════════════════════════════════════════════════════════════════════════════
 */

export const PETS_ARCHETYPES: Record<string, SceneArchetype[]> = {

  // ═══════════════════════════════════════════════════════════════════════
  // ADOPTION — warm, approachable photos that maximize adoption appeal
  // ═══════════════════════════════════════════════════════════════════════
  ADOPTION: [
    {
      name: 'The Hopeful Eyes',
      background: [
        'clean neutral light gray studio backdrop providing zero distraction from animal subject',
        'soft white studio sweep with warm tone creating bright approachable adoption-ready background',
        'light warm beige seamless paper background suggesting warmth without visual competition',
      ],
      lighting: [
        'large octabox at 45 degrees camera right with white bounce fill at 1:1.5 ratio for flattering even illumination on fur',
        'butterfly lighting from directly above and front with bilateral fill for even facial illumination showing eyes clearly',
        'broad window-style key light with low fill ratio creating gentle modeling on face while keeping eyes bright',
      ],
      shadows: [
        'soft gentle shadow beneath animal for grounding — no harsh shadow edges that could feel threatening',
        'minimal shadow at low opacity — bright and approachable with shadow only for subtle depth',
        'light contact shadow directly under body — adoption photos must feel bright, open, and inviting',
      ],
      colors: [
        'warm neutral background allowing coat color and eye color to present truthfully for adopters',
        'neutral palette with coat rendered at CRI 95+ accuracy — adopters must recognize the real animal',
        'clean warm-neutral with no color cast — coat markings, eye color, and nose pigment all accurate',
      ],
      bokeh: [
        'no bokeh — clean studio background with animal fully sharp against even backdrop at f/8',
        'full depth of field — entire animal sharp including ears, nose tip, and tail in studio setting',
        'sharp throughout — body posture, markings, and physical condition all visible for adopters',
      ],
      expression: [
        'ears forward with alert interest, eyes bright with double catchlights, mouth relaxed — engaging and appealing',
        'soft relaxed eyes with gentle catchlight, ears in natural resting position, mouth slightly open with friendly pant',
        'head tilted 15 degrees with ears perked showing curiosity, eyes focused on camera with bright highlights',
      ],
      pose: [
        'sitting upright facing camera with front paws together — classic adoption portrait showing full body posture',
        'lying in sphinx position with head up and alert — relaxed yet attentive body language reading as calm and adoptable',
        'standing at 3/4 angle with head turned to camera — showing body condition and proportions for adoption profile',
      ],
      action: [
        'looking directly at camera with soft engaging gaze — making eye contact with potential adopter through screen',
        'gentle head tilt responding to sound or voice — endearing curious behavior that drives adoption interest',
        'one paw slightly lifted as if about to approach camera — inviting body language suggesting friendly temperament',
      ],
      retouching: [
        'fur texture 100% preserved — every strand, cowlick, and natural pattern visible, catchlights brightened',
        'zero smoothing on coat — natural fur texture critical for honest adoption representation, eye catchlight enhanced',
        'coat color accuracy at CRI 95+ — real coat appearance for adopter recognition, nose and paw pad detail preserved',
      ],
    },
    {
      name: 'The Gentle Soul',
      background: [
        'soft natural grass area with even green providing outdoor-feel adoption photo context',
        'warm wooden floor surface suggesting cozy home environment — visualizing animal in a home',
        'clean concrete or neutral tile floor suggesting shelter photo upgraded to professional quality',
      ],
      lighting: [
        'soft overcast natural daylight providing even gentle illumination across animal body and face',
        'indoor window light with warm fill from light-colored floor — natural indoor home lighting',
        'open shade outdoor lighting giving even flattering illumination without harsh sun shadows on fur',
      ],
      shadows: [
        'soft natural shadow from overcast or open shade — gentle and non-threatening',
        'natural indoor shadow from window — genuine home-environment shadow quality',
        'minimal outdoor shadow — overcast day eliminating harsh shadows for approachable appearance',
      ],
      colors: [
        'natural environment colors — green grass, warm wood, neutral floor — coat color accurate against real context',
        'genuine indoor tones with animal coat rendered truthfully for recognition by potential adopters',
        'outdoor natural palette with coat markings and coloring at full accuracy in natural light',
      ],
      bokeh: [
        'animal sharp with gentle background softening at f/4 giving context without distraction',
        'focused animal with home or outdoor environment providing soft recognizable context behind',
        'selective focus keeping animal crisp at f/3.5 with environment fading to context blur',
      ],
      expression: [
        'soft relaxed eyes with warm catchlight, ears in comfortable natural position, mouth closed and content',
        'gentle gaze slightly off-camera suggesting calm peaceful temperament — relaxed and trusting',
        'eyes soft and half-lidded with contentment, ears relaxed to sides, body language reading as safe and calm',
      ],
      pose: [
        'lying on side partially with head up — vulnerable relaxed position showing trust and comfort',
        'sitting calmly with slight lean toward camera — approachable relaxed body language',
        'curled comfortably on surface with head resting on paws — cozy content positioning',
      ],
      action: [
        'slow blink or soft gaze at camera — communicating trust and bond readiness to viewer',
        'gently resting chin on paws while looking up — endearing quiet moment of contentment',
        'tail in relaxed natural position — body language confirming calm gentle temperament throughout',
      ],
      retouching: [
        'fur texture fully preserved including any scars or markings — honest adoption representation required',
        'coat rendered naturally with no smoothing — texture, pattern, and condition visible for honest adoption profile',
        'catchlight enhanced for engaging eyes, coat color CRI 95+, all physical characteristics preserved truthfully',
      ],
    },
    {
      name: 'The Playful Spirit',
      background: [
        'park grass with natural daylight — outdoor play environment showing active adoptable energy',
        'indoor playroom or bright room with toys visible at edges suggesting enriched environment',
        'backyard or garden area with fence and natural elements — home-environment play context',
      ],
      lighting: [
        'bright outdoor daylight with open sky fill — active play illuminated by natural energetic light',
        'natural side light outdoors catching fur texture and movement highlights during play action',
        'bright indoor light with window fill creating well-lit playful indoor environment',
      ],
      shadows: [
        'natural outdoor play shadow — genuine sun shadow appropriate to active outdoor moment',
        'action shadow visible on ground confirming real movement in genuine environment',
        'bright natural shadow — outdoor play lighting with visible but non-distracting shadow',
      ],
      colors: [
        'outdoor play palette — greens, natural earth tones, toy colors with coat color vibrant and true',
        'bright natural colors suggesting active happy environment for adoptable animal',
        'cheerful natural palette — genuine environment colors with animal coat accurate and lively',
      ],
      bokeh: [
        'animal sharp during action with play environment at f/3.5 blur for energetic depth effect',
        'focused on animal with toy or play element sharp, background at gentle context blur',
        'motion-capturing focus on animal with environment blurred suggesting speed and playful energy',
      ],
      expression: [
        'ears forward with excitement, eyes bright and wide, mouth open in happy play pant with tongue visible',
        'alert excited ears perked high, eyes sparkling with play energy, open joyful mouth showing enthusiasm',
        'head up with ears at full attention, eyes locked on toy or play object, body radiating playful energy',
      ],
      pose: [
        'play bow position — front down, rear up, tail high — universal playful invitation posture',
        'mid-run body stretched in full playful sprint with legs extended showing athletic joy',
        'jumping or bouncing with all four feet visible — captured at peak playful energy moment',
      ],
      action: [
        'chasing ball or toy across grass — genuine play moment showing active happy temperament',
        'catching toy mid-air with mouth open and eyes focused — athletic playful coordination',
        'running toward camera with joy — ears flapping, tongue out, body expressing pure play happiness',
      ],
      retouching: [
        'fur in motion preserved at full texture — movement blur acceptable on ear tips and tail, face sharp',
        'coat texture 100% preserved during action — motion character maintained, face and eyes sharp',
        'action-appropriate processing — slight motion blur on extremities is authentic, coat texture untouched',
      ],
    },
    {
      name: 'The New Best Friend',
      background: [
        'cozy home interior with couch visible — animal photographed in home context for adoption appeal',
        'warm living room floor with furniture edges visible suggesting domestic comfort environment',
        'front porch or doorstep — threshold between shelter and forever home symbolic context',
      ],
      lighting: [
        'warm indoor home lighting from window — genuine domestic light quality at 4500K warmth',
        'mixed indoor illumination — window light with room ambient creating authentic home atmosphere',
        'front porch natural light — bright outdoor-adjacent lighting in domestic threshold setting',
      ],
      shadows: [
        'natural indoor shadow from window light — genuine home-environment shadow behavior',
        'soft domestic shadow — warm and gentle as natural indoor lighting produces',
        'natural porch shadow — outdoor adjacent lighting creating welcoming shadow quality',
      ],
      colors: [
        'home interior warmth — wood floor, couch fabric, wall paint with animal coat color accurate',
        'domestic palette — warm neutrals, home textile colors, animal coat presented in future-home context',
        'genuine home colors with animal appearing as natural comfortable part of domestic environment',
      ],
      bokeh: [
        'animal sharp with home interior softened at f/3.5 — cozy domestic context behind focused animal',
        'focused pet with home environment at soft blur suggesting comfort and belonging in domestic space',
        'selective focus on animal with recognizable home elements providing soft welcoming background',
      ],
      expression: [
        'warm soft eyes looking at camera with relaxed ears suggesting comfortable trust in home environment',
        'content expression with gentle closed mouth, relaxed brow, ears comfortable — settled and safe',
        'eyes bright with warmth, head slightly tilted, ears relaxed — bonded and comfortable in home space',
      ],
      pose: [
        'curled on couch or dog bed — already belonging in domestic space, comfortable and at home',
        'sitting on floor near furniture with body relaxed — integrated into home environment naturally',
        'lying on doormat or threshold — symbolic arrival at forever home moment',
      ],
      action: [
        'looking up from comfortable resting spot at camera — gentle acknowledgment of human bond',
        'paw resting on couch cushion or floor — physical contact with home environment showing belonging',
        'tail in gentle wag position or relaxed — body language communicating comfort and happiness in home',
      ],
      retouching: [
        'fur texture preserved, home environment authentic, coat CRI 95+ — genuine domestic adoption photo',
        'zero coat smoothing, catchlights enhanced, home surfaces natural, warm indoor grade at 4500K',
        'natural home processing — genuine domestic light, coat texture 100%, eye engagement enhanced',
      ],
    },
    {
      name: 'The Distinguished Senior',
      background: [
        'warm soft surface — fleece blanket or dog bed — gentle comfortable context for senior animal',
        'quiet garden or park bench area with soft natural light — peaceful senior animal environment',
        'cozy indoor spot near window with soft furnishings — gentle dignified senior context',
      ],
      lighting: [
        'soft warm window light with gentle fill — flattering even illumination for aging coat and features',
        'diffused natural light avoiding harsh shadows that emphasize age — dignifying soft illumination',
        'broad soft key light with warm 4800K tone for gentle flattering senior animal portrait',
      ],
      shadows: [
        'very soft shadow — minimal contrast appropriate for gentle dignified senior animal presentation',
        'gentle warm shadow with no hard edges — soft and kind shadow treatment for aging subject',
        'barely visible shadow — bright and gentle for senior animal showing warmth and care',
      ],
      colors: [
        'warm gentle palette — soft fabrics, warm light, muted background with senior coat color accurate',
        'soft warm tones complementing gray muzzle, clouded eyes, or aged coat with dignity and warmth',
        'gentle color treatment — warm and kind palette that presents senior animals with respect and appeal',
      ],
      bokeh: [
        'animal sharp with gentle background softening at f/4 — soft context appropriate for gentle senior feel',
        'focused senior animal with warm blurred background creating intimate dignified atmosphere',
        'selective focus on face and eyes with body and background at gentle blur for portrait intimacy',
      ],
      expression: [
        'wise calm eyes with gentle catchlight, gray muzzle visible, ears in comfortable natural rest position',
        'soft knowing gaze with relaxed facial muscles, mouth closed in dignified contentment',
        'gentle eyes showing depth of experience, slightly clouded if natural — honest aging represented with warmth',
      ],
      pose: [
        'resting comfortably on soft surface — dignified repose position showing peaceful senior energy',
        'sitting calmly with slight forward lean — engaged but calm senior presence',
        'lying in comfortable position with head raised — alert and present despite relaxed senior posture',
      ],
      action: [
        'calm gaze at camera — steady, wise, patient eye contact suggesting years of companionship to offer',
        'slow gentle tail movement or wag suggesting ongoing joy and engagement despite senior status',
        'quiet moment of rest with eyes open and aware — peaceful senior contentment captured',
      ],
      retouching: [
        'gray muzzle, clouded eyes, and aging features preserved with dignity — NO rejuvenation, honest senior representation',
        'coat texture 100% preserved including thinning areas — authentic senior appearance treated with respect',
        'catchlights gentle but present, age-related features untouched, warm grade enhancing dignity not hiding age',
      ],
    },
    {
      name: 'The Bonded Pair',
      background: [
        'neutral studio or home environment accommodating two animals together in shared frame',
        'cozy indoor floor or couch surface with room for both animals to be captured comfortably',
        'outdoor park or garden area with space for two animals interacting naturally',
      ],
      lighting: [
        'broad soft lighting covering both animals evenly — neither animal in shadow or overlit',
        'large overhead softbox with bilateral fill ensuring both animals receive equal flattering illumination',
        'natural even window light or outdoor overcast covering both subjects with gentle quality',
      ],
      shadows: [
        'shared shadow beneath both animals confirming they occupy same space and moment',
        'soft unified shadow connecting both animals visually — shared grounding shadow',
        'gentle natural shadow from broad source — both animals equally and softly shadowed',
      ],
      colors: [
        'neutral backdrop allowing both coat colors to present accurately side by side for adopters',
        'environment colors that complement both animals without favoring either coat color',
        'balanced palette letting each animal coat color be independently accurate and recognizable',
      ],
      bokeh: [
        'both animals sharp with background at soft blur — f/5.6 ensuring both subjects in focus plane',
        'both animals in focus with gentle background context blur — deep enough DOF for both subjects',
        'no significant blur between animals — both equally sharp at f/8 for bonded pair clarity',
      ],
      expression: [
        'both animals with relaxed ears and bright eyes — one looking at camera, one looking at companion',
        'synchronized comfortable expressions — both animals showing relaxed content body language together',
        'one animal with gentle head tilt, companion with soft direct gaze — complementary engaging expressions',
      ],
      pose: [
        'animals touching — leaning together, overlapping paws, or side by side showing physical bond',
        'parallel sitting or lying with bodies oriented in same direction — synchronized bonded posture',
        'one animal slightly in front with companion close behind — natural pair hierarchy visible',
      ],
      action: [
        'gentle mutual grooming or nuzzling — bonded pair behavior showing established relationship',
        'both animals looking at camera simultaneously — unified bonded pair moment of shared attention',
        'one animal resting head on companion — physical demonstration of bond and comfort together',
      ],
      retouching: [
        'both coats at full texture preservation, both eye catchlights enhanced, balanced exposure across both animals',
        'zero smoothing on either coat, both animals at identical retouching standard, pair presented fairly',
        'equal treatment — both animals retouched identically, coat accuracy CRI 95+ on both, eyes both enhanced',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // SOCIAL — shareable pet photos for social media platforms
  // ═══════════════════════════════════════════════════════════════════════
  SOCIAL: [
    {
      name: 'The Viral Tilt',
      background: [
        'colorful home interior with interesting textures — visually engaging social media backdrop',
        'bright outdoor park with saturated natural greens providing vibrant social-ready background',
        'trendy café patio or urban sidewalk with visual interest for shareable context',
      ],
      lighting: [
        'bright natural daylight with open sky fill — social-optimized bright and vibrant illumination',
        'golden hour warm side light creating beautiful rim light on fur for social media appeal',
        'bright overcast providing even flattering light without shadows — ideal social media lighting',
      ],
      shadows: [
        'bright minimal shadow — social photos perform best with airy light open shadow treatment',
        'warm golden shadow from late-day sun adding atmosphere without darkening social-bright feel',
        'soft natural shadow providing dimension without competing with bright social aesthetic',
      ],
      colors: [
        'vibrant social palette — saturated greens, warm sunlight, colorful context with coat color popping',
        'bright punchy colors optimized for small-screen social media viewing and scroll-stopping impact',
        'warm vibrant natural colors with coat rendered in rich accurate tones against colorful context',
      ],
      bokeh: [
        'animal sharp with colorful background at f/2.8 blur creating signature social media depth look',
        'focused face with body and background at creamy blur — social media shallow-depth aesthetic',
        'selective face focus at f/2 with environment melting into colorful social-style bokeh',
      ],
      expression: [
        'extreme head tilt at 30+ degrees, ears asymmetric, eyes wide with curiosity — peak viral expression',
        'surprised-look expression with ears fully forward, eyes wide, mouth slightly open — scroll-stopping face',
        'tongue blep — tiny tongue tip out with relaxed face and bright eyes — classic social media pet expression',
      ],
      pose: [
        'sitting face-on with extreme head tilt — body stable but head at maximum endearing angle',
        'close-up face filling frame with ears, eyes, and nose as primary compositional elements',
        'sitting alert with one ear up and one flopped — asymmetric endearing physical characteristic',
      ],
      action: [
        'head tilting in real-time response to high-pitched sound — capturing peak curiosity moment',
        'tongue mid-lick on nose or lips — caught in microsecond silly expression moment',
        'ears in motion — one forward one back, caught mid-adjustment responding to environment',
      ],
      retouching: [
        'fur texture 100% preserved, catchlights maximized for screen viewing, coat saturation true to life',
        'social-optimized processing — bright, warm, engaging with fur texture untouched and eyes enhanced',
        'zero coat smoothing, eye catchlights brightened for small-screen impact, warm social grade',
      ],
    },
    {
      name: 'The Golden Hour Companion',
      background: [
        'sunset-lit park or field with golden backlight streaming through grass and trees',
        'beach at golden hour with warm sand and golden water reflections in background',
        'garden or meadow at dusk with warm golden sky and silhouetted trees behind animal',
      ],
      lighting: [
        'golden hour backlight creating luminous fur rim with warm fill from golden environment',
        'sunset side light at 3200K catching every strand of fur in golden translucent glow',
        'golden hour edge lighting with warm natural fill bouncing from sunlit ground surface',
      ],
      shadows: [
        'long warm golden shadows stretching from animal toward camera — sunset shadow aesthetic',
        'warm-toned shadow with golden highlight edges — sunset shadow quality on natural surface',
        'backlit shadow falling forward with warm transparent quality from golden hour low sun angle',
      ],
      colors: [
        'full golden hour palette — amber, honey, warm orange, golden green with coat glowing warm',
        'sunset-warmed color story — every surface and fur strand infused with golden light',
        'warm earth tones with golden overlay — natural golden hour color temperature on fur and environment',
      ],
      bokeh: [
        'animal sharp with golden sunset environment at f/2.8 — backlit bokeh circles of golden light',
        'crisp fur profile against melted golden background with warm circular light orbs',
        'face sharp with body rim-lit and background dissolving into golden hour bokeh field',
      ],
      expression: [
        'content squinting into warm sunset with ears relaxed, eyes softly catching golden catchlight',
        'head raised with nose slightly up catching evening breeze, eyes peaceful in golden light',
        'alert happy face with golden rimlight on ear edges, eyes reflecting warm sunset catchlight',
      ],
      pose: [
        'sitting in profile against sunset with head turned slightly toward camera — classic golden silhouette',
        'standing at attention in golden field with backlit fur halo creating warm backlit rim light',
        'lying in golden grass with head raised — relaxed in warm evening light with luminous fur',
      ],
      action: [
        'fur moving gently in evening breeze catching golden backlight in translucent strand detail',
        'walking slowly toward camera in golden light with each step illuminated by sunset glow',
        'looking into distance with golden light on face — contemplative sunset companion moment',
      ],
      retouching: [
        'fur texture fully preserved with golden rim light enhanced slightly, coat color true beneath golden grade',
        'natural golden hour processing — warm grade applied overall, fur detail untouched, eye catchlight warm',
        'golden hour grade at 3400K natural, zero fur smoothing, rim light on coat enhanced for social drama',
      ],
    },
    {
      name: 'The Zoomies',
      background: [
        'blurred park grass from panning shot — high-speed pet action with environment showing motion',
        'garden or backyard with motion blur from camera tracking running animal at speed',
        'beach sand with motion blur from tracking fast-moving pet along shoreline',
      ],
      lighting: [
        'bright natural outdoor daylight providing fast shutter speed illumination for action capture',
        'high outdoor sun providing short flash-equivalent natural light for freezing fast pet motion',
        'overcast bright sky giving even fast illumination with no shadow confusion during motion',
      ],
      shadows: [
        'action shadow in motion — ground shadow blurred by movement confirming genuine speed',
        'motion-blurred shadow beneath running animal adding to sense of velocity and energy',
        'minimal shadow — fast action in bright light with shadow secondary to motion capture priority',
      ],
      colors: [
        'high-energy outdoor palette — vivid green, bright sky, energetic color matching animal energy',
        'motion-saturated outdoor colors with coat maintaining accuracy even in fast action context',
        'bright action palette — natural outdoor colors at full vibrance matching exuberant energy',
      ],
      bokeh: [
        'motion blur background from panning — directional streak blur rather than circular bokeh from speed',
        'horizontal motion blur from camera tracking showing speed context behind sharp running animal',
        'zoomed-motion background blur from fast tracking shot — environmental speed streaks',
      ],
      expression: [
        'ears flying back from speed, eyes bright with pure joy, mouth open in exhilarated running pant',
        'tongue streaming to the side, ears flapping, eyes wide with zoomie-level excitement',
        'pure unbridled joy face — ears bouncing, mouth wide, eyes sparkling with high-speed happiness',
      ],
      pose: [
        'full running stride with all four legs extended — peak athletic body extension captured sharp',
        'mid-leap during run with all paws off ground — suspended animation of full speed joy',
        'banking into turn while running — body leaned with dynamic angle showing agility and speed',
      ],
      action: [
        'full-speed running directly toward camera — explosive approaching energy captured sharp',
        'sprinting across frame in panning shot — sharp animal against motion-blurred background',
        'leaping over obstacle in full run — athletic joy frozen at peak action moment',
      ],
      retouching: [
        'face and body sharp, motion blur on ear tips and tail natural and preserved, coat texture intact',
        'action-authentic processing — panning blur preserved, animal sharp at motion focal plane, no smoothing',
        'high-speed capture processing — noise managed for fast shutter, motion character preserved, fur texture intact',
      ],
    },
    {
      name: 'The Couch Potato',
      background: [
        'living room couch with blankets and pillows — peak domestic cozy social media content',
        'bed with rumpled comforter and pillows — relatable lazy day pet social media setting',
        'dog bed or cat tree with cozy blanket — dedicated pet comfort zone setting',
      ],
      lighting: [
        'soft indoor ambient light with warm table lamp glow — cozy relatable home lighting',
        'natural window light from side with warm room ambient fill — comfortable indoor illumination',
        'warm mixed indoor lighting at 3500K — genuine cozy home lighting atmosphere',
      ],
      shadows: [
        'soft warm indoor shadows absorbed by plush textile surfaces — cozy shadow quality',
        'minimal shadow on soft furnishings — fabric absorbing shadow for cozy atmosphere',
        'gentle warm shadow from ambient indoor lighting — comfortable and non-dramatic',
      ],
      colors: [
        'warm domestic palette — blanket textures, pillow colors, warm light with coat color cozy and accurate',
        'hygge home tones — cream, caramel, soft gray, warm white with animal coat naturally rendered',
        'cozy indoor color — warm neutrals with pet coat color as natural focal point on soft surfaces',
      ],
      bokeh: [
        'animal face sharp with cozy background softly blurred at f/2.8 — intimate cozy depth effect',
        'focused face and paws with couch and blankets melting into soft cozy blur behind',
        'selective focus on sleepy face with warm textile environment at gentle f/3.5 blur',
      ],
      expression: [
        'heavy sleepy eyes barely open, ears fully relaxed and flat, mouth closed in content sleep-adjacent state',
        'one eye open with lazy curiosity, ears relaxed, chin resting on paw — peak relatable lazy energy',
        'eyes closed in full sleep with relaxed face muscles, ears soft and down — peaceful cozy rest',
      ],
      pose: [
        'sprawled on couch taking up maximum surface area in peak relaxation — relatable cozy spread',
        'curled in tight donut on cushion — compact cozy ball with nose tucked under tail',
        'belly-up on couch with paws in air — fully vulnerable maximum comfort domestic position',
      ],
      action: [
        'slow sleepy blink at camera while embedded in couch — minimal effort maximum relatability',
        'yawning with full mouth open stretch — candid comfort behavior captured mid-moment',
        'stretching one paw out from curled position — micro-movement in maximum laziness context',
      ],
      retouching: [
        'fur texture fully preserved on soft fabrics, warm cozy grade at 3500K, eye catchlight gentle',
        'zero coat smoothing, blanket and textile textures preserved, warm home atmosphere maintained',
        'cozy natural processing — warm domestic light, fur detail intact, relatable authentic appearance',
      ],
    },
    {
      name: 'The Seasonal Sweetheart',
      background: [
        'autumn leaves scattered on ground with animal among fall foliage — seasonal social content',
        'spring flower garden with blossoms providing colorful seasonal social media backdrop',
        'snowy winter scene with animal in crisp cold weather — seasonal contrast social content',
      ],
      lighting: [
        'warm autumn afternoon light filtering through golden foliage canopy above animal',
        'bright spring daylight with fresh clean quality illuminating animal among flowers',
        'cool bright winter light with snow reflecting even fill illumination from below',
      ],
      shadows: [
        'dappled leaf shadows in autumn creating natural pattern play on animal and ground',
        'fresh spring shadow — crisp clean natural shadow from bright seasonal daylight',
        'winter shadow — cool blue-toned shadow on white snow creating seasonal color contrast',
      ],
      colors: [
        'seasonal palette — autumn oranges and golds, spring pinks and greens, or winter whites and blues',
        'rich seasonal colors with animal coat rendered accurately within seasonal color context',
        'strong seasonal color story with coat complementing or contrasting seasonal environment',
      ],
      bokeh: [
        'animal sharp with seasonal background at f/3.5 blur — colorful season-appropriate bokeh context',
        'focused animal with autumn leaves or spring flowers melting into seasonal color blur behind',
        'selective focus with seasonal environment creating colorful atmospheric depth context behind',
      ],
      expression: [
        'bright alert face with seasonal context — nose up sniffing autumn air, or bright-eyed in snow',
        'joyful seasonal expression — ears perked in autumn leaves, or tongue catching snowflakes',
        'content seasonal portrait face — relaxed among flowers, alert in crisp leaves, peaceful in snow',
      ],
      pose: [
        'sitting among fallen leaves, spring flowers, or snow — surrounded by seasonal context naturally',
        'walking through seasonal environment with body in mid-stride among seasonal elements',
        'portrait pose in seasonal setting — animal framed by autumn foliage, flower blooms, or snow',
      ],
      action: [
        'playing in seasonal elements — tossing leaves, sniffing flowers, biting at snowflakes',
        'running through seasonal environment — leaves or snow flying from paws in motion',
        'nose buried in seasonal element — sniffing autumn leaves, spring flowers, or fresh snow',
      ],
      retouching: [
        'fur texture 100% preserved, seasonal colors at natural saturation, coat accurate within seasonal grade',
        'natural seasonal processing — genuine seasonal light temperature, fur detail untouched, environment authentic',
        'season-appropriate grade with coat CRI 95+, seasonal elements natural, no artificial color boost',
      ],
    },
    {
      name: 'The Matching Set',
      background: [
        'home interior with matching pet-and-owner outfits or color coordination visible for social humor',
        'outdoor location with pet and human companion for social media duo content',
        'studio or home with coordinated styling between pet and environment for aesthetic social content',
      ],
      lighting: [
        'bright even lighting covering both pet and any human elements in frame for social sharing',
        'natural bright daylight optimized for social media — open airy illumination on pet',
        'broad soft light with warm fill creating bright approachable social-ready illumination',
      ],
      shadows: [
        'bright minimal shadow — social-optimized airy shadow treatment for bright feed aesthetic',
        'soft even shadow with low contrast for social media bright and clean visual standard',
        'natural gentle shadow grounding pet without darkening social-bright overall exposure',
      ],
      colors: [
        'coordinated color theme between pet accessories and environment for visual social media harmony',
        'bright social palette with pet bandana, collar, or accessory matching environment color story',
        'curated color coordination — pet accessory color echoed in background for deliberate social styling',
      ],
      bokeh: [
        'pet sharp with styled environment at f/3.5 blur providing colorful coordinated social context',
        'focused pet face with matching elements blurred at edges for social depth-of-field aesthetic',
        'selective focus on pet with coordinated styling elements at gentle blur for social presentation',
      ],
      expression: [
        'bright alert face with bandana or collar visible, ears forward showing off coordinated accessory',
        'happy face looking at camera with styled element visible — proud display of coordinated look',
        'endearing expression with head tilt showing off accessory styling for social media engagement',
      ],
      pose: [
        'sitting facing camera with bandana, bow tie, or collar prominently displayed on chest',
        'portrait pose with styled accessory visible — sitting pretty for coordinated social photo',
        'natural sitting or standing position showing full outfit coordination from ears to paws',
      ],
      action: [
        'looking at camera proudly wearing styled accessory — pet modeling for social media capture',
        'gentle head tilt showing off accessory from endearing angle for maximum social engagement',
        'sitting on command with styled element visible — well-behaved pet social media moment',
      ],
      retouching: [
        'fur and accessory textures preserved, social-bright processing, coat CRI 95+ with accessory colors accurate',
        'zero coat smoothing, accessory details sharp, bright social grade, eye catchlights maximized',
        'social-optimized processing with fur texture intact, coordinated colors accurate, bright clean aesthetic',
      ],
      props: [
        'pet-safe bandana or bow tie in coordinated color scheme',
        'simple collar or harness in styled color matching environment theme',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // PROFESSIONAL — high-quality formal pet portraits and breed documentation
  // ═══════════════════════════════════════════════════════════════════════
  PROFESSIONAL: [
    {
      name: 'The Westminster Stack',
      background: [
        'deep solid-color show backdrop — hunter green, navy blue, or classic burgundy for breed show standard',
        'professional show ring background in solid matte color providing clean breed documentation backdrop',
        'rich solid-tone studio background in breed-show traditional color for formal breed portrait',
      ],
      lighting: [
        'professional show photography lighting — even bilateral softboxes with overhead strip for coat sheen',
        'broadcast-quality three-point lighting ensuring coat texture and color accuracy across entire body',
        'even professional illumination at 5500K neutral ensuring breed markings and coat color truth',
      ],
      shadows: [
        'controlled professional shadow — clean grounding shadow without distraction from breed form',
        'even bilateral shadow from show lighting — balanced without favor to either side of body',
        'professional show shadow — present for grounding but controlled for formal presentation',
      ],
      colors: [
        'rich solid backdrop with breed coat color at maximum CRI 95+ accuracy for documentation',
        'professional show palette — deep backdrop, accurate coat, true marking colors for breed standard',
        'formal documentation color — background complementing coat without altering breed color perception',
      ],
      bokeh: [
        'no bokeh — full depth of field f/8 to f/11 for complete breed structure documentation sharpness',
        'sharp throughout — every breed characteristic from nose to tail tip detailed for professional assessment',
        'complete depth of field — full body structural documentation requires end-to-end sharpness',
      ],
      expression: [
        'breed-standard alert expression — ears at breed-appropriate position, eyes focused with bright catchlights, mouth closed or breed-appropriate',
        'show-ring attention expression — ears fully forward or breed-correct, eyes bright and engaged, bait-focused alertness',
        'formal portrait expression — dignified breed-appropriate face with maximum breed characteristic display',
      ],
      pose: [
        'show stack — breed-standard standing position with legs correctly placed showing structure and angulation',
        'formal profile stack showing topline, angulation, tail set, and breed-specific proportions',
        'breed-standard stand at 3/4 angle showing depth of chest, leg placement, and head carriage',
      ],
      action: [
        'baited alert stance — handler using treat to achieve maximum expression while maintaining show stack',
        'ears pricked to sound while maintaining perfect show stance — peak breed expression in formal pose',
        'stationary show pose with tail in breed-correct position and head carriage at breed standard',
      ],
      retouching: [
        'coat texture 100% preserved showing coat type, density, and condition accurately for breed documentation',
        'zero smoothing — breed coat character, markings, and texture visible for professional breed assessment',
        'professional show processing — calibrated coat color, structural detail sharp, breed markers enhanced',
      ],
    },
    {
      name: 'The Heritage Portrait',
      background: [
        'rich dark studio background with vignette — formal fine-art pet portrait in classical painting tradition',
        'deep umber or dark olive studio backdrop evoking classic oil painting portrait background',
        'graduated dark background from rich tone to near-black — Rembrandt-style formal pet portrait',
      ],
      lighting: [
        'classic Rembrandt lighting pattern — key at 45 degrees creating triangle on far side of face',
        'loop lighting with warm quality at 4800K — formal portrait illumination adapted for animal subject',
        'single large softbox with barn doors for sculpted directional portrait lighting on animal face',
      ],
      shadows: [
        'pronounced portrait shadow from Rembrandt pattern creating formal dramatic face modeling',
        'deep shadow on far side of face with subtle fill preventing complete loss — formal portrait shadow',
        'dramatic but controlled shadow — classical portrait shadow depth appropriate for formal heritage feel',
      ],
      colors: [
        'old master palette — rich darks, warm mid-tones, luminous highlights on face and coat',
        'classical portrait color — deep warm background, golden-lit face, rich saturated coat tones',
        'heritage warmth — amber and umber tones with coat color presented in warm formal light',
      ],
      bokeh: [
        'face sharp with background falling to rich graduated darkness — no distinct bokeh, painterly falloff',
        'sharp face and forward body with rear falling into classical portrait depth blur',
        'portrait depth — face in focus with body progressively softening into dark background at f/4',
      ],
      expression: [
        'noble dignified gaze with eyes catching warm catchlight, ears in relaxed confident position, expression regal',
        'calm wise expression with warm reflected light in eyes, relaxed mouth, dignified stillness',
        'classical portrait face — steady gaze, relaxed confident expression, breed character in calm repose',
      ],
      pose: [
        'classical three-quarter portrait pose — body at angle with head turned toward camera for formal portrait',
        'head and shoulders portrait framing — face and upper body in classical portrait composition',
        'formal seated or lying sphinx pose with head elevated — dignified portrait body position',
      ],
      action: [
        'still dignified pose with only eyes alive — classical portrait stillness with engaged gaze',
        'subtle ear micro-movement showing life within formal stillness — portrait moment captured',
        'stationary formal portrait with breath visible in eyes — living classical painting moment',
      ],
      retouching: [
        'coat texture fully preserved with warm classical grade, catchlights shaped and enhanced, vignette natural',
        'fine-art portrait processing — warm tonal grade, coat detail 100%, background graduated naturally',
        'heritage portrait finish — warm 4800K grade, classical vignette, coat and feature detail at maximum',
      ],
    },
    {
      name: 'The Studio Profile',
      background: [
        'medium gray seamless studio background for neutral professional breed profile documentation',
        'clean neutral backdrop for clinical breed assessment profile showing complete silhouette',
        'light gray studio background providing clean separation for breed profile photography',
      ],
      lighting: [
        'even flat lighting revealing all breed features without drama — documentation-priority illumination',
        'bilateral softbox lighting for shadow-free breed profile documentation at 5500K neutral',
        'broad even studio illumination ensuring no structural detail is hidden in shadow',
      ],
      shadows: [
        'minimal documentation shadow — present for grounding but not creating any structural confusion',
        'flat even shadow — clinical documentation lighting with shadow as secondary consideration',
        'controlled grounding shadow only — breed assessment requires clear structural visibility',
      ],
      colors: [
        'neutral calibrated color — breed coat at CRI 95+ with no environmental color influence',
        'clinical color accuracy — every marking, pigment variation, and coat shade recorded faithfully',
        'documentation-grade color — breed standard coat color with zero white balance drift',
      ],
      bokeh: [
        'no bokeh — complete depth of field for full structural documentation sharpness at f/11',
        'everything sharp from nose to tail — clinical documentation requires zero depth falloff',
        'infinite focus — breed assessment demands every physical characteristic be sharp and documented',
      ],
      expression: [
        'neutral alert expression from side — ears at breed default, eye visible in profile with catchlight, jaw relaxed',
        'profile expression showing head shape, ear set, eye placement, and muzzle proportion accurately',
        'breed-standard profile expression with distinguishing features clearly presented for assessment',
      ],
      pose: [
        'strict side profile stand showing topline, leg angulation, tail set, and head carriage in silhouette',
        'perfect 90-degree side view in show stance for breed structural assessment documentation',
        'clinical profile stack with legs placed to breed standard showing maximum structural information',
      ],
      action: [
        'stationary profile stance — zero movement for maximum structural clarity in documentation pose',
        'ears baited to forward position while maintaining perfect profile stance for peak alertness in documentation',
        'standing at attention in profile — breed standard posture maintained for assessment photography',
      ],
      retouching: [
        'zero coat modification — documentation requires absolute authentic texture, marking, and color preservation',
        'clinical processing — 5500K neutral, no grade, no enhancement, structural detail at maximum sharpness',
        'documentation standard — calibrated color, full texture, breed markers preserved, background neutral',
      ],
    },
    {
      name: 'The Action Portfolio',
      background: [
        'professional outdoor field — even green grass or agility course providing activity backdrop',
        'training facility interior or outdoor ring for professional working-dog action documentation',
        'sport field or outdoor course with distance for showing full athletic movement pattern',
      ],
      lighting: [
        'bright outdoor natural light at fast shutter speed for freezing professional athletic movement',
        'direct sun or bright overcast at high intensity for fast action capture at 1/1000s minimum',
        'outdoor sport lighting providing consistent illumination for sequential action documentation',
      ],
      shadows: [
        'natural action shadow confirming ground contact and movement phase in athletic action',
        'fast-shutter frozen shadow documenting limb extension and body position in movement',
        'outdoor action shadow — natural sun shadow frozen by fast shutter matching body in motion',
      ],
      colors: [
        'natural outdoor sport palette — green field, natural sky, coat color at full accuracy in action',
        'professional action color — environment natural, coat accurate even during fast movement capture',
        'sport-neutral palette with coat and breed markings maintaining CRI 95+ accuracy in fast action',
      ],
      bokeh: [
        'animal sharp at 1/1000s with outdoor field at f/4 blur for professional sport photography depth',
        'fast-shutter frozen animal with field environment at sport-photography depth of field',
        'action-focused depth — subject sharp with field stretching behind in professional sport blur',
      ],
      expression: [
        'peak athletic expression — ears streaming in motion, eyes focused ahead, mouth open in exertion',
        'intense working focus face — locked concentration eyes, ears set for task, body in peak effort',
        'sport-moment expression — maximum effort face captured at peak action phase with full detail',
      ],
      pose: [
        'full athletic extension — peak stride or jump with maximum body stretch for sport portfolio',
        'agility body position — jumping, weaving, or coursing with professional handler direction evident',
        'working movement — trot, canter, or sprint at breed-specific gait for movement assessment',
      ],
      action: [
        'jumping obstacle or clearing bar with full body extension — peak athletic documentation moment',
        'breed-specific movement — gaiting, coursing, herding, or retrieving captured at peak action',
        'sequential action phase — takeoff, flight, or landing captured for athletic portfolio documentation',
      ],
      retouching: [
        'coat texture preserved in motion — action-appropriate slight motion blur on extremities acceptable, face sharp',
        'sport processing — fast shutter noise managed, coat detail at maximum in sharp areas, motion character preserved',
        'professional action standard — face sharp, body detail maximum, environment clean, color calibrated',
      ],
    },
    {
      name: 'The Medical Documentation',
      background: [
        'clinical white or light gray background for veterinary or medical pet documentation photography',
        'neutral clean backdrop suitable for before/after medical or condition documentation',
        'bright even background providing maximum visibility for medical or health documentation',
      ],
      lighting: [
        'even clinical lighting at 5500K neutral — maximum visibility with no dramatic shadow hiding features',
        'bilateral even illumination with overhead fill for complete clinical feature visibility',
        'flat bright studio lighting ensuring zero areas of darkness obscuring medical documentation areas',
      ],
      shadows: [
        'near-shadowless — clinical documentation requires maximum visibility without shadow interference',
        'minimal flat shadow — grounding only, with no shadow obscuring body condition or features',
        'clinical shadow treatment — light everywhere, shadow minimized for complete body visibility',
      ],
      colors: [
        'clinical neutral color — skin, coat, eyes, nose at absolute color truth for medical reference',
        'zero color grade — pure 5500K neutral with all body colors at documentary accuracy',
        'medical-grade color accuracy — skin conditions, coat color changes, eye clarity all truthful',
      ],
      bokeh: [
        'no bokeh — complete depth of field for full body clinical documentation at f/11 minimum',
        'everything sharp — medical documentation requires all areas visible and in focus',
        'infinite focus — clinical assessment demands zero depth-of-field limitation',
      ],
      expression: [
        'natural calm expression — documenting actual facial features, eye condition, and ear health',
        'neutral expression showing eyes, nose, mouth, and ears at their actual medical condition',
        'relaxed documentation pose expression — no baiting or excitement, natural resting state recorded',
      ],
      pose: [
        'standing on examination surface showing full body condition from standardized angle',
        'clinical documentation position — front, side, and rear angles at standardized distance',
        'standing or sitting in neutral position allowing body condition score assessment',
      ],
      action: [
        'stationary for documentation — calm positioned animal allowing complete clinical assessment',
        'weight-bearing stance showing mobility and physical condition at rest',
        'natural standing or sitting with body condition visible from standardized documentation angle',
      ],
      retouching: [
        'ZERO retouching on animal — medical documentation requires absolute unmodified truth',
        'no coat smoothing, no eye enhancement, no color grade — pure clinical documentation standard',
        'background cleaned to even white, animal COMPLETELY unretouched for honest medical reference',
      ],
    },
    {
      name: 'The Family Portrait',
      background: [
        'professional studio backdrop in warm neutral tone for formal family-with-pet group portrait',
        'elegant home interior with neutral tones suitable for formal family-pet portrait setting',
        'outdoor garden or park with even lighting for professional family-pet portrait context',
      ],
      lighting: [
        'broad soft studio lighting covering group — all family members and pet evenly illuminated',
        'large octabox with fill panels ensuring even illumination across human-pet group at 5500K',
        'natural outdoor even light or professional outdoor portrait lighting for family group',
      ],
      shadows: [
        'unified group shadow confirming shared space — all subjects grounded together in one shadow field',
        'soft even shadow across group — no individual shadowed differently within family portrait',
        'controlled portrait shadow — consistent across all subjects including pet family member',
      ],
      colors: [
        'warm portrait palette suitable for both human skin tones and pet coat accuracy in same frame',
        'balanced color rendering serving both human subjects and animal coat color faithfully',
        'professional portrait color — warm neutral handling both skin tones and fur CRI 95+ in single grade',
      ],
      bokeh: [
        'entire group sharp at f/8 with background at soft portrait blur for formal group depth',
        'all family members including pet in focus — deep enough DOF for group with portrait background blur',
        'group-focused depth — every person and pet sharp with environment at gentle professional blur',
      ],
      expression: [
        'pet with bright happy expression looking at camera matching family portrait engagement',
        'relaxed friendly pet expression — ears comfortable, eyes warm, complementing human family expressions',
        'alert engaging pet face with bright catchlights matching family portrait eye-contact standard',
      ],
      pose: [
        'pet seated or held at family group level — integrated into portrait composition as family member',
        'pet positioned at front of family group on floor or held by family member for portrait inclusion',
        'pet and family in coordinated portrait arrangement — all subjects composed as unified group',
      ],
      action: [
        'pet looking at camera with family — synchronized group portrait moment of shared attention',
        'family member hand resting on pet showing bond — physical connection within portrait composition',
        'pet settled calmly within family group — portrait stillness shared between all subjects',
      ],
      retouching: [
        'human subjects at portrait retouching standard, pet at full texture preservation, unified grade',
        'balanced processing — human skin retouched appropriately, pet coat untouched, consistent exposure',
        'family portrait processing — warm professional grade, human retouching standard, zero pet smoothing',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // PARTY — fun festive pet photos for celebrations and holidays
  // ═══════════════════════════════════════════════════════════════════════
  PARTY: [
    {
      name: 'The Birthday Star',
      background: [
        'party-decorated room with balloons and streamers in festive colors visible behind pet',
        'birthday table setup with small pet-safe cake and party decorations as backdrop',
        'bright festive indoor setting with birthday banner and colorful party elements',
      ],
      lighting: [
        'bright indoor party lighting — warm and festive with adequate illumination for sharp capture',
        'bright natural light supplemented with warm party-atmosphere indoor ambient',
        'even bright illumination ensuring party colors and pet coat are both vibrant and visible',
      ],
      shadows: [
        'bright party shadow — minimal contrast for festive light and joyful atmosphere',
        'soft indoor shadow in bright party environment — cheerful and non-dramatic',
        'gentle warm shadow from mixed party lighting creating festive atmosphere',
      ],
      colors: [
        'festive birthday palette — bright primary party colors with pet coat accurate among celebration',
        'cheerful vibrant party colors — balloons, streamers, cake with pet as birthday star focal point',
        'party color explosion with pet coat rendering accurate among saturated festive elements',
      ],
      bokeh: [
        'pet sharp with party decorations at f/2.8 blur — colorful celebration bokeh behind birthday pet',
        'focused birthday star with party elements creating festive out-of-focus color wash behind',
        'selective focus on pet with party balloons and decorations at cheerful blurred background',
      ],
      expression: [
        'excited happy face with bright eyes, ears forward, mouth in open happy pant — birthday excitement',
        'alert curious expression looking at birthday cake or treat — eyes bright with anticipation',
        'joyful birthday expression — tongue out, ears up, eyes sparkling with party energy',
      ],
      pose: [
        'sitting behind small pet-safe birthday cake — party guest of honor at birthday table position',
        'wearing pet-safe party hat while sitting alertly — birthday star center of attention',
        'standing on hind legs with excitement near birthday setup — enthusiastic party behavior',
      ],
      action: [
        'leaning toward birthday cake with nose sniffing — anticipation moment before birthday treat',
        'licking chops after birthday treat — satisfied birthday star post-celebration moment',
        'paw on edge of table near cake — gentle reaching toward birthday celebration centerpiece',
      ],
      retouching: [
        'fur texture preserved, party colors vibrant, festive bright processing, coat CRI 95+',
        'zero coat smoothing, party elements colorful, warm festive grade, eye catchlights enhanced',
        'birthday-bright processing — warm and vibrant, fur detail intact, party atmosphere enhanced',
      ],
      props: [
        'pet-safe party hat — soft cone or birthday crown sized for animal',
        'small pet-safe cake or treat on party plate as birthday celebration focal point',
      ],
    },
    {
      name: 'The Halloween Spook',
      background: [
        'Halloween-decorated room with pumpkins, cobwebs, and orange lighting for spooky festive scene',
        'outdoor autumn setting with carved jack-o-lanterns and fall foliage for Halloween context',
        'dark festive backdrop with Halloween decorations creating spooky-fun atmosphere',
      ],
      lighting: [
        'warm orange-toned lighting from pumpkins or Halloween decorations creating festive atmosphere',
        'mixed natural and warm artificial light with orange Halloween accent creating seasonal mood',
        'dramatic but fun lighting — warm orange accent with enough fill to clearly show pet expression',
      ],
      shadows: [
        'Halloween-mood shadows — slightly more dramatic than usual but still fun, not scary',
        'warm orange-tinted shadows from festive lighting creating spooky-cute shadow quality',
        'festive directional shadow from Halloween lighting setup — dramatic but playful',
      ],
      colors: [
        'Halloween palette — orange, purple, black, green with pet coat accurate within seasonal grade',
        'spooky-fun colors — pumpkin orange, witch purple, cobweb white with festive seasonal harmony',
        'seasonal Halloween color story with pet coat naturally rendered among warm festive elements',
      ],
      bokeh: [
        'pet sharp with Halloween decorations at warm blurred background — festive orange bokeh circles',
        'focused pet with jack-o-lantern glow creating warm orange bokeh orbs behind',
        'selective focus on pet with Halloween lights and decorations at festive seasonal blur',
      ],
      expression: [
        'alert curious expression among Halloween decorations — ears investigating pumpkin or decoration',
        'wide-eyed curious face near jack-o-lantern — orange glow catchlight in bright interested eyes',
        'playful suspicious expression looking at Halloween decoration — head tilted with comic concern',
      ],
      pose: [
        'sitting beside carved jack-o-lantern at matching height — Halloween portrait duo composition',
        'wearing pet-safe Halloween costume or bandana while sitting alertly in festive setting',
        'peering out from behind pumpkin or decoration — playful spooky hide-and-seek pose',
      ],
      action: [
        'sniffing jack-o-lantern with cautious curiosity — nose approaching pumpkin with comic caution',
        'paw on pumpkin or Halloween decoration — investigating seasonal element with pet curiosity',
        'looking at camera from Halloween-decorated scene — pet ambassador for festive seasonal moment',
      ],
      retouching: [
        'fur texture preserved, Halloween colors festive and saturated, warm orange grade, coat accurate',
        'zero coat smoothing, seasonal atmosphere enhanced, warm spooky grade, eye catchlights include orange glow',
        'Halloween-appropriate processing — warm dramatic but fun, fur detail intact, festive colors vivid',
      ],
      props: [
        'carved jack-o-lantern at pet-appropriate scale for size reference',
        'pet-safe Halloween bandana or simple costume piece',
      ],
    },
    {
      name: 'The Holiday Card',
      background: [
        'holiday-decorated room with Christmas tree, menorah, or seasonal decorations as festive backdrop',
        'cozy fireplace setting with holiday stockings and warm seasonal lighting',
        'winter holiday scene with wreaths, garlands, and warm holiday light strings',
      ],
      lighting: [
        'warm holiday lighting combining string lights with natural or indoor ambient at 3000K festive warmth',
        'cozy fireplace glow with supplemental warm fill for holiday-card portrait illumination',
        'mixed holiday lighting — warm decorative lights with enough ambient for sharp pet capture',
      ],
      shadows: [
        'warm holiday shadows from mixed festive light sources — cozy and seasonal',
        'soft warm shadow from holiday ambient lighting — gentle and festive',
        'minimal shadow in bright holiday-lit room — cheerful and warm for card-worthy presentation',
      ],
      colors: [
        'holiday palette — red, green, gold, warm white with pet coat accurate within festive grade',
        'seasonal celebration colors — holiday decorations, warm lights, metallic accents with natural pet rendering',
        'festive warm color story — holiday reds and greens with pet as cozy focal point of card composition',
      ],
      bokeh: [
        'pet sharp with holiday lights creating beautiful warm circular bokeh behind — classic holiday card depth',
        'focused pet with Christmas tree or menorah lights at dreamy festive bokeh in background',
        'selective focus on pet with holiday string lights dissolving into warm golden-white bokeh circles',
      ],
      expression: [
        'warm content expression in holiday setting — relaxed ears, soft happy eyes reflecting holiday lights',
        'alert bright expression with holiday light catchlights creating festive sparkle in eyes',
        'gentle friendly face with warm holiday-light eye reflections — card-worthy seasonal expression',
      ],
      pose: [
        'sitting in front of holiday tree or menorah — classic holiday card portrait positioning',
        'lying on holiday blanket or wrapping paper with head up — cozy holiday floor portrait',
        'seated wearing holiday bandana or collar next to wrapped gifts — festive card composition',
      ],
      action: [
        'looking at camera in holiday setting for classic card portrait — direct engaging seasonal gaze',
        'gentle nose-touch to wrapped gift or ornament — curious holiday interaction moment',
        'resting near holiday decoration with peaceful content expression — holiday calm moment',
      ],
      retouching: [
        'fur texture preserved, holiday lights enhanced for bokeh beauty, warm festive grade at 3200K',
        'zero coat smoothing, holiday atmosphere warm and inviting, card-worthy bright processing',
        'holiday-card processing — warm, cheerful, bokeh lights enhanced, fur detail intact, eyes sparkling',
      ],
      props: [
        'holiday bandana or collar with seasonal pattern — red plaid, snowflake, or festive print',
        'wrapped gift box or holiday stocking at pet level for seasonal card context',
      ],
    },
    {
      name: 'The Pool Party',
      background: [
        'backyard pool or splash area with bright summer sunlight and water reflections',
        'lake or beach waterfront with bright natural daylight for summer water party context',
        'garden with sprinkler or water feature providing summer water play backdrop',
      ],
      lighting: [
        'bright direct summer sunlight providing high-energy summer party illumination',
        'natural outdoor bright daylight with water surface bouncing fill light from below',
        'high sun with bright even outdoor illumination for summer water activity capture',
      ],
      shadows: [
        'short midday-sun shadow — high summer light creating compact energetic shadow beneath',
        'natural bright outdoor shadow from direct summer sunlight on water-adjacent surface',
        'water-reflected fill reducing shadow intensity for bright summer party atmosphere',
      ],
      colors: [
        'summer water palette — bright blue water, green grass, golden sun with wet coat accurately rendered',
        'high-energy summer colors — water blue, sky blue, green, golden sunlight with vibrant coat',
        'bright summer celebration colors with wet fur rendered authentically at full texture detail',
      ],
      bokeh: [
        'pet sharp with water sparkles creating beautiful circular bokeh at f/2.8 in background',
        'focused pet with summer water environment at bright sparkling blur behind',
        'selective focus on wet pet with sunlit water creating prismatic bokeh in background',
      ],
      expression: [
        'wet happy face — ears wet and slicked, eyes bright with water excitement, mouth in big play pant',
        'joyful water-play expression — tongue out, eyes sparkling, wet ears adding comic character',
        'excited alert expression emerging from water — bright eyes, wet coat matted to face showing structure',
      ],
      pose: [
        'shaking off water with fur spraying in all directions — frozen water-spray action pose',
        'standing in shallow water with alert happy posture — summer pool party stance',
        'emerging from water with front paws on pool edge or shore — transition moment between water and land',
      ],
      action: [
        'water spray from body shake frozen at fast shutter — spectacular water-particle action capture',
        'splashing through shallow water with paws creating splash fans — active water play',
        'catching water from sprinkler or hose with mouth open — summer water-play joy moment',
      ],
      retouching: [
        'wet fur texture 100% preserved — matted wet coat character maintained, water droplets sharp, eyes bright',
        'zero smoothing on wet coat — water bead detail preserved, splash frozen sharp, summer colors vibrant',
        'fast-shutter action processing — water particles frozen, wet fur texture authentic, bright summer grade',
      ],
    },
    {
      name: 'The Costume Contest',
      background: [
        'bright neutral or festive background allowing pet costume to be the clear visual focal point',
        'colorful party environment providing festive context for pet costume showcase',
        'clean studio or indoor setting with party elements framing costumed pet portrait',
      ],
      lighting: [
        'bright even studio or indoor lighting ensuring costume details and pet face both clearly visible',
        'broad soft illumination showing costume construction and pet expression simultaneously',
        'bright party-appropriate lighting with no harsh shadows hiding costume or pet features',
      ],
      shadows: [
        'minimal bright shadow — costume details and pet features both need visibility without shadow obscuring',
        'soft even shadow not interfering with costume visibility or pet expression clarity',
        'bright festive shadow treatment keeping both costume and pet well-illuminated',
      ],
      colors: [
        'costume colors vibrant and accurate with pet coat visible at natural rendering beneath',
        'party palette supporting costume showcase — festive but not competing with costume colors',
        'costume as color hero with pet coat and background as supporting neutral context',
      ],
      bokeh: [
        'pet and costume sharp with background at f/4 blur for costume showcase depth',
        'full costume detail in focus with festive background at gentle blur',
        'complete costume and pet sharpness with party context at soft background focus',
      ],
      expression: [
        'tolerant dignified expression while wearing costume — eyes bright, ears adjusted around costume element',
        'happy expression despite costume — good sport energy with bright eyes and comfortable body language',
        'alert curious face with costume visible — pet personality shining through costume transformation',
      ],
      pose: [
        'sitting upright with full costume visible from front — showcase pose for costume contest entry',
        'standing at 3/4 angle showing costume from multiple dimensions — full costume reveal',
        'portrait pose with costume element framing face — headpiece or collar costume as frame for expression',
      ],
      action: [
        'looking at camera with costumed dignity — posing for costume contest photo moment',
        'slight head tilt showing off costume headpiece from endearing angle',
        'one paw raised with costume paw-element visible — showing costume detail with cute gesture',
      ],
      retouching: [
        'fur texture preserved where visible, costume details sharp, festive processing, pet eyes enhanced',
        'zero smoothing on visible coat, costume fabric and construction detailed, party-bright grade',
        'costume-showcase processing — bright colorful, costume detailed, pet expression enhanced, fun atmosphere',
      ],
      props: [
        'pet-safe costume piece — hat, cape, bandana, or outfit designed for animal comfort',
        'themed prop matching costume — small wand, shield, or accessory completing costume story',
      ],
    },
    {
      name: 'The Gotcha Day',
      background: [
        'home environment with banner or sign marking adoption anniversary celebration',
        'cozy decorated room with subtle gotcha-day or adoption celebration elements',
        'park or outdoor location associated with adoption story — return-to-beginning celebration',
      ],
      lighting: [
        'warm happy indoor lighting for gotcha day home celebration — 4000K comfortable warmth',
        'natural bright window light in celebration home setting — cheerful and warm',
        'outdoor natural light in sentimental celebration location — warm and positive',
      ],
      shadows: [
        'warm gentle shadow from indoor celebration lighting — happy and light',
        'natural cheerful shadow — bright celebration atmosphere with minimal shadow',
        'soft warm shadow appropriate for emotional celebration moment photography',
      ],
      colors: [
        'warm celebration palette — party elements, home warmth, and pet coat in happy color harmony',
        'joyful warm colors reflecting celebration — not as intense as birthday, more heartfelt and warm',
        'sentimental warm tones — golden, cream, soft pastels with pet coat at accurate warm rendering',
      ],
      bokeh: [
        'pet sharp with celebration background at f/3.5 — warm soft context blur for emotional depth',
        'focused pet with home celebration elements at warm gentle blur behind',
        'selective focus on pet with gotcha-day celebration providing warm emotional context blur',
      ],
      expression: [
        'content happy expression showing bond and belonging — relaxed ears, warm bright eyes, gentle smile',
        'soft loving gaze at camera or family member — emotional connection expression for celebration',
        'peaceful joyful face with relaxed comfortable body language showing settled bonded contentment',
      ],
      pose: [
        'comfortable confident pose in home — fully settled and belonging in family environment',
        'sitting happily with celebration element nearby — connected to gotcha-day moment and home',
        'lying contentedly in favorite home spot with celebration decor visible — arrived and belonging',
      ],
      action: [
        'gentle interaction with family member — paw touch, lean, or look expressing bond and gratitude',
        'looking at camera from comfortable home position — direct heartfelt connection with viewer',
        'nose touching hand or being gently pet — physical bond demonstration in celebration context',
      ],
      retouching: [
        'fur texture preserved, warm emotional grade at 4200K, celebration atmosphere gentle and heartfelt',
        'zero smoothing, warm sentimental processing, eye catchlights enhanced for emotional connection',
        'heartfelt processing — warm, genuine, fur detail intact, emotional atmosphere preserved naturally',
      ],
      props: [
        'small banner or sign showing gotcha day date or adoption celebration message',
        'toy or blanket from original adoption day for sentimental narrative detail',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // MEMORIAL — honoring a passed companion with gentle artistic reverence
  // ═══════════════════════════════════════════════════════════════════════
  MEMORIAL: [
    {
      name: 'The Peaceful Repose',
      background: [
        'soft warm garden with gentle golden light filtering through foliage — the pet at peace in a beloved place',
        'dreamy sunlit meadow with warm haze and soft wildflowers dissolving into gentle distance',
        'quiet window seat bathed in warm afternoon light with soft furnishings suggesting home comfort and memory',
      ],
      lighting: [
        'ultra-soft large diffused source at 30 degrees camera-left with white reflector fill at 1.5:1 ratio — light wraps and embraces the subject at 5000K warm daylight',
        'golden hour garden light with warm natural bounce from sunlit ground — nostalgic gentle illumination',
        'soft backlight at 0.5 stop over key from directly behind creating luminous fur halo with broad frontal fill preventing shadow',
      ],
      shadows: [
        'ultra-soft nearly invisible shadow with fill at 80 percent of key — light wraps around the pet rather than sculpting with shadow',
        'warm-toned gentle shadow barely present — pet seems to rest in an embrace of light with soft ground contact',
        'diffused ground shadow so soft the pet appears to hover slightly above surface — ethereal peaceful quality',
      ],
      colors: [
        'soft warm slightly desaturated palette — golden amber, cream, soft sage green, pale sky blue suggesting peaceful memory',
        'raised black point with shadows lifted to value 10-15 and reduced contrast — warm faded quality suggesting nostalgia and gentle remembrance',
        'warm golden grade with subtle selective desaturation in background while pet retains natural coat color — memory fading at edges',
      ],
      bokeh: [
        'pet sharp with garden background dissolving into soft warm dreamy tones at f/2.8 — gentle world behind the only sharp subject',
        'face in focus with body and background at soft intimate blur at f/3.5 — shallow depth serving emotional dreamlike purpose',
        'selective focus on eyes and face with environment melting into warm golden-green bokeh wash suggesting peaceful garden memory',
      ],
      expression: [
        'peaceful content eyes with soft warm catchlight, ears in natural relaxed rest position, mouth closed with gentle serene expression — at complete peace',
        'soft knowing gaze with relaxed brow and comfortable ears, mouth in gentle natural position — deep calm and trust in expression',
        'eyes soft and warm with gentle light reflected, head slightly lowered in restful contentment, ears fully relaxed — dignified peaceful repose',
      ],
      pose: [
        'curled in favorite sleeping position — relaxed, comfortable, at complete peace as if in deepest restful sleep',
        'lying in sphinx position with head resting gently on front paws — serene classical resting portrait',
        'noble profile view showing face shape and ear position at eye level — intimate classical portrait composition with gentle head angle',
      ],
      action: [
        'resting peacefully with eyes softly open — gentle awareness in a moment of absolute calm and safety',
        'lying in warm sunbeam with body fully relaxed and settled — captured in the quiet beauty of a beloved moment',
        'looking softly into gentle distance with warm backlight creating luminous halo on fur — contemplative peaceful presence',
      ],
      retouching: [
        'fur texture 100 percent preserved including gray muzzle, thin patches from age, and all evidence of a life lived — NEVER removed or smoothed',
        'gentle catchlight added or enhanced if missing for emotional eye connection, warm fur tones enhanced, zero age-related feature removal',
        'painterly soft reverent processing — slight luminosity on eyes, warm grade, background may include gentle atmospheric haze for dreamy quality',
      ],
    },
    {
      name: 'The Angelic Halo',
      background: [
        'soft ethereal white and warm-cream studio backdrop with gentle graduated warmth suggesting transcendent peaceful space',
        'sunlit garden scene slightly overexposed with gentle warm haze creating bright serene dreamlike outdoor setting',
        'warm cloud-soft pale environment with gentle golden light diffusing through — beyond-worldly peaceful atmosphere',
      ],
      lighting: [
        'strong soft backlight at 1 stop over key from directly behind creating glowing warm backlit rim light around entire fur silhouette with broad frontal fill',
        'halo rim lighting with warm golden edge glow encircling the pet from behind paired with soft wrap-around fill from both sides',
        'diffused overhead celestial-quality illumination with warm backlight creating translucent fur edges and luminous bright quality at 5200K',
      ],
      shadows: [
        'nearly shadowless from strong fill — only the softest warm contact shadow beneath suggesting the pet rests in pure light',
        'minimal warm shadow absorbed by bright overall illumination — ethereal floating quality from high fill ratio',
        'ultra-gentle warm-toned ground shadow barely visible — serene bright atmosphere with shadows lifted to near-invisible',
      ],
      colors: [
        'pale warm celestial palette — soft gold, cream, warm white with coat glowing in warm translucent backlight',
        'lifted shadows and reduced contrast creating dreamy faded warm tone — serene desaturated warmth throughout',
        'soft prismatic quality — very subtle warm spectrum hints in light with coat in faithful warm rendition against ethereal background',
      ],
      bokeh: [
        'face sharp with entire background and body edges at soft dreamy blur at f/2.8 — the pet isolated in a gentle luminous world',
        'eyes and face in focus with backlit fur halo and background dissolving into warm golden-white bokeh field',
        'shallow depth creating intimate dreamlike isolation at f/3.2 with every element except the face in soft warm dissolution',
      ],
      expression: [
        'serene peaceful face with warm bright catchlights from backlight, ears in complete natural relaxation, gentle closed-mouth contentment',
        'dreamy soft gaze slightly above camera creating gentle upward look with relaxed ears and peaceful brow — transcendent calm',
        'eyes warm and knowing with enhanced catchlight reflecting golden rim light, head at gentle natural angle — wisdom and peace in expression',
      ],
      pose: [
        'sitting with gentle upright posture and head slightly elevated — dignified and transcendent with backlit fur creating full-body halo',
        'lying with head raised and tilted slightly — peaceful alert presence within warm rim-lit atmosphere',
        'profile pose with backlight creating complete luminous outline of face, ears, and body — classical tribute silhouette',
      ],
      action: [
        'still and peaceful with only eyes conveying gentle presence — peaceful stillness with warm glowing edges',
        'subtle ear movement catching golden backlight — tiny sign of life and character within transcendent peaceful moment',
        'looking toward light source with peaceful serene expression — drawn gently toward warmth and peace',
      ],
      retouching: [
        'all aging features preserved with reverence — gray muzzle, cloudy eyes, thin coat areas are sacred evidence of life lived, catchlights enhanced warmly',
        'warm backlit rim light enhanced slightly for ethereal glow, coat texture 100 percent preserved, warm painterly grade applied overall',
        'gentle light leaks or soft atmospheric warmth may be added for dreamlike quality — fur never smoothed, all character marks preserved with dignity',
      ],
    },
    {
      name: 'The Characteristic Moment',
      background: [
        'the pet favorite indoor spot — couch corner, window perch, or bed area rendered in soft warm tones suggesting familiar beloved territory',
        'garden or park area that was the pet special place — warm natural light with gentle environmental context preserved',
        'warm home environment with personal familiar objects softly visible — the real world this pet inhabited rendered with gentle warmth',
      ],
      lighting: [
        'soft warm window light at 5000K with gentle room fill — genuine domestic illumination rendered warm and nostalgic',
        'golden hour garden light with warm natural warmth filtering through familiar outdoor environment',
        'soft even illumination with warm tone preserving the real light quality of the pet daily world at 4800K',
      ],
      shadows: [
        'gentle natural shadow from window or outdoor light — real environment shadow rendered soft and warm',
        'warm familiar-space shadow with high fill preventing any harsh darkness — gentle and safe atmosphere',
        'soft natural domestic shadow at high fill ratio — comfortable warm shadow quality of a beloved home',
      ],
      colors: [
        'genuine environment colors rendered in warm nostalgic tone — real home surfaces, real outdoor greens, coat accurate within warm memory grade',
        'warm authentic palette — the actual colors of the pet world preserved with slight golden warmth overlay',
        'natural environment rendered faithfully with gentle warm shift — familiar colors of a loved space with coat at CRI 95 accuracy',
      ],
      bokeh: [
        'pet sharp with familiar environment at f/3.5 gentle blur — recognizable context preserved as soft warm backdrop',
        'face in focus with characteristic environment providing warm identifiable-but-soft context behind at f/4',
        'selective focus on pet with beloved environment at gentle dreamy blur — the world they knew rendered in warm bokeh',
      ],
      expression: [
        'characteristic personality expression — the specific head tilt, tongue position, ear angle, or paw gesture that defined this individual pet',
        'mid-behavior that was uniquely this pet — the way they sat, the ear they always cocked, the look they always gave their person',
        'eyes showing individual personality with enhanced warm catchlight — the expression that makes the owner say that is exactly how they were',
      ],
      pose: [
        'in their signature position — the way they always sat, the spot they always chose, the pose that was uniquely theirs',
        'characteristic body language that defined their personality — playful, dignified, lazy, or alert in their individual way',
        'natural comfortable position in familiar setting — captured in the authentic way this specific pet existed in their world',
      ],
      action: [
        'performing their characteristic behavior — the greeting, the toy carry, the window watch, the specific habit that defined them',
        'gentle familiar action in beloved space — sniffing favorite corner, looking out preferred window, resting on claimed furniture',
        'the specific small behavior their person loved — paw raised in greeting, head tilt at a sound, nose nudge for attention',
      ],
      retouching: [
        'every physical characteristic preserved as sacred — missing teeth, cloudy eyes, lumps, scars, gray muzzle are evidence of this specific life',
        'warm nostalgic grade with gentle catchlight enhancement, coat texture at 100 percent with all individual markings and features untouched',
        'memory-quality processing — warm, slightly soft overall atmosphere, but pet physical truth absolute and unmodified',
      ],
    },
    {
      name: 'The Garden of Peace',
      background: [
        'lush peaceful garden with soft wildflowers and gentle green foliage — a natural sanctuary of warmth and beauty',
        'serene park meadow with dappled golden light through trees — the eternal peaceful outdoor space',
        'flower garden at golden hour with warm-lit blossoms and soft natural greens fading gently into warm distance',
      ],
      lighting: [
        'golden hour outdoors with warm light at 4500K streaming gently through garden foliage creating soft luminous atmosphere',
        'diffused afternoon sun through tree canopy creating gentle dappled warmth with overall soft fill from green surroundings',
        'warm natural garden light with low sun creating soft golden edge light on fur and warm frontal fill from sunlit ground',
      ],
      shadows: [
        'soft dappled garden shadow from foliage — gentle natural pattern warm and peaceful on grass beneath the pet',
        'warm golden shadow from late-day sun with shadow edges dissolved by garden atmosphere — peaceful and gentle',
        'minimal soft shadow in golden garden light — warm and embracing rather than defining or dramatic',
      ],
      colors: [
        'garden tribute palette — warm golden light, soft natural greens, gentle flower colors with coat in faithful warm rendering',
        'soft warm nature tones with gentle desaturation in background — garden colors serving as peaceful tribute setting',
        'golden-hour garden grade — amber warmth on everything, coat color true beneath warm golden overlay, flowers soft and natural',
      ],
      bokeh: [
        'pet sharp with garden at f/2.8 melting into soft warm green and golden bokeh — peaceful world of gentle color behind',
        'face in focus with flowers and foliage dissolving into warm circular garden bokeh suggesting eternal peaceful garden',
        'selective focus at f/3.2 with garden environment creating dreamy warm colorful backdrop of natural beauty',
      ],
      expression: [
        'content peaceful face among garden beauty — eyes soft with warm natural catchlight, ears relaxed, gentle expression of pure comfort',
        'nose slightly raised catching garden scent with soft content eyes and relaxed ears — at one with natural surroundings',
        'gentle soft gaze through garden light with warm catchlights from golden-hour sun — peaceful and present in natural beauty',
      ],
      pose: [
        'lying peacefully among soft wildflowers with head resting in gentle natural position — at rest in garden sanctuary',
        'sitting in golden garden light with warm rim on fur — noble peaceful presence in natural beauty setting',
        'resting in favorite outdoor spot with body fully relaxed among garden greens — comfortable eternal peace in nature',
      ],
      action: [
        'gently sniffing a flower with soft curious nose — peaceful tender moment of connection with natural beauty',
        'resting in warm sunbeam in garden with eyes soft and peaceful — bathed in golden light among growing things',
        'looking peacefully into gentle garden distance with warm light on face — serene contemplation in natural sanctuary',
      ],
      retouching: [
        'fur texture 100 percent preserved with all aging and life-evidence intact, warm golden garden grade, gentle catchlight enhancement',
        'zero smoothing — every gray hair, every scar, every mark of this life preserved, garden atmosphere enhanced for warmth and peace',
        'tribute-quality garden processing — painterly warm tone, natural garden colors at gentle saturation, pet absolutely unmodified in feature and texture',
      ],
    },
    {
      name: 'The Warm Monochrome',
      background: [
        'warm-toned black and white with sepia-adjacent warmth — classical timeless portrait backdrop in graduated warm gray',
        'soft warm monochrome studio environment with gentle vignette creating intimate classical memorial portrait space',
        'warm desaturated environment in golden-brown tonality — not cold black and white but warm living monochrome suggesting tender memory',
      ],
      lighting: [
        'soft classical portrait lighting with large diffused source at 40 degrees and warm fill at 1.5:1 ratio — gentle sculpting in warm monochrome',
        'broad window-style light creating soft tonal transition across face and body in warm monochrome illumination',
        'gentle backlight with frontal fill creating luminous fur edge in warm monochrome — serene quality in desaturated warmth',
      ],
      shadows: [
        'soft warm shadow providing gentle depth in monochrome — shadow tones warm brown rather than cold black',
        'minimal shadow with warm tone — monochrome treatment keeps shadows lifted and warm for gentle memorial mood',
        'gentle face-modeling shadow in warm tones with high fill preventing any harsh darkness in monochrome conversion',
      ],
      colors: [
        'warm monochrome — full desaturation with warm sepia-adjacent tone overlay creating timeless classical memorial portrait',
        'golden-brown warm monochrome with rich tonal range — warm whites, golden midtones, and chocolate-warm shadows',
        'selective warm desaturation — primarily monochrome with very subtle warmth in highlights and gentle warm tone in shadow areas',
      ],
      bokeh: [
        'face sharp with background at f/3.5 warm monochrome blur — classical portrait depth in timeless desaturated warmth',
        'eyes in focus with body and background in soft warm monochrome dissolution — intimate close memorial portrait',
        'selective focus on face at f/3 with environment in warm toned blur — classical memorial depth in warm gray tones',
      ],
      expression: [
        'calm dignified expression rendered in warm monochrome — every facial nuance translated into warm tonal detail for timeless portrait',
        'soft peaceful eyes with enhanced warm catchlight in monochrome, relaxed ears, gentle expression conveying quiet dignity',
        'wise knowing gaze in warm desaturated tones — monochrome emphasizing bone structure, fur texture, and emotional depth of expression',
      ],
      pose: [
        'classical three-quarter portrait in warm monochrome — head turned gently toward camera with body at dignified angle',
        'head and shoulders close-up in warm monochrome — intimate classical memorial framing focusing on face and expression',
        'lying in dignified repose with head raised — formal classical body position rendered timeless in warm desaturated tones',
      ],
      action: [
        'still dignified portrait gaze — timeless frozen moment of connection in warm monochrome with eyes as emotional anchor',
        'gentle head angle suggesting characteristic personality captured eternally in warm classical monochrome portrait',
        'peaceful resting moment with subtle life in eyes — quiet presence preserved in timeless warm tonal rendition',
      ],
      retouching: [
        'warm monochrome conversion preserving all fur texture and age features — gray muzzle and aged coat rendered in beautiful warm tonal detail',
        'monochrome processing with warm tone overlay, lifted shadows to value 10-15, zero feature removal, catchlights enhanced for emotional anchor',
        'classical memorial finish — warm desaturation, gentle vignette, every life-mark preserved, painterly tonal quality in warm monochrome',
      ],
    },
    {
      name: 'The Owner Connection',
      background: [
        'warm home interior with soft familiar furnishings — the shared space rendered in gentle memorial warmth',
        'quiet garden or park bench where pet and owner spent time — their place rendered in soft golden nostalgia',
        'soft neutral background allowing focus on the connection between pet and visible owner hand or lap at frame edge',
      ],
      lighting: [
        'soft warm indoor light at 4800K with gentle fill — intimate domestic illumination of the bond between pet and person',
        'golden afternoon garden light with warm soft quality — gentle natural illumination of shared outdoor moment',
        'broad soft illumination wrapping both pet and visible human element equally in warm gentle light',
      ],
      shadows: [
        'soft warm shadow connecting pet and human element — shared shadow confirming shared moment and bond',
        'gentle domestic shadow from window light — warm familiar shadow quality of a real shared home',
        'minimal warm shadow with high fill — bright and gentle emphasizing connection rather than drama',
      ],
      colors: [
        'warm nostalgic home palette — genuine domestic colors with gentle golden warmth suggesting cherished memory of togetherness',
        'soft warm tones with slightly reduced contrast and lifted blacks — memory-quality color of the shared world',
        'natural environment in warm gentle grade with coat and human skin both rendered faithfully in shared warmth',
      ],
      bokeh: [
        'pet and visible human element sharp with background at f/4 warm blur — the bond in focus, world softened around it',
        'selective focus on the point of connection between pet and person with environment at warm gentle blur',
        'face and human hand or lap sharp at f/3.5 with home environment dissolving into warm memory bokeh',
      ],
      expression: [
        'soft adoring eyes looking up at owner with complete trust and love — ears relaxed, mouth gentle, bond visible in gaze',
        'content expression while receiving gentle touch — eyes soft with warm catchlight, body relaxed into human contact',
        'peaceful face pressed against human hand or leaning into owner — physical and emotional connection in every detail of expression',
      ],
      pose: [
        'head resting on owner lap or against owner leg — physical contact showing the everyday bond of proximity',
        'lying at owner feet with body curved toward them — the natural gravitational pull of the bond',
        'sitting close with body leaned into owner — physical lean communicating trust and attachment',
      ],
      action: [
        'owner hand gently resting on pet head or back — human visible only at frame edge, the gentle daily touch of love',
        'looking up at owner from resting position — the daily gaze of devotion captured as lasting tribute',
        'nose gently touching owner hand — the specific small gesture of connection that defined their bond',
      ],
      retouching: [
        'pet at full texture preservation with all aging features sacred, owner hand or presence naturally rendered, warm memorial grade',
        'zero pet smoothing, human element at minimal natural retouching, warm nostalgic processing, catchlights enhanced for emotional depth',
        'bond-focused memorial processing — warm gentle grade, both pet and human element authentic, atmosphere of love and connection preserved',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // ACTION — extreme athletic performance, freeze motion, sport, agility
  // ═══════════════════════════════════════════════════════════════════════
  ACTION: [
    {
      name: 'The Frisbee Catch',
      background: [
        'open grass field with bright sky providing clean uncluttered action photography backdrop for mid-air capture',
        'park or training field with natural green and blue providing sport-photography environment for airborne moment',
        'outdoor sport field with even green surface and open sky — professional action photography setting for peak athletic extension',
      ],
      lighting: [
        'golden hour side light at 4500K illuminating every strand of flying fur with warm dynamic modeling on athletic body',
        'bright natural outdoor daylight at 1/2000s minimum shutter speed for frozen action — high sun with fill flash at -2 stops for catchlights',
        'outdoor side illumination at 90 degrees creating dynamic muscle definition and fur texture highlights during peak extension',
      ],
      shadows: [
        'hard directional action shadow on ground below airborne pet proving separation from surface — frozen shadow confirming mid-air position',
        'dynamic sun shadow stretching on field surface with sharp frozen detail matching peak athletic body position above',
        'natural outdoor action shadow from side light emphasizing muscle definition and body extension during jump',
      ],
      colors: [
        'high-contrast sports palette — vivid green grass, blue sky, coat at maximum clarity in sharp action capture',
        'punchy energetic outdoor color — saturated natural environment with coat color vibrant and accurate at peak moment',
        'sport-photography color science — boosted saturation, vivid greens and blues, coat rendered sharp and true in action light',
      ],
      bokeh: [
        'animal tack-sharp at f/2.8 with field background at soft sport-photography blur isolating airborne athlete from grass',
        'frozen action subject against smoothly blurred green field at f/3.5 — clean separation of sharp athlete from environment',
        'peak-action animal in crisp focus with background dissolved at f/2.8 — busy event or field context cleaned by shallow depth',
      ],
      expression: [
        'peak catch intensity — ears pinned back from speed, eyes locked on approaching frisbee, mouth wide open for catch with full athletic focus',
        'pure aerial joy — tongue streaming to side, ears flapping in wind, eyes bright with mid-flight excitement and target lock',
        'determination face at maximum extension — eyes narrowed with concentration, body fully stretched, mouth reaching for target',
      ],
      pose: [
        'full body extension mid-air — all four legs spread at maximum reach, body stretched horizontally for frisbee catch at peak athletic moment',
        'launch position captured at takeoff — hindquarters coiled and pushing off, front body reaching upward, body at dramatic angle of explosive power',
        'mid-air twist with body rotating toward target — dynamic aerial body position showing agility and athletic coordination',
      ],
      action: [
        'mouth open and inches from frisbee at peak extension — the frozen millisecond before catch with all four paws off ground',
        'full-speed running leap with body at maximum horizontal stretch — athletic power and precision frozen at decisive moment',
        'twisting mid-air catch with frisbee between jaws — moment of contact frozen with athletic body in full dynamic extension',
      ],
      retouching: [
        'face and eyes tack-sharp, motion blur on paw tips and tail ends natural and preserved as speed evidence, flying saliva authentic, coat texture intact',
        'action-authentic processing — frozen water droplets and flying dirt preserved, face critically sharp, slight extremity motion blur shows speed authenticity',
        'sport-photography finish — boosted saturation for energy, coat detail at maximum in sharp zones, motion character preserved on edges, background cleaned of distractions',
      ],
    },
    {
      name: 'The Agility Weave',
      background: [
        'agility course with colored poles and equipment visible at edges providing recognizable sport context',
        'training facility or outdoor ring with agility obstacles creating sport-specific action environment',
        'competition-style agility field with poles, jumps, and tunnel entries providing full sport context backdrop',
      ],
      lighting: [
        'bright outdoor daylight for fast shutter speed action capture at 1/1000s minimum — even high illumination on weaving body',
        'natural sport-field lighting with sun providing dynamic side illumination on body curves during weave movement',
        'high-speed outdoor light with fill flash at -1.5 stops to reveal fur detail and add catchlights during fast lateral movement',
      ],
      shadows: [
        'action shadow weaving with the pet on ground surface — shadow direction confirming real movement through pole pattern',
        'dynamic short shadow from overhead sun following body through agility weave — frozen movement evidence on ground',
        'natural fast-action shadow confirming body position relative to agility poles during mid-weave moment',
      ],
      colors: [
        'agility sport palette — colored obstacle poles, green field, natural sky with coat clear and accurate during movement',
        'competition-bright colors — obstacle reds, blues, yellows against green field with coat rendered accurately in sport context',
        'high-energy sport color science — vivid equipment colors and natural environment with punchy saturation for dynamic feeling',
      ],
      bokeh: [
        'animal sharp at f/4 with agility poles and course at recognizable but soft background showing sport context at f/5.6 exception for course visibility',
        'focused weaving body with nearest agility poles sharp and further equipment at progressive sport blur',
        'body in crisp action focus with course environment at moderate blur — enough depth to show agility context while isolating athletic subject',
      ],
      expression: [
        'intense focus and determination — eyes locked on next pole, ears forward with concentration, body coiled in S-curve threading between obstacles',
        'athletic precision face — narrowed focused eyes reading the course ahead, ears set for task, jaw set in concentrated effort',
        'joyful concentration — bright alert eyes, ears adjusting to movement, mouth open with excited athletic effort expression',
      ],
      pose: [
        'body in S-curve threading between agility weave poles — spine and shoulders demonstrating lateral flexibility and athletic coordination',
        'mid-weave body angle showing extreme lateral bend around pole — head already aimed at next pole while body completes current turn',
        'low-center weave crouch with body compressed between poles — compact powerful body position showing trained agility technique',
      ],
      action: [
        'threading through weave poles at full competition speed — body curving fluidly between obstacles in trained athletic sequence',
        'entering weave pole sequence at speed with first pole at shoulder — initial entry moment of technical weaving pattern',
        'exiting weave poles at full speed with body straightening from final curve — explosive exit from technical section into sprint',
      ],
      retouching: [
        'face critically sharp with eyes in focus, body motion preserved authentically, agility poles and equipment colors accurate, coat texture intact',
        'sport documentation processing — fast-shutter noise managed, face always sharp, body detail maximum, course equipment clearly identifiable',
        'competition-quality action finish — sharp athletic subject, motion blur on extremities authentic, equipment visible, flying dirt and saliva preserved',
      ],
    },
    {
      name: 'The Dock Diver',
      background: [
        'dock diving platform with water below and open sky — competition or recreational dock diving action setting',
        'pool or lake surface stretching behind airborne pet with dock edge visible at frame bottom for launch context',
        'bright water surface with sky and dock structure providing dock diving competition environment',
      ],
      lighting: [
        'bright outdoor daylight at 1/2000s shutter speed for frozen mid-air water sport capture with water surface bouncing fill from below',
        'high sun providing even bright illumination for airborne capture with water reflections adding dynamic fill light from surface',
        'natural outdoor sport lighting with strong overhead sun and water-surface bounce creating dynamic dual-direction illumination',
      ],
      shadows: [
        'shadow visible on water surface below airborne pet confirming height and distance from dock — athletic separation documented',
        'minimal shadow — bright high-sun conditions with water reflection fill reducing shadow intensity on airborne subject',
        'dock shadow visible on water providing spatial reference for jump distance and height measurement',
      ],
      colors: [
        'dock diving palette — bright blue water, white dock surface, natural sky with coat color vivid and accurate against water backdrop',
        'high-energy aquatic sport colors — deep blue water, bright sky, splash white with coat rendered at maximum clarity',
        'water sport color science — water blue at natural saturation, sky bright, coat and splash frozen in vivid accurate detail',
      ],
      bokeh: [
        'airborne pet tack-sharp with water surface at f/3.5 blur creating smooth blue backdrop for mid-air isolation',
        'frozen flying body against soft blue water blur with dock edge sharp at frame bottom for launch-point context',
        'athletic subject in crisp airborne focus with water and sky at soft sport blur separating subject from environment',
      ],
      expression: [
        'full commitment launch face — eyes forward and down targeting water entry, ears pinned from speed, mouth in determined set or joyful open',
        'mid-air excitement — ears flying upward from jump force, eyes bright with airborne thrill, tongue streaming in speed wind',
        'focused determination at peak height — eyes locked on target or toy in water, body at maximum extension, face showing athletic purpose',
      ],
      pose: [
        'full horizontal extension over water — front legs reaching, rear legs trailing, body stretched at maximum for distance jump',
        'peak height position above dock with body coiled or extended depending on jump style — athletic form at apex',
        'landing approach angle with front paws reaching toward water — the moment before impact with body at descending athletic angle',
      ],
      action: [
        'mid-air over water at peak extension between dock and splash — the frozen moment of flight over blue surface',
        'launch from dock edge with rear paws just leaving platform — explosive takeoff moment with full body power visible',
        'splash impact with water spray radiating outward frozen by fast shutter — the dramatic entry moment with water particles sharp',
      ],
      retouching: [
        'face sharp and eyes in focus during flight, water spray frozen with individual droplet detail, coat texture authentic including any wetness from prior jump',
        'zero cleanup of water droplets, flying saliva, or splash — all authentic action evidence preserved, background cleaned of distracting spectators if present',
        'sport action finish — airborne body sharp, water particles frozen, dock and water colors accurate, high-energy boosted saturation for sport drama',
      ],
    },
    {
      name: 'The Full Sprint',
      background: [
        'blurred grass field from camera panning shot — horizontal motion streaks confirming tracking of high-speed running animal',
        'beach sand or field with directional motion blur from tracking camera following pet at full sprint speed',
        'open running surface with motion-streaked background from panning — pure speed context behind razor-sharp running subject',
      ],
      lighting: [
        'bright natural outdoor light enabling 1/2000s shutter speed for frozen full-sprint capture with sharp athletic detail',
        'direct sun or bright overcast providing maximum illumination for high-speed freeze with natural side light revealing running muscle definition',
        'golden hour side light at fast shutter catching flying fur in warm translucent backlight during full-speed forward sprint',
      ],
      shadows: [
        'motion-blurred shadow beneath sprinting pet from panning technique — ground shadow streaked while animal frozen sharp above',
        'fast-frozen shadow confirming ground clearance during full-speed gallop — paws may all leave ground simultaneously',
        'directional speed shadow matching panning motion blur direction — frozen animal above blurred shadow confirming genuine speed',
      ],
      colors: [
        'speed-saturated outdoor palette — motion-blurred green and brown environment with coat sharp and vivid at frozen moment',
        'high-energy sprint colors — environment streaked into directional color bands with animal coat at maximum frozen clarity',
        'punchy sport-photography color — boosted environment saturation in motion blur with coat accurate and vivid in sharp zone',
      ],
      bokeh: [
        'horizontal motion blur from panning rather than circular bokeh — directional speed streaks behind razor-sharp sprinting animal',
        'motion-streaked background from tracking shot at 1/250s panning speed with subject frozen sharp by relative stillness in frame',
        'directional environmental speed blur from camera tracking with animal tack-sharp at center — pure speed-photography depth effect',
      ],
      expression: [
        'pure speed joy — ears streaming back from wind, eyes bright with exhilaration, mouth open in running pant with tongue to one side',
        'full sprint determination — ears fully pinned, eyes focused ahead, jowls pulled back from speed wind, body at maximum effort',
        'unbridled running joy face — ears flapping and bouncing, tongue streaming, eyes wide with kinetic happiness at maximum velocity',
      ],
      pose: [
        'full gallop stride with all four legs extended — body at maximum horizontal stretch in suspended animation of peak speed',
        'double-suspension gallop with all four paws off ground — the frozen frame where the sprinting body is completely airborne',
        'drive phase with rear legs pushing and front legs reaching — powerful stride captured at the moment of maximum ground force',
      ],
      action: [
        'full-speed sprint directly toward camera — head-on composition with ears and jowls flying, closing distance at maximum velocity',
        'running across frame in panning shot — sharp athletic body against motion-streaked background showing true speed',
        'banking into high-speed turn with body leaned at dynamic angle — cornering at speed showing agility within sprint power',
      ],
      retouching: [
        'face and eyes critically sharp, paw and tail motion blur preserved as speed evidence, flying debris and saliva authentic, coat frozen at full texture',
        'panning-technique processing — background motion streaks preserved, animal sharp at tracking focal plane, no smoothing on speed artifacts',
        'high-speed sport finish — noise managed for fast shutter ISO, motion character preserved on all edges, face always sharp as anchor point',
      ],
    },
    {
      name: 'The Water Shake',
      background: [
        'lake, pool, or beach context with water and natural environment visible behind radial water spray pattern',
        'outdoor water-adjacent setting with bright natural background framing the spectacular frozen water shake moment',
        'natural outdoor environment near water source with sky and landscape providing clean backdrop for radial spray freeze',
      ],
      lighting: [
        'high-speed flash at 1/8000s equivalent freezing water spray with natural outdoor fill — each droplet individually illuminated and sharp',
        'bright backlight catching every water droplet as a luminous point with frontal fill ensuring face detail in the spray',
        'strong side light at 90 degrees illuminating the radial water spray pattern as a spectacular frozen crystal curtain',
      ],
      shadows: [
        'minimal shadow — high flash or bright ambient with water-reflected fill reducing shadow intensity during shake moment',
        'radial spray creating its own micro-shadow pattern on ground — light and shadow interplay within the frozen spray',
        'bright action shadow from fast-freeze lighting — secondary to the spectacular spray pattern as visual priority',
      ],
      colors: [
        'water-bright palette — blue water context, green natural background with thousands of frozen droplets catching prismatic light',
        'natural outdoor color with water adding blue and white specular elements — coat color visible through spray at true accuracy',
        'high-energy aquatic colors — water droplets catching light as bright specular points against natural outdoor color backdrop',
      ],
      bokeh: [
        'pet and near water spray sharp with distant background at f/4 blur — spray pattern frozen sharp against soft environment',
        'face sharp at center with radial spray in focus creating frozen water crown around the shaking body',
        'mid-body sharp with spray and background at varying blur creating depth layers in the frozen water explosion',
      ],
      expression: [
        'mid-shake face distortion — jowls and ears flying outward from centrifugal force, eyes squinted, entire face transformed by rotational force',
        'funny distorted shake expression with skin and ears pulled by spin momentum — comically stretched face frozen in water-ejection moment',
        'post-shake head still in motion with ears flapping and water still flying — transitional expression between shake and normal face',
      ],
      pose: [
        'body in full rotational shake with water spraying in 360-degree radial pattern — spectacular frozen water-ejection body position',
        'head and shoulders in shake rotation with rear body still — progressive shake wave captured traveling through body',
        'standing with legs planted and body torquing in shake — stable base with explosive upper-body water-ejection rotation',
      ],
      action: [
        'water spray frozen in complete radial pattern at peak shake force — individual droplets sharp in spectacular frozen crown of water',
        'mid-shake rotation with water just releasing from coat — the moment of maximum spray velocity with coat visibly deforming',
        'shake starting from head with water spray traveling backward along body — progressive wave of water ejection captured mid-travel',
      ],
      retouching: [
        'every frozen water droplet preserved sharp, face distortion authentic and unmodified, wet coat texture at 100 percent preservation, no cleanup',
        'flash-frozen processing — individual spray droplets sharp, wet fur matted texture authentic, comic face distortion untouched and celebrated',
        'spectacular freeze finish — water particles at individual sharpness, body distortion authentic, background cleaned of distractions only, all spray preserved',
      ],
    },
    {
      name: 'The Obstacle Clear',
      background: [
        'agility jump bar or hurdle with field visible behind — competition or training obstacle being cleared at peak athletic effort',
        'outdoor training course with jump obstacle and open field stretching behind clearing subject',
        'competition ring or training area with clearly visible obstacle bar showing the challenge being overcome',
      ],
      lighting: [
        'bright outdoor sport lighting at fast shutter for frozen jump capture — side illumination revealing athletic muscle and body position over bar',
        'natural high-energy outdoor light enabling 1/1500s minimum for sharp jump freeze with fill flash for catchlights during airborne moment',
        'direct sun creating dynamic body-sculpting shadow during jump — side light at 90 degrees for maximum athletic body definition',
      ],
      shadows: [
        'shadow visible on ground below jumping pet proving clearance height over obstacle — athletic separation documented by shadow gap',
        'dynamic jump shadow frozen on landing surface — shadow position relative to obstacle bar confirming jump phase',
        'natural action shadow from outdoor sun showing body height and obstacle relationship during clearing moment',
      ],
      colors: [
        'outdoor sport palette — green field, colored agility obstacle equipment, natural sky with athletic coat color vivid and true',
        'competition color — bright obstacle markers, natural field greens, accurate coat during peak athletic effort',
        'sport-vivid color science — equipment colors accurate for competition documentation, coat at full clarity, high-energy saturation throughout',
      ],
      bokeh: [
        'jumping pet and obstacle bar sharp with field beyond at f/4 sport blur — enough context for competition but subject isolated',
        'athlete and obstacle in crisp focus at f/5.6 for obstacle-visible documentation with field at moderate sport blur',
        'mid-jump body sharp with obstacle bar visible and background at sport-photography depth blur',
      ],
      expression: [
        'airborne concentration — eyes looking at landing zone beyond obstacle, ears set for task, face showing focused athletic effort over bar',
        'jump-peak expression — eyes bright with effort, ears adjusted for airborne balance, body at full athletic tension during clearance',
        'clearing-moment joy — eyes ahead, ears up in airborne excitement, mouth open with athletic effort and joy of flight over obstacle',
      ],
      pose: [
        'body arcing over jump bar with front legs tucked and rear legs trailing — classic obstacle clearance form at peak height',
        'mid-jump with body horizontal over bar at clearance height — all four legs visible in jumping tuck position',
        'landing approach over bar with front paws reaching for ground — descending phase of jump with rear still clearing obstacle',
      ],
      action: [
        'clearing agility jump bar with inches of clearance — frozen at peak height showing athletic precision and obstacle mastery',
        'jumping obstacle with bar visible at chest or belly height — athletic clearance frozen at the decisive moment',
        'full-speed approach jump with body launching over bar — takeoff-to-clearance transition showing explosive athletic power',
      ],
      retouching: [
        'face sharp and eyes in focus during jump, motion blur on paws acceptable as speed evidence, obstacle equipment colors accurate, coat texture intact',
        'sport documentation finish — athletic body sharp, obstacle clearly visible, background cleaned of distracting elements, coat at full frozen detail',
        'competition-quality action processing — subject sharp, obstacle documented, field context present, motion artifacts authentic, high-energy saturation',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY — pet with humans, showing the interspecies bond and connection
  // ═══════════════════════════════════════════════════════════════════════
  FAMILY: [
    {
      name: 'The Floor-Level Bond',
      background: [
        'warm home living room floor with human lying at pet eye level — domestic environment showing relationship equality',
        'indoor home environment with natural window light — comfortable familiar space where bond plays out daily',
        'cozy living room with soft rug or carpet surface — domestic floor setting for human-at-pet-level connection',
      ],
      lighting: [
        'large window light from camera-left at 5200K with white wall bounce fill at 2:1 ratio — soft natural home light flattering both human skin and animal fur',
        'indoor natural light diffused and even enough to simultaneously flatter human skin tone and animal coat reflectance',
        'broad soft window illumination with warm room ambient — the genuine lighting quality of their shared home rendered beautifully',
      ],
      shadows: [
        'soft window shadow with fill at 60-70 percent of key ensuring both human and animal faces have visible shadow-side detail',
        'gentle natural indoor shadow — warm and comfortable with no harsh shadow obscuring either face in the bond',
        'domestic window shadow creating warmth without drama — both subjects well-lit with natural home shadow quality',
      ],
      colors: [
        'warm home palette — wood floors, white walls, colored furniture, lived-in comfortable tones with both skin and coat accurate',
        'warm slightly desaturated lifestyle tones — family photographer editorial style with warm whites and soft shadows',
        'genuine domestic color with warm 5200K window rendering both human skin and pet coat truthfully in shared frame',
      ],
      bokeh: [
        'both human and pet sharp at f/4-5.6 with home environment visible but not competing — domestic context preserved as story element',
        'focused duo with home background at moderate blur — enough context to communicate home without distraction from the bond',
        'human and pet faces sharp with domestic environment at f/4 gentle blur showing recognizable but soft home setting',
      ],
      expression: [
        'pet with relaxed soft eyes looking at human with adoring gaze, ears in comfortable natural position, leaning into human contact — visible trust and love',
        'human with genuine Duchenne smile looking at pet, pet with content relaxed expression leaning toward human — mutual affection in both faces',
        'nose-to-nose moment — pet curious and gentle, human with laughing joy, both faces showing the unique communication of interspecies love',
      ],
      pose: [
        'human lying on floor at pet eye level breaking the height barrier — critical position showing equality and closeness in the relationship',
        'human and pet face to face at same level on floor — both bodies low and intimate, physical proximity communicating deep bond',
        'human sitting on floor with pet leaning against them or on lap — grounded together at pet level showing comfortable daily closeness',
      ],
      action: [
        'pet licking human face with human laughing in genuine joy — the authentic slobbery chaos of real pet-owner love',
        'gentle nose-to-nose touch between pet and human — intimate moment of mutual curiosity and connection at shared eye level',
        'human gently scratching pet favorite spot with pet eyes closing in bliss — the specific touch that communicates their unique bond',
      ],
      retouching: [
        'human at standard portrait retouching, pet at ZERO retouching — fur, gray muzzle, all features preserved exactly as they are in life',
        'pet hair on human clothes PRESERVED as authentic detail — removing pet hair from a pet family photo is dishonest',
        'warm lifestyle processing — both subjects naturally rendered, home environment authentic, bond atmosphere genuine and unforced',
      ],
    },
    {
      name: 'The Child and Companion',
      background: [
        'home playroom or living room floor with toys visible at edges — the shared play space of child and pet companion',
        'backyard or garden with natural play elements — outdoor space where child and pet explore and grow together',
        'warm domestic interior with both child and pet-scale elements visible — their shared world at low eye level',
      ],
      lighting: [
        'soft natural window light or outdoor overcast providing even gentle illumination on both child skin and animal fur simultaneously',
        'bright clean indoor or outdoor light ensuring both young face and animal face are clearly and flatteringly illuminated',
        'even broad light source covering wide area at different heights — child and pet may be at very different levels needing equal illumination',
      ],
      shadows: [
        'soft minimal shadow — both child and pet faces need full visibility with gentle shadow for depth but no harsh obscuring',
        'even gentle shadow from broad source — no dramatic shadow on either young face or animal face',
        'natural play-environment shadow — bright and cheerful matching the energy of child-pet interaction',
      ],
      colors: [
        'cheerful warm home or outdoor palette — playful environment colors with both child complexion and pet coat accurate',
        'bright natural child-and-pet family colors — genuine environment rendered warm and joyful',
        'warm clean palette serving both young skin tone and animal coat color at CRI 95+ within same warm frame',
      ],
      bokeh: [
        'child and pet both sharp at f/5.6 with play environment at moderate family portrait blur behind',
        'both subjects in focus at same depth with domestic background at gentle blur showing their shared world as context',
        'focused on the pair at f/4 with environment creating soft colorful context of their shared play space',
      ],
      expression: [
        'child and pet at same eye level sharing a moment — mutual curiosity, both faces showing genuine interest and gentle connection',
        'pet with relaxed soft expression near child, child with wonder or giggles — the natural joy of growing up with an animal companion',
        'nose-to-nose discovery — pet gentle and patient, child fascinated and delighted — interspecies friendship at its purest',
      ],
      pose: [
        'child and pet at same eye level on floor — both low, both in each other world, physical equality in the frame',
        'child sitting cross-legged with pet in lap or leaning against them — natural comfortable shared position',
        'both lying on floor together — parallel bodies at ground level sharing the same domestic surface and space',
      ],
      action: [
        'child gently petting or hugging pet with pet accepting the touch calmly — the tender everyday gesture of growing up together',
        'pet and child playing together with shared toy — cooperative play moment showing their developing bond',
        'child reading or resting with pet curled beside them — the quiet daily companionship of a child and their animal',
      ],
      retouching: [
        'child at gentle natural retouching only, pet at ZERO retouching — both rendered authentically as they really are together',
        'pet hair on child clothes kept as authentic detail, both faces naturally processed, warm joyful atmosphere preserved',
        'family warmth processing — natural genuine rendering of both subjects, environment authentic, bond atmosphere real and unforced',
      ],
    },
    {
      name: 'The Couch Cuddle',
      background: [
        'living room couch with blankets and pillows — the actual daily cuddle spot where human and pet share comfort',
        'home sofa with warm domestic environment around — real living space for authentic daily bonding moment',
        'comfortable home furniture with soft textiles and warm domestic atmosphere — the genuine cuddle territory',
      ],
      lighting: [
        'warm mixed indoor lighting at 4500-5000K — window light with warm room ambient creating genuine cozy home atmosphere',
        'natural window side light with warm indoor fill — authentic domestic illumination of an everyday bonding moment',
        'soft warm home lighting flattering both human relaxed face and pet content expression in shared comfort',
      ],
      shadows: [
        'soft warm indoor shadow absorbed by plush couch surfaces — cozy domestic shadow quality with no harsh edges',
        'gentle home shadow from window — warm and familiar, both human and pet well-lit in comfortable domestic light',
        'minimal shadow on soft furnishing surfaces — cozy atmosphere with shadow secondary to warm comfortable feeling',
      ],
      colors: [
        'warm domestic cozy palette — blanket textures, pillow colors, couch fabric with both skin tone and coat rendered naturally',
        'home-comfort colors — warm neutrals, soft textiles, lived-in domestic tones with both subjects in genuine warm light',
        'cozy indoor warmth — genuine home colors at warm temperature with human and pet both naturally and warmly rendered',
      ],
      bokeh: [
        'both subjects sharp with couch and room at f/3.5 blur — intimate close focus on the pair with cozy soft domestic context',
        'human and pet faces sharp at close range with domestic environment at warm intimate blur suggesting comfort and closeness',
        'focused on the connection point between them at f/3.5 with room dissolving into warm cozy domestic bokeh',
      ],
      expression: [
        'pet content and relaxed against human with soft eyes, ears down in comfort — human with genuine relaxed happy expression of daily bond',
        'both subjects in restful content state — pet eyes soft or half-closed, human face relaxed and warm with daily-comfort expression',
        'pet nuzzled into human with trusting body language, human looking at pet with soft affection — mutual comfort visible',
      ],
      pose: [
        'human and pet curled together on couch — bodies overlapping, sharing blanket, physical proximity showing established daily habit',
        'pet head on human lap with human hand resting on pet — the classic daily couch position of comfort and bond',
        'human reclined on couch with pet pressed against their side — gravitational closeness of daily domestic companionship',
      ],
      action: [
        'gentle idle petting while watching television or reading — the unconscious habitual touch of daily companionship',
        'pet adjusting position to press closer to human — the small repositioning that shows the pull of the bond',
        'shared relaxation — both in resting state on couch, breathing together in the quiet comfort of established love',
      ],
      retouching: [
        'human at relaxed natural retouching, pet at zero smoothing, pet hair on blankets and clothes preserved as authentic',
        'warm cozy domestic processing — genuine home light, both subjects natural, comfort atmosphere preserved',
        'lifestyle family processing — warm, genuine, both subjects naturally rendered, cozy atmosphere over technical perfection',
      ],
    },
    {
      name: 'The Welcome Home',
      background: [
        'front doorway or entryway of home — the threshold where the daily reunion greeting happens',
        'hallway or foyer with door open or just closed — the specific space of arrival and joyful reunion',
        'home interior entrance with familiar domestic elements — the known territory where the greeting ritual occurs',
      ],
      lighting: [
        'mixed natural doorway light with indoor ambient — the real-world lighting of a front entrance at greeting time',
        'bright doorway or window light streaming into entrance with warm indoor fill — natural welcome-home illumination',
        'even adequate illumination of entrance space — enough light to freeze the fast greeting action at sharp detail',
      ],
      shadows: [
        'natural entrance shadow from door or window light — genuine arrival-space shadow quality',
        'mixed indoor shadow from various entrance light sources — real-world domestic lighting behavior',
        'soft entrance shadow — adequate light ensuring both joyful faces visible during fast greeting moment',
      ],
      colors: [
        'home entrance palette — door, floor, walls in genuine domestic tones with both excited pet and arriving human accurate',
        'natural entrance colors with warm indoor character — genuine domestic arrival environment rendered naturally',
        'authentic home colors of the greeting space with warm familial warmth in the color treatment',
      ],
      bokeh: [
        'both subjects sharp with entrance at f/4 blur — the greeting caught in focus with domestic arrival context behind',
        'focused on the reunion at center with hallway at moderate blur providing sense of home territory',
        'greeting moment sharp with domestic entrance at soft blur — the bond in focus, the home as warm recognizable context',
      ],
      expression: [
        'pet in maximum excitement — ears up, eyes bright and wild with joy, mouth open in ecstatic greeting, body language radiating pure welcome-home happiness',
        'human bending down with open arms and genuine joy on face, pet launching toward them with every part of their body expressing happiness',
        'peak reunion emotion — pet eyes locked on returning human with tail in high-speed wag, ears forward with intensity of joyful recognition',
      ],
      pose: [
        'pet jumping up toward returning human with front paws raised in greeting — human bending down to meet them, bodies converging',
        'pet body at full alert welcome stance — standing tall, leaning forward, tail high, entire body aimed at arriving human',
        'human kneeling at pet level in doorway with arms open as pet rushes toward them — the moment before reunion contact',
      ],
      action: [
        'pet jumping up to greet with human laughing and receiving the welcome — authentic chaotic joyful reunion in real time',
        'tail wagging at maximum speed visible as blur while body stays sharp — the signature greeting indicator frozen with body',
        'leash tangle, jumping, face licking, spinning — the authentic beautiful chaos of daily pet greeting captured genuinely',
      ],
      retouching: [
        'fast-action natural processing — both subjects at genuine appearance, motion blur on tail authentic, greeting chaos preserved not cleaned up',
        'human at minimal natural retouching, pet at zero retouching, entrance environment authentic including shoes and leashes on hooks',
        'genuine reunion processing — real moment, real light, real chaos, both subjects as they truly are in the joy of reconnection',
      ],
    },
    {
      name: 'The Walking Together',
      background: [
        'neighborhood sidewalk or park path with natural environment — the shared daily walk route in genuine outdoor context',
        'quiet park trail with trees and nature — the outdoor space where human and pet move through the world together',
        'neighborhood street or walking path with real-world context — the daily ritual route rendered naturally',
      ],
      lighting: [
        'natural outdoor walking light — golden hour, overcast, or open shade providing beautiful even illumination on the moving pair',
        'outdoor daylight at walk time with gentle side illumination on both human and pet in natural stride',
        'soft outdoor fill flash at -2 stops adding catchlights while natural ambient provides main walk-route illumination',
      ],
      shadows: [
        'natural walking shadow from outdoor light — companion shadows moving together on path surface',
        'paired shadows on sidewalk or trail from shared outdoor light — visual confirmation of togetherness',
        'gentle outdoor shadow from walk-time lighting — natural and real, both subjects grounded together',
      ],
      colors: [
        'natural outdoor walk palette — sidewalk, grass, trees, sky with human clothing neutral and pet coat accurate in daylight',
        'genuine outdoor environment colors of the daily walk route — seasonal natural tones with both subjects rendered truthfully',
        'real-world walking-route colors — natural outdoor palette with warm familiar atmosphere of the daily shared ritual',
      ],
      bokeh: [
        'both subjects sharp at f/4-5.6 with walking environment providing recognizable but soft path and nature context',
        'human and pet in focus during stride with daily walk environment at gentle blur — enough to show their world',
        'focused on the pair in motion with neighborhood or park at soft familiar background blur',
      ],
      expression: [
        'pet looking up at human during walk with bright happy eyes and relaxed mouth — the upward gaze of walking companionship',
        'human looking down at pet with genuine fond smile, pet trotting alongside with alert happy expression — mutual walk enjoyment',
        'both in natural stride expression — pet ears forward with outdoor engagement, human relaxed with companionship contentment',
      ],
      pose: [
        'walking side by side in natural stride — leash visible connecting them, bodies in synchronized forward movement together',
        'human and pet in mid-stride with pet looking up — the classic walking-together composition showing daily ritual bond',
        'pet trotting slightly ahead with head turned back toward human — the natural leash-walk dynamic of eager companion and steady handler',
      ],
      action: [
        'natural walking stride with leash connecting them — the daily ritual movement captured in genuine forward motion',
        'pet stopping to sniff while human waits patiently — the authentic pace-negotiation of real daily walks together',
        'both looking in same direction ahead on path — unified forward movement through their shared daily world',
      ],
      retouching: [
        'both subjects naturally processed, outdoor environment genuine, leash visible and authentic, walk-time lighting preserved',
        'human at natural portrait level, pet at zero retouching, real-world environment unmodified — genuine daily-life documentation',
        'lifestyle walk processing — warm natural outdoor grade, both subjects real, daily ritual atmosphere authentic and unposed',
      ],
    },
    {
      name: 'The Training Moment',
      background: [
        'home interior or backyard training space — the familiar environment where teaching and learning happen between species',
        'living room or kitchen with training treat or toy visible — domestic training context showing daily learning bond',
        'park or outdoor training area with natural environment — the space where human and pet practice their shared language',
      ],
      lighting: [
        'bright natural light providing clear illumination of both trainer face and pet focused expression during learning moment',
        'even indoor or outdoor lighting ensuring both human hand gesture and pet response face are clearly visible',
        'soft bright illumination allowing fast capture of quick training moment — both subjects well-lit for sharp detail',
      ],
      shadows: [
        'soft natural shadow not interfering with training interaction visibility — both faces and the gesture between them clear',
        'gentle shadow from natural light — functional illumination prioritizing visibility of the training communication',
        'even shadow treatment ensuring the teach-and-learn exchange is fully visible without shadow obscuring details',
      ],
      colors: [
        'natural training-environment colors — home or outdoor tones with both human and pet accurately rendered',
        'genuine environment palette with warm familial tone — the daily learning space in natural comfortable color',
        'authentic training-space colors with treat or toy color visible as focal element between trainer and learner',
      ],
      bokeh: [
        'human hand and pet face sharp with environment at f/4 blur — the communication channel in focus with context softened',
        'both subjects sharp at f/5.6 showing the full training dynamic in clear detail with background at gentle blur',
        'focused on the point of exchange — treat, hand signal, eye contact — with surrounding environment at moderate soft blur',
      ],
      expression: [
        'pet locked on with intense focused attention — ears fully forward, eyes bright and tracking hand or treat, body at alert attentive posture',
        'human offering treat with encouraging expression, pet focused with determination and eagerness — the learning-bond visible in both faces',
        'concentration and joy meeting — pet eyes locked on reward with alert focused expression, human face showing pride in their student',
      ],
      pose: [
        'pet in sit or down position per command with body at attention — trained posture showing learned behavior and attentive focus',
        'human bending down at pet level with hand extended in signal, pet responding with appropriate trained position',
        'pet offering paw to human hand — the achieved trick moment showing successful communication between species',
      ],
      action: [
        'the moment of treat delivery — human hand extending reward, pet focused and about to receive with controlled excitement',
        'pet performing trained behavior on cue — the specific learned response showing the invisible language between them',
        'eye contact between trainer and pet with treat visible — the charged moment of focused mutual attention and communication',
      ],
      retouching: [
        'both subjects naturally rendered, training environment authentic, treat or toy naturally colored, interaction genuine',
        'human at natural level, pet at zero retouching — the real working relationship documented authentically',
        'warm natural processing — genuine training moment, both faces clear, the bond-through-learning atmosphere preserved honestly',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // BREED — AKC/FCI conformation standard photography, show quality, judge-ready
  // ═══════════════════════════════════════════════════════════════════════
  BREED: [
    {
      name: 'The Perfect Stack',
      background: [
        'solid hunter green studio backdrop for classic AKC conformation photography — even illumination on backdrop with no gradients',
        'deep navy blue solid studio background providing breed-standard show photography color for dark or light coat contrast',
        'solid matte gray studio backdrop at even illumination — neutral breed documentation background for maximum coat color accuracy',
      ],
      lighting: [
        'even bilateral studio lighting from dual softboxes at 45 degrees each side at strict 5500K — flat 1:1 ratio illumination showing coat and structure accurately',
        'professional conformation lighting at 1.5:1 maximum ratio with overhead fill — even illumination preventing misleading structural shadows',
        'broadcast-quality even illumination from both sides with strip overhead — every breed feature visible without shadow deception at 5500K calibrated',
      ],
      shadows: [
        'absolute minimal shadow — even bilateral illumination from both sides creating near-shadowless breed documentation with soft grounding shadow only',
        'under-body shadows open enough to see leg angulation clearly — joint angles visible for breed structure assessment',
        'NO side shadows creating asymmetry — balanced illumination ensuring both sides of body appear identical as they structurally are',
      ],
      colors: [
        'ZERO creative grading — coat color at strict CRI 95+ accuracy at 5500K neutral, breed standard color evaluation depends on photographic truth',
        'calibrated coat accuracy — dilute liver distinct from deep chocolate, brindle stripes individually resolved, merle patterns showing both base and merle tones',
        'strict color documentation — reds must be red, blacks must be black, white must be white with no environmental contamination at neutral calibration',
      ],
      bokeh: [
        'SHARP at f/8-11 — entire dog in critical focus from nose tip to tail tip for complete breed structure assessment',
        'full depth of field — judge evaluates topline, rear angulation, front assembly, head, all must be critically sharp simultaneously',
        'no depth falloff anywhere on the dog body — f/11 minimum with solid studio backdrop providing clean separation without blur',
      ],
      expression: [
        'breed-standard alert attention — ears forward at breed-correct position for erect-ear breeds or folded correctly for drop-ear breeds, eyes bright and focused on bait above camera, mouth closed or breed-appropriate',
        'noble show composure — head held at breed-correct angle, gaze direct and confident, tail at breed-standard position, body tension without stress',
        'peak baited expression — ears at maximum breed-appropriate forward set, eyes bright with treat focus, mouth and jaw in breed-standard position',
      ],
      pose: [
        'show stack — side profile view with all four legs visible, front legs parallel and perpendicular to ground, rear legs set back showing angulation, tail per breed standard, topline level',
        'three-quarter front stack for toy and companion breeds showing head proportion and front assembly on table surface',
        'terrier hard stack with each leg positioned precisely for breed-standard silhouette showing level topline and breed-specific body proportions',
      ],
      action: [
        'free stacking on command alert to bait — dog posed independently without handler visible, maximum breed expression achieved through treat focus',
        'stationary show stance with handler cropped or absent — breed-standard body position held independently with alert engaged expression',
        'baiting response — handler using treat to achieve perfect ear set and expression while dog maintains precise breed-standard stack position',
      ],
      retouching: [
        'remove leash and clean background only — NEVER alter body proportions, coat color, structural features, or ear set as this constitutes breed fraud',
        'acceptable: white balance correction for coat accuracy, slight grooming cleanup of stray hairs — NEVER change body shape or add ear set',
        'minimal and honest — background cleaned, coat color calibrated to life accuracy, sheen enhanced for coat condition, zero structural modification',
      ],
    },
    {
      name: 'The Movement Assessment',
      background: [
        'level outdoor field or show ring with even grass or matting — breed gaiting assessment requires visible level surface for true movement evaluation',
        'show ring with consistent surface and clean distant background — standard gaiting documentation environment',
        'training field or show ground with level surface and uncluttered background for pure movement assessment',
      ],
      lighting: [
        'even outdoor daylight at 5500K providing consistent illumination across the gaiting path — no lighting changes during movement sequence',
        'bright overcast outdoor light eliminating harsh shadows that could obscure leg movement and reach-and-drive assessment',
        'natural bright outdoor illumination with fill from environment — even quality across entire gaiting distance for consistent documentation',
      ],
      shadows: [
        'minimal outdoor shadow from overcast or open shade — no harsh shadow creating false structural impressions during movement',
        'even ground shadow from bright ambient confirming leg position and ground clearance during trot stride',
        'consistent shadow across gaiting path — no changing shadow direction that could mislead movement assessment',
      ],
      colors: [
        'natural outdoor color at strict neutral — grass green, natural sky, coat at CRI 95+ accuracy during movement capture',
        'zero creative grade — movement documentation requires coat color truth and structural accuracy above all',
        'calibrated natural outdoor color — ring surface, environment, and coat all at documentary accuracy',
      ],
      bokeh: [
        'moving dog sharp at f/5.6 with ring background at moderate blur — enough context to show level surface while isolating gaiting subject',
        'gaiting subject in critical focus with field stretching behind at sport-documentation depth of field',
        'trotting dog sharp from nose to tail at f/8 with distant background at soft separation — full body in focus during movement',
      ],
      expression: [
        'natural trot expression — ears forward, mouth naturally open for breathing at gait, eyes focused ahead, expression confident and free-moving',
        'movement-appropriate face — relaxed jaw open for airflow, ears in natural movement position, eyes forward showing confident gait',
        'free-gaiting expression — no handler tension visible, natural head carriage at breed-standard level, relaxed confident movement face',
      ],
      pose: [
        'side-view trot gait showing reach and drive — front leg extending forward, rear leg pushing back, all four legs in motion showing breed movement quality',
        'mid-trot with diagonal leg pair on ground — classic gaiting phase showing breed-specific movement pattern and joint angles',
        'coming or going view showing front or rear tracking — legs moving in breed-appropriate parallel or converging pattern',
      ],
      action: [
        'natural trot along level surface showing breed-standard movement — handler at leash end cropped at frame edge or absent',
        'free gaiting at breed-appropriate trot speed showing natural reach-and-drive quality without handler interference visible',
        'gaiting phase captured at peak reach showing maximum front extension and rear drive in breed-appropriate stride length',
      ],
      retouching: [
        'remove handler or crop to minimum, clean background of distracting elements, coat and movement rendered at documentary truth',
        'ZERO body modification — gaiting assessment requires absolute structural truth, movement artifacts preserved authentically',
        'movement documentation finish — clean background, accurate coat, sharp legs and joints, breed movement truth unmodified',
      ],
    },
    {
      name: 'The Head Study',
      background: [
        'solid neutral studio background providing clean separation for detailed breed head-type assessment photography',
        'even-toned backdrop contrasting with coat color for maximum head-detail visibility in breed evaluation close-up',
        'clean studio background with no gradient — pure even tone for unbiased head-type documentation',
      ],
      lighting: [
        'even bilateral illumination at 5500K revealing all head planes, ear set, eye shape, and muzzle proportion without misleading shadow',
        'flat studio lighting from both sides ensuring skull shape, stop angle, muzzle length, and ear placement all visible without shadow deception',
        'broad soft even illumination showing head architecture from frontal-oblique angle — no shadow hiding or enhancing any breed feature',
      ],
      shadows: [
        'near-shadowless on head — bilateral even light ensuring skull planes and proportions read accurately without shadow exaggeration',
        'minimal flat shadow — head study requires every plane, angle, and proportion visible for breed-standard assessment',
        'no shadow creating false depth or hiding breed features — even clinical illumination on all head surfaces',
      ],
      colors: [
        'strict coat color accuracy on head — eye color, nose pigment, lip pigment, ear leather color all at CRI 95+ for breed evaluation',
        'zero color grade — head markings, facial pattern, and pigment distribution must be photographically truthful for breed assessment',
        'calibrated facial color — mask patterns, tan points, eye rim pigment, and nose color all at documentary accuracy',
      ],
      bokeh: [
        'entire head critically sharp at f/8 from nose tip to ear tips — every breed feature in complete focus for head-type evaluation',
        'full head sharpness with studio background at clean even tone — no depth falloff on any cranial or facial feature',
        'ears, eyes, muzzle, skull all in absolute focus — head study demands zero depth limitation on the breed head assessment',
      ],
      expression: [
        'breed-standard head expression — ears at correct set and carriage for breed, eyes showing breed-correct shape and color, head at breed-appropriate angle',
        'alert focused head with ears in peak breed-correct position from baiting, eyes bright and showing correct shape, muzzle and jaw in assessment-ready position',
        'noble breed-specific head carriage — level or slightly elevated per breed standard, expression showing breed-correct temperament through head posture',
      ],
      pose: [
        'three-quarter head view showing head planes, ear set, eye placement, stop angle, and muzzle proportion — classical breed head study composition',
        'profile head view showing skull shape, muzzle length-to-skull ratio, ear set from side, throat line, and occiput — side head assessment',
        'frontal head view showing facial symmetry, eye spacing, ear placement width, muzzle breadth, and nostril shape — front head evaluation',
      ],
      action: [
        'stationary alert head position maintained by bait — ears in maximum breed-appropriate set with expression at peak assessment-ready alertness',
        'still head study pose with only eyes showing life and engagement — calm controlled head position for clinical breed evaluation',
        'breed-appropriate head angle maintained steadily — no movement, pure head-type documentation at rest in assessment-ready position',
      ],
      retouching: [
        'remove leash and background distractions only — NEVER modify head shape, ear set, eye shape, muzzle proportion, or pigment as this is breed fraud',
        'white balance calibrated for accurate pigment documentation, coat cleaned of stray whiskers only, zero structural modification of any head feature',
        'head study documentation finish — clean background, calibrated color, every breed feature unmodified and sharply documented',
      ],
    },
    {
      name: 'The Outdoor Ring',
      background: [
        'green grass show ring with natural outdoor environment — standard outdoor conformation show setting',
        'level outdoor field with green grass and distant tree line — natural breed assessment environment for outdoor show photography',
        'show-ring outdoor surface with clean natural background — competition environment for conformation documentation',
      ],
      lighting: [
        'natural outdoor daylight at even quality — overcast or open shade preferred for shadowless breed documentation in outdoor ring',
        'bright even outdoor illumination with no harsh directional sun creating misleading structural shadows on body',
        'outdoor natural light at 5500K equivalent providing consistent even illumination across entire body for honest outdoor breed assessment',
      ],
      shadows: [
        'minimal outdoor shadow from overcast or open shade — outdoor breed assessment requires same shadow-free approach as studio',
        'soft even ground shadow from diffuse outdoor light — no harsh shadow creating false structural impression outdoors',
        'consistent shadow quality across body — no partial shadow from trees or structures creating asymmetric false impression',
      ],
      colors: [
        'natural outdoor color — green grass at natural saturation, coat at CRI 95+ in daylight, zero creative grade on outdoor breed documentation',
        'calibrated outdoor color with grass providing natural green backdrop for coat contrast — breed standard color accuracy maintained outdoors',
        'honest outdoor color — ring surface, natural environment, and coat all at documentary accuracy in natural daylight',
      ],
      bokeh: [
        'dog sharp at f/8-11 with outdoor ring background at moderate separation — full body focus with recognizable outdoor show context',
        'complete body in focus against green field at f/8 — enough depth for breed sharpness with outdoor background at natural soft distance',
        'nose to tail sharp with green field and distant environment at gentle natural outdoor blur at f/8',
      ],
      expression: [
        'outdoor show alertness — ears at breed-standard set, eyes bright in natural light, outdoor baiting response with wind adding natural ear and coat movement',
        'breed-standard outdoor expression with natural outdoor alertness — ears pricked to outdoor stimuli, confident outdoor show demeanor',
        'natural outdoor show-ring confidence — alert expression with breed-correct ear carriage and head angle in outdoor competition context',
      ],
      pose: [
        'outdoor show stack on green grass — breed-standard standing position with legs correctly placed, natural grass providing level assessment surface',
        'green-field stack at eye level camera angle — side profile showing topline, angulation, and breed proportions against natural green backdrop',
        'outdoor free stack with dog independently stacked on grass — handler absent or cropped, breed standard position in natural environment',
      ],
      action: [
        'stacked independently on grass alert to bait — outdoor free stack with natural outdoor alertness adding vitality to breed-standard pose',
        'show-ring examination simulation — standing steady on outdoor surface as if under judge evaluation with composed confident demeanor',
        'outdoor baiting response with natural ear and coat movement from breeze — peak outdoor breed expression on green field',
      ],
      retouching: [
        'remove handler and leash, clean background of distracting show-ring elements, coat at CRI 95+ in natural daylight, zero structural modification',
        'outdoor documentation finish — natural green accurate, coat true, body proportions absolutely unmodified, background cleaned of spectator distractions',
        'show-ring outdoor processing — natural daylight calibrated, grass at genuine green, coat honest, body shape sacred and unaltered',
      ],
    },
    {
      name: 'The Puppy Evaluation',
      background: [
        'solid neutral studio backdrop for puppy conformation evaluation — same clean professional standard as adult breed photography',
        'clean even-toned studio background providing clear separation for developing breed structure assessment in puppy',
        'neutral professional backdrop at puppy evaluation-appropriate scale — clean documentation background for young breed assessment',
      ],
      lighting: [
        'even bilateral studio lighting at 5500K identical to adult breed protocol — puppy structure assessment requires same lighting standard',
        'flat professional illumination from both sides ensuring developing breed features visible without shadow deception on young body',
        'broad even light with overhead fill ensuring puppy proportions documented accurately — same clinical standard as adult breed photography',
      ],
      shadows: [
        'minimal shadow identical to adult breed protocol — puppy structural assessment requires same even illumination standard',
        'near-shadowless bilateral lighting showing developing leg angulation and body proportions without shadow interference',
        'flat even shadow ensuring puppy structural features visible — growing body documented with same precision as mature standard',
      ],
      colors: [
        'strict puppy coat color at CRI 95+ — juvenile coat color may differ from adult and must be accurately documented at current stage',
        'calibrated color for developing pigment — nose pigment fill, eye color transition, and coat color at honest puppy-stage documentation',
        'accurate puppy-stage color — developing markings, changing eye color, growing coat pattern all recorded truthfully for evaluation timeline',
      ],
      bokeh: [
        'entire puppy sharp at f/8-11 — same full depth standard as adult breed photography for complete developing body assessment',
        'full body sharpness from puppy nose to tail — every developing breed characteristic must be in critical focus for evaluation',
        'zero depth falloff on puppy body — complete structural documentation of developing breed features at evaluation stage',
      ],
      expression: [
        'puppy alertness with breed-appropriate developing ear set — ears may be in transition for breeds with erect-ear standard, documented honestly',
        'young alert expression with bright curious eyes showing developing breed temperament — ear position at current natural developmental stage',
        'puppy-appropriate breed expression — natural juvenile alertness with developing head type and ear set documented as-is at evaluation age',
      ],
      pose: [
        'puppy show stack at appropriate developmental standard — legs placed to show developing angulation, body proportions documented at current growth stage',
        'side-profile puppy stack showing developing topline, emerging angulation, and current proportion ratio for breed evaluation timeline',
        'puppy evaluation stand on table for small breeds or on ground for large breeds — breed-appropriate evaluation surface at puppy scale',
      ],
      action: [
        'puppy free stacking on command or with bait — developing training showing breed-appropriate puppy engagement and show potential',
        'puppy alert to treat showing developing breed expression potential — maximum alertness achievable at current training and age stage',
        'stationary puppy evaluation pose — best achievable stack at developmental stage with natural puppy energy managed for documentation',
      ],
      retouching: [
        'ZERO modification of developing features — crooked puppy ears, incomplete pigment fill, transitional coat are CRITICAL evaluation data',
        'absolute documentation honesty — every developmental feature preserved exactly as-is at evaluation moment, no enhancement of emerging breed features',
        'puppy evaluation finish — clean background, calibrated color, every developmental marker preserved, nothing modified or predicted forward',
      ],
    },
    {
      name: 'The Champion Portrait',
      background: [
        'rich deep studio backdrop in traditional show photography color — hunter green, burgundy, or navy for formal champion recognition portrait',
        'elegant graduated studio background from rich tone to deeper shadow — formal champion portrait suggesting heritage and achievement',
        'traditional breed photography deep-toned backdrop with subtle warm vignette — formal recognition portrait background for titled animal',
      ],
      lighting: [
        'professional show-portrait lighting — even bilateral base with gentle overhead accent creating coat sheen on champion-quality groomed coat',
        'formal breed portrait illumination at 5500K with slight directional key creating gentle depth while maintaining full coat visibility',
        'championship portrait lighting — even enough for breed truth with subtle directional quality adding formal portrait dignity to documentation',
      ],
      shadows: [
        'controlled formal shadow — present for portrait depth and dignity but not obscuring any breed feature or structural assessment',
        'gentle professional shadow from slight key ratio adding formal portrait quality while maintaining breed documentation integrity',
        'dignified portrait shadow — more shadow than pure documentation lighting but still controlled for breed feature visibility',
      ],
      colors: [
        'rich formal backdrop with coat at CRI 95+ — championship portrait balances formal elegance with breed-standard color accuracy',
        'deep traditional background complementing champion coat color — documentation accuracy maintained within formal portrait palette',
        'champion recognition color — rich backdrop enhancing breed presence while maintaining strict coat color truth for titled animal portrait',
      ],
      bokeh: [
        'sharp at f/8 — champion portrait maintains full breed documentation sharpness with formal backdrop providing elegant separation',
        'entire champion body in critical focus against rich graduated studio background — breed documentation standard maintained in formal context',
        'full depth of field on champion with formal background at natural studio graduation — no blur on any breed feature',
      ],
      expression: [
        'peak breed expression of a shown champion — ears at perfect breed-standard set, eyes bright with confident showring composure, breed excellence in every feature',
        'champion composure — noble breed-correct expression with practiced show demeanor, alert and proud, maximum breed-standard presence',
        'titled-animal confidence — the expression of a champion who knows the ring, ears in perfect breed position, eyes commanding and bright',
      ],
      pose: [
        'championship-quality show stack — the most precise breed-standard positioning achievable, every leg perfectly placed, topline impeccable, tail at breed ideal',
        'formal champion portrait stack at 3/4 or profile — best possible breed presentation by a titled and trained show animal',
        'champion free stack — independently held breed-standard position showing the trained showmanship and physical quality of a titled animal',
      ],
      action: [
        'champion holding perfect stack with complete composure — stillness and precision of a titled show animal at peak trained performance',
        'commanding breed presence in formal portrait pose — champion-quality alertness and stillness demonstrating titled show career achievement',
        'formal recognition pose — champion standing at breed excellence with ribbons, trophies, or title context at frame edges if appropriate',
      ],
      retouching: [
        'champion-quality coat grooming enhanced for sheen, leash removed, background formalized — ZERO structural modification even on titled champion',
        'formal portrait finish with coat condition enhanced and background elegant — body shape, proportions, and breed features absolutely unmodified',
        'champion recognition processing — rich formal grade, coat sheen enhanced, background dignified, every structural breed feature preserved with absolute honesty',
      ],
    },
  ],

  // ═══════════════════════════════════════════════════════════════════════
  // DEFAULT — versatile pet photography for any unlisted derivative
  // ═══════════════════════════════════════════════════════════════════════
  DEFAULT: [
    {
      name: 'The Classic Pet Portrait',
      background: [
        'clean neutral studio background — versatile professional pet portrait presentation',
        'soft warm-neutral studio backdrop providing clean separation for any breed or species',
        'light gray to white seamless background for classic timeless pet portrait',
      ],
      lighting: [
        'broad soft key light at 45 degrees with fill at 1:2 ratio for flattering fur illumination',
        'large octabox with bilateral bounce fill for even beautiful pet portrait lighting',
        'overhead strip with frontal fill ensuring eyes bright and coat texture fully visible',
      ],
      shadows: [
        'gentle controlled shadow for grounding and dimension without distraction from pet subject',
        'soft portrait shadow providing depth while keeping overall brightness appealing',
        'moderate shadow from key direction — present but gentle for classic portrait quality',
      ],
      colors: [
        'neutral backdrop with coat color at CRI 95+ accuracy — classic timeless pet portrait color',
        'warm-neutral environment allowing coat, eyes, and markings to present truthfully',
        'clean calibrated color with no environmental cast influencing coat perception',
      ],
      bokeh: [
        'no bokeh in studio — full sharpness on pet against clean background at f/8',
        'sharp throughout — complete pet detail visible against neutral studio backdrop',
        'full depth of field for classic portrait — entire pet sharp and detailed',
      ],
      expression: [
        'alert engaging expression with bright catchlights — ears forward, eyes focused, face appealing',
        'warm friendly expression with natural relaxed mouth, bright eyes, comfortable ear position',
        'classic portrait expression — breed-appropriate alert and engaging with quality catchlights',
      ],
      pose: [
        'sitting upright facing camera — classic pet portrait composition showing posture and personality',
        'lying in sphinx position with head elevated — dignified relaxed classic portrait pose',
        '3/4 body angle with head turned to camera — dimensional classic pet portrait positioning',
      ],
      action: [
        'looking directly at camera with engaged expression — classic portrait eye contact moment',
        'gentle head tilt at 10-15 degrees adding personality to classic portrait stillness',
        'ears responding to sound while body holds pose — life within classic portrait composure',
      ],
      retouching: [
        'fur texture 100% preserved, catchlights enhanced, coat color at CRI 95+, background clean',
        'zero coat smoothing, eye brightness enhanced, professional portrait processing standard',
        'classic pet portrait processing — calibrated color, full texture, enhanced eyes, clean background',
      ],
    },
    {
      name: 'The Natural Environment',
      background: [
        'natural outdoor setting — park, garden, or nature area providing genuine environment context',
        'outdoor landscape with natural elements appropriate to pet — grass, trees, trail, or garden',
        'genuine outdoor environment with natural light and authentic setting for pet in nature',
      ],
      lighting: [
        'natural outdoor light — golden hour, overcast, or open shade for flattering fur illumination',
        'soft natural daylight providing beautiful even illumination on pet in outdoor environment',
        'outdoor natural light with environment providing fill — genuine outdoor lighting quality',
      ],
      shadows: [
        'natural outdoor shadow appropriate to time of day and light conditions',
        'genuine environment shadow — real-world outdoor shadow behavior on natural surface',
        'soft natural shadow from outdoor light grounding pet in authentic environment',
      ],
      colors: [
        'natural environment palette — greens, earth tones, sky with coat color accurate in context',
        'genuine outdoor color with pet coat rendered truthfully within natural environment light',
        'real-world outdoor palette with coat CRI 95+ accuracy in natural daylight rendering',
      ],
      bokeh: [
        'pet sharp with natural environment at f/3.5 blur — outdoor depth providing nature context',
        'focused pet with outdoor background at gentle blur for nature portrait depth effect',
        'selective focus on pet at f/4 with recognizable but soft natural environment behind',
      ],
      expression: [
        'alert outdoor expression — ears catching sounds, eyes bright in natural light, engaged with environment',
        'happy outdoor face — relaxed mouth, bright eyes, ears in comfortable outdoor-enjoyment position',
        'natural environment expression — curious, alert, and engaged with outdoor surroundings',
      ],
      pose: [
        'natural outdoor position — standing, sitting, or lying as pet would naturally in this environment',
        'alert outdoor pose in natural setting — body positioned organically within environment context',
        'comfortable outdoor pose showing pet at ease in natural setting — genuine environment integration',
      ],
      action: [
        'engaging with natural environment — sniffing, exploring, or observing in genuine outdoor moment',
        'walking or trotting in natural setting — movement captured in authentic outdoor context',
        'looking toward camera from natural position in environment — organic outdoor portrait moment',
      ],
      retouching: [
        'fur texture 100% preserved in outdoor light, environment authentic, natural daylight color balance',
        'zero smoothing, natural outdoor grade, coat accurate in daylight, eye catchlights from sky',
        'outdoor portrait processing — genuine natural light, coat detail intact, environment preserved',
      ],
    },
    {
      name: 'The Home Comfort',
      background: [
        'cozy home interior — pet bed, couch, or favorite spot providing domestic comfort context',
        'warm indoor environment with natural window light — pet in familiar home territory',
        'comfortable domestic setting showing pet relaxed and at home in their space',
      ],
      lighting: [
        'warm indoor window light with room ambient — natural domestic illumination at 4500K',
        'soft home lighting creating warm comfortable atmosphere around relaxed pet',
        'natural indoor light from window with warm interior fill — genuine home lighting quality',
      ],
      shadows: [
        'natural indoor shadow from window — genuine home shadow quality warm and gentle',
        'soft warm domestic shadow — comfortable and non-dramatic in home environment',
        'minimal indoor shadow absorbed by soft home furnishings and surfaces',
      ],
      colors: [
        'warm domestic palette — home textiles, wood, soft furnishings with coat color natural and accurate',
        'indoor home colors with warm light rendering coat and environment in comfortable harmony',
        'genuine home color — natural indoor tones with pet coat at CRI 95+ in domestic context',
      ],
      bokeh: [
        'pet sharp with home environment at f/3.5 blur — cozy domestic context behind focused pet',
        'focused pet with indoor home elements at soft warm blur providing comfort context',
        'selective focus on pet face with home furnishings at gentle bokeh suggesting domestic comfort',
      ],
      expression: [
        'relaxed content home expression — comfortable ears, soft happy eyes, at-ease body language',
        'peaceful domestic expression showing settled comfortable familiar-territory contentment',
        'gentle happy home face — relaxed and safe expression in familiar comfortable territory',
      ],
      pose: [
        'curled or lying in favorite home spot — natural domestic comfort position',
        'sitting on preferred furniture piece — established comfortable home territory pose',
        'relaxed in home environment — natural domestic body position showing comfort and belonging',
      ],
      action: [
        'resting comfortably in home — genuine domestic relaxation moment captured',
        'gentle sleepy moment in home — eyes soft, body relaxed, fully at ease domestically',
        'looking at camera from comfortable home position — gentle acknowledgment in safe space',
      ],
      retouching: [
        'fur texture preserved, warm home grade at 4500K, domestic environment authentic, eyes enhanced',
        'zero coat smoothing, home textures preserved, warm comfortable processing, genuine atmosphere',
        'home portrait processing — warm natural, fur detail intact, domestic context authentic',
      ],
    },
    {
      name: 'The Close-Up Detail',
      background: [
        'minimal or out-of-focus background with pet facial detail filling most of frame',
        'shallow depth backdrop falling to soft color wash behind extreme close-up pet face',
        'blurred environment providing color context behind macro-level pet feature detail',
      ],
      lighting: [
        'soft directional light revealing fur texture at macro level with enhanced catchlight in eye',
        'gentle close-up illumination showing whisker detail, fur grain, and eye color with precision',
        'beauty-light for pet close-up — soft wrap-around illumination for maximum facial detail',
      ],
      shadows: [
        'subtle face-modeling shadow — gentle shadow contour revealing facial structure at close range',
        'minimal shadow at close-up distance — soft light creating gentle depth on facial features',
        'micro-shadow in fur texture enhanced by directional light at close-up focal distance',
      ],
      colors: [
        'accurate close-up color — iris color, nose pigment, fur shade, and whisker color all true',
        'macro-accurate color rendering — every facial color element at CRI 95+ at close range',
        'detailed color truth at close-up — subtle color variations in iris, fur, and skin visible',
      ],
      bokeh: [
        'eyes sharp at f/2.8 with ears and background at creamy intimate close-up blur',
        'selective focus on eyes with nose tip and ears at progressive intimate depth blur',
        'extreme close-up focus on one eye sharp with face falling to soft intimate blur around it',
      ],
      expression: [
        'close-up expression detail — individual whisker position, iris pattern, fur direction visible',
        'macro-level emotional read — subtle eye expression, mouth micro-position, ear angle at close detail',
        'intimate close-up face showing personality through micro-expression at detailed focal distance',
      ],
      pose: [
        'face filling frame — head position providing maximum facial feature visibility at close range',
        'close-up portrait framing — eyes at upper third with nose and mouth lower for classic composition',
        'extreme close-up filling frame with single feature — eye, nose, or paw pad detail',
      ],
      action: [
        'eyes focused on camera at close range — intimate engaging direct gaze at macro distance',
        'whiskers twitching or ear micro-adjusting — subtle life detail visible at close-up magnification',
        'slow blink caught at close range — intimate trust behavior captured at detail level',
      ],
      retouching: [
        'fur texture 100% preserved at macro level, whiskers individually sharp, eye catchlight perfected',
        'zero smoothing — every fur strand, whisker, and skin detail preserved at full close-up resolution',
        'close-up processing — maximum micro-detail, enhanced eye clarity, texture at full preservation',
      ],
    },
    {
      name: 'The Multi-Pet Group',
      background: [
        'neutral or home background accommodating multiple pets in shared frame composition',
        'clean studio or outdoor setting providing space for multiple pet subjects together',
        'even-toned background allowing multiple coats and species to present clearly in single frame',
      ],
      lighting: [
        'broad even lighting covering entire multi-pet group — no animal favored or shadowed unfairly',
        'large soft source with fill ensuring all animals in group receive adequate flattering light',
        'even illumination across group frame width — consistent quality on every pet subject',
      ],
      shadows: [
        'unified group shadow — all pets sharing same shadow direction and intensity',
        'consistent shadow across group confirming shared space and moment for all pets',
        'even gentle shadow grounding all animals together in unified group composition',
      ],
      colors: [
        'neutral backdrop allowing multiple coat types and colors to render accurately together',
        'balanced color environment serving every coat color in group without favoring one animal',
        'calibrated group color — every coat at CRI 95+ regardless of multiple subjects in frame',
      ],
      bokeh: [
        'all pets sharp at f/8 minimum — every animal in group equally detailed and in focus',
        'deep depth of field ensuring no pet is blurred while another is sharp in group frame',
        'complete group sharpness — no favoritism in focus within multi-pet composition',
      ],
      expression: [
        'multiple engaging expressions — some looking at camera, some at each other, all readable',
        'coordinated group expressions — all pets alert or all relaxed for unified group mood',
        'each pet with individual expression visible — personality diversity within group coherence',
      ],
      pose: [
        'pets arranged at same level for fair group presentation — size differences shown honestly',
        'group composition with each pet visible — arranged to prevent any animal being hidden behind another',
        'multiple pets in natural grouping — sitting, standing, or lying in compatible shared arrangement',
      ],
      action: [
        'group looking at camera simultaneously — coordinated attention moment across all pets',
        'natural group interaction — pets acknowledging each other within group portrait composition',
        'settled group moment — all pets in calm shared state for multi-subject portrait capture',
      ],
      retouching: [
        'every coat at full texture preservation, equal retouching standard across all animals, balanced exposure',
        'zero smoothing on any coat, each pet at identical processing standard, group composition balanced',
        'fair multi-pet processing — every animal equally retouched, all coats preserved, group exposure balanced',
      ],
    },
    {
      name: 'The Before And After',
      background: [
        'consistent background across both frames — same setting for honest comparison presentation',
        'neutral studio or home background maintained identically for before and after documentation',
        'matched background ensuring only the pet subject changes between comparison frames',
      ],
      lighting: [
        'identical lighting in both frames — same direction, intensity, and quality for fair comparison',
        'standardized illumination maintained across before and after for honest visual comparison',
        'matched lighting setup ensuring changes in pet appearance are genuine not lighting-influenced',
      ],
      shadows: [
        'identical shadow in both frames — same direction and intensity for honest comparison',
        'matched shadow treatment across both images for fair visual comparison assessment',
        'standardized shadow ensuring before-after differences are in subject not in lighting',
      ],
      colors: [
        'matched color processing across both frames — no color grade difference favoring either image',
        'identical color calibration in before and after — changes must be in subject not processing',
        'standardized color ensuring honest coat and condition comparison between frames',
      ],
      bokeh: [
        'identical depth of field in both frames — same f-stop for consistent comparison sharpness',
        'matched focus treatment — both frames at same depth for fair visual comparison',
        'standardized focus ensuring sharpness differences are not confused with actual changes',
      ],
      expression: [
        'similar expression in both frames for fair comparison — expression change not the documented change',
        'matched alertness level between frames — before and after showing same engagement state',
        'comparable expression allowing viewer to focus on actual documented physical changes',
      ],
      pose: [
        'identical pose in both frames — same position and angle for honest structural comparison',
        'matched body position for fair before-after assessment — pose standardized between frames',
        'same angle and distance in both frames ensuring changes visible are genuine physical changes',
      ],
      action: [
        'stationary matched pose in both frames — no movement, pure comparative documentation',
        'identical stillness in both frames for fair honest visual comparison',
        'static matched position allowing maximum comparison clarity between before and after',
      ],
      retouching: [
        'IDENTICAL processing on both frames — no enhancement favoring after over before image',
        'matched retouching standard — both frames at same processing level for honest comparison',
        'fair equal processing — zero differential retouching between before and after frames',
      ],
    },
  ],
};
